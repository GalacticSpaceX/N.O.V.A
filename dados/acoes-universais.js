/* =========================================================
   N.O.V.A • COROA DE CINZAS — AÇÕES UNIVERSAIS & POSIÇÕES
   Arquivo: dados/acoes-universais.js
   Exporta: window.NOVA_ACOES e window.NOVA.acoes
   ========================================================= */

(function () {
  'use strict';

  const POSICOES = {
    neutra: {
      id: 'neutra',
      nome: 'Neutra',
      resumo: 'Sem bônus ou penalidades.',
      mods: { acerto: 0, dano: 0, defesa: 0, bloqueio: 0, esquiva: 0, movimento: 0 }
    },
    ataque: {
      id: 'ataque',
      nome: 'Ataque',
      resumo: '+2 Acerto e +2 Dano | -2 Defesa, Bloqueio e Esquiva.',
      mods: { acerto: 2, dano: 2, defesa: -2, bloqueio: -2, esquiva: -2, movimento: 0 }
    },
    defesa: {
      id: 'defesa',
      nome: 'Defesa',
      resumo: '+2 Defesa, Bloqueio e Esquiva | -2 Acerto e -3m Movimento.',
      mods: { acerto: -2, dano: 0, defesa: 2, bloqueio: 2, esquiva: 2, movimento: -3 }
    }
  };

  const ACOES_BASE = [
    {
      id: 'atacar',
      nome: 'Atacar',
      tipo: 'acao',
      custoEst: 0,
      rolavel: true,
      stat: 'FOR',
      pericia: 'luta',
      descricao: 'Realiza 1 ataque básico com arma equipada ou desarmado (FOR para corpo a corpo ou DES para armas ágeis/distância).'
    },
    {
      id: 'usar_skill',
      nome: 'Usar Skill / Magia / Ação de Arma',
      tipo: 'acao',
      custoEst: 0,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: 'Executa habilidade de classe, origem, magia, oração, feitiçaria ou técnica da arma equipada.'
    },
    {
      id: 'manobra_fisica',
      nome: 'Manobra Física',
      tipo: 'acao',
      custoEst: 2,
      rolavel: true,
      stat: 'FOR',
      pericia: 'atletismo',
      descricao: 'Empurrar (1,5m), Derrubar ou Agarrar alvo adjacente. Teste oposto de Atletismo contra Atletismo ou Acrobacia.'
    },
    {
      id: 'disparada',
      nome: 'Disparada (Correr)',
      tipo: 'acao',
      custoEst: 2,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: 'Dobra o seu deslocamento disponível neste turno.'
    },
    {
      id: 'trocar_posicao',
      nome: 'Trocar Posição',
      tipo: 'acao_bonus',
      custoEst: 0,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: 'Alterna entre Neutra, Ataque ou Defesa (máximo 1 troca por turno).'
    },
    {
      id: 'recuo',
      nome: 'Recuo / Desengajar',
      tipo: 'acao_bonus',
      custoEst: 2,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: 'Afasta-se do alcance inimigo sem provocar Ataque de Oportunidade.'
    },
    {
      id: 'beber_frasco',
      nome: 'Beber Frasco / Consumível',
      tipo: 'acao_bonus',
      custoEst: 0,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: 'Usa 1 carga de Frasco de Vida, Frasco de Foco ou consumível rápido.'
    },
    {
      id: 'trocar_arma',
      nome: 'Trocar Arma / Empunhadura',
      tipo: 'acao_bonus',
      custoEst: 0,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: 'Troca a arma em mãos ou alterna entre empunhadura de 1 mão e 2 mãos.'
    },
    {
      id: 'esconder',
      nome: 'Esconder-se',
      tipo: 'acao_bonus',
      custoEst: 0,
      rolavel: true,
      stat: 'DES',
      pericia: 'furtividade',
      descricao: 'Tenta ocultar-se usando cobertura ou penumbra (Furtividade vs. Percepção inimiga).'
    },
    {
      id: 'bloquear_aparar',
      nome: 'Bloquear / Aparar (Parry)',
      tipo: 'reacao',
      custoEst: 2,
      rolavel: true,
      stat: 'FTD',
      pericia: 'postura_bloqueio',
      descricao: '2 EST para Bloquear (corta dano pela metade) ou 3 EST para Aparar/Parry (anula o golpe e abre brecha).'
    },
    {
      id: 'esquivar',
      nome: 'Esquivar (Rolamento)',
      tipo: 'reacao',
      custoEst: 3,
      rolavel: true,
      stat: 'DES',
      pericia: 'reflexos',
      descricao: 'Tenta evitar o ataque rolando Reflexos/Acrobacia e desloca 1,5m (1 quadrado).'
    },
    {
      id: 'ataque_oportunidade',
      nome: 'Ataque de Oportunidade',
      tipo: 'reacao',
      custoEst: 1,
      rolavel: true,
      stat: 'FOR',
      pericia: 'luta',
      descricao: '1 ataque básico imediato quando um inimigo sai do seu alcance corpo a corpo sem usar Recuo.'
    }
  ];

  function calcularEconomiaTurno(maculado) {
    const origemId = String((maculado && maculado.origemId) || '').trim().toLowerCase();
    let base = { acoes: 1, acoesBonus: 1, reacoes: 1 };

    if (window.NOVA_ORIGENS && typeof window.NOVA_ORIGENS.obterEconomiaOrigem === 'function') {
      base = window.NOVA_ORIGENS.obterEconomiaOrigem(origemId);
    } else {
      if (origemId === 'pigmeu') base.acoes = 2;
      if (origemId === 'aristocrata') base.acoesBonus = 2;
    }

    const extrasAcao = Number((maculado && maculado.acoesExtras) || 0);
    const extrasBonus = Number((maculado && maculado.acoesBonusExtras) || 0);
    const extrasReacao = Number((maculado && maculado.reacoesExtras) || 0);

    return {
      acoes: Math.max(1, base.acoes + extrasAcao),
      acoesBonus: Math.max(1, base.acoesBonus + extrasBonus),
      reacoes: Math.max(1, base.reacoes + extrasReacao)
    };
  }

  function criarEstadoTurno(maculado) {
    const max = calcularEconomiaTurno(maculado);
    return {
      posicao: (maculado && maculado.posicaoCombate) || 'neutra',
      trocouPosicaoNoTurno: false,
      acoesMax: max.acoes,
      acoesAtuais: max.acoes,
      bonusMax: max.acoesBonus,
      bonusAtuais: max.acoesBonus,
      reacoesMax: max.reacoes,
      reacoesAtuais: max.reacoes
    };
  }

  const API_ACOES = {
    POSICOES,
    ACOES_BASE,
    listarPosicoes: () => Object.values(POSICOES),
    obterPosicao: (id) => POSICOES[id] || POSICOES.neutra,
    listarAcoes: () => ACOES_BASE.map((a) => ({ ...a })),
    calcularEconomiaTurno,
    criarEstadoTurno
  };

  window.NOVA_ACOES = API_ACOES;
  window.NOVA = Object.assign(window.NOVA || {}, { acoes: API_ACOES });
})();
