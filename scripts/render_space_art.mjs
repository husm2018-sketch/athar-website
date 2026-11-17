import { chromium } from "playwright";
import { mkdir, writeFile } from "node:fs/promises";

const output = "assets/space";
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const art = await page.evaluate(() => {
    let seed = 10847;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    function layer(width, height) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      return canvas;
    }
    const tree = layer(840, 1000);
    const ctx = tree.getContext("2d");
    const paint = (path, color, width) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = "round";
      ctx.stroke(new Path2D(path));
    };
    const bark = ctx.createLinearGradient(395, 0, 491, 0);
    bark.addColorStop(0, "#25263f");
    bark.addColorStop(0.38, "#765f86");
    bark.addColorStop(0.63, "#ae9abd");
    bark.addColorStop(0.81, "#d7c4ce");
    bark.addColorStop(1, "#575774");
    ctx.fillStyle = bark;
    ctx.fill(
      new Path2D(
        "M391 934 Q440 912 436 825 C435 702 451 622 447 534 C431 477 422 432 430 389 C447 441 454 470 470 508 C480 400 487 255 464 166 C512 260 494 410 491 510 C504 479 519 451 553 419 C514 492 491 534 478 612 C474 734 460 812 474 888 Q485 918 512 935 Q455 923 435 946Z",
      ),
    );
    paint("M456 930 C425 865 465 723 458 618 S492 345 482 264", "#d6bad27c", 3);
    paint("M427 930 Q474 928 456 855 Q448 770 467 650", "#362b4c", 2);
    const boughs = [
      [459, 752, 314, 663, 267, 618],
      [464, 701, 539, 627, 622, 611],
      [458, 650, 355, 573, 251, 549],
      [467, 603, 566, 540, 692, 499],
      [467, 575, 300, 485, 161, 457],
      [481, 520, 568, 460, 645, 389],
      [467, 476, 356, 421, 246, 371],
      [486, 428, 563, 359, 632, 313],
      [479, 392, 331, 332, 265, 292],
      [486, 346, 580, 299, 608, 258],
      [483, 314, 376, 274, 348, 226],
      [486, 257, 534, 221, 559, 197],
      [486, 217, 455, 180, 454, 119],
    ];
    const sprigs = [];
    for (const [x, y, bx, by, ex, ey] of boughs) {
      const d = `M${x} ${y} Q${bx} ${by + 32} ${ex} ${ey}`;
      paint(d, "#514766", 9);
      paint(d, "#d4b9d191", 2);
      for (let part = 1; part <= 6; part++) {
        const t = part / 7;
        const u = 1 - t;
        const px = u * u * x + 2 * u * t * bx + t * t * ex;
        const py = u * u * y + 2 * u * t * (by + 32) + t * t * ey;
        const sign = Math.sign(ex - x);
        const tipX = px + (12 + random() * 44) * sign;
        const tipY = py - 18 - random() * 53;
        paint(
          `M${px} ${py} Q${tipX} ${py - 12} ${tipX} ${tipY}`,
          "#c0a9ca80",
          1.7,
        );
        sprigs.push([tipX, tipY, 31 + random() * 26, 17 + random() * 19]);
      }
      sprigs.push([ex, ey - 14, 51, 28]);
    }
    sprigs.push(
      [437, 118, 43, 38],
      [479, 154, 44, 45],
      [459, 192, 62, 39],
      [516, 209, 40, 38],
    );
    const tones = [
      "#25273e",
      "#393754",
      "#4e4b6a",
      "#6c6487",
      "#837b9c",
      "#aea1bc",
      "#d2c2da",
      "#e8d9e5",
      "#9ba8bc",
      "#8cbdc0",
    ];
    for (const [cx, cy, rx, ry] of sprigs) {
      const count = Math.round(rx * 4.5);
      for (let i = 0; i < count; i++) {
        const angle = random() * Math.PI * 2;
        const distance = Math.sqrt(random());
        const scallop =
          0.88 +
          0.12 * Math.sin(angle * 5 + cx) +
          0.1 * Math.sin(angle * 11 + cy);
        const x = cx + Math.cos(angle) * rx * distance * scallop;
        const y = cy + Math.sin(angle) * ry * distance * scallop;
        const shine = Math.max(
          0,
          Math.min(
            9,
            Math.floor(
              random() * 5 + (1 - (y - cy) / ry) * 2 + ((x - cx) / rx) * 0.4,
            ),
          ),
        );
        const size = (1.1 + random() * 2.6) * (i < count * 0.07 ? 1.5 : 1);
        ctx.globalAlpha = 0.48 + random() * 0.48;
        ctx.fillStyle = tones[shine];
        ctx.beginPath();
        ctx.moveTo(x - size, y + size * 0.45);
        ctx.lineTo(x + size * 0.15, y - size * 0.72);
        ctx.lineTo(x + size, y);
        ctx.lineTo(x + size * 0.1, y + size * 0.52);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    for (let k = 0; k < 27; k++) {
      const x = 416 + random() * 70,
        y = 900 + random() * 30;
      const end = x + (random() - 0.49) * 250,
        ground = 934 + random() * 40;
      paint(
        `M${x} ${y} Q${(x + end) / 2} ${ground - 12} ${end} ${ground}`,
        k % 4 === 0 ? "#ad91ad7c" : "#6d5b82a4",
        0.6 + random() * 2,
      );
    }

    const symbols = {
      meal: "M24 49a24 24 0 1 0 48 0 24 24 0 1 0-48 0 M33 50q7-23 28-8-1 18-21 17 M15 26v45 M10 27v15m10-15v15 M81 30q11 14 0 22v19",
      barcode:
        "M19 30v-9h11 M66 21h11v9 M19 66v9h11 M66 75h11v-9 M30 34v29 M37 34v29 M43 34v29 M51 34v29 M58 34v29 M65 34v29",
      search:
        "M24 44a19 19 0 1 0 38 0 19 19 0 1 0-38 0 M57 58l16 15 M66 21l4 10 10 3-10 4-4 9-3-9-10-4 10-3z",
      label:
        "M28 18h28l13 13v43H28z M56 18v15h13 M36 43h24 M36 53h24 M36 63h17",
      cycling:
        "M26 45a23 23 0 0 1 39-13l6 7 M72 26v14H58 M70 51a23 23 0 0 1-40 14l-6-7 M24 72V58h14 M48 34v28",
      plan: "M23 30h50v43H23z M23 43h50 M36 22v14 M61 22v14 M32 56h5m9 0h5m9 0h5m-33 9h5m9 0h5",
      performance: "M21 22v51h55 M28 61l13-15 12 7 20-25 M61 28h12v12",
      fatigue: "M18 31h58 M21 26v10 M35 45v21 M49 50v16 M64 56v10 M24 70h51",
      comparison:
        "M23 73V38h14v35 M47 73V24h14v49 M17 73h62 M67 35l9 8 9-8 M76 31v12",
      chat: "M19 25h57v36H44L30 73V61H19z M31 43h4 M45 43h4 M59 43h4",
      import:
        "M27 18h28l12 13v17 M27 18v57h39V61 M55 18v14h12 M48 54h31m-9-9 9 9-9 9",
      edit: "M29 24h29 M29 38h21 M29 52h13 M31 68h36 M50 59l5-13 18-18 9 9-18 18z",
      progress:
        "M22 68q12-22 22-18t28-23 M22 67l1 0 M43 50l1 0 M71 28l1 0 M19 77h60",
      fasting:
        "M48 21a27 27 0 1 0 27 27A24 24 0 0 1 48 21Z M68 20v15 M60 27h16",
      day: "M24 48a24 24 0 1 0 48 0 24 24 0 1 0-48 0 M48 33v15l12 8 M48 17v5 M48 74v5 M17 48h6 M73 48h6",
    };
    const tiles = layer(720, 432);
    const t = tiles.getContext("2d");
    Object.entries(symbols).forEach(([key, artwork], i) => {
      const tile = layer(144, 144);
      const c = tile.getContext("2d");
      const color = [
        "#9ce3cb",
        "#a4e4d0",
        "#cbecc1",
        "#b8e4c0",
        "#cbe8ab",
        "#ffcbad",
        "#ffc5b6",
        "#f7adbf",
        "#f7c6b2",
        "#decaff",
        "#d1baff",
        "#bdb5ff",
        "#aee3ff",
        "#d6d7ff",
        "#ffe3a9",
      ][i];
      const crystal = c.createLinearGradient(20, 0, 140, 150);
      crystal.addColorStop(0, "#332b4d");
      crystal.addColorStop(0.42, "#24334b");
      crystal.addColorStop(1, "#161e30");
      c.translate(72, 72);
      c.rotate((i % 2 ? 1 : -1) * 0.13);
      c.translate(-72, -72);
      c.fillStyle = crystal;
      c.strokeStyle = color + "91";
      c.lineWidth = 1.4;
      c.beginPath();
      c.roundRect(16, 16, 112, 112, 31);
      c.fill();
      c.stroke();
      c.save();
      c.clip();
      c.fillStyle = color + "30";
      c.fill(new Path2D("M15 17L87 16L16 99Z M128 23L128 126L78 125Z"));
      c.fillStyle = "#f3ecff1f";
      c.fill(new Path2D("M107 16H125V68L50 128H24Z"));
      for (let n = 0; n < 1150; n++) {
        c.fillStyle = random() > 0.6 ? color + "27" : "#0e122340";
        c.fillRect(
          16 + random() * 112,
          16 + random() * 112,
          0.5 + random() * 1.4,
          0.5 + random() * 1.4,
        );
      }
      c.restore();
      c.translate(15, 15);
      c.scale(1.18, 1.18);
      c.strokeStyle = color;
      c.lineCap = "round";
      c.lineJoin = "round";
      c.lineWidth = 2.9;
      c.shadowColor = color + "50";
      c.shadowBlur = 8;
      c.stroke(new Path2D(artwork));
      t.drawImage(tile, (i % 5) * 144, Math.floor(i / 5) * 144);
    });
    return {
      "crystal-tree.webp": tree.toDataURL("image/webp", 0.94),
      "crystal-stories.webp": tiles.toDataURL("image/webp", 0.92),
    };
  });
  for (const [file, data] of Object.entries(art)) {
    await writeFile(
      `${output}/${file}`,
      Buffer.from(data.split(",")[1], "base64"),
    );
  }
} finally {
  await browser.close();
}
