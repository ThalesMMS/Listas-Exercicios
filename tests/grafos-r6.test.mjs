/*
 * grafos-r6.test.mjs — Sessões de otimização do Guia de Grafos (issue #7 / R6).
 *
 * Carrega os quatro guias por cima da coleção (manifest.js permanece intocado)
 * e confere: contrato R1/R2, passos 5–12, proveniência, helpers do kit,
 * fixtures de custo/distância/fluxo/cores e propriedades independentes.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {
  loadGrafosCollection,
  auditSpecs,
  collectBoundIssues,
  makeEl,
  HEX_COLOR,
  injectFragmentIfAbsent,
} from "./_grafos-harness.mjs";

const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;
const FORBIDDEN = [
  /bellman[-\s]?ford/i,
  /floyd[-\s]?warshall/i,
  /edmonds[-\s]?karp/i,
  /\bdinic\b/i,
  /ciclos?\s+fundamentais/i,
];
const R6_IDS = ["gr-agm", "gr-caminho-minimo", "gr-fluxo-maximo", "gr-coloracao"];
const R6_FILES = R6_IDS.map((id) => `Guia-de-Grafos/js/guias/${id}.js`);
const HELPERS = [
  "G.draw(",
  "G.drawShortest(",
  "G.drawFlow(",
  "G.drawColoring(",
  "G.drawTree(",
  "G.priority(",
  "G.distances(",
  "G.flowTable(",
];

function loadR6() {
  const ctx = loadGrafosCollection("Guia-de-Grafos");
  injectFragmentIfAbsent("Guia-de-Grafos", {
    scripts: R6_FILES.map((rel) => rel.replace("Guia-de-Grafos/", "")),
  });
  return ctx;
}

function specOf(specs, id) {
  const s = specs.find((x) => x.id === id);
  assert.ok(s, `missing spec ${id}`);
  return s;
}

function stepsOf(spec) {
  assert.ok(spec.parts && spec.parts[0] && typeof spec.parts[0].build === "function");
  const steps = spec.parts[0].build();
  assert.ok(Array.isArray(steps), `${spec.id} build() should return steps`);
  return steps;
}

function kruskal(vertices, edges) {
  const parent = Object.fromEntries(vertices.map((v) => [v, v]));
  const findU = (x) => (parent[x] === x ? x : (parent[x] = findU(parent[x])));
  const sorted = edges.slice().sort((a, b) => a.weight - b.weight || String(a.id).localeCompare(String(b.id)));
  let cost = 0;
  const used = [];
  for (const e of sorted) {
    const a = findU(e.from);
    const b = findU(e.to);
    if (a !== b) {
      parent[a] = b;
      cost += e.weight;
      used.push(e);
    }
  }
  return { cost, used };
}

function treeCost(edges, pairs) {
  const key = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const map = new Map(edges.map((e) => [key(e.from, e.to), e.weight]));
  let cost = 0;
  for (const [a, b] of pairs) {
    assert.ok(map.has(key(a, b)), `tree edge ${a}-${b} missing from fixture graph`);
    cost += map.get(key(a, b));
  }
  return cost;
}

function spanning(vertices, pairs) {
  const parent = Object.fromEntries(vertices.map((v) => [v, v]));
  const findU = (x) => (parent[x] === x ? x : (parent[x] = findU(parent[x])));
  let merges = 0;
  for (const [a, b] of pairs) {
    const pa = findU(a);
    const pb = findU(b);
    if (pa !== pb) {
      parent[pa] = pb;
      merges++;
    }
  }
  const roots = new Set(vertices.map(findU));
  return merges === vertices.length - 1 && roots.size === 1;
}

function dijkstra(vertices, edges, source) {
  const d = Object.fromEntries(vertices.map((v) => [v, Infinity]));
  const pred = Object.fromEntries(vertices.map((v) => [v, null]));
  d[source] = 0;
  const closed = new Set();
  while (closed.size < vertices.length) {
    let u = null;
    let best = Infinity;
    for (const v of vertices) {
      if (!closed.has(v) && d[v] < best) {
        best = d[v];
        u = v;
      }
    }
    if (u == null) break;
    closed.add(u);
    for (const e of edges) {
      if (e.from !== u) continue;
      const nd = d[u] + e.weight;
      if (nd < d[e.to]) {
        d[e.to] = nd;
        pred[e.to] = u;
      }
    }
  }
  return { d, pred };
}

function bfsDist(vertices, edges, source) {
  const adj = Object.fromEntries(vertices.map((v) => [v, []]));
  for (const e of edges) adj[e.from].push(e.to);
  const d = Object.fromEntries(vertices.map((v) => [v, Infinity]));
  d[source] = 0;
  const q = [source];
  for (let i = 0; i < q.length; i++) {
    const u = q[i];
    for (const v of adj[u]) {
      if (d[v] === Infinity) {
        d[v] = d[u] + 1;
        q.push(v);
      }
    }
  }
  return d;
}

function flowValue(edges, source) {
  return edges.filter((e) => e.from === source).reduce((s, e) => s + e.flow, 0);
}

function conserved(edges, internals) {
  return internals.every((v) => {
    const inn = edges.filter((e) => e.to === v).reduce((s, e) => s + e.flow, 0);
    const out = edges.filter((e) => e.from === v).reduce((s, e) => s + e.flow, 0);
    return inn === out;
  });
}

function withinCapacity(edges) {
  return edges.every((e) => e.flow >= 0 && e.flow <= e.capacity);
}

function cutCapacity(edges, sSide) {
  const S = new Set(sSide);
  return edges
    .filter((e) => S.has(e.from) && !S.has(e.to))
    .reduce((s, e) => s + e.capacity, 0);
}

function properColoring(edges, colors) {
  return edges.every((e) => colors[e.from] !== colors[e.to] && colors[e.from] != null && colors[e.to] != null);
}

function colorCount(colors) {
  return new Set(Object.values(colors)).size;
}

const fragment = JSON.parse(fs.readFileSync("Guia-de-Grafos/js/manifest-fragments/r6.json", "utf8"));
assert.equal(fragment.id, "r6");
assert.equal(fragment.issue, 7);
assert.equal(fragment.collection, "Guia-de-Grafos");
assert.equal(fragment.scripts.length, 4);
assert.deepEqual(
  fragment.scripts.map((s) => s.id),
  R6_IDS,
);

const manifest = fs.readFileSync("Guia-de-Grafos/js/manifest.js", "utf8");
for (const id of R6_IDS) {
  assert.ok(
    manifest.includes(`${id}.js`),
    `manifest.js must list ${id}.js`,
  );
}

for (const rel of R6_FILES) {
  assert.ok(fs.existsSync(rel), rel);
  const src = fs.readFileSync(rel, "utf8");
  assert.match(src, /^\(function\s*\(\)\s*\{/m, `${rel} should be an IIFE`);
  assert.match(src, /"use strict"/, `${rel} should use strict`);
  assert.doesNotMatch(src, /^\s*import\s/m, `${rel} no ES import`);
  assert.doesNotMatch(src, /^\s*export\s/m, `${rel} no ES export`);
  assert.doesNotMatch(src, /\bfetch\s*\(/, `${rel} no fetch`);
  assert.doesNotMatch(src, HEX_COLOR, `${rel} must not introduce hex colors`);
}

const allSrc = R6_FILES.map((rel) => fs.readFileSync(rel, "utf8")).join("\n");
for (const helper of HELPERS) {
  assert.ok(allSrc.includes(helper), `R6 sources should call ${helper}`);
}

const { specs, window, SvgSurface } = loadR6();
assert.ok(window.EX.Grafos, "EX.Grafos after loading R6");
assert.equal(window.EX.Grafos.version, "r2");

for (const id of ["gr-r1-fixture", "gr-r2-dirigido", "gr-r2-caminho-minimo", "gr-r2-coloracao", "gr-r2-rede-residual"]) {
  assert.ok(specs.some((s) => s.id === id), `R1/R2 fixture ${id} still registered`);
}

const r6Specs = R6_IDS.map((id) => specOf(specs, id));
const report = auditSpecs(r6Specs, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "R6 harness failures:\n" + report.failures.join("\n"));

const bounds = collectBoundIssues(r6Specs, { SvgSurface, makeEl });
assert.equal(bounds.problems.length, 0, "R6 SVG overflow/empty:\n" + bounds.problems.join("\n"));
assert.ok(bounds.checked > 0, "R6 should render SVG steps");

const ids = specs.map((s) => s.id);
assert.equal(new Set(ids).size, ids.length, "IDs must stay unique after R6");

for (const spec of r6Specs) {
  assert.match(spec.id, /^gr-[a-z0-9-]+$/);
  assert.equal(spec.subject, "Grafos");
  assert.equal(spec.type, "conceitual");
  assert.ok(spec.statement, `${spec.id} needs a visible statement`);
  assert.ok(spec.hubDesc && !spec.hubDesc.includes("<"), `${spec.id} hubDesc is plain text`);
  assert.ok(spec.provenance, `${spec.id} needs provenance`);
  assert.equal(spec.provenance.kind, "conceito");
  assert.equal(typeof spec.provenance.sourceId, "string");
  assert.equal(typeof spec.provenance.label, "string");
  assert.doesNotMatch(spec.provenance.sourceId, PATH_LEAK);
  assert.doesNotMatch(spec.provenance.label, PATH_LEAK);
  assert.ok(!PATH_LEAK.test(spec.provenance.sourceId));
  assert.ok(spec.fixture, `${spec.id} needs a machine-checkable fixture`);

  const steps = stepsOf(spec);
  assert.ok(steps.length >= 5 && steps.length <= 14, `${spec.id} should have 5–14 steps, got ${steps.length}`);
  const last = steps[steps.length - 1];
  assert.match(String(last.title || "") + String(last.body || ""), /s[ií]ntese|frase|armadilha/i);

  const ui = [
    spec.id, spec.title, spec.hubDesc, spec.statement,
    spec.provenance.sourceId, spec.provenance.label,
    ...steps.map((st) => String(st.title || "") + String(st.body || "")),
  ];
  for (const field of ui) {
    assert.ok(!PATH_LEAK.test(String(field)), `${spec.id} leaked a local path: ${field}`);
    for (const re of FORBIDDEN) {
      assert.doesNotMatch(String(field), re, `${spec.id} UI leaked deferred topic ${re}`);
    }
  }

  const bodies = steps.map((st) => String(st.body || "")).join("\n");
  assert.match(bodies, /pr[eé]-condi/i, `${spec.id} should declare preconditions`);
  assert.match(bodies, /invariante/i, `${spec.id} should declare an invariant`);
}

{
  const spec = specOf(specs, "gr-agm");
  assert.equal(spec.section, "Árvores");
  const f = spec.fixture;
  const k = kruskal(f.vertices, f.edges);
  assert.equal(k.cost, f.mstCost, "independent Kruskal cost");
  assert.equal(k.used.length, f.spanningEdgeCount);
  assert.equal(treeCost(f.edges, f.primTree), f.mstCost);
  assert.equal(treeCost(f.edges, f.kruskalTree), f.mstCost);
  assert.ok(spanning(f.vertices, f.primTree), "Prim tree is spanning");
  assert.ok(spanning(f.vertices, f.kruskalTree), "Kruskal tree is spanning");
  assert.notDeepEqual(f.primTree, f.kruskalTree, "tie yields distinct MSTs");
  const src = fs.readFileSync("Guia-de-Grafos/js/guias/gr-agm.js", "utf8");
  assert.match(src, /G\.drawTree\(/);
  assert.match(src, /G\.draw\(/);
  assert.match(src, /G\.priority\(/);
}

{
  const spec = specOf(specs, "gr-caminho-minimo");
  assert.equal(spec.section, "Caminhos mínimos e fluxos");
  const f = spec.fixture;
  assert.ok(f.weightsNonNegative);
  assert.ok(f.edges.every((e) => e.weight >= 0));
  const hop = bfsDist(f.vertices, f.edges, f.source);
  const dij = dijkstra(f.vertices, f.edges, f.source);
  for (const v of f.vertices) {
    assert.equal(hop[v], f.bfsDist[v], `BFS d(${v})`);
    assert.equal(dij.d[v], f.dijkstraDist[v], `Dijkstra d(${v})`);
    assert.equal(dij.pred[v], f.dijkstraPred[v], `Dijkstra π(${v})`);
  }
  assert.equal(dij.d.T, f.shortestCost);
  const reconstructed = [];
  for (let v = "T"; v; v = dij.pred[v]) reconstructed.push(v);
  reconstructed.reverse();
  assert.deepEqual(reconstructed, f.shortestPath);
  const listedMin = Math.min(...f.allSimpleST.map((p) => p.cost));
  assert.equal(listedMin, f.shortestCost, "enumeration agrees with Dijkstra");
  const src = fs.readFileSync("Guia-de-Grafos/js/guias/gr-caminho-minimo.js", "utf8");
  assert.match(src, /G\.drawShortest\(/);
  assert.match(src, /G\.distances\(/);
  assert.match(src, /G\.priority\(/);
  assert.match(src, /peso negativo/i);
}

{
  const spec = specOf(specs, "gr-fluxo-maximo");
  assert.equal(spec.section, "Caminhos mínimos e fluxos");
  const f = spec.fixture;
  assert.ok(withinCapacity(f.finalFlow), "capacity respected");
  assert.ok(conserved(f.finalFlow, f.internals), "conservation at internal vertices");
  assert.equal(flowValue(f.finalFlow, f.source), f.maxFlow);
  const intoT = f.finalFlow.filter((e) => e.to === f.sink).reduce((s, e) => s + e.flow, 0);
  assert.equal(intoT, f.maxFlow, "value leaving S equals value entering T");
  assert.equal(cutCapacity(f.finalFlow, f.minCutS), f.minCutCapacity);
  assert.equal(f.minCutCapacity, f.maxFlow, "max-flow = min-cut");
  assert.ok(f.augmentations.some((a) => a.usesReverse), "trace uses a reverse residual edge");
  const residual = window.EX.Grafos.residualEdges(f.finalFlow);
  const fromS = residual.filter((e) => e.from === f.source);
  assert.equal(fromS.length, 0, "no residual path out of S at maximum flow");
  const src = fs.readFileSync("Guia-de-Grafos/js/guias/gr-fluxo-maximo.js", "utf8");
  assert.match(src, /G\.drawFlow\(/);
  assert.match(src, /G\.flowTable\(/);
}

{
  const spec = specOf(specs, "gr-coloracao");
  assert.equal(spec.section, "Otimização");
  const f = spec.fixture;
  assert.ok(properColoring(f.edges, f.greedyColors), "greedy coloring is proper");
  assert.ok(properColoring(f.edges, f.wpColors), "Welch-Powell coloring is proper");
  assert.equal(colorCount(f.greedyColors), f.greedyColorCount);
  assert.equal(colorCount(f.wpColors), f.wpColorCount);
  assert.equal(f.wpColorCount, f.chi);
  assert.ok(f.greedyColorCount > f.chi, "greedy order is a strictly worse approximation");
  assert.equal(f.heuristicIsOptimal, false);
  assert.ok(f.omega <= f.chi && f.chi <= f.delta + 1, "ω ≤ χ ≤ Δ+1");
  const cliqueColors = new Set(f.clique.map((v) => f.wpColors[v]));
  assert.equal(cliqueColors.size, f.clique.length, "clique vertices use distinct WP colors");
  const uiSrc = [spec.statement, spec.hubDesc, spec.title].join("\n");
  assert.doesNotMatch(uiSrc, /\bmapas?\b/i);
  assert.doesNotMatch(uiSrc, /hor[aá]rios?/i);
  const src = fs.readFileSync("Guia-de-Grafos/js/guias/gr-coloracao.js", "utf8");
  assert.match(src, /G\.drawColoring\(/);
  assert.match(src, /heur[ií]stica/i);
}

{
  const svgSteps = r6Specs.flatMap((s) => stepsOf(s).filter((st) => st.visual && st.visual.type === "svg"));
  assert.ok(svgSteps.length >= 8, "R6 should have several SVG steps");
  for (const st of svgSteps) {
    assert.ok(st.visual.view, `"${st.title}" svg step should declare view`);
  }
}

console.log(
  `Grafos R6 checks passed (${R6_IDS.length} sessions, ${report.stepCount} steps, ${bounds.checked} svg renders).`,
);
