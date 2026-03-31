#!/usr/bin/env bash
# prepare-netlify.sh
# Run before every Netlify deploy: bash scripts/prepare-netlify.sh
set -e

echo "🚀 Preparing for Netlify..."
echo ""

# 1. Check page inventory (routes vs pageVersions.ts)
echo "📋 Checking page inventory..."
node scripts/check-inventory.mjs
echo ""

# 2. TypeScript + Vite build
echo "📦 Running build..."
npm run build
echo ""

# 3. Thumbnail status
THUMB_DIR="public/thumbnails"
if ls "$THUMB_DIR"/*.png 1>/dev/null 2>&1; then
  THUMB_COUNT=$(ls "$THUMB_DIR"/*.png | wc -l | tr -d ' ')
  echo "📸 $THUMB_COUNT thumbnails found in public/thumbnails/"
  echo "   To refresh: npm run dev  →  node scripts/capture-thumbnails.mjs"
else
  echo "📸 No thumbnails yet."
  echo "   To generate:"
  echo "     1. npm run dev  (in a separate terminal)"
  echo "     2. node scripts/capture-thumbnails.mjs"
  echo "   (First time: npm install -D playwright && npx playwright install chromium)"
fi
echo ""

echo "✅ Ready to deploy!"
