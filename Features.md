# Inception — Implemented Features & Routes

All features listed below are verified directly against the React/Vite codebase in `inception-web/`.

---

## 1. Routes & Navigation

Inception uses hash-based SPA navigation configured alongside Cloudflare Workers SPA fallback (`wrangler.jsonc` -> `inception-web/dist`):

| Area | Route / Hash | Access Points |
| :--- | :--- | :--- |
| **Landing Showcase** | `/` or `#home` (anchors: `#standout`, `#features`, `#finale`, `#community`, `#support`) | Brand mark, navbar (`Overview`), footer |
| **Study Hub Overview** | `#study` | Navbar (`Study Hub`), hero CTA (`Open <Feature>`), `All modules`, `Open study hub`, mobile drawer |
| **Subject Manager** | `#study/subjects` | Study Hub sidebar, module cards, footer, `⌘K` palette |
| **Academic Tasks** | `#study/tasks` | Study Hub sidebar, top `Tasks` chip, hero preview, `⌘K` palette |
| **Weekly Timetable** | `#study/timetable` | Study Hub sidebar, hero preview, footer, `⌘K` palette |
| **Focus Timer & Orb** | `#study/focus-timer` | Study Hub sidebar, task `Focus` trigger, `FocusAudioDock`, `⌘K` palette |
| **Focus Soundscapes** | `#study/soundscapes` | Study Hub sidebar, top `Music` chip, timer sound chip, `⌘K` palette |
| **Active Recall & Notes** | `#study/flashcards` | Study Hub sidebar, hero `Stacked Notes` CTA, `⌘K` palette |
| **Study Progress** | `#study/progress` | Study Hub sidebar, hero `Focus Progress` CTA, footer |

---

## 2. Landing Showcase Features (`/` & `#home`)

- **Interactive Doors Hero (`HeroSection`)**: Full-bleed showcase cycling through **Task List**, **Weekly Timetable**, **Stacked Notes**, and **Focus Progress** previews. Supports clicking tabs, arrow/`Home`/`End` keyboard navigation, horizontal touch swipe, auto-advance with automatic pause on interaction/offscreen/hidden tab, and `"Open <Feature>"` deep links.
- **Liquid Focus Orb Workbench (`#standout`)**: Interactive embedded demo synced to the live workspace store. Includes **Timer**, **Music**, **Tasks** (live quick-add & completion toggle), and **Schedule** tabs, 7 orb states (`Idle`, `Focusing`, `Review`, `Recall`, `Break`, `Done`, `Paused`), play/reset controls, and a Desktop/Tablet/Mobile frame switcher.
- **Feature Bento Carousel (`#features`)**: 6 interactive showcase tiles with `<` / `>` scrolling, live interactive device layout preview, and clickable subject accent swatch switcher.
- **Finale & Interactive Footer (`#finale`, `#community`, `#support`)**: Mouse-reactive `FluidRipples` backdrop, dynamic session counter (`completedSessions`), quick links, `"Back to top"`, and a draggable bottom `"inception"` wordmark.

---

## 3. Study Hub Workspace (`#study`)

- **Overview & Filtering (`#study`)**: Filter module cards by category (`All`, `Subjects`, `Planning`, `Focus`, `Tools`, `Insights`) via `SlidingPillTabs`, search modules inline, or open any module via card grids.
- **Subject Manager (`#study/subjects`)**: Add subjects with course code, title, exam date, color swatch, and initial confidence (`low`, `medium`, `high`). Click any subject card's confidence chip to cycle tiers (automatically recalculating task priority scores) or delete subjects.
- **Academic Tasks & Priority Engine (`#study/tasks`)**:
  - Create tasks assigned to a subject with due date, importance (`low`, `medium`, `high`), and estimated duration.
  - Automatic deterministic scoring (`computePriorityScore`, capped `0–99`) combining importance weight (`40` / `24` / `12`), low-confidence boost (`30` / `18` / `8`), and deadline proximity (`4–30`).
  - Filter tasks (`all`, `active`, `done`, `high`), toggle completion, cycle task importance, delete tasks, or click **Play** on any task to load it as the active focus goal and jump straight to `#study/focus-timer`.
- **Weekly Timetable (`#study/timetable`)**: View scheduled study blocks across `Mon`–`Sun`, filter by day of the week, add new time slots linked to subjects, delete slots, or launch a focus session directly from a timetable block.
- **Focus Timer & Orb (`#study/focus-timer`)**:
  - Four presets: **Deep Focus** (`50m`), **Pomodoro** (`25m`), **Active Recall** (`15m`), and **Recharge Break** (`5m`), plus `-5m` / `+5m` manual duration adjustment.
  - Start, pause, reset, or mark a session **Complete & log** (playing a completion chime and incrementing logged minutes and completed session count).
  - Real-time audio-reactive `LiquidGlassOrb`.
- **Focus Soundscapes & Floating Audio Dock (`#study/soundscapes`)**:
  - Six procedural Web Audio ambient tracks requiring no external audio files: **Lo-Fi Chords**, **Rain on Glass**, **40 Hz Gamma** (stereo binaural), **Velvet Brown**, **Night Library**, and **Ocean Waves**.
  - Volume slider and option to auto-play audio alongside the focus timer.
  - Persistent `FocusAudioDock` floating pill while audio, timer, or toast status is active.
- **Active Recall Flashcards & Scratchpad (`#study/flashcards`)**: Create and delete subject-tagged Q&A flashcards, click cards to flip front/back, toggle `learning` / `mastered` status, and write in an auto-saved **Quick Study Scratchpad**.
- **Study Progress (`#study/progress`)**: Displays live counters for **Focus Sessions Completed**, **Total Focus Time** (hours), **Cards & Tasks Mastered**, and per-subject **Readiness & Confidence** bars (`low`: `34%`, `medium`: `62%`, `high`: `88%`).

---

## 4. Global Productivity, Theme & Cloud Sync

- **Quick Command Palette (`Cmd/Ctrl + K` or Search)**: Fuzzy filter to jump to any Study Hub section, toggle playback on any of the 6 focus soundscapes, switch Light/Dark appearance, or type a task title and press `Enter` to add it directly.
- **System-Matched Light & Dark Theme**: Reads each device's OS `prefers-color-scheme` on load, updates live on system changes, and provides a per-session manual toggle in the navbar and command palette.
- **Local Guest Persistence**: Works out of the box with pre-seeded sample courses, tasks, timetable slots, and flashcards stored under `localStorage` (`inception-study-planner-v1`).
- **Optional Supabase Auth & Sync (`AuthModal`)**:
  - Email/password sign-up, sign-in, password reset, and sign-out backed by Supabase Auth (phone auth disabled by default via `VITE_ENABLE_PHONE_AUTH=false`).
  - Automatic one-time workspace import (`syncWorkspaceOnLogin`) uploads local guest data to Supabase (`subjects`, `tasks`, `timetable`, `flashcards`, `study_meta`) on first login to an empty cloud account.

---

## 5. Demo Account

**NEEDS INFO** — Visitors can test the full application immediately in **Guest Mode** without signing in (pre-populated with sample subjects, tasks, timetable slots, and flashcards). No hardcoded demo credentials exist in the repository; if reviewers require a signed-in Supabase cloud-sync demo account, the project owner must provide a verified demo email and password.
