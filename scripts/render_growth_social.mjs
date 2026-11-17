import { chromium } from "playwright";

const url = new URL(process.env.ATHAR_PREVIEW_URL || "http://127.0.0.1:61543/");
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  for (const lang of ["ar", "en"]) {
    const response = await page.goto(new URL(`${lang}/`, url).href);
    if (!response?.ok()) throw new Error(`Could not open the ${lang} preview`);
    await page.waitForSelector('[data-phase="overview"]');
    await page.evaluate(() => document.fonts.ready);
    await page.addStyleTag({
      content: `
      .site-bar, .site-foot, .scene-actions, .explore-hint { display: none; }
      .orbital-scene { --stage-height: 630px; height: 630px; }
      .sky-toggle { display: none; }
      .orbit-intro { padding-top: 240px; }
      .orbit-intro h1 { font-size: 54px; }
    `,
    });
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    await page.screenshot({
      path: `assets/social/growth-${lang}.jpg`,
      quality: 86,
    });
  }
} finally {
  await browser.close();
}
