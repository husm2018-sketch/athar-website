import { cp, mkdir } from "node:fs/promises";

await mkdir("public", { recursive: true });
await cp("assets", "public/assets", { recursive: true });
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
