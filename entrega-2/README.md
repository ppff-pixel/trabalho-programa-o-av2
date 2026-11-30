# Entrega 2 — Protótipo v0.1, testes e proposta v0.2

## O que foi entregue

- **Protótipo funcional v0.1** em [`../app/`](../app/). Para usar, abra `app/index.html` no navegador.
- **Testes automáticos** em [`../app/tests.html`](../app/tests.html), com 39 verificações das regras de negócio.
- **Registro dos testes** com entrada, resultado esperado e resultado observado em [02-registro-de-testes.md](./02-registro-de-testes.md).
- **Proposta da v0.2** em [03-proposta-v02.md](./03-proposta-v02.md).

## Fluxo demonstrado na apresentação

1. Abrir o app e mostrar a faixa com as regras de tarifa.
2. **CA01:** escolher Carga/Descarga Direta, 14:00, 2h e QR. O resumo mostra R$ 85,00 em tempo real.
3. **CA03:** clicar em Confirmar com o responsável vazio. O envio é bloqueado com a mensagem.
4. Preencher o responsável e confirmar. A janela aparece na tabela.
5. **CA04:** tentar 15:00 por 1h no mesmo ponto. Aparece o alerta de conflito (RN05).
6. **CA05:** cancelar a janela. O horário fica livre e as 15:00 passam a ser aceitas.
7. **CA02:** Micro-Hub às 19:00 com QR, Carrinho e Pacto. Total de R$ 35,10, com as regras RN01–RN04 listadas.
8. Abrir `tests.html` e mostrar as 39 verificações aprovadas.

## Organização do código

| Arquivo | Papel |
|---|---|
| `app/regras.js` | **Regras de negócio** (RN01–RN05), validação e formatação. Não acessa a tela, por isso pode ser testado sozinho. |
| `app/script.js` | **Interface**: lê o formulário, chama as funções de `regras.js`, mostra o resumo e a tabela e salva no localStorage. |
| `app/index.html` / `app/styles.css` | Estrutura e visual da página. |
| `app/tests.html` / `app/tests.js` | Testes automáticos que reutilizam `regras.js` (sem copiar código). |
