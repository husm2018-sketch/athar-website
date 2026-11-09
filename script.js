(() => {
  "use strict";
  const root = document.documentElement;
  const ar = root.lang === "ar";
  const email = "athar.dev.app@gmail.com";
  root.classList.add("js");
  document.querySelectorAll("[data-current-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  const header = document.querySelector(".site-header");
  function syncHeader() {
    header?.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  const menu = document.querySelector("[data-menu-button]");
  const nav = document.querySelector("[data-site-nav]");
  const labels = ar
    ? ["فتح القائمة", "إغلاق القائمة"]
    : ["Open menu", "Close menu"];
  function setMenu(open, restoreFocus = false) {
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", labels[Number(open)]);
    nav.dataset.open = String(open);
    if (open) nav.querySelector("a").focus({ preventScroll: true });
    else if (restoreFocus) menu.focus({ preventScroll: true });
  }
  if (menu && nav) {
    menu.hidden = false;
    menu.addEventListener("click", () => setMenu(nav.dataset.open !== "true"));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.dataset.open === "true")
        setMenu(false, true);
    });
    document.addEventListener("click", (event) => {
      if (!header.contains(event.target) && nav.dataset.open === "true")
        setMenu(false);
    });
    document.addEventListener("focusin", (event) => {
      if (!header.contains(event.target) && nav.dataset.open === "true")
        setMenu(false);
    });
    matchMedia("(min-width: 861px)").addEventListener("change", () =>
      setMenu(false),
    );
  }

  function readHash() {
    try {
      return decodeURIComponent(location.hash.slice(1));
    } catch {
      return "";
    }
  }
  const formerSections = {
    "day-start": "note-day-start",
    "meal-prep": "note-prep",
    "calorie-cycling": "note-cycling",
    "athar-chat": "note-chat-start",
  };
  function revealHash() {
    const id = readHash();
    if (!id) return;
    const target = document.getElementById(id);
    const guide = document.body.dataset.featureGuide;
    if (
      !target &&
      guide &&
      (Object.hasOwn(formerSections, id) ||
        /^(note|guide)-[a-z0-9-]+$/.test(id))
    ) {
      const destination = new URL(guide, location.href);
      destination.hash = formerSections[id] || id;
      location.replace(destination);
      return;
    }
    if (!target) return;
    if (target instanceof HTMLDetailsElement) target.open = true;
    if (
      target.classList.contains("anchor-alias") &&
      target.nextElementSibling instanceof HTMLDetailsElement
    ) {
      target.nextElementSibling.open = true;
    }
    let parent = target.parentElement;
    while (parent) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
      parent = parent.parentElement;
    }
    if (target.matches("details, .anchor-alias")) {
      requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    }
  }
  window.addEventListener("hashchange", revealHash);
  revealHash();

  function activeFragment() {
    const line = (header?.offsetHeight ?? 74) + 52;
    const topic = Array.from(
      document.querySelectorAll(".guide-topic[open]"),
    ).find((entry) => {
      const rect = entry.getBoundingClientRect();
      return rect.top < innerHeight * 0.68 && rect.bottom > line;
    });
    if (topic) return topic.id;
    const explicit = document.getElementById(readHash());
    if (explicit && Math.abs(explicit.getBoundingClientRect().top - line) < 80)
      return explicit.id;
    let section = "";
    for (const candidate of document.querySelectorAll(
      "main section[id], main #progress",
    )) {
      if (candidate.getBoundingClientRect().top > line) break;
      section = candidate.id;
    }
    return section;
  }
  document.querySelectorAll("[data-language-link]").forEach((link) => {
    link.addEventListener("click", () => {
      const destination = new URL(link.getAttribute("href"), location.href);
      destination.hash = activeFragment();
      link.href = destination.href;
    });
  });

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
