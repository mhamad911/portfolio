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
    slug: "menuva",
    accent: "#59336D",
    headline: { en: "An order, layer by layer.", ar: "طلب، طبقة فوق طبقة." },
    meta: [
      { label: { en: "Role", ar: "الدور" }, value: { en: "Product & UI/UX designer", ar: "مصمم منتج وواجهات" } },
      { label: { en: "Product", ar: "المنتج" }, value: { en: "Waiter app, guest menu, website, restaurant templates, dashboard", ar: "تطبيق النادل، منيو الزبون، الموقع، قوالب المطاعم، لوحة التحكم" } },
      { label: { en: "Languages", ar: "اللغات" }, value: { en: "Arabic and English", ar: "العربية والإنجليزية" } },
      { label: { en: "Dashboard", ar: "لوحة التحكم" }, value: { en: "Built on a Coderthemes admin template, restyled for Menuva", ar: "مبنية على قالب إدارة من Coderthemes، بتصميم معدّل لـ Menuva" } },
      { label: { en: "Year", ar: "السنة" }, value: { en: "2026", ar: "2026" } },
    ],
    problem: {
      en: "Three people share every restaurant table. The waiter takes the order, sets the table number and follows it to the end. The guest wants to browse the menu in Arabic or English on their own phone. The owner runs orders, menus and subscriptions. Menuva takes an order from the table to the kitchen, one tap at a time, and gives each of them their own part of the product.",
      ar: "كل طاولة وراها ثلاثة أشخاص. النادل يأخذ الطلب ويحدد رقم الطاولة ويتابعه حتى النهاية. الزبون يريد تصفّح المنيو بالعربية أو الإنجليزية من موبايله. وصاحب المطعم يدير الطلبات والقوائم والاشتراكات. Menuva يوصل الطلب من الطاولة إلى المطبخ بلمسة بعد لمسة، ويعطي كل واحد منهم جزءه من المنتج.",
    },
    process: [
      { title: { en: "Three people, one table", ar: "ثلاثة أشخاص وطاولة واحدة" }, body: { en: "I started from the people around the table: the waiter, the guest and the owner, and gave each one the screen they need: a waiter app, a guest menu and a dashboard.", ar: "بدأت من الناس حول الطاولة: النادل والزبون وصاحب المطعم، وأعطيت كل واحد الشاشة التي يحتاجها: تطبيق النادل ومنيو الزبون ولوحة التحكم." } },
      { title: { en: "From tap to kitchen", ar: "من اللمسة إلى المطبخ" }, body: { en: "The waiter's flow is four steps: pick from categories and search, add a note for special requests, set the table number, then follow the order and edit, cancel or complete it.", ar: "رحلة النادل أربع خطوات: يختار من الأقسام أو البحث، يضيف ملاحظة للطلبات الخاصة، يحدد رقم الطاولة، ثم يتابع الطلب ويعدّله أو يلغيه أو يكمله." } },
    ],
    decisions: [
      { title: { en: "Fast hands, short paths", ar: "أيدٍ سريعة وطرق قصيرة" }, body: { en: "Search, categories and the dishes people order most sit on the first screen, so the waiter can start right away.", ar: "البحث والأقسام والأطباق الأكثر طلباً على الشاشة الأولى، ليبدأ النادل فوراً." } },
      { title: { en: "One card per dish", ar: "بطاقة واحدة لكل طبق" }, body: { en: "Photo, price and quantity, size, a note that travels with the dish, then one table number and Add Order sends it.", ar: "الصورة والسعر والكمية والحجم، وملاحظة تمشي مع الطبق، ثم رقم الطاولة وزر إضافة الطلب يرسله." } },
      { title: { en: "Rounded, light, easy at arm's length", ar: "ناعم وخفيف وواضح من بعيد" }, body: { en: "A violet and amber palette with clear colours for done and cancel, and large rounded controls for a phone held in one hand between tables.", ar: "لوحة بنفسجية وكهرمانية مع ألوان واضحة للإتمام والإلغاء، وعناصر كبيرة ناعمة لموبايل يُمسك بيد واحدة بين الطاولات." } },
      { title: { en: "One template, two moods", ar: "قالب واحد ومزاجان" }, body: { en: "Each restaurant gets its own Arabic site with hours, menu, photos, branches and a map. Swap the photos and the words, and the same structure becomes a café.", ar: "لكل مطعم موقعه بالعربية مع المواعيد والمنيو والصور والفروع والخريطة. غيّر الصور والكلمات فيصبح القالب نفسه مقهى." } },
    ],
    boards: [
      b("menuva", 1, 1400, 1050, "An order, layer by layer.", "طلب، طبقة فوق طبقة."),
      b("menuva", 2, 1400, 1500, "Three people share every table.", "كل طاولة وراها ثلاثة أشخاص."),
      b("menuva", 3, 1400, 1570, "Table 25, from tap to kitchen.", "الطاولة 25 للمطبخ."),
      b("menuva", 4, 1400, 1330, "Fast hands, short paths.", "أيدٍ سريعة وطرق قصيرة."),
      b("menuva", 5, 1400, 2010, "What goes into one order.", "شو جوّا الطلب؟"),
      b("menuva", 6, 1400, 1420, "The guest menu, Arabic first.", "منيو الزبون، بالعربية أولاً."),
      b("menuva", 7, 1400, 2110, "The front door: the Menuva website.", "باب المطاعم للمنصة: موقع Menuva."),
      b("menuva", 8, 1400, 1400, "One template, two moods.", "قالب واحد للمطعم، وللمقهى كمان."),
      b("menuva", 9, 1400, 1960, "Behind the pass: the dashboard, built on a Coderthemes admin template and restyled for Menuva.", "لوحة تحكم المطعم، مبنية على قالب إدارة من Coderthemes بتصميم معدّل لـ Menuva."),
      b("menuva", 10, 1400, 1330, "House ingredients.", "مكونات البيت."),
    ],
    result: {
      en: "One product for the whole table: a waiter app, an Arabic-first guest menu, a website for restaurant owners, two restaurant site templates and a dashboard.",
      ar: "منتج واحد للطاولة كلها: تطبيق للنادل، ومنيو للزبون بالعربية أولاً، وموقع لأصحاب المطاعم، وقالبان لمواقع المطاعم، ولوحة تحكم.",
    },
    facts: [
      { value: "3", label: { en: "people at every table", ar: "أشخاص حول كل طاولة" } },
      { value: "4", label: { en: "steps from tap to kitchen", ar: "خطوات من اللمسة إلى المطبخ" } },
      { value: "2", label: { en: "restaurant templates", ar: "قالبان للمطاعم" } },
      { value: "2", label: { en: "languages", ar: "لغتان" } },
    ],
  },
  {
    slug: "louz",
    accent: "#EB732D",
    headline: { en: "One swipe. Clean car.", ar: "مسحة وحدة." },
    meta: [
      { label: { en: "Product", ar: "المنتج" }, value: { en: "Car wash at your door", ar: "غسيل سيارات لباب بيتك" } },
      { label: { en: "Role", ar: "الدور" }, value: { en: "UI/UX design", ar: "تصميم الواجهات وتجربة المستخدم" } },
      { label: { en: "Made with", ar: "بالتعاون مع" }, value: { en: "IXCoders", ar: "IXCoders" } },
      { label: { en: "Language", ar: "اللغة" }, value: { en: "Arabic, right to left", ar: "العربية، من اليمين لليسار" } },
    ],
    problem: {
      en: "Washing a car usually means leaving with it. You drive there, wait in line, and wait again. LOUZ turns that around: the wash comes to wherever the car is already parked. The design follows one car from dusty to clean.",
      ar: "غسيل السيارة عادةً يعني مشوار. بتسوق لهونيك، بتستنى بالدور، وبتستنى كمان. لوز بيقلب القصة: الغسيل بيجي لعند السيارة وين ما كانت صافّة. والتصميم بيمشي مع سيارة وحدة من مغبّرة لنظيفة.",
    },
    process: [
      { title: { en: "One page, four choices", ar: "كلشي بصفحة وحدة" }, body: { en: "Where, which car, when and extras sit on one booking page: saved places first, the car with its name, colour and plate, a day then an hour, and extras with their price. The total counts the whole way.", ar: "وين، أي سيارة، إيمت، وشو كمان، كلها بصفحة حجز وحدة: الأماكن المحفوظة أول، السيارة باسمها ولونها ولوحتها، اليوم وبعدين الساعة، والإضافات مع سعرها. والحساب عم يعدّ على طول الطريق." } },
      { title: { en: "Ask once, remember it", ar: "سؤال مرة وحدة" }, body: { en: "Add the car once, with its real colour and plate, and a place once. They wait in every booking after that.", ar: "بتضيف السيارة مرة وحدة بلونها الحقيقي ولوحتها، والمكان مرة وحدة، وبيستنوك بكل حجز بعدها." } },
    ],
    decisions: [
      { title: { en: "The total never hides", ar: "الحساب ما بيتخبّى" }, body: { en: "It sits at the bottom of the booking page from the first choice. Then pay in cash, by card, from the wallet or with a package.", ar: "ثابت تحت صفحة الحجز من أول خيار. وبعدين الدفع كاش أو بالبطاقة أو من المحفظة أو من باقة." } },
      { title: { en: "Where is my order?", ar: "وين صار طلبي؟" }, body: { en: "Three tabs: scheduled, done, cancelled. Each card says the car, the place, the time and what is still unpaid.", ar: "ثلاث تبويبات: مجدولة، منتهية، ملغاة. وكل بطاقة بتقول السيارة والمكان والوقت وشو لسا ما اندفع." } },
      { title: { en: "Before and after", ar: "قبل وبعد" }, body: { en: "A finished order keeps a before and after photo. The proof is in the app.", ar: "الطلب المنتهي بيحتفظ بصورة قبل وبعد. والدليل جوّا التطبيق." } },
      { title: { en: "Round, light, one orange", ar: "ناعم وخفيف وبرتقالي واحد" }, body: { en: "Tappable things are round and light. Only the chosen one gets the orange, on a 4 pt grid with 16 side margins.", ar: "كل شي بينكبس ناعم وخفيف، وبس الخيار المختار بياخد البرتقالي، على شبكة 4 نقاط وهوامش 16." } },
    ],
    boards: [
      b("louz", 1, 1400, 1200, "One swipe. Clean car.", "مسحة وحدة."),
      b("louz", 2, 1400, 1520, "Washing a car means leaving with it.", "المشكلة بالمشوار."),
      b("louz", 3, 1400, 1540, "Four screens. The car stays put.", "والسيارة مكانها."),
      b("louz", 4, 1400, 2620, "One page. Four choices.", "كلشي بصفحة وحدة."),
      b("louz", 5, 1400, 1680, "Ask once. Remember it.", "سؤال مرة وحدة."),
      b("louz", 6, 1400, 1760, "The total never hides.", "الحساب ما بيتخبّى."),
      b("louz", 7, 1400, 1620, "Where is my order?", "وين صار طلبي؟"),
      b("louz", 8, 1400, 1380, "Before and after.", "قبل وبعد."),
      b("louz", 9, 1400, 1720, "Ten washes, one tap.", "عشر غسلات بكبسة."),
      b("louz", 10, 1400, 1580, "Rate it, tip the captain, done.", "نعيماً يا سيارة."),
      b("louz", 11, 1400, 1620, "The kit in the bucket.", "عدّة الغسيل."),
      b("louz", 12, 1400, 1200, "Clean. And it never moved.", "نضفت وما تحرّكت."),
    ],
    result: {
      en: "A car wash app in Arabic that books on one page, remembers the car and the place, keeps the total in view, tracks every order and ends with a before and after photo, with wash packages and a tip for the captain.",
      ar: "تطبيق غسيل سيارات بالعربي بيحجز بصفحة وحدة، وبيتذكر السيارة والمكان، وبيخلّي الحساب قدامك، وبيتابع كل طلب، وبيخلص بصورة قبل وبعد، مع باقات غسيل وإكرامية للكابتن.",
    },
    facts: [
      { value: "1", label: { en: "page to book", ar: "صفحة للحجز" } },
      { value: "4", label: { en: "choices on it", ar: "خيارات عليها" } },
      { value: "10", label: { en: "washes in one package", ar: "غسلات بباقة وحدة" } },
      { value: "3", label: { en: "order tabs", ar: "تبويبات للطلبات" } },
    ],
  },
  {
    slug: "thobk",
    accent: "#18352A",
    headline: { en: "Made to measure, on a phone.", ar: "على مقاسك، من موبايلك." },
    meta: [
      { label: { en: "Role", ar: "الدور" }, value: { en: "UI/UX designer", ar: "مصمم واجهات وتجربة مستخدم" } },
      { label: { en: "Product", ar: "المنتج" }, value: { en: "Tailoring app and Arabic landing page", ar: "تطبيق خياطة وصفحة تعريف بالعربية" } },
      { label: { en: "Made with", ar: "بالتعاون مع" }, value: { en: "IXCoders", ar: "IXCoders" } },
      { label: { en: "Year", ar: "السنة" }, value: { en: "2026", ar: "2026" } },
    ],
    problem: {
      en: "A tailor never asks how wide your shoulder is. He measures it. An app can only ask, and most people don't know the answer. So the design problem was not the form. It was everything before it: helping people get measured, feel the fabric without touching it, and see the thobe while they build it.",
      ar: "الخياط ما بيسألك قدّيش عرض كتفك، بيقيسه. التطبيق بس بيقدر يسأل، وأغلب الناس ما بتعرف الجواب. فالمشكلة ما كانت بالفورم، كانت بكل شي قبله: إنو نساعد الناس ياخدوا قياسهم، ويحسّوا القماش بدون ما يلمسوه، ويشوفوا الثوب وهنن عم يصمموه.",
    },
    process: [
      { title: { en: "Three ways to be measured", ar: "ثلاث طرق للقياس" }, body: { en: "By hand, with a drawing beside every field that shows where the tape goes. With AI. Or from height, weight and usual size, for anyone without a tape.", ar: "باليد، مع رسمة جنب كل خانة بتورجيك وين بتحط المتر. أو بالذكاء الاصطناعي. أو من الطول والوزن والمقاس المعتاد، للي ما معه متر." } },
      { title: { en: "Measure once, reorder forever", ar: "قيس مرة، واطلب دايماً" }, body: { en: "Every set of measurements gets a name, one for the adult size and one for the small one, so the next thobe starts from the cloth, not from the tape.", ar: "كل مجموعة قياسات إلها اسم، وحدة للكبير ووحدة للصغير، فالثوب الجاي بيبلش من القماش مو من المتر." } },
    ],
    decisions: [
      { title: { en: "Let the photo of the cloth be big", ar: "خلّي صورة القماش كبيرة" }, body: { en: "Big folds, real texture, the name and the origin. On a phone, the photo does the work of your fingers. Still not sure? Order the fabric catalogue first.", ar: "طيّات كبيرة وملمس حقيقي واسم القماش ومصدره. بالموبايل، الصورة بتشتغل شغل أصابعك. ولسا محتار؟ اطلب كتالوج الأقمشة أول." } },
      { title: { en: "Keep the thobe in view", ar: "الثوب قدام عينك" }, body: { en: "One choice per screen, collar, placket, pocket, embroidery, each drawn and not just named, with the thobe always on top. At embroidery the total sits right above Next.", ar: "خيار واحد بكل شاشة: الياقة، فتحة الصدر، الجيب، التطريز، كل خيار مرسوم مو بس مكتوب، والثوب دايماً فوق. وعند التطريز المجموع فوق زر التالي." } },
      { title: { en: "Accept half an answer", ar: "نص جواب بداية منيحة" }, body: { en: "Describe the thobe out loud and the app fills in the choices: green for what it understood, red for what you have not mentioned yet.", ar: "احكي شو بدك بصوتك والتطبيق بيعبّي الخيارات: الأخضر للي فهمه، والأحمر للي لسا ما ذكرته." } },
      { title: { en: "Follow the thread", ar: "الخيط بيوصل لباب بيتك" }, body: { en: "The order moves through received, design, sewing, shipping and delivered, so nobody has to call the shop to ask where the thobe is.", ar: "الطلب بيمشي من الاستلام للتصميم للخياطة للشحن للتسليم، فما حدا مضطر يتصل يسأل وين صار ثوبه." } },
    ],
    boards: [
      b("thobk", 1, 1400, 1080, "Made to measure, on a phone.", "على مقاسك، من موبايلك."),
      b("thobk", 2, 1400, 1500, "From first measure to last stitch.", "من أول قياس لآخر غرزة."),
      b("thobk", 3, 1400, 1900, "How wide is your shoulder?", "قدّيش عرض كتفك؟"),
      b("thobk", 4, 1400, 1080, "Three ways to be measured.", "ثلاث طرق للقياس."),
      b("thobk", 5, 1400, 1340, "Measure once. Reorder forever.", "قياسك محفوظ باسمه."),
      b("thobk", 6, 1400, 1620, "Then touch the cloth.", "القماش قبل القصّة."),
      b("thobk", 7, 1400, 1590, "The thobe stays in view.", "الثوب قدام عينك وإنت عم تختار."),
      b("thobk", 8, 1400, 1740, "Every stitch is a tap.", "كل غرزة لمسة."),
      b("thobk", 9, 1400, 1420, "Or just say it.", "أو بس احكيها."),
      b("thobk", 11, 1400, 1440, "The sewing kit.", "علبة الخياطة."),
      b("thobk", 12, 1400, 1220, "Wear it well.", "تلبسه بالهنا."),
    ],
    result: {
      en: "A tailoring app that measures, shows the cloth, builds the thobe one choice at a time and follows the order to the door, with an Arabic landing page that explains the service in three steps.",
      ar: "تطبيق خياطة بياخد القياس، وبيورجي القماش، وبيبني الثوب خيار بخيار، وبيتابع الطلب لباب البيت، مع صفحة تعريف بالعربية بتشرح الخدمة بثلاث خطوات.",
    },
    facts: [
      { value: "3", label: { en: "ways to be measured", ar: "طرق للقياس" } },
      { value: "4", label: { en: "design choices, one per screen", ar: "خيارات تصميم، وحدة بكل شاشة" } },
      { value: "5", label: { en: "order stages to the door", ar: "مراحل للطلب لباب البيت" } },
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
