#!/bin/bash
set -euo pipefail

EXTENSION_NAME="fankare-privacy-guard"
VERSION=$(node -p "require('./manifest.json').version")
CHROME_OUT="${EXTENSION_NAME}-chrome-v${VERSION}.zip"
FIREFOX_OUT="${EXTENSION_NAME}-firefox-v${VERSION}.zip"

rm -f "$CHROME_OUT" "$FIREFOX_OUT"

zip -r "$CHROME_OUT" . \
  -x ".git/*" \
  -x ".gitignore" \
  -x "CHROMEWEBSTORE.md" \
  -x "PRIVACY_POLICY.md" \
  -x "README.md" \
  -x "manifest.firefox.json" \
  -x "store-assets/*" \
  -x "*.sh" \
  -x "*.py" \
  -x "*.zip" \
  -x ".DS_Store"

echo "Built Chrome/Edge MV3 package: $CHROME_OUT"

TMP_FF=$(mktemp -d)
cp -R icons lib content background popup "$TMP_FF/"
cp manifest.firefox.json "$TMP_FF/manifest.json"
(cd "$TMP_FF" && zip -r "$OLDPWD/$FIREFOX_OUT" .)
rm -rf "$TMP_FF"

echo "Built Firefox AMO MV3 package: $FIREFOX_OUT"
