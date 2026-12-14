# PA2 — Cool tokens, keywords, bools, identifiers

## Keywords (Cool Manual §10.4)

```
class else fi if in inherits isvoid let loop pool then while
case esac new of not true false
```

All of these except `true` / `false` are **case-insensitive**.
`Class`, `CLASS`, `cLaSs` are the token `CLASS`.

`true` / `false` must **start with a lowercase letter**; the rest may mix
case: `tRuE` is `BOOL_CONST` true; `True` is a `TYPEID`.

Typical Flex (keywords before identifiers):

```
[Cc][Ll][Aa][Ss][Ss]            { return CLASS; }
…
t[Rr][Uu][Ee]                   { cool_yylval.boolean = 1; return BOOL_CONST; }
f[Aa][Ll][Ss][Ee]               { cool_yylval.boolean = 0; return BOOL_CONST; }
```

There is **no** keyword token `TRUE`/`FALSE`. The syntactic category is
`BOOL_CONST`.

## Identifiers (Manual §10.1)

Letters, digits, underscore. Case-sensitive.

| First character | Token | Example |
|---|---|---|
| uppercase | `TYPEID` | `Object`, `SELF_TYPE`, `IO` |
| lowercase | `OBJECTID` | `main`, `self`, `x_1` |

`self` and `SELF_TYPE` are **not** keywords. The lexer treats them as ordinary
`OBJECTID` / `TYPEID`. Special meaning appears only in later phases.

Store the lexeme:

```
cool_yylval.symbol = idtable.add_string(yytext);
```

(Use `inttable` for `INT_CONST`, `stringtable` for `STR_CONST` — the course
string-table API.)

## Integers

Non-empty digit strings `[0-9]+` → `INT_CONST`. Cool integer *literals* are
non-negative: in `-2`, `-` is a separate ASCII minus token and is not part of
the `INT_CONST` lexeme; `~` is the distinct integer-complement operator.

PA write-up: **do not** reject integers that do not fit in 32 bits. Intern
the entire text.

## Special symbols (Figure 1 / `cool-parse.h`)

| Lexeme | Token |
|---|---|
| `<-` | `ASSIGN` |
| `=>` | `DARROW` |
| `<=` | `LE` |
| `+ - * / ~ < = ( ) { } ; : , . @` | ASCII code of the character |

Order matters: `<=` must be tried as a 2-character rule so it is not `<` + `=`.
Same for `<-` vs `<` and `-`.

## Whitespace (Manual §10.5)

Space (32), `\n` (10), `\f` (12), `\r` (13), `\t` (9), `\v` (11). Consume and
do not emit a token. Newlines still bump `curr_lineno`.

## What is *not* a token

- comments
- whitespace
- the contents of a comment
- `LET_STMT` (parser-only)
