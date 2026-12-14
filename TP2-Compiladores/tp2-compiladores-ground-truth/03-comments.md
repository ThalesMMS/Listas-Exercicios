# PA2 — Comments

Cool Manual §10.3: two forms. Comments cannot cross file boundaries.

## Line comments `--`

From `--` to the next newline **or** to EOF if there is no newline.

- The newline is whitespace (it ends the comment and increments `curr_lineno`).
- `--` inside a `(* *)` comment is just comment text.
- `--` inside a string is just two characters (the string state is active).
- `--(*)` … does **not** open a nestable comment; `--` already started a line
  comment.

EOF in a `--` comment is **not** an error (the comment ends at EOF).

## Nestable comments `(* … *)`

- `"(*"` in `INITIAL` enters `COMMENT` and sets `depth = 1`.
- Each nested `"(*"` increments `depth`.
- Each `"*)"` decrements `depth`; `depth == 0` returns to `INITIAL`.
- `"*)"` in `INITIAL` is **not** `*` then `)` — it is
  `ERROR` / `"Unmatched *)"`.
- EOF while `depth > 0`: `ERROR` / `"EOF in comment"`. Do **not** tokenize
  the comment body as if the closer were missing.
- Newlines inside the comment increment `curr_lineno`.
- `*`, `(`, and other characters that are not exactly `(*` or `*)` are eaten.

## Implementation sketch

```
"*)"                { cool_yylval.error_msg = "Unmatched *)"; return ERROR; }
"(*"                { depth = 1; BEGIN(COMMENT); }
"--".*              { /* eat to EOL; or use a line-comment state */ }

<COMMENT>"(*"       { depth++; }
<COMMENT>"*)"       { if (--depth < 1) BEGIN(INITIAL); }
<COMMENT>\n         { curr_lineno++; }
<COMMENT>.          { /* eat */ }
<COMMENT><<EOF>>    {
                      cool_yylval.error_msg = "EOF in comment";
                      BEGIN(INITIAL);
                      return ERROR;
                    }
```

Watch Flex’s longest match: a rule `"*"+")"` is a common way to eat
`****)` as a closer. A naive `"*)"` still works if `"(*"` is also a rule.

## Not lexical errors

Unclosed `--` at EOF, extra spaces, comments that contain keywords — all fine.
Do not look for “comment not allowed here”; that is a parser/semantic issue.
