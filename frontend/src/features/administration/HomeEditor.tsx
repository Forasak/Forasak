import { useState, useRef, useLayoutEffect } from "react";
import {
    defaultHome,
    sectionNames,
    homeCopy,
    blockPages,
    howSteps,
    type HomeSettings,
    type Pair,
    type Block,
    type Part,
} from "../../config/home";
import { categories } from "../../data";
import { mediaSrc } from "../../components";
import { apiServices } from "../../services";
import type { Lang } from "../../types";

const input = "w-full min-w-0 rounded-xl border p-3";
const button =
    "rounded-xl border px-3 py-2 text-sm font-bold disabled:opacity-40";
function Bilingual({
    label,
    value,
    change,
    max = 2000,
}: {
    label: string;
    value: Pair;
    change: (value: Pair) => void;
    max?: number;
}) {
    return (
        <fieldset className="grid gap-2">
            <legend className="mb-1 font-bold">{label}</legend>
            {(["ar", "en"] as const).map((l) => (
                <label
                    className="grid gap-1 text-sm"
                    key={l}
                    dir={l === "ar" ? "rtl" : "ltr"}
                >
                    {l === "ar" ? "العربية" : "English"}
                    <textarea
                        rows={value[l].length > 120 ? 4 : 2}
                        maxLength={max}
                        className={input}
                        value={value[l]}
                        onChange={(e) =>
                            change({ ...value, [l]: e.target.value })
                        }
                    />
                </label>
            ))}
        </fieldset>
    );
}

function Photo({
    label,
    value,
    change,
    lang,
    restore,
}: {
    label: string;
    value: string;
    change: (url: string) => void;
    lang: Lang;
    restore?: () => void;
}) {
    const ar = lang === "ar";
    const [status, setStatus] = useState("");
    const [busy, setBusy] = useState(false);
    const latest = useRef(change);
    useLayoutEffect(() => {
        latest.current = change;
    });
    async function upload(file: File) {
        setBusy(true);
        setStatus("");
        try {
            const result = await apiServices.adminUploadMedia(
                file,
                label,
                label,
            );
            const url = result.url || result.storagePath;
            if (!url) throw Error();
            latest.current(url);
            setStatus(
                ar
                    ? "تم الرفع. احفظ المسودة أو انشر التغييرات."
                    : "Uploaded. Save or publish your changes.",
            );
        } catch {
            setStatus(
                ar
                    ? "تعذر الرفع. تحقق من نوع الصورة وحجمها."
                    : "Upload failed. Check file type and size.",
            );
        } finally {
            setBusy(false);
        }
    }
    return (
        <fieldset data-photo-upload={busy?"busy":undefined} disabled={busy} className="grid min-w-0 gap-2 border-t py-4">
            <legend className="font-bold">{label}</legend>
            {value && /^(https:\/\/|\/(media|uploads)\/)/i.test(value) && (
                <img
                    loading="lazy"
                    className="h-24 max-w-full rounded-lg object-contain"
                    src={mediaSrc(value, "")}
                    alt=""
                />
            )}
            <input
                className={input}
                dir="ltr"
                placeholder="https://…"
                aria-label={label}
                value={value}
                onChange={(e) => change(e.target.value.trim())}
            />
            <input
                aria-label={(ar ? "رفع " : "Upload ") + label}
                className="w-full text-sm"
                type="file"
                accept="image/png,image/webp,image/jpeg"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void upload(file);
                }}
            />
            <div className="flex flex-wrap gap-2">
                <button
                    className={button}
                    type="button"
                    onClick={() => change("")}
                >
                    {ar ? "إزالة الصورة" : "Remove image"}
                </button>
                {restore && (
                    <button type="button" className={button} onClick={restore}>
                        {ar ? "استعادة الأصل" : "Restore default"}
                    </button>
                )}
            </div>
            <span role="status">
                {busy ? (ar ? "جارٍ الرفع…" : "Uploading…") : status}
            </span>
        </fieldset>
    );
}

export function HomeEditor({
    lang,
    home,
    logo,
    onLogo,
    change,
}: {
    lang: Lang;
    home: HomeSettings;
    logo: string;
    onLogo: (url: string) => void;
    change: (home: HomeSettings) => void;
}) {
    const ar = lang === "ar";
    const [query, search] = useState("");
    const images = home.images ?? {};
    const slots: [string, string, string][] = [
        ["about", ar ? "عن فرصك" : "About", "/media/community.webp"],
        ["bridge", ar ? "رسم الجسر" : "Bridge illustration", ""],
        ...categories
            .slice(0, 4)
            .map((x, i): [string, string, string] => [
                "path" + i,
                (ar ? "مسار " : "Path ") + x[lang],
                "",
            ]),
        ...howSteps.map((x, i): [string, string, string] => [
            "how" + i,
            x.title[ar ? 0 : 1],
            x.image,
        ]),
    ];
    const setSections = (sections: Block[]) => change({ ...home, sections });
    function replace(part: Block, patch: Partial<Block>) {
        setSections(
            home.sections.map((x) => (x === part ? { ...part, ...patch } : x)),
        );
    }
    function move(i: number, delta: number) {
        const next = home.sections.slice();
        next.splice(i + delta, 0, ...next.splice(i, 1));
        setSections(next);
    }
    return (
        <>
            <details className="grid min-w-0 gap-4">
                <summary className="cursor-pointer font-bold">
                    {ar ? "صور الموقع والشعار" : "Site images and logo"}
                </summary>
                <p className="my-4">
                    {ar
                        ? "صور الفريق والمحتوى والقصص والأخبار في محرّر كل سجل. صور المسارات تتبع المحتوى افتراضيًا."
                        : "Edit team, content, stories and news images on each record. Paths use content images by default."}
                </p>
                <Photo
                    lang={lang}
                    label={ar ? "الغلاف الرئيسي" : "Hero image"}
                    value={home.image}
                    change={(image) => change({ ...home, image })}
                    restore={() =>
                        change({ ...home, image: defaultHome.image })
                    }
                />
                <Photo
                    lang={lang}
                    label={ar ? "الشعار" : "Logo"}
                    value={logo}
                    change={onLogo}
                    restore={() => onLogo("/media/logo.webp")}
                />
                {slots.map(([key, label, fallback]) => (
                    <Photo
                        key={key}
                        lang={lang}
                        label={label}
                        value={images[key] ?? fallback}
                        change={(url) =>
                            change({
                                ...home,
                                images: { ...images, [key]: url },
                            })
                        }
                        restore={() => {
                            const next = { ...images };
                            delete next[key];
                            change({ ...home, images: next });
                        }}
                    />
                ))}
            </details>
            <details>
                <summary className="cursor-pointer font-bold">
                    {ar ? "نصوص الموقع والأسئلة" : "Website copy and questions"}
                </summary>
                <input
                    className={input + " my-4"}
                    placeholder={ar ? "ابحث عن النص" : "Find text"}
                    value={query}
                    onChange={(e) => search(e.target.value)}
                />
                {Object.entries(homeCopy).map(([key, fallback]) => {
                    const value = home.copy?.[key] ?? fallback;
                    if (
                        ![...Object.values(fallback), ...Object.values(value)]
                            .join(" ")
                            .toLowerCase()
                            .includes(query.trim().toLowerCase())
                    )
                        return null;
                    return (
                        <details key={key} className="border-t py-3">
                            <summary className="cursor-pointer">
                                {value[lang] || fallback[lang]}
                            </summary>
                            <Bilingual
                                label={fallback[lang]}
                                value={value}
                                change={(pair) =>
                                    change({
                                        ...home,
                                        copy: { ...home.copy, [key]: pair },
                                    })
                                }
                            />
                            <button
                                type="button"
                                className={button}
                                onClick={() => {
                                    const copy = { ...home.copy };
                                    delete copy[key];
                                    change({ ...home, copy });
                                }}
                            >
                                {ar ? "استعادة الأصل" : "Restore default"}
                            </button>
                        </details>
                    );
                })}
            </details>
            <h3 className="text-xl font-bold">
                {ar ? "ترتيب الأقسام" : "Page sections"}
            </h3>
            {home.sections.map((part, i) => {
                const custom = part.custom;
                const label =
                    custom?.title[lang] ?? sectionNames[part.id as Part][lang];
                return (
                    <div
                        key={part.id}
                        className="grid min-w-0 gap-3 rounded-2xl border p-3"
                    >
                        <div className="flex flex-wrap items-center gap-2">
                            <label className="flex flex-1 items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={part.visible}
                                    onChange={(e) =>
                                        replace(part, {
                                            visible: e.target.checked,
                                        })
                                    }
                                />
                                {label}
                            </label>
                            {[-1, 1].map((step) => (
                                <button
                                    type="button"
                                    className={button}
                                    key={step}
                                    disabled={!home.sections[i + step]}
                                    onClick={() => move(i, step)}
                                    aria-label={
                                        label +
                                        " " +
                                        (step < 0
                                            ? ar
                                                ? "لأعلى"
                                                : "up"
                                            : ar
                                              ? "لأسفل"
                                              : "down")
                                    }
                                >
                                    {step < 0 ? "↑" : "↓"}
                                </button>
                            ))}
                            <button
                                type="button"
                                className={button + " text-red-800"}
                                onClick={() => {
                                    if (
                                        confirm(
                                            (ar
                                                ? "حذف القسم من المسودة؟ "
                                                : "Remove section from draft? ") +
                                                label,
                                        )
                                    )
                                        setSections(
                                            home.sections.filter(
                                                (x) => x !== part,
                                            ),
                                        );
                                }}
                            >
                                {ar ? "حذف" : "Delete"}
                            </button>
                        </div>
                        {custom && (
                            <details>
                                <summary className="cursor-pointer">
                                    {ar ? "تعديل القسم" : "Edit section"}
                                </summary>
                                <label className="grid gap-1 my-3">
                                    {ar ? "مكان العرض" : "Display on"}
                                    <select
                                        className={input}
                                        value={custom.page ?? ""}
                                        onChange={(e) =>
                                            replace(part, {
                                                custom: {
                                                    ...custom,
                                                    page: e.target.value,
                                                },
                                            })
                                        }
                                    >
                                        {Object.entries(blockPages).map(
                                            ([path, name]) => (
                                                <option key={path} value={path}>
                                                    {name[lang]}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                </label>
                                {(["title", "body", "alt"] as const).map(
                                    (key, j) => (
                                        <Bilingual
                                            key={key}
                                            label={
                                                ar
                                                    ? [
                                                          "العنوان",
                                                          "النص",
                                                          "وصف الصورة",
                                                      ][j]
                                                    : [
                                                          "Title",
                                                          "Body",
                                                          "Image description",
                                                      ][j]
                                            }
                                            value={custom[key]}
                                            max={[120, 5000, 250][j]}
                                            change={(value) =>
                                                replace(part, {
                                                    custom: {
                                                        ...custom,
                                                        [key]: value,
                                                    },
                                                })
                                            }
                                        />
                                    ),
                                )}
                                <Photo
                                    lang={lang}
                                    label={ar ? "صورة القسم" : "Section image"}
                                    value={custom.image}
                                    change={(image) =>
                                        replace(part, {
                                            custom: { ...custom, image },
                                        })
                                    }
                                />
                            </details>
                        )}
                    </div>
                );
            })}
            <button
                className={button + " bg-teal-800 text-white"}
                type="button"
                disabled={home.sections.length >= 64}
                onClick={() =>
                    setSections([
                        ...home.sections,
                        {
                            id: "custom-" + crypto.randomUUID(),
                            visible: true,
                            custom: {
                                title: { ar: "قسم جديد", en: "New section" },
                                body: { ar: "", en: "" },
                                alt: { ar: "", en: "" },
                                image: "",
                            },
                        },
                    ])
                }
            >
                {ar ? "+ إضافة قسم" : "+ Add section"}
            </button>
            {defaultHome.sections
                .filter((x) => !home.sections.some((y) => y.id === x.id))
                .map((x) => (
                    <button
                        key={x.id}
                        type="button"
                        className={button}
                        disabled={home.sections.length >= 64}
                        onClick={() => setSections([...home.sections, x])}
                    >
                        {ar ? "استعادة " : "Restore "}
                        {sectionNames[x.id as Part][lang]}
                    </button>
                ))}
        </>
    );
}
