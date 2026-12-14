# PA2 — Cool lexical analysis (Flex): Overview

> **What PA2 does:** write Flex rules in `cool.flex` so that `cool_yylex()`
> returns the next Cool token. The output of your lexer must **exactly match**
> the reference lexer. This is the first real compiler phase (Stanford CS143
> sometimes numbers it “Programming Assignment I” / directory PA2).

## Files you edit

| File | Role |
|---|---|
| `cool.flex` | Flex specification (rules + start conditions + helpers) |
| `test.cl` | your coverage tests (graded for how much of the lexer they exercise) |
| `README` | SUNet IDs + notes; strip the skeleton instructions before submit |

Do **not** copy private versions of support files (`cool-parse.h`, string
tables, …). The Makefile wires them as symlinks.

## Contract with the rest of the compiler

Each call to `cool_yylex()`:

1. returns an **integer token code** from `cool-parse.h`
2. stores a semantic value in the global `cool_yylval` (`YYSTYPE`)
3. maintains `curr_lineno` (line where the token **ends**)

| Token kind | `cool_yylval` field |
|---|---|
| `TYPEID`, `OBJECTID`, `INT_CONST`, `STR_CONST` | `.symbol` (string table) |
| `BOOL_CONST` | `.boolean` (1 = true, 0 = false) |
| `ERROR` | `.error_msg` (plain C string, **not** a Symbol) |
| keywords, `ASSIGN`, `DARROW`, `LE`, single-char ops | no interesting lexeme |

Single-character tokens (`+ - * / ~ < = ( ) { } ; : , . @`) return the ASCII
code of the character.

Ignore tokens `error` (lowercase, parser) and `LET_STMT` (parser).

## Pipeline

```
fonte .cl  →  cool.flex / flex  →  cool_yylex  →  tokens  →  parser (PA3)
```

Build: `make lexer`. Run: `./lexer test.cl`. Compare with the course
`lexer` binary. Later: `mycoolc` plugs your lexer into the rest of the
reference compiler.

## Manual + assignment sources of truth

- Cool *Manual* §10 (lexical structure) and Figure 1 (syntax / special symbols)
- PA write-up §4 (error strings, recovery, string table, `curr_lineno`)
- When the *Manual* and the PA write-up disagree on integers-too-large, follow
  the **PA write-up**: do **not** range-check integer literals; intern the
  whole lexeme.

## Error strings (exact)

| Situation | `cool_yylval.error_msg` |
|---|---|
| invalid character | that one character |
| unmatched `*)` | `Unmatched *)` |
| EOF inside `(* *)` | `EOF in comment` |
| EOF inside `"…"` | `EOF in string constant` |
| unescaped newline in string | `Unterminated string constant` |
| NUL in string | `String contains null character` |
| string longer than 1024 chars | `String constant too long` |

The lexer **prints nothing**. All errors travel as `ERROR` tokens.

## How this session maps

- `01` Flex states / maximal munch
- `02` tokens, keywords, bools, identifiers
- `03` `--` and nested `(* *)`
- `04` strings and escapes
- `05` ERROR + recovery
- `06` testing vs reference
- `07` exam Q&A
