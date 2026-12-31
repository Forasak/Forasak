// Wire types mirror Forasak.Application.Catalogue. Keep preview/cache summaries narrower.
type TextPair = { ar: string; en: string };
type Entry = {
  slug: string;
  summary: TextPair;
  body: TextPair;
  image?: string | null;
};
export type Article = Entry & { title: TextPair; externalUrl?: string | null };
export type News = Article & { type: string; date?: string | null };
export type Member = Entry & {
  name: TextPair;
  role: TextPair;
  quote?: TextPair | null;
  professionalLinks?: string[] | null;
};
export type CatalogueCard = Omit<Entry, "body"> & {
  type: string;
  title: TextPair;
  date?: string | null;
  instructor?: string | null;
  courseKey?: string | null;
  durationMinutes?: number | null;
};
export type Lesson = CatalogueCard & {
  body?: TextPair;
  outcomes?: string[];
  resourceUrl?: string | null;
};
