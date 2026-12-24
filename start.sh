#!/usr/bin/env bash
set -eu
cd "$(dirname "$(readlink -f "$0")")"
if [[ -f "$HOME/.hermes/hermes-agent/venv/bin/activate" ]]; then
  source "$HOME/.hermes/hermes-agent/venv/bin/activate"
else
  source .venv/bin/activate
fi
export TZ=Asia/Karachi
export OPENBLAS_NUM_THREADS=2 OMP_NUM_THREADS=2
export PATH="$HOME/.local/bin:$PATH"
exec .venv/bin/python app.py "$@"
