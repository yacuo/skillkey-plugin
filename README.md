# SkillKey for DeepSeek Harness

[![Listed on DSH Plugin](https://dsh-plugin.org/badges/listed.svg)](https://dsh-plugin.org/plugins/yacuo/skillkey-plugin)
[![Listed on SkillKey](https://skillkey.org/badges/listed.svg)](https://skillkey.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-22c55e?style=flat-square)](LICENSE)

**Discover agent skill repositories without leaving DeepSeek Harness.**

[SkillKey](https://skillkey.org/) is a curated index of skill repositories for coding agents — what each repository contains, who maintains it, and where to get it. This plugin puts that index in the DSH sidebar: browse the repositories, search across repository and skill names, and preview every skill file a repository ships. The full listing, install instructions and maintenance details stay on [skillkey.org](https://skillkey.org/), where they are always current.

> The built-in `/skill` command invokes skills you have already installed. This plugin is for the step before that: discovery.

## Features

- **Sidebar panel** — SkillKey sits next to the built-in Plugins and Schedules entries, not inside Settings.
- **Curated catalogue** — only repositories with a published SkillKey page are listed (56 repositories / 2,013 skills at the 0.1.0 data snapshot).
- **Search** — matches repository name, owner, description and skill names at once.
- **Category filters** — All plus the eight SkillKey categories: Development, Infra, Design, Automation, Research, Documents, Security, Growth.
- **Sorting** — by GitHub stars or by name.
- **Responsive card grid** — 1 / 2 / 3 / 4 / 5 columns depending on viewport width, aligned with the [SkillKey skills directory](https://skillkey.org/skills).
- **Pagination that respects the grid** — four rows per page, so the page size follows the current column count.
- **Repository detail view** — full description, category, star count and the complete skill file list, paginated 20 at a time.
- **Every outbound link points to SkillKey** — homepage, repository pages such as [skillkey.org/skills/anthropics/skills](https://skillkey.org/skills/anthropics/skills), and the public API at [api.skillkey.org](https://api.skillkey.org).
- **Read-only by design** — no install/uninstall actions, no local skill management, no credentials, no model calls, no token cost.

## Install

### From source

Requires Node.js ≥ 22.6 and a DSH installation with the `web` profile.

```bash
git clone https://github.com/yacuo/skillkey-plugin.git
cd skillkey-plugin
npm install
npm run build
dsh plugin --profile web add file:$PWD
```

Restart `dsh web`, refresh the page, and open **SkillKey** in the left sidebar.

The npm package is named `dsh-plugin-skillkey`. Until the first registry release, install from the checkout above.

## Usage

1. Open **SkillKey** from the sidebar.
2. Filter by category, search by repository or skill name, and sort by stars or name.
3. Click a repository card to see its description and complete skill file list inside the panel.
4. Click **Open on SkillKey**, or any skill row, to open the matching repository page on [skillkey.org](https://skillkey.org/). For example: [skillkey.org/skills/anthropics/skills](https://skillkey.org/skills/anthropics/skills).
5. The brand in the header, **Open site** and the footer all lead to the [SkillKey homepage](https://skillkey.org/).

The plugin deliberately keeps the deep content on the site: install commands, FAQ and source verification are maintained there, and the panel renders a cached copy of the index. A fork of this panel can therefore never drift out of date.

## Data source

The panel reads exactly one endpoint:

```text
GET https://api.skillkey.org/index.en.json
```

The payload contains only reviewed repositories, with their skill names:

```json
{
  "generatedAt": "2026-11-29T00:00:00.000Z",
  "locale": "en",
  "total": 56,
  "items": [
    {
      "id": "anthropics/skills",
      "ownerSlug": "anthropics",
      "slug": "skills",
      "name": "Anthropic Skills",
      "author": "Anthropic",
      "description": "Anthropic's official Skills repository …",
      "category": "development",
      "categoryLabel": "Development",
      "stars": 200574,
      "skills": ["docx", "pdf", "pptx", "…"]
    }
  ]
}
```

- Roughly 19 KB gzipped for the current catalogue, so the whole index fits in one request.
- `Access-Control-Allow-Origin: *` — the browser fetches it directly; the plugin has no server side.
- Responses are cached by the API for five minutes, and the client keeps an in-memory copy for five minutes as well.

Related public endpoints used elsewhere on the site:

| Endpoint | Contents |
| --- | --- |
| [`catalog.en.json`](https://api.skillkey.org/catalog.en.json) | Full repository catalogue |
| [`stats.json`](https://api.skillkey.org/stats.json) | Category counts |
| [`about.json`](https://api.skillkey.org/about.json) | Service metadata |

Human-readable pages live on the main site: the [skill directory](https://skillkey.org/skills), individual repositories such as [anthropics/skills](https://skillkey.org/skills/anthropics/skills), and the [homepage](https://skillkey.org/).

## Architecture

The browser bundle follows **Feature-Sliced Design**, with dependencies pointing downward only. Every slice exposes a public `index.ts`.

```text
src/
├─ app/          entry, style injection, slot registration
├─ pages/        skills-index — page composition and page-level state
├─ widgets/      repo-card · repo-skills-view
├─ features/     repo-search · category-filter · pagination
├─ entities/     skill-repo — types, index loading, normalisation
└─ shared/       config, formatting helpers, icons, avatar, logo
```

The host half ([index.js](./index.js)) is an empty `apply()`: the package only needs to exist in the Loader so `dsh-client-modules` can serve the browser bundle. Slot wiring happens in [src/app/index.tsx](./src/app/index.tsx), which registers `sidebar.panellist` and the matching `main` page.

The build produces a single CommonJS browser bundle via tsdown; React and `react/jsx-runtime` are resolved from the host module table at runtime.

## Development

```bash
npm install
npm run typecheck   # tsc --noEmit
npm test            # node --test
npm run build       # production bundle → client/client.js
```

### End-to-end against local data

The repository ships with two operator scripts for running the panel against a local copy of the SkillKey API. They expect a `skillkey-api` checkout as a sibling directory:

```bash
# generate public/index.en.json once in the sibling API project
(cd ../skillkey-api && npm run build)

# local API on :7842, build, sync into the profile, restart dsh web on :7923
./ops/start-dev.sh

# reuse the current bundle / use https://api.skillkey.org instead
./ops/start-dev.sh --skip-build
./ops/start-dev.sh --remote-api

# stop dsh web and the local API
./ops/stop-dev.sh
```

`start-dev.sh` copies `client/`, `index.js`, `package.json` and `cordis.patch.yml` into `~/.dsh/profiles/web/node_modules/dsh-plugin-skillkey`. Re-run it after every source change; the profile copy is not a symlink.

### API origin

The API origin is inlined at build time:

| Variable | Default | Purpose |
| --- | --- | --- |
| `SKILLKEY_API_BASE` | `https://api.skillkey.org` | Origin used for `index.en.json` |

```bash
SKILLKEY_API_BASE=http://127.0.0.1:7842 npm run build
```

Rebuild after changing it. Self-hosted mirrors of the index work the same way, as long as they serve the same payload shape and allow cross-origin reads.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](./CONTRIBUTING.md) for the development setup, the FSD conventions and the review process. By participating you agree to the [Code of Conduct](./CODE_OF_CONDUCT.md).

Two useful rules of thumb:

- **Index in the plugin, detail on the site.** If a feature needs accounts, install actions, local skill management or rich repository pages, it belongs on [skillkey.org](https://skillkey.org/) rather than in this panel.
- **The site is the source of truth.** If a repository is missing, misclassified or outdated in the panel, fix the listing on [skillkey.org](https://skillkey.org/) — the plugin only renders what the public API returns.

If you maintain a skill repository and would like it indexed, the process starts at the [SkillKey homepage](https://skillkey.org/). More DeepSeek Harness plugins are listed in the [DSH plugin market](https://dsh-plugin.org).

## License

[MIT](./LICENSE) © SkillKey

---

Maintained by the SkillKey team · [skillkey.org](https://skillkey.org/)
