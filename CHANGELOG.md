# Changelog

All notable changes to OmniFZF are documented here.

## [0.2.0] - 2026-07-21

### Added

- `:` mode for fuzzy-searching common Chrome internal pages.
- Chinese and English aliases for built-in pages.
- Fallback to `chrome://chrome-urls/` when no internal page matches.

### Fixed

- Correctly opens the initially highlighted first omnibox result.
- Avoids losing rapid Enter actions while suggestion state is updating.
- Uses Chrome's configured default search provider when no local result matches.

## [0.1.0] - 2026-07-20

### Added

- Initial fuzzy search across bookmarks and browsing history.
- Bookmark-only and history-only prefixes.
- Frecency-aware ranking and local index caching.
