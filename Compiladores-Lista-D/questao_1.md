# Questão 1 — Cool: preenchimento das lacunas

## Resposta direta

As lacunas das linhas 3, 5, 8 e 12 devem ser preenchidas, respectivamente, com:

```cool
new SELF_TYPE
"Cool"
"are"
"compilers"
```

## Código completo

```cool
class A {
    a: A;

    one(): A { a <- new SELF_TYPE };

    two(): A { a };

    three(): String { "Cool" };
};

class B inherits A {
    three(): String { "are" };
};

class C inherits A {
    two(): A { new A };

    three(): String { "compilers" };
};

class Main {
    main(): Object {
        let io: IO <- new IO,
            b: B <- new B,
            c: C <- new C
        in {
            io.out_string(c.two().three());
            io.out_string(" ");
            io.out_string(c.one().three());
            io.out_string(" ");
            io.out_string(b.one().three());
            io.out_string(" ");
            io.out_string(c.one().two().one().three());
        }
    };
};
```

## Verificação da saída

| Expressão | Avaliação | Texto impresso |
|---|---|---|
| `c.two().three()` | `c.two()` chama `C.two()`, que retorna `new A`; então `A.three()` é chamado | `Cool` |
| `c.one().three()` | `one()` é herdado de `A`; como o receptor dinâmico é `C`, `new SELF_TYPE` cria um novo objeto `C`; então `C.three()` é chamado | `compilers` |
| `b.one().three()` | como o receptor dinâmico é `B`, `new SELF_TYPE` cria um novo objeto `B`; então `B.three()` é chamado | `are` |
| `c.one().two().one().three()` | `c.one()` cria um `C`; `C.two()` retorna `new A`; `A.one()` cria um `A`; então `A.three()` é chamado | `Cool` |

Logo, a saída é:

```text
Cool compilers are Cool
```
