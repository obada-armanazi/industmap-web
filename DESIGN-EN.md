# INDUSTMAP — Design System

**Brand brief for designers and AI design tools.**
Feed this file to any AI (v0, Lovable, Figma AI, Claude, ChatGPT) to generate on-brand designs.

Covers: Marketplace · Dashboard · IndustChat · IndustPay · Cargo (future)
**Last updated:** 2026-07-21

---

## 0. Quick brief (paste this for fast context)

> **Industmap** is an Arabic-first (RTL) B2B industrial marketplace connecting factories with traders and buyers in the MENA region.
>
> **Visual identity:** Two equal primary colors — deep teal `#174b59` (structure, backgrounds, headers) and golden yellow `#d6c748` (action, CTAs, highlights, glow). Never use one without the other.
>
> **Feel:** Professional, industrial, trustworthy — but modern and warm. Think "enterprise software that doesn't feel cold." Soft shadows, generous rounding (14–26px), glassmorphism over dark imagery, subtle motion.
>
> **Typography:** Cairo for all text (Arabic + Latin). Poppins for numbers only.
>
> **Direction:** RTL by default. Numbers, IBANs, emails and card data stay LTR.

---

## 1. Brand

**Name:** INDUSTMAP (styled `Industmap`)
**Positioning:** The leading industrial trade platform in the Arab region — connecting suppliers with buyers.
**Primary language:** Arabic (RTL). English support planned.

**Logo:** Wordmark "INDUST**I**MAP" — the middle **I** is golden yellow, the rest is deep teal. A mark-only version exists for small spaces (two rounded rectangles: yellow + teal).

**Product family:**

| Product | Description |
|---|---|
| Industmap | The marketplace (products, factories, RFQs) |
| Industmap Dashboard | Three panels: Factory · Trader · Admin |
| IndustChat | AI assistant (Free / Plus / Pro / Max tiers) |
| IndustPay | Factory wallet and payments |
| Industmap Cargo | Shipping and logistics (future) |

---

## 2. Color

> **Industmap has TWO primary colors** — teal and golden yellow. They are equal in rank; neither is secondary. Teal carries structure (backgrounds, headers, body text). Yellow carries action and distinction (CTAs, logo, numbers, glow). **A screen without yellow looks off-brand.**

### 2.1 Teal — primary one

| Token | Hex | Use |
|---|---|---|
| `--color-teal-deep` | `#123f4c` | Start of dark gradients |
| `--color-teal-10` | `#103844` | Darkest shade, hover |
| `--color-teal-9` | `#174b59` | **Core brand** — logo, buttons, header |
| `--color-teal-8` | `#1c5d70` | Lighter gradient step |
| `--color-teal-3` | `#2a7f96` | Gradient end, secondary cards |
| `--color-teal-2` | `#e4f2f5` | Highlighted card backgrounds |
| `--color-teal-1` | `#f0f9fb` | Very light tinted backgrounds |

**Standard dark surface gradient:**
```css
background: linear-gradient(135deg, #123f4c 0%, #1c5d70 55%, #2a7f96 100%);
```

### 2.2 Golden yellow — primary two

| Token | Hex | Use |
|---|---|---|
| `--color-yellow` | `#d6c748` | **Second brand color** — logo, CTAs, card numbers, glow |
| `--color-gold-2` | `#b8a938` | Start of gold gradient |
| `--color-gold` | `#977547` | Dark gold — **for text on light backgrounds** |
| `--color-gold-1` | `#fffdf4` | Very light gold background |

```css
background: linear-gradient(90deg, #b8a938, #d6c748); /* gold CTA */
```

**Where yellow MUST appear:**

| Location | Form |
|---|---|
| Logo | The letter I |
| Primary action on any screen | Gold gradient CTA button |
| Payment cards & wallet | Chip · expiry date · issuer name · corner glow |
| Dark surfaces | Golden radial glow `rgba(214,199,72,.13)` in a corner |
| Special states | Badges (Most Popular, Pro) · stars · alerts |

> ⚠️ **Contrast:** `#d6c748` on white **fails WCAG AA** for small text. Use it as a background with dark text, or `#977547` for text on light. This is a readability constraint only — **it does not demote its rank as a primary color.**

### 2.3 Status colors

| State | Text | Background | Use |
|---|---|---|---|
| Success | `#1b8a5a` | `#e6f5ee` | Incoming amounts, confirmations, growth |
| Warning | `#8a6a1f` / `#b8860b` | `#fdf6e3` | Pending, usage alerts |
| Error | `#c94b4b` / `#d93636` | `#fbeaea` | Failures, outgoing amounts, decline |
| Info | `#1c5d70` | `#eef4f6` | Neutral states |

### 2.4 Neutrals & surfaces

| Token | Hex | Use |
|---|---|---|
| `--color-surface-base` | `#ffffff` | Card background |
| `--bg-app` | `#f4f8fa` / `#eef3f8` | Page background |
| `--line` | `#e4ebee` | **Default border** |
| `--color-gray-3` | `#f5f5f5` | Secondary backgrounds |
| `--color-gray-4` | `#e8e8e8` | Secondary borders |
| `--color-text-primary` | `#17303a` | Headings and body |
| `--color-text-secondary` | `#5c6f76` | Secondary text |
| `--color-text-muted` | `#97a5aa` | Labels, faint text |
| `--color-text-inverse` | `#ffffff` | Text on dark |

### 2.5 IndustChat plan accents

Each plan has its own accent that cascades across **its entire page** (borders, buttons, glow, icons) via two variables:

| Plan | `--ac1` | `--ac2` |
|---|---|---|
| PLUS | `#0f7f9c` | `#28a8c4` |
| PRO | `#b3841c` | `#dbab3e` |
| MAX | `#c25f2e` | `#e08a4a` |

```jsx
<div className="checkout-page" style={{ '--ac1': plan.ac1, '--ac2': plan.ac2 }}>
```
```css
.btn { background: linear-gradient(90deg, var(--ac1), var(--ac2)); }
.card:hover { box-shadow: 0 0 40px color-mix(in srgb, var(--ac1) 24%, transparent); }
```

### 2.6 Partner colors

| Brand | Colors | Note |
|---|---|---|
| Paymera | `#4ec27a` green · `#16143a` navy · `#2f7d4f` olive | Paymera card only |
| Sham Cash | From logo (blue / teal) | White background, fixed |
| Visa / Mastercard / Amex / UnionPay | Official colors | White chips |

> **Rule:** Third-party logos keep their official colors on a white background. **Never tint them** with UI colors — not even when selected.

---

## 3. Typography

| Variable | Font | Use |
|---|---|---|
| `--sans` | `'Cairo', system-ui, sans-serif` | **All text**, Arabic and Latin |
| `--heading` | `'Cairo'` | Headings (same family) |
| — | `'Poppins', Arial` | **Numbers only** — amounts, payment cards, stats, timers |
| `--mono` | `ui-monospace, Consolas` | Reference codes, IBANs, account numbers |

```html
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;500;600;700;800;900&display=swap" rel="stylesheet" />
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
```

**Why two fonts:** Cairo handles Arabic beautifully but its Latin numerals are less distinctive. Poppins gives amounts and metrics a crisp, financial feel. Never use Poppins for prose.

### Type scale

| Element | Size | Weight |
|---|---|---|
| Page title (h1) | 27–34px | 800 |
| Section title (h2) | 21–25px | 800 |
| Card title (h3) | 15–17px | 800 |
| Body | 14–15px | 400–600 |
| Secondary | 12.5–13.5px | 600 |
| Label / badge | 11–12px | 700–800 |
| Large numbers (Poppins) | 26–44px | 600–700 |

**Root:** 18px · 16px below 1024px · `line-height: 145%` · `letter-spacing: 0.18px`

---

## 4. Spacing, radius, shadow

### Radius

| Token | Value | Use |
|---|---|---|
| `--radius-sm` | `4px` | Small elements |
| `--radius-md` | `8px` | Buttons, fields |
| `--radius-lg` | `10–12px` | Inputs |
| `--radius-xl` | `14–16px` | Cards |
| — | `20–26px` | Large cards, modals, bottom sheets |
| `--radius-full` | `999px` | Circular buttons, badges, pills |

### Shadows

```css
/* Standard card */    box-shadow: 0 4px 14px rgba(23, 48, 58, 0.05);
/* Lifted (hover) */   box-shadow: 0 16px 34px rgba(23, 48, 58, 0.09);
/* Modal */            box-shadow: 0 30px 60px rgba(0, 0, 0, 0.3);
/* Dark card */        box-shadow: 0 20px 40px rgba(28, 93, 112, 0.35);
/* Accent glow */      box-shadow: 0 0 40px color-mix(in srgb, var(--ac1) 30%, transparent);
```

---

## 5. Components

### 5.1 Buttons

```css
/* Primary */
background: linear-gradient(135deg, #123f4c, #1c5d70);
color: #fff; padding: 14px 32px; border-radius: 12px;
font-size: 14.5px; font-weight: 700;

/* Gold CTA */
background: linear-gradient(90deg, #b8a938, #d6c748); color: #1a1a1a;

/* Outline — fills on hover */
background: #fff; border: 1.5px solid #1c5d70; color: #1c5d70;

/* Muted */
background: #f1f5f7; color: #5c6f76;
```

**Rules:** height 44–50px (46px+ for touch) · `transition: .18s` · `translateY(-2px)` on hover · `opacity: .5` when disabled.

### 5.2 Cards

```css
background: #fff;
border: 1px solid #e4ebee;
border-radius: 16px;
padding: 20px 22px;
```

**Gradient-border card** (featured items — selected plan, order summary):
```css
border: 1.5px solid transparent;
background:
  linear-gradient(165deg, #fff, rgba(255,255,255,.92)) padding-box,
  linear-gradient(150deg, var(--ac1), var(--ac2)) border-box;
```

### 5.3 Inputs

```css
height: 44–52px;
border: 1.5px solid #e4ebee;
border-radius: 10–14px;
padding: 0 14px;
font-size: 14–15px;

/* focus */
border-color: var(--ac1, #1c5d70);
box-shadow: 0 0 0 3px color-mix(in srgb, var(--ac1) 12%, transparent);

/* error */
border-color: #c94b4b;
```

### 5.4 Badges

```css
font-size: 11–12px; font-weight: 700–800;
padding: 3px 11px; border-radius: 999px;
/* success #e6f5ee/#1b8a5a · warning #fdf6e3/#8a6a1f · error #fbeaea/#c94b4b */
```

### 5.5 Glassmorphism

```css
/* Light — over light background */
background: rgba(255, 255, 255, 0.78);
backdrop-filter: blur(16px);
border: 1px solid rgba(255, 255, 255, 0.9);

/* Dark — over video or dark imagery */
background: rgba(11, 26, 33, 0.62);
backdrop-filter: blur(14px);
border: 1px solid rgba(255, 255, 255, 0.12);
```

### 5.6 Payment card

Ratio 380×240 (`aspect-ratio: 380/240`); all measurements in **percentages** so it scales.

- **Front:** issuer name top-left · network logo top-right · gold chip · number · cardholder bottom-left · VALID THRU bottom-right
- **Back:** black stripe · striped signature panel · white CVV box · logo
- **3D flip:** `perspective: 1400px` + `transform-style: preserve-3d` + `backface-visibility: hidden` · 620ms
- **Two variants:** `brand="industmap"` (teal/gold) · `brand="paymera"` (green/olive)

### 5.7 IndustPay wallet

A leather pocket with two cards peeking out:
```css
/* Pocket */
background: linear-gradient(180deg, #1f6b80, #1c5d70 45%, #123f4c);
box-shadow: inset 0 2px 0 rgba(255,255,255,.22), inset 0 -14px 26px rgba(0,0,0,.16);
/* Stitching */
inset: 7px; border: 1.6px dashed rgba(255,255,255,.28); border-radius: 14px;
```

---

## 6. Motion

| Purpose | Duration | Easing |
|---|---|---|
| Interaction (hover, focus) | 150–200ms | `ease` |
| Element entrance | 400–500ms | `cubic-bezier(.2,.9,.3,1)` |
| 3D card flip | 620ms | `cubic-bezier(.4,.15,.2,1)` |
| Error shake | 430ms | `cubic-bezier(.36,.07,.19,.97)` |
| Progress fill | 600–700ms | `cubic-bezier(.2,.9,.3,1)` |
| Checkmark draw | 520ms | `ease-out` + `stroke-dashoffset` |

```css
@keyframes rise {
  from { opacity: 0; transform: translateY(16px); }
}
```

**Rules:**
- Animate `transform` and `opacity` only — never `width`/`height`/`top`/`left`
- Stagger list items by 0.12–0.14s (`--d`)
- Use `IntersectionObserver` with a `.reveal` class for scroll entrances

### Reduced motion — mandatory in every file with animation

```css
@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
  .reveal { opacity: 1; }
}
```

---

## 7. Icons

- **Source:** `src/components/Icons/Icons.jsx` — unified line SVGs
- **Style:** `fill: none` · `stroke: currentColor` · `stroke-width: 1.7–1.9` · round caps and joins
- **Sizes:** 14px (inline) · 16–18px (buttons) · 20–22px (cards) · 40px+ (empty states)
- **Color:** inherits from parent via `currentColor`
- **Standalone HTML:** SVG sprite at top of file, referenced with `<use href="#i-name" />`

> ❌ **No emoji as icons** in production UI.

---

## 8. Direction (RTL)

All interfaces are `dir="rtl"` by default.

```css
/* Use logical properties */
margin-inline-start · padding-inline-end · border-inline-start
inset-inline-start · text-align: start
```

**Exceptions that stay LTR:** card numbers · IBANs · emails · phone numbers · reference codes · network logos

```jsx
<code dir="ltr">f8c39808f92441c556ae4bf9</code>
```

---

## 9. Breakpoints

| Breakpoint | Target |
|---|---|
| `1024px` | Tablet — fewer columns, root font 16px |
| `900px` | Small tablet — hide sidebar, two-column grids |
| `640px` | Mobile — single column, full-width buttons |
| `560px` | Small mobile — full stacking |

**Mobile rules:**
- Touch targets ≥44px
- Hero sections go full-bleed (no margin, no radius)
- Tables become card lists
- `overflow-x: hidden; max-width: 100vw` on root
- Fixed bottom nav + FAB for the primary action

---

## 10. Voice & copy

- **Tone:** Clear, direct Levantine Arabic — "منجهّزلك" not "سيتم التجهيز"
- **Buttons:** Concrete verbs — "Start now" · "Confirm subscription" · "Download invoice"
- **Errors:** Cause + fix — "Amount exceeds your available balance" not "Error"
- **Numbers:** Always Latin numerals (`1,240` not `١٬٢٤٠`) · currency before amount (`$50`)
- **Dates:** `toLocaleDateString('ar-EG')`

---

## 11. Routes

| Path | Page | Description |
|---|---|---|
| `/` | Splash | Entry screen |
| `/auth` | Auth | Sign in / sign up (floating card + image panel) |
| `/home` | Home | Landing (1320×750 hero + tabs and search) |
| `/search` | Search | Search results |
| `/onboarding` | Onboarding | 4 steps: welcome → name → role → customization |
| `/features` | Features | IndustChat feature page |
| `/chat` | Chat | Full-screen IndustChat |
| `/account/subscription` | Subscription | Plans and usage (light mode + 3D background) |
| `/account/checkout` | Checkout | Two-step payment + interactive card |
| `*` | NotFound | 404 |

**Standalone HTML prototypes** (dashboard mockups):
- `src/assets/industmap_factory_finance.html` — factory finance (web)
- `src/assets/industmap_factory_finance_mobile.html` — same (mobile)
- `src/assets/industmap_card_mockup.html` — payment card reference

---

## 12. Assets

```
src/assets/
├── logo/
│   ├── icon.png                 # Brand icon (square)
│   ├── logo-light.png           # For dark backgrounds
│   ├── logo-dark.png            # For light backgrounds
│   ├── industchat-dark-logo.png
│   ├── sham-cash.jpg            # Sham Cash logo
│   └── paymera-logo.jpg         # Paymera logo
├── payment-photos/
│   └── sham-cash.jpeg           # Sham Cash account QR
└── web-photos/
    ├── hero.png                 # Landing hero
    ├── signUp.png               # Auth panel image
    ├── ai-sub.png               # Dark background
    ├── full-subPage.png         # Full dark background
    └── sub-light.png            # Light background (currently used)
```

---

## 13. Non-negotiable rules

1. **Cairo for all text** — Poppins for numbers only
2. **Line SVG icons** — no emoji in production UI
3. **RTL via logical properties** — never raw `left`/`right`
4. **`prefers-reduced-motion`** in every animated file
5. **Third-party logos keep official colors** on white
6. **Never display a full card number** — last 4 digits only, anywhere (screen, invoice, log)
7. **Animate `transform`/`opacity`** only
8. **Touch targets ≥44px** on mobile
9. **Demo data must be labeled** — a "Demo" badge on any non-real figure
10. **Colors from tokens** — no raw hex in new components

---

## 14. Quick reference

```css
:root {
  /* Primary 1 — Teal */
  --teal-deep: #123f4c;
  --teal-9:    #174b59;
  --teal-8:    #1c5d70;
  --teal-3:    #2a7f96;

  /* Primary 2 — Golden yellow */
  --gold:      #d6c748;
  --gold-2:    #b8a938;
  --gold-text: #977547;

  /* Text */
  --ink:   #17303a;
  --muted: #5c6f76;
  --soft:  #97a5aa;

  /* Surfaces */
  --bg:   #f4f8fa;
  --card: #ffffff;
  --line: #e4ebee;

  /* Status */
  --ok:   #1b8a5a;  --ok-bg:   #e6f5ee;
  --warn: #8a6a1f;  --warn-bg: #fdf6e3;
  --err:  #c94b4b;  --err-bg:  #fbeaea;

  /* Type */
  --sans: 'Cairo', system-ui, sans-serif;
  --nums: 'Poppins', Arial, sans-serif;
}
```

---

## 15. Known gaps

- **Dark mode:** scaffolding exists in `index.css` via `prefers-color-scheme`, but most of it is leftover Vite boilerplate and isn't mapped to Industmap tokens. A real dark mode needs a dark counterpart for every brand token.
- **Route constants:** `src/utils/constants.js` (`ROUTES`) defines `/login`, `/register`, `/products` — inconsistent with the actual routes in `routes/index.jsx`. Should be unified.
- **Charting library:** all charts are hand-written SVG (no `recharts`/`chart.js` in the project). If this need grows, document the decision here.

---

## Appendix — Prompting an AI with this system

When asking an AI to design an Industmap screen, include:

```
Design a [screen name] for Industmap, an Arabic-first (RTL) B2B industrial marketplace.

BRAND: Two equal primary colors — deep teal #174b59 (structure) and golden
yellow #d6c748 (action/highlights). Both must appear. Dark surfaces use
linear-gradient(135deg, #123f4c, #1c5d70 55%, #2a7f96) with a soft golden
radial glow in one corner.

TYPE: Cairo for all text. Poppins for numbers only.

STYLE: Professional industrial, warm not cold. Cards on #f4f8fa background,
white cards with #e4ebee borders, 16px radius, soft shadows
(0 4px 14px rgba(23,48,58,.05)). Pill buttons/badges (999px). Glassmorphism
over dark imagery. Subtle motion only.

LAYOUT: RTL — content flows right to left. Numbers, IBANs and card data
stay LTR. Touch targets ≥44px.

AVOID: emoji as icons, tinting third-party logos, full card numbers,
yellow text on white (fails contrast — use #977547 instead).
```
