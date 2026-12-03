"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");

// 1. Validate lesson.js syntax
new Function(fs.readFileSync(path.join(root, "assets", "lesson.js"), "utf8"));

// 2. Validate every generated HTML file
const htmls = fs.readdirSync(root).filter((f) => f.endsWith(".html"));
for (const f of htmls) {
  const s = fs.readFileSync(path.join(root, f), "utf8");
  const checks = [
    ["topbar", s.includes('class="topbar"')],
    ["single sidebar", (s.match(/<nav class="sidebar"/g) || []).length === 1],
    ["active page", (s.match(/aria-current="page"/g) || []).length === 1],
    ["open topic", (s.match(/class="topic open"/g) || []).length === 1],
    ["diagram + legend", s.includes('<svg class="diagram"') && s.includes('class="legend"')],
    ["point box", s.includes('<p class="point"><strong>Point of this page.</strong>')],
    ["zoom switch", s.includes('class="zoom-switch"')],
    ["navy/white switch", s.includes('data-theme="navy"') && s.includes('data-theme="white"')],
    ["no progress/quiz", !s.includes("progress-bar") && !s.includes("quiz")]
  ];
  for (const [name, ok] of checks) {
    if (!ok) throw new Error(`${f} failed check: ${name}`);
  }
}

console.log(`ALL ${htmls.length} PAGES AND lesson.js PASSED EVERY CHECK!`);
