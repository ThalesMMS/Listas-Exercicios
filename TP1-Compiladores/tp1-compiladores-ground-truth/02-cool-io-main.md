# PA1 — Cool IO / Main skeleton

## How a Cool program starts

From the Cool manual: a program is a sequence of classes; execution is

```
(new Main).main()
```

`Main` must **define** (not merely inherit) a method `main`. The return type of
`main` is unconstrained for PA1; `Object` is the usual choice.

## Class IO (Cool manual)

```
class IO inherits Object {
  out_string(x : String) : SELF_TYPE;
  out_int(x : Int) : SELF_TYPE;
  in_string() : String;
  in_int() : Int;
};
```

`in_string()` reads one line from stdin (the newline is not part of the
returned string). `in_int()` is the wrong API for this assignment: commands
are strings (`+`, `s`, `d`, `e`, `x`, or a digit sequence).

The convenient skeleton is `class Main inherits IO`.

## REPL shape

```
class Main inherits IO {
  main() : Object {
    (let keep : Bool <- true,
         cmd  : String <- "" in
      while keep loop {
        out_string(">");
        cmd <- in_string();
        if cmd = "x" then keep <- false
        else (* dispatch on cmd *)
        fi;
      } pool
    )
  };
};
```

Notes that matter:

- Prompt is the single character `>`. The sample transcript shows `>1` because
  the user typed `1` on the same line after the prompt.
- Cool assignment is `<-`, not `=`. `=` is equality (works for `String`).
- `if` needs `else` and `fi`. `while` needs `loop`/`pool`.
- Blocks `{ e1; e2; … }` yield the value of the last expression.
- Do **not** call `abort()` on `x`. Just leave the loop / return from `main`.
  The runtime then prints `COOL program successfully executed`.

## Cool facts students trip on

- No arrays, no `null` (only `void`). A missing object dispatch aborts.
- Strings: `length()`, `concat(s)`, `substr(start, len)` (0-based start).
- Integers: `+ - * / ~` (complement). Booleans: `not`, `=`, `<`, `<=`.
- Comments: `--` to EOL, and nestable `(* … *)`.
- `new A2I` to use atoi, or inherit `A2I`, or keep an attribute of type `A2I`.

## Why `in_string` + `A2I.a2i`

A line `"12"` is a `String`. The stack item for an integer can stay a `String`
(`"12"`) until `e` needs a numeric add, or you convert on push. Either works;
conversion on push makes `+` simpler. Use `(new A2I).a2i(cmd)` — not `in_int()`.
