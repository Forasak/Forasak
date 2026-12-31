import { apiFetch } from "../apiFetch";
import { apiOrigin, preview } from "../hosting";

export const apiBase = apiOrigin;

export class ApiError extends Error {
  readonly status: number;
  readonly fields?: Record<string, string[]>;

  constructor(
    message: string,
    status: number,
    fields?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fields = fields;
  }
}

export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    const headers = new Headers(init?.headers);
    if (
      init?.body &&
      !(init.body instanceof FormData) &&
      !headers.has("Content-Type")
    )
      headers.set("Content-Type", "application/json");
    if (preview) throw new Error("API unavailable");
    response = await apiFetch(`${apiBase}/api/v1${path}`, {
      credentials: "include",
      signal: AbortSignal.timeout(init?.method ? 65000 : 90000),
      ...init,
      headers,
    });
  } catch {
    throw new ApiError(
      "The Forasak service is unavailable. Check that the backend is running and try again.",
      0,
    );
  }
  if (response.status === 401 && path.startsWith("/admin/"))
    window.dispatchEvent(new Event("forasak:expired"));
  if (!response.ok) {
    const detail = (await response.json().catch(() => undefined)) as
      | { title?: string; detail?: string; errors?: Record<string, string[]> }
      | undefined;
    throw new ApiError(
      detail?.detail ?? detail?.title ?? "The request could not be completed.",
      response.status,
      detail?.errors,
    );
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export function localizedApiError(error: unknown, lang: "ar" | "en") {
  if (!(error instanceof ApiError))
    return lang === "ar"
      ? "تعذر إكمال الطلب. حاول مرة أخرى."
      : "The request could not be completed. Try again.";
  if (error.status === 0)
    return lang === "ar"
      ? "الخدمة غير متاحة حاليًا. تحقق من تشغيل الخادم ثم حاول مرة أخرى."
      : error.message;
  if (error.status === 400) {
    const firstFieldError = Object.values(error.fields ?? {})
      .flat()
      .find((value) => Boolean(value));
    return lang === "ar"
      ? firstFieldError
        ? `راجع البيانات: ${firstFieldError}`
        : error.message !== "The request could not be completed."
          ? error.message
          : "راجع الحقول المطلوبة وتأكد من صحة الروابط."
      : (firstFieldError ??
          (error.message !== "The request could not be completed."
            ? error.message
            : "Review the required fields and make sure the URLs are valid."));
  }
  if (error.status === 401)
    return lang === "ar"
      ? "بيانات الدخول غير صحيحة أو انتهت الجلسة."
      : "The administrator credentials are invalid or the session has expired.";
  if (error.status === 423)
    return lang === "ar"
      ? "تم إيقاف الحساب مؤقتًا بعد محاولات فاشلة. حاول لاحقًا."
      : "The administrator account is temporarily locked. Try again later.";
  if (error.status === 403)
    return lang === "ar"
      ? "ليس لديك صلاحية لتنفيذ هذا الإجراء."
      : "You are not authorized to perform this action.";
  if (error.status === 404)
    return lang === "ar"
      ? "العنصر المطلوب غير موجود."
      : "The requested item was not found.";
  if (error.status === 409) {
    const duplicateSlug =
      error.message.toLowerCase().includes("slug") ||
      error.message.includes("الرابط المختصر");
    return lang === "ar"
      ? duplicateSlug
        ? "الرابط المختصر مستخدم بالفعل. اتركه فارغًا ليتم توليد رابط جديد تلقائيًا، أو اختر رابطًا مختلفًا."
        : "يوجد تعارض في البيانات. حدّث الصفحة ثم حاول مرة أخرى."
      : duplicateSlug
        ? "That slug is already in use. Leave it empty to generate a unique slug, or choose another one."
        : "The data changed elsewhere. Refresh and try again.";
  }
  if (error.status === 429)
    return lang === "ar"
      ? "محاولات كثيرة. انتظر قليلًا ثم حاول مرة أخرى."
      : "Too many attempts. Wait a moment and try again.";
  if (error.status >= 500)
    return lang === "ar"
      ? "تعذر الوصول إلى الخدمة. حاول مرة أخرى لاحقًا."
      : "The service could not complete the request. Try again later.";
  return error.message;
}
