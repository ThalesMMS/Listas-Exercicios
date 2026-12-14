# Questão 4 — Vivacidade, RIG e alocação de registradores

Código intermediário:

```text
1   a := b + d
2   b := a + d
3   d := a - b
4   c := d + d
5   if c > 100:
6       c := c + d
7   else:
8       d := 1
9   e := d - c
10  f := e - c
```

Condições dadas:

```text
b e d são entradas do código.
f é o único valor vivo na saída.
```

---

## (a) Grafo de controle de fluxo e variáveis vivas

### Grafo de controle de fluxo

```mermaid
flowchart TD
    n1["1: a := b + d"] --> n2["2: b := a + d"]
    n2 --> n3["3: d := a - b"]
    n3 --> n4["4: c := d + d"]
    n4 --> n5{"5: if c > 100"}
    n5 -->|then| n6["6: c := c + d"]
    n5 -->|else| n8["8: d := 1"]
    n6 --> n9["9: e := d - c"]
    n8 --> n9
    n9 --> n10["10: f := e - c"]
    n10 --> out["saída: f vivo"]
```

### Conjuntos `USE` e `DEF`

| Linha | Instrução | `USE` | `DEF` |
|---:|---|---|---|
| 1 | `a := b + d` | `{b, d}` | `{a}` |
| 2 | `b := a + d` | `{a, d}` | `{b}` |
| 3 | `d := a - b` | `{a, b}` | `{d}` |
| 4 | `c := d + d` | `{d}` | `{c}` |
| 5 | `if c > 100` | `{c}` | `{}` |
| 6 | `c := c + d` | `{c, d}` | `{c}` |
| 8 | `d := 1` | `{}` | `{d}` |
| 9 | `e := d - c` | `{d, c}` | `{e}` |
| 10 | `f := e - c` | `{e, c}` | `{f}` |

### Equações usadas

```text
IN[n]  = USE[n] ∪ (OUT[n] - DEF[n])
OUT[n] = união dos IN dos sucessores de n
```

Como `f` é vivo na saída:

```text
OUT[10] = {f}
```

### Tabela de vivacidade

| Linha | Instrução | `IN` — vivos antes | `OUT` — vivos depois |
|---:|---|---|---|
| 1 | `a := b + d` | `{b, d}` | `{a, d}` |
| 2 | `b := a + d` | `{a, d}` | `{a, b}` |
| 3 | `d := a - b` | `{a, b}` | `{d}` |
| 4 | `c := d + d` | `{d}` | `{c, d}` |
| 5 | `if c > 100` | `{c, d}` | `{c, d}` |
| 6 | `c := c + d` | `{c, d}` | `{c, d}` |
| 8 | `d := 1` | `{c}` | `{c, d}` |
| 9 | `e := d - c` | `{c, d}` | `{c, e}` |
| 10 | `f := e - c` | `{c, e}` | `{f}` |

---

## (b) Grafo de interferência de registradores — RIG

Dois temporários interferem quando estão vivos simultaneamente em algum ponto do programa.

Conjuntos vivos relevantes:

```text
{b, d}
{a, d}
{a, b}
{c, d}
{c, e}
```

Logo, as arestas do RIG são:

```text
(a, b)
(a, d)
(b, d)
(c, d)
(c, e)
```

O temporário `f` não interfere com nenhum outro temporário, pois somente `f` está vivo na saída.

```mermaid
graph LR
    a --- b
    a --- d
    b --- d
    c --- d
    c --- e
    f((f))
```

---

## (c) Menor número de registradores

O subgrafo formado por `{a, b, d}` é um triângulo:

```text
a -- b
b -- d
a -- d
```

Esse subgrafo é um `K3`, portanto exige pelo menos 3 cores, isto é, pelo menos 3 registradores.

Como o restante do grafo pode ser colorido usando essas mesmas 3 cores, o menor número de registradores é:

```text
3 registradores
```

---

## (d) Alocação válida usando coloração

Uma sequência válida de simplificação, com `k = 3`, é:

```text
f, e, c, a, b, d
```

Ao colorir na ordem inversa, uma alocação válida é:

| Temporário | Registrador |
|---|---|
| `d` | `R1` |
| `b` | `R2` |
| `a` | `R3` |
| `c` | `R2` |
| `e` | `R1` |
| `f` | `R1` |

Verificação das arestas:

| Aresta | Registradores | Válido? |
|---|---|---|
| `(a, b)` | `R3` e `R2` | sim |
| `(a, d)` | `R3` e `R1` | sim |
| `(b, d)` | `R2` e `R1` | sim |
| `(c, d)` | `R2` e `R1` | sim |
| `(c, e)` | `R2` e `R1` | sim |

Portanto, o mapeamento final pode ser:

```text
a -> R3
b -> R2
c -> R2
d -> R1
e -> R1
f -> R1
```
