set -eu
cd "$(dirname "$0")"
echo 'e6671095a85cdf12b2b694dc3f4569879c9e7a5056c5436f062a146442b60745  ../NavaChin.apk' | sha256sum -c -
unzip -p ../NavaChin.apk assets/IRANSansX-Regular.ttf > "$RUNNER_TEMP/nc-panel.ttf"
echo "PANEL_FONT=$RUNNER_TEMP/nc-panel.ttf" >> "$GITHUB_ENV"
