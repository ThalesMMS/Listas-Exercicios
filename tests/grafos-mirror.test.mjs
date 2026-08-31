/*
 * grafos-mirror.test.mjs — As duas coleções de Grafos são cópias INDEPENDENTES
 * e IDÊNTICAS da mesma infraestrutura (não há import cruzado: cada pasta abre
 * sozinha em file://). Este teste trava esse espelhamento.
 *
 * Existe porque a divergência já aconteceu sem ninguém notar: Grafos-Provas
 * ganhou `renderRelatedGuides` em js/core/layout.js e `.ex-related-guides` em
 * css/layout.css, e o Guia-de-Grafos não. Essa divergência é legítima e está
 * na allowlist abaixo; qualquer OUTRA reprova, porque significa que alguém
 * editou uma cópia e esqueceu a outra.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const A = "Guia-de-Grafos";
const B = "Grafos-Provas";
const read = (p) => fs.readFileSync(p, "utf8");

// Precisam bater byte a byte.
const MIRRORED = [
  "js/lib/util.js",
  "js/loader.js",
  "js/core/boot.js",
  "js/core/registry.js",
  "js/core/stage.js",
  "js/core/stepper.js",
  "js/core/theme.js",
  "js/surfaces/svg.js",
  "js/surfaces/dom.js",
  "js/surfaces/canvas-plane.js",
  "js/components/content/table.js",
  "js/components/content/code.js",
  "js/components/content/callout.js",
  "js/components/content/chips.js",
  "js/components/diagram/graph.js",
  "js/components/diagram/tree.js",
  "js/components/diagram/automaton.js",
  "js/components/diagram/flowchart.js",
  "js/components/diagram/boxes.js",
  "js/components/diagram/uml.js",
  "js/components/plane/geometry.js",
  "js/components/plane/raster.js",
  "js/templates/slides.js",
  "js/templates/walkthrough.js",
  "js/grafos/kit.js",
  "js/grafos/draw.js",
  "js/grafos/panels.js",
  "js/grafos/interact.js",
  "js/grafos/didatica.js",
  "css/theme.css",
  "css/components.css",
];

// Divergem de propósito — cada coleção lista o próprio conteúdo, e só as
// provas ligam para os guias.
const ALLOWED = new Set([
  "js/core/layout.js",
  "css/layout.css",
  "js/manifest.js",
  "js/config.js",
]);

for (const rel of MIRRORED) {
  assert.ok(!ALLOWED.has(rel), `${rel} não pode estar nas duas listas`);
  assert.ok(fs.existsSync(path.join(A, rel)), `${A}/${rel} existe`);
  assert.ok(fs.existsSync(path.join(B, rel)), `${B}/${rel} existe`);
  assert.equal(
    read(path.join(A, rel)),
    read(path.join(B, rel)),
    `${rel} divergiu entre as coleções — edite as DUAS cópias na mesma mudança`,
  );
}

// Todo arquivo de js/grafos precisa estar coberto: um helper novo criado só de
// um lado é exatamente o erro que este teste existe para pegar.
for (const dir of [A, B]) {
  for (const name of fs.readdirSync(path.join(dir, "js/grafos"))) {
    if (!name.endsWith(".js")) continue;
    const rel = "js/grafos/" + name;
    assert.ok(
      MIRRORED.includes(rel),
      `${rel} existe em ${dir} mas não está na lista de espelhamento`,
    );
  }
}

// A divergência tolerada é SÓ o bloco de guias relacionadas: as provas
// ACRESCENTAM, nunca removem.
{
  const a = read(path.join(A, "js/core/layout.js"));
  const b = read(path.join(B, "js/core/layout.js"));
  assert.ok(!a.includes("renderRelatedGuides"), "o guia não tem guias relacionadas");
  assert.ok(b.includes("renderRelatedGuides"), "as provas têm guias relacionadas");
  assert.ok(b.length > a.length, "a cópia das provas é a que acrescenta");

  const semExtras = b
    .replace(/\n {2}function renderRelatedGuides[\s\S]*?\n {2}}\n\n/, "\n")
    .replace(/\n *var relatedGuides = el\("div", "ex-related-guides", ""\);/, "")
    .replace(/\n *explain\.appendChild\(relatedGuides\);/, "")
    .replace(/\n *renderRelatedGuides\(relatedGuides, q\);/, "");
  assert.equal(
    semExtras,
    a,
    "tirando o bloco de guias relacionadas, os dois layout.js têm de ser iguais",
  );
}

{
  const a = read(path.join(A, "css/layout.css"));
  const b = read(path.join(B, "css/layout.css"));
  const semExtras = b.replace(/\.ex-related-guides \{[\s\S]*?\n\}\n\.ex-related-guide \{[\s\S]*?\n\}\n/, "");
  assert.equal(
    semExtras,
    a,
    "tirando .ex-related-guide(s), os dois layout.css têm de ser iguais",
  );
}

console.log(`Espelhamento das coleções de Grafos — OK (${MIRRORED.length} arquivos).`);
