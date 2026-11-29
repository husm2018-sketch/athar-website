import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import Image from "next/image";
import leaves from "../../../assets/space/botanical-leaves.webp";
import goldLeaves from "../../../assets/space/botanical-gold-leaves.webp";
import { type Story } from "../../data/featureStories";
import type { NodeId } from "../../data/treeNodes";
import { href, type Language } from "../../i18n/site";
import { branchPoint, ports, stemPath, storyPoint, toWorld } from "./botanicalGeometry";

// Fixed asymmetric clusters keep the same silhouette while the clock reverses.
const clusters = [
  [.045, 45, -12], [.073, 61, 6], [.096, 41, -23], [.14, 32, 4],
  [.21, 53, -9], [.236, 46, -25], [.263, 31, 4], [.296, 48, -6],
  [.35, 24, 5], [.411, 39, -18], [.436, 48, -6], [.49, 25, 4],
  [.586, 33, -15], [.604, 26, 3], [.632, 21, -8], [.745, 28, -14],
  [.769, 21, 3], [.852, 16, 2], [.918, 12, -6], [.957, 9, -1],
];

function GrowingBranch({ group, stories, growth }: { group: NodeId; stories: readonly Story[]; growth: number }) {
  const port = ports[group];
  return (
    <svg viewBox="0 0 1400 900" className="botanical-bough" aria-hidden="true">
      <g transform={`translate(${port.x} ${port.y}) scale(${port.side} 1)`}>
        <path className="living-stem" d={stemPath(growth)} />
        {clusters.map(([t, size, lift], i) => {
          const point = branchPoint(Math.min(t, growth));
          const unfurl = Math.min(1, Math.max(0, (growth - t + .055) / .09));
          const lean = Math.sin(i * 5.1) * 17;
          return <g key={t} transform={`translate(${point.x} ${point.y}) scale(${unfurl})`}>
            <path className="living-twig" d={`M0 0 q${lean*.3} ${lift*.7} ${lean} ${lift}`} />
            <image className="living-leaves" href={(i % 4 === 1 || i % 7 === 3 ? goldLeaves : leaves).src}
              x={lean-size*.48} y={lift-size*.45} width={size} height={size*.74}
              transform={`rotate(${lean} ${lean} ${lift})`} />
          </g>;
        })}
        {stories.map((story, i) => {
          const {base, tip, unfold} = storyPoint(i, stories.length, growth);
          return <path key={story.id} className="living-twig" d={`M${base.x} ${base.y} Q${base.x+7*unfold} ${tip.y+18*unfold} ${tip.x} ${tip.y}`} />;
        })}
      </g>
    </svg>
  );
}

export function BranchCanopy({ group, expanded, onCollapsed, lang, stories, selected, onSelect }: {
  group: NodeId;
  expanded: boolean;
  onCollapsed: () => void;
  lang: Language;
  stories: readonly Story[];
  selected: Story | undefined;
  onSelect: (event: MouseEvent<HTMLAnchorElement>, group: NodeId, topic: string) => void;
}) {
  const clock = useRef(0);
  const [growth, setGrowth] = useState(0);
  useLayoutEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = performance.now();
    function advance(now: number) {
      const target = expanded ? 1 : 0;
      const step = (now-last) / (expanded ? 1250 : 860);
      last = now;
      const t = reduced.matches ? target : Math.max(0, Math.min(1, clock.current + (expanded ? step : -step)));
      clock.current = t;
      setGrowth(t*t*(3-2*t));
      if (t !== target) frame = requestAnimationFrame(advance);
      else if (!expanded) onCollapsed();
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [expanded, onCollapsed]);

  return (
    <div className="branch-canopy" data-expanded={expanded} inert={!expanded} aria-hidden={!expanded || undefined}>
      <GrowingBranch group={group} stories={stories} growth={growth} />
      {stories.map((story, index) => {
        const {tip, unfold} = storyPoint(index, stories.length, growth);
        const point = toWorld(group, tip);
        return (
          <a key={story.id} className="subbranch-node" data-story={story.id}
            href={`#${group}/${story.id}`} aria-current={selected === story ? "true" : undefined}
            aria-haspopup="dialog"
            style={{ left: point.x, top: point.y, opacity: unfold, scale: String(unfold), "--photo-angle": `${index%2 ? 4 : -5}deg` } as CSSProperties}
            onClick={(event) => onSelect(event, group, story.id)}>
            <span className="crystal-image" aria-hidden="true">
              <Image
                className="branch-photo"
                src={href(`assets/space/stories/${story.id}-${lang}.webp`)}
                width={284}
                height={245}
                alt=""
                loading="eager"
                draggable={false}
              />
            </span>
            <span className="crystal-title">{story.text[lang].title}</span>
          </a>
        );
      })}
    </div>
  );
}
