/* Lista F, Q1 — GLCs equivalentes para a sintaxe de expressões regulares. */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;
  var original = {
    E: [["E", "|", "T"], ["T"]],
    T: [["T", "F"], ["F"]],
    F: [["F", "*"], ["A"]],
    A: [["(", "E", ")"], ["sym"], ["eps"], ["empty"]]
  };
  var predictive = {
    E: [["T", "E'"]], "E'": [["|", "T", "E'"], []],
    T: [["F", "T'"]], "T'": [["F", "T'"], []],
    F: [["A", "F'"]], "F'": [["*", "F'"], []],
    A: original.A
  };
  C.regexSyntaxGrammars = { original: original, predictive: predictive };
  function format(g) {
    return Object.keys(g).map(function (left) {
      return left + " → " + g[left].map(function (rhs) {
        return rhs.length ? rhs.map(function (s) {
          return Object.prototype.hasOwnProperty.call(g, s) ? s : '"' + s + '"';
        }).join(" ") : "ε";
      }).join(" | ");
    }).join("\n");
  }
  EX.registry.add({
    id: "f-q01-glc-regex", num: "1", subject: "Compiladores - Lista F",
    section: "Gramáticas livres de contexto", title: "GLC da sintaxe de expressões regulares",
    type: "computacional", tags: ["glc", "regex", "precedencia"],
    hubDesc: "Separar precedências e preservar a linguagem ao eliminar recursão à esquerda.",
    statement: "<p>(Cooper and Torczon 2ed, cap. 3, ex. 1) Escreva uma gramática livre de contexto para a sintaxe de expressões regulares, considerando as três operações básicas: <b>alternação</b>, <b>concatenação</b> e <b>fecho de Kleene</b>.</p>",
    parts: [{ label: "Resolução", build: function () { return [
      C.tableStep({ title: "Três níveis de precedência", body: "<p>ab|c* significa (ab)|(c*). Cada nível da gramática cuida de um operador; os parênteses podem alterar o agrupamento.</p>",
        headers: ["nível", "operação", "associatividade sintática"], rows: [
          ["E", "alternação |", "esquerda"], ["T", "concatenação", "esquerda"],
          ["F", "fecho *", "pós-fixo; permite repetição"], ["A", "átomo", "símbolo, constante ou (E)"]
        ] }),
      C.domStep("Tokens e cadeia vazia são coisas diferentes", "<p><code>sym</code> é um token para um símbolo do alfabeto. <code>eps</code> representa a constante escrita ε; <code>empty</code>, a constante escrita ∅.</p>",
        C.codeHtml('A → "(" E ")" | "sym" | "eps" | "empty"') +
        "<p>O token eps é consumido: não é uma produção vazia. Se a notação da disciplina não incluir essas constantes, remova eps e empty das duas gramáticas. ε sem aspas no lado direito de uma produção significa não consumir token algum.</p>"),
      C.domStep("GLC não ambígua", "<p>Alternação e concatenação ficam associadas à esquerda. F→F* permite aplicar o fecho a uma expressão que já tenha fecho: a** é admitida, assim como (a*)*.</p>", C.codeHtml(format(original))),
      C.domStep("A eliminação deve preservar a linguagem", "<p>F→A*|A permitiria no máximo uma estrela por átomo. Não seria equivalente a F'→*F'|ε, que permite várias. Usamos F→F*|A nas duas apresentações do raciocínio.</p>",
        C.codeHtml('F → F "*" | A\n\nF  → A F\'\nF\' → "*" F\' | ε') +
        "<p>Na sintaxe adotada, a, a*, a** e a*** são válidas. O fato de terem a mesma linguagem denotada não dispensa preservar as cadeias da sintaxe ao transformar a gramática.</p>"),
      C.domStep("Forma sem recursão à esquerda (LL(1))", "<p>As caudas E', T' e F' representam, respectivamente, repetições de alternação, concatenação e estrela. A linguagem de tokens é a mesma, embora as árvores mudem de formato.</p>", C.codeHtml(format(predictive))),
      C.tableStep({ title: "Por que a segunda forma é LL(1)?", body: "<p>As alternativas de cada cauda possuem conjuntos de previsão disjuntos. ‘átomo’ abaixo abrevia { (, sym, eps, empty }.</p>",
        headers: ["não terminal", "alternativa não vazia", "alternativa ε"], rows: [
          ["E'", "{|}", "{), $}"], ["T'", "átomo", "{|, ), $}"],
          ["F'", "{*}", "átomo ∪ {|, ), $}"]
        ] }),
      C.domStep("Resposta", "<p>A primeira gramática responde ao enunciado; a segunda é uma forma preditiva equivalente.</p>",
        "<div class='ex-callout tip'><div class='ex-callout-title'>Síntese</div><p>Precedência: * &gt; concatenação &gt; |. Ambas admitem estrelas consecutivas e os mesmos átomos. Nenhuma confunde a constante eps com a cadeia vazia da metagramática.</p></div>")
    ]; } }]
  });
})();
