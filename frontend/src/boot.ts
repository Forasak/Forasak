import { root } from "./hosting";
// Set the document language before React paints so the correct font stack and
// text direction are selected on the first render, avoiding a font/layout swap.
const lang = new URLSearchParams(window.location.search).get("lang") === "en" ? "en" : "ar";
document.documentElement.lang = lang;
document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

// Start the active language's critical fonts before the React bundle imports CSS.
// This keeps the approved typography while avoiding a late footer/layout shift.
const criticalFonts = lang === "ar"
  ? ["Cairo-400.ttf", "Cairo-700.ttf", "Cairo-800.ttf", "Almarai-800.ttf"]
  : ["Manrope-400.ttf", "Manrope-700.ttf", "Manrope-800.ttf", "Almarai-800.ttf"];
for (const font of criticalFonts) {
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "font";
  preload.type = "font/ttf";
  preload.crossOrigin = "anonymous";
  preload.href = root + `/fonts/${font}`;
  document.head.appendChild(preload);
}

const saved = localStorage.getItem("forasak.theme");
document.documentElement.dataset.theme = saved === "dark" || (!saved && matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light";
history.scrollRestoration = "manual";
