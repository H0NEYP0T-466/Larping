#!/usr/bin/env bash
set -eu
if [[ -f "$HOME/.hermes/hermes-agent/venv/bin/activate" ]]; then
  if [[ -f "$HOME/.hermes/hermes-agent/venv/bin/activate" ]]; then
  source "$HOME/.hermes/hermes-agent/venv/bin/activate"
else
  source .venv/bin/activate
fi
else
  source .venv/bin/activate
fi
export LARP_HOME="$PWD/test-data/atlas-settings" LARP_PORT=8793
mkdir -p "$LARP_HOME" test-data/wrapped
printf '%s' "$PWD/test-data/wrapped" > "$LARP_HOME/vault"
./start.sh --server &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep .6
python atlas_test.py
