#!/usr/bin/env node
/**
 * capture-thumbnails-local.mjs
 * Captures page screenshots from a running local dev server using Playwright.
 *
 * Usage:
 *   1. Start dev server:  npm run dev
 *   2. Run this script:   node scripts/capture-thumbnails-local.mjs
 *
 * Optional env vars:
 *   BASE_URL=http://localhost:5173   (default)
 *   WIDTH=1280                        (viewport width, default 1280)
 *   HEIGHT=800                        (viewport height, default 800)
 *
 * Requires: npx playwright (auto-downloaded on first run)
 */
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL  = process.env.BASE_URL || 'http://localhost:5173';
const WIDTH     = parseInt(process.env.WIDTH  || '1280', 10);
const HEIGHT    = parseInt(process.env.HEIGHT || '800',  10);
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
  { id: 'whatsapp-onboarding',     path: '/whatsapp-onboarding' },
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
  { id: 'customer-quarterly',      path: '/customer-quarterly' },
  // Invoice pipeline
  { id: 'customer-detail-v2',      path: '/customer/client-65/v2' },
  { id: 'customer-detail-v3',      path: '/customer/client-65/v3' },
  { id: 'client-invoice-upload',   path: '/client/client-65/upload' },
  { id: 'bank-reconciliation',     path: '/customer/client-133/bank-reconciliation' },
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
  // Missing pages — now built
  { id: 'magic-link',              path: '/magic-link' },
  { id: 'magic-link-error',        path: '/magic-link-error' },
  { id: 'contract-sign',           path: '/contract-sign' },
  { id: 'onboarding-payment',      path: '/onboarding-payment' },
  { id: 'onboarding-done',         path: '/onboarding-done' },
  { id: 'pricing',                 path: '/pricing' },
  { id: 'notif-prefs',             path: '/notif-prefs' },
  { id: 'doc-portal',              path: '/doc-portal' },
  { id: 'doc-upload',              path: '/doc-upload' },
  { id: 'doc-replace',             path: '/doc-replace' },
  { id: 'client-tasks',            path: '/client-tasks' },
  { id: '555-client',              path: '/555-client' },
  { id: 'gov-notifs',              path: '/gov-notifs' },
  { id: 'failed-payment-client',   path: '/failed-payment-client' },
  { id: 'adhoc-purchase',          path: '/adhoc-purchase' },
  { id: 'gestor-home',             path: '/gestor-home' },
  { id: 'client-list',             path: '/client-list' },
  { id: 'assignation',             path: '/assignation' },
  { id: 'doc-queue',               path: '/doc-queue' },
  { id: 'ocr-review',              path: '/ocr-review' },
  { id: 'exclude-doc',             path: '/exclude-doc' },
  { id: 'task-inbox',              path: '/task-inbox' },
  { id: '303-audit',               path: '/303-audit' },
  { id: 'grants',                  path: '/grants' },
  { id: '555-backoffice',          path: '/555-backoffice' },
  { id: 'failed-payments-admin',   path: '/failed-payments-admin' },
];

// Mobile pages that need portrait viewport
const MOBILE_IDS = new Set(['mobile-tiktok-ad', 'mobile-landing-whatsapp', 'mobile-signup']);

async function main() {
  // Check Playwright is available
  try {
    execSync('npx --yes playwright --version', { stdio: 'pipe' });
  } catch {
    console.error('❌ Could not find Playwright. Run: npx playwright install chromium');
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });

  console.log(`📸 Capturing ${PAGES.length} thumbnails from local dev server...`);
  console.log(`   Source: ${BASE_URL}`);
  console.log(`   Output: ${OUT_DIR}\n`);

  // Dynamically import Playwright
  const { chromium } = await import('playwright');

  const browser = await chromium.launch();
  let ok = 0, fail = 0;

  for (const entry of PAGES) {
    const isMobile = MOBILE_IDS.has(entry.id);
    const vw = isMobile ? 390 : WIDTH;
    const vh = isMobile ? 844 : HEIGHT;

    const context = await browser.newContext({
      viewport: { width: vw, height: vh },
    });
    const page = await context.newPage();
    const outPath = path.join(OUT_DIR, `${entry.id}.png`);

    try {
      try {
        await page.goto(`${BASE_URL}${entry.path}`, {
          waitUntil: 'networkidle',
          timeout: 12000,
        });
      } catch {
        // Fallback: page loaded but network didn't fully settle — screenshot anyway
        await page.waitForLoadState('domcontentloaded').catch(() => {});
      }
      // Brief pause for animations to settle
      await page.waitForTimeout(500);
      await page.screenshot({ path: outPath, type: 'png' });
      const size = Math.round(fs.statSync(outPath).size / 1024);
      console.log(`  ✓ ${entry.id}  (${size}KB)`);
      ok++;
    } catch (err) {
      console.log(`  ✗ ${entry.id}  — ${err.message}`);
      fail++;
    }

    await context.close();
  }

  await browser.close();
  console.log(`\n✅ Done — ${ok} captured, ${fail} failed`);
  if (fail > 0) console.log('   Failed pages may require auth or are not yet implemented.');
}

main().catch(err => {
  console.error('\n❌ Fatal:', err.message);
  process.exit(1);
});
