import { root } from "../hosting";
import { useSiteConfig } from "../config/ConfigProvider";
import { defaultSiteConfiguration } from "../config/siteConfig";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import routes from "../discovery.json";
import { useLang, mediaSrc } from "../components";

export function Discovery({
    detail,
}: {
    detail?: { title: string; description: string; image?: string };
}) {
    const { pathname, search } = useLocation();
    const lang = useLang();
    const {
        config: { seo, home, branding },
    } = useSiteConfig();
    const homeTitle =
        pathname === "/" &&
        seo.title[lang] !== defaultSiteConfiguration.seo.title[lang]
            ? seo.title[lang]
            : undefined;
    const homeSummary =
        pathname === "/" &&
        seo.description[lang] !== defaultSiteConfiguration.seo.description[lang]
            ? seo.description[lang]
            : undefined;
    useEffect(() => {
        const page = (routes as Record<string, string[]>)[pathname];
        const en = lang === "en";
        // Keep the server metadata while React fetches a published detail.
        if (
            !page &&
            !detail &&
            document.querySelector<HTMLLinkElement>("link[rel=canonical]")
                ?.href ===
                location.origin + root + pathname + (en ? "?lang=en" : "")
        )
            return;
        const admin = pathname.startsWith("/admin");
        const missing = !page && !detail;
        const brand = en ? "Forasak" : "فرصك";
        const title = detail
            ? detail.title + " | " + brand
            : (homeTitle ?? page?.[+en] ?? (admin ? brand + " Studio" : brand));
        const description =
            detail?.description || homeSummary || page?.[2 + Number(en)] || "";
        const base = location.origin + root + pathname;
        const url = base + (en ? "?lang=en" : "");
        const image = new URL(
            mediaSrc(
                detail?.image || (pathname === "/" ? home?.image : pathname === "/about" ? home?.images?.about : undefined),
                pathname === "/" ? "community.webp" : "bridge.webp",
            ),
            location.origin,
        ).href;
        const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
        if (icon) {
            if (branding.logoUrl) icon.href=mediaSrc(branding.logoUrl,"logo.webp");
            else icon.removeAttribute("href");
        }
        document.title = title;
        const tags: Record<string, string> = {
            description,
            robots:
                missing || new URLSearchParams(search).has("q")
                    ? "noindex,follow"
                    : "index,follow,max-image-preview:large",
            "og:title": title,
            "og:description": description,
            "og:type": detail ? "article" : "website",
            "og:url": url,
            "og:image": image,
            "og:locale": en ? "en_US" : "ar_EG",
            "twitter:card": "summary_large_image",
            "twitter:title": title,
            "twitter:description": description,
            "twitter:image": image,
        };
        for (const [key, value] of Object.entries(tags)) {
            const attr = key.startsWith("og:") ? "property" : "name";
            const meta =
                document.head.querySelector<HTMLMetaElement>(
                    `meta[${attr}="${key}"]`,
                ) || document.createElement("meta");
            meta.setAttribute(attr, key);
            meta.content = value;
            if (!meta.isConnected) document.head.append(meta);
        }
        document.head
            .querySelectorAll(
                "link[rel=canonical],link[hreflang],#forasak-schema",
            )
            .forEach((el) => el.remove());
        if (missing) return;
        for (const l of ["", "ar", "en", "x-default"]) {
            const link = document.createElement("link");
            link.rel = l ? "alternate" : "canonical";
            if (l) link.hreflang = l;
            link.href = l ? base + (l === "en" ? "?lang=en" : "") : url;
            document.head.append(link);
        }
        const schema = document.createElement("script");
        schema.id = "forasak-schema";
        schema.type = "application/ld+json";
        schema.textContent = JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Organization",
                    "@id": location.origin + root + "/#organization",
                    name: "Forasak",
                    alternateName: "فرصك",
                    url: location.origin + root + "/",
                    logo: branding.logoUrl ? new URL(mediaSrc(branding.logoUrl,"logo.webp"),location.origin).href : undefined,
                },
                {
                    "@type": "WebSite",
                    "@id": location.origin + root + "/#site",
                    name: "Forasak",
                    url: location.origin + root + "/",
                    inLanguage: ["ar", "en"],
                    publisher: { "@id": location.origin + root + "/#organization" },
                },
                {
                    "@type":
                        pathname === "/about"
                            ? "AboutPage"
                            : pathname === "/contact"
                              ? "ContactPage"
                              : "WebPage",
                    name: title,
                    description,
                    url,
                    inLanguage: lang,
                    image,
                    isPartOf: { "@id": location.origin + root + "/#site" },
                },
            ],
        });
        document.head.append(schema);
    }, [
        pathname,
        search,
        lang,
        homeTitle,home,branding.logoUrl,
        homeSummary,
        detail?.title,
        detail?.image,
        detail?.description,
    ]);
    return null;
}
