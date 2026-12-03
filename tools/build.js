"use strict";

const fs = require("fs");
const path = require("path");

const part1 = require("./lessons-part1");
const part2 = require("./lessons-part2");
const topics = [...part1, ...part2];

const ROOT = path.resolve(__dirname, "..");
const COURSE_NAME = "Java E-Commerce Models";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const flatLessons = [];
topics.forEach((t) => {
  t.lessons.forEach((l, idx) => {
    flatLessons.push({
      topic: t,
      lesson: l,
      idxInTopic: idx + 1,
      totalInTopic: t.lessons.length
    });
  });
});

function buildSidebar(activeTopicId, activeFile) {
  const items = topics.map((t) => {
    const isOpen = t.id === activeTopicId;
    const firstFile = t.lessons[0].file;
    const lessonRows = t.lessons.map((l) => {
      const cur = l.file === activeFile ? ' aria-current="page"' : "";
      return `<li><a href="${esc(l.file)}"${cur}><span class="num">${esc(l.num)}</span><span>${esc(l.title)}</span></a></li>`;
    }).join("");

    return `<li class="topic${isOpen ? " open" : ""}" data-topic="${esc(t.id)}">` +
      `<div class="topic-row">` +
      `<a href="${esc(firstFile)}"${isOpen ? ' aria-current="true"' : ""}><span class="num">${esc(t.num)}</span><span>${esc(t.title)}</span></a>` +
      `<button type="button" class="twist" aria-expanded="${isOpen ? "true" : "false"}" aria-controls="lessons-${esc(t.id)}" aria-label="${isOpen ? "Hide" : "Show"} lessons in ${esc(t.title)}"></button>` +
      `</div>` +
      `<ol class="lessons" id="lessons-${esc(t.id)}">${lessonRows}</ol>` +
      `</li>`;
  }).join("");

  return `<nav class="sidebar" id="sidebar" aria-label="Topics">` +
    `<div class="side-search"><input type="search" placeholder="Search lessons  ( / )" aria-label="Search lessons" autocomplete="off"></div>` +
    `<p class="search-empty" hidden>No lesson title matches.</p>` +
    `<h2>Topics</h2>` +
    `<ol class="topics">${items}</ol>` +
    `<p class="note">Running system: CartCraft (Java 21 · Spring Boot 3.3 · PostgreSQL 16 · Redis 7 · Kafka · Stripe).</p>` +
    `</nav>`;
}

const HEAD_SCRIPT = `<script>(function(){try{var r=document.documentElement,p=new URLSearchParams(location.search),t=p.get("theme")||localStorage.getItem("java-ecom-course-theme")||"navy";r.setAttribute("data-theme",t==="white"?"white":"navy");var z=parseFloat(p.get("zoom")||localStorage.getItem("java-ecom-course-zoom"));if(z>=0.5&&z<=2)r.style.zoom=String(z)}catch(e){}})();</script>`;

flatLessons.forEach((entry, i) => {
  const { topic, lesson, idxInTopic, totalInTopic } = entry;
  const prev = i > 0 ? flatLessons[i - 1].lesson : null;
  const next = i < flatLessons.length - 1 ? flatLessons[i + 1].lesson : null;

  const prevHtml = prev
    ? `<a rel="prev" href="${esc(prev.file)}">← ${esc(prev.num)} ${esc(prev.title)}</a>`
    : `<span></span>`;
  const nextHtml = next
    ? `<a rel="next" href="${esc(next.file)}">${esc(next.num)} ${esc(next.title)} →</a>`
    : `<span></span>`;

  const html = `<!DOCTYPE html>
<html lang="en" data-theme="navy">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(lesson.title)} · ${esc(COURSE_NAME)}</title>
${HEAD_SCRIPT}
<link rel="stylesheet" href="assets/lesson.css">
</head>
<body>
<a class="skip" href="#content">Skip to lesson</a>
<header class="topbar">
  <button class="menu-btn" type="button" aria-expanded="false" aria-controls="sidebar" aria-label="Show topics">☰ Topics</button>
  <a class="course" href="index.html">${esc(COURSE_NAME)}</a>
  <span class="sep">/</span>
  <p class="page-title">${esc(lesson.title)}</p>
  <div class="zoom-switch" role="group" aria-label="Zoom. This percentage stays on every lesson.">
    <button type="button" data-zoom="out" aria-label="Zoom out">−</button>
    <button type="button" class="zoom-pct" data-zoom="reset" aria-label="Reset zoom to 100%">100%</button>
    <button type="button" data-zoom="in" aria-label="Zoom in">+</button>
  </div>
  <div class="theme-switch" role="group" aria-label="Theme">
    <button type="button" data-theme="navy" aria-pressed="true">Navy</button>
    <button type="button" data-theme="white" aria-pressed="false">White</button>
  </div>
</header>
<div class="layout">
${buildSidebar(topic.id, lesson.file)}
<main id="content">
<div class="card">
<article class="lesson">
<p class="eyebrow">${esc(topic.title)} · Lesson ${esc(lesson.num)} · ${idxInTopic} of ${totalInTopic}</p>
<h1>${esc(lesson.title)}</h1>
<p class="point"><strong>Point of this page.</strong> ${esc(lesson.point)}</p>
${lesson.body.trim()}
<div class="next">${prevHtml}${nextHtml}</div>
</article>
</div>
</main>
</div>
<script src="assets/lesson.js"></script>
</body>
</html>
`;

  fs.writeFileSync(path.join(ROOT, lesson.file), html, "utf8");
});

// Verification suite
const generatedFiles = new Set(flatLessons.map((e) => e.lesson.file));
let errors = 0;
flatLessons.forEach(({ lesson }) => {
  const full = path.join(ROOT, lesson.file);
  const content = fs.readFileSync(full, "utf8");
  if (!content.includes('<svg class="diagram"')) {
    console.error(`FAIL: ${lesson.file} missing <svg class="diagram">`);
    errors++;
  }
  if (/progress|quiz|flashcard/i.test(content) && !content.includes("in-flight")) {
    // make sure no progress tracker or quiz UI exists
    if (content.includes('class="progress') || content.includes('class="quiz')) {
      console.error(`FAIL: ${lesson.file} contains forbidden progress/quiz element`);
      errors++;
    }
  }
  const hrefRegex = /href="([^"#?]+\.html)"/g;
  let m;
  while ((m = hrefRegex.exec(content)) !== null) {
    if (!generatedFiles.has(m[1])) {
      console.error(`FAIL: ${lesson.file} has broken link to ${m[1]}`);
      errors++;
    }
  }
});

if (errors > 0) {
  console.error(`Verification failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(`Built and verified ${flatLessons.length} HTML lesson pages across ${topics.length} topics.`);
