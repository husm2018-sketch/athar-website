import type { Language } from "../i18n/site";

export type Point = readonly [number, number];
export type NodeId = "nutrition" | "training" | "ai" | "progress" | "business";
type Localized = {
  title: string;
  headline: string;
  description: string;
  steps: readonly string[];
};
export type TreeNode = {
  id: NodeId;
  parentId: "trunk";
  childNodes: readonly string[];
  route: string;
  guide?: string;
  image?: string;
  geometry: { join: Point; bend: Point; anchor: Point };
  text: Record<Language, Localized>;
};

export const treeNodes: readonly TreeNode[] = [
  {
    id: "nutrition",
    parentId: "trunk",
    route: "features/nutrition",
    guide: "guide-nutrition",
    childNodes: ["needs", "logging", "macros", "history"],
    image: "nutrition.webp",
    geometry: { join: [498, 470], bend: [365, 275], anchor: [207, 187] },
    text: {
      ar: {
        title: "التغذية",
        headline: "خلّ أكلك أوضح.",
        description:
          "اعرف احتياجك اليومي وراجع السعرات والبروتين والكارب والدهون في مكان واحد.",
        steps: [
          "حدّد احتياجك اليومي.",
          "صوّر وجبتك أو امسح الباركود أو ابحث عنها.",
          "راجع تقدير القيم والكمية قبل الحفظ.",
          "تابع سجل أكلك مع الوقت.",
        ],
      },
      en: {
        title: "Nutrition",
        headline: "Know what’s on your plate.",
        description:
          "Estimate your daily needs and see calories, protein, carbs, and fat in one place.",
        steps: [
          "Set your daily target.",
          "Log a meal by photo, barcode, or search.",
          "Review the nutrition estimate and portion before saving.",
          "Review your meal history over time.",
        ],
      },
    },
  },
  {
    id: "training",
    parentId: "trunk",
    route: "features/training",
    guide: "guide-workouts",
    childNodes: ["plan", "sets", "history"],
    image: "workouts.webp",
    geometry: { join: [513, 417], bend: [668, 240], anchor: [799, 164] },
    text: {
      ar: {
        title: "التمارين",
        headline: "شوف الفرق بين جلسة وجلسة.",
        description:
          "رتّب جدولك وسجّل الوزن والعدات والمجموعات، وارجع لسجلّك وقت التمرين.",
        steps: [
          "رتّب أيام التمرين والتمارين المناسبة لك.",
          "سجّل مجموعاتك والأوزان والعدات أثناء الجلسة.",
          "راجع سجل التمرين وشوف كيف تغيّر أداؤك.",
        ],
      },
      en: {
        title: "Training",
        headline: "See what changes between sessions.",
        description:
          "Build your routine, log your weights, reps, and sets, and revisit your workout history.",
        steps: [
          "Set up your training days and exercises.",
          "Track weights, reps, and sets during your session.",
          "Review your workout history to see how your performance changes.",
        ],
      },
    },
  },
  {
    id: "ai",
    parentId: "trunk",
    route: "features/ai",
    guide: "note-chat-start",
    childNodes: ["ask", "review", "confirm"],
    geometry: { join: [514, 474], bend: [731, 386], anchor: [886, 336] },
    text: {
      ar: {
        title: "أثر شات",
        headline: "اسأل أثر بطريقتك.",
        description:
          "صف وجبة أو اسأل عن تمرين. راجع اقتراحات أثر وعدّلها قبل اعتمادها.",
        steps: [
          "افتح أثر شات واكتب سؤالك.",
          "أضف الكمية أو التفاصيل اللي تفرق في التقدير.",
          "راجع النتيجة قبل حفظها أو إضافتها.",
        ],
      },
      en: {
        title: "Athar AI",
        headline: "Ask Athar in your own words.",
        description:
          "Describe a meal or ask about an exercise. Review and adjust Athar’s suggestions before using them.",
        steps: [
          "Open Athar Chat and write your question.",
          "Include the amount or other details that affect the estimate.",
          "Review the result before saving or adding it.",
        ],
      },
    },
  },
  {
    id: "progress",
    parentId: "trunk",
    route: "features/progress",
    guide: "guide-progress",
    childNodes: ["measurements", "trends", "sessions"],
    image: "progress.webp",
    geometry: { join: [492, 526], bend: [305, 401], anchor: [149, 362] },
    text: {
      ar: {
        title: "التقدّم",
        headline: "شوف حصيلة خطواتك.",
        description:
          "ارجع لسجل وزنك وقياساتك وتمارينك عشان تلاحظ التغيّر على مدى أطول.",
        steps: [
          "أضف القياسات اللي تهمّك.",
          "ارجع لصفحة التقدّم لمراجعة تغيّرها.",
          "راجع جلساتك السابقة لمقارنة الأداء.",
        ],
      },
      en: {
        title: "Progress",
        headline: "See how far you’ve come.",
        description:
          "Revisit your weight, measurements, and workout history to spot changes over time.",
        steps: [
          "Log the measurements that matter to you.",
          "Open Progress to review changes over time.",
          "Use your session history to compare your performance.",
        ],
      },
    },
  },
  {
    id: "business",
    parentId: "trunk",
    route: "business",
    childNodes: ["locations", "reporting"],
    geometry: { join: [504, 570], bend: [678, 518], anchor: [820, 504] },
    text: {
      ar: {
        title: "أثر للأعمال",
        headline: "رؤية لأثر داخل المنشآت الرياضية.",
        description:
          "نتصوّر أدوات للأندية والمنشآت الرياضية تربط الفروع وتجمع مؤشرات التشغيل.",
        steps: [
          "إدارة الفروع في مساحة موحّدة.",
          "ملخّصات تشغيلية على مستوى المنشأة.",
        ],
      },
      en: {
        title: "Athar Business",
        headline: "A vision for fitness organizations.",
        description:
          "We envision tools that connect gym locations and give organizations a shared view of their operations.",
        steps: [
          "Manage locations in one workspace.",
          "Review operational summaries across the organization.",
        ],
      },
    },
  },
];
