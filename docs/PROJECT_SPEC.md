# SHYNNE — Project Specification & Setup Guide

> **Project:** SHYNNE (`SHYNEY`)  
> **Framework:** Next.js 16 (App Router) + React 19 + TypeScript + Feature-Sliced Design (FSD)  
> **Status:** Active Development  
> **Primary Contact:** rossieityokumbul@gmail.com  
> **Production Domain:** `shynne.co`

---

## 1. Project Overview & Mission

### What SHYNNE Is
**SHYNNE** is an AI-powered skincare companion engineered specifically for **African skin biology and African climates**. 

Traditional skincare algorithms and products are overwhelmingly calibrated for temperate climates and Caucasian skin phenotypes (Fitzpatrick types I–III). African skin (Fitzpatrick types IV–VI) responds differently to UV index, hyperpigmentation triggers (post-inflammatory hyperpigmentation / PIH), humidity, and dry Harmattan winds. SHYNNE bridges this intelligence gap.

### Value Proposition
> *"Personalised skincare intelligence. Made for your skin. Made for your melanin. Made for your climate."*

### The Core 4-Step User Loop
| Step | Phase | Purpose & Experience |
|:---:|:---|:---|
| **01** | **SCAN** | High-definition facial scan (via camera stream or photo upload) evaluating hydration, sebum balance, pore texture, barrier health, and inflammation markers. |
| **02** | **UNDERSTAND** | Dynamic ingredient recommendations calibrated against the user's specific African climate zone (e.g. avoiding heavy occlusives in high humidity; boosting barrier lipids during Harmattan). |
| **03** | **TRACK** | Active shelf management — cataloging current products, tracking bottle volumes, detecting ingredient conflicts, and predicting restock timelines. |
| **04** | **SCAN AGAIN** | Scheduled biometric check-ins to measure skin barrier evolution and routine efficacy over 30, 60, and 90 days. |

### Brand Tone & Positioning Rules
- **No False Claims:** Do **not** use the phrase "First AI in Africa". The focus is on *accuracy, personalization, and melanin-first formulation*.
- **Visuals:** Imagery features rich, healthy African skin tones. The hero features photography framed to the right with clean typography on the left.
- **No Obtrusive Overlays:** Strict prohibition of dark ombre vignettes, heavy dropshadows, or artificial blur over human faces.

---

## 2. Design System & Colours

The styling follows a strict **3-Layer CSS Architecture**:
1. **Primitives (`shared/styles/colors.css`)**: Raw HEX values and color scales.
2. **Semantics (`shared/styles/semantics.css`)**: Intent-based variables (surface, text, action, border, glow).
3. **Components (`shared/styles/[component].css`)**: Scoped rules consuming semantic tokens.

### Core Brand Palette

```
Sand (Page Light)   #F9F7F2  ████████  Warm organic canvas
Cream (Card Light)  #F3EFE6  ████████  Subtle card elevation
Dark Slate (Dark)   #141E18  ████████  Deep forest/slate night surface
Dark Card           #1C2A22  ████████  Elevated dark surface
Moss Primary (CTA)  #273B31  ████████  Authoritative forest green
Lime Accent         #C8F135  ████████  Vibrant tech accent (pills, badges)
Skin Tone (Amber)   #C68B59  ████████  Warm melanin accent (labels, highlights)
Green Glow          #4ADE80  ████████  Biometric scanner active glow
Coral Alert         #E57373  ████████  Sensitivities & stock warnings
```

### Complete Color Token Reference

| Semantic Variable | Primitive Value | Role & Usage |
|:---|:---|:---|
| `--bg-sand` | `#F9F7F2` | Primary light page background |
| `--bg-cream` | `#F3EFE6` | Secondary light surface, subtle cards |
| `--bg-card` | `#FFFFFF` | Elevated white card surface |
| `--bg-dark` | `#141E18` | Dark sections (Hero, Scan Demo, Climate, Footer) |
| `--bg-dark-card` | `#1C2A22` | Cards on dark surfaces |
| `--bg-dark-subtle`| `#24352C` | Hover state on dark cards |
| `--text-ink` | `#17221C` | Primary high-contrast text on light backgrounds |
| `--text-muted` | `#5A6860` | Secondary descriptive text |
| `--text-light` | `#8A968F` | Captions, metadata, inactive icons |
| `--text-white` | `#FFFFFF` | Headings and text on dark backgrounds |
| `--text-white-70`| `rgba(255,255,255,0.70)` | Secondary text on dark surfaces |
| `--text-white-40`| `rgba(255,255,255,0.40)` | Muted metadata on dark surfaces |
| `--moss-primary` | `#273B31` | Primary button CTA, deep brand signature |
| `--moss-hover` | `#1E2F26` | Hover state for primary buttons |
| `--moss-light` | `#3B5B4B` | Secondary borders and accents |
| `--moss-dim` | `rgba(39, 59, 49, 0.08)` | Light green tag background |
| `--lime-accent` | `#C8F135` | Signature brand highlight: badges, active pills |
| `--green-glow` | `#4ADE80` | AI scanning radar lines, status beacons |
| `--skin-tone` | `#C68B59` | Warm skin tone accent for section eyebrows |
| `--amber-dim` | `rgba(198, 139, 89, 0.12)`| Accent badge background |
| `--coral-warn` | `#E57373` | Alert badges, barrier stress indicator |

### Elevation & Border Tokens

| Token | Value | Purpose |
|:---|:---|:---|
| `--border-light` | `rgba(0, 0, 0, 0.06)` | Clean hairline borders on light surfaces |
| `--border-card` | `rgba(0, 0, 0, 0.08)` | Distinct card perimeter |
| `--border-dark` | `rgba(255, 255, 255, 0.10)` | Glassmorphism borders on dark panels |
| `--shadow-sm` | `0 2px 8px rgba(23, 34, 28, 0.04)` | Subtle lift |
| `--shadow-md` | `0 8px 24px rgba(23, 34, 28, 0.06)` | Hover state lift |
| `--shadow-lg` | `0 16px 40px rgba(23, 34, 28, 0.09)`| Modal and floating feature cards |
| `--shadow-dark` | `0 16px 40px rgba(0, 0, 0, 0.35)` | Heavy contrast on dark backgrounds |
| `--radius-sm` | `8px` | Badges, inputs |
| `--radius-md` | `16px` | Interactive cards |
| `--radius-lg` | `24px` | Section hero cards, scan viewport |
| `--radius-xl` | `32px` | Large outer containers |
| `--radius-pill`| `9999px` | Buttons, navigation chips, tags |

---

## 3. Typography Hierarchy

### Font Family Allocations

```
Display: Plus Jakarta Sans  → Headings (H1-H6), CTAs, Brand mark, Metrics
Body:    Inter              → Paragraphs, Input fields, List items, Body copy
Mono:    JetBrains Mono     → Eyebrow tags, Scan telemetry, Referral codes
```

### Next.js Font Implementation (`next/font/google`)

```tsx
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";

export const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "700"],
  display: "swap",
});
```

### Type Scale Standards

| Level | Size (Responsive Clamp) | Weight | Line Height | Usage |
|:---|:---|:---:|:---:|:---|
| **Display H1** | `clamp(34px, 4.2vw, 52px)` | 800 | 1.15 | Hero main title |
| **Section H2** | `clamp(30px, 3.8vw, 44px)` | 800 | 1.20 | Section titles |
| **Card H3** | `clamp(20px, 2.2vw, 26px)` | 700 | 1.30 | Feature headers, quiz headings |
| **Body Large** | `clamp(16px, 1.25vw, 18px)`| 400 | 1.65 | Hero value proposition, intros |
| **Body Regular**| `15px` | 400 | 1.60 | Standard paragraphs, tooltips |
| **Eyebrow** | `12px` | 700 (Mono) | 1.00 | All-caps category headers (`letter-spacing: 0.12em`) |
| **Micro Data** | `11px - 13px` | 500 (Mono) | 1.40 | Scan metrics, coordinates, status chips |

---

## 4. Resend Email Integration Setup

SHYNNE uses **Resend** (`resend`) for transactional emails:
1. **User Welcome & Waitlist Confirmation** (with personalized referral code).
2. **Skin Diagnostic Report** (generated after completing the 4-step skin scan quiz).
3. **Internal Lead Alert** (notifying the founder `rossieityokumbul@gmail.com`).

### 1. Environment Variables Configuration

Create a `.env.local` file in the project root (never committed to git):

```env
# Resend API Secret Key (from https://resend.com/api-keys)
RESEND_API_KEY=re_123456789_abcdefghijklmnopqrstuvwxyz

# Verified Sending Identity (requires DNS TXT/MX records configured in Resend)
RESEND_FROM_EMAIL=SHYNNE <hello@shynne.co>

# Development Fallback Sender (use before shynne.co DNS is verified)
# RESEND_FROM_EMAIL=SHYNNE <onboarding@resend.dev>

# Internal Notifications Destination
NOTIFICATION_EMAIL=rossieityokumbul@gmail.com

# Base App URL
NEXT_PUBLIC_SITE_URL=https://shynne.co
```

### 2. Next.js App Router API Route: `/api/waitlist`

Located at: `app/api/waitlist/route.ts`

```typescript
import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, whatsapp, area, concern, referralCode } = body;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "A valid email address is required." },
        { status: 400 }
      );
    }

    const fromAddress = process.env.RESEND_FROM_EMAIL || "SHYNNE <onboarding@resend.dev>";
    const adminNotify = process.env.NOTIFICATION_EMAIL || "rossieityokumbul@gmail.com";

    // 1. Send confirmation to user
    if (process.env.RESEND_API_KEY) {
      await resend.emails.send({
        from: fromAddress,
        to: email,
        subject: "You're on the SHYNNE Waitlist! ✧",
        html: `
          <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #17221C; background: #F9F7F2; border-radius: 16px;">
            <p style="font-size: 13px; font-weight: 700; color: #C68B59; text-transform: uppercase; letter-spacing: 0.1em;">SHYNNE SKINTECH</p>
            <h1 style="font-size: 26px; color: #17221C; margin-top: 8px;">Welcome to the future of African skincare, ${name || "there"}.</h1>
            <p style="font-size: 15px; line-height: 1.6; color: #5A6860;">You've secured your early-access spot. We are building the first personalized intelligence companion calibrated for melanin-rich skin and African climates.</p>
            
            <div style="background: #FFFFFF; border-radius: 12px; padding: 20px; margin: 24px 0; border: 1px solid rgba(0,0,0,0.06);">
              <p style="font-size: 12px; color: #8A968F; text-transform: uppercase; margin: 0 0 6px;">Your VIP Referral Code</p>
              <p style="font-size: 22px; font-weight: 700; font-family: monospace; color: #273B31; margin: 0;">${referralCode || "SHYNNE-VIP"}</p>
              <p style="font-size: 13px; color: #5A6860; margin: 8px 0 0;">Share this code with friends. 3 referrals unlocks 1 month of free personalized scans.</p>
            </div>

            <p style="font-size: 14px; color: #5A6860;">Join our WhatsApp insider circle: <a href="https://chat.whatsapp.com/JNRfdlpEyshARLyjROD0Kf" style="color: #273B31; font-weight: 600;">Join WhatsApp Community →</a></p>
            <hr style="border: none; border-top: 1px solid rgba(0,0,0,0.08); margin: 32px 0 16px;" />
            <p style="font-size: 12px; color: #8A968F;">Made for your skin. Made for your melanin. Made for your climate.<br />© 2026 SHYNNE Inc.</p>
          </div>
        `,
      });

      // 2. Alert Admin
      await resend.emails.send({
        from: fromAddress,
        to: adminNotify,
        subject: `New Waitlist Lead: ${name || "Anonymous"} (${email})`,
        html: `
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>WhatsApp:</strong> ${whatsapp || "N/A"}</p>
          <p><strong>Region/City:</strong> ${area || "N/A"}</p>
          <p><strong>Primary Concern:</strong> ${concern || "N/A"}</p>
          <p><strong>Referral Code:</strong> ${referralCode}</p>
        `,
      });
    } else {
      console.warn("[RESEND] RESEND_API_KEY missing. Simulating successful submission.");
    }

    return NextResponse.json({
      success: true,
      message: "Successfully added to waitlist.",
    });
  } catch (error: any) {
    console.error("[WAITLIST_ERROR]", error);
    return NextResponse.json(
      { error: error?.message || "Failed to process waitlist signup." },
      { status: 500 }
    );
  }
}
```

### 3. DNS Verification for `shynne.co`
To send emails from `hello@shynne.co`, add these DNS records at your domain registrar:
1. **DKIM (TXT):** `resend._domainkey.shynne.co` → value provided in Resend Dashboard.
2. **SPF (TXT):** `v=spf1 include:amazonses.com ~all` (or Resend include).
3. **DMARC (TXT):** `_dmarc.shynne.co` → `v=DMARC1; p=none;`

---

## 5. Netlify Deployment Setup

Next.js 15+ and 16 App Router deploy seamlessly on Netlify using the modern Next.js runtime.

### 1. `netlify.toml` Configuration File

Create `netlify.toml` in the project root:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "20"
  NPM_FLAGS = "--legacy-peer-deps"

[[plugins]]
  package = "@netlify/plugin-nextjs"

# Security & Cache Headers
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "camera=(self), microphone=()"

# Cache immutable Next.js static assets
[[headers]]
  for = "/_next/static/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

### 2. Netlify Dashboard Deployment Steps

1. **Connect Repository:**
   - Link GitHub repository `SHYNEY` (or `shynne-skintech`) to Netlify.
2. **Set Build Settings:**
   - **Base directory:** (Leave empty if root)
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
3. **Inject Environment Variables:**
   Navigate to **Site Configuration → Environment Variables**:
   - `RESEND_API_KEY` = `re_...`
   - `RESEND_FROM_EMAIL` = `SHYNNE <hello@shynne.co>`
   - `NOTIFICATION_EMAIL` = `rossieityokumbul@gmail.com`
   - `NEXT_PUBLIC_SITE_URL` = `https://shynne.co`
4. **Domain Assignment:**
   - Add Custom Domain: `shynne.co` and `www.shynne.co`.
   - Enable automated SSL certificates (Let's Encrypt).

---

## 6. Project Architecture (Feature-Sliced Design)

To maintain clean separation between domains, components and styles:

```
SHYNEY/
├── app/                                 ← Next.js App Router
│   ├── api/
│   │   ├── waitlist/route.ts            ← Resend waitlist endpoint
│   │   └── subscribe/route.ts           ← Diagnostic report & quiz endpoint
│   ├── layout.tsx                       ← Fonts, global providers, meta
│   ├── page.tsx                         ← Home page composition
│   └── globals.css                      ← Imports CSS design tokens
├── features/
│   ├── home/                            ← Landing page feature domain
│   │   ├── components/
│   │   │   ├── hero/                    ← Hero, value proposition, model framing
│   │   │   ├── familiar/                ← "Sound Familiar?" problem cards
│   │   │   ├── how-it-works/            ← 4-step accordion deck (Scan, Understand, Track, Repeat)
│   │   │   ├── climate/                 ← Climate zone interactive selector
│   │   │   ├── features-suite/          ← 7-card intelligence suite
│   │   │   ├── scan-demo/               ← Interactive camera stream & simulated scan
│   │   │   ├── quiz/                    ← 4-step personalized skin profile quiz
│   │   │   ├── referral/                ← 3-tier rewards & WhatsApp card
│   │   │   └── footer/                  ← Brand footer & legal
│   │   ├── hooks/
│   │   │   ├── use-camera.ts            ← MediaDevices webcam capture
│   │   │   ├── use-quiz.ts              ← Multi-step quiz state machine
│   │   │   └── use-scroll-reveal.ts     ← IntersectionObserver reveals
│   │   └── types/                       ← Domain TypeScript interfaces
├── shared/
│   ├── components/ui/                   ← Polymorphic UI atoms (Button, Input, Badge)
│   ├── styles/                          ← 3-Layer Design System
│   │   ├── colors.css                   ← Raw color palette tokens
│   │   ├── semantics.css                ← Semantic mappings (Sand, Moss, Lime, Dark)
│   │   ├── typography.css               ← Plus Jakarta Sans + Inter + JetBrains Mono
│   │   └── effects.css                  ← Glassmorphism, animations, keyframes
│   └── utils/                           ← Shared helpers, referral generators
├── netlify.toml                         ← Netlify production config
└── package.json                         ← Dependencies (Next.js, React 19, Resend, Lucide)
```

---

*This specification establishes the source of truth for all styling, interactive features, backend email automation, and cloud deployments on SHYNNE.*
