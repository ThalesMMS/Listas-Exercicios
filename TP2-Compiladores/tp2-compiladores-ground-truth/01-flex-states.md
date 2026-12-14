# PA2 — Flex structure, maximal munch, start conditions

## File layout

```
%{  C declarations (do not remove the course macros)  %}
    definitions  (DARROW, ASSIGN, DIGIT, …)
%%
    rules
%%
    user C subroutines
```

The skeleton already defines:

```
#define yylval cool_yylval
#define yylex  cool_yylex
#define MAX_STR_CONST 1025          /* 1024 chars + NUL */
char string_buf[MAX_STR_CONST];
extern int curr_lineno;
extern YYSTYPE cool_yylval;
```

`YY_INPUT` is redefined to `fread` from `fin` so the lexer works inside the
Cool driver. Do not “fix” that.

## How Flex chooses a rule

1. **Longest match** (maximal munch): the rule that consumes the most
   characters wins. That is why `<=` must be a rule of its own; otherwise
   `<` plus `=` would be two tokens, but also why `class` is not `c`+`lass`.
2. **Tie → first rule in the file.** Put keywords *before* the generic
   `OBJECTID` / `TYPEID` rules.

If *no* rule matches, Flex’s default action is dangerous (often echoes the
character). The specification must be **complete**: a final `.` rule that
returns `ERROR` is the usual sink.

## Start conditions

`INITIAL` is the default. Exclusive states (`%x COMMENT`, `%x STRING`,
`%x STRING_ERR`) isolate comment/string rules so `if` inside a comment is
not a keyword.

```
%x COMMENT
%x STRING
%x STRING_ERR

"(*"            { comment_depth = 1; BEGIN(COMMENT); }
<COMMENT>"(*"   { comment_depth++; }
<COMMENT>"*)"   { if (--comment_depth < 1) BEGIN(INITIAL); }
<COMMENT><<EOF>> { … ERROR "EOF in comment"; BEGIN(INITIAL); }
```

`BEGIN(INITIAL)` after every error / EOF path is required; otherwise Flex
can loop on `<<EOF>>`.

## Line numbers

Increment `curr_lineno` on every newline you consume, including:

- whitespace newlines in `INITIAL`
- newlines inside comments
- escaped newlines `\\n` inside strings (the string continues)
- the unescaped newline that terminates a bad string

For a token that spans lines, report the **last** line (PA write-up).

## Definitions worth naming

```
DARROW          =>
ASSIGN          <-
LE              <=
DIGIT           [0-9]
IDCHAR          [A-Za-z0-9_]
WHITESPACE      [ \f\r\t\v]
```

`=>`, `<-`, `<=` are the only multi-character operators. Everything else
in Figure 1 is a single ASCII token.
