import type { ContentItem, TeamMember, Localized } from "./types";

// Public, published entries from DatabaseInitializer. Only used by standalone previews.
// Keep newest first to match the course navigator's API ordering.
const videos: Pick<ContentItem, "id" | "type" | "title" | "summary" | "url" | "duration">[] = [
  {
    "id": "linkedin-from-zero",
    "type": "workshops",
    "title": [
      "ورشة لينكد إن من الصفر",
      "LinkedIn from zero workshop"
    ],
    "summary": [
      "ورشة عملية لفهم لينكد إن وبناء حضور مهني من البداية.",
      "A practical workshop for understanding LinkedIn and building a professional presence from scratch."
    ],
    "url": "https://youtu.be/27oK6VIUU0k",
    "duration": "12 min"
  },
  {
    "id": "tasis-al-furas-episode-2",
    "type": "courses",
    "title": [
      "الحلقة الثانية: هدفك من الفرص",
      "Episode 2: Your goal from opportunities"
    ],
    "summary": [
      "الفرصة مش بتفيدك عشان هي كبيرة، بتفيدك عشان أنت داخل فيها وعارف بتاخد منها إيه. الحلقة الثانية تشرح الفرق بين الاهتمام والمهارة والقدرة، وكيف تحدد هدفك من الفرصة: دخل أو خبرة أو معارف، وتختار هدفك للـ٣–٦ شهور الجاية.",
      "The second episode explains the difference between interests, skills and abilities, then helps you define whether your goal is income, experience or connections."
    ],
    "url": "https://youtu.be/nLqvuLIqrT4",
    "duration": "7 min"
  },
  {
    "id": "tasis-al-furas-episode-1",
    "type": "courses",
    "title": [
      "الحلقة الأولى: عقلية الفرص",
      "Episode 1: The opportunity mindset"
    ],
    "summary": [
      "الفرصة بتروح للي بيسأل ويقدم، مش لأكتر حد جاهز. الحلقة الأولى من كورس تأسيس الفرص مع فرصك: عقلية الفرص. نتكلم عن معنى الفرصة، أين تأتي، والحواجز الثلاثة: أنا مش مؤهل، معرفش أدور فين، والفرصة دي مش ليا. خطوتك اليوم: اكتب ٣ حاجات كنت هتجربها لو الحواجز دي ممنعتكش.",
      "The first episode explores what an opportunity is, where opportunities come from, and the three barriers that stop us from applying."
    ],
    "url": "https://youtu.be/dNeV3qroUls",
    "duration": "8 min"
  },
  {
    "id": "tasis-al-furas-intro",
    "type": "courses",
    "title": [
      "مقدمة كورس تأسيس الفرص",
      "Forasak Foundations Course — Introduction"
    ],
    "summary": [
      "مقدمة عملية للدخول إلى كورس تأسيس الفرص.",
      "A practical introduction to the Forasak Foundations course."
    ],
    "url": "https://youtu.be/GcRSZx6WN2Q",
    "duration": "8 min"
  }
];

export const content: ContentItem[] = videos.map(video => ({
  ...video, body: video.summary, status: "published", date: "", outcomes: [],
}));
const bio: Localized = [
  "تقود مريم عيد مؤسسة فرصك لبناء تجربة عملية تساعد الشباب على الوصول إلى فرص مناسبة.",
  "Mariam Eid leads Forasak to build a practical experience that helps young people reach the right opportunities."
];
export const team: TeamMember[] = [{
  id: "mariam-eid", title: ["مريم عيد", "Mariam Eid"],
  role: ["الرئيس التنفيذي والمؤسسة", "CEO & Founder"],
  summary: bio, body: bio, initial: "م", tone: "teal", status: "published",
}];
