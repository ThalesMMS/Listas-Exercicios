# PA2 — Strings and escapes

Cool Manual §10.2 + PA write-up §4.3.

## Shape

A string is `" … "`. The token is `STR_CONST`; the semantic value is the
**interpreted** contents (escapes already resolved), interned in
`stringtable`.

`MAX_STR_CONST` in the skeleton is **1025**: at most **1024** characters of
payload plus a terminating NUL in `string_buf`. Longer →
`ERROR` / `"String constant too long"`.

## Escapes (Manual)

`\c` denotes the character `c`, except:

| Source | Meaning |
|---|---|
| `\b` | backspace |
| `\t` | tab |
| `\n` | newline (one character) |
| `\f` | form feed |
| `\\` | backslash |
| `\"` | quote (does not end the string) |
| `\<newline>` | escaped newline: string continues; counts as a newline in the value (`\n`) and increments `curr_lineno` |
| `\0` | the **digit** zero (ASCII 48), **not** NUL |
| `\x` for any other `x` | the character `x` itself |

PA example: the eight source characters `"ab\ncd"` become the five-character
value `a b <NL> c d`.

## Forbidden contents

| Situation | Error string | Resume at |
|---|---|---|
| literal NUL (`\0` byte, not the escape `\0`) | `String contains null character` | after the closing `"` (or next line if an unescaped newline comes first) |
| unescaped newline | `Unterminated string constant` | beginning of the next line |
| EOF before `"` | `EOF in string constant` | (end of file) |
| length > 1024 | `String constant too long` | after the closing `"` (or next line if unescaped newline) |

Report **only the first** string error, then skip to the end of the string
as defined by the PA write-up:

1. the beginning of the next line, if an unescaped newline occurs; or
2. after the closing `"` otherwise.

A dedicated `STRING_ERR` start condition that eats until `"` or unescaped
`\n` implements this without emitting a second `ERROR`.

## `curr_lineno`

Multi-line strings (via escaped newlines) report the line of the **closing**
quote / of the error token — i.e. where the token ends.

## Not errors

- empty string `""` → `STR_CONST` with empty lexeme
- `\"` inside the quotes
- very long *integer* literals (different token; no length check)

## Null vs `\0`

```
"a\0b"     → STR_CONST  with characters a, '0', b
"a<NUL>b"  → ERROR "String contains null character"
```
