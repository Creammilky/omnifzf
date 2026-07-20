# Contributing

## Development setup

1. Clone the repository.
2. Run `npm run check`.
3. Load `extension/` through `chrome://extensions/` with Developer mode enabled.
4. After code changes, click **Reload** on the extension card.

## Pull requests

- Keep the extension local-first and dependency-light.
- Do not add remote code, telemetry, tracking, or unrelated permissions.
- Add or update regression coverage for matcher and Enter-key behavior.
- Update `CHANGELOG.md` for user-visible changes.
- Keep `extension/manifest.json` and release tags aligned.

## Bug reports

Include:

- Chrome version and operating system
- exact query and mode (`all`, `b:`, `h:`, or `:`)
- whether the first result or a later arrow-selected result was used
- expected and observed behavior
- errors from the extension service-worker console, with private URLs removed
