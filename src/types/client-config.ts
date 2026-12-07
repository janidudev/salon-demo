export interface ClientMeta {
  slug: string;
  seoTitle: string;
  seoDescription: string;
  locale?: string;
  currency?: string;
}

export interface ClientBrand {
  name: string;
  shortMonogram: string;
  tagline: string;
  industry: string;
  city: string;
  market: string;
  instagramHandle: string;
  instagramUrl: string;
}

export interface ClientTheme {
  bgPrimary: string;
  bgSurface: string;
  textInk: string;
  textMuted: string;
  accent: string;
  accentContrast: string;
  fontDisplay: string;
  fontBody: string;
  bgContrast?: string;
  bgContrastSurface?: string;
  textOnContrast?: string;
  textMutedOnContrast?: string;
}

export interface ClientCta {
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
  hasServiceDropdown?: boolean;
}

export interface HeroServicePill {
  label: string;
  href: string;
  serviceTitle?: string;
}

export interface HeroPillar {
  id: string;
  title: string;
  note: string;
}

export interface HeroFrameSequence {
  desktopBasePath: string;
  mobileBasePath: string;
  frameCount: number;
  extension: string;
}

export interface HeroConfig {
  eyebrow: string;
  headline: string;
  headlineItalicWord?: string;
  subheadline: string;
  mediaType: "video" | "image" | string;
  videoPath?: string;
  mobileVideoPath?: string;
  posterPath: string;
  mobilePosterPath?: string;
  frameSequence?: HeroFrameSequence;
  mediaCaption?: string;
  scrollCueLabel?: string;
  servicePills: HeroServicePill[];
  pillars: HeroPillar[];
}

export interface AboutConfig {
  eyebrow?: string;
  headline: string;
  body: string;
  secondaryBody?: string;
  highlights: string[];
  imagePath: string;
  detailImagePath?: string;
}

export interface SignatureCategory {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  imagePath: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  category?: string;
  summary: string;
  idealFor?: string;
  imagePath: string;
}

export interface ExtensionTechnique {
  id: string;
  tabLabel: string;
  title: string;
  description: string;
}

export interface ExtensionsConfig {
  eyebrow: string;
  headline: string;
  intro: string;
  ctaLabel: string;
  primaryImagePath: string;
  detailImagePath: string;
  techniques: ExtensionTechnique[];
}

export interface BridalHighlight {
  step: string;
  title: string;
  note: string;
}

export interface BridalConfig {
  eyebrow: string;
  headline: string;
  intro: string;
  leftImagePath: string;
  rightImagePath: string;
  ctaLabel: string;
  highlights: BridalHighlight[];
}

export interface BeforeAfterStudy {
  title: string;
  category: string;
  caption: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImagePath: string;
  afterImagePath: string;
  isDemoLookbook?: boolean;
}

export interface GalleryItem {
  title: string;
  category: string;
  location: string;
  imagePath: string;
  isDemoLookbook?: boolean;
}

export interface GalleryConfig {
  eyebrow: string;
  headline: string;
  intro: string;
  beforeAfter: BeforeAfterStudy;
  items: GalleryItem[];
}

export interface ExperienceStep {
  id: string;
  title: string;
  description: string;
}

export interface ExperienceConfig {
  eyebrow: string;
  headline: string;
  intro: string;
  imagePath: string;
  steps: ExperienceStep[];
}

export interface TestimonialSlot {
  id: string;
  serviceLabel: string;
  statusLabel: string;
  guidance: string;
}

export interface TestimonialItem {
  id?: string;
  quote: string;
  author: string;
  service?: string;
  source?: string;
}

export interface TestimonialsConfig {
  eyebrow: string;
  headline: string;
  emptyStateNote: string;
  slots: TestimonialSlot[];
  items: TestimonialItem[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface FaqsConfig {
  eyebrow: string;
  headline: string;
  intro: string;
  imagePath: string;
  items: FaqItem[];
}

export interface ContactConfig {
  eyebrow?: string;
  headline: string;
  note: string;
  address: string;
  hours: string;
  phone?: string;
  email?: string;
  bookingSystemNote?: string;
  instagramPreviewImages?: string[];
}

export interface FooterConfig {
  headline: string;
  ctaLabel: string;
  legalNote: string;
  templateCredit: string;
}

export interface ClientConfig {
  meta: ClientMeta;
  brand: ClientBrand;
  theme: ClientTheme;
  cta: ClientCta;
  navigation: {
    links: NavLinkItem[];
  };
  hero: HeroConfig;
  about: AboutConfig;
  signatureCategories: SignatureCategory[];
  services: ServiceItem[];
  extensions: ExtensionsConfig;
  bridal: BridalConfig;
  gallery: GalleryConfig;
  experience: ExperienceConfig;
  testimonials: TestimonialsConfig;
  faqs: FaqsConfig;
  contact: ContactConfig;
  footer: FooterConfig;
}
