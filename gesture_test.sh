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
python sample.py
export LARP_HOME="$PWD/test-data/gesture" LARP_PORT=8791
mkdir -p "$LARP_HOME"
printf '%s' "$PWD/test-data/Example" > "$LARP_HOME/vault"
./start.sh --server &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep .6
python gesture_test.py
