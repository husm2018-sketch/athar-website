import type { NodeId } from "./treeNodes";
import type { Language } from "../i18n/site";

export type Artwork =
  | "meal"
  | "barcode"
  | "search"
  | "label"
  | "cycling"
  | "plan"
  | "performance"
  | "fatigue"
  | "comparison"
  | "chat"
  | "import"
  | "edit"
  | "fasting"
  | "day"
  | "progress"
  | "mealprep"
  | "science"
  | "ghost"
  | "weight"
  | "steps"
  | "voice"
  | "web"
  | "walking"
  | "widget"
  | "walksim";
export type Story = {
  id: Artwork;
  text: Record<Language, { title: string; description: string; hint: string }>;
};
function story(
  id: Artwork,
  ar: [string, string, string],
  en: [string, string, string],
): Story {
  const local = ([title, description, hint]: [string, string, string]) => ({
    title,
    description,
    hint,
  });
  return { id, text: { ar: local(ar), en: local(en) } };
}

export const featureStories: Record<NodeId, readonly Story[]> = {
  nutrition: [
    story(
      "meal",
      [
        "صوّر وجبتك",
        "صورة لوجبتك، وأثر يقدّر السعرات والماكروز بالذكاء الاصطناعي. راجع المكوّنات والكمية، وعدّلها قبل ما تسجّلها.",
        "قرّب الماوس وشوف كيف تتوزّع المكوّنات.",
      ],
      [
        "Meal photo",
        "Take a photo and Athar estimates calories and macros with AI. Review the ingredients and portion, then adjust before logging.",
        "Hover over the plate to explore the ingredients.",
      ],
    ),
    story(
      "barcode",
      [
        "امسح الباركود",
        "امسح باركود المنتج للوصول إلى معلوماته الغذائية، وحدّد الكمية اللي أكلتها عشان تضيفها ليومك. وإذا ما لقيت المنتج، تقدر تضيفه أو تقترح تصحيح، وتتابع اعتماد مساهماتك.",
        "من المنتج إلى سجلّك.",
      ],
      [
        "Scan a barcode",
        "Scan a product barcode to find its nutrition information, then choose the amount you ate and add it to your day. If a product is missing, add it or suggest a correction and follow your contributions’ review.",
        "From the product to your food log.",
      ],
    ),
    story(
      "search",
      [
        "ابحث بذكاء",
        "اكتب اسم منتج أو وجبة. البحث الذكي يساعدك تحصل على معلوماتها الغذائية، وتراجع النتيجة والكمية قبل التسجيل.",
        "جرّب تبدّل بين وجبة ومنتج.",
      ],
      [
        "Smart search",
        "Search for a product or meal. AI helps find its nutrition information so you can review the result and portion before logging.",
        "Switch between a meal and a product.",
      ],
    ),
    story(
      "label",
      [
        "صوّر الملصق",
        "وجّه الكاميرا للملصق الغذائي. أثر يقرأ القيم بالذكاء الاصطناعي ويساعدك تحوّلها لتسجيل واضح للسعرات والماكروز.",
        "المعلومات المكتوبة تصير أسهل للتسجيل.",
      ],
      [
        "Nutrition label",
        "Photograph the nutrition label. Athar reads its values with AI and helps turn them into a calorie and macro entry.",
        "Turn the printed values into a food entry.",
      ],
    ),
    story(
      "cycling",
      [
        "كالوري سايكل",
        "هدفك على مستوى الأسبوع، للسعرات والماكروز. تقدر تزيد في يوم وتوازنها بأيام ثانية، وتعرف كم باقي عشان تكمل الأسبوع على هدفك.",
        "حرّك المؤشر. توزيع الأيام يتغيّر والمجموع ثابت.",
      ],
      [
        "Calorie cycling",
        "Work with a weekly calorie and macro budget. Eat more on one day and balance it across the others, with the remaining budget in view.",
        "Move the slider. Daily amounts change; the total stays fixed.",
      ],
    ),
    story(
      "mealprep",
      [
        "جهّز وجباتك",
        "اطبخ كمية كبيرة مرة وحدة وقسّمها على وجبات جاهزة. أثر يحسب السعرات والماكروز لكل وجبة، وكل ما سجّلت وحدة ينقص المتبقي. وإذا خلصت، تقدر تعيد تعبئتها أو تعيد تقسيم الكمية المتبقية.",
        "غيّر عدد الوجبات وسجّل وحدة.",
      ],
      [
        "Meal prep",
        "Batch cook once and divide it into ready-to-eat portions. Athar works out the calories and macros per portion, counts down as you log them, and lets you refill or repartition what’s left.",
        "Change the portion count and log one.",
      ],
    ),
  ],
  training: [
    story(
      "plan",
      [
        "جدول على مقاسك",
        "رتّب أيامك وأضف تمارينك والمجموعات، أو أضف تمرين مخصص. وقت التمرين، سجّل الوزن والعدات عشان يكون عندك سجل ترجع له، وأرشف الخطة القديمة بدون ما تضيع سجلاتها.",
        "كل جلسة تضيف خطوة.",
      ],
      [
        "Your own routine",
        "Build your training days, exercises, and sets, or add a custom exercise. Log the weight and reps during your workout to keep a record you can revisit, and archive an old plan without losing its history.",
        "Every session adds another step.",
      ],
    ),
    story(
      "performance",
      [
        "أرقامك تتحرّك",
        "تابع تطوّرك بالوزن أو العدات أو الفوليوم. تقدر تراجع أداء تمرين محدد أو يوم كامل وتشوف الفرق مع الوقت.",
        "بدّل المقياس وشوف كيف يتغيّر الرسم.",
      ],
      [
        "See your performance",
        "Track weight, reps, or training volume. Review an individual exercise or a whole training day to see how your performance changes.",
        "Switch the metric to change the chart.",
      ],
    ),
    story(
      "fatigue",
      [
        "من مجموعة للثانية",
        "أثر يوضّح نسبة هبوط الأداء بين المجموعة الأولى واللي بعدها. مؤشر يساعدك تراجع الوزن وحجم التمرين وتلاحظ المجموعات قليلة العائد، مع مراعاة الراحة والتكنيك.",
        "قارن العدات بين المجموعات.",
      ],
      [
        "Between sets",
        "See the performance drop from your first set to later sets. Use it to review load and training volume, alongside your rest and technique, and spot potentially low-value sets.",
        "Compare reps across the sets.",
      ],
    ),
    story(
      "comparison",
      [
        "قارن بالطريقة اللي تناسبك",
        "تمرّنت بنش في يوم ١ ويوم ٣؟ اختر التتبّع حسب التمرين عشان تقارن بآخر بنش حتى لو كان بيوم مختلف، أو حسب اليوم عشان تقارن بآخر مرة لعبت فيها يوم ٣.",
        "بدّل بين «حسب التمرين» و«حسب اليوم».",
      ],
      [
        "Choose your comparison",
        "Bench press on day 1 and day 3? Track by exercise to see your latest bench session across days, or by day to compare with the last time you trained day 3.",
        "Switch between exercise history and training-day history.",
      ],
    ),
    story(
      "science",
      [
        "خطة علمية",
        "حدّد كم يوم تقدر تلتزم فيه بالأسبوع واختر مستواك، وأثر يجهّز لك خطة مبنية على مبادئ واضحة: تمرين العضلة مرتين بالأسبوع، ومن ١٠ إلى ٢٠ مجموعة صعبة لكل عضلة أسبوعيًا.",
        "اختر عدد الأيام والمستوى.",
      ],
      [
        "Scientific plan",
        "Choose how many days a week you can commit to and your experience level. Athar sets up a plan around clear principles: each muscle twice a week, and 10–20 hard sets per muscle each week.",
        "Pick your training days and level.",
      ],
    ),
    story(
      "ghost",
      [
        "جلستك السابقة قدامك",
        "وأنت تسجّل المجموعة، يظهر لك أعلى وزن وأفضل مجموعة من الجلسة السابقة. تعرف وش تحتاج عشان تتجاوزها، وتشوف الفرق مباشرة.",
        "غيّر الوزن أو العدات وقارن.",
      ],
      [
        "Last session, in view",
        "While you log a set, your top weight and best set from the previous session stay in view, so you know what it takes to beat them and see the difference right away.",
        "Adjust weight or reps and compare.",
      ],
    ),
  ],
  ai: [
    story(
      "chat",
      [
        "كل الطرق في محادثة",
        "اسأل عن وجبة أو منتج مباشرة، أو أرفق صورة وجبة أو ملصق أو باركود. أثر يوجّه طلبك للطريقة المناسبة ويعرض النتيجة عشان تراجعها.",
        "اختر نوع المرفق وشوف مثال الطلب.",
      ],
      [
        "Every method, one chat",
        "Ask about a meal or product, or attach a meal photo, nutrition label, or barcode. Athar uses the right tool and presents the result for your review.",
        "Choose an attachment to see an example request.",
      ],
    ),
    story(
      "import",
      [
        "جدولك يصير خطة",
        "عندك جدول بصورة أو ملف Excel أو PDF؟ ارفعه في أثر شات، وخله يحوّله لخطة جديدة تراجعها وتستخدمها داخل التطبيق.",
        "اختَر صيغة الجدول.",
      ],
      [
        "Turn your file into a plan",
        "Upload a workout image, Excel file, or PDF in Athar Chat. Turn it into a new plan that you can review and use in the app.",
        "Choose the format of your workout plan.",
      ],
    ),
    story(
      "edit",
      [
        "عدّلها بالكلام",
        "اطلب من أثر شات يعدّل جدولك. وضّح الأيام أو التمارين اللي تبي تغيّرها، وراجع التعديل المقترح قبل اعتماده.",
        "المثال يوضّح فكرة التعديل.",
      ],
      [
        "Adjust it in conversation",
        "Ask Athar Chat to edit your routine. Explain which days or exercises you want to change, then review the proposed update.",
        "An example of editing a plan.",
      ],
    ),
    story(
      "voice",
      [
        "المساعد الصوتي",
        "تكلّم براحتك وأثر يفهمك: أضف وجبة، أو صحّح كمية، أو سجّل مجموعة تمرين بصوتك. يعرض لك اللي فهمه عشان تراجعه قبل الحفظ.",
        "اختر مثال واضغط المايك.",
      ],
      [
        "Voice assistant",
        "Just speak: add a meal, correct a portion, or log a workout set with your voice. Athar shows what it understood so you can review it before saving.",
        "Pick an example and tap the mic.",
      ],
    ),
    story(
      "web",
      [
        "البحث في الويب",
        "أثر شات يقدر يبحث في الويب عن منتج أو معلومة غذائية، ويقارن بين المنتجات، ويعرض لك المصادر اللي اعتمد عليها.",
        "بدّل المقارنة وافتح المصادر.",
      ],
      [
        "Web search",
        "Athar Chat can search the web for a product or nutrition fact, compare products side by side, and show the sources it used.",
        "Switch the comparison and open the sources.",
      ],
    ),
  ],
  progress: [
    story(
      "progress",
      [
        "شوف أثر الاستمرار",
        "ارجع لسجل وزنك وقياساتك وأدائك في التمارين، وسجل تغذيتك أسبوع بأسبوع. الأرقام عبر الوقت تساعدك تشوف التغيّر وتفهم رحلتك بشكل أوضح.",
        "صورة أوسع لتقدّمك.",
      ],
      [
        "See your consistency",
        "Revisit your weight, measurements, workout performance, and your nutrition history week by week. Your history makes it easier to see changes and understand your progress over time.",
        "A broader view of your progress.",
      ],
    ),
    story(
      "weight",
      [
        "متتبع الوزن",
        "سجّل وزنك وشوف الفرق عن وزنك الابتدائي. حدّد وزنك المستهدف، وأثر يوضّح إذا كان تركيزك على النزول أو الزيادة أو الثبات.",
        "حرّك الوزن المستهدف وسجّل وزن جديد.",
      ],
      [
        "Weight tracker",
        "Log your weight and see the change from your starting weight. Set a target, and Athar shows whether your focus is losing, gaining, or maintaining.",
        "Move the target and log a new weight.",
      ],
    ),
    story(
      "steps",
      [
        "خطواتك اليومية",
        "بعد موافقتك، يقرأ أثر عدد خطواتك فقط من Apple Health. تشوف خطوات اليوم وكم باقي على هدفك، ومتوسط خطواتك اليومي.",
        "حرّك خطوات اليوم وشوف الهدف.",
      ],
      [
        "Daily steps",
        "With your permission, Athar reads only your step count from Apple Health. See today’s steps, how many remain to your goal, and your daily average.",
        "Move today’s steps to see the goal.",
      ],
    ),
  ],
  rhythm: [
    story(
      "fasting",
      [
        "ساعات الصيام",
        "حدّد ساعات الصيام المتقطع اللي تناسب نظامك، وأثر يتابع وقتها عشان تعرف متى تكون داخل فترة الصيام.",
        "غيّر مدة المثال.",
      ],
      [
        "Fasting hours",
        "Choose the intermittent fasting hours that suit your routine. Athar tracks the timing so you can see when you are in your fasting window.",
        "Change the example duration.",
      ],
    ),
    story(
      "day",
      [
        "يومك يبدأ معك",
        "إذا تصحى ٥ العصر بسبب الشفتات، خلّ بداية يومك من هذا الوقت. وجباتك تُحسب ضمن يومك المختار، وتصفير السعرات يصير عند بدايته.",
        "حرّك الساعة وحدّد بداية يوم المثال.",
      ],
      [
        "Your day starts with you",
        "Wake up at 5 p.m. for shift work? Set that as your day start. Meals belong to your chosen day, and the calorie reset follows that boundary.",
        "Move the clock to choose the example day boundary.",
      ],
    ),
    story(
      "widget",
      [
        "ويدجت أثر",
        "دوائر التغذية على شاشتك الرئيسية، واختصارات للكاميرا والبحث، وتسجيل جولات التمرين مباشرة من الويدجت بدون ما تفتح التطبيق.",
        "غيّر حجم الويدجت وجرّب الأزرار.",
      ],
      [
        "Athar widget",
        "Nutrition rings on your Home Screen, shortcuts to the camera and search, and workout sets you can log right from the widget without opening the app.",
        "Change the widget size and try the buttons.",
      ],
    ),
  ],
  drawing: [
    story(
      "walksim",
      [
        "شوفها وهي تترسم",
        "محاكاة لمشوار على سبورة المشي: المشي يرسم شعار أثر خطوة بخطوة، والقلم يرتفع بين الخطوط عشان ما ينرسم خط بينها. المسافة والوقت يتحدّثون أول بأول.",
        "شغّل المشي وغيّر السرعة.",
      ],
      [
        "Watch it draw",
        "A simulated walk on the walking board: each step draws the Athar sprout, and the pen lifts between strokes so no line joins them. Distance and time update as you go.",
        "Play the walk and change the speed.",
      ],
    ),
    story(
      "walking",
      [
        "سبورة المشي",
        "اضغط القلم وامشِ، ومسارك يترسم على الخريطة. ارفع القلم للتنقّل بين الحروف بدون خط بينها، واحفظ صورة المسار بخلفية شفافة أو مع الخريطة.",
        "ارسم بإصبعك، وارفع القلم بين الرسمات.",
      ],
      [
        "Walking board",
        "Tap the pen and walk, and your route draws on the map. Lift the pen to move between letters without a connecting line, then save the route image with a transparent background or the map.",
        "Draw with your finger and lift the pen between strokes.",
      ],
    ),
  ],
};

export const crystalCaptions: Record<Artwork, Record<Language, string>> = {
  meal: {
    ar: "تقدير السعرات من صورة وجبتك.",
    en: "Estimate a meal from its photo.",
  },
  barcode: {
    ar: "الباركود يوصلك لمعلومات المنتج.",
    en: "Find nutrition from the barcode.",
  },
  search: {
    ar: "ابحث باسم الوجبة أو المنتج.",
    en: "Look up a meal or product.",
  },
  label: {
    ar: "أثر يقرأ القيم من صورة الملصق.",
    en: "Read nutrition from the label photo.",
  },
  cycling: {
    ar: "وزّع هدفك الأسبوعي بين الأيام.",
    en: "Spread your weekly target across days.",
  },
  plan: {
    ar: "رتّب تمارينك وسجّل مجموعاتك.",
    en: "Plan your workouts and log your sets.",
  },
  performance: {
    ar: "تابع الوزن والعدات والفوليوم.",
    en: "Track weight, reps and volume.",
  },
  fatigue: {
    ar: "قارن المجموعات بأدائك في الأولى.",
    en: "Compare later sets with your first.",
  },
  comparison: {
    ar: "اختر المقارنة حسب التمرين أو اليوم.",
    en: "Compare by exercise or by training day.",
  },
  chat: {
    ar: "اسأل أثر أو أرفق صورة في الشات.",
    en: "Ask Athar or attach an image in chat.",
  },
  import: {
    ar: "حوّل صورة أو ملف إلى خطة تمرين.",
    en: "Turn an image or file into a routine.",
  },
  edit: {
    ar: "اطلب من أثر تعديل خطتك.",
    en: "Ask Athar to edit your routine.",
  },
  progress: {
    ar: "راجع تغيّر قياساتك وأدائك مع الوقت.",
    en: "See how your measurements and workouts change.",
  },
  fasting: {
    ar: "حدّد مدة الصيام وتابع ساعاتها.",
    en: "Set and track your fasting window.",
  },
  day: {
    ar: "اختر متى تبدأ حسابات يومك.",
    en: "Choose when your daily totals reset.",
  },
  mealprep: {
    ar: "قسّم طبختك على وجبات جاهزة.",
    en: "Split one batch into ready portions.",
  },
  science: {
    ar: "خطة حسب أيامك ومستواك.",
    en: "A plan built on your days and level.",
  },
  ghost: {
    ar: "أرقام الجلسة السابقة وقت التسجيل.",
    en: "Previous-session numbers as you log.",
  },
  weight: {
    ar: "تابع وزنك مقارنة بالبداية والهدف.",
    en: "Track weight against start and target.",
  },
  steps: {
    ar: "خطوات اليوم من Apple Health.",
    en: "Today’s steps from Apple Health.",
  },
  voice: {
    ar: "أضف أو صحّح بصوتك.",
    en: "Add or correct by voice.",
  },
  web: {
    ar: "قارن المنتجات مع المصادر.",
    en: "Compare products with sources.",
  },
  walking: {
    ar: "ارسم بمشيك على الخريطة.",
    en: "Draw on the map as you walk.",
  },
  walksim: {
    ar: "محاكاة مشي يرسم شعار أثر.",
    en: "A simulated walk drawing the Athar sprout.",
  },
  widget: {
    ar: "أثر على شاشتك الرئيسية.",
    en: "Athar on your Home Screen.",
  },
};
