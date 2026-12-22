/* =========================================================
   N.O.V.A • COROA DE CINZAS — SINCRONIZAÇÃO FIRESTORE
   Arquivo: js/firebase-sync.js
   Depende de: js/firebase-config.js, js/menu-atalhos.js
   Usa: Firebase SDK 10.12.2 (compat) + localStorage local
   Exporta: window.NOVA.sync
   ========================================================= */

(function () {
  'use strict';

  const FIREBASE_SDK_VERSAO = '10.12.2';
  const FIREBASE_SDK_BASE =
    `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSAO}`;

  const CHAVE_CAMPANHAS = 'nova_campanhas_v1';
  const CHAVE_MACULADOS = 'nova_maculados_v1';
  const COL_CAMPANHAS = 'campanhas';
  const COL_MACULADOS = 'maculados';
  const LIMITE_BYTES_DOC = 950000; // Margem abaixo do limite de 1 MB do Firestore

  let db = null;
  let promessaDb = null;
  let uidAtivo = null;

  let unsubCampanhas = null;
  let unsubMeusMaculados = null;
  const ouvintesMaculadosExtras = new Map(); // id -> unsubscribe
  const meusMaculadosIds = new Set();

  let primeiraCargaCampanhasFeita = false;
  let primeiraCargaMaculadosFeita = false;
  let avisouVisitante = false;

  /* ---------- Utilitários ---------- */
  function carregarScript(src) {
    return new Promise((resolve, reject) => {
      const existente = document.querySelector(`script[src="${src}"]`);
      if (existente) {
        if (existente.dataset.carregado === 'sim') {
          resolve();
          return;
        }
        existente.addEventListener('load', () => resolve(), { once: true });
        existente.addEventListener(
          'error',
          () => reject(new Error(`Falha ao carregar ${src}`)),
          { once: true }
        );
        return;
      }

      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = () => {
        script.dataset.carregado = 'sim';
        resolve();
      };
      script.onerror = () => reject(new Error(`Falha ao carregar ${src}`));
      document.head.appendChild(script);
    });
  }

  function getUsuarioAtual() {
    if (window.NOVA?.auth?.getUsuario) {
      return window.NOVA.auth.getUsuario();
    }
    return { uid: null, isVisitante: true, nome: 'Visitante', email: '' };
  }

  function lerLocal(chave) {
    try {
      const bruto = localStorage.getItem(chave);
      const lista = JSON.parse(bruto || '[]');
      return Array.isArray(lista) ? lista : [];
    } catch (e) {
      return [];
    }
  }

  function gravarLocal(chave, lista) {
    try {
      localStorage.setItem(chave, JSON.stringify(lista));
      return true;
    } catch (e) {
      console.warn('[N.O.V.A Sync] Falha ao gravar cache local:', e);
      return false;
    }
  }

  function sanitizar(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function dentroDoLimite(payload) {
    const json = JSON.stringify(payload);
    const bytes = typeof Blob !== 'undefined'
      ? new Blob([json]).size
      : Math.ceil(json.length * 1.1);
    return bytes <= LIMITE_BYTES_DOC;
  }

  function parseTempo(iso) {
    const t = Date.parse(iso || '');
    return Number.isFinite(t) ? t : 0;
  }

  function garantirMembros(camp, uidExtra = '') {
    const set = new Set(
      Array.isArray(camp?.membrosUids) ? camp.membrosUids.filter(Boolean) : []
    );
    if (camp?.criadorUid && camp.criadorUid !== 'visitante') {
      set.add(camp.criadorUid);
    }
    if (uidExtra && uidExtra !== 'visitante') {
      set.add(uidExtra);
    }
    return Array.from(set);
  }

  function aplicarRegistroLocal(chave, registro, removidoId = null, forcar = false) {
    const lista = lerLocal(chave);

    if (removidoId) {
      const nova = lista.filter((item) => item && item.id !== removidoId);
      if (nova.length === lista.length) return false;
      return gravarLocal(chave, nova);
    }

    if (!registro || !registro.id) return false;
    const indice = lista.findIndex((item) => item && item.id === registro.id);

    if (indice >= 0) {
      const atual = lista[indice];
      if (!forcar) {
        if (JSON.stringify(atual) === JSON.stringify(registro)) return false;
        const tRemoto = parseTempo(registro.atualizadoEm);
        const tLocal = parseTempo(atual.atualizadoEm);
        if (tLocal > 0 && tRemoto > 0 && tRemoto + 1000 < tLocal) {
          return false; // Local é mais recente; não regride
        }
      }
      lista[indice] = registro;
    } else {
      lista.unshift(registro);
    }

    return gravarLocal(chave, lista);
  }

  /* ---------- Atualização de Tela ---------- */
  function reRenderCampanhas() {
    if (!document.getElementById('camp-lista-container')) return;

    const campApi = window.NOVA_CAMPANHAS;
    if (!campApi) return;

    if (campApi.getCampanhaAtiva && campApi.getCampanhaAtiva()) {
      const modal = document.getElementById('camp-modal-backdrop');
      const modalAberto = modal && !modal.classList.contains('oculto');
      const ativo = document.activeElement;
      const digitando = ativo &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(ativo.tagName) &&
        ativo.closest('#camp-aba-conteudo');

      if (!modalAberto && !digitando && typeof campApi.renderizarSala === 'function') {
        campApi.renderizarSala();
      }
      return;
    }

    // Na lista inicial de campanhas, reaproveita o listener existente
    window.dispatchEvent(new CustomEvent('nova:auth-mudou', {
      detail: {
        usuario: getUsuarioAtual(),
        statusFirebase: window.NOVA?.auth?.getStatusFirebase?.() || 'conectado',
        origem: 'sync'
      }
    }));
  }

  function reRenderMaculados(id = null) {
    window.dispatchEvent(new CustomEvent('nova:maculados-mudou', {
      detail: { id, origem: 'sync' }
    }));
  }

  /* ---------- Inicialização do Firestore ---------- */
  async function garantirDb() {
    if (db) return db;
    if (promessaDb) return promessaDb;

    promessaDb = (async () => {
      try {
        if (!window.NOVA?.auth?.garantirFirebase) return null;
        const auth = await window.NOVA.auth.garantirFirebase();
        if (!auth) return null;

        if (!window.firebase?.firestore) {
          await carregarScript(`${FIREBASE_SDK_BASE}/firebase-firestore-compat.js`);
        }

        if (!window.firebase?.firestore) return null;
        db = window.firebase.firestore();
        return db;
      } catch (erro) {
        console.warn('[N.O.V.A Sync] Firestore indisponível:', erro);
        return null;
      } finally {
        promessaDb = null;
      }
    })();

    return promessaDb;
  }

  /* ---------- Envio para o Firestore ---------- */
  function usuarioPodeEnviarMaculado(mac, uid) {
    if (!mac || !uid) return false;
    if (mac.donoUid === uid) return true;
    const camps = lerLocal(CHAVE_CAMPANHAS);
    return camps.some(
      (c) =>
        c.criadorUid === uid &&
        Array.isArray(c.maculadosIds) &&
        c.maculadosIds.includes(mac.id)
    );
  }

  async function enviarCampanha(camp) {
    if (!uidAtivo || !camp || !camp.id) return false;

    if (camp.criadorUid === 'visitante') {
      if (!avisouVisitante) {
        avisouVisitante = true;
        window.NOVA?.toast?.('Campanha criada como Visitante: só fica salva neste aparelho.');
      }
      return false;
    }

    const membros = garantirMembros(camp, camp.criadorUid === uidAtivo ? uidAtivo : '');
    if (!membros.includes(uidAtivo)) return false;

    const banco = await garantirDb();
    if (!banco) return false;

    const payload = sanitizar({ ...camp, membrosUids: membros });
    if (!dentroDoLimite(payload)) {
      window.NOVA?.toast?.('Campanha pesada demais para a nuvem (limite ~1 MB). Use imagens menores.');
      return false;
    }

    try {
      await banco.collection(COL_CAMPANHAS).doc(camp.id).set(payload, { merge: true });
      return true;
    } catch (erro) {
      console.warn('[N.O.V.A Sync] Erro ao enviar campanha:', erro);
      return false;
    }
  }

  async function enviarMaculado(mac) {
    if (!uidAtivo || !mac || !mac.id) return false;
    if (!mac.donoUid || mac.donoUid === 'visitante') return false;
    if (!usuarioPodeEnviarMaculado(mac, uidAtivo)) return false;

    const banco = await garantirDb();
    if (!banco) return false;

    const payload = sanitizar(mac);
    if (!dentroDoLimite(payload)) {
      window.NOVA?.toast?.('Ficha pesada demais para a nuvem (limite ~1 MB). Reduza retrato/token.');
      return false;
    }

    try {
      await banco.collection(COL_MACULADOS).doc(mac.id).set(payload, { merge: true });
      return true;
    } catch (erro) {
      console.warn('[N.O.V.A Sync] Erro ao enviar Maculado:', erro);
      return false;
    }
  }

  async function excluirDocumento(colecao, id) {
    if (!uidAtivo || !id) return;
    const banco = await garantirDb();
    if (!banco) return;
    try {
      await banco.collection(colecao).doc(id).delete();
    } catch (erro) {
      console.warn(`[N.O.V.A Sync] Erro ao excluir em ${colecao}:`, erro);
    }
  }

  /* ---------- Ouvintes de Maculados do Grupo ---------- */
  function sincronizarOuvintesMaculadosDoGrupo() {
    if (!db || !uidAtivo) return;

    const necessarios = new Set();
    lerLocal(CHAVE_CAMPANHAS).forEach((camp) => {
      const membros = Array.isArray(camp?.membrosUids) ? camp.membrosUids : [];
      if (camp?.criadorUid === uidAtivo || membros.includes(uidAtivo)) {
        (camp.maculadosIds || []).forEach((id) => {
          if (id && !meusMaculadosIds.has(id)) necessarios.add(id);
        });
      }
    });

    // Remove ouvintes que não são mais necessários
    Array.from(ouvintesMaculadosExtras.keys()).forEach((id) => {
      if (!necessarios.has(id)) {
        ouvintesMaculadosExtras.get(id)();
        ouvintesMaculadosExtras.delete(id);
      }
    });

    // Abre ouvintes novos
    necessarios.forEach((id) => {
      if (ouvintesMaculadosExtras.has(id)) return;
      const unsub = db
        .collection(COL_MACULADOS)
        .doc(id)
        .onSnapshot(
          (doc) => {
            if (!doc.exists) return;
            const dados = { ...doc.data(), id: doc.id };
            if (aplicarRegistroLocal(CHAVE_MACULADOS, dados)) {
              reRenderCampanhas();
            }
          },
          (erro) => console.warn('[N.O.V.A Sync] Erro ao ouvir ficha do grupo:', erro)
        );
      ouvintesMaculadosExtras.set(id, unsub);
    });
  }

  /* ---------- Controle dos Ouvintes Principais ---------- */
  function limparOuvintes() {
    if (unsubCampanhas) {
      unsubCampanhas();
      unsubCampanhas = null;
    }
    if (unsubMeusMaculados) {
      unsubMeusMaculados();
      unsubMeusMaculados = null;
    }
    ouvintesMaculadosExtras.forEach((unsub) => unsub());
    ouvintesMaculadosExtras.clear();
    meusMaculadosIds.clear();

    primeiraCargaCampanhasFeita = false;
    primeiraCargaMaculadosFeita = false;
    uidAtivo = null;
  }

  async function iniciarOuvintes(uid) {
    if (uid === uidAtivo && unsubCampanhas && unsubMeusMaculados) return;
    limparOuvintes();

    const banco = await garantirDb();
    if (!banco) return;
    uidAtivo = uid;

    // 1. Campanhas em que sou Mestre ou Jogador
    unsubCampanhas = banco
      .collection(COL_CAMPANHAS)
      .where('membrosUids', 'array-contains', uid)
      .onSnapshot(
        (snap) => {
          let mudou = false;
          const idsRemotos = new Map();

          snap.docs.forEach((doc) => {
            idsRemotos.set(doc.id, { ...doc.data(), id: doc.id });
          });

          snap.docChanges().forEach((change) => {
            if (change.type === 'removed') {
              if (aplicarRegistroLocal(CHAVE_CAMPANHAS, null, change.doc.id, true)) {
                mudou = true;
              }
            } else {
              const dados = { ...change.doc.data(), id: change.doc.id };
              if (aplicarRegistroLocal(CHAVE_CAMPANHAS, dados)) {
                mudou = true;
              }
            }
          });

          // Na primeira carga, envia campanhas locais do usuário ainda ausentes na nuvem
          if (!primeiraCargaCampanhasFeita) {
            primeiraCargaCampanhasFeita = true;
            lerLocal(CHAVE_CAMPANHAS).forEach((local) => {
              if (local.criadorUid !== uid) return;
              const remoto = idsRemotos.get(local.id);
              if (!remoto || parseTempo(local.atualizadoEm) > parseTempo(remoto.atualizadoEm) + 1000) {
                enviarCampanha(local);
              }
            });
          }

          sincronizarOuvintesMaculadosDoGrupo();
          if (mudou) reRenderCampanhas();
        },
        (erro) => console.warn('[N.O.V.A Sync] Erro ao sincronizar campanhas:', erro)
      );

    // 2. Meus Maculados
    unsubMeusMaculados = banco
      .collection(COL_MACULADOS)
      .where('donoUid', '==', uid)
      .onSnapshot(
        (snap) => {
          let mudou = false;
          const idsRemotos = new Map();
          meusMaculadosIds.clear();

          snap.docs.forEach((doc) => {
            meusMaculadosIds.add(doc.id);
            idsRemotos.set(doc.id, { ...doc.data(), id: doc.id });
          });

          snap.docChanges().forEach((change) => {
            if (change.type === 'removed') {
              if (aplicarRegistroLocal(CHAVE_MACULADOS, null, change.doc.id, true)) {
                mudou = true;
              }
            } else {
              const dados = { ...change.doc.data(), id: change.doc.id };
              if (aplicarRegistroLocal(CHAVE_MACULADOS, dados)) {
                mudou = true;
              }
            }
          });

          // Na primeira carga, envia fichas locais do usuário ainda ausentes na nuvem
          if (!primeiraCargaMaculadosFeita) {
            primeiraCargaMaculadosFeita = true;
            lerLocal(CHAVE_MACULADOS).forEach((local) => {
              if (local.donoUid !== uid) return;
              const remoto = idsRemotos.get(local.id);
              if (!remoto || parseTempo(local.atualizadoEm) > parseTempo(remoto.atualizadoEm) + 1000) {
                enviarMaculado(local);
              }
            });
          }

          if (mudou) {
            reRenderMaculados();
            reRenderCampanhas();
          }
        },
        (erro) => console.warn('[N.O.V.A Sync] Erro ao sincronizar Maculados:', erro)
      );
  }

  /* ---------- Entrar em Campanha pelo Código (Online) ---------- */
  async function buscarCampanhaPorCodigo(codigo) {
    const alvo = String(codigo || '').trim().toUpperCase();
    if (!alvo) return null;

    const usuario = getUsuarioAtual();
    if (usuario.isVisitante || !usuario.uid) {
      window.NOVA?.toast?.('Entre com Google no menu para buscar mesas online.');
      return null;
    }

    const banco = await garantirDb();
    if (!banco) {
      window.NOVA?.toast?.('Sem conexão com o banco online no momento.');
      return null;
    }

    try {
      const snap = await banco
        .collection(COL_CAMPANHAS)
        .where('codigo', '==', alvo)
        .limit(1)
        .get();

      if (snap.empty) return null;

      const doc = snap.docs[0];
      const dados = { ...doc.data(), id: doc.id };
      const membros = garantirMembros(dados, usuario.uid);

      if (!Array.isArray(dados.membrosUids) || !dados.membrosUids.includes(usuario.uid)) {
        await doc.ref.update({
          membrosUids: window.firebase.firestore.FieldValue.arrayUnion(usuario.uid)
        });
      }

      dados.membrosUids = membros;
      aplicarRegistroLocal(CHAVE_CAMPANHAS, dados, null, true);
      sincronizarOuvintesMaculadosDoGrupo();
      return dados;
    } catch (erro) {
      console.warn('[N.O.V.A Sync] Erro ao buscar código:', erro);
      window.NOVA?.toast?.('Não foi possível consultar o código no servidor.');
      return null;
    }
  }

  /* ---------- Eventos Locais do App ---------- */
  function registrarEventosLocais() {
    window.addEventListener('nova:campanhas-mudou', (e) => {
      if (e.detail?.origem === 'sync' || !uidAtivo) return;
      if (e.detail?.removidoId) {
        excluirDocumento(COL_CAMPANHAS, e.detail.removidoId);
        return;
      }
      if (e.detail?.id) {
        const camp = lerLocal(CHAVE_CAMPANHAS).find((c) => c.id === e.detail.id);
        if (camp) {
          enviarCampanha(camp);
          sincronizarOuvintesMaculadosDoGrupo();
        }
      }
    });

    window.addEventListener('nova:maculados-mudou', (e) => {
      if (e.detail?.origem === 'sync' || !uidAtivo) return;
      if (e.detail?.removidoId) {
        excluirDocumento(COL_MACULADOS, e.detail.removidoId);
        return;
      }
      if (e.detail?.id) {
        const mac = lerLocal(CHAVE_MACULADOS).find((m) => m.id === e.detail.id);
        if (mac) enviarMaculado(mac);
      }
    });
  }

  /* ---------- API Pública ---------- */
  window.NOVA = Object.assign(window.NOVA || {}, {
    sync: {
      estaAtivo: () => Boolean(uidAtivo && db),
      buscarCampanhaPorCodigo,
      forcarEnvioCampanha: enviarCampanha,
      forcarEnvioMaculado: enviarMaculado
    }
  });

  /* ---------- Inicialização ---------- */
  function iniciar() {
    registrarEventosLocais();

    if (!window.NOVA?.auth?.onMudanca) {
      console.warn('[N.O.V.A Sync] menu-atalhos.js precisa carregar antes de firebase-sync.js.');
      return;
    }

    window.NOVA.auth.onMudanca(({ usuario }) => {
      if (usuario && !usuario.isVisitante && usuario.uid) {
        iniciarOuvintes(usuario.uid);
      } else {
        limparOuvintes();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
