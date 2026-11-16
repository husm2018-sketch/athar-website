const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const axe = require.resolve("axe-core/axe.min.js");
const root = new URL(
  process.env.ATHAR_PREVIEW_URL || "http://127.0.0.1:61543/",
);
const url = (path) => new URL(path, root).href;
const routes = [
  "",
  "features/",
  "features/nutrition/",
  "features/training/",
  "features/ai/",
  "features/progress/",
  "business/",
  "download/",
];

async function load(page, path) {
  const response = await page.goto(url(path));
  assert(response?.ok(), path);
  await page.evaluate(() => document.fonts.ready);
  const { actual, viewport } = await page.evaluate(() => ({
    actual: document.documentElement.scrollWidth,
    viewport: innerWidth,
  }));
  assert(actual <= viewport + 1, `Overflow on ${path}: ${actual}/${viewport}`);
  assert.equal(await page.locator("h1:visible").count(), 1);
}

async function inspect(page) {
  await page.addScriptTag({ path: axe });
  const flags = await page.evaluate(async () =>
    (
      await window.axe.run({
        runOnly: {
          type: "tag",
          values: ["wcag2a", "wcag2aa", "wcag21aa", "best-practice"],
        },
      })
    ).violations.map(({ id, nodes }) => [
      id,
      nodes.map(({ target }) => target),
    ]),
  );
  assert.deepEqual(flags, [], page.url());
}

async function labelsFit(page) {
  const overlaps = await page.locator(".tree-link").evaluateAll((links) => {
    const boxes = links.map((link) => link.getBoundingClientRect());
    return boxes.some(
      (box, index) =>
        box.left < -1 ||
        box.right > innerWidth + 1 ||
        boxes
          .slice(index + 1)
          .some(
            (other) =>
              box.left < other.right &&
              box.right > other.left &&
              box.top < other.bottom &&
              box.bottom > other.top,
          ),
    );
  });
  assert.equal(overlaps, false, `Branch label collision on ${page.url()}`);
}

async function motion(page) {
  await load(page, "ar/");
  await page.waitForSelector('[data-phase="intro"]');
  await page.waitForSelector('[data-phase="overview"]');
  await page.locator('[data-node="training"]').focus();
  await page.keyboard.press("Enter");
  await page.waitForURL(url("ar/features/training/"));
  await page.locator(".selected-panel h1").waitFor();
  assert.equal(
    await page
      .locator(".selected-panel h1")
      .evaluate((h) => h === document.activeElement),
    true,
  );
  await page.locator(".chart-controls button").last().click();
  assert.equal(
    await page
      .locator(".chart-controls button")
      .last()
      .getAttribute("aria-pressed"),
    "true",
  );

  await page.evaluate(() => {
    for (const id of ["nutrition", "ai", "progress"])
      document.querySelector(`[data-node="${id}"]`).click();
  });
  await page.waitForURL(url("ar/features/progress/"));
  await page.waitForSelector('[data-active="progress"] [data-phase="detail"]');
  await page.goBack();
  await page.waitForSelector('[data-active="ai"]');
  await page.goForward();
  await page.waitForSelector('[data-active="progress"]');
  assert.match(await page.title(), /التقدّم/);
  await page.locator("[data-scene-language]").click();
  await page.waitForURL(url("en/features/progress/"));
  await page.locator(".back-link:visible").click();
  await page.waitForSelector('[data-active=""] [data-phase="overview"]');
  await labelsFit(page);
}

async function main() {
  const browser = await chromium.launch();
  try {
    const errors = [];
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
    });
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (event) => {
      if (event.type() === "error") errors.push(event.text());
    });
    await motion(page);
    for (const lang of ["ar", "en"]) {
      for (const route of routes) {
        await load(page, `${lang}/${route}`);
        assert.equal(await page.locator("html").getAttribute("lang"), lang);
        assert.equal(
          await page.locator("html").getAttribute("dir"),
          lang === "ar" ? "rtl" : "ltr",
        );
        assert.equal(await page.locator('link[rel="canonical"]').count(), 1);
        assert.equal(
          await page.locator('link[rel="alternate"][hreflang]').count(),
          3,
        );
        await inspect(page);
        if (route === "download/")
          assert.match(
            await page.locator("main .cta").getAttribute("href"),
            /id6775532020/,
          );
      }
    }
    await page.goto(url("#athar-chat"));
    await page.waitForURL(url("ar/features/ai/"));
    await page.goto(url("features/#note-chat-start"));
    await page.waitForURL(url("ar/features/#note-chat-start"));
    await page.waitForSelector("#note-chat-start[open]");
    await page.locator("[data-guide-language]").click();
    await page.waitForURL(url("en/features/#note-chat-start"));
    await page.waitForSelector("#note-chat-start[open]");
    assert.deepEqual(errors, []);

    for (const width of [320, 390, 768, 1440]) {
      for (const lang of ["ar", "en"]) {
        const mobile = await browser.newPage({
          viewport: { width, height: 850 },
          reducedMotion: "reduce",
          hasTouch: width <= 768,
        });
        await load(mobile, `${lang}/`);
        await mobile.waitForSelector('[data-phase="overview"]');
        await labelsFit(mobile);
        await mobile.locator('[data-node="training"]').click();
        await mobile.waitForSelector(
          '[data-active="training"] [data-phase="detail"]',
        );
        await labelsFit(mobile);
        await mobile.close();
      }
    }

    const noCanvas = await browser.newPage();
    await noCanvas.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await load(noCanvas, "ar/");
    assert(await noCanvas.locator(".growth-fallback").isVisible());
    await noCanvas.locator('[data-node="nutrition"]').click();
    await noCanvas.waitForSelector('[data-active="nutrition"]');
    assert(await noCanvas.locator(".growth-fallback").isVisible());

    const noJS = await browser.newPage({ javaScriptEnabled: false });
    await load(noJS, "en/");
    assert(await noJS.locator(".growth-fallback").isVisible());
    await Promise.all([
      noJS.waitForURL(url("en/features/nutrition/")),
      noJS.locator('[data-node="nutrition"]').click(),
    ]);
    assert(await noJS.locator(".selected-panel h1").isVisible());
    console.log(
      "PASS 16 routes, axe, two languages, 320–1440px, keyboard, history, fast clicks, guide anchors, Canvas failure, and no JavaScript.",
    );
  } finally {
    await browser.close();
  }

  const safari = await webkit.launch();
  try {
    const page = await safari.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    await load(page, "ar/");
    await page.locator('[data-node="business"]').tap();
    await page.waitForURL(url("ar/business/"));
    await page.waitForSelector('[data-active="business"]');
    await labelsFit(page);
    console.log("PASS mobile WebKit.");
  } finally {
    await safari.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
