# Contributing

Thanks for taking the time to improve **SkillKey for DeepSeek Harness**. This document covers the setup, the conventions this repository follows, and what to expect from review.

## Before you start

- **Scope.** This plugin is a read-only index of the repositories listed on [skillkey.org](https://skillkey.org/). Features that need accounts, install/uninstall actions, local skill management, or rich repository pages belong on the site, not in the panel.
- **Content lives on the site.** Descriptions, category labels, star counts and skill names all come from the public API. To add or correct a repository, use the listing flow on [skillkey.org](https://skillkey.org/); changes here cannot fix a missing entry.
- **Bugs and ideas.** Search the [issue tracker](https://github.com/yacuo/skillkey-plugin/issues) first, then open an issue with the DSH version, the profile you run, and reproduction steps. UI issues are much easier to act on with a screenshot and the viewport width.

## Development setup

Prerequisites:

- Node.js ≥ 22.6
- A working `dsh` CLI with the `web` profile
- Optional: a sibling `skillkey-api` checkout, if you want to run against local data instead of the public API

```bash
git clone https://github.com/yacuo/skillkey-plugin.git
cd skillkey-plugin
npm install
npm run build
dsh plugin --profile web add file:$PWD
```

Then restart the host and open the **SkillKey** entry in the sidebar.

### Running against local data

```bash
(cd ../skillkey-api && npm run build)   # writes skillkey-api/public/index.en.json
./ops/start-dev.sh                      # local API :7842 + dsh web :7923
./ops/start-dev.sh --skip-build         # reuse the current client bundle
./ops/start-dev.sh --remote-api         # use https://api.skillkey.org instead
./ops/stop-dev.sh                       # stop dsh web and the local API
```

The scripts sync `client/` and the host files into `~/.dsh/profiles/<profile>/node_modules/dsh-plugin-skillkey` and restart `dsh web`. Re-run them after every source change; the installed copy is not a symlink.

To point the build at another API origin:

```bash
SKILLKEY_API_BASE=http://127.0.0.1:7842 npm run build
```

## Project layout

The client follows **Feature-Sliced Design**:

```text
src/
├─ app/          entry, slots, style injection
├─ pages/        skills-index
├─ widgets/      repo-card, repo-skills-view
├─ features/     repo-search, category-filter, pagination
├─ entities/     skill-repo
└─ shared/       config, lib, ui
```

When adding code, keep these rules:

1. **Dependencies point downward only** — `app → pages → widgets → features → entities → shared`. A slice never imports from a layer above it.
2. **Slices speak through `index.ts`** — import `features/pagination`, not `features/pagination/ui/Pagination`.
3. **Keep UI strings English.** The panel, the API payload and the documentation are all English; there is no locale layer.
4. **All site URLs live in [`src/shared/config`](./src/shared/config/index.ts).** Do not scatter `skillkey.org` links through components.
5. **No new runtime dependencies** without discussing it in an issue first. React and the host modules are provided by DSH.
6. **The panel stays read-only.** No credentials, no model calls, no disk access, no plugin-side proxy.

## Checks

Run these before opening a pull request:

```bash
npm run typecheck
npm test
npm run build
```

`npm test` uses the built-in `node --test` runner. If you change formatting, pagination or normalisation logic, add or update a test in [`tests/`](./tests).

## Pull requests

- Open one focused PR per concern; avoid mixing refactors with behaviour changes.
- Describe **what** changed and **why**, and include before/after screenshots for UI work. Mention the viewport width, since the grid switches between one and five columns.
- Update [README.md](./README.md) when user-facing behaviour or commands change, and add a [CHANGELOG.md](./CHANGELOG.md) entry under `Unreleased`.
- Keep commit messages short and imperative, for example `fix: reset pagination when the grid column count changes`.
- CI must be green. A maintainer will review for scope, accessibility and consistency with the site at [skillkey.org](https://skillkey.org/).

## Code of conduct

This project follows the [Code of Conduct](./CODE_OF_CONDUCT.md). Please be direct about code and generous with people.

## Questions

For anything that is not a bug or a feature request — listing questions, data corrections, partnership — start at [skillkey.org](https://skillkey.org/). For other DeepSeek Harness plugins, see the [DSH plugin market](https://dsh-plugin.org).
