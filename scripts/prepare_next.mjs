import { cp, mkdir, readFile, writeFile } from "node:fs/promises";

await mkdir("public", { recursive: true });
await cp("assets", "public/assets", { recursive: true });
await cp("favicon.ico", "public/favicon.ico");
await Promise.all([
  cp(
    "node_modules/@fontsource-variable/manrope/LICENSE",
    "public/assets/fonts/MANROPE-OFL.txt",
  ),
  cp(
    "node_modules/@fontsource/ibm-plex-sans-arabic/LICENSE",
    "public/assets/fonts/IBM-PLEX-OFL.txt",
  ),
]);

const rootFonts = [
  ["@fontsource-variable/manrope", "manrope-latin-wght-normal.woff2"],
  ...[400, 500, 600].map(weight => [
    "@fontsource/ibm-plex-sans-arabic",
    `ibm-plex-sans-arabic-arabic-${weight}-normal.woff2`,
  ]),
];
await Promise.all([
  ...rootFonts.map(([source, name]) => cp(`node_modules/${source}/files/${name}`, `public/assets/fonts/${name}`)),
  cp("src/styles/root-document.css", "public/assets/fonts/root-document.css"),
]);
const base = process.env.ATHAR_BASE_PATH ?? "";

// The embedded editions use the same content and interactions as the public
// documents. Style them before first paint, including in the dev preview.
const pages = ["support", "pricing", "privacy-policy", "terms-of-service", "health-data", "health-methodology", "delete-account"];
for (const file of ["styles.css", "documents.css", "marketing.css", "script.js", "product.js"]) {
  await cp(file, `public/${file}`);
}
for (const prefix of ["", "en/"]) {
  for (const name of pages) {
    const folder = `${prefix}${name}`;
    const html = await readFile(`${folder}/index.html`, "utf8");
    await mkdir(`public/${folder}`, { recursive: true });
    await writeFile(`public/${folder}/tree.html`, html.replace("</head>", `
      <meta name="robots" content="noindex">
      <meta name="color-scheme" content="only dark">
      <meta name="darkreader-lock">
      <link rel="stylesheet" href="${base}/assets/fonts/root-document.css">
    </head>`));
  }
}
