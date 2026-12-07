# UI/UX Art Direction & Design Specification
**Template Slug:** `_templates/premium-hair-salon/`  
**Demonstration Config Name:** `JaniduDev Studio` *(template demonstration identity only — zero fabricated business details)*  
**Target Market & Locale:** United Kingdom (`en-GB`, British English throughout; schema-ready `GBP` metadata with zero invented prices)  
**Primary Benchmark Reference:** `https://www.muselaserspa.com/` *(structural rhythm, 1px hairline architecture, typography contrast & motion craft only — zero copied brand, copy, logo, or assets)*

---

## 1. Brand Positioning & Editorial Voice

### Strategic Positioning
`_templates/premium-hair-salon/` is designed as an **editorial quiet-luxury digital flagship** for independent UK hair stylists, dimensional colourists, hair extension specialists, and bridal hair artists. Rather than resembling a cluttered salon booking directory or a template filled with glossy beauty-industry clichés, the experience draws from **high-fashion print lookbooks and private architectural ateliers**: generous negative space, crisp `1px` drafting hairlines, tactile alabaster and roasted-espresso tonal contrast, and unhurried motion choreography.

### Voice & Copywriting Rules (en-GB)
- **Register:** Calm, assured, conversational British luxury. Speaks directly to women seeking natural-looking movement, thoughtful colour work, discreet extensions, and calm wedding-morning styling.
- **Spelling & Terminology:** Strict British English throughout (`colour`, `colouring`, `personalised`, `enquiries`, `enquire`, `consultation`, `customised`, `bridal party`, `balayage`, `hairpiece`, `centres`, `catalogue`).
- **Strictly Banned Clichés:** Never use *"Elevate your look"*, *"Where passion meets..."*, *"Unlock your inner beauty"*, *"Luxury redefined"*, *"Timeless elegance"*, *"Flawless locks"*, *"Transform your life"*, or *"Step into a world of..."*.
- **Zero-Fabrication Integrity Contract:**
  - Never invent street addresses, telephone numbers, opening times, prices (`£`), stylist years of experience, awards, client names, or 5-star review counts.
  - All salon specifics live inside `src/config/client.config.json`. Where demonstration copy is required before cloning for a live client, fields must clearly declare placeholder intent (e.g., `"Salon address configured per client"`, `"Opening hours configured per client"`, `"Editorial Lookbook Study"`).

---

## 2. Visual System & Design Tokens

### Colour Palette — *Alabaster Linen, Honed Limestone & Espresso Bronze*
Adapts the reference benchmark's crisp off-white vs. deep botanical-dark contrast rhythm into a feminine, light-reflective hair salon palette evoking natural unbleached silk, limestone interiors, roasted espresso, and warm burnished bronze.

| Token (`client.config.json`) | Hex / Value | Role & Usage | WCAG Contrast Notes |
| :--- | :--- | :--- | :--- |
| `bgPrimary` | `#F6F2EC` | Primary page canvas (Warm Alabaster Silk) | Base light surface |
| `bgSurface` | `#ECE5DB` | Secondary structural bands, subtle cards, booking backdrop (Honed Limestone) | Soft tonal step from primary |
| `textInk` | `#1D1815` | Primary headings, body prose, structural ink (Charred Espresso) | ~14.2:1 on `#F6F2EC` (AAA) |
| `textMuted` | `#665D56` | Eyebrows, metadata tags, secondary captions (Warm Taupe Slate) | ~5.4:1 on `#F6F2EC` (AA+) |
| `accent` | `#7A5340` | Primary focal accent, active states, italic emphasis & CTA fills (Burnished Bronze) | ~5.7:1 with `#F6F2EC` text |
| `accentContrast` | `#F6F2EC` | Text/icons rendered over `accent` or dark CTA surfaces | High legibility |
| `bgContrast` *(extended)* | `#241E1B` | Deep contrast band (`07` Salon Experience) & Footer canvas (Espresso Bark) | Rich dark editorial contrast |
| `bgContrastSurface` *(extended)* | `#312925` | Elevated surfaces/accordion hover inside dark contrast bands (Smoked Walnut) | Subtle depth |
| `textOnContrast` *(extended)* | `#F6F2EC` | Headings & primary copy on `#241E1B` | ~13.9:1 (AAA) |
| `textMutedOnContrast` *(extended)* | `#C4BAB1` | Subtle metadata/labels on `#241E1B` | ~8.1:1 (AAA) |
| `borderHairline` *(CSS var)* | `rgba(29, 24, 21, 0.14)` | `1px` architectural cross-grid rules on light surfaces | Subtle structural framing |
| `borderHairlineDark` *(CSS var)* | `rgba(246, 242, 236, 0.16)` | `1px` architectural rules on `#241E1B` contrast surfaces | Crisp dark-mode framing |

> **Schema Compatibility Rule:** `src/config/client.config.json` preserves all 8 required keys in `prompts/CLIENT-CONFIG-SCHEMA.json` (`bgPrimary`, `bgSurface`, `textInk`, `textMuted`, `accent`, `accentContrast`, `fontDisplay`, `fontBody`) while exposing optional extended keys (`bgContrast`, `bgContrastSurface`, `textOnContrast`, `textMutedOnContrast`) with CSS fallback derivation so clones that only edit the core 8 keys still render cohesively.

---

### Typography System (Strict 2-Font Architecture)

1. **Display & Editorial Accent — `Cormorant Garamond`** (`next/font/google`, weights `300`, `400`, `500`, `600`, normal & `italic`)
   - **Used for:** Hero H1, Section H2–H3 headings, italic emphasis words, leading-zero editorial indices (`01`–`09`), desktop navigation links (lowercase serif), oversized service category rows, and editorial pull quotes.
   - **Italic Rule:** Italic `Cormorant Garamond` is used selectively for leading-zero section numbers (`01`, `02`, `03`...) and single focal words inside headlines (e.g., `"Beautiful Hair. *Effortless* Confidence."`).

2. **Body, Architectural Labels & UI Controls — `Plus Jakarta Sans`** (`next/font/google`, weights `300`, `400`, `500`, `600`)
   - **Used for:** Body copy, dashed-border service pills, uppercase eyebrow labels, form labels/inputs, FAQ answers, and primary CTA button labels.

#### Fluid Type Scale & Tracking
| Role | Font Family | Fluid Size (`clamp`) | Line Height | Letter Spacing | Weight / Style |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Hero H1** | `Cormorant Garamond` | `clamp(3.0rem, 5.4vw, 5.5rem)` | `0.98` | `-0.025em` | `400` + `italic` accent |
| **Section H2** | `Cormorant Garamond` | `clamp(2.25rem, 3.8vw, 3.75rem)` | `1.04` | `-0.02em` | `400` / `500` |
| **Oversized Service Link** | `Cormorant Garamond` | `clamp(1.85rem, 3.1vw, 3.125rem)` | `1.08` | `-0.015em` | `400` |
| **Editorial H3 / Card Title** | `Cormorant Garamond` | `clamp(1.375rem, 1.8vw, 1.875rem)` | `1.15` | `-0.01em` | `500` |
| **Italic Numeral Index** | `Cormorant Garamond` | `clamp(1.5rem, 2.2vw, 2.25rem)` | `1.0` | `0em` | `400 italic` |
| **Lead Subheadline** | `Plus Jakarta Sans` | `clamp(1.0rem, 1.2vw, 1.1875rem)` | `1.55` | `-0.005em` | `400` |
| **Body Copy** | `Plus Jakarta Sans` | `clamp(0.9375rem, 1vw, 1.0rem)` | `1.65` | `0em` | `400` |
| **Nav Link (Desktop)** | `Cormorant Garamond` | `1.125rem` (`18px`) | `1.1` | `0.01em` | `500 lowercase` |
| **Micro-Eyebrow / Pill Tag** | `Plus Jakarta Sans` | `0.75rem` (`12px`) | `1.2` | `0.15em` | `500 uppercase` |

---

## 3. Architectural Grid & Layout Frame

- **Container Geometry:** `max-width: 1440px`, `margin-inline: auto`, outer viewport gutters `clamp(16px, 2.5vw, 24px)` yielding a `1392px` inner drafting frame at `1440px` desktop.
- **Hairline Drafting System:** Continuous left and right vertical `1px` rules frame the inner container on desktop (`lg:`+), intersected by crisp `1px` horizontal section dividers and column dividers. Corner intersection markers (`+` hairline ticks `8px × 8px`) accentuate major section transitions cleanly without clutter.
- **Explicit Z-Index Layer Scale (Fixes Reference Mobile Overlap Bug):**
  - `z-0`: Subtle ambient botanical/silk radial vignette (`pointer-events-none`)
  - `z-10`: Standard section content & Footer (`<footer>` strictly non-sticky, zero z-trap)
  - `z-20`: Sticky media containers (`lg:sticky lg:top-28` inside FAQs & Salon Experience)
  - `z-40`: Fixed Top Navbar (`88px` desktop, `72px` mobile)
  - `z-50`: Full-viewport Mobile Navigation Drawer & Gallery Lightbox / Policy Modal
  - `z-60`: Fast Opening Entrance Curtain (`<= 1.1s`)

---

## 4. Section-by-Section Wireframe & Interaction Architecture (`00`–`11`)

### `00` — Preloader / Entrance Gate
- **Visual Design:** Full-viewport `#241E1B` (Espresso Bark) curtain displaying a central `1px` hairline rectangle containing the client's `brand.shortMonogram` + `brand.name` in `Cormorant Garamond`, underlined by an animated `1px` horizontal bronze progress rule (`scaleX: 0 -> 1`).
- **Timing & Safety:** Non-blocking `0.95s`–`1.1s` maximum duration; slides upward (`clipPath: inset(0 0 100% 0)` / `yPercent: -100`) to reveal the Hero already painted underneath. Instantly bypassed if `prefers-reduced-motion: reduce` is active or `sessionStorage` marks the gate seen during the current browser session.

### `01` — Navigation & Above-the-Fold Hero (`#hero`)
- **Fixed Editorial Navbar (`88px` desktop / `72px` mobile):**
  - Backdrop: `bg-[#F6F2EC]/90 backdrop-blur-md border-b border-[var(--border-hairline)]`.
  - **Left:** Editorial monogram badge (`1px` rounded pill) + `brand.name` wordmark in `Cormorant Garamond`.
  - **Centre (Desktop `lg:`):** Lowercase serif links (`about`, `services`, `extensions`, `bridal`, `gallery`, `faqs`). Hovering or clicking `services` smoothly opens an architectural full-width `1px` hairline dropdown panel listing all **6 Core Services** (`01`–`06`) with quick-jump navigation.
  - **Right:** `1px dashed` border pill button (`"Book an Appointment"` -> `#booking`) + `Menu` toggle on mobile/tablet (`< lg`).
  - **Mobile Drawer (`z-50`):** Full-screen `100dvh` fixed overlay on `#F6F2EC` with locked scroll (`lenis.stop()`), oversized serif links (`28px`), collapsible `"Our Services (06)"` sub-accordion, direct Instagram link, and anchored bottom `"Book an Appointment"` CTA. Guarantees zero overlap with footer or header elements.
- **Hero Composition (Asymmetric 12-Column Grid):**
  - **Left Column (`lg:col-span-7`, `py-14 lg:py-20 lg:pr-12`):**
    - Eyebrow with short horizontal `24px` hairline: `hero.eyebrow`.
    - **Headline (`H1`):** `"Beautiful Hair. *Effortless* Confidence."` (*Effortless* styled in italic `Cormorant Garamond`).
    - **Subheadline:** Grounded 2-line proposition highlighting bespoke cutting, dimensional balayage, discreet extensions, and calm bridal styling.
    - **CTAs:**
      1. Primary solid `#241E1B` (hover `#7A5340`) rounded-full pill: `"Book an Appointment"` -> `#booking`.
      2. Secondary `1px dashed` border rounded-full pill: `"Explore Our Services ↗"` -> `#services`.
    - **Service Anchor Pills:** Wrapped row of `1px dashed` `12px` pills linking smoothly to `#services`: `Cutting & Styling`, `Colour & Balayage`, `Hair Extensions`, `Bridal Hair`, `Hair Treatments`, `Consultations`.
  - **Right Column (`lg:col-span-5`, `lg:border-l lg:border-[var(--border-hairline)] lg:pl-10 py-10`):**
    - Tall vertical **atelier arch mask** (`rounded-t-[999px] rounded-b-[18px]`, `aspect-[3/4.1]`, max-height `640px`) housing muted looping `<video>` (`/assets/client/hero-bg.mp4`) with seamless `<img poster>` fallback (`/assets/client/hero-poster.jpg`).
    - Floating lower-left micro-tag inside `1px` backdrop pill: `"Movement · Tone · Craft"`.
  - **Bottom Hero Trust Strip (4-Column Hairline Grid — Zero Fake Stats):**
    - `01` *Personalised Consultations* — Assessed around hair texture, tone & daily routine
    - `02` *Dimensional Colour* — Soft-grown balayage & glossing formulations
    - `03` *Discreet Extensions* — Natural-looking volume, length & scalp comfort
    - `04` *Bridal Hair Artistry* — Calm trials & wedding morning preparation

### `02` — About the Salon (`#about`)
- **Canvas:** `#ECE5DB` (`bgSurface`) separated by top/bottom `1px` architectural hairlines.
- **Split Grid (`12` columns, `lg:border-x` frame):**
  - **Left (`lg:col-span-5`):** Portrait frame (`aspect-[3/4]`, `/assets/client/about-portrait.jpg`) paired with an overlapping small secondary texture detail frame (`aspect-square`, `/assets/client/about-detail.jpg`) moving at a gentle opposing scroll speed via GSAP `ScrollTrigger`.
  - **Right (`lg:col-span-7`):** Eyebrow `01 / About the Salon`, H2 `"Thoughtful Hairdressing, Personalised to You"`, two concise editorial paragraphs articulating creative philosophy, hair integrity, and unhurried one-to-one appointments — followed by 3–4 hairline rows (`about.highlights`) detailing the consultation-led studio ethos.

### `03` — Our Signature Services (`#services`)
- **Part A — Interactive Split Category Showcase:**
  - Header bar: `02 / Our Signature Services`, H2 `"Three Pillars of Craft, Tailored to Your Hair"`.
  - **Left (`lg:col-span-5`):** Subtly tilted vertical portrait (`rotate-[-4deg]`, `rounded-[20px]`, `aspect-[3/4]`) framed over warm alabaster that **smoothly crossfades photography** as visitors hover or focus on the three signature category rows on the right.
  - **Right (`lg:col-span-7`):** Three oversized interactive `Cormorant Garamond` category rows separated by `1px` hairlines (`34px`–`50px`):
    - `01` **Hair Styling & Colour** *→*
    - `02` **Luxury Hair Extensions** *→*
    - `03` **Bridal Hair & Wedding Styling** *→*
- **Part B — Complete 6-Service Interactive Menu (`01`–`06` Hairline Accordion):**
  - Interactive hairline rows covering ALL 6 core services (`Hair Cutting & Styling`, `Hair Colouring & Balayage`, `Hair Extensions`, `Bridal Hair & Wedding Styling`, `Hair Treatments`, `Hair Consultations`).
  - Clicking any row reveals a 2-column detail tray (*Approach*, *Ideal For*, plus `"Enquire About This Service →"` button which sets the selected service in `#booking` and smooth-scrolls down).

### `04` — Hair Extensions (`#extensions`)
- **Canvas:** `bgPrimary` (`#F6F2EC`).
- **Left (`lg:col-span-6`):** Eyebrow `03 / Luxury Hair Extensions`, H2 `"Seamless Length, Volume & Undetectable Blending"`, 4 interactive hairline focus tabs (*Custom Shade Blending*, *Volume & Fine Hair*, *Length & Fluidity*, *Maintenance & Scalp Care*) and CTA Button `"Book an Extension Consultation"`.
- **Right (`lg:col-span-6`):** Tall primary portrait (`aspect-[3/4]`) overlapped softly at lower-left by a floating square detail texture study (`aspect-square`).

### `05` — Bridal Hair (`#bridal`)
- **Canvas:** `bgSurface` (`#ECE5DB`), 3-column asymmetric lookbook composition pairing two staggered bridal portraits (`aspect-[3/4]` left and `aspect-[4/5]` offset right) around a `1px`-flanked central narrative (`01`–`04` wedding milestones + `"Enquire About Bridal Dates"`).

### `06` — Hair Transformation Gallery (`#gallery`)
- **Canvas:** `bgPrimary` (`#F6F2EC`).
- Category filter pills (`All`, `Colour & Balayage`, `Cutting & Styling`, `Extensions`, `Bridal`), interactive **Before / After draggable & keyboard-accessible split comparison**, and staggered 3-column lookbook collage with `z-50` Lightbox modal.

### `07` — The Salon Experience (`#experience`)
- **High-Contrast Dark Band:** `bgContrast` (`#241E1B`) with `textOnContrast` (`#F6F2EC`). `01`–`05` consultation-to-aftercare sequence on left/centre + sticky vertical salon interior portrait (`lg:sticky lg:top-28`) on right.

### `08` — Testimonials (`#testimonials`)
- **Zero-Fabrication Dual Mode:** When `testimonials.items` is empty (default template), renders 3 honest `1px` architectural *Verified Review Slot* frames with zero fake quotes/names/stars. Automatically renders an interactive quote slider when real client reviews are supplied.

### `09` — Frequently Asked Questions (`#faqs`)
- **Canvas:** `bgSurface` (`#ECE5DB`), sticky portrait (`lg:sticky lg:top-28`) beside numbered `01`–`08` smooth accordion covering appointments, consultations, patch tests, extensions, bridal bookings, and maintenance.

### `10` — Appointment Booking & Contact (`#booking`)
- **Canvas:** `bgPrimary` (`#F6F2EC`), 2-column split: config-only salon details + Instagram preview strip on left; `64px`-tall `1px` hairline appointment enquiry form synced with `BookingContext` on right.

### `11` — Minimal Editorial Footer (`<footer>`)
- **Canvas:** `#241E1B` (`z-10`, strictly non-sticky). Top CTA row, 4-column hairline navigation/service links, and bottom legal bar with interactive Consultation & Privacy Policy Modal.

---

## 5. Motion Choreography Plan
- **Lenis Smooth Scroll:** `lerp: 0.085`, `smoothWheel: true`, synced to `gsap.ticker`, paused during modals/drawers.
- **GSAP ScrollTrigger:** Wrapped in `gsap.context()` + `gsap.matchMedia()` (`prefers-reduced-motion: reduce` safe): masked Hero line reveal, `1px` hairline `scaleX` draw-ins, gentle opposing portrait parallax, tilted service preview scrub, and `once: true` fade-ups.
