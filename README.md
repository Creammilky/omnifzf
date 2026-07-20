# OmniFZF

[简体中文](README.zh-CN.md)

A local-first, keyboard-driven fuzzy finder for Chrome's omnibox.

Type `fz`, press `Tab`, then fuzzy-search bookmarks, browsing history, or common `chrome://` pages without leaving the address bar.

> OmniFZF is inspired by the interaction model of [fzf](https://github.com/junegunn/fzf), but it is an independent JavaScript implementation and does not embed or reuse the fzf binary or source code.

## Features

- Fuzzy subsequence matching for bookmark titles, URLs, folders, and browsing history
- Frecency-aware ranking using bookmark status, visit count, typed count, and recency
- `b:` mode for bookmarks only
- `h:` mode for history only
- `:` command mode for fuzzy-searching common Chrome internal pages
- Correct Enter behavior for Chrome's special first/default omnibox suggestion
- Fallback to the user's configured default search provider
- Local-only processing: no telemetry, analytics, ads, or network requests
- Manifest V3, zero runtime dependencies

## Usage

Activate OmniFZF:

```text
fz → Tab
```

Examples:

```text
gthb actflow    Search bookmarks and history
b: paper        Search bookmarks only
h: nature       Search history only
: ext           Open chrome://extensions/
: dwn           Open chrome://downloads/
: pass          Open the password manager
: gpu           Open chrome://gpu/
```

Characters do not need to be contiguous. For example, `gthb` can match `github`.

## Install from source

1. Clone or download this repository.
2. Open `chrome://extensions/`.
3. Enable **Developer mode**.
4. Click **Load unpacked**.
5. Select the `extension/` directory.

## Build a release ZIP

The generated archive places `manifest.json` at the ZIP root, which is the format expected by Chrome's extension loader and Chrome Web Store upload flow.

```bash
npm run check
npm run package
```

Output:

```text
dist/omnifzf-v0.2.0.zip
```

## How ranking works

For each query fragment, OmniFZF scores matches across the title, URL, and bookmark folder. It rewards:

- contiguous characters
- matches near the start
- word and path boundaries
- compact match spans
- title matches over URL matches
- bookmarks, frequently visited pages, typed URLs, and recent visits

The current matcher is intentionally lightweight and is not a byte-for-byte port of fzf's dynamic-programming scorer.

## Privacy

OmniFZF reads bookmarks and browsing history only to provide local fuzzy search. Data is processed in the extension service worker and is not transmitted anywhere. See [PRIVACY.md](PRIVACY.md).

## Permissions

- `bookmarks`: read bookmark titles, URLs, and folder paths
- `history`: read local browsing history for search and ranking
- `search`: submit unmatched text to Chrome's configured default search provider

## Limitations

- Chrome requires an omnibox keyword, so OmniFZF cannot globally replace the native address-bar matcher. Activation begins with `fz` and `Tab`.
- The `chrome://` catalog is maintained manually because available internal pages vary across Chrome versions and operating systems.
- The current service-worker cache is memory-only and may be rebuilt after Chrome suspends the worker.

## Roadmap

See [ROADMAP.md](ROADMAP.md).

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
