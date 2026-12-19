#!/usr/bin/env node
/**
 * taste-check — measures the CSS against CHAIN_TASTE.md (docs/CHAIN_TASTE.md).
 *
 *   node scripts/taste-check.mjs          summary + violations
 *   node scripts/taste-check.mjs --json   machine-readable
 *
 * Static analysis: reads public/tokens.css + every src/**\/*.css, resolves
 * var() through the tokens, and counts what is actually used. The home
 * hero (public/hero.html) is the one art element and is not scanned.
 * Storybook-only files (*.stories.*, src/foundations, src/docs) are skipped.
 *
 * It measures numbers; it does not judge design. A pass here is necessary,
 * not sufficient — §8 still needs screenshots.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const JSON_OUT = process.argv.includes("--json");

// ── files ────────────────────────────────────────────────────────────
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};
const SKIP = /(\.stories\.|[/\\]foundations[/\\]|[/\\]docs[/\\])/;
const srcFiles = walk(path.join(ROOT, "src")).filter((f) => !SKIP.test(f));
const cssFiles = srcFiles.filter((f) => f.endsWith(".css"));
const jsxFiles = srcFiles.filter((f) => /\.(jsx|js)$/.test(f));
const tokensPath = path.join(ROOT, "public/tokens.css");
const rel = (f) => path.relative(ROOT, f);

// ── tokens ───────────────────────────────────────────────────────────
const stripComments = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
const tokens = new Map();
for (const m of stripComments(fs.readFileSync(tokensPath, "utf8")).matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
  tokens.set(m[1], m[2].trim());
}
const resolve = (v, depth = 0) => {
  if (depth > 12) return v;
  return v.replace(/var\((--[\w-]+)(?:\s*,\s*([^)]+))?\)/g, (_, name, fb) =>
    resolve(tokens.has(name) ? tokens.get(name) : fb ?? `var(${name})`, depth + 1));
};
const toPx = (v) => {
  const m = String(v).trim().match(/^(-?[\d.]+)(px|rem|em)?$/);
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2] === "rem" || m[2] === "em" ? n * 16 : n;
};

// ── declarations ─────────────────────────────────────────────────────
// [{file, line, selector, prop, value(raw), resolved}]
const decls = [];
const scan = (file, text) => {
  const clean = stripComments(text);
  // walk rules: selector { body }
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(clean))) {
    const selector = m[1].trim().split("\n").pop().trim();
    if (selector.startsWith("@")) continue;
    const bodyStart = m.index + m[0].indexOf("{") + 1;
    for (const d of m[2].matchAll(/([\w-]+)\s*:\s*([^;]+);?/g)) {
      const offset = bodyStart + d.index;
      const line = clean.slice(0, offset).split("\n").length;
      const prop = d[1].toLowerCase();
      if (prop.startsWith("--")) continue;
      decls.push({ file: rel(file), line, selector, prop, value: d[2].trim(), resolved: resolve(d[2].trim()) });
    }
  }
};
// A "/* taste:art" comment marks the rest of a file as an art element
// (#3): case-content reproductions and drawn covers. Not scanned.
const artFiles = [];
for (const f of cssFiles) {
  let text = fs.readFileSync(f, "utf8");
  const k = text.indexOf("/* taste:art");
  if (k !== -1) { text = text.slice(0, k); artFiles.push(rel(f)); }
  scan(f, text);
}
// token file: component layer + semantic layer only count when used, so not scanned as decls

// ── metrics ──────────────────────────────────────────────────────────
const sizes = new Map(), weights = new Map();
let textDecls = 0, boldDecls = 0;
const small = [];
const addSize = (px, d) => {
  if (px == null) return;
  const k = Math.round(px * 100) / 100;
  sizes.set(k, (sizes.get(k) || 0) + 1);
  if (k < 12) small.push(`${d.file}:${d.line} ${d.selector} → ${k}px`);
};
const addWeight = (w, d) => {
  weights.set(w, (weights.get(w) || 0) + 1);
  if (w >= 600) boldDecls++;
};
for (const d of decls) {
  if (d.prop === "font-size") {
    const px = toPx(d.resolved);
    if (px != null) { addSize(px, d); textDecls++; }
  } else if (d.prop === "font") {
    // weight size/leading family
    const fm = d.resolved.match(/^(?:(\d{3}|bold|normal)\s+)?([\d.]+(?:px|rem|em))(?:\/[\d.]+(?:px|rem|em)?)?\s/);
    if (fm) {
      addSize(toPx(fm[2]), d);
      const w = fm[1] === "bold" ? 700 : fm[1] === "normal" || !fm[1] ? 400 : +fm[1];
      addWeight(w, d);
      textDecls++;
    }
  } else if (d.prop === "font-weight") {
    const v = d.resolved;
    const w = v === "bold" ? 700 : v === "normal" ? 400 : parseInt(v, 10);
    if (!Number.isNaN(w)) addWeight(w, d);
  }
}

const radii = new Map();
for (const d of decls.filter((d) => d.prop.includes("radius"))) {
  for (const v of d.resolved.split(/\s+/)) {
    const k = toPx(v) ?? v;
    radii.set(String(k), (radii.get(String(k)) || 0) + 1);
  }
}

const isNone = (v) => /^(none|0|0px|transparent)$/.test(v.trim()) || /^0(px)?\s+(solid|dashed)/.test(v.trim());
const borders = decls.filter((d) => /^(border|border-(top|right|bottom|left)|outline)$/.test(d.prop) && !isNone(d.resolved) && d.prop !== "outline");
const INPUT_SEL = /(input|textarea|select|field|form|search|tagsWrapper)/i;  // tagsWrapper = the tag input box
const borderNonInput = borders.filter((d) => !INPUT_SEL.test(d.selector));

const shadows = decls.filter((d) => d.prop === "box-shadow" && !isNone(d.resolved));

// greys: any literal colour with low chroma, after resolving.
// §4 "相近的灰 5 種以上": counted as near-duplicates (opaque greys closer
// than 3% in lightness), plus #16 (surfaces ≤ 4) and #11 (text ≤ 3).
const greys = new Map();
const bgGreys = new Set(), textGreys = new Set();
const lightness = (rgb) => (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
const hexToRgb = (h) => {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
};
for (const d of decls) {
  for (const m of d.resolved.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\(([^)]+)\)/g)) {
    let rgb;
    if (m[0].startsWith("#")) rgb = hexToRgb(m[0]);
    else rgb = m[1].split(",").slice(0, 3).map((x) => parseFloat(x));
    const spread = Math.max(...rgb) - Math.min(...rgb);
    const alpha = m[1] ? parseFloat(m[1].split(",")[3] ?? "1") : 1;
    if (spread <= 24) {
      const key = m[0].toLowerCase().replace(/\s+/g, "");
      greys.set(key, (greys.get(key) || 0) + 1);
      if (alpha === 1) {
        const hex = "#" + rgb.map((x) => Math.round(x).toString(16).padStart(2, "0")).join("");
        if (/^background/.test(d.prop)) bgGreys.add(hex);
        if (d.prop === "color") textGreys.add(hex);
      }
    }
  }
}

const transitionBad = [];
for (const d of decls.filter((d) => d.prop === "transition" || d.prop === "transition-property")) {
  if (/\ball\b/.test(d.value)) { transitionBad.push(`${d.file}:${d.line} transition: all`); continue; }
  const props = d.value.split(",").map((p) => p.trim().split(/\s+/)[0]);
  const bad = props.filter((p) => p && !/^(transform|opacity|none|visibility|scale|translate|rotate)$/.test(p));
  if (bad.length) transitionBad.push(`${d.file}:${d.line} ${d.selector} → ${bad.join(", ")}`);
}

const spacingOff = [];
for (const d of decls.filter((d) => /^(padding|margin|gap|row-gap|column-gap)(-(top|right|bottom|left|block|inline))?$/.test(d.prop))) {
  for (const v of d.resolved.split(/\s+/)) {
    const px = toPx(v);
    if (px != null && px !== 0 && Math.abs(px % 4) > 0.01 && /(px|rem)$/.test(v)) spacingOff.push(`${d.file}:${d.line} ${d.prop}: ${v}`);
  }
}

const gradients = decls.filter((d) => /gradient\(/.test(d.resolved) && /^background/.test(d.prop));

const charIcons = [];
const ICON_CHARS = /[▼▲▾▸◂✓✔✕✖×☰↻]|\p{Extended_Pictographic}/u;
for (const f of jsxFiles) {
  fs.readFileSync(f, "utf8").split("\n").forEach((l, i) => {
    const code = l.replace(/\/\/.*$/, "").replace(/\{\/\*.*?\*\/\}/g, "");
    if (/^\s*\*/.test(l)) return;               // block comment line
    const strip = code.replace(/\d\s*×\s*\d/g, ""); // "1626 × 1960" is a dimension
    if (ICON_CHARS.test(strip)) charIcons.push(`${rel(f)}:${i + 1} ${l.trim().slice(0, 80)}`);
  });
}

const opaque = [...new Set([...bgGreys, ...textGreys])];
const nearDupes = [];
for (let i = 0; i < opaque.length; i++)
  for (let j = i + 1; j < opaque.length; j++) {
    const a = lightness(hexToRgb(opaque[i])), b = lightness(hexToRgb(opaque[j]));
    if (Math.abs(a - b) < 0.03) nearDupes.push(`${opaque[i]} ≈ ${opaque[j]}`);
  }
const bgList = [...bgGreys], textList = [...textGreys].filter((h) => h !== "#ffffff"); // white = text on accent
const pureWhiteBg = bgGreys.has("#ffffff");
const sortedSizes = [...sizes.entries()].sort((a, b) => a[0] - b[0]);
const sortedWeights = [...weights.entries()].sort((a, b) => a[0] - b[0]);
const report = {
  files: cssFiles.length,
  fontSizes: Object.fromEntries(sortedSizes.map(([k, v]) => [`${k}px`, v])),
  fontSizeKinds: sizes.size,
  maxFont: sortedSizes.length ? sortedSizes.at(-1)[0] : 0,
  weights: Object.fromEntries(sortedWeights),
  weightKinds: weights.size,
  boldPct: textDecls ? Math.round((boldDecls / textDecls) * 100) : 0,
  radii: Object.fromEntries(radii),
  radiusKinds: radii.size,
  borders: borders.length,
  bordersOutsideInputs: borderNonInput.length,
  shadows: shadows.length,
  greyKinds: greys.size,
  nearDuplicateGreys: nearDupes,
  backgroundGreys: bgList,
  textGreys: textList,
  greys: Object.fromEntries(greys),
  under12px: small,
  transitionBad,
  spacingOff,
  gradients: gradients.map((d) => `${d.file}:${d.line} ${d.selector}`),
  charIcons,
};

if (JSON_OUT) {
  console.log(JSON.stringify(report, null, 2));
} else {
  const line = (k, v, ok) => console.log(`${ok ? "PASS" : "FAIL"}  ${k.padEnd(28)} ${v}`);
  console.log(`taste-check · ${report.files} CSS files (hero.html excluded)`);
  console.log(`art regions skipped: ${artFiles.join(", ") || "none"}\n`);
  line("#7 字級種數 ≤ 7", `${report.fontSizeKinds}  [${sortedSizes.map(([k]) => k).join(", ")}]`, report.fontSizeKinds <= 7);
  line("#7 最大字 ≤ 內文×3 (48)", `${report.maxFont}px`, report.maxFont <= 48);
  line("#8 最小 12px", `${small.length} 處 < 12px`, small.length === 0);
  line("#10 字重種數 ≤ 3", `${report.weightKinds}  [${sortedWeights.map(([k]) => k).join(", ")}]`, report.weightKinds <= 3);
  line("#10 字重 ≤ 600", `max ${sortedWeights.length ? sortedWeights.at(-1)[0] : "-"}`, !sortedWeights.some(([k]) => k > 600));
  line("#10 粗體 ≤ 10%", `${report.boldPct}%`, report.boldPct <= 10);
  line("#19 圓角種數 ≤ 4", `${report.radiusKinds}  [${Object.keys(report.radii).join(", ")}]`, report.radiusKinds <= 4);
  line("#17 框線（輸入框以外）", `${report.bordersOutsideInputs} / 全部 ${report.borders}`, report.bordersOutsideInputs === 0);
  line("§4 相近的灰（亮度差 < 3%）", `${nearDupes.length} 組 ${nearDupes.join(", ")}`, nearDupes.length === 0);
  line("#16 表面灰階 ≤ 4、不用純白", `${bgList.length} [${bgList.join(" ")}]`, bgList.length <= 4 && !pureWhiteBg);
  line("#11 文字灰階 3 階", `${textList.length} [${textList.join(" ")}]`, textList.length <= 3);
  console.log(`      全部灰（含透明、陰影）${report.greyKinds} 種`);
  line("#20 背景漸層", `${gradients.length}`, gradients.length === 0);
  line("#27 只動 transform/opacity", `${transitionBad.length} 處`, transitionBad.length === 0);
  line("#4 間距 4 的倍數", `${spacingOff.length} 處`, spacingOff.length === 0);
  line("#21 字元當 icon", `${charIcons.length} 處`, charIcons.length === 0);
  console.log(`      陰影 ${report.shadows} 處（#17 浮層才用）`);
  const list = (title, arr) => { if (arr.length) { console.log(`\n${title}`); arr.forEach((x) => console.log("  " + x)); } };
  list("< 12px:", small);
  list("transition 不是 transform/opacity:", transitionBad);
  list("間距不是 4 的倍數:", spacingOff);
  list("框線（輸入框以外）:", borderNonInput.map((d) => `${d.file}:${d.line} ${d.selector} { ${d.prop}: ${d.value} }`));
  list("背景漸層:", report.gradients);
  list("字元 icon:", charIcons);
  list("灰階:", Object.entries(report.greys).map(([k, v]) => `${k} ×${v}`));
}
