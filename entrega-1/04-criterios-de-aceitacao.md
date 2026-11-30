# 4. Critérios de aceitação

Cada critério descreve o cenário inicial no **Dado**, a ação no **Quando** e o resultado esperado no **Então**. Os resultados observados estão em [`../entrega-2/02-registro-de-testes.md`](../entrega-2/02-registro-de-testes.md).

| ID | Dado | Quando | Então | RF e RN |
|---|---|---|---|---|
| CA01 | A tela inicial do Curb Inteligente aberta com o formulário padrão. | O operador seleciona Carga/Descarga Direta (R$ 40/h), duração de 2h, início às 14:00, recurso QR de Autorização e categoria Padrão. | O resumo exibe base de R$ 80,00, extra de R$ 5,00 e total a pagar de R$ 85,00. | RF01, RF02, RF03, RN01, RN03 |
| CA02 | O formulário preenchido para Micro-Hub (R$ 20/h) por 1h com QR e Carrinho/Apoio. | O operador altera o horário para 19:00 e a categoria para Pacto Comércio / Fiscalização. | O sistema soma R$ 4,00 de adicional de horário crítico (20%), R$ 15,00 de extras, aplica −R$ 3,90 de desconto (10%) e exibe total de R$ 35,10. | RF01, RF02, RF03, RN01, RN02, RN03, RN04 |
| CA03 | O campo Responsável / Operador em branco. | O operador clica no botão Confirmar Janela. | O sistema bloqueia o envio e exibe o alerta "Informe o nome do responsável pela janela de carga/descarga." | RF04 |
| CA04 | Uma janela já confirmada para Carga/Descarga Direta no dia 25/11/2026 das 14:00 às 16:00. | O operador tenta confirmar outra janela para o mesmo ponto no mesmo dia às 15:00 por 1h. | O sistema bloqueia o agendamento e exibe o alerta de conflito de horário (RN05). | RF04, RN05 |
| CA05 | Uma janela confirmada visível na tabela Janelas Confirmadas. | O operador clica no botão Cancelar da respectiva linha. | A janela é removida da lista e o horário volta a ficar livre para novo agendamento. | RF05, RN05 |
