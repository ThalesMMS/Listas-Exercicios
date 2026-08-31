/*
 * grafos-r13.test.mjs — Prova 1 (20 questões) via fragmento de manifesto.
 *
 * Carrega o núcleo de Grafos-Provas e, em seguida, os 20 scripts listados em
 * js/manifest-fragments/r13.json — sem exigir alteração de js/manifest.js.
 * Confere IDs, enunciados com subitens, proveniência, tags gr-*, traces de
 * DFS/Kosaraju e desenho headless.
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
  walkFiles,
  injectFragmentIfAbsent,
} from "./_grafos-harness.mjs";

const ROOT = "Grafos-Provas";
const FRAGMENT_PATH = path.join(ROOT, "js/manifest-fragments/r13.json");
const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;

const IDS = [
  "gp-p1-22-01-q1", "gp-p1-22-01-q2", "gp-p1-22-01-q3", "gp-p1-22-01-q4", "gp-p1-22-01-q5",
  "gp-p1-22-02-q1", "gp-p1-22-02-q2", "gp-p1-22-02-q3", "gp-p1-22-02-q4", "gp-p1-22-02-q5",
  "gp-p1-23-01-q1", "gp-p1-23-01-q2", "gp-p1-23-01-q3", "gp-p1-23-01-q4", "gp-p1-23-01-q5",
  "gp-p1-23-02-q1", "gp-p1-23-02-q2", "gp-p1-23-02-q3", "gp-p1-23-02-q4", "gp-p1-23-02-q5",
];

const SUBITEMS = {
  "gp-p1-22-01-q1": ["04 arestas", "igual a 10", "maior que 100"],
  "gp-p1-22-01-q2": ["vértice", "a → b", "estrutura de adjac"],
  "gp-p1-22-01-q3": ["isomorf", "G2", "G3"],
  "gp-p1-22-01-q4": ["fortemente conex", "0 → 1"],
  "gp-p1-22-01-q5": ["diâmetro", "algoritmo"],
  "gp-p1-22-02-q1": ["grau ímpar é sempre par", "grau par é sempre ímpar", "sempre existe algum vértice com grau par"],
  "gp-p1-22-02-q2": ["lexicográf", "S-conexo", "Kosaraju"],
  "gp-p1-22-02-q3": ["isomorf", "I", "V"],
  "gp-p1-22-02-q4": ["semi-eurelian", "I", "IV"],
  "gp-p1-22-02-q5": ["separável", "algoritmo"],
  "gp-p1-23-01-q1": ["06 arestas", "igual a 14", "maior que 56", "inclusão de 5 arestas"],
  "gp-p1-23-01-q2": ["matriz de incidência", "Fecho transitivo", "Base e antibase"],
  "gp-p1-23-01-q3": ["TD", "TT", "pai", "Kosaraju"],
  "gp-p1-23-01-q4": ["não é isomorfo", "G1", "G5"],
  "gp-p1-23-01-q5": ["bipartido", "algoritmo"],
  "gp-p1-23-02-q1": ["07 arestas", "igual a 16", "maior que 40"],
  "gp-p1-23-02-q2": ["matriz de adjacência", "Fecho transitivo", "Base e antibase"],
  "gp-p1-23-02-q3": ["matriz de incidência", "lexicográf", "Kosaraju"],
  "gp-p1-23-02-q4": ["não é isomorfo", "G3", "{1,2,3,4,5}"],
  "gp-p1-23-02-q5": ["Dirac", "Ore", "Bondy", "acíclico"],
};

const TAGS = {
  "gp-p1-22-01-q1": ["gr-simple-graph", "gr-components", "gr-edge-bounds", "gr-handshaking"],
  "gp-p1-22-01-q2": ["gr-dfs", "gr-dfs-edge-class", "gr-adjacency-list"],
  "gp-p1-22-01-q3": ["gr-isomorphism", "gr-digraph"],
  "gp-p1-22-01-q4": ["gr-scc", "gr-f-conexo"],
  "gp-p1-22-01-q5": ["gr-eccentricity", "gr-diameter", "gr-bfs"],
  "gp-p1-22-02-q1": ["gr-handshaking", "gr-degree-parity"],
  "gp-p1-22-02-q2": ["gr-dfs", "gr-dfs-intervals", "gr-s-conexo", "gr-sf-conexo", "gr-f-conexo", "gr-kosaraju", "gr-scc"],
  "gp-p1-22-02-q3": ["gr-isomorphism", "gr-house-graph", "gr-k2-3"],
  "gp-p1-22-02-q4": ["gr-euler", "gr-semi-eulerian"],
  "gp-p1-22-02-q5": ["gr-separability", "gr-articulation", "gr-vertex-connectivity"],
  "gp-p1-23-01-q1": ["gr-simple-graph", "gr-components", "gr-edge-bounds", "gr-handshaking"],
  "gp-p1-23-01-q2": ["gr-incidence-matrix", "gr-transitive-closure-fwd", "gr-transitive-closure-inv", "gr-base", "gr-antibase"],
  "gp-p1-23-01-q3": ["gr-adjacency-matrix", "gr-dfs-edge-class", "gr-s-conexo", "gr-sf-conexo", "gr-f-conexo", "gr-kosaraju", "gr-scc"],
  "gp-p1-23-01-q4": ["gr-isomorphism", "gr-multigraph"],
  "gp-p1-23-01-q5": ["gr-bipartite", "gr-bfs-2color"],
  "gp-p1-23-02-q1": ["gr-simple-graph", "gr-components", "gr-edge-bounds", "gr-handshaking"],
  "gp-p1-23-02-q2": ["gr-adjacency-matrix", "gr-transitive-closure-fwd", "gr-transitive-closure-inv", "gr-base", "gr-antibase"],
  "gp-p1-23-02-q3": ["gr-incidence-matrix", "gr-dfs", "gr-dfs-intervals", "gr-dfs-edge-class", "gr-s-conexo", "gr-sf-conexo", "gr-f-conexo", "gr-kosaraju", "gr-scc"],
  "gp-p1-23-02-q4": ["gr-isomorphism", "gr-multigraph"],
  "gp-p1-23-02-q5": ["gr-hamilton", "gr-semi-hamiltonian", "gr-dirac", "gr-ore", "gr-bondy-chvatal", "gr-dag-ham-path"],
};

const EXPECTED_TIMES = {
  "gp-p1-22-01-q2": { a: [1, 16], b: [2, 15], c: [3, 12], d: [4, 9], e: [5, 8], f: [6, 7], g: [10, 11], h: [13, 14] },
  "gp-p1-22-02-q2": { a: [1, 8], b: [2, 7], d: [3, 6], c: [4, 5], e: [9, 10], f: [11, 12] },
  "gp-p1-23-01-q3": { a: [7, 8], b: [6, 9], c: [1, 4], d: [5, 10], e: [11, 12], f: [2, 3] },
  "gp-p1-23-02-q3": { a: [1, 14], b: [2, 11], e: [3, 10], c: [4, 9], f: [5, 8], g: [6, 7], d: [12, 13] },
};

const EXPECTED_EDGES = {
  "gp-p1-22-01-q2": {
    tree: ["a→b", "b→c", "c→d", "d→e", "e→f", "c→g", "b→h"],
    back: ["e→c", "h→a"],
    forward: [],
    cross: ["g→d", "g→f", "h→g"],
  },
  "gp-p1-22-02-q2": {
    tree: ["a→b", "b→d", "d→c"],
    back: ["c→b"],
    forward: ["a→d"],
    cross: ["e→b", "e→d", "f→a", "f→e"],
  },
  "gp-p1-23-01-q3": {
    tree: ["b→a", "d→b", "c→f"],
    back: ["a→d", "f→c"],
    forward: [],
    cross: ["b→c", "e→b", "e→c", "e→d"],
  },
  "gp-p1-23-02-q3": {
    tree: ["a→b", "b→e", "e→c", "c→f", "f→g", "a→d"],
    back: ["c→a", "g→f"],
    forward: ["e→g"],
    cross: ["d→f"],
  },
};

const EXPECTED_SCC = {
  "gp-p1-22-01-q4": [["0", "2", "3", "4", "5"], ["1"], ["6"], ["7", "8"], ["9", "10", "11", "12"]],
  "gp-p1-22-02-q2": [["f"], ["e"], ["a"], ["b", "c", "d"]],
  "gp-p1-23-01-q3": [["e"], ["a", "b", "d"], ["c", "f"]],
  "gp-p1-23-02-q3": [["a", "b", "c", "e"], ["d"], ["f", "g"]],
};

function plain(html) {
  return String(html)
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&rarr;/g, "->")
    .replace(/&amp;/g, "&")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function collectText(el) {
  if (!el || typeof el !== "object") return "";
  const bits = [el.textContent, el._innerHTML];
  (el.childNodes || []).forEach((c) => bits.push(collectText(c)));
  return bits.filter(Boolean).join(" ");
}

function dumpSteps(spec) {
  const chunks = [];
  for (const part of spec.parts || []) {
    const steps = part.build();
    for (const st of steps) {
      chunks.push(String(st.title || ""), String(st.body || ""));
      const v = st.visual;
      if (v && v.type === "dom" && typeof v.draw === "function") {
        const host = makeEl("div");
        v.draw(host);
        chunks.push(collectText(host));
      }
    }
  }
  return chunks.join("\n");
}

function allSteps(spec) {
  const out = [];
  for (const part of spec.parts || []) out.push(...part.build());
  return out;
}

function loadP1() {
  const fragment = JSON.parse(fs.readFileSync(FRAGMENT_PATH, "utf8"));
  assert.ok(Array.isArray(fragment.scripts), "r13 fragment needs scripts[]");
  assert.equal(fragment.scripts.length, 20, "r13 fragment lists 20 question files");

  const ctx = loadGrafosCollection(ROOT);
  injectFragmentIfAbsent(ROOT, fragment);
  const p1 = ctx.specs.filter((s) => s.id && s.id.startsWith("gp-p1-"));
  return { ...ctx, fragment, p1 };
}

const { specs, p1, fragment, window, SvgSurface } = loadP1();
const byId = new Map(p1.map((s) => [s.id, s]));

assert.equal(p1.length, 20, "exactly 20 Prova 1 questions: " + p1.map((s) => s.id).join(", "));
assert.deepEqual(p1.map((s) => s.id), IDS, "IDs in corpus order");
assert.deepEqual(fragment.scripts, IDS.map((id) => `js/questions/${id}.js`));

const manifest = fs.readFileSync(path.join(ROOT, "js/manifest.js"), "utf8");
assert.ok(manifest.includes("gp-p1-22-01-q1.js"), "R13 scripts must be listed in manifest.js");

const report = auditSpecs(p1, { SvgSurface, makeEl });
assert.equal(report.failures.length, 0, "P1 harness failures:\n" + report.failures.join("\n"));
assert.ok(report.stepCount >= 80, "P1 questions should have substantial walkthroughs, got " + report.stepCount);

const { problems, checked } = collectBoundIssues(p1, { SvgSurface, makeEl }, 8);
assert.equal(problems.length, 0, "P1 SVG overflow/empty:\n" + problems.join("\n"));
assert.ok(checked > 0, "P1 should render SVG steps");

for (const id of IDS) {
  const spec = byId.get(id);
  assert.ok(spec, `missing ${id}`);
  assert.match(id, /^gp-p1-(22|23)-(01|02)-q[1-5]$/);
  assert.equal(spec.subject, "Grafos");
  assert.ok(spec.section.startsWith("Prova 1"), `${id} section`);
  assert.ok(spec.statement && spec.statement.length > 80, `${id} statement too short`);
  assert.ok(spec.parts && spec.parts.length >= 1, `${id} needs parts`);
  assert.equal(typeof spec.parts[0].build, "function");

  const steps = allSteps(spec);
  assert.ok(steps.length >= 4, `${id} should have at least 4 steps, got ${steps.length}`);
  const firstTitle = plain(steps[0].title);
  assert.ok(!firstTitle.includes("enunciado integral"), `${id} first step should start resolving`);
  const last = steps[steps.length - 1];
  const lastText = plain(last.title + " " + last.body);
  assert.ok(
    lastText.includes("resposta") || lastText.includes("checklist") || lastText.includes("sintese"),
    `${id} last step should synthesize: ${last.title}`,
  );

  const needles = SUBITEMS[id] || [];
  const stmt = plain(spec.statement);
  for (const n of needles) {
    assert.ok(stmt.includes(plain(n)), `${id} statement missing "${n}": ${stmt.slice(0, 200)}`);
  }

  assert.ok(spec.provenance, `${id} provenance`);
  assert.equal(spec.provenance.kind, "prova");
  assert.equal(spec.provenance.sourceId, id.replace(/^gp-/, ""));
  assert.equal(typeof spec.provenance.label, "string");
  assert.ok(!PATH_LEAK.test(spec.provenance.label), `${id} provenance.label leaked a path`);
  assert.match(spec.provenance.exam, /^p1-2[23]-0[12]$/);
  assert.match(spec.provenance.item, /^q[1-5]$/);

  const expectedTags = TAGS[id];
  assert.ok(Array.isArray(spec.tags), `${id} tags`);
  for (const t of expectedTags) {
    assert.ok(spec.tags.includes(t), `${id} missing tag ${t}`);
  }

  const ui = [
    spec.id, spec.title, spec.hubDesc, spec.statement,
    spec.provenance.sourceId, spec.provenance.label, spec.provenance.exam, spec.provenance.item,
    dumpSteps(spec),
  ];
  for (const field of ui) {
    assert.ok(!PATH_LEAK.test(String(field)), `${id} leaked a local path: ${field}`);
  }

  let usedGrafos = false;
  for (const st of steps) {
    if (st.visual && st.visual.type === "svg") usedGrafos = true;
  }
  assert.ok(usedGrafos, `${id} should draw with EX.Grafos (svg)`);
}

for (const [id, times] of Object.entries(EXPECTED_TIMES)) {
  const spec = byId.get(id);
  assert.ok(spec.trace && spec.trace.times, `${id} exposes trace.times`);
  assert.deepEqual(spec.trace.times, times, `${id} DFS times`);
  const dump = dumpSteps(spec);
  for (const [v, pair] of Object.entries(times)) {
    assert.ok(
      dump.includes(String(pair[0])) && dump.includes(String(pair[1])),
      `${id} walkthrough should mention [${pair[0]}, ${pair[1]}] for ${v}`,
    );
  }
}

for (const [id, edges] of Object.entries(EXPECTED_EDGES)) {
  const spec = byId.get(id);
  assert.ok(spec.trace && spec.trace.edges, `${id} exposes trace.edges`);
  for (const kind of ["tree", "back", "forward", "cross"]) {
    assert.deepEqual(
      [...spec.trace.edges[kind]].sort(),
      [...edges[kind]].sort(),
      `${id} ${kind} edges`,
    );
  }
  const dump = dumpSteps(spec);
  for (const e of edges.tree.concat(edges.back, edges.forward, edges.cross)) {
    const parts = e.split("→");
    assert.ok(
      dump.includes(e) || (dump.includes(parts[0]) && dump.includes(parts[1])),
      `${id} walkthrough missing edge ${e}`,
    );
  }
}

for (const [id, scc] of Object.entries(EXPECTED_SCC)) {
  const spec = byId.get(id);
  const got = (spec.trace && spec.trace.kosaraju && spec.trace.kosaraju.scc) || spec.trace.scc;
  assert.ok(got, `${id} exposes SCC trace`);
  const norm = (arr) => arr.map((c) => [...c].sort().join(",")).sort();
  assert.deepEqual(norm(got), norm(scc), `${id} CFCs`);
}

assert.notEqual(
  byId.get("gp-p1-23-01-q2").statement,
  byId.get("gp-p1-23-02-q3").statement,
  "shared matrix still has distinct statements (23-01-q2 vs 23-02-q3)",
);
assert.notEqual(
  byId.get("gp-p1-23-01-q3").statement,
  byId.get("gp-p1-23-02-q2").statement,
  "shared matrix still has distinct statements (23-01-q3 vs 23-02-q2)",
);
assert.ok(plain(byId.get("gp-p1-23-01-q4").statement).includes("g1"), "23-01-q4 keeps G1");
assert.ok(plain(byId.get("gp-p1-23-02-q4").statement).includes("{1,2,3,4,5}"), "23-02-q4 uses numeric labels");
assert.ok(dumpSteps(byId.get("gp-p1-23-01-q4")).includes("G1"), "23-01 isolado G1");
assert.ok(dumpSteps(byId.get("gp-p1-23-02-q4")).includes("G3"), "23-02 isolado G3");

assert.ok(plain(byId.get("gp-p1-22-01-q3").statement + dumpSteps(byId.get("gp-p1-22-01-q3"))).includes("ambiguidade") ||
  dumpSteps(byId.get("gp-p1-22-01-q3")).toLowerCase().includes("ambiguidade"),
  "22-01-q3 documents G3 ambiguity");
assert.ok(dumpSteps(byId.get("gp-p1-22-01-q4")).toLowerCase().includes("hipótese") ||
  dumpSteps(byId.get("gp-p1-22-01-q4")).toLowerCase().includes("ambiguidade"),
  "22-01-q4 documents cluster hypothesis");

const qFiles = walkFiles(path.join(ROOT, "js/questions")).filter((f) => /gp-p1-/.test(f));
assert.equal(qFiles.length, 20, "20 gp-p1-*.js files");
for (const file of qFiles) {
  const src = fs.readFileSync(file, "utf8");
  assert.doesNotMatch(src, /^\s*import\s/m, `${file} no ES import`);
  assert.doesNotMatch(src, /^\s*export\s/m, `${file} no ES export`);
  assert.doesNotMatch(src, /\bfetch\s*\(/, `${file} no fetch`);
  assert.ok(!src.includes("grafos-fonte/"), `${file} must not mention grafos-fonte`);
  assert.doesNotMatch(src, HEX_COLOR, `${file} must not introduce hex colors`);
  assert.ok(src.includes('"use strict"'), `${file} IIFE strict`);
  assert.ok(src.includes("EX.registry.add"), `${file} registers`);
  assert.ok(src.includes("EX.Grafos"), `${file} uses EX.Grafos`);
}

assert.equal(typeof window.EX.Grafos.draw, "function");
assert.equal(window.EX.Grafos.version, "r2");

console.log("Grafos R13 Prova 1 checks passed (" + checked + " svg renders, " + report.stepCount + " steps).");
