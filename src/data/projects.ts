// All projects shown on the site. Taglines are plain descriptions: no download or order numbers
// until the owner confirms which figures may be published.
export type ProjectType =
  | "mobile"
  | "web"
  | "commerce"
  | "health"
  | "education"
  | "brand"
  | "redesign"
  | "system";

export interface Project {
  slug: string;
  title: string;
  titleAr?: string;
  type: ProjectType;
  year: number; // latest year worked on, used for sort / filter
  years: string;
  platforms: string;
  role: string;
  client?: string;
  line: string;
  lineAr: string;
  cover?: string;
  /** which device the travelling phone becomes for this project (websites and dashboards get a tablet) */
  device?: "phone" | "tablet";
  /** a real, full-resolution app screen for the device to show */
  screen?: string;
  behance?: string;
  caseStudy?: boolean;
  featured?: boolean;
}

const B = "https://www.behance.net/gallery/";

export const TYPE_LABELS: Record<ProjectType, { en: string; ar: string }> = {
  mobile: { en: "Mobile app", ar: "تطبيق موبايل" },
  web: { en: "Web & SaaS", ar: "ويب وأنظمة" },
  commerce: { en: "E-commerce", ar: "تجارة إلكترونية" },
  health: { en: "Health", ar: "صحة" },
  education: { en: "Education", ar: "تعليم" },
  brand: { en: "Brand", ar: "هوية" },
  redesign: { en: "Redesign", ar: "إعادة تصميم" },
  system: { en: "Design system", ar: "نظام تصميم" },
};

// every project, including older work that is not shown
const ALL_PROJECTS: Project[] = [
  { slug: "dr-nutrition", title: "DrNutrition", titleAr: "دكتور نيوتريشن", type: "redesign", year: 2026, years: "2025–2026", platforms: "iOS · Android", role: "Product & UI/UX designer", line: "Diet plans, body data, water, workouts and a nutritionist, one tap from Home.", lineAr: "خطط غذائية وبيانات الجسم والماء والتمارين وأخصائي تغذية، كلها على بعد لمسة من الرئيسية.", cover: "/img/cover/dr-nutrition.webp", behance: B + "260013055", caseStudy: true, featured: true },
  { slug: "eshaar", title: "Eshaar", titleAr: "إشعار", type: "web", year: 2026, years: "2026", platforms: "Web dashboard · Marketing site", role: "UI/UX designer, logo", client: "IXCoders", line: "One dashboard for every WhatsApp, email and SMS message a business sends.", lineAr: "لوحة تحكم واحدة لكل رسالة واتساب وإيميل وSMS ترسلها الشركة.", cover: "/img/cover/eshaar.webp", caseStudy: true, featured: true },
  { slug: "join-me", title: "Join Me", titleAr: "جوين مي", type: "redesign", year: 2026, years: "2026", platforms: "iOS · Android", role: "UI/UX designer, logo", line: "A community app for founders: events, mentors, direct messages and booking.", lineAr: "تطبيق مجتمع لرواد الأعمال: فعاليات ومرشدين ورسائل وحجز جلسات.", cover: "/img/cover/join-me.webp", caseStudy: true, featured: true },
  { slug: "telecare", title: "TeleCare", titleAr: "تيلي كير", type: "redesign", year: 2025, years: "2025", platforms: "Patient app · Doctor app", role: "UI/UX designer", client: "IXCoders", line: "Patients find a doctor, book, chat or call, and keep their health file in one place.", lineAr: "المريض يلاقي طبيبه ويحجز ويتواصل معه ويحفظ ملفه الصحي بمكان واحد.", cover: "/img/cover/telecare.webp", behance: B + "232035911", featured: true },
  { slug: "trip-tick", title: "Trip Tick", titleAr: "تريب تيك", type: "mobile", year: 2026, years: "2025–2026", platforms: "Mobile · Web · Admin", role: "Product & UX designer", line: "Bus trips between cities: compare companies, pick a seat, keep the ticket on your phone.", lineAr: "رحلات الباص بين المدن: قارن الشركات واختر مقعدك واحفظ تذكرتك على موبايلك.", cover: "/img/cover/trip-tick.webp", featured: true },
  { slug: "go-pal", title: "Go Pal", titleAr: "جوبال", type: "redesign", year: 2026, years: "2025–2026", platforms: "iOS · Android", role: "UI/UX designer", client: "IXCoders", line: "Parents discover, compare and book activities for their kids.", lineAr: "الأهل يكتشفون أنشطة أطفالهم ويقارنونها ويحجزونها.", behance: B + "213916669" },
  { slug: "nabiga", title: "Nabiga", titleAr: "نابغة", type: "education", year: 2026, years: "2026", platforms: "Android · iOS · Arabic", role: "UI/UX designer", client: "IXCoders", line: "Arabic learning app with teachers, video lessons, bundles and quizzes.", lineAr: "تطبيق تعليمي عربي فيه أساتذة ودروس فيديو وباقات واختبارات." },
  { slug: "maatouk-group", title: "Maatouk Group", titleAr: "مجموعة معتوق", type: "web", year: 2026, years: "2026", platforms: "Corporate website · EN / AR", role: "UI/UX designer", client: "IXCoders", line: "Bilingual website for a holding group and its subsidiaries, live at maatoukgroup.com.", lineAr: "موقع بلغتين لمجموعة قابضة وشركاتها، منشور على maatoukgroup.com.", behance: B + "259989087", cover: "/img/cover/maatouk-group.webp", caseStudy: true },
  { slug: "louz-and-miyahi", title: "LOUZ & Miyahi", titleAr: "لوز ومياهي", type: "mobile", year: 2026, years: "2025–2026", platforms: "Customer apps · Driver apps", role: "UI/UX designer", client: "IXCoders", line: "Doorstep car wash and two-tap water delivery, each with a driver companion app.", lineAr: "غسيل سيارات عند الباب وتوصيل مياه بلمستين، ولكل منهما تطبيق للسائق." },
  { slug: "louz", title: "LOUZ", titleAr: "لوز", type: "mobile", year: 2026, years: "2026", platforms: "Mobile app · Arabic", role: "UI/UX designer", client: "IXCoders", line: "A car wash that comes to wherever the car is parked: one page to book, a total that never hides, and a before and after photo.", lineAr: "غسيل سيارات بيجي لعند السيارة وين ما كانت: صفحة وحدة للحجز، حساب ما بيتخبّى، وصورة قبل وبعد.", cover: "/img/cover/louz.webp", behance: B + "260375251", caseStudy: true },
  { slug: "thobk", title: "Thobk", titleAr: "ثوبك", type: "commerce", year: 2026, years: "2026", platforms: "iOS app · Arabic landing page", role: "UI/UX designer", client: "IXCoders", line: "A made-to-measure thobe ordered from a phone: get measured, feel the fabric, build it one choice at a time, then follow it to the door.", lineAr: "ثوب على مقاسك من موبايلك: خذ قياسك، شوف القماش عن قرب، صمّمه خطوة خطوة، وتابعه لباب بيتك.", cover: "/img/cover/thobk.webp", behance: B + "260364909", caseStudy: true },
  { slug: "menuva", title: "Menuva", type: "commerce", year: 2026, years: "2026", platforms: "Waiter app · Guest menu · Website · Dashboard", role: "Product & UI/UX designer", line: "A waiter app that takes an order from the table to the kitchen, with an Arabic-first guest menu and a dashboard for the owner.", lineAr: "تطبيق للنادل يوصل الطلب من الطاولة إلى المطبخ، مع منيو للزبون بالعربية أولاً ولوحة تحكم لصاحب المطعم.", cover: "/img/cover/menuva.webp", behance: B + "260341845", caseStudy: true },
  { slug: "ninja-grocery", title: "Ninja", titleAr: "نينجا", type: "redesign", year: 2025, years: "2025", platforms: "iOS · Design system", role: "UX/UI designer", client: "Cradis UX bootcamp · team project", line: "Research-led redesign of a grocery delivery app.", lineAr: "إعادة تصميم تطبيق توصيل بقالة مبنية على البحث.", behance: B + "218300835", cover: "/img/cover/ninja-grocery.webp" },
  { slug: "dabbab", title: "Dabbab", titleAr: "دباب", type: "mobile", year: 2025, years: "2025", platforms: "Android · iOS", role: "UI/UX designer", client: "IXCoders", line: "Book a car wash and track it from your phone.", lineAr: "احجز غسيل سيارتك وتابعه من موبايلك.", behance: B + "231748891" },
  { slug: "al-ustad", title: "Al-Ustad", titleAr: "الأستاذ", type: "education", year: 2025, years: "2025", platforms: "Android", role: "UI/UX designer", client: "IXCoders", line: "Lessons, quizzes and progress tracking for students.", lineAr: "دروس واختبارات ومتابعة تقدم الطلاب.", behance: B + "231749991" },
  { slug: "oryx-system", title: "Oryx System", type: "web", year: 2026, years: "2026", platforms: "Web app · Landing page", role: "Product & web designer", line: "Operations software for businesses, with its landing page.", lineAr: "نظام تشغيل للشركات مع صفحة تعريفية." },
  { slug: "al-salla", title: "Al-Salla", titleAr: "السلة", type: "commerce", year: 2026, years: "2025–2026", platforms: "Mobile app", role: "UI/UX designer", line: "Everyday grocery shopping app.", lineAr: "تطبيق تسوق يومي للبقالة." },
  { slug: "wasel", title: "Wasel", titleAr: "واصل", type: "commerce", year: 2026, years: "2026", platforms: "iOS · Android", role: "UI/UX designer", line: "Send and track parcels from door to door.", lineAr: "أرسل طرودك وتابعها من الباب للباب." },
  { slug: "lamsa-store", title: "Lamsa Store", titleAr: "لمسة ستور", type: "commerce", year: 2026, years: "2026", platforms: "Mobile app", role: "UI/UX designer", line: "A mobile store with quick size and colour picking.", lineAr: "متجر على الموبايل باختيار سريع للمقاس واللون." },
  { slug: "dark-stores", title: "Dark Stores", type: "commerce", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", line: "Fast grocery ordering from nearby warehouses.", lineAr: "طلب بقالة سريع من مستودعات قريبة." },
  { slug: "one-hyper-market", title: "One Hyper Market", type: "commerce", year: 2026, years: "2026", platforms: "Mobile app", role: "UI/UX designer", line: "Finding things fast in a very large supermarket catalogue.", lineAr: "الوصول السريع للمنتجات في كتالوج سوبرماركت ضخم." },
  { slug: "simsar", title: "Simsar", titleAr: "سمسار", type: "mobile", year: 2026, years: "2025–2026", platforms: "Mobile app", role: "UI/UX designer", line: "Search, filter and compare properties.", lineAr: "ابحث عن العقارات وفلترها وقارن بينها." },
  { slug: "sumou-al-musafir", title: "Sumou Al-Musafir", titleAr: "سمو المسافر", type: "brand", year: 2026, years: "2025–2026", platforms: "Logo · Mobile · Web", role: "Brand & product designer", line: "Travel brand: logo, mobile app and website.", lineAr: "علامة سفر: شعار وتطبيق وموقع." },
  { slug: "servixa", title: "Servixa", type: "mobile", year: 2026, years: "2026", platforms: "Mobile app", role: "UI/UX designer", line: "Book home services from checked professionals.", lineAr: "احجز خدمات منزلية من مختصين موثوقين." },
  { slug: "packo-web", title: "Packo", type: "web", year: 2026, years: "2026", platforms: "Website", role: "Web designer", line: "Packaging and logistics website with a quick quote form.", lineAr: "موقع تغليف وشحن مع طلب عرض سعر سريع." },
  { slug: "mycarage", title: "MyCarage", type: "mobile", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", line: "Car maintenance log and workshop booking.", lineAr: "سجل صيانة السيارة وحجز الورشة." },
  { slug: "dreamovic", title: "Dreamovic", type: "mobile", year: 2026, years: "2026", platforms: "Mobile app", role: "UI/UX designer", line: "A media app with rich visuals and a calm layout.", lineAr: "تطبيق محتوى بصري غني بتصميم هادئ." },
  { slug: "eveylen", title: "Eveylen", type: "mobile", year: 2026, years: "2026", platforms: "Mobile app", role: "UI/UX designer", line: "An editorial consumer app with a slow, calm rhythm.", lineAr: "تطبيق بطابع مجلة وإيقاع هادئ." },
  { slug: "ziri-app", title: "Ziri", type: "mobile", year: 2026, years: "2026", platforms: "Mobile app", role: "UI/UX designer", line: "A modular consumer app built to grow.", lineAr: "تطبيق مبني بوحدات قابلة للتوسع." },
  { slug: "elva", title: "Elva", type: "mobile", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", line: "A focused app with clear visual cues and no clutter.", lineAr: "تطبيق مركّز بإشارات بصرية واضحة وبلا فوضى." },
  { slug: "mohami-arabi", title: "Mohami Arabi", titleAr: "المحامي العربي", type: "web", year: 2025, years: "2025", platforms: "Mobile · Web", role: "UI/UX designer", client: "IXCoders", line: "Find a verified lawyer and get legal advice.", lineAr: "لاقِ محامياً موثوقاً واحصل على استشارة قانونية.", behance: B + "232036367" },
  { slug: "healix", title: "Healix", type: "health", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", line: "A patient-first health dashboard.", lineAr: "لوحة صحية تضع المريض أولاً." },
  { slug: "clinic-redesign", title: "Clinic booking", titleAr: "العيادة", type: "health", year: 2026, years: "2026", platforms: "Mobile app", role: "UI/UX designer", line: "Simpler appointment booking and doctor schedules.", lineAr: "حجز مواعيد أبسط وجداول أطباء أوضح." },
  { slug: "e-learning", title: "E-Learning", type: "education", year: 2026, years: "2026", platforms: "Mobile app", role: "UI/UX designer", line: "Courses and student milestones without distractions.", lineAr: "دورات ومراحل تقدم الطالب بلا تشتيت." },
  { slug: "study-loop", title: "Study Loop", type: "education", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", line: "Study sessions built on active recall.", lineAr: "جلسات دراسة مبنية على الاسترجاع النشط." },
  { slug: "question-platform", title: "Question", titleAr: "كويتشن", type: "education", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", line: "Questions, answers and exam practice that are easy to read.", lineAr: "أسئلة وأجوبة وتدريب امتحانات سهل القراءة." },
  { slug: "ai-chatbot", title: "AI Chatbot", type: "mobile", year: 2026, years: "2026", platforms: "Mobile app", role: "UI/UX designer", line: "A chat interface for an AI assistant, with prompt starters.", lineAr: "واجهة محادثة لمساعد ذكي مع اقتراحات للبدء." },
  { slug: "al-haram-redesign", title: "Al-Haram", titleAr: "الهرم", type: "redesign", year: 2025, years: "2025", platforms: "Mobile · Web", role: "UI/UX designer", line: "Redesign of everyday money transfer flows.", lineAr: "إعادة تصميم خطوات تحويل الأموال اليومية." },
  { slug: "mausder-redesign", title: "Mausder", type: "redesign", year: 2025, years: "2025", platforms: "Web · Mobile", role: "UI/UX designer", line: "Cleaner operational screens with clearer hierarchy.", lineAr: "شاشات تشغيل أنظف بتسلسل بصري أوضح." },
  { slug: "raken-redesign", title: "Raken", type: "redesign", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", line: "Simpler card grids and daily tasks.", lineAr: "بطاقات ومهام يومية أبسط." },
  { slug: "renvo-redesign", title: "Renvo", type: "redesign", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", client: "IXCoders", line: "Services and booking, redesigned.", lineAr: "إعادة تصميم الخدمات والحجز.", behance: B + "214002927" },
  { slug: "nova-ui-design-system", title: "NOVA UI", type: "system", year: 2026, years: "2026", platforms: "Figma library · Tokens", role: "Design system designer", line: "A full Figma design system with tokens and variants.", lineAr: "نظام تصميم كامل على فيغما مع Tokens ومتغيرات." },
  { slug: "al-anees-keys", title: "Al Anees Keys", type: "brand", year: 2026, years: "2026", platforms: "Logo · Identity", role: "Brand designer", line: "Geometric logo and lockups for a locksmith.", lineAr: "شعار هندسي وتركيبات لمحل مفاتيح." },
  { slug: "hajati-identity", title: "Hajati", titleAr: "حاجاتي", type: "brand", year: 2025, years: "2025", platforms: "Brand guidelines", role: "Brand designer", line: "Brand guidelines, type and visual system.", lineAr: "دليل هوية وخطوط ونظام بصري." },
  { slug: "zikra-logo", title: "Zikra", titleAr: "ذكرى", type: "brand", year: 2026, years: "2026", platforms: "Logo · Posters", role: "Graphic designer", line: "Custom Arabic logotype and posters.", lineAr: "شعار عربي مرسوم يدوياً وبوسترات." },
  { slug: "hdour", title: "HDOUR", titleAr: "حضور", type: "mobile", year: 2025, years: "2025", platforms: "Mobile · Landing page", role: "UI/UX designer", client: "IXCoders", line: "Event and attendance management, with QR check-in.", lineAr: "إدارة الفعاليات والحضور مع تسجيل دخول بـ QR.", behance: B + "231252079" },
  { slug: "tredo", title: "Tredo", type: "commerce", year: 2025, years: "2025", platforms: "Mobile · Logo", role: "UI/UX designer", client: "IXCoders", line: "A services and offers app, from research to final UI.", lineAr: "تطبيق خدمات وعروض من البحث حتى التصميم النهائي.", behance: B + "231750535" },
  { slug: "shamel", title: "Shamel", titleAr: "شامل", type: "mobile", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", client: "IXCoders", line: "A wallet and services app in one.", lineAr: "محفظة وخدمات في تطبيق واحد.", behance: B + "232681701" },
  { slug: "build-links", title: "Build Links", type: "mobile", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", client: "IXCoders", line: "Rent construction equipment and find contractors.", lineAr: "استأجر معدات بناء ولاقِ مقاولين.", behance: B + "231750229" },
  { slug: "alsalleh", title: "Alsalleh", type: "commerce", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", client: "IXCoders", line: "Grocery basket shopping.", lineAr: "تسوق سلة البقالة.", behance: B + "232036741", cover: "/img/cover/alsalleh.webp" },
  { slug: "nova-app", title: "Nova", type: "mobile", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", client: "IXCoders", line: "An AI tools app with a dark, focused interface.", lineAr: "تطبيق أدوات ذكاء اصطناعي بواجهة داكنة مركّزة.", behance: B + "232036157", cover: "/img/cover/nova-app.webp" },
  { slug: "nawa", title: "NAWA", type: "web", year: 2025, years: "2025", platforms: "Mobile · Web", role: "UI/UX designer", line: "A clean product platform and interface set.", lineAr: "منصة منتج نظيفة ومجموعة واجهات." },
  { slug: "star-sat", title: "STAR Sat", type: "mobile", year: 2025, years: "2025", platforms: "Mobile app", role: "UI/UX designer", line: "Satellite and telecom services app.", lineAr: "تطبيق خدمات أقمار صناعية واتصالات." },
  { slug: "kapitano-website", title: "Kapitano", type: "web", year: 2025, years: "2025", platforms: "Website", role: "Web designer", line: "Responsive website built for clear service enquiries.", lineAr: "موقع متجاوب مبني لطلبات خدمة واضحة." },
  { slug: "project-r1", title: "Project R1", type: "web", year: 2026, years: "2026", platforms: "Mobile · Web", role: "UI/UX designer", line: "Prototype and information architecture for a new product.", lineAr: "نموذج أولي وهيكلة معلومات لمنتج جديد." },
  // early work, from Behance
  { slug: "restaurant-reservation", title: "Restaurant Reservation", type: "mobile", year: 2024, years: "2024", platforms: "Mobile app", role: "UI/UX designer", line: "Book a table and pre-order in a few taps.", lineAr: "احجز طاولة واطلب مسبقاً بلمسات قليلة.", behance: B + "206423619/Restaurant-Reservation-app-uiux-design" },
  { slug: "text-video-editing", title: "Text-based Video Editing", type: "web", year: 2024, years: "2024", platforms: "Website", role: "UI/UX designer", line: "Edit a video by editing its transcript.", lineAr: "حرّر الفيديو بتحرير نصّه.", behance: B + "206344893/TextBased-VideoEditing-website-design", cover: "/img/cover/text-video-editing.webp" },
  { slug: "mojo-streaming", title: "Mojo Streaming", type: "mobile", year: 2024, years: "2024", platforms: "Prototype", role: "UI/UX designer", line: "Advanced prototype for a streaming app.", lineAr: "نموذج تفاعلي متقدم لتطبيق بث.", behance: B + "192964849/Mojo-Streaming-Advanced-Prototype" },
  { slug: "streaming-website", title: "Streaming Website", type: "web", year: 2024, years: "2024", platforms: "Website", role: "UI/UX designer", line: "Movies and TV shows streaming website.", lineAr: "موقع بث أفلام ومسلسلات.", behance: B + "192708691/Streaming-movies-and-tv-shows-Website-UiUx-Design" },
  { slug: "plant-shop", title: "Plant Shop", type: "commerce", year: 2024, years: "2024", platforms: "Mobile app · Prototype", role: "UI/UX designer", line: "Buy plants with care tips for each one.", lineAr: "شراء النباتات مع نصائح العناية بكل نبتة.", behance: B + "192449535/Plant-selling-app-Design-and-Prototype", cover: "/img/cover/plant-shop.webp" },
  { slug: "bloom-fashion", title: "Bloom", type: "commerce", year: 2024, years: "2024", platforms: "Mobile app", role: "UI/UX designer", line: "A fashion shopping app.", lineAr: "تطبيق تسوق أزياء.", behance: B + "192161705/Bloom-A-Feminine-Fashion-App" },
  { slug: "hotel-reservation", title: "Hotel Reservation", type: "web", year: 2024, years: "2024", platforms: "Website", role: "UI/UX designer", line: "Search and book hotel rooms.", lineAr: "ابحث عن غرف الفنادق واحجزها.", behance: B + "191879785/Hotel-Reservation-Website-uiux-design", cover: "/img/cover/hotel-reservation.webp" },
  { slug: "movies-app", title: "Movies App", type: "mobile", year: 2024, years: "2024", platforms: "Mobile app · Logo", role: "UI/UX designer", line: "Browse movies, with its own logo.", lineAr: "تصفح الأفلام، مع شعار خاص.", behance: B + "191441019/Movies-app-design-_Logo" },
  { slug: "chimpai-landing", title: "Chimpai", type: "redesign", year: 2024, years: "2024", platforms: "Landing page", role: "UI/UX designer", line: "Landing page redesign.", lineAr: "إعادة تصميم صفحة تعريفية.", behance: B + "191131421/Chimpai-Landing-Page-Re-Design", cover: "/img/cover/chimpai-landing.webp" },
  { slug: "fitness-manager", title: "Fitness Manager", type: "health", year: 2024, years: "2024", platforms: "Mobile app", role: "UI/UX designer", line: "Plan workouts and track progress.", lineAr: "خطط تمارينك وتابع تقدمك.", behance: B + "190446001/Fitness-Manager-App-Design" },
  { slug: "auction-app", title: "Auction App", type: "commerce", year: 2022, years: "2022", platforms: "Mobile app", role: "UI/UX designer", line: "Bid on items in live auctions.", lineAr: "زايد على المنتجات في مزادات مباشرة.", behance: B + "141400497/an-auction-app-design" },
  { slug: "salon-logo", title: "Salon Logo", type: "brand", year: 2022, years: "2022", platforms: "Logo", role: "UI/UX designer", line: "Logo for a beauty salon.", lineAr: "شعار لصالون تجميل.", behance: B + "137714219/salon-logo-design" },
  { slug: "food-delivery", title: "Food Delivery", type: "commerce", year: 2022, years: "2022", platforms: "Mobile app · Logo", role: "UI/UX designer", line: "Order food from nearby restaurants.", lineAr: "اطلب الطعام من المطاعم القريبة.", behance: B + "136539987/Food-Delivery-App-Design-and-Logo" },
  { slug: "doctor-appointment", title: "Doctor Appointment", type: "health", year: 2022, years: "2022", platforms: "Mobile app · Logo", role: "UI/UX designer", line: "Book a doctor’s appointment.", lineAr: "احجز موعداً عند الطبيب.", behance: B + "136272077/Doctor-Appoint-App-Design-and-logo" },
  { slug: "estore-app", title: "EStore", type: "commerce", year: 2022, years: "2022", platforms: "Mobile app", role: "UI/UX designer", line: "A general online store app.", lineAr: "تطبيق متجر إلكتروني عام.", behance: B + "136352339/EStore-App-Design" },
  { slug: "gym-estore", title: "Gym EStore", type: "commerce", year: 2022, years: "2022", platforms: "Mobile app · Logo", role: "UI/UX designer", line: "Shop for gym gear and supplements.", lineAr: "تسوق معدات الرياضة والمكملات.", behance: B + "136266435/Gym-EStore-App-Design-and-Logo" },
];

// only current work (2025 onward) is shown on the site; older projects stay listed above
export const PROJECTS: Project[] = ALL_PROJECTS.filter((p) => p.year >= 2025);

export const getProject = (slug: string) => PROJECTS.find((p) => p.slug === slug);

// real app screens exported at full resolution (public/img/screens)
const SCREENS: Record<string, string> = {
  "build-links": "/img/screens/build-links.webp", elva: "/img/screens/elva.webp", hdour: "/img/screens/hdour.webp",
  "trip-tick": "/img/screens/trip-tick.webp", "louz-and-miyahi": "/img/screens/louz-and-miyahi.webp", "maatouk-group": "/img/screens/maatouk-group.webp",
};
PROJECTS.forEach((p) => {
  p.device ??= p.type === "web" ? "tablet" : "phone";
  p.screen ??= SCREENS[p.slug];
});
export const deviceOf = (slug: string) => getProject(slug)?.device ?? "phone";
