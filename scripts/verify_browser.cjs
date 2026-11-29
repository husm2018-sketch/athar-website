/* Exercise the published-file layout; no live account, email, or backend writes. */
const assert = require("node:assert/strict");
const { chromium, webkit } = require("playwright");
const BASE = (
  process.env.ATHAR_PREVIEW_URL || "http://127.0.0.1:8765/"
).replace(/\/?$/, "/");
const cases = [];
const sceneIds = [
  "day-start",
  "nutrition",
  "meal-prep",
  "calorie-cycling",
  "workouts",
  "athar-chat",
  "progress",
];
const utility = [
  "privacy-policy",
  "terms-of-service",
  "health-data",
  "delete-account",
  "support",
];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function passed(name) {
  cases.push(name);
  console.log("PASS", name);
}
async function settle(page, ms = 650) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(ms);
}
async function noOverflow(page, label) {
  const size = await page.evaluate(() => ({
    viewport: innerWidth,
    document: document.documentElement.scrollWidth,
  }));
  assert(
    size.document <= size.viewport + 1,
    `${label}: horizontal overflow ${JSON.stringify(size)}`,
  );
}
async function clickLanguage(page) {
  // The control is already visible in the sticky header. A physical click avoids
  // automation's scroll-into-view step changing which chapter the user is reading.
  const box = await page.locator("[data-language-link]").boundingBox();
  assert(
    box &&
      box.y >= 0 &&
      box.y + box.height <= (await page.viewportSize()).height,
  );
  const previousURL = page.url();
  await Promise.all([
    page.waitForURL((url) => url.href !== previousURL, { waitUntil: "load" }),
    page.mouse.click(box.x + box.width / 2, box.y + box.height / 2),
  ]);
}
async function scrollTo(page, id) {
  await page.evaluate((id) => {
    const el = document.getElementById(id);
    window.scrollTo({
      top:
        el.getBoundingClientRect().top + scrollY - (innerWidth < 761 ? 70 : 82),
      behavior: "instant",
    });
  }, id);
  await page.waitForTimeout(500);
}
async function toggleMotion(page) {
  const box = await page.locator("[data-motion-toggle]").boundingBox();
  assert(box && box.y >= 0);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}
async function verifyEclipseScroll(page) {
  await page.waitForFunction(() => window.__atharScene?.scene === "hero");
  const [lead, travel] = await page.evaluate(() => {
    const hero = document.querySelector(".hero");
    const sticky = hero.querySelector(".hero-sticky");
    const header = document.querySelector(".site-header");
    return [
      header.offsetHeight - parseFloat(getComputedStyle(sticky).top),
      hero.offsetHeight - sticky.offsetHeight - 1,
    ];
  });
  assert(travel >= 270, "The eclipse needs a visible scroll sequence");
  const art = page.locator(".hero-art");
  const label = page.locator("[data-eclipse-phase]");
  let position;
  for (const [progress, phase] of [
    [0.12, "first"],
    [0.5, "total"],
    [0.93, "final"],
    [0.12, "first"],
  ]) {
    await page.evaluate(
      (top) => window.scrollTo({ top, behavior: "instant" }),
      lead + progress * travel,
    );
    await page.waitForFunction(
      (p) =>
        window.__atharScene?.scene === "hero" &&
        Math.abs(window.__atharScene.progress - p) < 0.025,
      progress,
    );
    assert.equal(
      await label.textContent(),
      await label.getAttribute(`data-${phase}`),
    );
    const rect = await art.boundingBox();
    assert(rect.y >= 0 && rect.y + rect.height <= page.viewportSize().height);
    if (position !== undefined)
      assert(
        Math.abs(rect.y - position) < 3,
        "The eclipse stays visible while changing phase",
      );
    position = rect.y;
  }
}
async function main() {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.url().startsWith(BASE) && r.status() >= 400)
        errors.push(`${r.status()} ${r.url()}`);
    });
    for (const lang of ["ar", "en"]) {
      await page.goto(BASE + (lang === "en" ? "en/" : ""));
      await settle(page, 1600);
      assert.equal(
        await page.locator("html").getAttribute("dir"),
        lang === "ar" ? "rtl" : "ltr",
      );
      assert.equal(await page.locator(".guide-topic").count(), 49);
      assert(await page.locator(".hero h1").isVisible());
      const actions = await page.locator(".hero-actions").boundingBox();
      const art = await page.locator(".hero-art").boundingBox();
      const overlaps =
        art.x < actions.x + actions.width &&
        art.x + art.width > actions.x &&
        art.y < actions.y + actions.height &&
        art.y + art.height > actions.y;
      assert(
        !overlaps,
        "The eclipse must leave clear space for the main controls",
      );
      assert(
        art.y + art.height / 2 < page.viewportSize().height,
        "The eclipse belongs in the first view",
      );
      for (const id of [...sceneIds, ...sceneIds.slice().reverse()]) {
        await scrollTo(page, id);
        await noOverflow(page, `${lang}/${id}`);
        assert(await page.locator(`#${id} h2`).isVisible());
        assert(
          (await page.locator("canvas").count()) <= 1,
          "Only one canvas is allowed",
        );
        const images = await page
          .locator(`#${id} img`)
          .evaluateAll((imgs) =>
            imgs.every((img) => img.complete && img.naturalWidth > 0),
          );
        assert(images, `${id}: missing static fallback`);
      }
      passed(
        `${lang}: all seven chapters in both scroll directions; one renderer; complete posters`,
      );
      await scrollTo(page, "nutrition");
      const opener = page.locator("#nutrition [data-feature]");
      await opener.click();
      assert(await page.locator(".feature-dialog").isVisible());
      assert(
        (
          await page
            .locator(".feature-dialog [data-dialog-content]")
            .textContent()
        ).length > 80,
      );
      await page.keyboard.press("Tab");
      assert(
        await page
          .locator(".feature-dialog")
          .evaluate((el) => el.contains(document.activeElement)),
      );
      await page.keyboard.press("Escape");
      assert(!(await page.locator(".feature-dialog").isVisible()));
      assert(await opener.evaluate((el) => el === document.activeElement));
      passed(
        `${lang}: feature dialog, focus containment, Escape, and focus restoration`,
      );
      await clickLanguage(page);
      await settle(page, 600);
      assert.equal(new URL(page.url()).hash, "#nutrition");
      assert.equal(
        await page.locator("html").getAttribute("lang"),
        lang === "ar" ? "en" : "ar",
      );
      passed(`${lang}: language switch preserves the feature being read`);
    }
    // Menus, reading width, tablet reflow, and narrow phones in both directions.
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: width === 768 ? 1024 : 844 });
      for (const lang of ["ar", "en"]) {
        await page.goto(BASE + (lang === "en" ? "en/" : ""));
        await settle(page, 950);
        await noOverflow(page, `${width}/${lang}`);
        if (width < 761) {
          await page.locator("[data-menu-button]").click();
          assert.equal(
            await page
              .locator("[data-menu-button]")
              .getAttribute("aria-expanded"),
            "true",
          );
          await page.keyboard.press("Escape");
          assert.equal(
            await page
              .locator("[data-menu-button]")
              .getAttribute("aria-expanded"),
            "false",
          );
        }
        for (const id of sceneIds) {
          await scrollTo(page, id);
          await noOverflow(page, `${width}/${lang}/${id}`);
        }
        await scrollTo(page, "guide");
        await page.locator(".guide-group > summary").first().click();
        await page.locator(".guide-topic > summary").first().click();
        assert(
          await page.locator(".guide-topic .guide-answer").first().isVisible(),
        );
        passed(
          `${width}px ${lang}: responsive scenes, navigation, and optional guide`,
        );
      }
    }
    for (const lang of ["ar", "en"]) {
      for (const slug of utility) {
        await page.goto(BASE + (lang === "en" ? "en/" : "") + slug + "/");
        await settle(page, 100);
        assert.equal(await page.locator("h1").count(), 1);
        await noOverflow(page, `${lang}/${slug}`);
      }
      await page.goto(
        BASE + (lang === "en" ? "en/" : "") + "privacy-policy/#section-6",
      );
      await settle(page, 150);
      await clickLanguage(page);
      await settle(page, 200);
      assert.equal(new URL(page.url()).hash, "#section-6");
      passed(
        `${lang}: all utility routes and stable legal-section language links`,
      );
    }
    for (const lang of ["ar", "en"]) {
      await page.goto(BASE + (lang === "en" ? "en/" : "") + "delete-account/");
      await settle(page, 50);
      // Cancel only the mailto click. The actual form validation, formatting, and status UI run.
      await page.evaluate(() =>
        document.addEventListener(
          "click",
          (event) => {
            const a = event.target.closest('a[href^="mailto:"]');
            if (a) {
              event.preventDefault();
              window.__capturedEmail = a.href;
            }
          },
          true,
        ),
      );
      await page.locator("[data-delete-form] button[type=submit]").click();
      assert(!(await page.locator("[data-form-status]").isVisible()));
      await page.locator("#account-email").fill("preview@example.com");
      await page.locator("#deletion-reason").fill("اختبار & test?");
      await page.locator("[data-delete-form] button[type=submit]").click();
      assert(await page.locator("[data-form-status]").isVisible());
      const mail = await page.evaluate(() => window.__capturedEmail);
      assert(mail.startsWith("mailto:athar.dev.app@gmail.com?"));
      const query = new URLSearchParams(mail.split("?")[1]);
      assert(query.get("body").includes("preview@example.com"));
      assert(query.get("body").includes("اختبار & test?"));
      assert.equal(
        await page.evaluate(() => localStorage.length + sessionStorage.length),
        0,
      );
      passed(
        `${lang}: deletion validates and prepares localized mail without sending or persisting data`,
      );
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(BASE);
    await settle(page, 1200);
    await verifyEclipseScroll(page);
    passed(
      "Desktop eclipse moves through all three phases and reverses with scroll",
    );
    const opening = page.locator(".hero-art");
    const frame = await opening.screenshot();
    await sleep(750);
    assert(
      !(await opening.screenshot()).equals(frame),
      "The visible orbits keep moving between scrolls",
    );
    const motionControl = page.locator("[data-motion-toggle]");
    await toggleMotion(page);
    assert.equal(await motionControl.getAttribute("data-paused"), "true");
    await settle(page, 350);
    const pausedFrames = await page.evaluate(() => window.__atharScene.frames);
    await sleep(400);
    assert.equal(
      await page.evaluate(() => window.__atharScene.frames),
      pausedFrames,
      "Pause freezes the eclipse",
    );
    await scrollTo(page, "nutrition");
    await clickLanguage(page);
    await settle(page, 1200);
    assert.equal(new URL(page.url()).hash, "#nutrition");
    assert.equal(await motionControl.getAttribute("data-paused"), "true");
    await page.waitForFunction(() => window.__atharScene.scene === "nutrition");
    const frozen = await page.evaluate(() => window.__atharScene.frames);
    await sleep(450);
    assert.equal(
      await page.evaluate(() => window.__atharScene.frames),
      frozen,
      "Pause also freezes feature scenes",
    );
    await toggleMotion(page);
    await page.waitForFunction(
      (previous) => window.__atharScene.frames > previous + 2,
      frozen,
    );
    passed(
      "Global pause and resume follow the reader across scenes and languages",
    );

    for (const id of sceneIds.filter((id) => id !== "athar-chat")) {
      await scrollTo(page, id);
      const art = page.locator(`#${id} [data-scene]`);
      const type = await art.getAttribute("data-scene");
      await page.waitForFunction(
        (value) => window.__atharScene.scene === value,
        type,
      );
      const still = await art.screenshot();
      await sleep(550);
      assert(
        !(await art.screenshot()).equals(still),
        `${id} should animate without scrolling`,
      );
    }
    await scrollTo(page, "athar-chat");
    assert.equal(
      await page
        .locator(".chat-composition")
        .evaluate((el) => getComputedStyle(el).animationPlayState),
      "running",
    );
    passed("Each visible feature scene moves while the page is at rest");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(BASE + "en/");
    await settle(page, 1100);
    await verifyEclipseScroll(page);
    passed("The eclipse remains visible and reversible on a narrow phone");
    await scrollTo(page, "guide");
    await settle(page, 700);
    const outsideBefore = await page.evaluate(() => window.__atharScene.frames);
    await sleep(500);
    assert.equal(
      await page.evaluate(() => window.__atharScene.frames),
      outsideBefore,
    );
    passed("Offscreen WebGL stops while the guide retains its light animation");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await settle(page, 100);
    assert.equal(await page.locator("canvas").count(), 0);
    assert(!(await page.locator("[data-motion-toggle]").isVisible()));
    assert.equal(await page.locator(".hero.eclipse-active").count(), 0);
    await scrollTo(page, "day-start");
    assert.equal(
      await page
        .locator("#day-start .scene-poster")
        .evaluate((el) => getComputedStyle(el).opacity),
      "1",
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await settle(page, 1200);
    assert.equal(await page.locator("canvas").count(), 1);
    await page.evaluate(() =>
      document
        .querySelector("canvas")
        .dispatchEvent(new Event("webglcontextlost", { cancelable: true })),
    );
    assert.equal(await page.locator("canvas").count(), 0);
    assert(await page.locator("#day-start .scene-poster").isVisible());
    passed("Live reduced-motion changes and context-loss fallback");
    assert.deepEqual(
      errors,
      [],
      "No unexpected console errors or missing assets",
    );
    await context.close();
    for (const lang of ["ar", "en"]) {
      const nojs = await browser.newContext({
        javaScriptEnabled: false,
        viewport: { width: 390, height: 844 },
      });
      const staticPage = await nojs.newPage();
      await staticPage.goto(BASE + (lang === "en" ? "en/" : ""));
      assert(await staticPage.locator(".hero h1").isVisible());
      assert.equal(await staticPage.locator("canvas").count(), 0);
      assert(await staticPage.locator(".site-nav").isVisible());
      await staticPage.locator("#note-day-start > summary").click();
      assert(
        await staticPage.locator("#note-day-start .guide-answer").isVisible(),
      );
      await noOverflow(staticPage, `${lang}/no-js`);
      await nojs.close();
      passed(
        `${lang}: no-JavaScript story, navigation, illustrations, and guide`,
      );
    }
    const blocked = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    await blocked.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return /^webgl/.test(type) ? null : original.call(this, type, ...args);
      };
    });
    const fallback = await blocked.newPage();
    await fallback.goto(BASE);
    await settle(fallback, 1500);
    assert.equal(await fallback.locator("canvas").count(), 0);
    assert(await fallback.locator(".hero .scene-poster").isVisible());
    assert(await fallback.locator(".hero-actions .download").isVisible());
    await blocked.close();
    passed(
      "Unavailable WebGL retains the complete opening and usable controls",
    );
  } finally {
    await browser.close();
  }
  const safari = await webkit.launch({ headless: true });
  try {
    const page = await safari.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      deviceScaleFactor: 2,
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const lang of ["ar", "en"]) {
      await page.goto(BASE + (lang === "en" ? "en/" : ""));
      await settle(page, 1600);
      await noOverflow(page, "WebKit " + lang);
      await scrollTo(page, "day-start");
      await page.locator("#day-start [data-feature]").click();
      assert(await page.locator(".feature-dialog").isVisible());
      await page.locator("[data-dialog-close]").click();
      await clickLanguage(page);
      await settle(page, 250);
      assert.equal(new URL(page.url()).hash, "#day-start");
    }
    assert.deepEqual(errors, []);
    passed(
      "Mobile WebKit: both languages, scrolling, details, and language links",
    );
  } finally {
    await safari.close();
  }
  console.log(
    `\n${cases.length} browser scenarios passed. No emails sent or backend writes performed.`,
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
