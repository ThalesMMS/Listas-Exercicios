/*
 * gp-r1-q1.js — Fixture mínimo de Grafos-Provas (issue #2 / R1).
 *
 * Não substitui prova ausente. Serve para o harness e para
 * question.html?q=gp-r1-q1 resolver um registro real.
 */
(function () {
  "use strict";
  var EX = window.EX;

  function build() {
    return [
      {
        title: "O enunciado fica no topo",
        body:
          "<p>A resolução começa aqui: o <span class='accent'>statement</span> já está visível acima. " +
          "Este passo só organiza o contrato — id, prova e número — sem esconder premissas no canvas.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.table(host, {
              headers: ["Campo", "Valor neste fixture"],
              rows: [
                ["id", "gp-r1-q1"],
                ["prova (slug)", "r1"],
                ["número", "q1"],
              ],
              activeRow: 0,
            });
          },
        },
      },
      {
        title: "Proveniência sem caminho local",
        body:
          "<p>Cada registro aponta à fonte por um <code>sourceId</code> lógico e um " +
          "<span class='accent'>rótulo</span> seguro. A interface nunca mostra path de disco " +
          "nem pasta de material-fonte.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.callout(host, {
              kind: "warn",
              title: "Não expor",
              html: "Caminhos locais e URLs de arquivo ficam fora da UI.",
            });
          },
        },
      },
      {
        title: "Resposta do fixture",
        body:
          "<p>O harness resolve <code>question.html?q=gp-r1-q1</code>. Questões reais usam slugs de prova " +
          "inventariados (<code>gp-p1-22-01-q1</code>, etc.) e nunca reutilizam este id.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.callout(host, {
              kind: "tip",
              title: "Resposta",
              html: "Infraestrutura ok: registry, statement visível, teclado e tema funcionam nesta coleção independente.",
            });
          },
        },
      },
    ];
  }

  EX.registry.add({
    id: "gp-r1-q1",
    num: "R1",
    subject: "Grafos",
    section: "Infraestrutura",
    title: "Fixture de infraestrutura das provas",
    type: "conceitual",
    tags: ["infraestrutura", "r1"],
    hubDesc: "Registro mínimo para o harness de R1; não substitui prova ausente.",
    statement:
      "<p>Esta questão existe só para o harness de R1 confirmar que " +
      "<code>question.html?q=gp-r1-q1</code> resolve um registro desta coleção.</p>" +
      "<p>Não é enunciado de avaliação. Questões reais entram depois do inventário canônico, " +
      "com enunciado integral no <code>statement</code>.</p>",
    provenance: {
      kind: "fixture",
      sourceId: "r1-infra-provas",
      label: "Fixture de infraestrutura R1",
      exam: "r1",
      item: "q1",
    },
    parts: [{ label: "Resolução", build: build }],
  });
})();
