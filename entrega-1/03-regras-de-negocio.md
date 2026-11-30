# 3. Regras de negócio

| ID | Definição | Função em `app/regras.js` |
|---|---|---|
| RN01 | Tarifa base por janela de 1h conforme o tipo de ponto/operação: **Micro-Hub = R$ 20,00/h**, **E-commerce / Ponto Compartilhado = R$ 30,00/h** e **Carga/Descarga Direta (Bares e Restaurantes) = R$ 40,00/h**. | `PONTOS`, `calcularValorBase()` |
| RN02 | Adicional de horário crítico de **20% sobre o valor base** da janela para operações com **início a partir das 18:00 (inclusive)**, reduzindo fricção com fluxo vespertino de pedestres, bikes e ônibus. | `ehHorarioCritico()`, `calcularAdicionalCritico()` |
| RN03 | Recursos digitais e operacionais possuem **taxa única por reserva**, independentemente da duração: **Credencial/QR de Autorização = R$ 5,00** e **Uso de Carrinho/Apoio Micro-Hub = R$ 10,00**. | `RECURSOS`, `calcularRecursosExtras()` |
| RN04 | Operações enquadradas em **Pacto Comércio / Fiscalização** recebem **desconto de 10%** aplicado sobre o subtotal (valor base + adicional de horário crítico + recursos extras). | `CATEGORIAS`, `calcularDesconto()` |
| RN05 | Bloqueio de sobreposição: não é permitido confirmar janela no mesmo ponto/micro-hub e data caso o intervalo de horário se cruze com uma reserva já ativa. | `janelasSeSobrepoem()`, `encontrarConflito()` |

## Decisões de implementação (interpretação das regras)

Pontos que a documentação não detalhava. A equipe tomou estas decisões e todas têm teste em `app/tests.html`:

- **Valores em centavos inteiros.** Exemplo: R$ 40,00 é guardado como `4000`. Isso evita erros de arredondamento do JavaScript.
- **RN02 olha o horário de INÍCIO.** Uma janela das 17:00 às 19:00 não paga adicional, porque começa antes das 18:00.
- **RN04 arredonda uma única vez** para o centavo mais próximo. Com os preços atuais o desconto sempre dá exato.
- **RN05: janelas "encostadas" não conflitam.** Exemplo: 14:00–16:00 e 16:00–17:00 são permitidas no mesmo ponto.
- **A janela pertence a um único dia.** Se ela passar de 24:00, o formulário recusa.
- **A palavra "categoria" tinha dois sentidos na documentação.** No app eles foram separados:
  - **Ponto / micro-hub** é o tipo de operação e define a tarifa da RN01.
  - **Categoria** é Padrão ou Pacto Comércio / Fiscalização e define o desconto da RN04.
- **A duração precisa ser um número inteiro de horas maior que zero.** Valores como `1.5`, `0`, `-1` e texto são recusados também na lógica, não só no campo da tela.
