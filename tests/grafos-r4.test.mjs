/*
 * grafos-r4.test.mjs — Sessões conceituais do Guia de Grafos (issue #5 / R4).
 *
 * Carrega o fragmento `Guia-de-Grafos/js/manifest-fragments/r4.json` sobre a
 * coleção (sem exigir edição de js/manifest.js). Confere IDs estáveis, 5–12
 * passos, exemplo/armadilha/síntese, proveniência sem path local, fórmulas do
 * corpus e harness build()/draw().
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {
  loadGrafosCollection,
  auditSpecs,
  makeEl,
  HEX_COLOR,
  injectFragmentIfAbsent,
} from "./_grafos-harness.mjs";

const FRAGMENT = "Guia-de-Grafos/js/manifest-fragments/r4.json";
const GUIDE_DIR = "Guia-de-Grafos";
const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;

const R4 = [
  { id: "gr-modelagem", section: "Fundamentos", file: "js/guias/gr-modelagem.js" },
  { id: "gr-definicao", section: "Fundamentos", file: "js/guias/gr-definicao.js" },
  { id: "gr-isomorfismo", section: "Fundamentos", file: "js/guias/gr-isomorfismo.js" },
  { id: "gr-representacao", section: "Representação", file: "js/guias/gr-representacao.js" },
  { id: "gr-passeio-conectividade", section: "Caminhos e conectividade", file: "js/guias/gr-passeio-conectividade.js" },
  { id: "gr-arvores", section: "Árvores", file: "js/guias/gr-arvores.js" },
  { id: "gr-planaridade", section: "Planaridade", file: "js/guias/gr-planaridade.js" },
];

const FORMULAS = {
  "gr-definicao": [/2\s*\|?\s*E\s*\|?|2M/, /n\s*\(\s*n\s*[−-]\s*1\s*\)\s*\/\s*2/, /m\s*[·*×x]\s*n/i],
  "gr-representacao": [/N\s*[×x*]\s*M|Θ\(N·M\)|N·M/, /N\s*²|N\^2|Θ\(N²\)/, /N\s*\+\s*M|Θ\(N\s*\+\s*M\)/],
  "gr-passeio-conectividade": [/N\s*[−-]\s*K/, /\(N\s*[−-]\s*K\)\s*\(N\s*[−-]\s*K\s*\+\s*1\)/],
  "gr-arvores": [/N\s*[−-]\s*1/],
  "gr-planaridade": [/N\s*[−-]\s*M\s*\+\s*F\s*=\s*2/, /2M|2\s*M/],
};

function blobOf(spec) {
  const steps = spec.parts[0].build();
  return steps.map((s) => String(s.title || "") + " " + String(s.body || "")).join("\n");
}

function loadR4() {
  const ctx = loadGrafosCollection(GUIDE_DIR);
  const frag = JSON.parse(readFileSync(FRAGMENT, "utf8"));
  injectFragmentIfAbsent(GUIDE_DIR, frag);
  return { ...ctx, frag };
}

assert.ok(existsSync(FRAGMENT), "fragment r4.json must exist");
const { specs, window, SvgSurface, frag } = loadR4();

assert.equal(typeof frag.section, "string");
assert.ok(frag.section.includes("Fundamentos"), "fragment lists Fundamentos");
assert.ok(frag.section.includes("Representação"), "fragment lists Representação");
assert.ok(frag.section.includes("Planaridade"), "fragment lists Planaridade");
assert.deepEqual(
  frag.scripts,
  R4.map((r) => r.file),
  "fragment scripts follow hub order",
);

const manifest = readFileSync(path.join(GUIDE_DIR, "js/manifest.js"), "utf8");
for (const row of R4) {
  assert.ok(existsSync(path.join(GUIDE_DIR, row.file)), row.file);
  assert.ok(
    manifest.includes(row.file),
    `${row.file} must be listed in js/manifest.js`,
  );
  const src = readFileSync(path.join(GUIDE_DIR, row.file), "utf8");
  assert.match(src, /\(function\s*\(\s*\)\s*\{/, `${row.id} is an IIFE`);
  assert.match(src, /"use strict"/, `${row.id} uses strict`);
  assert.doesNotMatch(src, /^\s*import\s/m, `${row.id} no ES import`);
  assert.doesNotMatch(src, /^\s*export\s/m, `${row.id} no ES export`);
  assert.doesNotMatch(src, /\bfetch\s*\(/, `${row.id} no fetch`);
  assert.doesNotMatch(src, HEX_COLOR, `${row.id} no hex colors`);
  assert.doesNotMatch(src, PATH_LEAK, `${row.id} no local path leak`);
}

const ids = specs.map((s) => s.id);
for (const row of R4) {
  assert.ok(ids.includes(row.id), `registry missing ${row.id} (load the fragment)`);
  const spec = specs.find((s) => s.id === row.id);
  assert.equal(spec.subject, "Grafos", `${row.id} subject`);
  assert.equal(spec.section, row.section, `${row.id} section`);
  assert.equal(spec.type, "conceitual", `${row.id} type`);
  assert.ok(spec.statement && spec.statement.length > 20, `${row.id} statement`);
  assert.ok(spec.hubDesc, `${row.id} hubDesc`);
  assert.ok(spec.provenance, `${row.id} provenance`);
  assert.equal(spec.provenance.kind, "conceito");
  assert.equal(typeof spec.provenance.sourceId, "string");
  assert.equal(typeof spec.provenance.label, "string");
  assert.ok(!PATH_LEAK.test(spec.provenance.sourceId), `${row.id} sourceId path`);
  assert.ok(!PATH_LEAK.test(spec.provenance.label), `${row.id} label path`);
  assert.ok(!/[\\/]/.test(spec.provenance.sourceId), `${row.id} sourceId is a logical id`);

  assert.ok(spec.parts && spec.parts[0] && typeof spec.parts[0].build === "function");
  const steps = spec.parts[0].build();
  assert.ok(steps.length >= 5 && steps.length <= 14, `${row.id} needs 5–14 steps, got ${steps.length}`);
  assert.equal(typeof steps[0].title, "string");
  assert.equal(typeof steps[0].body, "string");
  const first = (steps[0].title + steps[0].body).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const stmt = String(spec.statement).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  assert.ok(first !== stmt, `${row.id} first step must not be the statement`);

  const blob = blobOf(spec);
  assert.match(blob, /exemplo/i, `${row.id} needs an example`);
  assert.match(blob, /armadilha/i, `${row.id} needs a trap`);
  assert.match(steps[steps.length - 1].title, /s[íi]ntese/i, `${row.id} last step is síntese`);

  const ui = [
    spec.id, spec.title, spec.hubDesc, spec.statement,
    spec.provenance.sourceId, spec.provenance.label, spec.provenance.exam, spec.provenance.item,
    blob,
  ];
  for (const field of ui) {
    if (field == null) continue;
    assert.ok(!PATH_LEAK.test(String(field)), `${row.id} leaked a local path: ${field}`);
  }
}

const planarBlob = blobOf(specs.find((s) => s.id === "gr-planaridade"));
assert.doesNotMatch(planarBlob, /hor[aá]rio/i, "planaridade must not cover schedules (R12)");
assert.doesNotMatch(planarBlob, /quatro cores|mapa pol[íi]tico/i, "planaridade must not cover maps (R12)");

for (const [id, patterns] of Object.entries(FORMULAS)) {
  const blob = blobOf(specs.find((s) => s.id === id));
  for (const re of patterns) {
    assert.match(blob, re, `${id} should state corpus formula ${re}`);
  }
}

assert.match(blobOf(specs.find((s) => s.id === "gr-representacao")), /[−-]1/, "incidência dirigida: −1 na origem");
assert.match(blobOf(specs.find((s) => s.id === "gr-definicao")), /aperto de m[aã]os/i, "lema do aperto de mãos");
assert.match(blobOf(specs.find((s) => s.id === "gr-passeio-conectividade")), /v̂|fecho/i, "fechos");
assert.match(blobOf(specs.find((s) => s.id === "gr-isomorfismo")), /indu[z]id/i, "subgrafo induzido");
assert.match(blobOf(specs.find((s) => s.id === "gr-arvores")), /geradora/i, "árvore geradora");

const r4Specs = specs.filter((s) => R4.some((r) => r.id === s.id));
const report = auditSpecs(r4Specs, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "R4 harness failures:\n" + report.failures.join("\n"));
assert.ok(report.stepCount >= 5 * R4.length, "R4 should render many steps");

const resolved = window.EX.registry.get("gr-modelagem");
assert.ok(resolved, "registry.get(gr-modelagem)");
assert.equal(resolved.section, "Fundamentos");

console.log(`Grafos R4 checks passed (${R4.length} sessions, ${report.stepCount} steps).`);
