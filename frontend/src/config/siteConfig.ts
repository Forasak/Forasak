import { normalizeHome,type HomeSettings } from "./home";
export type MotionPreset =
  "off" | "minimal" | "subtle" | "balanced" | "expressive";
export type LinkTarget = "_self" | "_blank";

export interface LocalizedText {
  ar: string;
  en: string;
}

export interface NavigationItemConfig {
  id: string;
  label: LocalizedText;
  href: string;
  visible: boolean;
  order: number;
}

export interface CommunicationChannelConfig {
  id:
    | "whatsapp"
    | "messenger"
    | "email"
    | "community"
    | "contact"
    | "youtube"
    | "instagram"
    | "facebook"
    | "linkedin";
  label: LocalizedText;
  href: string;
  enabled: boolean;
  target: LinkTarget;
}

export interface SiteConfiguration {
  home?: HomeSettings;
  schemaVersion: 1;
  revision: number;
  branding: {
    websiteName: LocalizedText;
    logoUrl: string;
    faviconUrl: string;
  };
  theme: {
    primary: string;
    deep: string;
    navy: string;
    accent: string;
    coral: string;
    page: string;
    surface: string;
    muted: string;
    border: string;
  };
  typography: {
    arabic: string;
    arabicDisplay: string;
    english: string;
    mono: string;
  };
  layout: {
    maxWidth: string;
    radiusCard: string;
    radiusControl: string;
  };
  navigation: {
    items: NavigationItemConfig[];
    community: {
      enabled: boolean;
      label: LocalizedText;
      href: string;
      target: LinkTarget;
    };
  };
  communication: {
    widgetEnabled: boolean;
    widgetLabel: LocalizedText;
    channels: CommunicationChannelConfig[];
  };
  support: {
    bankDetails: LocalizedText;
    walletDetails: LocalizedText;
  };
  motion: {
    enabled: boolean;
    preset: MotionPreset;
    scrollReveal: boolean;
    parallax: boolean;
    pageTransitions: boolean;
    microInteractions: boolean;
    decorativeMotion: boolean;
    revealDurationMs: number;
    staggerMs: number;
  };
  features: {
    content: boolean;
    team: boolean;
    support: boolean;
    announcements: boolean;
  };
  seo: {
    title: LocalizedText;
    description: LocalizedText;
  };
}

export const defaultSiteConfiguration: SiteConfiguration = {
  schemaVersion: 1,
  revision: 1,
  branding: {
    websiteName: { ar: "فُرصك", en: "Forasak" },
    logoUrl: "/media/logo.webp",
    faviconUrl: "/favicon.ico",
  },
  theme: {
    primary: "#32CBB8",
    deep: "#006B5F",
    navy: "#1B263B",
    accent: "#F4AF42",
    coral: "#DD6367",
    page: "#F8FCFB",
    surface: "#F0FBF8",
    muted: "#627080",
    border: "#DBE8E5",
  },
  typography: {
    arabic: "Cairo",
    arabicDisplay: "Almarai",
    english: "Manrope",
    mono: "IBM Plex Mono",
  },
  layout: { maxWidth: "1240px", radiusCard: "24px", radiusControl: "16px" },
  navigation: {
    items: [
      {
        id: "home",
        label: { ar: "الرئيسية", en: "Home" },
        href: "/",
        visible: true,
        order: 1,
      },
      {
        id: "about",
        label: { ar: "عن فرصك", en: "About" },
        href: "/about",
        visible: true,
        order: 2,
      },
      {
        id: "team",
        label: { ar: "الفريق", en: "Team" },
        href: "/team",
        visible: true,
        order: 3,
      },
      {
        id: "content",
        label: { ar: "المحتوى", en: "Content" },
        href: "/content",
        visible: true,
        order: 4,
      },
      {
        id: "news",
        label: { ar: "الأخبار", en: "News" },
        href: "/news",
        visible: true,
        order: 5,
      },
      {
        id: "stories",
        label: { ar: "قصصنا", en: "Stories" },
        href: "/stories",
        visible: true,
        order: 6,
      },
      {
        id: "contact",
        label: { ar: "تواصل معنا", en: "Contact" },
        href: "/contact",
        visible: true,
        order: 7,
      },
    ],
    community: {
      enabled: true,
      label: { ar: "انضم للمجتمع", en: "Join community" },
      href: "/contact",
      target: "_self",
    },
  },
  communication: {
    widgetEnabled: true,
    widgetLabel: { ar: "تواصل مع فرصك", en: "Connect with Forasak" },
    channels: [
      {
        id: "contact",
        label: { ar: "نموذج التواصل", en: "Contact form" },
        href: "/contact",
        enabled: true,
        target: "_self",
      },
      {
        id: "email",
        label: { ar: "البريد الإلكتروني", en: "Email us" },
        href: "mailto:forasak.eg@gmail.com",
        enabled: true,
        target: "_self",
      },
      {
        id: "youtube",
        label: { ar: "يوتيوب", en: "YouTube" },
        href: "https://www.youtube.com/@Forasak",
        enabled: true,
        target: "_blank",
      },
      {
        id: "instagram",
        label: { ar: "إنستغرام", en: "Instagram" },
        href: "https://www.instagram.com/forasak",
        enabled: true,
        target: "_blank",
      },
      {
        id: "facebook",
        label: { ar: "فيسبوك", en: "Facebook" },
        href: "https://www.facebook.com/profile.php?id=100086433275222",
        enabled: true,
        target: "_blank",
      },
      {
        id: "linkedin",
        label: { ar: "لينكدإن", en: "LinkedIn" },
        href: "https://www.linkedin.com/company/%D9%81%D8%B1%D8%B5%D9%83-forasak/posts/",
        enabled: true,
        target: "_blank",
      },
      {
        id: "whatsapp",
        label: { ar: "واتساب", en: "WhatsApp" },
        href: "",
        enabled: false,
        target: "_blank",
      },
      {
        id: "community",
        label: { ar: "المجتمع", en: "Community" },
        href: "/contact",
        enabled: true,
        target: "_self",
      },
      {
        id: "messenger",
        label: { ar: "ماسنجر", en: "Messenger" },
        href: "",
        enabled: false,
        target: "_blank",
      },
    ],
  },
  support: {
    bankDetails: { ar: "", en: "" },
    walletDetails: { ar: "", en: "" },
  },
  motion: {
    enabled: true,
    preset: "balanced",
    scrollReveal: true,
    parallax: true,
    pageTransitions: true,
    microInteractions: true,
    decorativeMotion: true,
    revealDurationMs: 560,
    staggerMs: 70,
  },
  features: { content: true, team: true, support: true, announcements: false },
  seo: {
    title: {
      ar: "فُرصك | بُناة الجسر ورفقاء السير",
      en: "Forasak | Building bridges to opportunity",
    },
    description: {
      ar: "مجتمع شبابي تطوعي يساعد الشباب على فهم الفرص المناسبة لهم والاستعداد لها والتميّز فيها.",
      en: "A volunteer youth community helping young people understand, pursue and excel in the opportunities that fit them.",
    },
  },
};

export function mergeSiteConfiguration(
  input: Partial<SiteConfiguration> | null | undefined,
): SiteConfiguration {
  if (!input) return structuredClone(defaultSiteConfiguration);
  return {
    ...structuredClone(defaultSiteConfiguration),
    ...input,
    home:input.home && normalizeHome(input.home),
    branding: { ...defaultSiteConfiguration.branding, ...input.branding },
    theme: { ...defaultSiteConfiguration.theme, ...input.theme },
    typography: { ...defaultSiteConfiguration.typography, ...input.typography },
    layout: { ...defaultSiteConfiguration.layout, ...input.layout },
    navigation: {
      ...defaultSiteConfiguration.navigation,
      ...input.navigation,
      items: input.navigation?.items?.length
        ? input.navigation.items
        : defaultSiteConfiguration.navigation.items,
      community: {
        ...defaultSiteConfiguration.navigation.community,
        ...input.navigation?.community,
      },
    },
    communication: {
      ...defaultSiteConfiguration.communication,
      ...input.communication,
      widgetLabel: {
        ...defaultSiteConfiguration.communication.widgetLabel,
        ...input.communication?.widgetLabel,
      },
      channels: input.communication?.channels?.length
        ? input.communication.channels
        : defaultSiteConfiguration.communication.channels,
    },
    support: {
      ...defaultSiteConfiguration.support,
      ...input.support,
      bankDetails: {
        ...defaultSiteConfiguration.support.bankDetails,
        ...input.support?.bankDetails,
      },
      walletDetails: {
        ...defaultSiteConfiguration.support.walletDetails,
        ...input.support?.walletDetails,
      },
    },
    motion: { ...defaultSiteConfiguration.motion, ...input.motion },
    features: { ...defaultSiteConfiguration.features, ...input.features },
    seo: { ...defaultSiteConfiguration.seo, ...input.seo },
  };
}

export function validateSiteConfiguration(config: SiteConfiguration): string[] {
  const errors: string[] = [];
  const blocks=config.home?.sections ?? [];
  if(blocks.some(({custom})=>custom && (!custom.title.ar.trim()||!custom.title.en.trim())))
    errors.push("أدخل عنوان القسم باللغتين / Add both section titles");
  const photos=[config.branding.logoUrl,config.home?.image,...Object.values(config.home?.images??{}),...blocks.map(x=>x.custom?.image)];
  if(photos.some(url=>url && !/^(https:\/\/[^\s/]+|\/(media|uploads)\/)/i.test(url)))
    errors.push("رابط صورة غير صالح / Use HTTPS or a local image");
  const hex = /^#[0-9a-f]{6}$/i;
  for (const [name, value] of Object.entries(config.theme)) {
    if (!hex.test(value))
      errors.push(`theme.${name} must be a six-digit hex color`);
  }
  if (!/^\d+(\.\d+)?(px|rem|max-w-\d+)$/.test(config.layout.maxWidth))
    errors.push("layout.maxWidth is not an approved size");
  if (
    !config.navigation.community.href.trim() &&
    config.navigation.community.enabled
  )
    errors.push("community destination is required when enabled");
  if (/^(?:javascript|vbscript|data):/i.test(config.navigation.community.href))
    errors.push("community destination is unsafe");
  if (
    config.motion.revealDurationMs < 120 ||
    config.motion.revealDurationMs > 1200
  )
    errors.push("motion.revealDurationMs must be between 120 and 1200");
  for (const channel of config.communication.channels) {
    if (channel.enabled && !channel.href.trim())
      errors.push(`${channel.id} destination is required when enabled`);
    if (
      /^(?:javascript|vbscript|data):/i.test(channel.href)
    )
      errors.push(`${channel.id} destination is unsafe`);
  }
  for (const item of config.navigation.items) {
    if (/^(?:javascript|vbscript|data):/i.test(item.href))
      errors.push(`${item.id} destination is unsafe`);
  }
  return errors;
}
