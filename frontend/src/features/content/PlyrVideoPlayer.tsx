import { useEffect, useRef } from "react";
import Plyr from "plyr";
import "plyr/dist/plyr.css";

function youtubeId(value: string) {
  try {
    const url = new URL(value);
    const hostname = url.hostname.toLowerCase().replace(/^www\./, "");
    if (hostname === "youtu.be") return url.pathname.slice(1).split("/")[0] || undefined;
    if (hostname === "youtube.com" || hostname.endsWith(".youtube.com")) {
      return url.searchParams.get("v") ?? url.pathname.split("/").filter(Boolean).pop();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function isYoutubeVideo(value?: string) {
  return Boolean(value && youtubeId(value));
}

export function PlyrVideoPlayer({ url, title, lang }: { url: string; title: string; lang: "ar" | "en" }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const id = youtubeId(url);
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !id) return;
    let disposed = false;
    let player: Plyr | undefined;
    const timer = window.setTimeout(() => {
      if (disposed || !hostRef.current) return;
      // Build the official Plyr YouTube embed markup first. This also leaves
      // a usable iframe in place if a browser extension blocks Plyr features.
      host.replaceChildren();
      const embed = document.createElement("div");
      embed.className = "plyr__video-embed";
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?origin=${encodeURIComponent(window.location.origin)}&autoplay=1&iv_load_policy=3&modestbranding=1&rel=0&playsinline=1`;
      iframe.title = title;
      iframe.allow = "autoplay; fullscreen; picture-in-picture";
      iframe.allowFullscreen = true;
      embed.appendChild(iframe);
      host.appendChild(embed);
      try {
        player = new Plyr(embed, {
          autoplay: true,
          controls: ["play-large", "play", "progress", "current-time", "mute", "volume", "settings", "fullscreen"],
          youtube: { noCookie: true, rel: 0, modestbranding: 1 },
          i18n: lang === "ar" ? { play: "تشغيل", pause: "إيقاف مؤقت", seek: "تقديم", volume: "الصوت", mute: "كتم", unmute: "إلغاء الكتم", settings: "الإعدادات", fullscreen: "ملء الشاشة" } : undefined,
        });
      } catch {
        // The iframe remains usable if Plyr cannot initialize in a browser.
      }
    }, 0);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      player?.destroy();
      host.replaceChildren();
    };
  }, [id, lang, title]);
  if (!id) return null;
  return <div ref={hostRef} className="video-player w-full overflow-hidden rounded-[2rem] bg-[#0d172b] shadow-2xl" aria-label={title} />;
}
