"use client";

import { useId, useState } from "react";
import type { Language } from "../../i18n/site";

const series = [
  [40, 42, 41, 47],
  [40, 42, 41, 47, 46, 50, 49, 54],
];
export function TrainingChart({ lang }: { lang: Language }) {
  const [range, setRange] = useState(0);
  const id = useId();
  const ar = lang === "ar";
  const values = series[range];
  const format = (n: number) => new Intl.NumberFormat(lang).format(n);
  const points = values.map((n, i) => [
    21 + (i * 198) / (values.length - 1),
    114 - (n - 38) * 6,
  ]);

  return (
    <div className="sample-chart">
      <div className="chart-bar">
        <strong>{ar ? "الوزن المرفوع" : "Weight lifted"}</strong>
        <div
          className="chart-controls"
          role="group"
          aria-label={ar ? "عدد الجلسات" : "Session range"}
        >
          {series.map((item, index) => (
            <button
              type="button"
              key={item.length}
              aria-pressed={index === range}
              onClick={() => setRange(index)}
            >
              {format(item.length)}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 240 148" role="img" aria-labelledby={id}>
        <title
          id={id}
        >{`${ar ? "الأوزان التوضيحية بالكيلوغرام" : "Illustrative weights in kilograms"} · ${values.map(format).join(", ")}`}</title>
        <path
          d="M20 30H220 M20 65H220 M20 100H220 M20 125H220"
          className="chart-gridlines"
        />
        <polyline
          key={range}
          className="chart-trend"
          points={points.map((point) => point.join(",")).join(" ")}
          pathLength="1"
        />
        {points.map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="3" />
        ))}
      </svg>
    </div>
  );
}
