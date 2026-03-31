# Candosa — Claude Instructions

## Project
Spanish tax compliance / fintech SaaS. B2B, bilingual (EN/ES). Always support both languages using the `language === 'en' ? '...' : '...'` pattern.

## Design System
**Primary reference: [candosa.com](https://www.candosa.com/)**
**Secondary reference: Untitled UI** (Figma kit)
**Full rules: `DESIGN_RULES.md`**

## Stack
- React + TypeScript (named exports, no `any`)
- Tailwind CSS (utility-first, no custom CSS unless necessary)
- React Aria Components (accessibility foundation)
- Lucide React (icons only — no other icon libraries)
- Vite

## Custom Tailwind Colors
```
candosa-cream-light  #F5F3F0   page background (light mode)
candosa-cream        #E8E4DF   gradient end (light mode)
candosa-orange       #FF4D06   brand accent
primary-*            blue scale (25–950) — primary actions, focus rings, badges
```
Dark mode backgrounds: `gray-950` (deepest) → `gray-900` (surface) → `gray-800` (border)

## Key Patterns

### Page background
```tsx
<div className="min-h-screen bg-gradient-to-b from-candosa-cream-light to-candosa-cream dark:from-gray-900 dark:to-gray-950">
```

### Sticky header
```tsx
<header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
```

### Card / container
```tsx
<div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
```

### Primary button
```tsx
<button className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors">
```

### Focus ring
```tsx
focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
```

## Dark Mode
**Always** add `dark:` variants when adding any color class. Test both modes.

## Semantic State Colors
| State | Color |
|---|---|
| Success / Ready | `emerald-600` |
| Warning / Processing | `amber-600` |
| Error / Exception | `red-600` |
| Info / Compliance | `blue-600` |
| Brand accent | `candosa-orange` (#FF4D06) |

## Icons
Lucide React only. Standard sizes: `size={16}` `size={20}` `size={24}`.

## Typography (Inter)
- Page headings: `text-2xl font-semibold` or `text-lg font-semibold`
- Body: `text-sm text-gray-700 dark:text-gray-300`
- Muted / meta: `text-xs text-gray-500 dark:text-gray-400`

## Spacing
4px base unit. Cards: `p-6`. Section gaps: `mb-8`. Flex gaps: `gap-2` / `gap-4`.

## Border Radius
- Inputs, small elements: `rounded-lg`
- Cards, containers: `rounded-lg` or `rounded-xl`
- Buttons: `rounded-lg`
- Pills / badges: `rounded-full`

## Do Not
- Use any color outside the palette without checking `tailwind.config.js`
- Use custom CSS when a Tailwind utility exists
- Remove dark mode support from any component
- Use icon libraries other than Lucide React
- Hardcode English-only strings (always add ES translation)
