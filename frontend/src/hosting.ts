export const root = import.meta.env.BASE_URL.replace(/\/$/, "");
export const routePath = () => window.location.pathname.slice(root.length) || "/";
export const apiOrigin = ((import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "").replace(/\/$/, "");
export const preview = !!root && !apiOrigin;
