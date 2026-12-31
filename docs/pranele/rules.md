# Pranele CRM: rules

These add to `AGENTS.md` and `CONTRIBUTING.md`, which stay as they are.

| Rule | Detail |
|---|---|
| Scope | This project is the CRM only, not the PMS. The redesign changes look and layout: no new business features, statuses, DocTypes or fields. Something the design shows but no record holds is left out and named, never invented. |
| What decides | The Zoho text, then the mode matrix (menus, stages, numbers), then the CRM wireframes (layout), then the design system (colours, sizes, components). Two that disagree: ask. Links: `docs/pranele/zoho.local.md`. |
| Where code goes | Pranele's frontend code goes in `frontend/src/pranele/`. A change in any other CRM file is a hook of a few lines, because every one can clash with the next Frappe CRM update. Travel data and rules belong in the `pranele_travel` app, not here. |
| Colours | Only `--pranele-*` tokens from `tokens.css`, or Frappe UI classes that `theme.css` maps to them. No hex values elsewhere. Light and dark must both work. |
| Components | Frappe UI and existing CRM components first, then `frontend/src/pranele/`, then a new one. |
| Text | Every text a person sees goes through `__()`, in sentence case and plain words. |
| States | Every list and card has a loading, an empty and an error state. A failed count shows no number, never 0. |
| Access | A screen shows only what the server returns for the signed-in person. Hiding a menu item protects nothing. A new whitelisted method checks permission, has types on its arguments, and never adds a line to `crm/api/agent_api_baseline.txt`. |
| Keyboard and phone | Links and buttons are real links and buttons, with a label and a visible focus ring. Pages work from 360px wide. |
| Tests | Logic goes in plain `.js` files with a test in `frontend/tests/unit/`. A screen gets cases in `docs/pranele/checks/`. |
| Branches | Never commit on or push to `main`. One task has one branch from the newest `origin/main`, named `feat/E3-trips-board` or `fix/...`, and one pull request to `main`. |
| Commits | As in `CONTRIBUTING.md`: `feat: ...`, `fix: ...`. Commit, push and Zoho changes only after the user agrees. |
| Public repository | No secrets, customer data, names of people, Zoho IDs or internal links in anything git tracks. Those go in files ending in `.local.md`, which git ignores. |

## Steps of a task
Plan, Build, Test, Security, Standards, Check, Review, Ship. The skill `pranele-task` runs them in order. Each task has a file in `docs/pranele/tasks/`, and a row in `docs/pranele/task-log.md`.
