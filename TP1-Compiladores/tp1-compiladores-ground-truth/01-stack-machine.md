# PA1 — Stack-machine model

## Two families of commands

The language looks like a calculator, but it is a **delayed** stack machine:

1. **Data commands** only push a value: integers, `+`, `s`.
2. **Control commands** act immediately: `d` (I/O), `e` (evaluate top), `x` (exit).

This is the single invariant that prevents the most common wrong implementation
(“when I see `+`, I add”). The official sample is designed to expose that:
`+` sits *under* `2` and `s` until `e` runs.

## Stack discipline

- The stack is a LIFO of **items**, not of integers only. After `1` `+` `2` `s`
  the four items are `s`, `2`, `+`, `1`.
- `d` is a *view*: it does not pop. Print from the top downward.
- `e` is the only command that *rewrites* the stack according to the top item.
- Empty stack + `e` is a no-op (the handout says so). Empty stack + `d` prints
  nothing (no extra header).

## Why `+` and `s` are data

The language is a tiny bytecode:

- pushing `+` is like assembling an ADD instruction onto a tape
- `e` is the CPU that decodes the top instruction

That also explains `s` on non-integers: after the first `e` of the sample, the
stack is `[+, 2, 1]`. Swap is allowed to operate on *items*, and the following
`e` then sees `+` on top.

## Display order

`d` of `[s, 2, +, 1]` (top = `s`) prints:

```
s
2
+
1
```

If a solution prints the list in construction order (bottom first), it fails
`stack.test` even if `e` is correct.

## What you do **not** implement

- error checking (wrong arity, non-integer under `+`, unknown command)
- signed input integers (handout: unsigned)
- extra prompts, banners, or `abort()` on `x`
