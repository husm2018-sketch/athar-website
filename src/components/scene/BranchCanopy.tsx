import type { CSSProperties, MouseEvent } from "react";
import {
  crystalCaptions,
  storyArtIndex,
  type Story,
} from "../../data/featureStories";
import type { NodeId } from "../../data/treeNodes";
import type { Language } from "../../i18n/site";
import { TypedText } from "../features/TypedText";

type Point = readonly [number, number];

const desktop: readonly Point[] = [
  [608, 301],
  [688, 228],
  [776, 185],
  [865, 212],
  [947, 278],
];
const mobile: readonly Point[] = [
  [655, 254],
  [911, 229],
  [664, 410],
  [915, 383],
  [732, 559],
];
const origin: Point = [518, 403];

function GrowingBranch({
  points,
  stories,
}: {
  points: readonly Point[];
  stories: readonly Story[];
}) {
  const [tipX, tipY] = points[stories.length - 1];
  const edge = tipX - 24;
  const middleY = tipY + 16;
  const main = `M${origin.join(" ")} Q${origin[0] + 44} ${origin[1] - 54} ${edge} ${middleY}`;
  return (
    <>
      <path className="branch-stem-glow" pathLength="1" d={main} />
      <path className="branch-stem" pathLength="1" d={main} />
      {stories.map(({ id }, index) => {
        const [x, y] = points[index];
        const t = (index + 1) / (stories.length + 1);
        const startX =
          (1 - t) ** 2 * origin[0] +
          2 * t * (1 - t) * (origin[0] + 44) +
          t * t * edge;
        const startY =
          (1 - t) ** 2 * origin[1] +
          2 * t * (1 - t) * (origin[1] - 54) +
          t * t * middleY;
        const offshoot = `M${startX} ${startY} C${startX + 28} ${startY - 16} ${x - 31} ${y + 20} ${x} ${y}`;
        return (
          <g
            key={id}
            style={
              { "--branch-delay": `${160 + index * 105}ms` } as CSSProperties
            }
          >
            <path className="branch-glow" pathLength="1" d={offshoot} />
            <path className="growing-limb" pathLength="1" d={offshoot} />
            <path
              className="twig-glass"
              d={`M${x - 26} ${y + 20} q4 -19 24 -22 q-2 13 -24 22 M${x - 18} ${y + 15} q13 -3 25 6 q-14 6 -25 -6`}
            />
            <circle cx={x} cy={y} r="4" />
          </g>
        );
      })}
    </>
  );
}

export function BranchCanopy({
  group,
  lang,
  stories,
  selected,
  preview,
  onPreview,
  onSelect,
}: {
  group: NodeId;
  lang: Language;
  stories: readonly Story[];
  selected: Story | undefined;
  preview: Story | null;
  onPreview: (story: Story | null) => void;
  onSelect: (
    event: MouseEvent<HTMLAnchorElement>,
    group: NodeId,
    topic: string,
  ) => void;
}) {
  const activeArt = preview ?? selected;
  return (
    <div className="branch-canopy">
      <svg
        viewBox="0 0 1000 650"
        preserveAspectRatio="none"
        className="continuing-trunk"
        aria-hidden="true"
      >
        <g className="desktop-branches">
          <GrowingBranch points={desktop} stories={stories} />
        </g>
        <g className="mobile-branches">
          <GrowingBranch points={mobile} stories={stories} />
        </g>
      </svg>
      {stories.map((story, index) => {
        const artIndex = storyArtIndex.indexOf(story.id);
        return (
          <a
            key={story.id}
            className="subbranch-node"
            data-story={story.id}
            data-preview={activeArt === story ? "true" : undefined}
            href={`#${group}/${story.id}`}
            aria-current={selected === story ? "true" : undefined}
            style={
              {
                "--x": `${desktop[index][0] / 10}%`,
                "--y": `${desktop[index][1] / 6.5}%`,
                "--mobile-x": `${mobile[index][0] / 10}%`,
                "--mobile-y": `${mobile[index][1] / 6.5}%`,
                "--branch-delay": `${160 + index * 105}ms`,
                "--tile-x": `${(artIndex % 5) * 25}%`,
                "--tile-y": `${Math.floor(artIndex / 5) * 50}%`,
              } as CSSProperties
            }
            onPointerEnter={(event) => {
              if (event.pointerType !== "touch") onPreview(story);
            }}
            onPointerLeave={() => onPreview(null)}
            onFocus={() => onPreview(story)}
            onBlur={() => onPreview(null)}
            onClick={(event) => onSelect(event, group, story.id)}
          >
            <span className="crystal-image" aria-hidden="true" />
            <span className="crystal-title">
              {activeArt === story ? (
                <TypedText key={story.id} text={story.text[lang].title} />
              ) : (
                story.text[lang].title
              )}
            </span>
            {activeArt === story && (
              <span className="crystal-annotation" aria-hidden="true">
                <TypedText text={crystalCaptions[story.id][lang]} />
              </span>
            )}
          </a>
        );
      })}
    </div>
  );
}
