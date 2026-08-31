/*
 * grafos-r5.test.mjs — Guias de busca (issue #6 / R5): sequência, π, níveis, tempos.
 *
 * Carrega o fragmento r5.json por cima do harness R1/R2 (manifest.js permanece
 * intocado nesta onda). Confere raiz/vizinhança antes do trace, floresta
 * desconexa, DFS dirigida e as tabelas de síntese.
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
  collectBoundIssues,
  injectFragmentIfAbsent,
} from "./_grafos-harness.mjs";

const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;
const R5_IDS = ["gr-busca-generica", "gr-bfs", "gr-dfs", "gr-dfs-dirigida"];
const FRAGMENT_PATH = "Guia-de-Grafos/js/manifest-fragments/r5.json";
const GUIDE_FILES = [
  "Guia-de-Grafos/js/guias/gr-busca-generica.js",
  "Guia-de-Grafos/js/guias/gr-bfs.js",
  "Guia-de-Grafos/js/guias/gr-dfs.js",
  "Guia-de-Grafos/js/guias/gr-dfs-dirigida.js",
];

function loadR5() {
  const ctx = loadGrafosCollection("Guia-de-Grafos");
  const fragment = JSON.parse(fs.readFileSync(FRAGMENT_PATH, "utf8"));
  assert.equal(fragment.section, "Busca");
  assert.ok(Array.isArray(fragment.scripts) && fragment.scripts.length === 4);
  injectFragmentIfAbsent("Guia-de-Grafos", fragment);
  return ctx;
}

function stepsOf(spec) {
  assert.ok(spec && spec.parts && spec.parts[0] && typeof spec.parts[0].build === "function", `${spec && spec.id} needs build()`);
  const steps = spec.parts[0].build();
  assert.ok(Array.isArray(steps), `${spec.id} build() should return steps`);
  return steps;
}

function dataRows(host) {
  const rows = [];
  function walk(el) {
    if (!el) return;
    if (el.tagName === "tr") {
      const tds = (el.childNodes || []).filter((c) => c.tagName === "td");
      if (tds.length) {
        rows.push(tds.map((c) => String(c._innerHTML || c.textContent || "").replace(/<[^>]+>/g, "")));
      }
    }
    (el.childNodes || []).forEach(walk);
  }
  walk(host);
  return rows;
}

function hasRow(rows, expected) {
  return rows.some((r) => expected.every((c, i) => r[i] === c));
}

function drawLast(spec, SvgSurface) {
  const steps = stepsOf(spec);
  const last = steps[steps.length - 1];
  const host = makeEl("div");
  const v = last.visual;
  if (!v || v.type === "none") return { host, steps, last };
  if (v.type === "dom") v.draw(host);
  else if (v.type === "svg") {
    const s = new SvgSurface(makeEl("svg"));
    if (v.view) s.view(v.view[0], v.view[1]);
    v.draw(s);
  }
  return { host, steps, last, rows: dataRows(host) };
}

function bfsTrace(adj, root) {
  const level = {};
  const pred = {};
  const L = {};
  const verts = Object.keys(adj);
  verts.forEach((v) => {
    level[v] = null;
    pred[v] = null;
    L[v] = 0;
  });
  let t = 0;
  const q = [root];
  L[root] = ++t;
  level[root] = 0;
  const order = [];
  const classified = [];
  while (q.length) {
    const v = q.shift();
    order.push(v);
    for (const w of adj[v]) {
      if (L[w] === 0) {
        L[w] = ++t;
        pred[w] = v;
        level[w] = level[v] + 1;
        q.push(w);
        classified.push([v, w, "árvore"]);
      } else if (L[w] < L[v]) {
        continue;
      } else if (level[w] === level[v] && pred[w] === pred[v]) {
        classified.push([v, w, "irmão"]);
      } else if (level[w] === level[v] + 1 && pred[w] !== v) {
        classified.push([v, w, "tio"]);
      } else if (level[w] === level[v] && pred[w] !== pred[v]) {
        classified.push([v, w, "primo"]);
      }
    }
  }
  return { order, level, pred, L, classified };
}

function dfsTrace(adj, roots, directed) {
  const verts = Object.keys(adj);
  const d = {};
  const f = {};
  const pred = {};
  const color = {};
  verts.forEach((v) => {
    d[v] = 0;
    f[v] = 0;
    pred[v] = null;
    color[v] = "white";
  });
  let time = 0;
  const classified = [];
  function visit(v) {
    color[v] = "gray";
    d[v] = ++time;
    for (const w of adj[v]) {
      if (!directed && pred[v] === w) continue;
      if (color[w] === "white") {
        pred[w] = v;
        classified.push([v, w, "árvore"]);
        visit(w);
      } else if (color[w] === "gray") {
        classified.push([v, w, "retorno"]);
      } else if (directed) {
        classified.push([v, w, d[w] > d[v] ? "avanço" : "cruzamento"]);
      }
    }
    color[v] = "black";
    f[v] = ++time;
  }
  for (const r of roots) if (color[r] === "white") visit(r);
  return { d, f, pred, classified };
}

/* ---- fragment + files -------------------------------------------------- */

const fragment = JSON.parse(fs.readFileSync(FRAGMENT_PATH, "utf8"));
assert.deepEqual(
  fragment.scripts,
  GUIDE_FILES.map((f) => f.replace("Guia-de-Grafos/", "")),
);

const manifest = fs.readFileSync("Guia-de-Grafos/js/manifest.js", "utf8");
for (const id of R5_IDS) {
  assert.ok(manifest.includes(`${id}.js`), `manifest.js must list ${id}`);
}

for (const file of GUIDE_FILES) {
  const src = fs.readFileSync(file, "utf8");
  assert.match(src, /^\(function \(\) \{/m, `${file} IIFE`);
  assert.match(src, /"use strict"/, `${file} strict`);
  assert.doesNotMatch(src, /^\s*import\s/m, `${file} no ES import`);
  assert.doesNotMatch(src, /^\s*export\s/m, `${file} no ES export`);
  assert.doesNotMatch(src, /\bfetch\s*\(/, `${file} no fetch`);
  assert.doesNotMatch(src, HEX_COLOR, `${file} no hex colors`);
  assert.doesNotMatch(src, PATH_LEAK, `${file} no path leak`);
  assert.match(src, /G\.drawSearch/, `${file} uses drawSearch`);
  assert.match(src, /G\.visited/, `${file} uses visited`);
  assert.match(src, /G\.classifiedEdges/, `${file} uses classifiedEdges`);
}

const allSrc = GUIDE_FILES.map((f) => fs.readFileSync(f, "utf8")).join("\n");
assert.match(allSrc, /G\.queue/, "R5 uses queue");
assert.match(allSrc, /G\.stack/, "R5 uses stack");
assert.match(allSrc, /desconex/i, "R5 has a disconnected example");
assert.match(allSrc, /directed:\s*true/, "R5 has a directed example");

/* ---- load + render ----------------------------------------------------- */

const { specs, window, SvgSurface } = loadR5();
const G = window.EX.Grafos;
assert.ok(G, "EX.Grafos");
assert.equal(typeof G.drawSearch, "function");
assert.equal(typeof G.queue, "function");
assert.equal(typeof G.stack, "function");
assert.equal(typeof G.visited, "function");
assert.equal(typeof G.classifiedEdges, "function");

const r5Specs = R5_IDS.map((id) => {
  const spec = specs.find((s) => s.id === id);
  assert.ok(spec, `missing ${id}`);
  assert.equal(spec.subject, "Grafos");
  assert.equal(spec.section, "Busca");
  assert.ok(spec.statement, `${id} needs statement`);
  assert.ok(spec.provenance, `${id} needs provenance`);
  assert.equal(typeof spec.provenance.label, "string");
  assert.equal(typeof spec.provenance.sourceId, "string");
  assert.doesNotMatch(spec.provenance.sourceId, /[\\/]/, `${id} sourceId is not a path`);
  return spec;
});

const report = auditSpecs(r5Specs, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "R5 harness failures:\n" + report.failures.join("\n"));

const svgAudit = collectBoundIssues(r5Specs, { SvgSurface, makeEl });
assert.equal(svgAudit.problems.length, 0, "R5 SVG overflow:\n" + svgAudit.problems.join("\n"));
assert.ok(svgAudit.checked >= 1, "R5 should have at least one type:svg step");

for (const spec of r5Specs) {
  const steps = stepsOf(spec);
  assert.ok(steps.length >= 5 && steps.length <= 14, `${spec.id} should have 5–14 steps, got ${steps.length}`);
  assert.match(steps[steps.length - 1].title, /s[ií]ntese/i, `${spec.id} last step synthesizes`);

  const blob = [spec.id, spec.title, spec.hubDesc, spec.statement, spec.provenance.sourceId, spec.provenance.label]
    .concat(steps.map((s) => String(s.title || "") + String(s.body || "")))
    .join("\n");
  assert.ok(!PATH_LEAK.test(blob), `${spec.id} leaked a local path`);

  const decl = steps.findIndex((s) => /raiz/i.test(s.title + s.body) && /vizinhan/i.test(s.title + s.body));
  const trace = steps.findIndex((s) =>
    /^(Marca |Explora |Enfileira |Desenfileira |Descobre |Árvore E)/.test(s.title),
  );
  assert.ok(decl >= 0, `${spec.id} must declare the root and neighborhood`);
  assert.ok(trace > decl, `${spec.id} must declare root/neighborhood before the first trace step (decl=${decl}, trace=${trace})`);

  steps.forEach((st, i) => {
    assert.equal(typeof st.title, "string", `${spec.id}#${i} title`);
    assert.equal(typeof st.body, "string", `${spec.id}#${i} body`);
    const v = st.visual;
    if (!v || v.type === "none") return;
    if (v.type === "dom") {
      const host = makeEl("div");
      v.draw(host);
      assert.ok(
        (host.childNodes && host.childNodes.length) || host._innerHTML,
        `${spec.id}#${i} "${st.title}" should draw`,
      );
    }
  });
}

/* ---- independent traces vs síntese ------------------------------------- */

{
  const bfs = bfsTrace(
    {
      A: ["B", "C"],
      B: ["A", "C", "D"],
      C: ["A", "B", "D", "E"],
      D: ["B", "C", "E"],
      E: ["C", "D"],
    },
    "A",
  );
  assert.deepEqual(bfs.order, ["A", "B", "C", "D", "E"]);
  assert.deepEqual(bfs.level, { A: 0, B: 1, C: 1, D: 2, E: 2 });
  assert.deepEqual(bfs.pred, { A: null, B: "A", C: "A", D: "B", E: "C" });
  assert.deepEqual(bfs.L, { A: 1, B: 2, C: 3, D: 4, E: 5 });
  assert.ok(bfs.classified.some((c) => c[0] === "B" && c[1] === "C" && c[2] === "irmão"));
  assert.ok(bfs.classified.some((c) => c[0] === "C" && c[1] === "D" && c[2] === "tio"));
  assert.ok(bfs.classified.some((c) => c[0] === "D" && c[1] === "E" && c[2] === "primo"));

  const { rows, last } = drawLast(r5Specs.find((s) => s.id === "gr-bfs"), SvgSurface);
  assert.match(last.title, /s[ií]ntese/i);
  assert.ok(hasRow(rows, ["A", "0", "—", "1"]), "BFS síntese: A nível 0 L=1");
  assert.ok(hasRow(rows, ["B", "1", "A", "2"]), "BFS síntese: B π=A nível 1");
  assert.ok(hasRow(rows, ["C", "1", "A", "3"]), "BFS síntese: C π=A nível 1");
  assert.ok(hasRow(rows, ["D", "2", "B", "4"]), "BFS síntese: D π=B nível 2");
  assert.ok(hasRow(rows, ["E", "2", "C", "5"]), "BFS síntese: E π=C nível 2");
  assert.ok(hasRow(rows, ["A", "B", "árvore"]));
  assert.ok(hasRow(rows, ["B", "C", "irmão"]));
  assert.ok(hasRow(rows, ["C", "D", "tio"]));
  assert.ok(hasRow(rows, ["D", "E", "primo"]));
}

{
  const dfs = dfsTrace(
    {
      A: ["B", "C"],
      B: ["A", "C"],
      C: ["A", "B", "D"],
      D: ["C"],
      F: ["G"],
      G: ["F"],
    },
    ["A", "F"],
    false,
  );
  assert.deepEqual(dfs.d, { A: 1, B: 2, C: 3, D: 4, F: 9, G: 10 });
  assert.deepEqual(dfs.f, { A: 8, B: 7, C: 6, D: 5, F: 12, G: 11 });
  assert.deepEqual(dfs.pred, { A: null, B: "A", C: "B", D: "C", F: null, G: "F" });
  assert.ok(dfs.classified.some((c) => c[2] === "retorno" && c[0] === "C" && c[1] === "A"));

  const { rows } = drawLast(r5Specs.find((s) => s.id === "gr-dfs"), SvgSurface);
  assert.ok(hasRow(rows, ["A", "1", "8", "—"]), "DFS síntese: A 1/8 raiz");
  assert.ok(hasRow(rows, ["B", "2", "7", "A"]));
  assert.ok(hasRow(rows, ["C", "3", "6", "B"]));
  assert.ok(hasRow(rows, ["D", "4", "5", "C"]));
  assert.ok(hasRow(rows, ["F", "9", "12", "—"]), "DFS síntese: F 9/12 segunda raiz");
  assert.ok(hasRow(rows, ["G", "10", "11", "F"]));
}

{
  const dfsD = dfsTrace(
    {
      E: ["F", "B"],
      F: ["B"],
      B: ["D"],
      D: ["F"],
      C: ["A", "E"],
      A: ["B"],
    },
    ["E", "C"],
    true,
  );
  assert.deepEqual(dfsD.d, { E: 1, F: 2, B: 3, D: 4, C: 9, A: 10 });
  assert.deepEqual(dfsD.f, { E: 8, F: 7, B: 6, D: 5, C: 12, A: 11 });
  assert.deepEqual(dfsD.pred, { E: null, F: "E", B: "F", D: "B", C: null, A: "C" });
  assert.ok(dfsD.classified.some((c) => c[0] === "D" && c[1] === "F" && c[2] === "retorno"));
  assert.ok(dfsD.classified.some((c) => c[0] === "E" && c[1] === "B" && c[2] === "avanço"));
  assert.ok(dfsD.classified.some((c) => c[0] === "A" && c[1] === "B" && c[2] === "cruzamento"));
  assert.ok(dfsD.classified.some((c) => c[0] === "C" && c[1] === "E" && c[2] === "cruzamento"));

  const { rows } = drawLast(r5Specs.find((s) => s.id === "gr-dfs-dirigida"), SvgSurface);
  assert.ok(hasRow(rows, ["E", "1", "8", "—"]));
  assert.ok(hasRow(rows, ["F", "2", "7", "E"]));
  assert.ok(hasRow(rows, ["B", "3", "6", "F"]));
  assert.ok(hasRow(rows, ["D", "4", "5", "B"]));
  assert.ok(hasRow(rows, ["C", "9", "12", "—"]));
  assert.ok(hasRow(rows, ["A", "10", "11", "C"]));
  assert.ok(hasRow(rows, ["E", "B", "avanço"]));
  assert.ok(hasRow(rows, ["D", "F", "retorno"]));
  assert.ok(hasRow(rows, ["A", "B", "cruzamento"]));
  assert.ok(hasRow(rows, ["C", "E", "cruzamento"]));
}

{
  const { rows } = drawLast(r5Specs.find((s) => s.id === "gr-busca-generica"), SvgSurface);
  assert.ok(hasRow(rows, ["A", "B", "árvore"]));
  assert.ok(hasRow(rows, ["A", "C", "árvore"]));
  assert.ok(hasRow(rows, ["D", "E", "árvore"]), "busca genérica: segunda árvore D–E");
}

console.log("Grafos R5 search guides checks passed.");
