"use client";
import { useState } from "react";
import type { Artwork } from "../../data/featureStories";
import type { Language } from "../../i18n/site";
import { TypedText } from "./TypedText";
import { ExtraArt, extraArtworks, extraWhispers, type ExtraArtwork } from "./MoreArtwork";

export function FeatureArtwork({
  kind,
  lang,
}: {
  kind: Artwork;
  lang: Language;
}) {
  const ar = lang === "ar";
  const [choice, setChoice] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [amount, setAmount] = useState(
    kind === "day" ? 17 : kind === "fasting" ? 16 : 0,
  );
  const n = (value: number) => new Intl.NumberFormat(lang).format(value);
  const label = (arabic: string, english: string) => (ar ? arabic : english);
  function options(items: string[]) {
    return (
      <div
        className="art-options"
        role="group"
        aria-label={label("خيارات المثال", "Example options")}
      >
        {items.map((item, index) => (
          <button
            key={item}
            type="button"
            aria-pressed={choice === index}
            onClick={() => setChoice(index)}
          >
            {item}
          </button>
        ))}
      </div>
    );
  }
  let art;
  const extra = (extraArtworks as readonly string[]).includes(kind) ? (kind as ExtraArtwork) : null;
  if (extra) {
    art = <ExtraArt kind={extra} lang={lang} />;
  } else if (kind === "meal") {
    art = (
      <div
        className="plate-scene"
        tabIndex={0}
        aria-label={label(
          "رسم توضيحي لوجبة وعناصرها",
          "Illustration of a meal and its ingredients",
        )}
      >
        <div className="plate">
          <div className="rice" />
          <div className="protein" />
          <div className="greens" />
          <div className="tomato" />
          <div className="tomato second" />
        </div>
        <span className="ingredient protein-tag">
          {label("بروتين", "Protein")}
        </span>
        <span className="ingredient carb-tag">{label("كارب", "Carbs")}</span>
        <span className="ingredient fat-tag">{label("دهون", "Fat")}</span>
        <span className="scan-corner" />
        <span className="plate-spark">✧</span>
      </div>
    );
  } else if (kind === "barcode" || kind === "label" || kind === "search") {
    art = (
      <div className="scan-scene">
        {kind === "search" &&
          options([label("وجبة", "Meal"), label("منتج", "Product")])}
        <div className="product-object">
          <span className="product-mark">أثر</span>
          <span className="product-name">
            {choice === 1
              ? label("زبادي", "Yogurt")
              : label("غذاء يومك", "Daily fuel")}
          </span>
          {kind === "barcode" ? (
            <div className="barcode-lines" />
          ) : (
            <div className="label-lines">
              {[
                label("السعرات", "Calories"),
                label("البروتين", "Protein"),
                label("الكارب", "Carbs"),
              ].map((v, i) => (
                <span key={v}>
                  {v}
                  <b>{n([180, 12, 22][i])}</b>
                </span>
              ))}
            </div>
          )}
          <div className="scan-beam" />
        </div>
        <div className="scan-result">
          <span className="mini-spark">✧</span>
          <TypedText
            key={choice}
            text={
              kind === "search"
                ? choice === 1
                  ? label("ابحث عن منتجك بالاسم", "Find your product by name")
                  : label("اكتب اسم وجبتك", "Search for your meal")
                : label(
                    "راجع القيم وحدّد الكمية",
                    "Review the values and choose your portion",
                  )
            }
          />
        </div>
      </div>
    );
  } else if (kind === "cycling") {
    const values = [2000 + amount, 2000, 2000, 2000, 2000, 2000, 2000 - amount];
    art = (
      <div className="cycling-scene">
        <div className="art-stat">
          <span>{label("ميزانية الأسبوع", "Weekly budget")}</span>
          <strong>
            {n(14000)}
            <small>{label("سعرة", "kcal")}</small>
          </strong>
        </div>
        <div className="week-bars">
          {values.map((value, i) => (
            <div key={i}>
              <b>{n(value)}</b>
              <span style={{ height: `${value / 25}px` }} />
              <small>{n(i + 1)}</small>
            </div>
          ))}
        </div>
        <label className="art-slider">
          {label("زيادة اليوم الأول", "Extra on day one")}
          <input
            type="range"
            min="0"
            max="600"
            step="100"
            value={amount}
            onChange={(e) => setAmount(+e.target.value)}
          />
        </label>
        <div className="macro-dots">
          <span>{label("بروتين", "Protein")}</span>
          <span>{label("كارب", "Carbs")}</span>
          <span>{label("دهون", "Fat")}</span>
        </div>
      </div>
    );
  } else if (kind === "performance" || kind === "progress") {
    const series = [
      [40, 42, 41, 46, 49, 52],
      [8, 9, 9, 10, 11, 12],
      [960, 1000, 980, 1120, 1200, 1260],
    ];
    const values = series[choice];
    const min = Math.min(...values),
      max = Math.max(...values);
    art = (
      <div className="performance-scene">
        {options([
          label("الوزن", "Weight"),
          label("العدات", "Reps"),
          label("الفوليوم", "Volume"),
        ])}
        <div className="art-stat">
          <strong>
            {n(values.at(-1)!)}
            <small>
              {choice === 0
                ? label("كجم", "kg")
                : choice === 1
                  ? label("عدة", "reps")
                  : label("كجم × عدات", "kg × reps")}
            </small>
          </strong>
        </div>
        <svg
          viewBox="0 0 300 120"
          role="img"
          aria-label={label(
            "مثال على تغيّر الأداء خلال ست جلسات",
            "Example performance across six sessions",
          )}
        >
          <path className="plot-grid" d="M10 30H290M10 70H290M10 110H290" />
          <polyline
            key={choice}
            pathLength="1"
            className="plot-line"
            points={values
              .map(
                (v, i) =>
                  `${15 + i * 54},${105 - ((v - min) / (max - min)) * 85}`,
              )
              .join(" ")}
          />
          {values.map((v, i) => (
            <circle
              key={i}
              cx={15 + i * 54}
              cy={105 - ((v - min) / (max - min)) * 85}
              r="4"
            />
          ))}
        </svg>
      </div>
    );
  } else if (kind === "comparison") {
    art = (
      <div className="comparison-scene">
        {options([
          label("حسب التمرين", "By exercise"),
          label("حسب اليوم", "By day"),
        ])}
        <div className="comparison-now">
          <small>{label("اليوم ٣ · بنش بريس", "Day 3 · Bench press")}</small>
          <strong>
            {n(60)} <small>{label("كجم", "kg")}</small>
          </strong>
        </div>
        <div className="history-thread" />
        <div className="comparison-last" key={choice}>
          <TypedText
            text={
              choice === 0
                ? label("آخر بنش · يوم ١", "Latest bench · Day 1")
                : label("آخر جلسة ليوم ٣", "Previous Day 3 session")
            }
          />
          <strong>
            {n(choice === 0 ? 57.5 : 55)} <small>{label("كجم", "kg")}</small>
          </strong>
        </div>
      </div>
    );
  } else if (kind === "fatigue") {
    art = (
      <div className="fatigue-scene">
        <div className="art-stat">
          <span>{label("العدات لكل مجموعة", "Reps per set")}</span>
        </div>
        <div className="set-columns">
          {[10, 8, 6].map((v, i) => (
            <div key={v}>
              <strong>{n(v)}</strong>
              <i style={{ height: v * 9 }} />
              <small>
                {label("مجموعة", "Set")} {n(i + 1)}
              </small>
            </div>
          ))}
        </div>
        <div className="drop-note">
          {label(
            "هبوط ٢٠٪ ثم ٤٠٪ عن أول مجموعة",
            "20% then 40% below the first set",
          )}
        </div>
      </div>
    );
  } else if (kind === "fasting" || kind === "day") {
    art = (
      <div className="clock-scene">
        <div
          className="clock-face"
          style={{ "--hand": `${amount * 15}deg` } as React.CSSProperties}
        >
          <div className="clock-ticks" />
          <span className="clock-hand" />
          <div className="clock-value">
            <strong>
              {n(amount)}
              {kind === "day" ? ":00" : ""}
            </strong>
            <small>
              {kind === "day"
                ? label("بداية اليوم", "Day start")
                : label("ساعة صيام", "fasting hours")}
            </small>
          </div>
        </div>
        <label className="art-slider">
          {kind === "day"
            ? label("متى يبدأ يومك؟", "When does your day start?")
            : label("مدة الصيام", "Fasting duration")}
          <input
            type="range"
            min={kind === "day" ? 0 : 12}
            max={kind === "day" ? 23 : 20}
            value={amount}
            onChange={(e) => setAmount(+e.target.value)}
          />
        </label>
      </div>
    );
  } else if (kind === "chat") {
    const prompts = ar
      ? [
          "هذي وجبتي، ساعدني أحسبها.",
          "اقرأ لي الملصق الغذائي.",
          "ابحث عن هذا الباركود.",
          "احسب لي وجبة رز ودجاج.",
        ]
      : [
          "Help me estimate this meal.",
          "Read this nutrition label.",
          "Look up this barcode.",
          "Estimate my chicken and rice.",
        ];
    art = (
      <div className="conversation-art">
        {options([
          label("وجبة", "Meal"),
          label("ملصق", "Label"),
          label("باركود", "Barcode"),
          label("بحث", "Search"),
        ])}
        <div className="message user-message" key={choice}>
          <TypedText text={prompts[choice]} />
        </div>
        <div className="message assistant-message">
          <span className="mini-spark">✧</span>
          <TypedText
            key={choice}
            text={label(
              "خلّنا نراجع الكمية والقيم قبل التسجيل.",
              "Let’s review the portion and values before logging.",
            )}
          />
        </div>
        <div className="composer">
          <span>+</span>
          <span>{label("اسأل أثر…", "Ask Athar…")}</span>
          <b>↑</b>
        </div>
      </div>
    );
  } else {
    art = (
      <div className="plan-scene">
        {kind === "import" ? (
          options(["PDF", "Excel", label("صورة", "Image")])
        ) : (
          <span className="plan-request">
            {kind === "edit"
              ? label("خلّ الجدول ٣ أيام", "Make my routine 3 days")
              : label("أسبوعك، بطريقتك", "Your week, your way")}
          </span>
        )}
        {kind === "import" && (
          <div className="file-token" key={choice}>
            {["PDF", "XLS", label("صورة", "IMG")][choice]}
            <span>↘</span>
          </div>
        )}
        <div className="plan-sheet">
          {[
            label("يوم ١ · الجزء العلوي", "Day 1 · Upper body"),
            label("يوم ٢ · الجزء السفلي", "Day 2 · Lower body"),
            label("يوم ٣ · تمرين كامل", "Day 3 · Full body"),
          ].map((v, i) => (
            <div key={v}>
              <span className="plan-dot" />
              <span>{v}</span>
              <b>{n([5, 4, 5][i])}</b>
            </div>
          ))}
        </div>
      </div>
    );
  }
  return (
    <figure
      className={`feature-art art-${kind}`}
      tabIndex={0}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setHovered(false);
      }}
    >
      {hovered && (
        <div className="art-whisper" aria-hidden="true">
          <TypedText
            text={
              extra
                ? extraWhispers[extra][lang]
                : kind === "meal"
                ? label(
                    "وجبتك تتوزّع إلى سعرات وبروتين وكارب ودهون.",
                    "Your meal, broken down into calories and macros.",
                  )
                : kind === "cycling"
                  ? label(
                      "توازن الأيام هو اللي يصنع مجموع الأسبوع.",
                      "Different days. One balanced weekly total.",
                    )
                  : kind === "comparison"
                    ? label(
                        "اختَر المرجع اللي تبي تقارن عليه.",
                        "Choose the session you want to compare with.",
                      )
                    : kind === "day"
                      ? label(
                          "بداية يومك على توقيت حياتك.",
                          "Your day boundary follows your routine.",
                        )
                      : kind === "fasting"
                        ? label(
                            "شوف ساعات الصيام اللي اخترتها.",
                            "See the fasting hours you have chosen.",
                          )
                        : kind === "import"
                          ? label(
                              "من ملف إلى خطة قابلة للمراجعة.",
                              "From a file to a plan you can review.",
                            )
                          : kind === "fatigue"
                            ? label(
                                "كل مجموعة تضيف معلومة عن أدائك.",
                                "Each set tells you more about your performance.",
                              )
                            : kind === "chat"
                              ? label(
                                  "صورة أو سؤال، وأثر يكمل معك.",
                                  "Start with a photo or a question.",
                                )
                              : label(
                                  "استكشف الفكرة وجرّب الخيارات.",
                                  "Explore the idea and try the controls.",
                                )
            }
          />
        </div>
      )}
      <div className="art-stage">{art}</div>
      <figcaption>
        {label("رسم توضيحي للمفهوم", "Illustrative concept")}
      </figcaption>
    </figure>
  );
}
