import {
    FaFacebook,
    FaInstagram,
    FaWhatsapp,
    FaFacebookMessenger,
    FaLinkedin,
    FaYoutube,
} from "react-icons/fa6";
import { useSiteConfig } from "../config/ConfigProvider";
import type { Lang } from "../types";

export function Switches({
    lang,
    dark,
    language,
    theme,
}: {
    lang: Lang;
    dark: boolean;
    language: () => void;
    theme: () => void;
}) {
    return (
        <div className="switches" dir="ltr">
            <div className="locale" data-locale={lang} role="group" aria-label={lang==="ar"?"اللغة":"Language"}>
              {(["en","ar"] as const).map(code=><button type="button" key={code} aria-pressed={lang===code}
                aria-label={code==="en"?"EN · English":"AR · العربية"} onClick={()=>{if(lang!==code)language()}}>
                <i aria-hidden="true"/>{code.toUpperCase()}
              </button>)}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={dark}
                aria-label={lang === "ar" ? "الوضع الليلي" : "Dark mode"}
                onClick={theme}
            >
                <span className="sky" aria-hidden="true">
                    <i />
                </span>
            </button>
        </div>
    );
}

const icons = {
    whatsapp: FaWhatsapp,
    messenger: FaFacebookMessenger,
    youtube: FaYoutube,
    instagram: FaInstagram,
    facebook: FaFacebook,
    linkedin: FaLinkedin,
};
export function Socials({ lang }: { lang: Lang }) {
    const { config } = useSiteConfig();
    return (
        <div className="socials">
            {config.communication.channels.map((channel) => {
                if (!channel.enabled || !channel.href || !(channel.id in icons))
                    return null;
                const Icon = icons[channel.id as keyof typeof icons];
                return (
                    <a
                        key={channel.id}
                        href={channel.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={channel.label[lang]}
                    >
                        <Icon size={22} />
                    </a>
                );
            })}
        </div>
    );
}
