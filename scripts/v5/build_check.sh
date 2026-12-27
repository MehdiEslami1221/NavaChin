#!/usr/bin/env bash
# Separate instrumentation APK for offline preview emulators only.
set -euo pipefail
: "${ANDROID_HOME:?Set ANDROID_HOME}"
: "${1:?Path to the Gradle-generated debug keystore}"
tools="$ANDROID_HOME/build-tools/35.0.0"
lib="$ANDROID_HOME/platforms/android-35/android.jar"
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT
target=v5preview
if [ "${2:-}" = field ]; then target=v5field; fi
classes=app/build/intermediates/javac/debug/compileDebugJavaWithJavac/classes
mkdir -p "$out/dex"
cat > "$out/AndroidManifest.xml" <<MANIFEST
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="ir.mehdieslami.navachin.${target/v5preview/v5}check">
 <uses-sdk android:minSdkVersion="29" android:targetSdkVersion="34"/>
 <instrumentation android:name="ir.mehdieslami.navachin.DeviceCheck" android:targetPackage="ir.mehdieslami.navachin.$target"/>
 <application android:allowBackup="false" android:debuggable="true"/>
</manifest>
MANIFEST
javac --release 11 -classpath "$lib:$classes" -d "$out" scripts/v5/DeviceCheck.java
"$tools/d8" --min-api 29 --lib "$lib" --classpath "$classes" --output "$out/dex" "$out/ir/mehdieslami/navachin/DeviceCheck.class"
"$tools/aapt2" link -I "$lib" --manifest "$out/AndroidManifest.xml" -o "$out/check.apk"
(cd "$out/dex" && jar uf ../check.apk classes.dex)
"$tools/zipalign" -f 4 "$out/check.apk" "$out/aligned.apk"
"$tools/apksigner" sign --ks "$1" --ks-key-alias androiddebugkey --ks-pass pass:android --out app/build/v5-check.apk "$out/aligned.apk"
"$tools/apksigner" verify app/build/v5-check.apk
