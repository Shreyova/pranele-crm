"""Count the tokens of your own Claude Code chats about Pranele: numbers and branch names only, no chat text.

It reads the chat files on this computer and changes nothing. Usage: python -I usage.py
"""

import collections
import glob
import json
import os

rows = []


def text_length(content):
	"""Length of the text. Pictures are left out: their size in the file says nothing about tokens."""
	if isinstance(content, str):
		return len(content)
	return sum(len(x.get("text", "")) for x in content or [] if isinstance(x, dict))


def first_text(content):
	return next(
		(x.get("text", "") for x in content or [] if isinstance(x, dict) and x.get("type") == "text"), ""
	)


def load(f):
	calls, res, names, br, skills, day = {}, {}, {}, collections.Counter(), 0, ""
	seen, typed = set(), set()
	for l in open(f, encoding="utf-8", errors="ignore"):
		try:
			d = json.loads(l)
		except ValueError:
			continue
		day = day or (d.get("timestamp") or "")[:10]
		if d.get("gitBranch"):
			br[d["gitBranch"]] += 1
		m = d.get("message") or {}
		if m.get("usage"):
			calls[m.get("id")] = (m["usage"], m.get("model"))
		# A skill that a person starts by typing has no Skill call, only this mark at the start of the message.
		text = m.get("content") if isinstance(m.get("content"), str) else first_text(m.get("content"))
		if d.get("type") == "user" and text.startswith("<command-") and "<command-name>/pranele-" in text:
			typed.add(d.get("uuid"))
		for x in m.get("content") if isinstance(m.get("content"), list) else []:
			if not isinstance(x, dict):
				continue
			if x.get("type") == "tool_use":
				names[x["id"]] = x["name"].split("__")[-1]
				if x["name"] == "Skill" and x["id"] not in seen:
					skills += 1
				seen.add(x["id"])
			if x.get("type") == "tool_result":
				res[x.get("tool_use_id")] = text_length(x.get("content"))

	def g(k):
		return sum(u.get(k) or 0 for u, _ in calls.values())

	size = collections.Counter()
	for i, n in res.items():
		size[names.get(i, "other")] += n
	return dict(
		day=day,
		br=br,
		skills=skills + len(typed),
		n=len(calls),
		new=g("input_tokens") + g("cache_creation_input_tokens"),
		old=g("cache_read_input_tokens"),
		out=g("output_tokens"),
		size=size,
		models={m for _, m in calls.values() if m and "<" not in m},
	)


root = os.path.expanduser("~/.claude/projects")
for f in glob.glob(root + "/*pranele-crm*/*.jsonl"):
	s = load(f)
	if s["n"] < 5:
		continue
	h = [load(x) for x in glob.glob(f[:-6] + "/**/*.jsonl", recursive=True)]
	rows.append((s["day"], os.path.basename(f), s, h))
print(
	"| Day | Branches | Models | Steps | New text | Re-read | Written | Per step | Skills | Helpers | Helpers new | What filled the chat |"
)
print("|" + "---|" * 12)


def M(n):
	return f"{n / 1e6:.2f}M"


for day, _, s, h in sorted({r[1]: r for r in rows}.values(), key=lambda r: r[0])[-20:]:
	b = [x for x, _ in s["br"].most_common() if x not in ("HEAD",)][:3]
	t = sum(s["size"].values()) or 1
	top = ", ".join(f"{k} {v * 100 // t}%" for k, v in s["size"].most_common(3))
	print(
		f"| {day} | {', '.join(b)} | {', '.join(sorted(s['models']))} | {s['n']} | {M(s['new'])} | {M(s['old'])} | {M(s['out'])} | {(s['new'] + s['old']) // s['n'] // 1000}k | {s['skills']} | {len(h)} | {M(sum(x['new'] for x in h))} | {top} |"
	)
