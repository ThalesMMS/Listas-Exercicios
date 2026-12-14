/*
 * Lista E, Q3 — Expressões regulares para cinco linguagens.
 */
(function () {
  "use strict";
  var EX = window.EX;
  var C = EX.Compilers;

  function register(spec) {
    EX.registry.add({
      id: spec.id,
      num: spec.num,
      subject: "Compiladores - Lista E",
      section: spec.section,
      title: spec.title,
      type: spec.type || "computacional",
      tags: spec.tags || [],
      hubDesc: spec.hubDesc,
      statement: spec.statement,
      parts: [{ label: "Resolução", build: spec.build }],
    });
  }

  register({
    id: "e-q03-expressoes-regulares",
    num: "3",
    section: "Expressões regulares",
    title: "Cinco linguagens como regex",
    tags: ["lexico", "regex"],
    hubDesc: "Traduzir restrições (pares, paridade, ordem, eco, parênteses) em expressões regulares.",
    statement:
      "<p>(Cooper and Torczon 2ed, cap. 2, ex. 5) Construa uma expressão regular para cada linguagem:</p>" +
      "<ol type='a'>" +
      "<li>Σ = {0,1}. L é o conjunto de todas as strings formadas por <b>pares alternados</b> de 0s e de 1s.</li>" +
      "<li>Σ = {0,1}. L contém um <b>número par de 0s ou</b> um <b>número par de 1s</b>.</li>" +
      "<li>Σ = {a,…,z}. Letras em <b>ordem lexicográfica</b> (não decrescente na ordem do alfabeto).</li>" +
      "<li>Σ = {a,b,c,d}. Strings <code>xyzwy</code>, onde <code>x</code> e <code>w</code> têm um ou mais caracteres de Σ, " +
      "<code>y</code> é um caractere de Σ, e <code>z</code> é o caractere “z” <em>fora</em> de Σ. " +
      "Cada string contém duas palavras <code>xy</code> e <code>wy</code> que <b>terminam na mesma letra y</b>, separadas por z.</li>" +
      "<li>Σ = {+, −, ×, ÷, (, ), id}. Expressões algébricas com essas operações, parênteses e ids.</li>" +
      "</ol>",
    build: function () {
      return [
        C.domStep(
          "(a) Pares que se alternam",
          "<p>“Pares alternados” significa blocos de exatamente dois bits iguais, e o bloco seguinte é o outro bit.</p>" +
            "<p>A cadeia pode começar por <code>00</code> ou por <code>11</code>, e pode terminar após um par completo.</p>",
          "<pre class='formula'>(0011)* (00)?  |  (1100)* (11)?</pre>" +
            "<div class='ex-callout warn'><div class='ex-callout-title'>Armadilha</div>" +
            "<code>(00|11)*</code> aceita <code>0000</code>, que são dois pares de 0s <b>seguidos</b>, não alternados.</div>"
        ),
        C.tableStep({
          title: "(a) Conferência",
          body: "<p>A regex gera só pares completos e troca o bit a cada par.</p>",
          headers: ["cadeia", "entra?", "por quê"],
          rows: [
            ["ε", { html: "<span class='ok'>sim</span>" }, "zero pares"],
            ["00", { html: "<span class='ok'>sim</span>" }, "um par, sem sucessor"],
            ["0011", { html: "<span class='ok'>sim</span>" }, "00 depois 11"],
            ["001100", { html: "<span class='ok'>sim</span>" }, "(0011)*00"],
            ["0000", { html: "<span class='no'>não</span>" }, "dois pares 00 seguidos"],
            ["00110", { html: "<span class='no'>não</span>" }, "par incompleto no fim"],
          ],
        }),
        C.domStep(
          "(b) Par de 0s ou par de 1s",
          "<p>A união de duas regulares é regular. “Par de 0s” ignora os 1s; “par de 1s” ignora os 0s.</p>" +
            "<p>A interseção (ímpar de 0s <em>e</em> ímpar de 1s) fica de fora — e isso é intencional.</p>",
          "<pre class='formula'>(1* 0 1* 0)* 1*     |     (0* 1 0* 1)* 0*</pre>" +
            "<p>À esquerda: zero ou mais blocos “dois 0s, com 1s no meio”, depois 1s. À direita: simétrico.</p>" +
            "<div class='ex-callout tip'><div class='ex-callout-title'>Exemplos</div>" +
            "<code>0</code> tem zero 1s (par) → entra. <code>01</code> tem um 0 e um 1 (ambos ímpares) → fica de fora.</div>"
        ),
        C.domStep(
          "(c) Ordem lexicográfica",
          "<p>Se as letras só podem aparecer em ordem não decrescente e não há repetição “para trás”, " +
            "cada letra ocorre em um bloco único, na ordem <code>a</code> então <code>b</code> então <code>c</code>…</p>" +
            "<p>Repetir a mesma letra é permitido (<code>a*</code>, <code>b*</code>, …): <code>aaa</code> está em ordem.</p>",
          "<pre class='formula'>a* b* c* d* e* f* g* h* i* j* k* l* m* n* o* p* q* r* s* t* u* v* w* x* y* z*</pre>" +
            "<div class='ex-callout warn'><div class='ex-callout-title'>Armadilha</div>" +
            "<code>ba</code> viola a ordem. Não existe posição para um <code>a</code> depois que o bloco de <code>b</code> começou.</div>"
        ),
        C.domStep(
          "(d) Duas palavras com o mesmo y",
          "<p><code>x</code> e <code>w</code> são <code>Σ+</code>. O <code>y</code> final das duas palavras é o <b>mesmo</b> caractere. " +
            "O separador <code>z</code> não pertence a Σ, então não se confunde com as letras.</p>" +
            "<p>Regex não tem “variável <code>y</code>”: enumeramos os quatro valores possíveis de <code>y</code>.</p>",
          "<pre class='formula'>" +
            "(a|b|c|d)+ a z (a|b|c|d)+ a  |\n" +
            "(a|b|c|d)+ b z (a|b|c|d)+ b  |\n" +
            "(a|b|c|d)+ c z (a|b|c|d)+ c  |\n" +
            "(a|b|c|d)+ d z (a|b|c|d)+ d</pre>" +
            "<p>Exemplo: <code>ab z cb</code> são as palavras <code>ab</code> e <code>cb</code>, ambas terminando em <code>b</code>.</p>" +
            "<div class='ex-callout warn'><div class='ex-callout-title'>Armadilha</div>" +
            "Não é preciso backreference (<code>\\2</code>). Como <code>y</code> tem só 4 valores, a união finita já é regular.</div>"
        ),
        {
          title: "(e) Parênteses não são regulares",
          body:
            "<p>A linguagem das expressões com parênteses balanceados contém as cadeias <code>id</code>, <code>(id)</code>, <code>((id))</code>, … " +
            "O número de <code>(</code> precisa igualar o de <code>)</code> e nenhum prefixo pode ter mais fecha do que abre.</p>" +
            "<p>Isso é o núcleo da linguagem de Dyck: <span class='no'>não é regular</span>. Não existe AFD, logo não existe regex. " +
            "Aproximar por <code>id((+|−|×|÷)id)*</code> só cobre expressões lineares, sem parênteses aninhados.</p>",
          visual: {
            type: "svg",
            view: [640, 260],
            draw: function (svg) {
              svg.view(640, 260);
              C.box(svg, 40, 80, 200, 90, ["( ( id ) )", "precisa de pilha"], { fill: "var(--yellow-soft)", stroke: "var(--yellow)", mono: false });
              svg.arrow(260, 125, 330, 125, { color: "var(--red)", strokeWidth: 3 });
              C.box(svg, 340, 80, 260, 90, ["nenhuma regex", "L ⊄ Regular"], { fill: "var(--red-soft)", stroke: "var(--red)", mono: false });
            },
          },
        },
        C.tableStep({
          title: "Respostas compactas",
          body: "<p>Os itens (a)–(d) são regulares. O item (e) é o contraexemplo clássico da lista.</p>",
          headers: ["item", "expressão / veredito"],
          rows: [
            ["(a)", "(0011)*(00)? | (1100)*(11)?"],
            ["(b)", "(1*01*0)*1* | (0*10*1)*0*"],
            ["(c)", "a*b*c* … z*"],
            ["(d)", "união em y∈Σ de  Σ+ y z Σ+ y"],
            ["(e)", { html: "<span class='no'>não existe regex</span> (parênteses balanceados)" }],
          ],
        }),
      ];
    },
  });
})();
