/* =========================================================
   N.O.V.A • COROA DE CINZAS — LÓGICA DO CÓDICE (3 NÍVEIS)
   Arquivo: js/codice.js
   Depende de: js/menu-atalhos.js, dados/sistema-config.js,
               dados/temporadas.js, dados/codice/carregador.js
   Exporta: window.NOVA_CODICE
   ========================================================= */

(function () {
  'use strict';

  const CHAVE_CUSTOM = 'nova_codice_custom_v1';

  const TIPOS_FILTRO = [
    { id: 'todos', nome: 'Todos' },
    { id: 'chefe', nome: 'Chefes' },
    { id: 'ameaca', nome: 'Ameaças' },
    { id: 'npc', nome: 'NPCs' },
    { id: 'lore', nome: 'Lore / Locais' }
  ];

  const OPCOES_TAMANHO = [
    { nome: 'Médio', grid: 1, rotulo: 'Médio (1×1)' },
    { nome: 'Grande', grid: 2, rotulo: 'Grande (2×2)' },
    { nome: 'Enorme', grid: 3, rotulo: 'Enorme (3×3)' },
    { nome: 'Colossal', grid: 4, rotulo: 'Colossal (4×4)' }
  ];

  let els = {};

  const estado = {
    nivel: 1, // 1 = Temporadas | 2 = Lista | 3 = Ficha Completa
    temporadaId: null, // null ou '__todas__'
    filtroTipo: 'todos',
    termoBusca: '',
    registroAtivoId: null,
    ultimaRolagem: null
  };

  /* ---------- Estilos Scoped para Tokens (Auto-contido) ---------- */
  function injetarEstilosToken() {
    if (document.getElementById('nova-codice-token-styles')) return;
    const style = document.createElement('style');
    style.id = 'nova-codice-token-styles';
    style.textContent = `
      /* Miniatura opcional nos cards da lista (Nível 2) */
      .cod-card-cabecalho-token {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        min-width: 0;
        flex: 1;
      }
      .cod-card-thumb {
        width: 44px;
        height: 44px;
        flex-shrink: 0;
        border-radius: 10px;
        border: 1px solid rgba(212, 175, 55, 0.28);
        background: radial-gradient(circle at 50% 60%, rgba(212, 175, 55, 0.12), rgba(10, 10, 14, 0.55));
        display: none;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        padding: 3px;
      }
      .cod-card-thumb.carregado {
        display: flex;
      }
      .cod-card-thumb img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: drop-shadow(0 3px 5px rgba(0, 0, 0, 0.7));
      }

      /* Bloco de Token no Cabeçalho da Ficha (Nível 3) */
      .cod-detalhe-cabecalho {
        display: flex;
        align-items: flex-start;
        gap: 1.15rem;
      }
      .cod-detalhe-info {
        flex: 1;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 0.45rem;
      }
      .cod-token-quadro {
        position: relative;
        width: 138px;
        min-width: 138px;
        height: 138px;
        border-radius: 14px;
        border: 1px solid rgba(212, 175, 55, 0.35);
        background:
          radial-gradient(circle at 50% 58%, rgba(212, 175, 55, 0.14), rgba(12, 12, 16, 0.72) 72%),
          linear-gradient(180deg, rgba(255, 255, 255, 0.03), rgba(0, 0, 0, 0.28));
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 8px;
        overflow: hidden;
        box-shadow: inset 0 0 18px rgba(0, 0, 0, 0.45), 0 6px 16px rgba(0, 0, 0, 0.32);
        transition: transform 0.18s ease, border-color 0.18s ease;
      }
      .cod-token-quadro.tipo-chefe {
        border-color: rgba(212, 175, 55, 0.65);
        background:
          radial-gradient(circle at 50% 58%, rgba(190, 52, 52, 0.2), rgba(14, 10, 12, 0.78) 74%),
          linear-gradient(180deg, rgba(212, 175, 55, 0.06), rgba(0, 0, 0, 0.32));
      }
      .cod-token-quadro.clicavel {
        cursor: zoom-in;
      }
      .cod-token-quadro.clicavel:hover {
        transform: translateY(-2px);
        border-color: rgba(212, 175, 55, 0.85);
      }
      .cod-token-img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.75));
        display: block;
      }
      .cod-token-placeholder {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.25rem;
        text-align: center;
        color: rgba(235, 224, 198, 0.72);
        user-select: none;
      }
      .cod-token-iniciais {
        font-size: 1.9rem;
        font-weight: 700;
        letter-spacing: 0.06em;
        line-height: 1;
        color: rgba(212, 175, 55, 0.82);
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.6);
      }
      .cod-token-sub {
        font-size: 0.68rem;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        opacity: 0.72;
      }
      .cod-token-grid-badge {
        position: absolute;
        right: 6px;
        bottom: 6px;
        padding: 2px 6px;
        border-radius: 999px;
        font-size: 0.68rem;
        font-weight: 600;
        letter-spacing: 0.03em;
        background: rgba(10, 10, 14, 0.84);
        border: 1px solid rgba(212, 175, 55, 0.4);
        color: #e9d49a;
        pointer-events: none;
      }

      /* Modal de Prévia Ampliada do Token */
      .cod-token-zoom-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.85rem;
        padding: 0.25rem 0;
      }
      .cod-token-zoom-palco {
        width: 100%;
        max-width: 380px;
        aspect-ratio: 1 / 1;
        border-radius: 16px;
        border: 1px solid rgba(212, 175, 55, 0.35);
        background:
          radial-gradient(circle at 50% 60%, rgba(212, 175, 55, 0.14), rgba(10, 10, 14, 0.82) 72%);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
      .cod-token-zoom-palco img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.8));
      }

      @media (max-width: 600px) {
        .cod-detalhe-cabecalho {
          flex-direction: column;
          align-items: center;
          text-align: center;
        }
        .cod-detalhe-info {
          width: 100%;
          align-items: center;
        }
        .cod-detalhe-info .cod-detalhe-titulo-linha,
        .cod-detalhe-info .cod-selos {
          justify-content: center;
        }
        .cod-token-quadro {
          width: 150px;
          min-width: 150px;
          height: 150px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* ---------- Utilitários ---------- */
  function criarEl(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function gerarId(prefixo = 'cod') {
    const aleat = Math.random().toString(36).slice(2, 8);
    return `${prefixo}_${Date.now().toString(36)}_${aleat}`;
  }

  function formatarSinal(n) {
    if (window.NOVA_SISTEMA?.formatarSinal) return window.NOVA_SISTEMA.formatarSinal(n);
    const v = Number(n) || 0;
    return v >= 0 ? `+${v}` : String(v);
  }

  function sanitizarUrlImagem(url) {
    const texto = String(url || '').trim();
    if (!texto) return '';
    if (/^\s*javascript:/i.test(texto)) return '';
    return texto;
  }

  function obterTokenSrc(reg) {
    return sanitizarUrlImagem(reg?.tokenImagem || reg?.imagem || '');
  }

  function obterIniciais(nome) {
    const partes = String(nome || '')
      .replace(/[^A-Za-zÀ-ÖØ-öø-ÿ0-9\s-]/g, ' ')
      .split(/[\s-]+/)
      .filter((p) => p.length > 0 && !['de', 'da', 'do', 'das', 'dos', 'o', 'a', 'e'].includes(p.toLowerCase()));
    if (partes.length === 0) return '??';
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[1][0]).toUpperCase();
  }

  function formatarTamanho(reg) {
    const grid = Math.max(1, Number(reg?.tamanhoGrid || 1));
    const nome = reg?.tamanho || (grid === 1 ? 'Médio' : grid === 2 ? 'Grande' : grid === 3 ? 'Enorme' : 'Colossal');
    return { nome, grid, texto: `${nome} (${grid}×${grid})` };
  }

  function classificarTipo(reg) {
    const t = String(reg?.tipo || '').toLowerCase();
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

  function rotuloTipo(tipoNorm) {
    if (tipoNorm === 'chefe') return 'Chefe';
    if (tipoNorm === 'npc') return 'NPC';
    if (tipoNorm === 'lore') return 'Lore';
    return 'Ameaça';
  }

  function classeSeloTipo(tipoNorm) {
    if (tipoNorm === 'chefe') return 'cod-selo-chefe';
    if (tipoNorm === 'npc') return 'cod-selo-npc';
    if (tipoNorm === 'lore') return 'cod-selo-lore';
    return 'cod-selo-ameaca';
  }

  /* ---------- Armazenamento Local (Registros Personalizados) ---------- */
  function lerCustomBruto() {
    try {
      const bruto = localStorage.getItem(CHAVE_CUSTOM);
      const lista = JSON.parse(bruto || '[]');
      return Array.isArray(lista) ? lista : [];
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao ler registros locais do Códice:', erro);
      return [];
    }
  }

  function gravarCustomBruto(lista) {
    try {
      localStorage.setItem(CHAVE_CUSTOM, JSON.stringify(lista));
      return true;
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao salvar Códice local:', erro);
      window.NOVA?.toast?.('Não foi possível salvar o registro localmente.');
      return false;
    }
  }

  function salvarCustom(registro) {
    const lista = lerCustomBruto();
    const normalizado = {
      ...registro,
      id: registro.id || gerarId('cod'),
      temporadaId: registro.temporadaId || 'temp1',
      tokenImagem: sanitizarUrlImagem(registro.tokenImagem || registro.imagem || ''),
      tamanho: registro.tamanho || 'Médio',
      tamanhoGrid: Math.max(1, Number(registro.tamanhoGrid || 1)),
      personalizado: true,
      atualizadoEm: new Date().toISOString()
    };

    const idx = lista.findIndex((r) => r.id === normalizado.id);
    if (idx >= 0) lista[idx] = normalizado;
    else lista.unshift(normalizado);

    if (!gravarCustomBruto(lista)) return null;
    return normalizado;
  }

  function removerCustom(id) {
    const lista = lerCustomBruto();
    const nova = lista.filter((r) => r.id !== id);
    if (nova.length === lista.length) return false;
    return gravarCustomBruto(nova);
  }

  /* ---------- Unificação: Dados Oficiais + Customizados ---------- */
  function listarTodosRegistros() {
    if (window.NOVA_CODICE_DADOS?.__incluiLocal && typeof window.NOVA_CODICE_DADOS.listarTodos === 'function') {
      return window.NOVA_CODICE_DADOS.listarTodos(true);
    }

    const oficiais = (window.NOVA_CODICE_DADOS?.listarTodos?.() || []).map((r) => ({
      ...r,
      temporadaId: r.temporadaId || 'temp1',
      tokenImagem: r.tokenImagem || r.imagem || '',
      tamanho: r.tamanho || 'Médio',
      tamanhoGrid: Math.max(1, Number(r.tamanhoGrid || 1)),
      personalizado: false
    }));
    const custom = lerCustomBruto().map((r) => ({
      ...r,
      temporadaId: r.temporadaId || 'temp1',
      tokenImagem: r.tokenImagem || r.imagem || '',
      tamanho: r.tamanho || 'Médio',
      tamanhoGrid: Math.max(1, Number(r.tamanhoGrid || 1)),
      personalizado: true
    }));

    return [...custom, ...oficiais];
  }

  function obterRegistroPorId(id) {
    if (!id) return null;
    return listarTodosRegistros().find((r) => r.id === id) || null;
  }

  function listarTemporadas() {
    const base = window.NOVA_TEMPORADAS?.listar?.() || [];
    if (base.length > 0) return base;
    return [{
      id: 'temp1',
      numeroRomano: 'I',
      nome: 'História Principal',
      descricao: 'As Terras Intermédias e a jornada principal de Coroa de Cinzas.'
    }];
  }

  function obterTemporada(id) {
    if (id === '__todas__') {
      return { id: '__todas__', numeroRomano: '★', nome: 'Todas as Temporadas' };
    }
    return listarTemporadas().find((t) => t.id === id) || null;
  }

  /* ---------- Rolagens Rápidas na Ficha do Códice ---------- */
  function executarRolagem(nomeEntidade, atk, tipoRoll) {
    const sistema = window.NOVA_SISTEMA;
    if (!sistema) {
      window.NOVA?.toast?.('Motor de regras não carregado.');
      return;
    }

    let res = null;
    if (tipoRoll === 'acerto') {
      res = sistema.rolarTeste({
        rotulo: `${nomeEntidade} — Acerto: ${atk.nome}`,
        bonus: Number(atk.bonusAcerto ?? atk.acerto ?? 0),
        modo: 'normal'
      });
    } else {
      res = sistema.rolarDano({
        rotulo: `${nomeEntidade} — Dano: ${atk.nome}${atk.tipoDano ? ` (${atk.tipoDano})` : ''}`,
        qtdDados: Math.max(1, Number(atk.qtdDados ?? atk.dados ?? 1)),
        faces: 20,
        bonus: Number(atk.bonusDano ?? 0),
        critico: false
      });
    }

    estado.ultimaRolagem = res;
    renderizar();
    window.NOVA?.toast?.(`${atk.nome}: ${res.total}`);
  }

  /* ---------- Prévia Ampliada do Token ---------- */
  function abrirPreviewToken(reg, src) {
    const tam = formatarTamanho(reg);
    abrirModal({
      titulo: `Token • ${reg.nome}`,
      montarCorpo: (corpo) => {
        const wrap = criarEl('div', 'cod-token-zoom-wrap');
        const palco = criarEl('div', 'cod-token-zoom-palco');

        const img = document.createElement('img');
        img.src = src;
        img.alt = `Token de ${reg.nome}`;
        palco.appendChild(img);
        wrap.appendChild(palco);

        const selos = criarEl('div', 'cod-selos');
        selos.style.justifyContent = 'center';
        selos.appendChild(criarEl('span', 'selo selo-dourado', `Tamanho: ${tam.texto}`));
        if (reg.subtitulo || reg.titulo) {
          selos.appendChild(criarEl('span', 'selo', reg.subtitulo || reg.titulo));
        }
        wrap.appendChild(selos);

        corpo.appendChild(wrap);
      }
    });
  }

  function criarQuadroTokenFicha(reg, tipoNorm) {
    const src = obterTokenSrc(reg);
    const tam = formatarTamanho(reg);

    const quadro = criarEl(
      'div',
      `cod-token-quadro${tipoNorm === 'chefe' ? ' tipo-chefe' : ''}`
    );

    const placeholder = criarEl('div', 'cod-token-placeholder');
    placeholder.appendChild(criarEl('span', 'cod-token-iniciais', obterIniciais(reg.nome)));
    placeholder.appendChild(criarEl('span', 'cod-token-sub', 'Token'));

    if (src) {
      const img = document.createElement('img');
      img.className = 'cod-token-img';
      img.alt = `Token de ${reg.nome}`;
      img.decoding = 'async';
      img.style.display = 'none';

      img.addEventListener('load', () => {
        placeholder.style.display = 'none';
        img.style.display = 'block';
        quadro.classList.add('clicavel');
        quadro.title = 'Clique para ampliar o token';
      });

      img.addEventListener('error', () => {
        img.remove();
        placeholder.style.display = 'flex';
      });

      quadro.addEventListener('click', () => {
        if (!quadro.classList.contains('clicavel')) return;
        abrirPreviewToken(reg, src);
      });

      img.src = src;
      quadro.appendChild(img);
    }

    quadro.appendChild(placeholder);

    if (tipoNorm !== 'lore') {
      quadro.appendChild(criarEl('span', 'cod-token-grid-badge', `${tam.grid}×${tam.grid}`));
    }

    return quadro;
  }

  /* ---------- Navegação (3 Níveis) ---------- */
  function irParaNivel1() {
    estado.nivel = 1;
    estado.temporadaId = null;
    estado.registroAtivoId = null;
    estado.ultimaRolagem = null;
    atualizarUrl();
    renderizar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function irParaNivel2(temporadaId) {
    estado.nivel = 2;
    estado.temporadaId = temporadaId || '__todas__';
    estado.registroAtivoId = null;
    estado.ultimaRolagem = null;
    atualizarUrl();
    renderizar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function irParaNivel3(registroId) {
    const reg = obterRegistroPorId(registroId);
    if (!reg) {
      window.NOVA?.toast?.('Registro não encontrado no Códice.');
      return;
    }
    estado.nivel = 3;
    estado.temporadaId = reg.temporadaId || 'temp1';
    estado.registroAtivoId = reg.id;
    estado.ultimaRolagem = null;
    atualizarUrl();
    renderizar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function atualizarUrl() {
    try {
      const url = new URL(window.location.href);
      if (estado.registroAtivoId) url.searchParams.set('id', estado.registroAtivoId);
      else url.searchParams.delete('id');

      if (estado.temporadaId && estado.temporadaId !== '__todas__') {
        url.searchParams.set('temp', estado.temporadaId);
      } else {
        url.searchParams.delete('temp');
      }
      window.history.replaceState({}, '', url.toString());
    } catch (e) {
      /* Ignora */
    }
  }

  /* ---------- Trilha de Navegação (Breadcrumb) ---------- */
  function renderizarBreadcrumb() {
    if (!els.breadcrumb) return;
    els.breadcrumb.textContent = '';

    const btnRaiz = criarEl('button', 'cod-crumb-btn', 'Temporadas');
    btnRaiz.type = 'button';
    btnRaiz.addEventListener('click', irParaNivel1);

    if (estado.nivel === 1 && !estado.termoBusca.trim()) {
      els.breadcrumb.appendChild(criarEl('span', 'cod-crumb-atual', 'Códice • Temporadas'));
      return;
    }

    els.breadcrumb.appendChild(btnRaiz);

    if (estado.nivel === 1 && estado.termoBusca.trim()) {
      els.breadcrumb.appendChild(criarEl('span', '', '›'));
      els.breadcrumb.appendChild(
        criarEl('span', 'cod-crumb-atual', `Busca: "${estado.termoBusca.trim()}"`)
      );
      return;
    }

    const temp = obterTemporada(estado.temporadaId);
    const nomeTemp = temp
      ? (temp.id === '__todas__' ? temp.nome : `Temp. ${temp.numeroRomano} — ${temp.nome}`)
      : 'Registros';

    els.breadcrumb.appendChild(criarEl('span', '', '›'));

    if (estado.nivel === 2) {
      els.breadcrumb.appendChild(criarEl('span', 'cod-crumb-atual', nomeTemp));
      return;
    }

    const btnTemp = criarEl('button', 'cod-crumb-btn', nomeTemp);
    btnTemp.type = 'button';
    btnTemp.addEventListener('click', () => irParaNivel2(estado.temporadaId));
    els.breadcrumb.appendChild(btnTemp);

    const reg = obterRegistroPorId(estado.registroAtivoId);
    els.breadcrumb.appendChild(criarEl('span', '', '›'));
    els.breadcrumb.appendChild(criarEl('span', 'cod-crumb-atual', reg ? reg.nome : 'Ficha'));
  }

  /* ---------- Nível 1: Cards de Temporadas ---------- */
  function renderizarNivel1(todos) {
    const temporadas = listarTemporadas();

    /* Card de atalho para ver todas as temporadas juntas */
    const grid = criarEl('div', 'cod-temporadas-grid');

    temporadas.forEach((temp) => {
      const daTemp = todos.filter((r) => (r.temporadaId || 'temp1') === temp.id);
      const qtdChefes = daTemp.filter((r) => classificarTipo(r) === 'chefe').length;
      const qtdAmeacas = daTemp.filter((r) => classificarTipo(r) === 'ameaca').length;
      const qtdNpcs = daTemp.filter((r) => classificarTipo(r) === 'npc').length;
      const qtdLore = daTemp.filter((r) => classificarTipo(r) === 'lore').length;

      const card = criarEl('button', 'cod-temp-card');
      card.type = 'button';
      card.addEventListener('click', () => {
        estado.filtroTipo = 'todos';
        irParaNivel2(temp.id);
      });

      const topo = criarEl('div', 'cod-temp-topo');
      topo.appendChild(
        criarEl('h2', 'cod-temp-titulo', `Temporada ${temp.numeroRomano} • ${temp.nome}`)
      );
      topo.appendChild(
        criarEl('span', 'selo selo-dourado', `${daTemp.length} ${daTemp.length === 1 ? 'registro' : 'registros'}`)
      );
      card.appendChild(topo);

      if (temp.descricao || temp.subtitulo) {
        card.appendChild(criarEl('p', 'texto-suave', temp.descricao || temp.subtitulo));
      }

      const cont = criarEl('div', 'cod-temp-contadores');
      if (qtdChefes > 0) cont.appendChild(criarEl('span', 'selo cod-selo-chefe', `${qtdChefes} Chefes`));
      if (qtdAmeacas > 0) cont.appendChild(criarEl('span', 'selo cod-selo-ameaca', `${qtdAmeacas} Ameaças`));
      if (qtdNpcs > 0) cont.appendChild(criarEl('span', 'selo cod-selo-npc', `${qtdNpcs} NPCs`));
      if (qtdLore > 0) cont.appendChild(criarEl('span', 'selo cod-selo-lore', `${qtdLore} Lore`));
      if (daTemp.length === 0) {
        cont.appendChild(criarEl('span', 'selo', 'Em breve / Vazia'));
      }
      card.appendChild(cont);

      grid.appendChild(card);
    });

    els.conteudo.appendChild(grid);

    const barraTodos = criarEl('div', 'linha-espacada');
    barraTodos.style.marginTop = '0.35rem';
    barraTodos.appendChild(
      criarEl('span', 'texto-suave', 'Quer explorar tudo sem separar por temporada?')
    );
    const btnVerTudo = criarEl('button', 'btn btn-contorno btn-compacto', 'Ver Todos os Registros');
    btnVerTudo.type = 'button';
    btnVerTudo.addEventListener('click', () => {
      estado.filtroTipo = 'todos';
      irParaNivel2('__todas__');
    });
    barraTodos.appendChild(btnVerTudo);
    els.conteudo.appendChild(barraTodos);
  }

  /* ---------- Nível 2: Lista Filtrada ---------- */
  function renderizarNivel2(todos, modoBuscaGlobal = false) {
    const busca = estado.termoBusca.trim().toLowerCase();

    const baseTemp = (!modoBuscaGlobal && estado.temporadaId && estado.temporadaId !== '__todas__')
      ? todos.filter((r) => (r.temporadaId || 'temp1') === estado.temporadaId)
      : todos;

    /* Barra de voltar + filtros */
    const topoLinha = criarEl('div', 'linha-espacada');
    if (!modoBuscaGlobal) {
      const btnVoltar = criarEl('button', 'btn btn-fantasma btn-compacto', '← Temporadas');
      btnVoltar.type = 'button';
      btnVoltar.addEventListener('click', irParaNivel1);
      topoLinha.appendChild(btnVoltar);
    } else {
      topoLinha.appendChild(criarEl('strong', '', 'Resultados em todas as temporadas'));
    }

    const filtrosEl = criarEl('div', 'cod-filtros');
    TIPOS_FILTRO.forEach((f) => {
      const b = criarEl(
        'button',
        `cod-chip${estado.filtroTipo === f.id ? ' ativo' : ''}`,
        f.nome
      );
      b.type = 'button';
      b.addEventListener('click', () => {
        estado.filtroTipo = f.id;
        renderizar();
      });
      filtrosEl.appendChild(b);
    });

    els.conteudo.appendChild(topoLinha);
    els.conteudo.appendChild(filtrosEl);

    const filtrados = baseTemp.filter((r) => {
      const tipoNorm = classificarTipo(r);
      if (estado.filtroTipo !== 'todos' && tipoNorm !== estado.filtroTipo) return false;
      if (!busca) return true;

      const texto = [
        r.nome,
        r.subtitulo,
        r.titulo,
        r.resumo,
        r.descricao,
        r.lore,
        r.local,
        tipoNorm
      ].join(' ').toLowerCase();
      return texto.includes(busca);
    });

    if (filtrados.length === 0) {
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl('p', '', 'Nenhum registro encontrado com os filtros atuais.')
      );
      const btnCriar = criarEl('button', 'btn btn-dourado btn-compacto', '+ Criar Registro no Códice');
      btnCriar.type = 'button';
      btnCriar.addEventListener('click', () => abrirModalRegistro());
      vazio.appendChild(btnCriar);
      els.conteudo.appendChild(vazio);
      return;
    }

    const lista = criarEl('div', 'cod-lista');
    filtrados.forEach((reg) => {
      const tipoNorm = classificarTipo(reg);
      const card = criarEl('article', `cod-card${tipoNorm === 'chefe' ? ' tipo-chefe' : ''}`);
      card.tabIndex = 0;
      card.addEventListener('click', () => irParaNivel3(reg.id));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          irParaNivel3(reg.id);
        }
      });

      const topo = criarEl('div', 'cod-card-topo');
      const cabToken = criarEl('div', 'cod-card-cabecalho-token');

      /* Miniatura do token: só aparece automaticamente quando o arquivo existir */
      const tokenSrc = obterTokenSrc(reg);
      if (tokenSrc) {
        const thumb = criarEl('div', 'cod-card-thumb');
        const img = document.createElement('img');
        img.alt = '';
        img.loading = 'lazy';
        img.decoding = 'async';
        img.addEventListener('load', () => thumb.classList.add('carregado'));
        img.addEventListener('error', () => thumb.remove());
        img.src = tokenSrc;
        thumb.appendChild(img);
        cabToken.appendChild(thumb);
      }

      cabToken.appendChild(criarEl('div', 'cod-card-titulo', reg.nome));
      topo.appendChild(cabToken);
      topo.appendChild(criarEl('span', `selo ${classeSeloTipo(tipoNorm)}`, rotuloTipo(tipoNorm)));
      card.appendChild(topo);

      const selos = criarEl('div', 'cod-selos');
      if (reg.nivel !== undefined && tipoNorm !== 'lore') {
        selos.appendChild(criarEl('span', 'selo selo-dourado', `Nív. ${reg.nivel}`));
      }
      if (tipoNorm !== 'lore' && Number(reg.tamanhoGrid || 1) > 1) {
        const tam = formatarTamanho(reg);
        selos.appendChild(criarEl('span', 'selo', tam.texto));
      }
      if (Array.isArray(reg.fases) && reg.fases.length > 1) {
        selos.appendChild(criarEl('span', 'selo', `${reg.fases.length} Fases`));
      }
      if (reg.personalizado) {
        selos.appendChild(criarEl('span', 'selo', 'Personalizado'));
      }
      if (selos.childElementCount > 0) card.appendChild(selos);

      if (reg.resumo || reg.subtitulo || reg.descricao) {
        const resumo = reg.resumo || reg.subtitulo || reg.descricao;
        const p = criarEl('p', 'texto-suave', resumo.length > 130 ? `${resumo.slice(0, 127)}...` : resumo);
        card.appendChild(p);
      }

      if (tipoNorm !== 'lore') {
        const stats = criarEl('div', 'cod-mini-stats');
        const pv = reg.pvMax ?? reg.pv;
        if (pv !== undefined) {
          const sp = criarEl('span', '');
          sp.appendChild(document.createTextNode('PV '));
          sp.appendChild(criarEl('strong', '', String(pv)));
          stats.appendChild(sp);
        }
        if (reg.defesa !== undefined) {
          const sp = criarEl('span', '');
          sp.appendChild(document.createTextNode('Def '));
          sp.appendChild(criarEl('strong', '', String(reg.defesa)));
          stats.appendChild(sp);
        }
        if (reg.chroma !== undefined || reg.recompensaChroma !== undefined) {
          const sp = criarEl('span', '');
          sp.appendChild(document.createTextNode('Chroma '));
          sp.appendChild(criarEl('strong', '', String(reg.chroma ?? reg.recompensaChroma)));
          stats.appendChild(sp);
        }
        if (stats.childElementCount > 0) card.appendChild(stats);
      }

      lista.appendChild(card);
    });

    els.conteudo.appendChild(lista);
  }

  /* ---------- Nível 3: Ficha Completa ---------- */
  function criarBlocoAtaque(nomeEntidade, atk) {
    const item = criarEl('div', 'cod-ataque-item');
    const topo = criarEl('div', 'cod-ataque-topo');

    const info = criarEl('div', '');
    info.appendChild(criarEl('strong', '', atk.nome || 'Ataque'));

    const partes = [];
    const acerto = atk.bonusAcerto ?? atk.acerto;
    if (acerto !== undefined) partes.push(`Acerto ${formatarSinal(acerto)}`);
    if (atk.dano) {
      partes.push(`Dano ${atk.dano}`);
    } else if (atk.qtdDados || atk.dados) {
      const q = atk.qtdDados ?? atk.dados;
      const b = Number(atk.bonusDano || 0);
      partes.push(`${q}d20${b ? ` ${formatarSinal(b)}` : ''}`);
    }
    if (atk.tipoDano) partes.push(atk.tipoDano);
    if (atk.alcance) partes.push(`Alcance: ${atk.alcance}`);

    if (partes.length > 0) {
      info.appendChild(criarEl('div', 'texto-suave', partes.join(' • ')));
    }

    const botoes = criarEl('div', 'linha');
    const btnAc = criarEl('button', 'btn btn-dourado btn-compacto', 'Acerto');
    btnAc.type = 'button';
    btnAc.addEventListener('click', () => executarRolagem(nomeEntidade, atk, 'acerto'));

    const btnDn = criarEl('button', 'btn btn-contorno btn-compacto', 'Dano');
    btnDn.type = 'button';
    btnDn.addEventListener('click', () => executarRolagem(nomeEntidade, atk, 'dano'));

    botoes.appendChild(btnAc);
    botoes.appendChild(btnDn);

    topo.appendChild(info);
    topo.appendChild(botoes);
    item.appendChild(topo);

    if (atk.descricao) {
      item.appendChild(criarEl('p', 'texto-suave', atk.descricao));
    }

    return item;
  }

  function renderizarNivel3() {
    const reg = obterRegistroPorId(estado.registroAtivoId);
    if (!reg) {
      irParaNivel1();
      return;
    }

    const tipoNorm = classificarTipo(reg);
    const card = criarEl('article', 'card-livro pilha');

    /* Barra superior da ficha */
    const nav = criarEl('div', 'linha-espacada');
    const btnVoltar = criarEl('button', 'btn btn-fantasma btn-compacto', '← Voltar à Lista');
    btnVoltar.type = 'button';
    btnVoltar.addEventListener('click', () => irParaNivel2(reg.temporadaId || 'temp1'));
    nav.appendChild(btnVoltar);

    const acoesTopo = criarEl('div', 'linha');
    if (reg.personalizado) {
      const btnEdit = criarEl('button', 'btn btn-contorno btn-compacto', 'Editar');
      btnEdit.type = 'button';
      btnEdit.addEventListener('click', () => abrirModalRegistro(reg));

      const btnDel = criarEl('button', 'btn btn-perigo btn-compacto', 'Excluir');
      btnDel.type = 'button';
      btnDel.addEventListener('click', () => {
        if (!window.confirm(`Excluir "${reg.nome}" do seu Códice local?`)) return;
        removerCustom(reg.id);
        window.NOVA?.toast?.(`"${reg.nome}" removido.`);
        irParaNivel2(reg.temporadaId || 'temp1');
      });

      acoesTopo.appendChild(btnEdit);
      acoesTopo.appendChild(btnDel);
    }
    nav.appendChild(acoesTopo);
    card.appendChild(nav);

    /* Cabeçalho da Entidade + Token */
    const topo = criarEl('div', 'cod-detalhe-topo');
    const cab = criarEl('div', 'cod-detalhe-cabecalho');

    /* Exibe o quadro do token para entidades (e para lore caso tenha imagem definida) */
    if (tipoNorm !== 'lore' || obterTokenSrc(reg)) {
      cab.appendChild(criarQuadroTokenFicha(reg, tipoNorm));
    }

    const infoCab = criarEl('div', 'cod-detalhe-info');
    const titLinha = criarEl('div', 'cod-detalhe-titulo-linha');
    const h2 = criarEl('h2', '', reg.nome);
    h2.style.margin = '0';
    titLinha.appendChild(h2);
    titLinha.appendChild(criarEl('span', `selo ${classeSeloTipo(tipoNorm)}`, rotuloTipo(tipoNorm)));
    infoCab.appendChild(titLinha);

    if (reg.subtitulo || reg.titulo) {
      infoCab.appendChild(criarEl('p', 'texto-suave', reg.subtitulo || reg.titulo));
    }

    const selos = criarEl('div', 'cod-selos');
    const temp = obterTemporada(reg.temporadaId || 'temp1');
    if (temp) selos.appendChild(criarEl('span', 'selo selo-dourado', `Temp. ${temp.numeroRomano} • ${temp.nome}`));
    if (tipoNorm !== 'lore') {
      const tam = formatarTamanho(reg);
      selos.appendChild(criarEl('span', 'selo', `Tamanho: ${tam.texto}`));
    }
    if (reg.local) selos.appendChild(criarEl('span', 'selo', `Local: ${reg.local}`));
    if (reg.personalizado) selos.appendChild(criarEl('span', 'selo', 'Criado neste dispositivo'));
    infoCab.appendChild(selos);

    cab.appendChild(infoCab);
    topo.appendChild(cab);
    card.appendChild(topo);

    /* Banner de Última Rolagem */
    if (estado.ultimaRolagem) {
      const r = estado.ultimaRolagem;
      const boxRoll = criarEl('div', 'cod-rolagem-resultado');
      const esq = criarEl('div', '');
      const extra = r.critico ? ' • CRÍTICO!' : (r.falhaCritica ? ' • FALHA CRÍTICA' : '');
      esq.appendChild(criarEl('strong', '', `${r.rotulo}${extra}`));
      esq.appendChild(
        criarEl('div', 'texto-suave', `${r.formula} • Dados: [${(r.dados || []).join(', ')}]`)
      );
      const tot = criarEl('div', 'cod-stat-valor', String(r.total));
      tot.style.fontSize = '1.5rem';
      boxRoll.appendChild(esq);
      boxRoll.appendChild(tot);
      card.appendChild(boxRoll);
    }

    /* Estatísticas de Combate */
    if (tipoNorm !== 'lore') {
      const statsGrid = criarEl('div', 'cod-stats-grid');
      const caixas = [
        { rotulo: 'Nível', valor: reg.nivel ?? '—' },
        { rotulo: 'Vida (PV)', valor: reg.pvMax ?? reg.pv ?? '—' },
        { rotulo: 'Defesa', valor: reg.defesa ?? '—' },
        {
          rotulo: 'Iniciativa',
          valor: reg.bonusIniciativa !== undefined
            ? formatarSinal(reg.bonusIniciativa)
            : (reg.iniciativa !== undefined ? formatarSinal(reg.iniciativa) : '+0')
        }
      ];
      if (reg.movimento || reg.movimentoMetros) {
        caixas.push({
          rotulo: 'Movimento',
          valor: reg.movimento || `${reg.movimentoMetros}m`
        });
      }
      if (reg.chroma !== undefined || reg.recompensaChroma !== undefined) {
        caixas.push({
          rotulo: 'Chroma',
          valor: String(reg.chroma ?? reg.recompensaChroma)
        });
      }

      caixas.forEach((c) => {
        const box = criarEl('div', 'cod-stat-box');
        box.appendChild(criarEl('span', 'cod-stat-rotulo', c.rotulo));
        box.appendChild(criarEl('span', 'cod-stat-valor', String(c.valor)));
        statsGrid.appendChild(box);
      });
      card.appendChild(statsGrid);
    }

    /* Atributos (se existirem) */
    if (reg.stats && typeof reg.stats === 'object' && Object.keys(reg.stats).length > 0) {
      const secStats = criarEl('div', 'cod-secao');
      secStats.appendChild(criarEl('h3', '', 'Atributos'));
      const linhaAtr = criarEl('div', 'cod-atributos-linha');
      Object.entries(reg.stats).forEach(([sigla, val]) => {
        const b = criarEl('div', 'cod-stat-box');
        b.appendChild(criarEl('span', 'cod-stat-rotulo', sigla));
        b.appendChild(criarEl('span', 'cod-stat-valor', String(val)));
        linhaAtr.appendChild(b);
      });
      secStats.appendChild(linhaAtr);
      card.appendChild(secStats);
    }

    /* Descrição & Lore */
    if (reg.resumo || reg.descricao || reg.lore) {
      const secDesc = criarEl('div', 'cod-secao');
      secDesc.appendChild(criarEl('h3', '', 'Descrição & Registro'));
      if (reg.resumo && reg.resumo !== reg.descricao) {
        secDesc.appendChild(criarEl('p', '', reg.resumo));
      }
      if (reg.descricao) {
        const p = criarEl('p', '', reg.descricao);
        p.style.whiteSpace = 'pre-wrap';
        secDesc.appendChild(p);
      }
      if (reg.lore && reg.lore !== reg.descricao) {
        const pLore = criarEl('p', 'texto-suave', reg.lore);
        pLore.style.whiteSpace = 'pre-wrap';
        secDesc.appendChild(pLore);
      }
      card.appendChild(secDesc);
    }

    /* Resistências / Fraquezas */
    if (reg.resistencias || reg.fraquezas || reg.imunidades) {
      const secDef = criarEl('div', 'cod-secao');
      secDef.appendChild(criarEl('h3', '', 'Afinidades & Vulnerabilidades'));
      const fmt = (v) => (Array.isArray(v) ? v.join(', ') : String(v));
      if (reg.resistencias) secDef.appendChild(criarEl('p', 'texto-suave', `Resistências: ${fmt(reg.resistencias)}`));
      if (reg.fraquezas) secDef.appendChild(criarEl('p', 'texto-suave', `Fraquezas: ${fmt(reg.fraquezas)}`));
      if (reg.imunidades) secDef.appendChild(criarEl('p', 'texto-suave', `Imunidades: ${fmt(reg.imunidades)}`));
      card.appendChild(secDef);
    }

    /* Habilidades / Traços */
    const habs = Array.isArray(reg.habilidades)
      ? reg.habilidades
      : (Array.isArray(reg.tracos) ? reg.tracos : []);
    if (habs.length > 0) {
      const secHab = criarEl('div', 'cod-secao');
      secHab.appendChild(criarEl('h3', '', 'Traços & Habilidades'));
      habs.forEach((h) => {
        const box = criarEl('div', 'cod-ataque-item');
        if (typeof h === 'string') {
          box.appendChild(criarEl('p', '', h));
        } else {
          box.appendChild(criarEl('strong', '', h.nome || 'Habilidade'));
          if (h.descricao) box.appendChild(criarEl('p', 'texto-suave', h.descricao));
        }
        secHab.appendChild(box);
      });
      card.appendChild(secHab);
    }

    /* Ataques Diretos */
    if (Array.isArray(reg.ataques) && reg.ataques.length > 0) {
      const secAtk = criarEl('div', 'cod-secao');
      secAtk.appendChild(criarEl('h3', '', 'Ataques'));
      reg.ataques.forEach((atk) => {
        secAtk.appendChild(criarBlocoAtaque(reg.nome, atk));
      });
      card.appendChild(secAtk);
    }

    /* Fases de Chefe */
    if (Array.isArray(reg.fases) && reg.fases.length > 0) {
      const secFases = criarEl('div', 'cod-secao');
      secFases.appendChild(criarEl('h3', '', `Fases do Chefe (${reg.fases.length})`));

      reg.fases.forEach((fase, idx) => {
        const fCard = criarEl('div', 'cod-fase-card');
        const fTopo = criarEl('div', 'linha-espacada');
        fTopo.appendChild(criarEl('strong', '', fase.nome || `Fase ${idx + 1}`));

        const fMeta = [];
        if (fase.pvMax ?? fase.pv) fMeta.push(`PV ${fase.pvMax ?? fase.pv}`);
        if (fase.defesa) fMeta.push(`Def ${fase.defesa}`);
        if (fMeta.length > 0) {
          fTopo.appendChild(criarEl('span', 'selo cod-selo-chefe', fMeta.join(' • ')));
        }
        fCard.appendChild(fTopo);

        if (fase.gatilho) {
          fCard.appendChild(criarEl('p', 'texto-suave', `Gatilho: ${fase.gatilho}`));
        }
        if (fase.descricao || fase.efeito) {
          fCard.appendChild(criarEl('p', '', fase.descricao || fase.efeito));
        }
        if (Array.isArray(fase.ataques) && fase.ataques.length > 0) {
          fase.ataques.forEach((atk) => {
            fCard.appendChild(criarBlocoAtaque(`${reg.nome} (${fase.nome || `Fase ${idx + 1}`})`, atk));
          });
        }
        secFases.appendChild(fCard);
      });
      card.appendChild(secFases);
    }

    /* Recompensas / Saque */
    if (reg.saque || reg.recompensas) {
      const secLoot = criarEl('div', 'cod-secao');
      secLoot.appendChild(criarEl('h3', '', 'Recompensas & Saque'));
      const textoLoot = Array.isArray(reg.saque || reg.recompensas)
        ? (reg.saque || reg.recompensas).join(' • ')
        : String(reg.saque || reg.recompensas);
      secLoot.appendChild(criarEl('p', 'texto-suave', textoLoot));
      card.appendChild(secLoot);
    }

    els.conteudo.appendChild(card);
  }

  /* ---------- Modal: Criar / Editar Registro Local ---------- */
  function abrirModal({ titulo = '', montarCorpo = null } = {}) {
    if (!els.modalBackdrop || !els.modalTitulo || !els.modalCorpo) return;
    els.modalTitulo.textContent = titulo;
    els.modalCorpo.textContent = '';
    if (typeof montarCorpo === 'function') montarCorpo(els.modalCorpo);
    els.modalBackdrop.classList.remove('oculto');
    document.body.style.overflow = 'hidden';
  }

  function fecharModal() {
    if (!els.modalBackdrop) return;
    els.modalBackdrop.classList.add('oculto');
    document.body.style.overflow = '';
  }

  function abrirModalRegistro(regEditar = null) {
    const editando = Boolean(regEditar);
    const atk0 = regEditar?.ataques?.[0] || {};
    const tamAtual = formatarTamanho(regEditar || {});

    abrirModal({
      titulo: editando ? `Editar: ${regEditar.nome}` : 'Novo Registro no Códice',
      montarCorpo: (corpo) => {
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.maxLength = 70;
        inpNome.placeholder = 'Ex.: Cavaleiro Cinzento, Ferreiro Alden...';
        inpNome.value = regEditar?.nome || '';

        const selTipo = document.createElement('select');
        [
          { id: 'ameaca', nome: 'Ameaça' },
          { id: 'chefe', nome: 'Chefe' },
          { id: 'npc', nome: 'NPC' },
          { id: 'lore', nome: 'Lore / Local' }
        ].forEach((o) => {
          const opt = document.createElement('option');
          opt.value = o.id;
          opt.textContent = o.nome;
          if ((regEditar ? classificarTipo(regEditar) : 'ameaca') === o.id) opt.selected = true;
          selTipo.appendChild(opt);
        });

        const selTemp = document.createElement('select');
        listarTemporadas().forEach((t) => {
          const opt = document.createElement('option');
          opt.value = t.id;
          opt.textContent = `Temp. ${t.numeroRomano} • ${t.nome}`;
          const padrao = regEditar?.temporadaId || (estado.temporadaId && estado.temporadaId !== '__todas__' ? estado.temporadaId : 'temp1');
          if (t.id === padrao) opt.selected = true;
          selTemp.appendChild(opt);
        });

        const selTamanho = document.createElement('select');
        OPCOES_TAMANHO.forEach((o) => {
          const opt = document.createElement('option');
          opt.value = `${o.nome}|${o.grid}`;
          opt.textContent = o.rotulo;
          if (o.grid === tamAtual.grid) opt.selected = true;
          selTamanho.appendChild(opt);
        });

        const inpToken = document.createElement('input');
        inpToken.type = 'text';
        inpToken.placeholder = 'Ex.: assets/tokens/meu-chefe.webp ou URL';
        inpToken.value = obterTokenSrc(regEditar);

        const inpNivel = document.createElement('input');
        inpNivel.type = 'number';
        inpNivel.min = '1';
        inpNivel.value = String(regEditar?.nivel ?? 1);

        const inpPv = document.createElement('input');
        inpPv.type = 'number';
        inpPv.min = '1';
        inpPv.value = String(regEditar?.pvMax ?? regEditar?.pv ?? 40);

        const inpDef = document.createElement('input');
        inpDef.type = 'number';
        inpDef.min = '1';
        inpDef.value = String(regEditar?.defesa ?? 12);

        const inpInic = document.createElement('input');
        inpInic.type = 'number';
        inpInic.value = String(regEditar?.bonusIniciativa ?? 1);

        const inpAtkNome = document.createElement('input');
        inpAtkNome.type = 'text';
        inpAtkNome.placeholder = 'Ex.: Golpe de Alabarda (opcional)';
        inpAtkNome.value = atk0.nome || '';

        const inpAtkAc = document.createElement('input');
        inpAtkAc.type = 'number';
        inpAtkAc.value = String(atk0.bonusAcerto ?? 3);

        const inpAtkDados = document.createElement('input');
        inpAtkDados.type = 'number';
        inpAtkDados.min = '1';
        inpAtkDados.max = '6';
        inpAtkDados.value = String(atk0.qtdDados ?? 1);

        const txtDesc = document.createElement('textarea');
        txtDesc.rows = 4;
        txtDesc.placeholder = 'Descrição, comportamento em combate, história ou ganchos...';
        txtDesc.value = regEditar?.descricao || regEditar?.resumo || '';

        function campo(rotulo, el) {
          const g = criarEl('div', 'pilha-sm');
          g.appendChild(criarEl('label', '', rotulo));
          g.appendChild(el);
          return g;
        }

        corpo.appendChild(campo('Nome *', inpNome));

        const g1 = criarEl('div', 'cod-grid-2');
        g1.appendChild(campo('Categoria', selTipo));
        g1.appendChild(campo('Temporada', selTemp));
        corpo.appendChild(g1);

        const gTok = criarEl('div', 'cod-grid-2');
        gTok.appendChild(campo('Tamanho / Grid', selTamanho));
        gTok.appendChild(campo('Imagem do Token (opcional)', inpToken));
        corpo.appendChild(gTok);

        const g2 = criarEl('div', 'cod-grid-2');
        g2.appendChild(campo('Nível', inpNivel));
        g2.appendChild(campo('Vida (PV)', inpPv));
        corpo.appendChild(g2);

        const g3 = criarEl('div', 'cod-grid-2');
        g3.appendChild(campo('Defesa', inpDef));
        g3.appendChild(campo('Iniciativa (+)', inpInic));
        corpo.appendChild(g3);

        corpo.appendChild(campo('Ataque Principal (opcional)', inpAtkNome));

        const g4 = criarEl('div', 'cod-grid-2');
        g4.appendChild(campo('Bônus Acerto', inpAtkAc));
        g4.appendChild(campo('Dados de Dano (d20)', inpAtkDados));
        corpo.appendChild(g4);

        corpo.appendChild(campo('Descrição / Lore', txtDesc));

        const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Salvar no Códice');
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          const nome = inpNome.value.trim();
          if (!nome) {
            window.NOVA?.toast?.('Informe o nome do registro.');
            return;
          }

          const tipo = selTipo.value;
          const [tamNome, tamGridStr] = (selTamanho.value || 'Médio|1').split('|');
          const ataques = inpAtkNome.value.trim()
            ? [{
                nome: inpAtkNome.value.trim(),
                bonusAcerto: Number(inpAtkAc.value) || 0,
                qtdDados: Math.max(1, Math.min(6, Math.floor(Number(inpAtkDados.value) || 1))),
                bonusDano: 0,
                tipoDano: 'Físico'
              }]
            : [];

          const salvo = salvarCustom({
            ...(regEditar || {}),
            nome,
            tipo,
            chefe: tipo === 'chefe',
            temporadaId: selTemp.value || 'temp1',
            tamanho: tamNome || 'Médio',
            tamanhoGrid: Math.max(1, Number(tamGridStr || 1)),
            tokenImagem: sanitizarUrlImagem(inpToken.value),
            nivel: Math.max(1, Math.floor(Number(inpNivel.value) || 1)),
            pvMax: Math.max(1, Math.floor(Number(inpPv.value) || 30)),
            defesa: Math.max(1, Math.floor(Number(inpDef.value) || 10)),
            bonusIniciativa: Number(inpInic.value) || 0,
            ataques,
            descricao: txtDesc.value.trim(),
            resumo: txtDesc.value.trim().slice(0, 140)
          });

          if (salvo) {
            fecharModal();
            window.NOVA?.toast?.(`"${salvo.nome}" salvo no Códice!`);
            irParaNivel3(salvo.id);
          }
        });

        corpo.appendChild(btnSalvar);
      }
    });
  }

  /* ---------- Renderização Principal ---------- */
  function renderizar() {
    if (!els.conteudo) return;
    const todos = listarTodosRegistros();

    if (els.contador) {
      els.contador.textContent = `${todos.length} ${todos.length === 1 ? 'Registro' : 'Registros'}`;
    }

    renderizarBreadcrumb();
    els.conteudo.textContent = '';

    if (estado.nivel === 3 && estado.registroAtivoId) {
      renderizarNivel3();
      return;
    }

    if (estado.nivel === 2) {
      renderizarNivel2(todos, false);
      return;
    }

    /* Se digitou na busca estando no Nível 1, já mostra resultados filtrados na hora */
    if (estado.termoBusca.trim()) {
      renderizarNivel2(todos, true);
      return;
    }

    renderizarNivel1(todos);
  }

  /* Integra registros customizados ao NOVA_CODICE_DADOS apenas se o carregador ainda não fizer isso */
  function estenderFonteDados() {
    const base = window.NOVA_CODICE_DADOS;
    if (!base || base.__estendidoComLocal || base.__incluiLocal) return;

    const listarOrig = typeof base.listarTodos === 'function' ? base.listarTodos.bind(base) : () => [];
    base.listarTodos = () => [...lerCustomBruto(), ...listarOrig()];
    base.obterPorId = (id) => base.listarTodos().find((r) => r.id === id) || null;
    base.__estendidoComLocal = true;
  }

  /* ---------- Inicialização ---------- */
  function iniciarCodice() {
    injetarEstilosToken();
    estenderFonteDados();

    const contEl = document.getElementById('cod-conteudo');
    if (!contEl) return;

    els = {
      contador: document.getElementById('cod-contador'),
      busca: document.getElementById('cod-busca'),
      btnNovo: document.getElementById('btn-cod-novo'),
      breadcrumb: document.getElementById('cod-breadcrumb'),
      conteudo: contEl,
      modalBackdrop: document.getElementById('cod-modal-backdrop'),
      modalTitulo: document.getElementById('cod-modal-titulo'),
      modalCorpo: document.getElementById('cod-modal-corpo'),
      modalFechar: document.getElementById('cod-modal-fechar')
    };

    if (els.busca) {
      els.busca.addEventListener('input', () => {
        estado.termoBusca = els.busca.value || '';
        if (estado.nivel === 3 && estado.termoBusca.trim()) {
          estado.nivel = 2;
          estado.registroAtivoId = null;
        }
        renderizar();
      });
    }

    if (els.btnNovo) {
      els.btnNovo.addEventListener('click', () => abrirModalRegistro());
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
      if (e.key === 'Escape') fecharModal();
    });

    const params = new URLSearchParams(window.location.search);
    const idParam = params.get('id');
    const tempParam = params.get('temp');

    if (idParam && obterRegistroPorId(idParam)) {
      irParaNivel3(idParam);
    } else if (tempParam) {
      irParaNivel2(tempParam);
    } else {
      renderizar();
    }

    window.addEventListener('nova:codice-carregado', () => {
      if (idParam && !estado.registroAtivoId && obterRegistroPorId(idParam)) {
        irParaNivel3(idParam);
        return;
      }
      renderizar();
    });
  }

  window.NOVA_CODICE = {
    listarTodos: listarTodosRegistros,
    obterPorId: obterRegistroPorId,
    irParaNivel1,
    irParaNivel2,
    irParaNivel3
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarCodice);
  } else {
    iniciarCodice();
  }
})();
