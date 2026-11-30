/*
 * Curb Inteligente — v0.1
 * script.js: INTERFACE (DOM). Aqui não há regra de negócio.
 *
 * Como a interface usa as regras:
 *   1. lerFormulario() junta os valores dos campos num objeto "dados".
 *   2. Para o resumo em tempo real, chamamos CurbRegras.validarCamposDoCalculo(dados)
 *      e, se não houver erro, CurbRegras.calcularTarifa(dados) — o retorno vira a tabela do resumo.
 *   3. Ao clicar em "Confirmar Janela", chamamos CurbRegras.confirmarJanela(dados, janelas, id).
 *      Se ok, guardamos a lista nova; se não, mostramos os erros retornados.
 *   4. O botão "Cancelar" chama CurbRegras.cancelarJanela(janelas, id).
 */
(function () {
  "use strict";

  const CHAVE_ARMAZENAMENTO = "curb-inteligente-janelas-v01";

  // Estado da tela: a lista de janelas confirmadas.
  let janelas = carregarJanelas();

  // Atalhos para os elementos da página
  const form = document.getElementById("form-janela");
  const campoResponsavel = document.getElementById("responsavel");
  const campoPonto = document.getElementById("ponto");
  const campoData = document.getElementById("data");
  const campoInicio = document.getElementById("inicio");
  const campoDuracao = document.getElementById("duracao");
  const listaRecursos = document.getElementById("lista-recursos");
  const listaCategorias = document.getElementById("lista-categorias");
  const areaMensagens = document.getElementById("mensagens");
  const areaResumo = document.getElementById("resumo");
  const corpoTabela = document.getElementById("corpo-tabela");
  const avisoTabelaVazia = document.getElementById("tabela-vazia");

  // Liga cada "campo" de erro ao elemento que deve ser destacado
  const elementoDoCampo = {
    responsavel: campoResponsavel,
    ponto: campoPonto,
    data: campoData,
    inicio: campoInicio,
    duracao: campoDuracao
  };

  // ---------------------------------------------------------------------------
  // Persistência local (RNF03)
  // ---------------------------------------------------------------------------

  function carregarJanelas() {
    try {
      const texto = localStorage.getItem(CHAVE_ARMAZENAMENTO);
      const lista = texto ? JSON.parse(texto) : [];
      // Ignora qualquer item salvo que não tenha o formato esperado
      return Array.isArray(lista) ? lista.filter(janelaSalvaValida) : [];
    } catch (erro) {
      return []; // navegador sem localStorage ou dado corrompido: começa vazio
    }
  }

  function janelaSalvaValida(janela) {
    return janela && typeof janela.id === "string" &&
      CurbRegras.buscarPonto(janela.pontoId) !== null &&
      typeof janela.data === "string" &&
      Number.isInteger(janela.inicioMinutos) && Number.isInteger(janela.fimMinutos) &&
      janela.tarifa && Number.isInteger(janela.tarifa.totalCentavos);
  }

  function salvarJanelas() {
    try {
      localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(janelas));
    } catch (erro) {
      // Se não for possível salvar, o app continua funcionando só nesta aba.
    }
  }

  // ---------------------------------------------------------------------------
  // Montagem inicial dos campos a partir dos dados fixos
  // ---------------------------------------------------------------------------

  function preencherOpcoes() {
    campoPonto.innerHTML = "";
    campoPonto.appendChild(new Option("Selecione o ponto…", ""));
    CurbRegras.PONTOS.forEach(function (ponto) {
      const texto = ponto.nome + " — " + CurbRegras.formatarMoeda(ponto.tarifaHoraCentavos) + "/h";
      campoPonto.appendChild(new Option(texto, ponto.id));
    });

    CurbRegras.RECURSOS.forEach(function (recurso) {
      listaRecursos.appendChild(criarOpcao("checkbox", "recursos", recurso.id,
        recurso.nome + " (" + CurbRegras.formatarMoeda(recurso.taxaCentavos) + ")", false));
    });

    CurbRegras.CATEGORIAS.forEach(function (categoria, indice) {
      const rotulo = categoria.descontoPercentual > 0
        ? categoria.nome + " (−" + categoria.descontoPercentual + "%)"
        : categoria.nome;
      listaCategorias.appendChild(criarOpcao("radio", "categoria", categoria.id, rotulo, indice === 0));
    });

    campoData.value = dataDeHoje();
  }

  function criarOpcao(tipo, nome, valor, texto, marcado) {
    const rotulo = document.createElement("label");
    const entrada = document.createElement("input");
    entrada.type = tipo;
    entrada.name = nome;
    entrada.value = valor;
    entrada.checked = marcado;
    rotulo.appendChild(entrada);
    rotulo.appendChild(document.createTextNode(texto));
    return rotulo;
  }

  function dataDeHoje() {
    const hoje = new Date();
    return hoje.getFullYear() + "-" +
      String(hoje.getMonth() + 1).padStart(2, "0") + "-" +
      String(hoje.getDate()).padStart(2, "0");
  }

  // ---------------------------------------------------------------------------
  // Leitura do formulário
  // ---------------------------------------------------------------------------

  function lerFormulario() {
    const recursosMarcados = form.querySelectorAll('input[name="recursos"]:checked');
    const categoriaMarcada = form.querySelector('input[name="categoria"]:checked');
    return {
      responsavel: campoResponsavel.value,
      pontoId: campoPonto.value,
      data: campoData.value,
      inicio: campoInicio.value,
      duracaoHoras: campoDuracao.value,
      recursos: Array.from(recursosMarcados).map(function (caixa) { return caixa.value; }),
      categoriaId: categoriaMarcada ? categoriaMarcada.value : ""
    };
  }

  // ---------------------------------------------------------------------------
  // Resumo em tempo real (RF02, RF03)
  // ---------------------------------------------------------------------------

  function atualizarResumo() {
    const dados = lerFormulario();
    const erros = CurbRegras.validarCamposDoCalculo(dados);
    if (erros.length > 0) {
      areaResumo.innerHTML = "";
      const aviso = document.createElement("p");
      aviso.className = "vazio";
      aviso.textContent = erros[0].mensagem;
      areaResumo.appendChild(aviso);
      return;
    }

    const tarifa = CurbRegras.calcularTarifa(dados);
    const ponto = CurbRegras.buscarPonto(dados.pontoId);
    const inicio = CurbRegras.horarioParaMinutos(dados.inicio);
    const duracao = CurbRegras.converterDuracao(dados.duracaoHoras);
    const moeda = CurbRegras.formatarMoeda;

    areaResumo.innerHTML = "";

    const janelaTexto = document.createElement("p");
    janelaTexto.className = "resumo-janela";
    janelaTexto.textContent = ponto.nome + " · " +
      CurbRegras.minutosParaHorario(inicio) + " às " +
      CurbRegras.minutosParaHorario(inicio + duracao * 60) + " (" + duracao + "h)";
    areaResumo.appendChild(janelaTexto);

    const linhas = [
      ["Valor base da janela", moeda(tarifa.valorBaseCentavos)],
      ["Adicional horário crítico (20%)", moeda(tarifa.adicionalCriticoCentavos)],
      ["Recursos extras", moeda(tarifa.recursosExtrasCentavos)],
      ["Subtotal", moeda(tarifa.subtotalCentavos)],
      ["Desconto Pacto (10%)", tarifa.descontoCentavos > 0 ? "−" + moeda(tarifa.descontoCentavos) : moeda(0)]
    ];

    const tabela = document.createElement("table");
    tabela.className = "resumo-tabela";
    linhas.forEach(function (linha) {
      tabela.appendChild(criarLinhaResumo(linha[0], linha[1], ""));
    });
    tabela.appendChild(criarLinhaResumo("Total a pagar", moeda(tarifa.totalCentavos), "total"));
    areaResumo.appendChild(tabela);

    const listaRegras = document.createElement("ul");
    listaRegras.className = "regras-aplicadas";
    tarifa.regrasAplicadas.forEach(function (regra) {
      const item = document.createElement("li");
      item.textContent = regra;
      listaRegras.appendChild(item);
    });
    areaResumo.appendChild(listaRegras);
  }

  function criarLinhaResumo(rotulo, valor, classe) {
    const linha = document.createElement("tr");
    if (classe) linha.className = classe;
    const cabecalho = document.createElement("th");
    cabecalho.scope = "row";
    cabecalho.textContent = rotulo;
    const celula = document.createElement("td");
    celula.textContent = valor;
    linha.appendChild(cabecalho);
    linha.appendChild(celula);
    return linha;
  }

  // ---------------------------------------------------------------------------
  // Mensagens e destaque de campos
  // ---------------------------------------------------------------------------

  function limparDestaques() {
    Object.keys(elementoDoCampo).forEach(function (campo) {
      elementoDoCampo[campo].removeAttribute("aria-invalid");
    });
  }

  function mostrarErros(erros) {
    limparDestaques();
    areaMensagens.innerHTML = "";
    const caixa = document.createElement("div");
    caixa.className = "mensagem erro";
    const lista = document.createElement("ul");
    erros.forEach(function (erro) {
      const item = document.createElement("li");
      item.textContent = erro.mensagem;
      lista.appendChild(item);
      if (elementoDoCampo[erro.campo]) {
        elementoDoCampo[erro.campo].setAttribute("aria-invalid", "true");
      }
    });
    caixa.appendChild(lista);
    areaMensagens.appendChild(caixa);

    // Leva o foco ao primeiro campo com problema (ajuda quem usa teclado)
    const primeiro = erros.map(function (erro) { return elementoDoCampo[erro.campo]; })
      .find(function (elemento) { return elemento; });
    if (primeiro) primeiro.focus();
  }

  function mostrarSucesso(texto) {
    limparDestaques();
    areaMensagens.innerHTML = "";
    const caixa = document.createElement("p");
    caixa.className = "mensagem sucesso";
    caixa.textContent = texto;
    areaMensagens.appendChild(caixa);
  }

  // ---------------------------------------------------------------------------
  // Tabela de janelas confirmadas (RF05)
  // ---------------------------------------------------------------------------

  function nomesDosRecursos(ids) {
    if (!ids || ids.length === 0) return "—";
    return ids.map(function (id) {
      const recurso = CurbRegras.buscarRecurso(id);
      return recurso ? recurso.nome : id;
    }).join(", ");
  }

  function renderizarTabela() {
    corpoTabela.innerHTML = "";
    // Mostra em ordem de data e horário
    const ordenadas = janelas.slice().sort(function (a, b) {
      return a.data === b.data ? a.inicioMinutos - b.inicioMinutos : (a.data < b.data ? -1 : 1);
    });

    ordenadas.forEach(function (janela) {
      const linha = document.createElement("tr");
      const ponto = CurbRegras.buscarPonto(janela.pontoId);
      const categoria = CurbRegras.buscarCategoria(janela.categoriaId);
      const celulas = [
        janela.responsavel,
        ponto.nome,
        CurbRegras.formatarData(janela.data),
        CurbRegras.minutosParaHorario(janela.inicioMinutos) + " às " + CurbRegras.minutosParaHorario(janela.fimMinutos),
        nomesDosRecursos(janela.recursos),
        categoria ? categoria.nome : "—"
      ];
      celulas.forEach(function (texto) {
        const celula = document.createElement("td");
        celula.textContent = texto;
        linha.appendChild(celula);
      });

      const celulaTotal = document.createElement("td");
      celulaTotal.className = "numero";
      celulaTotal.textContent = CurbRegras.formatarMoeda(janela.tarifa.totalCentavos);
      linha.appendChild(celulaTotal);

      const celulaAcao = document.createElement("td");
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "botao-cancelar";
      botao.textContent = "Cancelar";
      botao.setAttribute("aria-label", "Cancelar janela de " + janela.responsavel + " em " +
        CurbRegras.formatarData(janela.data) + " às " + CurbRegras.minutosParaHorario(janela.inicioMinutos));
      botao.addEventListener("click", function () { cancelar(janela.id); });
      celulaAcao.appendChild(botao);
      linha.appendChild(celulaAcao);

      corpoTabela.appendChild(linha);
    });

    avisoTabelaVazia.hidden = janelas.length > 0;
  }

  // ---------------------------------------------------------------------------
  // Ações do usuário
  // ---------------------------------------------------------------------------

  function gerarId() {
    return "j-" + Date.now() + "-" + Math.floor(Math.random() * 100000);
  }

  function confirmar(evento) {
    evento.preventDefault();
    const resultado = CurbRegras.confirmarJanela(lerFormulario(), janelas, gerarId());
    if (!resultado.ok) {
      mostrarErros(resultado.erros); // o pedido de agendamento é recusado; a lista não muda
      return;
    }
    janelas = resultado.janelas;
    salvarJanelas();
    renderizarTabela();
    const j = resultado.janela;
    mostrarSucesso("Janela confirmada para " + j.responsavel + ": " +
      CurbRegras.buscarPonto(j.pontoId).nome + ", " + CurbRegras.formatarData(j.data) + " das " +
      CurbRegras.minutosParaHorario(j.inicioMinutos) + " às " + CurbRegras.minutosParaHorario(j.fimMinutos) +
      ". Total: " + CurbRegras.formatarMoeda(j.tarifa.totalCentavos) + ".");
  }

  function cancelar(id) {
    const janela = janelas.find(function (item) { return item.id === id; });
    janelas = CurbRegras.cancelarJanela(janelas, id);
    salvarJanelas();
    renderizarTabela();
    if (janela) {
      mostrarSucesso("Janela de " + janela.responsavel + " cancelada. O horário das " +
        CurbRegras.minutosParaHorario(janela.inicioMinutos) + " às " +
        CurbRegras.minutosParaHorario(janela.fimMinutos) + " está livre novamente.");
    }
  }

  // ---------------------------------------------------------------------------
  // Início
  // ---------------------------------------------------------------------------

  preencherOpcoes();
  form.addEventListener("input", atualizarResumo);
  form.addEventListener("change", atualizarResumo);
  form.addEventListener("submit", confirmar);
  atualizarResumo();
  renderizarTabela();
})();
