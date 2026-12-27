#!/bin/sh
# Copy an old version of the game into versions/<number>, without touching the current one.
# Usage: sh tools/version.sh 0.12.0      With no number it lists every version.
cd "$(dirname "$0")/.." || exit 1
if [ -z "$1" ]; then grep '^| [0-9]' CHANGELOG.md; exit; fi
c=$(grep "^| $1 |" CHANGELOG.md | cut -d'`' -f2 | grep -E '^[0-9a-f]{7,}$')
[ -n "$c" ] || { echo "No saved copy of version $1. Run this with no number to see the list."; exit 1; }
mkdir -p "versions/$1" && git archive "$c" | tar -x -C "versions/$1" && echo "Version $1 is in versions/$1"
