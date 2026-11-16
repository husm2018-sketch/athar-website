import { treeNodes, type NodeId, type Point } from "../../data/treeNodes";

export type Curve = readonly [Point, Point, Point, Point];
export type Stroke = {
  curve: Curve;
  weight: number;
  owner?: NodeId;
  layer: "trunk" | "limb" | "stem" | "twig" | "leaf" | "detail";
};
export const field = { width: 1000, height: 780 };

function generator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function onCurve([a, b, c, d]: Curve, t: number): Point {
  const s = 1 - t;
  const coordinate = (axis: 0 | 1) =>
    s ** 3 * a[axis] +
    3 * s * s * t * b[axis] +
    3 * s * t * t * c[axis] +
    t ** 3 * d[axis];
  return [coordinate(0), coordinate(1)];
}
const shift = ([x, y]: Point, dx: number, dy: number): Point => [
  x + dx,
  y + dy,
];

export function pathData([a, b, c, d]: Curve) {
  return `M${a.join(",")} C${b.join(",")} ${c.join(",")} ${d.join(",")}`;
}

function generateTree(): Stroke[] {
  const random = generator(1946);
  const tree: Stroke[] = [];
  const trunk: Curve = [
    [510, 780],
    [466, 630],
    [539, 383],
    [500, 261],
  ];
  tree.push({ curve: trunk, weight: 6, layer: "trunk" });
  for (let strand = 0; strand < 17; strand++) {
    const offset = strand - 8;
    tree.push({
      layer: "trunk",
      weight: 0.48 + random() * 0.8,
      curve: [
        shift(trunk[0], offset * 2.75, 0),
        shift(trunk[1], offset * 2.3, -random() * 30),
        shift(trunk[2], offset * 1.1, random() * 53),
        shift(trunk[3], offset * 1.0, 80 + random() * 140),
      ],
    });
  }
  for (const node of treeNodes) {
    const { join, bend, anchor } = node.geometry;
    const direction = Math.sign(anchor[0] - join[0]);
    const main: Curve = [join, shift(join, direction * 57, -95), bend, anchor];
    tree.push({ curve: main, layer: "limb", weight: 2.8, owner: node.id });
    for (let index = 0; index < 20; index++) {
      const t = 0.19 + index * 0.036;
      const start = onCurve(main, t);
      const side = index % 2 === 0 ? 1 : -1;
      const length = Math.sin(Math.PI * t) * (45 + random() * 89);
      const dx = direction * length * (0.45 + random() * 0.5);
      const dy = side * length * (0.65 + random() * 0.45) - 13;
      const stem: Curve = [
        start,
        shift(start, dx * 0.4, dy * 0.15),
        shift(start, dx * 0.83, dy * 0.59),
        shift(start, dx, dy),
      ];
      tree.push({
        curve: stem,
        layer: "stem",
        weight: 0.65 + random() * 0.65,
        owner: node.id,
      });
      for (let tip = 0; tip < 5; tip++) {
        const point = onCurve(stem, 0.32 + tip * 0.15);
        const spread = (tip % 2 ? 1 : -1) * (7 + random() * 13);
        const tipX = dx * 0.26 + spread;
        const tipY = dy * 0.37 - 12;
        tree.push({
          curve: [
            point,
            shift(point, tipX * 0.2, tipY * 0.26),
            shift(point, tipX * 0.58, tipY * 0.53),
            shift(point, tipX, tipY),
          ],
          layer: "twig",
          weight: 0.56 + random() * 0.42,
          owner: node.id,
        });
        const leafBase = shift(point, tipX, tipY);
        const leafLength = (5 + random() * 20) * (tip % 2 ? 1 : -1);
        const leafY = -8 - random() * 11;
        tree.push({
          curve: [
            leafBase,
            shift(leafBase, leafLength * 0.3, leafY),
            shift(leafBase, leafLength * 0.8, leafY * 0.8),
            shift(leafBase, leafLength, leafY * 0.5),
          ],
          layer: "leaf",
          weight: 0.6 + random() * 1.6,
          owner: node.id,
        });
      }
    }
    node.childNodes.forEach((_, index) => {
      const start = onCurve(main, 0.74 + index * 0.04);
      const dx = 45 * direction;
      const dy = -52 + index * 30;
      tree.push({
        curve: [
          start,
          shift(start, dx * 0.66, 0),
          shift(start, dx, dy * 0.7),
          shift(start, dx + direction * 23, dy),
        ],
        layer: "detail",
        weight: 1.25,
        owner: node.id,
      });
    });
  }
  for (let i = 0; i < 12; i++) {
    const start = onCurve(trunk, 0.42 + random() * 0.37);
    const dx = (i % 2 ? 1 : -1) * (10 + random() * 70);
    const dy = 90 + random() * 146;
    tree.push({
      curve: [
        start,
        shift(start, dx * 0.23, -dy * 0.34),
        shift(start, dx * 0.84, -dy * 0.72),
        shift(start, dx, -dy),
      ],
      layer: "stem",
      weight: 0.5 + random() * 0.75,
    });
  }
  for (let i = 0; i < 28; i++) {
    const x = 140 + random() * 720;
    const y = 770 + random() * 13;
    const dx = (random() - 0.5) * 14;
    const dy = 5 + random() * 23;
    tree.push({
      curve: [
        [x, y],
        [x + dx * 0.2, y - dy * 0.2],
        [x + dx * 0.5, y - dy * 0.7],
        [x + dx, y - dy],
      ],
      layer: "leaf",
      weight: 0.55 + random() * 0.55,
    });
  }
  for (let i = 0; i < 32; i++) {
    const start: Point = [510 + (random() - 0.5) * 23, 724 + random() * 62];
    const end: Point = [125 + random() * 750, 744 + random() * 38];
    tree.push({
      curve: [
        start,
        [start[0] + (end[0] - start[0]) * 0.25, 765],
        [end[0] * 0.81 + start[0] * 0.19, end[1] - 8],
        end,
      ],
      layer: "twig",
      weight: 0.35 + random() * 0.6,
    });
  }
  return tree;
}

export const strokes = generateTree();
