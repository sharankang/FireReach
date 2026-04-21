#!/usr/bin/env bash
set -euo pipefail

# Run backend dev server from inside backend/
# Usage:
#   ./run_dev.sh
#   PORT=8001 ./run_dev.sh

PORT="${PORT:-8000}"

export PYTHONPATH="${PYTHONPATH:-..}"
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port "$PORT"

