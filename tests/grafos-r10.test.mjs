/*
 * grafos-r10.test.mjs — Conectividade avançada, Kosaraju, separabilidade,
 * bipartição, Fleury e Hamilton (issue #11).
 *
 * Carrega o fragmento sem editar manifest.js. Confere registro, passos,
 * proveniência, harness de desenho e as propriedades dos exemplos:
 * CFCs, 2-coloração, trajeto de Fleury e validade das faixas hamiltonianas.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {
  loadGrafosCollection,
  auditSpecs,
  collectBoundIssues,
  HEX_COLOR,
  makeEl,
  injectFragmentIfAbsent,
} from "./_grafos-harness.mjs";

const DIR = "Guia-de-Grafos";
const FRAGMENT = path.join(DIR, "js/manifest-fragments/r10.json");
const R10_IDS = [
  "gr-conectividade-forte",
  "gr-kosaraju",
  "gr-separabilidade",
  "gr-biparticao",
  "gr-euler-fleury",
  "gr-hamilton",
];
const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;

function loadR10() {
  const ctx = loadGrafosCollection(DIR);
  const fragment = JSON.parse(fs.readFileSync(FRAGMENT, "utf8"));
  assert.ok(Array.isArray(fragment.scripts) && fragment.scripts.length === 6);
  injectFragmentIfAbsent(DIR, fragment);
  return { ...ctx, fragment };
}

// ---------- grafos de exemplo (independentes do texto dos guias) ----------

function adjFrom(verts, edges, directed) {
  const adj = {};
  verts.forEach((v) => { adj[v] = new Set(); });
  edges.forEach(([u, v]) => {
    adj[u].add(v);
    if (!directed) adj[v].add(u);
  });
  return adj;
}

function reverse(adj) {
  const r = {};
  Object.keys(adj).forEach((v) => { r[v] = new Set(); });
  Object.keys(adj).forEach((u) => {
    adj[u].forEach((v) => r[v].add(u));
  });
  return r;
}

function dfsFinish(adj, order) {
  const seen = new Set();
  const fin = [];
  function visit(u) {
    if (seen.has(u)) return;
    seen.add(u);
    const nbrs = [...adj[u]].sort();
    nbrs.forEach(visit);
    fin.push(u);
  }
  (order || Object.keys(adj).sort()).forEach(visit);
  Object.keys(adj).sort().forEach(visit);
  return { fin, seen };
}

function kosaraju(adj) {
  const verts = Object.keys(adj).sort();
  const { fin } = dfsFinish(adj, verts);
  const rev = reverse(adj);
  const seen = new Set();
  const comps = [];
  function collect(u, acc) {
    if (seen.has(u)) return;
    seen.add(u);
    acc.push(u);
    [...rev[u]].sort().forEach((w) => collect(w, acc));
  }
  for (let i = fin.length - 1; i >= 0; i--) {
    const u = fin[i];
    if (seen.has(u)) continue;
    const acc = [];
    collect(u, acc);
    comps.push(acc.sort());
  }
  return comps;
}

function reachable(adj, src) {
  const seen = new Set();
  const st = [src];
  while (st.length) {
    const u = st.pop();
    if (seen.has(u)) continue;
    seen.add(u);
    adj[u].forEach((w) => st.push(w));
  }
  return seen;
}

function isBipartite(adj) {
  const color = {};
  const verts = Object.keys(adj);
  for (const s of verts) {
    if (color[s] != null) continue;
    color[s] = 0;
    const q = [s];
    for (let i = 0; i < q.length; i++) {
      const u = q[i];
      for (const w of adj[u]) {
        if (color[w] == null) {
          color[w] = 1 - color[u];
          q.push(w);
        } else if (color[w] === color[u]) {
          return { ok: false, color };
        }
      }
    }
  }
  return { ok: true, color };
}

function cloneUndirected(adj) {
  const n = {};
  Object.keys(adj).forEach((u) => { n[u] = new Set(adj[u]); });
  return n;
}

function isBridge(adj, u, v) {
  adj[u].delete(v);
  adj[v].delete(u);
  const seen = reachable(adj, u);
  adj[u].add(v);
  adj[v].add(u);
  return !seen.has(v);
}

function fleury(adj, start) {
  const g = cloneUndirected(adj);
  const trail = [start];
  let u = start;
  for (;;) {
    const nbrs = [...g[u]];
    if (!nbrs.length) break;
    const allowed = nbrs.filter((w) => !isBridge(g, u, w));
    const pick = (allowed.length ? allowed : nbrs).sort()[0];
    g[u].delete(pick);
    g[pick].delete(u);
    trail.push(pick);
    u = pick;
  }
  return trail;
}

function trailEdges(trail) {
  const e = [];
  for (let i = 0; i < trail.length - 1; i++) {
    const a = trail[i], b = trail[i + 1];
    e.push(a < b ? a + "-" + b : b + "-" + a);
  }
  return e.sort();
}

function degree(adj, u) {
  return adj[u].size;
}

function minDegree(adj) {
  return Math.min(...Object.keys(adj).map((v) => degree(adj, v)));
}

function dirac(adj) {
  const n = Object.keys(adj).length;
  return minDegree(adj) >= n / 2;
}

function ore(adj) {
  const verts = Object.keys(adj);
  const n = verts.length;
  for (let i = 0; i < verts.length; i++) {
    for (let j = i + 1; j < verts.length; j++) {
      const u = verts[i], v = verts[j];
      if (adj[u].has(v)) continue;
      if (degree(adj, u) + degree(adj, v) < n) return false;
    }
  }
  return true;
}

function bondyChvatal(adj) {
  const g = cloneUndirected(adj);
  const verts = Object.keys(g);
  const n = verts.length;
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < verts.length; i++) {
      for (let j = i + 1; j < verts.length; j++) {
        const u = verts[i], v = verts[j];
        if (g[u].has(v)) continue;
        if (g[u].size + g[v].size >= n) {
          g[u].add(v);
          g[v].add(u);
          changed = true;
        }
      }
    }
  }
  return verts.every((u) => g[u].size === n - 1);
}

function isCycle(adj, cyc) {
  if (cyc.length < 4 || cyc[0] !== cyc[cyc.length - 1]) return false;
  const inner = cyc.slice(0, -1);
  if (new Set(inner).size !== inner.length) return false;
  if (inner.length !== Object.keys(adj).length) return false;
  for (let i = 0; i < cyc.length - 1; i++) {
    if (!adj[cyc[i]] || !adj[cyc[i]].has(cyc[i + 1])) return false;
  }
  return true;
}

function uiFields(spec, steps) {
  return [
    spec.id, spec.title, spec.hubDesc, spec.statement,
    spec.provenance && spec.provenance.sourceId,
    spec.provenance && spec.provenance.label,
    spec.provenance && spec.provenance.exam,
    spec.provenance && spec.provenance.item,
    ...steps.map((s) => String(s.title || "") + String(s.body || "")),
  ];
}

// ---------- testes de registro / harness ----------

const { specs, window, SvgSurface, fragment } = loadR10();
assert.equal(window.EX.Grafos.version, "r2");

for (const id of R10_IDS) {
  const spec = specs.find((s) => s.id === id);
  assert.ok(spec, "missing guide " + id);
  assert.match(id, /^gr-[a-z0-9-]+$/);
  assert.equal(spec.subject, "Grafos");
  assert.ok(spec.statement, id + " needs statement");
  assert.ok(spec.provenance, id + " needs provenance");
  assert.equal(typeof spec.provenance.label, "string");
  assert.equal(typeof spec.provenance.sourceId, "string");
  assert.ok(!PATH_LEAK.test(spec.provenance.label), id + " provenance leaked a path");
  assert.ok(!PATH_LEAK.test(spec.provenance.sourceId), id + " sourceId leaked a path");
  const steps = spec.parts[0].build();
  assert.ok(steps.length >= 5 && steps.length <= 14, id + " should have 5–14 steps, got " + steps.length);
  for (const [i, st] of steps.entries()) {
    assert.equal(typeof st.title, "string", id + " step " + i);
    assert.equal(typeof st.body, "string", id + " step " + i + " body");
  }
  for (const field of uiFields(spec, steps)) {
    if (field == null) continue;
    assert.ok(!PATH_LEAK.test(String(field)), id + " UI field leaked a path: " + field);
  }
}

assert.equal(
  specs.filter((s) => s.id === "gr-r1-fixture").length,
  1,
  "R1 fixture still registered",
);
for (const id of [
  "gr-r2-dirigido", "gr-r2-ponderado", "gr-r2-multiaresta", "gr-r2-busca",
  "gr-r2-caminho-minimo", "gr-r2-coloracao", "gr-r2-rede-residual",
]) {
  assert.ok(specs.some((s) => s.id === id), "R2 fixture still registered: " + id);
}

const r10Specs = specs.filter((s) => R10_IDS.includes(s.id));
const report = auditSpecs(r10Specs, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "R10 harness failures:\n" + report.failures.join("\n"));

const bounds = collectBoundIssues(r10Specs, { SvgSurface, makeEl }, 6);
assert.equal(bounds.problems.length, 0, "R10 SVG overflow:\n" + bounds.problems.join("\n"));
assert.ok(bounds.checked > 0);

assert.ok(fs.readFileSync(path.join(DIR, "js/manifest.js"), "utf8").includes("gr-kosaraju.js"),
  "manifest.js must list R10 scripts");

for (const rel of fragment.scripts) {
  const src = fs.readFileSync(path.join(DIR, rel), "utf8");
  assert.doesNotMatch(src, HEX_COLOR, rel + " must not introduce hex colors");
  assert.doesNotMatch(src, /^\s*import\s/m, rel + " no ES import");
  assert.doesNotMatch(src, /^\s*export\s/m, rel + " no ES export");
  assert.doesNotMatch(src, /\bfetch\s*\(/, rel + " no fetch");
  assert.match(src, /\(function\s*\(\)\s*\{/, rel + " IIFE");
  assert.match(src, /"use strict"/, rel + " strict");
}

assert.equal(
  specs.find((s) => s.id === "gr-conectividade-forte").section,
  "Caminhos e conectividade",
);
assert.equal(specs.find((s) => s.id === "gr-hamilton").section, "Percursos especiais");
assert.equal(specs.find((s) => s.id === "gr-euler-fleury").section, "Percursos especiais");

// ---------- CFCs (Kosaraju no dígrafo 22-02 Q2) ----------

const kosa = adjFrom(
  ["a", "b", "c", "d", "e", "f"],
  [
    ["f", "e"], ["f", "a"],
    ["e", "d"], ["e", "b"],
    ["a", "d"], ["a", "b"],
    ["b", "d"],
    ["d", "c"],
    ["c", "b"],
  ],
  true,
);
const sccs = kosaraju(kosa).map((c) => c.join(",")).sort();
assert.deepEqual(sccs, ["a", "b,c,d", "e", "f"]);

const kosarajuGuide = specs.find((s) => s.id === "gr-kosaraju");
const kosaBody = kosarajuGuide.parts[0].build().map((s) => s.body).join(" ");
assert.match(kosaBody, /\{f\}/);
assert.match(kosaBody, /\{b,\s*c,\s*d\}/);
assert.match(kosaBody, /G_R/);
assert.match(kosaBody, /decrescente/);

// ---------- Fechos / base no dígrafo 23-02 Q2 ----------

const exam = adjFrom(
  ["a", "b", "c", "d", "e", "f"],
  [
    ["a", "d"], ["b", "a"], ["b", "c"], ["c", "f"],
    ["d", "b"], ["e", "b"], ["e", "c"], ["e", "d"], ["f", "c"],
  ],
  true,
);
function closurePlus(v) {
  return [...reachable(exam, v)].sort();
}
assert.deepEqual(closurePlus("e"), ["a", "b", "c", "d", "e", "f"]);
assert.deepEqual(closurePlus("c"), ["c", "f"]);
assert.ok(!reachable(exam, "a").has("e"), "a does not reach e");
const examSccs = kosaraju(exam).map((c) => c.join(",")).sort();
assert.deepEqual(examSccs, ["a,b,d", "c,f", "e"]);

// ---------- Separabilidade: remoção de articulação ----------

const bow = adjFrom(
  ["a", "b", "c", "d", "e"],
  [["a", "b"], ["b", "c"], ["c", "a"], ["c", "d"], ["d", "e"], ["e", "c"]],
  false,
);
function components(adj) {
  const seen = new Set();
  let n = 0;
  Object.keys(adj).forEach((s) => {
    if (seen.has(s)) return;
    n++;
    reachable(adj, s).forEach((x) => seen.add(x));
  });
  return n;
}
assert.equal(components(bow), 1);
const bowMinusC = adjFrom(
  ["a", "b", "d", "e"],
  [["a", "b"], ["d", "e"]],
  false,
);
assert.equal(components(bowMinusC), 2);

// ---------- Bipartição ----------

const c4 = adjFrom(["1", "2", "3", "4"], [["1", "2"], ["2", "3"], ["3", "4"], ["4", "1"]], false);
const c5 = adjFrom(
  ["1", "2", "3", "4", "5"],
  [["1", "2"], ["2", "3"], ["3", "4"], ["4", "5"], ["5", "1"]],
  false,
);
assert.equal(isBipartite(c4).ok, true);
assert.equal(isBipartite(c5).ok, false);
assert.equal(isBipartite(c4).color["1"] ^ isBipartite(c4).color["2"], 1);

const bipBody = specs.find((s) => s.id === "gr-biparticao").parts[0].build().map((s) => s.body).join(" ");
assert.match(bipBody, /C4/);
assert.match(bipBody, /C5/);
assert.match(bipBody, /ciclo ímpar/);

// ---------- Fleury: não escolher a ponte c–d no início ----------

const barbell = adjFrom(
  ["a", "b", "c", "d", "e", "f"],
  [
    ["a", "b"], ["b", "c"], ["c", "a"],
    ["c", "d"],
    ["d", "e"], ["e", "f"], ["f", "d"],
  ],
  false,
);
assert.equal(isBridge(barbell, "c", "d"), true);
assert.equal(isBridge(barbell, "c", "a"), false);

const odds = Object.keys(barbell).filter((v) => degree(barbell, v) % 2 === 1).sort();
assert.deepEqual(odds, ["c", "d"]);

const trail = fleury(barbell, "c");
assert.equal(trail[0], "c");
assert.notEqual(trail[1], "d", "Fleury must not take the bridge first");
assert.ok(trail[1] === "a" || trail[1] === "b");
assert.equal(trail[trail.length - 1], "d");
assert.equal(trail.length, 8); // 7 edges + start
const used = trailEdges(trail);
assert.deepEqual(used, ["a-b", "a-c", "b-c", "c-d", "d-e", "d-f", "e-f"]);
assert.match(
  specs.find((s) => s.id === "gr-euler-fleury").parts[0].build().map((s) => s.body).join(" "),
  /ponte/,
);

// ---------- Hamilton: as quatro faixas ----------

function kn(n) {
  const vs = [];
  for (let i = 0; i < n; i++) vs.push(String(i + 1));
  const e = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) e.push([vs[i], vs[j]]);
  return adjFrom(vs, e, false);
}

const k4 = kn(4);
assert.equal(dirac(k4), true);
assert.equal(ore(k4), true);
assert.equal(bondyChvatal(k4), true);
assert.equal(isCycle(k4, ["1", "2", "4", "3", "1"]), true);

const oreGraph = kn(5);
["1", "2", "3", "4", "5", "6"].forEach((v) => {
  if (!oreGraph[v]) oreGraph[v] = new Set();
});
oreGraph["6"].add("1"); oreGraph["6"].add("2");
oreGraph["1"].add("6"); oreGraph["2"].add("6");
assert.equal(dirac(oreGraph), false);
assert.equal(ore(oreGraph), true);
assert.equal(bondyChvatal(oreGraph), true);
assert.equal(isCycle(oreGraph, ["6", "1", "3", "4", "5", "2", "6"]), true);

const c5u = c5;
const c5chord = cloneUndirected(c5u);
c5chord["1"].add("3"); c5chord["3"].add("1");
assert.equal(dirac(c5chord), false);
assert.equal(ore(c5chord), false);
assert.equal(bondyChvatal(c5chord), true);
assert.equal(isCycle(c5chord, ["1", "2", "3", "4", "5", "1"]), true);

assert.equal(dirac(c5u), false);
assert.equal(ore(c5u), false);
assert.equal(bondyChvatal(c5u), false);
assert.equal(isCycle(c5u, ["1", "2", "3", "4", "5", "1"]), true);

const hamBody = specs.find((s) => s.id === "gr-hamilton").parts[0].build().map((s) => s.body).join(" ");
assert.match(hamBody, /suficiente/);
assert.match(hamBody, /necessár/);
assert.match(hamBody, /DAG/);

console.log("Grafos R10 checks passed.");
