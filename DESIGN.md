# DESIGN.md — Sistema visual e didático Explainer

Este documento define o estilo visual, de interação e de didática para novas listas, guias, sessões, tópicos e questões.

## 1. Princípio de design

O material deve funcionar como uma aula guiada. A tela é dividida entre:

- **visual didático**: canvas, SVG, tabela, código ou cards que mostram o estado atual do raciocínio;
- **explicação lateral**: texto curto que interpreta o visual e explica o porquê do passo;
- **controle de passos**: navegação linear, com possibilidade de voltar, avançar, reproduzir e reiniciar;
- **statement**: em questões, o enunciado completo fica fixo no topo, separado do visual.

A experiência deve ser de “ver o conceito sendo construído”, não apenas ler uma resolução.

## 2. Estrutura da tela

### Hub

O hub usa cards agrupados por `subject` e `section`. Cada card precisa ter:

- badge curto (`num`);
- título específico;
- descrição curta (`hubDesc`);
- rótulo de tipo (`conceitual`, `computacional`, `pratico`, `revisao`, conforme o projeto).

### Página de questão/sessão/guia

A página renderiza:

1. breadcrumb (`subject · section`);
2. badge e título;
3. tipo;
4. barra de navegação entre itens;
5. `statement`, quando existir;
6. abas (`parts`), se houver mais de uma;
7. palco visual + painel de explicação;
8. links relacionados, quando configurados.

### Enunciado fixo em questões

Para questões, `statement` é obrigatório quando há enunciado. Ele deve conter todas as premissas, dados, alternativas, perguntas e restrições necessárias. Ele aparece como bloco visual separado com destaque lateral e deve permanecer visível durante todo o walkthrough.

Não use o canvas, o primeiro passo ou o painel lateral como único local do enunciado. O canvas didático é para resolução; o `statement` é para referência contínua.

## 3. Paleta e tema

Use tokens de tema, não cores soltas:

- base: `--bg`, `--bg-elev`, `--bg-card`, `--bg-soft`;
- texto: `--ink`, `--ink-dim`, `--ink-mute`;
- linhas/bordas: `--border`, `--border-soft`;
- semânticas: `--accent`, `--green`, `--yellow`, `--orange`, `--red`, `--purple`, `--cyan`, `--pink`;
- fundos suaves: `--accent-soft`, `--green-soft`, `--yellow-soft`, `--red-soft`, `--purple-soft`.

No SVG e no DOM, use `var(--token)`. No canvas, use `EX.CartesianPlane.COLORS`. O objetivo é preservar tema claro/escuro automaticamente.

## 4. Linguagem visual

### Estados semânticos

- `accent`: foco principal, conceito atual, linha ativa.
- `green`: correto, aceito, confirmado, resposta final.
- `yellow`: atenção, passo em execução, linha atualmente examinada.
- `orange`: transição, fluxo, alerta moderado.
- `red`: erro, rejeição, violação, alternativa incorreta.
- `purple`/`cyan`/`pink`: categorias secundárias, grupos, caminhos independentes.
- `muted`: contexto não ativo, informação de fundo.

### Componentes recorrentes

Use os componentes existentes antes de desenhar manualmente:

- `EX.Content.table` para traces e comparação de alternativas;
- `EX.Content.code` para código com linhas ativas;
- `EX.Content.callout`, `.ex-callout.tip`, `.warn`, `.danger` para conclusões e alertas;
- `EX.Walkthrough.fromTrace` para uma linha por iteração;
- `EX.Walkthrough.code` para explicar código realçando linhas;
- `EX.Slides.concept`, `.definition`, `.comparison`, `.prosCons` para teoria;
- `EX.Compilers.*` e `EX.TP5.*` para diagramas específicos de compiladores.

## 5. Didática de passos

Cada passo deve responder a uma pergunta didática simples:

- O que mudou em relação ao passo anterior?
- Por que essa mudança é válida?
- Qual regra, invariante ou critério está sendo aplicado?
- Que erro comum esse passo evita?

Um bom passo tem:

- título curto;
- corpo com 1–3 parágrafos curtos ou uma lista breve;
- visual que torna explícita a operação atual;
- destaque claro do item ativo;
- nenhum excesso de informação irrelevante.

### Sequência recomendada

Para conceitos:

1. motivação ou problema;
2. definição operacional;
3. exemplo mínimo;
4. caso limite ou armadilha;
5. aplicação em um exemplo maior;
6. resumo.

Para questões:

1. leitura do enunciado e identificação de dados;
2. regra ou critério que governa a resolução;
3. execução passo a passo;
4. checagem de consistência;
5. resposta final;
6. resumo do padrão para questões similares.

Para implementação/código:

1. contrato/invariante;
2. layout ou estado antes;
3. template de código;
4. pontos de risco;
5. trace do exemplo;
6. checklist final.

## 6. Canvas, SVG e DOM

### `plane` / canvas

Use para geometria, raster, coordenadas, vetores e simulações em grade.

Regras:

- defina `bounds` por passo;
- use `plane.fit(points, pad)` quando o conteúdo variar;
- destaque o ponto/pixel/segmento ativo;
- rotule apenas o necessário;
- evite poluição visual com muitos rótulos simultâneos.

### `svg`

Use para diagramas estruturais: árvores, grafos, UML, tabelas de dispatch, frames, heaps, autômatos, fluxogramas.

Regras:

- defina `view` por passo;
- mantenha as posições estáveis entre passos;
- revele elementos progressivamente;
- use setas para fluxo e dependência causal;
- use boxes com `rx` para cards e nós;
- use `strokeWidth` maior apenas para foco atual.

### `dom`

Use para código, tabelas, callouts, cards, fórmulas e respostas compactas.

Regras:

- prefira componentes (`EX.Content.code`, `EX.Content.table`) a `innerHTML` manual;
- quando usar `innerHTML`, apenas com HTML autoral;
- use `<pre class='formula'>` para regras, gramáticas e fórmulas;
- use `code` inline para símbolos, registradores, nomes de classes e tokens.

## 7. Texto e tom

- PT-BR.
- Frases diretas.
- Use termos técnicos quando forem necessários, mas defina a primeira ocorrência.
- Evite parágrafos longos.
- Títulos de passos devem ser acionáveis: “Aplica a regra [Soma]”, “Salva E1 antes de avaliar E2”, “Escolhe o ramo mais específico”.
- O corpo deve explicar a razão: “fazemos isso porque…”, “isso é seguro porque…”, “esse valor precisa ser preservado porque…”.

## 8. Layout responsivo

O layout padrão usa duas colunas no desktop: visual à esquerda e explicação à direita. Em telas menores, o stage vira uma coluna. Ao criar visuais:

- evite depender de largura fixa muito grande;
- teste com o SVG escalando;
- mantenha textos de SVG curtos;
- use tabelas DOM quando o conteúdo textual for denso.

## 9. Padrões de síntese

Todo item longo deve terminar com um bloco de síntese, normalmente um destes:

- `Resposta final`;
- `Em uma frase`;
- `Checklist`;
- `Padrão que se repete`;
- `Como reconhecer na prova`;
- `Erro comum`.

Use callout verde (`tip`) para resposta consolidada, amarelo/laranja (`warn`) para alerta e vermelho (`danger`) para erro/contraexemplo.

## 10. Antipadrões

Evite:

- passo sem visual em sequência longa, quando há material representável;
- visual estático idêntico em muitos passos sem destaque do elemento ativo;
- código duplicado que poderia estar em helper;
- hex colors dentro de diagramas;
- reflow ou reposicionamento grande entre passos de uma mesma animação;
- resposta final antes de construir a justificativa;
- enunciado de questão escondido dentro do primeiro passo;
- enunciado que exige o usuário voltar/avançar para reler dados.
