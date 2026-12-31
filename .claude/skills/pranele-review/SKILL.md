---
name: pranele-review
description: Review a finished Pranele CRM change with fresh eyes and rank what is wrong. Use when asked to review a Pranele CRM branch or task, or before shipping it.
---

# Pranele review

For a Medium or Large task the builder must not be the only judge: give it to a new `pranele-reviewer` agent. Medium: the same agent does `pranele-security` too. Small: read your own diff once more, and write "by the builder".

The agent can only read, so first make the diff outside the project: `git diff $(git merge-base origin/main HEAD) > <scratch folder>/<ID>.diff`, and name new files git does not track yet. Give it this file, the task file, the scan results and that path, but not your own opinion. Confirm each serious finding yourself.

## Questions
1. **Scope:** does it do every row in scope, and nothing that was not asked? Does it match the wireframe and the mode matrix?
2. **Truth:** is every number and label right for every status, for no records and for a failed request? Does the list behind a number show the same records?
3. **Access:** what does someone with fewer rights see, also when opening the address directly?
4. **Existing CRM:** does something that worked before still work: saved views, filters, phone, shortcuts, the original Frappe pages?
5. **Siblings:** is the same change needed for Lead and Deal, list and board, computer and phone?
6. **Speed:** many requests for one page, or a request for every row?
7. **Updates:** will the next Frappe CRM update clash with it?
8. **People:** translations, plain messages, loading, empty and error states, keyboard, light and dark?
9. **Tests:** would they fail if the feature broke?

## Result
- Each finding needs a file, a line and a concrete case where it goes wrong.
- **Serious:** wrong access or numbers, a requirement not met, something that worked is broken. `Review` is `failed`; back to `pranele-build`.
- **Small:** fix it now only if quick and safe, otherwise list it as left to do.
- A code change makes the later steps `waiting` again; the second round covers only the fix.
- No serious finding: `passed`, with the fingerprint.

Next step: `pranele-ship`.
