import type { Language } from "../i18n/site";

export type NodeId = "nutrition" | "training" | "ai" | "progress" | "rhythm" | "drawing";
type Localized = {
  title: string;
  headline: string;
  description: string;
  steps: readonly string[];
};
export type TreeNode = {
  id: NodeId;
  route: string;
  guide?: string;
  text: Record<Language, Localized>;
};

export const treeNodes: readonly TreeNode[] = [
  {
    id: "nutrition",
    route: "features/nutrition",
    guide: "guide-nutrition",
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
    route: "features/training",
    guide: "guide-workouts",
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
    route: "features/ai",
    guide: "note-chat-start",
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
    route: "features/progress",
    guide: "guide-progress",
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
    id: "rhythm",
    route: "features/rhythm",
    text: {
      ar: {
        title: "على وقتك",
        headline: "يومك يشبهك.",
        description: "بداية يوم تناسب شفتاتك، وساعات صيام تمشي مع روتينك.",
        steps: ["حدد بداية يومك.", "تابع ساعات صيامك."],
      },
      en: {
        title: "Your rhythm",
        headline: "A day that feels like you.",
        description:
          "A day boundary that fits your shifts, and fasting hours that suit your routine.",
        steps: ["Set your own day boundary.", "Follow your fasting window."],
      },
    },
  },
  {
    id: "drawing",
    route: "features/drawing",
    text: {
      ar: {
        title: "سبورة المشي",
        headline: "امشِ، وخلّ مشيك يرسم.",
        description: "اضغط القلم وامشِ، ومسارك يترسم على الخريطة كرسمة تحفظها وتشاركها.",
        steps: ["اضغط القلم وابدأ المشي.", "ارفع القلم للتنقّل بين الرسمات.", "احفظ صورة المسار."],
      },
      en: {
        title: "Walking board",
        headline: "Walk, and let your walk draw.",
        description: "Tap the pen and walk, and your route draws on the map as a picture you can save and share.",
        steps: ["Tap the pen and start walking.", "Lift the pen to move between drawings.", "Save your route image."],
      },
    },
  },
];
