/*
 * grafos-r8.test.mjs — Integração do portal, related-guides, bundle móvel e
 * regressão das coleções Guia-de-Grafos / Grafos-Provas (issue #9).
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {
  loadGrafosCollection,
  auditSpecs,
  collectBoundIssues,
  makeEl,
} from "./_grafos-harness.mjs";

const ID_RE = /gp-p[123]-\d{2}-\d{2}-q\d+/g;
const EXAMS = [
  "p1-22-01", "p1-22-02", "p1-23-01", "p1-23-02",
  "p2-22-01", "p2-22-02", "p2-23-01", "p2-23-02",
  "p3-22-01", "p3-22-02", "p3-23-01", "p3-23-02",
];

function read(rel) {
  return readFileSync(rel, "utf8");
}

function walkFiles(dir, acc) {
  acc = acc || [];
  for (const name of readdirSync(dir)) {
    if (name === ".DS_Store") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function loadRelatedGuides() {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(read("shared/related-guides.js"), context, { filename: "shared/related-guides.js" });
  return context.window.RelatedGuides;
}

function corpusExamIds() {
  const ids = new Set();
  for (const file of walkFiles("grafos-fonte")) {
    if (!/\.(md|json)$/i.test(file)) continue;
    const text = read(file);
    let m;
    const re = new RegExp(ID_RE.source, "g");
    while ((m = re.exec(text))) ids.add(m[0]);
  }
  return ids;
}

const rootIndex = read("index.html");
assert.ok(rootIndex.includes('href="Guia-de-Grafos/index.html"'), "portal card for Guia-de-Grafos");
assert.ok(rootIndex.includes("<h2>Guia de Grafos</h2>"), "portal names Guia de Grafos");
assert.ok(rootIndex.includes('href="Grafos-Provas/index.html"'), "portal card for Grafos-Provas");
assert.ok(rootIndex.includes("<h2>Grafos — Provas</h2>"), "portal names Grafos — Provas");
assert.ok(rootIndex.includes("revisão para provas"), "guia card copy is exam-oriented");
assert.ok(rootIndex.includes("provas resolvidas"), "provas card copy is exam-oriented");
assert.ok(
  !/\d+\s+guias/.test(rootIndex.slice(rootIndex.indexOf("Guia de Grafos"))) ||
    rootIndex.includes('<span class="count">revisão para provas</span>'),
  "Guia de Grafos count should not be a stale number",
);
assert.ok(
  rootIndex.includes('<span class="count">revisão para provas</span>'),
  "guia counter stays qualitative",
);
assert.ok(
  rootIndex.includes('<span class="count">provas resolvidas</span>'),
  "provas counter stays qualitative",
);
assert.doesNotMatch(
  rootIndex,
  /Guia de Grafos[\s\S]{0,400}\d+\s+questões/,
  "guia card should not hardcode a question count",
);

const guiaHub = read("Guia-de-Grafos/index.html");
const provasHub = read("Grafos-Provas/index.html");
assert.ok(guiaHub.includes('id="hub"') && guiaHub.includes('href="../index.html"'));
assert.ok(provasHub.includes('id="hub"') && provasHub.includes('href="../index.html"'));
assert.match(guiaHub, /<title>Guia de Grafos<\/title>/);
assert.match(provasHub, /<title>Grafos — Provas<\/title>/);
assert.ok(guiaHub.includes("provas"), "guia hub copy mentions exams");

const buildSrc = read("scripts/build-app-web.mjs");
for (const dir of ["Guia-de-Grafos", "Grafos-Provas", "Compiladores-Lista-D"]) {
  assert.ok(buildSrc.includes(`"${dir}"`), `build:app-web allowlist includes ${dir}`);
}

const guia = loadGrafosCollection("Guia-de-Grafos");
const provas = loadGrafosCollection("Grafos-Provas");
const conceptual = guia.specs.filter((s) => !/^gr-r\d/.test(s.id));
const examSpecs = provas.specs.filter((s) => String(s.id).startsWith("gp-p"));

assert.ok(conceptual.length >= 30, `expected conceptual guides, got ${conceptual.length}`);
assert.equal(examSpecs.length, 56, `expected 56 exam questions, got ${examSpecs.length}`);

const examKeys = new Set(examSpecs.map((s) => s.provenance && s.provenance.exam));
for (const exam of EXAMS) {
  assert.ok(examKeys.has(exam), `missing exam ${exam}`);
}
assert.equal(EXAMS.length, 12, "canonical corpus has 12 exams");

const guiaIds = new Set(guia.specs.map((s) => s.id));
const provasIds = new Set(provas.specs.map((s) => s.id));
assert.equal(guiaIds.size, guia.specs.length);
assert.equal(provasIds.size, provas.specs.length);

const corpusIds = corpusExamIds();
assert.ok(corpusIds.size >= 56, `corpus should list 56 exam IDs, got ${corpusIds.size}`);
for (const id of corpusIds) {
  assert.ok(provasIds.has(id), `corpus id ${id} missing from Grafos-Provas`);
}

const guiaReport = auditSpecs(guia.specs, { SvgSurface: guia.SvgSurface, makeEl });
const provasReport = auditSpecs(provas.specs, { SvgSurface: provas.SvgSurface, makeEl });
assert.equal(guiaReport.failures.length, 0, "Guia render failures:\n" + guiaReport.failures.join("\n"));
assert.equal(provasReport.failures.length, 0, "Provas render failures:\n" + provasReport.failures.join("\n"));
assert.ok(guiaReport.stepCount > 0 && provasReport.stepCount > 0);

const guiaBounds = collectBoundIssues(guia.specs, { SvgSurface: guia.SvgSurface, makeEl });
const provasBounds = collectBoundIssues(provas.specs, { SvgSurface: provas.SvgSurface, makeEl });
assert.equal(guiaBounds.problems.length, 0, "Guia SVG overflow:\n" + guiaBounds.problems.join("\n"));
assert.equal(provasBounds.problems.length, 0, "Provas SVG overflow:\n" + provasBounds.problems.join("\n"));
assert.ok(guiaBounds.checked > 0 && provasBounds.checked > 0);

for (const spec of examSpecs) {
  assert.ok(spec.statement && spec.statement.length > 40, `${spec.id} needs a complete statement`);
  assert.ok(spec.parts && spec.parts[0] && typeof spec.parts[0].build === "function");
}

const layout = read("Grafos-Provas/js/core/layout.js");
assert.ok(layout.includes("ArrowRight") && layout.includes("ArrowLeft"));
assert.ok(layout.includes('e.key === " "') && layout.includes('e.key === "Home"'));
assert.ok(layout.includes("forQuestion(q)") && layout.includes("Ver mais: "));
assert.ok(read("Grafos-Provas/js/manifest.js").includes("../shared/related-guides.js"));

const api = loadRelatedGuides();
const conceptualIds = new Set(conceptual.map((s) => s.id));
for (const spec of examSpecs) {
  const links = api.forQuestion(spec);
  assert.ok(links.length >= 1, `${spec.id} should link to at least one gr-* concept`);
  for (const link of links) {
    assert.match(link.href, /Guia-de-Grafos\/question\.html\?q=/);
    const id = decodeURIComponent(link.href.split("q=")[1]);
    assert.ok(conceptualIds.has(id), `${spec.id} linked to missing concept ${id}`);
    assert.ok(!/^gr-r\d/.test(id), `${spec.id} should not link to a fixture`);
  }
}

for (const dir of ["Guia-de-Grafos", "Grafos-Provas"]) {
  for (const file of walkFiles(dir)) {
    if (!/\.(html|js)$/i.test(file)) continue;
    const src = read(file);
    assert.doesNotMatch(src, /^\s*import\s/m, `${file} no ES import`);
    assert.doesNotMatch(src, /^\s*export\s/m, `${file} no ES export`);
    assert.doesNotMatch(src, /\bfetch\s*\(/, `${file} no fetch`);
  }
}

console.log(
  `Grafos R8 integration checks passed (portal, ${conceptual.length} guides, ${examSpecs.length} exam questions, ${guiaReport.stepCount + provasReport.stepCount} steps).`,
);
