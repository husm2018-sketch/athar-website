"use client";

import { useEffect } from "react";

export function GuideAnchors() {
  useEffect(() => {
    const languageLink = document.querySelector<HTMLAnchorElement>(
      "[data-guide-language]",
    );
    function reveal() {
      const hash = location.hash;
      if (languageLink) languageLink.hash = hash;
      const id = hash.slice(1);
      if (!id) return;
      const target = document.getElementById(id);
      const entry = target?.closest("details");
      if (entry) {
        entry.open = true;
        entry.scrollIntoView({ block: "start" });
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  return null;
}
