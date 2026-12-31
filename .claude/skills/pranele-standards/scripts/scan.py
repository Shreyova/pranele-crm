"""List changes in shared CRM files, fixed colours, repeated functions, large and unused Pranele files.

Usage: python -I scan.py [--all]
Without --all it shows only what touches files changed since origin/main.
"""

import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
OURS = "frontend/src/pranele/"
MAX_LINES = 400
# Names every page has.
COMMON = {"load", "open", "close", "save", "submit", "reset", "reload", "toggle", "clear", "refresh"}
CODE = (".js", ".ts", ".vue")
FUNCTION = re.compile(r"^(?:export )?(?:async )?function (\w+)", re.M)
COLOUR = re.compile(r"#[0-9a-fA-F]{3,8}\b(?!['\"]?\s*\})|\brgba?\(\s*\d")


def git(*args):
	result = subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True, encoding="utf-8")
	if result.returncode:
		sys.exit(f"git {' '.join(args)} failed: {result.stderr.strip()}")
	return [line for line in result.stdout.split("\n") if line]


def main():
	sys.stdout.reconfigure(encoding="utf-8")
	if set(sys.argv[1:]) - {"--all"}:
		sys.exit(__doc__)
	base = git("merge-base", "origin/main", "HEAD")[0]
	new = git("ls-files", "-o", "--exclude-standard")
	changed = {*new, *git("diff", "--name-only", "--diff-filter=d", base)}
	names = {n for n in [*git("ls-files", "frontend/src"), *new] if n.startswith("frontend/src/")}
	texts = {n: (ROOT / n).read_text(encoding="utf-8") for n in sorted(names) if n.endswith((*CODE, ".css")) and (ROOT / n).is_file()}
	ours = {n for n in texts if n.startswith(OURS)}
	shown = ours if "--all" in sys.argv else ours & changed
	found = []

	for line in git("diff", "--numstat", base):
		added, removed, name = line.split("\t")
		if not name.startswith((OURS, "docs/pranele/", ".claude/", "frontend/tests/")) and name != "CLAUDE.md":
			found.append(f"shared    {name}  +{added} -{removed}")
	for name in new:
		if not name.startswith((OURS, "docs/pranele/", "frontend/tests/")):
			found.append(f"shared    {name}  new file")

	places = defaultdict(set)
	for name, text in texts.items():
		for function in set(FUNCTION.findall(text)) - COMMON:
			places[function].add(name)
	for function, files in sorted(places.items()):
		if len(files) > 1 and files & shown:
			found.append(f"repeated  {function}  {len(files)} files: {', '.join(sorted(files))}")

	for name in sorted(shown):
		text = texts[name]
		if text.count("\n") > MAX_LINES:
			found.append(f"large     {name}  {text.count(chr(10))} lines")
		if not name.endswith("/tokens.css"):
			for number, line in enumerate(text.split("\n"), 1):
				if COLOUR.search(line):
					found.append(f"colour    {name}:{number}  {line.strip()[:90]}")
		imported = re.compile(rf"[/\"']{re.escape(Path(name).stem)}(\.vue|\.js|\.ts|\.css)?[\"']")
		if not any(imported.search(other) for path, other in texts.items() if path != name):
			found.append(f"unused    {name}")

	print("\n".join(found))
	print(f"{len(found)} places to look at, in {len(shown)} Pranele files.")


if __name__ == "__main__":
	main()
