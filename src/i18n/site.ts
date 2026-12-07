export const languages = ["ar", "en"] as const;
export type Language = (typeof languages)[number];

export const copy = {
  ar: {
    brand: "أثر",
    tagline: "التغذية والتمارين والتقدّم",
    headline: ["كل خطوة", "لها أثر."],
    intro: "سجّل أكلك، رتّب تمارينك، وشوف كيف تتغيّر أرقامك مع الوقت.",
    explore: "اختر فرعًا لاستكشاف المزايا",
    features: "دليل المزايا",
    download: "حمّل من App Store",
    storeLine: "حمّله من",
    get: "حمّل أثر",
    back: "كل الفروع",
    support: "الدعم",
    privacy: "الخصوصية",
    terms: "الشروط",
    health: "البيانات الصحية",
    methodology: "السلامة الصحية والمنهجية",
    deletion: "حذف الحساب",
    price: "الاشتراك",
    language: "English",
    future: "مستقبلية",
    skip: "تجاوز إلى المحتوى",
    demo: "مثال توضيحي",
    screenshot: "لقطة من تطبيق أثر",
    more: "خطوات الاستخدام",
    guideIntro: "اعرف وين تحصل كل ميزة وكيف تستخدمها.",
    downloadIntro: "ابدأ بتمرين أو وجبة. حمّل أثر للآيفون من متجر التطبيقات.",
    downloadNote:
      "الاشتراك شهري. يعرض متجر حسابك السعر وشروط التجديد قبل التأكيد.",
    viewPrice: "تفاصيل الاشتراك",
    branches: "مزايا أثر",
  },
  en: {
    brand: "Athar",
    tagline: "Training, nutrition, and progress",
    headline: ["Small steps.", "Lasting impact."],
    intro:
      "Log your meals, build your training routine, and see your progress over time.",
    explore: "Choose a branch to explore",
    features: "Feature guide",
    download: "Download on the App Store",
    storeLine: "Download on the",
    get: "Get Athar",
    back: "All branches",
    support: "Support",
    privacy: "Privacy",
    terms: "Terms",
    health: "Health data",
    methodology: "Health safety & methodology",
    deletion: "Delete account",
    price: "Membership",
    language: "العربية",
    future: "Future vision",
    skip: "Skip to content",
    demo: "Illustrative example",
    screenshot: "Athar app screen shown in Arabic",
    more: "How to use this feature",
    guideIntro: "See what each feature does and where to find it in the app.",
    downloadIntro:
      "Start with a workout or a meal. Get Athar for iPhone on the App Store.",
    downloadNote:
      "Membership renews monthly. The App Store shows the price and renewal terms for your account before you confirm.",
    viewPrice: "Membership details",
    branches: "Explore Athar features",
  },
} as const;

export const store = "https://apps.apple.com/app/id6775532020";
export const origin = "https://athargroup.online/";
export function href(path = "") {
  return `${process.env.NEXT_PUBLIC_ATHAR_BASE_PATH ?? ""}/${path}`;
}
export function legacy(lang: Language, slug: string) {
  return href(`${lang === "en" ? "en/" : ""}${slug}/`);
}
