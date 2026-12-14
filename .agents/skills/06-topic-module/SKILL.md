---
name: explainer-topic-module
description: Use esta skill para criar tópicos conceituais reutilizáveis a partir de notas, aulas ou ground truth, com foco em definição, visual, exemplo, armadilha e síntese.
---

# Topic Module Skill

Use esta skill para transformar um recorte conceitual em um módulo didático reutilizável, que pode aparecer como guia, tópico de sessão ou apoio para questões.

## Objetivo

Converter material bruto (aula, resumo, PDF, anotações, questão comentada) em um tópico claro e visual, preservando a didática do projeto.

## Diferença entre tópico, guia e questão

- **Tópico**: explica um conceito isolado ou uma técnica.
- **Guia**: sequência organizada de tópicos dentro de uma trilha.
- **Questão**: aplica o conceito a um enunciado específico e chega a uma resposta.
- **Sessão**: coleção de tópicos, drills e checklists para uma entrega/prova.

## Extração do material-fonte

Ao ler a fonte, extraia:

1. definição curta;
2. motivação;
3. invariante ou regra formal;
4. exemplo mínimo;
5. contraexemplo ou erro comum;
6. visual natural;
7. frase final de síntese;
8. termos que devem aparecer em `tags`.

Não transforme todo o texto-fonte em passos. O projeto valoriza curadoria e visualização.

## Estrutura recomendada

```js
function build() {
  return [
    C.domStep("Por que isso existe?", "<p>...</p>", "..."),
    C.domStep("Definição", "<p>...</p>", C.codeHtml("regra formal")),
    { title: "Exemplo mínimo", body: "<p>...</p>", visual: { type: "svg", draw: drawExample } },
    C.tableStep({ title: "Erro comum", body: "<p>...</p>", headers: [...], rows: [...] }),
    C.domStep("Resumo", "<p>...</p>", "<div class='ex-callout tip'>...</div>"),
  ];
}
```

## Modelos por domínio

### Regras formais / tipagem

- Passo 1: julgamento ou notação.
- Passo 2: regra formal em `pre.formula`.
- Passo 3: árvore de derivação ou ambiente.
- Passo 4: regra boa/ruim ou sólido/inseguro.
- Passo 5: resumo.

### Runtime / geração de código

- Passo 1: contrato de execução.
- Passo 2: layout/registro/frame.
- Passo 3: sequência de ações.
- Passo 4: trace em exemplo pequeno.
- Passo 5: checklist de implementação.

### Otimização / dataflow

- Passo 1: propriedade que queremos provar.
- Passo 2: lattice/valores possíveis.
- Passo 3: CFG ou tabela IN/OUT.
- Passo 4: iteração ou encontro de caminhos.
- Passo 5: quando otimizar e quando desistir.

### Memória / GC

- Passo 1: problema de tempo de vida.
- Passo 2: raízes e heap.
- Passo 3: marcação/liberação.
- Passo 4: caso limite (ciclo, vazamento lógico, conservadorismo).
- Passo 5: síntese.

## Visual de tópico

Um tópico deve ter pelo menos um visual estrutural quando houver relações ou estado.

Bons visuais:

- tabela de regras;
- árvore de herança;
- stack frame;
- heap com roots;
- CFG;
- proof tree;
- timeline de avaliação;
- pipeline.

## `statement` de tópico

Use uma frase objetivo:

```js
statement: "Entenda por que a análise de fluxo de dados precisa ser conservadora e como isso afeta a propagação de constantes."
```

Não use enunciado de prova em tópico conceitual.

## Relação com questões

Ao criar tópico para apoiar questões:

- inclua “como reconhecer em exercício” no final;
- use exemplos com a mesma notação das listas;
- evite introduzir notação nova se o projeto já usa outra;
- inclua tags compatíveis para busca e links relacionados.

## Checklist

- [ ] O tópico tem uma pergunta pedagógica central.
- [ ] A definição aparece cedo.
- [ ] Há exemplo mínimo.
- [ ] Há pelo menos uma armadilha/contraexemplo quando relevante.
- [ ] Há síntese final.
- [ ] O visual não é mero ornamento; ele carrega raciocínio.
