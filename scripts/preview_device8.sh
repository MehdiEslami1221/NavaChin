#!/usr/bin/env bash
# Run only on a fresh CI emulator, against the independently installed preview.
set -euo pipefail
base=ir.mehdieslami.navachin
preview="$base.uipreview8"
test "$(adb shell getprop ro.boot.qemu | tr -d '\r')" = 1
adb install NavaChin.apk
adb install NavaChin-UI-Preview8.apk
adb shell pm path "$base" | grep -F 'package:'
adb shell pm path "$preview" | grep -F 'package:'
adb shell pm grant "$preview" android.permission.READ_MEDIA_AUDIO
adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell settings put system screen_off_timeout 600000
adb shell am start -W -n "$preview/$base.MainActivity"
sleep 8
adb shell pidof "$preview"
# Exactly 90 seconds of silence. No network media or user data.
python3 - <<'PY'
import wave
with wave.open('clock8.wav', 'wb') as sound:
    sound.setparams((1, 2, 16000, 0, 'NONE', 'not compressed'))
    sound.writeframes(bytes(90*16000*2))
PY
adb push clock8.wav /sdcard/Music/clock8.wav
adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Music/clock8.wav
for i in {1..15}; do
    id=$(adb shell content query --uri content://media/external/audio/media --projection _id:_display_name | sed -n 's/.*_id=\([0-9]*\), _display_name=clock8.wav.*/\1/p' | head -1)
    if [[ -n "$id" ]]; then break; fi
    sleep 1
done
test -n "$id"
adb shell am start -W -n "$preview/$base.MainActivity" -a android.intent.action.VIEW -t audio/wav -d "content://media/external/audio/media/$id"
sleep 5
adb shell dumpsys media_session > "$RUNNER_TEMP/player8"
grep -F "$preview" "$RUNNER_TEMP/player8"
grep -E 'state=PlaybackState.*state=(3|PLAYING)' "$RUNNER_TEMP/player8"
adb exec-out screencap -p > time-a.png
sleep 3
adb exec-out screencap -p > time-b.png
adb shell pidof "$preview"
if adb logcat -d | grep -E 'CONSOLE.*Uncaught|FATAL EXCEPTION.*navachin'; then exit 1; fi
