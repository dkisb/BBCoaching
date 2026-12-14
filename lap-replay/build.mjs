// Builds public/lap-replay/index.html: one self-contained page (engine, track data, fonts, logo)
// in the site's navy and blue colours. Run with `bun run build:replay` after editing a source file.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const read = (file) => readFileSync(join(here, file), "utf8");
const base64 = (file) => readFileSync(file).toString("base64");

const HIGHLIGHT = "#4d84ff";
const LOSS = "#ff4d6a";

// Every swap must match, so a source edit that breaks the theme fails the build instead of shipping silently.
const swap = (source, pairs) =>
  pairs.reduce((out, [from, to]) => {
    if (!out.includes(from)) throw new Error(`Lap replay build: "${from}" not found`);
    return out.replaceAll(from, to);
  }, source);

const script = ["tracks", "pace", "render", "controls"].map((name) => read(`${name}.js`)).join("\n");
const licences = ["barlow-condensed", "space-grotesk"].map((name) => read(`fonts/${name}-LICENSE.txt`)).join("\n");

const page = read("frame.html")
  .replace("LOGIC", () => script)
  .replace("BBLOGO", base64(join(root, "public/images/logo.png")))
  .replace("FONTBARLOW", base64(join(here, "fonts/barlow-normal.woff2")))
  .replace("FONTSPACE", base64(join(here, "fonts/space-grotesk.woff2")))
  .replace("</body>", () => `<!--\n${licences}\n-->\n</body>`);

const themed = swap(page, [
  ["const gain='#bdfd47',loss='#ff7861'", `const gain='${HIGHLIGHT}',loss='${LOSS}'`],
  // The site starts playback when the replay scrolls into view, so it must not autoplay on load.
  ["choose(Number(el('track').value),true);", "choose(Number(el('track').value),false);"],
  ["#bdfd47", HIGHLIGHT],
  ["#ffca56", HIGHLIGHT],
  ["#9eb7b7", "#a9bdd8"],
  ["#243b40", "#1b3558"],
  ["#587075", "#58739a"],
  ["#030708", "#020a16"],
  ["#293536", "#21395a"],
  [
    "</head>",
    `<style>body{background:#061931}details{color:#a9b9d0}main{padding-bottom:2px}.replay{--bg:#0a2342;--line:#24426b;--dim:#a9b9d0;--lime:${HIGHLIGHT};--red:${LOSS};border-radius:0}</style></head>`,
  ],
]);

const out = join(root, "public/lap-replay/index.html");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, themed);
console.log(`Lap replay written to ${out} (${Math.round(themed.length / 1024)} KB)`);
