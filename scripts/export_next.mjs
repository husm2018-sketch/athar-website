import { cp, mkdir, readFile, writeFile } from "node:fs/promises";

const support = [
  "privacy-policy",
  "terms-of-service",
  "health-data",
  "delete-account",
  "support",
  "pricing",
];
const files = [
  "coach-sharing",
  ...support,
  ...support.map((page) => `en/${page}`),
  "404.html",
  "privacy.html",
  "terms.html",
  "support.html",
  "guidelines.html",
  "logo.png",
  "styles.css",
  "documents.css",
  "marketing.css",
  "script.js",
  "robots.txt",
];
for (const file of files) await cp(file, `out/${file}`, { recursive: true });
await writeFile("out/.nojekyll", "");

// Old Arabic URLs serve the new pages even without JavaScript.
const base = process.env.ATHAR_BASE_PATH ?? "";
for (const alias of ["", "features/"]) {
  const canonical = `ar/${alias}`;
  const html = await readFile(`out/${canonical}index.html`, "utf8");
  const url = JSON.stringify(`${base}/${canonical}`);
  const normalize = `<script>history.replaceState(history.state,"",${url}+location.search+location.hash)</script>`;
  await mkdir(`out/${alias}`, { recursive: true });
  await writeFile(
    `out/${alias}index.html`,
    html.replace("</head>", normalize + "</head>"),
  );
}

// Keep the former public URL usable while the explorer presents daily rhythm.
for (const lang of ["ar", "en"]) {
  await mkdir(`out/${lang}/business`, { recursive: true });
  await cp(
    `out/${lang}/features/rhythm/index.html`,
    `out/${lang}/business/index.html`,
  );
}
