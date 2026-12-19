#!/usr/bin/env bash
# Smoke test: start the API, check /health returns this commit,
# then check DELETE needs the API key. APP_VERSION and API_KEY come from env.
set -euo pipefail

cd ..
node src/server.js &
SERVER_PID=$!
trap 'kill "$SERVER_PID"' EXIT

BASE="http://localhost:${PORT}"

HEALTH=$(curl --fail --silent --retry 10 --retry-delay 1 --retry-connrefused "$BASE/health")
echo "$HEALTH"
echo "$HEALTH" | grep -q "\"version\":\"${APP_VERSION}\""
echo "health OK on ${APP_VERSION}"

ID=$(curl --fail --silent -X POST "$BASE/tasks" \
  -H 'content-type: application/json' -d '{"title":"smoke"}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).id')

WRONG=$(curl --silent -o /dev/null -w '%{http_code}' -X DELETE "$BASE/tasks/$ID" -H 'x-api-key: wrong')
[ "$WRONG" = "401" ] || { echo "expected 401 with wrong key, got $WRONG"; exit 1; }
echo "wrong key: 401"

RIGHT=$(curl --silent -o /dev/null -w '%{http_code}' -X DELETE "$BASE/tasks/$ID" -H "x-api-key: ${API_KEY}")
[ "$RIGHT" = "200" ] || { echo "expected 200 with key, got $RIGHT"; exit 1; }
echo "right key: 200"
