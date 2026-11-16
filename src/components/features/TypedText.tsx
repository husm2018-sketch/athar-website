"use client";
import { useEffect, useRef } from "react";

export function TypedText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const output = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = output.current;
    if (!el) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const started = performance.now();
    const duration = Math.min(1500, 400 + text.length * 8);
    const letters = [...text];
    function finish() {
      cancelAnimationFrame(frame);
      if (el) {
        el.textContent = text;
        el.dataset.typing = "false";
      }
    }
    function draw(now: number) {
      if (!el) return;
      const count = Math.min(
        letters.length,
        Math.ceil(((now - started) / duration) * letters.length),
      );
      el.textContent = letters.slice(0, count).join("");
      el.dataset.typing = String(count < letters.length);
      if (count < letters.length) frame = requestAnimationFrame(draw);
    }
    if (preference.matches) finish();
    else {
      el.textContent = "";
      frame = requestAnimationFrame(draw);
    }
    preference.addEventListener("change", finish);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", finish);
    };
  }, [text]);
  return (
    <span className={`typed-copy ${className}`}>
      <span className="typed-reserve">{text}</span>
      <span ref={output} aria-hidden="true" className="typed-ink">
        {text}
      </span>
    </span>
  );
}
