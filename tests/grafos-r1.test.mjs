/*
 * grafos-r1.test.mjs — Estrutura das coleções Guia-de-Grafos e Grafos-Provas (issue #2).
 *
 * Comprova independência, mounts do hub, IDs únicos, manifesto determinístico,
 * fixture resolvível e contrato de proveniência sem caminhos locais.
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { loadCompilersGuides, makeEl } from "./_compilers-harness.mjs";

const COLLECTIONS = [
  {
    dir: "Guia-de-Grafos",
    title: "Guia de Grafos",
    fixtureId: "gr-r1-fixture",
    idPrefix: "gr-",
    idPattern: /^gr-[a-z0-9-]+$/,
    contentGlob: "js/guias/",
  },
  {
    dir: "Grafos-Provas",
    title: "Grafos — Provas",
    fixtureId: "gp-r1-q1",
    idPrefix: "gp-",
    idPattern: /^gp-[a-z0-9]+(?:-[a-z0-9]+)*-q[0-9]+$/,
    contentGlob: "js/questions/",
  },
];

const PATH_LEAK = /(\/Volumes\/|\/Users\/|grafos-fonte\/|[A-Za-z]:[\\/]|\bfile:\/\/|\bI:\/Grafos)/i;
const FORBIDDEN_RUNTIME = [
  "Explainer-Template/",
  "Guia-de-Compiladores/",
  "Compiladores-Lista-",
  "Guia-de-Computacao-Grafica/",
  "grafos-fonte/",
];

function read(rel) {
  return readFileSync(rel, "utf8");
}

function walkFiles(dir, acc) {
  acc = acc || [];
  for (const name of readdirSync(dir)) {
    if (name === ".DS_Store") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

function assertIncludes(haystack, needle, label) {
  assert.ok(haystack.includes(needle), `${label} should include ${needle}`);
}

function assertManifestOrder(manifest, before, after, label) {
  const beforeIndex = manifest.indexOf(before);
  const afterIndex = manifest.indexOf(after);
  assert.ok(beforeIndex >= 0, `${label}: manifest should include ${before}`);
  assert.ok(afterIndex >= 0, `${label}: manifest should include ${after}`);
  assert.ok(beforeIndex < afterIndex, `${label}: ${before} should load before ${after}`);
}

const allIds = [];

for (const col of COLLECTIONS) {
  const index = read(`${col.dir}/index.html`);
  const question = read(`${col.dir}/question.html`);
  const manifest = read(`${col.dir}/js/manifest.js`);
  const loader = read(`${col.dir}/js/loader.js`);
  const boot = read(`${col.dir}/js/core/boot.js`);
  const layout = read(`${col.dir}/js/core/layout.js`);
  const registry = read(`${col.dir}/js/core/registry.js`);
  const theme = read(`${col.dir}/js/core/theme.js`);
  const config = read(`${col.dir}/js/config.js`);
  const authoring = read(`${col.dir}/AUTHORING.md`);
  const kit = read(`${col.dir}/js/grafos/kit.js`);

  assert.ok(existsSync(`${col.dir}/index.html`), `${col.dir}/index.html`);
  assert.ok(existsSync(`${col.dir}/question.html`), `${col.dir}/question.html`);
  assert.ok(existsSync(`${col.dir}/js/manifest.js`), `${col.dir} manifest`);
  assert.ok(existsSync(`${col.dir}/js/loader.js`), `${col.dir} loader`);
  assert.ok(existsSync(`${col.dir}/js/core/boot.js`), `${col.dir} boot`);
  assert.ok(existsSync(`${col.dir}/js/grafos/kit.js`), `${col.dir} EX.Grafos placeholder`);

  assertIncludes(index, `<title>${col.title}</title>`, `${col.dir} index title`);
  assertIncludes(index, 'id="hub"', `${col.dir} hub mount`);
  assertIncludes(index, 'href="css/theme.css"', `${col.dir} own theme`);
  assertIncludes(index, 'src="js/manifest.js"', `${col.dir} manifest script`);
  assertIncludes(index, 'src="js/loader.js"', `${col.dir} loader script`);
  assertIncludes(index, 'href="../index.html"', `${col.dir} portal back-link`);
  assertIncludes(index, 'href="data:,"', `${col.dir} favicon data URI (evita 404 em file://)`);
  assertIncludes(question, 'href="data:,"', `${col.dir} question favicon`);
  assertIncludes(question, 'id="app"', `${col.dir} question mount`);
  assertIncludes(question, 'window.EX_PAGE = "question"', `${col.dir} question page flag`);

  assertIncludes(loader, 'js/core/boot.js', `${col.dir} loader appends boot last`);
  assertIncludes(loader, "async = false", `${col.dir} deterministic script order`);
  assert.doesNotMatch(manifest, /\bfetch\s*\(/, `${col.dir} manifest has no fetch`);
  assert.doesNotMatch(loader, /\bfetch\s*\(/, `${col.dir} loader has no fetch`);
  assert.doesNotMatch(index, /type=["']module["']/, `${col.dir} index has no ES modules`);
  assert.doesNotMatch(question, /type=["']module["']/, `${col.dir} question has no ES modules`);

  assertManifestOrder(manifest, '"js/config.js"', '"js/lib/util.js"', col.dir);
  assertManifestOrder(manifest, '"js/lib/util.js"', '"js/core/registry.js"', col.dir);
  assertManifestOrder(manifest, '"js/core/registry.js"', '"js/core/layout.js"', col.dir);
  assertManifestOrder(manifest, '"js/grafos/kit.js"', `"${col.contentGlob}`, col.dir);
  assertIncludes(manifest, `${col.fixtureId}.js`, `${col.dir} fixture in manifest`);

  assertIncludes(boot, "applyHubConfig", `${col.dir} hub config`);
  assertIncludes(boot, "escapeHtml(q.hubDesc)", `${col.dir} hubDesc is escaped`);
  assertIncludes(registry, "id duplicado", `${col.dir} duplicate IDs rejected`);
  assertIncludes(registry, "PATH_LEAK", `${col.dir} provenance path guard`);
  assertIncludes(layout, "ArrowRight", `${col.dir} keyboard next`);
  assertIncludes(layout, "ArrowLeft", `${col.dir} keyboard prev`);
  assertIncludes(layout, 'e.key === " "', `${col.dir} keyboard play`);
  assertIncludes(layout, 'e.key === "Home"', `${col.dir} keyboard Home`);
  assertIncludes(layout, "ex-questionbar", `${col.dir} question bar`);
  assertIncludes(layout, "provenance.label", `${col.dir} provenance label only`);
  assertIncludes(layout, "ex-statement", `${col.dir} statement visible`);
  assert.ok(!layout.includes("ex-step-statement"), `${col.dir} statement not duplicated in steps`);
  assertIncludes(theme, "ex-theme-toggle", `${col.dir} theme toggle`);
  assertIncludes(kit, "window.EX.Grafos", `${col.dir} Grafos namespace`);
  assert.ok(!kit.includes('version: "r1-placeholder"'), `${col.dir} kit is no longer the R1 placeholder`);

  assert.match(
    authoring,
    /independente/i,
    `${col.dir} AUTHORING independence`,
  );
  assertIncludes(authoring, "window.EX.Grafos", `${col.dir} AUTHORING namespace`);
  assertIncludes(authoring, "provenance", `${col.dir} AUTHORING provenance`);
  assertIncludes(authoring, col.idPrefix, `${col.dir} AUTHORING id prefix`);

  const runtimeFiles = walkFiles(col.dir).filter((f) => /\.(html|js|css)$/i.test(f));
  for (const file of runtimeFiles) {
    const src = read(file);
    assert.doesNotMatch(src, /^\s*import\s/m, `${file} should not use ES import`);
    assert.doesNotMatch(src, /^\s*export\s/m, `${file} should not use ES export`);
    assert.doesNotMatch(src, /\bfetch\s*\(/, `${file} should not use fetch`);
    for (const needle of FORBIDDEN_RUNTIME) {
      if (file.endsWith("AUTHORING.md") || file.endsWith("README.md")) continue;
      assert.ok(
        !src.includes(needle),
        `${file} should not reference ${needle} at runtime`,
      );
    }
    const sharedHits = src.match(/\.\.\/shared\/[^\s"'`]+/g) || [];
    for (const hit of sharedHits) {
      assert.equal(
        hit,
        "../shared/related-guides.js",
        `${file} should not reference ${hit} at runtime`,
      );
    }
  }

  const { specs, window } = loadCompilersGuides(col.dir);
  assert.ok(
    !window.EX_MANIFEST.scripts.includes("js/core/boot.js"),
    `${col.dir} boot stays out of the manifest array`,
  );
  assert.ok(window.EX.Grafos, `${col.dir} should expose EX.Grafos`);
  assert.equal(typeof window.EX.Grafos.version, "string");
  assert.notEqual(window.EX.Grafos.version, "r1-placeholder");
  assert.ok(specs.length >= 1, `${col.dir} should register at least the fixture`);

  const ids = specs.map((s) => s.id);
  const unique = new Set(ids);
  assert.equal(unique.size, ids.length, `${col.dir} IDs must be unique: ${ids.join(", ")}`);
  for (const id of ids) {
    assert.match(id, col.idPattern, `${col.dir} id ${id} must match ${col.idPattern}`);
    allIds.push(`${col.dir}:${id}`);
  }

  const fixture = specs.find((s) => s.id === col.fixtureId);
  assert.ok(fixture, `${col.dir} should resolve fixture ${col.fixtureId}`);
  assert.ok(fixture.statement, `${col.fixtureId} needs a visible statement`);
  assert.ok(fixture.parts && fixture.parts[0] && typeof fixture.parts[0].build === "function");
  const steps = fixture.parts[0].build();
  assert.ok(steps.length >= 2, `${col.fixtureId} should have walkthrough steps`);
  for (const [index, step] of steps.entries()) {
    assert.equal(typeof step.title, "string", `${col.fixtureId} step ${index} title`);
    assert.equal(typeof step.body, "string", `${col.fixtureId} step ${index} body`);
    if (!step.visual || step.visual.type === "none") continue;
    assert.equal(step.visual.type, "dom", `${col.fixtureId} R1 fixture stays on DOM visuals`);
    const host = makeEl("div");
    step.visual.draw(host);
    assert.ok(
      host.childNodes.length > 0 || host._innerHTML,
      `${col.fixtureId} step ${index} should draw into the host`,
    );
  }
  assert.ok(fixture.provenance, `${col.fixtureId} needs provenance`);
  assert.equal(typeof fixture.provenance.label, "string");
  assert.equal(typeof fixture.provenance.sourceId, "string");

  const uiFields = [
    fixture.id,
    fixture.title,
    fixture.hubDesc,
    fixture.statement,
    fixture.provenance.sourceId,
    fixture.provenance.label,
    fixture.provenance.exam,
    fixture.provenance.item,
    ...steps.map((s) => String(s.title || "") + String(s.body || "")),
  ];
  for (const field of uiFields) {
    if (field == null) continue;
    assert.ok(!PATH_LEAK.test(String(field)), `${col.fixtureId} UI field leaked a local path: ${field}`);
  }

  const resolved = window.EX.registry.get(col.fixtureId);
  assert.ok(resolved, `registry.get(${col.fixtureId}) should resolve`);
  assert.equal(resolved.id, col.fixtureId);
}

const globalIds = allIds.map((x) => x.split(":")[1]);
assert.equal(new Set(globalIds).size, globalIds.length, "IDs must be unique across Grafos collections");

const guiaManifest = read("Guia-de-Grafos/js/manifest.js");
const provasManifest = read("Grafos-Provas/js/manifest.js");
assert.ok(!guiaManifest.includes("Grafos-Provas"), "guide must not load provas scripts");
assert.ok(!provasManifest.includes("Guia-de-Grafos"), "provas must not load guide scripts");
assertIncludes(configOf("Guia-de-Grafos"), "^gr-[a-z0-9-]+$", "guide idPattern");
assertIncludes(configOf("Grafos-Provas"), "^gp-[a-z0-9]+", "provas idPattern");

function configOf(dir) {
  return read(`${dir}/js/config.js`);
}

console.log("Grafos R1 structure checks passed.");
