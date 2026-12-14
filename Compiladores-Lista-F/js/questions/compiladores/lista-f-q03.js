/* Lista F, Q3 — Prefixos de Dyck: não ambiguidade, LL(1) e reconhecimento. */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;
  var grammars = {
    unambiguous: { S: [["D", "↓", "S"], ["D"]], D: [["↓", "D", "↑", "D"], []] },
    factored: { S: [["↓", "S", "R"], []], R: [["↑", "S"], []] },
    balancedOnly: { D: [["↓", "D", "↑", "D"], []] }
  };
  C.robotGrammars = grammars;
  function format(g) {
    return Object.keys(g).map(function (left) {
      return left + " → " + g[left].map(function (rhs) { return rhs.length ? rhs.join(" ") : "ε"; }).join(" | ");
    }).join("\n");
  }
  EX.registry.add({
    id: "f-q03-robo-sacola", num: "3", subject: "Compiladores - Lista F",
    section: "Gramáticas livres de contexto", title: "Sequências válidas do braço robótico",
    type: "computacional", tags: ["glc", "ll1", "dyck"],
    hubDesc: "Dar uma GLC não ambígua e demonstrar por que a linguagem não admite uma gramática LL(1).",
    statement: "<p>(Cooper and Torczon 2ed, cap. 3, ex. 11 modificado) Um braço robótico aceita dois comandos: ↓ insere uma maçã na sacola e ↑ remove uma maçã. A sacola começa vazia. Uma sequência válida <b>não pode ter nenhum prefixo com mais ↑ do que ↓</b>.</p>" +
      "<p>Válidas: ↓↓↑↑ e ↓↑↓. Inválidas: ↓↑↑↓ e ↓↑↓↑↑.</p><p>Escreva uma gramática <b>não ambígua</b> para todas as sequências válidas. Ela é LL(1)? Se não, é possível construir uma gramática LL(1)?</p>",
    parts: [{ label: "Resolução", build: function () { return [
      C.tableStep({ title: "A sacola pode terminar com maçãs", body: "<p>A restrição vale em todo prefixo, não só na cadeia inteira. Não se exige saldo final zero. Esta é a linguagem dos prefixos de Dyck sobre um par.</p>",
        headers: ["cadeia", "saldos sucessivos", "resultado"], rows: [
          ["ε", "0", "válida"], ["↓", "1", "válida"], ["↓↓↑↑", "1, 2, 1, 0", "válida"],
          ["↓↑↓", "1, 0, 1", "válida"], ["↓↑↑↓", "1, 0, −1, …", "inválida"], ["↓↑↓↑↑", "1, 0, 1, 0, −1", "inválida"]
        ] }),
      C.domStep("Gramática não ambígua", "<p>D gera um bloco balanceado. S gera blocos D separados por inserções que nunca serão removidas. O símbolo inicial é S.</p>",
        C.codeHtml(format(grammars.unambiguous)) + "<p>Forma equivalente da decomposição: D (↓ D)*. Ela admite tanto saldo final zero quanto positivo.</p>"),
      C.domStep("Por que a decomposição é única?", "<p>Associe cada ↑ ao ↓ ainda não associado mais recente. Os ↓ restantes são justamente as inserções residuais. Suas posições determinam de modo único os cortes entre os blocos D.</p>",
        C.codeHtml("↓↑↓ = [↓↑] ↓ [ε]\n↓↓↑ = [ε] ↓ [↓↑]\n↓↓↑↑ = [↓↓↑↑]") +
        "<p>Cada bloco D tem árvore única: se não é vazio, o primeiro ↓ se associa ao primeiro retorno do saldo a zero, dividindo o restante em dois blocos menores. Isso prova não ambiguidade por indução.</p>"),
      C.tableStep({ title: "A gramática dada não é LL(1)", body: "<p>FIRST(D)={↓, ε}, FOLLOW(S)={$} e FOLLOW(D)={↓, ↑, $}. Tanto S quanto D têm alternativas com previsões em comum.</p>",
        headers: ["produção", "FIRST+"], rows: [
          ["S → D ↓ S", "{↓}"], ["S → D", "{↓, $}"],
          ["D → ↓ D ↑ D", "{↓}"], ["D → ε", "{↓, ↑, $}"]
        ] }),
      C.domStep("Fatorar outra gramática não resolve", "<p>A versão S→↓S↑S|↓S|ε gera a mesma linguagem, mas é ambígua. Sua fatoração abaixo continua ambígua: em ↓↓↑, o ↑ pode ser produzido pelo R interno ou pelo externo.</p>",
        C.codeHtml(format(grammars.factored)) +
        "<p>FOLLOW(S)=FOLLOW(R)={↑,$}. Logo FIRST+(R→↑S)={↑} e FIRST+(R→ε)={↑,$}: há conflito na célula [R,↑]. Não se trata de uma transformação LL(1) da gramática não ambígua.</p>"),
      C.domStep("Existe alguma gramática LL(1) equivalente? Não", "<p>O fracasso das duas gramáticas anteriores não basta para provar impossibilidade. Precisamos de uma propriedade da linguagem, não de uma tentativa específica de fatoração.</p>",
        "<div class='ex-callout warn'><div class='ex-callout-title'>Lema usado na demonstração</div><p>Uma linguagem LL(1) fechada por prefixos é regular. Os dois próximos passos demonstram o lema e mostram por que a linguagem da sacola o contradiz.</p></div>"),
      C.domStep("Prova do lema: a pilha após um prefixo", "<p>Suponha uma gramática LL(1) para uma linguagem fechada por prefixos. Após consumir um prefixo válido w, pare o parser antes de consultar o token seguinte. As escolhas feitas até aí dependem só dos tokens de w, pois o lookahead é de um token.</p>",
        "<p>Como w também é uma sentença, a pilha restante deve poder gerar ε. Portanto, ela contém somente não terminais anuláveis, além do marcador final.</p>" +
        C.codeHtml("S ⇒* w A₁ A₂ … Aₘ\ncada Aᵢ ⇒* ε") +
        "<p>Se duas ocorrências do mesmo A nessa pilha puderem gerar uma palavra não vazia t, obteríamos duas árvores para wt: produzir t pela primeira ocorrência e ε pelas demais, ou pela segunda e ε pelas demais. Isso contradiz a não ambiguidade de uma gramática LL(1).</p>"),
      C.domStep("Prova do lema: só há finitos resíduos", "<p>Apague conceitualmente os não terminais que só geram ε: eles não alteram as continuações possíveis. Os restantes não podem se repetir na pilha. Como a gramática tem finitos não terminais, só existem finitas sequências restantes.</p>",
        "<p>Para um parser LL(1), essa sequência determina todas as continuações aceitas após w: nenhuma decisão anterior dependeu dessas continuações. Cada prefixo válido tem, portanto, um de finitos resíduos. Um prefixo inválido tem resíduo vazio, pois a linguagem é fechada por prefixos.</p>" +
        "<p>Uma linguagem com finitos resíduos é regular (critério de Myhill–Nerode). Isso conclui o lema, especificamente para LL(1).</p>"),
      C.domStep("A linguagem da sacola não é regular", "<p>Considere os prefixos ↓ⁿ, para todo n≥0. Para m&lt;n, a continuação ↑ᵐ⁺¹ distingue ↓ᵐ de ↓ⁿ: o primeiro saldo fica negativo; o segundo não.</p>",
        C.codeHtml("m < n\n↓ᵐ ↑ᵐ⁺¹ ∉ L\n↓ⁿ ↑ᵐ⁺¹ ∈ L") +
        "<p>Há infinitos resíduos distintos, logo L não é regular. Como L é fechada por prefixos, o lema impede qualquer gramática LL(1) equivalente. A conclusão não vem apenas de encontrar um conflito FIRST/FOLLOW.</p>"),
      C.codeStep({ title: "Determinística não significa LL(1)", body: "<p>Um contador ainda reconhece a linguagem em tempo linear. Outra opção é usar a gramática fatorada com uma política explícita de desempate: na célula [R,↑], escolher R→↑S. Essa política não elimina o conflito da gramática.</p>",
        code: "saldo = 0\npara cada comando:\n  se comando == ↓: saldo += 1\n  senão se comando == ↑:\n    se saldo == 0: rejeitar\n    saldo -= 1\n  senão: rejeitar\naceitar  // não exige saldo == 0" }),
      C.domStep("Resposta", "<p>É possível reconhecer a linguagem deterministicamente, mas não com uma gramática LL(1) equivalente.</p>",
        C.codeHtml(format(grammars.unambiguous)) +
        "<div class='ex-callout tip'><div class='ex-callout-title'>Conclusão</div><p>Esta GLC é não ambígua e não é LL(1). A linguagem não admite outra GLC LL(1), pela demonstração acima. D→↓D↑D|ε isolada seria LL(1), mas resolveria outro problema: sacola vazia no fim, rejeitando ↓ e ↓↑↓.</p></div>")
    ]; } }]
  });
})();
