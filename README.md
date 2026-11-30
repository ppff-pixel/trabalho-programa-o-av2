# Curb Inteligente — Carga/Descarga Sem Caos

Projeto da AV2 · Lente 5 · versão **v0.1**

Sistema web estático para agendar **janelas de carga/descarga e micro-hubs** com regras digitais de meio-fio. Ele calcula a tarifa em tempo real e bloqueia conflitos de horário no mesmo ponto.

- **Usuário:** operadores logísticos, motoristas de entrega, lojistas e gestores de mobilidade/fiscalização.
- **Problema:** a logística urbana disputa o meio-fio com pedestres, bikes e ônibus, principalmente nos horários críticos.

## Como executar

**Localmente (sem instalar nada):**

1. Baixe ou clone este repositório.
2. Abra o arquivo **`app/index.html`** em qualquer navegador moderno (Chrome, Edge ou Firefox).
3. Para ver os testes automáticos, abra **`app/tests.html`**.

**Online (GitHub Pages, opcional):**

1. No GitHub, abra **Settings → Pages**.
2. Em *Build and deployment*, escolha **Deploy from a branch**, branch `main` e pasta **`/ (root)`**, e salve.
3. Depois de alguns minutos o app fica em `https://<usuario>.github.io/trabalho-programa-o-av2/app/`.
4. Os testes ficam no mesmo site, em `.../app/tests.html`.

## Estrutura do repositório

```text
README.md                        ← este arquivo
app/
  index.html                     ← o app
  styles.css
  regras.js                      ← regras de negócio (RN01–RN05), sem DOM
  script.js                      ← interface: liga o formulário às regras
  tests.html / tests.js          ← testes automáticos (39 verificações)
docs/
  Documentacao_Integrada_Curb_Inteligente.pdf
entrega-1/                       ← definições: requisitos, regras, critérios, escopo
  README.md
  02-requisitos.md
  03-regras-de-negocio.md
  04-criterios-de-aceitacao.md
  05-escopo-e-backlog.md
  entrega-completa.md            ← documento integrado (Entrega 1 + 2)
entrega-2/                       ← protótipo, testes e proposta
  README.md
  02-registro-de-testes.md
  03-proposta-v02.md
```

## Regras de negócio (resumo)

| Regra | Resumo | Onde está |
|---|---|---|
| RN01 | Tarifa por hora: Micro-Hub R$ 20 · E-commerce R$ 30 · Carga/Descarga Direta R$ 40 | `PONTOS`, `calcularValorBase()` |
| RN02 | +20% sobre a base se o início for a partir das 18:00 | `calcularAdicionalCritico()` |
| RN03 | Taxa única: QR R$ 5 · Carrinho/Apoio R$ 10 | `calcularRecursosExtras()` |
| RN04 | Pacto Comércio / Fiscalização: −10% sobre o subtotal | `calcularDesconto()` |
| RN05 | Não confirmar janela que se cruza com outra no mesmo ponto e data | `encontrarConflito()` |

Todas as funções ficam em [`app/regras.js`](./app/regras.js).

## Limitações da v0.1

- É um protótipo educacional e os **valores são fictícios**. Não há pagamento real.
- Os agendamentos ficam salvos **só no navegador** (localStorage). Outro computador ou uma aba anônima não vê as mesmas janelas.
- Não tem login, grade visual de horários, comprovante em PDF nem envio por WhatsApp. Esses itens são da [proposta da v0.2](./entrega-2/03-proposta-v02.md).

## Versão entregue

A entrega é identificada pela tag **`v0.1`**. Quando houver uma v0.2, crie uma tag nova e mantenha a `v0.1`.

## Equipe

| Integrante (GitHub) | Contribuição | Registro |
|---|---|---|
| [@ppff-pixel](https://github.com/ppff-pixel) | Integração do projeto: documentação das entregas 1 e 2, app v0.1 e publicação | commit "projeto final" |
| [@dan1elrodrigues](https://github.com/dan1elrodrigues) | Reexecução dos testes CT01 e CT03 e revisão da RN01/RN03 | [entrega-2/testes-daniel.md](./entrega-2/testes-daniel.md) |
| [@Viniciuslz31](https://github.com/Viniciuslz31) | Reexecução dos testes CT02 e CT04 e revisão da RN02 | [entrega-2/teste-vinicius.md](./entrega-2/teste-vinicius.md) |
