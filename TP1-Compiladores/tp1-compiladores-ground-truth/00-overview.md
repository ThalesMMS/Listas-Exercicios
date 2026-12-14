# PA1 — Cool stack-machine interpreter: Overview

> **What PA1 does:** write a Cool program (`stack.cl`) that interprets a tiny
> stack language. The official Cool compiler (`coolc`) compiles your source
> together with `atoi.cl`; SPIM runs the resulting `stack.s` with the course
> trap handler.

This assignment is **not** a compiler phase. It is the first contact with Cool
and with the same runtime (SPIM + `trap.handler`) used later in PA5/TP5.

## Delivered files (Stanford/CS143-style PA1)

| File | Role |
|---|---|
| `stack.cl` | student program (the only file you really write) |
| `atoi.cl` | course example: class `A2I` (string ↔ int). Read-only symlink in many kits |
| `stack.test` | sample command stream used by `make test` |
| `README` | design write-up + course questions |
| `Makefile` | `compile` → `coolc stack.cl atoi.cl`; `test` → `spim -file stack.s < stack.test` |

The skeleton `stack.cl` typically prints `Nothing implemented` from `Main.main`.

## The language (official semantics)

Commands arrive **one per line**. Prompt with `>`. No error checking is required:
inputs are valid and the stack always has enough/typed arguments.

| Command | Immediate effect |
|---|---|
| unsigned integer | **push** that integer |
| `+` | **push** the command `+` (do **not** add yet) |
| `s` | **push** the command `s` (do **not** swap yet) |
| `d` | **display** the stack, top to bottom, one item per line |
| `e` | **evaluate** the current top (see below) |
| `x` | **exit** the interpreter gracefully — do **not** call `abort()` |

`e` depends on the top:

- top is `+`: pop `+`, pop the next two integers, push their sum
- top is `s`: pop `s`, swap the next two items
- top is an integer, or the stack is empty: leave the stack unchanged

Integers in this language are **unsigned**. You may use `A2I` from `atoi.cl`.

## Official sample

```
% coolc stack.cl atoi.cl
% spim -file stack.s
>1
>+
>2
>s
>d
s
2
+
1
>e
>e
>d
3
>x
COOL program successfully executed
```

Trace of the stack (top first):

```
1            → [1]
+            → [+, 1]
2            → [2, +, 1]
s            → [s, 2, +, 1]
d            prints s / 2 / + / 1
e            swap 2 and +     → [+, 2, 1]
e            2 + 1            → [3]
d            prints 3
x            return from main
```

## Design hint from the handout

Prefer an object-oriented solution: a class `StackCommand` with subclasses per
command (`eval`, `display`, …). Cool has no arrays; a cons-list is the usual
stack representation.

## How this session maps

- `01` — machine model (push vs evaluate)
- `02` — Cool `IO` / `Main` skeleton
- `03` — `+` / `s` / `d` / `e` / `x` in detail
- `04` — `atoi.cl` and `stack.cl` patterns
- `05` — common bugs
- `06` — `coolc` + SPIM workflow
- `07` — exam Q&A
