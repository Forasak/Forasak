import { expect, it } from "vitest";
import { catalogue, lessons } from "../../src/features/content/courses";
import type { ContentItem } from "../../src/types";

const lesson = (id: string): ContentItem => ({
  id,
  type: "courses",
  title: ["مقدمة كورس", "Course — Introduction"],
  date: "",
  duration: "8 min",
  summary: ["", ""],
  body: ["", ""],
  status: "published",
  outcomes: [],
});
const newest = lesson("first-episode-10");
const items = [
  newest,
  lesson("other-intro"),
  lesson("first-intro"),
  lesson("first-episode-2"),
  lesson("standalone"),
];

it("keeps each series and standalone course separate", () => {
  expect(catalogue(items).map((i) => i.id)).toEqual([
    "first-intro",
    "other-intro",
    "standalone",
  ]);
});
it("opens with 00 and follows publication order for the remaining lessons", () => {
  expect(lessons(items, newest).map((i) => i.id)).toEqual([
    "first-intro",
    "first-episode-2",
    "first-episode-10",
  ]);
});
