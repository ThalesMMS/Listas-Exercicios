/*
 * grafos-r11.test.mjs — Guias R11 (issue #12): Bellman-Ford, Floyd-Warshall,
 * Edmonds-Karp/Dinic, ordenação topológica, ciclos/AGM.
 *
 * Os arquivos ainda não entram em manifest.js (integração posterior). O teste
 * carrega o harness da coleção e então os cinco guias a partir do fragmento.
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

const ROOT = "Guia-de-Grafos";
const FRAGMENT = path.join(ROOT, "js/manifest-fragments/r11.json");
const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;

const EXPECTED_IDS = [
  "gr-bellman-ford",
  "gr-floyd-warshall",
  "gr-edmonds-karp-dinic",
  "gr-ordenacao-topologica",
  "gr-ciclos-agm",
];

const fragment = JSON.parse(fs.readFileSync(FRAGMENT, "utf8"));
assert.equal(fragment.wave, "r11");
assert.equal(fragment.scripts.length, 5);
const scriptPaths = fragment.scripts.map((s) => s.path);
assert.deepEqual(
  scriptPaths,
  [
    "js/guias/gr-bellman-ford.js",
    "js/guias/gr-floyd-warshall.js",
    "js/guias/gr-edmonds-karp-dinic.js",
    "js/guias/gr-ordenacao-topologica.js",
    "js/guias/gr-ciclos-agm.js",
  ],
);
assert.equal(fragment.scripts[0].section, "Caminhos mínimos e fluxos");
assert.equal(fragment.scripts[3].section, "Ordenação");
assert.equal(fragment.scripts[4].section, "Árvores");

const manifest = fs.readFileSync(path.join(ROOT, "js/manifest.js"), "utf8");
for (const rel of scriptPaths) {
  const abs = path.join(ROOT, rel);
  assert.ok(fs.existsSync(abs), `missing ${abs}`);
  assert.ok(manifest.includes(rel), `manifest.js must list ${rel}`);
}

const { specs, window, SvgSurface } = loadGrafosCollection(ROOT);
injectFragmentIfAbsent(ROOT, fragment);

const r11 = EXPECTED_IDS.map((id) => {
  const spec = specs.find((s) => s.id === id) || window.EX.registry.get(id);
  assert.ok(spec, `missing registry entry ${id}`);
  return spec;
});

for (const spec of r11) {
  assert.match(spec.id, /^gr-[a-z0-9-]+$/);
  assert.equal(spec.subject, "Grafos");
  assert.equal(spec.type, "conceitual");
  assert.ok(spec.title);
  assert.ok(spec.hubDesc);
  assert.ok(spec.statement);
  assert.ok(spec.provenance, `${spec.id} needs provenance`);
  assert.equal(spec.provenance.kind, "conceito");
  assert.equal(typeof spec.provenance.sourceId, "string");
  assert.equal(typeof spec.provenance.label, "string");
  assert.equal(spec.provenance.exam, null);
  assert.ok(!spec.provenance.sourceId.includes("/"));
  assert.ok(!spec.provenance.sourceId.includes("\\"));

  const steps = spec.parts[0].build();
  assert.ok(steps.length >= 5, `${spec.id} needs ≥5 steps, got ${steps.length}`);
  assert.ok(steps.length <= 14, `${spec.id} needs ≤14 steps, got ${steps.length}`);
  assert.match(steps[steps.length - 1].title, /s[ií]ntese/i, `${spec.id} last step is synthesis`);

  const fields = [
    spec.id, spec.title, spec.hubDesc, spec.statement,
    spec.provenance.sourceId, spec.provenance.label, spec.provenance.item,
    ...steps.map((s) => String(s.title || "") + String(s.body || "")),
  ];
  for (const field of fields) {
    if (field == null) continue;
    assert.ok(!PATH_LEAK.test(String(field)), `${spec.id} leaked a path: ${field}`);
  }
}

const report = auditSpecs(r11, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "R11 harness failures:\n" + report.failures.join("\n"));

const { problems, checked } = collectBoundIssues(r11, { SvgSurface, makeEl });
assert.equal(problems.length, 0, "R11 SVG overflow:\n" + problems.join("\n"));
assert.ok(checked > 0, "R11 should render SVG steps");

function blob(spec) {
  const steps = spec.parts[0].build();
  return steps.map((s) => s.title + "\n" + s.body).join("\n");
}

const bf = blob(r11[0]);
assert.match(bf, /dijkstra/i);
assert.match(bf, /ciclo negativo/i);
assert.match(bf, /−2|−2/);
assert.match(bf, /relax/);
assert.ok(bf.includes("2") && bf.includes("7") && bf.includes("4"));
assert.match(r11[0].parts[0].build().map((s) => s.title).join(" "), /reconstru/i);

const fw = blob(r11[1]);
assert.match(fw, /dist\(i,\s*j,\s*k\)/);
assert.match(fw, /intermedi/i);
assert.match(fw, /hop/i);
assert.ok(fw.includes("3"), "Floyd 1→4 becomes 3 after k=3");

const ek = blob(r11[2]);
assert.match(ek, /ford-fulkerson/i);
assert.match(ek, /bfs/i);
assert.match(ek, /dinic|dinitz/i);
assert.match(ek, /revers/i);
assert.match(ek, /O\(n m²\)|O\(n m\^2\)/);
assert.match(ek, /gr-fluxo-maximo/);

const ot = blob(r11[3]);
assert.match(ot, /kahn/i);
assert.match(ot, /lexicogr/i);
assert.match(ot, /1,\s*2,\s*3,\s*4,\s*5,\s*6/);
assert.match(ot, /ciclo/i);
assert.match(ot, /dfs/i);

const cf = blob(r11[4]);
assert.match(cf, /fundamental/i);
assert.match(cf, /O\(m\)/);
assert.match(cf, /disjunt/i);
assert.match(cf, /kruskal/i);

for (const rel of scriptPaths) {
  const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
  assert.match(src, /\(function\s*\(\)\s*\{/);
  assert.match(src, /["']use strict["']/);
  assert.doesNotMatch(src, /^\s*import\s/m);
  assert.doesNotMatch(src, /^\s*export\s/m);
  assert.doesNotMatch(src, /\bfetch\s*\(/);
  assert.doesNotMatch(src, HEX_COLOR, `${rel} must not introduce hex colors`);
  assert.ok(!src.includes("grafos-fonte/"), `${rel} must not mention grafos-fonte`);
}

const ids = specs.map((s) => s.id);
assert.equal(new Set(ids).size, ids.length, "IDs unique after loading R11");

console.log(`Grafos R11 checks passed (${EXPECTED_IDS.length} guides, ${checked} svg renders).`);
