# Questão 3 — Máquina de pilha sem Frame Pointer

## Resposta direta

As lacunas, na ordem em que aparecem no assembly, são:

```asm
16($sp)
4($sp)
12($sp)
4($sp)
4($sp)
8($sp)
4($sp)
4($sp)
```

## Assembly preenchido

```asm
Main.f:
    addiu $sp $sp -8
    sw    $s0 8($sp)
    sw    $ra 4($sp)

    lw    $a0 int_const1
    sw    $a0 ($sp)
    addiu $sp $sp -4

    lw    $a0 16($sp)

    lw    $t0 ($a0)        # get type tag
    sw    $a0 ($sp)
    addiu $sp $sp -4

    # branch if not Int type
    bne   $t0 INT_TAG label0

    lw    $a0 int_const1
    sw    $a0 ($sp)
    addiu $sp $sp -4

    lw    $a0 4($sp)

    sw    $a0 ($sp)
    addiu $sp $sp -4

    lw    $a0 12($sp)

    lw    $t0 4($sp)

    add($a0, $t0)
    addiu $sp $sp 4
    addiu $sp $sp 4

    b label2

label0:
    # branch if not String type
    bne   $t0 STR_TAG label1

    lw    $a0 str_const0

    sw    $a0 4($sp)

    lw    $a0 int_const1
    sw    $a0 ($sp)
    addiu $sp $sp -4

    lw    $a0 8($sp)

    jal   String.length

    lw    $t0 4($sp)

    add($a0, $t0)
    addiu $sp $sp 4

    b label2

label1:
    jal case_abort

label2:
    addiu $sp $sp 4

    lw    $t0 4($sp)

    add($a0, $t0)
    addiu $sp $sp 4

    lw    $ra 4($sp)
    lw    $s0 8($sp)
    addiu $sp $sp 8
```

## Justificativa dos offsets

A máquina de pilha usada no enunciado empilha um valor assim:

```asm
sw    $a0 ($sp)
addiu $sp $sp -4
```

Depois desse par de instruções, o último valor empilhado passa a estar em `4($sp)`.

Use `S` como o valor de `$sp` na entrada de `Main.f`, antes do prólogo.

### Após o prólogo e o empilhamento do `1` externo

O código:

```asm
addiu $sp $sp -8
sw    $s0 8($sp)
sw    $ra 4($sp)

lw    $a0 int_const1
sw    $a0 ($sp)
addiu $sp $sp -4
```

faz `$sp = S - 12`.

Nesse ponto:

| Valor | Offset em relação ao `$sp` atual |
|---|---:|
| `1` externo, da expressão `1 + case ...` | `4($sp)` |
| `$ra` salvo | `8($sp)` |
| `$s0` salvo | `12($sp)` |
| parâmetro `x` | `16($sp)` |

Por isso a primeira lacuna é:

```asm
lw $a0 16($sp)
```

### Após empilhar o objeto do `case`

Depois de carregar `x`, o código empilha o objeto testado no `case`:

```asm
sw    $a0 ($sp)
addiu $sp $sp -4
```

Agora o objeto do `case`, que será tratado como `i` ou `s`, está em:

```asm
4($sp)
```

### Ramo `Int`

No ramo:

```cool
i: Int => let y: Int <- 1 in y + i
```

primeiro se empilha o valor de `y`, isto é, `1`. Nesse momento:

| Valor | Offset |
|---|---:|
| `y` | `4($sp)` |
| objeto do `case`, isto é, `i` | `8($sp)` |

Para calcular `y + i`, a estratégia é:

1. carregar `y`;
2. empilhar `y` como primeiro operando;
3. carregar `i`;
4. carregar o primeiro operando em `$t0`;
5. chamar `add($a0, $t0)`.

Após empilhar `y` como primeiro operando, os offsets passam a ser:

| Valor | Offset |
|---|---:|
| primeiro operando `y` | `4($sp)` |
| variável local `y` | `8($sp)` |
| objeto do `case`, isto é, `i` | `12($sp)` |

Daí vêm as lacunas do ramo `Int`:

```asm
lw $a0 4($sp)     # carrega y
lw $a0 12($sp)    # carrega i
lw $t0 4($sp)     # carrega o primeiro operando, y
```

### Ramo `String`

No ramo:

```cool
s: String => {
    s <- "hello";
    1 + s.length()
}
```

no início do ramo, o objeto do `case`, isto é, `s`, está em:

```asm
4($sp)
```

Por isso a atribuição `s <- "hello"` usa:

```asm
sw $a0 4($sp)
```

Depois, para calcular `1 + s.length()`, o `1` é empilhado. Com isso:

| Valor | Offset |
|---|---:|
| primeiro operando `1` | `4($sp)` |
| `s` | `8($sp)` |

Assim:

```asm
lw $a0 8($sp)     # carrega s antes de chamar String.length
lw $t0 4($sp)     # carrega o primeiro operando, 1
```

### Soma externa

Em `label2`, o resultado do `case` já está em `$a0`. A instrução:

```asm
addiu $sp $sp 4
```

remove da pilha o objeto do `case`. Nesse momento o `1` externo volta a estar em:

```asm
4($sp)
```

Logo, a última lacuna é:

```asm
lw $t0 4($sp)
```
