# 8. Proposta de melhoria para a v0.2

> Proposta do grupo, que pode ser ajustada depois da devolutiva da apresentação da v0.1. **Nada disto foi implementado na v0.1.**

## Proposta de evolução

Ao escolher o ponto de carga/descarga ou micro-hub e a data no formulário, o app passa a:

- exibir uma grade visual com os horários livres e ocupados do dia;
- sugerir automaticamente o próximo horário disponível em caso de conflito;
- gerar um comprovante resumido para envio ao operador/cliente.

## Funcionalidades e regras propostas

| ID | Definição |
|---|---|
| RF06 | Mostrar grade visual de disponibilidade por hora (08:00 às 22:00) do ponto/micro-hub e data selecionados. |
| RF07 | Sugerir o próximo horário livre quando houver conflito e gerar comprovante de autorização (com código QR/texto) copiável para WhatsApp. |
| RN06 | Cada bloco da grade representa 1 hora cheia de operação, exibindo status Livre ou Ocupado conforme as janelas ativas. |
| RN07 | A sugestão automática busca o primeiro intervalo livre contínuo com a mesma duração solicitada pela operação no mesmo dia, a partir do horário desejado. |
| RN08 | Operações recorrentes via micro-hub / roteirização integrada recebem 15% de desconto sobre o valor base da janela, não acumulável com o desconto de Pacto Comércio / Fiscalização (RN04). |

## Caso de exceção

Se todos os horários do ponto escolhido já estiverem ocupados na data selecionada, o app mostra o aviso **"Sem horários livres neste ponto para a data escolhida"** e indica outro ponto ou micro-hub disponível no mesmo horário.

## Por onde começar (sugestão técnica)

- A função `encontrarConflito()` de `app/regras.js` já existe e pode ser reaproveitada para montar a grade da RF06 e a sugestão da RN07.
- Testes novos para RN06–RN08 devem entrar em `app/tests.js`, no mesmo formato dos atuais.
