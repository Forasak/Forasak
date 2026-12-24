import journey from "../journey.json" with { type: "json" };
const {chapters}=journey;
export const sectionNames = {
  hero: { ar: "الغلاف", en: "Cover" },
  problem: { ar: "التحديات", en: "Challenges" },
  bridge: { ar: "الجسر والخطوات", en: "Bridge and steps" },
  paths: { ar: "المسارات", en: "Paths" },
  how: { ar: "كيف تعمل فرصك", en: "How it works" },
  choices: { ar: "المحتوى المقترح", en: "Suggested content" },
  questions: { ar: "الأسئلة الشائعة", en: "FAQ" },
  newsletter: { ar: "النشرة البريدية", en: "Newsletter" },
};
export type Part = keyof typeof sectionNames;
export type Pair = { ar: string; en: string };
export type Block = {
  id: string;
  visible: boolean;
  custom?: { page?: string; title: Pair; body: Pair; image: string; alt: Pair };
};
export type HomeSettings = {
  layoutVersion?: number;
  title: Pair;
  accent: Pair;
  intro: Pair;
  image: string;
  sections: Block[];
  images?: Record<string, string>;
  copy?: Record<string, Pair>;
};
export const defaultHome: HomeSettings = {
  layoutVersion: 2,
  title: { ar: "اكتشف فرصك", en: "SCROLL INTO" },
  accent: { ar: "خطوة بخطوة.", en: "OPPORTUNITIES." },
  intro: {
    ar: "فُرصك تحوّل البحث عن الفرص إلى رحلة واضحة تتحرك فيها بالمعرفة، الاستعداد، والتواصل.",
    en: "Forasak turns the search for opportunities into a clear journey powered by knowledge, preparation and connection.",
  },
  image: "/media/community.webp",
  sections: (Object.keys(sectionNames) as Part[]).map((id) => ({
    id,
    visible: true,
  })),
};
export const painCards = [
  {
    title: ["الفرص كثيرة", "OPPORTUNITIES ARE EVERYWHERE"],
    body: [
      "لكن الوصول إلى المناسبة منها يحتاج وضوحًا وترتيبًا.",
      "But finding the right one needs clarity and direction.",
    ],
    rotate: "-rotate-3",
  },
  {
    title: ["الرابط وحده لا يكفي", "A LINK IS ONLY A START"],
    body: [
      "قبل التقديم، اسأل نفسك عن المهارات المطلوبة وما تضيفه الفرصة لهدفك.",
      "Before applying, check the skills you need and how the opportunity serves your goal.",
    ],
    rotate: "rotate-1",
  },
  {
    title: ["المواعيد لا تنتظر", "DEADLINES DON'T WAIT"],
    body: [
      "كل خطوة أوضح اليوم تجعل التقديم غدًا أسهل.",
      "A clearer step today makes tomorrow's application easier.",
    ],
    rotate: "-rotate-1",
  },
  {
    title: ["لا تمشِ الرحلة وحدك", "YOU SHOULD NOT WALK ALONE"],
    body: [
      "فُرصك تقرّب المعرفة، الموارد، والمجتمع من خطوتك القادمة.",
      "Forasak brings knowledge, resources and community closer to your next step.",
    ],
    rotate: "rotate-3",
  },
] as const;

export const howSteps = [
  {
    number: "01",
    title: ["اكتب خطوتك", "START WITH YOUR GOAL"],
    body: [
      "ابدأ بسؤال أو هدف واضح، ثم اختر المسار الأقرب لك.",
      "Start with a question or goal, then choose the path closest to you.",
    ],
    image: "/media/session.webp",
  },
  {
    number: "02",
    title: ["اكتشف مواردك", "DISCOVER YOUR RESOURCES"],
    body: [
      "تصفح جلسات وورشًا وأدلة تساعدك على بناء الخطة.",
      "Browse sessions, workshops and guides that help you build the plan.",
    ],
    image: "/media/guide.webp",
  },
  {
    number: "03",
    title: ["تحرك بثقة", "TAKE THE NEXT STEP"],
    body: [
      "حوّل ما تعلّمته إلى تقديم وتجربة وتواصل.",
      "Turn what you learned into an application, experience and connection.",
    ],
    image: "/media/bridge.webp",
  },
] as const;

export const faqs: Array<{ q: [string, string]; a: [string, string] }> = [
  {
    q: ["هل أحتاج إلى معرفة من أين أبدأ؟", "Do I need to know where to start?"],
    a: [
      "لا. ابدأ من المسار الأقرب لسؤالك الحالي، وستجد موارد مرتبطة به.",
      "No. Start with the path closest to your current question and find related resources.",
    ],
  },
  {
    q: ["ما الذي أجده في فرصك؟", "What can I find on Forasak?"],
    a: [
      "تجد موارد منشورة بين الجلسات والورش والكورسات والمقالات والأدلة.",
      "Find published sessions, workshops, courses, articles and guides.",
    ],
  },
  {
    q: [
      "هل يمكنني استخدام الموقع بالعربية والإنجليزية؟",
      "Can I use the site in Arabic and English?",
    ],
    a: [
      "نعم، اختَر العربية أو الإنجليزية من شريط التنقل.",
      "Yes. Switch language from the control in the navbar.",
    ],
  },
];

export const homeCopy: Record<string, Pair> = {
  label1: { ar: "رحلة تستحق أن تبدأ", en: "A JOURNEY WORTH STARTING" },
  label2: { ar: "خطوات توصلك للفرصة", en: "STEPS THAT KEEP YOU MOVING" },
  label3: { ar: "اكتشف الخطوات", en: "Explore the steps" },
  label4: { ar: "مسارات تبدأ منها", en: "PATHS TO START WITH" },
  label5: { ar: "كيف تعمل فرصك", en: "HOW FORASAK WORKS" },
  label6: {
    ar: "من سؤال إلى خطوة حقيقية",
    en: "FROM A QUESTION TO A REAL NEXT STEP",
  },
  label7: { ar: "تعلّم", en: "LEARN" },
  label8: { ar: "استعد", en: "PREPARE" },
  label9: { ar: "تواصل", en: "CONNECT" },
  label10: {
    ar: "لا توجد مواد منشورة في هذا المسار حاليًا.",
    en: "No published resources in this path yet.",
  },
  label11: { ar: "أسئلة شائعة", en: "FREQUENTLY ASKED" },
  label12: { ar: "كل ما تحتاجه لتبدأ", en: "EVERYTHING YOU NEED TO BEGIN" },
  label13: { ar: "ابدأ الآن", en: "START TODAY" },
  label14: { ar: "فرصتك تبدأ هنا", en: "YOUR NEXT OPPORTUNITY STARTS HERE" },
  label15: {
    ar: "اشترك في النشرة البريدية",
    en: "SUBSCRIBE TO THE NEWSLETTER",
  },
  label16: {
    ar: "منصة فرصك للفرص والتعلّم",
    en: "FORASAK OPPORTUNITIES PLATFORM",
  },
  label17: { ar: "محتوى عملي", en: "Practical content" },
  label18: { ar: "خطوات أوضح", en: "Clearer steps" },
  label19: { ar: "مجتمع داعم", en: "A supportive community" },
  label20: { ar: "استكشف المحتوى", en: "EXPLORE CONTENT" },
  label22: { ar: "من أين تبدأ؟", en: "WHY A JOURNEY MATTERS" },
};
function pair([ar, en]: readonly string[]) {
  return { ar, en };
}
painCards.forEach((x, i) => {
  homeCopy[`pain${i}title`] = pair(x.title);
  homeCopy[`pain${i}body`] = pair(x.body);
});
howSteps.forEach((x, i) => {
  homeCopy[`how${i}title`] = pair(x.title);
  homeCopy[`how${i}body`] = pair(x.body);
});
faqs.forEach((x, i) => {
  homeCopy[`faq${i}q`] = pair(x.q);
  homeCopy[`faq${i}a`] = pair(x.a);
});
chapters.forEach((x, i) => {
  homeCopy[`bridge${i}title`] = pair(x);
  homeCopy[`bridge${i}body`] = pair(x.slice(2));
});
export function normalizeHome(home: HomeSettings): HomeSettings {
  if (home.layoutVersion === 2) return home;
  return {
    ...home,
    layoutVersion: 2,
    sections: [...defaultHome.sections.slice(0, 2), ...home.sections],
  };
}

export const blockPages = {
  "": { ar: "الرئيسية", en: "Home" },
  "/about": { ar: "عن فرصك", en: "About" },
  "/experience": { ar: "التجربة", en: "Experience" },
  "/team": { ar: "الفريق", en: "Team" },
  "/content": { ar: "المحتوى", en: "Content" },
  "/guide": { ar: "الدليل", en: "Guide" },
  "/news": { ar: "الأخبار", en: "News" },
  "/stories": { ar: "القصص", en: "Stories" },
  "/contact": { ar: "التواصل", en: "Contact" },
  "/support": { ar: "الدعم", en: "Support" },
  "/copyright": { ar: "حقوق النشر", en: "Copyright" },
  "/privacy": { ar: "الخصوصية", en: "Privacy" },
};
Object.assign(homeCopy, {
  challengeTitle: {
    ar: "لا تجعل الفرصة تبدو أبعد مما هي.",
    en: "DON'T LET THE OPPORTUNITY FEEL FAR AWAY.",
  },
  choicesTitle: { ar: "اختر ما يناسب خطوتك", en: "CHOOSE YOUR NEXT STEP" },
  About1: { ar: "عن فرصك", en: "About Forasak" },
  About2: {
    ar: "نعرفك بنفسك وبالفرص التي تناسبك.",
    en: "Understand yourself and the opportunities that fit you.",
  },
  About3: {
    ar: "فُرصك مجتمع شبابي تطوعي يساعد الشباب على فهم أنفسهم، البحث عن الفرص، التقديم لها، والتميّز فيها.",
    en: "Forasak is a volunteer youth community helping young people understand themselves, find opportunities, apply well and excel in them.",
  },
  About4: { ar: "فلسفتنا", en: "Our approach" },
  About5: {
    ar: "أربع محطات في رحلة الفرصة.",
    en: "Four stages in an opportunity journey.",
  },
  About6: {
    ar: "من فهم الذات إلى بناء شبكة قوية، نقدّم إرشادًا عمليًا يناسب الرحلة كاملة.",
    en: "From self-understanding to building a strong network, we provide practical guidance for the whole journey.",
  },
  About7: { ar: "افهم نفسك", en: "Understand yourself" },
  About8: { ar: "ابحث عن الفرص", en: "Search for opportunities" },
  About9: { ar: "قدّم نفسك", en: "Apply well" },
  About10: { ar: "تميّز وتواصل", en: "Excel and connect" },
  About11: { ar: "لمن نبني الجسر؟", en: "Who crosses the bridge?" },
  About12: {
    ar: "نريد أن يصل الشباب العربي إلى المعرفة التي يحتاجها لاختيار فرص التعليم والعمل، بلغتهم. نحول الأسئلة المتكررة عن الاستعداد والتقديم إلى جلسات وأدلة يمكن الرجوع إليها.",
    en: "We want Arab youth to find the knowledge they need to choose education and work opportunities in their own language. We turn common questions about applications into sessions and reusable guides.",
  },
  About13: { ar: "تواصل مع الفريق", en: "Contact our team" },
  Team1: { ar: "الفريق", en: "The team" },
  Team2: {
    ar: "أشخاص يبنون المساحة معك.",
    en: "People building the space with you.",
  },
  Team3: {
    ar: "تعرّف على أعضاء الفريق المنشورين.",
    en: "Meet the published Forasak team members.",
  },
  Team4: { ar: "عرض الملف", en: "View profile" },
  ContentHub1: { ar: "مكتبة فرصك", en: "Forasak hub" },
  ContentHub2: {
    ar: "تعلم شيئًا يقربك من هدفك.",
    en: "Learn something that moves you closer.",
  },
  ContentHub3: {
    ar: "جلسات، ورش، كورسات، ومقالات مصممة لتصبح خطوتك التالية أسهل.",
    en: "Sessions, workshops, courses, and articles designed to make your next step easier.",
  },
  ContentHub4: { ar: "الكل", en: "All" },
  ContentHub5: { ar: "ابحث في المحتوى", en: "Search the hub" },
  ContentHub6: { ar: "لا توجد نتائج بعد", en: "No results yet" },
  ContentHub7: {
    ar: "جرّب تصنيفًا أو كلمة بحث مختلفة.",
    en: "Try another category or search term.",
  },
  News1: { ar: "آخر الأخبار", en: "News" },
  News2: { ar: "ما يحدث حول فرصك.", en: "What is happening around Forasak." },
  News3: {
    ar: "إعلانات المجتمع، تحديثات المكتبة، واللحظات التي تستحق أن نشاركها.",
    en: "Community announcements, library updates, and moments worth sharing.",
  },
  Stories1: { ar: "قصصنا", en: "Stories" },
  Stories2: { ar: "كل خطوة لها قصة.", en: "Every step has a story." },
  Stories3: {
    ar: "قصص توضيحية عن التعلم، التجربة، وتحويل الفكرة إلى خطوة.",
    en: "Illustrative stories about learning, trying, and turning ideas into steps.",
  },
  Contact1: { ar: "تواصل معنا", en: "Contact" },
  Contact2: { ar: "نحن نسمعك.", en: "We are listening." },
  Contact3: {
    ar: "سؤال، فكرة، أو ملاحظة؟ اترك رسالة وسنعود إليك عبر القنوات المناسبة.",
    en: "A question, idea, or note? Leave a message and we will follow up through the right channel.",
  },
  Contact4: { ar: "خلّينا نبدأ حوارًا.", en: "Let’s start a conversation." },
  Contact5: { ar: "نرد خلال أيام العمل.", en: "We reply during working days." },
  Contact6: { ar: "وصلت رسالتك.", en: "Your message is in." },
  Contact7: { ar: "شكرًا لمشاركتك.", en: "Thanks for reaching out." },
  Contact8: { ar: "الاسم", en: "Name" },
  Contact9: { ar: "البريد الإلكتروني", en: "Email" },
  Contact10: { ar: "الموضوع", en: "Subject" },
  Contact11: { ar: "رسالتك", en: "Message" },
  Contact12: { ar: "إرسال الرسالة", en: "Send message" },
  Support1: { ar: "الدعم", en: "Support" },
  Support2: {
    ar: "خطوة واحدة تفصلك عن المساعدة.",
    en: "One step away from support.",
  },
  Support3: {
    ar: "إجابات سريعة ومساحة واضحة للأسئلة الشائعة.",
    en: "Quick answers and a clear place for common questions.",
  },
  Support4: {
    ar: "نحن نبني هذه الإجابة لتكون قصيرة، عملية، وقابلة للتطبيق فورًا.",
    en: "We keep this answer short, practical, and easy to act on immediately.",
  },
  Support5: {
    ar: "لم تجد إجابتك؟ تواصل معنا",
    en: "Still need help? Contact us",
  },
  Support6: { ar: "طرق الدعم والتعاون", en: "Support and collaboration" },
  Support7: { ar: "تفاصيل الدعم المالي", en: "Financial support details" },
  Support8: { ar: "التحويل البنكي", en: "Bank transfer" },
  Support9: { ar: "المحفظة الإلكترونية", en: "Mobile wallet" },
  Support10: {
    ar: "سيتم نشر التفاصيل المعتمدة هنا بعد اعتمادها.",
    en: "Approved details will appear here once they are provided.",
  },
  Support11: { ar: "النصيحة والخبرة", en: "Advice and expertise" },
  Support12: { ar: "التطوع", en: "Volunteering" },
  Support13: { ar: "الرعاية", en: "Sponsorship" },
  Support14: { ar: "الشراكات", en: "Partnerships" },
  Support15: {
    ar: "تم تسجيل طلبك بنجاح.",
    en: "Your request was recorded successfully.",
  },
  Support16: { ar: "الاسم", en: "Name" },
  Support17: { ar: "البريد الإلكتروني", en: "Email" },
  Support18: { ar: "نوع الدعم", en: "Support category" },
  Support19: { ar: "النصيحة والخبرة", en: "Advice and expertise" },
  Support20: { ar: "التطوع", en: "Volunteering" },
  Support21: { ar: "الرعاية", en: "Sponsorship" },
  Support22: { ar: "الشراكات", en: "Partnerships" },
  Support23: { ar: "رسالتك", en: "Message" },
  Support24: { ar: "إرسال الطلب", en: "Send request" },
  Privacy1: { ar: "الخصوصية", en: "Privacy" },
  Privacy2: {
    ar: "بياناتك في مكانها الصحيح.",
    en: "Your data, treated with care.",
  },
  Privacy3: {
    ar: "نوضح هنا كيف نتعامل مع بيانات التواصل والاشتراك والتعليقات.",
    en: "Here is how Forasak handles contact, subscription and feedback data.",
  },
  Privacy4: { ar: "البيانات والخصوصية", en: "Data and privacy" },
  Privacy5: {
    ar: "يُحفظ الاسم مع التقييم إذا اخترت كتابته. تُرسل نماذج التواصل والاشتراك والتعليقات إلى واجهات فرصك للتحقق والحفظ عند توفر قاعدة البيانات. لا نطلب حسابًا عامًا، ويمكن طلب إلغاء الاشتراك أو حذف البيانات.",
    en: "A name is saved with feedback only if you provide it. Contact, subscription and feedback forms are validated by the Forasak API and persisted when the database is configured. No public account is required, and unsubscribe or deletion requests are supported.",
  },
  Privacy6: {
    ar: "تم تسجيل طلب إلغاء الاشتراك.",
    en: "Your unsubscribe request was recorded.",
  },
  Privacy7: { ar: "إلغاء الاشتراك", en: "Unsubscribe" },
  Privacy8: { ar: "إلغاء الاشتراك", en: "Unsubscribe" },
  Privacy9: { ar: "التصميم المسؤول", en: "Responsible design" },
  Privacy10: {
    ar: "نحترم الحركة المخفّضة، ونستخدم تسميات واضحة، ونحصر الوصول إلى السجلات الخاصة في دور المدير المحمي.",
    en: "We respect reduced motion, use clear labels, and restrict private records to the protected administrator role.",
  },
  Guide1: { ar: "دليل PDF", en: "PDF guide" },
  Guide2: {
    ar: "الدليل العملي للتقديم على الفرص.",
    en: "A practical guide to applications.",
  },
  Guide3: {
    ar: "مرجع قصير يمكنك فتحه، تنزيله، ومراجعته قبل الموعد النهائي.",
    en: "A short reference to open, download, and review before the deadline.",
  },
  Guide4: { ar: "دليل التقديم", en: "Application guide" },
  Guide5: {
    ar: "كل ما تحتاجه في خطوة واضحة.",
    en: "Everything you need in one clear step.",
  },
  Guide6: {
    ar: "راجع الشروط، جهّز المستندات، وحدد موعدًا لمراجعة طلبك.",
    en: "Review requirements, prepare documents, and set a time to review your application.",
  },
  Guide7: { ar: "فتح الدليل", en: "Open guide" },
  Guide8: { ar: "تنزيل PDF", en: "Download PDF" },
  PageContent1: { ar: "حقوق النشر", en: "Copyright" },
  PageContent2: {
    ar: "تعود حقوق اسم فرصك وشعارها وموادها الأصلية إلى أصحاب الحقوق فيها. وتظل حقوق المحاضرات والصور والمحتوى المرتبط بمنصات خارجية لأصحابها.",
    en: "The Forasak name, logo and original materials belong to their respective rights holders. Speakers and third parties retain their rights to their recordings, images and linked resources.",
  },
  PageContent3: {
    ar: "يمكنك مشاركة روابط الصفحات مع ذكر المصدر. لطلب إعادة النشر أو تعديل مادة أو الإبلاغ عن انتهاك، أرسل رابط الصفحة وتفاصيل طلبك إلى",
    en: "Share page links with attribution. For reuse, adaptation or a rights concern, send the page URL and details to",
  },
  PageContent4: { ar: "الصفحة غير موجودة", en: "Page not found" },
  PageContent5: {
    ar: "يمكنك العودة للرئيسية أو استكشاف مكتبة المحتوى.",
    en: "Return home or explore the content hub.",
  },
  PageContent6: { ar: "الرئيسية", en: "Home" },
  PageContent7: { ar: "المحتوى", en: "Content" },
});
