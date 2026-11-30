Integrante: Daniel Rodrigues
Casos: CT01 e CT03
Data: 30/11/2026

## CT03 (nome vazio)
Esperado: bloquear e mostrar a mensagem pedindo o nome do responsável
Observado: a janela não foi confirmada e apareceu a mensagem "Informe o nome do responsável pela janela de carga/descarga." A tabela continuou vazia.

## CT01
Esperado: total R$ 85,00 e a janela aparece na tabela
Observado: o resumo mostrou valor base R$ 80,00, recursos extras R$ 5,00 e total R$ 85,00. Depois de confirmar, a janela do Carlos Silva apareceu na tabela das 14:00 às 16:00.

## O que revisei no código feito com IA
Abri o arquivo app/regras.js e conferi que a tarifa da Carga/Descarga Direta está como 4000, que são R$ 40,00 em centavos. Com 2 horas dá R$ 80,00, e somando o QR de R$ 5,00 dá R$ 85,00, igual ao critério CA01.
