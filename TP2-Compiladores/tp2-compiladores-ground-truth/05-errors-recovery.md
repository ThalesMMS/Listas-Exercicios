# PA2 — ERROR tokens and recovery

The lexer never prints. It returns `ERROR` and puts a C string in
`cool_yylval.error_msg`.

## Catalogue (exact strings)

| Trigger | `error_msg` | Resume |
|---|---|---|
| character that cannot start a token | that character (length 1) | next character |
| `*)` in `INITIAL` | `Unmatched *)` | after those two characters |
| EOF in `(* *)` | `EOF in comment` | `BEGIN(INITIAL)` then EOF handling |
| EOF in `"…"` | `EOF in string constant` | `BEGIN(INITIAL)` |
| unescaped newline in string | `Unterminated string constant` | next line |
| NUL byte in string | `String contains null character` | skip to end of string, one ERROR |
| string length > 1024 | `String constant too long` | skip to end of string, one ERROR |

Do **not** invent messages (`"invalid token"`, `"EOF in a comment"`, extra
period). The reference lexer is an exact-match oracle.

## Invalid characters

Typical sink:

```
.   { cool_yylval.error_msg = yytext; return ERROR; }
```

Characters that *can* start a token (`"`, `(`, `-`, letters, digits, …)
must be caught by earlier rules. `` ` ``, `!`, `#`, `$`, `%`, `^`, `&`, `[`,
`]`, `|`, `?` etc. are one-character `ERROR`s.

`*` alone is the ASCII token `*`. Only the two-character sequence `*)`
outside a comment is special.

## One error per broken string

If a string is both too long *and* contains NUL, emit whichever you detect
**first**, then enter the skip state. Do not return two `ERROR`s for one
literal.

## What this phase must not check

- undeclared identifiers
- type errors
- unmatched `{` / `(`  (parser)
- integer overflow (PA write-up)
- whether `self` is used as a type (semantic)

## Robustness

No core dumps. Every `<<EOF>>` arm must `BEGIN(INITIAL)` before returning,
or Flex re-enters the EOF rule forever.

`curr_lineno` for an `ERROR` is the line where that error token ends.
