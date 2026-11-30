# 7. Registro dos testes realizados (v0.1)

Testes reproduzíveis sobre o protótipo `app/index.html` para validar as regras de negócio e os critérios de aceitação.

**Ambiente da execução registrada abaixo:** navegador Chromium, app servido localmente (`http://localhost`), em 30/11/2026, com o localStorage vazio no início.

> **Importante para a equipe:** o professor pede que cada um saiba explicar e reproduzir os testes. Quem ficou responsável pelos testes (Integrante 4) deve **executar de novo** os passos abaixo no próprio computador. Se algum resultado for diferente, registre o que viu de verdade.

## Parte A — Testes manuais da interface (CT01–CT05)

Os passos foram executados na ordem abaixo, na mesma sessão. Para reproduzir:

1. Abra `app/index.html`.
2. Se já existirem janelas na tabela, cancele todas antes de começar.

| Caso | Entrada ou ação | Resultado esperado | Resultado observado | Critério | Situação |
|---|---|---|---|---|---|
| CT03 | Preencher Carga/Descarga Direta, 25/11/2026, 14:00, 2h, QR e Padrão, **deixar o Responsável em branco** e clicar em **Confirmar Janela**. | Bloquear o envio e exibir a mensagem pedindo o nome do responsável. | Envio bloqueado e a tabela continuou vazia. A mensagem "Informe o nome do responsável pela janela de carga/descarga." apareceu acima do botão. | CA03 | ✔ Aprovado |
| CT01 | No mesmo formulário, preencher Responsável = Carlos Silva e confirmar. | Base R$ 80,00 + QR R$ 5,00 = R$ 85,00. Janela adicionada à tabela. | O resumo mostrou base R$ 80,00, crítico R$ 0,00, extras R$ 5,00, subtotal R$ 85,00 e **total R$ 85,00**. Apareceu a confirmação "Janela confirmada para Carlos Silva… Total: R$ 85,00" e a linha entrou na tabela. | CA01 | ✔ Aprovado |
| CT04 | Mesmo ponto (Carga/Descarga Direta) e data 25/11/2026, início **15:00** por **1h**, Confirmar. | Bloquear o envio e alertar conflito de horário (RN05). | Agendamento bloqueado com o alerta "Conflito de horário (RN05): o ponto Carga/Descarga Direta (Bares e Restaurantes) já tem janela confirmada em 25/11/2026 das 14:00 às 16:00…". A tabela continuou com 1 linha. | CA04 | ✔ Aprovado |
| Persistência | Recarregar a página (F5). | A janela de Carlos Silva continua na tabela (localStorage, RNF03). | A janela continuou na tabela após recarregar. | RNF03 | ✔ Aprovado |
| CT05 | Clicar em **Cancelar** na linha de Carlos Silva. Depois agendar Carga/Descarga Direta em 25/11/2026 às **15:00** por 1h (responsável Pedro Lima). | Remover a janela e liberar 14:00–16:00. O novo agendamento às 15:00 deve ser aceito. | A janela foi removida e apareceu a mensagem de horário liberado. O agendamento das 15:00–16:00 foi aceito com total R$ 40,00. | CA05 | ✔ Aprovado |
| CT02 | Responsável Ana Souza, Micro-Hub, 25/11/2026, **19:00**, 1h, QR + Carrinho/Apoio, **Pacto Comércio / Fiscalização**, Confirmar. | Base R$ 20,00 + crítico 20% (R$ 4,00) + extras (R$ 15,00) = R$ 39,00. Desconto 10% (−R$ 3,90) = **R$ 35,10**. | O resumo mostrou base R$ 20,00, crítico R$ 4,00, extras R$ 15,00, subtotal R$ 39,00, desconto −R$ 3,90 e **total R$ 35,10**. A lista de regras aplicadas mostrou RN01, RN02, RN03 e RN04. A janela entrou na tabela. | CA02 | ✔ Aprovado |
| Responsivo | Ver a página com 375px de largura (celular). | Formulário em uma coluna, sem rolagem lateral. | O formulário, o resumo e o botão ficaram empilhados em uma coluna e legíveis. | RNF02 | ✔ Aprovado |

Observação: no primeiro registro do CT02, o nome ficou "Pedro Lima" por um erro na hora de digitar. Essa janela foi cancelada e o teste foi refeito com "Ana Souza". Os valores (R$ 35,10) foram os mesmos nas duas vezes.

## Parte B — Testes automáticos das regras (`app/tests.html`)

Para reproduzir, abra `app/tests.html` no navegador. A página chama diretamente as funções de `app/regras.js`, as mesmas que o app usa, e mostra para cada verificação o resultado, o esperado e o observado.

**Resultado observado em 30/11/2026: 39 de 39 verificações aprovadas.** Não houve erros no console.

| Grupo | O que verifica |
|---|---|
| CA01–CA05 | Os cinco critérios de aceitação, direto nas funções |
| RN01 | Tarifa de cada ponto; E-commerce por 3h = R$ 90,00 |
| RN02 | Limites: 17:59 sem adicional; 18:00 e 18:01 com adicional; 17:00 por 2h sem adicional |
| RN03 | Taxa única: não muda com a duração e recurso repetido é cobrado uma vez |
| RN04 | Padrão sem desconto; arredondamento (390,1 → 390 e 390,5 → 391); desconto sobre base + crítico + extras |
| RN05 | Janelas encostadas permitidas; invasão e envolvimento bloqueados; outro ponto ou outra data permitidos; tentativa recusada não altera a lista |
| RF04 | Duração recusada para vazio, 0, -1, 1.5, "1,5" e "abc"; ponto, recurso e categoria inexistentes; data impossível; horário 25:00; janela que passa da meia-noite |
| Formatação | R$ 0,00 · R$ 0,05 · R$ 85,00 · R$ 35,10 · R$ 3.510,00 · R$ 1.234.567,89; data 25/11/2026 |

## Parte C — Reexecução pela equipe

Cada integrante reexecutou os casos abaixo no próprio navegador e registrou o que observou. Cada um preenche **a própria linha**:
- **Data:** o dia em que testou.
- **Navegador / aparelho:** por exemplo, Chrome no celular.
- **Resultado observado:** o que apareceu na tela, com os valores.
- **Revisão da IA:** o que conferiu ou questionou no código gerado com IA.

| Integrante (@github) | Casos | Data | Navegador / aparelho | Resultado observado | Revisão da IA |
|---|---|---|---|---|---|
| Integrante A | CT01 e CT03 | | | | |
| Integrante B | CT02 e CT04 | | | | |
| Integrante C | CT05 e `tests.html` | | | | |

## Limitações dos testes

- Os testes da interface foram executados em **um** navegador (Chromium). Firefox e Safari não foram testados.
- O teste de celular foi feito simulando a largura de 375px no navegador, não num aparelho real.
- Os dados ficam no localStorage **daquele** navegador. Outro computador ou uma aba anônima começa vazio.
