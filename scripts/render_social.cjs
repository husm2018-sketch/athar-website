const { chromium } = require("playwright");
const { mkdir } = require("node:fs/promises");
const path = require("node:path");

const base = process.env.ATHAR_PREVIEW_URL || "http://127.0.0.1:8765/";
const output = path.join(__dirname, "..", "assets", "social");

async function render() {
  await mkdir(output, { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1200, height: 630 },
      reducedMotion: "reduce",
    });
    for (const language of ["ar", "en"]) {
      await page.goto(new URL(language === "en" ? "en/" : "./", base).href);
      await page.evaluate(() => document.fonts.ready);
      await page.addStyleTag({
        content: `
        .site-header, .site-footer, .product-rail, .skip-link, main > section:not(.product-hero), .hero-copy .actions, .platform-note { display: none !important; }
        .product-hero { padding-top: 40px; height: 630px; }
        .hero-grid { width: calc(100% - 92px); height: 550px; gap: 45px; }
        .hero-copy h1, html[lang="ar"] .hero-copy h1 { font-size: 73px; }
        .product-studio { height: 540px; }
        .hero-deck { font-size: 18px; }
      `,
      });
      await page
        .locator(".product-studio img")
        .evaluateAll((images) =>
          Promise.all(images.map((image) => image.decode())),
        );
      await page.screenshot({
        path: path.join(output, `athar-${language}.png`),
      });
    }
  } finally {
    await browser.close();
  }
}

render().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
