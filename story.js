(() => {
  "use strict";

  const root = document.documentElement;
  const moduleURL = new URL("scene-renderer.js", document.currentScript.src)
    .href;
  const header = document.querySelector(".site-header");
  const hero = document.querySelector(".hero");
  const opening = hero.querySelector(".hero-sticky");
  const sequence = hero.querySelector("[data-eclipse-sequence]");
  const phaseLabel = sequence.querySelector("[data-eclipse-phase]");
  const stages = [...document.querySelectorAll("[data-scene]")];
  const sections = [
    ...document.querySelectorAll("[data-story-section], #explore, #guide"),
  ];

  let engine = null;
  let failed = false;
  let generation = 0;
  let scheduled = 0;
  let scrollAnimations = null;
  let headerHeight = header.offsetHeight;
  let stickyTop = headerHeight;
  let eclipseTravel = 1;
  let eclipsePhase = "first";
  const clamp = (value) => Math.max(0, Math.min(1, value));

  function measureOpening() {
    headerHeight = header.offsetHeight;
    const openingHeight = opening.offsetHeight;
    stickyTop = Math.min(headerHeight, innerHeight - openingHeight);
    eclipseTravel = Math.max(1, hero.offsetHeight - openingHeight - 1);
    hero.style.setProperty("--eclipse-sticky-top", `${stickyTop}px`);
    schedule();
  }

  function setEclipseLayout(enabled) {
    const wasEnabled = hero.classList.contains("eclipse-active");
    document.body.classList.toggle("motion-disabled", !enabled);
    if (enabled === wasEnabled) return;
    const before = hero.getBoundingClientRect().bottom;
    const readingBelow =
      before <= Math.max(headerHeight + 32, innerHeight * 0.45);
    hero.classList.toggle("eclipse-active", enabled);
    sequence.hidden = !enabled;
    measureOpening();
    if (readingBelow) {
      const difference = hero.getBoundingClientRect().bottom - before;
      if (Math.abs(difference) > 1) {
        window.scrollBy({ top: difference, behavior: "instant" });
      }
    }
    if (scrollAnimations) ScrollTrigger.refresh();
  }

  function update() {
    scheduled = 0;
    const viewport = innerHeight;
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= viewport * 0.45 && rect.bottom > viewport * 0.45) {
        document.body.dataset.activeSection = section.id;
      }
    }
    if (!engine) return;

    const eclipseProgress = clamp(
      (stickyTop - hero.getBoundingClientRect().top) / eclipseTravel,
    );
    if (root.dataset.motion === "playing") {
      hero.style.setProperty("--eclipse-progress", eclipseProgress);
      const phase =
        eclipseProgress < 0.43
          ? "first"
          : eclipseProgress < 0.57
            ? "total"
            : "final";
      if (phase !== eclipsePhase) {
        phaseLabel.textContent = phaseLabel.dataset[phase];
        eclipsePhase = phase;
      }
    }

    let visible = null;
    let best = 0;
    let progress = 0;
    for (const stage of stages) {
      const rect = stage.getBoundingClientRect();
      const area =
        Math.min(viewport, rect.bottom) - Math.max(headerHeight, rect.top);
      if (area <= best) continue;
      best = area;
      visible = stage;
      if (stage.dataset.scene === "hero") {
        progress = eclipseProgress;
      } else {
        const section = stage
          .closest("[data-story-section]")
          .getBoundingClientRect();
        progress = clamp(
          (viewport * 0.6 - section.top) /
            Math.max(section.height - viewport * 0.3, 1),
        );
      }
    }
    engine.update(best > 20 ? visible : null, progress);
  }

  function schedule() {
    if (!scheduled) scheduled = requestAnimationFrame(update);
  }

  function useStaticScenes() {
    failed = true;
    engine = null;
    setEclipseLayout(false);
    schedule();
  }

  async function loadRenderer() {
    if (engine || failed || root.dataset.motion === "reduced") return;
    const run = ++generation;
    try {
      const { createSceneRenderer } = await import(moduleURL);
      if (run !== generation || root.dataset.motion === "reduced") return;
      engine = createSceneRenderer(useStaticScenes);
      if (!engine) return;
      engine.setMotionPaused(root.dataset.motion === "paused");
      setEclipseLayout(true);
      schedule();
    } catch {
      if (run === generation) useStaticScenes();
    }
  }

  function syncScrollAnimations() {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (root.dataset.motion !== "playing") {
      scrollAnimations?.revert();
      scrollAnimations = null;
      return;
    }
    if (scrollAnimations) return;
    gsap.registerPlugin(ScrollTrigger);
    scrollAnimations = gsap.context(() => {
      gsap.utils.toArray(".story-copy").forEach((copy) => {
        gsap.fromTo(
          copy,
          { y: 24 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: copy.closest(".story-section"),
              start: "top 85%",
              end: "top 30%",
              scrub: 0.5,
            },
          },
        );
      });
      gsap.utils.toArray(".chat-message").forEach((bubble, index) => {
        gsap.fromTo(
          bubble,
          { y: 16 + index * 9 },
          {
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: ".scene-chat",
              start: "top 80%",
              end: "top 20%",
              scrub: 0.6,
            },
          },
        );
      });
    });
  }

  function syncMotion() {
    if (root.dataset.motion === "reduced") {
      generation++;
      engine?.destroy();
      engine = null;
      setEclipseLayout(false);
    } else if (engine) {
      engine.setMotionPaused(root.dataset.motion === "paused");
    } else {
      loadRenderer();
    }
    syncScrollAnimations();
    schedule();
  }

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", measureOpening, { passive: true });
  window.addEventListener("hashchange", schedule);
  document.addEventListener("visibilitychange", schedule);
  document.addEventListener(
    "toggle",
    () => {
      if (scrollAnimations) ScrollTrigger.refresh();
      schedule();
    },
    true,
  );
  document.fonts?.ready.then(() => {
    measureOpening();
    if (scrollAnimations) ScrollTrigger.refresh();
  });
  root.addEventListener("athar:motion-change", syncMotion);
  window.addEventListener("pagehide", () => {
    generation++;
    engine?.destroy();
    engine = null;
    cancelAnimationFrame(scheduled);
    scheduled = 0;
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) syncMotion();
  });

  measureOpening();
  syncScrollAnimations();
  if (root.dataset.motion === "reduced") {
    setEclipseLayout(false);
  } else if ("requestIdleCallback" in window) {
    requestIdleCallback(loadRenderer, { timeout: 900 });
  } else {
    setTimeout(loadRenderer, 80);
  }

  // Read-only measurements for browser verification.
  Object.defineProperty(window, "__atharScene", {
    get: () => ({
      frames: engine?.frameCount ?? 0,
      active: Boolean(engine),
      scene: engine?.scene ?? null,
      progress: engine?.progress ?? null,
      failed,
    }),
  });
})();
