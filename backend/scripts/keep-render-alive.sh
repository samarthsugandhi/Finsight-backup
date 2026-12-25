#!/usr/bin/env bash
set -euo pipefail

# Pings the Render backend health-check every 10 minutes to prevent 15-minute idle spin-down.
RENDER_HEALTH_URL="${RENDER_HEALTH_URL:-https://finsight-backend-2lzw.onrender.com/api/health-check}"
INTERVAL_SECONDS="${INTERVAL_SECONDS:-600}"

echo "Starting Render keep-alive pinger for ${RENDER_HEALTH_URL} every ${INTERVAL_SECONDS}s..."

while true; do
  ts=$(date "+%Y-%m-%d %H:%M:%S")
  if body=$(curl -fsS --max-time 75 --retry 1 --retry-delay 5 "$RENDER_HEALTH_URL" 2>&1); then
    echo "[$ts] OK: $body"
  else
    echo "[$ts] WARN: Ping failed: $body"
  fi
  sleep "$INTERVAL_SECONDS"
done
