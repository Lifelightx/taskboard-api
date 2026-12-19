#!/usr/bin/env bash
# Smoke test: start the API, wait until /health answers, then stop it.
set -euo pipefail

cd ..
npm start &
SERVER_PID=$!
trap 'kill "$SERVER_PID"' EXIT

curl --fail --silent --retry 10 --retry-delay 1 --retry-connrefused \
  "http://localhost:${PORT}/health"
echo
echo "health OK"
