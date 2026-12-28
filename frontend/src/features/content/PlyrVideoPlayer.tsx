export function youtubeId(value: string) {
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol)) return;
    const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
    const [kind, id] = url.pathname.split("/").filter(Boolean);
    const candidate = host === "youtu.be" ? kind
      : ["youtube.com", "youtube-nocookie.com"].includes(host)
        ? kind === "watch" ? url.searchParams.get("v")
          : ["embed", "shorts", "live", "v"].includes(kind) ? id : undefined
        : undefined;
    return candidate && /^[\w-]{11}$/.test(candidate) ? candidate : undefined;
  } catch { return undefined; }
}

export function isYoutubeVideo(value?: string) {
  return !!value && !!youtubeId(value);
}

export function PlyrVideoPlayer({ url, title, lang }: { url: string; title: string; lang: "ar" | "en" }) {
  const id = youtubeId(url);
  if (!id) return null;
  const params = new URLSearchParams({
    controls: "1", fs: "1", playsinline: "1", autoplay: "1", rel: "0", hl: lang
  });
  return <div className="video-player overflow-hidden rounded-2xl bg-black" dir="ltr">
    <iframe title={title} className="block"
      src={`https://www.youtube-nocookie.com/embed/${id}?${params}`}
      allow="autoplay; encrypted-media; fullscreen; picture-in-picture; accelerometer; gyroscope"
      referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
  </div>;
}
