# ReactDrops Reference Extraction & Design Tokens (`/reference/tokens.md`)

> Captured directly from `https://reactdrops.dev` via headless Chromium + DOM/CSS inspection at `1440×900`, `768×1024`, and `390×844` (Light & Dark themes).

---

## 1. Reference Inventory — Pages & Sections

### Captured Full-Page & Section Screenshots in `/reference`
- Home Light: `home-1440.png` (1440×8493), `home-768.png` (768×8772), `home-390.png` (390×7889)
- Home Intro Frame & Dark Mode: `home-intro-1440.png`, `home-dark-1440.png`
- Section Close-ups (`1440`, `768`, `390`): `section-hero-*`, `section-standout-*`, `section-bento-*`, `section-showcase-1440`, `section-finale-*`, `section-footer-*`
- Catalog (`/components`): `components-1440.png`, `components-768.png`, `components-390.png`
- Sponsors & Terms: `sponsors-1440.png`, `terms-1440.png`

### Page & Section Breakdown

#### Page A: `/` (Home Landing)
1. **Intro Loading Stage (`.loading-stage`)**
   - Full-viewport (`100vw × 100svh`), white (`#fff`) light / black (`#000`) dark canvas.
   - Center seed square (`--square-start: clamp(9rem, 12vw, 15rem)` → `--square-end: clamp(18rem, 25vw, 30rem)`) splits into a 2×2 grid framed by hairline horizontal/vertical construction lines (`--guide`) filled with drifting `--reactdrops-gradient` + `128×128` noise mask, plus `brand-wordmark` reveal, then parts cleanly via `.page-reveal-scrim` & `.page-reveal-surface` (`z-index: 5`).
2. **Global Floating Navbar (`header.site-navbar.site-navbar-home`)**
   - Sticky borderless transparent header (`68px` height @ 1440, `60px` @ 768/390; `z-index: 50`; `padding: 14.4px 0`, horizontal gutter `36px` desktop / `20px` tablet+mobile).
   - Left: Geometric 4-quadrant SVG brand mark (`21×21px` desktop, `18×18px` tablet/mobile). Switches color dynamically (`.is-over-dark` / `.is-over-contrast`) when scrolling over `#0b0b0b` sections.
   - Right:
     - **Unified Floating Pill (`.site-navbar-unified-pill`)**: `border-radius: 999px`, `height: 38px`, `padding: 3.2px 5.6px`, `gap: 3.2px`, `1px solid var(--theme-border)`, `box-shadow: 0 2px 8px #0000000a`. Contains links + green live-count dot pill + Theme Toggle button + shared sliding hover background pill (`.site-navbar-hover-indicator`).
     - **Primary Header CTA (`.site-join-free`)**: `height: 37px`, `border-radius: 999px`, `padding: 8px 16px`, inverted `--theme-surface-strong` bg (`#171717` light / `#f2f2f2` dark).
3. **Hero Section (`.dummy-hero.hero-6.hero-edge-refraction`)**
   - Min-height `max(680px, 100svh)`, vertical flex split between centered copy block (`.hero-6-copy`) and edge-refraction showcase carousel (`.hero-edge-refraction-visual`, height `clamp(284px, 40svh + 24px, 384px)`).
   - Centered `h1` (2 lines), `max-width: 544px` muted subtitle (`p`), dual pill CTAs (`gap: 12px`, `height: 40px`, primary black `#000` with lumen border glow animation, secondary `#f0f0f0f0` light / `#1d1d1d` dark).
   - Horizontal showcase strip of live component preview tiles (`240px` tall) with soft edge refraction / blur fade on both horizontal edges, draggable + auto-scrolling + interactive.
4. **Standout Interactive Showcase (`.standout-section`)**
   - Header row (`display: grid; grid-template-columns: minmax(0,1fr) auto` desktop; single column stack ≤ 390px): `h2` (`clamp(33px..44.78px)`) + muted 1-line subtitle + right pill button (`.standout-all-drops`).
   - Rounded soft frame (`.standout-interface`, `#f0f0f0` light / `#1d1d1d` dark, `border-radius: 16px`, `height: clamp(440px, 58vw, 880px)` desktop) containing a 3-column mini app window (`.standout-viewer-window`): left navigation sidebar, center live **Liquid Glass Orb** preview (`Idle`, `Listening`, `Thinking`, `Searching`, `Speaking`, `Success`, `Error` states + `Preview/Code/Prompt` tabs + `Desktop/Tablet/Mobile` device toggle + `Replay`), and right `On This Page` outline.
5. **Feature Bento Carousel (`.how-it-works-section.feature-carousel-section`, `#features`)**
   - Centered eyebrow (`Why ...`), display `h2` (`Good looking` / `Good to work with`), muted centered subtitle.
   - Horizontal 3-column snap carousel (`.feature-carousel-track`, `grid-auto-columns: calc(33.3333% - 8px)` desktop, 1 card full width @ ≤ 768px, `gap: 12px`, cursor `grab`/`grabbing`) with **6 tiles** (`height: 440px` desktop / `430px` tablet+mobile, `border-radius: 16px`, `padding: 28px`, `bg: #f0f0f0` light / `#242424` dark):
     1. *Split-flap counter card* (`+ 1 4` / count caption)
     2. *Mini code/editor window card* (`<LiquidGlassOrb ... />` style syntax snippet)
     3. *Stacked floating typography/Aa cards* (`hover` spread & rotate micro-interaction)
     4. *Interactive device switcher preview card* (Mobile / Tablet / Desktop frame morphing + dot-matrix stage)
     5. *Finish / Palette swatch selector card* (swatch pill buttons updating preview card live)
     6. *AI / Head-start context flow card* (floating orbiting badges/cards)
   - Bottom-right circular prev/next navigation arrows (`.feature-carousel-footer`).
6. **3-Step Scroll Showcase + Rocket Wipe (`.showcase-collections-section`)**
   - Tall pinned scroll stage (`min-height ~4725px` desktop) where central huge typography (`clamp(3rem, 8vw, 7rem)`, letter-spacing `-0.075em`) steps through 3 phases while floating numbered UI wireframe cards (`01..09`, `#f0f0f0` light / `#242424` dark) spread/rearrange around the title:
     - Phase 1: Step 1 title + 4-square brand icon
     - Phase 2: Step 2 title (`letter-by-letter` staggered rolling text effect)
     - Phase 3: Step 3 title + inline Rocket SVG whose concave SVG curve wipe expands cleanly to fill the viewport with `#0b0b0b` (`var(--home-closing-background)` contrast transition!).
7. **Finale CTA Canvas (`.home-finale`)**
   - Centered closing display `h2` (`clamp(2.5rem, 8vw, 7rem)` / `97.92px` computed at 1440), subtitle, large pill CTA button (`min-width: 215px`, `min-height: 56px`) with circular arrow pill inside, over an interactive cursor fluid/ripple WebGL canvas (`.finale-cursor-fluid`).
8. **Community Strip (`.home-community`) & Footer (`.home-footer`)**
   - Community band (`padding: 57.6px 115.2px` desktop): left `h2` (`34.56px`) + description, right star counter + pill button with GitHub icon + circular arrow badge.
   - Footer (`bg: #0b0b0b`, white ink in closing section):
     - Top grid (`1.4fr 1fr auto`, `1px solid #2a2a2a` top border): Brand wordmark left, 2-line tagline center, 5 navigation links with right-aligned `32px` white circle `↗` arrow buttons.
     - Bottom bar (`1px solid #242424` top border): Copyright left, attribution center, `Back to top ↑` pill button right.
     - Oversized edge-bleeding bottom footer wordmark (`clamp(5rem, 16.8vw, 22rem)`, `--home-closing-wordmark: #252525` -> hover `#343434`, horizontal drag physics!).

#### Page B: `/components` (Catalog / Study Hub 3-Column Layout)
- **Sticky Subpage Navbar**: Brand mark + Brand title left, primary page links, live green dot counter, `Search` pill input (`16em` / magnifying glass), `GitHub` pill, `@handle` pill, Theme toggle, `Join free` pill.
- **Left Sticky Sidebar (`.components-left-sidebar`)**: Width `~185px` (`border-right: 1px solid var(--theme-border)` desktop; becomes horizontal scrollable nav bar on mobile `<= 768px`).
  - *Getting Started*: active rounded pill item (`--components-selection-background: #f2f2f2`)
  - *Grouped Category Lists*: uppercase section kicker (`0.66rem`, `font-weight: 600`, `letter-spacing: 0.08em`, `color: var(--theme-ink-faint)`) + tabular-nums superscript count (`0.5rem`, `opacity: 0.8`), followed by rounded hoverable links (`0.86rem`).
- **Center Main Area**:
  - `h1` + 2-line muted description
  - Floating **Category Filter Pill Bar (`.components-filter-bar`)**: `#f2f2f2` capsule track (`padding: 0.25rem`), shared white active/hover indicator (`box-shadow: 0 1px 2px #0000001f`) + Search circular toggle button on right.
  - Featured / **Latest** 2-column cards + **All** 3-column responsive grid (`.components-card-grid`, `gap: 1.25rem`): aspect `1.35` rounded preview box (`border-radius: var(--radius-2xl)`, `min-height: 13rem`) + title (`1.05rem`, weight `600`) + muted meta (`0.8rem`) + diagonal `↗` arrow (`translate(0.12rem, -0.12rem)` on hover).
- **Right Sticky Outline (`.components-right-sidebar`)**: Hidden ≤ 1024px; sticky anchor outline (`On This Page`) with `0.82rem` muted links that darken on hover/focus.

#### Page C: `/sponsors` & `/terms`
- Minimal document layout inside the same subpage navbar shell + `ReactDrops` / `For the love of a less ordinary web.` footer rule.

---

## 2. Typography Tokens

| Role | Font Family | Weight | Desktop (1440px) | Tablet (768px) | Mobile (390px) | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Body Base | `Inter Variable`, `Inter`, sans-serif | `400` | `16px` | `16px` | `16px` | `1.5` (`24px`) | `normal` |
| Monospace Code | `ui-monospace`, `SFMono-Regular`, `Menlo`, `Monaco`, `Consolas`, monospace | `400` | `14px` | `12.8px` | `11.2px` | `1.5` | `normal` |
| Navbar Unified Pill Item | `Inter Variable`, sans-serif | `400` | `12.48px` (`0.78rem`) | `12.48px` | `11.52px` (`0.72rem`) | `1.5` | `normal` |
| Navbar Primary CTA (`Join free`) | `Inter Variable`, sans-serif | `500` | `12.48px` | `12.48px` | `12.48px` | `1.5` | `normal` |
| Hero `h1` | `Plus Jakarta Sans`, `Inter Variable`, sans-serif | `600` | `44.784px` (`clamp(33px, 3.11vw, 52px)`) | `33px` | `33px` | `1.16` (`51.95px` @ 1440 / `38.28px`) | `-0.0325em` (`-1.455px` @ 1440 / `-1.0725px`) |
| Hero Subtitle (`p`) | `Inter Variable`, sans-serif | `350` (`400` fallback) | `17px` | `15px` | `15px` | `1.45` (`24.65px`) | `normal` |
| Hero CTA Buttons | `Inter Variable`, sans-serif | `400` | `14px` | `14px` | `14px` | `20px` | `-0.13px` |
| Standout & Feature Section `h2` | `Plus Jakarta Sans`, sans-serif | `600` | `44.784px` | `33px` | `33px` | `1.16` | `-0.0325em` |
| Standout Viewer `h3` | `Plus Jakarta Sans`, sans-serif | `600` | `26.39px` (`2.45em` viewer) | `22.5px` | `25px` | `1.2` | `-0.065em` |
| Bento Carousel Card `h3` | `Plus Jakarta Sans`, sans-serif | `600` | `30.24px` (`clamp(25px,2.1vw,32px)`) | `28px` | `28px` | `1.12` | `-0.04em` |
| Bento Carousel Card `p` | `Inter Variable`, sans-serif | `400` | `14px` | `14px` | `14px` | `1.5` | `-0.01em` |
| 3-Step Showcase Stage `h3` | `Plus Jakarta Sans`, sans-serif | `600` | `112px` (`clamp(3rem,8vw,7rem)`) | `61.44px` | `48px` | `0.86` | `-0.075em` |
| Finale `h2` | `Plus Jakarta Sans`, sans-serif | `600` | `97.92px` (`clamp(2.8rem,6.8vw,7rem)`) | `52.22px` | `40px` | `1.08` | `-0.075em` |
| Community `h2` | `Plus Jakarta Sans`, sans-serif | `600` | `34.56px` | `24px` | `24px` | `1.2` | `-0.045em` |
| Footer Brand Wordmark | `Inter Variable`, `Inter`, sans-serif | `400` (`opsz 32`) | `clamp(1.568rem, 2.912vw, 2.352rem)` | `~25px` | `~25px` | `1` | `-0.015em` |
| Footer Giant Backdrop Wordmark | `Plus Jakarta Sans`, sans-serif | `600` | `clamp(5rem, 16.8vw, 22rem)` | `clamp(3.7rem, 16.5vw, 7.5rem)` | `clamp(2.2rem, 13.5vw, 6.5rem)` | `1` | `-0.095em` (mobile `-0.06em`) |

---

## 3. Color Palette & Theme System

### Core Dual-Theme Tokens (transition `0.42s cubic-bezier(0.4, 0, 0.2, 1)`)

| Token | Light Theme (`[data-theme="light"]`) | Dark Theme (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--canvas` / `--theme-background` | `#ffffff` (`rgb(255, 255, 255)`) | `#000000` (`rgb(0, 0, 0)`) |
| `--theme-surface-soft` | `#e5e5e5` (`rgb(229, 229, 229)`) | `#1d1d1d` (`rgb(29, 29, 29)`) |
| `--feature-card-background` | `#f0f0f0` (`rgb(240, 240, 240)`) | `#242424` (`rgb(36, 36, 36)`) |
| `--theme-surface-strong` | `#171717` (`rgb(23, 23, 23)`) | `#f2f2f2` (`rgb(242, 242, 242)`) |
| `--theme-ink` | `#171717` (`rgb(23, 23, 23)`) | `#f2f2f2` (`rgb(242, 242, 242)`) |
| `--theme-ink-muted` | `rgba(23, 23, 23, 0.58)` | `rgba(242, 242, 242, 0.62)` |
| `--theme-ink-faint` | `rgba(23, 23, 23, 0.45)` | `rgba(242, 242, 242, 0.44)` |
| `--theme-button-ink` | `#f2f2f2` | `#000000` |
| `--theme-border` | `rgba(23, 23, 23, 0.12)` | `rgba(242, 242, 242, 0.14)` |
| `--theme-border-strong` | `rgba(23, 23, 23, 0.18)` | `rgba(242, 242, 242, 0.20)` |
| `--components-selection-background` | `#f2f2f2` | `#1d1d1d` / `#242424` |
| `--guide` (intro construction hairline) | `#48484821` | `#f2f2f22e` |

### High-Contrast Closing / Rocket-Wipe Band Tokens (`#0b0b0b` after rocket wipe on Light page)
- `--home-closing-background`: `#0b0b0b`
- `--home-closing-ink`: `#ffffff`
- `--home-closing-muted`: `#d0d0d0` (secondary footer links/meta `#8a8a8a` / `#777`)
- `--home-closing-border`: `#2a2a2a` (bottom border `#242424`)
- `--home-closing-wordmark`: `#252525` (`:hover`: `#343434`)

### Syntax Code Palette (used inside code card & viewer)
- Background: `rgb(242, 242, 242)` (light) · Keyword: `rgb(136, 57, 239)` · String: `rgb(64, 160, 43)` · Property: `rgb(23, 146, 153)` · Literal: `rgb(254, 100, 11)` · Link: `rgb(32, 159, 181)` · Title: `rgb(30, 102, 245)`

---

## 4. Spacing, Radii, Shadows, Blur & Z-Index

- **Page Gutters**:
  - Home (`1440px`): `--ken-global-gutter: 36px` (`--surface-padding: clamp(1.25rem, 2.8vw, 2.75rem)` → `40.32px` @ 1440; `32px` @ 768; `20px` @ 390)
  - Finale/Community/Footer: `--rd-gutter: max(clamp(2rem, 8vw, 9.5rem), calc((100vw - 82rem) / 2))` → `115.2px` @ 1440; `32px` @ 768; `20px` @ 390
- **Border Radii**:
  - Pills & Controls: `999px` / `999rem`
  - Large Panels / Carousel Bento Cards / Standout Wrapper: `16px` (`var(--radius-2xl)`)
  - Inner App Window / Code Window / Card: `12px` (`0.75rem`) / `10px`
  - Mini Floating Showcase Skeleton Cards: `clamp(0.35rem, 0.65vw, 0.65rem)` (~`9px`)
- **Shadows**:
  - Navbar Unified Pill / Floating Pill: `0 2px 8px rgba(0, 0, 0, 0.04)`
  - Filter Active Pill: `0 1px 2px rgba(0, 0, 0, 0.12)`
  - Standout App Window: `0 16px 56px rgba(0, 0, 0, 0.05)`
  - Internal Cards (Code / Counter / Preview): `0 8px 24px rgba(0, 0, 0, 0.05)`
  - Finish Card Hover Lift: `0 16px 30px rgba(0, 0, 0, 0.20)`
- **Blur & Filters**:
  - Step System Radial Halo Blur: `filter: blur(36px); opacity: 0.32`
  - Soft Backdrop Overlay Blur: `backdrop-filter: blur(10px)`
  - Hero Edge Refraction Overscan Mask: `--hero-refraction-overscan: 120px`, `filter: blur(22px) contrast(1.08) saturate(.72)` along horizontal edges
- **Z-Index Stack**:
  - `-2` / `-1`: Ambient canvas / noise / backdrop pseudo elements
  - `0`: Shared hover pill indicators (`.site-navbar-hover-indicator`, `.components-filter-hover-indicator`, `.components-sidebar-indicator`)
  - `1`: Base section content (`.dummy-hero`, `.standout-section`, `.site-unified-pill-item`)
  - `2`: Bento Carousel section (`.how-it-works-section`), rocket trail SVG (`.showcase-rocket-trail-canvas`)
  - `3`: Intro construction lines & Rocket flight vehicle
  - `4`: `.page-reveal-scrim` & `.showcase-collections-destination`
  - `5`: `.page-reveal-surface` (main fixed scroll surface)
  - `6`: `.showcase-collections-section` & `.showcase-collections-handoff`
  - `50`: Sticky `header.site-navbar`
  - `10000`: Topmost skip/dialog/modal overlays

---

## 5. Animation, Scroll & Interaction Specs

- **Section Scroll Entrance (`section-entrance` via GSAP + `IntersectionObserver`)**:
  - Observer options: `threshold: 0.15`, `rootMargin: "0px 0px -8% 0px"`
  - Animation: `gsap.fromTo(items, { y: 32, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, delay: 0.18, stagger: 0.1, ease: "expo.out" })`
  - Reduced motion (`prefers-reduced-motion: reduce`): immediately sets progress to `1` (`opacity: 1`, `y: 0`).
- **Navbar Shared Hover Indicator**:
  - Tracks pointer bounding box inside `.site-navbar-unified-pill`, morphs width/height/transform smoothly across hovered pill items using spring/cubic easing (`0.7s cubic-bezier(0.22, 1, 0.36, 1)` for item background/color transitions).
- **Filter Pill Bar Shared Indicator (`/study`)**:
  - Same shared floating capsule indicator behind category filter buttons (`background: var(--theme-background)`, `box-shadow: 0 1px 2px #0000001f`).
- **Hero Button Lumen Border & Theme Wipe**:
  - Registered `@property` angle/lumen custom properties drive an illuminated gradient halo around `.dummy-hero-action-primary` hover.
- **Hero Edge Refraction Carousel**:
  - Auto-scrolling continuous card strip (`240px` tall artwork cards) with pointer drag, wheel scrolling, and chromatic/blurred edge distortion lenses at left/right boundaries.
- **Standout Window States**:
  - Live interactive `LiquidGlassOrb` responding to state chips (`Idle`, `Listening`, `Thinking`, `Searching`, `Speaking`, `Success`, `Error`), plus interactive tabs (`Preview` / `Code` / `Prompt`), viewport preview toggle (`Desktop` / `Tablet` / `Mobile`), `Copy`, and `Replay`.
- **Feature Carousel Micro-Animations**:
  - Card 1: Split-flap mechanical counter animation
  - Card 2: Typing/code pulse + `hero-ui-caret-blink` / `hero-ui-code-flow`
  - Card 3: Hover card spread (`translate(-18px,-42px) rotate(-20deg)`, `translate(20px,-20px) rotate(20deg)`, `translate(-3px,43px) rotate(-8deg)`)
  - Card 4: Live responsive viewport switcher (`Mobile` / `Tablet` / `Desktop`)
  - Card 5: Live material swatch switcher + hover lift `translateY(-4px)` (`0.4s cubic-bezier(0.22, 1, 0.36, 1)`)
  - Card 6: Staggered icon pulse (`transition-delay: 0ms, 40ms, 80ms, 120ms`, `scale(1.08)`)
- **3-Step Showcase & Rocket Wipe**:
  - Sticky stage pinned during scroll; letter-by-letter vertical rolling reveal (`.showcase-rolling-letter-track`); rocket SVG ascends leaving an expanding black concave fill path transitioning seamlessly into `.home-finale`.
- **Footer Wordmark Physics**:
  - Horizontal drag-to-stretch/pan with spring settle (`cursor: grab` / `.is-dragging { cursor: grabbing }`), hover tint `#252525` → `#343434`.

---

## 6. Official ReactDrops shadcn Registry Components to Install

From `https://github.com/crisjavr/reactdrops/tree/main/registry`:
1. `https://reactdrops.dev/r/liquid-glass-logo.json` — Intro droplet-to-tile refraction logo reveal
2. `https://reactdrops.dev/r/liquid-glass-orb.json` — Standout interactive showcase + Hero showcase card + Study Focus Orb (`gsap`)
3. `https://reactdrops.dev/r/chromatic-button.json` — WebGL chromatic glass CTA / Hero showcase tile
4. `https://reactdrops.dev/r/refracted-text.json` — WebGL 2 refracted display accent / Hero carousel showcase tile
5. `https://reactdrops.dev/r/depth-field.json` — Hero depth-orbiting preview / showcase tile
6. `https://reactdrops.dev/r/fractal-glass.json` — Striped optical refraction showcase card
7. `https://reactdrops.dev/r/topographic-flow.json` — Pointer-reactive contour background / showcase tile
8. `https://reactdrops.dev/r/fluid-ripples.json` — Fluid typing / ripple canvas used in Finale & Study Hub card (`FluidTyping` + ripple field)
9. `https://reactdrops.dev/r/showcase-pointer.json` — Scripted cursor animations inside interactive cards (`gsap`)
10. `https://reactdrops.dev/r/fan-gallery.json` — Spring-physics gallery cards
11. `https://reactdrops.dev/r/soap-bubble.json` — Bubble UI glass controls
