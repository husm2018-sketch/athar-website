(() => {
  "use strict";
  const root = document.documentElement;
  const ar = root.lang === "ar";
  const email = "athar.dev.app@gmail.com";
  root.classList.add("js");

  const motionToggle = document.querySelector("[data-motion-toggle]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = navigator.connection?.saveData === true;
  const motionKey = "athar-motion-paused";
  let motionPaused = false;
  try {
    motionPaused = sessionStorage.getItem(motionKey) === "true";
  } catch {
    // Motion can still be controlled on pages without storage access.
  }
  function syncMotion() {
    const reducedMotion = reduced.matches || saveData;
    root.dataset.motion = reducedMotion
      ? "reduced"
      : motionPaused
        ? "paused"
        : "playing";
    if (motionToggle) {
      const label = motionPaused
        ? motionToggle.dataset.resumeLabel
        : motionToggle.dataset.pauseLabel;
      motionToggle.hidden = reducedMotion;
      motionToggle.dataset.paused = String(motionPaused);
      motionToggle.setAttribute("aria-label", label);
      motionToggle.title = label;
    }
    root.dispatchEvent(new Event("athar:motion-change"));
  }
  motionToggle?.addEventListener("click", () => {
    motionPaused = !motionPaused;
    try {
      if (motionPaused) sessionStorage.setItem(motionKey, "true");
      else sessionStorage.removeItem(motionKey);
    } catch {
      // The current page retains the setting in memory.
    }
    syncMotion();
  });
  reduced.addEventListener("change", syncMotion);
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    try {
      motionPaused = sessionStorage.getItem(motionKey) === "true";
    } catch {
      // Keep the current setting when storage is unavailable.
    }
    syncMotion();
  });
  function syncVisibility() {
    root.toggleAttribute("data-page-hidden", document.hidden);
  }
  document.addEventListener("visibilitychange", syncVisibility);
  syncVisibility();
  syncMotion();

  const ambientRegions = document.querySelectorAll("[data-ambient-region]");
  if (ambientRegions.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        target.toggleAttribute("data-in-view", isIntersecting);
      });
    });
    ambientRegions.forEach((region) => observer.observe(region));
  }

  document.querySelectorAll("[data-current-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
  const menu = document.querySelector("[data-menu-button]");
  const nav = document.querySelector("[data-site-nav]");
  const labels = ar
    ? ["فتح القائمة", "إغلاق القائمة"]
    : ["Open menu", "Close menu"];
  function closeMenu(focus = false) {
    if (!menu || !nav) return;
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", labels[0]);
    nav.dataset.open = "false";
    if (focus) menu.focus();
  }
  if (menu && nav) {
    menu.hidden = false;
    menu.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") !== "true";
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", labels[Number(open)]);
      nav.dataset.open = String(open);
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true")
        closeMenu(true);
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".site-header")) closeMenu();
    });
    document.addEventListener("focusin", (e) => {
      if (!e.target.closest(".site-header")) closeMenu();
    });
    matchMedia("(min-width:761px)").addEventListener("change", () =>
      closeMenu(),
    );
  }
  // Preserve the equivalent document and the feature currently being read.
  document.querySelectorAll("[data-language-link]").forEach((link) => {
    link.addEventListener("click", () => {
      const topic = document.getElementById(
        document.body.dataset.guideFeature || "",
      );
      const rect = topic?.getBoundingClientRect();
      const guideFeature =
        topic?.open && rect.bottom > 80 && rect.top < innerHeight
          ? topic.id
          : "";
      const hash =
        document.body.dataset.activeFeature ||
        guideFeature ||
        document.body.dataset.activeSection ||
        location.hash.slice(1);
      const destination = new URL(link.getAttribute("href"), location.href);
      destination.hash = hash;
      link.href = destination.href;
    });
  });
  const dialog = document.querySelector(".feature-dialog");
  let opener = null;
  let oldOverflow = "";
  let featureOpen = false;
  function restoreFeatureFocus() {
    if (!featureOpen) return;
    featureOpen = false;
    document.body.style.overflow = oldOverflow;
    delete document.body.dataset.activeFeature;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
    opener = null;
  }
  function closeFeature() {
    dialog.close();
    restoreFeatureFocus();
  }
  function showFeature(id, trigger) {
    const topic = document.getElementById(id);
    if (!topic || !dialog || typeof dialog.showModal !== "function")
      return false;
    const source = topic.querySelector(".guide-answer");
    if (!source) return false;
    opener = trigger;
    dialog.querySelector("h2").textContent =
      topic.querySelector("summary span").textContent;
    dialog
      .querySelector("[data-dialog-content]")
      .replaceChildren(
        ...Array.from(source.childNodes, (node) => node.cloneNode(true)),
      );
    oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.dataset.activeFeature = id;
    featureOpen = true;
    dialog.showModal();
    dialog.querySelector("[data-dialog-close]").focus();
    return true;
  }
  if (dialog) {
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const controls = [
        ...dialog.querySelectorAll(
          'button, a[href], input, textarea, select, [tabindex="0"]',
        ),
      ].filter((el) => !el.disabled && el.getClientRects().length);
      const first = controls[0],
        last = controls[controls.length - 1];
      if (!first) {
        event.preventDefault();
        return;
      }
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    document
      .querySelector("[data-dialog-close]")
      .addEventListener("click", closeFeature);
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeFeature();
    });
    dialog.addEventListener("click", (e) => {
      const r = dialog.getBoundingClientRect();
      if (
        e.target === dialog &&
        (e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom)
      )
        closeFeature();
    });
    dialog.addEventListener("close", () => {
      if (!dialog.open) restoreFeatureFocus();
    });
  }
  document.querySelectorAll("[data-feature]").forEach((link) => {
    link.addEventListener("click", (e) => {
      if (showFeature(link.dataset.feature, link)) e.preventDefault();
    });
  });
  document.querySelectorAll(".guide-group").forEach((group) => {
    group.open = false;
  });
  document.querySelectorAll(".guide-topic").forEach((topic) => {
    topic.addEventListener("toggle", () => {
      if (topic.open) document.body.dataset.guideFeature = topic.id;
      else if (document.body.dataset.guideFeature === topic.id)
        delete document.body.dataset.guideFeature;
    });
  });
  function revealHash() {
    let id;
    try {
      id = decodeURIComponent(location.hash.slice(1));
    } catch {
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    if (target.matches("details")) target.open = true;
    let parent = target.parentElement;
    while (parent) {
      if (parent.matches("details")) parent.open = true;
      parent = parent.parentElement;
    }
    requestAnimationFrame(() =>
      target.scrollIntoView({ block: "start", behavior: "instant" }),
    );
  }
  window.addEventListener("hashchange", revealHash);
  if (location.hash) {
    revealHash();
    document.fonts?.ready.then(revealHash);
  }
  // Use the section at the reading line just below the sticky header.
  const anchors = document.querySelectorAll(".document-page main section[id]");
  if (anchors.length) {
    const header = document.querySelector(".site-header");
    let anchorFrame = 0;
    function updateAnchor() {
      anchorFrame = 0;
      const readingLine = header.getBoundingClientRect().bottom + 60;
      let current = "";
      for (const anchor of anchors) {
        if (anchor.getBoundingClientRect().top > readingLine) break;
        current = anchor.id;
      }
      document.body.dataset.activeSection = current;
    }
    function scheduleAnchor() {
      if (!anchorFrame) anchorFrame = requestAnimationFrame(updateAnchor);
    }
    window.addEventListener("scroll", scheduleAnchor, { passive: true });
    window.addEventListener("resize", scheduleAnchor, { passive: true });
    document.fonts?.ready.then(scheduleAnchor);
    scheduleAnchor();
  }
  const form = document.querySelector("[data-delete-form]");
  if (form) {
    const reason = form.querySelector("[data-delete-reason]");
    const counter = form.querySelector("[data-reason-counter]");
    reason.addEventListener("input", () => {
      counter.textContent = `${reason.value.length}/500`;
    });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const account = form.elements.namedItem("account-email").value.trim();
      const subject = ar
        ? "طلب حذف حساب أثر"
        : "Athar account deletion request";
      const body = ar
        ? [
            "مرحبًا فريق أثر،",
            "",
            "أرغب في بدء طلب حذف حسابي وبياناتي.",
            `البريد المرتبط بالحساب: ${account}`,
            `السبب (اختياري): ${reason.value.trim() || "لم يُذكر"}`,
            "",
            "أفهم أن تنفيذ الطلب يتطلب التحقق من ملكية الحساب، وأن حذف حساب أثر لا يلغي اشتراك متجر التطبيقات تلقائيًا.",
            "",
            "شكرًا.",
          ]
        : [
            "Hello Athar team,",
            "",
            "I would like to request deletion of my account and data.",
            `Account email: ${account}`,
            `Reason (optional): ${reason.value.trim() || "Not provided"}`,
            "",
            "I understand that account ownership must be verified and deleting my Athar account does not automatically cancel my app-store subscription.",
            "",
            "Thank you.",
          ];
      const href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.join("\n"))}`;
      form.querySelector("[data-repeat-email]").href = href;
      form.querySelector("[data-form-status]").hidden = false;
      form.dataset.prepared = "true";
      form.querySelector("[data-repeat-email]").click();
    });
  }
})();
