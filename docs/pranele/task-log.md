# Task log

One row per task; update it with every change. **Done**: every requirement is verified and the work is in `main`. **Ready to merge**: verified, not merged. **Partial** names what is left. How a task runs: `docs/pranele/rules.md`.

| Task | Status | What was done | Where | Evidence | Left to do |
|---|---|---|---|---|---|
| E1 Theme | Partial | Colours, shadows, focus ring and the Geist font of the design system, in light and dark | Branch `feat/pranele-theme`: `tokens.css`, `theme.css`, `fonts/` | Tokens compared with the design system on 2026-12-31; unit tests; seen in a browser. By the builder, before these steps existed | Security, Standards and Review steps; pull request |
| E1 App frame | Partial | Header, main menu and sub-menu on the computer | Branch `feat/pranele-app-shell` (starts from the theme): `shell/`, `pages.js`, `navigation.js` | `praneleNavigation.test.js` (14 tests); seen in a browser in light and dark. By the builder, before these steps existed | `tasks/E1-frame.md` |
| E2 Today | Not started | | | | |
| E3 Trips | Not started | | | | |
| E4 Suppliers | Not started | | | | |
| E5 Clients | Not started | | | | |
| E6 Packages | Not started | | | | |
| E7 Settings | Not started | | | | |
| E8 Reports | Not started | | | | |
| UI consistency and colour | Partial | 18 fixes that make the screens, buttons, words and colours the same everywhere, one pull request each | Branches `fix/…` and `feat/…` of January 2027 | Unit tests and a browser check named in each pull request | The pull requests still open |
