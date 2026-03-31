#!/usr/bin/env node
/**
 * check-inventory.mjs
 * Compares routes in src/demo/App.tsx with registrations in src/config/pageVersions.ts
 * Reports any routes that are missing from the inventory.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appPath    = path.resolve(__dirname, '../src/demo/App.tsx');
const pvPath     = path.resolve(__dirname, '../src/config/pageVersions.ts');

const appContent = fs.readFileSync(appPath, 'utf-8');
const pvContent  = fs.readFileSync(pvPath,  'utf-8');

// Extract static routes from App.tsx (skip dynamic :param routes)
const routeRegex = /path="([^"*:]+)"\s+element=\{<(\w+)/g;
let match;
const routes = [];
while ((match = routeRegex.exec(appContent)) !== null) {
  routes.push({ path: match[1], component: match[2] });
}

// Extract registered paths from pageVersions.ts
const pathRegex = /path:\s*['"]([^'"]+)['"]/g;
const registeredPaths = new Set();
while ((match = pathRegex.exec(pvContent)) !== null) {
  registeredPaths.add(match[1]);
}

// Skip utility/alias routes that intentionally don't appear in inventory
const SKIP = ['/', '/flows', '/portal', '/designsystems', '/home'];

const missing = routes
  .filter(r => !SKIP.includes(r.path))
  .filter(r => !registeredPaths.has(r.path));

const extra = [...registeredPaths].filter(
  p => !routes.some(r => r.path === p) && !SKIP.includes(p)
);

if (missing.length === 0 && extra.length === 0) {
  console.log('  ✅ pageVersions.ts is in sync with App.tsx routes');
} else {
  if (missing.length > 0) {
    console.log('  ⚠️  Routes in App.tsx MISSING from pageVersions.ts:');
    missing.forEach(r =>
      console.log(`       path: '${r.path}',  component: '${r.component}'`)
    );
  }
  if (extra.length > 0) {
    console.log('  ℹ️  Paths in pageVersions.ts not in App.tsx router:');
    extra.forEach(p => console.log(`       ${p}`));
  }
}
