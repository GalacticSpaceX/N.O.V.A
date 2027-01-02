/* =========================================================
   N.O.V.A • COROA DE CINZAS — NÚCLEO DE CAMPANHAS
   Arquivo: js/campanhas-core.js
   Depende de: js/menu-atalhos.js, dados/sistema-config.js,
               dados/temporadas.js, js/maculados-lista.js
   Exporta: window.NOVA_CAMPANHAS e window.NOVA.campanhas
   ========================================================= */

(function () {
  'use strict';

  const CHAVE_STORAGE = 'nova_campanhas_v1';
  const LIMITE_ROLAGENS = 60;

  const ABAS = [
    { id: 'grupo', nome: 'Grupo' },
    { id: 'tabuleiro', nome: 'Tabuleiro' },
    { id: 'combate', nome: 'Combate' },
    { id: 'rolagens', nome: 'Rolagens' },
    { id: 'diario', nome: 'Diário' }
  ];

  let els = {};

  const estado = {
    campanhaAtivaId: null,
    abaAtiva: 'grupo',
    termoBusca: '',
    rollForm: {
      tipo: 'teste', // 'teste' | 'dano'
      modo: 'normal', // 'normal' | 'vantagem' | 'desvantagem'
      critico: false,
      autor: '',
      rotulo: '',
      bonus: 0,
      qtdDados: 1
    }
  };

  /* ---------- Estado da Janela Flutuante de Ficha ---------- */
  const fichaJanela = {
    aberta: false,
    minimizada: false,
    maculadoId: '',
    nome: '',
    overlay: null,
    iframe: null,
    tituloEl: null,
    badgeRollEl: null,
    linkNovaAbaEl: null,
    pillEl: null,
    pillTextoEl: null
  };

  /* ---------- Utilitários Base ---------- */
  function criarEl(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function gerarId(prefixo = 'camp') {
    const aleat = Math.random().toString(36).slice(2, 8);
    return `${prefixo}_${Date.now().toString(36)}_${aleat}`;
  }

  function gerarCodigoConvite() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let codigo = '';
    for (let i = 0; i < 6; i += 1) {
      codigo += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return codigo;
  }

  function getUsuarioAtual() {
    if (window.NOVA && window.NOVA.auth && typeof window.NOVA.auth.getUsuario === 'function') {
      return window.NOVA.auth.getUsuario();
    }
    return { uid: null, isVisitante: true, nome: 'Visitante', email: '' };
  }

  function getUidAtual() {
    const u = getUsuarioAtual();
    return (!u.isVisitante && u.uid) ? u.uid : 'visitante';
  }

  function isMestre(campanha) {
    if (!campanha) return false;
    return campanha.criadorUid === getUidAtual();
  }

  /* ---------- Persistência Local ---------- */
  function lerTodasBruto() {
    try {
      const bruto = localStorage.getItem(CHAVE_STORAGE);
      const lista = JSON.parse(bruto || '[]');
      return Array.isArray(lista) ? lista : [];
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao ler Campanhas:', erro);
      return [];
    }
  }

  function gravarTodasBruto(lista) {
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista));
      return true;
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao salvar Campanhas:', erro);
      window.NOVA?.toast?.('Erro ao salvar localmente. Tente usar uma imagem de mapa menor.');
      return false;
    }
  }

  function normalizarCampanha(dados = {}) {
    const usuario = getUsuarioAtual();
    const agora = new Date().toISOString();
    const criadorUid = dados.criadorUid || getUidAtual();

    const membrosSet = new Set(
      Array.isArray(dados.membrosUids) ? dados.membrosUids.filter(Boolean) : []
    );
    if (criadorUid && criadorUid !== 'visitante') {
      membrosSet.add(criadorUid);
    }

    return {
      id: dados.id || gerarId('camp'),
      codigo: (dados.codigo || gerarCodigoConvite()).toUpperCase(),
      nome: (dados.nome || 'Campanha Sem Título').trim(),
      temporadaId: dados.temporadaId || 'temp1',
      descricao: (dados.descricao || '').trim(),
      criadorUid,
      membrosUids: Array.from(membrosSet),
      mestreNome: (dados.mestreNome || usuario.nome || 'Visitante').trim(),
      maculadosIds: Array.isArray(dados.maculadosIds) ? Array.from(new Set(dados.maculadosIds)) : [],
      tabuleiro: {
        colunas: Math.max(5, Math.min(600, Number(dados.tabuleiro?.colunas) || 10)),
        linhas: Math.max(5, Math.min(600, Number(dados.tabuleiro?.linhas) || 8)),
        fundoImagem: dados.tabuleiro?.fundoImagem || '',
        mostrarGrade: dados.tabuleiro?.mostrarGrade !== false,
        tokens: Array.isArray(dados.tabuleiro?.tokens) ? dados.tabuleiro.tokens : [],
        cenarioAtivoId: dados.tabuleiro?.cenarioAtivoId || '',
        cenarios: Array.isArray(dados.tabuleiro?.cenarios) ? dados.tabuleiro.cenarios : []
      },

      combate: {
        ativo: Boolean(dados.combate?.ativo),
        rodada: Math.max(1, Number(dados.combate?.rodada) || 1),
        turnoIndex: Math.max(0, Number(dados.combate?.turnoIndex) || 0),
        combatentes: Array.isArray(dados.combate?.combatentes) ? dados.combate.combatentes : []
      },
      rolagens: Array.isArray(dados.rolagens) ? dados.rolagens.slice(0, LIMITE_ROLAGENS) : [],
      diario: Array.isArray(dados.diario) ? dados.diario : [],
      criadoEm: dados.criadoEm || agora,
      atualizadoEm: dados.atualizadoEm || agora
    };
  }

  function listarTodas() {
    return lerTodasBruto()
      .map(normalizarCampanha)
      .sort((a, b) => String(b.atualizadoEm || '').localeCompare(String(a.atualizadoEm || '')));
  }

  function obterPorId(id) {
    if (!id) return null;
    const encontrada = lerTodasBruto().find((c) => c.id === id);
    return encontrada ? normalizarCampanha(encontrada) : null;
  }

  function obterPorCodigo(codigo) {
    const alvo = String(codigo || '').trim().toUpperCase();
    if (!alvo) return null;
    const encontrada = lerTodasBruto().find((c) => String(c.codigo || '').toUpperCase() === alvo);
    return encontrada ? normalizarCampanha(encontrada) : null;
  }

  function salvar(dados) {
    const registro = normalizarCampanha({
      ...dados,
      atualizadoEm: new Date().toISOString()
    });
    const lista = lerTodasBruto();
    const indice = lista.findIndex((c) => c.id === registro.id);

    if (indice >= 0) lista[indice] = registro;
    else lista.unshift(registro);

    if (!gravarTodasBruto(lista)) return null;
    window.dispatchEvent(new CustomEvent('nova:campanhas-mudou', { detail: { id: registro.id } }));
    return registro;
  }

  function remover(id) {
    const lista = lerTodasBruto();
    const nova = lista.filter((c) => c.id !== id);
    if (nova.length === lista.length) return false;
    const ok = gravarTodasBruto(nova);
    if (ok) {
      window.dispatchEvent(new CustomEvent('nova:campanhas-mudou', { detail: { removidoId: id } }));
    }
    return ok;
  }

  function getCampanhaAtiva() {
    return estado.campanhaAtivaId ? obterPorId(estado.campanhaAtivaId) : null;
  }

  function atualizarCampanhaAtiva(mutadorFn, { reRenderSala = true, mensagemToast = '' } = {}) {
    const atual = getCampanhaAtiva();
    if (!atual) return null;

    if (typeof mutadorFn === 'function') {
      mutadorFn(atual);
    }

    const salva = salvar(atual);
    if (!salva) return null;

    if (reRenderSala) renderizarSala();
    if (mensagemToast) window.NOVA?.toast?.(mensagemToast);
    return salva;
  }

  function registrarRolagemCampanha(resultado, autorOverride = '') {
    if (!resultado || !estado.campanhaAtivaId) return null;
    const usuario = getUsuarioAtual();
    const autor = (autorOverride || usuario.nome || 'Visitante').trim();
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

    const registro = {
      id: gerarId('roll'),
      autor,
      rotulo: resultado.rotulo || 'Rolagem',
      formula: resultado.formula || '',
      dados: Array.isArray(resultado.dados) ? resultado.dados : [],
      total: resultado.total ?? 0,
      tipo: resultado.tipo || 'teste',
      critico: Boolean(resultado.critico),
      falhaCritica: Boolean(resultado.falhaCritica),
      em: hora
    };

    atualizarCampanhaAtiva((camp) => {
      camp.rolagens = [registro, ...(camp.rolagens || [])].slice(0, LIMITE_ROLAGENS);
    }, { reRenderSala: estado.abaAtiva === 'rolagens' });

    return registro;
  }

  /* ---------- Janela Flutuante de Ficha Sobreposta à Campanha ---------- */
  function injetarEstilosJanelaFicha() {
    if (document.getElementById('nova-ficha-janela-css')) return;
    const style = document.createElement('style');
    style.id = 'nova-ficha-janela-css';
    style.textContent = `
      .nova-ficha-overlay {
        position: fixed;
        inset: 0;
        z-index: 1200;
        background: rgba(5, 5, 7, 0.78);
        backdrop-filter: blur(4px);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0.75rem;
      }
      .nova-ficha-overlay.oculto {
        display: none !important;
      }
      .nova-ficha-janela {
        width: min(1080px, 96vw);
        height: min(92vh, 880px);
        background: #0b0b0c;
        border: 1px solid rgba(201, 162, 85, 0.55);
        border-radius: 14px;
        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.8);
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .nova-ficha-cab {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.65rem;
        padding: 0.6rem 0.9rem;
        background: linear-gradient(180deg, #18161a 0%, #111014 100%);
        border-bottom: 1px solid rgba(201, 162, 85, 0.35);
        flex-wrap: wrap;
      }
      .nova-ficha-cab-esq {
        display: flex;
        align-items: center;
        gap: 0.55rem;
        min-width: 0;
        flex: 1;
        flex-wrap: wrap;
      }
      .nova-ficha-cab-titulo {
        margin: 0;
        font-family: 'Cinzel', Georgia, serif;
        font-size: 1rem;
        color: #ebd08c;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .nova-ficha-roll-badge {
        font-size: 0.78rem;
        padding: 0.18rem 0.55rem;
        border-radius: 999px;
        border: 1px solid rgba(201, 162, 85, 0.45);
        background: rgba(201, 162, 85, 0.12);
        color: #ebd08c;
        white-space: nowrap;
      }
      .nova-ficha-roll-badge.oculto {
        display: none;
      }
      .nova-ficha-cab-acoes {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        flex-shrink: 0;
      }
      .nova-ficha-frame {
        flex: 1;
        width: 100%;
        border: 0;
        background: #0b0b0c;
      }
      .nova-ficha-pill-min {
        position: fixed;
        right: 1rem;
        bottom: 1rem;
        z-index: 1190;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 0.8rem;
        background: #141216;
        border: 1px solid #c9a255;
        border-radius: 999px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.75);
        color: #ebd08c;
      }
      .nova-ficha-pill-min.oculto {
        display: none !important;
      }
      @media (max-width: 640px) {
        .nova-ficha-overlay {
          padding: 0.3rem;
        }
        .nova-ficha-janela {
          width: 100vw;
          height: 94vh;
          border-radius: 10px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function garantirDomJanelaFicha() {
    if (fichaJanela.overlay) return;
    injetarEstilosJanelaFicha();

    const overlay = criarEl('div', 'nova-ficha-overlay oculto');
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Ficha do Maculado na Campanha');

    const janela = criarEl('div', 'nova-ficha-janela');

    const cab = criarEl('div', 'nova-ficha-cab');
    const esq = criarEl('div', 'nova-ficha-cab-esq');
    const titulo = criarEl('h3', 'nova-ficha-cab-titulo', 'Ficha do Maculado');
    const badgeRoll = criarEl('span', 'nova-ficha-roll-badge oculto', '');
    esq.appendChild(titulo);
    esq.appendChild(badgeRoll);

    const acoes = criarEl('div', 'nova-ficha-cab-acoes');

    const btnMin = criarEl('button', 'btn btn-contorno btn-compacto', 'Minimizar');
    btnMin.type = 'button';
    btnMin.title = 'Minimiza a ficha para consultar o tabuleiro sem perder o que estava aberto';
    btnMin.addEventListener('click', minimizarFichaFlutuante);

    const linkNovaAba = criarEl('a', 'btn btn-fantasma btn-compacto', '↗ Aba');
    linkNovaAba.target = '_blank';
    linkNovaAba.rel = 'noopener noreferrer';
    linkNovaAba.title = 'Abrir ficha separada em nova aba';

    const btnFechar = criarEl('button', 'btn btn-perigo btn-compacto', 'Fechar');
    btnFechar.type = 'button';
    btnFechar.addEventListener('click', fecharFichaFlutuante);

    acoes.appendChild(btnMin);
    acoes.appendChild(linkNovaAba);
    acoes.appendChild(btnFechar);

    cab.appendChild(esq);
    cab.appendChild(acoes);

    const iframe = document.createElement('iframe');
    iframe.className = 'nova-ficha-frame';
    iframe.title = 'Ficha do Maculado';

    janela.appendChild(cab);
    janela.appendChild(iframe);
    overlay.appendChild(janela);

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) minimizarFichaFlutuante();
    });

    /* Pílula de restauração quando minimizada */
    const pill = criarEl('div', 'nova-ficha-pill-min oculto');
    const pillTexto = criarEl('span', '', 'Ficha minimizada');
    pillTexto.style.fontWeight = '600';
    pillTexto.style.fontSize = '0.88rem';

    const btnRestaurar = criarEl('button', 'btn btn-dourado btn-compacto', 'Abrir');
    btnRestaurar.type = 'button';
    btnRestaurar.addEventListener('click', restaurarFichaFlutuante);

    const btnPillFechar = criarEl('button', 'btn btn-fantasma btn-compacto', '✕');
    btnPillFechar.type = 'button';
    btnPillFechar.setAttribute('aria-label', 'Fechar ficha minimizada');
    btnPillFechar.addEventListener('click', fecharFichaFlutuante);

    pill.appendChild(pillTexto);
    pill.appendChild(btnRestaurar);
    pill.appendChild(btnPillFechar);

    document.body.appendChild(overlay);
    document.body.appendChild(pill);

    fichaJanela.overlay = overlay;
    fichaJanela.iframe = iframe;
    fichaJanela.tituloEl = titulo;
    fichaJanela.badgeRollEl = badgeRoll;
    fichaJanela.linkNovaAbaEl = linkNovaAba;
    fichaJanela.pillEl = pill;
    fichaJanela.pillTextoEl = pillTexto;
  }

  function abrirFichaFlutuante(maculadoId, nomeOverride = '') {
    if (!maculadoId) {
      window.NOVA?.toast?.('Maculado inválido.');
      return;
    }

    garantirDomJanelaFicha();

    const mac = window.NOVA_MACULADOS?.obterPorId?.(maculadoId);
    const nome = (nomeOverride || mac?.nome || 'Maculado').trim();
    const campId = estado.campanhaAtivaId || '';

    fichaJanela.tituloEl.textContent = `Ficha • ${nome}`;
    fichaJanela.pillTextoEl.textContent = `Ficha: ${nome}`;
    fichaJanela.linkNovaAbaEl.href = `ficha.html?id=${encodeURIComponent(maculadoId)}`;

    const precisaCarregar = !fichaJanela.aberta || fichaJanela.maculadoId !== maculadoId;
    fichaJanela.maculadoId = maculadoId;
    fichaJanela.nome = nome;
    fichaJanela.aberta = true;
    fichaJanela.minimizada = false;

    if (precisaCarregar) {
      fichaJanela.badgeRollEl.classList.add('oculto');
      fichaJanela.badgeRollEl.textContent = '';
      fichaJanela.iframe.src =
        `ficha.html?id=${encodeURIComponent(maculadoId)}&embed=1&campanhaId=${encodeURIComponent(campId)}`;
    }

    fichaJanela.pillEl.classList.add('oculto');
    fichaJanela.overlay.classList.remove('oculto');
    document.body.style.overflow = 'hidden';
  }

  function minimizarFichaFlutuante() {
    if (!fichaJanela.aberta || !fichaJanela.overlay) return;
    fichaJanela.minimizada = true;
    fichaJanela.overlay.classList.add('oculto');
    fichaJanela.pillEl.classList.remove('oculto');
    if (!els.modalBackdrop || els.modalBackdrop.classList.contains('oculto')) {
      document.body.style.overflow = '';
    }
  }

  function restaurarFichaFlutuante() {
    if (!fichaJanela.aberta || !fichaJanela.overlay) return;
    fichaJanela.minimizada = false;
    fichaJanela.pillEl.classList.add('oculto');
    fichaJanela.overlay.classList.remove('oculto');
    document.body.style.overflow = 'hidden';
  }

  function fecharFichaFlutuante() {
    if (!fichaJanela.overlay) return;
    fichaJanela.aberta = false;
    fichaJanela.minimizada = false;
    fichaJanela.maculadoId = '';
    fichaJanela.nome = '';
    fichaJanela.overlay.classList.add('oculto');
    fichaJanela.pillEl.classList.add('oculto');
    fichaJanela.iframe.src = 'about:blank';
    if (!els.modalBackdrop || els.modalBackdrop.classList.contains('oculto')) {
      document.body.style.overflow = '';
    }
    if (estado.campanhaAtivaId && (estado.abaAtiva === 'grupo' || estado.abaAtiva === 'combate')) {
      renderizarConteudoAba();
    }
  }

  function abrirSeletorFichaRapida(camp) {
    if (!camp) return;
    const ids = Array.isArray(camp.maculadosIds) ? camp.maculadosIds : [];
    const disponiveis = ids
      .map((id) => window.NOVA_MACULADOS?.obterPorId?.(id))
      .filter(Boolean);

    if (disponiveis.length === 0) {
      window.NOVA?.toast?.('Nenhum Maculado vinculado nesta campanha ainda.');
      return;
    }

    if (disponiveis.length === 1) {
      abrirFichaFlutuante(disponiveis[0].id, disponiveis[0].nome);
      return;
    }

    const uidAtual = getUidAtual();
    if (!isMestre(camp) && uidAtual !== 'visitante') {
      const meus = disponiveis.filter((m) => m.donoUid === uidAtual);
      if (meus.length === 1) {
        abrirFichaFlutuante(meus[0].id, meus[0].nome);
        return;
      }
    }

    abrirModal({
      titulo: 'Abrir Ficha na Campanha',
      montarCorpo: (corpo) => {
        corpo.appendChild(
          criarEl(
            'p',
            'texto-suave',
            'Escolha qual Maculado abrir sobre a campanha. Todas as rolagens feitas na ficha entram direto no histórico da mesa.'
          )
        );
        const lista = criarEl('div', 'pilha-sm');
        disponiveis.forEach((mac) => {
          const box = criarEl('div', 'catalogo-opcao');
          const info = criarEl('div', 'pilha-sm');
          info.style.flex = '1';
          info.appendChild(criarEl('strong', '', mac.nome));
          info.appendChild(
            criarEl('span', 'texto-suave', `${mac.classeNome || mac.classeId || 'Maculado'} • Nív. ${mac.nivel || 1}`)
          );
          const btn = criarEl('button', 'btn btn-dourado btn-compacto', 'Abrir');
          btn.type = 'button';
          btn.addEventListener('click', () => {
            fecharModal();
            abrirFichaFlutuante(mac.id, mac.nome);
          });
          box.appendChild(info);
          box.appendChild(btn);
          lista.appendChild(box);
        });
        corpo.appendChild(lista);
      }
    });
  }

  function escutarMensagensFichaEmbed(event) {
    if (!fichaJanela.iframe || event.source !== fichaJanela.iframe.contentWindow) return;
    const dados = event.data;
    if (!dados || dados.canal !== 'NOVA_FICHA_EMBED') return;

    if (dados.tipo === 'rolagem' && dados.resultado) {
      const autor = (dados.autor || fichaJanela.nome || getUsuarioAtual().nome || 'Maculado').trim();
      const reg = registrarRolagemCampanha(dados.resultado, autor);
      if (reg && fichaJanela.badgeRollEl) {
        const extra = reg.critico ? ' ★' : (reg.falhaCritica ? ' !' : '');
        fichaJanela.badgeRollEl.textContent = `Log da mesa: ${reg.rotulo} = ${reg.total}${extra}`;
        fichaJanela.badgeRollEl.classList.remove('oculto');
      }
      window.NOVA?.toast?.(`Salvo no log da campanha: ${autor} — ${dados.resultado.rotulo || 'Rolagem'}: ${dados.resultado.total}`);
      return;
    }

    if (dados.tipo === 'maculado-atualizado') {
      if (estado.campanhaAtivaId && (estado.abaAtiva === 'grupo' || estado.abaAtiva === 'combate')) {
        renderizarConteudoAba();
      }
      return;
    }

    if (dados.tipo === 'fechar') {
      fecharFichaFlutuante();
    }
  }

  /* ---------- Modal Reutilizável ---------- */
  function abrirModal({ titulo = '', montarCorpo = null } = {}) {
    if (!els.modalBackdrop || !els.modalTitulo || !els.modalCorpo) return;
    els.modalTitulo.textContent = titulo;
    els.modalCorpo.textContent = '';

    if (typeof montarCorpo === 'function') {
      montarCorpo(els.modalCorpo);
    }

    els.modalBackdrop.classList.remove('oculto');
    document.body.style.overflow = 'hidden';
  }

  function fecharModal() {
    if (!els.modalBackdrop) return;
    els.modalBackdrop.classList.add('oculto');
    if (!fichaJanela.aberta || fichaJanela.minimizada) {
      document.body.style.overflow = '';
    }
  }

  /* ---------- Modais de Criação / Entrada / Edição ---------- */
  function abrirModalNovaCampanha(campanhaEditar = null) {
    const editando = Boolean(campanhaEditar);

    abrirModal({
      titulo: editando ? 'Editar Campanha' : 'Nova Campanha',
      montarCorpo: (corpo) => {
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.maxLength = 70;
        inpNome.placeholder = 'Ex.: Cinzas de Camelot';
        inpNome.value = campanhaEditar?.nome || '';

        const selTemp = document.createElement('select');
        (window.NOVA_TEMPORADAS?.listar?.() || []).forEach((t) => {
          const opt = document.createElement('option');
          opt.value = t.id;
          opt.textContent = `${t.numeroRomano} • ${t.nome}`;
          if ((campanhaEditar?.temporadaId || 'temp1') === t.id) opt.selected = true;
          selTemp.appendChild(opt);
        });

        const txtDesc = document.createElement('textarea');
        txtDesc.rows = 3;
        txtDesc.maxLength = 300;
        txtDesc.placeholder = 'Premissa da mesa, arco atual ou avisos aos jogadores...';
        txtDesc.value = campanhaEditar?.descricao || '';

        function campo(rotulo, el) {
          const g = criarEl('div', 'pilha-sm');
          g.appendChild(criarEl('label', '', rotulo));
          g.appendChild(el);
          return g;
        }

        corpo.appendChild(campo('Nome da Campanha *', inpNome));
        corpo.appendChild(campo('Temporada', selTemp));
        corpo.appendChild(campo('Sinopse / Descrição', txtDesc));

        if (!editando) {
          corpo.appendChild(
            criarEl(
              'p',
              'texto-suave',
              'Ao criar a campanha, sua conta é reconhecida automaticamente como Mestre desta mesa.'
            )
          );
        }

        const btnSalvar = criarEl(
          'button',
          'btn btn-dourado btn-bloco',
          editando ? 'Salvar Alterações' : 'Criar e Abrir Mesa'
        );
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          const nome = inpNome.value.trim();
          if (!nome) {
            window.NOVA?.toast?.('Informe o nome da campanha.');
            return;
          }

          if (editando) {
            atualizarCampanhaAtiva((camp) => {
              camp.nome = nome;
              camp.temporadaId = selTemp.value || camp.temporadaId;
              camp.descricao = txtDesc.value.trim();
            }, { mensagemToast: 'Campanha atualizada.' });
            fecharModal();
            return;
          }

          const nova = salvar({
            nome,
            temporadaId: selTemp.value || 'temp1',
            descricao: txtDesc.value.trim()
          });
          fecharModal();
          if (nova) {
            window.NOVA?.toast?.(`Campanha "${nova.nome}" criada!`);
            abrirSala(nova.id);
          }
        });

        corpo.appendChild(btnSalvar);
      }
    });
  }

  function abrirModalEntrarCodigo() {
    abrirModal({
      titulo: 'Entrar por Código da Mesa',
      montarCorpo: (corpo) => {
        corpo.appendChild(
          criarEl(
            'p',
            'texto-suave',
            'Digite o código de 6 caracteres da campanha para entrar na sala.'
          )
        );

        const inp = document.createElement('input');
        inp.type = 'text';
        inp.maxLength = 10;
        inp.placeholder = 'Ex.: A7K9P2';
        inp.style.textTransform = 'uppercase';
        corpo.appendChild(inp);

        const btnEntrar = criarEl('button', 'btn btn-dourado btn-bloco', 'Abrir Campanha');
        btnEntrar.type = 'button';
        btnEntrar.addEventListener('click', async () => {
          const codigo = inp.value.trim().toUpperCase();
          if (!codigo) {
            window.NOVA?.toast?.('Digite o código da mesa.');
            return;
          }

          let camp = obterPorCodigo(codigo);
          if (!camp && window.NOVA?.sync?.buscarCampanhaPorCodigo) {
            btnEntrar.disabled = true;
            btnEntrar.textContent = 'Buscando...';
            try {
              camp = await window.NOVA.sync.buscarCampanhaPorCodigo(codigo);
            } finally {
              btnEntrar.disabled = false;
              btnEntrar.textContent = 'Abrir Campanha';
            }
          }

          if (!camp) {
            window.NOVA?.toast?.('Nenhuma campanha encontrada com esse código.');
            return;
          }
          fecharModal();
          abrirSala(camp.id);
        });
        corpo.appendChild(btnEntrar);
      }
    });
  }

  /* ---------- Tela 1: Lista de Campanhas ---------- */
  function renderizarLista() {
    if (!els.lista) return;
    const todas = listarTodas();
    const busca = estado.termoBusca.trim().toLowerCase();

    const filtradas = busca
      ? todas.filter((c) => {
          const temp = window.NOVA_TEMPORADAS?.obterPorId?.(c.temporadaId);
          const texto = [c.nome, c.descricao, c.codigo, c.mestreNome, temp?.nome || '']
            .join(' ')
            .toLowerCase();
          return texto.includes(busca);
        })
      : todas;

    if (els.contador) {
      els.contador.textContent = `${todas.length} ${todas.length === 1 ? 'Campanha' : 'Campanhas'}`;
    }

    els.lista.textContent = '';

    if (filtradas.length === 0) {
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl(
          'p',
          '',
          todas.length === 0
            ? 'Nenhuma campanha criada ainda. Crie sua primeira mesa para abrir o Tabuleiro, Combate e Painel do Mestre.'
            : 'Nenhuma campanha encontrada para essa busca.'
        )
      );
      if (todas.length === 0) {
        const btn = criarEl('button', 'btn btn-dourado', '+ Criar Primeira Campanha');
        btn.type = 'button';
        btn.addEventListener('click', () => abrirModalNovaCampanha());
        vazio.appendChild(btn);
      }
      els.lista.appendChild(vazio);
      return;
    }

    filtradas.forEach((camp) => {
      const souMestre = isMestre(camp);
      const temp = window.NOVA_TEMPORADAS?.obterPorId?.(camp.temporadaId);

      const card = criarEl('article', 'camp-card');

      const topo = criarEl('div', 'camp-card-topo');
      topo.appendChild(criarEl('div', 'camp-card-titulo', camp.nome));
      if (souMestre) {
        topo.appendChild(criarEl('span', 'selo camp-selo-mestre', 'Mestre'));
      }
      card.appendChild(topo);

      if (camp.descricao) {
        card.appendChild(criarEl('p', 'texto-suave', camp.descricao));
      }

      const selos = criarEl('div', 'camp-card-selos');
      if (temp) selos.appendChild(criarEl('span', 'selo selo-dourado', `Temp. ${temp.numeroRomano}`));
      selos.appendChild(criarEl('span', 'selo', `Código: ${camp.codigo}`));
      selos.appendChild(criarEl('span', 'selo', `${camp.maculadosIds.length} Maculados`));
      if (camp.combate.ativo) {
        selos.appendChild(criarEl('span', 'selo', `Combate • Rod. ${camp.combate.rodada}`));
      }
      card.appendChild(selos);

      const acoes = criarEl('div', 'camp-card-acoes');
      const btnEntrar = criarEl('button', 'btn btn-dourado btn-entrar', 'Abrir Sala');
      btnEntrar.type = 'button';
      btnEntrar.addEventListener('click', () => abrirSala(camp.id));
      acoes.appendChild(btnEntrar);

      if (souMestre) {
        const btnDel = criarEl('button', 'btn btn-perigo btn-compacto', 'Excluir');
        btnDel.type = 'button';
        btnDel.addEventListener('click', () => {
          const ok = window.confirm(`Deseja realmente excluir a campanha "${camp.nome}"?`);
          if (!ok) return;
          if (remover(camp.id)) {
            renderizarLista();
            window.NOVA?.toast?.(`Campanha "${camp.nome}" removida.`);
          }
        });
        acoes.appendChild(btnDel);
      }

      card.appendChild(acoes);
      els.lista.appendChild(card);
    });
  }

  /* ---------- Tela 2: Sala da Campanha ---------- */
  function mostrarLista() {
    fecharFichaFlutuante();
    estado.campanhaAtivaId = null;
    if (els.telaSala) els.telaSala.classList.add('oculto');
    if (els.telaLista) els.telaLista.classList.remove('oculto');
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('id');
      window.history.replaceState({}, '', url.toString());
    } catch (e) {
      /* Ignora em ambientes sem history.replaceState */
    }
    renderizarLista();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function abrirSala(id, abaInicial = '') {
    const camp = obterPorId(id);
    if (!camp) {
      window.NOVA?.toast?.('Campanha não encontrada.');
      mostrarLista();
      return;
    }

    if (estado.campanhaAtivaId && estado.campanhaAtivaId !== camp.id) {
      fecharFichaFlutuante();
    }

    estado.campanhaAtivaId = camp.id;
    if (abaInicial && ABAS.some((a) => a.id === abaInicial)) {
      estado.abaAtiva = abaInicial;
    }

    if (els.telaLista) els.telaLista.classList.add('oculto');
    if (els.telaSala) els.telaSala.classList.remove('oculto');

    try {
      const url = new URL(window.location.href);
      url.searchParams.set('id', camp.id);
      window.history.replaceState({}, '', url.toString());
    } catch (e) {
      /* Ignora */
    }

    renderizarSala();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderizarTopoSala(camp) {
    if (!els.salaTopo) return;
    const souMestre = isMestre(camp);
    const temp = window.NOVA_TEMPORADAS?.obterPorId?.(camp.temporadaId);

    els.salaTopo.textContent = '';

    const nav = criarEl('div', 'camp-sala-nav');
    const btnVoltar = criarEl('button', 'btn btn-fantasma btn-compacto', '← Campanhas');
    btnVoltar.type = 'button';
    btnVoltar.addEventListener('click', mostrarLista);
    nav.appendChild(btnVoltar);

    const dir = criarEl('div', 'linha');
    const codBox = criarEl('span', 'camp-codigo-box');
    codBox.appendChild(document.createTextNode('Código: '));
    codBox.appendChild(criarEl('strong', '', camp.codigo));
    codBox.style.cursor = 'pointer';
    codBox.title = 'Toque para copiar o código';
    codBox.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(camp.codigo);
        window.NOVA?.toast?.(`Código ${camp.codigo} copiado!`);
      } catch (e) {
        window.NOVA?.toast?.(`Código da mesa: ${camp.codigo}`);
      }
    });
    dir.appendChild(codBox);

    if ((camp.maculadosIds || []).length > 0) {
      const btnFichaRapida = criarEl('button', 'btn btn-dourado btn-compacto', 'Ficha Rápida');
      btnFichaRapida.type = 'button';
      btnFichaRapida.title = 'Abre a ficha do Maculado por cima da campanha sem sair da aba';
      btnFichaRapida.addEventListener('click', () => abrirSeletorFichaRapida(camp));
      dir.appendChild(btnFichaRapida);
    }

    if (souMestre) {
      const btnEdit = criarEl('button', 'btn btn-contorno btn-compacto', 'Editar');
      btnEdit.type = 'button';
      btnEdit.addEventListener('click', () => abrirModalNovaCampanha(camp));
      dir.appendChild(btnEdit);
    }
    nav.appendChild(dir);
    els.salaTopo.appendChild(nav);

    els.salaTopo.appendChild(criarEl('h1', 'camp-sala-titulo', camp.nome));

    const selos = criarEl('div', 'camp-card-selos');
    if (souMestre) {
      selos.appendChild(criarEl('span', 'selo camp-selo-mestre', 'Mestre da Mesa'));
    }
    if (temp) {
      selos.appendChild(criarEl('span', 'selo selo-dourado', `${temp.numeroRomano} • ${temp.nome}`));
    }
    selos.appendChild(criarEl('span', 'selo', `${camp.maculadosIds.length} no Grupo`));
    if (camp.combate.ativo) {
      selos.appendChild(criarEl('span', 'selo', `Em Combate • Rodada ${camp.combate.rodada}`));
    }
    els.salaTopo.appendChild(selos);

    if (camp.descricao) {
      els.salaTopo.appendChild(criarEl('p', 'texto-suave', camp.descricao));
    }
  }

  function renderizarNavAbas() {
    if (!els.abasNav) return;
    els.abasNav.textContent = '';

    ABAS.forEach((aba) => {
      const btn = criarEl(
        'button',
        `camp-aba-btn${estado.abaAtiva === aba.id ? ' ativa' : ''}`,
        aba.nome
      );
      btn.type = 'button';
      btn.addEventListener('click', () => {
        estado.abaAtiva = aba.id;
        renderizarNavAbas();
        renderizarConteudoAba();
      });
      els.abasNav.appendChild(btn);
    });
  }

  /* ---------- Aba 4: Registro de Rolagens da Mesa ---------- */
  function renderizarAbaRolagens(container, camp) {
    const sistema = window.NOVA_SISTEMA;
    const souMestre = isMestre(camp);
    const rf = estado.rollForm;

    const cab = criarEl('div', 'linha-espacada');
    cab.appendChild(criarEl('h2', '', 'Registro de Rolagens'));
    if (souMestre && camp.rolagens.length > 0) {
      const btnLimpar = criarEl('button', 'btn btn-perigo btn-compacto', 'Limpar Registro');
      btnLimpar.type = 'button';
      btnLimpar.addEventListener('click', () => {
        if (!window.confirm('Limpar todo o histórico de rolagens desta campanha?')) return;
        atualizarCampanhaAtiva((c) => { c.rolagens = []; }, { mensagemToast: 'Registro limpo.' });
      });
      cab.appendChild(btnLimpar);
    }
    container.appendChild(cab);

    /* Formulário Rápido de Rolagem */
    const form = criarEl('div', 'roll-form');

    const chipsTipo = criarEl('div', 'roll-chips');
    [
      { id: 'teste', nome: 'Teste (1d20)' },
      { id: 'dano', nome: 'Dano / Poder (1–6d20)' }
    ].forEach((t) => {
      const b = criarEl('button', `roll-chip${rf.tipo === t.id ? ' ativo' : ''}`, t.nome);
      b.type = 'button';
      b.addEventListener('click', () => {
        rf.tipo = t.id;
        renderizarConteudoAba();
      });
      chipsTipo.appendChild(b);
    });
    form.appendChild(chipsTipo);

    if (rf.tipo === 'teste') {
      const chipsModo = criarEl('div', 'roll-chips');
      [
        { id: 'normal', nome: 'Normal' },
        { id: 'vantagem', nome: 'Vantagem' },
        { id: 'desvantagem', nome: 'Desvantagem' }
      ].forEach((m) => {
        const b = criarEl('button', `roll-chip${rf.modo === m.id ? ' ativo' : ''}`, m.nome);
        b.type = 'button';
        b.addEventListener('click', () => {
          rf.modo = m.id;
          renderizarConteudoAba();
        });
        chipsModo.appendChild(b);
      });
      form.appendChild(chipsModo);
    } else {
      const chipsCrit = criarEl('div', 'roll-chips');
      [1, 2, 3, 4, 5, 6].forEach((n) => {
        const b = criarEl('button', `roll-chip${rf.qtdDados === n ? ' ativo' : ''}`, `${n}d20`);
        b.type = 'button';
        b.addEventListener('click', () => {
          rf.qtdDados = n;
          renderizarConteudoAba();
        });
        chipsCrit.appendChild(b);
      });
      const bCrit = criarEl('button', `roll-chip${rf.critico ? ' ativo' : ''}`, 'Crítico ×2');
      bCrit.type = 'button';
      bCrit.addEventListener('click', () => {
        rf.critico = !rf.critico;
        renderizarConteudoAba();
      });
      chipsCrit.appendChild(bCrit);
      form.appendChild(chipsCrit);
    }

    const linhaInputs = criarEl('div', 'modal-grid-2');

    const inpAutor = document.createElement('input');
    inpAutor.type = 'text';
    inpAutor.placeholder = 'Quem rola (ex.: Mestre ou Maculado)';
    inpAutor.value = rf.autor || (souMestre ? 'Mestre' : (getUsuarioAtual().nome || 'Jogador'));
    inpAutor.addEventListener('input', () => { rf.autor = inpAutor.value; });

    const inpRotulo = document.createElement('input');
    inpRotulo.type = 'text';
    inpRotulo.placeholder = 'Motivo (ex.: Furtividade, Espada...)';
    inpRotulo.value = rf.rotulo;
    inpRotulo.addEventListener('input', () => { rf.rotulo = inpRotulo.value; });

    linhaInputs.appendChild(inpAutor);
    linhaInputs.appendChild(inpRotulo);
    form.appendChild(linhaInputs);

    const linhaRodape = criarEl('div', 'linha');
    const inpBonus = document.createElement('input');
    inpBonus.type = 'number';
    inpBonus.value = String(rf.bonus || 0);
    inpBonus.style.width = '88px';
    inpBonus.title = 'Bônus ou penalidade';
    inpBonus.setAttribute('aria-label', 'Bônus da rolagem');
    inpBonus.addEventListener('input', () => { rf.bonus = Number(inpBonus.value) || 0; });

    const btnRolar = criarEl('button', 'btn btn-dourado', 'Rolar na Mesa');
    btnRolar.type = 'button';
    btnRolar.style.flex = '1';
    btnRolar.addEventListener('click', () => {
      if (!sistema) return;
      const autor = inpAutor.value.trim() || (souMestre ? 'Mestre' : 'Jogador');
      const rotulo = inpRotulo.value.trim() || (rf.tipo === 'teste' ? 'Teste Livre' : 'Dano Livre');
      const bonus = Number(inpBonus.value) || 0;

      const res = rf.tipo === 'teste'
        ? sistema.rolarTeste({ rotulo, bonus, modo: rf.modo })
        : sistema.rolarDano({ rotulo, qtdDados: rf.qtdDados, faces: 20, bonus, critico: rf.critico });

      registrarRolagemCampanha(res, autor);
      window.NOVA?.toast?.(`${autor} rolou ${rotulo}: ${res.total}`);
    });

    linhaRodape.appendChild(criarEl('span', 'texto-suave', 'Bônus:'));
    linhaRodape.appendChild(inpBonus);
    linhaRodape.appendChild(btnRolar);
    form.appendChild(linhaRodape);

    container.appendChild(form);

    /* Feed de Rolagens */
    const feed = criarEl('div', 'roll-feed');
    if (camp.rolagens.length === 0) {
      feed.appendChild(
        criarEl(
          'div',
          'estado-vazio',
          'Nenhuma rolagem registrada na mesa ainda. Role acima ou inicie um combate.'
        )
      );
      container.appendChild(feed);
      return;
    }

    camp.rolagens.forEach((r) => {
      const cls = `roll-item${r.critico ? ' critico' : ''}${r.falhaCritica ? ' falha' : ''}`;
      const row = criarEl('div', cls);

      const esq = criarEl('div', '');
      const extra = r.critico ? ' • CRÍTICO' : (r.falhaCritica ? ' • FALHA CRÍTICA' : '');
      esq.appendChild(criarEl('strong', '', `${r.autor} — ${r.rotulo}${extra}`));
      esq.appendChild(
        criarEl(
          'div',
          'texto-suave',
          `${r.formula} • Dados: [${(r.dados || []).join(', ')}] • ${r.em || '--:--'}`
        )
      );

      row.appendChild(esq);
      row.appendChild(criarEl('div', 'roll-item-total', String(r.total)));
      feed.appendChild(row);
    });

    container.appendChild(feed);
  }

  function renderizarConteudoAba() {
    if (!els.abaConteudo) return;
    const camp = getCampanhaAtiva();
    if (!camp) return;

    els.abaConteudo.textContent = '';

    if (estado.abaAtiva === 'grupo') {
      if (window.NOVA_CAMP_GRUPO?.renderizarGrupo) {
        window.NOVA_CAMP_GRUPO.renderizarGrupo(els.abaConteudo, camp);
      } else {
        els.abaConteudo.appendChild(criarEl('div', 'estado-vazio', 'Módulo Grupo não carregado.'));
      }
    } else if (estado.abaAtiva === 'tabuleiro') {
      if (window.NOVA_CAMP_TABULEIRO?.renderizar) {
        window.NOVA_CAMP_TABULEIRO.renderizar(els.abaConteudo, camp);
      } else {
        els.abaConteudo.appendChild(criarEl('div', 'estado-vazio', 'Módulo Tabuleiro não carregado.'));
      }
    } else if (estado.abaAtiva === 'combate') {
      if (window.NOVA_CAMP_COMBATE?.renderizar) {
        window.NOVA_CAMP_COMBATE.renderizar(els.abaConteudo, camp);
      } else {
        els.abaConteudo.appendChild(criarEl('div', 'estado-vazio', 'Módulo Combate não carregado.'));
      }
    } else if (estado.abaAtiva === 'rolagens') {
      renderizarAbaRolagens(els.abaConteudo, camp);
    } else if (estado.abaAtiva === 'diario') {
      if (window.NOVA_CAMP_GRUPO?.renderizarDiario) {
        window.NOVA_CAMP_GRUPO.renderizarDiario(els.abaConteudo, camp);
      } else {
        els.abaConteudo.appendChild(criarEl('div', 'estado-vazio', 'Módulo Diário não carregado.'));
      }
    }
  }

  function renderizarSala() {
    const camp = getCampanhaAtiva();
    if (!camp) return;
    renderizarTopoSala(camp);
    renderizarNavAbas();
    renderizarConteudoAba();
  }

  /* ---------- API Pública ---------- */
  const API_CAMPANHAS = {
    CHAVE_STORAGE,
    ABAS,
    criarEl,
    gerarId,
    getUsuarioAtual,
    getUidAtual,
    isMestre,
    listarTodas,
    obterPorId,
    obterPorCodigo,
    salvar,
    remover,
    getCampanhaAtiva,
    atualizarCampanhaAtiva,
    registrarRolagemCampanha,
    abrirModal,
    fecharModal,
    abrirFichaFlutuante,
    minimizarFichaFlutuante,
    restaurarFichaFlutuante,
    fecharFichaFlutuante,
    abrirSala,
    mostrarLista,
    renderizarSala,
    renderizarConteudoAba,
    setAbaAtiva: (abaId) => {
      if (!ABAS.some((a) => a.id === abaId)) return;
      estado.abaAtiva = abaId;
      renderizarNavAbas();
      renderizarConteudoAba();
    }
  };

  window.NOVA_CAMPANHAS = API_CAMPANHAS;
  window.NOVA = Object.assign(window.NOVA || {}, { campanhas: API_CAMPANHAS });

  /* ---------- Inicialização ---------- */
  function iniciarCampanhas() {
    const listaEl = document.getElementById('camp-lista-container');
    if (!listaEl) return;

    els = {
      telaLista: document.getElementById('tela-lista-campanhas'),
      telaSala: document.getElementById('tela-sala-campanha'),
      contador: document.getElementById('camp-contador'),
      busca: document.getElementById('camp-busca'),
      btnNova: document.getElementById('btn-nova-campanha'),
      btnEntrarCodigo: document.getElementById('btn-entrar-codigo'),
      lista: listaEl,
      salaTopo: document.getElementById('camp-sala-topo'),
      abasNav: document.getElementById('camp-abas-nav'),
      abaConteudo: document.getElementById('camp-aba-conteudo'),
      modalBackdrop: document.getElementById('camp-modal-backdrop'),
      modalTitulo: document.getElementById('camp-modal-titulo'),
      modalCorpo: document.getElementById('camp-modal-corpo'),
      modalFechar: document.getElementById('camp-modal-fechar')
    };

    if (els.busca) {
      els.busca.addEventListener('input', () => {
        estado.termoBusca = els.busca.value || '';
        renderizarLista();
      });
    }

    if (els.btnNova) {
      els.btnNova.addEventListener('click', () => abrirModalNovaCampanha());
    }

    if (els.btnEntrarCodigo) {
      els.btnEntrarCodigo.addEventListener('click', abrirModalEntrarCodigo);
    }

    if (els.modalFechar) {
      els.modalFechar.addEventListener('click', fecharModal);
    }

    if (els.modalBackdrop) {
      els.modalBackdrop.addEventListener('click', (e) => {
        if (e.target === els.modalBackdrop) fecharModal();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (els.modalBackdrop && !els.modalBackdrop.classList.contains('oculto')) {
        fecharModal();
        return;
      }
      if (fichaJanela.aberta && !fichaJanela.minimizada) {
        minimizarFichaFlutuante();
      }
    });

    window.addEventListener('message', escutarMensagensFichaEmbed);

    window.addEventListener('nova:auth-mudou', () => {
      if (estado.campanhaAtivaId) renderizarSala();
      else renderizarLista();
    });

    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    if (idParam && obterPorId(idParam)) {
      abrirSala(idParam);
    } else {
      renderizarLista();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarCampanhas);
  } else {
    iniciarCampanhas();
  }
})();
