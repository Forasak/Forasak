import type { Block } from "../../config/home";
import type { Lang } from "../../types";
import { mediaSrc } from "../../components";
export function CustomSection({
    block,
    lang,
}: {
    block: NonNullable<Block["custom"]>;
    lang: Lang;
}) {
    return (
        <section className="bg-white px-6 py-20 sm:px-10">
            <div
                className={`mx-auto grid max-w-6xl items-center gap-10 ${block.image ? "md:grid-cols-2" : ""}`}
            >
                <div>
                    <h2 className="fs-display break-words text-5xl sm:text-7xl">
                        {block.title[lang]}
                    </h2>
                    <p className="mt-5 whitespace-pre-wrap break-words text-xl leading-9">
                        {block.body[lang]}
                    </p>
                </div>
                {block.image && (
                    <img
                        loading="lazy"
                        className="w-full rounded-3xl"
                        src={mediaSrc(block.image, "")}
                        alt={block.alt[lang]}
                    />
                )}
            </div>
        </section>
    );
}
