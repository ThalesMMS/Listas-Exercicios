# PA1 — Push / display / evaluate

## Push

| Input line | New top | Rest of stack |
|---|---|---|
| digits `N` | `N` | unchanged |
| `+` | `+` | unchanged |
| `s` | `s` | unchanged |

Nothing is computed. The stack just grows.

## Display (`d`)

Walk from the top to the bottom. For each item, print its textual form and a
newline:

- integer `3` → `3`
- command `+` → `+`
- command `s` → `s`

`d` does not consume the stack.

## Evaluate (`e`)

Decode **only the current top**:

### Case `+`

```
pop +
x ← pop     -- first popped = was just under +
y ← pop     -- second popped
push (x + y)
```

In the official sample the second `e` sees `[+, 2, 1]`, so `x=2`, `y=1`,
result `3`. The handout guarantees two integers are present.

### Case `s`

```
pop s
a ← pop
b ← pop
push a
push b
```

After `pop s` on `[s, 2, +, 1]`, the remaining stack is `[2, +, 1]`.
Swap yields `[+, 2, 1]`. Items need not be integers.

### Case integer or empty

No-op. This is required: a lone `e` on `[3]` must keep `[3]`.

## Exit (`x`)

Stop reading commands. Return from `main`. The Cool runtime prints
`COOL program successfully executed`. Calling `Object.abort()` is wrong.

## Official sample, step by step

```
cmd   stack after (top … bottom)     output
1     [1]
+     [+, 1]
2     [2, +, 1]
s     [s, 2, +, 1]
d     [s, 2, +, 1]                   s\n2\n+\n1\n
e     [+, 2, 1]
e     [3]
d     [3]                            3\n
x     (halt)
```
