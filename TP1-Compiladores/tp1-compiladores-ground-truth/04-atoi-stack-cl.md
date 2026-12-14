# PA1 — atoi.cl and stack.cl patterns

## Class A2I (course file `examples/atoi.cl`)

| Method | Contract |
|---|---|
| `c2i(char : String) : Int` | one character `"0"`…`"9"` → digit; otherwise `abort()` |
| `i2c(i : Int) : String` | digit → one-character string |
| `a2i(s : String) : Int` | `""`→0; leading `-`/`+` allowed; else `a2i_aux` |
| `a2i_aux(s : String) : Int` | unsigned accumulation: `int <- int * 10 + c2i(s.substr(i,1))` |
| `i2a(i : Int) : String` | int → string (handles sign) |
| `i2a_aux(i : Int) : String` | recursive unsigned conversion |

PA1 input integers are unsigned, so `a2i` / `a2i_aux` are enough on the way
in, and `i2a` is the clean way to print an integer item if you store `Int`s.

Usage patterns allowed by the file header:

```
(new A2I).a2i("12")
let z : A2I <- new A2I in z.a2i(cmd)
class Main inherits A2I { … }     -- also works, but IO is more useful to inherit
```

`a2i` aborts on a non-integer string. The handout says you may assume valid
commands, so a digit-check before calling `a2i` is optional.

## Representing the stack in Cool

Cool has no arrays. Two designs both work:

### 1. Cons-list of strings (simplest)

```
class Stack {
  isNil() : Bool { true };
  head() : String { { abort(); ""; } };
  tail() : Stack { { abort(); self; } };
  push(s : String) : Stack { (new Cons).init(s, self) };
};

class Cons inherits Stack {
  car : String;
  cdr : Stack;
  isNil() : Bool { false };
  head() : String { car };
  tail() : Stack { cdr };
  init(s : String, rest : Stack) : Stack {{ car <- s; cdr <- rest; self; }};
};
```

`d` is a recursive walk: `out_string(head()); out_string("\n"); tail().display(io)`.

### 2. Command objects (handout recommendation)

```
class StackCommand {
  eval(st : Stack) : Stack { st };
  toString() : String { "" };
};
class Plus inherits StackCommand { … };   -- eval pops two ints and pushes sum
class Swap inherits StackCommand { … };
class IntCmd inherits StackCommand { … }; -- eval is a no-op
```

`e` becomes `top.eval(restOfStack)`. This scales if the exam asks “add a new
command”.

## Dispatch in Main

A practical classifier (string stack):

```
if cmd = "x" then …
else if cmd = "d" then stack.display(self)
else if cmd = "e" then stack <- stack.eval()
else if cmd = "+" then stack <- stack.push("+")
else if cmd = "s" then stack <- stack.push("s")
else stack <- stack.push(cmd)   -- unsigned integer line
fi fi fi fi fi
```

If you convert on push: `stack.push((new A2I).i2a((new A2I).a2i(cmd)))`
or store a parallel `Int` in `IntCmd`.

## Compiling both files

`coolc` / `make compile` must see **both** sources:

```
coolc stack.cl atoi.cl
```

Omitting `atoi.cl` yields an undefined-class error for `A2I`.
