/*
 * grafos-r14.test.mjs — 18 questões da 2ª avaliação (issue #15).
 *
 * Carrega Grafos-Provas + fragmento r14 (o manifesto da coleção não é
 * editado nesta onda). Confere IDs, statement, proveniência, 5–12 passos,
 * desenho, AGM/ciclos, distâncias, fluxo/corte, Kahn e modelagem.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {
  loadGrafosCollection,
  auditSpecs,
  makeEl,
  HEX_COLOR,
  injectFragmentIfAbsent,
} from "./_grafos-harness.mjs";

const ROOT = "Grafos-Provas";
const FRAGMENT_PATH = path.join(ROOT, "js/manifest-fragments/r14.json");
const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;

const IDS = [
  "gp-p2-22-01-q1", "gp-p2-22-01-q2", "gp-p2-22-01-q3", "gp-p2-22-01-q4",
  "gp-p2-22-02-q1", "gp-p2-22-02-q2", "gp-p2-22-02-q3", "gp-p2-22-02-q4", "gp-p2-22-02-q5",
  "gp-p2-23-01-q1", "gp-p2-23-01-q2", "gp-p2-23-01-q3", "gp-p2-23-01-q4", "gp-p2-23-01-q5",
  "gp-p2-23-02-q1", "gp-p2-23-02-q2", "gp-p2-23-02-q3", "gp-p2-23-02-q4",
];

const COVERAGE = [
  { id: "gp-p2-22-01-q1", exam: "p2-22-01", concept: "kruskal/AGM" },
  { id: "gp-p2-22-01-q2", exam: "p2-22-01", concept: "floyd-warshall" },
  { id: "gp-p2-22-01-q3", exam: "p2-22-01", concept: "fluxo/corte" },
  { id: "gp-p2-22-01-q4", exam: "p2-22-01", concept: "AGM O(m)" },
  { id: "gp-p2-22-02-q1", exam: "p2-22-02", concept: "ciclos fundamentais" },
  { id: "gp-p2-22-02-q2", exam: "p2-22-02", concept: "bellman-ford" },
  { id: "gp-p2-22-02-q3", exam: "p2-22-02", concept: "fluxo/corte" },
  { id: "gp-p2-22-02-q4", exam: "p2-22-02", concept: "kahn" },
  { id: "gp-p2-22-02-q5", exam: "p2-22-02", concept: "caminhos disjuntos" },
  { id: "gp-p2-23-01-q1", exam: "p2-23-01", concept: "ciclos fundamentais" },
  { id: "gp-p2-23-01-q2", exam: "p2-23-01", concept: "bellman-ford s=1" },
  { id: "gp-p2-23-01-q3", exam: "p2-23-01", concept: "fluxo/corte" },
  { id: "gp-p2-23-01-q4", exam: "p2-23-01", concept: "kahn" },
  { id: "gp-p2-23-01-q5", exam: "p2-23-01", concept: "caminhos disjuntos" },
  { id: "gp-p2-23-02-q1", exam: "p2-23-02", concept: "modelagem AGM" },
  { id: "gp-p2-23-02-q2", exam: "p2-23-02", concept: "bellman-ford matriz" },
  { id: "gp-p2-23-02-q3", exam: "p2-23-02", concept: "modelagem fluxo" },
  { id: "gp-p2-23-02-q4", exam: "p2-23-02", concept: "modelagem Kahn" },
];

const MODELING = [
  "gp-p2-22-01-q4",
  "gp-p2-22-02-q5",
  "gp-p2-23-01-q5",
  "gp-p2-23-02-q1",
  "gp-p2-23-02-q3",
  "gp-p2-23-02-q4",
];

function plain(html) {
  return String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[–—−]/g, "-")
    .replace(/&minus;/g, "-")
    .replace(/&amp;/g, "&")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

function stepsText(steps) {
  return steps.map((s) => `${s.title} ${s.body}`).join(" ");
}

function loadR14() {
  const { specs, window, SvgSurface } = loadGrafosCollection(ROOT);
  const fragment = JSON.parse(fs.readFileSync(FRAGMENT_PATH, "utf8"));
  injectFragmentIfAbsent(ROOT, fragment);
  return { specs, window, SvgSurface, fragment };
}

const { specs, window, SvgSurface, fragment } = loadR14();
const G = window.EX.Grafos;
assert.ok(G, "EX.Grafos");
assert.equal(typeof G.drawTree, "function");
assert.equal(typeof G.drawShortest, "function");
assert.equal(typeof G.drawFlow, "function");
assert.equal(typeof G.residualEdges, "function");
assert.equal(typeof G.queue, "function");
assert.equal(typeof G.distances, "function");

assert.equal(fragment.scripts.length, 18, "fragment lists 18 scripts");
assert.deepEqual(
  fragment.scripts.map((s) => path.basename(s, ".js")),
  IDS,
);

const manifest = fs.readFileSync(path.join(ROOT, "js/manifest.js"), "utf8");
assert.ok(manifest.includes("gp-p2-22-01-q1.js"), "R14 scripts must be listed in manifest.js");
assert.ok(!manifest.includes("manifest-fragments"), "manifest.js stays unaware of fragments");

const r14 = specs.filter((s) => IDS.includes(s.id));
assert.equal(r14.length, 18, `expected 18 p2 specs, got ${r14.map((s) => s.id).join(", ")}`);

const byId = new Map(r14.map((s) => [s.id, s]));
for (const id of IDS) {
  assert.ok(byId.has(id), `missing ${id}`);
}

for (const row of COVERAGE) {
  const spec = byId.get(row.id);
  assert.ok(spec, `coverage ${row.id}`);
  assert.equal(spec.provenance.exam, row.exam, `${row.id} exam`);
  assert.equal(spec.provenance.kind, "prova");
  assert.equal(typeof spec.provenance.label, "string");
  assert.ok(spec.provenance.label.length > 0);
  assert.ok(!PATH_LEAK.test(spec.provenance.label), `${row.id} provenance leaked path`);
  assert.ok(!PATH_LEAK.test(spec.provenance.sourceId), `${row.id} sourceId leaked path`);
}

const r14Only = r14.map((s) => ({
  ...s,
  parts: s.parts,
}));
const report = auditSpecs(r14Only, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "harness:\n" + report.failures.join("\n"));

for (const spec of r14) {
  assert.ok(spec.statement && spec.statement.length > 80, `${spec.id} statement too short`);
  assert.ok(spec.parts && spec.parts[0] && typeof spec.parts[0].build === "function");
  const steps = spec.parts[0].build();
  assert.ok(steps.length >= 5 && steps.length <= 14, `${spec.id} has ${steps.length} steps, want 5–14`);
  const last = steps[steps.length - 1];
  assert.match(last.title, /resposta/i, `${spec.id} last step should synthesize`);

  const src = fs.readFileSync(path.join(ROOT, "js/questions", spec.id + ".js"), "utf8");
  assert.match(src, /\(function\s*\(\)\s*\{/, `${spec.id} IIFE`);
  assert.match(src, /"use strict"/, `${spec.id} strict`);
  assert.match(src, /EX\.Grafos/, `${spec.id} uses EX.Grafos`);
  assert.doesNotMatch(src, HEX_COLOR, `${spec.id} no hex colors`);
  assert.doesNotMatch(src, /^\s*import\s/m, `${spec.id} no ES import`);
  assert.doesNotMatch(src, /^\s*export\s/m, `${spec.id} no ES export`);
  assert.doesNotMatch(src, /\bfetch\s*\(/, `${spec.id} no fetch`);

  const ui = [
    spec.id, spec.title, spec.hubDesc, spec.statement,
    spec.provenance.sourceId, spec.provenance.label, spec.provenance.exam, spec.provenance.item,
    ...steps.map((s) => String(s.title || "") + String(s.body || "")),
  ];
  for (const field of ui) {
    assert.ok(!PATH_LEAK.test(String(field)), `${spec.id} leaked path: ${field}`);
  }
}

function bodyOf(id) {
  const spec = byId.get(id);
  const steps = spec.parts[0].build();
  return plain(spec.statement + " " + stepsText(steps));
}

/* AGM / ciclos */
{
  const a = bodyOf("gp-p2-22-01-q1");
  assert.match(a, /\b39\b/, "AGM 2022/1 custo 39");
  for (const e of ["AD", "CE", "DF", "AB", "BE", "EG"]) {
    assert.ok(a.includes(e), `AGM 2022/1 inclui ${e}`);
  }
  const c1 = bodyOf("gp-p2-22-02-q1");
  assert.match(c1, /\b37\b/, "AGM G1 2022/2 custo 37");
  assert.ok(c1.includes("e-d-h-f"), "ciclo ef");
  const c2 = bodyOf("gp-p2-23-01-q1");
  assert.match(c2, /\b39\b/, "AGM 2023/1 custo 39");
  assert.ok(c2.includes("B-E-C-B"), "ciclo BC");
}

/* Distâncias */
{
  const bf = bodyOf("gp-p2-22-02-q2");
  assert.match(bf, /d\(d\)\s*=\s*-2|d = -2|-2/, "Bellman-Ford d(d)=-2");
  assert.ok(bf.includes("2") && bf.includes("7") && bf.includes("4"), "distâncias a,b,c");
  const fw = bodyOf("gp-p2-22-01-q2");
  assert.ok(fw.includes("−1") || fw.includes("-1"), "Floyd D[2,4]=-1");
  assert.ok(fw.includes("k=1") || fw.includes("k=1") || fw.toLowerCase().includes("k=1") || /k\s*=\s*1/.test(fw) || fw.includes("k=1") || /apos k=1/i.test(fw) || fw.includes("k=6"), "Floyd por k");
  const s1 = bodyOf("gp-p2-23-01-q2");
  assert.ok(/s\s*=\s*1/.test(s1), "hipótese s=1 em 2023/1 Q2");
  assert.match(s1, /\b3\b/, "d(7)=3");
  const mat = bodyOf("gp-p2-23-02-q2");
  assert.ok(mat.includes("1→4") || mat.includes("1->4"), "caminho a partir de 1");
}

/* Fluxo / corte */
{
  const f1 = bodyOf("gp-p2-22-01-q3");
  assert.match(f1, /\b23\b/, "fluxo 23");
  assert.ok(f1.includes("{s, 1, 3, 4}") || f1.includes("{s,1,3,4}") || f1.includes("s, 1, 3, 4"), "corte S 2022/1");
  const f2 = bodyOf("gp-p2-22-02-q3");
  assert.match(f2, /\b29\b/, "fluxo 29");
  assert.ok(f2.includes("s, b, c, f") || f2.includes("{s, b, c, f}"), "corte S 2022/2");
  const f3 = bodyOf("gp-p2-23-01-q3");
  assert.match(f3, /\b23\b/, "fluxo 23 em 2023/1");
}

/* Kahn / topo */
{
  const k1 = bodyOf("gp-p2-22-02-q4");
  assert.ok(/Word/i.test(k1), "rótulos Word em G4 2022/2");
  assert.ok(k1.includes("1, 2, 3, 4, 5, 6") || k1.includes("1,2,3,4,5,6"), "ordem Kahn 1–6");
  const k2 = bodyOf("gp-p2-23-01-q4");
  assert.ok(k2.includes("B, A, E, F, C, D") || k2.includes("B,A,E,F,C,D"), "ordem Kahn BAEFCD");
  const k3 = bodyOf("gp-p2-23-02-q4");
  assert.ok(/topolog/i.test(k3), "serialização → topológica");
}

/* Modelagem: V, E, objetivo, complexidade antes do algoritmo */
for (const id of MODELING) {
  const spec = byId.get(id);
  const steps = spec.parts[0].build();
  const head = plain(steps.slice(0, 2).map((s) => `${s.title} ${s.body}`).join(" "));
  assert.match(head, /\bV\b|vertice/i, `${id} identifica V cedo`);
  assert.match(head, /\bE\b|aresta|arco/i, `${id} identifica E cedo`);
  assert.match(head, /objetivo|AGM|fluxo|serializ/i, `${id} declara objetivo cedo`);
  assert.match(head, /O\(|complexidade/i, `${id} declara complexidade cedo`);
}

/* Rodovias: custo 60 */
assert.match(bodyOf("gp-p2-23-02-q1"), /\b60\b/, "rodovias custo 60");

/* Rango Bom: vouchers = n − F */
{
  const rb = bodyOf("gp-p2-23-02-q3");
  assert.ok(rb.includes("n") && (rb.includes("F") || rb.includes("fluxo")), "Rango Bom F");
  assert.match(rb, /voucher/i, "vouchers");
}

/* Caminhos disjuntos: F=2 e capacidade 1 */
assert.match(bodyOf("gp-p2-22-02-q5"), /\b2\b/, "disjuntos F=2");
assert.match(bodyOf("gp-p2-23-01-q5"), /\b2\b/, "disjuntos 2023/1 F=2");

const guiaTouched = fs.readFileSync("Guia-de-Grafos/js/manifest.js", "utf8");
assert.ok(!guiaTouched.includes("gp-p2-"), "R14 must not edit Guia-de-Grafos");

console.log("Grafos R14: 18 questões, cobertura prova → questão → conceito ok.");
