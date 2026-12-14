# Questão 5 — Sequência de eliminações para coloração com k = 3

## Grafo considerado

Pela figura, o RIG possui os vértices:

```text
a, b, c, d, e, f
```

E as arestas:

```text
(a, f)
(a, b)
(a, c)
(f, b)
(f, e)
(f, d)
(b, c)
(c, e)
(c, d)
```

Representação do grafo:

```mermaid
graph LR
    a --- f
    a --- b
    a --- c
    f --- b
    f --- e
    f --- d
    b --- c
    c --- e
    c --- d
```

## Graus iniciais

| Vértice | Vizinhos | Grau inicial |
|---|---|---:|
| `a` | `f, b, c` | 3 |
| `b` | `a, f, c` | 3 |
| `c` | `a, b, e, d` | 4 |
| `d` | `f, c` | 2 |
| `e` | `f, c` | 2 |
| `f` | `a, b, e, d` | 4 |

Como `k = 3`, a etapa de simplificação pode eliminar qualquer vértice com grau estritamente menor que 3.

## Sequência de eliminações válida

Uma sequência válida é:

```text
d, e, c, a, b, f
```

## Verificação passo a passo

### 1. Eliminar `d`

No grafo inicial:

```text
grau(d) = 2 < 3
```

Então `d` pode ser eliminado.

### 2. Eliminar `e`

Após remover `d`, o vértice `e` continua com grau 2:

```text
grau(e) = 2 < 3
```

Então `e` pode ser eliminado.

### 3. Eliminar `c`

Após remover `d` e `e`, o vértice `c` perde as arestas com `d` e `e`.

Restam apenas as arestas:

```text
(c, a)
(c, b)
```

Logo:

```text
grau(c) = 2 < 3
```

Então `c` pode ser eliminado.

### 4. Eliminar `a`

Após remover `d`, `e` e `c`, resta o triângulo:

```text
a -- b
b -- f
a -- f
```

Nesse subgrafo:

```text
grau(a) = 2 < 3
```

Então `a` pode ser eliminado.

### 5. Eliminar `b`

Depois de remover `a`, resta apenas a aresta:

```text
b -- f
```

Portanto:

```text
grau(b) = 1 < 3
```

Então `b` pode ser eliminado.

### 6. Eliminar `f`

Por fim, `f` fica isolado:

```text
grau(f) = 0 < 3
```

Então `f` pode ser eliminado.

## Resultado

A sequência de eliminação:

```text
d, e, c, a, b, f
```

é válida para a primeira etapa da estratégia de alocação de registradores por coloração com `k = 3`.

Não há necessidade de escolher spill nessa sequência, porque em todos os passos foi possível remover um vértice com grau menor que `k`.
