# 5. Escopo e tecnologia da primeira versão (v0.1)

O que entra na v0.1 e o que fica fora desta entrega. O escopo pode mudar nas próximas versões, conforme o grupo testa e melhora o app.

| Incluído na v0.1 | Fora da v0.1 |
|---|---|
| Formulário de agendamento com seleção de ponto/micro-hub, data, horário, duração, recursos e categoria. | Login, cadastro de múltiplos fiscais/operadores e controle de permissões. |
| Cálculo financeiro e de janela em tempo real com regras discriminadas (RN01 a RN04). | Pagamento online integrado (PIX/cartão) e emissão de guia fiscal. |
| Validação de campos obrigatórios e bloqueio de conflito de janela (RN05). | Grade visual semanal interativa com vagas livres e ocupadas. |
| Lista de janelas confirmadas com opção de cancelamento e persistência local (localStorage). | Banco de dados em nuvem sincronizado entre vários dispositivos. |
| Interface web estática responsiva compatível com publicação estática. | Exportação de comprovante em PDF e envio automático via WhatsApp. |

**Tecnologia:** HTML, CSS e JavaScript puro, sem bibliotecas, sem servidor e sem etapa de build.

## Fluxo principal planejado

1. **Entrada:** o operador preenche o nome do responsável e escolhe ponto/micro-hub, data, horário de início, duração, recursos e categoria da operação.
2. **Processamento:** o sistema calcula tarifas, acréscimos e descontos em tempo real e, ao confirmar, verifica se há sobreposição de horário.
3. **Saída:** o sistema exibe o resumo financeiro detalhado, adiciona a janela na tabela ativa e salva os dados localmente no navegador.

## 6. Tarefas e responsáveis

| Integrante (GitHub) | Tarefa / responsabilidade | Artefatos no repositório |
|---|---|---|
| @ppff-pixel | Integração do projeto: documentação das entregas 1 e 2, protótipo v0.1 e publicação. | `entrega-1/`, `entrega-2/README.md`, `02-registro-de-testes.md`, `03-proposta-v02.md`, `app/` |
| @dan1elrodrigues | Reexecução dos testes CT01 e CT03 e revisão da RN01/RN03 no código. | `entrega-2/testes-daniel.md` |
| @Viniciuslz31 | Reexecução dos testes CT02 e CT04 e revisão da RN02 no código. | `entrega-2/teste-vinicius.md` |
