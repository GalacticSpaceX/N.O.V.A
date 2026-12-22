/* =========================================================
   N.O.V.A • COROA DE CINZAS — PÁGINA INICIAL
   Arquivo: js/inicio.js
   Depende de: js/menu-atalhos.js (window.NOVA)
   ========================================================= */

(function () {
  'use strict';

  const MAPA_STATUS_FIREBASE = {
    'sem-config': { texto: 'Sem chave', cor: 'var(--cor-oculto)' },
    'config-carregada': { texto: 'Chave carregada', cor: 'var(--cor-sucesso)' },
    'conectado': { texto: 'Conectado', cor: 'var(--cor-sucesso)' },
    'erro': { texto: 'Modo local', cor: 'var(--cor-perigo)' }
  };

  let els = {};
  let totalRolagens = 0;

  function obterElementos() {
    els = {
      emblema: document.getElementById('inicio-emblema'),
      conta: document.getElementById('inicio-conta'),
      firebase: document.getElementById('inicio-firebase-status'),
      btnEntrar: document.getElementById('btn-inicio-entrar'),
      btnSair: document.getElementById('btn-inicio-sair'),
      btnAbrirMenu: document.getElementById('btn-inicio-menu'),
      btnRolar: document.getElementById('btn-rolar-d20'),
      resultadoD20: document.getElementById('resultado-d20')
    };
  }

  function atualizarEstadoAuth(detalhe) {
    if (!detalhe) return;

    const usuario = detalhe.usuario || { isVisitante: true, nome: 'Visitante' };
    const logado = !usuario.isVisitante;

    if (els.conta) {
      els.conta.textContent = logado ? (usuario.nome || 'Conta Google') : 'Visitante';
      els.conta.style.color = logado ? 'var(--dourado-claro)' : 'var(--texto-principal)';
    }

    if (els.firebase) {
      const info = MAPA_STATUS_FIREBASE[detalhe.statusFirebase] || MAPA_STATUS_FIREBASE['sem-config'];
      els.firebase.textContent = info.texto;
      els.firebase.style.color = info.cor;
    }

    if (els.btnEntrar) {
      els.btnEntrar.classList.toggle('oculto', logado);
    }

    if (els.btnSair) {
      els.btnSair.classList.toggle('oculto', !logado);
    }
  }

  function renderizarEmblema() {
    if (els.emblema && window.NOVA && window.NOVA.emblemaSVG) {
      els.emblema.innerHTML = window.NOVA.emblemaSVG;
    }
  }

  function rolarD20() {
    const valor = Math.floor(Math.random() * 20) + 1;
    totalRolagens += 1;

    let nota = '';
    let cor = 'var(--dourado-claro)';

    if (valor === 20) {
      nota = ' — Crítico natural!';
      cor = 'var(--cor-sucesso)';
    } else if (valor === 1) {
      nota = ' — Falha crítica!';
      cor = 'var(--cor-perigo)';
    }

    if (els.resultadoD20) {
      els.resultadoD20.textContent = '';

      const prefixo = document.createElement('span');
      prefixo.textContent = `1d20 (#${totalRolagens}): `;

      const destaque = document.createElement('strong');
      destaque.textContent = `${valor}${nota}`;
      destaque.style.color = cor;

      els.resultadoD20.appendChild(prefixo);
      els.resultadoD20.appendChild(destaque);
      els.resultadoD20.classList.remove('oculto');
    }

    if (window.NOVA && typeof window.NOVA.toast === 'function') {
      window.NOVA.toast(`Rolagem rápida (1d20): ${valor}${nota}`);
    }
  }

  async function acaoEntrar() {
    if (!window.NOVA || !window.NOVA.auth) return;
    if (els.btnEntrar) els.btnEntrar.disabled = true;
    try {
      await window.NOVA.auth.entrar();
    } finally {
      if (els.btnEntrar) els.btnEntrar.disabled = false;
    }
  }

  async function acaoSair() {
    if (!window.NOVA || !window.NOVA.auth) return;
    if (els.btnSair) els.btnSair.disabled = true;
    try {
      await window.NOVA.auth.sair();
    } finally {
      if (els.btnSair) els.btnSair.disabled = false;
    }
  }

  function conectarEventos() {
    if (els.btnEntrar) {
      els.btnEntrar.addEventListener('click', acaoEntrar);
    }

    if (els.btnSair) {
      els.btnSair.addEventListener('click', acaoSair);
    }

    if (els.btnAbrirMenu) {
      els.btnAbrirMenu.addEventListener('click', () => {
        if (window.NOVA && window.NOVA.menu) {
          window.NOVA.menu.abrir();
        }
      });
    }

    if (els.btnRolar) {
      els.btnRolar.addEventListener('click', rolarD20);
    }

    if (window.NOVA && window.NOVA.auth && typeof window.NOVA.auth.onMudanca === 'function') {
      window.NOVA.auth.onMudanca(atualizarEstadoAuth);
    } else {
      window.addEventListener('nova:auth-mudou', (e) => atualizarEstadoAuth(e.detail));
    }
  }

  function iniciar() {
    obterElementos();
    renderizarEmblema();
    conectarEventos();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
