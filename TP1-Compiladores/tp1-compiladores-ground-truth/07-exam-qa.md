# PA1 — Exam / defence prompts

## Conceptual

**Q. What does PA1 implement?**
A program in Cool that interprets a stack language. It is not a compiler phase.

**Q. Which commands push, which execute?**
Push: unsigned integer, `+`, `s`. Execute now: `d`, `e`, `x`.

**Q. Semantics of `e`?**
If top is `+`, pop it and the next two integers, push the sum.
If top is `s`, pop it and swap the next two items.
If top is an integer or the stack is empty, do nothing.

**Q. How does the program start and end?**
Start: `(new Main).main()`. End: return from `main` on `x`, never `abort()`.

**Q. Why `atoi.cl`?**
`in_string` yields a `String`. `A2I.a2i` / `i2a` convert to/from `Int`.

## Trace (must be automatic)

Input `1 + 2 s d e e d x` (one command per line).

After `s`: `[s, 2, +, 1]`.
`d` prints `s` / `2` / `+` / `1`.
First `e`: `[+, 2, 1]`.
Second `e`: `[3]`.
Second `d` prints `3`.

## Implementation prompts

- Represent the stack as a cons-list or as `StackCommand` objects.
- Prompt is `>`.
- Compile `stack.cl` **and** `atoi.cl`.
- `d` is a walk from the top; it does not pop.

## Checklist before hand-in

- [ ] `>` printed before every `in_string`
- [ ] `+`/`s` are pushed, not executed
- [ ] `d` order matches the official sample
- [ ] `e` no-op on integer / empty
- [ ] `x` does not `abort()`
- [ ] no debug output
- [ ] `make test` matches the reference transcript
- [ ] README answers the course questions
