---
name: pranele-test
description: Run every automatic check on the current Pranele CRM code - lint, format, unit tests, build, and server tests when Python changed. Use when asked to test Pranele CRM, before a commit, or to confirm nothing broke.
---

# Pranele test

Runs at any time, with or without a task file. It reports; it does not fix.

## 1. Run
In Git Bash, from the project, with the Pranele containers up (`docker start pranele-crm-mariadb-1 pranele-crm-redis-1 pranele-crm-frappe-1`):

```bash
bash .claude/skills/pranele-test/scripts/run.sh
```

| Option | What it does |
|---|---|
| (none) | Everything |
| `--only <test file>` | One unit test file, path from `frontend/` |
| `--build` | Only copies the code and builds it, to look at it on the local site |
| `--fingerprint` | Only prints the code fingerprint |
| `--force` | Overwrites changes somebody made inside the container's copy. Look at them first |

- **The container has its own copy of the code.** The script copies the current folder into it first, committed or not. Changes made only inside the container stop the script, so that nothing gets lost. Never edit code there.
- Run it in the background and wait once. A check that printed nothing has not passed.
- Lint and format look at changed files only. Old findings in other files are not yours: never reformat them.
- Server tests run only when files in `crm/` changed, and only on a temporary site, because they write test data. Make one with `site.sh up <name>`, `source` the settings it prints, and delete it with `site.sh down <name>`.
- After a change in `frontend/package.json` or `yarn.lock` the script says that packages must be installed in the container.

## 2. Coverage
Passing is not enough. Every requirement in scope has a test or a screen case, with empty, error and fewer-rights cases too. A missing one is a failure of this step.

## 3. Record
Report each check as passed or failed, with the real error. Fill in `Test` with the fingerprint and the number of tests. Never report a check that did not run as passed.

Passed: `pranele-security`. Failed: back to `pranele-build`.
