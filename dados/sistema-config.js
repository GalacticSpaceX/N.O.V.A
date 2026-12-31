/* =========================================================
   N.O.V.A • COROA DE CINZAS — MOTOR DE REGRAS BASE (v5.1)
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
    versaoRegras: '5.1',
    pvPorVig: 5,
    pmPorMen: 3,
    estPorFtd: 3,
    defesaBase: 10,
    movimentoPadraoMetros: 9,
    movimentoElfoMetros: 12,
    metrosPorQuadrado: 1.5,
    cargaPorFtd: 5,
    multiplicadorCargaHumano: 1.25,
    limiteModificacoesItem: 3,
    chromaBaseNivel1: 500,
    chromaPassoLinear: 200,
    chromaPassoQuadratico: 40,
    chromaArredondamento: 50,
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

  /* ---------- 5. Especializações & Marcos de Classe (v5.1) ---------- */
  const ESPECIALIZACOES = {
    guerreiro: {
      nivelRequerido: 15,
      opcoes: [
        {
          id: 'espadachim_magico',
          nome: 'Espadachim Mágico',
          eixo: 'FOR + INT',
          bonusStats: { INT: 5 },
          bonusResumo: '+5 INT',
          passivaNome: 'Lâmina do Desespero Arcano',
          passivaTipo: 'passiva',
          passivaCusto: 'Passiva',
          passivaDescricao: 'Quando seu PV estiver abaixo de 20%, soma seu atributo Físico (FOR) e Inteligência (INT) no cálculo.'
        },
        {
          id: 'mestre_espadachim',
          nome: 'Mestre Espadachim',
          eixo: 'FOR + DES',
          bonusStats: { DES: 5 },
          bonusResumo: '+5 DES',
          passivaNome: 'Corte de Duelo Supremo',
          passivaTipo: 'passiva',
          passivaCusto: 'Passiva',
          passivaDescricao: 'Causa +25% de dano contra inimigos do tipo Elite ou Boss.'
        },
        {
          id: 'paladino',
          nome: 'Paladino',
          eixo: 'FOR + FÉ',
          bonusStats: { FE: 5 },
          bonusPvPct: 10,
          usaFragmentosGraca: true,
          bonusResumo: '+5 FÉ • +10% PV Máx.',
          passivaNome: 'Voto da Graça Inabalável',
          passivaTipo: 'passiva',
          passivaCusto: 'Passiva',
          passivaDescricao: 'Concede +10% de PV máximo e libera o uso de Fragmentos de Graça.'
        },
        {
          id: 'cavaleiro',
          nome: 'Cavaleiro',
          eixo: 'DES + VIG',
          bonusStats: { DES: 10, VIG: 10 },
          bonusResumo: '+10 DES • +10 VIG',
          passivaNome: 'Investida Imaculada',
          passivaTipo: 'passiva',
          passivaCusto: 'Passiva',
          passivaDescricao: 'Soma +1d20 no dano enquanto estiver com PV superior a 80%.'
        }
      ]
    },
    barbaro: {
      nivelRequerido: 15,
      opcoes: [
        {
          id: 'berserker',
          nome: 'Berserker',
          eixo: 'VIG + FOR',
          bonusStats: { FOR: 10, VIG: 10 },
          bonusResumo: '+10 FOR • +10 VIG',
          passivaNome: 'Sangue em Fúria',
          passivaTipo: 'passiva',
          passivaCusto: 'Passiva',
          passivaDescricao: 'Soma 10% do PV perdido ao dano (ex.: perdeu 100 PV → soma +10 de dano).'
        },
        {
          id: 'sentinela',
          nome: 'Sentinela',
          eixo: 'FTD + VIG',
          bonusStats: { VIG: 5 },
          bonusResumo: '+5 VIG',
          passivaNome: 'Muralha Inquebrável',
          passivaTipo: 'acao_bonus',
          passivaCusto: '1x/Descanso Longo',
          passivaDescricao: 'Nega todo o dano recebido por 2 turnos, mas perde 50% do movimento durante o efeito.'
        },
        {
          id: 'bestial',
          nome: 'Bestial',
          eixo: 'FTD + ARC',
          bonusStats: { ARC: 5 },
          bonusResumo: '+5 ARC',
          passivaNome: 'Chamado do Urso',
          passivaTipo: 'acao',
          passivaCusto: '10 EST ou 1x/Desc. Longo',
          passivaDescricao: 'Invoca um Urso aliado para lutar ao seu lado (PV = FTD × 4, move 9m, ataca na escala FOR/FTD).'
        }
      ]
    },
    arqueiro: {
      nivelRequerido: 10,
      opcoes: [
        {
          id: 'arqueiro_magico',
          nome: 'Arqueiro Mágico',
          eixo: 'DES + INT',
          bonusStats: { MEN: 5 },
          bonusResumo: '+5 MEN (+15 PM base)',
          passivaNome: 'Disparo Arcano Preciso',
          passivaTipo: 'passiva',
          passivaCusto: 'Passiva',
          passivaDescricao: 'Concede +10 de dano fixo adicional em todos os acertos críticos.'
        },
        {
          id: 'cacador',
          nome: 'Caçador',
          eixo: 'DES + FTD',
          bonusStats: { FOR: 2, DES: 2, FTD: 2, VIG: 2 },
          bonusResumo: '+2 FOR, DES, FTD e VIG',
          passivaNome: 'Passo Etéreo',
          passivaTipo: 'acao_bonus',
          passivaCusto: '1x/Descanso Curto',
          passivaDescricao: 'Fica Intangível por 1 turno, atravessando ameaças e ignorando golpes físicos.'
        }
      ]
    },
    assassino: {
      nivelRequerido: 10,
      opcoes: [
        {
          id: 'assassino_elite',
          nome: 'Assassino de Elite',
          eixo: 'DES',
          bonusStats: {},
          bonusResumo: 'Foco puro em DES',
          passivaNome: 'Véu Invisível',
          passivaTipo: 'acao_bonus',
          passivaCusto: '1x/Descanso Curto',
          passivaDescricao: 'Fica Invisível por 3 turnos (encerra ao realizar um ataque).'
        },
        {
          id: 'templario',
          nome: 'Templário',
          eixo: 'DES + FÉ',
          bonusStats: { FE: 5 },
          bonusResumo: '+5 FÉ',
          passivaNome: 'Lâmina da Misericórdia',
          passivaTipo: 'passiva',
          passivaCusto: 'Passiva',
          passivaDescricao: 'Ao atacar aliados, cura 1d8 PV em vez de causar dano.'
        },
        {
          id: 'joker',
          nome: 'Joker',
          eixo: 'DES + INT',
          bonusStats: { INT: 5 },
          bonusResumo: '+5 INT',
          passivaNome: 'Golpe do Sifão',
          passivaTipo: 'passiva',
          passivaCusto: 'Passiva',
          passivaDescricao: 'Ao atacar aliados, recupera 1d6 PM em vez de causar dano.'
        }
      ]
    }
  };

  const MARCOS_CLASSE = {
    sacerdote: {
      5: 'Bênção da Graça (Ação | 6 PM | 1 turno)',
      10: 'Expulsar Profanos (Ação | 12 PM | 1 turno)',
      15: 'Fervor Inabalável (Passiva: +3 Def e Vantagem em concentração)',
      20: 'Santuário da Aurora (Ação | 18 PM | 2 turnos)',
      25: 'Graça do Mártir (Reação | 1x/Desc. Longo)',
      30: 'Voz dos Fragmentos (Orações mais rápidas +1 Fragmento extra)'
    },
    mago: {
      5: 'Escudo Arcano (Reação | 6 PM)',
      10: 'Expansão Mental: 3+1 espaços de Magia + Recuperação Arcana',
      15: 'Contra-Feitiço (Reação | 12 PM)',
      20: 'Ápice do Grimório: 4+1 espaços (teto) + Modelar Magia',
      25: 'Liberação do Cajado (Ação Bônus | 1x/Desc. Curto sem gastar PM)',
      30: 'Mente Cristalina (−25% PM na 1ª magia do turno e +2 acerto/CD)'
    },
    feiticeiro: {
      5: 'Pacto de Sangue (Ação Livre | PV → PM ou +1d20)',
      10: 'Selo Acelerado (Metamagia I | −1 turno de preparo)',
      15: 'Estouro Caótico (Explosão de 2d20 em 20 natural ou crítico recebido)',
      20: 'Selo Duplo (Metamagia II | duplica alvo único)',
      25: 'Ressonância Profana (Encantamentos ignoram Resistência comum)',
      30: 'Maré de Chroma (Selos máx. 1 turno e +5 PM por abate)'
    },
    druida: {
      5: 'Raízes Protetoras (Reação | 6 PM)',
      10: 'Elo de Cinza (Cinzas ganham PV extra e acompanham sua escala)',
      15: 'Comandar Matilha (Ação Bônus | 8 PM)',
      20: 'Dupla Evocação (2 Cinzas menores ou 1 Elite com −25% PM)',
      25: 'Fusão das Cinzas (Ação | 1x/Desc. Longo)',
      30: 'Soberano do Véu Cinza (Cinza age no mesmo turno da invocação)'
    },
    guerreiro: {
      5: 'Surto de Ação (Ação Livre | 1x/Desc. Curto)',
      10: 'Manobras Táticas (4 EST: Derrubar, Desarmar ou Provocar)',
      15: 'Especialização Marcial (Espadachim Mágico, Mestre, Paladino ou Cavaleiro)',
      20: 'Ataque Extra (Passiva: 1 golpe adicional ao Atacar)',
      25: 'Indomável + Marca da Especialização',
      30: 'Segundo Surto (2 cargas de Surto de Ação + Retomar Fôlego 2d20)'
    },
    barbaro: {
      5: 'Ataque Descuidado (Ação Livre | Vantagem mútua)',
      10: 'Sentido de Perigo (Vantagem em Reflexos +2 Iniciativa)',
      15: 'Especialização Primal (Berserker, Sentinela ou Bestial)',
      20: 'Brutalidade Crua (+1d20 extra em críticos corpo a corpo)',
      25: 'Fúria Apex (evolução da Especialização escolhida)',
      30: 'Fúria Eterna (4 cargas, dura 5 turnos, +2 EST ao sofrer dano)'
    },
    arqueiro: {
      5: 'Tiro Múltiplo / Rajada (Ação | 6 EST | 2 flechas)',
      10: 'Especialização de Caça (Arqueiro Mágico ou Caçador)',
      15: 'Disparo Debilitante (Ação | 8 EST)',
      20: 'Chuva de Flechas + Evolução da Especialização',
      25: 'Olho de Falcão (ignora cobertura leve/média +2 acerto)',
      30: 'Rajada Suprema (Ação | 18 EST | até 3 flechas)'
    },
    assassino: {
      5: 'Aplicar Veneno (Ação Bônus | 4 EST)',
      10: 'Especialização Sombria (Assassino de Elite, Templário ou Joker)',
      15: 'Esquiva Sobrenatural (Reação | 4 EST) + Ataque Furtivo sobe para +2d20',
      20: 'Evasão + Evolução da Especialização',
      25: 'Golpe Mortal (Vantagem e crítico 18–20 no 1º turno/surpresa)',
      30: 'Sombra Perfeita (Ataque Furtivo +3d20 e esconder em penumbra)'
    }
  };

  /* ---------- 6. Sistema de Nível & Chroma (Opção A — Curva Global Pura) ---------- */
  function formatarNumero(valor) {
    const n = Math.floor(Number(valor) || 0);
    return n.toLocaleString('pt-BR');
  }

  /* Custo(N -> N+1) = round_50(500 + 200*(N-1) + 40*(N-1)^2) */
  function calcularCustoNivel(nivelAtual = 1) {
    const n = Math.max(1, Math.floor(Number(nivelAtual) || 1));
    const bruto =
      CONSTANTES.chromaBaseNivel1 +
      CONSTANTES.chromaPassoLinear * (n - 1) +
      CONSTANTES.chromaPassoQuadratico * Math.pow(n - 1, 2);
    const passo = CONSTANTES.chromaArredondamento || 50;
    return Math.round(bruto / passo) * passo;
  }

  function calcularChromaAcumulado(nivelAlvo = 1) {
    const alvo = Math.max(1, Math.floor(Number(nivelAlvo) || 1));
    let total = 0;
    for (let i = 1; i < alvo; i += 1) {
      total += calcularCustoNivel(i);
    }
    return total;
  }

  /* Feiticeiro: +1% de ganho de Chroma a cada 10 pontos de ARC */
  function calcularBonusChromaFeiticeiro(classeId = '', valorArcano = 0) {
    if (String(classeId || '').trim().toLowerCase() !== 'feiticeiro') return 0;
    return Math.max(0, Math.floor(normalizarStat(valorArcano) / 10));
  }

  function aplicarBonusChroma(valorBase = 0, classeId = '', valorArcano = 0) {
    const base = Math.max(0, Math.floor(Number(valorBase) || 0));
    const percentualBonus = calcularBonusChromaFeiticeiro(classeId, valorArcano);
    const bonusExtra = Math.floor((base * percentualBonus) / 100);
    return {
      base,
      percentualBonus,
      bonusExtra,
      total: base + bonusExtra
    };
  }

  /* Trava de versão v5.0+: só prioriza clsDados.especializacoes em arquivos já migrados */
  function classeEhVersaoV5(clsDados) {
    if (!clsDados || clsDados.versao === undefined || clsDados.versao === null) return false;
    const texto = String(clsDados.versao).trim().replace(/^v/i, '');
    const numero = Number.parseFloat(texto);
    return Number.isFinite(numero) && numero >= 5;
  }

  function obterEspecializacoesClasse(classeId = '') {
    const chave = String(classeId || '').trim().toLowerCase();
    const clsDados = window.NOVA_CLASSES?.obterPorId?.(chave);
    if (
      classeEhVersaoV5(clsDados) &&
      clsDados.especializacoes &&
      Array.isArray(clsDados.especializacoes.opcoes) &&
      clsDados.especializacoes.opcoes.length > 0
    ) {
      return clsDados.especializacoes;
    }
    return ESPECIALIZACOES[chave] || null;
  }

  function obterEspecializacaoPorId(classeId = '', especializacaoId = '') {
    if (!especializacaoId) return null;
    const grupo = obterEspecializacoesClasse(classeId);
    if (!grupo || !Array.isArray(grupo.opcoes)) return null;
    return grupo.opcoes.find((e) => e.id === especializacaoId) || null;
  }

  /* Helper central para o bônus percentual de PV de Especialização (ex.: Paladino +10% PV) */
  function obterBonusPvPctEspecializacao(classeId = '', especializacaoId = '') {
    const esp = obterEspecializacaoPorId(classeId, especializacaoId);
    if (esp && Number(esp.bonusPvPct) > 0) return Number(esp.bonusPvPct);
    if (String(especializacaoId || '').trim().toLowerCase() === 'paladino') return 10;
    return 0;
  }

  function resolverBonusPvPctSemDuplicar(recursosCalculados = null, classeId = '', especializacaoId = '') {
    const pctEsperado = obterBonusPvPctEspecializacao(classeId, especializacaoId);
    if (pctEsperado <= 0) {
      return { jaAplicado: false, pct: 0, extraAdicionar: 0 };
    }

    const jaAplicado = Boolean(
      recursosCalculados &&
      (recursosCalculados.pvBonusPctAplicado ||
        Number(recursosCalculados.pvBonusPct || 0) >= pctEsperado ||
        Number(recursosCalculados.pvExtraPct || 0) > 0)
    );

    if (jaAplicado) {
      return {
        jaAplicado: true,
        pct: Number(recursosCalculados.pvBonusPct || pctEsperado),
        extraAdicionar: 0
      };
    }

    const baseCalculo = Number(recursosCalculados?.pvSubtotal || recursosCalculados?.pvMax || 0);
    return {
      jaAplicado: false,
      pct: pctEsperado,
      extraAdicionar: Math.floor((baseCalculo * pctEsperado) / 100)
    };
  }

  function obterInfoConjuracao(classeId = '', nivel = 1, statsEntrada = {}) {
    const chave = String(classeId || '').trim().toLowerCase();
    const nv = Math.max(1, Math.floor(Number(nivel) || 1));
    const stats = criarStatsPadrao(statsEntrada);

    if (chave === 'sacerdote') {
      return {
        tipo: 'Orações',
        statBase: 'FE',
        limiteTexto: 'Ilimitadas (dificuldade pelo Mestre)',
        execucao: 'Ação • Comum 0–1t / Rara+ 1–3t',
        aprendizado: 'Graças Menores',
        usaFragmentosGraca: true
      };
    }

    if (chave === 'mago') {
      const baseSlots = Math.min(4, 2 + Math.floor(nv / 10));
      return {
        tipo: 'Magias',
        statBase: 'INT',
        espacosBase: baseSlots,
        espacoCajado: 1,
        limiteTexto: `${baseSlots} + 1 (Cajado)`,
        execucao: 'Ação • Imediata (0 turnos)',
        aprendizado: 'Graças Menores (aprende/troca)'
      };
    }

    if (chave === 'feiticeiro') {
      const pct = calcularBonusChromaFeiticeiro('feiticeiro', stats.ARC);
      return {
        tipo: 'Encantamentos',
        statBase: 'ARC',
        limiteTexto: 'Máx. 10 (Selos)',
        execucao: 'Ação Bônus + Selo • 1–2 turnos',
        aprendizado: 'Graças Menores (aprende/troca)',
        bonusChromaPct: pct
      };
    }

    if (chave === 'druida') {
      return {
        tipo: 'Cinzas + Misto',
        statBase: 'FE/ARC',
        limiteTexto: 'Máx. 2 no total (Oração/Magia/Encant.)',
        execucao: 'Ação • Invocador por Cinzas',
        aprendizado: 'Graças Menores'
      };
    }

    return null;
  }

  function obterMarcosNivel(novoNivel, maculado = {}) {
    const nv = Math.max(1, Math.floor(Number(novoNivel) || 1));
    const origem = String(maculado.origemId || '').trim().toLowerCase();
    const classe = String(maculado.classeId || '').trim().toLowerCase();
    const marcos = [];

    /* Marcos de Origem */
    if (origem === 'humano' && nv % 10 === 0) {
      const usos = 1 + Math.floor(nv / 10);
      marcos.push({
        fonte: 'Origem (Humano)',
        texto: `Eco de Maestria sobe para ${usos}x por batalha!`
      });
    }

    if (origem === 'pigmeu' && (nv === 15 || nv === 30)) {
      const extraDados = nv === 30 ? '+3d20' : '+2d20';
      marcos.push({
        fonte: 'Origem (Pigmeu)',
        texto: `Golpe Quebra-Cinzas evolui para ${extraDados} de dano extra!`
      });
    }

    if (origem === 'aristocrata' && nv % 20 === 0) {
      marcos.push({
        fonte: 'Origem (Aristocrata)',
        texto: 'Ascensão da Casa desbloqueada: escolha +1 Ação Bônus permanente OU 1 habilidade da Árvore da sua Linhagem.'
      });
    }

    /* Marco de Especialização */
    const espGrupo = obterEspecializacoesClasse(classe);
    if (espGrupo && nv >= espGrupo.nivelRequerido && !maculado.especializacaoId) {
      marcos.push({
        fonte: 'Especialização',
        destaque: true,
        texto: `Especialização de Nível ${espGrupo.nivelRequerido} disponível para escolha!`
      });
    }

    /* Marcos de Classe */
    const clsMarcos = MARCOS_CLASSE[classe];
    if (clsMarcos && clsMarcos[nv]) {
      marcos.push({
        fonte: 'Classe',
        texto: clsMarcos[nv]
      });
    }

    /* Pós-Nível 30 */
    if (nv > 30 && (nv - 30) % 20 === 0) {
      marcos.push({
        fonte: 'Progressão Épica',
        texto: '+1 carga adicional em poderes de classe limitados por descanso.'
      });
    }

    return marcos;
  }

  /* ---------- 7. Helpers Centrais de Modificações de Itens (3 Slots — v5.1) ---------- */
  function criarStatsZerados() {
    const mapa = {};
    ATRIBUTOS.forEach((attr) => {
      mapa[attr.id] = 0;
    });
    return mapa;
  }

  function normalizarModificacao(mod = {}, indice = 0) {
    if (!mod || typeof mod !== 'object') return null;
    const b = (mod.bonus && typeof mod.bonus === 'object') ? mod.bonus : {};
    const bStatsOrig = (b.stats && typeof b.stats === 'object') ? b.stats : {};
    const stats = {};

    ATRIBUTOS.forEach((attr) => {
      const valAninhado = Number(bStatsOrig[attr.id] || 0);
      const valPlano = bStatsOrig[attr.id] === undefined ? Number(b[attr.id] || 0) : 0;
      const soma = Math.trunc(valAninhado + valPlano);
      if (soma !== 0) stats[attr.id] = soma;
    });

    return {
      id: String(mod.id || `mod_${indice + 1}`),
      nome: String(mod.nome || 'Modificação').trim() || 'Modificação',
      tipo: String(mod.tipo || 'melhoria').trim().toLowerCase(),
      descricao: String(mod.descricao || '').trim(),
      bonus: {
        stats,
        pv: Math.trunc(Number(b.pv || 0)),
        pm: Math.trunc(Number(b.pm || 0)),
        est: Math.trunc(Number(b.est || 0)),
        armadura: Math.trunc(Number(b.armadura || 0)),
        escudo: Math.trunc(Number(b.escudo || 0)),
        defesaOutros: Math.trunc(Number(b.defesaOutros || 0)),
        carga: Number(b.carga || 0),
        movimento: Number(b.movimento || 0),
        acerto: Math.trunc(Number(b.acerto || 0)),
        dano: Math.trunc(Number(b.dano || 0))
      }
    };
  }

  function normalizarModificacoesItem(item = {}) {
    const limite = Math.max(
      1,
      Math.floor(Number(item?.limiteModificacoes || CONSTANTES.limiteModificacoesItem || 3))
    );
    const listaBruta = Array.isArray(item?.modificacoes) ? item.modificacoes : [];
    const modificacoes = listaBruta
      .map((m, i) => normalizarModificacao(m, i))
      .filter(Boolean)
      .slice(0, limite);

    return {
      limite,
      ocupados: modificacoes.length,
      livres: Math.max(0, limite - modificacoes.length),
      modificacoes
    };
  }

  function coletarBonusModificacoes(inventario = [], opcoes = {}) {
    const apenasEquipados = opcoes.apenasEquipados !== false;
    const total = {
      stats: criarStatsZerados(),
      pv: 0,
      pm: 0,
      est: 0,
      armadura: 0,
      escudo: 0,
      defesaOutros: 0,
      carga: 0,
      movimento: 0,
      acerto: 0,
      dano: 0,
      qtdModsAplicadas: 0
    };

    const lista = Array.isArray(inventario) ? inventario : [];
    lista.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      if (apenasEquipados && !item.equipado) return;

      const norm = normalizarModificacoesItem(item);
      norm.modificacoes.forEach((mod) => {
        const b = mod.bonus || {};
        const bStats = b.stats || {};

        ATRIBUTOS.forEach((attr) => {
          total.stats[attr.id] += Number(bStats[attr.id] || 0);
        });

        total.pv += Number(b.pv || 0);
        total.pm += Number(b.pm || 0);
        total.est += Number(b.est || 0);
        total.armadura += Number(b.armadura || 0);
        total.escudo += Number(b.escudo || 0);
        total.defesaOutros += Number(b.defesaOutros || 0);
        total.carga += Number(b.carga || 0);
        total.movimento += Number(b.movimento || 0);
        total.acerto += Number(b.acerto || 0);
        total.dano += Number(b.dano || 0);
        total.qtdModsAplicadas += 1;
      });
    });

    return total;
  }

  /* ---------- 8. Cálculos da Régua Oficial (Opção 2) ---------- */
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

  /* ---------- 9. Fórmulas Derivadas da Ficha ---------- */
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
    const bonusPvPctExplicito = Number(extras.pvBonusPct || 0);
    const bonusPvPctEsp = extras.especializacaoId
      ? obterBonusPvPctEspecializacao(extras.classeId, extras.especializacaoId)
      : 0;
    const bonusPvPct = bonusPvPctExplicito > 0 ? bonusPvPctExplicito : bonusPvPctEsp;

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

    const pvSubtotal = Math.max(1, pvBase + bonusPv);
    const pvExtraPct = bonusPvPct > 0 ? Math.floor((pvSubtotal * bonusPvPct) / 100) : 0;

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
      pvSubtotal,
      pvBonusPct: bonusPvPct,
      pvExtraPct,
      pvBonusPctAplicado: bonusPvPct > 0,
      pvMax: Math.max(1, pvSubtotal + pvExtraPct),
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

  /* ---------- 10. Funções de Rolagem ---------- */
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

  /* ---------- 11. Exportação Global ---------- */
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
    ESPECIALIZACOES,
    MARCOS_CLASSE,
    normalizarStat,
    formatarSinal,
    formatarNumero,
    calcularCustoNivel,
    calcularChromaAcumulado,
    calcularBonusChromaFeiticeiro,
    aplicarBonusChroma,
    classeEhVersaoV5,
    obterEspecializacoesClasse,
    obterEspecializacaoPorId,
    obterBonusPvPctEspecializacao,
    resolverBonusPvPctSemDuplicar,
    obterInfoConjuracao,
    obterMarcosNivel,
    criarStatsZerados,
    normalizarModificacao,
    normalizarModificacoesItem,
    coletarBonusModificacoes,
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
