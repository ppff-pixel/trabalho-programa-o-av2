/*
 * Curb Inteligente — v0.1
 * regras.js: REGRAS DE NEGÓCIO (sem nenhum acesso ao DOM).
 *
 * Tudo aqui pode ser testado isoladamente (veja tests.html).
 * A interface (script.js) só chama estas funções e mostra o retorno.
 *
 * Decisão importante: todo valor em dinheiro é guardado em CENTAVOS INTEIROS
 * (ex.: R$ 40,00 = 4000). Assim evitamos erros de arredondamento do JavaScript
 * com números decimais (0.1 + 0.2 !== 0.3).
 *
 * Para não espalhar nomes globais, tudo fica dentro do objeto CurbRegras.
 */
const CurbRegras = (function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Dados fixos (cardápio de pontos, recursos e categorias)
  // ---------------------------------------------------------------------------

  // RN01 — tarifa base por hora conforme o tipo de ponto/operação.
  const PONTOS = [
    { id: "micro-hub", nome: "Micro-Hub", tarifaHoraCentavos: 2000 },
    { id: "ecommerce", nome: "E-commerce / Ponto Compartilhado", tarifaHoraCentavos: 3000 },
    { id: "carga-direta", nome: "Carga/Descarga Direta (Bares e Restaurantes)", tarifaHoraCentavos: 4000 }
  ];

  // RN03 — recursos com taxa ÚNICA por reserva (não depende da duração).
  const RECURSOS = [
    { id: "qr", nome: "Credencial/QR de Autorização", taxaCentavos: 500 },
    { id: "carrinho", nome: "Uso de Carrinho/Apoio Micro-Hub", taxaCentavos: 1000 }
  ];

  // RN04 — categoria tarifária. Só o Pacto Comércio / Fiscalização tem desconto.
  const CATEGORIAS = [
    { id: "padrao", nome: "Padrão", descontoPercentual: 0 },
    { id: "pacto", nome: "Pacto Comércio / Fiscalização", descontoPercentual: 10 }
  ];

  // RN02 — horário crítico: início a partir das 18:00 (18:00 INCLUSIVE).
  const INICIO_HORARIO_CRITICO_MINUTOS = 18 * 60;
  const ADICIONAL_CRITICO_PERCENTUAL = 20;

  // A janela acontece dentro de um único dia (a data escolhida).
  const MINUTOS_NO_DIA = 24 * 60;

  // Mensagens exibidas ao operador (centralizadas para facilitar os testes).
  const MENSAGENS = {
    responsavel: "Informe o nome do responsável pela janela de carga/descarga.",
    ponto: "Selecione um ponto de carga/descarga ou micro-hub válido.",
    data: "Informe uma data válida.",
    inicio: "Informe um horário de início válido (HH:MM).",
    duracao: "A duração deve ser um número inteiro de horas maior que zero.",
    recursos: "Há um recurso inválido selecionado.",
    categoria: "Selecione uma categoria válida (Padrão ou Pacto Comércio / Fiscalização).",
    fimDoDia: "A janela precisa terminar até 24:00 do mesmo dia. Reduza a duração ou antecipe o início."
  };

  // ---------------------------------------------------------------------------
  // Buscas nos dados fixos
  // ---------------------------------------------------------------------------

  // Retorna o ponto com aquele id, ou null se não existir.
  function buscarPonto(id) {
    return PONTOS.find(function (ponto) { return ponto.id === id; }) || null;
  }

  function buscarRecurso(id) {
    return RECURSOS.find(function (recurso) { return recurso.id === id; }) || null;
  }

  function buscarCategoria(id) {
    return CATEGORIAS.find(function (categoria) { return categoria.id === id; }) || null;
  }

  // ---------------------------------------------------------------------------
  // Conversões e validações de campos
  // ---------------------------------------------------------------------------

  // "14:30" -> 870 (minutos desde 00:00). Retorna null se o formato for inválido.
  function horarioParaMinutos(texto) {
    if (typeof texto !== "string") return null;
    const partes = /^(\d{2}):(\d{2})$/.exec(texto.trim());
    if (!partes) return null;
    const horas = Number(partes[1]);
    const minutos = Number(partes[2]);
    if (horas > 23 || minutos > 59) return null;
    return horas * 60 + minutos;
  }

  // 870 -> "14:30". 1440 vira "24:00" (fim do dia).
  function minutosParaHorario(totalMinutos) {
    const horas = Math.floor(totalMinutos / 60);
    const minutos = totalMinutos % 60;
    return String(horas).padStart(2, "0") + ":" + String(minutos).padStart(2, "0");
  }

  // Aceita somente datas reais no formato AAAA-MM-DD (o formato do <input type="date">).
  function dataValida(texto) {
    if (typeof texto !== "string") return false;
    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
    if (!partes) return false;
    const ano = Number(partes[1]);
    const mes = Number(partes[2]);
    const dia = Number(partes[3]);
    const data = new Date(ano, mes - 1, dia);
    // Se o dia "transbordar" (ex.: 31/02), o Date muda o mês — então a data não existe.
    return data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
  }

  // "2026-11-25" -> "25/11/2026"
  function formatarData(texto) {
    const partes = texto.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
  }

  // Converte a duração para número inteiro de horas, ou null se for inválida.
  // Recusa vazio, zero, negativo, fracionário ("1.5") e texto ("abc").
  // Não usamos parseInt porque ele transformaria "1.5" em 1 silenciosamente.
  function converterDuracao(valor) {
    if (valor === null || valor === undefined) return null;
    const texto = String(valor).trim();
    if (!/^\d+$/.test(texto)) return null; // só dígitos: bloqueia "-1", "1.5", "abc", ""
    const horas = Number(texto);
    return horas > 0 ? horas : null;
  }

  // ---------------------------------------------------------------------------
  // Cálculo tarifário (RN01 a RN04) — tudo em centavos
  // ---------------------------------------------------------------------------

  // RN01: valor base = tarifa por hora do ponto x duração em horas.
  function calcularValorBase(tarifaHoraCentavos, duracaoHoras) {
    return tarifaHoraCentavos * duracaoHoras;
  }

  // RN02: o início é horário crítico se for a partir das 18:00 (inclusive).
  function ehHorarioCritico(inicioMinutos) {
    return inicioMinutos >= INICIO_HORARIO_CRITICO_MINUTOS;
  }

  // RN02: adicional de 20% sobre o valor base, só em horário crítico.
  function calcularAdicionalCritico(valorBaseCentavos, inicioMinutos) {
    if (!ehHorarioCritico(inicioMinutos)) return 0;
    return Math.round(valorBaseCentavos * ADICIONAL_CRITICO_PERCENTUAL / 100);
  }

  // RN03: soma das taxas únicas dos recursos escolhidos (ignora repetidos).
  function calcularRecursosExtras(recursoIds) {
    const semRepetidos = Array.from(new Set(recursoIds));
    return semRepetidos.reduce(function (soma, id) {
      const recurso = buscarRecurso(id);
      return recurso ? soma + recurso.taxaCentavos : soma;
    }, 0);
  }

  // RN04: desconto percentual da categoria sobre o subtotal,
  // arredondado UMA única vez para o centavo mais próximo.
  function calcularDesconto(subtotalCentavos, categoriaId) {
    const categoria = buscarCategoria(categoriaId);
    if (!categoria || categoria.descontoPercentual === 0) return 0;
    return Math.round(subtotalCentavos * categoria.descontoPercentual / 100);
  }

  // Junta todas as regras e devolve o detalhamento completo da tarifa.
  // Espera dados já validados (veja validarJanela).
  function calcularTarifa(dados) {
    const ponto = buscarPonto(dados.pontoId);
    const inicioMinutos = horarioParaMinutos(dados.inicio);
    const duracaoHoras = converterDuracao(dados.duracaoHoras);
    const recursoIds = dados.recursos || [];

    const valorBase = calcularValorBase(ponto.tarifaHoraCentavos, duracaoHoras);
    const adicionalCritico = calcularAdicionalCritico(valorBase, inicioMinutos);
    const recursosExtras = calcularRecursosExtras(recursoIds);
    // RN04: o subtotal inclui base + adicional de horário crítico + recursos extras.
    const subtotal = valorBase + adicionalCritico + recursosExtras;
    const desconto = calcularDesconto(subtotal, dados.categoriaId);
    const total = subtotal - desconto;

    // Lista legível das regras que influenciaram este cálculo.
    const regrasAplicadas = [
      "RN01: " + ponto.nome + " a " + formatarMoeda(ponto.tarifaHoraCentavos) + "/h x " + duracaoHoras + "h"
    ];
    if (adicionalCritico > 0) {
      regrasAplicadas.push("RN02: início a partir das 18:00, adicional de " + ADICIONAL_CRITICO_PERCENTUAL + "% sobre a base");
    }
    if (recursosExtras > 0) {
      regrasAplicadas.push("RN03: taxa única dos recursos selecionados");
    }
    if (desconto > 0) {
      regrasAplicadas.push("RN04: Pacto Comércio / Fiscalização, desconto de 10% sobre o subtotal");
    }

    return {
      valorBaseCentavos: valorBase,
      adicionalCriticoCentavos: adicionalCritico,
      recursosExtrasCentavos: recursosExtras,
      subtotalCentavos: subtotal,
      descontoCentavos: desconto,
      totalCentavos: total,
      horarioCritico: ehHorarioCritico(inicioMinutos),
      regrasAplicadas: regrasAplicadas
    };
  }

  // ---------------------------------------------------------------------------
  // Validação do formulário (RF04)
  // ---------------------------------------------------------------------------

  // Valida os campos usados no CÁLCULO (ponto, início, duração, recursos, categoria).
  // Usado pelo resumo em tempo real, que não depende do nome do responsável.
  function validarCamposDoCalculo(dados) {
    const erros = [];
    if (!buscarPonto(dados.pontoId)) {
      erros.push({ campo: "ponto", mensagem: MENSAGENS.ponto });
    }
    const inicioMinutos = horarioParaMinutos(dados.inicio);
    if (inicioMinutos === null) {
      erros.push({ campo: "inicio", mensagem: MENSAGENS.inicio });
    }
    const duracaoHoras = converterDuracao(dados.duracaoHoras);
    if (duracaoHoras === null) {
      erros.push({ campo: "duracao", mensagem: MENSAGENS.duracao });
    }
    const recursos = Array.isArray(dados.recursos) ? dados.recursos : [];
    const temRecursoInvalido = !Array.isArray(dados.recursos) ||
      recursos.some(function (id) { return !buscarRecurso(id); });
    if (temRecursoInvalido) {
      erros.push({ campo: "recursos", mensagem: MENSAGENS.recursos });
    }
    if (!buscarCategoria(dados.categoriaId)) {
      erros.push({ campo: "categoria", mensagem: MENSAGENS.categoria });
    }
    // A janela não pode passar da meia-noite (ela pertence a uma única data).
    if (inicioMinutos !== null && duracaoHoras !== null &&
        inicioMinutos + duracaoHoras * 60 > MINUTOS_NO_DIA) {
      erros.push({ campo: "duracao", mensagem: MENSAGENS.fimDoDia });
    }
    return erros;
  }

  // Valida TODOS os campos obrigatórios antes de confirmar uma janela.
  // Retorna { valida: true/false, erros: [{ campo, mensagem }] }.
  function validarJanela(dados) {
    const erros = [];
    const responsavel = typeof dados.responsavel === "string" ? dados.responsavel.trim() : "";
    if (responsavel === "") {
      erros.push({ campo: "responsavel", mensagem: MENSAGENS.responsavel });
    }
    if (!dataValida(dados.data)) {
      erros.push({ campo: "data", mensagem: MENSAGENS.data });
    }
    const errosDoCalculo = validarCamposDoCalculo(dados);
    return { valida: erros.length + errosDoCalculo.length === 0, erros: erros.concat(errosDoCalculo) };
  }

  // ---------------------------------------------------------------------------
  // Conflito de horário (RN05)
  // ---------------------------------------------------------------------------

  // Duas janelas se cruzam se forem no MESMO ponto, na MESMA data,
  // e uma começar antes da outra terminar.
  // Janelas "encostadas" (uma termina 16:00 e a outra começa 16:00) NÃO conflitam.
  function janelasSeSobrepoem(a, b) {
    if (a.pontoId !== b.pontoId || a.data !== b.data) return false;
    return a.inicioMinutos < b.fimMinutos && b.inicioMinutos < a.fimMinutos;
  }

  // Retorna a primeira janela ativa que conflita com a nova, ou null.
  function encontrarConflito(novaJanela, janelasAtivas) {
    return janelasAtivas.find(function (janela) {
      return janelasSeSobrepoem(novaJanela, janela);
    }) || null;
  }

  function mensagemDeConflito(conflito) {
    const ponto = buscarPonto(conflito.pontoId);
    return "Conflito de horário (RN05): o ponto " + ponto.nome + " já tem janela confirmada em " +
      formatarData(conflito.data) + " das " + minutosParaHorario(conflito.inicioMinutos) +
      " às " + minutosParaHorario(conflito.fimMinutos) + ". Escolha outro horário ou ponto.";
  }

  // ---------------------------------------------------------------------------
  // Confirmar e cancelar janelas (RF04, RF05)
  // ---------------------------------------------------------------------------

  // Monta o objeto da janela que será guardado na lista.
  function criarJanela(dados, id) {
    const inicioMinutos = horarioParaMinutos(dados.inicio);
    const duracaoHoras = converterDuracao(dados.duracaoHoras);
    return {
      id: id,
      responsavel: dados.responsavel.trim(),
      pontoId: dados.pontoId,
      data: dados.data,
      inicioMinutos: inicioMinutos,
      fimMinutos: inicioMinutos + duracaoHoras * 60,
      duracaoHoras: duracaoHoras,
      recursos: Array.from(new Set(dados.recursos)),
      categoriaId: dados.categoriaId,
      tarifa: calcularTarifa(dados)
    };
  }

  // Tenta confirmar uma janela. NÃO altera a lista recebida:
  // devolve uma lista nova quando dá certo.
  // Retorno: { ok, erros, janela, janelas }
  function confirmarJanela(dados, janelasAtivas, id) {
    const validacao = validarJanela(dados);
    if (!validacao.valida) {
      return { ok: false, erros: validacao.erros, janela: null, janelas: janelasAtivas };
    }
    const novaJanela = criarJanela(dados, id);
    const conflito = encontrarConflito(novaJanela, janelasAtivas);
    if (conflito) {
      return {
        ok: false,
        erros: [{ campo: "conflito", mensagem: mensagemDeConflito(conflito) }],
        janela: null,
        janelas: janelasAtivas
      };
    }
    return { ok: true, erros: [], janela: novaJanela, janelas: janelasAtivas.concat([novaJanela]) };
  }

  // RF05: remove a janela pelo id e devolve a lista nova (libera o horário).
  function cancelarJanela(janelasAtivas, id) {
    return janelasAtivas.filter(function (janela) { return janela.id !== id; });
  }

  // ---------------------------------------------------------------------------
  // Formatação
  // ---------------------------------------------------------------------------

  // 351000 -> "R$ 3.510,00". Recebe centavos inteiros (nunca texto formatado).
  function formatarMoeda(centavos) {
    const negativo = centavos < 0;
    const absoluto = Math.abs(centavos);
    const reais = Math.floor(absoluto / 100);
    const restoCentavos = String(absoluto % 100).padStart(2, "0");
    // Coloca ponto a cada 3 dígitos: 3510 -> "3.510"
    const reaisComMilhar = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return (negativo ? "-" : "") + "R$ " + reaisComMilhar + "," + restoCentavos;
  }

  // O que fica disponível para script.js e tests.js
  return {
    PONTOS: PONTOS,
    RECURSOS: RECURSOS,
    CATEGORIAS: CATEGORIAS,
    MENSAGENS: MENSAGENS,
    buscarPonto: buscarPonto,
    buscarRecurso: buscarRecurso,
    buscarCategoria: buscarCategoria,
    horarioParaMinutos: horarioParaMinutos,
    minutosParaHorario: minutosParaHorario,
    dataValida: dataValida,
    formatarData: formatarData,
    converterDuracao: converterDuracao,
    calcularValorBase: calcularValorBase,
    ehHorarioCritico: ehHorarioCritico,
    calcularAdicionalCritico: calcularAdicionalCritico,
    calcularRecursosExtras: calcularRecursosExtras,
    calcularDesconto: calcularDesconto,
    calcularTarifa: calcularTarifa,
    validarCamposDoCalculo: validarCamposDoCalculo,
    validarJanela: validarJanela,
    janelasSeSobrepoem: janelasSeSobrepoem,
    encontrarConflito: encontrarConflito,
    criarJanela: criarJanela,
    confirmarJanela: confirmarJanela,
    cancelarJanela: cancelarJanela,
    formatarMoeda: formatarMoeda
  };
})();
