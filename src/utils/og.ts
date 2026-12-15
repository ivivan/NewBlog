// Build-time social cards (Open Graph / X): 1200×630 PNGs drawn with satori + resvg.
// Chinese text uses Noto Sans SC from @fontsource. The font is split into ~100 subsets by
// unicode range, so only the subsets whose characters appear on a card are loaded.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { siteConfig } from "../config/content";

const require = createRequire(import.meta.url);
const notoDir = dirname(require.resolve("@fontsource/noto-sans-sc/package.json"));
const monoDir = dirname(require.resolve("@fontsource/jetbrains-mono/package.json"));

// Light theme tokens from src/styles/global.css.
const C = {
  page: "#f7f4ee",
  ink: "#1f1b16",
  ink2: "#5e554a",
  ink3: "#7b7266",
  accent: "#2f5d46",
  line: "#e3ded6",
};

const CONTENT_W = 1200 - 84 * 2;

type Weight = 400 | 700;
type Subset = { file: string; ranges: [number, number][] };

const subsetCache = new Map<Weight, Subset[]>();
const fileCache = new Map<string, Buffer>();

function readCached(path: string): Buffer {
  let buf = fileCache.get(path);
  if (!buf) {
    buf = readFileSync(path);
    fileCache.set(path, buf);
  }
  return buf;
}

/** Parse @fontsource's CSS into (woff file, unicode ranges) pairs. */
function subsets(weight: Weight): Subset[] {
  const cached = subsetCache.get(weight);
  if (cached) return cached;
  const css = readFileSync(join(notoDir, `${weight}.css`), "utf8");
  const list: Subset[] = [];
  for (const block of css.split("@font-face").slice(1)) {
    const file = block.match(/url\(\.\/files\/([^)]+\.woff)\)/)?.[1];
    const range = block.match(/unicode-range:\s*([^;]+);/)?.[1];
    if (!file || !range) continue;
    const ranges = range.split(",").map((r): [number, number] => {
      const [a, b] = r.trim().replace(/^U\+/i, "").split("-");
      const lo = parseInt(a, 16);
      return [lo, b ? parseInt(b, 16) : lo];
    });
    list.push({ file, ranges });
  }
  subsetCache.set(weight, list);
  return list;
}

// Satori keeps one font per (name, weight), so each subset gets its own name and the
// element's font-family lists them all; satori then falls back subset by subset per glyph.
function fontsFor(text: string, weight: Weight) {
  const codes = [...new Set([...text].map((ch) => ch.codePointAt(0)!))];
  const fonts = subsets(weight)
    .filter((s) => s.ranges.some(([lo, hi]) => codes.some((c) => c >= lo && c <= hi)))
    .map((s) => ({
      name: `Noto ${weight} ${s.file.replace(/\.woff$/, "")}`,
      data: readCached(join(notoDir, "files", s.file)),
      weight,
      style: "normal" as const,
    }));
  return { fonts, family: fonts.map((f) => `"${f.name}"`).join(", ") };
}

type Node = { type: string; props: { style?: Record<string, unknown>; children?: unknown } };
const el = (type: string, style: Record<string, unknown>, children?: unknown): Node => ({
  type,
  props: { style, children },
});

export interface CardInput {
  /** Small accent label above the title, e.g. the research category. */
  kicker: string;
  title: string;
  description?: string;
  /** Mono stamp bottom right, e.g. a date. */
  stamp?: string;
}

export async function renderCard({ kicker, title, description = "", stamp = "" }: CardInput): Promise<Buffer> {
  const brand = siteConfig.title;
  const footerRight = [stamp, "ivivan.com"].filter(Boolean).join("  ·  ");

  const all = `${kicker}${title}${description}${brand}${footerRight}`;
  const bold = fontsFor(all, 700);
  const regular = fontsFor(all, 400);
  const mono = `"JetBrains Mono", ${regular.family}`;

  const titleSize = title.length > 30 ? 54 : title.length > 18 ? 62 : 72;

  const tree = el(
    "div",
    {
      // Satori defaults to content-box; without this the padding grows the card past 1200×630.
      boxSizing: "border-box",
      width: 1200,
      height: 630,
      display: "flex",
      flexDirection: "column",
      backgroundColor: C.page,
      padding: "72px 84px 60px",
      fontFamily: regular.family,
      color: C.ink,
    },
    [
      el("div", { display: "flex", fontFamily: bold.family, fontSize: 28, fontWeight: 700, color: C.accent }, kicker),
      el(
        "div",
        { display: "block", width: CONTENT_W, marginTop: 28, fontFamily: bold.family, fontSize: titleSize, fontWeight: 700, lineHeight: 1.3, lineClamp: 3 },
        title,
      ),
      description
        ? el(
            "div",
            { display: "block", width: CONTENT_W, marginTop: 28, fontSize: 30, lineHeight: 1.6, color: C.ink2, lineClamp: 2 },
            description,
          )
        : el("div", { display: "flex" }),
      el("div", { display: "flex", flexGrow: 1 }),
      el(
        "div",
        {
          display: "flex",
          width: CONTENT_W,
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: `2px solid ${C.line}`,
          paddingTop: 28,
          fontSize: 26,
          color: C.ink3,
        },
        [
          el("div", { display: "flex", fontFamily: bold.family, fontWeight: 700, color: C.ink }, brand),
          el("div", { display: "flex", fontFamily: mono }, footerRight),
        ],
      ),
    ],
  );

  const svg = await satori(tree as never, {
    width: 1200,
    height: 630,
    fonts: [
      ...bold.fonts,
      ...regular.fonts,
      {
        name: "JetBrains Mono",
        data: readCached(join(monoDir, "files", "jetbrains-mono-latin-500-normal.woff")),
        weight: 500,
        style: "normal",
      },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: "width", value: 1200 } }).render().asPng();
}

export function pngResponse(png: Buffer): Response {
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
