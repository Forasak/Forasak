import { root } from "./hosting";
// Set the document language before React paints so the correct font stack and
// text direction are selected on the first render, avoiding a font/layout swap.
const lang = new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "ar";
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

// Start the active language's critical fonts before the React bundle imports CSS.
// This keeps the approved typography while avoiding a late footer/layout shift.
const criticalFonts = ["Cairo-variable.ttf","AhmedLT-Regular.ttf"];
for (const font of criticalFonts) {
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "font";
  preload.type = "font/ttf";
  preload.crossOrigin = "anonymous";
  preload.href = root + `/fonts/${font}`;
  document.head.appendChild(preload);
}

let saved: string | null = null;
try { saved = localStorage.getItem("forasak.theme"); } catch { /* Private browsing */ }
document.documentElement.dataset.theme = saved === "dark" || (!saved && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
history.scrollRestoration = "manual";
