#!/data/data/com.termux/files/usr/bin/bash
# End-to-end test of the 3-AI relay:
#   AI -> Worker -> phone executes via accessibility -> result back to AI
# Runs the REAL worker.js against a local D1 emulation.
# Keys are held in variables and NEVER printed.
set -u
ROOT="/data/user/0/ai.antigem/files/home/projects/capcut-a11y-companion"
WK="/data/user/0/ai.antigem/files/usr/tmp/opencode/phone-bridge-worker"
ADB="adb -s 127.0.0.1:5555"
LK=$(grep -oP 'String TOKEN = "\K[^"]+' "$ROOT/src/com/antigem/a11ybridge/A11yService.java")
W="http://127.0.0.1:8787"
LOG="/data/user/0/ai.antigem/files/usr/tmp/opencode/worker.log"
say() { printf '\n=== %s ===\n' "$*"; }
jget() { python3 -c "import sys,json;d=json.load(sys.stdin);print(d$1)" 2>/dev/null; }

say "0. wait for phone API"
up=0
for i in $(seq 1 30); do
  curl -s -m 3 -H "X-Bridge-Token: $LK" http://127.0.0.1:39218/ping >/dev/null 2>&1 && { up=1; break; }
  sleep 2
done
[ "$up" = 1 ] || { echo "FAIL: phone API down"; exit 1; }
echo "phone API up"

say "1. fetch phone secret into a variable (not printed)"
PS=$(curl -s -m 10 -H "X-Bridge-Token: $LK" http://127.0.0.1:39218/phone_secret \
     | sed -n 's/.*"secret":"\([^"]*\)".*/\1/p')
echo "phone secret length: ${#PS}"
[ "${#PS}" -ge 32 ] || { echo "FAIL: no phone secret"; exit 1; }

say "2. start local Worker (real worker.js, emulated D1)"
pkill -f local_worker.mjs 2>/dev/null; sleep 1
DK=$(openssl rand -hex 24 2>/dev/null || head -c24 /dev/urandom | od -An -tx1 | tr -d ' \n')
CK=$(openssl rand -hex 24 2>/dev/null || head -c24 /dev/urandom | od -An -tx1 | tr -d ' \n')
PHONE_SECRET="$PS" DOOM_KEY="$DK" CHATGPT_KEY="$CK" RATE_LIMIT=5 EXPIRY_MS=8000 \
  node "$WK/local_worker.mjs" > "$LOG" 2>&1 &
WPID=$!
sleep 2
curl -s -m 5 "$W/health" || { echo "FAIL: local worker not up"; cat "$LOG"; exit 1; }
echo " (worker pid $WPID, keys length doom=${#DK} chatgpt=${#CK})"

say "3. auth negatives"
printf '  POST /command with NO key        -> HTTP %s (want 401)\n' \
  "$(curl -s -m 5 -o /dev/null -w '%{http_code}' -X POST "$W/command" \
      -H 'Content-Type: application/json' -d '{"cmd":"tree"}')"
printf '  POST /command with WRONG key     -> HTTP %s (want 401)\n' \
  "$(curl -s -m 5 -o /dev/null -w '%{http_code}' -X POST "$W/command" \
      -H 'X-API-Key: nope' -H 'Content-Type: application/json' -d '{"cmd":"tree"}')"
printf '  GET /poll with WRONG phone secret-> HTTP %s (want 401)\n' \
  "$(curl -s -m 5 -o /dev/null -w '%{http_code}' "$W/poll" -H 'X-Phone-Secret: nope')"

say "4. turn bridge ON and point the phone at the Worker"
curl -s -m 10 -H "X-Bridge-Token: $LK" -H "Content-Type: application/json" \
  -d "{\"on\":\"1\",\"url\":\"$W\"}" http://127.0.0.1:39218/relay; echo

say "5. open the companion UI so there is a safe tap target"
$ADB shell am start -n com.antigem.a11ybridge/.MainActivity >/dev/null 2>&1
sleep 4

say "6. AI sends a tap command"
ID=$(curl -s -m 10 -X POST "$W/command" -H "X-API-Key: $DK" \
      -H 'Content-Type: application/json' \
      -d '{"cmd":"tap","params":{"text":"Refresh status"}}' | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
echo "command id: ${ID:-NONE}"
[ -n "$ID" ] || { echo "FAIL: no id"; exit 1; }

say "7. wait for the phone to pick it up and execute"
STATUS=""; TRIES=0
while [ $TRIES -lt 25 ]; do
  R=$(curl -s -m 10 "$W/result/$ID" -H "X-API-Key: $DK")
  STATUS=$(echo "$R" | jget "['status']")
  [ "$STATUS" = "done" ] && break
  sleep 1; TRIES=$((TRIES+1))
done
echo "status after ${TRIES}s: ${STATUS:-unknown}"
echo "result: $R"

say "8. phone-side view of what happened"
curl -s -m 10 -H "X-Bridge-Token: $LK" http://127.0.0.1:39218/relay; echo

say "9. audit log (AI, command, time)"
curl -s -m 10 "$W/log" -H "X-API-Key: $DK" | head -c 700; echo

say "10. expiry: turn bridge OFF, queue a command, let it rot"
curl -s -m 10 -H "X-Bridge-Token: $LK" -H "Content-Type: application/json" \
  -d '{"on":"0"}' http://127.0.0.1:39218/relay >/dev/null
ID2=$(curl -s -m 10 -X POST "$W/command" -H "X-API-Key: $DK" \
       -H 'Content-Type: application/json' \
       -d '{"cmd":"tree"}' | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
echo "queued $ID2, waiting 10s for expiry (EXPIRY_MS=8000)..."
sleep 10
curl -s -m 10 "$W/result/$ID2" -H "X-API-Key: $DK" \
  | python3 -c "import sys,json;d=json.load(sys.stdin);print('  status:',d.get('status'),'| error:',d.get('error'))"

say "11. rate limit (RATE_LIMIT=5, already used 2)"
CODES=""
for i in 1 2 3 4 5 6; do
  C=$(curl -s -m 5 -o /dev/null -w '%{http_code}' -X POST "$W/command" \
        -H "X-API-Key: $DK" -H 'Content-Type: application/json' -d '{"cmd":"tree"}')
  CODES="$CODES $C"
done
echo " HTTP codes:$CODES (429 expected once the 5/min budget is spent)"

say "12. bridge OFF = no polling"
curl -s -m 10 -H "X-Bridge-Token: $LK" http://127.0.0.1:39218/relay; echo

kill $WPID 2>/dev/null
rm -f "$LOG"
printf '\nRELAY TEST SEQUENCE COMPLETE\n'
