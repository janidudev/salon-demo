# Design & Engineering Execution Prompts
**Target Template:** `_templates/premium-hair-salon/`  
**Purpose:** Turnkey prompts for `media-asset-sourcer`, `image-generator` *(approved focal visuals)*, and `frontend-motion-builder`.

---

## PART 1: Media Sourcing Queries (`media-asset-sourcer`)

All external assets **MUST** be downloaded locally into `_templates/premium-hair-salon/public/assets/client/` — **never hotlink external URLs**.  
**Visual Consistency Aesthetic Brief:** Warm diffused daylight or soft directional editorial studio lighting; harmonious warm alabaster, oatmeal, linen, dark walnut, champagne-blonde, caramel bronde, and glossy chestnut hair tones.

| Local Asset Path | Orientation / Ratio | Primary Verified Stock Source |
| :--- | :--- | :--- |
| `/assets/client/hero-bg.mp4` | Portrait `9:16` / `3:4` | Pexels Video `https://www.pexels.com/video/3993465/` (Backup: `pexels.com/video/3993446/`) |
| `/assets/client/hero-poster.jpg` | Portrait `3:4` | Custom AI Visual #1 (or Pexels `https://www.pexels.com/photo/38714663/`) |
| `/assets/client/about-portrait.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/7440133/` |
| `/assets/client/about-detail.jpg` | Square `1:1` | Pexels `https://www.pexels.com/photo/5977770/` |
| `/assets/client/service-01.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/3993442/` |
| `/assets/client/service-02.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/3993323/` |
| `/assets/client/service-03.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/3993471/` |
| `/assets/client/service-04.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/15283333/` |
| `/assets/client/service-05.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/3993461/` |
| `/assets/client/service-06.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/7755511/` |
| `/assets/client/extensions-main.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/38714663/` |
| `/assets/client/extensions-detail.jpg` | Square `1:1` | Pexels `https://www.pexels.com/photo/3992878/` |
| `/assets/client/bridal-01.jpg` | Portrait `3:4` | Custom AI Visual #2 (or Pexels `https://www.pexels.com/photo/355063/`) |
| `/assets/client/bridal-02.jpg` | Portrait `4:5` | Pexels `https://www.pexels.com/photo/10840316/` |
| `/assets/client/transform-before.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/3993457/` |
| `/assets/client/transform-after.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/3993463/` |
| `/assets/client/gallery-01.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/3781553/` |
| `/assets/client/gallery-02.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/3993465/` |
| `/assets/client/gallery-03.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/3993471/` |
| `/assets/client/gallery-04.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/15283333/` |
| `/assets/client/gallery-05.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/7755513/` |
| `/assets/client/gallery-06.jpg` | Portrait `3:4` | Pexels `https://www.pexels.com/photo/5468620/` |
| `/assets/client/experience-portrait.jpg` | Portrait `3:4` | Custom AI Visual #3 (or Pexels `https://www.pexels.com/photo/3993307/`) |
| `/assets/client/faq-portrait.jpg` | Portrait `4:5` | Pexels `https://www.pexels.com/photo/6698717/` |

---

## PART 2: Approved Custom Image Generation Prompts (`image-generator`)

### Visual #1 — Hero Arched Editorial Focal Portrait (`/assets/client/hero-poster.jpg`)
- **Aspect Ratio:** `3:4`
- **Prompt:**
  > Editorial high-fashion British beauty portrait framed from mid-back to crown in three-quarter rear profile, showing a woman with luminous, healthy warm caramel-bronde hair styled in effortless brushed-out waves catching soft natural window light. Minimalist quiet-luxury studio backdrop in warm unbleached alabaster linen and honed limestone tones (#F6F2EC and #ECE5DB), wearing a fine oatmeal cashmere knit shoulder line. Medium-format 120mm film photography aesthetic, ultra-fine natural skin and hair strand texture, zero harsh ring-light glare, zero text, zero watermarks, calm serene mood.

### Visual #2 — Romantic Bridal Chignon Study (`/assets/client/bridal-01.jpg`)
- **Aspect Ratio:** `3:4`
- **Prompt:**
  > Fine-art UK bridal hair editorial photograph from a soft rear three-quarter angle, showcasing an effortlessly undone low textured brunette chignon secured neatly with an understated ivory silk ribbon and sheer cathedral veil drape. Warm natural morning window light falling across soft alabaster and stone limewashed walls (#ECE5DB), delicate botanical shadows, timeless quiet-luxury bridal magazine aesthetic, natural individual hair wisps, authentic 35mm film grain, zero text, zero artificial studio glare.

### Visual #3 — Minimalist Architectural Salon Interior (`/assets/client/experience-portrait.jpg`)
- **Aspect Ratio:** `3:4`
- **Prompt:**
  > Architectural interior photograph of a serene, private UK luxury hair salon styling suite. Honed travertine and warm limestone stone counter, bespoke smoked walnut timber framing, curved tall arched dressing mirror, sheer natural oatmeal linen curtains diffusing soft afternoon sunlight across matte ceramic vessels and wooden styling brushes. Quiet, uncluttered composition with deep espresso shadows and warm bronze light tones, architectural digest editorial photography, no people, no signage, no text.

---

## PART 3: Modular Implementation Specs (`frontend-motion-builder`)

### Global Engineering Constraints
- **Framework:** Next.js App Router (TypeScript), Tailwind CSS, `lenis`, `gsap` (`ScrollTrigger`), `lucide-react` (strictly for minimal directional arrows `ArrowUpRight`, `ArrowRight`, `Plus`, `Minus`, `Menu`, `X`, `MoveHorizontal` — **never** decorative feature card icons).
- **Config-First Mandate:** Every visible string, navigation link, service, testimonial state, theme colour hex, and asset path MUST read dynamically from `src/config/client.config.json`.
- **Motion Safety:** Wrap every GSAP timeline/ScrollTrigger inside `gsap.context()` and `gsap.matchMedia()` respecting `(prefers-reduced-motion: reduce)`.
- **Locale:** British English UI copy (`en-GB`). Never alter or fabricate contact info or reviews.

### Component Modules
- **Module 0:** Next.js scaffold, `src/types/client-config.ts`, `src/config/client.config.json`, `next/font/google` (`Cormorant_Garamond`, `Plus_Jakarta_Sans`), CSS theme variables on `:root`, dynamic `<Metadata>`.
- **Module 1:** `BookingContext` (selected service + Lenis scroll lock), `PreloaderCurtain` (`z-[60]`), `HairlineReveal`.
- **Module 2:** `Navbar` (`z-40`, desktop `services` dropdown) & `MobileDrawer` (`z-50`, `100dvh`, zero footer overlap).
- **Module 3:** `HeroSection` (`01`, arched video + poster, 4 craft pillars) & `AboutSection` (`02`, split + opposing parallax crop).
- **Module 4:** `SignatureServicesSection` (`03`, tilted crossfade split + `01`–`06` service accordion with `"Enquire →"` pre-selection).
- **Module 5:** `ExtensionsSection` (`04`, interactive focus tabs) & `BridalSection` (`05`, 3-column asymmetric triptych).
- **Module 6:** `BeforeAfterCompare` (draggable + range slider) & `GallerySection` (`06`, category filters + staggered collage + Lightbox).
- **Module 7:** `ExperienceSection` (`07`, `#241E1B` contrast band + sticky portrait) & `TestimonialsSection` (`08`, honest zero-fabrication dual mode).
- **Module 8:** `FaqSection` (`09`, sticky portrait + `01`–`08` accordion), `BookingSection` (`10`, config contact + synced enquiry form), & `Footer` (`11`, `z-10` non-sticky + Consultation & Privacy modal).
