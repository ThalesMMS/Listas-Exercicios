/*
 * grafos-r15.test.mjs — Prova 3 (issue #16): 18 questões gp-p3-*.
 *
 * Carrega o kit de Grafos-Provas e, em seguida, os scripts do fragmento R15
 * (manifest.js desta onda não é editado). Verifica matching, custos de
 * atribuição/transporte, faces, coloração, blossom, Húngaro, maximal/minimal
 * e a hipótese cartográfica do mapa do Brasil.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {
  loadGrafosCollection,
  auditSpecs,
  collectBoundIssues,
  makeEl,
  HEX_COLOR,
  injectFragmentIfAbsent,
} from "./_grafos-harness.mjs";

const ROOT = "Grafos-Provas";
const FRAGMENT_PATH = path.join(ROOT, "js/manifest-fragments/r15.json");
const IDS = [
  "gp-p3-22-01-q1",
  "gp-p3-22-01-q2",
  "gp-p3-22-01-q3",
  "gp-p3-22-01-q4",
  "gp-p3-22-02-q1",
  "gp-p3-22-02-q2",
  "gp-p3-22-02-q3",
  "gp-p3-22-02-q4",
  "gp-p3-22-02-q5",
  "gp-p3-23-01-q1",
  "gp-p3-23-01-q2",
  "gp-p3-23-01-q3",
  "gp-p3-23-01-q4",
  "gp-p3-23-02-q1",
  "gp-p3-23-02-q2",
  "gp-p3-23-02-q3",
  "gp-p3-23-02-q4",
  "gp-p3-23-02-q5",
];
const ID_PATTERN = /^gp-[a-z0-9]+(?:-[a-z0-9]+)*-q[0-9]+$/;
const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;

const fragment = JSON.parse(fs.readFileSync(FRAGMENT_PATH, "utf8"));
assert.equal(fragment.id, "r15");
assert.equal(fragment.issue, 16);
assert.equal(fragment.scripts.length, 18, "fragment lists 18 question files");
assert.deepEqual(
  fragment.scripts.map((s) => path.basename(s, ".js")),
  IDS,
  "fragment order matches canonical IDs",
);

for (const rel of fragment.scripts) {
  const full = path.join(ROOT, rel);
  assert.ok(fs.existsSync(full), `missing ${rel}`);
  const src = fs.readFileSync(full, "utf8");
  assert.match(src, /\(function\s*\(\s*\)\s*\{/, `${rel} is an IIFE`);
  assert.match(src, /"use strict"/, `${rel} uses strict`);
  assert.match(src, /EX\.Grafos/, `${rel} uses EX.Grafos`);
  assert.doesNotMatch(src, /^\s*import\s/m, `${rel} no ES import`);
  assert.doesNotMatch(src, /^\s*export\s/m, `${rel} no ES export`);
  assert.doesNotMatch(src, /\bfetch\s*\(/, `${rel} no fetch`);
  assert.doesNotMatch(src, HEX_COLOR, `${rel} no hex colors`);
  assert.ok(!src.includes("grafos-fonte/"), `${rel} must not mention grafos-fonte`);
}

const manifest = fs.readFileSync(path.join(ROOT, "js/manifest.js"), "utf8");
assert.ok(manifest.includes("gp-p3-"), "R15 scripts must be listed in manifest.js");

const { specs, window, SvgSurface } = loadGrafosCollection(ROOT);
injectFragmentIfAbsent(ROOT, fragment);

const r15 = specs.filter((s) => String(s.id).startsWith("gp-p3-"));
assert.equal(r15.length, 18, `expected 18 gp-p3 specs, got ${r15.map((s) => s.id).join(", ")}`);

const byId = Object.fromEntries(r15.map((s) => [s.id, s]));
for (const id of IDS) {
  assert.ok(byId[id], `missing registry id ${id}`);
  assert.match(id, ID_PATTERN);
  const spec = byId[id];
  assert.equal(spec.subject, "Grafos", `${id} subject`);
  assert.match(spec.section, /Prova 3/, `${id} section`);
  assert.ok(spec.statement && spec.statement.length > 80, `${id} needs a full statement`);
  assert.ok(spec.provenance, `${id} provenance`);
  assert.equal(spec.provenance.kind, "prova");
  assert.equal(typeof spec.provenance.label, "string");
  assert.equal(typeof spec.provenance.sourceId, "string");
  assert.ok(spec.provenance.sourceId.startsWith("p3-"), `${id} sourceId`);
  assert.ok(!PATH_LEAK.test(spec.provenance.label), `${id} provenance leaked a path`);
  assert.ok(!PATH_LEAK.test(spec.statement), `${id} statement leaked a path`);
  assert.ok(spec.parts && spec.parts[0] && typeof spec.parts[0].build === "function");
  const steps = spec.parts[0].build();
  assert.ok(steps.length >= 5 && steps.length <= 14, `${id} should have 5–14 steps, got ${steps.length}`);
  assert.match(steps[steps.length - 1].title, /resposta/i, `${id} last step is the answer`);
  const ui = [
    spec.id, spec.title, spec.hubDesc, spec.statement,
    spec.provenance.sourceId, spec.provenance.label,
    spec.provenance.exam, spec.provenance.item,
    ...steps.map((st) => String(st.title || "") + String(st.body || "")),
  ].join("\n");
  assert.ok(!PATH_LEAK.test(ui), `${id} UI leaked a local path`);
}

const report = auditSpecs(r15, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "R15 draw/build failures:\n" + report.failures.join("\n"));

const bounds = collectBoundIssues(r15, { SvgSurface, makeEl }, 8);
assert.equal(bounds.problems.length, 0, "R15 SVG bounds:\n" + bounds.problems.join("\n"));

function flatten(el) {
  if (!el) return "";
  let s = String(el._innerHTML || el.textContent || "");
  (el.childNodes || []).forEach((c) => {
    s += flatten(c);
  });
  return s;
}

function allText(id) {
  const spec = byId[id];
  const steps = spec.parts[0].build();
  let extra = spec.statement + "\n";
  for (const st of steps) {
    extra += st.title + " " + st.body + " ";
    const v = st.visual;
    if (v && v.type === "dom" && typeof v.draw === "function") {
      const host = makeEl("div");
      v.draw(host);
      extra += flatten(host) + " ";
    }
  }
  return extra;
}

/* Matching cardinalities */
assert.equal(byId["gp-p3-22-01-q2"].answers.matchingSize, 3);
assert.equal(byId["gp-p3-22-02-q1"].answers.matchingSize, 4);
assert.equal(byId["gp-p3-23-01-q1"].answers.matchingSize, 3);
assert.equal(byId["gp-p3-23-02-q1"].answers.matchingSize, 3);
assert.match(allText("gp-p3-22-01-q2"), /\|M′\| = 3|cardinalidade 3/);
assert.match(allText("gp-p3-22-02-q1"), /\|M′\| = 4|cardinalidade 4/);

/* Blossom: contraction + lifting */
for (const id of ["gp-p3-22-01-q2", "gp-p3-22-02-q1"]) {
  const t = allText(id);
  assert.match(t, /contra/i, `${id} shows contraction`);
  assert.match(t, /lifting/i, `${id} shows lifting`);
  assert.match(t, /G\/B/, `${id} shows G/B`);
}

/* Assignment / transport costs */
assert.equal(byId["gp-p3-22-02-q2"].answers.cost, 15);
assert.equal(byId["gp-p3-23-01-q2"].answers.cost, 254);
assert.equal(byId["gp-p3-23-01-q2"].answers.nOptima, 3);
assert.equal(byId["gp-p3-23-02-q2"].answers.cost, 90);
assert.equal(byId["gp-p3-23-02-q4"].answers.cost, 11560);
assert.match(allText("gp-p3-22-02-q2"), /custo 15/i);
assert.match(allText("gp-p3-23-01-q2"), /254/);
assert.match(allText("gp-p3-23-01-q2"), /três ótimos/i);
assert.match(allText("gp-p3-23-02-q2"), /custo 90/i);
assert.match(allText("gp-p3-23-02-q4"), /11560/);
assert.match(allText("gp-p3-23-02-q4"), /320/);

/* Hungarian transformations */
for (const id of ["gp-p3-22-02-q2", "gp-p3-23-01-q2", "gp-p3-23-02-q2"]) {
  assert.match(allText(id), /redu/i, `${id} shows a matrix reduction`);
}

/* Transport balance + cycles */
assert.equal(byId["gp-p3-23-02-q4"].answers.supply, 320);
assert.equal(byId["gp-p3-23-02-q4"].answers.demand, 320);
assert.match(allText("gp-p3-23-02-q4"), /noroeste/i);
assert.match(allText("gp-p3-23-02-q4"), /ciclo/i);

/* Faces */
assert.equal(byId["gp-p3-22-01-q3"].answers.faces, 3);
assert.deepEqual(byId["gp-p3-22-01-q3"].answers.faceDegrees, [4, 4, 14]);
assert.equal(byId["gp-p3-22-02-q3"].answers.faces, 4);
assert.equal(byId["gp-p3-23-02-q3"].answers.faces, 50);
assert.match(allText("gp-p3-22-01-q3"), /3 faces/);
assert.match(allText("gp-p3-22-02-q3"), /4 faces/);
assert.match(allText("gp-p3-23-02-q3"), /50 faces/);

/* Coloring */
assert.equal(byId["gp-p3-22-01-q4"].answers.chi, 2);
assert.equal(byId["gp-p3-22-02-q4"].answers.chi, 4);
assert.equal(byId["gp-p3-23-01-q4"].answers.chi, 2);
assert.equal(byId["gp-p3-22-02-q4"].answers.cartographicHypothesis, true);
assert.match(allText("gp-p3-22-02-q4"), /hip[oó]tese cartogr[aá]fica/i);
assert.match(allText("gp-p3-22-01-q4"), /χ = 2/);
assert.match(allText("gp-p3-23-01-q4"), /χ = 2/);

/* Proof as argument chain, not a single block */
const proofSteps = byId["gp-p3-23-01-q3"].parts[0].build();
assert.ok(proofSteps.length >= 6, "m≤3n−6 should be a chain of arguments");
const proofTitles = proofSteps.map((st) => st.title).join(" | ");
assert.match(proofTitles, /Euler/i);
assert.match(proofTitles, /álgebra|n ≥ 3|faces de grau/i);
assert.equal(byId["gp-p3-23-01-q3"].answers.inequality, "m ≤ 3n − 6");

/* Clique example is autoral; maximal ≠ máximo */
assert.equal(byId["gp-p3-22-02-q5"].answers.autoral, true);
assert.match(allText("gp-p3-22-02-q5"), /autoral/i);
assert.match(allText("gp-p3-22-02-q5"), /maximal/i);
assert.match(allText("gp-p3-23-02-q5"), /maximal/i);
assert.match(allText("gp-p3-23-02-q5"), /n[aã]o é máximo/i);

/* Kahn unique order */
assert.equal(byId["gp-p3-22-01-q1"].answers.topo, "B, A, E, F, C, D");
assert.match(allText("gp-p3-22-01-q1"), /B, A, E, F, C, D/);

/* Swimmers: the three optima appear */
const swim = allText("gp-p3-23-01-q2");
assert.match(swim, /N1 \(65\)/);
assert.match(swim, /N2 \(67\)/);
assert.match(swim, /N4 \(67\)/);
assert.match(swim, /N5 \(69\)/);
assert.match(swim, /N3 \(55\)/);

console.log("Grafos R15 Prova 3 checks passed (" + r15.length + " questions).");
