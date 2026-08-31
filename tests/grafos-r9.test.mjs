/*
 * grafos-r9.test.mjs — Preliminares do Guia de Grafos (issue #10 / R9).
 *
 * Carrega os dois guias via fragmento (manifest.js desta onda não é editado).
 * Confirma R1/R2 ainda resolvem, 5–12 passos, proveniência sem path, tokens,
 * IIFE, render e viewBox.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {
  GRAFOS_COLLECTIONS,
  loadGrafosCollection,
  auditSpecs,
  collectBoundIssues,
  makeEl,
  HEX_COLOR,
  injectFragmentIfAbsent,
} from "./_grafos-harness.mjs";

const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]\b|\bfile:\/\/|\bI:\/Grafos)/i;
const FRAGMENT = "Guia-de-Grafos/js/manifest-fragments/r9.json";
const GUIDE_DIR = "Guia-de-Grafos";
const R9_IDS = ["gr-conjuntos-relacoes", "gr-tecnicas-prova"];
const STEP_MIN = 5;
const STEP_MAX = 14;

const fragment = JSON.parse(fs.readFileSync(FRAGMENT, "utf8"));
assert.equal(fragment.wave, "r9");
assert.equal(fragment.collection, GUIDE_DIR);
assert.deepEqual(fragment.ids, R9_IDS);
assert.equal(fragment.scripts.length, R9_IDS.length);
for (const rel of fragment.scripts) {
  const full = path.join(GUIDE_DIR, rel);
  assert.ok(fs.existsSync(full), `missing ${full}`);
  const src = fs.readFileSync(full, "utf8");
  assert.match(src, /^\(function\s*\(\)\s*\{/m, `${rel} should be an IIFE`);
  assert.match(src, /"use strict"/, `${rel} should be strict`);
  assert.doesNotMatch(src, /^\s*import\s/m, `${rel} no ES import`);
  assert.doesNotMatch(src, /^\s*export\s/m, `${rel} no ES export`);
  assert.doesNotMatch(src, /\bfetch\s*\(/, `${rel} no fetch`);
  assert.doesNotMatch(src, HEX_COLOR, `${rel} must not introduce hex colors`);
  assert.doesNotMatch(src, PATH_LEAK, `${rel} must not leak local paths`);
}

const guiaManifest = fs.readFileSync(path.join(GUIDE_DIR, "js/manifest.js"), "utf8");
for (const rel of fragment.scripts) {
  assert.ok(
    guiaManifest.includes(rel),
    `R9 scripts must be listed in manifest.js (${rel})`,
  );
}

const { specs, window, SvgSurface } = loadGrafosCollection(GUIDE_DIR);
injectFragmentIfAbsent(GUIDE_DIR, fragment);

const ids = specs.map((s) => s.id);
assert.ok(ids.includes("gr-r1-fixture"), "R1 fixture still registered");
for (const id of GRAFOS_COLLECTIONS[0].r2Ids) {
  assert.ok(ids.includes(id), `R2 fixture ${id} still registered`);
}
for (const id of R9_IDS) {
  assert.ok(ids.includes(id), `R9 missing ${id}`);
  assert.match(id, /^gr-[a-z0-9-]+$/);
}

const r9 = R9_IDS.map((id) => {
  const spec = window.EX.registry.get(id);
  assert.ok(spec, `registry.get(${id})`);
  return spec;
});

for (const spec of r9) {
  assert.equal(spec.subject, "Grafos", `${spec.id} subject`);
  assert.equal(spec.section, "Preliminares", `${spec.id} section`);
  assert.equal(spec.type, "conceitual", `${spec.id} type`);
  assert.ok(spec.statement, `${spec.id} needs statement`);
  assert.ok(spec.hubDesc, `${spec.id} needs hubDesc`);
  assert.ok(spec.provenance, `${spec.id} needs provenance`);
  assert.equal(typeof spec.provenance.label, "string");
  assert.equal(typeof spec.provenance.sourceId, "string");
  assert.equal(spec.provenance.kind, "conceito");
  assert.doesNotMatch(spec.provenance.sourceId, /^\//, `${spec.id} sourceId is not a path`);
  assert.ok(!PATH_LEAK.test(spec.provenance.label), `${spec.id} provenance.label leaked a path`);
  assert.ok(!PATH_LEAK.test(spec.provenance.sourceId), `${spec.id} provenance.sourceId leaked a path`);

  const steps = spec.parts[0].build();
  assert.ok(
    steps.length >= STEP_MIN && steps.length <= STEP_MAX,
    `${spec.id} should have ${STEP_MIN}–${STEP_MAX} steps, got ${steps.length}`,
  );
  const last = steps[steps.length - 1];
  assert.match(String(last.title), /s[ií]ntese/i, `${spec.id} last step should synthesize`);

  const blob = [
    spec.id,
    spec.title,
    spec.hubDesc,
    spec.statement,
    spec.provenance.sourceId,
    spec.provenance.label,
    spec.provenance.exam,
    spec.provenance.item,
    ...steps.map((s) => String(s.title || "") + String(s.body || "")),
  ].join("\n");
  assert.ok(!PATH_LEAK.test(blob), `${spec.id} UI leaked a local path`);
}

{
  const spec = window.EX.registry.get("gr-conjuntos-relacoes");
  const blob = spec.parts[0].build().map((s) => s.title + s.body).join("\n").toLowerCase();
  for (const needle of ["g = (v, e)", "quantific", "implica", "contrapositiv", "equival", "cardinal"]) {
    assert.ok(blob.includes(needle), `gr-conjuntos-relacoes should teach ${needle}`);
  }
}

{
  const spec = window.EX.registry.get("gr-tecnicas-prova");
  const steps = spec.parts[0].build();
  const blob = steps.map((s) => s.title + s.body).join("\n").toLowerCase();
  for (const needle of [
    "direta",
    "constru",
    "contradi",
    "contraexemplo",
    "indu",
    "aperto de m",
    "3n",
    "hipótese",
    "verifica",
  ]) {
    assert.ok(blob.includes(needle), `gr-tecnicas-prova should teach ${needle}`);
  }
  assert.ok(
    /3n\s*[−-]\s*6/.test(blob) || blob.includes("m ≤ 3n"),
    "planar bound appears as a proof example",
  );
  assert.ok(/v\s*\/\s*f|verdadeira|falsa/.test(blob), "V/F drill present");
  const last = steps[steps.length - 1];
  assert.match(
    String(last.title) + String(last.body),
    /checklist/i,
    "final checklist of valid justification",
  );
}

const r9Only = specs.filter((s) => R9_IDS.includes(s.id));
assert.equal(r9Only.length, R9_IDS.length);
const report = auditSpecs(r9Only, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "R9 harness failures:\n" + report.failures.join("\n"));
assert.ok(report.stepCount >= STEP_MIN * R9_IDS.length);

const { problems, checked } = collectBoundIssues(r9Only, { SvgSurface, makeEl });
assert.equal(problems.length, 0, "R9 SVG overflow/empty:\n" + problems.join("\n"));
assert.ok(checked > 0, "R9 should render at least one SVG step");

console.log(
  `Grafos R9 checks passed (${R9_IDS.join(", ")}; ${report.stepCount} steps; ${checked} svg renders).`,
);
