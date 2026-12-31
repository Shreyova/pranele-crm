---
name: pranele-standards
description: Check that Pranele CRM code is built well - few changes in shared CRM files, design tokens only, reuse of components, file size, no copies or dead code. Use after pranele-security, or when asked about code quality, structure or reuse.
---

# Pranele standards

## 1. Scan
```bash
python -I .claude/skills/pranele-standards/scripts/scan.py        # --all for all Pranele code
```

| Mark | What to do |
|---|---|
| `shared` | A CRM file outside `frontend/src/pranele`. Can it be done from outside? If not, is the hook as small as it can be? |
| `colour` | A fixed colour. Use a token |
| `repeated` | The same function name twice. Same work: share it. Different work: fine |
| `large` | Does the file do more than one thing? |
| `unused` | Nothing imports it. Delete it, or find out how it is loaded |

## 2. Reuse first
| Need | Look in |
|---|---|
| Buttons, dialogs, badges, menus, inputs | `frappe-ui` |
| Lists, filters, empty states, page header | `frontend/src/components/` (`ViewControls`, `ListViews`, `LayoutHeader`) |
| Users, statuses, field names | `frontend/src/stores/` (`users`, `statuses`, `meta`) |
| Dates, money, text | `frontend/src/utils/` |
| Travel lists, menu, labels | `frontend/src/pranele/pages.js`, `navigation.js` |
| Colours, shadows, sizes | `frontend/src/pranele/tokens.css` |

- A second copy moves to a shared place in the same change. Build no shared piece for one use, and no options nobody needs.

## 3. Structure
- A page loads data and places components. Logic that can be tested is in a plain `.js` file.
- Was a behaviour built for the computer only? Say what the phone shows (`Mobile*.vue`, `AppSidebar.vue`).
- Names say what a thing is, in the words of the product. No `utils2`, `new` or `temp`, no commented-out code, no TODO without an issue.

## 4. Result
- **Serious:** a rule broken, a large change in a shared CRM file that was avoidable, a third copy. `Standards` is `failed`; back to `pranele-build`.
- **Small:** list it. Old problems outside the task become a proposed task of their own.
- Set `Standards` with the fingerprint.

Next step: `pranele-check` if a screen changed, otherwise mark `Check` as passed with "no screen change" and go to `pranele-review`.
