# Documentação integrada — Curb Inteligente (Entrega 1 + Entrega 2)

> Documento único com todas as seções. As versões separadas estão nos arquivos `entrega-1/` e `entrega-2/`.

---

## Entrega 1 — Definições do projeto

**Curb Inteligente — Carga/Descarga Sem Caos** · Lente 5

Agendamento de janelas de carga/descarga, micro-hubs e regras digitais de meio-fio.

> **Pergunta-chave:** Como organizar a logística de entregas (carga/descarga, e-commerce, abastecimento de bares/restaurantes) com janelas, micro-hubs e regras digitais — minimizando conflito com pedestres, bikes e ônibus?

### 1. Contexto, usuário e problema

#### Usuário-alvo
Operadores logísticos, motoristas de entrega, lojistas e gestores de mobilidade/fiscalização que organizam janelas de carga e descarga, micro-hubs e autorizações de uso do meio-fio.

#### Problema
A logística urbana atua como "mobilidade invisível" que explode em horários críticos, gerando fricção operacional, restrição regulatória e assimetria entre moradores e comerciantes, além de disputas de espaço com pedestres, bicicletas e ônibus.

#### Objetivo da solução
Oferecer uma interface objetiva que aplique regras digitais de janelas e micro-hubs, calcule cobranças ou taxas de permanência quando aplicáveis e bloqueie conflitos de uso do meio-fio em tempo real.

### Arquivos desta entrega

| Arquivo | Conteúdo |
|---|---|
| [02-requisitos.md](./02-requisitos.md) | Requisitos funcionais e não funcionais |
| [03-regras-de-negocio.md](./03-regras-de-negocio.md) | Regras de negócio RN01–RN05 |
| [04-criterios-de-aceitacao.md](./04-criterios-de-aceitacao.md) | Critérios de aceitação CA01–CA05 |
| [05-escopo-e-backlog.md](./05-escopo-e-backlog.md) | Escopo da v0.1, fluxo principal e tarefas |
| [entrega-completa.md](./entrega-completa.md) | Documento integrado (Entrega 1 + Entrega 2) |

O documento original em PDF está em [`../docs/`](../docs/Documentacao_Integrada_Curb_Inteligente.pdf).

---

## 2. Requisitos do sistema

### Requisitos funcionais

| ID | Definição | Onde está no app |
|---|---|---|
| RF01 | Permitir informar responsável/operador, ponto/micro-hub ou vaga de meio-fio, data, horário de início, janela de duração e categoria da operação (carga/descarga, e-commerce, abastecimento de bares/restaurantes). | `app/index.html` (formulário "Nova janela") |
| RF02 | Permitir selecionar recursos e regras digitais (autorização via QR, apoio de micro-hub e/ou sensor/permissão digital) com atualização automática do resumo operacional e tarifário. | `app/index.html` (recursos e categoria) + `atualizarResumo()` em `app/script.js` |
| RF03 | Calcular e exibir em tempo real o detalhamento de janela e tarifa/taxa (valor base da janela, adicional de horário crítico/pico, recursos extras, abatimento por pacto/micro-hub e total) e as regras aplicadas. | `calcularTarifa()` em `app/regras.js` |
| RF04 | Validar campos obrigatórios e bloquear reservas com sobreposição de janela no mesmo ponto de carga/descarga ou micro-hub na mesma data. | `validarJanela()` e `confirmarJanela()` em `app/regras.js` |
| RF05 | Listar as janelas confirmadas na sessão atual, permitindo cancelar um agendamento e liberar o espaço. | Tabela "Janelas confirmadas" + `cancelarJanela()` em `app/regras.js` |

### Requisitos não funcionais

| ID | Definição | Como foi atendido |
|---|---|---|
| RNF01 | Executar diretamente no navegador (HTML, CSS e JavaScript puro), sem necessidade de servidor ou banco de dados externo na v0.1. | Sem bibliotecas, sem build, scripts clássicos com caminhos relativos. Basta abrir `app/index.html`. |
| RNF02 | Apresentar interface responsiva e clara para operação rápida em computador, tablet ou celular na via ou no balcão. | Layout em duas colunas que vira uma coluna abaixo de 800px (`app/styles.css`). Verificado em 375px de largura. |
| RNF03 | Persistir os agendamentos e permissões localmente no navegador por meio de localStorage. | `carregarJanelas()` / `salvarJanelas()` em `app/script.js` (chave `curb-inteligente-janelas-v01`). |

---

## 3. Regras de negócio

| ID | Definição | Função em `app/regras.js` |
|---|---|---|
| RN01 | Tarifa base por janela de 1h conforme o tipo de ponto/operação: **Micro-Hub = R$ 20,00/h**, **E-commerce / Ponto Compartilhado = R$ 30,00/h** e **Carga/Descarga Direta (Bares e Restaurantes) = R$ 40,00/h**. | `PONTOS`, `calcularValorBase()` |
| RN02 | Adicional de horário crítico de **20% sobre o valor base** da janela para operações com **início a partir das 18:00 (inclusive)**, reduzindo fricção com fluxo vespertino de pedestres, bikes e ônibus. | `ehHorarioCritico()`, `calcularAdicionalCritico()` |
| RN03 | Recursos digitais e operacionais possuem **taxa única por reserva**, independentemente da duração: **Credencial/QR de Autorização = R$ 5,00** e **Uso de Carrinho/Apoio Micro-Hub = R$ 10,00**. | `RECURSOS`, `calcularRecursosExtras()` |
| RN04 | Operações enquadradas em **Pacto Comércio / Fiscalização** recebem **desconto de 10%** aplicado sobre o subtotal (valor base + adicional de horário crítico + recursos extras). | `CATEGORIAS`, `calcularDesconto()` |
| RN05 | Bloqueio de sobreposição: não é permitido confirmar janela no mesmo ponto/micro-hub e data caso o intervalo de horário se cruze com uma reserva já ativa. | `janelasSeSobrepoem()`, `encontrarConflito()` |

### Decisões de implementação (interpretação das regras)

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

---

## 4. Critérios de aceitação

Cada critério descreve o cenário inicial no **Dado**, a ação no **Quando** e o resultado esperado no **Então**. Os resultados observados estão em [`../entrega-2/02-registro-de-testes.md`](../entrega-2/02-registro-de-testes.md).

| ID | Dado | Quando | Então | RF e RN |
|---|---|---|---|---|
| CA01 | A tela inicial do Curb Inteligente aberta com o formulário padrão. | O operador seleciona Carga/Descarga Direta (R$ 40/h), duração de 2h, início às 14:00, recurso QR de Autorização e categoria Padrão. | O resumo exibe base de R$ 80,00, extra de R$ 5,00 e total a pagar de R$ 85,00. | RF01, RF02, RF03, RN01, RN03 |
| CA02 | O formulário preenchido para Micro-Hub (R$ 20/h) por 1h com QR e Carrinho/Apoio. | O operador altera o horário para 19:00 e a categoria para Pacto Comércio / Fiscalização. | O sistema soma R$ 4,00 de adicional de horário crítico (20%), R$ 15,00 de extras, aplica −R$ 3,90 de desconto (10%) e exibe total de R$ 35,10. | RF01, RF02, RF03, RN01, RN02, RN03, RN04 |
| CA03 | O campo Responsável / Operador em branco. | O operador clica no botão Confirmar Janela. | O sistema bloqueia o envio e exibe o alerta "Informe o nome do responsável pela janela de carga/descarga." | RF04 |
| CA04 | Uma janela já confirmada para Carga/Descarga Direta no dia 25/11/2026 das 14:00 às 16:00. | O operador tenta confirmar outra janela para o mesmo ponto no mesmo dia às 15:00 por 1h. | O sistema bloqueia o agendamento e exibe o alerta de conflito de horário (RN05). | RF04, RN05 |
| CA05 | Uma janela confirmada visível na tabela Janelas Confirmadas. | O operador clica no botão Cancelar da respectiva linha. | A janela é removida da lista e o horário volta a ficar livre para novo agendamento. | RF05, RN05 |

---

## 5. Escopo e tecnologia da primeira versão (v0.1)

O que entra na v0.1 e o que fica fora desta entrega. O escopo pode mudar nas próximas versões, conforme o grupo testa e melhora o app.

| Incluído na v0.1 | Fora da v0.1 |
|---|---|
| Formulário de agendamento com seleção de ponto/micro-hub, data, horário, duração, recursos e categoria. | Login, cadastro de múltiplos fiscais/operadores e controle de permissões. |
| Cálculo financeiro e de janela em tempo real com regras discriminadas (RN01 a RN04). | Pagamento online integrado (PIX/cartão) e emissão de guia fiscal. |
| Validação de campos obrigatórios e bloqueio de conflito de janela (RN05). | Grade visual semanal interativa com vagas livres e ocupadas. |
| Lista de janelas confirmadas com opção de cancelamento e persistência local (localStorage). | Banco de dados em nuvem sincronizado entre vários dispositivos. |
| Interface web estática responsiva compatível com publicação estática. | Exportação de comprovante em PDF e envio automático via WhatsApp. |

**Tecnologia:** HTML, CSS e JavaScript puro, sem bibliotecas, sem servidor e sem etapa de build.

### Fluxo principal planejado

1. **Entrada:** o operador preenche o nome do responsável e escolhe ponto/micro-hub, data, horário de início, duração, recursos e categoria da operação.
2. **Processamento:** o sistema calcula tarifas, acréscimos e descontos em tempo real e, ao confirmar, verifica se há sobreposição de horário.
3. **Saída:** o sistema exibe o resumo financeiro detalhado, adiciona a janela na tabela ativa e salva os dados localmente no navegador.

### 6. Tarefas e responsáveis

> Substituam "Integrante 1–4" pelos nomes e usuários do GitHub de cada pessoa.

| Integrante | Tarefa / responsabilidade | Artefatos no repositório |
|---|---|---|
| Integrante 1 | Levantamento do problema, usuário, requisitos e regras de negócio (conexão MINTE: múltiplas inteligências espacial, interpessoal e lógico-matemática). | `entrega-1/README.md`, `02-requisitos.md`, `03-regras-de-negocio.md` |
| Integrante 2 | Escrita dos critérios de aceitação, escopo e interface HTML/CSS da v0.1 (foco em micro-hubs e "curb booking"). | `entrega-1/04-criterios-de-aceitacao.md`, `05-escopo-e-backlog.md`, `app/index.html`, `app/styles.css` |
| Integrante 3 | Implementação da lógica de cálculo tarifário (RN01–RN04) e bloqueio de conflito (RN05). | `app/regras.js`, `app/script.js` (localStorage) |
| Integrante 4 | Execução dos testes reproduzíveis, proposta da v0.2 (permissões digitais, sensores, roteirização e QR para autorização) e publicação. | `app/tests.html`, `app/tests.js`, `entrega-2/README.md`, `02-registro-de-testes.md`, `03-proposta-v02.md` |

---

## 7. Registro dos testes realizados (v0.1)

Testes reproduzíveis sobre o protótipo `app/index.html` para validar as regras de negócio e os critérios de aceitação.

**Ambiente da execução registrada abaixo:** navegador Chromium, app servido localmente (`http://localhost`), em 30/11/2026, com o localStorage vazio no início.

> **Importante para a equipe:** o professor pede que cada um saiba explicar e reproduzir os testes. Quem ficou responsável pelos testes (Integrante 4) deve **executar de novo** os passos abaixo no próprio computador. Se algum resultado for diferente, registre o que viu de verdade.

### Parte A — Testes manuais da interface (CT01–CT05)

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

### Parte B — Testes automáticos das regras (`app/tests.html`)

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

### Parte C — Reexecução pela equipe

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

### Limitações dos testes

- Os testes da interface foram executados em **um** navegador (Chromium). Firefox e Safari não foram testados.
- O teste de celular foi feito simulando a largura de 375px no navegador, não num aparelho real.
- Os dados ficam no localStorage **daquele** navegador. Outro computador ou uma aba anônima começa vazio.

---

## 8. Proposta de melhoria para a v0.2

> Proposta do grupo, que pode ser ajustada depois da devolutiva da apresentação da v0.1. **Nada disto foi implementado na v0.1.**

### Proposta de evolução

Ao escolher o ponto de carga/descarga ou micro-hub e a data no formulário, o app passa a:

- exibir uma grade visual com os horários livres e ocupados do dia;
- sugerir automaticamente o próximo horário disponível em caso de conflito;
- gerar um comprovante resumido para envio ao operador/cliente.

### Funcionalidades e regras propostas

| ID | Definição |
|---|---|
| RF06 | Mostrar grade visual de disponibilidade por hora (08:00 às 22:00) do ponto/micro-hub e data selecionados. |
| RF07 | Sugerir o próximo horário livre quando houver conflito e gerar comprovante de autorização (com código QR/texto) copiável para WhatsApp. |
| RN06 | Cada bloco da grade representa 1 hora cheia de operação, exibindo status Livre ou Ocupado conforme as janelas ativas. |
| RN07 | A sugestão automática busca o primeiro intervalo livre contínuo com a mesma duração solicitada pela operação no mesmo dia, a partir do horário desejado. |
| RN08 | Operações recorrentes via micro-hub / roteirização integrada recebem 15% de desconto sobre o valor base da janela, não acumulável com o desconto de Pacto Comércio / Fiscalização (RN04). |

### Caso de exceção

Se todos os horários do ponto escolhido já estiverem ocupados na data selecionada, o app mostra o aviso **"Sem horários livres neste ponto para a data escolhida"** e indica outro ponto ou micro-hub disponível no mesmo horário.

### Por onde começar (sugestão técnica)

- A função `encontrarConflito()` de `app/regras.js` já existe e pode ser reaproveitada para montar a grade da RF06 e a sugestão da RN07.
- Testes novos para RN06–RN08 devem entrar em `app/tests.js`, no mesmo formato dos atuais.
