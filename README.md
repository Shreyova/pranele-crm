<div align="center">

<img src="docs/pranele/logo.svg" width="96" alt="Pranele CRM logo" />

<h1>Pranele CRM</h1>

**Enquiries, quotes, itineraries, bookings and trips for small tour and travel operators.**

Prana (ಪ್ರಾಣ – life) + Nele (ನೆಲೆ – abode) = Pranele - The Abode Of Life.

Pranele CRM is the travel side of [Pranele](https://github.com/Shreyova/Pranele), the open-source operating system for small hotels, resorts, vacation rentals and travel operators. It follows a trip from the first WhatsApp message to the journey home, on one page.

[![License: AGPL 3.0](https://img.shields.io/badge/license-AGPL--3.0-2563eb)](LICENSE)
[![Frappe 16](https://img.shields.io/badge/Frappe-16-2563eb)](https://github.com/frappe/frappe)

[**Screens**](#screens) · [**Install**](#install) · [**Development**](#development) · [**Contributing**](CONTRIBUTING.md)

</div>

![The Today page of Pranele CRM: open enquiries, quotes out, departures this week, trips won, today's follow-ups and who is travelling now](docs/screenshots/pranele/today.png)

## What this repository is

This is Pranele's fork of [Frappe CRM](https://github.com/frappe/crm), served at `/crm`. Users see one app, **Pranele CRM**, made of two Frappe apps:

| App | Repository | What it holds |
| --- | --- | --- |
| `crm` | this repository | Frappe CRM with Pranele's look, menu and travel screens |
| `pranele_travel` | [Shreyova/pranele-travel](https://github.com/Shreyova/pranele-travel) | The travel records and rules behind those screens, and the pages that clients and suppliers open by link |

> **Status:** Early stage. The travel CRM is built and in testing with a first agency.

## Screens

The picture above is **Today**, the page an advisor starts from: what needs a reply, which quotes are running out, who leaves this week and who is travelling now. All pictures show a sample agency with made-up clients and suppliers.

**Trips:** every enquiry, trip request and booked trip on one board, by stage. Switch to a list, or to departures by date.

![The Trips board: cards for each trip under New enquiry, Planning, Quote sent and Confirmed](docs/screenshots/pranele/trips.png)

**Plan and price:** Budget, Standard and Premium options side by side, with cost, margin and price per person. Prices come from a supplier's rate contract, a supplier's offer, or by hand.

![The Plan and price tab of a trip: three quote options with their cost, margin and price per person, above the lines they are made of](docs/screenshots/pranele/quote.png)

### Dark mode

Every person can switch to dark mode for their own screen.

![The Today page in dark mode](docs/screenshots/pranele/today-dark.png)

| Trips | Plan and price |
| --- | --- |
| ![The Trips board in dark mode](docs/screenshots/pranele/trips-dark.png) | ![The Plan and price tab in dark mode](docs/screenshots/pranele/quote-dark.png) |

### On a phone

The same pages work in a phone's browser.

| Today | Trips | Plan and price | Bookings |
| --- | --- | --- | --- |
| ![Today on a phone](docs/screenshots/pranele/today-phone.png) | ![The Trips board on a phone](docs/screenshots/pranele/trips-phone.png) | ![The Plan and price tab on a phone](docs/screenshots/pranele/quote-phone.png) | ![A trip's supplier bookings on a phone](docs/screenshots/pranele/bookings-phone.png) |

## What it does

- **Enquiries:** new enquiries by source, with follow-ups and the ones still waiting for a reply.
- **Quotes:** up to three options with margin, in versions, on a page the client can accept online.
- **Itineraries:** a day-by-day plan that the client can approve.
- **Suppliers:** hotels, taxis and guides with rate contracts, price requests and booking requests. A late reply is flagged.
- **Trips:** departures, drivers and guides, trip messages and traveller concerns.
- **Clients:** people, families and companies, and the travellers in each.
- **Packages:** ready-made tours to start a quote from.
- **Reports and settings:** sales reports, team, stages, lead sources and message templates.
- **Many agencies on one site:** each agency sees only its own records.

Everything else is Frappe CRM. Its features and documentation are at [docs.frappe.io/crm](https://docs.frappe.io/crm).

## Install

On a Frappe 16 bench:

```bash
bench get-app https://github.com/Shreyova/pranele-crm --branch main
bench get-app https://github.com/Shreyova/pranele-travel --branch main
bench --site your-site install-app crm
bench --site your-site install-app pranele_travel
bench --site your-site migrate
```

Then open `/crm`.

On Frappe Cloud, add both repositories to the bench group on those branches, deploy, then install both apps on the site.

For a full local test setup, follow [Run it on your own machine](https://github.com/Shreyova/pranele-travel#run-it-on-your-own-machine) in the pranele_travel README.

## Development

- Pranele's screens are in `frontend/src/pranele/`. Changes to any other Frappe CRM file stay as small as we can keep them, so updates from upstream come in cleanly. Travel records and rules go in `pranele_travel`. More in [docs/pranele/rules.md](docs/pranele/rules.md).
- A `crm_dashboard_scope` hook lets other apps limit the dashboard's numbers.
- Pull requests target `main`. The `develop` and `upstream-main` branches are upstream Frappe CRM's.
- Read [AGENTS.md](AGENTS.md) and [crm/api/CONVENTIONS.md](crm/api/CONVENTIONS.md) before adding a whitelisted method. Pre-commit enforces them.
- Frontend: `cd frontend && yarn install && yarn dev`. Tests: `cd frontend && yarn test:run`.
- Server tests: `bench --site <site> run-tests --app crm`.

### Syncing with Frappe CRM

Upstream changes come in through a `sync/upstream-YYYY-MM-DD` branch cut from `main`, merged from a Frappe CRM release tag, tested, and opened as a pull request. Urgent security fixes can come in between releases.

```bash
git remote add upstream https://github.com/frappe/crm.git
git fetch upstream --tags
```

## Contributing

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and follow the [code of conduct](CODE_OF_CONDUCT.md). Join the discussion at [shreyova.discourse.group](https://shreyova.discourse.group). If a bug is in Frappe CRM itself and not in Pranele's changes, please report it to [frappe/crm](https://github.com/frappe/crm/issues) too.

## Security

Please report security problems privately, not in a public issue. See [SECURITY.md](SECURITY.md).

## Built on

- [Frappe CRM](https://github.com/frappe/crm)
- [Frappe Framework](https://github.com/frappe/frappe) and [frappe-ui](https://github.com/frappe/frappe-ui)

We are grateful to the Frappe team and community for their open work. Pranele is an independent project with its own name and brand, and is not affiliated with or endorsed by Frappe.

## License

[GNU Affero General Public License v3.0](LICENSE), the same as Frappe CRM.

## About

Pranele is built by [Shreyova](https://shreyova.com), from Western Ghats, Karnataka. We build open, fair technology for small-town India.
