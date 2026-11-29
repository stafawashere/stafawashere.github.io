#!/usr/bin/env bash
# Run everything CI runs: lint, format check, tests, type check, build, link and structured data checks.
source "$(dirname "$0")/_common.sh"

ensure_deps

say "Lint"
npm run lint

say "Format"
npm run format:check

say "Tests"
npm test

say "Type check and build"
npm run build

say "Links and structured data"
npm run check:site

say "All checks passed"
