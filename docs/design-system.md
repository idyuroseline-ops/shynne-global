SHYNNE DESIGN SYSTEM
Next.js implementation handoff
Version 1.0

SOURCE
Approved design:
https://www.figma.com/design/ATiY1g9MfgPtVnZs0vbOzD?node-id=68-3

IMPORTANT
“Extracted” values come from the approved desktop design.
“Recommended” rules address responsive behaviour, accessibility and
interaction states that are not fully specified by the desktop artwork.

Preserve the approved visual identity. Do not redesign the website
while updating the styling system.


============================================================
1. DESIGN IDENTITY
============================================================

STYLE NAME
Warm Bio-Digital Editorial

SHYNNE combines premium skincare editorial design with a calm,
intelligent digital-care experience.

CORE PRINCIPLES

1. Human first
Natural skin texture, intimate portraits and reassuring language.

2. Editorial hierarchy
Expressive serif headlines paired with restrained sans-serif copy.

3. Quiet intelligence
Precise technical labels, contextual guidance and delicate facial
mapping overlays.

4. Warm restraint
Ivory and cream surfaces, espresso contrast, blush and peach accents.

5. Spacious composition
Generous section spacing, clear reading order and uncluttered
interfaces.

SUPPORTING PALETTE

The approved design also contains forest-green and citron accents,
particularly in climate, progress and routine treatments.

Preserve these as supporting colours. Do not turn the website into
a predominantly green experience.

AVOID

- Sterile medical dashboards
- Exaggerated science-fiction interfaces
- Generic pink beauty branding
- Dense feature-card grids
- Heavy shadows
- Excessive glassmorphism
- Airbrushed or unnaturally perfect skin
- Unnecessary decorative animation


============================================================
2. COLOUR FOUNDATIONS — EXTRACTED
============================================================

PRIMARY NEUTRALS

Ivory              #FFFDF9
Primary page canvas and elevated warm surfaces.

Warm cream         #F8F1E8
Scan, routine and rewards section backgrounds.

Soft oat           #FBF8F0
Climate background and selected light text.

Sand               #F3EFE5
Problem section background.

White              #FFFFFF
Interface surfaces and inverse text.


WARM ACCENTS

Blush              #F6DDD7
AI notes, rewards and intelligent-guidance surfaces.

Peach              #E89A7F
Signals, emphasis and progress.

Peach alternative  #E8A07F
Existing climate/editorial accents.

Pale peach         #F8CDBB
Supporting text on dark surfaces.

Dusty peach        #EDBFAF
Muted accents and toolbar details.


TEXT AND CONTRAST

Espresso           #2B1D1A
Primary text, primary actions and dark sections.

Warm charcoal      #292621
Existing editorial headings.

Secondary brown    #6F5A54
Body text and supporting labels.

Muted brown        #927D76
Secondary metadata.

Earth grey         #5E564B
Existing climate/editorial copy.

Border             #DFCFC8
Input, card and panel boundaries.


BOTANICAL SUPPORT

Deep forest        #102B22
Climate overlays.

Forest             #173C2E
Supporting natural-care accents.

Moss               #66775E
Botanical labels.

Sage               #A7B69B
Muted botanical signals.

Mist               #DDE7E1
Light supporting text on forest surfaces.

Citron             #D8F24A
Limited high-attention highlights.


COLOUR RULES

- Use semantic tokens in components instead of raw colour values.
- Peach is an accent, not the default text colour.
- Espresso is the primary action colour.
- Citron should appear only in small, intentional highlights.
- Do not communicate success, errors or readiness through colour alone.
- Check muted brown contrast before using it for essential text.
- Do not infer a full dark theme from the dark editorial sections.


============================================================
3. TYPOGRAPHY — EXTRACTED
============================================================

FONT FAMILIES

Editorial display:
Cormorant Garamond
Weights: 400, 500, 600

Body and interface:
Inter
Weights: 400, 500, 600, 700

Technical labels:
IBM Plex Mono
Weights: 400, 500, 600

Load the families through next/font.
Expose shared font-family variables.
Load only the weights needed by the implementation.


DESKTOP TYPE STYLES

Hero display
Family: Cormorant Garamond
Size: 88px
Weight: 500
Line height: 0.91
Letter spacing: -3px

Section heading
Family: Cormorant Garamond
Size: 64px
Weight: 400–500
Line height: 0.96–0.98
Letter spacing: -1.7px to -1.8px

Compact section heading
Family: Cormorant Garamond
Size: 56px
Weight: 400
Line height: 1
Letter spacing: -1.5px

AI panel heading
Family: Cormorant Garamond
Size: 36px
Weight: 500
Line height: 1.05
Letter spacing: -1px

Editorial statement
Family: Cormorant Garamond
Size: 27–30px
Weight: 400
Line height: 1.10–1.15
Letter spacing: normal

Card title
Family: Cormorant Garamond
Size: 22–27px
Weight: 500–600
Line height: 1.05–1.25
Letter spacing: normal

Large body
Family: Inter
Size: 18px
Weight: 400
Line height: 1.55–1.60

Regular body
Family: Inter
Size: 16px
Weight: 400
Line height: 1.60

Interface body
Family: Inter
Size: 14px
Weight: 400
Line height: 1.60

Button label
Family: Inter
Size: 13px
Weight: 600

Eyebrow
Family: IBM Plex Mono
Size: 10–11px
Weight: 500–600
Letter spacing: 1.2–1.4px
Usually uppercase

Technical label
Family: IBM Plex Mono
Size: 9px
Weight: 500
Letter spacing: 1.2px

Wordmark
Family: Inter
Size: 16px
Weight: 700
Letter spacing: 3px


PRODUCTION TYPOGRAPHY — RECOMMENDED

- Hero size should scale fluidly from 48px to 88px.
- Section headings should scale fluidly from 36px to 64px.
- Important interface text should generally be 14–16px.
- Do not mechanically reproduce miniature text from device mockups.
- Keep medical disclaimers readable.
- Use balanced heading wrapping where supported.
- Reduce negative tracking on smaller mobile headings.
- Avoid arbitrary hard line breaks.
- Never split words to force a visual composition.
- Preserve the display/body/technical-label hierarchy.


============================================================
4. LAYOUT AND SPACING
============================================================

DESKTOP STRUCTURE — EXTRACTED

Main section width: 1440px
Side gutters: 72px
Standard content width: 1296px
Typical vertical section padding: 80–96px
Major composition gaps: 48–72px
Scan panel padding and gap: 36px
Standard card padding: 20–28px
Hero heading maximum width: approximately 980px
Hero supporting copy width: approximately 690px

The approved outer frame is 1456px wide, but its main sections
are 1440px wide. Use the section geometry as the layout reference.


SPACING SCALE — RECOMMENDED

4px
8px
12px
16px
20px
24px
28px
32px
36px
40px
48px
56px
64px
72px
80px
96px


LAYOUT RULES

- Centre the content container on larger screens.
- Keep reading columns narrower than the full container.
- Use content-driven section and panel heights.
- Do not reproduce fixed artwork heights that clip content.
- Preserve the approved visual section order, not layer-tree order.
- Normalise spacing intentionally.
- Preserve meaningful exceptions from the approved composition.
- Prevent clipped actions, legal copy and ingredient guidance.


============================================================
5. RADII, BORDERS AND ELEVATION — EXTRACTED
============================================================

RADIUS SCALE

12px
Compact alerts

16px
Status surfaces

20px
Routine cards and observations

24px
Reward stages and image containers

32px
Camera viewport and AI companion

48px
Scan shell, rewards shell and large portrait stage

999px
Buttons, inputs and badges


BORDERS

Standard border weight: 1px
Standard border colour: #DFCFC8
Inverse divider: white at approximately 15% opacity


SHADOWS

Soft:
0 10px 30px -8px rgb(81 53 43 / 7.1%)

Panel:
0 18px 50px -10px rgb(106 61 43 / 10.2%)

Routine:
0 16px 40px -12px rgb(23 60 46 / 14.1%)

Device:
0 24px 48px -8px rgb(16 43 34 / 25.1%)


ELEVATION RULES

- Use borders and tonal contrast before stronger shadows.
- Do not give every component a shadow.
- Preserve the soft, warm shadow character.
- Do not introduce heavy glassmorphism.


============================================================
6. SHARED CSS TOKENS
============================================================

The following tokens combine extracted foundations with the
recommended normalised spacing system.

:root {
  /* Primitive colours */
  --shynne-ivory: #fffdf9;
  --shynne-cream: #f8f1e8;
  --shynne-oat: #fbf8f0;
  --shynne-sand: #f3efe5;
  --shynne-blush: #f6ddd7;

  --shynne-peach: #e89a7f;
  --shynne-peach-alt: #e8a07f;
  --shynne-peach-soft: #f8cdbb;
  --shynne-peach-muted: #edbfaf;

  --shynne-espresso: #2b1d1a;
  --shynne-charcoal: #292621;
  --shynne-brown: #6f5a54;
  --shynne-brown-muted: #927d76;
  --shynne-earth: #5e564b;

  --shynne-forest-deep: #102b22;
  --shynne-forest: #173c2e;
  --shynne-moss: #66775e;
  --shynne-sage: #a7b69b;
  --shynne-mist: #dde7e1;
  --shynne-citron: #d8f24a;

  --shynne-border: #dfcfc8;
  --shynne-white: #ffffff;

  /* Semantic colours */
  --color-bg-page: var(--shynne-ivory);
  --color-bg-section: var(--shynne-cream);
  --color-bg-soft: var(--shynne-blush);
  --color-bg-inverse: var(--shynne-espresso);

  --color-surface: var(--shynne-white);
  --color-surface-warm: var(--shynne-ivory);
  --color-surface-note: var(--shynne-blush);

  --color-text-primary: var(--shynne-espresso);
  --color-text-secondary: var(--shynne-brown);
  --color-text-muted: var(--shynne-brown-muted);
  --color-text-inverse: var(--shynne-ivory);

  --color-border-default: var(--shynne-border);
  --color-border-inverse: rgb(255 255 255 / 15%);

  --color-action-bg: var(--shynne-espresso);
  --color-action-text: var(--shynne-white);
  --color-accent: var(--shynne-peach);
  --color-highlight: var(--shynne-citron);

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-7: 28px;
  --space-8: 32px;
  --space-9: 36px;
  --space-10: 40px;
  --space-12: 48px;
  --space-14: 56px;
  --space-16: 64px;
  --space-18: 72px;
  --space-20: 80px;
  --space-24: 96px;

  /* Layout */
  --container-max: 1296px;
  --page-gutter: clamp(20px, 5vw, 72px);
  --section-space: clamp(56px, 6.667vw, 96px);

  /* Radius */
  --radius-sm: 12px;
  --radius-md: 16px;
  --radius-card: 20px;
  --radius-lg: 24px;
  --radius-panel: 32px;
  --radius-feature: 48px;
  --radius-pill: 999px;

  /* Borders */
  --border-thin: 1px;

  /* Elevation */
  --shadow-soft:
    0 10px 30px -8px rgb(81 53 43 / 7.1%);

  --shadow-panel:
    0 18px 50px -10px rgb(106 61 43 / 10.2%);

  --shadow-routine:
    0 16px 40px -12px rgb(23 60 46 / 14.1%);

  --shadow-device:
    0 24px 48px -8px rgb(16 43 34 / 25.1%);
}


============================================================
7. ATMOSPHERIC SURFACES AND IMAGERY
============================================================

GLOW COLOURS — EXTRACTED

Hero blush:
#F5C3B3 at approximately 66% opacity

Hero cream:
#F8E1C6 at approximately 82% opacity

Warm peach:
#F1BFAA at approximately 50% opacity

Pale peach:
#F4C9B6 at approximately 50% opacity


BACKGROUND RULES

- Use soft radial glows behind readable content.
- Keep decorative layers non-interactive.
- Clip atmospheric glows within section boundaries.
- Avoid horizontal overflow from oversized decorative shapes.
- Use dark image scrims where text overlays photography.


PHOTOGRAPHY

- African people with natural, visible skin texture.
- Warm, directional natural light.
- Calm expressions and intimate framing.
- Realistic skin variation.
- Botanicals, climate scenes and sparse skincare arrangements.
- Preserve focal points across responsive crops.
- Avoid airbrushed stock portraits and futuristic synthetic faces.


ICONOGRAPHY — RECOMMENDED

- Fine, consistent outline icons.
- One icon family across navigation and controls.
- Restrained detail and consistent visual weight.
- Label important actions.
- Provide accessible names for icon-only controls.
- Give small icons sufficiently large interactive hit areas.


============================================================
8. COMPONENT SPECIFICATIONS
============================================================

PRIMARY BUTTON — EXTRACTED

Background: espresso
Text: white
Height: 52px
Horizontal padding: 24px
Radius: pill
Label: Inter 13px, weight 600
Label/icon gap: approximately 14px
Arrow icon: approximately 15–18px


SECONDARY BUTTON — EXTRACTED

Surface: transparent or ivory
Border: 1px warm border
Text: espresso
Geometry: match primary button


BUTTON STATES — RECOMMENDED

Default
Hover
Pressed
Focus-visible
Disabled
Loading

Hover should use a restrained tonal or elevation change.
Avoid exaggerated scaling.
Preserve button width during loading to prevent layout shifts.


WAITLIST INPUT GROUP — EXTRACTED

Outer height: 58px
Radius: pill
Surface: white
Border: 1px warm border
Leading padding: 20px
Embedded action: 52px height


WAITLIST RULES — RECOMMENDED

- Use a persistent accessible label.
- Use email input semantics.
- Show validation beneath the field.
- Include submitting, success and failure states.
- Separate input and action on narrow screens.
- Do not rely on placeholder text as the only label.


EDITORIAL SECTION INTRODUCTION

Mono eyebrow, often with a 6px signal dot.
Serif heading.
Inter supporting copy.
Approximately 18–24px between text levels.
Use the approved centred or left-aligned composition.


REWARD STAGE — EXTRACTED

Surface: ivory or white
Radius: 24px
Padding: 18px
Step marker: 34px circle
Title: serif
Description: short sans-serif text


REFERRAL PROGRESS — EXTRACTED

Surface: blush
Radius: 24px
Padding: 20px
Progress: segmented bar


REFERRAL RULES — RECOMMENDED

- Count, filled segments and explanation must use one data source.
- Do not hardcode sample referrals as actual progress.
- Clearly identify sample links and preview states.
- Do not invent discounts, free products or guaranteed launch positions.
- Explain referral benefits honestly.


ROUTINE TRACKER — EXTRACTED

Surface: warm white
Radius: 20px
Padding: 22px
Compact product rows
Peach low-stock reminder

Differentiate:
Product name
Usage context
Quantity
Refill status


COMMUNITY STORY

Natural portrait photography.
Bottom scrim where needed.
Editorial quote.
Restrained member metadata.

Personal experiences must not be presented as medical advice.


FOOTER — EXTRACTED

Surface: espresso
Desktop top padding: 54px
Desktop side padding: 72px
Desktop bottom padding: 40px
Light editorial statement
Small link groups
Subtle divider

On mobile:
Stack link groups and preserve readable link targets.


============================================================
9. CAMERA-FIRST AI INTERFACE
============================================================

CORE FLOW

Open camera
-> Follow live guidance
-> Scan
-> Watch AI processing
-> Receive results


DESKTOP GEOMETRY — EXTRACTED

Outer shell width: 1296px
Shell radius: 48px
Toolbar height: 64px
Body padding: 36px
Internal gap: 36px
Camera area width: 760px
AI companion width: 300px
Camera radius: 32px
Companion radius: 32px
Companion padding: 24px

These are reference proportions, not rigid responsive widths.


VISUAL RULES

- The face is the main visual focus.
- Guidance is short and contextual.
- Use delicate positioning guides and facial landmarks.
- Keep scan progress clear but restrained.
- Anchor annotations to the image.
- Avoid covering eyes or mouth with dense text.
- Connect observations to ingredient guidance.
- Do not replace the camera interaction with questions.
- Keep the AI companion secondary to the camera.


PRODUCTION STATES — RECOMMENDED

Camera permission pending
Permission denied
Camera unavailable
Upload selected
No face detected
Multiple faces detected
Poor lighting
Scan interrupted
Processing failed
Results unavailable
Retake


TRUST RULES

- Label sample results clearly.
- A preview must not imply real analysis when none occurred.
- Progress must reflect actual processing.
- Avoid fabricated medical precision.
- Privacy statements must match actual storage and processing.
- Ingredient suggestions must include suitable cautions.


============================================================
10. RESPONSIVE RULES — RECOMMENDED
============================================================

The approved reference is desktop-only.
These rules are production guidance.


BELOW 640px

Single-column layout.
20px gutters.


640–1023px

32px gutters.
Stack complex interfaces.


1024px AND ABOVE

Use editorial split layouts when content fits comfortably.


LARGE DESKTOP

Centre the 1296px content container.


MOBILE PRIORITIES

- Camera first, AI guidance directly below.
- Keep the scan action near the camera.
- Stack reward stages.
- Keep ingredient explanations readable without horizontal scrolling.
- Reduce feature-panel radii to 24–32px.
- Preserve portrait focal points.
- Provide at least 44px touch targets as a usability recommendation.
- Avoid fixed heights on text-heavy cards.
- Do not shrink desktop interfaces into miniature screenshots.
- Allow long text and translated content to expand naturally.


============================================================
11. MOTION AND INTERACTION — RECOMMENDED
============================================================

Control transitions: 150–200ms
Panel transitions: 250–350ms
Editorial reveals: 400–600ms

RULES

- Prefer opacity and transform transitions.
- Scan movement should feel slow and deliberate.
- Progress must reflect actual processing.
- Respect prefers-reduced-motion.
- Provide static scan cues when motion is reduced.
- Use motion to explain a state change.
- Do not animate every section.
- Avoid layout shifts during loading and transitions.


============================================================
12. ACCESSIBILITY AND CONTENT
============================================================

ACCESSIBILITY

- Target WCAG AA contrast.
- Ordinary text should meet 4.5:1 contrast.
- Provide visible keyboard focus.
- Use semantic headings in a logical order.
- Do not put essential guidance exclusively inside imagery.
- Pair status colours with text or icons.
- Announce meaningful scan-state changes.
- Avoid excessively frequent status announcements.
- Offer image upload when camera use is unavailable.
- Keep disclaimers and ingredient cautions readable.
- Use accessible names for controls.
- Support keyboard operation throughout.


VOICE

Supportive
Knowledgeable
Reassuring
Non-judgmental
Concise
Honest about uncertainty


PREFERRED LANGUAGE

“May support”
“Visible appearance”
“Worth exploring”
“Notice patterns”
“Your latest check-in”


AVOID

Diagnoses from a photo
Guaranteed improvement
“Perfect skin”
Unsubstantiated medical precision
Claims that ingredients will treat scan findings


MEDICAL DISCLAIMER

SHYNNE’s skin scan is for informational and skincare guidance
purposes only. It does not diagnose, treat or prevent medical
conditions and is not a substitute for professional medical advice.
If you have a persistent, severe or concerning skin issue, please
consult a qualified healthcare professional.


============================================================
13. ANTIGRAVITY IMPLEMENTATION INSTRUCTIONS
============================================================

Update the SHYNNE Next.js styling system using this handoff and
the Approved design as the visual source of truth.

1. Inspect the existing styles folder and styling approach first.
   Preserve the framework and conventions rather than adding a
   parallel styling system.

2. Centralise primitive tokens and semantic aliases for colour,
   typography, spacing, radius, borders, shadows and motion.

3. Load Cormorant Garamond, Inter and IBM Plex Mono through next/font.

4. Replace duplicated raw values with shared tokens.
   Preserve deliberate differences in the approved design.

5. Create reusable component variants for:
   Buttons
   Inputs
   Badges
   Editorial introductions
   Reward stages
   Progress indicators
   Routine cards
   Camera panels
   AI companion panels

6. Preserve approved imagery, content and visual section order.

7. Use responsive, content-driven layouts.
   Do not reproduce fixed artwork heights that clip copy or actions.

8. Implement accessible:
   Focus states
   Validation states
   Loading states
   Disabled states
   Error states
   Camera-permission states
   Upload states

9. Keep the scan experience camera-first.
   Do not replace it with onboarding questions.

10. Clearly distinguish illustrative scan results, referral counts
    and share links from actual user data.

11. Check mobile, tablet, desktop, long-content and reduced-motion
    behaviour.

12. Do not add unrelated gradients, green-heavy branding, stronger
    shadows, new fonts or generic dashboard styling.

13. Document intentional deviations required for responsiveness
    or accessibility.


============================================================
14. ACCEPTANCE CHECKLIST
============================================================

[ ] Approved cream, blush and espresso identity preserved
[ ] Supporting forest and citron accents used intentionally
[ ] Correct font families and typography hierarchy
[ ] Shared semantic tokens used consistently
[ ] No horizontal page overflow
[ ] No clipped text, actions or ingredient guidance
[ ] Readable disclaimers
[ ] Content-driven section and panel heights
[ ] Keyboard navigation and visible focus
[ ] Accessible labels and appropriate contrast
[ ] Camera-first scan flow preserved
[ ] Sample results and progress clearly identified
[ ] Permission, error and loading states covered
[ ] Referral numbers and segments remain consistent
[ ] Responsive images preserve focal points
[ ] Camera annotations remain aligned with the face
[ ] Reduced-motion preferences respected
[ ] No unintended visual redesign


FINAL ACCEPTANCE STANDARD

Retain SHYNNE’s warm editorial character while making its styling
system reusable, responsive, accessible and internally consistent.
