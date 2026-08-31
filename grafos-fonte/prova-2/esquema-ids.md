# Esquema de IDs — Prova 2

Alinhado ao contrato R1 (`Grafos-Provas/AUTHORING.md` no worktree `r1`):

```text
gp-<prova>-q<n>
```

- `<prova>`: slug estável, minúsculas e hífens.
- `<n>`: número da questão **nessa** prova, a partir de 1.
- Conceitos do guia: `gr-<slug>` (coleção `Guia-de-Grafos`). Tentativos abaixo; R1 ainda não publicou o conteúdo, só a tabela de slugs.

## Slugs de prova usados nesta fatia

| Slug `<prova>` | PDF | Audiência no cabeçalho |
| --- | --- | --- |
| `p2-22-01` | `tgc-cc-es-prova2-22-01.pdf` | Ciência da Comp. / Eng. de Software (um único PDF) |
| `p2-22-02` | `tgc-cc-prova2-22-02.pdf` | Ciência da Computação |
| `p2-23-01` | `tgc-cc-prova2-23-01.pdf` | Ciência da Computação |
| `p2-23-02` | `tgc-cc-prova2-23-02.pdf` | Ciência da Computação |

R1 reserva também `p2-22-01-es`. **Não** há PDF separado de ES nesta pasta de origem; o arquivo 2022/1 já cobre CC+ES. Não criar `gp-p2-22-01-es-*` até aparecer um original distinto.

Reservado por R1 e **não** usado aqui: `gp-r1-q1`, `gr-r1-fixture`.

## As 18 questões

| ID | Edição | Q | Família |
| --- | --- | ---: | --- |
| `gp-p2-22-01-q1` | 2022/1 | 1 | Kruskal / AGM |
| `gp-p2-22-01-q2` | 2022/1 | 2 | Floyd-Warshall |
| `gp-p2-22-01-q3` | 2022/1 | 3 | Fluxo máximo + corte mínimo |
| `gp-p2-22-01-q4` | 2022/1 | 4 | Atualização de AGM após remoção |
| `gp-p2-22-02-q1` | 2022/2 | 1 | Ciclos fundamentais / AGM |
| `gp-p2-22-02-q2` | 2022/2 | 2 | Bellman-Ford (pesos negativos) |
| `gp-p2-22-02-q3` | 2022/2 | 3 | Fluxo máximo + corte mínimo |
| `gp-p2-22-02-q4` | 2022/2 | 4 | Kahn, desempate lexicográfico |
| `gp-p2-22-02-q5` | 2022/2 | 5 | Caminhos disjuntos em arestas |
| `gp-p2-23-01-q1` | 2023/1 | 1 | Ciclos fundamentais / AGM |
| `gp-p2-23-01-q2` | 2023/1 | 2 | Bellman-Ford (pesos negativos) |
| `gp-p2-23-01-q3` | 2023/1 | 3 | Fluxo máximo + corte mínimo |
| `gp-p2-23-01-q4` | 2023/1 | 4 | Kahn, desempate lexicográfico |
| `gp-p2-23-01-q5` | 2023/1 | 5 | Caminhos disjuntos em arestas |
| `gp-p2-23-02-q1` | 2023/2 | 1 | Modelagem rodovias → AGM |
| `gp-p2-23-02-q2` | 2023/2 | 2 | Caminhos mínimos com negativos |
| `gp-p2-23-02-q3` | 2023/2 | 3 | Oferta limitada / fluxo ou emparelhamento |
| `gp-p2-23-02-q4` | 2023/2 | 4 | Serialização → ordenação topológica |

Proveniência sugerida para R14:

```js
provenance: {
  kind: "prova",
  sourceId: "p2-22-01-q1",
  label: "2ª avaliação 2022/1 · Q1",
  exam: "p2-22-01",
  item: "q1"
}
```

Nunca expor paths (`grafos-fonte/`, `/Volumes/`, `I:/Grafos`) na UI.

## Conceitos `gr-*` (tentativos)

Mapeamento para slugs **já listados** em R1, mais propostas estáveis quando o tópico não tem ID próprio.

| ID R1 (tabela) | Uso nesta fatia |
| --- | --- |
| `gr-agm` | Kruskal, AGM, ciclos fundamentais, atualização, rodovias |
| `gr-arvores` | Ciclo fundamental relativamente à AGM |
| `gr-caminho-minimo` | Enunciados “caminhos mínimos a partir de s / 1” |
| `gr-bellman-ford` | G2 2022/2 e 2023/1; matriz 2023/2 Q2 |
| `gr-floyd-warshall` | 2022/1 Q2 |
| `gr-fluxo-maximo` | Redes s-t; redução de caminhos disjuntos; Rango Bom |
| `gr-edmonds-karp-dinic` | Método passo a passo de fluxo (BFS / caminhos aumentantes) |
| `gr-ordenacao-topologica` | Kahn 2022/2 e 2023/1; serialização 2023/2 Q4 |
| `gr-emparelhamento` | Rango Bom (alternativa bipartida à rede de fluxo) |
| `gr-modelagem` | Rodovias, Rango Bom, serialização, caminhos disjuntos |
| `gr-transporte` | Leitura alternativa do Rango Bom como transporte oferta/demanda |

Propostas **tentativas** (não estão na tabela R1; R4/guia deve aceitar ou fundir):

| ID proposto | Motivo |
| --- | --- |
| `gr-kruskal` | Método pedido nominalmente em 2022/1 Q1 |
| `gr-ciclos-fundamentais` | 2022/2 Q1 e 2023/1 Q1 |
| `gr-corte-minimo` | Pedido explícito nas questões de fluxo |
| `gr-caminhos-disjuntos` | 2022/2 Q5 e 2023/1 Q5 (Menger / fluxo unitário) |
| `gr-kahn` | Desempate lexicográfico exigido no enunciado |
| `gr-dijkstra` | Contraste: **não** aplicar quando há peso negativo |
| `gr-ford-fulkerson` | Rede residual e caminho aumentante (aulas da disciplina) |
| `gr-agm-atualizacao` | 2022/1 Q4, O(m) a partir da AGM anterior |

Nenhum `gp-*` entra no guia; nenhum `gr-*` entra em `Grafos-Provas` como id de questão.
