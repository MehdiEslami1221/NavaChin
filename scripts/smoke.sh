#!/usr/bin/env bash
set -euo pipefail
app=ir.mehdieslami.navachin
trap 'adb logcat -d -b crash | tail -80; adb logcat -d | grep -E "Uncaught|CONSOLE|FATAL EXCEPTION|lmkd|Killing .*navachin|am_crash|Process .*navachin|Force finishing|chromium" | tail -65 || true' EXIT
if [[ "$(adb shell getprop ro.boot.qemu | tr -d '\r')" == 1 ]]; then
  adb shell wm size 540x1200
  adb shell wm density 200
  sleep 3
fi
adb shell input keyevent KEYCODE_WAKEUP
adb shell settings put system screen_off_timeout 1200000
adb shell wm dismiss-keyguard
adb install -r NavaChin.apk
adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n "$app/.MainActivity"
sleep 7
adb shell am start -W -a android.intent.action.MAIN -c android.intent.category.LAUNCHER -n "$app/.MainActivity"
check_activity() {
  adb shell dumpsys activity activities > "$RUNNER_TEMP/tasks"
  grep 'Hist.*navachin' "$RUNNER_TEMP/tasks"
  test "$(grep -c "Hist.*$app/.MainActivity" "$RUNNER_TEMP/tasks")" -eq 1
  adb shell pidof "$app"
}
check_screen() {
  local name=$1 token=$2
  for i in 1 2 3 4; do
    sleep 3
    adb exec-out screencap -p > "$name-device.png"
    adb shell uiautomator dump /sdcard/"$name".xml || continue
    adb pull /sdcard/"$name".xml "$RUNNER_TEMP/$name.xml" || continue
    if grep -q "$token" "$RUNNER_TEMP/$name.xml"; then
      echo "Verified $name in UI tree"
      return 0
    fi
    head -c 700 "$RUNNER_TEMP/$name.xml"
  done
  echo "No readable WebView accessibility tree, verifying rendered content"
  adb shell dumpsys window | grep -E 'mCurrentFocus|mFocusedApp' || true
  test "$(stat -c%s "$name-device.png")" -gt 22000
  if [[ "$name" == share ]]; then
    ! cmp -s home-device.png share-device.png || return 1
  fi
  if adb logcat -d | grep -E 'CONSOLE.*Uncaught|FATAL EXCEPTION'; then return 1; fi
}
check_activity
check_screen home 'کتابخانه'
adb shell am start -W -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT https://example.org/music/ -n "$app/.MainActivity"
check_screen share 'example.org'
check_activity
# A new Google APIs image can restart GMS during first-boot provisioning.
# Repeat the entire test only if Android killed us for the GMS font provider.
# Let initial emulator Google Play services provisioning settle.
sleep 42
adb shell cmd statusbar collapse
if ! python3 scripts/audio_test.py; then
  exits="$(adb shell dumpsys activity exit-info "$app")"
  if ! grep -Fq 'depends on provider com.google.android.gms/.fonts.provider.FontsProvider' <<< "$exits"; then
    exit 1
  fi
  echo 'GMS font provider restarted. Reinstalling for a complete clean smoke test.'
  sleep 10
  adb shell cmd statusbar collapse
  adb shell input keyevent KEYCODE_HOME
  adb uninstall "$app"
  adb install -r NavaChin.apk
  python3 scripts/audio_test.py
fi
