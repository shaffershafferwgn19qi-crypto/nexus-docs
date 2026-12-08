#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
if [[ ! -f .next/standalone/server.js ]]; then
  echo "Missing .next/standalone/server.js — run npm run build first" >&2
  exit 1
fi
mkdir -p .next/standalone/.next
rm -rf .next/standalone/public
cp -a public .next/standalone/public
rm -rf .next/standalone/.next/static
cp -a .next/static .next/standalone/.next/static
export HOSTNAME="${HOSTNAME:-0.0.0.0}"
export PORT="${PORT:-3000}"
exec node .next/standalone/server.js
