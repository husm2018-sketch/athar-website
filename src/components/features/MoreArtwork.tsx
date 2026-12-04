"use client";
import { useState, type CSSProperties } from "react";
import type { Language } from "../../i18n/site";
import { TypedText } from "./TypedText";
import { VoiceArt, WalkingArt, WalkSimArt, WebArt, WidgetArt } from "./AppArtwork";

export type ExtraArtwork = "mealprep" | "science" | "ghost" | "weight" | "steps" | "voice" | "web" | "walking" | "widget" | "walksim";
export const extraArtworks: readonly ExtraArtwork[] = ["mealprep", "science", "ghost", "weight", "steps", "voice", "web", "walking", "widget", "walksim"];

type Props = { lang: Language };

function useCopy(lang: Language) {
  const ar = lang === "ar";
  return {
    ar,
    n: (value: number, digits = 0) =>
      new Intl.NumberFormat(lang, { maximumFractionDigits: digits, minimumFractionDigits: 0 }).format(value),
    label: (arabic: string, english: string) => (ar ? arabic : english),
  };
}

/* Meal prep: one batch, divided into portions that count down as you log them. */
function MealPrepArt({ lang }: Props) {
  const { n, label } = useCopy(lang);
  const batch = { kcal: 2400, protein: 180, carbs: 240, fat: 72 };
  const [portions, setPortions] = useState(4);
  const [left, setLeft] = useState(4);
  const per = (value: number) => Math.round(value / portions);
  return (
    <div className="prep-scene">
      <div className="art-stat">
        <span>{label("دجاج ورز · الكمية كاملة", "Chicken & rice · full batch")}</span>
        <strong>
          {n(per(batch.kcal))}
          <small>{label("سعرة لكل وجبة", "kcal / portion")}</small>
        </strong>
      </div>
      <div className="prep-boxes" style={{ "--count": portions } as CSSProperties}>
        {Array.from({ length: portions }, (_, i) => (
          <span key={`${portions}-${i}`} data-eaten={i >= left} />
        ))}
      </div>
      <div className="prep-macros">
        <span>{label("بروتين", "Protein")} <b>{n(per(batch.protein))}{label("غ", "g")}</b></span>
        <span>{label("كارب", "Carbs")} <b>{n(per(batch.carbs))}{label("غ", "g")}</b></span>
        <span>{label("دهون", "Fat")} <b>{n(per(batch.fat))}{label("غ", "g")}</b></span>
      </div>
      <label className="art-slider">
        {label("عدد الوجبات", "Portions")}
        <input
          type="range"
          min="2"
          max="8"
          value={portions}
          onChange={(e) => {
            setPortions(+e.target.value);
            setLeft(+e.target.value);
          }}
        />
      </label>
      <div className="art-actions">
        <span className="prep-left" aria-live="polite">
          {left > 0
            ? label(`متبقي ${n(left)} من ${n(portions)}`, `${n(left)} of ${n(portions)} left`)
            : label("خلصت الوجبات", "All portions logged")}
        </span>
        {left > 0 ? (
          <button type="button" className="art-button" onClick={() => setLeft(left - 1)}>
            {label("سجّل وجبة", "Log portion")}
          </button>
        ) : (
          <button type="button" className="art-button" onClick={() => setLeft(portions)}>
            {label("إعادة تعبئة", "Refill")}
          </button>
        )}
      </div>
    </div>
  );
}

/* Scientific plan: days per week and level shape the week and the weekly sets. */
const weekPatterns: Record<number, number[]> = {
  3: [1, 0, 1, 0, 1, 0, 0],
  4: [1, 1, 0, 1, 1, 0, 0],
  5: [1, 1, 1, 0, 1, 1, 0],
  6: [1, 1, 1, 1, 1, 1, 0],
};
function ScienceArt({ lang }: Props) {
  const { n, label } = useCopy(lang);
  const [days, setDays] = useState(4);
  const [level, setLevel] = useState(0);
  const sets = level === 0 ? 10 : 15;
  const days7 = label("ح ن ث ر خ ج س", "S M T W T F S").split(" ");
  return (
    <div className="science-scene">
      <div className="art-options" role="group" aria-label={label("أيام التمرين بالأسبوع", "Training days per week")}>
        {[3, 4, 5, 6].map((d) => (
          <button key={d} type="button" aria-pressed={days === d} onClick={() => setDays(d)}>
            {label(`${n(d)} أيام`, `${d} days`)}
          </button>
        ))}
      </div>
      <div className="science-week">
        {weekPatterns[days].map((on, i) => (
          <span key={`${days}-${i}`} data-on={Boolean(on)} style={{ "--i": i } as CSSProperties}>
            <i />
            <small>{days7[i]}</small>
          </span>
        ))}
      </div>
      <div className="science-gauge" role="group" aria-label={label(`حوالي ${n(sets)} مجموعات لكل عضلة أسبوعيًا`, `About ${sets} sets per muscle each week`)}>
        <div className="gauge-track">
          <span className="gauge-zone" />
          <span className="gauge-mark" style={{ "--at": `${(sets / 24) * 100}%` } as CSSProperties} />
        </div>
        <div className="gauge-legend">
          <span>{label("الحجم الفعّال ١٠–٢٠", "Effective 10–20")}</span>
          <b>~{n(sets)} {label("مجموعة/عضلة", "sets/muscle")}</b>
        </div>
      </div>
      <div className="art-options" role="group" aria-label={label("المستوى", "Experience level")}>
        {[label("مبتدئ", "Beginner"), label("متوسط/متقدم", "Intermediate/Advanced")].map((item, i) => (
          <button key={item} type="button" aria-pressed={level === i} onClick={() => setLevel(i)}>
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

/* Ghost metrics: the previous session sits beside the set you are logging. */
function GhostArt({ lang }: Props) {
  const { n, label } = useCopy(lang);
  const previous = { weight: 60, reps: 8 };
  const [weight, setWeight] = useState(60);
  const [reps, setReps] = useState(8);
  const delta = weight * reps - previous.weight * previous.reps;
  const trend = delta > 0 ? "up" : delta < 0 ? "down" : "even";
  const stepper = (value: string, onMinus: () => void, onPlus: () => void, name: string) => (
    <div className="ghost-stepper">
      <button type="button" onClick={onMinus} aria-label={label(`أنقص ${name}`, `Decrease ${name}`)}>−</button>
      <strong>{value}</strong>
      <button type="button" onClick={onPlus} aria-label={label(`زِد ${name}`, `Increase ${name}`)}>+</button>
    </div>
  );
  return (
    <div className="ghost-scene">
      <div className="ghost-previous">
        <small>{label("آخر جلسة · بنش بريس", "Last session · Bench press")}</small>
        <span>
          {label("أعلى وزن", "Top weight")} <b>{n(previous.weight)} {label("كجم", "kg")}</b>
        </span>
        <span>
          {label("أفضل مجموعة", "Best set")} <b>{n(previous.weight)} × {n(previous.reps)}</b>
        </span>
      </div>
      <div className="ghost-now">
        <div>
          <small>{label("الوزن", "Weight")}</small>
          {stepper(`${n(weight, 1)}`, () => setWeight(Math.max(20, weight - 2.5)), () => setWeight(weight + 2.5), label("الوزن", "weight"))}
        </div>
        <div>
          <small>{label("العدات", "Reps")}</small>
          {stepper(`${n(reps)}`, () => setReps(Math.max(1, reps - 1)), () => setReps(Math.min(20, reps + 1)), label("العدات", "reps"))}
        </div>
      </div>
      <div className="ghost-delta" data-trend={trend} aria-live="polite">
        <span className="ghost-arrow">{trend === "up" ? "↑" : trend === "down" ? "↓" : "="}</span>
        {trend === "even"
          ? label("نفس فوليوم الجلسة السابقة", "Same volume as last session")
          : label(
              `${delta > 0 ? "أعلى" : "أقل"} بـ ${n(Math.abs(delta), 1)} كجم فوليوم من الجلسة السابقة`,
              `${delta > 0 ? "+" : "−"}${n(Math.abs(delta), 1)} kg volume vs previous session`,
            )}
      </div>
    </div>
  );
}

/* Weight tracker: change from start, and a target that names your focus. */
function WeightArt({ lang }: Props) {
  const { n, label } = useCopy(lang);
  const start = 82;
  const [logs, setLogs] = useState([82, 81.6, 81.1, 80.8, 80.2]);
  const [target, setTarget] = useState(76);
  const current = logs.at(-1)!;
  const change = current - start;
  const focus = target < current ? "cut" : target > current ? "bulk" : "maintain";
  const all = [...logs, target];
  const min = Math.min(...all) - 0.6, max = Math.max(...all) + 0.6;
  const y = (v: number) => 92 - ((v - min) / (max - min)) * 80;
  const x = (i: number) => 14 + i * (272 / 7);
  const next = () => {
    const step = focus === "cut" ? -0.4 : focus === "bulk" ? 0.4 : 0;
    const value = Math.round((current + step + (logs.length % 2 ? 0.1 : -0.1)) * 10) / 10;
    setLogs((logs.length >= 8 ? logs.slice(1) : logs).concat(value));
  };
  return (
    <div className="weight-scene">
      <div className="art-stat">
        <span>
          {label("الوزن الحالي", "Current weight")}
          <em className="weight-change" data-sign={change <= 0 ? "down" : "up"}>
            {change === 0
              ? label("نفس وزن البداية", "Same as start")
              : label(
                  `${change < 0 ? "أقل" : "أعلى"} بـ ${n(Math.abs(change), 1)} كجم من البداية`,
                  `${change > 0 ? "+" : "−"}${n(Math.abs(change), 1)} kg from start`,
                )}
          </em>
        </span>
        <strong>
          {n(current, 1)}
          <small>{label("كجم", "kg")}</small>
        </strong>
      </div>
      <svg viewBox="0 0 300 104" role="img" aria-label={label("مثال على سجل الوزن", "Example weight history")}>
        <path className="plot-grid" d="M10 22H290M10 57H290M10 92H290" />
        <line className="weight-target" x1="10" x2="290" y1={y(target)} y2={y(target)} />
        <polyline className="weight-line" points={logs.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
        {logs.map((v, i) => (
          <circle key={`${i}-${v}`} cx={x(i)} cy={y(v)} r={i === logs.length - 1 ? 5 : 3.2} />
        ))}
      </svg>
      <label className="art-slider">
        {label(`المستهدف ${n(target)} كجم`, `Target ${n(target)} kg`)}
        <input type="range" min="70" max="92" value={target} onChange={(e) => setTarget(+e.target.value)} />
      </label>
      <div className="art-actions">
        <span className="weight-focus" aria-live="polite">
          {focus === "cut"
            ? label("الوزن المستهدف أقل من الحالي. التركيز على حرق الدهون.", "Target is below your current weight. Focus on fat loss.")
            : focus === "bulk"
              ? label("الوزن المستهدف أعلى من الحالي. التركيز على بناء العضلات.", "Target is above your current weight. Focus on muscle gain.")
              : label("الوزن المستهدف يساوي الحالي. التركيز على الثبات.", "Target equals your current weight. Focus on consistency.")}
        </span>
        <button type="button" className="art-button" onClick={next}>
          {label("سجّل الوزن", "Log weight")}
        </button>
      </div>
    </div>
  );
}

/* Daily steps: read-only step count, the goal ring and the weekly average. */
function StepsArt({ lang }: Props) {
  const { n, label } = useCopy(lang);
  const goal = 10000;
  const [today, setToday] = useState(6400);
  const week = [7200, 9800, 5400, 11200, 8300, 6900, today];
  const average = Math.round(week.reduce((a, b) => a + b, 0) / week.length);
  const ratio = Math.min(1, today / goal);
  const reached = today >= goal;
  return (
    <div className="steps-scene">
      <div className="steps-main">
        <div className="steps-ring" data-reached={reached} style={{ "--p": ratio } as CSSProperties}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="ring-track" cx="60" cy="60" r="50" />
            <circle className="ring-fill" cx="60" cy="60" r="50" pathLength="1" />
          </svg>
          <div>
            <strong>{n(today)}</strong>
            <small>{label("خطوة اليوم", "steps today")}</small>
          </div>
        </div>
        <div className="steps-side">
          <span aria-live="polite">
            {reached
              ? label("وصلت هدفك اليوم ✧", "Goal reached today ✧")
              : label(`متبقي ${n(goal - today)} خطوة`, `${n(goal - today)} steps to go`)}
          </span>
          <div className="steps-week">
            {week.map((v, i) => (
              <i key={i} data-today={i === 6} style={{ height: `${Math.max(6, (v / 12000) * 54)}px` }} />
            ))}
          </div>
          <small>
            {label("متوسط الخطوات يوميًا", "Daily average")} <b>{n(average)}</b>
          </small>
        </div>
      </div>
      <label className="art-slider">
        {label("خطوات اليوم", "Today's steps")}
        <input type="range" min="0" max="12000" step="200" value={today} onChange={(e) => setToday(+e.target.value)} />
      </label>
      <p className="steps-note">
        <TypedText text={label("قراءة الخطوات فقط من Apple Health بعد موافقتك.", "Reads only your step count from Apple Health, with your permission.")} />
      </p>
    </div>
  );
}

export function ExtraArt({ kind, lang }: { kind: ExtraArtwork; lang: Language }) {
  if (kind === "mealprep") return <MealPrepArt lang={lang} />;
  if (kind === "science") return <ScienceArt lang={lang} />;
  if (kind === "ghost") return <GhostArt lang={lang} />;
  if (kind === "weight") return <WeightArt lang={lang} />;
  if (kind === "voice") return <VoiceArt lang={lang} />;
  if (kind === "web") return <WebArt lang={lang} />;
  if (kind === "walking") return <WalkingArt lang={lang} />;
  if (kind === "widget") return <WidgetArt lang={lang} />;
  if (kind === "walksim") return <WalkSimArt lang={lang} />;
  return <StepsArt lang={lang} />;
}

export const extraWhispers: Record<ExtraArtwork, Record<Language, string>> = {
  mealprep: { ar: "طبخة وحدة، ووجبات جاهزة طول الأسبوع.", en: "Cook once, eat well all week." },
  science: { ar: "خطة على قد التزامك ومستواك.", en: "A plan that fits your time and level." },
  ghost: { ar: "جلستك السابقة قدامك وأنت تسجّل.", en: "Your last session, right beside this one." },
  weight: { ar: "كل وزن تسجّله يوضّح الاتجاه.", en: "Every log makes the trend clearer." },
  steps: { ar: "خطواتك من Apple Health، قراءة فقط.", en: "Your steps from Apple Health, read-only." },
  voice: { ar: "قلها بصوتك، وراجعها قبل الحفظ.", en: "Say it, then review before saving." },
  web: { ar: "إجابة معها مصادرها.", en: "Answers that show their sources." },
  walking: { ar: "مشيك يصير رسمة.", en: "Your walk becomes a drawing." },
  widget: { ar: "يومك من الشاشة الرئيسية.", en: "Your day, right on the Home Screen." },
  walksim: { ar: "كل خطوة ترسم جزء.", en: "Every step draws a little more." },
};
