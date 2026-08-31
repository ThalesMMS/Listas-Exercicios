/*
 * gr-r1-fixture.js — Fixture mínimo do Guia de Grafos (issue #2 / R1).
 *
 * Não substitui conteúdo de aula nem prova. Serve para o harness e para
 * question.html?q=gr-r1-fixture resolver um registro real.
 */
(function () {
  "use strict";
  var EX = window.EX;

  function build() {
    return [
      {
        title: "O hub agrupa tópicos por seção",
        body:
          "<p>Cada conceito deste guia tem um <code>id</code> estável <span class='accent'>gr-*</span>. " +
          "O hub lista os tópicos na ordem do manifesto, agrupados por <code>section</code>.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.table(host, {
              headers: ["Campo", "Papel"],
              rows: [
                ["id", "slug estável em ?q="],
                ["section", "agrupa o card no hub"],
                ["statement", "objetivo visível no topo"],
              ],
              activeRow: 0,
            });
          },
        },
      },
      {
        title: "Navegação e tema",
        body:
          "<p>Na página do tópico, <span class='accent'>←</span> e <span class='accent'>→</span> " +
          "trocam de passo, <span class='accent'>espaço</span> reproduz e <span class='accent'>Home</span> " +
          "reinicia. O botão de tema alterna claro/escuro sem recarregar.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.callout(host, {
              kind: "tip",
              title: "Atalhos",
              html: "<code>←</code> anterior · <code>→</code> próximo · <code>espaço</code> reproduzir · <code>Home</code> reiniciar",
            });
          },
        },
      },
      {
        title: "Síntese",
        body:
          "<p>Este registro existe só para validar a infraestrutura. Conteúdo didático de Grafos entra " +
          "em arquivos <code>gr-*</code> posteriores, sem reutilizar este id.</p>",
        visual: {
          type: "dom",
          draw: function (host) {
            EX.Content.callout(host, {
              kind: "note",
              title: "Em uma frase",
              html: "O guia é uma cópia Explainer independente, com IDs <code>gr-*</code> e proveniência lógica — nunca um caminho de disco na interface.",
            });
          },
        },
      },
    ];
  }

  EX.registry.add({
    id: "gr-r1-fixture",
    num: "R1",
    subject: "Grafos",
    section: "Infraestrutura",
    title: "Fixture de infraestrutura do guia",
    type: "conceitual",
    tags: ["infraestrutura", "r1"],
    hubDesc: "Registro mínimo para o harness de R1; não é um tópico de prova.",
    statement:
      "Confirme que o Guia de Grafos monta um tópico via <code>question.html?q=gr-r1-fixture</code>, " +
      "com objetivo visível no topo, passos navegáveis e retorno ao hub.",
    provenance: {
      kind: "fixture",
      sourceId: "r1-infra-guia",
      label: "Fixture de infraestrutura R1",
      exam: null,
      item: "gr-r1-fixture",
    },
    parts: [{ label: "Guia", build: build }],
  });
})();
