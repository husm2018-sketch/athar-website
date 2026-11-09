(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const canAnimate = () =>
    !reduced.matches && navigator.connection?.saveData !== true;

  function entrance(element) {
    if (!canAnimate()) return;
    element.setAttribute("data-entering", "");
    const last = element.matches(".hero-copy")
      ? element.lastElementChild
      : element;
    last.addEventListener(
      "animationend",
      () => element.removeAttribute("data-entering"),
      { once: true },
    );
  }
  document.querySelectorAll("[data-hero-intro]").forEach(entrance);

  if ("IntersectionObserver" in window) {
    const reveal = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entrance(entry.target);
          reveal.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -5% 0px", threshold: 0.12 },
    );
    document
      .querySelectorAll("[data-reveal]")
      .forEach((element) => reveal.observe(element));
  }

  document.querySelectorAll("[data-chart]").forEach((chart) => {
    const controls = chart.querySelector("[data-chart-controls]");
    const buttons = [...controls.querySelectorAll("[data-range]")];
    const plots = [...chart.querySelectorAll("[data-chart-plot]")];
    controls.hidden = false;
    for (const button of buttons) {
      button.addEventListener("click", () => {
        const selected = button.dataset.range;
        if (button.getAttribute("aria-pressed") === "true") return;
        buttons.forEach((item) =>
          item.setAttribute("aria-pressed", String(item === button)),
        );
        plots.forEach((plot) => {
          plot.hidden = plot.dataset.chartPlot !== selected;
        });
        const visible = plots.find((plot) => !plot.hidden);
        if (!canAnimate()) return;
        visible.setAttribute("data-drawing", "");
        visible.addEventListener(
          "animationend",
          () => visible.removeAttribute("data-drawing"),
          { once: true },
        );
      });
    }
    if ("IntersectionObserver" in window && canAnimate()) {
      const draw = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          if (canAnimate()) {
            const visible = plots.find((plot) => !plot.hidden);
            visible.setAttribute("data-drawing", "");
            visible.addEventListener(
              "animationend",
              () => visible.removeAttribute("data-drawing"),
              { once: true },
            );
          }
          draw.disconnect();
        },
        { threshold: 0.28 },
      );
      draw.observe(chart);
    }
  });

  const steps = [...document.querySelectorAll("[data-workout-step]")];
  const captions = [...document.querySelectorAll("[data-workout-caption]")];
  if (steps.length) {
    let active = -1;
    let frame = 0;

    function syncWorkoutStep() {
      frame = 0;
      const readingLine = window.innerHeight * 0.42;
      let next = 0;
      for (const [index, step] of steps.entries()) {
        if (step.getBoundingClientRect().top > readingLine) break;
        next = index;
      }
      if (next === active) return;
      active = next;
      steps.forEach((step, index) => {
        step.toggleAttribute("data-current", index === active);
      });
      captions.forEach((caption, index) => {
        caption.hidden = index !== active;
      });
    }

    function scheduleWorkoutStep() {
      if (!frame) frame = requestAnimationFrame(syncWorkoutStep);
    }

    window.addEventListener("scroll", scheduleWorkoutStep, { passive: true });
    window.addEventListener("resize", scheduleWorkoutStep);
    syncWorkoutStep();
  }
})();
