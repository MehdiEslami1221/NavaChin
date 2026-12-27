#!/usr/bin/env bash
# Disposable Android emulator only. The stock smoke script targets the release ID.
set -euo pipefail
pkg=ir.mehdieslami.navachin.v5preview
apk=app/build/outputs/apk/debug/app-debug.apk
test "$(adb shell getprop ro.boot.qemu | tr -d '\r')" = 1
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
adb shell svc wifi disable
adb shell svc data disable
adb shell cmd connectivity airplane-mode enable
adb shell settings put system screen_off_timeout 300000
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
sleep 4
adb shell dumpsys connectivity > "$out/network"
grep -F 'Active default network: none' "$out/network"
adb install --no-incremental -r "$apk"
sha256sum "$apk"
for launch in 1 2; do
  adb shell am force-stop "$pkg"
  adb shell am start -W -n "$pkg/ir.mehdieslami.navachin.MainActivity"
  home=0
  for i in 1 2 3 4 5; do
    sleep 4
    adb shell uiautomator dump /sdcard/preview.xml >/dev/null || continue
    adb exec-out cat /sdcard/preview.xml > "$out/ui"
    if grep -Eq 'کتابخانه|Library|موسیقی گوشی|Phone music' "$out/ui"; then home=1; break; fi
  done
  adb shell pidof "$pkg"
  test "$home" = 1
  adb exec-out run-as "$pkg" cat databases/search-public-v5.db > "$out/$launch.db"
  python3 - "$out/$launch.db" <<'PY'
import sys, sqlite3, json
c=sqlite3.connect(sys.argv[1])
entries={k:json.loads(body) for k,body in c.execute("select k,body from knowledge")}
assert len(entries['base']['hosts'])==34
assert entries['status']['error']=='offline' and entries['status']['failures']==1
assert 'active' not in entries and not entries.get('feedback')
print("Home, native bridge, built-in sources, offline status and empty feedback queue verified")
PY
done
