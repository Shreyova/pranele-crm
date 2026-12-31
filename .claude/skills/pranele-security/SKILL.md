---
name: pranele-security
description: Check the security of a Pranele CRM change - permissions, leaks, unsafe HTML, input and secrets - with a scan and a guided read. Use after pranele-test, or when asked for a security check.
---

# Pranele security

It finds and proves problems; `pranele-build` fixes them. Who does it depends on the size (`pranele-task`). Run the scan yourself in every case, and confirm each serious finding before acting on it.

## 1. Scan
```bash
python -I .claude/skills/pranele-security/scripts/scan.py        # --all for every Pranele and server file
```
It lists places to look at, not mistakes. Open every one. An empty list proves nothing.

| Mark | Right only if |
|---|---|
| `raw-html`, `runs-code` | the text can never come from a person |
| `raw-fetch` | Frappe UI's `call` or a resource cannot do it |
| `new-tab` | the link has `rel="noopener"` |
| `no-check-seen` | the method checks access in another way, or returns only the caller's own data |
| `open-to-guests` | everybody on the internet may see the answer |
| `skips-permissions` | access was checked before, on the same record |
| `untyped-input` | never: Frappe refuses wrong types only when the argument has one |
| `built-sql` | no part of the text comes from a request |
| `secret` | it is not a real key or password |

## 2. Read
1. **Who sees it:** does every number, title and list come from a call that applies the person's permissions? `frappe.get_all` and `ignore_permissions` do not.
2. **Hidden is not protected:** someone without the menu item opens the address directly. What do they get?
3. **Links and queries:** values from the address bar are used only as filters or names, never as HTML, code or a place to send people.
4. **Leaks:** no phone number, price, margin or name in a message, console output or browser storage that the person may not see.
5. **Outside text:** notes, emails and WhatsApp messages are shown as text, or through the cleaning CRM already has.
6. **Public repository:** no secret, customer data, Zoho ID or internal link in the diff.

## 3. Try to break it
For a new or changed server method, on a local test site: call it as guest, as a Sales User who has no access to the record, and with wrong and very long values. Prefer a test that stays.

## 4. Result
- Each finding: file, line, who can do what, and how it was proved. "Read in the code" and "tried" are different; say which.
- **Serious:** wrong access, a leak, code or SQL from outside. `Security` is `failed`; back to `pranele-build`.
- **Small:** list it with a recommendation.
- Set `Security` with the fingerprint. Never write "secure": write what was checked and what was not.

Next step: `pranele-standards`.
