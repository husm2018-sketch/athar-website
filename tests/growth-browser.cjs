const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const axe = require.resolve("axe-core/axe.min.js");
const base = new URL(
  process.env.ATHAR_PREVIEW_URL || "http://127.0.0.1:61543/",
);
const url = (path) => new URL(path, base).href;
const groups = {
  nutrition: ["meal", "barcode", "search", "label", "cycling"],
  training: ["plan", "performance", "fatigue", "comparison"],
  ai: ["chat", "import", "edit"],
  progress: ["progress"],
  rhythm: ["fasting", "day"],
};

async function inspect(page) {
  await page.addScriptTag({ path: axe });
  const problems = await page.evaluate(async () =>
    (
      await axe.run({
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
  assert.deepEqual(problems, [], page.url());
}
async function fit(page) {
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    page.url(),
  );
  const collision = await page
    .locator(".subbranch-node")
    .evaluateAll((nodes) => {
      const rects = nodes.map((node) => node.getBoundingClientRect());
      return rects.some(
        (box, i) =>
          box.left < 0 ||
          box.right > innerWidth + 1 ||
          rects
            .slice(i + 1)
            .some(
              (other) =>
                box.left < other.right &&
                box.right > other.left &&
                box.top < other.bottom &&
                box.bottom > other.top,
            ),
      );
    });
  assert(!collision, "Feature branches overlap");
}
async function main() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 950 },
    });
    const errors = [];
    const documents = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("request", (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame())
        documents.push(request.url());
    });
    for (const lang of ["ar", "en"]) {
      await page.goto(url(lang + "/"));
      await page.waitForSelector('[data-phase="overview"]');
      await inspect(page);
      const tree = page.locator(".tree-silhouette img");
      assert(
        await tree.evaluate((img) => img.complete && img.naturalWidth > 0),
      );
      if (lang === "ar") {
        const sky = page.locator(".sky-toggle");
        await sky.click();
        assert.equal(
          await page
            .locator(".meteor-field i")
            .first()
            .evaluate((el) => getComputedStyle(el).animationPlayState),
          "paused",
        );
        await sky.click();
      }
      const before = documents.length;
      const originalPath = new URL(page.url()).pathname;
      for (const [group, stories] of Object.entries(groups)) {
        const link = (await page.locator(".section-switcher").count())
          ? page.locator(`.section-switcher a[href="#${group}"]`)
          : page.locator(`[data-node="${group}"]`);
        await link.click();
        await page.waitForSelector(`[data-active="${group}"] .subbranch-node`);
        await fit(page);
        if (group === "nutrition") {
          const camera = page.locator(".orbit-camera");
          await page.waitForFunction(() => {
            const matrix = new DOMMatrix(
              getComputedStyle(
                document.querySelector(".orbit-camera"),
              ).transform,
            );
            return matrix.m41 < -100 && matrix.a > 1.08;
          });
          assert(
            (await camera.evaluate((el) => el.getBoundingClientRect().x)) < 0,
          );
          assert.match(
            await page
              .locator('[data-story="label"] .crystal-image')
              .evaluate((el) => getComputedStyle(el).filter),
            /blur\(2px\)/,
          );
        }
        for (const story of stories) {
          await page.locator(`[data-story="${story}"]`).hover();
          await page.locator(`.art-${story}`).waitFor();
          await page
            .locator(
              `[data-story="${story}"][data-preview="true"] .crystal-annotation .typed-ink`,
            )
            .waitFor();
          await page.locator(`[data-story="${story}"]`).click();
          assert.equal(new URL(page.url()).hash, `#${group}/${story}`);
          if (story === "cycling") {
            await page.locator('input[type="range"]').fill("600");
            const total = await page
              .locator(".week-bars b")
              .evaluateAll((items) =>
                items.reduce((sum, item) => {
                  const digits = item.textContent
                    .replace(/[٠-٩]/g, (digit) =>
                      String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)),
                    )
                    .replace(/[^0-9]/g, "");
                  return sum + Number(digits);
                }, 0),
              );
            assert.equal(total, 14000);
          }
          if (story === "comparison") {
            await page.locator(".art-options button").last().click();
            assert.equal(
              await page
                .locator(".art-options button")
                .last()
                .getAttribute("aria-pressed"),
              "true",
            );
            assert.match(
              await page.locator(".comparison-last strong").textContent(),
              /55|٥٥/,
            );
          }
          await inspect(page);
        }
      }
      assert.equal(new URL(page.url()).pathname, originalPath);
      assert.equal(
        documents.length,
        before,
        "Exploration navigated to another document",
      );
      assert.equal(
        await page
          .locator(
            'main img[src*="nutrition.webp"], main img[src*="workouts.webp"], main img[src*="progress.webp"]',
          )
          .count(),
        0,
      );
      await page.goBack();
      await page.waitForSelector(".art-fasting");
      await page.goForward();
      await page.waitForSelector(".art-day");
      await page.reload();
      await page.waitForSelector(".art-day");
      await page.locator(".back-link").click();
      await page.locator('[data-node="nutrition"]').focus();
      await page.keyboard.press("Enter");
      await page.locator(".art-meal").waitFor();
      assert.equal(
        await page.evaluate(() =>
          document.activeElement?.getAttribute("data-story"),
        ),
        "meal",
      );
    }
    await page.locator("[data-scene-language]").click();
    await page.waitForSelector('[data-active="nutrition"]');
    assert.equal(await page.locator("html").getAttribute("lang"), "ar");
    assert.deepEqual(errors, []);
    for (const width of [320, 390, 768]) {
      for (const lang of ["ar", "en"]) {
        const mobile = await browser.newPage({
          viewport: { width, height: 844 },
          hasTouch: true,
          reducedMotion: "reduce",
        });
        await mobile.goto(url(lang + "/"));
        await mobile.locator('[data-node="nutrition"]').tap();
        await mobile.locator(".art-meal").waitFor();
        await fit(mobile);
        await mobile.locator('[data-story="cycling"]').tap();
        await mobile.locator(".art-cycling").waitFor();
        await fit(mobile);
        await mobile.close();
      }
    }
    const fallback = await browser.newPage();
    await fallback.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await fallback.goto(url("en/"));
    assert(await fallback.locator(".growth-fallback").isVisible());
    await fallback.locator('[data-node="ai"]').click();
    await fallback.locator(".art-chat").waitFor();

    const staticPage = await browser.newPage({ javaScriptEnabled: false });
    await staticPage.goto(url("ar/"));
    assert.equal(
      await staticPage.locator(".static-explorer article").count(),
      15,
    );
    console.log(
      "PASS all 15 bilingual feature stories, same-document navigation, hover, history, keyboard, reload, sliders, comparison, axe, mobile layouts, reduced motion and fallbacks.",
    );
  } finally {
    await browser.close();
  }
  const safari = await webkit.launch();
  try {
    const page = await safari.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    await page.goto(url("ar/"));
    await page.locator('[data-node="nutrition"]').tap();
    await page.locator('[data-story="label"]').tap();
    await page.locator(".art-label").waitFor();
    await fit(page);
    console.log("PASS touch exploration on mobile WebKit.");
  } finally {
    await safari.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
