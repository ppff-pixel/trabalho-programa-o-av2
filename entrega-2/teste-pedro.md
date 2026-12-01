Integrante:Pedro Pires
Casos: CT05 e persistência
Data: 30/12/2026

## Persistência (F5)
Esperado: a janela confirmada continua na tabela depois de recarregar a página
Observado: confirmei a janela do Carlos Silva (Carga/Descarga Direta, 25/11/2026, 14:00 às 16:00), apertei F5 e ela continuou na tabela.

## CT05 (cancelar janela)
Esperado: a janela sai da tabela e o horário fica livre para um novo agendamento
Observado: cliquei em Cancelar na linha do Carlos Silva, a janela sumiu da tabela e apareceu a mensagem de horário liberado. Depois agendei o mesmo ponto no mesmo dia às 15:00 por 1h (Pedro Lima) e foi aceito, com total de R$ 40,00.

## O que revisei no código feito com IA
No arquivo app/regras.js, a função cancelarJanela tira da lista só a janela com o id escolhido e mantém as outras. Também conferi a função janelasSeSobrepoem: só existe conflito quando é o mesmo ponto, na mesma data, e um horário invade o outro. Por isso, depois do cancelamento, o horário das 15:00 ficou livre.
