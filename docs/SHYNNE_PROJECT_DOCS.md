# SHYNNE — Complete Project Documentation

> **Last updated:** September 2026  
> **Status:** In Active Development (local only — not yet pushed to Git)  
> **Contact / Owner:** rossieityokumbul@gmail.com

---

## Table of Contents

1. [Project Overview & Positioning](#1-project-overview--positioning)
2. [Directory Structure](#2-directory-structure)
3. [Core Files Quick Reference](#3-core-files-quick-reference)
4. [Design System](#4-design-system)
5. [Typography](#5-typography)
6. [HTML Structure — Page Sections](#6-html-structure--page-sections)
7. [CSS Architecture](#7-css-architecture)
8. [JavaScript (app.js) — Client Logic](#8-javascript-appjs--client-logic)
9. [Backend — Local Dev Server (server.js)](#9-backend--local-dev-server-serverjs)
10. [Netlify Deployment & Functions](#10-netlify-deployment--functions)
11. [Email Infrastructure — Resend](#11-email-infrastructure--resend)
12. [Environment Variables](#12-environment-variables)
13. [Assets](#13-assets)
14. [Key Interactive Features](#14-key-interactive-features)
15. [Animations & Motion Design Decisions](#15-animations--motion-design-decisions)
16. [Community & Referral System](#16-community--referral-system)
17. [SEO Setup](#17-seo-setup)
18. [Local Development Workflow](#18-local-development-workflow)
19. [Git Strategy](#19-git-strategy)
20. [Known Issues & Outstanding Work](#20-known-issues--outstanding-work)

---

## 1. Project Overview & Positioning

**SHYNNE** is an AI-powered skincare companion built specifically for African skin and African climates.

### Value Proposition (Hero Section)
> *"Personalised skincare intelligence."*

The product analyzes a user's skin, recommends ingredients calibrated for African climates and melanin-rich skin, and helps track real progress — without the guesswork. It is **not** positioned as the "first AI for Africa" (intentionally dropped due to founder concern about accuracy). Instead, the messaging focuses on personalization for African skin and climate.

### Core Loop (Four Steps)
| Step | Label | What It Does |
|------|-------|-------------|
| 01 | **SCAN** | AI skin analysis: hydration, oil levels, pores, texture, reactions |
| 02 | **UNDERSTAND** | Personalized ingredient guidance based on skin type + climate zone |
| 03 | **TRACK** | Upload products, sizes; track usage; get restock reminders |
| 04 | **SCAN AGAIN** | Scheduled check-ins to measure skin progress over time |

### Brand Tagline (Footer / Social Media)
> *"Made for your skin. Made for your melanin. Made for your climate."*

---

## 2. Directory Structure

```
shynne-skintech/
├── index.html                          ← Main entry point (single-page)
├── style.css                           ← All styles (design system + components)
├── app.js                              ← Client-side JavaScript (all interactivity)
├── server.js                           ← Local Express.js backend server
├── dev-server.js                       ← Lightweight local dev server variant
├── package.json                        ← Node.js project manifest
├── package-lock.json                   ← Lockfile for npm
├── netlify.toml                        ← Netlify configuration (functions, redirects)
├── .env                                ← Local secrets (GITIGNORED)
├── .env.local                          ← Local secrets override (GITIGNORED)
├── .gitignore                          ← Git ignore rules
├── test-resend.js                      ← One-off Resend API test script
├── qr-code.pdf                         ← QR code to Google Form (PDF)
├── qr-code.png                         ← QR code (PNG for HTML embed)
├── qr-code.svg                         ← QR code (SVG, used in page)
├── Model Landscape.png                 ← Hero background model photo (landscape)
├── shynne model.png                    ← Original portrait model image
├── assets/
│   ├── model-landscape.png             ← Referenced in HTML (lowercase, normalized)
│   └── qr-code.svg                     ← Referenced in HTML
├── netlify/
│   └── functions/
│       ├── waitlist.js                 ← Netlify Function: basic waitlist signup
│       └── subscribe.js                ← Netlify Function: full quiz + scan report email
├── data/                               ← (Reserved for structured data if needed)
├── scratch/                            ← Dev scratch files
└── node_modules/                       ← npm installed packages (GITIGNORED)
```

---

## 3. Core Files Quick Reference

| File | Role |
|------|------|
| `index.html` | 1,008-line single HTML file. All sections of the landing page. |
| `style.css` | 1,746-line stylesheet. Full design system with CSS custom properties. |
| `app.js` | 711-line vanilla JS. Navigation, carousel, quiz logic, scan demo, form submission. |
| `server.js` | Express.js server with Resend integration. Used for local development. |
| `netlify.toml` | Configures Netlify build, serverless functions, and URL redirects. |
| `netlify/functions/waitlist.js` | Serverless function: simple waitlist form (name, email, whatsapp, area, concern). |
| `netlify/functions/subscribe.js` | Serverless function: full quiz + skin scan report email. Rich HTML email template. |

---

## 4. Design System

All design tokens live in `:root` inside `style.css` (lines 8-60).

### Color Palette

| Token | Hex | Purpose |
|-------|-----|---------|
| `--bg-sand` | `#F9F7F2` | Warm sand — page background (light sections) |
| `--bg-cream` | `#F3EFE6` | Warm cream — card background |
| `--bg-card` | `#FFFFFF` | Pure white card surface |
| `--bg-dark` | `#141E18` | Deep forest/slate — dark section backgrounds |
| `--bg-dark-card` | `#1C2A22` | Dark card background |
| `--bg-dark-subtle` | `#24352C` | Subtle dark hover state |
| `--text-ink` | `#17221C` | Primary heading/body text (light bg) |
| `--text-muted` | `#5A6860` | Secondary body text |
| `--text-light` | `#8A968F` | Subtle metadata / micro-text |
| `--text-white` | `#FFFFFF` | Text on dark surfaces |
| `--text-white-70` | `rgba(255,255,255,0.70)` | Subdued white text |
| `--text-white-40` | `rgba(255,255,255,0.40)` | Very subtle white text |
| `--moss-primary` | `#273B31` | Primary CTA / deep forest green |
| `--moss-hover` | `#1E2F26` | CTA hover state |
| `--moss-light` | `#3B5B4B` | Secondary accents |
| `--moss-dim` | `rgba(39,59,49,0.08)` | Soft green tag background |
| `--green-glow` | `#4ADE80` | Active status indicators / biometric glow |
| `--lime-accent` | `#C8F135` | Signature vibrant brand accent (pills, badges) |
| `--skin-tone` | `#C68B59` | Warm natural rich skin tone (accent text) |
| `--amber-gold` | `#C68B59` | Same as skin tone |
| `--amber-dim` | `rgba(198,139,89,0.12)` | Skin tone card bg tint |
| `--coral-warn` | `#E57373` | Low stock / caution alerts |

### Borders & Shadows

| Token | Value | Use |
|-------|-------|-----|
| `--border-light` | `rgba(0,0,0,0.06)` | Light section borders |
| `--border-card` | `rgba(0,0,0,0.08)` | Card borders |
| `--border-dark` | `rgba(255,255,255,0.10)` | Dark section borders |
| `--shadow-sm` | `0 2px 8px rgba(23,34,28,0.04)` | Subtle card lift |
| `--shadow-md` | `0 8px 24px rgba(23,34,28,0.06)` | Medium card hover |
| `--shadow-lg` | `0 16px 40px rgba(23,34,28,0.09)` | Large modal/feature cards |
| `--shadow-dark` | `0 16px 40px rgba(0,0,0,0.35)` | Dark surface shadows |

### Spacing & Layout

| Token | Value |
|-------|-------|
| `--radius-sm` | `8px` |
| `--radius-md` | `16px` |
| `--radius-lg` | `24px` |
| `--radius-xl` | `32px` |
| `--radius-pill` | `9999px` |
| `--transition` | `0.25s cubic-bezier(0.4, 0, 0.2, 1)` |
| `--nav-height` | `74px` |
| `--container-max` | `1200px` |

---

## 5. Typography

### Google Fonts Loaded
```
Inter (300, 400, 500, 600, 700)
Plus Jakarta Sans (400, 500, 600, 700, 800)
JetBrains Mono (400, 500, 700)
```

### Font Role Mapping

| Token | Family | Used For |
|-------|--------|----------|
| `--ff-display` | Plus Jakarta Sans | Headings, CTAs, card titles, nav brand |
| `--ff-body` | Inter | All body text, descriptions, labels |
| `--ff-mono` | JetBrains Mono | Eyebrow labels, monospace data, referral codes |

### Typography Scale

| Class | Size | Weight | Use |
|-------|------|--------|-----|
| `.section-heading` | `clamp(32px, 4.5vw, 48px)` | 800 | Section H2s |
| `.section-subtext` | `clamp(16px, 1.8vw, 19px)` | 400 | Section descriptions |
| `.eyebrow-label` | `12px` | 700 | Section category labels (mono, uppercase) |
| `.hero__title` | `clamp(34px, 4.2vw, 50px)` | 800 | Hero headline |
| `.hero__value-prop` | `clamp(15.5px, 1.25vw, 17.5px)` | 400 | Hero description |

---

## 6. HTML Structure — Page Sections

The entire site is a single `index.html` page (1,008 lines). Sections in order:

### Section Map

| # | Section Name | HTML ID | Class | BG Color |
|---|-------------|---------|-------|----------|
| 1 | **Navigation Bar** | `#mainNav` | `.nav` | Transparent + glass blur |
| 2 | **Hero** | `#hero` | `.hero` | Dark `#171E19` + model image |
| 3 | **Sound Familiar?** | `#familiar` | `.familiar-section` | Sand `#F9F7F2` |
| 4 | **Meet SHYNNE / How It Works** | `#how-it-works` | `.how-section` | Sand `#F9F7F2` |
| 5 | **Your Climate Matters** | `#climate` | `.climate-section` | Dark `#141E18` |
| 6 | **One Place for Your Skin (Features)** | `#features` | `.features-suite-section` | Sand `#F9F7F2` |
| 7 | **Free Skin Scan Demo** | `#scan-demo` | `.scan-demo-section` | Dark `#141E18` |
| 8 | **Quiz + Waitlist** | `#quiz` | `.quiz-section` | Sand `#F9F7F2` |
| 9 | **Pre-footer CTA** | `#waitlist-cta` | `.stop-guessing-section` | Dark `#141E18` |
| 10 | **Community / Referral** | `#community` | `.referral-section` | Sand `#F9F7F2` |
| 11 | **Footer** | — | `.site-footer` | Dark `#141E18` |

---

### Section Details

#### Navigation Bar
- **Logo:** `✧ SHYNNE` (lime accent star, white text)
- **CTAs only** — no section links (by design decision)
  - `Free Skin Scan` — lime pill with pulsing dot, scrolls to `#scan-demo`
  - `Join Waitlist` — moss green pill, scrolls to `#quiz`
- **Scroll behavior:** Transitions to light sand background after 30px scroll via `.scrolled` class
- **Mobile:** Burger menu toggles `.nav__drawer`

#### Hero Section
- **Background image:** `assets/model-landscape.png`
  - `object-position: 86% 25%` — model face frames to the right
  - No dark overlays, no ombre gradients
- **Text (left side, max-width: 480px):**
  - Eyebrow pill: `SKINCARE, WITHOUT THE GUESSWORK`
  - H1: *"Personalised skincare intelligence."*
  - Description paragraph
  - CTA: *"See How SHYNNE Works →"*
- **Animations:** `subtleFadeUp` — no text shadows

#### Sound Familiar?
- 3 floating problem cards with staggered entrance animations
- Closing statement text

#### Meet SHYNNE / How It Works
- Expanding 4-card accordion deck
- Cards 1-4: Scan, Understand, Track, Scan Again
- Each card has a visual mockup UI component

#### Your Climate Matters
- Dark section, 4 interactive climate zone tabs
- Dynamic content card updates via JS

#### Features Suite
- 7-card grid: Skin Scan, Ingredient Guidance, Climate Skincare, Routine Tracker, Skin Progress, Product Tracker, Daily Check Ins

#### Free Skin Scan Demo
- 3 UI states: Idle, Scanning, Result
- Camera access, file upload, 3 preset profiles
- Medical disclaimer included

#### Quiz + Waitlist
- 4-step quiz: Concerns → Skin Type → Location → Email signup
- Google Form QR code card
- WhatsApp community CTA on success

#### Pre-footer CTA
- *"READY TO STOP GUESSING?"*

#### Community / Referral
- 3-tier referral reward grid (3 / 5 / 10 referrals)
- WhatsApp community join card

#### Footer
- Logo, tagline, links, copyright

---

## 7. CSS Architecture

`style.css` is organized in named comment-divided sections:

```
1.  Design Tokens (:root)
2.  Reset & Base
3.  Utility Classes
4.  Typography & Headings
5.  Buttons
6.  Navigation
7.  Hero Section
8.  Scroll Reveal
9.  Sound Familiar Section
10. How It Works / Deck Accordion
11. Floating UI Cards
12. Climate Section
13. Features Suite
14. Scan Demo
15. Quiz & Waitlist
16. Pre-footer CTA
17. Referral & Community
18. Footer
19. Responsive Breakpoints (900px, 768px, 600px)
20. Keyframe Animations
```

### Key Animations

| Name | Effect | Used In |
|------|--------|---------|
| `subtleFadeUp` | Opacity + Y-translate entrance | Hero content |
| `beaconPulse` | Scale + opacity pulse | Nav & hero dots |
| `floatCard` | Y oscillation 3s infinite | Familiar cards |
| `scanRadarSpin` | 360deg rotation | Scan loading state |
| `.reveal-on-scroll` / `.is-revealed` | IntersectionObserver triggered | All scroll sections |

---

## 8. JavaScript (app.js) — Client Logic

711 lines of vanilla JS organized by feature:

| Feature | Key IDs/Classes | Description |
|---------|----------------|-------------|
| Nav scroll | `#mainNav` | `.scrolled` class toggle at 30px |
| Mobile menu | `#menuToggle`, `#navDrawer` | Toggle `.open` class |
| Smooth scroll | `a[href^="#"]` | 80px nav offset |
| Hero carousel | `#heroCarousel`, `.hero__slide` | Auto 6.5s, manual dots |
| Deck accordion | `#shynneDeck`, `.deck-card` | One-open-at-a-time |
| Scroll reveal | `.reveal-on-scroll` | IntersectionObserver, threshold 0.12 |
| Climate tabs | `#climateTabs` | Updates 4 content fields |
| Skin scan | `#scanDemoBox` | Camera, upload, presets, 3 states |
| Quiz | `#quizInteractiveShell` | 4 panels, `quizState` object |
| Form submit | `#waitlistQuizForm` | POST to `/api/waitlist` |
| Referral copy | `#btnCopyReferral` | Clipboard API |

---

## 9. Backend — Local Dev Server (server.js)

**Tech:** Node.js + Express  
**Start:** `node server.js` or `npm start`  
**Port:** `3000` (or `PORT` env var)

### Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/*` | Serves static files |
| `POST` | `/api/waitlist` | Receives form, sends Resend emails |
| `POST` | `/api/subscribe` | Extended quiz+scan subscription |

**In-memory counter:** `waitlistCount` starts at 141 for social proof.

---

## 10. Netlify Deployment & Functions

### netlify.toml
```toml
[build]
  publish = "."
  functions = "netlify/functions"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[functions]
  node_bundler = "esbuild"
```

### netlify/functions/waitlist.js
- Required: `name`, `email`, `whatsapp`, `area`, `concern`
- Sends 2 emails: user confirmation + admin notification
- Graceful fallback if no API key

### netlify/functions/subscribe.js
- Required: `email`
- Payload: `{ firstName, lastName, email, quizData, scanData, referralCode }`
- Sends rich HTML diagnostic report email to user
- Sends admin alert email
- Email includes: scan breakdown, matched actives, disclaimer, WhatsApp CTA, referral link

---

## 11. Email Infrastructure — Resend

**Service:** Resend (resend.com)  
**npm:** `resend@^2.0.0`  
**From domain:** `hello@shynne.co` (requires DNS verification)

### Email Types

| Trigger | To | Subject |
|---------|-----|---------|
| Waitlist signup | User | `You're on the SHYNNE Waitlist!` |
| Waitlist signup | Admin | `New Waitlist Signup: {name}` |
| Full quiz+scan | User | `Your SHYNNE Skin Profile & Diagnostic Report` |
| Full quiz+scan | Admin | `New SHYNNE Quiz & Scan Lead` |

---

## 12. Environment Variables

```
RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
RESEND_FROM_EMAIL=SHYNNE <hello@shynne.co>
NOTIFICATION_EMAIL=rossieityokumbul@gmail.com
PORT=3000
```

- Files `.env` and `.env.local` are **gitignored**
- Set same vars in Netlify Dashboard for production

---

## 13. Assets

| File | Type | Where Referenced |
|------|------|-----------------|
| `assets/model-landscape.png` | PNG ~2MB | Hero `<img>` tag |
| `assets/qr-code.svg` | SVG | Quiz section QR card |
| `shynne model.png` | PNG ~2.1MB | Unused (original portrait) |
| `Model Landscape.png` | PNG ~2MB | Root copy (normalized to assets/) |
| `qr-code.pdf/.png/.svg` | Various | Print/alternative formats |
| `Animations and website template style.mp4` | MP4 14MB | Design reference only |
| `Card Animation template for how Shynne works .mp4` | MP4 20MB | Design reference only |

---

## 14. Key Interactive Features

- **Hero:** Static value prop text, subtle entrance animation, eyebrow pill with pulsing dot
- **Deck Accordion:** 4-card How It Works with visual mockup UI cards inside each
- **Climate Tabs:** 4 African climate zones, JS-powered content swap
- **Skin Scan Demo:** Real camera + file upload + 3 preset profiles + simulated AI analysis
- **4-Step Quiz:** State machine with validation, all data in `quizState` object
- **Referral System:** Code generated on signup, clipboard copy, 3-tier rewards

---

## 15. Animations & Motion Design Decisions

| Section | Animation | Rule |
|---------|-----------|------|
| Hero | Subtle fade-up entrance | No shadows, no ombre |
| Familiar Cards | Float + stagger | Different delays per card |
| How It Works | Accordion expand/collapse | CSS max-height transition |
| All Sections | Scroll reveal | IntersectionObserver |
| Feature Cards | Hover lift | `translateY(-4px)` |
| Scan Demo | Radar spin | 1.8s linear infinite |

**Enforced Rules:**
- No heavy text shadows on hero
- No dark ombre overlays on hero image
- No color/font changes without approval
- No nav section links (logo + 2 CTAs only)
- Animations must be subtle and purposeful

---

## 16. Community & Referral System

| Platform | Link |
|----------|------|
| WhatsApp Community | `https://chat.whatsapp.com/JNRfdlpEyshARLyjROD0Kf` |
| Google Form (Waitlist) | `https://forms.gle/ezgHhYUZdKZy1e1H6` |
| Instagram | `https://instagram.com/shynne.co` |
| X (Twitter) | `https://twitter.com/shynne_co` |
| Contact Email | `rossieityokumbul@gmail.com` |
| Website | `https://shynne.co` |

Referral tiers: 3 refs → 1 month free / 5 refs → 3 months free / 10 refs → Founding Member

---

## 17. SEO Setup

All meta tags in `<head>`:
- `<title>` with brand + tagline
- `<meta name="description">` — full description with African skincare keywords
- `<meta name="keywords">` — AI skincare, African skin, melanin, climate
- Open Graph tags for Facebook/LinkedIn sharing
- Twitter Card tags
- Semantic HTML5 structure throughout (`<header>`, `<nav>`, `<section>`, `<article>`, `<footer>`)
- `aria-label`, `role`, `aria-expanded` on all interactive elements

---

## 18. Local Development Workflow

```bash
# Install dependencies
cd shynne-skintech
npm install

# Start local server
npm start
# or
node server.js

# Access at:
http://localhost:3000
```

**Without Resend key:** Server logs submissions, returns simulated success. UI works fully.  
**With Resend key:** Real emails sent to user + admin.

---

## 19. Git Strategy

- All work is currently **LOCAL ONLY**
- **Push only when ALL sections are complete and tested**
- `.gitignore` includes: `node_modules/`, `.env`, `.env.local`

### Netlify Deployment (When Ready)
1. Push to GitHub
2. Connect repo to Netlify (netlify.toml already configured)
3. Set environment variables in Netlify Dashboard
4. Point `shynne.co` DNS to Netlify

---

## 20. Known Issues & Outstanding Work

### Sections To Complete/Polish
- [ ] Sound Familiar section — animations to verify
- [ ] How It Works deck — visual mockups may need polish
- [ ] Climate Intelligence — animation polish
- [ ] Features Suite — hover animations
- [ ] Free Skin Scan — visual polish
- [ ] Quiz & Waitlist — production test of form submission

### Technical Debt
- [ ] `waitlistCount` in server.js is in-memory (reset on restart) — replace with DB
- [ ] Referral codes are client-generated (not persisted) — needs backend storage
- [ ] Mobile camera permissions UX needs cross-device testing
- [ ] `og-image.jpg` referenced in meta but not yet created
- [ ] WhatsApp link in Community section uses placeholder — replace with real link

### Design Rules (Do Not Change Without Approval)
- NO ombre or overlays on hero image
- NO text shadows on hero
- NO color palette or font changes
- NO section titles in navbar
- Skin tone `#C68B59` for accent text (not orange)
- Model face stays on right, text on left in hero
- Animations stay subtle

---

*Document generated September 2026. Reflects complete state of the SHYNNE landing page codebase.*
