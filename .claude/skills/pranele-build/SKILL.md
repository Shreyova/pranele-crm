---
name: pranele-build
description: Build one planned Pranele CRM task - branch, failing tests first, then the smallest code that passes them. Use when asked to build, code, implement or fix a Pranele CRM task that has a plan in docs/pranele/tasks.
---

# Pranele build

Input: a task file with `Plan` passed. Without an approved plan, run `pranele-plan` first. A small fix to a task in progress needs no new plan.

## 1. Branch
- `git status` first. Never move, stash or discard changes that are not from this task.
- `git fetch origin`, then `git switch -c feat/<ID>-<name> --no-track origin/main`. Work that needs a branch which is not merged yet starts from that branch: write it under "Watch out".
- Continuing: if `origin/main` has new commits, merge it into the branch before going on.

## 2. One part at a time
Tests first, then the code, then fill in the part's results. Start no second part while one is half finished.
- Something the sources ask for but the plan forgot: add a row to Requirements. Something nobody asked for: do not build it; write it under Notes.

## 3. Tests first
- `unit`: logic in a plain `.js` file, tested in `frontend/tests/unit/pranele<Name>.test.js`. Run it and see it fail for the right reason.
- `screen`: cases in `docs/pranele/checks/<ID>-<name>.mjs`, as `pranele-check` describes.
- Server code: `frappe.tests.IntegrationTestCase` in `crm/tests/`.

## 4. Code
- Follow the rules and the plan's design. Build only what is in scope.
- While working, run one test file: `bash .claude/skills/pranele-test/scripts/run.sh --only tests/unit/<file>`.
- To see it: `run.sh --build` copies the code to the local site and builds it. Then open http://127.0.0.1:8010/crm.
- Never weaken or delete a test to make it pass. If a test is wrong, fix it and say so in Notes.

## 5. Stop or go on
- The same failure after 3 different attempts: set `Build` to `blocked`, write what was tried, and stop.
- A new decision is needed: add it under Questions and ask. Do not quietly change the scope.
- All parts done: compare the sources with the Requirements table once more, set `Build` to `passed` and the later steps to `waiting`.

Next step: `pranele-test`.
