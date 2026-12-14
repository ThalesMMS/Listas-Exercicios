# Questão 2 — Heap e contagem de referências

## Leitura adotada para o diagrama

Pela leitura das setas da foto, considerei o estado inicial da heap como:

```mermaid
flowchart LR
    root --> A
    A --> B
    A --> E
    B --> C
    C --> B
    D --> E
    D --> F
    F --> D
    free[free]
```

Ou seja:

- `root -> A`;
- `A.ptrParaB -> B`;
- `A` também possui um ponteiro para `E`;
- `B -> C`;
- `C.ptrParaB -> B`;
- `D -> E`;
- `D -> F`;
- `F -> D`.

Com essa leitura, as contagens iniciais de referência são:

| Objeto | Referências recebidas | Contagem inicial |
|---|---:|---:|
| `A` | `root` | 1 |
| `B` | `A`, `C` | 2 |
| `C` | `B` | 1 |
| `D` | `F` | 1 |
| `E` | `A`, `D` | 2 |
| `F` | `D` | 1 |

## Atribuição 1

```text
C.ptrParaB = D
```

Antes da atribuição, `C.ptrParaB` apontava para `B`. Depois, passa a apontar para `D`.

Consequências nas contagens:

```text
B: 2 -> 1
D: 1 -> 2
```

Estado parcial:

```mermaid
flowchart LR
    root --> A
    A --> B
    A --> E
    B --> C
    C --> D
    D --> E
    D --> F
    F --> D
    free[free]
```

## Atribuição 2

```text
A.ptrParaB = NULL
```

Essa atribuição remove a referência de `A` para `B`.

Consequência imediata:

```text
B: 1 -> 0
```

Como a contagem de `B` chega a zero, `B` é liberado. Ao liberar `B`, também se remove sua referência para `C`:

```text
C: 1 -> 0
```

Então `C` também é liberado. Como, após a primeira atribuição, `C` estava apontando para `D`, ao liberar `C` a contagem de `D` é decrementada:

```text
D: 2 -> 1
```

## Heap final

Objetos ainda alocados:

```mermaid
flowchart LR
    root --> A
    A --> E
    D --> E
    D --> F
    F --> D
```

Objetos liberados:

```text
B e C
```

Uma forma válida de representar a lista livre é:

```text
free -> B -> C -> free_antigo
```

A ordem `B -> C` pode aparecer invertida em implementações que inserem cada bloco liberado no início da lista livre durante a recursão. O essencial é que `B` e `C` ficam livres.

## Contagens finais

| Objeto | Estado final | Referências recebidas | Contagem final |
|---|---|---:|---:|
| `A` | alocado | `root` | 1 |
| `B` | livre | nenhuma | 0 |
| `C` | livre | nenhuma | 0 |
| `D` | alocado | `F` | 1 |
| `E` | alocado | `A`, `D` | 2 |
| `F` | alocado | `D` | 1 |

Portanto, a heap final mantém `A`, `D`, `E` e `F` alocados, e coloca `B` e `C` na lista de áreas livres.
