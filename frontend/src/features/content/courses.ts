import type { ContentItem } from "../../types";

// Existing published lessons use <series>-intro and <series>-episode-N.
// Never merge unrelated standalone courses.
export const series = (item: ContentItem) =>
  item.type === "courses"
    ? item.courseKey?.trim() || item.id.replace(/-(intro|episode-\d+)$/i, "")
    : item.id;

export function lessons(items: ContentItem[], course: ContentItem) {
  // API returns most recently published first. Preserve publication order on ties.
  return items
    .filter((i) => i.type === "courses" && series(i) === series(course))
    .reverse()
    .sort(
      (a, b) =>
        Number(b.id.endsWith("-intro")) - Number(a.id.endsWith("-intro")),
    );
}
export function catalogue(items: ContentItem[]) {
  const result = new Map<string, ContentItem>();
  for (const item of items) {
    if (item.type !== "courses") {
      result.set(item.id, item);
      continue;
    }
    const key = "course:" + series(item);
    if (result.has(key)) continue;
    const first = lessons(items, item)[0];
    result.set(key, {
      ...first,
      title: [
        first.title[0].replace(/^مقدمة\s+/, ""),
        first.title[1].replace(/\s*[—-]\s*Introduction$/i, ""),
      ],
    });
  }
  return [...result.values()];
}
