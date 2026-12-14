# PA1 — Common bugs

## Semantic bugs (wrong machine)

1. **Executing `+` / `s` immediately.** The sample is a trap: `+` is pushed,
   then buried under `2` and `s`. Solutions that add on seeing `+` never print
   `s / 2 / + / 1`.
2. **Displaying bottom-first.** Linked-list `push` prepends; if `d` walks the
   cons cells in the wrong narrative (“I built 1 then + …”) the order flips.
   Remember: *print order = top first*.
3. **`e` on integer pops it.** The handout: integer on top → stack unchanged.
4. **`e` on empty stack aborts.** Must be a no-op (`isvoid` / `isNil` guard).
5. **Swap of only one item.** Handout assumes arity is valid; still, defensive
   code should not `abort()` — but for grading, the sample always has two items.
6. **Calling `abort()` on `x`.** The transcript must end with
   `COOL program successfully executed`. `abort()` is a runtime error.
7. **Using `in_int()`.** `+` is not an integer; the program dies or skips cmds.
8. **Forgetting the `>` prompt**, or printing extra banners / spaces (`> `).

## Cool-language bugs

9. **Missing `else` / `fi` / `pool`.** Cool `if` is an expression and always
   has `else`.
10. **`=` for assignment.** Assignment is `<-`.
11. **Dispatch on `void`.** `tail` of empty stack, or forgotten `new`.
12. **Mutating a shared cons cell** instead of returning a new stack.
    Prefer a functional `push`/`pop` that returns the new `Stack`.
13. **`out_int` without a newline** (or `out_string` without `"\n"`) so `d`
    concatenates items on one line.
14. **Comparing commands with the wrong type** (Int vs String).

## Build / run bugs

15. Compiling only `stack.cl` (no `atoi.cl`).
16. Running `spim` on the wrong `.s`, or without feeding `stack.test`.
17. Leaving debug `out_string`s in the submitted program — they break the
    exact-output comparison.

## Exam-shaped traps

- “What does `e` do when the top is `2`?” → nothing.
- “After `1 + 2 s d`, what is printed?” → `s` `2` `+` `1`, each on its line.
- “Is `+` an operator or a stack item?” → a stack item, until `e`.
