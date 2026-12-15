#!/usr/bin/env bash
set -euo pipefail
app=ir.mehdieslami.navachin
adb install -r NavaChin.apk
adb shell am start -W -n "$app/.MainActivity"
sleep 5
adb shell am start -W -n "$app/.MainActivity"
adb shell dumpsys activity activities > "$RUNNER_TEMP/tasks"
test "$(grep -c "Hist.*$app/.MainActivity" "$RUNNER_TEMP/tasks")" -eq 1
adb shell uiautomator dump /sdcard/home.xml
adb pull /sdcard/home.xml "$RUNNER_TEMP/home.xml"
adb exec-out screencap -p > home-device.png
grep -q 'NavaChin' "$RUNNER_TEMP/home.xml"
grep -q 'کتابخانه' "$RUNNER_TEMP/home.xml"
adb shell am start -W -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT https://example.org/music/ -n "$app/.MainActivity"
sleep 2
adb shell uiautomator dump /sdcard/share.xml
adb pull /sdcard/share.xml "$RUNNER_TEMP/share.xml"
grep -q 'example.org' "$RUNNER_TEMP/share.xml"
adb shell dumpsys activity activities > "$RUNNER_TEMP/shared"
test "$(grep -c "Hist.*$app/.MainActivity" "$RUNNER_TEMP/shared")" -eq 1
