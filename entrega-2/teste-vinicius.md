Integrante: Vinicius de Lima
Casos: CT02 e CT04
Data: 30/11/2026

## CT04 (conflito de horário)
Entrada: com a janela do Carlos Silva já confirmada (Carga/Descarga Direta, 25/11/2026, 14:00 às 16:00), tentei agendar o mesmo ponto e data às 15:00 por 1 hora.
Esperado: bloquear e mostrar alerta de conflito de horário (RN05)
Observado: o agendamento foi bloqueado e apareceu o alerta "Conflito de horário (RN05)" dizendo que o ponto já tinha janela das 14:00 às 16:00. A tabela continuou só com a janela do Carlos.

## CT02 (horário crítico + Pacto)
Entrada: Ana Souza, Micro-Hub, 25/11/2026, 19:00, 1 hora, QR + Carrinho/Apoio, categoria Pacto Comércio / Fiscalização.
Esperado: total R$ 35,10
Observado: o resumo mostrou base R$ 20,00, adicional de horário crítico R$ 4,00, recursos extras R$ 15,00, subtotal R$ 39,00, desconto -R$ 3,90 e total R$ 35,10.

## O que revisei no código feito com IA
Abri o arquivo app/regras.js e conferi que o horário crítico começa às 18:00 (18 * 60 minutos) e que o adicional é de 20% sobre o valor base. Por isso 19:00 paga o adicional: 20% de R$ 20,00 dá R$ 4,00.
