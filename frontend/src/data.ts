import type {
  Category,
  ContentItem,
  MockStore,
  NewsItem,
  StoryItem,
  TeamMember,
} from "./types";

export const categories: Category[] = [
  { id: "sessions", ar: "جلسات", en: "Sessions", color: "teal" },
  { id: "workshops", ar: "ورش عمل", en: "Workshops", color: "yellow" },
  { id: "courses", ar: "كورسات", en: "Courses", color: "navy" },
  { id: "articles", ar: "مقالات", en: "Articles", color: "coral" },
  { id: "guides", ar: "أدلة PDF", en: "PDF guides", color: "mint" },
];

export const content: ContentItem[] = [
  {
    id: "career",
    type: "sessions",
    title: ["كيف تختار مسارك المهني؟", "Find a career path that fits you"],
    summary: [
      "جلسة تساعدك على اكتشاف اهتماماتك وخيارات التدريب المناسبة.",
      "A session to explore your interests and identify suitable training opportunities.",
    ],
    body: [
      "حدّد اهتماماتك وقارن بين فرص التعلم العملية. ابدأ بخطوة صغيرة قابلة للتنفيذ.",
      "Identify your interests, compare practical learning opportunities and start with one actionable step.",
    ],
    image: "session.webp",
    date: "2026-11-14",
    duration: "45 min",
    outcomes: [
      ["تحديد نقاط قوتك", "Identify your strengths"],
      ["وضع خطة للاستكشاف", "Build an exploration plan"],
      ["اختيار فرصة مناسبة", "Choose a suitable opportunity"],
    ],
    status: "published",
    url: "https://www.youtube.com/@Forasak",
  },
  {
    id: "cv",
    type: "workshops",
    title: [
      "ورشة السيرة الذاتية وخطاب الدافع",
      "CV & motivation letter workshop",
    ],
    summary: [
      "حوّل خبراتك إلى قصة واضحة تساعدك على التقديم بثقة.",
      "Turn your experience into a clear story and apply with confidence.",
    ],
    body: [
      "تدرّب على صياغة خبراتك بطريقة محددة، وراجع متطلبات الفرصة قبل إرسال طلبك.",
      "Practice describing your experience clearly and review the opportunity requirements before applying.",
    ],
    image: "community.webp",
    date: "2026-11-21",
    duration: "90 min",
    outcomes: [
      ["تنظيم السيرة الذاتية", "Structure a CV"],
      ["صياغة خطاب الدافع", "Write a motivation letter"],
      ["مراجعة الطلب قبل إرساله", "Review your application"],
    ],
    status: "published",
    url: "https://www.youtube.com/@Forasak",
  },
  {
    id: "time",
    type: "courses",
    title: ["أساسيات إدارة الوقت", "Time management essentials"],
    summary: [
      "نظّم وقتك بين الدراسة والتعلّم والأنشطة.",
      "Balance study, learning and extracurricular activities.",
    ],
    body: [
      "تعرّف على طريقة تقسيم المهام إلى خطوات صغيرة وترتيب الأولويات.",
      "Learn to break tasks into manageable steps and prioritize your commitments.",
    ],
    image: "bridge.webp",
    date: "2026-11-25",
    duration: "3 modules",
    outcomes: [
      ["تحديد الأولويات", "Set priorities"],
      ["بناء جدول مرن", "Create a flexible schedule"],
      ["تقييم التقدم", "Review progress"],
    ],
    status: "published",
  },
  {
    id: "recommendation",
    type: "articles",
    title: [
      "كيف تطلب خطاب توصية باحترافية؟",
      "How to request a recommendation letter",
    ],
    summary: [
      "خطوات بسيطة للتواصل مع الشخص المناسب وتجهيز المعلومات المطلوبة.",
      "A practical approach to choosing a recommender and sharing the right information.",
    ],
    body: [
      "اختر شخصًا يعرف عملك جيدًا. اشرح هدف الفرصة والموعد النهائي وقدّم ملخصًا لتجاربك.",
      "Choose someone who knows your work well. Explain the opportunity and deadline, share a brief summary of your experience.",
    ],
    image: "guide.webp",
    date: "2026-11-28",
    duration: "5 min",
    outcomes: [
      ["اختيار الموصي المناسب", "Choose a recommender"],
      ["كتابة طلب واضح", "Write a clear request"],
      ["المتابعة بأدب", "Follow up respectfully"],
    ],
    status: "published",
  },
  {
    id: "application",
    type: "guides",
    title: [
      "الدليل العملي للتقديم على الفرص",
      "A practical guide to applications",
    ],
    summary: [
      "مرجع مختصر لتجهيز الأوراق ومراجعة خطوات التقديم.",
      "A concise reference for preparing documents and checking your application.",
    ],
    body: [
      "اقرأ شروط الفرصة، جهّز المستندات، وحدّد موعدًا للمراجعة قبل الموعد النهائي.",
      "Read eligibility criteria, prepare documents and set a review date before the deadline.",
    ],
    image: "guide.webp",
    date: "2026-12-01",
    duration: "PDF",
    outcomes: [
      ["قراءة الشروط", "Read requirements"],
      ["تجهيز المستندات", "Prepare documents"],
      ["مراجعة الطلب", "Review the application"],
    ],
    status: "published",
  },
];

export const team: TeamMember[] = [
  {
    id: "content-lead",
    title: ["عضو فريق المحتوى", "Content team member"],
    role: ["المحتوى والتعلّم", "Content & learning"],
    summary: [
      "يساعد في تقديم موارد تعليمية واضحة وسهلة الوصول.",
      "Helps make educational resources clear and accessible.",
    ],
    body: [
      "هذه نبذة نموذجية تُستبدل ببيانات وصورة العضو بعد الموافقة على النشر.",
      "This sample profile will be replaced with the member’s approved biography and portrait.",
    ],
    initial: "م",
    tone: "teal",
    status: "published",
  },
  {
    id: "community-lead",
    title: ["عضو فريق المجتمع", "Community team member"],
    role: ["المجتمع والتواصل", "Community & outreach"],
    summary: [
      "يساهم في بناء مساحة ترحّب بالشباب وتربطهم بالفرص.",
      "Helps build a welcoming space that connects young people with opportunities.",
    ],
    body: [
      "هذه صفحة معاينة وليست ملفًا لشخص حقيقي.",
      "This is a preview, not a real person’s profile.",
    ],
    initial: "ت",
    tone: "yellow",
    status: "published",
  },
  {
    id: "program-lead",
    title: ["عضو فريق البرامج", "Programs team member"],
    role: ["البرامج والورش", "Programs & workshops"],
    summary: [
      "يشارك في إعداد التجارب التعليمية والأنشطة العملية.",
      "Contributes to learning experiences and hands-on activities.",
    ],
    body: [
      "تُستبدل هذه البيانات بالمحتوى المعتمد من فرصك.",
      "Replace this copy with approved Forasak content.",
    ],
    initial: "ب",
    tone: "coral",
    status: "published",
  },
];

export const news: NewsItem[] = [
  {
    id: "meetup",
    title: [
      "لقاء مجتمعي حول التخطيط للفرص",
      "Community meetup on opportunity planning",
    ],
    summary: [
      "نموذج لخبر عن لقاء يجمع الشباب لتبادل الخبرات.",
      "An example announcement for a community learning meetup.",
    ],
    body: [
      "تُضاف تفاصيل الموعد والمكان والبرنامج بعد اعتمادها من الفريق.",
      "The date, venue and agenda will be supplied by the team before publication.",
    ],
    type: "event",
    date: "2026-11-20",
    image: "community.webp",
    status: "published",
  },
  {
    id: "resources",
    title: ["تحديث مكتبة الأدلة", "Resource library update"],
    summary: [
      "نموذج لإعلان عن موارد تعليمية جديدة.",
      "A sample announcement for new educational resources.",
    ],
    body: [
      "تُعرض تفاصيل الأدلة وروابطها بعد اعتمادها.",
      "Approved guide details and links will appear here.",
    ],
    type: "update",
    date: "2026-12-01",
    image: "guide.webp",
    status: "published",
  },
  {
    id: "stickers",
    title: ["حزمة ملصقات فرصك", "Forasak sticker package"],
    summary: [
      "نموذج إعلان عن ملصقات المجتمع، دون متجر إلكتروني.",
      "A sample community merchandise announcement, without an online shop.",
    ],
    body: [
      "يُعلن الفريق التفاصيل المعتمدة عبر قنوات التواصل.",
      "The team will announce confirmed details through official channels.",
    ],
    type: "announcement",
    date: "2026-11-10",
    image: "bridge.webp",
    status: "published",
  },
];

export const stories: StoryItem[] = [
  {
    id: "learning-journey",
    title: ["من التعلّم إلى أول خطوة", "From learning to a first step"],
    summary: [
      "نموذج لقصة توضح كيف يمكن للإرشاد أن يساعد في بناء خطة للتقديم.",
      "An illustrative story about turning guidance into an application plan.",
    ],
    body: [
      "تبدأ الرحلة بفهم الهدف، ثم تجهيز المستندات والتدرب على تقديم النفس. هذا مثال توضيحي وليس شهادة حقيقية.",
      "The journey begins with identifying a goal, preparing documents and practicing self-presentation. This is an illustration, not a real testimonial.",
    ],
    type: "story",
    image: "bridge.webp",
    date: "2026-11-26",
    status: "published",
  },
  {
    id: "community-project",
    title: ["فكرة تتحول إلى مشروع", "An idea becomes a project"],
    summary: [
      "نموذج عرض لمشروع شبابي وأثره المحتمل.",
      "A sample showcase for a youth project and its potential impact.",
    ],
    body: [
      "تُضاف نتائج المشروع وصوره وروابطه بعد اعتمادها من صاحب المشروع وفريق فرصك.",
      "Project outcomes, images and links will be added after approval by the owner and Forasak.",
    ],
    type: "project",
    image: "community.webp",
    date: "2026-12-02",
    status: "published",
  },
];

export const mockStore: MockStore = {
  content,
  team,
  news,
  stories,
  subscribers: [],
  feedback: [],
  inquiries: [],
};
