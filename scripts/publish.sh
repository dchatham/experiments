#!/usr/bin/env bash
# publish.sh
# Full publish workflow: thumbnails → inventory check → build
# Usage: npm run publish
set -e

echo "🚀 Publishing Candosa..."
echo ""

# ── 1. Thumbnails ──────────────────────────────────────────────────────────────
echo "📸 Capturing thumbnails..."

# Start dev server in background if not already running
DEV_STARTED=false
if ! curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/ 2>/dev/null | grep -q "200"; then
  echo "   Starting dev server..."
  npm run dev &
  DEV_PID=$!
  DEV_STARTED=true

  # Wait up to 30s for it to be ready
  for i in {1..30}; do
    if curl -s -o /dev/null -w "%{http_code}" http://localhost:5173/ 2>/dev/null | grep -q "200"; then
      echo "   Dev server ready."
      break
    fi
    sleep 1
  done
fi

node scripts/capture-thumbnails-local.mjs

# Stop dev server if we started it
if [ "$DEV_STARTED" = true ]; then
  echo "   Stopping dev server..."
  kill $DEV_PID 2>/dev/null || true
  wait $DEV_PID 2>/dev/null || true
fi

echo ""

# ── 2. Page inventory check ────────────────────────────────────────────────────
echo "📋 Checking page inventory..."
node scripts/check-inventory.mjs
echo ""

# ── 3. Production build ────────────────────────────────────────────────────────
echo "📦 Building..."
npm run build
echo ""

# ── 4. Deploy to Netlify ───────────────────────────────────────────────────────
echo "🌐 Deploying to Netlify..."
netlify deploy --prod --dir=dist --site=5fa4517a-3957-42b8-b8bd-9823af002d26 --no-build
echo ""
echo "✅ Published to https://candosa-design.netlify.app"
