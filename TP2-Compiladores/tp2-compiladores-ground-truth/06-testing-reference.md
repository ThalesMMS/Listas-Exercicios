# PA2 — Testing against the reference lexer

## Commands

```
make lexer
./lexer test.cl > mine.out
/afs/ir/class/cs143/bin/lexer test.cl > ref.out   # path varies by school
diff -u ref.out mine.out
```

`./lexer` prints, for each token, a line with the line number, the token
name, and the lexeme (when it carries one). The **reference output is the
spec**. If `diff` is empty, you are done with that file.

`mycoolc file.cl` runs your lexer plus the **reference** later phases. Useful
as an integration smoke test, not as a substitute for `diff` on the lexer
dump.

## What graders look at

1. Exact token stream on hidden tests (including error strings).
2. Coverage of **your** `test.cl` — the assignment says good tests are hard
   and forgetting a case is the usual way to lose points.

## A minimal coverage checklist for `test.cl`

- every keyword, in mixed case (`ClAsS`)
- `true` / `tRuE` / `True` / `false` / `False`
- `TYPEID` vs `OBJECTID`, including `self` and `SELF_TYPE`
- `<-` `=>` `<=` vs `<` `-` `=`
- every single-char operator
- integers, including a very long digit string
- strings: empty, escapes `\n\t\b\f\\\"`, escaped newline, `\0` as digit
- string errors: NUL, unterminated, EOF, too long (>1024)
- `--` comments, including `--` at EOF without newline
- nested `(* (* *) *)`, `*)` unmatched, EOF in comment
- `(*` after `--` on the same line (must stay a line comment)
- invalid characters
- whitespace: space, tab, CR, FF, VT
- line-number checks around multi-line strings and comments

`test.cl` does **not** have to be a valid Cool program.

## Completeness

If any input has no matching rule, Flex misbehaves. The `.` → `ERROR` rule
plus explicit whitespace/comment/string states make the spec total.

## Submit hygiene

- no debug `printf`s (`The lexer should not print anything` as a *library*;
  the `lexer` driver prints tokens — your rules must not)
- README first lines: `user: sunet` (one per partner, separate lines)
- `make submit` after a dry-run 24h before the deadline (course policy)
