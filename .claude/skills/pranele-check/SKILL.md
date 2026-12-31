---
name: pranele-check
description: Check a Pranele CRM screen in a real browser, take screenshots and make one shareable HTML report with test cases and results. Use when asked for a manual check, screenshots or a test report, or before shipping a screen.
---

# Pranele screen check

Cases are written before the feature is built, and run after it. Who runs them depends on the size (`pranele-task`).

## 1. Write the cases
One file for each task: `docs/pranele/checks/<ID>-<name>.mjs`, in the shape of `example.mjs`.
- Cover the normal flow, a Sales User next to a Sales Manager, no records, and a failed request.
- For every changed screen: widths 360, 768, 1024 and 1360 with long names, and light and dark. Nothing sticks out, every button can be used.
- Check the words and numbers, not only that something is there. A count is compared with the list it opens.
- Extra sample records go in `<ID>-<name>.seed.py`. Invent them; never use real people or customer data.

## 2. Prepare a test site
- `bash .claude/skills/pranele-test/scripts/site.sh up <name> [extra seed file ...]` builds the code, makes `tmp-<name>.localhost` with sample people and records, and serves it. `source` the settings it prints.
- When finished, also after a failure: `site.sh down <name>`. It deletes everything and checks that nothing is left.
- The user's own local site is http://127.0.0.1:8010/crm. Look at it if asked, but do not test on it or change its data.
- The runner uses the installed Chrome and `playwright-core`. Install that in the scratch folder, not in the project.

## 3. Run
```bash
source <settings printed by site.sh>
PW_DIR=<scratch folder> node .claude/skills/pranele-check/scripts/run.mjs docs/pranele/checks/<file>.mjs <output folder>
```
The output folder gets `report.html` (one file, screenshots inside), the pictures and `results.json`. Keep it outside the project: `../pranele-reports/<ID>-<name>/`.

## 4. Look, then judge
- Open every screenshot yourself, next to the wireframe. A passing case can still show a broken layout or raw error text.
- A failure is a finding. Fix the product or report it. Change a case only when the case is wrong, and say so.

## 5. Record
Report what passed, failed and was left alone. Fill in `Check` with the report path and the fingerprint. Travel pages need the `pranele_travel` app on the site: without it their cases are "not run", never "passed".

Next step: `pranele-review`, or back to `pranele-build`.
