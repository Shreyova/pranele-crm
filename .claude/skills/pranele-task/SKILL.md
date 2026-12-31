---
name: pranele-task
description: Take one Pranele CRM task or Zoho epic from idea to ready-to-merge by running the plan, build, test, security, standards, check, review and ship skills in order. Use when asked to start, continue or finish a Pranele CRM task from start to end, or "what is next".
---

# Pranele task

`docs/pranele/rules.md` always applies. This skill decides which step runs next; each step's rules are in its own skill.

| Step | Skill | Ends with |
|---|---|---|
| Plan | `pranele-plan` | Plan and test cases approved by the user |
| Build | `pranele-build` | New tests pass on the task's branch |
| Test | `pranele-test` | Every automatic check passes |
| Security | `pranele-security` | Every place looked at, no serious finding |
| Standards | `pranele-standards` | Existing parts reused, shared CRM files barely touched |
| Check | `pranele-check` | Real screens checked, report made |
| Review | `pranele-review` | No serious finding |
| Ship | `pranele-ship` | Pushed after the user agrees, log updated |

## How to run it
1. **"What is next":** read `docs/pranele/task-log.md` and the open files in `docs/pranele/tasks`, recommend one task with the reason, and stop there.
2. Find the task file `docs/pranele/tasks/<ID>-<name>.md`. None: start at Plan. Otherwise continue at the first step that is not `passed`.
3. Load the step's skill, do it, and update the task file before the next one: the step's row, a History row, and "Continue from here".
4. `failed` goes back to Build, then through the later steps again; after a fix they cover only the fix. The same step failing 3 times becomes `blocked`: stop and tell the user what is needed.
5. Stop for the user at these points only: to approve the plan, to approve commit and push, and before any change in Zoho. In between, ask only when a decision is really theirs.

## Size of the task
Choose it in the plan and tell the user why. In doubt, take the larger one.

| Size | When | Security, Check and Review |
|---|---|---|
| Small | Texts, style or a fix in one place, up to about 50 lines | No helpers: run the scans, look at the changed screen, read your own diff once more |
| Medium | One screen, no server code | One `pranele-reviewer` does security and review together. You go through the screen cases |
| Large | Several screens, the frame around all pages, or any change in `crm/` | A new `pranele-reviewer` for security, another for review, and `pranele-tester` for the cases |

- The one who builds does not judge the result. "By the builder" is not an independent check: write who did each step.
- Every size runs all automatic tests before shipping.
- Documents only: read them once more and ship. No tests.
- You cannot change the model. If a smaller or stronger one fits better, say so once when showing the plan: Sonnet for Small and Medium, Opus for Large.

## Keep the chat short
The whole chat is read again at every step.
- Print only errors, totals and the lines you need. Long output goes to a file in the scratch folder.
- Put independent calls in one step. Start slow commands in the background and wait once.
- While building, run only the tests the change can have broken. Collect all findings, fix them together, then run everything once.
- Give a helper paths, not pasted text, and never use two for the same question.
- One chat for each task. To see what chats cost: `python -I .claude/skills/pranele-task/scripts/usage.py` (numbers only).

## Keep the record
The task file must be enough for another person or a new session to take over at any moment. Update it when a step starts, ends or fails, and before stopping. Taking over: compare "Continue from here" with `git status` and the code fingerprint before trusting it.

## Always
- Never mark a step `passed` that was not run.
- Never merge to `main`, deploy, or use a live site or real people's data.
