// Send a bounded page category instead of user input, query strings or tokens.
const pages = new Set(["/", "/about", "/experience", "/content", "/team", "/stories", "/news", "/contact", "/guide", "/support", "/copyright", "/privacy"]);
export function publicPath(path: string) {
  if (pages.has(path)) return path;
  const match = /^\/(content|team|stories|news)\/[^/]+$/.exec(path);
  return match ? "/" + match[1] + "/detail" : null;
}

type EventName = "join_community" | "newsletter_signup" | "contact_sent" | "support_sent";
type AnalyticsWindow = Window & {dataLayer?: unknown[]};
const key = "forasak.cookie-consent";
let lastPage = "";
let active = "";

export function consentChoice() {
  try { return localStorage.getItem(key); } catch { return "rejected"; }
}

export function saveConsent(choice: "accepted" | "rejected") {
  try { localStorage.setItem(key, choice); } catch { return false; }
  if (choice === "rejected" && active) {
    Reflect.set(window, "ga-disable-" + active, true);
    active = lastPage = "";
    window.location.reload();
  }
  return true;
}

function command(..._args: unknown[]) {
  // gtag consumes the arguments object, not an array of positional values.
  // eslint-disable-next-line prefer-rest-params
  ((window as AnalyticsWindow).dataLayer ??= []).push(arguments);
}

export function reportPage(id: string | undefined, path: string, language: string, base: string) {
  const route = publicPath(path);
  if (!id || !/^G-[A-Z0-9]+$/.test(id) || !route || consentChoice() !== "accepted") return;
  if (!active) {
    active = id;
    command("js", new Date());
    command("config", id, {
      send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      page_referrer: "", page_location: location.origin + base + route, page_title: route,
    });
    const script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    script.onerror = () => { active = lastPage = ""; script.remove(); };
    document.head.appendChild(script);
  }
  const page = path + "|" + language;
  if (lastPage === page) return;
  lastPage = page;
  const fields = {page_location: location.origin + base + route, page_title: route, language};
  command("set", fields);
  command("event", "page_view", fields);
}

export function reportEvent(name: EventName) {
  if (active && consentChoice() === "accepted") command("event", name);
}
