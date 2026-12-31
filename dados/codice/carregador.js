/* =========================================================
   N.O.V.A • COROA DE CINZAS — CARREGADOR DEFINITIVO CÓDICE
   Arquivo: dados/codice/carregador.js
   Lê: dados/codice/indice.json + pacotes .json listados
   Exporta: window.NOVA_CODICE_DADOS e window.NOVA.codiceDados
   ========================================================= */

(function () {
  'use strict';

  const BASE_PASTA = 'dados/codice/';
  const ARQUIVO_INDICE = `${BASE_PASTA}indice.json`;
  const CHAVE_CUSTOM = 'nova_codice_custom_v1';

  let registrosJsonOficiais = [];
  let carregado = false;
  let promessaCarga = null;

  function normalizarTipo(reg) {
    const t = String(reg?.tipo || '').trim().toLowerCase();
    if (t === 'npc') return 'npc';
    if (t === 'lore' || t === 'local' || t === 'faccao') return 'lore';
    if (
      t === 'chefe' ||
      reg?.chefe ||
      (Array.isArray(reg?.fases) && reg.fases.length > 1)
    ) {
      return 'chefe';
    }
    return 'ameaca';
  }

  function normalizarRegistro(reg, personalizado = false) {
    if (!reg || !reg.id) return null;
    const tipoNorm = normalizarTipo(reg);
    return {
      ...reg,
      tipo: tipoNorm,
      chefe: tipoNorm === 'chefe' || Boolean(reg.chefe),
      temporadaId: reg.temporadaId || 'temp1',
      tokenImagem: reg.tokenImagem || reg.imagem || '',
      tamanho: reg.tamanho || 'Médio',
      tamanhoGrid: Math.max(1, Number(reg.tamanhoGrid || 1)),
      origemRegistro: personalizado ? 'personalizado' : 'oficial',
      personalizado: Boolean(personalizado)
    };
  }

  function lerPersonalizados() {
    try {
      const bruto = localStorage.getItem(CHAVE_CUSTOM);
      const lista = JSON.parse(bruto || '[]');
      if (!Array.isArray(lista)) return [];
      return lista.map((reg) => normalizarRegistro(reg, true)).filter(Boolean);
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao ler registros locais do Códice:', erro);
      return [];
    }
  }

  function extrairRegistrosDePacote(dados) {
    if (Array.isArray(dados)) return dados;
    if (dados && Array.isArray(dados.registros)) return dados.registros;
    if (dados && Array.isArray(dados.itens)) return dados.itens;
    return [];
  }

  async function carregarPacotesOficiais() {
    try {
      const respIndice = await fetch(ARQUIVO_INDICE, { cache: 'no-cache' });
      if (!respIndice.ok) {
        throw new Error(`HTTP ${respIndice.status} ao ler ${ARQUIVO_INDICE}`);
      }

      const listaArquivos = await respIndice.json();
      if (!Array.isArray(listaArquivos)) {
        throw new Error('indice.json do Códice precisa ser uma lista de nomes de arquivos.');
      }

      const resultados = await Promise.all(
        listaArquivos.map(async (entrada) => {
          const nomeArq = typeof entrada === 'string' ? entrada.trim() : '';
          if (!nomeArq) return [];

          const url = nomeArq.includes('/') ? nomeArq : `${BASE_PASTA}${nomeArq}`;
          try {
            const resp = await fetch(url, { cache: 'no-cache' });
            if (!resp.ok) {
              console.warn(`[N.O.V.A] Pacote do Códice não encontrado: ${url}`);
              return [];
            }
            const json = await resp.json();
            return extrairRegistrosDePacote(json)
              .map((reg) => normalizarRegistro(reg, false))
              .filter(Boolean);
          } catch (erroArq) {
            console.warn(`[N.O.V.A] Erro ao carregar pacote ${url}:`, erroArq);
            return [];
          }
        })
      );

      registrosJsonOficiais = resultados.flat();
    } catch (erro) {
      console.warn('[N.O.V.A] Não foi possível carregar indice.json do Códice:', erro);
    } finally {
      carregado = true;
      window.dispatchEvent(
        new CustomEvent('nova:codice-carregado', {
          detail: { totalOficiais: registrosJsonOficiais.length }
        })
      );
    }

    return registrosJsonOficiais;
  }

  function listarOficiais() {
    const mapa = new Map();

    /* Compatibilidade com eventuais lotes .js legados em NOVA_CODICE_LOTES */
    (window.NOVA_CODICE_LOTES || []).forEach((lote) => {
      const lista = Array.isArray(lote) ? lote : (lote?.registros || lote?.itens || []);
      lista.forEach((reg) => {
        const norm = normalizarRegistro(reg, false);
        if (norm) mapa.set(norm.id, norm);
      });
    });

    /* Pacotes .json carregados via indice.json */
    registrosJsonOficiais.forEach((reg) => {
      if (reg && reg.id) mapa.set(reg.id, reg);
    });

    return Array.from(mapa.values());
  }

  function listarTodos(incluirPersonalizados = true) {
    const mapa = new Map();

    if (incluirPersonalizados) {
      lerPersonalizados().forEach((reg) => {
        mapa.set(reg.id, reg);
      });
    }

    listarOficiais().forEach((reg) => {
      if (!mapa.has(reg.id)) mapa.set(reg.id, reg);
    });

    return Array.from(mapa.values());
  }

  function listarPorTemporada(temporadaId, incluirPersonalizados = true) {
    const todos = listarTodos(incluirPersonalizados);
    if (!temporadaId || temporadaId === '__todas__') return todos;
    return todos.filter((reg) => (reg.temporadaId || 'temp1') === temporadaId);
  }

  function obterPorId(id) {
    if (!id) return null;
    return listarTodos(true).find((reg) => reg.id === id) || null;
  }

  function recarregar() {
    promessaCarga = carregarPacotesOficiais();
    return promessaCarga;
  }

  function quandoPronto(callback) {
    const p = promessaCarga || recarregar();
    if (typeof callback === 'function') {
      p.then(() => callback(API_CODICE_DADOS));
    }
    return p;
  }

  const API_CODICE_DADOS = {
    listarTodos,
    listarOficiais,
    listarPorTemporada,
    obterPorId,
    recarregar,
    quandoPronto,
    estaCarregado: () => carregado,
    __incluiLocal: true
  };

  window.NOVA_CODICE_DADOS = API_CODICE_DADOS;
  window.NOVA = Object.assign(window.NOVA || {}, { codiceDados: API_CODICE_DADOS });

  /* Dispara o carregamento imediatamente ao abrir a página */
  promessaCarga = carregarPacotesOficiais();
})();
