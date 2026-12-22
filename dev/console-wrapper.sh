#!/usr/bin/env bash
# Prism runs the game through this (Settings > Custom commands > Wrapper) so that
# output printed before latest.log starts, such as early crashes, is kept too.
log="$(cd "$(dirname "$0")/.." && pwd -P)/logs/console.log"
mkdir -p "$(dirname "$log")"
exec > >(tee "$log") 2>&1
exec "$@"
