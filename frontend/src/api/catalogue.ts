import { request, ApiError } from "./http";
import type { Article, News, Member, Lesson } from "./publicContracts";
import { preview } from "../hosting";
import { published, rememberCatalogue, cachedList } from "../published";
import type {
  ContentItem,
  ContentType,
  NewsItem,
  StoryItem,
  TeamMember,
} from "../types";
function encodeSlug(value: string) {
  let decoded = value;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    } catch {
      break;
    }
  }
  return encodeURIComponent(decoded);
}

const localized = (value: { ar: string; en: string }): [string, string] => [
  value.ar,
  value.en,
];
const toContent = (item: Lesson): ContentItem => ({
  id: item.slug,
  type: String(item.type).toLowerCase() as ContentType,
  title: localized(item.title),
  summary: localized(item.summary),
  body: localized(item.body ?? item.summary),
  image: item.image ?? undefined,
  date: item.date?.slice(0, 10) ?? "",
  instructor: item.instructor ?? undefined,
  courseKey: item.courseKey ?? undefined,
  duration: item.durationMinutes ? `${item.durationMinutes} min` : "",
  outcomes: (item.outcomes ?? []).map((x: string) => [x, x]),
  status: "published",
  url: item.resourceUrl ?? undefined,
});
const toTeam = (item: Member): TeamMember => ({
  id: item.slug,
  title: localized(item.name),
  role: localized(item.role),
  summary: localized(item.summary),
  body: localized(item.body),
  initial: item.name.ar?.[0] ?? "ف",
  image: item.image ?? undefined,
  professionalLinks: item.professionalLinks ?? [],
  quote:
    item.quote && typeof item.quote === "object"
      ? localized(item.quote)
      : undefined,
  tone: "teal",
  status: "published",
});
const toNews = (item: News): NewsItem => ({
  id: item.slug,
  title: localized(item.title),
  summary: localized(item.summary),
  body: localized(item.body),
  type: item.type,
  date: item.date?.slice(0, 10) ?? "",
  image: item.image ?? undefined,
  url: item.externalUrl ?? undefined,
  status: "published",
});
const toStory = (item: Article): StoryItem => ({
  id: item.slug,
  title: localized(item.title),
  summary: localized(item.summary),
  body: localized(item.body),
  type: "story",
  image: item.image ?? "bridge.webp",
  url: item.externalUrl ?? undefined,
  date: "",
  status: "published",
});

export const initialCatalogue = Promise.resolve(
  cachedList() ?? published.then((data) => data?.catalogue),
)
  .then((items) => items?.map(toContent))
  .catch(() => undefined);
export const catalogue = {
  async listContent(filter?: string, query?: string): Promise<ContentItem[]> {
    if (preview) {
      const { content } = await import("../previewCatalogue");
      const search = query?.trim().toLowerCase();
      return content.filter(
        (item) =>
          (!filter || filter === "all" || item.type === filter) &&
          (!search ||
            [...item.title, ...item.summary].some((text) =>
              text.toLowerCase().includes(search),
            )),
      );
    }
    const params = new URLSearchParams({ pageSize: "50" });
    if (filter && filter !== "all") params.set("type", filter);
    if (query) params.set("q", query);
    const result: ContentItem[] = [];
    for (let page = 1; ; page++) {
      params.set("page", String(page));
      const data = await request<{ items: Lesson[]; total: number }>(
        `/content?${params}`,
      );
      if (page === 1 && !query && (!filter || filter === "all")) {
        rememberCatalogue(
          data.items.map(
            ({
              slug,
              type,
              title,
              summary,
              image,
              courseKey,
              durationMinutes,
              instructor,
              date,
            }) => ({
              slug,
              type,
              title,
              summary,
              image,
              courseKey,
              durationMinutes,
              instructor,
              date,
            }),
          ),
        );
      }
      result.push(...data.items.map(toContent));
      if (!data.items.length || !(result.length < data.total)) return result;
    }
  },
  async getContent(id: string): Promise<ContentItem | undefined> {
    if (preview)
      return (await import("../previewCatalogue")).content.find(
        (item) => item.id === id,
      );
    try {
      return toContent(await request(`/content/${encodeSlug(id)}`));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined;
      throw error;
    }
  },
  async listTeam(): Promise<TeamMember[]> {
    if (preview) return (await import("../previewCatalogue")).team;
    return (await request<Member[]>("/team")).map(toTeam);
  },
  async getTeam(id: string): Promise<TeamMember | undefined> {
    if (preview)
      return (await import("../previewCatalogue")).team.find(
        (item) => item.id === id,
      );
    try {
      return toTeam(await request(`/team/${encodeSlug(id)}`));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined;
      throw error;
    }
  },
  async listNews(): Promise<NewsItem[]> {
    if (preview) return [];
    return (await request<News[]>("/news")).map(toNews);
  },
  async getNews(id: string): Promise<NewsItem | undefined> {
    if (preview) return undefined;
    try {
      return toNews(await request(`/news/${encodeSlug(id)}`));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined;
      throw error;
    }
  },
  async listStories(): Promise<StoryItem[]> {
    if (preview) return [];
    return (await request<Article[]>("/stories")).map(toStory);
  },
  async getStory(id: string): Promise<StoryItem | undefined> {
    if (preview) return undefined;
    try {
      return toStory(await request(`/stories/${encodeSlug(id)}`));
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) return undefined;
      throw error;
    }
  },
};
