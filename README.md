<div align="center">

<h1>Pranele CRM</h1>

**Enquiries, quotes, itineraries and trips for small tour and travel operators.**

Part of [Pranele](https://github.com/Shreyova/Pranele), the open-source operating system for small hotels, homestays and travel operators in India.

</div>

## What this repository is

This is Pranele's fork of [Frappe CRM](https://github.com/frappe/crm). Users see one app, **Pranele CRM**, made of two Frappe apps:

| App | Repository | What it holds |
| --- | --- | --- |
| `crm` | this repository | Frappe CRM with Pranele's branding, the Agency menu, travel pages in the sidebar, and display fixes |
| `pranele_travel` | [Shreyova/pranele-travel](https://github.com/Shreyova/pranele-travel) | The travel features: trips, suppliers and rates, packages, quotes, itineraries, booking requests and the client quote page |

We keep this fork as small as we can. Travel features go in `pranele_travel`; this repository only holds changes that can't be made from outside the CRM.

> **Status:** Early stage. The travel CRM MVP is built and in testing with a first agency.

## What Pranele changes

- Pranele branding and the Pranele Blue accent, with white outline fields and buttons.
- An Agency group in the sidebar (agencies, applications, travel settings), shown only to people who can use it.
- Travel record pages and buttons that stay inside the CRM.
- Clearer breadcrumbs, menu names and linked-record titles.
- A `crm_dashboard_scope` hook so other apps can limit dashboard numbers.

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

On Frappe Cloud, add both repositories to the bench group on those branches, deploy, then install both apps on the site.

For a full local test setup, follow [Run it on your own machine](https://github.com/Shreyova/pranele-travel#run-it-on-your-own-machine) in the pranele_travel README.

## Development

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

Issues and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and follow the [code of conduct](CODE_OF_CONDUCT.md). If a bug is in Frappe CRM itself and not in Pranele's changes, please report it to [frappe/crm](https://github.com/frappe/crm/issues) too.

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
