/*
 * grafos-r16-interacao.test.mjs — Camada de interação e legibilidade do kit de Grafos.
 *
 * O diagnóstico que motivou esta onda foi medido no navegador: com viewBox 760x420
 * dentro da coluna visual, o SVG era reduzido a 0,64x no desktop e 0,40x no celular.
 * Rótulo de aresta com font-size 12 virava 7,7px (desktop) e 4,8px (celular), e
 * 41%–56% da caixa ficava vazia por causa do letterbox de preserveAspectRatio.
 *
 * Este arquivo trava as correções:
 *   - tamanhos de fonte do diagrama em unidades de viewBox;
 *   - desenho em três passadas (arestas -> rótulos -> vértices);
 *   - pílula de fundo nos rótulos, grampeada dentro do viewBox;
 *   - camada de interação registrada, pura e sem estado global;
 *   - controles novos da página (roteiro, zoom, palco largo, tecla End);
 *   - as duas coleções continuam com cópias idênticas do kit.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadGrafosCollection, makeEl, HEX_COLOR } from "./_grafos-harness.mjs";

const COLLECTIONS = ["Guia-de-Grafos", "Grafos-Provas"];
const read = (p) => fs.readFileSync(p, "utf8");

// ---------------------------------------------------------------- estrutura

for (const dir of COLLECTIONS) {
  const interact = path.join(dir, "js/grafos/interact.js");
  assert.ok(fs.existsSync(interact), `${dir}: js/grafos/interact.js deve existir`);

  const src = read(interact);
  assert.doesNotMatch(src, HEX_COLOR, `${dir}: interact.js sem cor hexadecimal`);
  assert.doesNotMatch(src, /^\s*import\s/m, `${dir}: interact.js sem ES import`);
  assert.doesNotMatch(src, /^\s*export\s/m, `${dir}: interact.js sem ES export`);
  assert.doesNotMatch(src, /\bfetch\s*\(/, `${dir}: interact.js sem fetch`);
  assert.match(src, /addEventListener/, `${dir}: interact.js liga ouvintes`);
  assert.match(src, /aria-label/, `${dir}: vértice interativo é anunciado`);
  assert.match(src, /tabindex/, `${dir}: vértice interativo é focável pelo teclado`);

  // O manifesto carrega interact.js e didatica.js depois do resto do kit.
  const manifest = read(path.join(dir, "js/manifest.js"));
  const panels = manifest.indexOf('"js/grafos/panels.js"');
  const inter = manifest.indexOf('"js/grafos/interact.js"');
  const dida = manifest.indexOf('"js/grafos/didatica.js"');
  assert.ok(inter > panels && panels > 0, `${dir}: interact.js entra depois de panels.js`);
  assert.ok(dida > panels, `${dir}: didatica.js entra depois de panels.js`);

  // Padrões didáticos: pergunta->revelação sem gastar passo, e sem JS
  // (details/summary), para funcionar em file:// e no harness headless.
  const didaticaSrc = read(path.join(dir, "js/grafos/didatica.js"));
  assert.doesNotMatch(didaticaSrc, HEX_COLOR, `${dir}: didatica.js sem cor hexadecimal`);
  assert.doesNotMatch(didaticaSrc, /^\s*(import|export)\s/m, `${dir}: didatica.js sem ES module`);
  assert.doesNotMatch(didaticaSrc, /\bfetch\s*\(/, `${dir}: didatica.js sem fetch`);
  assert.match(didaticaSrc, /<details/, `${dir}: revelação sem depender de JS`);
  assert.doesNotMatch(didaticaSrc, /addEventListener/, `${dir}: didatica.js não registra ouvinte`);

  // Todo componente didático precisa de estilo — senão renderiza cru.
  const comp = read(path.join(dir, "css/components.css"));
  for (const cls of [".ex-ask", ".ex-ask-tag", ".ex-ask-reveal", ".ex-changed", "ul.ex-checklist"]) {
    assert.ok(comp.includes(cls), `${dir}: falta estilo para ${cls}`);
  }

  // Superfície SVG: rótulo com halo e <title> acessível.
  const svg = read(path.join(dir, "js/surfaces/svg.js"));
  assert.match(svg, /SvgSurface\.prototype\.label/, `${dir}: svg.label existe`);
  assert.match(svg, /SvgSurface\.prototype\.describe/, `${dir}: svg.describe existe`);

  // Stage ajusta a altura do <svg> ao aspecto do viewBox (fim do letterbox).
  const stage = read(path.join(dir, "js/core/stage.js"));
  assert.match(stage, /_fitSvg/, `${dir}: Stage ajusta a altura do SVG ao viewBox`);

  // Controles novos da página.
  const layout = read(path.join(dir, "js/core/layout.js"));
  assert.match(layout, /ex-roadmap/, `${dir}: roteiro de passos`);
  assert.match(layout, /ex-road\b/, `${dir}: botão de passo no roteiro`);
  assert.match(layout, /e\.key === "End"/, `${dir}: tecla End vai ao último passo`);
  assert.match(layout, /aria-live/, `${dir}: explicação anunciada por leitor de tela`);
  assert.match(layout, /buildRoadmap/, `${dir}: roteiro é reconstruído por aba`);
  assert.match(layout, /setZoom/, `${dir}: zoom do diagrama`);
  assert.match(layout, /classList\.toggle\("wide"\)/, `${dir}: palco largo`);
  // Invariantes antigos que não podem se perder.
  assert.match(layout, /ex-statement/, `${dir}: enunciado continua no topo`);
  assert.ok(!layout.includes("ex-step-statement"), `${dir}: enunciado não duplicado no passo`);

  const css = read(path.join(dir, "css/layout.css"));
  assert.match(css, /\.ex-roadmap/, `${dir}: CSS do roteiro`);
  assert.match(css, /\.ex-stage\.wide/, `${dir}: CSS do palco largo`);
  assert.match(css, /prefers-reduced-motion/, `${dir}: respeita movimento reduzido`);
}

// As cópias do kit têm de continuar idênticas entre as coleções.
assert.equal(
  read("Guia-de-Grafos/js/grafos/interact.js"),
  read("Grafos-Provas/js/grafos/interact.js"),
  "interact.js deve ser idêntico nas duas coleções",
);
assert.equal(
  read("Guia-de-Grafos/js/components/diagram/graph.js"),
  read("Grafos-Provas/js/components/diagram/graph.js"),
  "graph.js deve ser idêntico nas duas coleções",
);
assert.equal(
  read("Guia-de-Grafos/js/surfaces/svg.js"),
  read("Grafos-Provas/js/surfaces/svg.js"),
  "svg.js deve ser idêntico nas duas coleções",
);
assert.equal(
  read("Guia-de-Grafos/js/core/stage.js"),
  read("Grafos-Provas/js/core/stage.js"),
  "stage.js deve ser idêntico nas duas coleções",
);
assert.equal(
  read("Guia-de-Grafos/js/grafos/didatica.js"),
  read("Grafos-Provas/js/grafos/didatica.js"),
  "didatica.js deve ser idêntico nas duas coleções",
);
assert.equal(
  read("Guia-de-Grafos/css/components.css"),
  read("Grafos-Provas/css/components.css"),
  "components.css deve ser idêntico nas duas coleções",
);

// ------------------------------------------------------------- comportamento

const ctx = loadGrafosCollection("Guia-de-Grafos");
const { SvgSurface } = ctx;
const G = ctx.window.EX.Grafos;
const Diagram = ctx.window.EX.Diagram;

function surface(w, h) {
  const el = makeEl("svg");
  const s = new SvgSurface(el);
  s.view(w, h);
  return { el, s };
}

function walk(node, out = []) {
  out.push(node);
  (node.childNodes || []).forEach((c) => walk(c, out));
  return out;
}

/*
 * Só os círculos que SÃO o vértice. Ficam de fora o alvo de toque
 * (class ex-node-hit, invisível de propósito) e o anel decorativo do vértice
 * ativo (fill none, opacity 0.45) — contá-los faria "escurecido" significar
 * outra coisa e o teste passaria pelo motivo errado.
 */
function visibleCircles(el) {
  return walk(el).filter(
    (n) =>
      n.tagName === "circle" &&
      n.attrs.class !== "ex-node-hit" &&
      n.attrs.fill !== "none",
  );
}

// Tamanhos de fonte: legibilidade é medida na tela, e o SVG chega a ser
// reduzido a 0,40x no celular. Abaixo destes valores o rótulo some.
{
  assert.ok(Diagram.graphSizes, "EX.Diagram.graphSizes exposto");
  assert.ok(Diagram.graphSizes.edgeLabel >= 15, "rótulo de aresta >= 15 unidades");
  assert.ok(Diagram.graphSizes.nodeLabel >= 18, "rótulo de vértice >= 18 unidades");
}

const SPEC = {
  nodes: [
    { id: "a", x: 80, y: 100 },
    { id: "b", x: 300, y: 100 },
    { id: "c", x: 190, y: 260 },
  ],
  edges: [
    { from: "a", to: "b", label: "7", id: "ab" },
    { from: "b", to: "c", label: "3", id: "bc" },
    { from: "a", to: "c", label: "5", id: "ac" },
  ],
};

// Ordem de pintura: todo rótulo de aresta vem DEPOIS de toda aresta, e todo
// vértice vem depois dos rótulos. Assim nada fica escondido por baixo.
{
  const { el, s } = surface(400, 340);
  Diagram.graph(s, SPEC, { view: [400, 340] });
  const flat = walk(el);
  const lastEdge = flat.reduce(
    (acc, n, i) => (n.tagName === "line" ? i : acc),
    -1,
  );
  const firstNode = flat.findIndex(
    (n) => n.tagName === "circle" && n.attrs.class !== "ex-node-hit",
  );
  const labelBoxes = flat
    .map((n, i) => ({ n, i }))
    .filter(({ n }) => n.tagName === "rect");
  assert.ok(lastEdge >= 0, "arestas desenhadas");
  assert.ok(firstNode >= 0, "vértices desenhados");
  assert.ok(labelBoxes.length >= 3, "cada rótulo de aresta ganha pílula de fundo");
  labelBoxes.forEach(({ i }) => {
    assert.ok(i > lastEdge, "pílula do rótulo vem depois de todas as arestas");
    assert.ok(i < firstNode, "pílula do rótulo vem antes dos vértices");
  });
}

// A pílula é grampeada: um rótulo pedido fora do quadro continua dentro dele.
{
  const { el, s } = surface(200, 120);
  s.label(-500, -500, "muito à esquerda");
  s.label(9999, 9999, "muito à direita");
  const rects = walk(el).filter((n) => n.tagName === "rect");
  assert.equal(rects.length, 2, "duas pílulas desenhadas");
  for (const r of rects) {
    const x = +r.attrs.x, y = +r.attrs.y;
    const w = +r.attrs.width, h = +r.attrs.height;
    assert.ok(x >= 0 && y >= 0, "pílula não vaza pela esquerda/topo");
    assert.ok(x + w <= 200 && y + h <= 120, "pílula não vaza pela direita/base");
  }
}

// focus escurece quem está fora do conjunto em foco, e só nesse caso.
{
  const plain = surface(400, 340);
  Diagram.graph(plain.s, SPEC, { view: [400, 340] });
  const semFoco = visibleCircles(plain.el).filter((n) => +(n.attrs.opacity || 1) < 0.5);
  assert.equal(semFoco.length, 0, "sem focus, nenhum vértice é escurecido");

  const focused = surface(400, 340);
  Diagram.graph(focused.s, SPEC, { view: [400, 340], active: ["a"], focus: true });
  const circles = visibleCircles(focused.el);
  const dim = circles.filter((n) => +(n.attrs.opacity || 1) < 0.5);
  assert.ok(dim.length >= 2, "com focus, quem está fora do foco escurece");
  assert.ok(dim.length < circles.length, "o vértice em foco continua opaco");
}

// O inventário de elementos alimenta a interação sem redesenhar.
{
  const { s } = surface(400, 340);
  let parts = null;
  Diagram.graph(s, SPEC, { view: [400, 340], onParts: (p) => { parts = p; } });
  assert.ok(parts, "onParts recebe o inventário");
  assert.equal(parts.nodes.length, 3, "um registro por vértice");
  assert.equal(parts.edges.length, 3, "um registro por aresta");
  parts.nodes.forEach((n) => {
    assert.ok(n.hit, `vértice ${n.id} tem elemento clicável`);
    assert.ok(n.els.length >= 2, `vértice ${n.id} registra círculo e rótulo`);
  });
  parts.edges.forEach((e) => {
    assert.ok(e.els.length >= 2, `aresta ${e.from}-${e.to} registra traço e rótulo`);
  });

  // G.wire é puro: não guarda estado no namespace e sobrevive ao shim headless
  // (onde addEventListener é no-op).
  const before = JSON.stringify(Object.keys(G).sort());
  const handle = G.wire(parts, {});
  assert.ok(handle && typeof handle.focus === "function", "wire devolve controle");
  assert.equal(JSON.stringify(Object.keys(G).sort()), before, "wire não polui EX.Grafos");
}

// interactive: false não liga a interação; o desenho continua igual.
{
  const on = surface(400, 340);
  G.draw(on.s, SPEC, { view: [400, 340] });
  const off = surface(400, 340);
  G.draw(off.s, SPEC, { view: [400, 340], interactive: false });
  const count = (x) => walk(x).length;
  assert.equal(count(on.el), count(off.el), "interactive não muda o que é desenhado");
}

// note e title chegam ao desenho.
{
  const { el, s } = surface(400, 340);
  G.draw(s, {
    nodes: [{ id: "a", x: 120, y: 120, note: "folga 3", title: "fonte" }],
    edges: [],
  }, { view: [400, 340] });
  const texts = walk(el).filter((n) => n.tagName === "text").map((n) => n.textContent);
  const titles = walk(el).filter((n) => n.tagName === "title").map((n) => n.textContent);
  assert.ok(texts.some((t) => String(t).includes("folga 3")), "node.note aparece na anotação");
  assert.ok(titles.includes("fonte"), "node.title vira <title> acessível");
}

// arrow(): a haste nunca pode ser desenhada para TRÁS. graph.js chama com um
// trecho de 10 unidades no fim de uma curva e head até 15; o recuo de head*0,9
// ultrapassava o segmento e a cabeça de seta ficava solta do arco.
{
  const { el, s } = surface(400, 300);
  s.arrow(100, 100, 110, 100, { head: 15.1, strokeWidth: 3.4 });
  const ln = walk(el).find((n) => n.tagName === "line");
  assert.ok(+ln.attrs.x2 >= +ln.attrs.x1, "a haste avança em direção à ponta");
  assert.ok(+ln.attrs.x2 <= 110, "a haste não invade a ponta");
}

// Antiparalelas: u->v e v->u NÃO podem cair no mesmo ponto de controle.
// A perpendicular inverte de sinal junto com a direção, então sem um fator
// canônico as duas quadráticas ficam idênticas e a rede residual perde metade
// das setas — era assim que gr-r2-rede-residual e gr-fluxo-maximo desenhavam.
{
  const { el, s } = surface(400, 300);
  Diagram.graph(s, {
    nodes: [{ id: "A", x: 100, y: 150 }, { id: "B", x: 300, y: 150 }],
    edges: [
      { from: "A", to: "B", directed: true, label: "3", id: "ab" },
      { from: "B", to: "A", directed: true, label: "5", id: "ba" },
    ],
  }, { view: [400, 300], directed: true });
  // ignora os caminhos de ACERTO (invisíveis, opacity 0), que duplicam a geometria
  const ds = walk(el)
    .filter((n) => n.tagName === "path" && n.attrs.opacity !== "0")
    .map((n) => n.attrs.d);
  assert.equal(ds.length, 2, "duas antiparalelas desenhadas");
  const ctrl = ds.map((d) => {
    const m = /Q\s+([-\d.]+)\s+([-\d.]+)/.exec(d);
    return m ? [+m[1], +m[2]] : null;
  });
  assert.ok(ctrl[0] && ctrl[1], "ambas são quadráticas");
  assert.notDeepEqual(ctrl[0], ctrl[1], "ida e volta curvam para lados opostos");
  assert.ok(
    Math.abs(ctrl[0][1] - ctrl[1][1]) > 10,
    `antiparalelas separadas verticalmente, obtido ${ctrl[0][1]} vs ${ctrl[1][1]}`,
  );
}

// Toda aresta precisa de um alvo de acerto grosso: o traço visível tem 2
// unidades, o que dá ~1,3 px na tela depois da redução do SVG.
{
  const { el, s } = surface(400, 340);
  let parts = null;
  Diagram.graph(s, SPEC, { view: [400, 340], onParts: (p) => { parts = p; } });
  parts.edges.forEach((e) => {
    assert.ok(e.hit, `aresta ${e.from}-${e.to} tem alvo de acerto`);
    assert.equal(e.hit.attrs.opacity, "0", "o alvo de acerto é invisível");
    assert.ok(+e.hit.attrs["stroke-width"] >= 12, "o alvo de acerto é grosso");
  });
  // e não pode aparecer no desenho: mesma geometria da aresta visível, então
  // o teste de bounds não muda
  const visible = walk(el).filter(
    (n) => (n.tagName === "line" || n.tagName === "path") && n.attrs.opacity !== "0",
  );
  assert.ok(visible.length >= 3, "as três arestas visíveis continuam desenhadas");
}

// Aresta em foco mantém a cor de CLASSE: era no passo que explica a
// classificação que o amarelo de activeEdges apagava tree/back/cross.
{
  const { el, s } = surface(400, 300);
  Diagram.graph(s, {
    nodes: [{ id: "A", x: 100, y: 150 }, { id: "B", x: 300, y: 150 }],
    edges: [{ from: "A", to: "B", kind: "tree", id: "ab" }],
  }, { view: [400, 300], activeEdges: ["ab"], kindColors: G.KIND });
  const line = walk(el).find((n) => n.tagName === "line");
  assert.equal(line.attrs.stroke, G.KIND.tree, "a classe da aresta sobrevive ao foco");
  assert.ok(+line.attrs["stroke-width"] > 2, "o foco vira espessura, não perda de cor");
}

// Sem classe, o foco continua amarelo.
{
  const { el, s } = surface(400, 300);
  Diagram.graph(s, {
    nodes: [{ id: "A", x: 100, y: 150 }, { id: "B", x: 300, y: 150 }],
    edges: [{ from: "A", to: "B", id: "ab" }],
  }, { view: [400, 300], activeEdges: ["ab"] });
  const line = walk(el).find((n) => n.tagName === "line");
  assert.equal(line.attrs.stroke, "var(--yellow)", "aresta sem classe marca foco em amarelo");
}

// idle e highlight precisam ser distinguíveis (antes ambos eram --accent).
{
  const { el, s } = surface(400, 300);
  Diagram.graph(s, {
    nodes: [{ id: "A", x: 100, y: 150 }, { id: "B", x: 300, y: 150 }],
    edges: [],
  }, { view: [400, 300], highlight: ["A"] });
  const circles = visibleCircles(el);
  const strokes = new Set(circles.map((c) => c.attrs.stroke));
  assert.equal(strokes.size, 2, "vértice destacado não usa o mesmo traço do ocioso");
  assert.ok(strokes.has("var(--accent)"), "highlight usa accent");
}

// Tab roving: o diagrama entra UMA vez na ordem de tabulação, não uma vez por
// vértice (12 vértices eram 12 paradas de Tab antes do próximo controle).
{
  const { s } = surface(400, 340);
  let parts = null;
  Diagram.graph(s, SPEC, { view: [400, 340], onParts: (p) => { parts = p; } });
  G.wire(parts, {});
  const tabbable = parts.nodes.filter((n) => n.hit.attrs.tabindex === "0");
  assert.equal(tabbable.length, 1, "um único ponto de entrada na tabulação");
  const roving = parts.nodes.filter((n) => n.hit.attrs.tabindex === "-1");
  assert.equal(roving.length, parts.nodes.length - 1, "os demais saem da ordem de Tab");
  parts.nodes.forEach((n) => {
    assert.match(n.hit.attrs["aria-label"], /setas caminham/, "o atalho é anunciado");
  });
}

// Legenda dentro do SVG: existe, desenha um item por linha e cabe no viewBox.
// Antes disso os 372 passos `svg` não tinham como dizer o que cada cor
// significava — e o significado muda de tópico para tópico.
{
  const { el, s } = surface(300, 200);
  assert.equal(typeof G.svgLegend, "function", "G.svgLegend existe");
  G.svgLegend(s, [
    { label: "árvore", kind: "tree" },
    { label: "retorno", kind: "back" },
    { label: "corte", color: "var(--red)" },
  ]);
  const rects = walk(el).filter((n) => n.tagName === "rect");
  assert.ok(rects.length >= 3, "pelo menos um quadrado de cor por item");
  for (const r of rects) {
    assert.ok(+r.attrs.x >= 0 && +r.attrs.y >= 0, "legenda dentro do viewBox");
    assert.ok(+r.attrs.x + +r.attrs.width <= 300, "legenda não vaza à direita");
    assert.ok(+r.attrs.y + +r.attrs.height <= 200, "legenda não vaza embaixo");
  }
  const texts = walk(el).filter((n) => n.tagName === "text").map((n) => n.textContent);
  assert.deepEqual(texts, ["árvore", "retorno", "corte"], "rótulos da legenda");
}

// G.ask: pergunta e resposta no MESMO passo (não gasta passo do orçamento) e
// a revelação é <details>, sem JS.
{
  assert.equal(typeof G.ask, "function", "G.ask existe");
  const html = G.ask("Qual vértice sai da fila?", "<code>C</code>", { tag: "Preveja" });
  assert.match(html, /<details/, "revelação por details/summary");
  assert.match(html, /Qual vértice sai da fila\?/, "pergunta presente");
  assert.match(html, /<code>C<\/code>/, "resposta presente");
  assert.match(html, /ex-ask/, "usa a classe estilizada");
  const escaped = G.ask("ok", "ok", { tag: "<img src=x>" });
  assert.ok(!escaped.includes("<img"), "rótulo vindo de dados é escapado");
}

// Autoverificação: pergunta e resposta ficam no DOM (auditáveis pelos testes),
// e no navegador a resposta nasce escondida atrás de um botão.
{
  assert.equal(typeof G.selfCheck, "function", "G.selfCheck existe");
  const host = makeEl("div");
  G.selfCheck(host, {
    pergunta: "Qual vértice sai da fila agora?",
    dica: "FIFO",
    resposta: "<p><code>C</code></p>",
  });
  const flat = walk(host);
  const txt = flat.map((n) => n.textContent || n._innerHTML || "").join(" ");
  assert.match(txt, /Qual vértice sai da fila agora\?/, "pergunta renderizada");
  assert.match(txt, /<code>C<\/code>/, "resposta renderizada");
  const btn = flat.find((n) => n.tagName === "button");
  assert.ok(btn, "botão de revelar existe");
  assert.equal(btn.attrs.type, "button", "botão não submete formulário");
  const answer = flat.find((n) => n.className === "ex-selfcheck-answer");
  assert.equal(answer.style.display, "none", "resposta nasce escondida onde há eventos");
}

// Escapa texto vindo de dados na autoverificação.
{
  const host = makeEl("div");
  G.selfCheck(host, { pergunta: "<img src=x onerror=1>", resposta: "ok" });
  const bodies = walk(host).map((n) => n._innerHTML || "").join(" ");
  assert.ok(!bodies.includes("<img"), "pergunta é escapada");
  assert.ok(bodies.includes("&lt;img"), "pergunta aparece escapada");
}

// O <title> do vértice não pode entregar aresta que o passo ainda não desenhou.
// Antes ele varria spec.edges inteiro: com shown:1 os três vértices anunciavam
// "grau 2", contradizendo o desenho e estragando a revelação progressiva.
{
  const reveal = (shown) => {
    const { el, s } = surface(400, 340);
    Diagram.graph(s, SPEC, { view: [400, 340], shown });
    return walk(el).filter((n) => n.tagName === "title").map((n) => n.textContent);
  };
  const um = reveal(1);
  assert.ok(um.some((t) => /sem aresta desenhada/.test(t)), "vértice ainda sem aresta é anunciado como tal");
  assert.ok(!um.some((t) => /grau 2/.test(t)), "com shown:1 ninguém tem grau 2");
  const tudo = reveal(undefined);
  assert.ok(tudo.every((t) => /grau 2/.test(t)), "revelado tudo, os três têm grau 2");
}

// Laço: precisa de alvo de acerto e a cabeça de seta tem de entrar no
// inventário, senão não escurece nem acende com o resto da aresta.
{
  const { s } = surface(300, 300);
  let parts = null;
  Diagram.graph(s, {
    nodes: [{ id: "A", x: 150, y: 200 }],
    edges: [{ from: "A", to: "A", directed: true, label: "1", id: "aa" }],
  }, { view: [300, 300], directed: true, onParts: (p) => { parts = p; } });
  const loop = parts.edges[0];
  assert.ok(loop.hit, "o laço tem alvo de acerto");
  assert.ok(loop.els.length >= 3, "path, cabeça de seta e rótulo entram no inventário");
}

// Espaço e Enter não podem ter dois donos: no <summary> de G.ask (30 arquivos
// de conteúdo) o Espaço abria a resposta E reproduzia o passo a passo.
for (const dir of COLLECTIONS) {
  const layout = read(path.join(dir, "js/core/layout.js"));
  assert.match(layout, /e\.defaultPrevented/, `${dir}: respeita quem já tratou a tecla`);
  assert.match(
    layout,
    /BUTTON\|SUMMARY\|A\|DETAILS/,
    `${dir}: Espaço/Enter ficam com o controle nativo em foco`,
  );
  const inter = read(path.join(dir, "js/grafos/interact.js"));
  assert.match(inter, /stopPropagation/, `${dir}: o grafo não deixa a tecla vazar para a página`);
}

// focus derivado que cobriria TODOS os vértices vira no-op silencioso: o autor
// escreve "só o essencial está aceso" e nada escurece. Melhor não fingir.
{
  const { el, s } = surface(400, 340);
  Diagram.graph(s, SPEC, { view: [400, 340], active: ["a", "b", "c"], focus: true });
  const dim = visibleCircles(el).filter((n) => +(n.attrs.opacity || 1) < 0.5);
  assert.equal(dim.length, 0, "focus que cobre todo mundo não escurece nada");
}

// focusNodes: conjunto EXPLÍCITO, para os passos que a derivação não expressa.
{
  const { el, s } = surface(400, 340);
  Diagram.graph(s, SPEC, { view: [400, 340], focusNodes: ["a"] });
  const circles = visibleCircles(el);
  const dim = circles.filter((n) => +(n.attrs.opacity || 1) < 0.5);
  assert.equal(dim.length, circles.length - 1, "só o vértice listado fica aceso");
}

// focusEdges: a aresta de um CORTE tem, por definição, uma ponta fora do
// conjunto — sem isto o focus escurecia justamente o que o passo mostra.
{
  const { el, s } = surface(400, 340);
  Diagram.graph(s, SPEC, { view: [400, 340], focusNodes: ["a"], focusEdges: ["ab"] });
  const edges = walk(el).filter((n) => n.tagName === "line" && n.attrs.opacity !== "0");
  const acesas = edges.filter((n) => +(n.attrs.opacity || 1) >= 0.5);
  assert.ok(acesas.length >= 1, "a aresta listada em focusEdges continua acesa");
}

// opts.delta desenha as marcas Δ. Era passado por 7 chamadas de conteúdo e
// nunca lido: o texto prometia marcas que o desenho não tinha.
{
  const { el, s } = surface(400, 340);
  G.draw(s, SPEC, { view: [400, 340], delta: { nodes: ["b"] } });
  const marks = walk(el).filter((n) => n.tagName === "text" && n.textContent === "Δ");
  assert.equal(marks.length, 1, "um Δ por vértice listado");
}

// Aresta reta NÃO pode passar por cima de um vértice alheio. Em vários
// layouts de prova três vértices são colineares (ex.: 1, 3 e 4 em x=210) e a
// aresta das pontas cruzava o centro do vértice do meio a ZERO de distância —
// como os vértices são pintados por último, com fundo opaco, 1—4 lia-se como
// 1—3—4, o que num passo de emparelhamento muda a resposta que o aluno vê.
{
  const { el, s } = surface(400, 420);
  Diagram.graph(s, {
    nodes: [
      { id: "1", x: 210, y: 70 },
      { id: "3", x: 210, y: 200 },
      { id: "4", x: 210, y: 340 },
    ],
    edges: [{ from: "1", to: "4", id: "14" }],
  }, { view: [400, 420] });
  const reta = walk(el).filter((n) => n.tagName === "line" && n.attrs.opacity !== "0");
  const curva = walk(el).filter((n) => n.tagName === "path" && n.attrs.opacity !== "0");
  assert.equal(reta.length, 0, "não desenha reta por cima do vértice do meio");
  assert.equal(curva.length, 1, "desvia em curva ao redor do bloqueador");

  // e o desvio precisa REALMENTE limpar o vértice bloqueador
  const d = curva[0].attrs.d.match(/-?\d+(\.\d+)?/g).map(Number);
  const [x1, y1, cx, cy] = d;
  const meio = { x: (x1 + cx * 2 + d[4]) / 4, y: (y1 + cy * 2 + d[5]) / 4 }; // ponto médio da quadrática
  const folga = Math.abs(meio.x - 210);
  assert.ok(folga >= 26, `a curva passa a ${folga.toFixed(1)} do centro do vértice 3 (raio 26)`);
}

// Caminho livre continua reto: o desvio não pode virar enfeite.
{
  const { el, s } = surface(400, 240);
  Diagram.graph(s, {
    nodes: [{ id: "A", x: 80, y: 120 }, { id: "B", x: 320, y: 120 }],
    edges: [{ from: "A", to: "B", id: "ab" }],
  }, { view: [400, 240] });
  const reta = walk(el).filter((n) => n.tagName === "line" && n.attrs.opacity !== "0");
  assert.equal(reta.length, 1, "sem bloqueador, a aresta continua reta");
}

// Três ou mais arestas no mesmo par: o passo de curvatura de 28 punha o rótulo
// do arco do meio a 13 da corda e o do vizinho a 27 — 14 unidades contra uma
// pílula de 21 de altura, ou seja, colisão inevitável qualquer que fosse a
// posição dos vértices. O passo maior a partir de nPar >= 3 abre o espaço.
{
  const { el, s } = surface(600, 340);
  Diagram.graph(s, {
    nodes: [{ id: "A", x: 150, y: 170 }, { id: "B", x: 450, y: 170 }],
    edges: [
      { from: "A", to: "B", id: "e1", label: "p" },
      { from: "A", to: "B", id: "e2", label: "q" },
      { from: "A", to: "B", id: "e3", label: "r" },
    ],
  }, { view: [600, 340] });

  const pills = [];
  walk(el).forEach((g) => {
    if (g.tagName !== "g") return;
    const r = (g.childNodes || []).find((c) => c.tagName === "rect");
    const t = (g.childNodes || []).find((c) => c.tagName === "text");
    if (r && t && ["p", "q", "r"].includes(t.textContent)) {
      pills.push({ x: +r.attrs.x, y: +r.attrs.y, w: +r.attrs.width, h: +r.attrs.height });
    }
  });
  assert.equal(pills.length, 3, "um rótulo por aresta paralela");
  for (let i = 0; i < pills.length; i++) {
    for (let j = i + 1; j < pills.length; j++) {
      const a = pills[i], b = pills[j];
      const colide = !(a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y);
      assert.ok(!colide, "rótulos de arestas paralelas não se sobrepõem");
    }
  }
}

// Uma ou duas arestas no par continuam com a curvatura de sempre: o
// endurecimento acima não pode mexer no caso comum (4634 arestas do material).
{
  const { el, s } = surface(600, 340);
  Diagram.graph(s, {
    nodes: [{ id: "A", x: 150, y: 170 }, { id: "B", x: 450, y: 170 }],
    edges: [
      { from: "A", to: "B", id: "e1", label: "p" },
      { from: "A", to: "B", id: "e2", label: "q" },
    ],
  }, { view: [600, 340] });
  const ds = walk(el).filter((n) => n.tagName === "path" && n.attrs.opacity !== "0");
  assert.equal(ds.length, 2, "duas paralelas continuam curvas");
  const ctrl = ds.map((d) => +/Q\s+[-\d.]+\s+([-\d.]+)/.exec(d.attrs.d)[1]);
  assert.ok(
    Math.abs(ctrl[0] - 170) - 14 < 0.5 && Math.abs(ctrl[1] - 170) - 14 < 0.5,
    `curvatura de 2 paralelas inalterada (±14), obtido ${ctrl}`,
  );
}

console.log("R16: interação, legibilidade e controles do kit de Grafos — OK.");
