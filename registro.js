/* =========================================================
   N.O.V.A • COROA DE CINZAS — REGISTRO DE CLASSES (v4.4)
   Arquivo: dados/classes/registro.js
   Gerencia as 8 Classes Base (Temporada 1) e suas Especializações.
   Nota v4.4: Paladino migrado para Especialização do Guerreiro.
   Exporta: window.NOVA_CLASSES
   ========================================================= */

(function () {
  'use strict';

  const mapaClasses = new Map();
  const ordemIds = [];

  function normalizarId(id) {
    return String(id || '').trim().toLowerCase();
  }

  function registrar(classe) {
    if (!classe || !classe.id) {
      console.warn('[N.O.V.A] Tentativa de registrar classe sem id válido:', classe);
      return null;
    }

    const id = normalizarId(classe.id);
    const registro = {
      ...classe,
      id,
      temporadaId: classe.temporadaId || 'temp1',
      atributosChave: Array.isArray(classe.atributosChave) ? classe.atributosChave.slice() : [],
      habilidadesIniciais: Array.isArray(classe.habilidadesIniciais) ? classe.habilidadesIniciais.slice() : [],
      habilidades: Array.isArray(classe.habilidades)
        ? classe.habilidades.slice()
        : (Array.isArray(classe.habilidadesIniciais) ? classe.habilidadesIniciais.slice() : []),
      especializacoes: Array.isArray(classe.especializacoes) ? classe.especializacoes.slice() : [],
      progressao: Array.isArray(classe.progressao) ? classe.progressao.slice() : []
    };

    if (!mapaClasses.has(id)) {
      ordemIds.push(id);
    }
    mapaClasses.set(id, registro);
    return registro;
  }

  function listarTodas() {
    return ordemIds.map((id) => mapaClasses.get(id)).filter(Boolean);
  }

  function listarPorTemporada(temporadaId) {
    if (!temporadaId) return listarTodas();
    const alvo = normalizarId(temporadaId);
    return listarTodas().filter((c) => normalizarId(c.temporadaId) === alvo);
  }

  function obterPorId(id) {
    const chave = normalizarId(id);
    if (!chave) return null;
    if (mapaClasses.has(chave)) return mapaClasses.get(chave);
    // Compatibilidade com fichas legadas criadas antes da v4.4
    if (chave === 'paladino' && mapaClasses.has('guerreiro')) {
      return mapaClasses.get('guerreiro');
    }
    return null;
  }

  function listarEspecializacoes(classeId) {
    const cls = obterPorId(classeId);
    return cls && Array.isArray(cls.especializacoes) ? cls.especializacoes.slice() : [];
  }

  function obterEspecializacao(classeId, especializacaoId) {
    const alvoEsp = normalizarId(especializacaoId);
    if (!alvoEsp) return null;

    if (classeId) {
      const lista = listarEspecializacoes(classeId);
      const achada = lista.find((e) => normalizarId(e.id) === alvoEsp);
      if (achada) return achada;
    }

    for (const cls of listarTodas()) {
      const achada = (cls.especializacoes || []).find((e) => normalizarId(e.id) === alvoEsp);
      if (achada) return achada;
    }
    return null;
  }

  window.NOVA_CLASSES = {
    VERSAO: '4.4',
    NIVEL_ESPECIALIZACAO: 5,
    registrar,
    listar: listarTodas,
    listarTodas,
    listarPorTemporada,
    obterPorId,
    listarEspecializacoes,
    obterEspecializacao
  };
})();
