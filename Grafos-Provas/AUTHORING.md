# Guia do Autor — Grafos-Provas

Cópia **independente** do Explainer para questões de prova de Teoria dos Grafos,
agrupadas por avaliação. Carrega os arquivos desta pasta e, nas páginas de
questão, o helper compartilhado `../shared/related-guides.js` (como as listas
de Compiladores) para ligar enunciados a conceitos `gr-*` do Guia de Grafos.
Não depende de `Explainer-Template`, `Guia-de-Grafos` (nenhum script da outra
coleção) nem de `grafos-fonte/` em tempo de execução.

PT-BR, JS puro (IIFE + namespace global), sem ES modules, sem `fetch`, sem build.
Abre em `file://`.

Personalize o hub em `js/config.js` (`pageTitle`, `hubTitle`, `hubDescriptionHtml`,
`hubChipsHtml`, `statementLabel`, `backLabel`, `idPattern`).

**Não invente provas.** Só registre questões do inventário canônico (R3) ou o
fixture de infraestrutura. Prova ausente = sem card.

---

## 1. Namespaces

| Namespace | Papel |
| --- | --- |
| `window.EX` | Núcleo: registry, Stage, Stepper, Theme, superfícies, `Content`, `Diagram`, `Slides`, `Walkthrough` |
| `window.EX.Grafos` | Kit visual de grafos (`js/grafos/kit.js` + `draw.js` + `panels.js`). Versão `r2`. Funções puras: recebem `svg`/`host` e não guardam estado |
| `window.EX_CONFIG` | Metadados desta cópia |
| `window.EX_MANIFEST` | Lista ordenada de scripts |
| `window.EX_PAGE` | `"hub"` ou `"question"` |

Links conceituais para o Guia de Grafos usam IDs `gr-*` e URLs relativas do tipo
`../Guia-de-Grafos/question.html?q=<id>` — nunca um path absoluto. O layout
chama `RelatedGuides.forQuestion(q)` e só renderiza o bloco quando há
correspondência. Os termos vivem em `shared/related-guides.js`; não aponte para
IDs inexistentes.

---

## 2. Contrato de IDs (`gp-<prova>-q<n>`)

Toda questão usa:

```text
gp-<prova>-q<n>
```

- `<prova>`: slug estável da avaliação, minúsculas e hífens;
- `<n>`: número da questão **nessa** prova (inteiro a partir de 1);
- único nesta coleção;
- validado por `EX_CONFIG.idPattern` (`^gp-[a-z0-9]+(?:-[a-z0-9]+)*-q[0-9]+$`).

**Reservado:**

- `gp-r1-q1` (slug de prova `r1`) — harness de R1. Não reutilize.
- `gp-r2-q1` … `gp-r2-q7` (slug de prova `r2`) — harness de R2 do kit visual:

| ID | Cobre |
| --- | --- |
| `gp-r2-q1` | dirigido |
| `gp-r2-q2` | ponderado |
| `gp-r2-q3` | multiaresta |
| `gp-r2-q4` | busca |
| `gp-r2-q5` | caminho mínimo |
| `gp-r2-q6` | coloração |
| `gp-r2-q7` | rede residual |

Não são provas. Não reutilize.

Slugs de prova planejados (inventário R3; não implementados aqui):

| Slug `<prova>` | Uso |
| --- | --- |
| `p1-22-01`, `p1-22-01-es`, `p1-22-02`, `p1-23-01`, `p1-23-02` | 1ª avaliação |
| `p2-22-01`, `p2-22-01-es`, `p2-22-02`, `p2-23-01`, `p2-23-02` | 2ª avaliação |
| `p3-22-01`, `p3-22-01-es`, `p3-22-02`, `p3-23-01`, `p3-23-02` | 3ª avaliação |

Exemplos futuros: `gp-p1-22-01-q3`, `gp-p1-22-01-es-q1`. Confirme o slug no
inventário antes de publicar. Conceitos do guia **não** entram nesta coleção
(`gr-*` fica em `Guia-de-Grafos`).

---

## 3. Seções do hub

O hub agrupa por `subject` → `section`. Use `subject: "Grafos"` e `section` igual
ao rótulo da prova, por exemplo:

- Infraestrutura (fixtures de harness R1 e R2)
- Prova 1 · 2022/1
- Prova 1 · 2022/1 (ES)
- Prova 1 · 2022/2
- Prova 2 · 2023/1
- …

A ordem das seções segue a ordem de registro no manifesto. Não crie seção para
prova que ainda não tem questão implementada.

---

## 4. Ordem do manifesto

`js/manifest.js` é a única lista de carga. Ordem obrigatória:

1. `js/config.js`
2. núcleo (`util`, `registry`, superfícies, `stage`, `stepper`, `theme`,
   `../shared/related-guides.js`, `layout`)
3. componentes (plane → diagram → content)
4. templates (`slides`, `walkthrough`)
5. `js/grafos/kit.js`, `js/grafos/draw.js`, `js/grafos/panels.js` (antes de qualquer questão)
6. questões em `js/questions/`, agrupadas por prova, na ordem do hub

`js/core/boot.js` **não** entra no array: o loader o anexa por último.

Para uma questão nova: crie `js/questions/gp-<prova>-q<n>.js` e acrescente o
caminho na seção daquela prova. Integre o manifesto de forma coordenada para
evitar conflitos entre autores paralelos.

---

## 5. Proveniência

Cada `EX.registry.add` deve incluir:

```js
provenance: {
  kind: "prova",             // ou "fixture"
  sourceId: "p1-22-01-q3",   // id lógico do inventário; NUNCA um path
  label: "1ª avaliação 2022/1 · Q3",
  exam: "p1-22-01",
  item: "q3"
}
```

A UI mostra só `provenance.label` (escapado). Proibido em qualquer campo visível:
`/Volumes/`, `/Users/`, `grafos-fonte/`, `I:/Grafos`, `file://`, paths Windows.

---

## 6. Registro de uma questão

```js
EX.registry.add({
  id: "gp-p1-22-01-q3",
  num: "3",
  subject: "Grafos",
  section: "Prova 1 · 2022/1",
  title: "Título curto e específico",
  type: "computacional",
  tags: ["dfs", "kosaraju"],
  hubDesc: "Texto puro para o card (o hub escapa HTML).",
  statement: "<p>Enunciado integral…</p>",
  provenance: {
    kind: "prova",
    sourceId: "p1-22-01-q3",
    label: "1ª avaliação 2022/1 · Q3",
    exam: "p1-22-01",
    item: "q3",
  },
  parts: [{ label: "Resolução", build: function () { return steps; } }],
});
```

O `statement` contém o enunciado **completo** (premissas, dados, subitens) e
permanece visível no topo. O primeiro passo já começa a resolver. Não use o
canvas como único lugar do enunciado.

IDs duplicados são rejeitados (permanece o primeiro). `hubDesc` é texto puro.

---

## 7. Como abrir

- Hub: `Grafos-Provas/index.html` (duplo clique / `file://`)
- Questão: `question.html?q=gp-r1-q1`

Teclado: `←` `→` espaço `Home`. Tema: botão flutuante. Retorno ao portal: `../index.html`.

O portal raiz (`../index.html`) tem o card **Grafos — Provas**. Cada questão
mostra “Ver mais:” para o conceito `gr-*` correspondente, quando houver match.

## 8. API de `EX.Grafos` (R2)

Cópia independente da mesma API do Guia de Grafos. Não importe arquivos da outra coleção.

Helpers puros. Não guardam estado. Cores só com tokens (`var(--accent)`, `G.PALETTE`, `G.KIND`).

### SVG

```js
EX.Grafos.draw(svg, spec, opts)
EX.Grafos.drawSearch(svg, spec, opts)
EX.Grafos.drawShortest(svg, spec, opts)
EX.Grafos.drawColoring(svg, spec, opts)
EX.Grafos.drawFlow(svg, spec, opts)
EX.Grafos.drawTree(svg, spec, opts)
```

`spec.nodes`: `{ id, label, x, y, r?, color?, component?, pred?, dist?, level?, disc?, fin?, role? }`.

`spec.edges`: `{ from, to, id?, label?, directed?, weight?, capacity?, flow?, kind?, dashed? }`.

`opts` (layout estável): `view`, `directed`, `active`, `highlight`, `marked`, `shown`, `shownNodes`, `activeEdges`, `residual`, `cut: { nodes }`.

`EX.Grafos.residualEdges(edges)` devolve os arcos da rede residual (função pura, sem desenhar).

Geometria de laços e paralelas vive em `EX.Diagram.graph`, usado como base.

### DOM

```js
EX.Grafos.queue(host, items, opts)
EX.Grafos.stack(host, items, opts)
EX.Grafos.visited(host, items, opts)
EX.Grafos.distances(host, rows, opts)
EX.Grafos.priority(host, items, opts)
EX.Grafos.flowTable(host, rows, opts)
EX.Grafos.classifiedEdges(host, rows, opts)
EX.Grafos.legend(host, items, opts)
```

Atalhos de passo: `svgStep`, `domStep`, `noneStep`.


---

## 9. Interação e legibilidade (R16)

O kit desenha o mesmo grafo de sempre, mas agora em **três passadas** — arestas,
depois rótulos de aresta, depois vértices — de modo que nada fique escondido por
baixo do que é desenhado depois. Rótulos e anotações saem em uma "pílula" com
fundo, grampeada dentro do `viewBox`. Nada disso exige mudar conteúdo existente.

### Explorar a vizinhança

`EX.Grafos.draw` liga sozinho a camada de `js/grafos/interact.js`: passar o mouse
(ou focar pelo teclado) num vértice acende ele, suas arestas incidentes e seus
vizinhos, e escurece o resto. Clicar fixa o destaque; clicar de novo solta.
`Enter`/espaço alternam e `Esc` limpa. Cada vértice recebe `tabindex` e
`aria-label`.

Desligue apenas quando o destaque atrapalhar a leitura do passo:

```js
G.draw(svg, spec, { view: VIEW, interactive: false });
```

### Opções novas de `opts`

| Opção | Efeito |
| --- | --- |
| `focus: true` | escurece tudo que não está em `active` / `marked` / `highlight` / pontas de `activeEdges`. Use no passo em que só um subconjunto importa |
| `dim: [ids]` | escurece estes vértices explicitamente |
| `interactive: false` | desliga o realce por hover neste passo |
| `plainLabels: true` | rótulo de aresta sem pílula (grafo muito denso) |
| `onFocus(id)` | callback quando o aluno destaca um vértice |

### Campos novos de `spec`

| Campo | Efeito |
| --- | --- |
| `node.note` | texto curto extra na pílula de anotação, junto de `π` / `d` / `ℓ` |
| `node.title`, `edge.title` | tooltip nativo (`<title>`) — explique o que o número sozinho não diz |

### Superfície SVG

```js
svg.label(x, y, texto, opts)   // texto com pílula de fundo, grampeada no viewBox
svg.describe(el, texto)        // <title> em qualquer elemento já desenhado
```

Use `svg.label` no lugar de `svg.text` sempre que o texto puder cair sobre uma
linha. `text()` e `arrow()` também aceitam `opacity`.

### Controles da página

A barra do palco ganhou `−` / `+` (zoom no diagrama, com arrastar para deslocar)
e `⤢` (palco largo: o diagrama ocupa a linha inteira e a explicação desce).
Abaixo da barra de progresso há um **roteiro clicável** com um botão por passo —
a barra de progresso também é clicável, e `End` vai ao último passo.

### Cuidados

- Os rótulos ficaram maiores (aresta 15, vértice 18/14, anotação 13 em unidades
  de `viewBox`). Se dois rótulos se sobrepuserem, mova os vértices ou amplie o
  `view` — **não** reduza a fonte do kit.
- Tudo que for desenhado precisa caber no `viewBox` (há teste de bounds).
- `focus: true` mal aplicado escurece justamente o que o passo quer mostrar.

---

## 10. Padrões didáticos (`js/grafos/didatica.js`)

O walkthrough tende a **afirmar-e-ilustrar**: cada passo mostra o resultado já
pronto, e aí o passo a passo vale o mesmo que ler o gabarito. Este módulo traz
o par **pergunta → revelação**, o "o que mudou desde o passo anterior" e o
fechamento por checklist — tudo **dentro do passo que já existe**, sem gastar
orçamento de passos.

A revelação usa `<details>` / `<summary>`: é interatividade de HTML puro, então
funciona em `file://`, não registra ouvinte de evento e sobrevive ao harness
headless.

```js
// 1. Pergunta antes de revelar. Devolve STRING HTML — concatene no `body`.
//    Serve em passo svg, dom, plane e none.
body:
  "<p>Kruskal ordena por peso e recusa quem fecha ciclo.</p>" +
  G.ask(
    "Qual aresta entra agora?",
    "<p><code>CD</code>, peso 2 — a menor que ainda não fecha ciclo.</p>",
    { tag: "Preveja", reveal: "Conferir" }
  )

// 1b. Múltipla escolha com feedback POR alternativa. Também devolve STRING.
//     Use quando o erro clássico tem NOME (TD no lugar de TT, Prim no lugar
//     de Kruskal): cada distrator abre a própria explicação.
body:
  "<p>A segunda DFS percorre G_R na ordem decrescente de TT.</p>" +
  G.choice("Qual vértice é a primeira raiz em G_R?", [
    { text: "<code>f</code>", ok: true, why: "<p>maior TT (12).</p>" },
    { text: "<code>a</code>", why: "<p>a tem o maior TD, não o maior TT.</p>" },
    { text: "<code>c</code>", why: "<p>menor TT: é o último considerado.</p>" },
  ])

// 1c. Dica intermediária no G.ask (opcional; nada muda em quem já usa).
G.ask("Qual aresta entra agora?", "<p><code>CD</code>, peso 2.</p>", {
  hint: "<p>Olhe só as arestas que cruzam o corte.</p>",
})

// 2. O que mudou desde o passo anterior (faixa amarela).
G.changed(["d(C) caiu de ∞ para 7", "π(C) = A"])
G.diff(specAnterior, specAtual)     // gera a lista sozinho

// 3. Checklist de síntese (passo dom).
G.checklist(host, [
  { text: "∑ deg = 2|E| confere", cls: "ok" },
  { text: "nenhum vértice repetido no caminho", cls: "ok" },
], { title: "Checklist de prova" })

// 4. Legenda DENTRO de um passo svg.
G.svgLegend(svg, [
  { label: "árvore", kind: "tree" },
  { label: "retorno", kind: "back" },
], { corner: "top-left" })

// 5. Marca Δ nos vértices que mudaram neste passo.
var pos = G.draw(svg, spec, { view: VIEW });
G.deltaMarks(svg, pos, ["C", "D"]);

// 6. Fábricas de passo com papel didático explícito.
G.predictStep(titulo, body, ask, view, draw)
G.trapStep(titulo, body, view, draw)
G.synthStep(titulo, itens, opts)
```

**Contrato de escape nestes helpers.** `question`, `answer`, `hint`, `text`, `why` e os itens de
`G.checklist` entram como **HTML autoral** — é o que permite `<code>`, `<b>` e `<sub>` dentro de
uma alternativa. Só `tag`, `reveal`, `hintLabel` e `title` são escapados. Logo, nunca passe para
esses campos texto vindo de dados sem chamar `EX.util.escapeHtml` você mesmo.

`EX.Grafos.selfCheck(host, { pergunta, resposta, dica })` é a variante em painel
DOM, com botão em vez de `<details>`; use só em passo `dom`.

**Não invente `G.<algo>` novo em arquivo de conteúdo.** Um helper novo precisa
entrar em `js/grafos/`, nas DUAS coleções, registrado nos dois manifestos e com
CSS correspondente em `css/components.css` — senão o componente renderiza cru.

### Limite conhecido: 3+ arestas no mesmo par

Com três ou mais arestas entre os mesmos dois vértices, os rótulos disputam a
mesma perpendicular. O kit abre o passo de curvatura (28 → 46) a partir de três,
o que resolve o caso comum, mas **em grafos muito densos prefira dividir o
exemplo** a empilhar mais de três paralelas rotuladas — nenhuma posição de
vértice separa rótulos que caem na mesma normal.

### Limite conhecido: anotação longa

`svg.label` estima a largura pelo número de caracteres (não há `getBBox` no
ambiente headless) e grampeia a pílula nas bordas do `viewBox`. Uma `note` de
~24 caracteres pode atravessar vértices vizinhos sem violar `bounds`. Mantenha
`node.note` curto (até ~14 caracteres) e ponha o texto longo em `node.title`.
