import type { Category } from "./types";

// Categories are stable navigation taxonomy. All content, team, news, and
// story records are loaded from the published API at runtime.
export const categories: Category[] = [
  { id: "sessions", ar: "جلسات", en: "Sessions", color: "teal" },
  { id: "workshops", ar: "ورش عمل", en: "Workshops", color: "yellow" },
  { id: "courses", ar: "كورسات", en: "Courses", color: "navy" },
  { id: "articles", ar: "مقالات", en: "Articles", color: "coral" },
  { id: "guides", ar: "أدلة PDF", en: "PDF guides", color: "mint" },
];
