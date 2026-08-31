/*
 * grafos-r17-didatica.test.mjs — Interatividade didática do kit de Grafos.
 *
 * R16 trouxe o par pergunta -> revelação (`G.ask`). O buraco que sobrou: quem
 * escolhe errado descobre a resposta certa, mas nunca descobre POR QUE a sua
 * estava errada — e é no distrator que mora o erro clássico (TD no lugar de
 * TT, grau do grafo original no lugar do residual).
 *
 * Este arquivo trava as duas peças que fecham esse buraco:
 *   - `G.choice`: múltipla escolha com veredito e explicação POR alternativa,
 *     sem vazar qual é a certa antes de o aluno abrir;
 *   - `opts.hint` de `G.ask`: a etapa do meio entre travar e ler o gabarito.
 *
 * Ambas continuam sendo HTML puro (<details>/<summary>): funcionam em file://,
 * não registram ouvinte e sobrevivem ao harness headless.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadGrafosCollection } from "./_grafos-harness.mjs";

const COLLECTIONS = ["Guia-de-Grafos", "Grafos-Provas"];
const read = (p) => fs.readFileSync(p, "utf8");

// ------------------------------------------------------------- infraestrutura

for (const dir of COLLECTIONS) {
  const src = read(path.join(dir, "js/grafos/didatica.js"));
  assert.match(src, /G\.choice = function/, `${dir}: G.choice existe`);
  assert.doesNotMatch(src, /addEventListener/, `${dir}: didatica.js segue sem ouvinte`);

  // Componente sem CSS renderiza cru — o estilo é parte do contrato.
  const comp = read(path.join(dir, "css/components.css"));
  for (const cls of [
    ".ex-choice",
    "ul.ex-choice-opts",
    ".ex-choice-opt",
    ".ex-choice-key",
    ".ex-choice-why",
    ".ex-choice-verdict",
    ".ex-ask-hint",
    ".ex-ask-hint-body",
  ]) {
    assert.ok(comp.includes(cls), `${dir}: falta estilo para ${cls}`);
  }
}

// ---------------------------------------------------------------- comportamento

const G = loadGrafosCollection("Guia-de-Grafos").window.EX.Grafos;

// G.choice devolve STRING (entra no `body` do passo que já existe, sem gastar
// passo do orçamento 5–14) e funciona em passo svg, dom, plane e none.
{
  const html = G.choice("Qual aresta entra agora?", [
    { text: "<code>CD</code>, peso 2", ok: true, why: "menor peso que não fecha ciclo" },
    { text: "<code>AB</code>, peso 5", why: "Kruskal não olha adjacência, olha peso" },
    { text: "<code>BC</code>, peso 4", why: "fecharia o ciclo <code>B–C–D</code>" },
  ]);
  assert.equal(typeof html, "string", "G.choice devolve string");
  assert.ok(html.includes('class="ex-choice'), "raiz marcada");
  assert.equal((html.match(/<details>/g) || []).length, 3, "um <details> por alternativa");
  assert.equal((html.match(/<summary>/g) || []).length, 3, "um <summary> por alternativa");
  assert.ok(html.includes("a)") && html.includes("b)") && html.includes("c)"), "alternativas rotuladas");
  assert.ok(html.includes("<code>CD</code>"), "HTML autoral da alternativa preservado");
  assert.equal((html.match(/ex-choice-ok/g) || []).length, 1, "exatamente uma correta");
  assert.equal((html.match(/ex-choice-no/g) || []).length, 2, "as outras são distratores");

  /*
   * O vazamento que passou batido na primeira versão: a classe do <li> era
   * `ok`/`no`, que components.css define GLOBALMENTE como verde-negrito e
   * vermelho-negrito. A alternativa certa saía verde ainda FECHADA — nenhum
   * teste de texto pega isso, porque o markup estava certo e o CSS é que
   * entregava a resposta. Daí o nome namespaced e este teste.
   */
  for (const attr of html.match(/<li class="([^"]*)"/g) || []) {
    const tokens = attr.replace(/<li class="|"$/g, "").split(/\s+/);
    for (const t of ["ok", "no", "hl", "accent"]) {
      assert.ok(!tokens.includes(t), `classe utilitária global "${t}" vaza o gabarito: ${attr}`);
    }
  }
  assert.equal((html.match(/ex-choice-why/g) || []).length, 3, "todo distrator explica o próprio erro");

  // O gabarito não pode vazar antes de o aluno abrir: tudo que revela veredito
  // mora DENTRO do <details>, nunca no <summary> visível de saída.
  for (const summary of html.match(/<summary>[\s\S]*?<\/summary>/g) || []) {
    assert.ok(!/Correta|Incorreta/.test(summary), "o veredito não aparece no rótulo fechado");
  }
  const beforeFirstDetails = html.slice(0, html.indexOf("<details>"));
  assert.ok(!/Correta|Incorreta/.test(beforeFirstDetails), "nem antes da primeira alternativa");
}

// Sem alternativas não há componente (evita caixa vazia num passo).
assert.equal(G.choice("x", []), "", "lista vazia não vira caixa vazia");
assert.equal(G.choice("x"), "", "sem lista não vira caixa vazia");

// A pergunta é HTML autoral; a etiqueta vem de opts e é escapada.
{
  const html = G.choice("<em>qual?</em>", [{ text: "t", ok: true, why: "w" }], {
    tag: "Aposte <antes>",
    kind: "warn",
  });
  assert.ok(html.includes("<em>qual?</em>"), "pergunta autoral entra como markup");
  assert.ok(html.includes("&lt;antes&gt;"), "etiqueta é escapada");
  assert.ok(html.includes("ex-choice warn"), "kind vira modificador de classe");
}

// G.ask ganhou a dica intermediária, e ela é opcional: nada muda em quem já usa.
{
  const semDica = G.ask("p", "<p>r</p>");
  assert.ok(!semDica.includes("ex-ask-hint"), "sem opts.hint não há dica");
  assert.equal((semDica.match(/<details/g) || []).length, 1, "só a revelação");

  const comDica = G.ask("p", "<p>r</p>", { hint: "<p>olhe o <b>corte</b></p>" });
  assert.ok(comDica.includes("ex-ask-hint"), "com opts.hint aparece a dica");
  assert.ok(comDica.includes("<b>corte</b>"), "HTML autoral da dica preservado");
  assert.equal((comDica.match(/<details/g) || []).length, 2, "dica e revelação são independentes");
  assert.ok(
    comDica.indexOf("ex-ask-hint") < comDica.indexOf("ex-ask-reveal"),
    "a dica vem antes da resposta",
  );
  assert.ok(comDica.includes("Ver dica"), "rótulo padrão da dica");
  assert.ok(
    G.ask("p", "r", { hint: "h", hintLabel: "Dica <1>" }).includes("Dica &lt;1&gt;"),
    "rótulo da dica é escapado",
  );
}

// ------------------------------------------------- cobertura do conteúdo (R17)

/*
 * O par pergunta -> revelação só vale se estiver NO conteúdo. Antes desta onda,
 * 60 dos 90 tópicos/questões não tinham um único momento em que o aluno decide
 * antes de ver a resposta: o passo a passo valia o mesmo que ler o gabarito.
 * Estas duas travas impedem a regressão silenciosa.
 *
 * Fixtures de harness (gr-r1/gr-r2/gp-r1/gp-r2) estão fora: existem para exercitar
 * o kit, não para ensinar.
 */
const FIXTURE = /^(gr-r1-fixture|gr-r2-|gp-r1-q1|gp-r2-q)/;

for (const dir of COLLECTIONS) {
  const ctx = loadGrafosCollection(dir);
  const semInterativo = [];
  const escolhasQuebradas = [];

  for (const spec of ctx.window.EX.registry.all()) {
    if (FIXTURE.test(spec.id)) continue;
    let interativo = 0;
    for (const part of spec.parts || []) {
      let steps = [];
      try {
        steps = part.build({}) || [];
      } catch (err) {
        assert.fail(`${spec.id} [${part.label}]: build lançou ${err.message}`);
      }
      steps.forEach((step, i) => {
        const body = String(step.body || "");
        interativo += (body.match(/class="ex-ask[ "]/g) || []).length;
        interativo += (body.match(/class="ex-choice[ "]/g) || []).length;

        // Uma caixa de escolha com zero (ou duas) alternativas certas ensina errado
        // e nenhum outro teste pega: o markup continua válido.
        for (const lista of body.match(/<ul class="ex-choice-opts">[\s\S]*?<\/ul>/g) || []) {
          const certas = (lista.match(/ex-choice-ok/g) || []).length;
          const erradas = (lista.match(/ex-choice-no/g) || []).length;
          if (certas !== 1 || certas + erradas < 2) {
            escolhasQuebradas.push(
              `${spec.id} passo ${i + 1}: ${certas} corretas e ${erradas} distratores`,
            );
          }
        }
      });
    }
    if (!interativo) semInterativo.push(spec.id);
  }

  assert.deepEqual(
    escolhasQuebradas,
    [],
    `${dir}: toda G.choice precisa de exatamente 1 correta e ao menos 2 alternativas`,
  );
  assert.deepEqual(
    semInterativo,
    [],
    `${dir}: estes tópicos voltaram a só afirmar-e-ilustrar (sem G.ask nem G.choice)`,
  );
}

console.log("Interatividade didática (G.choice, dica de G.ask, cobertura do conteúdo) — OK.");
