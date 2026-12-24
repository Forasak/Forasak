import type { Lang } from "../../types";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import "./bridge.css";

import { ScrollWords } from "../motion/ScrollWords";
import {mediaSrc} from "../../components";
import { chapters } from "../../journey.json";

function Riverside() {
    return (
        <svg viewBox="0 0 1200 530" className="riverside" aria-hidden="true">
            <defs>
                <linearGradient id="water" x2="0" y2="1">
                    <stop stopColor="#32cbb8" />
                    <stop offset="1" stopColor="#066c75" />
                </linearGradient>
                <linearGradient id="day" x2="0" y2="1">
                    <stop stopColor="#78ded1" />
                    <stop offset="1" stopColor="#ffedbf" />
                </linearGradient>
                <pattern
                    id="windows"
                    width="17"
                    height="22"
                    patternUnits="userSpaceOnUse"
                >
                    <rect width="7" height="13" fill="#fff4cf" />
                </pattern>
            </defs>
            <path d="M0 0H1200V400H0Z" fill="url(#day)" />
            <g className="sunrise">
                <circle
                    cx="690"
                    cy="162"
                    r="143"
                    fill="#fff5db"
                    opacity=".33"
                />
                <circle cx="690" cy="162" r="112" fill="#ffbb4b" />
                <path
                    fill="#fff0b0"
                    d="M583 195h214l-3 8H586ZM595 220h190l-8 10H603ZM620 249h140l-19 14H635Z"
                />
            </g>
            <g className="clouds" fill="#fffbed">
                <path d="M44 115q14-32 55-28c25-73 119-69 140-5q58-8 64 33Z" />
                <path d="M783 77q19-33 53-20c30-69 86-55 101-9q34-7 51 29Z" />
                <path d="M421 148q22-29 46-24c19-42 77-39 83 7q32-4 41 17Z" />
            </g>
            <g
                fill="none"
                stroke="#1b263b"
                strokeWidth="4"
                strokeLinecap="round"
                className="birds"
            >
                <path d="M430 70q19 0 24 14q6-16 23-17m-79 26q12 0 17 9q6-10 17-10m93-49q13 1 17 11q7-13 19-12" />
            </g>
            <g className="city">
                <path
                    d="M0 255L157 124 310 274 460 179 657 301 845 198 970 274 1103 146 1200 228V390H0Z"
                    fill="#69c4bc"
                />
                <path
                    d="M157 124l-22 147h175ZM460 179l-18 140h219ZM1103 146l-22 169h119v-87Z"
                    fill="#3ba7a2"
                />
                {Array.from({ length: 33 }, (_, i) => {
                    const h = 44 + ((i * 73) % 98);
                    return (
                        <g
                            key={i}
                            transform={`translate(${i * 38} ${365 - h})`}
                        >
                            <rect
                                width="40"
                                height={h}
                                fill={
                                    [
                                        "#198789",
                                        "#e8aa61",
                                        "#edc895",
                                        "#459c99",
                                    ][i % 4]
                                }
                            />
                            <rect
                                width="29"
                                height={h}
                                fill="url(#windows)"
                                opacity=".65"
                            />
                            <rect
                                x="30"
                                width="10"
                                height={h}
                                fill="#142337"
                                opacity=".18"
                            />
                        </g>
                    );
                })}
                <path
                    d="M1000 330q23-131 0-204h52q-24 79 0 204Z"
                    fill="#176372"
                />
                <path d="M1026 330V127h26q-24 79 0 203Z" fill="#15445a" />
                <path
                    d="M998 128l-10-17h75l-10 17Zm4-22V83h46v23Z"
                    fill="#1b263b"
                />
                <path d="M1025 84V31" stroke="#1b263b" strokeWidth="5" />
                <path
                    d="M149 330V218h14V111l12-33 12 33v109h17q28-83 78 0h18v110Z"
                    fill="#176372"
                />
            </g>
            <path d="M0 347h1200v183H0Z" fill="url(#water)" />
            <g opacity=".65" stroke="#bdeeda" strokeWidth="4">
                {Array.from({ length: 40 }, (_, i) => (
                    <path
                        key={i}
                        d={`M${(i * 167) % 1200} ${363 + ((i * 67) % 159)}h${((i * 43) % 90) + 15}`}
                    />
                ))}
            </g>
            <g className="spans">
                {[0, 300, 600, 900].map((x, i) => (
                    <g
                        className="bridge-span"
                        key={x}
                        transform={`translate(${x} 0)`}
                    >
                        <path
                            d="M-1 393V283H301V393H275C272 270 27 270 25 393Z"
                            fill="#132b42"
                        />
                        <path
                            d="M-1 385V282H301V385H282C277 258 15 258 19 385Z"
                            fill="#215269"
                        />
                        <path d="M0 274H301V285H0Z" fill="#fff0c2" />
                        <path
                            d="M0 265H300"
                            stroke="#1b263b"
                            strokeWidth="11"
                        />
                        <path
                            d="M0 156Q150 334 300 156"
                            stroke="#1b263b"
                            strokeWidth="6"
                            fill="none"
                        />
                        {Array.from({ length: 11 }, (_, k) => (
                            <path
                                key={k}
                                d={`M${25 * (k + 1)} 262V${156 + 356 * ((k + 1) / 12) * (1 - (k + 1) / 12)}`}
                                stroke="#1b263b"
                                strokeWidth="3"
                            />
                        ))}
                        <path d="M-9 132H10L17 286H-16Z" fill="#1b263b" />
                        <path d="M-10 139H9V151H-10Z" fill="#f4af42" />
                        <circle
                            cx="150"
                            cy="265"
                            r="18"
                            stroke="#1b263b"
                            strokeWidth="6"
                            fill="#fff9e9"
                        />
                        <text
                            x="150"
                            y="271"
                            fontSize="17"
                            fill="#1b263b"
                            fontWeight="900"
                            textAnchor="middle"
                            direction="ltr"
                        >
                            {i + 1}
                        </text>
                    </g>
                ))}
            </g>
            <g className="boat">
                <path d="M161 444h155l-34 30h-92Z" fill="#1b263b" />
                <path d="M243 328v110h-75Z" fill="#fff6da" />
                <path d="M243 328v110h-27Z" fill="#ebcf9b" />
                <path d="M250 357v81h59Z" fill="#dd6367" />
            </g>
            <g className="flight-paper">
                <path fill="#122c42" d="M90 158l120 37-78 18-16 28-2-41Z" />
                <path fill="#fff" d="M87 151l124 40-100 6Z" />
                <path fill="#dd6367" d="M111 197l5 42 95-48Z" />
                <path fill="#ffcd66" d="M116 239l15-31 80-17Z" />
                <path fill="#fff7dc" d="M131 208l24 27 56-44Z" />
            </g>
        </svg>
    );
}

export function Bridge({ lang,image,words }: { lang: Lang;image?:string;words:(key:string)=>string }) {
    const ar = lang === "ar";
    return (
        <section
            id="journey-steps" tabIndex={-1} className="crossing"
            aria-label={ar ? "جسر فرصك" : "Forasak bridge"}
        >
            <div className="crossing-stage">
                <div className="crossing-text">
                    <p className="chapter-label">
                        {ar ? "بناة الجسر ورفقاء السير" : "THE FORASAK BRIDGE"}{" "}
                        <span dir="ltr">/ 01 — 04</span>
                    </p>
                    <div
                        className="chapters"
                        aria-live="polite"
                        aria-atomic="true"
                    >
                        {chapters.map((step,i) => (
                            <article key={step[0]}>
                                <h3><ScrollWords text={words(`bridge${i}title`)} /></h3>
                                <p><ScrollWords text={words(`bridge${i}body`)} /></p>
                            </article>
                        ))}
                    </div>
                    <div className="crossing-controls" dir="ltr">
                        {chapters.map((step, i) => (
                            <button
                                key={step[0]}
                                type="button"
                                aria-label={`0${i + 1} · ${words(`bridge${i}title`)}`}
                            >
                                0{i + 1}
                            </button>
                        ))}
                    </div>
                    <Link
                        className="crossing-link"
                        to={`/content?lang=${lang}`}
                    >
                        {ar ? "استكشف مكتبة فرصك" : "Explore the library"}
                        <ArrowUpRight size={18} />
                    </Link>
                </div>
                <div className="paper-landscape">
                    <div className="bridge-print">
                        {image ? <img className="riverside size-full object-cover" alt="" src={mediaSrc(image,"")}/> : image === undefined && <Riverside />}
                    </div>
                </div>
            </div>
        </section>
    );
}
