# PA1 — coolc / SPIM workflow

## Compile

Official Makefile (CS143-style):

```
stack.s: stack.cl atoi.cl
    $(CLASSDIR)/bin/coolc stack.cl atoi.cl

test: compile
    $(CLASSDIR)/bin/spim -file stack.s < stack.test
```

Manual equivalent:

```
coolc stack.cl atoi.cl          # writes stack.s
spim -file stack.s              # interactive
spim -file stack.s < stack.test # batch
```

`coolc` is the **reference** Cool compiler, not the student compiler from later
PAs. PA1 does not use `lexer`/`parser`/`semant`/`cgen` of your own.

## What SPIM prints

SPIM banners (version, copyright, `Loaded: …/trap.handler`) appear **before**
your prompt. Graders usually compare the command/output portion, but you should
not add extra lines of your own.

After a clean `x`, the Cool runtime prints:

```
COOL program successfully executed
```

## `stack.test`

A typical file is exactly the official sample commands:

```
1
+
2
s
d
e
e
d
x
```

`make test` redirects that file to stdin. Your program must still print `>`
before each read, including the read that consumes `x`.

## Debugging checklist

1. Run interactively first; type the sample by hand.
2. Check the `d` dumps against the trace in `00-overview.md`.
3. Only then `spim -file stack.s < stack.test`.
4. Remove leftover debug prints.
5. Re-read the README questions (design paragraph, Cool likes/dislikes).

## Later-course connection

The same SPIM + `trap.handler` pair reappears in TP5 (PA5). PA1 trains the
habit: Cool source → `.s` → SPIM. It does **not** yet emit MIPS yourself.
