/*
 * Curb Inteligente — v0.1
 * tests.js: testes automáticos das regras de negócio, em JavaScript puro.
 * Usa apenas as funções públicas de CurbRegras (definidas em regras.js).
 */
(function () {
  "use strict";

  const R = CurbRegras;
  const resultados = [];

  // Compara esperado x observado (por valor, inclusive objetos e listas).
  function verificar(caso, descricao, esperado, observado) {
    const textoEsperado = JSON.stringify(esperado);
    const textoObservado = JSON.stringify(observado);
    resultados.push({
      caso: caso,
      descricao: descricao,
      esperado: textoEsperado,
      observado: textoObservado,
      aprovado: textoEsperado === textoObservado
    });
  }

  // Pega só os valores em centavos de um cálculo (facilita a comparação).
  function valores(tarifa) {
    return {
      base: tarifa.valorBaseCentavos,
      adicional: tarifa.adicionalCriticoCentavos,
      extras: tarifa.recursosExtrasCentavos,
      subtotal: tarifa.subtotalCentavos,
      desconto: tarifa.descontoCentavos,
      total: tarifa.totalCentavos
    };
  }

  // Dados válidos de exemplo; cada teste muda só o que precisa.
  function dadosBase(alteracoes) {
    return Object.assign({
      responsavel: "Carlos Silva",
      pontoId: "carga-direta",
      data: "2026-11-25",
      inicio: "14:00",
      duracaoHoras: "2",
      recursos: ["qr"],
      categoriaId: "padrao"
    }, alteracoes);
  }

  // Executa um teste isolado: se ele lançar erro, registra como reprovado em vez de parar tudo.
  function executar(caso, descricao, funcaoTeste) {
    try {
      funcaoTeste();
    } catch (erro) {
      resultados.push({ caso: caso, descricao: descricao + " (erro ao executar)", esperado: "sem erro", observado: String(erro), aprovado: false });
    }
  }

  // ---------------------------------------------------------------------------
  // Critérios de aceitação da documentação
  // ---------------------------------------------------------------------------

  executar("CA01", "Carga/Descarga Direta, 2h às 14:00, QR, Padrão", function () {
    const t = R.calcularTarifa(dadosBase());
    verificar("CA01", "Base R$ 80,00 + QR R$ 5,00 = total R$ 85,00",
      { base: 8000, adicional: 0, extras: 500, subtotal: 8500, desconto: 0, total: 8500 }, valores(t));
  });

  executar("CA02", "Micro-Hub 1h às 19:00, QR + Carrinho, Pacto", function () {
    const t = R.calcularTarifa(dadosBase({
      pontoId: "micro-hub", inicio: "19:00", duracaoHoras: "1", recursos: ["qr", "carrinho"], categoriaId: "pacto"
    }));
    verificar("CA02", "Base 20,00 + crítico 4,00 + extras 15,00 = 39,00; desconto 3,90; total R$ 35,10",
      { base: 2000, adicional: 400, extras: 1500, subtotal: 3900, desconto: 390, total: 3510 }, valores(t));
  });

  executar("CA03", "Responsável em branco", function () {
    const v = R.validarJanela(dadosBase({ responsavel: "" }));
    verificar("CA03", "Responsável vazio bloqueia com a mensagem da documentação",
      { valida: false, mensagem: "Informe o nome do responsável pela janela de carga/descarga." },
      { valida: v.valida, mensagem: v.erros[0] && v.erros[0].mensagem });
    const soEspacos = R.validarJanela(dadosBase({ responsavel: "    " }));
    verificar("CA03b", "Responsável só com espaços também é recusado", false, soEspacos.valida);
  });

  executar("CA04", "Conflito de horário no mesmo ponto e data", function () {
    const primeira = R.confirmarJanela(dadosBase(), [], "j1"); // 14:00–16:00
    const segunda = R.confirmarJanela(dadosBase({ responsavel: "Ana", inicio: "15:00", duracaoHoras: "1" }), primeira.janelas, "j2");
    verificar("CA04", "Janela 15:00–16:00 sobre 14:00–16:00 é bloqueada e a lista continua com 1 janela",
      { ok: false, campo: "conflito", quantidade: 1 },
      { ok: segunda.ok, campo: segunda.erros[0] && segunda.erros[0].campo, quantidade: segunda.janelas.length });
  });

  executar("CA05", "Cancelar libera o horário", function () {
    const primeira = R.confirmarJanela(dadosBase(), [], "j1");
    const depoisDeCancelar = R.cancelarJanela(primeira.janelas, "j1");
    const nova = R.confirmarJanela(dadosBase({ responsavel: "Ana", inicio: "15:00", duracaoHoras: "1" }), depoisDeCancelar, "j2");
    verificar("CA05", "Após cancelar, a lista fica vazia e o agendamento às 15:00 é aceito",
      { vaziaAposCancelar: true, novaAceita: true },
      { vaziaAposCancelar: depoisDeCancelar.length === 0, novaAceita: nova.ok });
  });

  // ---------------------------------------------------------------------------
  // RN01 — tarifa base por ponto
  // ---------------------------------------------------------------------------

  executar("RN01", "Tarifa base de cada ponto (1h, 10:00, sem extras)", function () {
    const base = function (pontoId) {
      return R.calcularTarifa(dadosBase({ pontoId: pontoId, inicio: "10:00", duracaoHoras: "1", recursos: [] })).valorBaseCentavos;
    };
    verificar("RN01", "Micro-Hub 2000, E-commerce 3000, Carga Direta 4000 (centavos)",
      [2000, 3000, 4000], [base("micro-hub"), base("ecommerce"), base("carga-direta")]);
    verificar("RN01b", "E-commerce por 3h = R$ 90,00", 9000,
      R.calcularTarifa(dadosBase({ pontoId: "ecommerce", inicio: "09:00", duracaoHoras: "3", recursos: [] })).valorBaseCentavos);
  });

  // ---------------------------------------------------------------------------
  // RN02 — horário crítico (limite 18:00 inclusive)
  // ---------------------------------------------------------------------------

  executar("RN02", "Limites do horário crítico", function () {
    const adicional = function (inicio) {
      return R.calcularTarifa(dadosBase({ pontoId: "micro-hub", inicio: inicio, duracaoHoras: "1", recursos: [] })).adicionalCriticoCentavos;
    };
    verificar("RN02a", "Início 17:59 → sem adicional", 0, adicional("17:59"));
    verificar("RN02b", "Início 18:00 (inclusive) → +20% (R$ 4,00 sobre R$ 20,00)", 400, adicional("18:00"));
    verificar("RN02c", "Início 18:01 → +20%", 400, adicional("18:01"));
    verificar("RN02d", "Início 17:00 com 2h (termina 19:00) → sem adicional, pois vale o INÍCIO", 0,
      R.calcularTarifa(dadosBase({ pontoId: "micro-hub", inicio: "17:00", duracaoHoras: "2", recursos: [] })).adicionalCriticoCentavos);
  });

  // ---------------------------------------------------------------------------
  // RN03 — recursos com taxa única
  // ---------------------------------------------------------------------------

  executar("RN03", "Recursos com taxa única", function () {
    verificar("RN03a", "Nenhum recurso = 0", 0, R.calcularRecursosExtras([]));
    verificar("RN03b", "QR + Carrinho = R$ 15,00", 1500, R.calcularRecursosExtras(["qr", "carrinho"]));
    verificar("RN03c", "Taxa não muda com a duração (QR em janela de 5h = R$ 5,00)", 500,
      R.calcularTarifa(dadosBase({ duracaoHoras: "5", inicio: "08:00" })).recursosExtrasCentavos);
    verificar("RN03d", "Recurso repetido é cobrado uma vez só", 500, R.calcularRecursosExtras(["qr", "qr"]));
  });

  // ---------------------------------------------------------------------------
  // RN04 — desconto do Pacto sobre o subtotal (arredondado uma vez)
  // ---------------------------------------------------------------------------

  executar("RN04", "Desconto do Pacto Comércio / Fiscalização", function () {
    verificar("RN04a", "Categoria Padrão: desconto 0", 0, R.calcularDesconto(8500, "padrao"));
    verificar("RN04b", "Pacto sobre 8500: desconto 850", 850, R.calcularDesconto(8500, "pacto"));
    verificar("RN04c", "Pacto sobre 3901: 390,1 → arredonda para 390", 390, R.calcularDesconto(3901, "pacto"));
    verificar("RN04d", "Pacto sobre 3905: 390,5 → arredonda para 391", 391, R.calcularDesconto(3905, "pacto"));
    const t = R.calcularTarifa(dadosBase({ pontoId: "ecommerce", inicio: "18:00", duracaoHoras: "1", recursos: ["qr"], categoriaId: "pacto" }));
    verificar("RN04e", "Desconto incide sobre base + crítico + extras (3000+600+500=4100 → −410 → 3690)",
      { subtotal: 4100, desconto: 410, total: 3690 },
      { subtotal: t.subtotalCentavos, desconto: t.descontoCentavos, total: t.totalCentavos });
  });

  // ---------------------------------------------------------------------------
  // RN05 — sobreposição (casos de borda)
  // ---------------------------------------------------------------------------

  executar("RN05", "Bordas do bloqueio de sobreposição", function () {
    const existente = R.confirmarJanela(dadosBase(), [], "j1").janelas; // carga-direta 25/11 14:00–16:00
    const tentar = function (alteracoes) {
      return R.confirmarJanela(dadosBase(Object.assign({ responsavel: "Teste" }, alteracoes)), existente, "jx").ok;
    };
    verificar("RN05a", "Encostada depois (16:00–17:00) é permitida", true, tentar({ inicio: "16:00", duracaoHoras: "1" }));
    verificar("RN05b", "Encostada antes (13:00–14:00) é permitida", true, tentar({ inicio: "13:00", duracaoHoras: "1" }));
    verificar("RN05c", "Começa antes e invade (13:00–15:00) é bloqueada", false, tentar({ inicio: "13:00", duracaoHoras: "2" }));
    verificar("RN05d", "Envolve a existente (13:00–17:00) é bloqueada", false, tentar({ inicio: "13:00", duracaoHoras: "4" }));
    verificar("RN05e", "Mesmo horário em OUTRO ponto é permitido", true, tentar({ pontoId: "micro-hub", inicio: "15:00", duracaoHoras: "1" }));
    verificar("RN05f", "Mesmo ponto e horário em OUTRA data é permitido", true, tentar({ data: "2026-11-26", inicio: "15:00", duracaoHoras: "1" }));
    const original = existente.slice();
    R.confirmarJanela(dadosBase({ responsavel: "Teste", inicio: "15:00" }), existente, "jy");
    verificar("RN05g", "Tentativa recusada não altera a lista original (continua com 1 janela, a j1)",
      original.map(function (j) { return j.id; }), existente.map(function (j) { return j.id; }));
  });

  // ---------------------------------------------------------------------------
  // RF04 — validação dos demais campos
  // ---------------------------------------------------------------------------

  executar("RF04", "Validação de duração e campos obrigatórios", function () {
    const duracaoAceita = function (valor) { return R.validarJanela(dadosBase({ duracaoHoras: valor, inicio: "08:00" })).valida; };
    verificar("RF04a", "Duração recusada: vazia, 0, -1, 1.5, \"1,5\", \"abc\"",
      [false, false, false, false, false, false],
      ["", "0", "-1", "1.5", "1,5", "abc"].map(duracaoAceita));
    verificar("RF04b", "Duração aceita: \"2\" e 3 (número)", [true, true], ["2", 3].map(duracaoAceita));
    verificar("RF04c", "Ponto fora da lista é recusado na lógica", "ponto",
      R.validarJanela(dadosBase({ pontoId: "ponto-falso" })).erros[0].campo);
    verificar("RF04d", "Recurso inexistente é recusado", "recursos",
      R.validarJanela(dadosBase({ recursos: ["drone"] })).erros[0].campo);
    verificar("RF04e", "Categoria inexistente é recusada", "categoria",
      R.validarJanela(dadosBase({ categoriaId: "vip" })).erros[0].campo);
    verificar("RF04f", "Data vazia e data impossível (31/02) são recusadas", [false, false],
      [R.validarJanela(dadosBase({ data: "" })).valida, R.validarJanela(dadosBase({ data: "2026-02-31" })).valida]);
    verificar("RF04g", "Horário inválido (25:00) é recusado", "inicio",
      R.validarJanela(dadosBase({ inicio: "25:00" })).erros[0].campo);
    verificar("RF04h", "Janela que passa da meia-noite (23:00 por 2h) é recusada; 22:00 por 2h é aceita",
      [false, true],
      [R.validarJanela(dadosBase({ inicio: "23:00", duracaoHoras: "2" })).valida,
       R.validarJanela(dadosBase({ inicio: "22:00", duracaoHoras: "2" })).valida]);
    verificar("RF04i", "Formulário completo e correto é válido", true, R.validarJanela(dadosBase()).valida);
  });

  // ---------------------------------------------------------------------------
  // Formatação
  // ---------------------------------------------------------------------------

  executar("FMT", "Formatação em reais", function () {
    verificar("FMT01", "Formatos brasileiros",
      ["R$ 0,00", "R$ 0,05", "R$ 85,00", "R$ 35,10", "R$ 3.510,00", "R$ 1.234.567,89"],
      [0, 5, 8500, 3510, 351000, 123456789].map(R.formatarMoeda));
    verificar("FMT02", "Data 2026-11-25 → 25/11/2026", "25/11/2026", R.formatarData("2026-11-25"));
  });

  // ---------------------------------------------------------------------------
  // Mostra o resultado na página
  // ---------------------------------------------------------------------------

  function mostrarResultados() {
    const corpo = document.getElementById("resultados");
    resultados.forEach(function (r) {
      const linha = document.createElement("tr");
      const celulas = [
        { texto: r.aprovado ? "✔ Aprovado" : "✘ Reprovado", classe: r.aprovado ? "aprovado" : "reprovado" },
        { texto: r.caso },
        { texto: r.descricao },
        { texto: r.esperado, codigo: true },
        { texto: r.observado, codigo: true }
      ];
      celulas.forEach(function (c) {
        const td = document.createElement("td");
        if (c.classe) td.className = c.classe;
        if (c.codigo) {
          const code = document.createElement("code");
          code.textContent = c.texto;
          td.appendChild(code);
        } else {
          td.textContent = c.texto;
        }
        linha.appendChild(td);
      });
      corpo.appendChild(linha);
    });

    const aprovados = resultados.filter(function (r) { return r.aprovado; }).length;
    const placar = document.getElementById("placar");
    placar.textContent = aprovados + " de " + resultados.length + " verificações aprovadas" +
      (aprovados === resultados.length ? " ✔" : " — há falhas, veja as linhas em vermelho");
    placar.className = "placar " + (aprovados === resultados.length ? "ok" : "falha");
  }

  mostrarResultados();
})();
