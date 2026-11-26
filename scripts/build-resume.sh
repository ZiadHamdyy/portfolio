#!/usr/bin/env bash
#
# Builds public/resume.pdf, the file the `resume` command downloads.
#
# The PDF is compiled from a temporary copy of the LaTeX source with the phone
# number taken out, so the number never reaches the public site. The source
# file itself is not changed.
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

# Drop the phone link and the separator that follows it in the contact line.
awk '
  /\\href\{tel:/ { drop_separator = 1; next }
  drop_separator && /^[[:space:]]*\\cvsep[[:space:]]*%?[[:space:]]*$/ { drop_separator = 0; next }
  { drop_separator = 0; print }
' "$SOURCE" > "$WORK/resume.tex"

# Stop rather than publish a phone number if the source layout ever changes.
if grep -Eq 'tel:|\+[0-9]{9,}' "$WORK/resume.tex"; then
  echo "error: a phone number is still present after filtering. Nothing was written." >&2
  grep -En 'tel:|\+[0-9]{9,}' "$WORK/resume.tex" | cut -d: -f1 | sed 's/^/  line /' >&2
  exit 1
fi

tectonic --outdir "$WORK" "$WORK/resume.tex"

mkdir -p "$(dirname "$OUTPUT")"
mv "$WORK/resume.pdf" "$OUTPUT"
echo "Wrote ${OUTPUT#"$ROOT"/} ($(wc -c < "$OUTPUT" | tr -d ' ') bytes)"
