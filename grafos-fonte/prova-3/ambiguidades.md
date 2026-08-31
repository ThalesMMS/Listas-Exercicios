# Ambiguidade, hipóteses e ilegibilidade

Nada abaixo foi preenchido em silêncio no gabarito. Itens **bloqueiam só a questão afetada** (ou o subitem).

## Sem ilegibilidade de OCR

Nas 7 páginas, texto, números e rótulos de vértices estão nítidos a 200 dpi. O único desalinhamento grave é o `pdftotext` da tabela de horários (22-01 p. 2); a transcrição usou o PNG.

## Hipóteses globais de desenho

1. Grafos extraídos como JPEG: listas de adjacência conferidas visualmente no bitmap, não no vetor (não há vetor). Erro residual: aresta muito clara omitida. Mitigação: três descrições independentes + mão de graus.
2. 23-01 Q1 e 23-02 Q1: mesmo arquivo de imagem (MD5 idêntico). Tratadas como o mesmo grafo.

## Por questão

### `gp-p3-22-01-q1`

Sem ambiguidade: Kahn tem fila unitária em todo passo.

### `gp-p3-22-01-q2`

O C3 {3,4,6} é o único ciclo. Blossom único.

### `gp-p3-22-01-q3`

Graus 4, 4, 14 dependem de qual face é a externa no desenho do PDF. O **número** de faces (3) é invariante por Euler. Se um revisor contar “só faces internas”, obterá 2 — isso contradiz a definição da aula (face externa conta).

### `gp-p3-22-01-q4`

Tabela conferida no PNG. χ=2 é único; a partição em dois slots não é a única 2-coloração a menos de trocar as cores.

### `gp-p3-22-02-q1`

Edmonds pode achar o aumentante **sem** contrair o C5. O enunciado mesmo assim pede blossom. Não é contraditório: o C5 é M-botão válido. Emparelhamento final (perfeito) é único a menos de… na verdade o perfeito nesta figura é único: as quatro arestas {{2,3},{1,4},{7,8},{5,6}}.

### `gp-p3-22-02-q2`

Atribuição ótima única.

### `gp-p3-22-02-q3`

Euler dá f=4 para qualquer grafo **conexo** com n=4, m=6 (plano). Hipótese **conexo** não está no enunciado; um grafo planar desconexo com esses n,m teria f ≠ 4. **Bloqueio parcial:** a resposta 4 assume conexidade (leitura usual em prova + “um grafo planar com…” no singular). Simplicidade (K4) só é necessária se pedissem graus das faces — não pedem.

### `gp-p3-22-02-q4` — mapa sem rótulos

O dual exige identificar 27 regiões. O PNG não nomeia estados. A cadeia χ=4 usa adjacências **padrão** da cartografia brasileira correspondente ao desenho (C5 MT–TO–BA–MG–MS ao redor de GO).

**O que não foi inventado:** não se atribuiu cor a cada estado no gabarito (o enunciado pede o número mínimo e o dual, não uma 4-coloração pintada).

**Risco:** se o mapa omitir o DF como região distinta, o C5 de GO permanece e χ continua 4. Fronteira DF–MG é irrelevante para esse C5.

**Não bloqueia** a resposta 4, mas a construção explícita dos 27 vértices fica como trabalho de autoria (issue #16), não como lacuna do número χ.

### `gp-p3-22-02-q5`

Não há grafo no PDF. O exemplo do gabarito é **autoral** e está marcado. Qualquer algoritmo correto de clique *maximal* (não máximo) atende. Não há “a” resposta numérica.

### `gp-p3-23-01-q1` / `gp-p3-23-02-q1`

Vários M máximos de tamanho 3. A cadeia a partir de M=∅ não é única. Cardinalidade 3 + Berge é o invariante.

### `gp-p3-23-01-q2`

**Três ótimos de custo 254.** Não-unicidade documentada; não é ilegibilidade. Dummy: duas colunas de zero (slides). Dummy com outro sentinela (∞ / M grande) mudaria o método; o curso pede zeros.

### `gp-p3-23-01-q3`

Hipótese n ≥ 3 segue de simples + m > 1. Sem bloqueio.

### `gp-p3-23-01-q4`

χ=2 único (bipartido com arestas).

### `gp-p3-23-02-q2`

Ótimo único, custo 90.

### `gp-p3-23-02-q3`

Euler = 2 exige **conexo**. Enunciado não diz “conexo”. **Hipótese explícita** no gabarito. Se c componentes, f = 80 − 32 + 1 + c = 49 + c. A resposta 50 é para c=1. Bloqueio só se a banca exigir a fórmula com c; na prática de prova, 50.

Também se assume embedding plano sem loops (grafo simples 5-regular).

### `gp-p3-23-02-q4`

Alocação ótima única (custos reduzidos estritamente positivos fora da base). O **caminho** noroeste → ótimo não é único (ordem dos ciclos). Custo 11560 é o invariante. Método da aula: noroeste + ĉ_ij.

### `gp-p3-23-02-q5`

Muitos maximais/minimais. Não há vértice **h** no desenho (buraco na sequência a–i). Não completar h. Respostas de “máximo/mínimo” também são maximais/minimais, mas o contrário é falso — o gabarito inclui contraexemplos.

## O que não foi completado

- Nomes dos estados no mapa (não estão no PDF).
- Grafo exemplo de 22-02 Q5 (não está no PDF).
- Qual dos três escalações de natação o Húngaro “escolhe” sem regra de desempate da banca.
- Qual matching máximo de Berge a banca prefere.
- Conexidade em 22-02 Q3 e 23-02 Q3 (hipóteses marcadas).
