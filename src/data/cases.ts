// Full case studies. Text is taken from the project boards; no invented results.
type L = { en: string; ar: string };

export interface CaseStudy {
  slug: string;
  accent: string;
  headline: L;
  meta: { label: L; value: L }[];
  problem: L;
  process: { title: L; body: L }[];
  decisions: { title: L; body: L }[];
  boards: { src: string; w: number; h: number; caption: L }[];
  result: L;
  facts: { value: string; label: L }[];
}

const b = (slug: string, n: number, w: number, h: number, en: string, ar: string) => ({
  src: `/img/case/${slug}/board-${String(n).padStart(2, "0")}.webp`,
  w,
  h,
  caption: { en, ar },
});

export const CASES: CaseStudy[] = [
  {
    slug: "dr-nutrition",
    accent: "#6B2FA0",
    headline: { en: "Every feature, one app.", ar: "كل الميزات… في تطبيق واحد." },
    meta: [
      { label: { en: "Type", ar: "النوع" }, value: { en: "Redesign", ar: "إعادة تصميم" } },
      { label: { en: "Role", ar: "الدور" }, value: { en: "Product & UI/UX designer", ar: "مصمم منتج وواجهات" } },
      { label: { en: "Platforms", ar: "المنصات" }, value: { en: "iOS · Android", ar: "iOS · أندرويد" } },
      { label: { en: "Market", ar: "السوق" }, value: { en: "Saudi Arabia · Arabic & English", ar: "السعودية · عربي وإنجليزي" } },
      { label: { en: "Year", ar: "السنة" }, value: { en: "2025–2026", ar: "2025–2026" } },
    ],
    problem: {
      en: "People in Saudi Arabia juggle one app for diet, another for workouts and a third to book a nutritionist. Health apps are easy to download and easy to drop: only 3% of health & fitness app users are still active on day 30 (AppsFlyer, 2023). The brief became: make healthy habits easy to start, easy to keep, and never lonely.",
      ar: "يتنقّل الناس في السعودية بين تطبيق للطعام وآخر للتمارين وثالث لحجز أخصائي تغذية. تطبيقات الصحة سهلة التحميل وسهلة الترك: 3% فقط من المستخدمين يبقون نشطين في اليوم الثلاثين (AppsFlyer 2023). فكان الهدف: عادات صحية سهلة البدء، سهلة الاستمرار، ولا يشعر فيها أحد بالوحدة.",
    },
    process: [
      { title: { en: "Read the market first", ar: "قراءة السوق أولاً" }, body: { en: "Audited 8 apps people already use and mapped 19 feature areas before drawing a screen.", ar: "حلّلت 8 تطبيقات يستخدمها الناس فعلاً، ورسمت 19 مجالاً للميزات قبل أي شاشة." } },
      { title: { en: "One home, every path", ar: "رئيسية واحدة لكل المسارات" }, body: { en: "Built the user flow around a single Home, with 7 decision points and every module one tap away.", ar: "بنيت رحلة المستخدم حول صفحة رئيسية واحدة، فيها 7 نقاط قرار، وكل وحدة على بعد لمسة." } },
      { title: { en: "12 flows, grey first", ar: "12 مساراً بالرمادي أولاً" }, body: { en: "Every flow was solved in grey: layout, empty states and decisions, so the UI stage was about polish, not structure.", ar: "حُلّ كل مسار بالرمادي أولاً: التخطيط والحالات الفارغة والقرارات، فصارت مرحلة الواجهات للصقل لا للهيكلة." } },
    ],
    decisions: [
      { title: { en: "Mine vs. assigned", ar: "خطتي أو خطة الأخصائي" }, body: { en: "The plan you build yourself is split from the plan your nutritionist assigns, so nobody overwrites the other.", ar: "الخطة التي تبنيها بنفسك منفصلة عن خطة الأخصائي، فلا يلغي أحدهما عمل الآخر." } },
      { title: { en: "Numbers with names", ar: "أرقام بأسمائها" }, body: { en: "Every body metric carries its full name and an info button. Colour shows where you stand before you read a word.", ar: "كل قياس للجسم مكتوب باسمه الكامل مع زر معلومات، واللون يخبرك بموقعك قبل أن تقرأ." } },
      { title: { en: "A human, one tap away", ar: "إنسان على بعد لمسة" }, body: { en: "Chat, video call and booking with a nutritionist live inside the app, in four taps.", ar: "المحادثة ومكالمة الفيديو والحجز مع الأخصائي داخل التطبيق، بأربع لمسات." } },
    ],
    boards: [
      b("dr-nutrition", 1, 1400, 1950, "A day, drawn in your data.", "يومك… مرسوم ببياناتك."),
      b("dr-nutrition", 2, 1400, 1400, "The project at a glance.", "المشروع بنظرة."),
      b("dr-nutrition", 3, 1400, 1600, "The need is real. Staying is the hard part.", "الحاجة حقيقية، والاستمرار هو الأصعب."),
      b("dr-nutrition", 6, 1400, 1800, "One home, every path.", "رئيسية واحدة لكل المسارات."),
      b("dr-nutrition", 7, 1400, 1800, "12 flows, grey first.", "12 مساراً بالرمادي أولاً."),
      b("dr-nutrition", 9, 1400, 1900, "One screen, six layers of decisions.", "شاشة واحدة وست طبقات قرار."),
      b("dr-nutrition", 10, 1400, 1900, "Body data without the jargon.", "بيانات الجسم بلا مصطلحات معقدة."),
      b("dr-nutrition", 11, 1400, 1600, "2,500 mL, one glass at a time.", "2500 مل… كوب بعد كوب."),
      b("dr-nutrition", 15, 1400, 2150, "The system behind the screens.", "النظام وراء الشاشات."),
      b("dr-nutrition", 16, 1400, 1500, "Thanks for reading.", "شكراً للقراءة."),
    ],
    result: {
      en: "Diet plans, health record, water, workouts, nutritionists, booking and rewards now sit one tap from Home, on one design system with Arabic and English layouts.",
      ar: "أصبحت الخطط الغذائية والسجل الصحي والماء والتمارين والأخصائيون والحجز والمكافآت على بعد لمسة من الرئيسية، ضمن نظام تصميم واحد بالعربية والإنجليزية.",
    },
    facts: [
      { value: "8", label: { en: "apps audited", ar: "تطبيقات محللة" } },
      { value: "19", label: { en: "feature areas", ar: "مجال ميزات" } },
      { value: "12", label: { en: "flows wireframed", ar: "مسار وايرفريم" } },
      { value: "7", label: { en: "decision points", ar: "نقاط قرار" } },
    ],
  },
  {
    slug: "eshaar",
    accent: "#3B5BDB",
    headline: { en: "Send once. Land everywhere.", ar: "أرسل مرة… يصل للجميع." },
    meta: [
      { label: { en: "Role", ar: "الدور" }, value: { en: "UI/UX design, logo", ar: "تصميم الواجهات والشعار" } },
      { label: { en: "Product", ar: "المنتج" }, value: { en: "Notification SaaS", ar: "منصة إشعارات" } },
      { label: { en: "Channels", ar: "القنوات" }, value: { en: "WhatsApp · Email · SMS", ar: "واتساب · إيميل · SMS" } },
      { label: { en: "Scope", ar: "النطاق" }, value: { en: "62 dashboard screens · 5 landing pages", ar: "62 شاشة لوحة تحكم · 5 صفحات تعريفية" } },
    ],
    problem: {
      en: "Businesses in the region talk to customers on WhatsApp, email and SMS, often from separate tools and spreadsheets. Eshaar brings the three channels into one dashboard: write a template once, send it, and see it land.",
      ar: "تتواصل الشركات في المنطقة مع عملائها عبر واتساب والبريد وSMS، وغالباً من أدوات وجداول منفصلة. يجمع «إشعار» القنوات الثلاث في لوحة واحدة: تكتب القالب مرة، ترسله، وترى أنه وصل.",
    },
    process: [
      { title: { en: "Three roles, one system", ar: "ثلاثة أدوار ونظام واحد" }, body: { en: "Super Admin, Company and Admin share the same sidebar and patterns. Each role only sees what it is allowed to touch.", ar: "يتشارك المدير العام والشركة والمشرف القائمة والأنماط نفسها، ويرى كل دور ما يُسمح له به فقط." } },
      { title: { en: "The template builder", ar: "صانع القوالب" }, body: { en: "The builder follows the structure of a WhatsApp Business template: language, category, body with variables, header, footer, media and buttons.", ar: "يتبع صانع القوالب بنية قالب واتساب للأعمال: اللغة والتصنيف والنص مع المتغيرات والترويسة والتذييل والوسائط والأزرار." } },
      { title: { en: "Five landing pages", ar: "خمس صفحات تعريفية" }, body: { en: "The marketing site went through five versions, each one shorter and clearer about what Eshaar sends.", ar: "مرّ الموقع التسويقي بخمس نسخ، كل واحدة أقصر وأوضح من سابقتها." } },
    ],
    decisions: [
      { title: { en: "Three steps from idea to inbox", ar: "ثلاث خطوات من الفكرة للصندوق" }, body: { en: "Pick a template, choose who and when, track it. Nothing else stands between a manager and a sent message.", ar: "اختر القالب، حدّد لمن ومتى، ثم تابع. لا شيء آخر بين المدير والرسالة المرسلة." } },
      { title: { en: "Everything sent, at a glance", ar: "كل المُرسَل في نظرة" }, body: { en: "The first screen opens on totals by message type, so “how much did we send this week?” is answered in one view.", ar: "تفتح الشاشة الأولى على المجاميع حسب نوع الرسالة، فجواب «كم أرسلنا هذا الأسبوع؟» في نظرة واحدة." } },
      { title: { en: "Plans that count messages", ar: "باقات تُحسب بالرسائل" }, body: { en: "Each plan sets a number of messages and a duration, so companies always know what they have left.", ar: "لكل باقة عدد رسائل ومدة، فتعرف الشركة دائماً ما تبقّى لها." } },
    ],
    boards: [
      b("eshaar", 1, 1400, 1560, "Send once. Land everywhere.", "أرسل مرة… يصل للجميع."),
      b("eshaar", 2, 1400, 1550, "Messages are where customers already are.", "الرسائل وين ما الزبائن موجودين."),
      b("eshaar", 3, 1400, 1520, "Three roles. One clear system.", "ثلاث أدوار… نظام واحد واضح."),
      b("eshaar", 4, 1400, 1800, "One template in. Every channel out.", "قالب واحد… لكل القنوات."),
      b("eshaar", 5, 1400, 1450, "Everything sent, at a glance.", "كل الإرسال بنظرة واحدة."),
      b("eshaar", 6, 1400, 1200, "Three steps from idea to inbox.", "ثلاث خطوات من الفكرة إلى صندوق الوارد."),
      b("eshaar", 7, 1400, 1400, "Plans that count messages.", "باقات تُحسب بالرسائل."),
      b("eshaar", 9, 1400, 1150, "Thousands of messages. One calm system.", "آلاف الرسائل… نظام واحد هادئ."),
    ],
    result: {
      en: "One calm system for thousands of messages: a dashboard for three roles, a template builder for every channel, and a marketing site that says it in one line. Logo and UI designed by me.",
      ar: "نظام هادئ واحد لآلاف الرسائل: لوحة لثلاثة أدوار، وصانع قوالب لكل القنوات، وموقع تسويقي يقولها في سطر واحد. الشعار والواجهات من تصميمي.",
    },
    facts: [
      { value: "3", label: { en: "channels", ar: "قنوات" } },
      { value: "3", label: { en: "user roles", ar: "أدوار" } },
      { value: "62", label: { en: "dashboard screens", ar: "شاشة" } },
      { value: "5", label: { en: "landing page versions", ar: "نسخ صفحة تعريفية" } },
    ],
  },
  {
    slug: "maatouk-group",
    accent: "#1F5FA8",
    headline: { en: "Two directions. One group.", ar: "اتجاهان لمجموعة واحدة." },
    meta: [
      { label: { en: "Role", ar: "الدور" }, value: { en: "UI/UX design", ar: "تصميم الواجهات وتجربة المستخدم" } },
      { label: { en: "Client", ar: "العميل" }, value: { en: "Maatouk Group, via IXCoders", ar: "مجموعة معتوق عبر IXCoders" } },
      { label: { en: "Platform", ar: "المنصة" }, value: { en: "Corporate website · desktop and mobile", ar: "موقع مؤسسي · ديسكتوب وموبايل" } },
      { label: { en: "Languages", ar: "اللغات" }, value: { en: "English and Arabic, full RTL", ar: "العربية والإنجليزية مع دعم كامل للاتجاه من اليمين" } },
    ],
    problem: {
      en: "Maatouk Group is a holding founded in 1990, with six companies across pharmaceuticals, medical supplies, construction and printing. Each company had its own story, but the group had no single place to speak for all of them, in English and in Arabic.",
      ar: "مجموعة معتوق شركة قابضة تأسست عام 1990، تضم ست شركات في الأدوية والمستلزمات الطبية والبناء والطباعة. لكل شركة قصتها، لكن المجموعة لم يكن لديها مكان واحد يتحدث باسمها جميعاً، بالعربية والإنجليزية.",
    },
    process: [
      { title: { en: "One home, many doors", ar: "بيت واحد وأبواب كثيرة" }, body: { en: "I mapped the site as one holding home that opens into every company: overview, sectors, subsidiaries, news, facilities and contact, with the same structure for each subsidiary.", ar: "رسمت الموقع كبيت واحد للمجموعة يُفتح على كل شركاتها: نبذة، قطاعات، شركات تابعة، أخبار، منشآت وتواصل، وبالبنية نفسها لكل شركة." } },
      { title: { en: "Two directions", ar: "اتجاهان" }, body: { en: "A bold editorial concept that gives the group a voice, and the released platform: clean, fast and built to grow with every company.", ar: "فكرة تحريرية جريئة تعطي المجموعة صوتها، والنسخة المُطلقة: نظيفة وسريعة ومبنية لتكبر مع كل شركة." } },
    ],
    decisions: [
      { title: { en: "Two voices, one system", ar: "صوتان ونظام واحد" }, body: { en: "An editorial serif for the concept and a geometric sans for the launch, sharing one palette of blue and orange, so both directions still feel like Maatouk.", ar: "خط سيريف تحريري للفكرة وخط هندسي للإطلاق، بلوحة ألوان واحدة من الأزرق والبرتقالي، فيبقى الاتجاهان من هوية معتوق." } },
      { title: { en: "Room for every company", ar: "مساحة لكل شركة" }, body: { en: "Every subsidiary gets its own page from the same blocks: introduction, quality, certificates, facilities on a world map and contact.", ar: "لكل شركة تابعة صفحتها من البلوكات نفسها: مقدمة، جودة، شهادات، منشآت على خريطة العالم وتواصل." } },
    ],
    boards: [
      b("maatouk-group", 1, 1400, 1035, "Two directions. One group.", "اتجاهان لمجموعة واحدة."),
      b("maatouk-group", 2, 1400, 1000, "A holding, not a brand.", "مجموعة قابضة، لا علامة واحدة."),
      b("maatouk-group", 3, 1400, 1000, "One home, many doors.", "بيت واحد وأبواب كثيرة."),
      b("maatouk-group", 7, 1400, 1074, "Two voices.", "صوتان."),
      { src: "/img/case/maatouk-group/board-10.webp", w: 1200, h: 1215, caption: { en: "Facilities on a world map, from the released site.", ar: "المنشآت على خريطة العالم، من الموقع المنشور." } },
      b("maatouk-group", 9, 1400, 1067, "The numbers the platform tells.", "الأرقام التي تحكيها المنصة."),
    ],
    result: {
      en: "The released site is live at maatoukgroup.com in English and Arabic: one platform for the holding and room for each of its companies.",
      ar: "الموقع منشور على maatoukgroup.com بالعربية والإنجليزية: منصة واحدة للمجموعة ومساحة لكل شركة من شركاتها.",
    },
    facts: [
      { value: "1990", label: { en: "founded", ar: "سنة التأسيس" } },
      { value: "6", label: { en: "companies", ar: "شركات" } },
      { value: "4", label: { en: "sectors", ar: "قطاعات" } },
      { value: "2", label: { en: "languages", ar: "لغتان" } },
    ],
  },
  {
    slug: "join-me",
    accent: "#C8782A",
    headline: { en: "From idea to first order.", ar: "من الفكرة إلى أول طلب." },
    meta: [
      { label: { en: "Type", ar: "النوع" }, value: { en: "Redesign", ar: "إعادة تصميم" } },
      { label: { en: "Role", ar: "الدور" }, value: { en: "UI/UX design, logo", ar: "تصميم الواجهات والشعار" } },
      { label: { en: "Product", ar: "المنتج" }, value: { en: "Community app for founders", ar: "تطبيق مجتمع لرواد الأعمال" } },
      { label: { en: "Platform", ar: "المنصة" }, value: { en: "Mobile app", ar: "تطبيق موبايل" } },
      { label: { en: "Scope", ar: "النطاق" }, value: { en: "10 page groups · 22 screens", ar: "10 مجموعات صفحات · 22 شاشة" } },
    ],
    problem: {
      en: "Nobody builds a business alone. Founders learn from other people: a room to meet in, a mentor to ask, a supplier to trust. Join Me puts events, a community feed, direct messages and mentors in one app, so a founder can go from an idea to a first order.",
      ar: "لا أحد يبني مشروعه وحده. يتعلّم روّاد الأعمال من غيرهم: مكان يلتقون فيه، ومرشد يسألونه، ومورّد يثقون به. يجمع Join Me الفعاليات والمجتمع والرسائل والمرشدين في تطبيق واحد، لينتقل المؤسس من الفكرة إلى أول طلب.",
    },
    process: [
      { title: { en: "10 page groups, 5 tabs", ar: "10 مجموعات صفحات و5 تبويبات" }, body: { en: "Five tabs carry the app: Community, Mentors, Home, DMs and Settings. Everything else opens from them in one or two taps.", ar: "خمسة تبويبات تحمل التطبيق: المجتمع والمرشدون والرئيسية والرسائل والإعدادات، وكل ما عداها يُفتح منها بلمسة أو لمستين." } },
      { title: { en: "Your city’s founders, one tap away", ar: "مؤسسو مدينتك على بعد لمسة" }, body: { en: "Events come first on Home, with a full list, an event page and a clear “registered” state.", ar: "الفعاليات أولاً في الرئيسية، مع قائمة كاملة وصفحة لكل فعالية وحالة «مسجّل» واضحة." } },
    ],
    decisions: [
      { title: { en: "Four steps to a session", ar: "أربع خطوات لحجز جلسة" }, body: { en: "A stepper at the top shows where you are. Each step asks one question: type and time, topic, review, booked.", ar: "شريط خطوات في الأعلى يُريك أين أنت، وكل خطوة سؤال واحد: النوع والوقت، الموضوع، المراجعة، تم الحجز." } },
      { title: { en: "Small screens, same care", ar: "التفاصيل الصغيرة بنفس الاهتمام" }, body: { en: "Notifications, settings, contact, language and log out all use the same bottom-sheet pattern in the brand teal.", ar: "الإشعارات والإعدادات والتواصل واللغة وتسجيل الخروج كلها بنمط اللوحة السفلية نفسه وبلون العلامة." } },
    ],
    boards: [
      b("join-me", 7, 1400, 1420, "Four steps to a session.", "أربع خطوات لحجز جلسة."),
      b("join-me", 8, 1400, 1180, "Small screens, same care.", "التفاصيل الصغيرة."),
      b("join-me", 9, 1400, 1150, "From idea to first order.", "من الفكرة إلى أول طلب."),
    ],
    result: {
      en: "A founder can find an event, follow the community, message a mentor and book a session without leaving one app. Logo and UI designed by me.",
      ar: "أصبح المؤسس يجد فعالية ويتابع المجتمع ويراسل مرشداً ويحجز جلسة من دون مغادرة التطبيق. الشعار والواجهات من تصميمي.",
    },
    facts: [
      { value: "5", label: { en: "tabs", ar: "تبويبات" } },
      { value: "10", label: { en: "page groups", ar: "مجموعات صفحات" } },
      { value: "22", label: { en: "screens", ar: "شاشة" } },
      { value: "4", label: { en: "booking steps", ar: "خطوات حجز" } },
    ],
  },
];

export const getCase = (slug: string) => CASES.find((c) => c.slug === slug);
