#!/usr/bin/env bash
set -euo pipefail

# Hike London — Instant Online Share Script via Cloudflare Quick Tunnel
# Usage: ./share.sh

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
API_URL="http://127.0.0.1:4000/api/v1/health"
WEB_URL="http://127.0.0.1:3000"

API_PID=""
WEB_PID=""
TUNNEL_PID=""

GREEN='\033[0;32m'
CYAN='\033[0;36m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BOLD='\033[1m'
NC='\033[0m'

kill_tree() {
  local pid="$1"
  if [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null; then
    for child in $(pgrep -P "$pid" 2>/dev/null || true); do
      kill_tree "$child"
    done
    kill "$pid" 2>/dev/null || true
  fi
}

CLEANED_UP=0
cleanup() {
  if [[ "$CLEANED_UP" -eq 1 ]]; then
    return
  fi
  CLEANED_UP=1
  echo ""
  echo -e "${YELLOW}Shutting down Hike London share session...${NC}"
  kill_tree "$TUNNEL_PID"
  kill_tree "$WEB_PID"
  kill_tree "$API_PID"
  echo -e "${GREEN}Stopped cleanly.${NC}"
}
trap cleanup INT TERM EXIT

# 1. Verify cloudflared is installed
if ! command -v cloudflared >/dev/null 2>&1; then
  echo -e "${RED}Error: cloudflared is not installed.${NC}"
  echo "Install it via Homebrew:  brew install cloudflared"
  exit 1
fi

is_up() {
  curl -fsS --max-time 2 "$1" >/dev/null 2>&1
}

wait_for_url() {
  local name="$1"
  local url="$2"
  local max_seconds="${3:-45}"
  local max_tries=$((max_seconds * 2))
  for ((i = 1; i <= max_tries; i++)); do
    if is_up "$url"; then
      echo -e "${GREEN}✓ ${name} is ready (${url})${NC}"
      return 0
    fi
    sleep 0.5
  done
  echo -e "${RED}✗ Timed out waiting for ${name} at ${url}${NC}"
  return 1
}

echo -e "${BOLD}${CYAN}==================================================${NC}"
echo -e "${BOLD}${CYAN}   Hike London — Cloudflare Instant Online Share  ${NC}"
echo -e "${BOLD}${CYAN}==================================================${NC}"

# 2. Start Backend API (:4000) and Frontend Web (:3000) if not already running
API_NEEDED=0
WEB_NEEDED=0

if is_up "$API_URL"; then
  echo -e "${GREEN}✓ Backend API already running on :4000${NC}"
else
  API_NEEDED=1
  echo -e "${CYAN}Starting Backend API (:4000 → PostgreSQL hike_london_db)...${NC}"
  (cd "$ROOT_DIR" && npm --prefix api run start:dev) >/tmp/hike-london-api.log 2>&1 &
  API_PID=$!
fi

if is_up "$WEB_URL"; then
  echo -e "${GREEN}✓ Frontend Web already running on :3000${NC}"
else
  WEB_NEEDED=1
  echo -e "${CYAN}Starting Frontend Web (:3000)...${NC}"
  (cd "$ROOT_DIR" && npm --prefix web run dev) >/tmp/hike-london-web.log 2>&1 &
  WEB_PID=$!
fi

if [[ "$API_NEEDED" -eq 1 ]]; then
  if ! wait_for_url "Backend API" "$API_URL" 30; then
    echo -e "${YELLOW}Last API logs (/tmp/hike-london-api.log):${NC}"
    tail -n 20 /tmp/hike-london-api.log || true
    exit 1
  fi
fi

if [[ "$WEB_NEEDED" -eq 1 ]]; then
  if ! wait_for_url "Frontend Web" "$WEB_URL" 45; then
    echo -e "${YELLOW}Last Web logs (/tmp/hike-london-web.log):${NC}"
    tail -n 20 /tmp/hike-london-web.log || true
    exit 1
  fi
fi

# 3. Launch Cloudflare Quick Tunnel pointing to :3000
# Next.js proxies /api/v1/* -> http://127.0.0.1:4000/api/v1/* automatically,
# so a single public link serves both the Frontend and live PostgreSQL API!
TUNNEL_LOG="/tmp/hike-london-cloudflared.log"
: > "$TUNNEL_LOG"

echo -e "${CYAN}Opening Cloudflare Tunnel to ${WEB_URL}...${NC}"
cloudflared tunnel --url "$WEB_URL" --no-autoupdate >"$TUNNEL_LOG" 2>&1 &
TUNNEL_PID=$!

PUBLIC_URL=""
for ((i = 1; i <= 60; i++)); do
  if ! kill -0 "$TUNNEL_PID" 2>/dev/null; then
    echo -e "${RED}✗ cloudflared exited unexpectedly:${NC}"
    cat "$TUNNEL_LOG"
    exit 1
  fi
  PUBLIC_URL="$(grep -Eo 'https://[a-zA-Z0-9-]+\.trycloudflare\.com' "$TUNNEL_LOG" | head -n 1 || true)"
  if [[ -n "$PUBLIC_URL" ]]; then
    break
  fi
  sleep 0.25
done

if [[ -z "$PUBLIC_URL" ]]; then
  echo -e "${RED}✗ Could not obtain a Cloudflare public URL. Logs:${NC}"
  cat "$TUNNEL_LOG"
  exit 1
fi

TUNNEL_HOST="${PUBLIC_URL#https://}"
echo -e "${CYAN}Tunnel URL assigned: ${PUBLIC_URL}${NC}"
echo -e "${CYAN}Verifying Cloudflare edge connection (fast check)...${NC}"

# Wait briefly (up to 6s) for edge tunnel registration
for ((i = 1; i <= 24; i++)); do
  if grep -q "Registered tunnel connection" "$TUNNEL_LOG"; then
    break
  fi
  sleep 0.25
done

# Resolve via Cloudflare 1.1.1.1 (avoids polluting macOS DNS cache with NXDOMAIN)
# Max wait: ~6s (12 x 0.5s)
EDGE_IP=""
if command -v dig >/dev/null 2>&1; then
  for ((i = 1; i <= 12; i++)); do
    EDGE_IP="$(dig +short +time=1 +tries=1 @1.1.1.1 "$TUNNEL_HOST" A 2>/dev/null | grep -E '^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$' | head -n 1 || true)"
    if [[ -n "$EDGE_IP" ]]; then
      break
    fi
    sleep 0.5
  done
else
  sleep 2
fi

# Fast HTTPS readiness check (max ~4–5s):
# Verify via --resolve against the Cloudflare edge IP first so slow ISP DNS never delays startup!
LIVE_READY=0
if [[ -n "$EDGE_IP" ]]; then
  for ((i = 1; i <= 3; i++)); do
    if curl -fsS -o /dev/null --max-time 2 --resolve "${TUNNEL_HOST}:443:${EDGE_IP}" "$PUBLIC_URL" 2>/dev/null; then
      LIVE_READY=1
      break
    fi
    sleep 0.5
  done
else
  for ((i = 1; i <= 2; i++)); do
    if curl -fsS -o /dev/null --max-time 2 "$PUBLIC_URL" 2>/dev/null; then
      LIVE_READY=1
      break
    fi
    sleep 0.5
  done
fi

if command -v pbcopy >/dev/null 2>&1; then
  printf '%s' "$PUBLIC_URL" | pbcopy
  COPIED_NOTE=" (copied to clipboard!)"
else
  COPIED_NOTE=""
fi

echo ""
echo -e "${BOLD}${GREEN}==================================================${NC}"
echo -e "${BOLD}${GREEN}  HIKE LONDON — LIVE SHARE LINK READY${COPIED_NOTE}${NC}"
echo -e "${BOLD}  ${PUBLIC_URL}${NC}"
echo -e "${BOLD}${GREEN}==================================================${NC}"
echo ""
if [[ "$LIVE_READY" -eq 1 ]]; then
  echo -e "  ${GREEN}✓ Verified live at Cloudflare edge over HTTPS — ready to share!${NC}"
else
  echo -e "  ${YELLOW}! Tunnel registered — DNS may take 3–5s to appear on your local ISP.${NC}"
fi
echo -e "  • Frontend + API + PostgreSQL (hike_london_db) work via this single link."
echo -e "  • Local Web: ${WEB_URL} | Local API: http://127.0.0.1:4000/api/v1"
echo -e "  • Press ${BOLD}Ctrl+C${NC} to stop sharing."
echo ""

wait "$TUNNEL_PID"
