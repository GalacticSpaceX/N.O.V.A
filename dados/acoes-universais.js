(function () {
  const POSICOES = {
    neutra: {
      id: "neutra",
      nome: "Neutra",
      resumo: "Sem bônus ou penalidades.",
      mods: { acerto: 0, dano: 0, defesa: 0, bloqueio: 0, esquiva: 0, movimento: 0 }
    },
    ataque: {
      id: "ataque",
      nome: "Ataque",
      resumo: "+2 Acerto e +2 Dano | -2 Defesa, Bloqueio e Esquiva.",
      mods: { acerto: 2, dano: 2, defesa: -2, bloqueio: -2, esquiva: -2, movimento: 0 }
    },
    defesa: {
      id: "defesa",
      nome: "Defesa",
      resumo: "+2 Defesa, Bloqueio e Esquiva | -2 Acerto e -3m Movimento.",
      mods: { acerto: -2, dano: 0, defesa: 2, bloqueio: 2, esquiva: 2, movimento: -3 }
    }
  };

  const ACOES_BASE = [
    {
      id: "atacar",
      nome: "Atacar",
      tipo: "acao",
      custoEst: 0,
      rolavel: true,
      stat: "FOR",
      pericia: "luta",
      descricao: "Realiza 1 ataque básico com arma equipada ou desarmado (FOR para corpo a corpo ou DES para armas ágeis/distância)."
    },
    {
      id: "usar_skill",
      nome: "Usar Skill / Magia / Ação de Arma",
      tipo: "acao",
      custoEst: 0,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: "Executa habilidade de classe, origem, magia, oração, feitiçaria ou técnica da arma equipada (consome o tipo e custo da skill)."
    },
    {
      id: "manobra_fisica",
      nome: "Manobra Física",
      tipo: "acao",
      custoEst: 2,
      rolavel: true,
      stat: "FOR",
      pericia: "atletismo",
      descricao: "Empurrar (1,5m), Derrubar ou Agarrar alvo adjacente. Teste oposto de Atletismo contra Atletismo ou Acrobacia."
    },
    {
      id: "disparada",
      nome: "Disparada (Correr)",
      tipo: "acao",
      custoEst: 2,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: "Dobra o seu deslocamento disponível neste turno."
    },
    {
      id: "trocar_posicao",
      nome: "Trocar Posição",
      tipo: "bonus",
      custoEst: 0,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: "Alterna entre Neutra, Ataque ou Defesa (máximo 1 troca por turno)."
    },
    {
      id: "recuo",
      nome: "Recuo / Desengajar",
      tipo: "bonus",
      custoEst: 2,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: "Afasta-se do alcance inimigo sem provocar Ataque de Oportunidade."
    },
    {
      id: "beber_frasco",
      nome: "Beber Frasco / Consumível",
      tipo: "bonus",
      custoEst: 0,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: "Usa 1 carga de Frasco de Vida, Frasco de Foco ou consumível rápido."
    },
    {
      id: "trocar_arma",
      nome: "Trocar Arma / Empunhadura",
      tipo: "bonus",
      custoEst: 0,
      rolavel: false,
      stat: null,
      pericia: null,
      descricao: "Troca a arma em mãos ou alterna entre empunhadura de 1 mão e 2 mãos."
    },
    {
      id: "esconder",
      nome: "Esconder-se",
      tipo: "bonus",
      custoEst: 0,
      rolavel: true,
      stat: "DES",
      pericia: "furtividade",
      descricao: "Tenta ocultar-se usando cobertura ou penumbra (Furtividade vs. Percepção inimiga)."
    },
    {
      id: "bloquear_aparar",
      nome: "Bloquear / Aparar (Parry)",
      tipo: "reacao",
      custoEst: 2,
      rolavel: true,
      stat: "FTD",
      pericia: "postura",
      descricao: "2 EST para Bloquear (corta dano pela metade se passar) ou 3 EST para Aparar/Parry (anula o golpe e abre brecha)."
    },
    {
      id: "esquivar",
      nome: "Esquivar (Rolamento)",
      tipo: "reacao",
      custoEst: 3,
      rolavel: true,
      stat: "DES",
      pericia: "reflexos",
      descricao: "Tenta evitar o ataque rolando Reflexos/Acrobacia e desloca 1,5m (1 quadrado)."
    },
    {
      id: "ataque_oportunidade",
      nome: "Ataque de Oportunidade",
      tipo: "reacao",
      custoEst: 1,
      rolavel: true,
      stat: "FOR",
      pericia: "luta",
      descricao: "1 ataque básico imediato quando um inimigo sai do seu alcance corpo a corpo sem usar Recuo."
    }
  ];

  function calcularEconomiaTurno(maculado) {
    const origem = String((maculado && maculado.origemId) || "").toLowerCase();
    const extrasBonus = Number((maculado && maculado.acoesBonusExtras) || 0);
    const extrasAcao = Number((maculado && maculado.acoesExtras) || 0);
    const extrasReacao = Number((maculado && maculado.reacoesExtras) || 0);

    let acoes = 1 + extrasAcao;
    let acoesBonus = 1 + extrasBonus;
    let reacoes = 1 + extrasReacao;

    if (origem === "pigmeu") acoes += 1;
    if (origem === "aristocrata") acoesBonus += 1;

    return { acoes, acoesBonus, reacoes };
  }

  function criarEstadoTurno(maculado) {
    const max = calcularEconomiaTurno(maculado);
    return {
      posicao: (maculado && maculado.posicaoCombate) || "neutra",
      trocouPosicaoNoTurno: false,
      acoesMax: max.acoes,
      acoesAtuais: max.acoes,
      bonusMax: max.acoesBonus,
      bonusAtuais: max.acoesBonus,
      reacoesMax: max.reacoes,
      reacoesAtuais: max.reacoes
    };
  }

  window.NOVA_ACOES = {
    POSICOES,
    ACOES_BASE,
    listarPosicoes: () => Object.values(POSICOES),
    obterPosicao: (id) => POSICOES[id] || POSICOES.neutra,
    listarAcoes: () => ACOES_BASE.map((a) => ({ ...a })),
    calcularEconomiaTurno,
    criarEstadoTurno
  };
})();
