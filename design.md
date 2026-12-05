# Inception — Design System & Visual Specification

> **Product:** Inception (Personalised Study Planning & Focus Workspace)  
> **Active Application:** React 19, TypeScript, Vite 6, Tailwind CSS v4, and GSAP (`inception-web/`)  
> **Design Language:** High-contrast monochrome glass surface system paired with interactive refractive effects and fluid motion.

---

## 1. Color Palette & Surface Tokens

Inception defines semantic color tokens on `:root` (`[data-theme="light"]` and `[data-theme="dark"]`) inside `inception-web/src/index.css`, supplemented by section-specific tokens in `inception-web/src/styles/reactdrops-shell.css`.

### Global Theme Tokens

| Token / Role | Light Mode (`data-theme="light"`) | Dark Mode (`data-theme="dark"`) | Usage |
| :--- | :--- | :--- | :--- |
| `--canvas` / `--theme-background` | `#fff` / `rgb(255, 255, 255)` | `#000` / `rgb(0, 0, 0)` | Page backdrop, primary cards, modals |
| `--theme-surface-soft` | `rgb(229, 229, 229)` | `rgb(29, 29, 29)` | Pill tracks, subtle surface fills |
| `--feature-card-background` | `#f0f0f0` | `#242424` | Bento carousel tiles |
| `--theme-surface-strong` | `rgb(23, 23, 23)` | `rgb(242, 242, 242)` | Primary action pills and inverted buttons |
| `--theme-ink` | `rgb(23, 23, 23)` | `rgb(242, 242, 242)` | Headings and primary body copy |
| `--theme-ink-muted` | `rgba(23, 23, 23, 0.58)` | `rgba(242, 242, 242, 0.62)` | Descriptions, metadata, timestamps |
| `--theme-ink-faint` | `rgba(23, 23, 23, 0.45)` | `rgba(242, 242, 242, 0.44)` | Subtle dividers and secondary icons |
| `--theme-border` | `rgba(23, 23, 23, 0.12)` | `rgba(242, 242, 242, 0.14)` | Hairline borders and card frames |
| `--theme-border-strong` | `rgba(23, 23, 23, 0.18)` | `rgba(242, 242, 242, 0.2)` | Focused and hovered surfaces |
| `--components-selection-background` | `rgb(242, 242, 242)` | `rgb(29, 29, 29)` | Active controls, scratchpad, preview cards |

### Section & Accent Colors

- **Doors Hero Stage (`.doors-stage`)**:
  - Light backdrop: `radial-gradient(ellipse at 50% 0%, #ffffff 0%, #f1f5f9 62%, #e8edf5 100%)` with `#09090b` ink and `#334155` muted ink.
  - Dark backdrop: `radial-gradient(ellipse at 50% 0%, #111622 0%, #06070a 60%, #020203 100%)` with `#ffffff` ink and `#d4d4d8` muted ink.
  - Subtle 48px background grid lines (`rgba(15, 23, 42, 0.045)` light / `rgba(255, 255, 255, 0.04)` dark).
- **Closing Finale & Footer Contrast Band (`#finale-band`)**:
  - Fixed contrast palette in both modes (`--home-closing-background: #0b0b0b`, `--home-closing-ink: #ffffff`, `--home-closing-muted: #d0d0d0`, `--home-closing-border: #2a2a2a`, wordmark fill `#252525` / `#343434` on hover).
- **Subject Accent Swatches**:
  - Default course colors include `#171717`, `#3b82f6`, `#10b981`, `#8b5cf6` (plus `#f59e0b` in the bento customization preview).

---

## 2. Typography

Loaded via Google Fonts in `inception-web/index.html` with system fallbacks:

- **Primary UI & Body Font**: `'Inter', ui-sans-serif, system-ui, sans-serif` (weights `300`–`700`).
- **Display & Heading Font**: `'Plus Jakarta Sans', 'Inter', sans-serif` (weights `500`–`700`), used for hero/section headlines, Study Hub counters, and wordmarks.
- **Fluid Display Sizing**: Defined on `.page-reveal-surface` using CSS `clamp()` variables:
  - `--ken-display-title-size: clamp(31px, 3.11vw, 52px)`
  - `--ken-bento-title-size: clamp(24px, 2.1vw, 32px)`
  - `--ken-bento-motion-title-size: clamp(23px, 2.3vw, 38px)`
- **Font Smoothing**: `-webkit-font-smoothing: antialiased` and `-moz-osx-font-smoothing: grayscale` on `html` and `body`.

---

## 3. Theme Behavior (Light & Dark Mode)

- **Zero-Flash Initial Detection**: An inline script in `inception-web/index.html` evaluates `window.matchMedia('(prefers-color-scheme: dark)').matches` before first paint and sets `document.documentElement.dataset.theme` to `'dark'` or `'light'`.
- **Per-Device System Sync**: Each device follows its own OS appearance setting. `App.tsx` attaches a `matchMedia` `change` listener so changing the system appearance while Inception is open updates the UI immediately (`--theme-transition-duration: 0.42s`).
- **Ephemeral Manual Toggle**: Users can switch theme for the active session from the navbar moon/sun toggle or Quick Command Palette (`Cmd/Ctrl + K`). Manual choices are intentionally kept in React state (not saved to `localStorage` or Supabase) so a full reload always returns to the device's system theme.

---

## 4. Layout & Navigation Architecture

### 4.1 Landing Showcase (`/` and `#home`)
1. **Floating Home Navbar (`.site-navbar-home`)**: Sticky, borderless header overlapping the top of the hero stage (`calc(64px + env(safe-area-inset-top))`). Contains a frosted pill with links (`Study Hub`, `Planner`, `Timetable`, `Focus`), live session dot/count, theme toggle, mobile `Menu` & `Search` triggers, plus a right-side `Start now` (or signed-in user initial avatar) menu button. Desktop hover moves a shared sliding indicator across pill items.
2. **Full-Bleed Doors Hero Stage (`HeroSection`)**: Edge-to-edge `100svh` (`100vh` fallback, `min-height: 560px`) stage showcasing four study features (`Task List`, `Weekly Timetable`, `Stacked Notes`, `Focus Progress`), four corner navigation tabs, and a bottom `"Open <Feature>"` pill linking directly into the corresponding Study Hub module.
3. **Interactive Focus Workbench (`#standout` — `StandoutSection`)**: Editorial intro plus an interactive browser-style workbench featuring the WebGL `LiquidGlassOrb`, 7 live orb states (`Idle`, `Focusing`, `Review`, `Recall`, `Break`, `Done`, `Paused`), module sidebar, 4 interactive tabs (`Timer`, `Music`, `Tasks`, `Schedule`), and a responsive frame toggle (Desktop/Tablet/Mobile).
4. **Feature Bento Carousel (`#features` — `FeatureCarouselSection`)**: 6-card horizontal snap carousel with `<` / `>` controls highlighting priority scoring, task syntax preview, typography stack, responsive routine frame preview, subject accent swatches, and exam readiness metrics.
5. **3-Step Flow & Transition (`ShowcaseSection`)**: Three full-height scroll beats (*"Add your courses"*, *"Plan your week"*, *"Stay in flow"*) pairing floating numbered wireframe cards, a letter-staggered rolling headline, and a concave SVG rocket sweep leading into `#finale-band`.
6. **Finale, Workspace CTA & Footer (`FinaleSection` & `Footer`)**: `#0b0b0b` band backed by `FluidRipples`, `#community` session counter + `"Launch Planner"` CTA, and `#support` footer with draggable giant `"inception"` wordmark.

### 4.2 Study Hub Workspace (`#study` and `#study/<section>`)
- **Subpage Header (`.site-navbar-subpage`)**: Brand mark link back to `#home`, module links, live session count, `Search (⌘K)` input (collapses to icon button on small screens), quick `Tasks` / `Music` chips, theme toggle, and auth menu.
- **3-Column Desktop Grid (`.components-layout-grid`)**:
  - **Left Sidebar**: Grouped navigation (`Getting Started` -> `Study Hub`; `SUBJECTS`, `PLANNING`, `DEEP FOCUS`, `STUDY TOOLS`, `INSIGHTS`).
  - **Center Main Column**: Shows either the Study Hub overview (`SlidingPillTabs` category filter, inline filter input, `Today Spotlight` & `All Study Modules` cards) or the active interactive module (`#study/subjects`, `#study/tasks`, `#study/timetable`, `#study/focus-timer`, `#study/soundscapes`, `#study/flashcards`, `#study/progress`).
  - **Right Sticky Outline**: `"On This Page"` anchor links scrolling smoothly to `#latest-drops` and `#all-components`.

### 4.3 Global Overlays
- **`FocusAudioDock`**: Floating bottom pill appearing only while a focus timer, ambient track, or toast notification is active; links straight to `#study/focus-timer` or `#study/soundscapes` with play/pause/mute controls.
- **`QuickCommandModal` (`Cmd/Ctrl + K`)**: Centered command dialog supporting instant task creation (`Enter`), module jumping, track playback, and theme switching.
- **`AuthModal`**: Glass modal supporting email/password sign-in, sign-up, password reset, and closing cleanly into Guest Mode.

---

## 5. Responsive Behavior

Defined across `inception-web/src/styles/reactdrops-shell.css` using fluid gutters, `clamp()`, `env(safe-area-inset-*)` notch/home-indicator insets, and progressive breakpoints:

- **Breakpoints**: `<= 1024px`, `<= 980px`, `<= 920px`, `<= 840px`, `<= 800px`, `<= 768px`, `<= 680px`, `<= 600px`, plus `@media (max-height: 540px)`.
- **Navigation Drawer (`<= 768px` / mobile)**: Desktop pill links and Study Hub sidebars adapt into `.mobile-nav-drawer` (opened from `Menu` on `#home` or the active section trigger on `#study`), keeping every page, Study Hub section, search action, theme switch, and account action reachable on small viewports (`360px`–`768px`).
- **Hero Stage Adaptation (`<= 768px`)**: The four corner tabs switch from absolute viewport corners to a single horizontal scrollable pill row (`.doors-tablist`), and timetable preview cards stack into a single column.
- **Zero Horizontal Overflow**: `.page-reveal-surface` uses `overflow-x: clip` and viewport-safe `100svh` / `auto` sizing rather than `100vw`.

---

## 6. Motion, WebGL & Interactions

- **Doors Hero Choreography (`HeroSection.tsx`)**: Opening/switching closes the current translucent glass door over `400ms`, swaps content cleanly while closed (`2x requestAnimationFrame`), and slides open the next directional leaf (`left`, `right`, `up`, or `center` split) over `800ms` with `60ms` item stagger. Auto-advances every ~`6s`, pausing on hover, keyboard focus, touch interaction, offscreen scroll, or hidden tab; supports arrow/`Home`/`End` keys and horizontal touch swipe.
- **Scroll Entrances (`useSectionEntrance.ts`)**: `IntersectionObserver` (`threshold: 0.15`, `rootMargin: '0px 0px -8% 0px'`) triggers GSAP transitions (`y: 32 -> 0`, `autoAlpha: 0 -> 1`, `duration: 1s`, `stagger: 0.1s`, `expo.out`) on `[data-entry-item]` elements.
- **Interactive Shader & Glass Components**:
  - `LiquidGlassOrb`: Audio-reactive WebGL orb driven in real time by `focusAudio.getAudioLevel()` (`AnalyserNode`).
  - `SoapBubbleMaterial` / `SoapBubbleSurface`: Iridescent refractive glass surfaces across Subjects, Tasks, Timetable, Flashcards, and Progress.
  - `LiquidGlassBookPreview`, `FanGallery`, `FluidRipples`, `FluidTyping`, `ShowcasePointer`, and `SlidingPillTabs`.
- **Reduced Motion (`@media (prefers-reduced-motion: reduce)`)**: GSAP entrances immediately settle to final opacity/position; CSS keyframe/scroll animations and transitions disable; `HeroSection` hides sliding door leaves, pauses auto-rotation, and uses a simple `180ms` opacity crossfade (`@keyframes doors-reduced-crossfade`).
