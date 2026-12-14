# TP1 Compiladores — sessão didática

Pasta autônoma em HTML/CSS/JS puro para a sessão **TP1 Compiladores**: o
trabalho prático de **máquina de pilha em Cool** (PA1 / `stack.cl`).

## Como abrir

Abra `index.html` no navegador. A sessão funciona via `file://`, sem build,
sem servidor local e sem dependências externas.

- Hub: `index.html`
- Subsessão: `question.html?q=<id>`
  (por exemplo `question.html?q=00-overview`)
- Tema claro/escuro: botão flutuante; preferência em `localStorage` (`ex-theme`).

Servidor local opcional:

```bash
cd TP1-Compiladores
python3 -m http.server 8121
```

Depois abra `http://localhost:8121`.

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
  theme.css                Variáveis de tema
  layout.css               Hub, cards, stage, controles
  components.css           Tabelas, callouts, fórmulas
  sessao.css               Ajustes desta sessão
js/
  manifest.js              Ordem de carregamento
  loader.js                Loader sem fetch (file://)
  lib/util.js
  core/                    Boot, registro, layout, stepper, stage, tema
  surfaces/                SVG, DOM e canvas-plane
  components/              Componentes visuais reutilizáveis
  templates/               Slides/walkthrough
  tp1/
    kit.js                 Helpers da sessão
    t00-overview.js
    t01-stack-machine.js
    t02-cool-io-main.js
    t03-push-eval-ops.js
    t04-atoi-stack-cl.js
    t05-common-bugs.js
    t06-spim-workflow.js
    t07-exam-qa.js
tp1-compiladores-ground-truth/   notas-fonte, uma .md por subsessão
```

## Conteúdo

1. Visão geral do PA1 e do exemplo oficial.
2. Modelo da máquina: empilhar dados vs. avaliar com `e`.
3. Esqueleto Cool: `Main`, `IO`, laço e prompt `>`.
4. Operações `+`, `s`, `d`, `e`, `x`.
5. `atoi.cl`, lista encadeada e padrão OO.
6. Bugs comuns.
7. Compilação `coolc` + execução no SPIM.
8. Revisão para prova e checklist de entrega.

## Observação

A pasta está no portal principal (`index.html` da raiz) e no bundle móvel
(`scripts/build-app-web.mjs`).
