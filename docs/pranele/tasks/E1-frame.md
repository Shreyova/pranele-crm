# E1 Frame: menus and header like the wireframes

- Zoho: epic E1, no item of its own
- Branch: `feat/pranele-app-shell`, not merged, starts from `feat/pranele-theme`
- Size: Large, because it is the frame around every page

## Steps
Status is `waiting`, `passed`, `failed` or `blocked`. "Code" is the fingerprint printed by the `pranele-test` script: a pass counts only for the code it was run on.

| Step | Status | Code | Result |
|---|---|---|---|
| Plan | waiting | - | Written, not approved yet |
| Build | waiting | | |
| Test | waiting | | |
| Security | waiting | | |
| Standards | waiting | | |
| Check | waiting | | |
| Review | waiting | | |
| Ship | waiting | | |

## Continue from here
- **State:** the frame itself (header, main menu, sub-menu) is committed on the branch, on one computer only. Nothing below is built.
- **Next:** the user approves this plan. Then part 1.
- **Watch out:** `origin/main` moved after the branch was made (Frappe CRM 16.10.0); merge it first. `pranele_travel` is installed on the local site since 2026-12-31. The statuses and fields below were read in its code.

## The task in our words
An advisor sees the menus of the wireframes: what needs doing today, trips by stage, and how many there are. Every list that can be opened today stays reachable. No new data.

## Requirements
| ID | Requirement | Source | Record and field | In scope | Part | Test | Result |
|---|---|---|---|---|---|---|---|
| R1 | "Agency" leaves the main menu; its pages are under Settings | Mode matrix | Travel Agency, Agency Application, Travel CRM Settings | Yes | 1 | T1 | |
| R2 | Today: Briefing, Follow-ups, Waiting on suppliers, Departing this week | Mode matrix | CRM Task `status`, `due_date`; Booking Request; Trip | Yes | 2 | T2 | |
| R3 | "Waiting on suppliers" also counts Price Requests that wait for offers | Mode matrix | Booking Request and Price Request | No: one menu item opens one list. Goes to E2 Today | | | |
| R4 | Trips: New enquiry, Planning, Quote sent, Confirmed, Travelling, Done | Mode matrix | CRM Lead, CRM Deal and Trip `status` | Yes | 2 | T3 | |
| R5 | Trips views: All trips, Did not go ahead, My trips | Mode matrix | Several records in one view | No: needs the board, E3 | | | |
| R6 | Suppliers: Price requests, Bookings to confirm | Mode matrix | Price Request, Booking Request `status` | Yes | 2 | T3 | |
| R7 | Suppliers by type | Mode matrix | Travel Supplier `supplier_type` | Yes | 2 | T3 | |
| R8 | A number beside menu items, for the records the person may see | Wireframes | The same filters as the list | Yes | 3 | T4, T5 | |
| R9 | Agency name and "Agency · 4 advisors" in the header | Wireframes, mode matrix | Travel Agency `agency_name`, `users` | Yes | 4 | T6 | |
| R10 | Solo, Agency and Operator hide or show menu items | Mode matrix | Travel Agency `users`, Tour Package `active`, Rate Contract | Yes | 4 | T6 | |
| R11 | Every list in today's menu stays reachable, also on the phone | Epic E1 | | Yes | 1 | T1 | |
| R12 | Details and Agent panel on the right | Wireframes | | No: a task of its own | | | |
| R13 | No fixed colours in `ShellHeader.vue` | Rules | | Yes | 1 | Standards scan | |

## Parts
| Part | What works after it | Requirements | Status |
|---|---|---|---|
| 1 | Settings holds the agency pages, nothing is lost | R1, R11, R13 | waiting |
| 2 | Menu items open their part of a list | R2, R4, R6 | waiting |
| 3 | Numbers beside the items | R8 | waiting |
| 4 | The mode sets the menu and the header | R9, R10 | waiting |

## Design
- A menu item may carry filters. It opens its list with `?menu=<item>` in the address, and the list adds those filters.
- Shared CRM files that change, and why: `ViewControls.vue`, because every list builds its filters there; `AppSidebar.vue`, so that the phone menu marks the right item.
- Numbers come from `frappe.client.get_count`, which applies the person's permissions. A failed count shows no number.

## Test cases
| ID | Requirement | Type | Steps | Expected |
|---|---|---|---|---|
| T1 | R1, R11 | unit, screen | Menu for a Sales User, a Sales Manager and a System Manager | No Agency module; every list once; Settings opens for all three |
| T2 | R2 | unit, screen | Follow-ups with an overdue and a later task | Only the overdue one |
| T3 | R4, R6 | unit | Each item | The statuses of the mode matrix |
| T4 | R8 | screen | Compare a number with the list it opens | The same |
| T6 | R9, R10 | unit, screen | Agencies with 1 user, 2 users, and 2 users with an active package | Solo, Agency, Operator |
| T5 | R8 | screen | Block the count request; a Sales User | No number, page works; only own records counted |

## Questions
| Question | Recommended | Answer |
|---|---|---|
| Which way into `pranele_travel`? | Sign in to GitHub on this computer | Done by the user on 2026-12-31 |
| Deals with Frappe CRM's old statuses (Qualification, Negotiation, ...) are in no stage. Show them? | No: they stay in the Trip requests list. Agencies start with the travel statuses | |

## History
| When | Step | Who | What was done | Result |
|---|---|---|---|---|
| 2026-12-31 | Plan | Claude | Written from the mode matrix and two wireframes, Today and Trips board | Waits for approval |

## Notes
- The local site has both kinds of Deal status: Frappe CRM's own, and New, Quoted and Negotiating from `pranele_travel`.
