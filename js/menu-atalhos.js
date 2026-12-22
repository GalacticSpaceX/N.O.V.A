/* =========================================================
   N.O.V.A • COROA DE CINZAS — MENU, EMBLEMA & AUTH
   Arquivo: js/menu-atalhos.js
   Depende (opcional): js/firebase-config.js
     -> window.NOVA_FIREBASE_CONFIG = { apiKey, authDomain, ... }
   ========================================================= */

(function () {
  'use strict';

  /* ---------- Configurações ---------- */
  const FIREBASE_SDK_VERSAO = '10.12.2';
  const FIREBASE_SDK_BASE =
    `https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSAO}`;

  const LINKS_MENU = [
    { id: 'inicio', titulo: 'Início / Atalhos', tag: 'HUB', href: 'index.html' },
    { id: 'codice', titulo: 'Códice', tag: '3 NÍVEIS', href: 'codice.html' },
    { id: 'maculados', titulo: 'Maculados', tag: 'FICHAS', href: 'maculados.html' },
    { id: 'campanhas', titulo: 'Campanhas', tag: 'MESA', href: 'campanhas.html' },
    { id: 'homebrew', titulo: 'Homebrew', tag: 'CATÁLOGO', href: 'homebrew.html' }
  ];

  /* Emblema provisório em SVG embutido (fácil substituição futura) */
  const EMBLEMA_SVG = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="32" cy="34" r="18" stroke="currentColor" stroke-width="2.6" opacity="0.9"/>
      <circle cx="23" cy="27" r="11" stroke="currentColor" stroke-width="2.1" opacity="0.78"/>
      <circle cx="41" cy="27" r="11" stroke="currentColor" stroke-width="2.1" opacity="0.78"/>
      <path d="M32 6V58" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>
      <path d="M22 50C25.5 53 28.5 54 32 54C35.5 54 38.5 53 42 50" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M32 10L36.5 18L32 23L27.5 18L32 10Z" fill="currentColor"/>
    </svg>
  `.trim();

  /* ---------- Estado Interno ---------- */
  const USUARIO_VISITANTE = Object.freeze({
    uid: null,
    isVisitante: true,
    nome: 'Visitante',
    email: '',
    foto: ''
  });

  let usuarioAtual = { ...USUARIO_VISITANTE };
  let statusFirebase = 'sem-config'; // sem-config | config-carregada | conectado | erro
  let firebaseApp = null;
  let firebaseAuth = null;
  let promessaFirebase = null;
  let toastTimer = null;

  const ouvintesAuth = new Set();

  /* Referências DOM */
  const els = {};

  /* ---------- Utilitários ---------- */
  function detectarPaginaAtiva() {
    const manual = document.body.dataset.pagina;
    if (manual) return manual.toLowerCase();

    const caminho = window.location.pathname.toLowerCase();
    const arquivo = caminho.split('/').pop() || 'index.html';

    if (arquivo.includes('codice')) return 'codice';
    if (arquivo.includes('maculados') || arquivo.includes('ficha')) return 'maculados';
    if (arquivo.includes('campanhas')) return 'campanhas';
    if (arquivo.includes('homebrew')) return 'homebrew';
    return 'inicio';
  }

  function configFirebaseValida() {
    const cfg = window.NOVA_FIREBASE_CONFIG;
    if (!cfg || typeof cfg !== 'object') return false;
    if (!cfg.apiKey || typeof cfg.apiKey !== 'string') return false;
    const chave = cfg.apiKey.trim();
    return chave.length > 10 && !chave.toUpperCase().includes('SUA_API');
  }

  function carregarScript(src) {
    return new Promise((resolve, reject) => {
      const existente = document.querySelector(`script[src="${src}"]`);
      if (existente) {
        if (existente.dataset.carregado === 'sim') {
          resolve();
          return;
        }
        existente.addEventListener('load', () => resolve(), { once: true });
        existente.addEventListener('error', () => reject(new Error(`Falha ao carregar ${src}`)), { once: true });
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

  function criarElemento(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  /* ---------- Toast ---------- */
  function mostrarToast(mensagem, duracao = 3200) {
    if (!els.toast) {
      els.toast = criarElemento('div', 'toast-nova');
      els.toast.setAttribute('role', 'status');
      els.toast.setAttribute('aria-live', 'polite');
      document.body.appendChild(els.toast);
    }

    els.toast.textContent = mensagem;
    els.toast.classList.add('visivel');

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove('visivel');
    }, duracao);
  }

  /* ---------- Construção do Cabeçalho e Gaveta ---------- */
  function construirInterface() {
    const paginaAtiva = detectarPaginaAtiva();

    /* Cabeçalho Fixo */
    const topo = criarElemento('header', 'topo-nova');

    const topoEsq = criarElemento('div', 'topo-esquerda');

    const btnMenu = criarElemento('button', 'btn-menu');
    btnMenu.type = 'button';
    btnMenu.setAttribute('aria-label', 'Abrir menu de navegação');
    btnMenu.setAttribute('aria-expanded', 'false');
    btnMenu.appendChild(document.createElement('span'));
    btnMenu.appendChild(document.createElement('span'));
    btnMenu.appendChild(document.createElement('span'));

    const marca = criarElemento('a', 'marca-nova');
    marca.href = 'index.html';
    marca.setAttribute('aria-label', 'Ir para a página inicial');

    const emblema = criarElemento('span', 'marca-emblema');
    emblema.innerHTML = EMBLEMA_SVG;

    const textosMarca = criarElemento('span', 'marca-textos');
    textosMarca.appendChild(criarElemento('span', 'marca-titulo', 'N.O.V.A'));
    textosMarca.appendChild(criarElemento('span', 'marca-subtitulo', 'Coroa de Cinzas'));

    marca.appendChild(emblema);
    marca.appendChild(textosMarca);

    topoEsq.appendChild(btnMenu);
    topoEsq.appendChild(marca);

    const btnTopoConta = criarElemento('button', 'topo-conta', 'Visitante');
    btnTopoConta.type = 'button';
    btnTopoConta.setAttribute('aria-label', 'Abrir menu da conta');

    topo.appendChild(topoEsq);
    topo.appendChild(btnTopoConta);

    /* Overlay */
    const overlay = criarElemento('div', 'menu-overlay');

    /* Gaveta Lateral */
    const gaveta = criarElemento('aside', 'menu-gaveta');
    gaveta.setAttribute('aria-label', 'Menu principal do Grimório N.O.V.A');
    gaveta.setAttribute('aria-hidden', 'true');

    const cabecalho = criarElemento('div', 'menu-cabecalho');
    cabecalho.appendChild(criarElemento('span', 'menu-titulo', 'Grimório N.O.V.A'));

    const btnFechar = criarElemento('button', 'btn-fechar-menu', '×');
    btnFechar.type = 'button';
    btnFechar.setAttribute('aria-label', 'Fechar menu');
    cabecalho.appendChild(btnFechar);

    /* Cartão de Conta (sem seletor manual de papel) */
    const cardConta = criarElemento('div', 'menu-conta-card');
    const contaStatus = criarElemento('div', 'menu-conta-status', 'Sem sessão ativa');

    const contaLinha = criarElemento('div', 'menu-conta-linha');
    const contaAvatarBox = criarElemento('div', 'menu-conta-avatar', 'V');
    const contaInfo = criarElemento('div', 'menu-conta-info');
    const contaNome = criarElemento('div', 'menu-conta-nome', 'Visitante');
    const contaEmail = criarElemento('div', 'menu-conta-email', 'Modo local');
    contaInfo.appendChild(contaNome);
    contaInfo.appendChild(contaEmail);
    contaLinha.appendChild(contaAvatarBox);
    contaLinha.appendChild(contaInfo);

    const contaAcoes = criarElemento('div', 'menu-conta-acoes');
    const btnEntrar = criarElemento('button', 'btn btn-dourado btn-bloco', 'Entrar com Google');
    btnEntrar.type = 'button';
    const btnSair = criarElemento('button', 'btn btn-contorno btn-bloco oculto', 'Sair da conta');
    btnSair.type = 'button';
    contaAcoes.appendChild(btnEntrar);
    contaAcoes.appendChild(btnSair);

    cardConta.appendChild(contaStatus);
    cardConta.appendChild(contaLinha);
    cardConta.appendChild(contaAcoes);

    /* Navegação */
    const nav = criarElemento('nav', 'menu-nav');
    LINKS_MENU.forEach((item) => {
      const link = criarElemento('a', 'menu-link');
      link.href = item.href;
      if (item.id === paginaAtiva) {
        link.classList.add('ativo');
        link.setAttribute('aria-current', 'page');
      }
      link.appendChild(criarElemento('span', '', item.titulo));
      link.appendChild(criarElemento('span', 'menu-link-tag', item.tag));
      link.addEventListener('click', fecharMenu);
      nav.appendChild(link);
    });

    const rodapeMenu = criarElemento('div', 'menu-rodape', 'N.O.V.A • Coroa de Cinzas');

    gaveta.appendChild(cabecalho);
    gaveta.appendChild(cardConta);
    gaveta.appendChild(nav);
    gaveta.appendChild(rodapeMenu);

    /* Insere no topo do body */
    const primeiro = document.body.firstChild;
    document.body.insertBefore(topo, primeiro);
    document.body.insertBefore(overlay, topo.nextSibling);
    document.body.insertBefore(gaveta, overlay.nextSibling);

    /* Salva referências */
    els.btnMenu = btnMenu;
    els.btnTopoConta = btnTopoConta;
    els.overlay = overlay;
    els.gaveta = gaveta;
    els.btnFechar = btnFechar;
    els.contaStatus = contaStatus;
    els.contaLinha = contaLinha;
    els.contaAvatar = contaAvatarBox;
    els.contaNome = contaNome;
    els.contaEmail = contaEmail;
    els.btnEntrar = btnEntrar;
    els.btnSair = btnSair;

    /* Eventos */
    btnMenu.addEventListener('click', abrirMenu);
    btnTopoConta.addEventListener('click', abrirMenu);
    btnFechar.addEventListener('click', fecharMenu);
    overlay.addEventListener('click', fecharMenu);
    btnEntrar.addEventListener('click', entrarComGoogle);
    btnSair.addEventListener('click', sairDaConta);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && gaveta.classList.contains('aberto')) {
        fecharMenu();
      }
    });
  }

  /* ---------- Controle da Gaveta ---------- */
  function abrirMenu() {
    els.gaveta.classList.add('aberto');
    els.overlay.classList.add('aberto');
    document.body.classList.add('menu-aberto');
    els.gaveta.setAttribute('aria-hidden', 'false');
    els.btnMenu.setAttribute('aria-expanded', 'true');
  }

  function fecharMenu() {
    els.gaveta.classList.remove('aberto');
    els.overlay.classList.remove('aberto');
    document.body.classList.remove('menu-aberto');
    els.gaveta.setAttribute('aria-hidden', 'true');
    els.btnMenu.setAttribute('aria-expanded', 'false');
  }

  function alternarMenu() {
    if (els.gaveta.classList.contains('aberto')) {
      fecharMenu();
    } else {
      abrirMenu();
    }
  }

  /* ---------- Atualização Visual da Conta ---------- */
  function atualizarAvatar(usuario) {
    const atual = els.contaAvatar;
    let novo;

    if (!usuario.isVisitante && usuario.foto) {
      novo = document.createElement('img');
      novo.className = 'menu-conta-avatar';
      novo.src = usuario.foto;
      novo.alt = usuario.nome;
      novo.referrerPolicy = 'no-referrer';
      novo.addEventListener('error', () => {
        const inicial = (usuario.nome || 'M').trim().charAt(0).toUpperCase();
        const fallback = criarElemento('div', 'menu-conta-avatar', inicial);
        novo.replaceWith(fallback);
        els.contaAvatar = fallback;
      }, { once: true });
    } else {
      const inicial = (usuario.nome || 'V').trim().charAt(0).toUpperCase();
      novo = criarElemento('div', 'menu-conta-avatar', inicial);
    }

    atual.replaceWith(novo);
    els.contaAvatar = novo;
  }

  function renderizarConta() {
    const logado = !usuarioAtual.isVisitante;
    const primeiroNome = logado
      ? (usuarioAtual.nome.trim().split(/\s+/)[0] || 'Conta')
      : 'Visitante';

    els.btnTopoConta.textContent = primeiroNome;
    els.btnTopoConta.classList.toggle('logado', logado);

    els.contaStatus.textContent = logado ? 'Sessão ativa (Google)' : 'Sem sessão ativa';
    els.contaNome.textContent = logado ? usuarioAtual.nome : 'Visitante';
    els.contaEmail.textContent = logado
      ? (usuarioAtual.email || 'Conta conectada')
      : (statusFirebase === 'sem-config' ? 'Firebase sem chave' : 'Modo local');

    els.btnEntrar.classList.toggle('oculto', logado);
    els.btnSair.classList.toggle('oculto', !logado);

    atualizarAvatar(usuarioAtual);
  }

  function notificarMudancaAuth() {
    renderizarConta();
    const detalhe = {
      usuario: { ...usuarioAtual },
      statusFirebase
    };

    ouvintesAuth.forEach((fn) => {
      try {
        fn(detalhe);
      } catch (err) {
        console.error('[N.O.V.A] Erro em ouvinte de auth:', err);
      }
    });

    window.dispatchEvent(new CustomEvent('nova:auth-mudou', { detail: detalhe }));
  }

  /* ---------- Firebase Auth (Carregamento Seguro + Fallback) ---------- */
  async function inicializarFirebase() {
    if (!configFirebaseValida()) {
      statusFirebase = 'sem-config';
      notificarMudancaAuth();
      return null;
    }

    if (promessaFirebase) return promessaFirebase;

    statusFirebase = 'config-carregada';
    notificarMudancaAuth();

    promessaFirebase = (async () => {
      try {
        if (!window.firebase || !window.firebase.auth) {
          await carregarScript(`${FIREBASE_SDK_BASE}/firebase-app-compat.js`);
          await carregarScript(`${FIREBASE_SDK_BASE}/firebase-auth-compat.js`);
        }

        if (!window.firebase || typeof window.firebase.initializeApp !== 'function') {
          throw new Error('SDK do Firebase indisponível.');
        }

        firebaseApp = window.firebase.apps.length
          ? window.firebase.app()
          : window.firebase.initializeApp(window.NOVA_FIREBASE_CONFIG);

        firebaseAuth = window.firebase.auth();
        statusFirebase = 'conectado';

        firebaseAuth.onAuthStateChanged((user) => {
          if (user) {
            usuarioAtual = {
              uid: user.uid,
              isVisitante: false,
              nome: user.displayName || 'Maculado',
              email: user.email || '',
              foto: user.photoURL || ''
            };
          } else {
            usuarioAtual = { ...USUARIO_VISITANTE };
          }
          notificarMudancaAuth();
        });

        notificarMudancaAuth();
        return firebaseAuth;
      } catch (erro) {
        console.warn('[N.O.V.A] Firebase em fallback local:', erro);
        statusFirebase = 'erro';
        usuarioAtual = { ...USUARIO_VISITANTE };
        notificarMudancaAuth();
        return null;
      }
    })();

    return promessaFirebase;
  }

  function traduzirErroAuth(erro) {
    const codigo = erro && erro.code ? erro.code : '';
    if (codigo === 'auth/popup-closed-by-user' || codigo === 'auth/cancelled-popup-request') {
      return 'Login cancelado.';
    }
    if (codigo === 'auth/popup-blocked') {
      return 'Pop-up bloqueado pelo navegador. Permita pop-ups para entrar.';
    }
    if (codigo === 'auth/unauthorized-domain') {
      return 'Domínio não autorizado no Firebase. Seguindo como Visitante.';
    }
    if (codigo === 'auth/operation-not-supported-in-this-environment') {
      return 'Ambiente local sem suporte ao Login Google. Use HTTPS ou siga como Visitante.';
    }
    if (codigo === 'auth/network-request-failed') {
      return 'Sem conexão para autenticar. Seguindo como Visitante.';
    }
    return 'Não foi possível entrar com Google agora. Seguindo como Visitante.';
  }

  async function entrarComGoogle() {
    if (!configFirebaseValida()) {
      mostrarToast('Firebase não configurado (js/firebase-config.js). Seguindo como Visitante.');
      return;
    }

    els.btnEntrar.disabled = true;
    try {
      const auth = await inicializarFirebase();
      if (!auth) {
        mostrarToast('Firebase indisponível neste ambiente. Seguindo como Visitante.');
        return;
      }

      const provider = new window.firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await auth.signInWithPopup(provider);
      mostrarToast('Sessão iniciada com Google.');
      fecharMenu();
    } catch (erro) {
      console.warn('[N.O.V.A] Erro no login Google:', erro);
      mostrarToast(traduzirErroAuth(erro));
    } finally {
      els.btnEntrar.disabled = false;
    }
  }

  async function sairDaConta() {
    if (!firebaseAuth) {
      usuarioAtual = { ...USUARIO_VISITANTE };
      notificarMudancaAuth();
      return;
    }

    els.btnSair.disabled = true;
    try {
      await firebaseAuth.signOut();
      mostrarToast('Sessão encerrada. Você voltou para o modo Visitante.');
    } catch (erro) {
      console.warn('[N.O.V.A] Erro ao sair:', erro);
      mostrarToast('Erro ao encerrar a sessão.');
    } finally {
      els.btnSair.disabled = false;
    }
  }

  /* ---------- API Pública Global ---------- */
  window.NOVA = Object.assign(window.NOVA || {}, {
    emblemaSVG: EMBLEMA_SVG,
    toast: mostrarToast,
    menu: {
      abrir: abrirMenu,
      fechar: fecharMenu,
      alternar: alternarMenu
    },
    auth: {
      getUsuario: () => ({ ...usuarioAtual }),
      isLogado: () => !usuarioAtual.isVisitante,
      getStatusFirebase: () => statusFirebase,
      getFirebaseApp: () => firebaseApp,
      getFirebaseAuth: () => firebaseAuth,
      garantirFirebase: inicializarFirebase,
      entrar: entrarComGoogle,
      sair: sairDaConta,
      onMudanca: (callback) => {
        if (typeof callback !== 'function') return () => {};
        ouvintesAuth.add(callback);
        callback({ usuario: { ...usuarioAtual }, statusFirebase });
        return () => ouvintesAuth.delete(callback);
      }
    }
  });

  /* ---------- Inicialização ---------- */
  function iniciar() {
    construirInterface();
    renderizarConta();
    inicializarFirebase();
    carregarScript('js/firebase-sync.js').catch((erro) => {
      console.warn('[N.O.V.A] Sincronização online (firebase-sync.js) não carregada:', erro);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
