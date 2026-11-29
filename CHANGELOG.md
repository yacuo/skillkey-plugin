# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-11-29

First public release.

### Added

- SkillKey sidebar panel for DeepSeek Harness, registered through `sidebar.panellist` and the matching `main` page.
- Read-only index of the repositories reviewed on [skillkey.org](https://skillkey.org/): 56 repositories and 2,013 skill names in the initial data snapshot.
- Full-text search across repository names, owners, descriptions and skill names.
- Category filters for All plus the eight SkillKey categories, in a fixed order.
- Sorting by GitHub stars or by name.
- Responsive card grid with 1 / 2 / 3 / 4 / 5 columns, following the breakpoints of the [SkillKey skills directory](https://skillkey.org/skills).
- Page size derived from the current column count (four rows per page), with pagination reset on search, filter, sort or layout change.
- Repository detail view with description, category, star count and the complete skill file list, paginated 20 rows at a time.
- Real GitHub avatars with a deterministic monogram fallback, and compact star formatting.
- Links to the [SkillKey homepage](https://skillkey.org/) and to repository pages such as [skillkey.org/skills/anthropics/skills](https://skillkey.org/skills/anthropics/skills).
- Local development scripts (`ops/start-dev.sh`, `ops/stop-dev.sh`) with a CORS-enabled API stand-in and configurable `SKILLKEY_API_BASE`.

[Unreleased]: https://github.com/yacuo/skillkey-plugin/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/yacuo/skillkey-plugin/releases/tag/v0.1.0
