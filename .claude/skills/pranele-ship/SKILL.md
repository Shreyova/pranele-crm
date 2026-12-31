---
name: pranele-ship
description: Hand over a finished Pranele CRM task - confirm every step passed, update the task log, commit, push and prepare the pull request to main. Use when asked to ship, commit, push, hand over or close a Pranele CRM task.
---

# Pranele ship

## 1. Gate
- Every step in the task file is `passed`, for the fingerprint that `bash .claude/skills/pranele-test/scripts/run.sh --fingerprint` prints now. If not, run that step again.
- Every row in scope has a result. An open row means Partial: say so everywhere.
- `git fetch origin`. New commits in `origin/main`: merge them into the branch and run `pranele-test` again.
- If the user wants to ship anyway, name the missing step in the pull request and the log.

## 2. Record
Update the row in `docs/pranele/task-log.md`: **Ready to merge**, **Done** (merged), **Partial** or **Blocked**, with the evidence and what is left. Never write Done for work that was not run.

## 3. Commit and push
- Show the result first. Commit and push only after the user agrees, and never to `main`.
- Stage files by name and read the staged list: no secrets, reports, `.local.md` files or work of others. `.claude` and `CLAUDE.md` are in `.gitignore`, so new files there need `git add -f <file>`.
- Messages as in `CONTRIBUTING.md`: `feat: show trips by stage`. One commit for each coherent change.
- Pull request to `main`: fill in `.github/PULL_REQUEST_TEMPLATE.md`, with before and after screenshots. Tick only what was run. The repository is public: no Zoho IDs, internal links or customer data.
- With `gh`: open it once the user agrees. Without it: give the link `https://github.com/Shreyova/pranele-crm/compare/main...<branch>?expand=1`, with the title and description in the chat ready to paste, and say that it is not open yet.
- The user merges.

## 4. Zoho
Only after the user confirms the item and the text: a short comment with what was done, and the new status. The item becomes Done after the merge, not before.

## 5. After the merge
Confirm that the commits are in `origin/main`. The next task's pull request sets the log row to Done. Then tell the user in simple English what changed, what is left, and the one next task.
