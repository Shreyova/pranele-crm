# Contributing to Pranele CRM

Thank you for helping. Developers, designers, translators and people who run hotels, farms or travel businesses are all welcome. Please follow our [code of conduct](CODE_OF_CONDUCT.md).

## Before you start

- Look for an existing issue, or open one, so we can agree on the change before you write code.
- Security problems go through [SECURITY.md](SECURITY.md), never a public issue.
- Never commit secrets, `.env` files or real customer data.

## Set up

Follow [Run it on your own machine](https://github.com/Shreyova/pranele-travel#run-it-on-your-own-machine) in the pranele_travel README, then run `pre-commit install` in `apps/crm`. Read [AGENTS.md](AGENTS.md) for where code goes and the rules for API methods.

## Workflow

1. Fork [Shreyova/pranele-crm](https://github.com/Shreyova/pranele-crm) and clone your fork.
2. Branch from `pranele` with a short prefix and a kebab-case name:

   | Prefix | Use for |
   | --- | --- |
   | `feat/` | a new feature |
   | `fix/` | a bug fix |
   | `docs/` | documentation only |
   | `chore/` | tooling, dependencies, clean-up |
   | `sync/upstream-YYYY-MM-DD` | bringing in upstream changes (maintainers) |

3. Commit with [Conventional Commits](https://www.conventionalcommits.org/): `feat: add homestay mode`, `fix: keep guest files private`. Add `!` for a breaking change.
4. Open a pull request from your fork into `Shreyova/pranele-crm:pranele`. Fill in the template, link the issue with `Closes #N`, and add before and after screenshots for any screen you changed.
5. A maintainer reviews and merges. Keep one concern per pull request and the diff small, with no reformatting of code you did not need to touch.

## Tests

Run the tests for what you changed before you open a pull request:

```bash
cd frontend && yarn test:run
bench --site crm-test.localhost run-tests --app crm --module crm.tests.test_<name>
```

Run `pre-commit run --all-files` before you push. Never add a line to `crm/api/agent_api_baseline.txt`.

## Upstream

This is a fork of [Frappe CRM](https://github.com/frappe/crm). Put travel features in [pranele_travel](https://github.com/Shreyova/pranele-travel), not here. Only change CRM code when it can't be done from outside, and keep those changes small so upstream syncs stay easy. Upstream syncs are merged from a Frappe CRM release tag on a `sync/upstream-YYYY-MM-DD` branch.

## Licence

By contributing, you agree that your work is released under this repository's licence (see the LICENSE or license.txt file).
