# TP2 Compiladores — sessão didática

Pasta autônoma em HTML/CSS/JS puro para a sessão **TP2 Compiladores**: o
trabalho prático de **análise léxica de Cool com Flex** (PA2 / `cool.flex`).

## Como abrir

Abra `index.html` no navegador. A sessão funciona via `file://`, sem build,
sem servidor local e sem dependências externas.

- Hub: `index.html`
- Subsessão: `question.html?q=<id>`
  (por exemplo `question.html?q=00-overview`)
- Tema claro/escuro: botão flutuante; preferência em `localStorage` (`ex-theme`).

Servidor local opcional:

```bash
cd TP2-Compiladores
python3 -m http.server 8122
```

Depois abra `http://localhost:8122`.

## Navegação

- Setas `←` / `→`: passo anterior/próximo.
- Espaço: reproduzir/pausar.
- `Home`: reiniciar a subsessão.
- Abas trocam de parte (Conceitos / Rastreio / Drills / Checklist).

## Estrutura

```text
index.html                 Hub da sessão
question.html              Página genérica de subsessão (?q=<id>)
css/
  theme.css
  layout.css
  components.css
  sessao.css
js/
  manifest.js
  loader.js
  lib/util.js
  core/
  surfaces/
  components/
  templates/
  tp2/
    kit.js
    t00-overview.js
    t01-flex-states.js
    t02-tokens-keywords.js
    t03-comments.js
    t04-strings.js
    t05-errors-recovery.js
    t06-testing-reference.js
    t07-exam-qa.js
tp2-compiladores-ground-truth/   notas-fonte, uma .md por subsessão
```

## Conteúdo

1. Visão geral do PA2, arquivos e contrato com o parser.
2. Flex: maximal munch, prioridade e start conditions.
3. Tokens Cool: keywords, `true`/`false`, `TYPEID`/`OBJECTID`, símbolos.
4. Comentários `--` e `(* *)` aninhados.
5. Strings, escapes, NUL, comprimento e string não terminada.
6. Tokens `ERROR` e recuperação.
7. Testes contra o lexer de referência.
8. Revisão para prova e checklist de entrega.

## Observação

A pasta está no portal principal (`index.html` da raiz) e no bundle móvel
(`scripts/build-app-web.mjs`).
