#!/data/data/com.termux/files/usr/bin/bash
# End-to-end test of the Doom server (port 8765) + auth + bind policy.
# The Doom token is fetched into a variable and NEVER printed.
set -u
ROOT="/data/user/0/ai.antigem/files/home/projects/capcut-a11y-companion"
SRC="$ROOT/src/com/antigem/a11ybridge/A11yService.java"
ADB="adb -s 127.0.0.1:5555"
LK=$(grep -oP 'String TOKEN = "\K[^"]+' "$SRC")

say() { printf '\n=== %s ===\n' "$*"; }

say "1. build + install"
cd "$ROOT" || exit 1
VERSION=3 bash build.sh 2>&1 | tail -2 || exit 1
timeout 120 $ADB install -r out/a11y-bridge-v3.apk 2>&1 | tail -2 || exit 1

say "2. wait for loopback API"
up=0
for i in $(seq 1 30); do
  if curl -s -m 3 -H "X-Bridge-Token: $LK" http://127.0.0.1:39218/ping >/dev/null 2>&1; then
    up=1; break
  fi
  sleep 2
done
[ "$up" = 1 ] && echo "loopback API up" || { echo "FAIL: loopback API never came up"; exit 1; }

say "3. GET /health (expect doom DOWN - no Tailscale)"
curl -s -m 10 -H "X-Bridge-Token: $LK" http://127.0.0.1:39218/health; echo

say "4. POST /doom_bind ip=8.8.8.8 (must be REFUSED - never public)"
curl -s -m 10 -H "X-Bridge-Token: $LK" \
  -H "Content-Type: application/json" \
  -d '{"ip":"8.8.8.8"}' http://127.0.0.1:39218/doom_bind; echo

say "5. POST /doom_bind ip=127.0.0.1 (local test bind, not public internet)"
curl -s -m 10 -H "X-Bridge-Token: $LK" \
  -H "Content-Type: application/json" \
  -d '{"ip":"127.0.0.1"}' http://127.0.0.1:39218/doom_bind; echo

say "6. GET /health on :8765 WITH token (must be 200)"
T=$(curl -s -m 10 -H "X-Bridge-Token: $LK" http://127.0.0.1:39218/doom_token \
    | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')
echo "doom token length: ${#T} (value not printed)"
curl -s -m 10 -o /tmp/dh.json -w "HTTP %{http_code}\n" \
  -H "X-Bridge-Token: $T" http://127.0.0.1:8765/health
cat /tmp/dh.json; echo

say "7. GET /health on :8765 WITHOUT token (must be 403)"
curl -s -m 10 -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:8765/health

say "8. GET /health on :8765 with WRONG token (must be 403)"
curl -s -m 10 -o /dev/null -w "HTTP %{http_code}\n" \
  -H "X-Bridge-Token: totally-wrong" http://127.0.0.1:8765/health

say "9. GET /tree on :8765 (must return JSON nodes)"
curl -s -m 15 -H "X-Bridge-Token: $T" http://127.0.0.1:8765/tree \
  | head -c 400; echo

say "10. GET /tree on :8765 WITHOUT token (must be 403)"
curl -s -m 10 -o /dev/null -w "HTTP %{http_code}\n" http://127.0.0.1:8765/tree

say "11. POST /wait_node on :8765 (routing proof, no screen side effects)"
curl -s -m 25 -H "X-Bridge-Token: $T" \
  -H "Content-Type: application/json" \
  -d '{"text":"__no_such_element__","timeout":600}' http://127.0.0.1:8765/wait_node; echo

say "12. reset to auto (must go back to fail-closed, no Tailscale)"
curl -s -m 10 -H "X-Bridge-Token: $LK" \
  -H "Content-Type: application/json" \
  -d '{"ip":"auto"}' http://127.0.0.1:39218/doom_bind; echo

sleep 2
say "13. :8765 after reset (must be unreachable - fail closed)"
curl -s -m 5 -o /dev/null -w "HTTP %{http_code}\n" \
  -H "X-Bridge-Token: $T" http://127.0.0.1:8765/health 2>&1 \
  || echo "connection refused (expected)"

rm -f /tmp/dh.json
printf '\nTEST SEQUENCE COMPLETE\n'
