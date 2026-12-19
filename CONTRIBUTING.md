# Contributing

Thanks for helping improve `skillroute`.

## Development Setup

```sh
npm install
npm run check
npm test
npm run smoke
npm run package:smoke
```

Tests in both `test/` and `tests/` are discovered recursively by Node's built-in
`node --test` runner, which `npm test` and the coverage script invoke. The trees
serve separate suites: `test/` covers CLI error handling, planning, docs,
installation, engine support, and release checks; `tests/` covers public API
contracts and additional CLI format/option behavior. Keep both trees in the test
command so each file runs once. `npm run check` syntax-checks all test files in
both trees in addition to the doc, package-name, and bin guards.
`npm run package:smoke` asserts that the packed tarball contains the
declared bin and main entries (and no test or workflow files).

## Pull Request Checklist

- Keep changes local-first and deterministic.
- Add or update fixtures when route scoring or markdown output changes.
- Document any new CLI flags in `README.md`.
- Run `npm run release:check` before opening a pull request.

## Review Notes

Prefer small changes that are easy to verify from a checkout. Include the exact commands you ran and avoid pasting private skill catalogs, proprietary prompts, or approval policies into public PRs.
