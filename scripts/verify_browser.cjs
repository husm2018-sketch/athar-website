const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const axePath = require.resolve("axe-core/axe.min.js");
const base = new URL(process.env.ATHAR_PREVIEW_URL || "http://127.0.0.1:8765/");
const marketing = ["", "features/", "coaches/", "pricing/"];
const documents = [
  "support/",
  "privacy-policy/",
  "terms-of-service/",
  "health-data/",
  "delete-account/",
];

function url(language, route = "") {
  return new URL((language === "en" ? "en/" : "") + route, base).href;
}

async function visit(page, language, route = "") {
  const response = await page.goto(url(language, route), { waitUntil: "load" });
  assert(response?.ok(), `HTTP error for ${language}/${route}`);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator("html").getAttribute("lang"), language);
  assert.equal(
    await page.locator("html").getAttribute("dir"),
    language === "ar" ? "rtl" : "ltr",
  );
  assert(
    await page.locator("h1").isVisible(),
    `Missing heading for ${language}/${route}`,
  );
}

async function noOverflow(page, name) {
  const size = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    innerWidth,
  ]);
  assert(
    size[0] <= size[1] + 1,
    `Overflow on ${name} (${size[0]} > ${size[1]})`,
  );
}

async function switchLanguage(page) {
  const link = page.locator(".site-header [data-language-link]");
  const box = await link.boundingBox();
  const previous = page.url();
  await Promise.all([
    page.waitForURL((destination) => destination.href !== previous, {
      waitUntil: "load",
    }),
    page.mouse.click(box.x + box.width / 2, box.y + box.height / 2),
  ]);
}

async function accessibility(page, name) {
  await page.addScriptTag({ path: axePath });
  const problems = await page.evaluate(async () => {
    const report = await axe.run({
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21aa", "best-practice"],
      },
    });
    return report.violations.map(({ id, nodes }) => ({
      id,
      elements: nodes.map((node) => node.target.join(" ")),
    }));
  });
  assert.deepEqual(problems, [], `Accessibility findings on ${name}`);
}

async function verifyDeletion(page, language) {
  await visit(page, language, "delete-account/");
  await page.evaluate(() => {
    document.addEventListener(
      "click",
      (event) => {
        const link = event.target.closest('a[href^="mailto:"]');
        if (!link) return;
        event.preventDefault();
        window.preparedMail = link.href;
      },
      true,
    );
  });
  const form = page.locator("[data-delete-form]");
  await form.locator("button[type=submit]").click();
  assert(!(await page.locator("[data-form-status]").isVisible()));
  await page.locator("#account-email").fill("preview@example.com");
  await page.locator("#deletion-reason").fill("اختبار & review only?");
  await form.locator("button[type=submit]").click();
  const prepared = await page.evaluate(() => window.preparedMail);
  assert(prepared.startsWith("mailto:athar.dev.app@gmail.com?"));
  const fields = new URLSearchParams(prepared.split("?")[1]);
  assert(fields.get("body").includes("preview@example.com"));
  assert(fields.get("body").includes("اختبار & review only?"));
  assert(await page.locator("[data-form-status]").isVisible());
  assert.equal(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
    0,
  );
}

async function verifyWorkoutMotion(browser, language, viewport) {
  const page = await browser.newPage({
    viewport,
    reducedMotion: "no-preference",
  });
  try {
    await page.addInitScript(() => {
      window.atharAnimations = [];
      addEventListener("animationstart", (event) => {
        const plot = event.target.closest("[data-chart-plot]");
        window.atharAnimations.push([
          event.animationName,
          plot?.dataset.chartPlot,
        ]);
      });
    });
    await visit(page, language);
    await page.waitForFunction(() =>
      window.atharAnimations.some(([name]) => name === "enter-up"),
    );
    for (const index of [0, 1, 2, 1, 0]) {
      const step = page.locator(`[data-workout-step="${index}"]`);
      await step.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        window.scrollTo({
          top: scrollY + rect.top + rect.height / 2 - innerHeight * 0.42,
          behavior: "instant",
        });
      });
      await page.waitForSelector(
        `[data-workout-step="${index}"][data-current]`,
      );
      assert(
        await page.locator(`[data-workout-caption="${index}"]`).isVisible(),
      );
    }
    await page.locator('[data-range="eight"]').click();
    await page.waitForFunction(() =>
      window.atharAnimations.some(
        ([name, plot]) => name === "draw-chart" && plot === "eight",
      ),
    );
    await page.setViewportSize({ width: 768, height: 1024 });
    await noOverflow(page, `resized ${language} home`);
  } finally {
    await page.close();
  }
}

async function main() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      reducedMotion: "reduce",
    });
    const failures = [];
    page.on("pageerror", (error) => failures.push(error.message));
    page.on("response", (response) => {
      if (response.url().startsWith(base.origin) && response.status() >= 400)
        failures.push(response.url());
    });

    for (const language of ["ar", "en"]) {
      for (const route of [...marketing, ...documents]) {
        await visit(page, language, route);
        await noOverflow(page, `${language}/${route}`);
        await accessibility(page, `${language}/${route}`);
        console.log(
          `PASS route and accessibility ${language}/${route || "home"}`,
        );
      }
      await visit(page, language, "pricing/");
      assert.match(
        await page.locator(".price bdi").textContent(),
        language === "ar" ? /١٩ ر\.س/ : /SAR 19/,
      );
      assert.equal(await page.locator(".price-card").count(), 1);
      await visit(page, language, "coaches/");
      const sharing = await page
        .locator('a[href*="coach-sharing"]')
        .getAttribute("href");
      assert.equal(
        new URL(sharing, page.url()).href,
        new URL("coach-sharing/?sharing=1", base).href,
      );
      await verifyDeletion(page, language);
      console.log(
        `PASS confirmed pricing, coach consent link, and deletion message ${language}`,
      );
    }

    for (const width of [320, 390, 768, 1920]) {
      await page.setViewportSize({ width, height: width >= 768 ? 1024 : 844 });
      for (const language of ["ar", "en"]) {
        for (const route of marketing) {
          await visit(page, language, route);
          await noOverflow(page, `${width}px ${language}/${route}`);
        }
      }
      console.log(`PASS both languages and all marketing pages at ${width}px`);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await visit(page, "ar");
    const menu = page.locator("[data-menu-button]");
    await menu.focus();
    await page.keyboard.press("Enter");
    assert.equal(await menu.getAttribute("aria-expanded"), "true");
    assert(
      await page
        .locator(".site-nav a")
        .first()
        .evaluate((el) => el === document.activeElement),
    );
    await page.keyboard.press("Escape");
    assert.equal(await menu.getAttribute("aria-expanded"), "false");
    assert(await menu.evaluate((el) => el === document.activeElement));
    console.log("PASS mobile keyboard menu and focus return");

    await page.locator('[data-range="eight"]').focus();
    await page.keyboard.press("Enter");
    assert(await page.locator("#chart-eight").isVisible());
    assert(!(await page.locator("#chart-four").isVisible()));
    assert.equal(
      await page.locator('[data-range="eight"]').getAttribute("aria-pressed"),
      "true",
    );
    await page.locator(".method summary").first().click();
    assert(await page.locator(".method[open] p").isVisible());
    await page.locator(".faq-section summary").first().click();
    assert(
      await page.locator(".faq-section details[open] .faq-answer").isVisible(),
    );
    console.log("PASS keyboard chart range, nutrition disclosure, and FAQ");

    await page.goto(url("ar", "#meal-prep"));
    await page.waitForURL("**/features/#note-prep");
    assert(await page.locator("#note-prep[open]").isVisible());
    await switchLanguage(page);
    assert.equal(page.url(), url("en", "features/#note-prep"));
    assert(await page.locator("#note-prep[open]").isVisible());
    await visit(page, "ar", "privacy-policy/#section-6");
    await switchLanguage(page);
    assert.equal(page.url(), url("en", "privacy-policy/#section-6"));
    console.log(
      "PASS legacy feature links, localized open guide, and legal anchor",
    );

    await visit(page, "en");
    assert.equal(await page.locator("[data-entering]").count(), 0);
    assert.equal(await page.locator("canvas").count(), 0);
    assert.deepEqual(failures, []);
    await page.close();
    const noJS = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const staticPage = await noJS.newPage();
    await visit(staticPage, "ar");
    assert(await staticPage.locator(".site-nav").isVisible());
    assert(await staticPage.locator("#chart-four").isVisible());
    assert(!(await staticPage.locator("[data-chart-controls]").isVisible()));
    assert.equal(
      await staticPage
        .locator(".hero-copy .button-primary")
        .getAttribute("href"),
      "https://apps.apple.com/app/id6775532020",
    );
    await noJS.close();
    console.log(
      "PASS reduced motion and static no-script navigation and content",
    );
    await verifyWorkoutMotion(browser, "ar", { width: 1440, height: 960 });
    await verifyWorkoutMotion(browser, "en", { width: 390, height: 844 });
    console.log(
      "PASS hero entrance, workout captions in both scroll directions, chart motion, and resize",
    );
  } finally {
    await browser.close();
  }

  const safari = await webkit.launch();
  try {
    const page = await safari.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      deviceScaleFactor: 2,
      reducedMotion: "reduce",
    });
    for (const language of ["ar", "en"]) {
      for (const route of marketing) {
        await visit(page, language, route);
        await noOverflow(page, `WebKit ${language}/${route}`);
      }
    }
    console.log("PASS mobile WebKit, both languages and all marketing routes");
  } finally {
    await safari.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
