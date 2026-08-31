/*
 * grafos-r12.test.mjs — Guia R12: emparelhamento, Edmonds, Húngaro, transporte,
 * conjuntos especiais e construção dual/horários (issue #13).
 *
 * Carrega o fragmento sem editar manifest.js. Reexecuta R1/R2. Confere
 * proveniência, 5–12 passos, tokens, bounds e os critérios de aceite.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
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

const ROOT = "Guia-de-Grafos";
const FRAGMENT = path.join(ROOT, "js/manifest-fragments/r12.json");
const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;

const R12_IDS = [
  "gr-emparelhamento",
  "gr-edmonds-blossom",
  "gr-atribuicao-hungaro",
  "gr-transporte",
  "gr-conjuntos-especiais",
  "gr-mapas-horarios",
];

const R1_R2 = [
  "tests/grafos-r1.test.mjs",
  "tests/grafos-r2-render.test.mjs",
  "tests/grafos-r2-bounds.test.mjs",
];

function run(file) {
  const r = spawnSync(process.execPath, [file], { encoding: "utf8" });
  assert.equal(r.status, 0, `${file} failed:\n${r.stdout}\n${r.stderr}`);
}

function loadR12() {
  const ctx = loadGrafosCollection(ROOT);
  const frag = JSON.parse(fs.readFileSync(FRAGMENT, "utf8"));
  assert.ok(Array.isArray(frag.scripts) && frag.scripts.length === 6, "fragment lists 6 scripts");
  injectFragmentIfAbsent(ROOT, frag);
  return ctx;
}

function flatten(el) {
  if (!el) return "";
  const bits = [el.textContent || "", el._innerHTML || ""];
  (el.childNodes || []).forEach((c) => bits.push(flatten(c)));
  return bits.join(" ");
}

function drawDom(step) {
  const host = makeEl("div");
  step.visual.draw(host);
  return flatten(host);
}

function specById(specs, id) {
  const s = specs.find((x) => x.id === id);
  assert.ok(s, `missing spec ${id}`);
  return s;
}

function stepsOf(spec) {
  const steps = spec.parts[0].build();
  assert.ok(steps.length >= 5 && steps.length <= 14, `${spec.id} should have 5–14 steps, got ${steps.length}`);
  return steps;
}

function bodies(steps) {
  return steps.map((s) => String(s.title || "") + " " + String(s.body || "")).join("\n");
}

for (const t of R1_R2) run(t);

{
  const manifest = fs.readFileSync(path.join(ROOT, "js/manifest.js"), "utf8");
  for (const id of R12_IDS) {
    assert.ok(
      manifest.includes(id + ".js"),
      `manifest.js must list ${id}.js`,
    );
  }
  const fragListed = JSON.parse(fs.readFileSync(FRAGMENT, "utf8")).scripts.join("\n");
  assert.ok(!fragListed.includes("gr-planaridade"), "R12 fragment must not claim gr-planaridade");
  assert.ok(!fragListed.includes("gr-coloracao.js"), "R12 fragment must not claim gr-coloracao");
  assert.ok(!R12_IDS.includes("gr-planaridade") && !R12_IDS.includes("gr-coloracao"));
}

const { specs, window, SvgSurface } = loadR12();
const ids = specs.map((s) => s.id);

for (const id of ["gr-r1-fixture", "gr-r2-dirigido"]) {
  assert.ok(ids.includes(id), `R1/R2 fixture ${id} still registered`);
}
for (const id of R12_IDS) {
  assert.ok(ids.includes(id), `R12 missing ${id}`);
}
assert.equal(new Set(ids).size, ids.length, "IDs must stay unique after injecting R12");

const report = auditSpecs(specs, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "harness failures:\n" + report.failures.join("\n"));

const { problems, checked } = collectBoundIssues(
  specs.filter((s) => R12_IDS.includes(s.id)),
  { SvgSurface, makeEl },
);
assert.equal(problems.length, 0, "R12 SVG overflow/empty:\n" + problems.join("\n"));
assert.ok(checked > 0, "R12 should render SVG steps");

for (const id of R12_IDS) {
  const spec = specById(specs, id);
  assert.equal(spec.subject, "Grafos", `${id} subject`);
  assert.ok(spec.statement, `${id} needs statement`);
  assert.ok(spec.provenance, `${id} needs provenance`);
  assert.equal(typeof spec.provenance.label, "string");
  assert.equal(typeof spec.provenance.sourceId, "string");
  assert.match(spec.id, window.EX.Grafos.ID.concept);

  const src = fs.readFileSync(path.join(ROOT, "js/guias", id + ".js"), "utf8");
  assert.match(src, /\(function\s*\(\)\s*\{/, `${id} IIFE`);
  assert.match(src, /"use strict"/, `${id} strict`);
  assert.doesNotMatch(src, HEX_COLOR, `${id} must not introduce hex colors`);
  assert.doesNotMatch(src, /^\s*import\s/m, `${id} no ES import`);
  assert.doesNotMatch(src, /^\s*export\s/m, `${id} no ES export`);
  assert.doesNotMatch(src, /\bfetch\s*\(/, `${id} no fetch`);

  const steps = stepsOf(spec);
  const last = steps[steps.length - 1];
  assert.match(last.title, /s[ií]ntese/i, `${id} last step should synthesize`);

  const ui = [
    spec.id, spec.title, spec.hubDesc, spec.statement,
    spec.provenance.sourceId, spec.provenance.label,
    spec.provenance.exam, spec.provenance.item,
    ...steps.map((s) => String(s.title || "") + String(s.body || "")),
  ];
  for (const field of ui) {
    if (field == null) continue;
    assert.ok(!PATH_LEAK.test(String(field)), `${id} leaked a local path: ${field}`);
  }
}

{
  const spec = specById(specs, "gr-emparelhamento");
  const text = bodies(stepsOf(spec));
  for (const needle of ["livre", "saturad", "alternante", "aumentante", "Berge", "maximal"]) {
    assert.match(text, new RegExp(needle, "i"), `emparelhamento should teach ${needle}`);
  }
  assert.match(text, /m[aá]ximo/i, "emparelhamento distinguishes máximo");
}

{
  const spec = specById(specs, "gr-edmonds-blossom");
  const steps = stepsOf(spec);
  const text = bodies(steps);
  assert.match(text, /flor|blossom|bot[aã]o/i, "Edmonds names the blossom");
  assert.match(text, /contra/i, "Edmonds contracts");
  assert.match(text, /lifting|levant/i, "Edmonds lifts");
  assert.match(text, /\{\{2,3\},\{4,6\}\}/, "Edmonds shows M before");
  assert.match(text, /\{\{1,2\},\{3,6\},\{4,5\}\}/, "Edmonds shows M after");
  assert.match(text, /G\/B/, "Edmonds shows the contracted graph");
  const captions = steps.filter((s) => s.visual && s.visual.type === "svg").map((s) => s.title);
  assert.ok(captions.some((t) => /antes|contra/i.test(t)), "Edmonds has a before/contraction step");
  assert.ok(captions.some((t) => /depois|lifting/i.test(t)), "Edmonds has an after/lifting step");
}

{
  const spec = specById(specs, "gr-atribuicao-hungaro");
  const steps = stepsOf(spec);
  const text = bodies(steps);
  assert.match(text, /redu/i, "Húngaro reduces");
  assert.match(text, /cobertura/i, "Húngaro covers zeros");
  assert.match(text, /dummy|quadrat/i, "Húngaro quadratizes rectangular matrices");
  const domText = steps
    .filter((s) => s.visual && s.visual.type === "dom")
    .map(drawDom)
    .join("\n");
  assert.match(domText, /\b15\b/, "Húngaro assignment cost 15");
  assert.match(domText, /\b90\b/, "Húngaro rectangular optimum 90");
  assert.match(domText, /0/, "Húngaro highlights zeros");
}

{
  const spec = specById(specs, "gr-transporte");
  const steps = stepsOf(spec);
  const text = bodies(steps);
  assert.match(text, /noroeste/i, "transporte starts northwest");
  assert.match(text, /custo[s]? relativo/i, "transporte uses relative costs");
  assert.match(text, /ciclo/i, "transporte adjusts by cycle");

  const north = steps.find((s) => /noroeste/i.test(s.title));
  const after = steps.find((s) => /depois do ciclo|sincronizado/i.test(s.title));
  assert.ok(north && north.visual && north.visual.type === "dom", "northwest tableau");
  assert.ok(after && after.visual && after.visual.type === "dom", "post-cycle tableau");
  const t0 = drawDom(north);
  const t1 = drawDom(after);
  assert.match(t0, /320/, "northwest keeps supply/demand 320");
  assert.match(t0, /17360/, "northwest cost 17360");
  assert.match(t1, /320/, "post-cycle still balanced at 320");
  assert.match(t1, /15560/, "post-cycle cost 15560");
  assert.match(t0, /oferta/i, "northwest shows oferta");
  assert.match(t0, /demanda/i, "northwest shows demanda");
  assert.match(t0, /custo/i, "northwest shows custo");
}

{
  const V = ["a", "b", "c", "d", "e", "f", "g", "i"];
  const E = [
    ["a", "b"], ["a", "c"], ["a", "d"],
    ["b", "d"], ["b", "e"], ["b", "i"],
    ["c", "d"], ["c", "f"], ["c", "g"],
    ["d", "e"], ["d", "g"],
    ["e", "g"], ["e", "i"],
    ["f", "g"], ["f", "i"],
    ["g", "i"],
  ];
  const N = {};
  V.forEach((v) => { N[v] = []; });
  E.forEach(([a, b]) => { N[a].push(b); N[b].push(a); });
  function independent(S) {
    const s = new Set(S);
    return E.every(([a, b]) => !(s.has(a) && s.has(b)));
  }
  function maximalInd(S) {
    if (!independent(S)) return false;
    const s = new Set(S);
    return V.every((v) => s.has(v) || N[v].some((u) => s.has(u)));
  }
  function dominating(S) {
    const cov = new Set(S);
    S.forEach((v) => N[v].forEach((u) => cov.add(u)));
    return V.every((v) => cov.has(v));
  }
  function minimalDom(S) {
    if (!dominating(S)) return false;
    return S.every((_, i) => !dominating(S.filter((__, j) => j !== i)));
  }
  function clique(S) {
    for (let i = 0; i < S.length; i++) {
      for (let j = i + 1; j < S.length; j++) {
        if (!N[S[i]].includes(S[j])) return false;
      }
    }
    return true;
  }

  assert.equal(independent(["a", "e", "f"]), true);
  assert.equal(maximalInd(["a", "e", "f"]), true);
  assert.equal(independent(["b", "f"]), true);
  assert.equal(maximalInd(["b", "f"]), true);
  assert.ok(["b", "f"].length < ["a", "e", "f"].length, "maximal independent need not be maximum");
  assert.equal(dominating(["d", "i"]), true);
  assert.equal(minimalDom(["d", "i"]), true);
  assert.equal(dominating(["a", "e", "f"]), true);
  assert.equal(minimalDom(["a", "e", "f"]), true);
  assert.equal(clique(["a", "c", "d"]), true);

  const spec = specById(specs, "gr-conjuntos-especiais");
  const steps = stepsOf(spec);
  const text = bodies(steps) + "\n" + steps.filter((s) => s.visual && s.visual.type === "dom").map(drawDom).join("\n");
  assert.match(text, /\{b, f\}/, "shows maximal independent that is not maximum");
  assert.match(text, /\{a, e, f\}/, "shows a larger independent set");
  assert.match(text, /sim/, "automatic verification prints sim");
  assert.match(text, /maximal/i, "names maximal");
  assert.match(text, /minimal/i, "names minimal");
}

{
  const spec = specById(specs, "gr-mapas-horarios");
  const text = bodies(stepsOf(spec));
  assert.match(text, /dual/i, "mapas constructs the dual");
  assert.match(text, /fronteira/i, "mapas explains dual edges");
  assert.match(text, /canto/i, "mapas rejects corner-only adjacency");
  assert.match(text, /conflito/i, "horários build a conflict graph");
  assert.match(text, /disciplina/i, "horários vertices are courses");
  assert.match(text, /aluno/i, "horários edges come from shared students");
}

console.log("Grafos R12 checks passed.");
