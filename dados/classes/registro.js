/* =========================================================
   N.O.V.A • COROA DE CINZAS — REGISTRO DE CLASSES (v5.0)
   Arquivo: dados/classes/registro.js
   Gerencia as 8 Classes Base (Temporada 1) e suas Especializações.
   Trava os statsBase iniciais oficiais (80 pts) e mantém
   compatibilidade com fichas legadas (paladino -> guerreiro).
   Exporta: window.NOVA_CLASSES
   ========================================================= */

(function () {
  'use strict';

  const mapaClasses = new Map();
  const ordemIds = [];

  /* Tabela oficial travada — 80 pontos por Classe Base (v5.0) */
  const STATS_BASE_OFICIAIS = {
    barbaro:    { VIG: 14, MEN: 7,  FTD: 15, FOR: 13, DES: 10, INT: 7,  FE: 7,  ARC: 7  },
    guerreiro:  { VIG: 12, MEN: 8,  FTD: 13, FOR: 13, DES: 13, INT: 7,  FE: 7,  ARC: 7  },
    feiticeiro: { VIG: 9,  MEN: 13, FTD: 8,  FOR: 7,  DES: 9,  INT: 11, FE: 8,  ARC: 15 },
    druida:     { VIG: 11, MEN: 11, FTD: 10, FOR: 8,  DES: 9,  INT: 8,  FE: 12, ARC: 11 },
    mago:       { VIG: 8,  MEN: 14, FTD: 8,  FOR: 7,  DES: 10, INT: 15, FE: 8,  ARC: 10 },
    sacerdote:  { VIG: 10, MEN: 13, FTD: 9,  FOR: 8,  DES: 8,  INT: 8,  FE: 15, ARC: 9  },
    arqueiro:   { VIG: 10, MEN: 9,  FTD: 12, FOR: 9,  DES: 15, INT: 8,  FE: 8,  ARC: 9  },
    assassino:  { VIG: 9,  MEN: 10, FTD: 10, FOR: 8,  DES: 15, INT: 9,  FE: 7,  ARC: 12 }
  };

  /* Marcos oficiais de Especialização (v5.0) */
  const NIVEIS_ESPECIALIZACAO = {
    barbaro: 15,
    guerreiro: 15,
    arqueiro: 10,
    assassino: 10
  };

  function normalizarId(id) {
    return String(id || '').trim().toLowerCase();
  }

  function normalizarHabilidade(hab) {
    if (!hab || typeof hab !== 'object') return hab;
    const nivel = hab.nivel !== undefined
      ? hab.nivel
      : (hab.nivelDesbloqueio !== undefined ? hab.nivelDesbloqueio : 1);
    return {
      ...hab,
      nivel: Number(nivel) || 1
    };
  }

  function normalizarClasse(classe) {
    if (!classe || !classe.id) return null;

    const id = normalizarId(classe.id);
    const statsOficiais = STATS_BASE_OFICIAIS[id] || null;
    const statsBase = statsOficiais
      ? { ...statsOficiais }
      : (classe.statsBase && typeof classe.statsBase === 'object' ? { ...classe.statsBase } : null);

    const listaHabsBruta = Array.isArray(classe.habilidades)
      ? classe.habilidades
      : (Array.isArray(classe.habilidadesIniciais) ? classe.habilidadesIniciais : []);

    const habilidades = listaHabsBruta.map(normalizarHabilidade);
    const habilidadesIniciais = Array.isArray(classe.habilidadesIniciais)
      ? classe.habilidadesIniciais.map(normalizarHabilidade)
      : habilidades.filter((h) => (h.nivel || 1) <= 1);

    const atributosChave = Array.isArray(classe.atributosChave)
      ? classe.atributosChave.slice()
      : [];

    const recursos = Array.isArray(classe.recursos) && classe.recursos.length > 0
      ? classe.recursos.slice()
      : atributosChave.slice();

    return {
      ...classe,
      id,
      temporadaId: normalizarId(classe.temporadaId || 'temp1'),
      resumo: classe.resumo || classe.descricao || '',
      descricao: classe.descricao || classe.resumo || '',
      atributosChave,
      recursos,
      statsBase,
      nivelEspecializacao: classe.nivelEspecializacao !== undefined
        ? classe.nivelEspecializacao
        : (NIVEIS_ESPECIALIZACAO[id] || null),
      habilidades,
      habilidadesIniciais,
      especializacoes: Array.isArray(classe.especializacoes) ? classe.especializacoes.slice() : [],
      progressao: Array.isArray(classe.progressao) ? classe.progressao.slice() : []
    };
  }

  function registrar(classe) {
    const registro = normalizarClasse(classe);
    if (!registro) {
      console.warn('[N.O.V.A] Tentativa de registrar classe sem id válido:', classe);
      return null;
    }

    if (!mapaClasses.has(registro.id)) {
      ordemIds.push(registro.id);
    }
    mapaClasses.set(registro.id, registro);
    return registro;
  }

  function listarTodas(extras) {
    const base = ordemIds.map((id) => mapaClasses.get(id)).filter(Boolean);
    if (!Array.isArray(extras) || extras.length === 0) return base;

    const vistos = new Set(base.map((c) => c.id));
    extras.forEach((item) => {
      const reg = normalizarClasse(item);
      if (reg && !vistos.has(reg.id)) {
        vistos.add(reg.id);
        base.push(reg);
      }
    });
    return base;
  }

  function listarPorTemporada(temporadaId, extras) {
    const todas = listarTodas(extras);
    if (!temporadaId) return todas;
    const alvo = normalizarId(temporadaId);
    return todas.filter((c) => normalizarId(c.temporadaId) === alvo);
  }

  function obterPorId(id, extras) {
    const chave = normalizarId(id);
    if (!chave) return null;
    if (mapaClasses.has(chave)) return mapaClasses.get(chave);

    if (Array.isArray(extras) && extras.length > 0) {
      const achadaExtra = extras.find((item) => normalizarId(item?.id) === chave);
      if (achadaExtra) return normalizarClasse(achadaExtra);
    }

    // Compatibilidade com fichas legadas criadas antes da v4.4
    if (chave === 'paladino' && mapaClasses.has('guerreiro')) {
      return mapaClasses.get('guerreiro');
    }
    return null;
  }

  function obterStatsBaseOficiais(classeId) {
    const chave = normalizarId(classeId);
    const mapa = STATS_BASE_OFICIAIS[chave];
    return mapa ? { ...mapa } : null;
  }

  function obterNivelEspecializacao(classeId) {
    const chave = normalizarId(classeId);
    return NIVEIS_ESPECIALIZACAO[chave] || null;
  }

  function listarEspecializacoes(classeId, extras) {
    const cls = obterPorId(classeId, extras);
    return cls && Array.isArray(cls.especializacoes) ? cls.especializacoes.slice() : [];
  }

  function obterEspecializacao(classeId, especializacaoId, extras) {
    const alvoEsp = normalizarId(especializacaoId);
    if (!alvoEsp) return null;

    if (classeId) {
      const lista = listarEspecializacoes(classeId, extras);
      const achada = lista.find((e) => normalizarId(e.id) === alvoEsp);
      if (achada) return achada;
    }

    for (const cls of listarTodas(extras)) {
      const achada = (cls.especializacoes || []).find((e) => normalizarId(e.id) === alvoEsp);
      if (achada) return achada;
    }
    return null;
  }

  window.NOVA_CLASSES = {
    VERSAO: '5.0',
    STATS_BASE_OFICIAIS,
    NIVEIS_ESPECIALIZACAO,
    registrar,
    listar: listarTodas,
    listarTodas,
    listarPorTemporada,
    obterPorId,
    obterStatsBaseOficiais,
    obterNivelEspecializacao,
    listarEspecializacoes,
    obterEspecializacao
  };
})();
