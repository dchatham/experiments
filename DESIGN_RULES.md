# Candosa Design System Rules

## Design References

1. **[candosa.com](https://www.candosa.com/)** — primary brand and design language
2. **[Untitled UI](https://www.untitledui.com/)** — component architecture and spacing system
3. **`tailwind.config.js`** — source of truth for custom tokens

---

## Color System

### Custom Brand Colors

| Token                  | Hex       | Usage                                              |
|------------------------|-----------|----------------------------------------------------|
| `candosa-orange`       | `#FF4D06` | Brand accent — ALL active states, CTAs, highlights |
| `candosa-cream-light`  | `#F5F3F0` | Page background gradient start (marketing only)    |
| `candosa-cream`        | `#E8E4DF` | Page background gradient end (marketing only)      |

### Critical Rule: `candosa-orange` everywhere in app pages

- Active nav items, selected states, focus rings, CTA buttons → **`candosa-orange`**
- `primary-*` (blue scale) is available in the design system component library but **must not be used in app pages**
- Never use blue as an accent color in any page — it reads as a link

### Page Background Patterns

**App pages (dashboard, portal, admin):**
```tsx
bg-white dark:bg-gray-950
```

**Marketing pages (landing, homepage):**
```tsx
bg-gradient-to-b from-candosa-cream-light to-candosa-cream dark:from-gray-900 dark:to-gray-950
```

### Dark Mode Surfaces

| Role        | Light              | Dark          |
|-------------|--------------------|---------------|
| Page bg     | `white`            | `gray-950`    |
| Surface      | `gray-50`          | `gray-900`    |
| Card         | `white`            | `gray-800`    |
| Border       | `gray-200`         | `gray-700`    |
| Text primary | `gray-900`         | `white`       |
| Text body    | `gray-700`         | `gray-300`    |
| Text muted   | `gray-500`         | `gray-400`    |

### Semantic State Colors

| State                   | Color          |
|-------------------------|----------------|
| Success / Ready         | `emerald-600`  |
| Warning / Processing    | `amber-600`    |
| Error / Exception       | `red-600`      |
| Info / Compliance       | `blue-600`     |
| Brand accent / selected | `candosa-orange` |

---

## Common Patterns

### Sticky header
```tsx
<header className="sticky top-0 z-50 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
```

### Card / container
```tsx
<div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
```

### Active nav item (sidebar, tab)
```tsx
className="bg-candosa-orange/10 text-gray-900 dark:text-white"
// Active indicator bar:
className="border-l-2 border-candosa-orange"
```

### Primary CTA button
```tsx
<button className="px-4 py-2 bg-candosa-orange hover:bg-candosa-orange/90 text-white rounded-lg font-medium transition-colors">
```

### Focus ring
```tsx
focus:outline-none focus:ring-2 focus:ring-candosa-orange focus:ring-offset-2
```

---

## Typography

Font: **Inter** (loaded via project).

| Role           | Classes                                  |
|----------------|------------------------------------------|
| Page heading   | `text-2xl font-semibold text-gray-900 dark:text-white` |
| Section heading | `text-lg font-semibold text-gray-900 dark:text-white` |
| Body           | `text-sm text-gray-700 dark:text-gray-300` |
| Muted / meta   | `text-xs text-gray-500 dark:text-gray-400` |

---

## Spacing

4px base unit (Tailwind default). Standard values:

- Card padding: `p-6`
- Section gap: `mb-8`
- Inline gap: `gap-2` / `gap-4`

---

## Border Radius

| Element                   | Class         |
|---------------------------|---------------|
| Inputs, buttons, small UI | `rounded-lg`  |
| Cards, containers         | `rounded-xl`  |
| Pills, badges             | `rounded-full`|

---

## Icons

**Lucide React only.** No other icon libraries.

Standard sizes: `size={16}` · `size={20}` · `size={24}`

Match icon color to surrounding text color.

---

## Bilingual (EN/ES)

Every user-facing string must support both languages:

```tsx
{language === 'en' ? 'Submit' : 'Enviar'}
```

Never hardcode English-only strings.

---

## Dark Mode

**Always** add `dark:` variants when adding any color class. Never ship a component that hasn't been tested in both light and dark mode.

---

## Accessibility

- Use **React Aria Components** as the interactive element foundation
- All interactive elements must be keyboard navigable
- Provide ARIA labels for icon-only buttons
- Never remove visible focus indicators
- Color contrast must meet WCAG AA minimum

---

## Layout

- Max width for wide dashboards: `max-w-[1920px] mx-auto`
- Grid system: CSS Grid for complex layouts, Flexbox for simpler rows
- Mobile-first breakpoints: `sm` `md` `lg` `xl` `2xl`

---

## Do Not

- Use `primary-*` colors in app pages (design system internals only)
- Use any color not in `tailwind.config.js` without adding it there first
- Use custom CSS when a Tailwind utility exists
- Use icon libraries other than Lucide React
- Ship English-only strings
- Remove dark mode support from any component

---

## Checklist Before PR / Commit

- [ ] Works correctly in light **and** dark mode
- [ ] All user-facing strings have EN and ES translations
- [ ] No `primary-*` colors used in page files
- [ ] New pages registered in `pageVersions.ts` (run `node scripts/check-inventory.mjs`)
- [ ] Thumbnails recaptured if layout changed significantly
- [ ] TypeScript compiles: `npm run build`
- [ ] Keyboard navigation works for all new interactive elements

---

**Last Updated:** February 2026
