#!/usr/bin/env bash
#
# Builds public/resume.pdf, the file the `resume` command downloads.
#
# Needs tectonic (https://tectonic-typesetting.github.io): brew install tectonic
# The first run downloads the LaTeX packages it needs, so it must be online.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE="$ROOT/resume_ziad_hamdy_abdelhady.tex"
OUTPUT="$ROOT/public/resume.pdf"

if ! command -v tectonic >/dev/null 2>&1; then
  echo "error: tectonic is not installed. Install it with: brew install tectonic" >&2
  exit 1
fi

if [[ ! -f "$SOURCE" ]]; then
  echo "error: cannot find $SOURCE" >&2
  exit 1
fi

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

cp "$SOURCE" "$WORK/resume.tex"
tectonic --outdir "$WORK" "$WORK/resume.tex"

mkdir -p "$(dirname "$OUTPUT")"
mv "$WORK/resume.pdf" "$OUTPUT"
echo "Wrote ${OUTPUT#"$ROOT"/} ($(wc -c < "$OUTPUT" | tr -d ' ') bytes)"
