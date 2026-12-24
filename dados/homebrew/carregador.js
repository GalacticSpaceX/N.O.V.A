/* =========================================================
   N.O.V.A • COROA DE CINZAS — CARREGADOR DEFINITIVO HOMEBREW
   Arquivo: dados/homebrew/carregador.js
   Lê: dados/homebrew/indice.json + pacotes .json listados
   Exporta: window.NOVA_HOMEBREW_DADOS e window.NOVA.homebrewDados
   ========================================================= */

(function () {
  'use strict';

  const BASE_PASTA = 'dados/homebrew/';
  const ARQUIVO_INDICE = `${BASE_PASTA}indice.json`;
  const CHAVE_CUSTOM = 'nova_homebrew_custom_v1';

  let itensJsonOficiais = [];
  let carregado = false;
  let promessaCarga = null;

  function normalizarRaridade(valor) {
    const r = String(valor || 'comum').trim().toLowerCase();
    if (r === 'raro' || r === 'rara') return 'raro';
    if (r === 'oculto' || r === 'oculta' || r === 'reliquia' || r === 'relíquia') return 'oculto';
    return 'comum';
  }

  function normalizarItem(item, personalizado = false) {
    if (!item || !item.id) return null;
    return {
      ...item,
      raridade: normalizarRaridade(item.raridade),
      origemRegistro: personalizado ? 'personalizado' : 'oficial',
      personalizado: Boolean(personalizado)
    };
  }

  function lerPersonalizados() {
    try {
      const bruto = localStorage.getItem(CHAVE_CUSTOM);
      const lista = JSON.parse(bruto || '[]');
      if (!Array.isArray(lista)) return [];
      return lista.map((item) => normalizarItem(item, true)).filter(Boolean);
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao ler Homebrews locais:', erro);
      return [];
    }
  }

  function extrairItensDePacote(dados) {
    if (Array.isArray(dados)) return dados;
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
        throw new Error('indice.json precisa ser uma lista de nomes de arquivos.');
      }

      const resultados = await Promise.all(
        listaArquivos.map(async (entrada) => {
          const nomeArq = typeof entrada === 'string' ? entrada.trim() : '';
          if (!nomeArq) return [];

          const url = nomeArq.includes('/') ? nomeArq : `${BASE_PASTA}${nomeArq}`;
          try {
            const resp = await fetch(url, { cache: 'no-cache' });
            if (!resp.ok) {
              console.warn(`[N.O.V.A] Pacote Homebrew não encontrado: ${url}`);
              return [];
            }
            const json = await resp.json();
            return extrairItensDePacote(json)
              .map((item) => normalizarItem(item, false))
              .filter(Boolean);
          } catch (erroArq) {
            console.warn(`[N.O.V.A] Erro ao carregar pacote ${url}:`, erroArq);
            return [];
          }
        })
      );

      itensJsonOficiais = resultados.flat();
    } catch (erro) {
      console.warn('[N.O.V.A] Não foi possível carregar indice.json do Homebrew:', erro);
    } finally {
      carregado = true;
      window.dispatchEvent(
        new CustomEvent('nova:homebrew-carregado', {
          detail: { totalOficiais: itensJsonOficiais.length }
        })
      );
    }

    return itensJsonOficiais;
  }

  function listarOficiais() {
    const mapa = new Map();

    /* Mantém compatibilidade com eventuais pacotes .js legados em NOVA_HOMEBREW_LOTES */
    (window.NOVA_HOMEBREW_LOTES || []).forEach((lote) => {
      (lote?.itens || []).forEach((item) => {
        const norm = normalizarItem(item, false);
        if (norm) mapa.set(norm.id, norm);
      });
    });

    /* Pacotes .json carregados via indice.json */
    itensJsonOficiais.forEach((item) => {
      if (item && item.id) mapa.set(item.id, item);
    });

    return Array.from(mapa.values());
  }

  function listarTodos(incluirPersonalizados = true) {
    const mapa = new Map();

    if (incluirPersonalizados) {
      lerPersonalizados().forEach((item) => {
        mapa.set(item.id, item);
      });
    }

    listarOficiais().forEach((item) => {
      if (!mapa.has(item.id)) mapa.set(item.id, item);
    });

    return Array.from(mapa.values());
  }

  function listarPublicos(incluirPersonalizados = true) {
    return listarTodos(incluirPersonalizados).filter(
      (item) => item.raridade !== 'raro' && item.raridade !== 'oculto'
    );
  }

  function obterPorId(id) {
    if (!id) return null;
    return listarTodos(true).find((item) => item.id === id) || null;
  }

  function recarregar() {
    promessaCarga = carregarPacotesOficiais();
    return promessaCarga;
  }

  function quandoPronto(callback) {
    const p = promessaCarga || recarregar();
    if (typeof callback === 'function') {
      p.then(() => callback(API_HOMEBREW_DADOS));
    }
    return p;
  }

  const API_HOMEBREW_DADOS = {
    listarTodos,
    listarOficiais,
    listarPublicos,
    obterPorId,
    recarregar,
    quandoPronto,
    estaCarregado: () => carregado
  };

  window.NOVA_HOMEBREW_DADOS = API_HOMEBREW_DADOS;
  window.NOVA = Object.assign(window.NOVA || {}, { homebrewDados: API_HOMEBREW_DADOS });

  /* Dispara o carregamento imediatamente ao abrir a página */
  promessaCarga = carregarPacotesOficiais();
})();
