# 2. Requisitos do sistema

## Requisitos funcionais

| ID | Definição | Onde está no app |
|---|---|---|
| RF01 | Permitir informar responsável/operador, ponto/micro-hub ou vaga de meio-fio, data, horário de início, janela de duração e categoria da operação (carga/descarga, e-commerce, abastecimento de bares/restaurantes). | `app/index.html` (formulário "Nova janela") |
| RF02 | Permitir selecionar recursos e regras digitais (autorização via QR, apoio de micro-hub e/ou sensor/permissão digital) com atualização automática do resumo operacional e tarifário. | `app/index.html` (recursos e categoria) + `atualizarResumo()` em `app/script.js` |
| RF03 | Calcular e exibir em tempo real o detalhamento de janela e tarifa/taxa (valor base da janela, adicional de horário crítico/pico, recursos extras, abatimento por pacto/micro-hub e total) e as regras aplicadas. | `calcularTarifa()` em `app/regras.js` |
| RF04 | Validar campos obrigatórios e bloquear reservas com sobreposição de janela no mesmo ponto de carga/descarga ou micro-hub na mesma data. | `validarJanela()` e `confirmarJanela()` em `app/regras.js` |
| RF05 | Listar as janelas confirmadas na sessão atual, permitindo cancelar um agendamento e liberar o espaço. | Tabela "Janelas confirmadas" + `cancelarJanela()` em `app/regras.js` |

## Requisitos não funcionais

| ID | Definição | Como foi atendido |
|---|---|---|
| RNF01 | Executar diretamente no navegador (HTML, CSS e JavaScript puro), sem necessidade de servidor ou banco de dados externo na v0.1. | Sem bibliotecas, sem build, scripts clássicos com caminhos relativos. Basta abrir `app/index.html`. |
| RNF02 | Apresentar interface responsiva e clara para operação rápida em computador, tablet ou celular na via ou no balcão. | Layout em duas colunas que vira uma coluna abaixo de 800px (`app/styles.css`). Verificado em 375px de largura. |
| RNF03 | Persistir os agendamentos e permissões localmente no navegador por meio de localStorage. | `carregarJanelas()` / `salvarJanelas()` em `app/script.js` (chave `curb-inteligente-janelas-v01`). |
