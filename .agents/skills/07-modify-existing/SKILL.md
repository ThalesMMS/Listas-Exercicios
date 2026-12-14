---
name: explainer-modify-existing
description: Use esta skill para alterar conteúdo existente sem quebrar links, manifesto, estilo visual, progressão didática ou compatibilidade file://.
---

# Modify Existing Content Skill

Use esta skill quando precisar corrigir, ampliar, refatorar ou atualizar uma lista, guia, sessão, questão ou tópico existente.

## Objetivo

Modificar com segurança, preservando identidade, estilo e funcionamento.

## Antes de editar

1. Localize o arquivo registrado no `manifest.js`.
2. Identifique o namespace usado (`EX.Compilers`, `EX.GuiaC`, `EX.TP5`, `TP4`, etc.).
3. Leia o `statement`, `parts`, `build` e helpers usados.
4. Verifique se o conteúdo tem ground truth ou enunciado-fonte.
5. Preserve IDs públicos, salvo se a tarefa exigir novo item.

## Regras de preservação

- Não altere `id` se a página já pode estar linkada.
- Não remova `num` sem motivo.
- Não mude o tipo de superfície se o visual atual ensina melhor.
- Não substitua um passo visual por texto puro quando a estrutura visual é necessária.
- Não introduza dependências externas.
- Não mova arquivos sem atualizar manifesto e referências.

## Modificando uma questão

Sempre revise o `statement`:

- ele contém o enunciado completo?
- todos os dados estão visíveis no topo?
- os passos dependem de informação não visível no `statement`?

Se não, corrija adicionando o enunciado completo no `statement`. Não basta criar um primeiro passo “Enunciado”.

## Modificando visual

- Mantenha o layout estável entre passos.
- Mantenha a semântica de cores.
- Use tokens de tema.
- Se mudar dimensões, ajuste `view`/`bounds` por passo.
- Se o visual é compartilhado, confira chamadas existentes.

## Modificando helper/kit

Antes de alterar helper compartilhado:

1. busque todos os usos;
2. preserve compatibilidade com chamadas antigas;
3. trate `opts = opts || {}`;
4. aceite campos opcionais;
5. não guarde estado global;
6. documente a assinatura no comentário do helper.

Se a alteração é específica de uma questão, prefira função local no arquivo da questão.

## Refatoração segura

Pode refatorar quando:

- reduz duplicação sem mudar output;
- torna a intenção didática mais clara;
- isola desenho repetido;
- mantém a mesma ordem e destaque dos passos.

Evite refatorar durante uma correção pequena se isso aumentar risco.

## Checklist pós-edição

- [ ] `manifest.js` ainda carrega tudo na ordem correta.
- [ ] A página abre pelo `id` antigo.
- [ ] Todos os passos renderizam.
- [ ] O console não mostra erro.
- [ ] Tema claro/escuro funciona.
- [ ] O `statement` da questão está completo.
- [ ] A alteração preserva ou melhora a didática.
- [ ] O passo final continua entregando síntese/resposta.
