const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const axe = require.resolve("axe-core/axe.min.js");
const base = new URL(
  process.env.ATHAR_PREVIEW_URL || "http://127.0.0.1:61543/",
);
const url = (path) => new URL(path, base).href;
const groups = {
  nutrition: ["meal", "barcode", "search", "label", "cycling", "mealprep"],
  training: ["plan", "performance", "fatigue", "comparison", "science", "ghost"],
  ai: ["chat", "import", "edit", "voice", "web"],
  progress: ["progress", "weight", "steps"],
  drawing: ["walksim", "walking"],
  rhythm: ["fasting", "day", "widget"],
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
  const labels = await page.locator('.crystal-image, .crystal-title, .tree-link:not([hidden])').evaluateAll(nodes => {
    const rects = nodes.map(node => ({ box: node.getBoundingClientRect(), text: node.textContent, owner: node.closest("[data-story]") }));
    return rects.flatMap((item, index) => rects.slice(index + 1).filter(other =>
      (!item.owner || item.owner !== other.owner) &&
      item.box.left < other.box.right && item.box.right > other.box.left &&
      item.box.top < other.box.bottom && item.box.bottom > other.box.top,
    ).map(other => [item.text, other.text]));
  });
  assert.deepEqual(labels, [], "Tree labels must not overlap");
}
async function verifyMeadow(page) {
  const meadow = page.locator(".orbit-camera .space-ground");
  const reflected = await meadow.evaluate(el => {
    const grass = getComputedStyle(el, "::before");
    const reflection = getComputedStyle(el, "::after");
    return grass.backgroundImage !== "none" && grass.backgroundImage === reflection.backgroundImage &&
      grass.backgroundPosition === reflection.backgroundPosition &&
      new DOMMatrix(reflection.transform).d === -1 &&
      Number(reflection.opacity) > 0 && Number(reflection.opacity) < Number(grass.opacity);
  });
  assert(reflected, "The meadow reflects across the base of the tree");
  assert.equal(await page.locator(".roots-drawing > g > path:first-child").count(), 6);
  assert.equal(await page.locator(".root-resources .space-ground").count(), 0);
}
async function verifyBranchReturn(page) {
  await page.goto(url("ar/#nutrition"));
  await page.locator('[data-story="label"]').waitFor();
  await page.waitForTimeout(2100);
  assert(await page.locator(".branch-photo").evaluateAll(images =>
    images.length === 6 && images.every(img => img.complete && img.naturalWidth > 0),
  ), "Every square must contain a loaded picture");
  const picture = page.locator('[data-story="label"] .branch-photo');
  const filter = () => picture.evaluate(el => getComputedStyle(el).filter);
  assert.match(await filter(), /blur\(3px\)/);
  await page.locator('[data-story="label"]').hover();
  // Wait for the eased transition to land exactly on 0 rather than a fixed delay.
  await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-story="label"] .branch-photo')).filter.includes("blur(0px)"), null, { timeout: 3000 }).catch(() => {});
  assert.match(await filter(), /blur\(0px\)/, "Hover reveals the picture");
  await page.mouse.move(10, 10);
  await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-story="label"] .branch-photo')).filter.includes("blur(3px)"), null, { timeout: 3000 }).catch(() => {});
  assert.match(await filter(), /blur\(3px\)/, "Leaving restores the blur");
  await page.locator('[data-story="label"]').click();
  await page.locator('.story-viewer[open] .art-label').waitFor();
  await page.getByRole('button', { name: 'تكبير', exact: true }).click();
  assert.equal(await page.locator('.viewer-art').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a), 1.5);
  const area = await page.locator('.viewer-viewport').boundingBox();
  await page.mouse.move(area.x + 20, area.y + 20);
  await page.mouse.down();
  await page.mouse.move(area.x + 60, area.y + 50, { steps: 5 });
  await page.mouse.up();
  assert(await page.locator('.viewer-art').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).e > 20), 'The enlarged image can be dragged');
  await page.getByRole('button', { name: 'إعادة الحجم والموضع' }).click();
  assert.equal(await page.locator('.viewer-art').evaluate(el => new DOMMatrix(getComputedStyle(el).transform).a), 1);
  await page.keyboard.press('Escape');
  await page.locator('.story-viewer').waitFor({ state: 'detached' });
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-story')), 'label', 'Closing restores focus to the picture');

  const fullLength = await page.locator(".living-stem").evaluate(el => el.getTotalLength());
  const extent = () => page.locator(".living-stem").evaluate((el, full) => el.getTotalLength()/full, fullLength);
  await page.locator('[data-node="nutrition"]').click();
  await page.waitForTimeout(140);
  assert.equal(await page.locator(".branch-canopy").getAttribute("inert"), "");
  assert.deepEqual(await page.locator(".tree-link:visible").evaluateAll(links => links.map(link => link.dataset.node)), ["nutrition"]);
  const early = await extent();
  await page.waitForTimeout(180);
  const later = await extent();
  assert(later < early && later > 0, "The whole bough retracts before unmounting");
  assert(await page.locator(".living-leaves").evaluateAll(leaves =>
    leaves[0].getBoundingClientRect().width > 0 &&
    leaves.at(-1).getBoundingClientRect().width < leaves[0].getBoundingClientRect().width,
  ), "The distal leaves fold first as the stem retraces its growing tip");

  await page.locator(".living-stem").evaluate(el => { window.returningStem = el; });
  // Dispatch during camera movement so Playwright does not wait for it to settle.
  await page.locator('[data-node="nutrition"]').dispatchEvent("click", { detail: 1 });
  const resumed = await extent();
  assert(Math.abs(resumed - later) < .14, "Reopening resumes from the visible position");
  assert(await page.locator(".living-stem").evaluate(el => el === window.returningStem));
  await page.waitForTimeout(450);
  assert(await extent() > resumed, "Reopening plays growth forwards");
  await page.locator(".back-link").click();
  await page.waitForSelector('.orbital-scene[data-returning="false"]');
  assert.equal(await page.locator(".branch-canopy").count(), 0);

  assert.equal(await page.locator(".tree-link:visible").count(), 6, "Sibling labels return after the bough has fully folded");

  // Browser history must use the same return, including a branch still growing.
  await page.locator('[data-node="progress"]').click();
  await page.waitForTimeout(350);
  await page.goBack();
  await page.waitForSelector('.orbital-scene[data-returning="true"]');
  await page.waitForSelector('.orbital-scene[data-returning="false"]');
  assert.equal(await page.locator(".branch-canopy").count(), 0);
  await page.goForward();
  await page.locator('[data-story="progress"]').waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator(".back-link").click();
  await page.waitForSelector('.orbital-scene[data-returning="false"]');
  assert.equal(await page.locator(".branch-canopy").count(), 0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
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
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("request", (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame())
        documents.push(request.url());
    });
    await verifyBranchReturn(page);
    for (const lang of ["ar", "en"]) {
      await page.goto(url(lang + "/"));
      await page.waitForSelector('[data-phase="overview"]');
      await inspect(page);
      await verifyMeadow(page);
      const tree = page.locator(".tree-silhouette img");
      assert(
        await tree.evaluate((img) => img.complete && img.naturalWidth > 0),
      );
      assert.equal(await page.locator(".sky-toggle").count(), 0);
      assert.equal(await page.locator(".meteor-field i").first().evaluate(el => getComputedStyle(el).animationPlayState), "running");
      const before = documents.length;
      const originalPath = new URL(page.url()).pathname;
      for (const [group, stories] of Object.entries(groups)) {
        if (await page.locator(".back-link").count()) {
          await page.locator(".back-link").click();
          await page.waitForSelector('.orbital-scene[data-returning="false"]');
        }
        assert.equal(await page.locator(".section-switcher").count(), 0, "Categories must live on the tree");
        await page.locator(`[data-node="${group}"]`).click();
        await page.mouse.move(10, 10);
        await page.waitForSelector(`[data-active="${group}"] .subbranch-node`);
        await page.waitForTimeout(1750);
        await fit(page);
        assert.equal(await page.locator(".living-stem").evaluate(el => getComputedStyle(el).stroke), "rgb(198, 199, 206)", "The growing bough must use the tree material");
        assert(await page.locator(".living-leaves").count() > 10, "A bough carries foliage");
        if (group === "nutrition") {
          const camera = page.locator(".orbit-camera");
          await page.waitForFunction(() => {
            const matrix = new DOMMatrix(
              getComputedStyle(
                document.querySelector(".orbit-camera"),
              ).transform,
            );
            return matrix.m41 < -100 && matrix.a > 0.5;
          });
          assert(
            (await camera.evaluate((el) => el.getBoundingClientRect().x)) < 0,
          );
          assert.match(
            await page
              .locator('[data-story="label"] .branch-photo')
              .evaluate((el) => getComputedStyle(el).filter),
            /blur\(3px\)/,
          );
        }
        for (const story of stories) {
          await page.locator(`[data-story="${story}"]`).hover();
          await page.waitForFunction(id => {
            const photo = document.querySelector(`[data-story="${id}"] .branch-photo`);
            return getComputedStyle(photo).filter.includes("blur(0px)");
          }, story);
          await page.locator(`[data-story="${story}"]`).click();
          await page.locator(`.story-viewer[open] .art-${story}`).waitFor();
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
          await page.locator('.viewer-close').click();
          await page.locator('.story-viewer').waitFor({ state: 'detached' });
          await page.waitForFunction(group => location.hash === `#${group}`, group);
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
      await page.locator('[data-story="day"]').click();
      await page.waitForSelector(".art-day");
      await page.goBack();
      await page.locator('.story-viewer').waitFor({ state: 'detached' });
      await page.goForward();
      await page.waitForSelector(".art-day");
      await page.reload();
      await page.waitForSelector(".art-day");
      await page.locator('.viewer-close').click();
      await page.locator('.story-viewer').waitFor({ state: 'detached' });
      await page.locator(".back-link").click();
      await page.locator('[data-node="nutrition"]').waitFor();
      await page.locator('[data-node="nutrition"]').focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.activeElement?.getAttribute('data-story') === 'meal');
      assert.equal(
        await page.evaluate(() =>
          document.activeElement?.getAttribute("data-story"),
        ),
        "meal",
      );
      await page.keyboard.press('Enter');
      await page.locator('.art-meal').waitFor();
      await page.keyboard.press('Escape');
      await page.locator('.story-viewer').waitFor({ state: 'detached' });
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
        await verifyMeadow(mobile);
        await mobile.locator('[data-node="nutrition"]').tap();
        await mobile.locator(".subbranch-node").first().waitFor();
        await fit(mobile);
        await mobile.locator('[data-story="cycling"]').tap();
        await mobile.locator(".art-cycling").waitFor();
        await fit(mobile);
        assert(await mobile.locator('.viewer-art').evaluate(el => {
          const art = el.getBoundingClientRect();
          const frame = el.parentElement.getBoundingClientRect();
          return art.top >= frame.top && art.bottom <= frame.bottom && art.left >= frame.left && art.right <= frame.right;
        }), 'The original image must fit before zooming');
        await inspect(mobile);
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
    await fallback.locator("[data-story=chat]").click();
    await fallback.locator(".art-chat").waitFor();

    const staticPage = await browser.newPage({ javaScriptEnabled: false });
    await staticPage.goto(url("ar/"));
    assert.equal(
      await staticPage.locator(".static-explorer article").count(),
      25,
    );
    console.log(
      "PASS all 25 bilingual feature stories, same-document navigation, hover, history, keyboard, reload, sliders, comparison, axe, mobile layouts, reduced motion and fallbacks.",
    );
  } finally {
    await browser.close();
  }
  const safari = await webkit.launch();
  try {
    const desktop = await safari.newPage({ viewport: { width: 1440, height: 950 } });
    await desktop.goto(url("ar/"));
    await desktop.locator(".orbit-camera[data-ready]").waitFor();
    const forced = await desktop.addStyleTag({ content:
      "html, body, body :not(iframe) { background-color: #181a1b !important; color: #e8e6e3 !important; }"
    });
    for (const selector of [".tree-roots", ".growth-fallback", ".space-ground", ".orbit-intro", ".site-bar"]) {
      assert.equal(await desktop.locator(selector).evaluate(el => getComputedStyle(el).backgroundColor),
        "rgba(0, 0, 0, 0)", `Forced dark mode covered ${selector}`);
    }
    await forced.evaluate(el => el.remove());
    await verifyBranchReturn(desktop);
    await desktop.close();
    const page = await safari.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
    });
    await page.goto(url("ar/"));
    await page.locator('[data-node="nutrition"]').tap();
    await page.locator('[data-story="label"]').tap();
    await page.locator(".art-label").waitFor();
    await page.waitForFunction(() => {
      const image = document.querySelector('[data-story="label"] .branch-photo');
      return image.complete && image.naturalWidth > 0 && getComputedStyle(image).filter.includes("blur(0px)");
    });
    await fit(page);
    await page.locator('.viewer-close').tap();
    await page.locator('.story-viewer').waitFor({ state: 'detached' });
    await page.locator('[data-node="nutrition"]').tap();
    await page.waitForSelector('.orbital-scene[data-returning="false"]');
    assert.equal(await page.locator(".branch-canopy").count(), 0);
    console.log("PASS reversed growth, interrupted return, picture blur/reveal, history and mobile touch on WebKit.");
  } finally {
    await safari.close();
  }
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
