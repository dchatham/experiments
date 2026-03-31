# Candosa — Design Prototype

Spanish tax compliance / fintech SaaS. B2B, bilingual (EN/ES).

## Stack

- **React + TypeScript** — named exports, no `any`
- **Tailwind CSS** — utility-first, custom tokens in `tailwind.config.js`
- **React Aria Components** — accessibility foundation
- **Lucide React** — icons only (no other icon libraries)
- **Vite** — dev server + build

---

## Quick Start

```bash
npm install
npm run dev       # → http://localhost:5173
```

Open [`/`](http://localhost:5173) to see the **Flows page** — the index of every page in the project. Press **Cmd+K** anywhere for the command palette.

---

## Project Structure

```
src/
├── config/
│   └── pageVersions.ts     ← canonical page registry (keep this in sync!)
├── pages/                  ← one file per page/screen
├── components/             ← reusable UI components
├── demo/
│   └── App.tsx             ← router (all routes live here)
├── contexts/               ← ThemeContext, etc.
└── images/

public/
└── thumbnails/             ← page screenshots (auto-generated, see below)

scripts/
├── check-inventory.mjs     ← validates pageVersions.ts matches App.tsx
├── capture-thumbnails-local.mjs  ← screenshots all pages
└── prepare-netlify.sh      ← pre-deploy checklist
```

---

## Adding a New Page

Every new page needs to be registered in **two places**. Skipping either means it won't appear in the Flows index or Cmd+K palette.

### 1. Add the route in `src/demo/App.tsx`

```tsx
<Route path="/your-new-page" element={<YourNewPage />} />
```

### 2. Register it in `src/config/pageVersions.ts`

```ts
{
  id: 'your-new-page',          // kebab-case, unique
  path: '/your-new-page',       // must match App.tsx exactly
  label: 'Your New Page',       // shown in Flows + Cmd+K
  description: 'One sentence.', // shown as subtitle
  version: 'v1',
  component: 'YourNewPage',     // component name (for display only)
  category: 'consumer',         // 'home' | 'funnel' | 'consumer' | 'admin' | 'general'
},
```

### 3. Verify the inventory is in sync

```bash
node scripts/check-inventory.mjs
```

### Section categories

| Category   | Label               | Use for                              |
|------------|---------------------|--------------------------------------|
| `home`     | Home Pages          | Marketing / public landing pages     |
| `funnel`   | WhatsApp Flow       | Mobile funnel / onboarding screens   |
| `consumer` | Consumer Dashboard  | Customer-facing portal screens       |
| `admin`    | Admin               | Internal / manager-facing screens    |
| `general`  | General             | Dev tools, design system, indexes    |

---

## Thumbnails

The Flows page shows live screenshots of every page as row thumbnails and hover previews. Re-capture them whenever you make significant visual changes.

### First time setup

```bash
npm install -D playwright
npx playwright install chromium
```

### Capture all thumbnails

```bash
# 1. Make sure dev server is running
npm run dev

# 2. In a separate terminal:
node scripts/capture-thumbnails-local.mjs
```

Screenshots are saved to `public/thumbnails/[id].png`. Mobile pages (`funnel` category) are captured at 390×844; all others at 1280×800.

> **When to recapture:** after any significant layout or visual change, before deploying, or after adding new pages.

---

## Publishing

One command does everything:

```bash
npm run publish
```

This runs `scripts/publish.sh` which:
1. Starts the dev server if it isn't running (stops it automatically after)
2. Captures all page thumbnails → `public/thumbnails/`
3. Checks page inventory — flags any routes missing from `pageVersions.ts`
4. Runs `npm run build` — TypeScript + Vite production build

When it completes, drag the `dist/` folder to [app.netlify.com](https://app.netlify.com) or push to trigger CI.

---

## Design System

Full rules in [`DESIGN_RULES.md`](./DESIGN_RULES.md) and [`CLAUDE.md`](./CLAUDE.md).

Key rules at a glance:

- **Brand accent**: `candosa-orange` (#FF4D06) — used for all active states, CTAs, and highlights in app pages
- **No blue** (`primary-*`) in app pages — blue is design-system only
- **Always bilingual**: every user-facing string needs `language === 'en' ? '...' : '...'`
- **Always dark mode**: every color class needs a `dark:` variant
- **Icons**: Lucide React only — `size={16}`, `size={20}`, or `size={24}`

---

## AI Assistants (Claude)

`CLAUDE.md` at the project root contains complete instructions for AI coding assistants. It is automatically loaded by Claude Code when working in this directory.
