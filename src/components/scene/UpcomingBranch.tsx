import type { Language } from "../../i18n/site";

// The Android version is still being built, so its bough has only grown half
// way out of the crown: a solid stem up to a budding tip, then a dotted line
// where the rest of the branch will grow. It sits on the right of the crown,
// between Progress and Your day, away from the introduction on the left.
// World coordinates match the tree art.
const base = { x: 792, y: 614 };
const tip = { x: 840, y: 607 };
const end = { x: 866, y: 601 };

const text = {
  ar: { title: "أندرويد", status: "قيد الإنشاء" },
  en: { title: "Android", status: "In progress" },
} as const;

export function UpcomingBranch({ lang, hidden }: { lang: Language; hidden: boolean }) {
  const t = text[lang];
  return (
    <div className="upcoming-branch" hidden={hidden}>
      <svg viewBox="0 0 1400 900" className="upcoming-bough" aria-hidden="true">
        <path className="upcoming-stem"
          d={`M${base.x} ${base.y} Q${base.x + 26} ${base.y - 1} ${tip.x} ${tip.y}`} />
        <path className="upcoming-twig" d={`M${tip.x - 20} ${tip.y + 2} q4 9 11 12`} />
        <path className="upcoming-outline"
          d={`M${tip.x} ${tip.y} Q${tip.x + 14} ${tip.y - 2} ${end.x} ${end.y}`} />
        <circle className="upcoming-bud" cx={tip.x} cy={tip.y} r="3.4" />
      </svg>
      <p className="upcoming-label" dir={lang === "ar" ? "rtl" : "ltr"}
        style={{ left: end.x + 10, top: end.y }}>
        <span>{t.title}</span>
        <small>{t.status}</small>
      </p>
    </div>
  );
}
