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
export LARP_HOME="$PWD/test-data/settings-2" LARP_PORT=8782
./start.sh --server &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
sleep .5
ffmpeg -y -loglevel error -loop 1 -i tests/test-hands.jpg -vf "scale=320:480,pad=640:480:160:0,format=yuv420p" -t 2 /tmp/larphands.y4m
python check.py
