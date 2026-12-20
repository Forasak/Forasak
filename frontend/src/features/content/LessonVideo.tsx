import { useState } from "react";
import { Play } from "lucide-react";
import { PlyrVideoPlayer } from "./PlyrVideoPlayer";
import type { Lang } from "../../types";

// Keep the first paint local, even when a network blocks third-party embeds.
export function LessonVideo({
    url,
    title,
    lang,
    poster,
}: {
    url: string;
    title: string;
    lang: Lang;
    poster: string;
}) {
    const [playing, setPlaying] = useState(false);
    if (playing) return <PlyrVideoPlayer url={url} title={title} lang={lang} />;
    return (
        <button
            className="video-poster"
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={(lang === "ar" ? "تشغيل " : "Play ") + title}
        >
            <img src={poster} alt="" />
            <span>
                <Play fill="currentColor" size={30} />
            </span>
            <strong>{title}</strong>
        </button>
    );
}
