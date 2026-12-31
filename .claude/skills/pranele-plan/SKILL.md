---
name: pranele-plan
description: Plan one Pranele CRM task or Zoho epic before any code - scope it from Zoho, the mode matrix and the wireframes, list requirements, parts, test cases and open questions in one task file. Use when asked to plan, scope or prepare a Pranele CRM task.
---

# Pranele plan

Output: `docs/pranele/tasks/<ID>-<name>.md`, copied from [task-template.md](task-template.md). Write no product code here.

## 1. Pick and scope
- Read `docs/pranele/task-log.md`, and `docs/pranele/zoho.local.md` for links, IDs and calls. That file is not in git: if it is missing, ask the user for the links.
- Read the Zoho epic or item in full. If Zoho cannot be reached, say so and work from the design sources. Never guess an ID.
- Is someone else on it? Look at the owner in Zoho, then `git fetch origin` and `git branch -r --list '*<ID>-*'`. If yes: stop and say who.
- An epic is usually too large for one pull request. Propose tasks of one screen each, and take one. Create Zoho items only after the user agrees.
- Read the matching `CRM-*` wireframe, its part of the mode matrix, and the README of each design component it uses. Ignore every `PMS-*` file.
- Look at what the code has already. For travel records, read the field names in the `pranele_travel` app. Never guess a field, a status or an API name: without that app, put it under Questions.

**Lose nothing.** Go through every source from top to bottom. Everything it shows or asks for gets one row in Requirements: each menu item, card, number, button and state.
- For each row name the record and field it comes from. None exists: mark it "Out, no data" and tell the user. The redesign adds no features.
- The user drops or changes something: keep the row, with who decided and when.
- Write the task in two or three sentences of your own at the top, so that the user sees at once whether it was understood.

**Parts.** A part works and can be tested alone, such as "the board shows each stage". Two to six for a Medium or Large task, the riskiest first. Every requirement in scope belongs to one.

## 2. Design
- New code in `frontend/src/pranele/`. Name every shared CRM file that must change, and why it cannot be done from outside.
- Which existing component or API is reused? Read data with `createResource`, `createListResource` or `call` on methods that already check permission.
- What happens on a phone, in dark mode, with no records, with thousands of records, and for someone with fewer rights?

## 3. Test cases
One or more for each requirement, before any code, marked `unit` or `screen`. Cover the normal flow, each empty and error state, a Sales User next to a Sales Manager, very long text, light and dark, and a phone.

## 4. Agree
- Put decisions that belong to the user under Questions, each with a recommended answer. Decide the rest yourself.
- Compare the sources with the Requirements table once more.
- Show a short summary in simple English: the task in your words, the parts, what is left out, the size and the questions. Set `Plan` to `passed` only after the user approves.

## Changing Zoho
Only after the user agreed to that item and that change. Read it again afterwards, and report it only if Zoho shows it. Write it in History.

Next step: `pranele-build`.
