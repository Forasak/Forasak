export type Lang = "ar" | "en";
export type Localized = [string, string];

export type ContentType =
  "sessions" | "workshops" | "courses" | "articles" | "guides";
export type Status = "published" | "draft" | "archived";

export interface ContentItem {
  id: string;
  type: ContentType;
  title: Localized;
  summary: Localized;
  body: Localized;
  image?: string;
  date: string;
  duration: string;
  outcomes: Localized[];
  status: Status;
  url?: string;
}

export interface TeamMember {
  id: string;
  title: Localized;
  role: Localized;
  summary: Localized;
  body: Localized;
  initial: string;
  tone: "teal" | "yellow" | "coral";
  status: Status;
}

export interface NewsItem {
  id: string;
  title: Localized;
  summary: Localized;
  body: Localized;
  type: string;
  date: string;
  image?: string;
  status: Status;
}

export interface StoryItem {
  id: string;
  title: Localized;
  summary: Localized;
  body: Localized;
  type: string;
  image: string;
  date: string;
  status: Status;
}

export interface Category {
  id: ContentType;
  ar: string;
  en: string;
  color: string;
}

export interface MockStore {
  content: ContentItem[];
  team: TeamMember[];
  news: NewsItem[];
  stories: StoryItem[];
  subscribers: Subscriber[];
  feedback: FeedbackResponse[];
  inquiries: Inquiry[];
}

export interface Subscriber {
  email: string;
  consentAt: string;
  status: "subscribed" | "unsubscribed";
  ageRange?: string;
  studyStatus?: string;
  discoverySource?: string;
}

export interface FeedbackResponse {
  id: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  createdAt: string;
}

export interface Inquiry {
  id: string;
  kind: "contact" | "support";
  message: string;
  createdAt: string;
  status: "new" | "resolved";
}
