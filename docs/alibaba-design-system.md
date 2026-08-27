# Alibaba.com Design System Reference (extracted for Industmap redesign)

Research method and honesty note: alibaba.com's search-results page, product-detail pages, and
showroom pages are rendered as client-side React SPA shells — fetching them statically returned
almost no markup (just `<meta>` tags, no visible DOM). The homepage and several `sale.alibaba.com` /
`ncms`-templated campaign pages (e.g. "Alibaba Guaranteed", "Top Ranking") DID return server-rendered
content, including embedded JSON with real product-card data fields and page theme config. No
`<link rel="stylesheet">` tags or raw CSS files were reachable through static fetch (the fetch tool
converts HTML to readable text/markdown and strips `<head>`), so **no computed spacing/radius/shadow
values could be extracted directly from CSS**. Everything below is labeled by confidence:

- **[LIVE]** = pulled directly from a live alibaba.com/sale.alibaba.com response (hex value, JSON field, or literal string) during this research session.
- **[BRAND]** = from public brand-color aggregators / Monotype's official Alibaba Sans press materials (external sources, not live-fetched CSS, but high confidence and specific).
- **[~approx]** = general visual impression / product knowledge, NOT verified this session. Treat as a starting point only — a later agent with browser/devtools access should confirm before locking in.

---

## 1. Design Tokens

### Colors

| Token | Value | Source | Usage |
|---|---|---|---|
| Brand primary orange | `#FF6A00` (RGB 255,106,0 / Pantone 1585C) | [BRAND] confirmed across multiple brand-color references | Alibaba's signature accent — logo, primary CTAs, active states, price emphasis |
| Page background (campaign/ncms pages) | `#F2F3F7` | [LIVE] `theme.backgroundColor` in JSON payload, seen identically on 2 separate live pages (`/fy25/alibaba_guaranteed`, `/p/dviiav4th/index.html`) | Overall page/body background — a cool light gray, NOT pure white. Cards sit on this with white card backgrounds for contrast. |
| Card background | `#FFFFFF` (~approx) | [~approx] | Product cards are white, floating above the `#F2F3F7` page background |
| Primary text (dark) | `#222222` | [LIVE] found in an inline style (`color: #222222; font-weight: bold`) on a WhatsApp-connect prompt string in homepage payload | Likely primary/dark body text token |
| Secondary/meta text (gray) | `~#666666`–`#999999` (~approx) | [~approx] | MOQ line, "X+ sold" / "X+ views", supplier location text — visibly lighter gray than titles |
| Verified/trust badge | described externally as blue-ish for "Verified Supplier" checkmark badge; historically gold/amber for "Gold Supplier"/gallery ranking icons (~approx, NOT confirmed hex) | [~approx] mixed signal — see note below | Trust badges |
| Success/green (in-stock, free shipping, "on-time delivery") | `~#00A650`–`#19A85E` range typical of Alibaba's green (~approx) | [~approx] | Verified checkmarks, "FREE shipping" tag, positive delivery text |
| Discount/sale red-orange | same family as brand orange, `~#FF4747`–`#FF6A00` (~approx) | [~approx] | Percentage-off tags, strike-through original price |
| Star rating gold | `~#FFA200`–`#FFB800` (~approx, standard star-rating amber) | [~approx] | 5-star rating icons (confirmed 5.0 scale is used, see below) |

**Important correction to assumption**: a web search specifically on "Verified Supplier badge color" returned that Alibaba's Verified Supplier badge is commonly described as **blue**, not gold/orange as the task brief assumed. Treat the badge-color assumption in the two-other-agents' description with caution — recommend confirming via live screenshot/devtools before finalizing, since public description is inconsistent (Gold Supplier ranking tiers historically used gold, but the newer "Verified" checkmark badge itself is reported blue). This is flagged, not resolved — mark it for a follow-up visual check.

### Typography

- **Font family**: **Alibaba Sans** [BRAND] — Alibaba Group's official custom typeface, designed by Akira Kobayashi / Monotype Studio, 11 weights, supports 172 languages, released free for ecosystem use. This is very likely the primary font-family loaded on alibaba.com pages (not verified via live `font-family` CSS rule this session, but confirmed as Alibaba's shipped brand typeface).
  - Recommended fallback stack (~approx, standard pattern for this kind of custom font): `"Alibaba Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`
  - Design characteristic per Monotype: sturdy baseline, rounder/more rhythmic upper half, strong emphasis on numeral/currency-symbol legibility (relevant since this is a price-heavy marketplace UI).
- **Relative type scale for card elements** (~approx, not measured from computed CSS):
  - Card title: ~13–14px, 2-line clamp, medium weight, dark gray/black
  - Price: ~15–16px, bold/semibold, often in brand orange or near-black, larger than title
  - MOQ / meta line: ~12px, regular weight, gray
  - Badge/pill text: ~11–12px, medium/bold weight, uppercase or capitalized short label
  - Supplier/trust row: ~12px, gray, with small inline icon

### Spacing / Density (~approx — not extractable from static fetch)

- Overall density reads as **tight/compact**, consistent with a high-density B2B grid (many cards per viewport), not the more generous whitespace of a typical B2C shopping site.
- Card internal padding: approx 8–12px around image/text block.
- Grid gutter between cards: approx 8–16px (visually tighter than e.g. Amazon's grid).
- Corner radius: small, approx 4–8px on cards and image thumbnails, approx 2–4px (near-square) or full-pill on badges — not confirmed by live CSS this session.
- Shadows: cards on live pages appear to use a very subtle or no shadow at rest, with a slightly stronger shadow/elevation and/or `translateY` lift on hover (~approx, common Alibaba/Taobao-family interaction pattern; not confirmed live).

---

## 2. Card Anatomy (confirmed fields from live product-card JSON + visual approximation)

Live JSON payload embedded in the homepage (`floorData`) gave real field names/values used to populate cards — this is strong evidence of the actual data model driving the UI, even though the rendered CSS wasn't reachable:

- **Image**
  - Thumbnails are requested pre-resized and roughly **square**: URL suffix pattern `..._220x220.jpg` / `..._220x220.png` [LIVE]. Confirms card image area uses a 1:1 aspect ratio at this size tier.
  - Image CDN hosts seen live: `s.alicdn.com` (path form `@sc04/kf/...`), `img.alicdn.com`, `sc02.alicdn.com`.
- **Price**
  - Field `fobPrice`, plain currency-symbol-prefixed string, e.g. `"$43.15"`, `"$0.72"`, `"$3,980"`, `"$580"` [LIVE]. Currency symbol precedes the number, comma thousands separator, standard 2-decimal cents.
  - Field `fobPriceTmp` holds a **higher "was" price** used alongside `fobPrice` (e.g. `fobPrice: "$0.72"`, `fobPriceTmp: "$0.80"`) [LIVE] — confirms a strike-through/discount price pattern exists on cards (was-price shown alongside a lower current price).
  - No live evidence this session of a price *range* format (e.g. "$1.20–$3.50") on the homepage cards specifically, but that pattern is standard on Alibaba search-results cards per general product knowledge (~approx) — MOQ-tiered pricing typically renders as a range.
- **MOQ / quantity line**
  - Field `moqText`, literal string format **`"MOQ: {number}"`**, e.g. `"MOQ: 1"`, `"MOQ: 4"`, `"MOQ: 50"`, `"MOQ: 2"` [LIVE].
  - A second/alternate phrasing exists in the i18n table: `"mcms_ckj0gb__": "Min. order: {moq}"` [LIVE] — suggests "Min. order: X" wording is used in some other card/detail context, while `"MOQ: X"` is used on homepage recommendation cards.
- **Trust / social-proof line**
  - Field `soldText`, format **`"{count}+ sold"`**, e.g. `"1K+ sold"`, `"1.1K+ sold"` [LIVE] — K-abbreviated count with trailing "+".
  - Alternate field `views`, format **`"{count}+ views"`**, e.g. `"400+ views"`, `"60+ views"` [LIVE] — used on a different card variant ("local stock" cards) instead of sold-count.
  - `deliveryText` field, format **`"Delivery by {Mon DD}"`**, e.g. `"Delivery by Sep 18"` [LIVE].
  - `freeShippingText` field, literal **`"FREE shipping"`** when applicable, empty string otherwise [LIVE].
- **Rating**
  - Field `averageStar`, decimal string e.g. `"5.0"` [LIVE] — confirms a 5.0-scale star rating, one decimal place.
  - Separate seller-pricing page confirms coarse tiering language "2-3 STARS" as a plan-eligibility threshold, and references "5.0/5 store rating" [LIVE] — reinforces 5-star scale, low granularity display (X.X format).
- **Badges**
  - Boolean field `alibabaGuaranteed: true/false` drives an **"Alibaba Guaranteed"** badge/label on qualifying cards [LIVE]. This is Alibaba's own "buy with confidence" program badge (distinct from "Verified Supplier").
  - Verified-manufacturer mentions in homepage copy always place a small inline `{verified-icon}` glyph directly before/after the word, e.g. *"Connect with 34K+ [verified-icon] manufacturers"* [LIVE pattern] — implies the verified mark on manufacturer contexts is a small inline icon glyph next to a number/label, not necessarily a large colored pill in that context. (Search-result product cards may still use a pill-style badge — not confirmed live.)
  - Ranking/score badges referenced in i18n strings: "Popularity score:", "Best-reviewed score:", "Hot-selling score:" [LIVE strings] — used on "Top Ranking" style cards.
- **Hover effects**: not determinable from static fetch (JS/CSS not reachable). ~approx: subtle lift (small `translateY(-2px)`-style) plus a soft shadow increase and/or border-color change to brand orange on hover is typical of this UI family — treat as a placeholder assumption only.

---

## 3. Badge/Pill Styles

Confirmed badge **concepts** that exist in the real UI (from live copy/i18n strings and JSON flags), even though exact colors/shapes were not extractable:

- **"Alibaba Guaranteed"** — boolean-driven badge on cards `alibabaGuaranteed: true` [LIVE]. Associated messaging: "Quick order and pay", "On-time delivery", "Money-back guarantee" [LIVE strings].
- **"Trade Assurance"** — payment/shipping protection badge, described live as securing "160M+ orders" and processing "$500M+ daily" [LIVE, from seller page copy]. Distinct from "Alibaba Guaranteed".
- **"Verified Supplier"** / verified-manufacturer inline icon — exists as `{verified-icon}` inline glyph pattern [LIVE]; exact color inconclusive this session (external sources say blue for the checkmark; gold historically associated with "Gold Supplier" ranking tier — these may be two different badges). **Flag for visual confirmation.**
- **Discount / percent-off tag** — inferred from `fobPrice` vs `fobPriceTmp` pair existing on cards [LIVE data pattern]; exact tag rendering (pill vs strike-through text only) not confirmed live.
- **"FREE shipping"** tag — literal string field, plain text label, likely small green or orange tag (~approx color).
- Star-rating badge — 5.0 scale, one decimal [LIVE].

No live hex values were retrievable for any of these badges. Recommend a follow-up pass with an actual browser/devtools screenshot (Chrome MCP or similar) if pixel-accurate badge colors are required before shipping the redesign — this static-fetch pass could not reach that level of precision.

---

## 4. Grid / Breakpoint Behavior

**Not determinable from static fetch** — no CSS media queries were reachable. ~approx, based on general knowledge of Alibaba's desktop search-results layout: typically renders as a dense multi-column grid (commonly 5–6 columns on a standard 1440px+ desktop viewport, reducing at narrower widths), which is denser than typical B2C sites (e.g. Amazon's ~4 columns). Treat this as a rough starting hypothesis only, not a confirmed spec.

---

## 5. Left-Edge Floating Icon Rail

**Confirmed to exist as a standardized, reused component**: the module name `@ali/alimod-fixed-icon` appears in the live server-rendered module list on at least two different pages (`/fy25/alibaba_guaranteed` using v2.0.9, `/p/dviiav4th/index.html` using v2.0.8) [LIVE]. This strongly confirms Alibaba maintains a single shared "fixed icon" rail component reused sitewide (consistent with the Messages / Accio Work / Lens / back-to-top rail described in the task brief).

No styling details (background color, radius, icon size, spacing, shadow, exact fixed `top`/`right` offsets) were retrievable from the JSON module manifest — this only proves the component's existence and versioning, not its CSS. ~approx, based on general visual impression of this UI pattern on Chinese/Alibaba-family e-commerce sites: white or very light background pill/rounded-square container, small (~40–48px) icon buttons stacked vertically, subtle drop shadow separating it from page background, fixed to the right or left viewport edge with a moderate top offset, rounded corners (~8–12px) on the container.

**Recommendation**: if pixel-accurate rail styling matters, this specific component (`alimod-fixed-icon`) is a good search term for a browser-devtools follow-up pass, since it's confirmed to be a single reused component rather than a one-off per page.

---

## 6. Summary of What's Solid vs. What Needs Follow-Up

**Solid / usable directly:**
- Brand orange `#FF6A00`
- Page background `#F2F3F7`
- Font family: Alibaba Sans (with generic sans-serif fallback stack)
- Card data model: price (`$X.XX`, plus was-price for discounts), MOQ (`MOQ: {n}`), sold/views count, delivery-by date, free-shipping flag, 5.0-scale rating, Alibaba Guaranteed boolean badge

**Needs a follow-up visual/devtools pass before finalizing:**
- Exact badge colors (Verified Supplier blue vs gold ambiguity)
- Card/grid spacing, gutters, corner radius, shadow values
- Grid column counts per breakpoint
- Left-edge icon rail exact dimensions/colors/shadow
- Hover-state transform/shadow values
