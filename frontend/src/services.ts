import type { ContentItem, NewsItem, StoryItem, TeamMember } from "./types";

const apiBase = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}/api/v1${path}`, { credentials: "include", ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  if (!response.ok) { const detail = await response.json().catch(() => undefined) as { title?: string; detail?: string } | undefined; throw new Error(detail?.detail ?? detail?.title ?? `Request failed (${response.status})`); }
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}
const localized = (value: { ar: string; en: string }): [string, string] => [value.ar, value.en];
const toContent = (item: any): ContentItem => ({ id: item.slug, type: item.type, title: localized(item.title), summary: localized(item.summary), body: localized(item.body), image: item.image ?? undefined, date: item.date?.slice(0, 10) ?? "", duration: item.durationMinutes ? `${item.durationMinutes} min` : "", outcomes: (item.outcomes ?? []).map((x: string) => [x, x]), status: "published", url: item.resourceUrl ?? undefined });
const toTeam = (item: any): TeamMember => ({ id: item.slug, title: localized(item.name), role: localized(item.role), summary: localized(item.summary), body: localized(item.body), initial: item.name.ar?.[0] ?? "ف", tone: "teal", status: "published" });
const toNews = (item: any): NewsItem => ({ id: item.slug, title: localized(item.title), summary: localized(item.summary), body: localized(item.body), type: item.type, date: item.date?.slice(0, 10) ?? "", image: item.image ?? undefined, status: "published" });
const toStory = (item: any): StoryItem => ({ id: item.slug, title: localized(item.title), summary: localized(item.summary), body: localized(item.body), type: "story", image: item.image ?? "bridge.webp", date: "", status: "published" });

export const apiServices = {
  async listContent(filter?: string, query?: string): Promise<ContentItem[]> { const data = await request<{ items: any[] }>(`/content?${new URLSearchParams({ ...(filter && filter !== "all" ? { type: filter } : {}), ...(query ? { q: query } : {}) })}`); return data.items.map(toContent); },
  async getContent(id: string): Promise<ContentItem | undefined> { try { return toContent(await request(`/content/${encodeURIComponent(id)}`)); } catch { return undefined; } },
  async listTeam(): Promise<TeamMember[]> { return (await request<any[]>("/team")).map(toTeam); },
  async getTeam(id: string): Promise<TeamMember | undefined> { try { return toTeam(await request(`/team/${encodeURIComponent(id)}`)); } catch { return undefined; } },
  async listNews(): Promise<NewsItem[]> { return (await request<any[]>("/news")).map(toNews); },
  async getNews(id: string): Promise<NewsItem | undefined> { try { return toNews(await request(`/news/${encodeURIComponent(id)}`)); } catch { return undefined; } },
  async listStories(): Promise<StoryItem[]> { return (await request<any[]>("/stories")).map(toStory); },
  async getStory(id: string): Promise<StoryItem | undefined> { try { return toStory(await request(`/stories/${encodeURIComponent(id)}`)); } catch { return undefined; } },
  async subscribe(email: string, consent = true): Promise<void> { await request("/subscriptions", { method: "POST", body: JSON.stringify({ email, consent }) }); },
  async submitFeedback(rating: 1 | 2 | 3 | 4 | 5, comment?: string): Promise<void> { await request("/feedback", { method: "POST", body: JSON.stringify({ rating, comment }) }); },
  async submitInquiry(kind: "contact" | "support", message: string, name = "Website visitor", email = "forasak.eg@gmail.com", subject?: string): Promise<void> { await request("/inquiries", { method: "POST", body: JSON.stringify({ kind, message, name, email, subject }) }); },
  async adminSummary() { return await request<{ content: number; team: number; news: number; stories: number; subscribers: number; feedback: number; inquiries: number }>("/admin/summary"); },
  async adminList(type: string): Promise<any[]> { return await request<any[]>(`/admin/${type}`); },
  async login(email: string, password: string): Promise<void> { await request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }); },
  async csrf(): Promise<string> { return (await request<{ token: string }>("/auth/csrf")).token; },
};
