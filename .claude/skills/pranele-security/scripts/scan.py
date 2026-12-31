"""List the places in the code a security review must look at. Nothing to install.

Usage: python -I scan.py [--all]
Without --all it looks only at files changed since origin/main. It finds places, it does not judge them:
a line in the list can be right, and an empty list is not proof that the code is safe.
"""

import ast
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
# Calls that check the session user. frappe.get_all, frappe.db and get_doc do not.
CHECKS = {"check_permission", "has_permission", "only_for", "insert", "save", "submit", "get_list", "get_roles"}
FRONTEND = [
	("raw-html", re.compile(r"v-html|innerHTML|insertAdjacentHTML|document\.write")),
	("raw-fetch", re.compile(r"\bfetch\(|XMLHttpRequest|axios")),
	("runs-code", re.compile(r"\beval\(|new Function\(")),
]
SECRET = re.compile(
	r"""(api_?key|secret|password|token)["']?\s*[:=]\s*["'][A-Za-z0-9+/_\-]{16,}["']|-----BEGIN [A-Z ]*PRIVATE KEY""",
	re.I,
)


def git(*args):
	result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
	if result.returncode:
		sys.exit(f"git {' '.join(args)} failed: {result.stderr.strip()}")
	return [line for line in result.stdout.split("\n") if line]


def files(everything):
	names = set(git("ls-files", "-o", "--exclude-standard"))
	if everything:
		names |= set(git("ls-files", "crm", "frontend/src/pranele"))
	else:
		names |= set(git("diff", "--name-only", "--diff-filter=d", git("merge-base", "origin/main", "HEAD")[0]))
	return sorted(n for n in names if (ROOT / n).is_file())


def name_of(node):
	return node.attr if isinstance(node, ast.Attribute) else getattr(node, "id", "")


def calls(node):
	return [n for n in ast.walk(node) if isinstance(n, ast.Call)]


def scan_python(text):
	tree = ast.parse(text)
	functions = {n.name: n for n in tree.body if isinstance(n, ast.FunctionDef)}

	def checked(function, seen=()):
		"""True if the function, or a function of the same file it calls, makes a check."""
		for call in calls(function):
			called = name_of(call.func)
			skips = any(k.arg == "ignore_permissions" for k in call.keywords)
			if called in CHECKS and not skips:
				return True
			if called in functions and called not in seen and checked(functions[called], (*seen, called)):
				return True
		return False

	for function in functions.values():
		marks = [d for d in function.decorator_list if "whitelist" in ast.dump(d)]
		if not marks:
			continue
		if any(k.arg == "allow_guest" for m in marks for k in getattr(m, "keywords", [])):
			yield function.lineno, "open-to-guests", function.name
		elif not checked(function):
			yield function.lineno, "no-check-seen", function.name
		untyped = [a.arg for a in function.args.args + function.args.kwonlyargs if not a.annotation]
		if untyped:
			yield function.lineno, "untyped-input", f"{function.name}: {', '.join(untyped)}"
	for call in calls(tree):
		called = name_of(call.func)
		if called in ("sql", "multisql") and call.args and not isinstance(call.args[0], ast.Constant):
			yield call.lineno, "built-sql", "the query is not one fixed text"
		if called in ("eval", "exec", "safe_eval", "system", "Popen"):
			yield call.lineno, "runs-code", called
	for number, line in enumerate(text.split("\n"), 1):
		if re.search(r"ignore_permissions\s*=\s*True|set_user\(", line):
			yield number, "skips-permissions", line.strip()


def scan_frontend(text):
	for number, line in enumerate(text.split("\n"), 1):
		for rule, pattern in FRONTEND:
			if pattern.search(line):
				yield number, rule, line.strip()[:120]
	# A tag is often written over several lines, so this one looks at the whole tag.
	for tag in re.finditer(r"<a\b[^>]*_blank[^>]*>", text):
		if "noopener" not in tag.group():
			yield text.count("\n", 0, tag.start()) + 1, "new-tab", "link without noopener"


def main():
	sys.stdout.reconfigure(encoding="utf-8")
	if set(sys.argv[1:]) - {"--all"}:
		sys.exit(__doc__)
	found = looked = 0
	for name in files("--all" in sys.argv):
		if Path(name).suffix not in (".py", ".js", ".ts", ".vue", ".mjs", ".sh", ".md", ".json", ".yml", ".toml", ".css"):
			continue
		text = (ROOT / name).read_text(encoding="utf-8")
		results = [
			(n, "secret", "looks like a key or password")
			for n, line in enumerate(text.split("\n"), 1)
			if SECRET.search(line)
		]
		if name.startswith("crm/") and name.endswith(".py") and "/tests/" not in name and "test_" not in name:
			try:
				results += scan_python(text)
			except SyntaxError as error:
				results.append((error.lineno or 0, "not-read", "this Python is too old for the file; use a newer one"))
		elif name.startswith("frontend/src/") and name.endswith((".vue", ".js", ".ts")):
			results += scan_frontend(text)
		looked += 1
		for line, rule, detail in sorted(results):
			found += 1
			print(f"{name}:{line}  {rule}  {detail}")
	print(f"{found} places to look at, in {looked} files.")


if __name__ == "__main__":
	main()
