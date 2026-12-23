/* =========================================================
   N.O.V.A • COROA DE CINZAS — MOTOR DE REGRAS BASE (v4.3)
   Arquivo: dados/sistema-config.js
   Exporta: window.NOVA_SISTEMA e window.NOVA.sistema
   ========================================================= */

(function () {
  'use strict';

  /* ---------- 1. Os 8 Atributos (Base Elden Ring) ---------- */
  const ATRIBUTOS = [
    {
      id: 'VIG',
      sigla: 'VIG',
      apelido: 'VIT',
      nome: 'Vigor',
      recurso: 'Vida (PV = VIG × 5)',
      descricao: 'Governa Pontos de Vida e resistência física contra golpes e venenos.'
    },
    {
      id: 'MEN',
      sigla: 'MEN',
      apelido: 'MEN',
      nome: 'Mente',
      recurso: 'Mana / Foco (PM = MEN × 3)',
      descricao: 'Governa Mana/Foco para magias, orações e técnicas místicas, além de resistência mental.'
    },
    {
      id: 'FTD',
      sigla: 'FTD',
      apelido: 'FTD',
      nome: 'Fortitude',
      recurso: 'Estamina (EST = FTD × 3)',
      descricao: 'Governa Estamina, Postura, Bloqueio e Capacidade de Carga.'
    },
    {
      id: 'FOR',
      sigla: 'FOR',
      apelido: 'FOR',
      nome: 'Força',
      recurso: 'Acerto / Dano Pesado',
      descricao: 'Requisitos e escala de armas pesadas, escudos grandes e testes de força bruta.'
    },
    {
      id: 'DES',
      sigla: 'DES',
      apelido: 'DES',
      nome: 'Destreza',
      recurso: 'Acerto / Dano Ágil',
      descricao: 'Requisitos e escala de armas leves/arcos, iniciativa, furtividade, montaria e defesa base.'
    },
    {
      id: 'INT',
      sigla: 'INT',
      apelido: 'INT',
      nome: 'Inteligência',
      recurso: 'Magias de Aeloren',
      descricao: 'Poder e requisitos das magias arcanas, saberes históricos, investigação e medicina/alquimia.'
    },
    {
      id: 'FE',
      sigla: 'FÉ',
      apelido: 'FÉ',
      nome: 'Fé',
      recurso: 'Orações de Azura',
      descricao: 'Poder e requisitos das orações, curas, bênçãos, sobrevivência e afinidade com as Graças.'
    },
    {
      id: 'ARC',
      sigla: 'ARC',
      apelido: 'ARC',
      nome: 'Arcano',
      recurso: 'Feitiçaria / Chroma',
      descricao: 'Feitiços proibidos, sangue, maldições, sorte em saques e extração de Chroma.'
    }
  ];

  const ATRIBUTOS_MAPA = Object.fromEntries(ATRIBUTOS.map((a) => [a.id, a]));

  /* ---------- 2. Constantes Ajustáveis de Regras ---------- */
  const CONSTANTES = {
    pvPorVig: 5,
    pmPorMen: 3,
    estPorFtd: 3,
    defesaBase: 10,
    movimentoPadraoMetros: 9,
    movimentoElfoMetros: 12,
    metrosPorQuadrado: 1.5,
    cargaPorFtd: 5,
    multiplicadorCargaHumano: 1.25,
    custosReferencia: {
      basica: '0 a 3 pts',
      comum: '5 a 8 pts',
      avancada: '12 a 18 pts',
      suprema: '25 a 35 pts'
    }
  };

  const GRAUS_TREINO = [
    { id: 'destreinado', nome: 'Destreinado', sigla: 'D', bonus: 0 },
    { id: 'treinado', nome: 'Treinado', sigla: 'T', bonus: 2 },
    { id: 'veterano', nome: 'Veterano', sigla: 'V', bonus: 5 },
    { id: 'mestre', nome: 'Mestre', sigla: 'M', bonus: 8 }
  ];

  const GRAUS_TREINO_MAPA = Object.fromEntries(GRAUS_TREINO.map((g) => [g.id, g]));

  /* ---------- 3. Perícias Medievais / Dark Fantasy ---------- */
  const PERICIAS = [
    /* FOR */
    { id: 'atletismo', nome: 'Atletismo', atributo: 'FOR', opcional: false },
    { id: 'luta', nome: 'Luta', atributo: 'FOR', opcional: false },

    /* DES */
    { id: 'acrobacia', nome: 'Acrobacia', atributo: 'DES', opcional: false },
    { id: 'furtividade', nome: 'Furtividade', atributo: 'DES', opcional: false },
    { id: 'iniciativa', nome: 'Iniciativa', atributo: 'DES', opcional: false },
    { id: 'ladinagem', nome: 'Ladinagem', atributo: 'DES', opcional: false },
    { id: 'montaria', nome: 'Montaria', atributo: 'DES', opcional: false },
    { id: 'pontaria', nome: 'Pontaria', atributo: 'DES', opcional: false },
    { id: 'reflexos', nome: 'Reflexos', atributo: 'DES', opcional: false },

    /* VIG */
    { id: 'resistencia_fisica', nome: 'Resistência Física', atributo: 'VIG', opcional: false },

    /* FTD */
    { id: 'postura_bloqueio', nome: 'Postura / Bloqueio', atributo: 'FTD', opcional: false },

    /* MEN */
    { id: 'enganacao', nome: 'Enganação', atributo: 'MEN', opcional: false },
    { id: 'intimidacao', nome: 'Intimidação', atributo: 'MEN', opcional: false },
    { id: 'intuicao', nome: 'Intuição', atributo: 'MEN', opcional: false },
    { id: 'percepcao', nome: 'Percepção', atributo: 'MEN', opcional: false },
    { id: 'persuasao', nome: 'Persuasão', atributo: 'MEN', opcional: false },
    { id: 'vontade', nome: 'Vontade', atributo: 'MEN', opcional: false },

    /* INT */
    { id: 'historia_saberes', nome: 'História / Saberes', atributo: 'INT', opcional: false },
    { id: 'investigacao', nome: 'Investigação', atributo: 'INT', opcional: false },
    { id: 'medicina_alquimia', nome: 'Medicina / Alquimia', atributo: 'INT', opcional: false },

    /* FÉ */
    { id: 'sobrevivencia', nome: 'Sobrevivência', atributo: 'FE', opcional: false },
    { id: 'teologia_religiao', nome: 'Teologia / Religião', atributo: 'FE', opcional: true },

    /* ARC */
    { id: 'ocultismo', nome: 'Ocultismo', atributo: 'ARC', opcional: true }
  ];

  const PERICIAS_MAPA = Object.fromEntries(PERICIAS.map((p) => [p.id, p]));

  /* ---------- 4. Economia de Turno e Raridades ---------- */
  const ECONOMIA_TURNO = [
    { id: 'acao', nome: 'Ação' },
    { id: 'acao_bonus', nome: 'Ação Bônus' },
    { id: 'reacao', nome: 'Reação' },
    { id: 'passiva', nome: 'Passiva' },
    { id: 'livre', nome: 'Livre' }
  ];

  const RARIDADES = [
    { id: 'comum', nome: 'Comum', exclusivaMestre: false },
    { id: 'raro', nome: 'Raro', exclusivaMestre: true },
    { id: 'oculto', nome: 'Oculto', exclusivaMestre: true }
  ];

  /* ---------- 5. Cálculos da Régua Oficial (Opção 2) ---------- */
  function normalizarStat(valor) {
    const num = Number(valor);
    if (!Number.isFinite(num)) return 10;
    return Math.max(1, Math.floor(num));
  }

  function formatarSinal(numero) {
    if (numero > 0) return `+${numero}`;
    if (numero < 0) return `${numero}`;
    return '+0';
  }

  function calcularTesteStat(valorStat) {
    const v = normalizarStat(valorStat);

    if (v <= 5) {
      return {
        valor: v,
        bonus: -2,
        desvantagemBase: true,
        formula: '2d20 (menor) - 2'
      };
    }

    if (v <= 7) {
      return {
        valor: v,
        bonus: -2,
        desvantagemBase: false,
        formula: '1d20 - 2'
      };
    }

    if (v <= 9) {
      return {
        valor: v,
        bonus: -1,
        desvantagemBase: false,
        formula: '1d20 - 1'
      };
    }

    const bonus = Math.floor((v - 10) / 5);
    return {
      valor: v,
      bonus,
      desvantagemBase: false,
      formula: bonus === 0 ? '1d20 + 0' : `1d20 + ${bonus}`
    };
  }

  function calcularEscalaDano(valorStat) {
    const v = normalizarStat(valorStat);

    if (v <= 7) {
      return {
        valor: v,
        qtdDados: 1,
        faces: 20,
        bonus: -2,
        maxTeorico: 18,
        formula: '1d20 - 2'
      };
    }

    if (v <= 9) {
      return {
        valor: v,
        qtdDados: 1,
        faces: 20,
        bonus: -1,
        maxTeorico: 19,
        formula: '1d20 - 1'
      };
    }

    let qtdDados = 1;
    if (v >= 70) qtdDados = 6;
    else if (v >= 55) qtdDados = 5;
    else if (v >= 40) qtdDados = 4;
    else if (v >= 30) qtdDados = 3;
    else if (v >= 20) qtdDados = 2;

    return {
      valor: v,
      qtdDados,
      faces: 20,
      bonus: 0,
      maxTeorico: qtdDados * 20,
      formula: `${qtdDados}d20`
    };
  }

  /* ---------- 6. Fórmulas Derivadas da Ficha ---------- */
  function criarStatsPadrao(parcial = {}) {
    const base = {};
    ATRIBUTOS.forEach((attr) => {
      base[attr.id] = normalizarStat(parcial[attr.id] !== undefined ? parcial[attr.id] : 10);
    });
    return base;
  }

  function calcularRecursos(statsEntrada = {}, extras = {}, origemId = '') {
    const stats = criarStatsPadrao(statsEntrada);
    const modDes = calcularTesteStat(stats.DES).bonus;

    const bonusPv = Number(extras.pv || 0);
    const bonusPm = Number(extras.pm || 0);
    const bonusEst = Number(extras.est || 0);
    const bonusArmadura = Number(extras.armadura || 0);
    const bonusEscudo = Number(extras.escudo || 0);
    const bonusDefesaOutros = Number(extras.defesaOutros || 0);
    const bonusCarga = Number(extras.carga || 0);
    const bonusMovimento = Number(extras.movimento || 0);

    const pvBase = stats.VIG * CONSTANTES.pvPorVig;
    const pmBase = stats.MEN * CONSTANTES.pmPorMen;
    const estBase = stats.FTD * CONSTANTES.estPorFtd;

    const origemChave = String(origemId || '').trim().toLowerCase();
    const movimentoBase = origemChave === 'elfo'
      ? CONSTANTES.movimentoElfoMetros
      : CONSTANTES.movimentoPadraoMetros;
    const movimentoTotal = Math.max(1.5, movimentoBase + bonusMovimento);

    let cargaBase = stats.FTD * CONSTANTES.cargaPorFtd;
    if (origemChave === 'humano') {
      cargaBase = Math.round(cargaBase * CONSTANTES.multiplicadorCargaHumano);
    }

    return {
      pvBase,
      pmBase,
      estBase,
      pvMax: Math.max(1, pvBase + bonusPv),
      pmMax: Math.max(0, pmBase + bonusPm),
      estMax: Math.max(0, estBase + bonusEst),
      defesa: CONSTANTES.defesaBase + modDes + bonusArmadura + bonusEscudo + bonusDefesaOutros,
      defesaDetalhes: {
        base: CONSTANTES.defesaBase,
        des: modDes,
        armadura: bonusArmadura,
        escudo: bonusEscudo,
        outros: bonusDefesaOutros
      },
      movimentoMetros: movimentoTotal,
      movimentoQuadrados: Math.floor(movimentoTotal / CONSTANTES.metrosPorQuadrado),
      cargaMax: Math.max(5, cargaBase + bonusCarga)
    };
  }

  function calcularPericia(periciaId, statsEntrada = {}, grauId = 'destreinado', outros = 0) {
    const pericia = PERICIAS_MAPA[periciaId];
    if (!pericia) return null;

    const stats = criarStatsPadrao(statsEntrada);
    const testeStat = calcularTesteStat(stats[pericia.atributo]);
    const grau = GRAUS_TREINO_MAPA[grauId] || GRAUS_TREINO_MAPA.destreinado;
    const bonusOutros = Number(outros) || 0;

    return {
      pericia,
      atributo: pericia.atributo,
      modStat: testeStat.bonus,
      desvantagemBase: testeStat.desvantagemBase,
      grau,
      bonusTreino: grau.bonus,
      outros: bonusOutros,
      total: testeStat.bonus + grau.bonus + bonusOutros
    };
  }

  /* ---------- 7. Funções de Rolagem ---------- */
  function sortearDado(faces = 20) {
    const f = Math.max(2, Math.floor(Number(faces) || 20));
    return Math.floor(Math.random() * f) + 1;
  }

  function resolverModoRolagem(modoEscolhido = 'normal', desvantagemBase = false) {
    if (!desvantagemBase) return modoEscolhido;
    if (modoEscolhido === 'vantagem') return 'normal';
    return 'desvantagem';
  }

  function origemSemErroCritico(origemId = '') {
    return String(origemId || '').trim().toLowerCase() === 'pigmeu';
  }

  /* Rolagem de Teste (1d20, Vantagem = 2d20 maior, Desvantagem = 2d20 menor)
     Pigmeus possuem 0% de chance de Erro Crítico (natural 1 não vira falha crítica). */
  function rolarTeste({
    bonus = 0,
    modo = 'normal',
    desvantagemBase = false,
    rotulo = 'Teste',
    semErroCritico = false,
    origemId = ''
  } = {}) {
    const modoEfetivo = resolverModoRolagem(modo, desvantagemBase);
    const mod = Number(bonus) || 0;
    const imuneErroCritico = Boolean(semErroCritico) || origemSemErroCritico(origemId);

    let dados;
    let escolhido;

    if (modoEfetivo === 'vantagem') {
      dados = [sortearDado(20), sortearDado(20)];
      escolhido = Math.max(dados[0], dados[1]);
    } else if (modoEfetivo === 'desvantagem') {
      dados = [sortearDado(20), sortearDado(20)];
      escolhido = Math.min(dados[0], dados[1]);
    } else {
      dados = [sortearDado(20)];
      escolhido = dados[0];
    }

    const total = escolhido + mod;
    const tirouUmNatural = escolhido === 1;

    return {
      tipo: 'teste',
      rotulo,
      modo: modoEfetivo,
      dados,
      escolhido,
      bonus: mod,
      total,
      critico: escolhido === 20,
      falhaCritica: tirouUmNatural && !imuneErroCritico,
      erroCriticoAnulado: tirouUmNatural && imuneErroCritico,
      formula: `${dados.length}d20${mod !== 0 ? ` ${formatarSinal(mod)}` : ''}`
    };
  }

  /* Rolagem de Dano / Cura / Poder (soma de 1d20 até 6d20 + bônus) */
  function rolarDano({
    valorStat = null,
    qtdDados = null,
    faces = 20,
    bonus = 0,
    critico = false,
    rotulo = 'Dano'
  } = {}) {
    let qtd = Number(qtdDados);
    let mod = Number(bonus) || 0;

    if ((!Number.isFinite(qtd) || qtd < 1) && valorStat !== null) {
      const escala = calcularEscalaDano(valorStat);
      qtd = escala.qtdDados;
      mod += escala.bonus;
    }

    qtd = Math.min(12, Math.max(1, Math.floor(qtd || 1)));
    const dadosFinais = critico ? qtd * 2 : qtd;
    const dados = [];

    for (let i = 0; i < dadosFinais; i += 1) {
      dados.push(sortearDado(faces));
    }

    const somaDados = dados.reduce((acc, n) => acc + n, 0);
    const total = Math.max(1, somaDados + mod);

    return {
      tipo: 'dano',
      rotulo,
      qtdDadosBase: qtd,
      qtdDadosRolados: dadosFinais,
      faces,
      critico: Boolean(critico),
      dados,
      somaDados,
      bonus: mod,
      total,
      formula: `${dadosFinais}d${faces}${mod !== 0 ? ` ${formatarSinal(mod)}` : ''}`
    };
  }

  /* Rolagem de Iniciativa (1d20 + DES + Treino + Outros) */
  function rolarIniciativa(statsEntrada = {}, grauId = 'destreinado', outros = 0, opcoes = {}) {
    const calc = calcularPericia('iniciativa', statsEntrada, grauId, outros);
    const rolagem = rolarTeste({
      bonus: calc.total,
      modo: 'normal',
      desvantagemBase: calc.desvantagemBase,
      rotulo: 'Iniciativa',
      semErroCritico: Boolean(opcoes && opcoes.semErroCritico),
      origemId: (opcoes && opcoes.origemId) || ''
    });
    return {
      ...rolagem,
      detalhesPericia: calc
    };
  }

  /* ---------- 8. Exportação Global ---------- */
  const SISTEMA = {
    ATRIBUTOS,
    ATRIBUTOS_MAPA,
    CONSTANTES,
    GRAUS_TREINO,
    GRAUS_TREINO_MAPA,
    PERICIAS,
    PERICIAS_MAPA,
    ECONOMIA_TURNO,
    RARIDADES,
    normalizarStat,
    formatarSinal,
    criarStatsPadrao,
    calcularTesteStat,
    calcularEscalaDano,
    calcularRecursos,
    calcularPericia,
    sortearDado,
    origemSemErroCritico,
    rolarTeste,
    rolarDano,
    rolarIniciativa
  };

  window.NOVA_SISTEMA = SISTEMA;
  window.NOVA = Object.assign(window.NOVA || {}, { sistema: SISTEMA });
})();
