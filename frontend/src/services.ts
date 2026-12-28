import {apiFetch} from "./apiFetch";
import {published,rememberCatalogue,cachedList} from "./published";
import {reportEvent} from "./analytics";
import { apiOrigin, preview } from "./hosting";
import type { ContentItem, ContentType, NewsItem, StoryItem, TeamMember } from "./types";

export const apiBase = apiOrigin;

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

export class ApiError extends Error {
  readonly status: number;
  readonly fields?: Record<string, string[]>;

  constructor(message: string, status: number, fields?: Record<string, string[]>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    const headers = new Headers(init?.headers);
    if (init?.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
    if (preview) throw new Error("API unavailable");
    response = await apiFetch(`${apiBase}/api/v1${path}`, { credentials: "include", signal: AbortSignal.timeout(init?.method ? 65000 : 90000), ...init, headers });
  } catch {
    throw new ApiError("The Forasak service is unavailable. Check that the backend is running and try again.", 0);
  }
  if(response.status===401 && path.startsWith("/admin/")) window.dispatchEvent(new Event("forasak:expired"));
  if (!response.ok) {
    const detail = await response.json().catch(() => undefined) as { title?: string; detail?: string; errors?: Record<string, string[]> } | undefined;
    throw new ApiError(detail?.detail ?? detail?.title ?? "The request could not be completed.", response.status, detail?.errors);
  }
  if (response.status === 204) return undefined as T;
  return await response.json() as T;
}

export function localizedApiError(error: unknown, lang: "ar" | "en") {
  if (!(error instanceof ApiError)) return lang === "ar" ? "تعذر إكمال الطلب. حاول مرة أخرى." : "The request could not be completed. Try again.";
  if (error.status === 0) return lang === "ar" ? "الخدمة غير متاحة حاليًا. تحقق من تشغيل الخادم ثم حاول مرة أخرى." : error.message;
  if (error.status === 400) {
    const firstFieldError = Object.values(error.fields ?? {}).flat().find((value) => Boolean(value));
    return lang === "ar"
      ? (firstFieldError ? `راجع البيانات: ${firstFieldError}` : error.message !== "The request could not be completed." ? error.message : "راجع الحقول المطلوبة وتأكد من صحة الروابط.")
      : (firstFieldError ?? (error.message !== "The request could not be completed." ? error.message : "Review the required fields and make sure the URLs are valid."));
  }
  if (error.status === 401) return lang === "ar" ? "بيانات الدخول غير صحيحة أو انتهت الجلسة." : "The administrator credentials are invalid or the session has expired.";
  if (error.status === 423) return lang === "ar" ? "تم إيقاف الحساب مؤقتًا بعد محاولات فاشلة. حاول لاحقًا." : "The administrator account is temporarily locked. Try again later.";
  if (error.status === 403) return lang === "ar" ? "ليس لديك صلاحية لتنفيذ هذا الإجراء." : "You are not authorized to perform this action.";
  if (error.status === 404) return lang === "ar" ? "العنصر المطلوب غير موجود." : "The requested item was not found.";
  if (error.status === 409) {
    const duplicateSlug = error.message.toLowerCase().includes("slug") || error.message.includes("الرابط المختصر");
    return lang === "ar"
      ? (duplicateSlug ? "الرابط المختصر مستخدم بالفعل. اتركه فارغًا ليتم توليد رابط جديد تلقائيًا، أو اختر رابطًا مختلفًا." : "يوجد تعارض في البيانات. حدّث الصفحة ثم حاول مرة أخرى.")
      : (duplicateSlug ? "That slug is already in use. Leave it empty to generate a unique slug, or choose another one." : "The data changed elsewhere. Refresh and try again.");
  }
  if (error.status === 429) return lang === "ar" ? "محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى." : "Too many attempts. Wait a moment and try again.";
  if (error.status >= 500) return lang === "ar" ? "تعذر الوصول إلى الخدمة. حاول مرة أخرى لاحقًا." : "The service could not complete the request. Try again later.";
  return error.message;
}
const localized = (value: { ar: string; en: string }): [string, string] => [value.ar, value.en];
const toContent = (item: any): ContentItem => ({ id: item.slug, type: String(item.type).toLowerCase() as ContentType, title: localized(item.title), summary: localized(item.summary), body: localized(item.body ?? item.summary), image: item.image ?? undefined, date: item.date?.slice(0, 10) ?? "", instructor:item.instructor, courseKey:item.courseKey, duration: item.durationMinutes ? `${item.durationMinutes} min` : "", outcomes: (item.outcomes ?? []).map((x: string) => [x, x]), status: "published", url: item.resourceUrl ?? undefined });
const toTeam = (item: any): TeamMember => ({ id: item.slug, title: localized(item.name), role: localized(item.role), summary: localized(item.summary), body: localized(item.body), initial: item.name.ar?.[0] ?? "ف", image: item.image ?? undefined, professionalLinks: item.professionalLinks ?? [], quote: item.quote && typeof item.quote === "object" ? localized(item.quote) : undefined, tone: "teal", status: "published" });
const toNews = (item: any): NewsItem => ({ id: item.slug, title: localized(item.title), summary: localized(item.summary), body: localized(item.body), type: item.type, date: item.date?.slice(0, 10) ?? "", image: item.image ?? undefined, url: item.externalUrl ?? undefined, status: "published" });
const toStory = (item: any): StoryItem => ({ id: item.slug, title: localized(item.title), summary: localized(item.summary), body: localized(item.body), type: "story", image: item.image ?? "bridge.webp", url: item.externalUrl ?? undefined, date: "", status: "published" });

export const initialCatalogue = Promise.resolve(cachedList() ?? published.then(data=>data?.catalogue)).then(items=>items?.map(toContent)).catch(()=>undefined);
export const apiServices = {
  async listContent(filter?: string, query?: string): Promise<ContentItem[]> {
    if (preview) {
      const { content } = await import("./previewCatalogue");
      const search = query?.trim().toLowerCase();
      return content.filter(item =>
        (!filter || filter === "all" || item.type === filter) &&
        (!search || [...item.title, ...item.summary].some(text => text.toLowerCase().includes(search)))
      );
    }
    const params=new URLSearchParams({pageSize:"50"});
    if(filter && filter!=="all") params.set("type",filter);
    if(query) params.set("q",query);
    const result:ContentItem[]=[];
    for(let page=1; ;page++){
      params.set("page",String(page));
      const data=await request<{items:Parameters<typeof toContent>[0][];total:number}>(`/content?${params}`);
      if(page===1 && !query && (!filter || filter==="all")) {
        rememberCatalogue(data.items.map(({slug,type,title,summary,image,courseKey,durationMinutes,instructor,date})=>
          ({slug,type,title,summary,image,courseKey,durationMinutes,instructor,date})));
      }
      result.push(...data.items.map(toContent));
      if(!data.items.length || !(result.length<data.total)) return result;
    }
  },
  async getContent(id: string): Promise<ContentItem | undefined> { if (preview) return (await import("./previewCatalogue")).content.find(item => item.id === id); try { return toContent(await request(`/content/${encodeSlug(id)}`)); } catch(error) { if(error instanceof ApiError && error.status===404) return undefined; throw error; } },
  async listTeam(): Promise<TeamMember[]> { if (preview) return (await import("./previewCatalogue")).team; return (await request<any[]>("/team")).map(toTeam); },
  async getTeam(id: string): Promise<TeamMember | undefined> { if (preview) return (await import("./previewCatalogue")).team.find(item => item.id === id); try { return toTeam(await request(`/team/${encodeSlug(id)}`)); } catch(error) { if(error instanceof ApiError && error.status===404) return undefined; throw error; } },
  async listNews(): Promise<NewsItem[]> { if (preview) return []; return (await request<any[]>("/news")).map(toNews); },
  async getNews(id: string): Promise<NewsItem | undefined> { if (preview) return undefined; try { return toNews(await request(`/news/${encodeSlug(id)}`)); } catch(error) { if(error instanceof ApiError && error.status===404) return undefined; throw error; } },
  async listStories(): Promise<StoryItem[]> { if (preview) return []; return (await request<any[]>("/stories")).map(toStory); },
  async getStory(id: string): Promise<StoryItem | undefined> { if (preview) return undefined; try { return toStory(await request(`/stories/${encodeSlug(id)}`)); } catch(error) { if(error instanceof ApiError && error.status===404) return undefined; throw error; } },
  async subscribe(email: string, consent = true, demographics?: { ageRange?: string; studyStatus?: string; discoverySource?: string }): Promise<void> { await request("/subscriptions", { method: "POST", body: JSON.stringify({ email, consent, ...demographics }) }); reportEvent("newsletter_signup"); },
  async unsubscribe(email: string): Promise<void> { await request("/subscriptions/unsubscribe", { method: "POST", body: JSON.stringify({ email }) }); },
  async submitFeedback(rating: 1 | 2 | 3 | 4 | 5, comment?: string, name?: string): Promise<void> { await request("/feedback", { method: "POST", body: JSON.stringify({ rating, comment, name }) }); },
  async submitInquiry(kind: "contact" | "support", message: string, name = "Website visitor", email = "forasak.eg@gmail.com", subject?: string): Promise<void> { await request("/inquiries", { method: "POST", body: JSON.stringify({ kind, message, name, email, subject }) }); reportEvent(kind==="support"?"support_sent":"contact_sent"); },
  async adminSummary() { return await request<{ content: number; team: number; news: number; stories: number; subscribers: number; feedback: number; inquiries: number }>("/admin/summary"); },
  async adminDashboard() { return await request<{ summary: { content: number; team: number; news: number; stories: number; subscribers: number; feedback: number; inquiries: number }; content: any[]; byType: Array<{ type: string; count: number }>; published: number; archived:number; pendingWelcome:number; openInquiries:number; emailConfigured:boolean; activity: Array<{ id: string; actor: string; action: string; resourceType: string; resourceId?: string; createdAt: string }> }>("/admin/dashboard"); },
  async adminActivity() { return await request<Array<{ id: string; actor: string; action: string; resourceType: string; resourceId?: string; createdAt: string }>>("/admin/activity?take=8"); },
  async adminList(type: string): Promise<any[]> { return await request<any[]>(`/admin/${type}`); },
  async adminFeedbackStats(): Promise<{ count: number; average: number }> { return await request<{ count: number; average: number }>("/admin/feedback/stats"); },
  async adminConfigHistory(): Promise<any[]> { return await request<any[]>("/admin/site-config/history"); },
  async adminConfigDeleteRevision(revision: number): Promise<void> { await request<void>(`/admin/site-config/history/${revision}`, { method: "DELETE", headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async adminConfigDraft(): Promise<any> { return await request<any>("/admin/site-config"); },
  async adminConfigRollback(revision: number, configuration: unknown): Promise<any> { await request(`/admin/site-config/rollback/${revision}`, { method: "POST", body: JSON.stringify(configuration), headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); return await request<any>("/admin/site-config"); },
  async adminGet(type: string, id: string): Promise<any> { return await request<any>(`/admin/${type}/${encodeURIComponent(id)}`); },
  async adminCreate(type: string, payload: unknown): Promise<any> { return await request<any>(`/admin/${type}`, { method: "POST", body: JSON.stringify(payload), headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async adminUpdate(type: string, id: string, payload: unknown): Promise<void> { await request<void>(`/admin/${type}/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload), headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async adminDelete(type: string, id: string): Promise<void> { await request<void>(`/admin/${type}/${encodeURIComponent(id)}`, { method: "DELETE", headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async adminArchive(type: string, id: string): Promise<void> { await request<void>(`/admin/${type}/${encodeURIComponent(id)}`, { method: "DELETE", headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async adminPublish(type: string, id: string): Promise<void> { await request<void>(`/admin/${type}/${encodeURIComponent(id)}/publish`, { method: "POST", headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async adminUnpublish(type: string, id: string): Promise<void> { await request<void>(`/admin/${type}/${encodeURIComponent(id)}/unpublish`, { method: "POST", headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async adminUpdateInquiryStatus(id: string, status: "New" | "InProgress" | "Resolved"): Promise<void> { await request<void>(`/admin/inquiries/${encodeURIComponent(id)}/status`, { method: "PATCH", body: JSON.stringify(status), headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async adminUploadMedia(file: File, altAr: string, altEn: string, onProgress?: (percent: number) => void): Promise<any> {
    const body = new FormData(); body.append("file", file); body.append("altAr", altAr); body.append("altEn", altEn);
    if (onProgress) {
      const csrf = await apiServices.csrf();
      return await new Promise<any>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${apiBase}/api/v1/admin/media`);
        xhr.withCredentials = true;
        xhr.timeout = 65000;
        xhr.ontimeout = () => reject(new ApiError("Upload timed out.", 0));
        xhr.setRequestHeader("X-CSRF-TOKEN", csrf);
        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
        });
        xhr.addEventListener("error", () => reject(new ApiError("The Forasak service is unavailable. Check that the backend is running and try again.", 0)));
        xhr.addEventListener("abort", () => reject(new ApiError("The upload was cancelled.", 0)));
        xhr.addEventListener("load", () => {
          let detail: { title?: string; detail?: string; errors?: Record<string, string[]> } | undefined;
          try { detail = xhr.responseText ? JSON.parse(xhr.responseText) : undefined; } catch { detail = undefined; }
          if (xhr.status < 200 || xhr.status >= 300) {
            reject(new ApiError(detail?.detail ?? detail?.title ?? "The request could not be completed.", xhr.status, detail?.errors));
            return;
          }
          resolve(detail);
        });
        xhr.send(body);
      });
    }
    return await request<any>("/admin/media", { method: "POST", body, headers: { "X-CSRF-TOKEN": await apiServices.csrf() } });
  },
  async adminDeleteMedia(id: string): Promise<void> { await request<void>(`/admin/media/${encodeURIComponent(id)}`, { method: "DELETE", headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async adminSearchMedia(query?: string): Promise<any[]> { return await request<any[]>(`/admin/media${query ? `?q=${encodeURIComponent(query)}` : ""}`); },
  async adminBroadcast(subject: string, body: string): Promise<{ sent: number; failed: number; total: number }> { return await request<{ sent: number; failed: number; total: number }>("/admin/subscribers/broadcast", { method: "POST", body: JSON.stringify({ subject, body }), headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async login(email: string, password: string): Promise<void> { await request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }), headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async me(): Promise<void> { await request("/auth/me"); },
  async logout(): Promise<void> { await request<void>("/auth/logout", { method: "POST", headers: { "X-CSRF-TOKEN": await apiServices.csrf() } }); },
  async csrf(): Promise<string> { return (await request<{ token: string }>("/auth/csrf")).token; },
};
