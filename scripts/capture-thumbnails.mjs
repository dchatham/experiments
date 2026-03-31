#!/usr/bin/env node
/**
 * capture-thumbnails.mjs
 * Fetches page screenshots via the WordPress mshots API and saves to public/thumbnails/[id].png
 * No Playwright or dev server needed — works against any public URL.
 *
 * Usage:
 *   node scripts/capture-thumbnails.mjs
 *
 * Optional env vars:
 *   BASE_URL=https://candosa.netlify.app   (default)
 *   WIDTH=1280                             (screenshot width, default 1280)
 *   HEIGHT=800                             (screenshot height, default 800)
 */
import fs from 'fs';
import path from 'path';
import https from 'https';
import http from 'http';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL  = process.env.BASE_URL || 'https://candosa.netlify.app';
const WIDTH     = process.env.WIDTH    || '1280';
const HEIGHT    = process.env.HEIGHT   || '800';
const OUT_DIR   = path.resolve(__dirname, '../public/thumbnails');

// All pages to capture — keep in sync with pageVersions.ts
const PAGES = [
  // Home
  { id: 'landing-page',            path: '/landingpageWhatsapp' },
  { id: 'landing-page-v2',         path: '/homepage_spain' },
  { id: 'marketing-page',          path: '/marketing' },
  // Funnel / Mobile
  { id: 'mobile-tiktok-ad',        path: '/tiktok-ad' },
  { id: 'mobile-landing-whatsapp', path: '/landingpageWhatsapp' },
  { id: 'mobile-signup',           path: '/signup' },
  // Consumer
  { id: 'customer-dashboard',      path: '/customer-dashboard' },
  { id: 'business-profile',        path: '/business-profile' },
  { id: 'account-settings',        path: '/account-settings' },
  { id: 'compliance-service',      path: '/services/compliance' },
  { id: 'accounting-service',      path: '/services/accounting' },
  { id: 'insurance-service',       path: '/services/insurance' },
  { id: 'affiliates-service',      path: '/services/affiliates' },
  { id: 'einvoicing-service',      path: '/services/einvoicing' },
  { id: 'tax-filing',              path: '/tax-filing' },
  { id: 'tax-filing-review',       path: '/tax-filing/review' },
  // Consumer (continued)
  { id: 'customer-quarterly',      path: '/customer-quarterly' },
  // Admin
  { id: 'manager-dashboard',       path: '/dashboard' },
  { id: 'messages',                path: '/messages' },
  { id: 'quarterly-workflow',       path: '/quarterly' },
  { id: 'quarterly-notif-sim',     path: '/quarterly-notif' },
  { id: 'whatsapp-simulator',      path: '/whatsapp' },
  { id: 'vapi-call',               path: '/call' },
  // General
  { id: 'flows',                   path: '/' },
  { id: 'design-system',           path: '/designSystem' },
];

/**
 * Fetches a URL and follows redirects, returning the final response body as a Buffer.
 */
function fetchBuffer(url, maxRedirects = 5) {
  return new Promise((resolve, reject) => {
    const lib = url.startsWith('https') ? https : http;
    lib.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        if (maxRedirects === 0) return reject(new Error('Too many redirects'));
        return fetchBuffer(res.headers.location, maxRedirects - 1).then(resolve, reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log(`📸 Capturing ${PAGES.length} thumbnails via mshots API...`);
  console.log(`   Source: ${BASE_URL}`);
  console.log(`   Size: ${WIDTH}×${HEIGHT}`);
  console.log(`   Output: ${OUT_DIR}\n`);

  let ok = 0, fail = 0;

  for (const entry of PAGES) {
    const pageUrl    = `${BASE_URL}${entry.path}`;
    const encoded    = encodeURIComponent(pageUrl);
    const mshotsUrl  = `https://s0.wordpress.com/mshots/v1/${encoded}?w=${WIDTH}&h=${HEIGHT}`;
    const outPath    = path.join(OUT_DIR, `${entry.id}.png`);

    try {
      const buf = await fetchBuffer(mshotsUrl);
      // mshots returns a tiny "loading" placeholder on first request — check size
      if (buf.length < 2000) {
        console.log(`  ⏳ ${entry.id}  — mshots is still rendering (retry in ~30s)`);
        fail++;
      } else {
        fs.writeFileSync(outPath, buf);
        console.log(`  ✓ ${entry.id}  (${Math.round(buf.length / 1024)}KB)`);
        ok++;
      }
    } catch (err) {
      console.log(`  ✗ ${entry.id}  — ${err.message}`);
      fail++;
    }

    // mshots rate-limits; pause between requests
    await new Promise(r => setTimeout(r, 800));
  }

  console.log(`\n✅ Done — ${ok} captured, ${fail} pending/failed`);
  if (fail > 0) {
    console.log('   mshots caches renders server-side. Run again in 30s for any pending.');
  }
  console.log('   Commit with: git add public/thumbnails/ && git commit -m "chore: update thumbnails"');
}

main().catch(err => {
  console.error('\n❌ Fatal:', err.message);
  process.exit(1);
});
