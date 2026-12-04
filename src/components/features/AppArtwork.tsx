"use client";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Language } from "../../i18n/site";
import { TypedText } from "./TypedText";

type Props = { lang: Language };

function useCopy(lang: Language) {
  const ar = lang === "ar";
  return {
    ar,
    n: (value: number) => new Intl.NumberFormat(lang).format(value),
    label: (arabic: string, english: string) => (ar ? arabic : english),
  };
}

function Options({ items, value, onChange, name }: { items: string[]; value: number; onChange: (i: number) => void; name: string }) {
  return (
    <div className="art-options" role="group" aria-label={name}>
      {items.map((item, i) => (
        <button key={item} type="button" aria-pressed={value === i} onClick={() => onChange(i)}>
          {item}
        </button>
      ))}
    </div>
  );
}

/* Voice assistant: speak, see what Athar understood, review before saving. */
export function VoiceArt({ lang }: Props) {
  const { label } = useCopy(lang);
  const [example, setExample] = useState(0);
  const [phase, setPhase] = useState<"idle" | "listening" | "done">("idle");
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const examples = [
    {
      said: label("أضف لي بيضتين وتوست للفطور", "Add two eggs and toast for breakfast"),
      result: label("الفطور · بيض ×٢، توست ×١", "Breakfast · Eggs ×2, Toast ×1"),
      detail: label("≈ ٢٨٠ سعرة · راجعها قبل الحفظ", "≈ 280 kcal · review before saving"),
    },
    {
      said: label("خلّ الرز ١٥٠ غرام بدل ٢٠٠", "Make the rice 150 g instead of 200"),
      result: label("تعديل الكمية · رز ١٥٠غ", "Portion updated · Rice 150 g"),
      detail: label("السعرات تتحدّث مع الكمية", "Calories update with the portion"),
    },
    {
      said: label("سجّل بنش ٦٠ كيلو ٨ عدات", "Log bench press 60 kilos for 8 reps"),
      result: label("بنش بريس · ٦٠ كجم × ٨", "Bench press · 60 kg × 8"),
      detail: label("انضافت للجلسة الحالية", "Added to the current session"),
    },
  ];
  const listen = () => {
    clearTimeout(timer.current);
    setPhase("listening");
    timer.current = window.setTimeout(() => setPhase("done"), 1300);
  };
  const current = examples[example];
  return (
    <div className="voice-scene">
      <Options
        items={[label("وجبة", "Meal"), label("تصحيح", "Correction"), label("تمرين", "Workout")]}
        value={example}
        onChange={(i) => { setExample(i); setPhase("idle"); clearTimeout(timer.current); }}
        name={label("أمثلة الطلب الصوتي", "Voice request examples")}
      />
      <div className="voice-stage" data-phase={phase}>
        <button
          type="button"
          className="voice-mic"
          onClick={listen}
          aria-label={label("اضغط وتكلّم", "Tap and speak")}
          aria-pressed={phase === "listening"}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" />
          </svg>
        </button>
        <div className="voice-wave" aria-hidden="true">
          {Array.from({ length: 14 }, (_, i) => (
            <i key={i} style={{ "--i": i } as CSSProperties} />
          ))}
        </div>
      </div>
      <div className="voice-output" aria-live="polite">
        {phase === "idle" && <p className="voice-hint">{label("تكلّم براحتك…", "Speak naturally…")}</p>}
        {phase === "listening" && <p className="voice-hint">{label("أسمعك…", "Listening…")}</p>}
        {phase === "done" && (
          <>
            <p className="voice-said">
              “<TypedText key={example} text={current.said} />”
            </p>
            <div className="voice-result">
              <span className="mini-spark">✧</span>
              <div>
                <strong>{current.result}</strong>
                <small>{current.detail}</small>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* Web search: compare products and open the sources behind the answer. */
export function WebArt({ lang }: Props) {
  const { n, label } = useCopy(lang);
  const [pair, setPair] = useState(0);
  const [sources, setSources] = useState(false);
  const pairs = [
    {
      names: [label("زبادي يوناني", "Greek yogurt"), label("زبادي عادي", "Plain yogurt")],
      rows: [
        { name: label("بروتين", "Protein"), unit: label("غ", "g"), values: [10, 4] },
        { name: label("سكر", "Sugar"), unit: label("غ", "g"), values: [4, 5] },
        { name: label("سعرات", "Calories"), unit: label("سعرة", "kcal"), values: [97, 61] },
      ],
    },
    {
      names: [label("شوفان", "Oats"), label("رقائق ذرة", "Corn flakes")],
      rows: [
        { name: label("ألياف", "Fiber"), unit: label("غ", "g"), values: [10, 3] },
        { name: label("سكر", "Sugar"), unit: label("غ", "g"), values: [1, 8] },
        { name: label("بروتين", "Protein"), unit: label("غ", "g"), values: [13, 7] },
      ],
    },
  ];
  const current = pairs[pair];
  return (
    <div className="web-scene">
      <Options
        items={[label("زبادي", "Yogurt"), label("فطور", "Cereal")]}
        value={pair}
        onChange={setPair}
        name={label("نوع المقارنة", "Comparison")}
      />
      <div className="web-query">
        <span className="web-globe" aria-hidden="true">◍</span>
        <TypedText key={pair} text={label(`قارن ${current.names[0]} مع ${current.names[1]}`, `Compare ${current.names[0]} and ${current.names[1]}`)} />
      </div>
      <div className="web-compare" key={pair}>
        <div className="web-heads">
          <span />
          <b>{current.names[0]}</b>
          <b>{current.names[1]}</b>
        </div>
        {current.rows.map((row) => {
          const max = Math.max(...row.values);
          return (
            <div className="web-row" key={row.name}>
              <span>{row.name}</span>
              {row.values.map((v, i) => (
                <div key={i} className="web-cell">
                  <i style={{ width: `${(v / max) * 100}%` }} />
                  <small>{n(v)} {row.unit}</small>
                </div>
              ))}
            </div>
          );
        })}
        <small className="web-per">{label("لكل ١٠٠ غرام · أرقام توضيحية", "Per 100 g · illustrative values")}</small>
      </div>
      <button type="button" className="art-button web-toggle" aria-expanded={sources} onClick={() => setSources(!sources)}>
        {sources ? label("إخفاء المصادر", "Hide sources") : label("إظهار المصادر", "Show sources")}
      </button>
      {sources && (
        <ul className="web-sources">
          {[label("موقع الشركة المصنّعة", "Manufacturer site"), label("قاعدة بيانات غذائية", "Food database"), label("ملصق المنتج", "Product label")].map((s, i) => (
            <li key={s} style={{ "--i": i } as CSSProperties}>
              <span>{n(i + 1)}</span>
              {s}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* Walking board: draw with the pen down, lift it between letters. */
// A heart and a sprout: two strokes with the pen lifted between them.
const sampleRoute = [
  "M100 150 C52 118 40 90 58 70 C74 52 96 60 100 80 C104 60 126 52 142 70 C160 90 148 118 100 150",
  "M214 156 C212 130 214 112 222 96 M218 120 C200 118 186 106 184 88 C202 88 214 100 218 120 M222 96 C226 76 240 64 258 62 C258 82 244 96 222 96",
];
export function WalkingArt({ lang }: Props) {
  const { label } = useCopy(lang);
  const [strokes, setStrokes] = useState<string[]>(sampleRoute);
  const [pen, setPen] = useState(true);
  const [background, setBackground] = useState(1);
  const drawing = useRef(false);
  const toPoint = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return `${(((event.clientX - box.left) / box.width) * 300).toFixed(1)} ${(((event.clientY - box.top) / box.height) * 190).toFixed(1)}`;
  };
  const down = (event: PointerEvent<SVGSVGElement>) => {
    event.stopPropagation();
    if (!pen) return;
    drawing.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    const start = `M${toPoint(event)}`;
    setStrokes((all) => [...all, start]);
  };
  const move = (event: PointerEvent<SVGSVGElement>) => {
    if (!drawing.current) return;
    event.stopPropagation();
    const point = toPoint(event);
    setStrokes((all) => [...all.slice(0, -1), `${all.at(-1)} L${point}`]);
  };
  const up = () => { drawing.current = false; };
  return (
    <div className="walk-scene">
      <svg
        className="walk-board"
        data-background={background === 0 ? "clear" : "map"}
        viewBox="0 0 300 190"
        role="img"
        aria-label={label("سبورة مشي: ارسم بإصبعك", "Walking board: draw with your finger")}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <g className="walk-map" aria-hidden="true">
          <path d="M0 40H300M0 98H300M0 160H300M44 0V190M140 0V190M222 0V190" />
          <path className="walk-park" d="M150 108h64v44h-64z" />
          <path className="walk-river" d="M0 20 C80 34 120 6 190 18 S280 30 300 14" />
        </g>
        {strokes.map((d, i) => (
          <path key={i} className="walk-stroke" d={d} />
        ))}
      </svg>
      <div className="art-actions">
        <button type="button" className="art-button" aria-pressed={pen} onClick={() => setPen(!pen)}>
          {pen ? label("✎ القلم نازل", "✎ Pen down") : label("القلم مرفوع", "Pen lifted")}
        </button>
        <button type="button" className="art-button quiet" onClick={() => setStrokes([])}>
          {label("امسح", "Clear")}
        </button>
      </div>
      <Options
        items={[label("خلفية شفافة", "Transparent"), label("مع الخريطة", "With map")]}
        value={background}
        onChange={setBackground}
        name={label("خلفية صورة المسار", "Route image background")}
      />
    </div>
  );
}

/* Home Screen widget: rings, shortcuts and workout sets at a glance. */
export function WidgetArt({ lang }: Props) {
  const { n, label } = useCopy(lang);
  const [size, setSize] = useState(1);
  const [sets, setSets] = useState(2);
  const [toast, setToast] = useState("");
  const timer = useRef<number>(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const say = (text: string) => {
    clearTimeout(timer.current);
    setToast(text);
    timer.current = window.setTimeout(() => setToast(""), 1600);
  };
  const ring = (value: number, name: string, amount: string) => (
    <div className="widget-ring" style={{ "--p": value } as CSSProperties}>
      <svg viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="18" className="ring-track" />
        <circle cx="22" cy="22" r="18" className="ring-fill" pathLength="1" />
      </svg>
      <b>{amount}</b>
      <small>{name}</small>
    </div>
  );
  return (
    <div className="widget-scene">
      <Options
        items={[label("صغير", "Small"), label("متوسط", "Medium"), label("كبير", "Large")]}
        value={size}
        onChange={setSize}
        name={label("حجم الويدجت", "Widget size")}
      />
      <div className="widget-home">
        <div className="widget-card" data-size={["small", "medium", "large"][size]}>
          <div className="widget-rings">
            {ring(0.64, label("سعرات", "kcal"), n(1280))}
            {size > 0 && ring(0.72, label("بروتين", "protein"), `${n(108)}${label("غ", "g")}`)}
          </div>
          {size > 0 && (
            <div className="widget-shortcuts">
              <button type="button" onClick={() => say(label("يفتح الكاميرا مباشرة", "Opens the camera"))} aria-label={label("الكاميرا", "Camera")}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
              </button>
              <button type="button" onClick={() => say(label("يفتح البحث الذكي", "Opens smart search"))} aria-label={label("البحث", "Search")}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" /><path d="M15 15l5 5" /></svg>
              </button>
            </div>
          )}
          {size > 1 && (
            <div className="widget-sets">
              <div>
                <small>{label("بنش بريس · ٦٠ كجم", "Bench press · 60 kg")}</small>
                <strong>{label(`جولة ${n(sets)} من ${n(4)}`, `Set ${sets} of 4`)}</strong>
              </div>
              <button type="button" className="art-button" onClick={() => setSets(sets >= 4 ? 1 : sets + 1)}>
                {sets >= 4 ? label("ابدأ من جديد", "Restart") : label("+ سجّل جولة", "+ Log set")}
              </button>
            </div>
          )}
        </div>
        <div className="widget-apps" aria-hidden="true">
          {Array.from({ length: size === 2 ? 0 : size === 1 ? 4 : 6 }, (_, i) => <i key={i} />)}
        </div>
        <p className="widget-toast" aria-live="polite">{toast}</p>
      </div>
    </div>
  );
}

/* Walking board simulation: a walker traces the Athar sprout, lifting the pen
   between strokes, while distance, time and pen state update live. */
const simStrokes = [
  "M150 182 C148 154 150 130 158 106",
  "M152 142 C128 142 104 126 98 100 C124 100 146 116 152 142",
  "M158 106 C164 78 188 58 222 54 C222 84 196 104 158 106",
];
const simGaps = ["M158 106 L152 142", "M152 142 L158 106"];
const simPlan = [
  { draw: 0 }, { gap: 0 }, { draw: 1 }, { gap: 1 }, { draw: 2 },
] as ({ draw: number } | { gap: number })[];

export function WalkSimArt({ lang }: Props) {
  const { n, label } = useCopy(lang);
  const strokeRefs = useRef<(SVGPathElement | null)[]>([]);
  const gapRefs = useRef<(SVGPathElement | null)[]>([]);
  // Points sampled once per unit of length along each part of the walk.
  const [samples, setSamples] = useState<{ strokes: number[]; plan: { x: number; y: number }[][] } | null>(null);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(0);
  const progressRef = useRef(0);

  useEffect(() => {
    const sample = (path: SVGPathElement | null) => {
      if (!path) return [];
      const length = path.getTotalLength();
      return Array.from({ length: Math.ceil(length) + 1 }, (_, i) => {
        const point = path.getPointAtLength(Math.min(i, length));
        return { x: point.x, y: point.y };
      });
    };
    setSamples({
      strokes: strokeRefs.current.map((p) => p?.getTotalLength() ?? 0),
      plan: simPlan.map((s) => sample("draw" in s ? strokeRefs.current[s.draw] : gapRefs.current[s.gap])),
    });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      progressRef.current = 1;
      setProgress(1);
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!playing || !samples) return;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const next = Math.min(1, progressRef.current + (dt / 14000) * [1, 2, 4][speed]);
      progressRef.current = next;
      setProgress(next);
      if (next < 1) frame = requestAnimationFrame(step);
      else setPlaying(false);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, samples]);

  const lengths = samples ? { strokes: samples.strokes } : null;
  const segments = samples ? samples.plan.map((points) => Math.max(0, points.length - 1)) : [];
  const total = segments.reduce((a, b) => a + b, 0) || 1;
  let remaining = progress * total;
  let walker = { x: 150, y: 182, angle: -90 };
  let penDown = true;
  const drawn = simStrokes.map(() => 0);
  simPlan.forEach((s, i) => {
    const length = segments[i] ?? 0;
    const along = Math.max(0, Math.min(length, remaining));
    if ("draw" in s) drawn[s.draw] = along;
    const points = samples?.plan[i];
    if (points?.length && remaining >= 0 && remaining <= length + 0.001) {
      const a = points[Math.min(points.length - 2, Math.floor(along))] ?? points[0];
      const b = points[Math.min(points.length - 1, Math.floor(along) + 1)] ?? a;
      walker = { x: a.x, y: a.y, angle: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
      penDown = "draw" in s;
    }
    remaining -= length;
  });
  const meters = Math.round(progress * total * 1.6);
  const seconds = Math.round(meters / 1.4);
  const time = `${n(Math.floor(seconds / 60))}:${n(seconds % 60).padStart(2, n(0))}`;
  const strokesDone = drawn.filter((d, i) => lengths && d >= lengths.strokes[i] - 1).length;
  const done = progress >= 1;

  return (
    <div className="walksim-scene">
      <div className="walksim-hud">
        <span className="walksim-pen" data-down={penDown && !done}>
          {done ? label("✓ اكتملت الرسمة", "✓ Drawing complete") : penDown ? label("✎ القلم نازل", "✎ Pen down") : label("القلم مرفوع", "Pen lifted")}
        </span>
        <span>{n(meters)} {label("م", "m")}</span>
        <span>{time}</span>
        <span>{label(`${n(strokesDone)}/${n(3)} خطوط`, `${strokesDone}/3 strokes`)}</span>
      </div>
      <svg className="walk-board walksim-board" data-background="map" viewBox="0 0 300 200" role="img"
        aria-label={label("محاكاة مشي يرسم شعار أثر على الخريطة", "Simulated walk drawing the Athar sprout on the map")}>
        <g className="walk-map" aria-hidden="true">
          <path d="M0 44H300M0 104H300M0 166H300M48 0V200M146 0V200M226 0V200" />
          <path className="walk-park" d="M58 112h78v46H58z" />
          <path className="walk-river" d="M0 20 C80 34 120 6 190 18 S280 30 300 14" />
        </g>
        {simStrokes.map((d, i) => (
          <path key={`ghost-${i}`} className="walksim-ghost" d={d} />
        ))}
        {simGaps.map((d, i) => (
          <path key={`gap-${i}`} ref={(el) => { gapRefs.current[i] = el; }} className="walksim-gap" d={d} />
        ))}
        {simStrokes.map((d, i) => (
          <path
            key={`stroke-${i}`}
            ref={(el) => { strokeRefs.current[i] = el; }}
            className="walk-stroke"
            d={d}
            style={lengths ? { strokeDasharray: lengths.strokes[i], strokeDashoffset: lengths.strokes[i] - drawn[i] } : { opacity: 0 }}
          />
        ))}
        {lengths && !done && (
          <g transform={`translate(${walker.x} ${walker.y})`}>
            <circle className="walksim-pulse" r="9" />
            <g transform={`rotate(${walker.angle})`}>
              <path className="walksim-arrow" data-down={penDown} d="M7 0 L-4 -5 L-2 0 L-4 5 Z" />
            </g>
          </g>
        )}
      </svg>
      <div className="art-actions">
        <button type="button" className="art-button" onClick={() => {
          if (done) { progressRef.current = 0; setProgress(0); }
          setPlaying(!playing || done);
        }}>
          {done ? label("↺ أعد المشي", "↺ Walk again") : playing ? label("❚❚ إيقاف", "❚❚ Pause") : label("▶ تابع المشي", "▶ Keep walking")}
        </button>
        <Options items={["1×", "2×", "4×"]} value={speed} onChange={setSpeed} name={label("سرعة المشي", "Walking speed")} />
      </div>
    </div>
  );
}
