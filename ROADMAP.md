# Roadmap

This roadmap is ordered by expected user impact rather than implementation difficulty.

## P0 — Reliability and testability

- Extract parsing, matching, and ranking into pure modules with unit tests.
- Add regression tests for the first/default omnibox suggestion, rapid Enter, no-match fallback, and `:` mode.
- Add a compatibility test for every catalogued `chrome://` path.
- Record matcher benchmarks for 1k, 10k, 20k, and 100k entries.

## P1 — Better daily workflow

- Search and switch to open tabs instead of opening duplicates.
- Add recently closed tabs and tab groups.
- Recognize direct URLs without requiring `https://`.
- Add custom commands and user-defined aliases.
- Learn from accepted results and allow pinning/favorite boosts.
- Highlight the actual matched characters in omnibox descriptions.

## P1 — Search quality

- Replace the greedy subsequence scorer with a dynamic-programming matcher.
- Add fzf-like operators: exact, prefix, suffix, negation, and OR.
- Add URL-aware normalization, tracking-parameter cleanup, and canonical deduplication.
- Add optional pinyin/romaji aliases without sending data off-device.
- Provide ranking schemes tuned for history, bookmarks, paths, and commands.

## P1 — Performance

- Persist the index in IndexedDB so Manifest V3 worker suspension does not force a full rebuild.
- Apply incremental bookmark/history updates rather than invalidating the entire index.
- Make history depth configurable instead of using a fixed 20,000-item cap.
- Debounce index refresh and collect local timing diagnostics.

## P2 — Privacy and distribution

- Make browsing-history access optional, with bookmark-only mode available at install time.
- Add an options page for result count, ranking weights, history window, and command catalog.
- Support Chromium variants by mapping `chrome://` commands to browser-specific internal schemes where possible.
- Prepare Chrome Web Store listing assets, privacy disclosures, and review instructions.

## P2 — Project maintenance

- Add automated browser-level integration tests.
- Add signed release checksums and reproducible ZIP builds.
- Publish release notes and maintain a compatibility matrix.
- Add localization through Chrome `_locales` resources.
