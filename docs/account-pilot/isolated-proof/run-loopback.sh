#!/bin/bash
set -euo pipefail
d="$(cd "$(dirname "$0")" && pwd)"
pg="$(realpath "$1")"
auth="$(realpath "$2")"
migrations="$(realpath "$3")"
mail="$(realpath "$4")"
pgbin="$(dirname "$pg")"
pgroot="$(dirname "$pgbin")"
export LD_LIBRARY_PATH="$pgroot/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"
export NO_PROXY=127.0.0.1,localhost no_proxy=127.0.0.1,localhost
umask 077
run="$(mktemp -d "$d/run.XXXXXXXX")"
mkdir -p "$run/socket"
pids=()
cleanup(){
  for ((i=${#pids[@]}-1;i>=0;i--)); do kill "${pids[i]}" 2>/dev/null || true; done
  for i in "${pids[@]}"; do wait "$i" 2>/dev/null || true; done
}
trap cleanup EXIT
ready(){
  local can
  for can in $(seq 1 36); do
    "$@" >/dev/null 2>&1 && return
    sleep .25
  done
  echo "Service failed startup: $1" >&2
  return 1
}
"$pgbin/initdb" -D "$run/db" -U postgres --auth=trust --encoding=UTF8 --locale=C >"$run/initdb.log" 2>&1
printf "%s\n" "create schema auth; create extension if not exists pgcrypto; alter role postgres set search_path to auth,public;" | "$pg" --single -D "$run/db" postgres >"$run/bootstrap.log" 2>&1
"$pg" -D "$run/db" -h 127.0.0.1 -p 43995 -k "" >"$run/postgres.log" 2>&1 &
pids+=("$!")
ready bash -c ': </dev/tcp/127.0.0.1/43995'
(cd "$d/templates"; exec python3 -m http.server 43993 --bind 127.0.0.1) >"$run/template.log" 2>&1 &
pids+=("$!")
"$mail" --listen 127.0.0.1:43992 --smtp 127.0.0.1:43994 --database "$run/mail.db" >"$run/mail.log" 2>&1 &
pids+=("$!")
ready curl --fail --max-time 2 http://127.0.0.1:43992/api/v1/messages
bash "$d/launch-auth.sh" "$auth" "$migrations" >"$run/auth.log" 2>&1 &
pids+=("$!")
if ! ready curl --fail --max-time 2 http://127.0.0.1:43991/health; then
  printf '%s\n' "GoTrue startup logs (fixture only): $run"
  tail -8 "$run/auth.log"
  exit 1
fi
printf 'Private loopback fixture logs: %s\n' "$run"
python3 "$d/two-account-smtp.py"
