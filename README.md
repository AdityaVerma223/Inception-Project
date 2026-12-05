# Inception — Personalised Study Planning & Prioritisation

> **Tagline:** *"For the love of calm focused study."*  
> **Course:** B.Tech CSE (AI/ML) – First Year  
> **Student:** Aditya Verma  
> **Institution:** Mirai School of Technology  

Inception is an academic study planning and focus workspace built with React, TypeScript, Vite, Tailwind CSS, GSAP, and Supabase. It combines a deterministic task priority engine, subject confidence tracking, weekly timetable blocks, a sound-reactive WebGL Focus Timer, procedural focus soundscapes, active recall flashcards, and optional cloud synchronization.

---

## Assignment Submission

### **Live Product**
- **Cloudflare Workers URL:** [https://inception.av647247.workers.dev](https://inception.av647247.workers.dev)
- **Deployment Config:** [`wrangler.jsonc`](wrangler.jsonc) serves `./inception-web/dist` with SPA fallback (`"not_found_handling": "single-page-application"`). Deployment guide in [`DEPLOY.md`](DEPLOY.md).

### **Traffic Dashboard**
- **NEEDS INFO** — No analytics, telemetry, or public traffic dashboard URL is configured or documented in this repository (and no tracking code has been added).
- **Required from project owner:** Provide the live Cloudflare Web Analytics / Workers Observability dashboard URL (or exported traffic metrics/screenshot) if required for grading.

### **GitHub Repository**
- **Repository:** [https://github.com/AdityaVerma223/Inception-Project](https://github.com/AdityaVerma223/Inception-Project)

### **Demo Account**
- **NEEDS INFO** — Visitors can use the full app immediately in **Guest Mode** with pre-seeded subjects, tasks, timetable slots, and flashcards stored in browser `localStorage` (`inception-study-planner-v1`). No dedicated email/password demo credentials exist in the repository.
- **Required from project owner:** If graders need a signed-in Supabase cloud-sync account, provide a pre-confirmed demo email and password.

### **Routes and Features**
- **Primary Routes:** Landing showcase (`/` / `#home`), Study Hub overview (`#study`), and module routes (`#study/subjects`, `#study/tasks`, `#study/timetable`, `#study/focus-timer`, `#study/soundscapes`, `#study/flashcards`, `#study/progress`).
- **Full Feature Catalog:** See [`Features.md`](Features.md).

### **Design Documentation**
- **Visual & Motion Specification:** See [`design.md`](design.md) for Inception's light/dark token palette, typography, Doors hero choreography, Study Hub layout, responsive breakpoints, and reduced-motion behavior.

---

## Technology Stack

- **Frontend (`inception-web/`):** React 19, TypeScript, Vite 6, Tailwind CSS v4 (`@tailwindcss/vite`), GSAP (`gsap` / `@gsap/react`), Lucide React, and custom WebGL/Canvas glass & sound-reactive components.
- **Cloud Database & Auth:** [Supabase](https://supabase.com/) (`@supabase/supabase-js` + PostgreSQL with Row Level Security across user tables).
- **Hosting & Keep-Alive:** Cloudflare Workers Static Assets (`wrangler.jsonc`) plus a scheduled keep-alive worker (`workers/keep-alive`) running every 6 hours (`0 */6 * * *`).
- **Local Persistence:** Works immediately offline/in Guest Mode via browser `localStorage`, with one-time workspace import upon sign-in.

---

## Local Development

```bash
cd inception-web
pnpm install
pnpm dev
```

Production build check:

```bash
cd inception-web
pnpm typecheck
pnpm build
```

---

## Known Limitations

- **Supabase Free-Tier Activity:** Free-tier Supabase projects pause after extended inactivity; `workers/keep-alive` (`0 */6 * * *`) pings `public.health_ping` once configured as described in [`DEPLOY.md`](DEPLOY.md).
- **Shared SMTP Rate Limits:** Supabase's default shared email provider limits confirmation/reset emails; configure custom SMTP in the Supabase dashboard for production volume (see [`supabase/SETUP.md`](supabase/SETUP.md)).
- **Phone Auth Disabled by Default:** `VITE_ENABLE_PHONE_AUTH` defaults to `false` in [`DEPLOY.md`](DEPLOY.md); email/password sign-in and guest mode are active by default.

---

## Documentation Directory

- [`Features.md`](Features.md): Verified routes, Study Hub modules, priority engine, audio tracks, and guest/cloud capabilities.
- [`design.md`](design.md): Current Inception design tokens, typography, navigation architecture, responsive rules, and motion specification.
- [`DEPLOY.md`](DEPLOY.md): Cloudflare Workers deployment and `workers/keep-alive` cron setup.
- [`supabase/SETUP.md`](supabase/SETUP.md): Supabase project setup, URL configuration, and 5-step RLS isolation test.
- [`supabase/schema.sql`](supabase/schema.sql): PostgreSQL schema, triggers, and Row Level Security policies.
- [`flow.md`](flow.md) & [`projectAnalysis.md`](projectAnalysis.md): Earlier MVP planning-engine notes and relational storage reference.
