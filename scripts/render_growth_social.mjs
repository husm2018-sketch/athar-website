// Renders the link-preview cards (1200×630) from the live landing page, so
// shared links always show the site as it looks now. Run it against the
// production build (`npm run build`, then serve `out/`), then build again so
// the new cards are copied into `out/`.
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";

const url = new URL(process.env.ATHAR_PREVIEW_URL || "http://127.0.0.1:61543/");
const width = 1200, height = 630, header = 73;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 2,
    reducedMotion: "reduce",
  });
  for (const lang of ["ar", "en"]) {
    const response = await page.goto(new URL(`${lang}/`, url).href);
    if (!response?.ok()) throw new Error(`Could not open the ${lang} preview`);
    await page.waitForSelector('.orbit-camera[data-ready]');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every(image => image.complete));
    // A share card is read at a few hundred pixels wide: larger type, no
    // navigation links, and the tree moved right to give the copy its column.
    await page.addStyleTag({
      content: `
      .top-nav, .root-resources, nextjs-portal { display: none !important; }
      .orbital-scene { --stage-height: ${height - header}px; height: ${height}px; min-height: 0; }
      .orbit-intro { left: 92px; width: 460px; top: ${header + (height - header) / 2 + 6}px; transform: translateY(-50%); }
      .orbit-intro .scene-kicker { font-size: 17px; margin-bottom: 18px; }
      .orbit-intro .scene-kicker::before { width: 40px; }
      .orbit-intro h1 { font-size: ${lang === "ar" ? 62 : 56}px; line-height: 1.2; }
      .orbit-intro .scene-description { font-size: 19px; max-width: 26ch; margin-top: 18px; }
      .orbit-intro .scene-actions { margin-top: 28px; }
      .store-badge { min-height: 62px; padding: 10px 26px 10px 22px; border-radius: 18px; gap: 13px; }
      .store-badge svg { width: 30px; height: 30px; }
      .store-badge small { font-size: 13px; }
      .store-badge strong { font-size: 22px; }
      .brand { font-size: 26px; }
      .brand .brand-mark { width: 44px; height: 44px; }
    `,
    });
    await page.evaluate(({ width }) => {
      const camera = document.querySelector(".orbit-camera");
      const scale = Number(getComputedStyle(camera).getPropertyValue("--world-scale"));
      const centre = width * 0.69;
      const style = document.createElement("style");
      style.textContent = `.orbit-camera { --world-x: ${centre - width / 2 - 700 * scale}px !important;
        --label-size: ${Math.round(19 / scale)}px !important; }`;
      document.head.append(style);
    }, { width });
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    );
    const raw = `assets/social/growth-${lang}.png`;
    await page.screenshot({ path: raw });
    // Downsample the 2× capture for smooth type, then store a compact JPEG.
    execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "86", "-z", String(height), String(width), raw, "--out", `assets/social/growth-${lang}.jpg`], { stdio: "ignore" });
    execFileSync("rm", [raw]);
  }
} finally {
  await browser.close();
}
