/*
 * grafos-r2-render.test.mjs — Harness R2: kit EX.Grafos + fixtures das duas
 * coleções. Acusa IDs duplicados, build() vazio, tipo de visual inválido e
 * exceções de desenho. Cobre dirigido, ponderado, multiaresta, busca,
 * caminho mínimo, coloração e rede residual.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  GRAFOS_COLLECTIONS,
  loadGrafosCollection,
  auditSpecs,
  makeEl,
  HEX_COLOR,
  walkFiles,
} from "./_grafos-harness.mjs";

const COVERAGE = ["dirigido", "ponderado", "multiaresta", "busca", "caminho-minimo", "coloracao", "rede-residual"];
const KIT_API = [
  "draw", "drawSearch", "drawShortest", "drawColoring", "drawFlow", "drawTree",
  "residualEdges", "queue", "stack", "visited", "distances", "priority",
  "flowTable", "classifiedEdges", "legend",
];

const allIds = [];

for (const col of GRAFOS_COLLECTIONS) {
  const { specs, window, SvgSurface } = loadGrafosCollection(col.dir);
  const G = window.EX.Grafos;
  assert.ok(G, `${col.dir} must expose EX.Grafos`);
  assert.equal(G.version, "r2", `${col.dir} kit version is r2`);
  for (const name of KIT_API) {
    assert.equal(typeof G[name], "function", `${col.dir} EX.Grafos.${name}`);
  }

  const keysBefore = Object.keys(G).sort().join(",");
  const svgA = new SvgSurface(makeEl("svg"));
  G.draw(svgA, { nodes: [{ id: "X", x: 80, y: 80 }], edges: [] }, { view: [200, 160] });
  const svgB = new SvgSurface(makeEl("svg"));
  G.draw(svgB, { nodes: [{ id: "Y", x: 90, y: 90 }], edges: [] }, { view: [200, 160] });
  assert.equal(Object.keys(G).sort().join(","), keysBefore, `${col.dir} draw must not grow EX.Grafos`);

  const residual = G.residualEdges([
    { from: "S", to: "T", capacity: 3, flow: 2, id: "st" },
  ]);
  assert.equal(residual.length, 2, "residual emits forward and backward when 0<f<c");
  assert.equal(residual[0].kind, "residual-fwd");
  assert.equal(residual[1].kind, "residual-bwd");

  const report = auditSpecs(specs, { SvgSurface, makeEl });
  assert.equal(report.failures.length, 0, `${col.dir} harness failures:\n` + report.failures.join("\n"));

  const ids = specs.map((s) => s.id);
  for (const id of col.r2Ids) {
    assert.ok(ids.includes(id), `${col.dir} missing R2 fixture ${id}`);
  }
  for (const kind of COVERAGE) {
    const fid = col.covers[kind];
    const spec = specs.find((s) => s.id === fid);
    assert.ok(spec, `${col.dir} coverage ${kind} -> ${fid}`);
    const steps = spec.parts[0].build();
    assert.ok(steps.length >= 2, `${fid} should have walkthrough steps`);
  }

  const r1Id = col.dir === "Guia-de-Grafos" ? "gr-r1-fixture" : "gp-r1-q1";
  assert.ok(ids.includes(r1Id), `${col.dir} still registers ${r1Id}`);

  allIds.push(...ids);

  const kitDir = path.join(col.dir, "js/grafos");
  for (const file of walkFiles(kitDir)) {
    if (!file.endsWith(".js")) continue;
    const src = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(src, HEX_COLOR, `${file} must not introduce hex colors`);
    assert.doesNotMatch(src, /^\s*import\s/m, `${file} no ES import`);
    assert.doesNotMatch(src, /^\s*export\s/m, `${file} no ES export`);
    assert.doesNotMatch(src, /\bfetch\s*\(/, `${file} no fetch`);
  }

  const graphSrc = fs.readFileSync(path.join(col.dir, "js/components/diagram/graph.js"), "utf8");
  assert.doesNotMatch(graphSrc, HEX_COLOR, `${col.dir} graph.js must not introduce hex colors`);
  assert.match(graphSrc, /drawLoop/, `${col.dir} graph.js draws loops`);
  assert.match(graphSrc, /active/, `${col.dir} graph.js honors active`);
  assert.match(graphSrc, /marked/, `${col.dir} graph.js honors marked`);
  assert.match(graphSrc, /shown/, `${col.dir} graph.js honors shown`);

  const manifest = fs.readFileSync(path.join(col.dir, "js/manifest.js"), "utf8");
  const kitIdx = manifest.indexOf('"js/grafos/kit.js"');
  const drawIdx = manifest.indexOf('"js/grafos/draw.js"');
  const panelsIdx = manifest.indexOf('"js/grafos/panels.js"');
  assert.ok(kitIdx >= 0 && drawIdx > kitIdx && panelsIdx > drawIdx, `${col.dir} kit files ordered`);
}

const unique = new Set(allIds);
assert.equal(unique.size, allIds.length, "IDs must be unique across Grafos collections: " + allIds.join(", "));

{
  const guia = fs.readFileSync("Guia-de-Grafos/js/grafos/kit.js", "utf8");
  const provas = fs.readFileSync("Grafos-Provas/js/grafos/kit.js", "utf8");
  assert.equal(guia, provas, "kit.js copies must stay identical (no cross-import)");
  assert.equal(
    fs.readFileSync("Guia-de-Grafos/js/grafos/draw.js", "utf8"),
    fs.readFileSync("Grafos-Provas/js/grafos/draw.js", "utf8"),
  );
  assert.equal(
    fs.readFileSync("Guia-de-Grafos/js/grafos/panels.js", "utf8"),
    fs.readFileSync("Grafos-Provas/js/grafos/panels.js", "utf8"),
  );
}

{
  const { SvgSurface } = loadGrafosCollection("Guia-de-Grafos");
  const fake = [
    {
      id: "dup",
      parts: [{ build: () => [{ title: "ok", visual: { type: "svg", view: [100, 80], draw() {} } }] }],
    },
    {
      id: "dup",
      parts: [{ build: () => [{ title: "ok", visual: { type: "svg", view: [100, 80], draw() {} } }] }],
    },
    { id: "empty", parts: [{ build: () => [] }] },
    {
      id: "badtype",
      parts: [{ build: () => [{ title: "x", visual: { type: "webgl", draw() {} } }] }],
    },
    {
      id: "boom",
      parts: [{
        build: () => [{
          title: "explode",
          visual: { type: "svg", view: [40, 40], draw() { throw new Error("explode"); } },
        }],
      }],
    },
  ];
  const accused = auditSpecs(fake, { SvgSurface, makeEl });
  assert.ok(accused.duplicates.includes("dup"), "harness accuses duplicate ids");
  assert.ok(accused.emptyBuilds.some((x) => x.startsWith("empty")), "harness accuses empty build()");
  assert.ok(accused.badTypes.some((x) => x.includes("webgl")), "harness accuses invalid visual type");
  assert.ok(accused.drawErrors.some((x) => x.includes("explode")), "harness accuses draw exceptions");
  assert.ok(accused.failures.length >= 4, "harness aggregates accusations");
}

console.log("Grafos R2 render checks passed.");
