import { request, apiBase, ApiError } from "./http";
import { auth } from "./auth";
export const admin = {
  async adminSummary() {
    return await request<{
      content: number;
      team: number;
      news: number;
      stories: number;
      subscribers: number;
      feedback: number;
      inquiries: number;
    }>("/admin/summary");
  },
  async adminDashboard() {
    return await request<{
      summary: {
        content: number;
        team: number;
        news: number;
        stories: number;
        subscribers: number;
        feedback: number;
        inquiries: number;
      };
      content: any[];
      byType: Array<{ type: string; count: number }>;
      published: number;
      archived: number;
      pendingWelcome: number;
      openInquiries: number;
      emailConfigured: boolean;
      activity: Array<{
        id: string;
        actor: string;
        action: string;
        resourceType: string;
        resourceId?: string;
        createdAt: string;
      }>;
    }>("/admin/dashboard");
  },
  async adminActivity() {
    return await request<
      Array<{
        id: string;
        actor: string;
        action: string;
        resourceType: string;
        resourceId?: string;
        createdAt: string;
      }>
    >("/admin/activity?take=8");
  },
  async adminList(type: string): Promise<any[]> {
    return await request<any[]>(`/admin/${type}`);
  },
  async adminFeedbackStats(): Promise<{ count: number; average: number }> {
    return await request<{ count: number; average: number }>(
      "/admin/feedback/stats",
    );
  },
  async adminConfigHistory(): Promise<any[]> {
    return await request<any[]>("/admin/site-config/history");
  },
  async adminConfigDeleteRevision(revision: number): Promise<void> {
    await request<void>(`/admin/site-config/history/${revision}`, {
      method: "DELETE",
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminConfigDraft(): Promise<any> {
    return await request<any>("/admin/site-config");
  },
  async adminConfigRollback(
    revision: number,
    configuration: unknown,
  ): Promise<any> {
    await request(`/admin/site-config/rollback/${revision}`, {
      method: "POST",
      body: JSON.stringify(configuration),
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
    return await request<any>("/admin/site-config");
  },
  async adminGet(type: string, id: string): Promise<any> {
    return await request<any>(`/admin/${type}/${encodeURIComponent(id)}`);
  },
  async adminCreate(type: string, payload: unknown): Promise<any> {
    return await request<any>(`/admin/${type}`, {
      method: "POST",
      body: JSON.stringify(payload),
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminUpdate(type: string, id: string, payload: unknown): Promise<void> {
    await request<void>(`/admin/${type}/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminDelete(type: string, id: string): Promise<void> {
    await request<void>(`/admin/${type}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminArchive(type: string, id: string): Promise<void> {
    await request<void>(`/admin/${type}/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminPublish(type: string, id: string): Promise<void> {
    await request<void>(`/admin/${type}/${encodeURIComponent(id)}/publish`, {
      method: "POST",
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminUnpublish(type: string, id: string): Promise<void> {
    await request<void>(`/admin/${type}/${encodeURIComponent(id)}/unpublish`, {
      method: "POST",
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminUpdateInquiryStatus(
    id: string,
    status: "New" | "InProgress" | "Resolved",
  ): Promise<void> {
    await request<void>(`/admin/inquiries/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify(status),
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminUploadMedia(
    file: File,
    altAr: string,
    altEn: string,
    onProgress?: (percent: number) => void,
  ): Promise<any> {
    const body = new FormData();
    body.append("file", file);
    body.append("altAr", altAr);
    body.append("altEn", altEn);
    if (onProgress) {
      const csrf = await auth.csrf();
      return await new Promise<any>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${apiBase}/api/v1/admin/media`);
        xhr.withCredentials = true;
        xhr.timeout = 65000;
        xhr.ontimeout = () => reject(new ApiError("Upload timed out.", 0));
        xhr.setRequestHeader("X-CSRF-TOKEN", csrf);
        xhr.upload.addEventListener("progress", (event) => {
          if (event.lengthComputable)
            onProgress(Math.round((event.loaded / event.total) * 100));
        });
        xhr.addEventListener("error", () =>
          reject(
            new ApiError(
              "The Forasak service is unavailable. Check that the backend is running and try again.",
              0,
            ),
          ),
        );
        xhr.addEventListener("abort", () =>
          reject(new ApiError("The upload was cancelled.", 0)),
        );
        xhr.addEventListener("load", () => {
          let detail:
            | {
                title?: string;
                detail?: string;
                errors?: Record<string, string[]>;
              }
            | undefined;
          try {
            detail = xhr.responseText
              ? JSON.parse(xhr.responseText)
              : undefined;
          } catch {
            detail = undefined;
          }
          if (xhr.status < 200 || xhr.status >= 300) {
            reject(
              new ApiError(
                detail?.detail ??
                  detail?.title ??
                  "The request could not be completed.",
                xhr.status,
                detail?.errors,
              ),
            );
            return;
          }
          resolve(detail);
        });
        xhr.send(body);
      });
    }
    return await request<any>("/admin/media", {
      method: "POST",
      body,
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminDeleteMedia(id: string): Promise<void> {
    await request<void>(`/admin/media/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "X-CSRF-TOKEN": await auth.csrf() },
    });
  },
  async adminSearchMedia(query?: string): Promise<any[]> {
    return await request<any[]>(
      `/admin/media${query ? `?q=${encodeURIComponent(query)}` : ""}`,
    );
  },
  async adminBroadcast(
    subject: string,
    body: string,
  ): Promise<{ sent: number; failed: number; total: number }> {
    return await request<{ sent: number; failed: number; total: number }>(
      "/admin/subscribers/broadcast",
      {
        method: "POST",
        body: JSON.stringify({ subject, body }),
        headers: { "X-CSRF-TOKEN": await auth.csrf() },
      },
    );
  },
};
