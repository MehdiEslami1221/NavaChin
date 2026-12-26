#!/usr/bin/env bash
# Brand new emulator only. Simulate a moderate thermal event, then clear the simulation.
set -euo pipefail
app=ir.mehdieslami.navachin.uipreview9
test "$(adb shell getprop ro.boot.qemu | tr -d '\r')" = 1
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell settings put system screen_off_timeout 600000
adb install NavaChin.apk
adb install NavaChin-UI-Preview9.apk
adb install -t app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell pm path ir.mehdieslami.navachin | grep -F 'package:'
adb shell pm path "$app" | grep -F 'package:'
trap 'adb shell cmd thermalservice reset' EXIT
adb shell cmd thermalservice override-status 2
adb shell wm size
adb shell dumpsys thermalservice | grep -i "thermal status" | head -6 || true
free -h
timeout 110s adb shell am instrument -w "$app.test/androidx.test.runner.AndroidJUnitRunner" | tee "$RUNNER_TEMP/preview9-check"
for shot in device-heat device-widgets device-pin; do
    if adb shell run-as "$app" ls "files/$shot.png" >/dev/null 2>&1; then
        adb exec-out run-as "$app" cat "files/$shot.png" > "$shot.png"
    fi
done
grep -F 'OK (1 test)' "$RUNNER_TEMP/preview9-check"
for shot in device-heat device-widgets device-pin; do test -s "$shot.png"; done
