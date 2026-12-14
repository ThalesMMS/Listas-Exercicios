# PA2 — Exam / defence prompts

## Conceptual

**Q. What does the lexer return?**
An integer token code. Extra payload goes in `cool_yylval`. Errors are the
token `ERROR`, not printed messages.

**Q. How does Flex resolve conflicts?**
Longest match; then first rule in the file. That is why keywords precede
identifiers and `<=` precedes `<`.

**Q. `True` vs `tRuE`?**
`True` → `TYPEID`. `tRuE` → `BOOL_CONST` (true). First letter decides.

**Q. `self` and `SELF_TYPE`?**
Ordinary `OBJECTID` and `TYPEID`. Not keywords.

**Q. Integer too big?**
Still `INT_CONST`. Intern the full lexeme. (PA write-up overrides the
stricter sentence some editions of the Manual have.)

## Error strings (must be exact)

- `Unmatched *)`
- `EOF in comment`
- `EOF in string constant`
- `Unterminated string constant`
- `String contains null character`
- `String constant too long`
- invalid char → the character itself

## String drills

- `"ab\ncd"` → 5 characters, middle is newline
- `"a\0b"` → `a`, `0`, `b` (no error)
- `"hi` + newline → `ERROR` “Unterminated string constant”, resume next line
- `"(*"` inside quotes is a string, not a comment

## Comment drills

- `(* (* x *) y *)` → no tokens
- `*)` at top level → `ERROR` “Unmatched *)”
- `-- (*` + EOF → line comment, no error
- `(*` + EOF → `ERROR` “EOF in comment”

## Checklist

- [ ] keywords before identifier rules
- [ ] `BOOL_CONST` for `true`/`false` only when first letter is lower
- [ ] `ASSIGN` / `DARROW` / `LE` as 2-char tokens
- [ ] nested comment depth + unmatched `*)`
- [ ] string escapes + one-error recovery
- [ ] `curr_lineno` on every newline, token line = last line
- [ ] `BEGIN(INITIAL)` on every EOF/error exit
- [ ] `diff` vs reference lexer is empty
- [ ] `test.cl` covers the checklist in `06`
