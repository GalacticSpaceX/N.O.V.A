/* =========================================================
   N.O.V.A • COROA DE CINZAS — CAMPANHAS: TABULEIRO & CENÁRIOS
   Arquivo: js/campanhas-tabuleiro.js
   Motor leve via grade CSS (suporta até 600x600 no celular)
   Depende de: js/campanhas-core.js, js/maculados-lista.js,
               dados/codice/carregador.js
   Exporta: window.NOVA_CAMP_TABULEIRO
   ========================================================= */

(function () {
  'use strict';

  const METROS_POR_QUADRADO = 1.5;
  const MIN_GRADE = 5;
  const MAX_GRADE = 600;

  const TAMANHOS_CELULA = [
    { id: 'micro', nome: 'Micro', px: 18 },
    { id: 'p', nome: 'P', px: 28 },
    { id: 'm', nome: 'M', px: 40 },
    { id: 'g', nome: 'G', px: 54 }
  ];

  const INTENSIDADES_GRADE = [
    { id: 'suave', nome: 'Grade Suave', corLinha: 'rgba(235, 208, 140, 0.25)' },
    { id: 'media', nome: 'Grade Média', corLinha: 'rgba(235, 208, 140, 0.52)' },
    { id: 'forte', nome: 'Grade Forte', corLinha: 'rgba(235, 208, 140, 0.82)' }
  ];

  const TAMANHOS_TOKEN_OPCOES = [
    { grid: 1, nome: 'Médio (1×1)' },
    { grid: 2, nome: 'Grande (2×2)' },
    { grid: 3, nome: 'Enorme (3×3)' },
    { grid: 4, nome: 'Colossal (4×4)' }
  ];

  const estadoLocal = {
    tokenSelecionadoId: null,
    celulaSelecionada: null, // { x, y }
    zoomId: 'm',
    ultimaDistancia: '',
    cenarioScrollId: '',
    scrollLeft: 0,
    scrollTop: 0,
    viewportW: 320,
    viewportH: 360,
    focarTokenId: null,
    buscaCodice: ''
  };

  function getCore() {
    return window.NOVA_CAMPANHAS;
  }

  function criarEl(tag, classe, texto) {
    return getCore().criarEl(tag, classe, texto);
  }

  function limitarGrade(valor, padrao) {
    const n = Math.floor(Number(valor));
    if (!Number.isFinite(n) || n <= 0) return padrao;
    return Math.max(MIN_GRADE, Math.min(MAX_GRADE, n));
  }

  function obterCelPx() {
    return TAMANHOS_CELULA.find((z) => z.id === estadoLocal.zoomId)?.px || 40;
  }

  function formatarMetros(metros) {
    return String(metros).replace('.', ',');
  }

  function iniciaisNome(nome) {
    const partes = String(nome || 'T').trim().split(/\s+/).filter(Boolean);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0].charAt(0) + partes[1].charAt(0)).toUpperCase();
  }

  function converterTamanhoTextoParaGrid(tamanhoTexto) {
    const t = String(tamanhoTexto || '').trim().toLowerCase();
    if (!t) return 1;
    if (t.includes('colossal')) return 4;
    if (t.includes('enorme') || t.includes('imenso') || t.includes('gigante')) return 3;
    if (t.includes('grande')) return 2;
    return 1;
  }

  function normalizarTamanhoGrid(tamanhoGrid, tamanhoTexto) {
    const n = Math.floor(Number(tamanhoGrid));
    if (Number.isFinite(n) && n >= 1) {
      return Math.max(1, Math.min(12, n));
    }
    return converterTamanhoTextoParaGrid(tamanhoTexto);
  }

  function rotuloTamanhoGrid(grid, tamanhoTexto) {
    if (tamanhoTexto) return `${tamanhoTexto} (${grid}×${grid})`;
    if (grid === 1) return '1×1';
    if (grid === 2) return 'Grande (2×2)';
    if (grid === 3) return 'Enorme (3×3)';
    return `Colossal (${grid}×${grid})`;
  }

  function resolverDadosVisuaisToken(tok) {
    let imgUrl = tok?.imagem || '';
    let tamanhoTexto = tok?.tamanho || '';
    let tamanhoGrid = tok?.tamanhoGridManual
      ? normalizarTamanhoGrid(tok.tamanhoGridManual)
      : (tok?.tamanhoGrid ? normalizarTamanhoGrid(tok.tamanhoGrid) : 0);

    if (tok?.tipo === 'maculado' && tok.refId) {
      const mac = window.NOVA_MACULADOS?.obterPorId?.(tok.refId);
      if (mac) {
        if (!imgUrl) imgUrl = mac.tokenImagem || mac.retrato || '';
        if (!tamanhoGrid) tamanhoGrid = normalizarTamanhoGrid(mac.tamanhoGrid, mac.tamanho);
        if (!tamanhoTexto && mac.tamanho) tamanhoTexto = mac.tamanho;
      }
    } else if (tok?.refId) {
      const reg = window.NOVA_CODICE_DADOS?.obterPorId?.(tok.refId);
      if (reg) {
        if (!imgUrl) imgUrl = reg.tokenImagem || reg.imagem || '';
        if (!tamanhoTexto && reg.tamanho) tamanhoTexto = reg.tamanho;
        if (!tok.tamanhoGridManual) {
          tamanhoGrid = normalizarTamanhoGrid(reg.tamanhoGrid, reg.tamanho);
        }
      }
    }

    if (!tamanhoGrid) {
      tamanhoGrid = normalizarTamanhoGrid(tok?.tamanhoGrid, tamanhoTexto);
    }

    const minusculo = String(tamanhoTexto || '').toLowerCase().includes('minús') ||
      String(tamanhoTexto || '').toLowerCase().includes('minus');

    return {
      imgUrl,
      tamanhoTexto,
      tamanhoGrid,
      minusculo
    };
  }

  /* ---------- Compressor de Imagem ---------- */
  function comprimirImagemCenario(arquivo, maxDim = 1024, qualidade = 0.72) {
    if (window.NOVA_MACULADOS && typeof window.NOVA_MACULADOS.comprimirImagemArquivo === 'function') {
      return window.NOVA_MACULADOS.comprimirImagemArquivo(arquivo, maxDim, qualidade);
    }

    return new Promise((resolve, reject) => {
      if (!arquivo || !arquivo.type || !arquivo.type.startsWith('image/')) {
        reject(new Error('Selecione um arquivo de imagem válido.'));
        return;
      }

      const leitor = new FileReader();
      leitor.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
      leitor.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Imagem inválida ou corrompida.'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL('image/jpeg', qualidade));
          } catch (err) {
            reject(new Error('Erro ao comprimir a imagem.'));
          }
        };
        img.src = leitor.result;
      };
      leitor.readAsDataURL(arquivo);
    });
  }

  /* ---------- Gestão de Múltiplos Cenários ---------- */
  function normalizarEstruturaCenarios(tab) {
    const lista = Array.isArray(tab.cenarios) && tab.cenarios.length > 0
      ? tab.cenarios.map((cen, idx) => ({
          id: cen.id || `cen_${idx + 1}`,
          nome: (cen.nome || `Cenário ${idx + 1}`).trim(),
          colunas: limitarGrade(cen.colunas, 10),
          linhas: limitarGrade(cen.linhas, 8),
          fundoImagem: cen.fundoImagem || '',
          mostrarGrade: cen.mostrarGrade !== false,
          intensidadeGrade: cen.intensidadeGrade || 'media',
          tokens: Array.isArray(cen.tokens) ? cen.tokens : []
        }))
      : [{
          id: 'cen_principal',
          nome: 'Cenário Principal',
          colunas: limitarGrade(tab.colunas, 10),
          linhas: limitarGrade(tab.linhas, 8),
          fundoImagem: tab.fundoImagem || '',
          mostrarGrade: tab.mostrarGrade !== false,
          intensidadeGrade: 'media',
          tokens: Array.isArray(tab.tokens) ? tab.tokens : []
        }];

    let ativo = lista.find((c) => c.id === tab.cenarioAtivoId) || lista[0];

    if (Array.isArray(tab.tokens)) {
      ativo = { ...ativo, tokens: tab.tokens };
    }

    tab.cenarios = lista.map((c) => (c.id === ativo.id ? ativo : c));
    tab.cenarioAtivoId = ativo.id;
    espelharCenarioNoTopo(tab, ativo);
    return ativo;
  }

  function espelharCenarioNoTopo(tab, cenario) {
    tab.colunas = cenario.colunas;
    tab.linhas = cenario.linhas;
    tab.fundoImagem = cenario.fundoImagem || '';
    tab.mostrarGrade = cenario.mostrarGrade !== false;
    tab.tokens = Array.isArray(cenario.tokens) ? cenario.tokens : [];
  }

  function salvarAtivoNaLista(tab) {
    const ativo = normalizarEstruturaCenarios(tab);
    const atualizado = {
      ...ativo,
      colunas: tab.colunas,
      linhas: tab.linhas,
      fundoImagem: tab.fundoImagem || '',
      mostrarGrade: tab.mostrarGrade !== false,
      tokens: Array.isArray(tab.tokens) ? tab.tokens : []
    };
    tab.cenarios = tab.cenarios.map((c) => (c.id === atualizado.id ? atualizado : c));
    return atualizado;
  }

  function trocarCenario(cenarioId) {
    const core = getCore();
    estadoLocal.tokenSelecionadoId = null;
    estadoLocal.celulaSelecionada = null;
    estadoLocal.scrollLeft = 0;
    estadoLocal.scrollTop = 0;
    estadoLocal.cenarioScrollId = cenarioId;

    let nomeNovo = '';
    core.atualizarCampanhaAtiva((c) => {
      salvarAtivoNaLista(c.tabuleiro);
      const alvo = c.tabuleiro.cenarios.find((x) => x.id === cenarioId);
      if (!alvo) return;
      c.tabuleiro.cenarioAtivoId = alvo.id;
      espelharCenarioNoTopo(c.tabuleiro, alvo);
      nomeNovo = alvo.nome;
    }, { mensagemToast: nomeNovo ? `Cenário ativo: ${nomeNovo}` : '' });
  }

  function obterCentroVisivel(tab) {
    const celPx = obterCelPx();
    const cols = tab.colunas || 10;
    const lins = tab.linhas || 8;
    const x = Math.floor((estadoLocal.scrollLeft + estadoLocal.viewportW / 2) / celPx);
    const y = Math.floor((estadoLocal.scrollTop + estadoLocal.viewportH / 2) / celPx);
    return {
      x: Math.max(0, Math.min(cols - 1, x)),
      y: Math.max(0, Math.min(lins - 1, y))
    };
  }

  function construirMapaOcupacao(tab) {
    const ocupadas = new Set();
    (tab.tokens || []).forEach((t) => {
      const tam = resolverDadosVisuaisToken(t).tamanhoGrid || 1;
      for (let dy = 0; dy < tam; dy += 1) {
        for (let dx = 0; dx < tam; dx += 1) {
          ocupadas.add(`${t.x + dx},${t.y + dy}`);
        }
      }
    });
    return ocupadas;
  }

  function areaLivre(ocupadas, x, y, tam, cols, lins) {
    if (x < 0 || y < 0 || x + tam > cols || y + tam > lins) return false;
    for (let dy = 0; dy < tam; dy += 1) {
      for (let dx = 0; dx < tam; dx += 1) {
        if (ocupadas.has(`${x + dx},${y + dy}`)) return false;
      }
    }
    return true;
  }

  function encontrarCelulaLivre(tab, prefX, prefY, tam = 1) {
    const cols = tab.colunas || 10;
    const lins = tab.linhas || 8;
    const tamEfetivo = Math.max(1, Math.min(tam, cols, lins));
    const ocupadas = construirMapaOcupacao(tab);
    const maxX = Math.max(0, cols - tamEfetivo);
    const maxY = Math.max(0, lins - tamEfetivo);

    const base = (prefX !== undefined && prefY !== undefined)
      ? {
          x: Math.max(0, Math.min(maxX, Math.floor(prefX))),
          y: Math.max(0, Math.min(maxY, Math.floor(prefY)))
        }
      : { x: 0, y: 0 };

    if (areaLivre(ocupadas, base.x, base.y, tamEfetivo, cols, lins)) return base;

    /* Busca em espiral ao redor do ponto desejado (rápido mesmo em 600x600) */
    for (let raio = 1; raio <= 30; raio += 1) {
      for (let dy = -raio; dy <= raio; dy += 1) {
        for (let dx = -raio; dx <= raio; dx += 1) {
          if (Math.abs(dx) !== raio && Math.abs(dy) !== raio) continue;
          const nx = base.x + dx;
          const ny = base.y + dy;
          if (areaLivre(ocupadas, nx, ny, tamEfetivo, cols, lins)) {
            return { x: nx, y: ny };
          }
        }
      }
    }

    for (let y = 0; y <= maxY; y += 1) {
      for (let x = 0; x <= maxX; x += 1) {
        if (areaLivre(ocupadas, x, y, tamEfetivo, cols, lins)) return { x, y };
      }
    }
    return base;
  }

  /* Função auxiliar reutilizável (também pelo módulo Combate) */
  function posicionarToken(dadosToken, { abrirAba = false, silencioso = false } = {}) {
    const core = getCore();
    const camp = core.getCampanhaAtiva();
    if (!camp || !dadosToken) return null;

    /* Resolve imagem e tamanho caso venha do Códice ou Maculado apenas com refId */
    const regCodice = (dadosToken.tipo !== 'maculado' && dadosToken.refId)
      ? window.NOVA_CODICE_DADOS?.obterPorId?.(dadosToken.refId)
      : null;
    const regMac = (dadosToken.tipo === 'maculado' && dadosToken.refId)
      ? window.NOVA_MACULADOS?.obterPorId?.(dadosToken.refId)
      : null;

    const imagemFinal = dadosToken.imagem ||
      regCodice?.tokenImagem ||
      regCodice?.imagem ||
      regMac?.tokenImagem ||
      regMac?.retrato ||
      '';
    const tamanhoTextoFinal = dadosToken.tamanho || regCodice?.tamanho || regMac?.tamanho || '';
    const tamanhoGridFinal = normalizarTamanhoGrid(
      dadosToken.tamanhoGrid || regCodice?.tamanhoGrid || regMac?.tamanhoGrid,
      tamanhoTextoFinal
    );

    let criado = null;
    core.atualizarCampanhaAtiva((c) => {
      normalizarEstruturaCenarios(c.tabuleiro);
      const cols = c.tabuleiro.colunas || 10;
      const lins = c.tabuleiro.linhas || 8;
      const maxX = Math.max(0, cols - Math.min(tamanhoGridFinal, cols));
      const maxY = Math.max(0, lins - Math.min(tamanhoGridFinal, lins));

      let pos;
      if (dadosToken.x !== undefined && dadosToken.y !== undefined) {
        pos = {
          x: Math.max(0, Math.min(maxX, Math.floor(dadosToken.x))),
          y: Math.max(0, Math.min(maxY, Math.floor(dadosToken.y)))
        };
      } else if (estadoLocal.celulaSelecionada) {
        pos = {
          x: Math.max(0, Math.min(maxX, estadoLocal.celulaSelecionada.x)),
          y: Math.max(0, Math.min(maxY, estadoLocal.celulaSelecionada.y))
        };
      } else {
        const centro = obterCentroVisivel(c.tabuleiro);
        pos = encontrarCelulaLivre(c.tabuleiro, centro.x, centro.y, tamanhoGridFinal);
      }

      criado = {
        id: core.gerarId('tok'),
        tipo: dadosToken.tipo || 'inimigo',
        refId: dadosToken.refId || '',
        nome: (dadosToken.nome || 'Token').trim(),
        imagem: imagemFinal,
        borda: dadosToken.borda || '',
        tamanho: tamanhoTextoFinal,
        tamanhoGrid: tamanhoGridFinal,
        x: pos.x,
        y: pos.y,
        oculto: Boolean(dadosToken.oculto)
      };

      c.tabuleiro.tokens = [...(c.tabuleiro.tokens || []), criado];
      salvarAtivoNaLista(c.tabuleiro);
    }, {
      reRenderSala: !abrirAba,
      mensagemToast: silencioso
        ? ''
        : `Token "${dadosToken.nome}" adicionado em (${(criado?.x ?? 0) + 1}, ${(criado?.y ?? 0) + 1}).`
    });

    estadoLocal.celulaSelecionada = null;
    if (criado) estadoLocal.focarTokenId = criado.id;
    if (abrirAba) core.setAbaAtiva('tabuleiro');
    return criado;
  }

  function criarTokensDoGrupoParaTabuleiro(camp, tabAlvo, usarCentro = false) {
    const core = getCore();
    const ids = Array.isArray(camp.maculadosIds) ? camp.maculadosIds : [];
    const existentes = new Set((tabAlvo.tokens || []).map((t) => t.refId));
    const base = estadoLocal.celulaSelecionada
      ? { ...estadoLocal.celulaSelecionada }
      : (usarCentro ? obterCentroVisivel(tabAlvo) : { x: 0, y: 0 });
    let adicionados = 0;

    ids.forEach((id) => {
      if (existentes.has(id)) return;
      const mac = window.NOVA_MACULADOS?.obterPorId?.(id);
      if (!mac) return;
      const tam = normalizarTamanhoGrid(mac.tamanhoGrid, mac.tamanho);
      const pos = encontrarCelulaLivre(tabAlvo, base.x, base.y, tam);
      tabAlvo.tokens.push({
        id: core.gerarId('tok'),
        tipo: 'maculado',
        refId: mac.id,
        nome: mac.nome,
        imagem: mac.tokenImagem || mac.retrato || '',
        borda: mac.tokenBorda || '#c9a255',
        tamanho: mac.tamanho || 'Médio',
        tamanhoGrid: tam,
        x: pos.x,
        y: pos.y,
        oculto: false
      });
      adicionados += 1;
    });

    return adicionados;
  }

  function sincronizarGrupoNoTabuleiro(camp) {
    const core = getCore();
    const ids = Array.isArray(camp.maculadosIds) ? camp.maculadosIds : [];
    if (ids.length === 0) {
      window.NOVA?.toast?.('Vincule Maculados na aba Grupo primeiro.');
      return;
    }

    let adicionados = 0;
    core.atualizarCampanhaAtiva((c) => {
      normalizarEstruturaCenarios(c.tabuleiro);
      adicionados = criarTokensDoGrupoParaTabuleiro(c, c.tabuleiro, true);
      salvarAtivoNaLista(c.tabuleiro);
    }, {
      mensagemToast: adicionados > 0
        ? `${adicionados} ${adicionados === 1 ? 'Maculado posicionado' : 'Maculados posicionados'} no mapa.`
        : 'Todos os Maculados do grupo já estão neste cenário.'
    });
  }

  /* ---------- Modal: Criar ou Editar Cenário (Mestre) ---------- */
  function abrirModalCenario(camp, modo = 'editar') {
    const core = getCore();
    const criando = modo === 'novo';
    const tabAtual = camp.tabuleiro;
    const cenarioAtual = criando
      ? {
          nome: '',
          colunas: 20,
          linhas: 20,
          fundoImagem: '',
          mostrarGrade: true,
          intensidadeGrade: 'media'
        }
      : normalizarEstruturaCenarios(JSON.parse(JSON.stringify(tabAtual)));

    let fundoTemp = cenarioAtual.fundoImagem || '';
    let intensidadeTemp = cenarioAtual.intensidadeGrade || 'media';

    core.abrirModal({
      titulo: criando ? 'Criar Novo Cenário' : `Editar Cenário: ${cenarioAtual.nome}`,
      montarCorpo: (corpo) => {
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.maxLength = 50;
        inpNome.placeholder = 'Ex.: Portão de Camelot, Cidade Alta, Planície...';
        inpNome.value = cenarioAtual.nome || '';

        const inpCols = document.createElement('input');
        inpCols.type = 'number';
        inpCols.min = String(MIN_GRADE);
        inpCols.max = String(MAX_GRADE);
        inpCols.value = String(cenarioAtual.colunas || 20);

        const inpLins = document.createElement('input');
        inpLins.type = 'number';
        inpLins.min = String(MIN_GRADE);
        inpLins.max = String(MAX_GRADE);
        inpLins.value = String(cenarioAtual.linhas || 20);

        const gNome = criarEl('div', 'pilha-sm');
        gNome.appendChild(criarEl('label', '', 'Nome do Cenário *'));
        gNome.appendChild(inpNome);
        corpo.appendChild(gNome);

        /* Pré-visualização da Imagem do Cenário */
        const previewBox = criarEl('div', '');
        previewBox.style.width = '100%';
        previewBox.style.height = '130px';
        previewBox.style.borderRadius = '8px';
        previewBox.style.border = '1px solid var(--borda-dourada)';
        previewBox.style.backgroundColor = '#121216';
        previewBox.style.backgroundSize = 'cover';
        previewBox.style.backgroundPosition = 'center';
        previewBox.style.display = 'flex';
        previewBox.style.alignItems = 'center';
        previewBox.style.justifyContent = 'center';
        previewBox.style.fontSize = '0.82rem';
        previewBox.style.color = 'var(--texto-suave)';

        function atualizarPreview() {
          if (fundoTemp) {
            previewBox.style.backgroundImage = `url("${fundoTemp.replace(/"/g, '\\"')}")`;
            previewBox.textContent = '';
          } else {
            previewBox.style.backgroundImage = 'none';
            previewBox.textContent = 'Sem imagem (grade escura padrão)';
          }
        }
        atualizarPreview();
        corpo.appendChild(previewBox);

        /* Upload ou Link da Imagem */
        const inputFile = criarEl('input', 'oculto');
        inputFile.type = 'file';
        inputFile.accept = 'image/*';

        const btnGaleria = criarEl('button', 'btn btn-dourado btn-bloco', 'Escolher Imagem da Galeria');
        btnGaleria.type = 'button';
        btnGaleria.addEventListener('click', () => inputFile.click());

        const inpUrl = document.createElement('input');
        inpUrl.type = 'url';
        inpUrl.placeholder = 'Ou cole o link direto (https://...) da imagem';
        inpUrl.value = fundoTemp.startsWith('data:') ? '' : fundoTemp;
        inpUrl.addEventListener('change', () => {
          fundoTemp = inpUrl.value.trim();
          atualizarPreview();
        });

        inputFile.addEventListener('change', async () => {
          const arq = inputFile.files?.[0];
          if (!arq) return;
          btnGaleria.disabled = true;
          btnGaleria.textContent = 'Otimizando imagem...';
          try {
            fundoTemp = await comprimirImagemCenario(arq, 1024, 0.72);
            inpUrl.value = '';
            atualizarPreview();
            window.NOVA?.toast?.('Imagem carregada na pré-visualização!');
          } catch (erro) {
            window.NOVA?.toast?.(erro.message || 'Falha ao carregar imagem.');
          } finally {
            btnGaleria.disabled = false;
            btnGaleria.textContent = 'Escolher Imagem da Galeria';
            inputFile.value = '';
          }
        });

        corpo.appendChild(inputFile);
        corpo.appendChild(btnGaleria);
        corpo.appendChild(inpUrl);

        /* Quantidade de Quadrados (suporta até 600x600) */
        const gDim = criarEl('div', 'modal-grid-2');
        const gc = criarEl('div', 'pilha-sm');
        gc.appendChild(criarEl('label', '', `Largura em quads. (${MIN_GRADE}–${MAX_GRADE})`));
        gc.appendChild(inpCols);

        const gl = criarEl('div', 'pilha-sm');
        gl.appendChild(criarEl('label', '', `Altura em quads. (${MIN_GRADE}–${MAX_GRADE})`));
        gl.appendChild(inpLins);

        gDim.appendChild(gc);
        gDim.appendChild(gl);
        corpo.appendChild(gDim);

        /* Atalhos rápidos de escala */
        const presetsWrap = criarEl('div', 'roll-chips');
        [
          { rotulo: '20×20', c: 20, l: 20 },
          { rotulo: '50×50', c: 50, l: 50 },
          { rotulo: '100×100', c: 100, l: 100 },
          { rotulo: '250×250', c: 250, l: 250 },
          { rotulo: '450×450', c: 450, l: 450 }
        ].forEach((p) => {
          const bp = criarEl('button', 'roll-chip', p.rotulo);
          bp.type = 'button';
          bp.addEventListener('click', () => {
            inpCols.value = String(p.c);
            inpLins.value = String(p.l);
          });
          presetsWrap.appendChild(bp);
        });
        corpo.appendChild(presetsWrap);

        /* Ligar/Desligar Grade e Intensidade */
        const lblGrade = criarEl('label', 'linha');
        lblGrade.style.cursor = 'pointer';
        const chkGrade = document.createElement('input');
        chkGrade.type = 'checkbox';
        chkGrade.checked = cenarioAtual.mostrarGrade !== false;
        chkGrade.style.width = 'auto';
        lblGrade.appendChild(chkGrade);
        lblGrade.appendChild(criarEl('span', '', 'Desenhar grade de 1,5m por cima da imagem'));
        corpo.appendChild(lblGrade);

        const grpInt = criarEl('div', 'pilha-sm');
        grpInt.appendChild(criarEl('label', '', 'Visibilidade das Linhas da Grade'));
        const chipsInt = criarEl('div', 'roll-chips');
        function renderChipsInt() {
          chipsInt.textContent = '';
          INTENSIDADES_GRADE.forEach((op) => {
            const b = criarEl('button', `roll-chip${intensidadeTemp === op.id ? ' ativo' : ''}`, op.nome);
            b.type = 'button';
            b.addEventListener('click', () => {
              intensidadeTemp = op.id;
              renderChipsInt();
            });
            chipsInt.appendChild(b);
          });
        }
        renderChipsInt();
        grpInt.appendChild(chipsInt);
        corpo.appendChild(grpInt);

        /* Opção de já trazer o Grupo ao criar cenário novo */
        let chkTrazerGrupo = null;
        if (criando && (camp.maculadosIds || []).length > 0) {
          const lblGrp = criarEl('label', 'linha');
          lblGrp.style.cursor = 'pointer';
          chkTrazerGrupo = document.createElement('input');
          chkTrazerGrupo.type = 'checkbox';
          chkTrazerGrupo.checked = true;
          chkTrazerGrupo.style.width = 'auto';
          lblGrp.appendChild(chkTrazerGrupo);
          lblGrp.appendChild(criarEl('span', '', 'Posicionar os Maculados do Grupo automaticamente'));
          corpo.appendChild(lblGrp);
        }

        const rodape = criarEl('div', 'linha');
        const btnLimparFundo = criarEl('button', 'btn btn-fantasma', 'Tirar Imagem');
        btnLimparFundo.type = 'button';
        btnLimparFundo.addEventListener('click', () => {
          fundoTemp = '';
          inpUrl.value = '';
          atualizarPreview();
        });

        const btnSalvar = criarEl(
          'button',
          'btn btn-dourado',
          criando ? 'Criar e Abrir Cenário' : 'Salvar Cenário'
        );
        btnSalvar.type = 'button';
        btnSalvar.style.flex = '1';
        btnSalvar.addEventListener('click', () => {
          const nome = inpNome.value.trim() || (criando ? `Cenário ${(tabAtual.cenarios?.length || 1) + 1}` : 'Cenário Principal');
          const cols = limitarGrade(inpCols.value, 20);
          const lins = limitarGrade(inpLins.value, 20);
          const mostrarGrade = Boolean(chkGrade.checked);

          estadoLocal.tokenSelecionadoId = null;
          estadoLocal.celulaSelecionada = null;

          if (criando) {
            estadoLocal.scrollLeft = 0;
            estadoLocal.scrollTop = 0;
            core.atualizarCampanhaAtiva((c) => {
              salvarAtivoNaLista(c.tabuleiro);
              const novoCen = {
                id: core.gerarId('cen'),
                nome,
                colunas: cols,
                linhas: lins,
                fundoImagem: fundoTemp,
                mostrarGrade,
                intensidadeGrade: intensidadeTemp,
                tokens: []
              };

              if (chkTrazerGrupo?.checked) {
                criarTokensDoGrupoParaTabuleiro(c, novoCen, false);
              }

              c.tabuleiro.cenarios.push(novoCen);
              c.tabuleiro.cenarioAtivoId = novoCen.id;
              estadoLocal.cenarioScrollId = novoCen.id;
              espelharCenarioNoTopo(c.tabuleiro, novoCen);
            }, { mensagemToast: `Cenário "${nome}" criado (${cols}×${lins})!` });
          } else {
            core.atualizarCampanhaAtiva((c) => {
              const ativo = normalizarEstruturaCenarios(c.tabuleiro);
              const tokensAjustados = (c.tabuleiro.tokens || []).map((t) => {
                const tam = resolverDadosVisuaisToken(t).tamanhoGrid || 1;
                const maxX = Math.max(0, cols - Math.min(tam, cols));
                const maxY = Math.max(0, lins - Math.min(tam, lins));
                return {
                  ...t,
                  x: Math.min(maxX, Math.max(0, t.x)),
                  y: Math.min(maxY, Math.max(0, t.y))
                };
              });

              const editado = {
                ...ativo,
                nome,
                colunas: cols,
                linhas: lins,
                fundoImagem: fundoTemp,
                mostrarGrade,
                intensidadeGrade: intensidadeTemp,
                tokens: tokensAjustados
              };

              c.tabuleiro.cenarios = c.tabuleiro.cenarios.map((x) =>
                x.id === editado.id ? editado : x
              );
              espelharCenarioNoTopo(c.tabuleiro, editado);
            }, { mensagemToast: `Cenário "${nome}" atualizado (${cols}×${lins}).` });
          }

          core.fecharModal();
        });

        rodape.appendChild(btnLimparFundo);
        rodape.appendChild(btnSalvar);
        corpo.appendChild(rodape);
      }
    });
  }

  function excluirCenarioAtual(camp) {
    const core = getCore();
    const cenarios = camp.tabuleiro.cenarios || [];
    if (cenarios.length <= 1) {
      window.NOVA?.toast?.('A campanha precisa manter ao menos 1 cenário.');
      return;
    }

    const ativo = cenarios.find((c) => c.id === camp.tabuleiro.cenarioAtivoId) || cenarios[0];
    const ok = window.confirm(`Deseja realmente excluir o cenário "${ativo.nome}" e seus tokens?`);
    if (!ok) return;

    estadoLocal.tokenSelecionadoId = null;
    estadoLocal.celulaSelecionada = null;
    estadoLocal.scrollLeft = 0;
    estadoLocal.scrollTop = 0;
    core.atualizarCampanhaAtiva((c) => {
      normalizarEstruturaCenarios(c.tabuleiro);
      c.tabuleiro.cenarios = c.tabuleiro.cenarios.filter((x) => x.id !== ativo.id);
      const proximo = c.tabuleiro.cenarios[0];
      c.tabuleiro.cenarioAtivoId = proximo.id;
      estadoLocal.cenarioScrollId = proximo.id;
      espelharCenarioNoTopo(c.tabuleiro, proximo);
    }, { mensagemToast: `Cenário "${ativo.nome}" excluído.` });
  }

  /* ---------- Modal: Adicionar Token ---------- */
  function abrirModalAdicionarToken(camp) {
    const core = getCore();
    const souMestre = core.isMestre(camp);
    let abaModal = 'maculados';

    const celAlvo = estadoLocal.celulaSelecionada;
    const tituloModal = celAlvo
      ? `Adicionar Token em (${celAlvo.x + 1}, ${celAlvo.y + 1})`
      : 'Adicionar Token ao Cenário';

    core.abrirModal({
      titulo: tituloModal,
      montarCorpo: (corpo) => {
        if (celAlvo) {
          const avisoDestino = criarEl(
            'div',
            'selo selo-dourado',
            `Destino marcado: quadrado (${celAlvo.x + 1}, ${celAlvo.y + 1})`
          );
          corpo.appendChild(avisoDestino);
        } else {
          corpo.appendChild(
            criarEl(
              'p',
              'texto-suave',
              'Dica: toque em qualquer quadrado vazio do mapa antes de clicar "+ Token" para escolher a posição exata.'
            )
          );
        }

        const tabs = criarEl('div', 'roll-chips');
        const painel = criarEl('div', 'pilha-sm');

        const opcoesAba = [{ id: 'maculados', nome: 'Grupo' }];
        if (souMestre) {
          opcoesAba.push({ id: 'codice', nome: 'Códice' });
          opcoesAba.push({ id: 'livre', nome: 'Token Livre' });
        }

        function renderizarAbaModal() {
          tabs.textContent = '';
          opcoesAba.forEach((o) => {
            const b = criarEl('button', `roll-chip${abaModal === o.id ? ' ativo' : ''}`, o.nome);
            b.type = 'button';
            b.addEventListener('click', () => {
              abaModal = o.id;
              renderizarAbaModal();
            });
            tabs.appendChild(b);
          });

          painel.textContent = '';

          if (abaModal === 'maculados') {
            const ids = Array.isArray(camp.maculadosIds) ? camp.maculadosIds : [];
            const macs = ids
              .map((id) => window.NOVA_MACULADOS?.obterPorId?.(id))
              .filter(Boolean);

            if (macs.length === 0) {
              painel.appendChild(
                criarEl('div', 'estado-vazio', 'Nenhum Maculado vinculado ao grupo ainda.')
              );
              return;
            }

            macs.forEach((mac) => {
              const jaEsta = (camp.tabuleiro.tokens || []).some((t) => t.refId === mac.id);
              const box = criarEl('div', 'catalogo-opcao');

              const imgPreview = mac.tokenImagem || mac.retrato || '';
              if (imgPreview) {
                const thumb = document.createElement('img');
                thumb.src = imgPreview;
                thumb.alt = mac.nome;
                thumb.className = 'tab-codice-thumb';
                thumb.addEventListener('error', () => { thumb.remove(); }, { once: true });
                box.appendChild(thumb);
              }

              const info = criarEl('div', 'pilha-sm');
              info.style.flex = '1';
              info.appendChild(criarEl('strong', '', mac.nome));
              info.appendChild(
                criarEl(
                  'span',
                  'texto-suave',
                  celAlvo
                    ? `Será colocado em (${celAlvo.x + 1}, ${celAlvo.y + 1})`
                    : (jaEsta ? 'Já está neste cenário (você pode duplicar)' : 'Entrará na área visível do mapa')
                )
              );

              const btn = criarEl('button', 'btn btn-dourado btn-compacto', 'Colocar');
              btn.type = 'button';
              btn.addEventListener('click', () => {
                posicionarToken({
                  tipo: 'maculado',
                  refId: mac.id,
                  nome: mac.nome,
                  imagem: mac.tokenImagem || mac.retrato || '',
                  borda: mac.tokenBorda || '#c9a255',
                  tamanho: mac.tamanho || 'Médio',
                  tamanhoGrid: normalizarTamanhoGrid(mac.tamanhoGrid, mac.tamanho),
                  oculto: false
                });
                core.fecharModal();
              });

              box.appendChild(info);
              box.appendChild(btn);
              painel.appendChild(box);
            });
            return;
          }

          if (abaModal === 'codice') {
            const todosRegistros = window.NOVA_CODICE_DADOS?.listarTodos?.() || [];
            if (todosRegistros.length === 0) {
              painel.appendChild(criarEl('div', 'estado-vazio', 'Nenhum registro carregado no Códice.'));
              return;
            }

            const inpBusca = document.createElement('input');
            inpBusca.type = 'search';
            inpBusca.placeholder = 'Filtrar por nome, tipo ou tamanho...';
            inpBusca.value = estadoLocal.buscaCodice || '';

            const listaCod = criarEl('div', 'pilha-sm');

            function renderListaCodice() {
              const termo = (estadoLocal.buscaCodice || '').trim().toLowerCase();
              const filtrados = termo
                ? todosRegistros.filter((r) => {
                    const txt = `${r.nome || ''} ${r.tipo || ''} ${r.tamanho || ''} ${r.local || ''}`.toLowerCase();
                    return txt.includes(termo);
                  })
                : todosRegistros;

              listaCod.textContent = '';

              if (filtrados.length === 0) {
                listaCod.appendChild(criarEl('div', 'estado-vazio', 'Nenhum registro encontrado para essa busca.'));
                return;
              }

              filtrados.forEach((reg) => {
                const isNpc = reg.tipo === 'npc';
                const imgReg = reg.tokenImagem || reg.imagem || '';
                const tamGrid = normalizarTamanhoGrid(reg.tamanhoGrid, reg.tamanho);

                const box = criarEl('div', 'catalogo-opcao');

                if (imgReg) {
                  const thumb = document.createElement('img');
                  thumb.src = imgReg;
                  thumb.alt = reg.nome;
                  thumb.className = 'tab-codice-thumb';
                  thumb.addEventListener('error', () => { thumb.remove(); }, { once: true });
                  box.appendChild(thumb);
                }

                const info = criarEl('div', 'pilha-sm');
                info.style.flex = '1';
                info.appendChild(criarEl('strong', '', reg.nome));
                info.appendChild(
                  criarEl(
                    'span',
                    'texto-suave',
                    `${isNpc ? 'NPC' : (reg.chefe ? 'Chefe' : 'Ameaça')} • ${rotuloTamanhoGrid(tamGrid, reg.tamanho)} • Nív. ${reg.nivel || 1} • PV ${reg.pvMax || 30}`
                  )
                );

                const acoes = criarEl('div', 'pilha-sm');
                const btnVis = criarEl('button', 'btn btn-dourado btn-compacto', 'Visível');
                btnVis.type = 'button';
                btnVis.addEventListener('click', () => {
                  posicionarToken({
                    tipo: isNpc ? 'npc' : 'inimigo',
                    refId: reg.id,
                    nome: reg.nome,
                    imagem: imgReg,
                    tamanho: reg.tamanho || 'Médio',
                    tamanhoGrid: tamGrid,
                    oculto: false
                  });
                  core.fecharModal();
                });

                const btnOcu = criarEl('button', 'btn btn-fantasma btn-compacto', 'Oculto');
                btnOcu.type = 'button';
                btnOcu.addEventListener('click', () => {
                  posicionarToken({
                    tipo: isNpc ? 'npc' : 'inimigo',
                    refId: reg.id,
                    nome: reg.nome,
                    imagem: imgReg,
                    tamanho: reg.tamanho || 'Médio',
                    tamanhoGrid: tamGrid,
                    oculto: true
                  });
                  core.fecharModal();
                });

                acoes.appendChild(btnVis);
                acoes.appendChild(btnOcu);
                box.appendChild(info);
                box.appendChild(acoes);
                listaCod.appendChild(box);
              });
            }

            inpBusca.addEventListener('input', () => {
              estadoLocal.buscaCodice = inpBusca.value || '';
              renderListaCodice();
            });

            painel.appendChild(inpBusca);
            painel.appendChild(listaCod);
            renderListaCodice();
            return;
          }

          const inpNome = document.createElement('input');
          inpNome.type = 'text';
          inpNome.maxLength = 40;
          inpNome.placeholder = 'Ex.: Arqueiro 2, Fogueira, Portão...';

          const selTipo = document.createElement('select');
          [
            { id: 'inimigo', nome: 'Inimigo / Ameaça (Rubi)' },
            { id: 'npc', nome: 'NPC / Objeto (Azul)' },
            { id: 'maculado', nome: 'Aliado / Maculado (Dourado)' }
          ].forEach((o) => {
            const opt = document.createElement('option');
            opt.value = o.id;
            opt.textContent = o.nome;
            selTipo.appendChild(opt);
          });

          const selTamanho = document.createElement('select');
          TAMANHOS_TOKEN_OPCOES.forEach((o) => {
            const opt = document.createElement('option');
            opt.value = String(o.grid);
            opt.textContent = o.nome;
            selTamanho.appendChild(opt);
          });

          const inpImgLivre = document.createElement('input');
          inpImgLivre.type = 'text';
          inpImgLivre.placeholder = 'Opcional: assets/tokens/arquivo.webp ou URL';

          const lblOcu = criarEl('label', 'linha');
          lblOcu.style.cursor = 'pointer';
          const chkOcu = document.createElement('input');
          chkOcu.type = 'checkbox';
          chkOcu.style.width = 'auto';
          lblOcu.appendChild(chkOcu);
          lblOcu.appendChild(criarEl('span', '', 'Iniciar oculto para jogadores'));

          const g1 = criarEl('div', 'pilha-sm');
          g1.appendChild(criarEl('label', '', 'Nome do Token *'));
          g1.appendChild(inpNome);

          const g2 = criarEl('div', 'modal-grid-2');
          const gTipo = criarEl('div', 'pilha-sm');
          gTipo.appendChild(criarEl('label', '', 'Tipo'));
          gTipo.appendChild(selTipo);

          const gTam = criarEl('div', 'pilha-sm');
          gTam.appendChild(criarEl('label', '', 'Tamanho na Grade'));
          gTam.appendChild(selTamanho);
          g2.appendChild(gTipo);
          g2.appendChild(gTam);

          const gImg = criarEl('div', 'pilha-sm');
          gImg.appendChild(criarEl('label', '', 'Imagem do Token (opcional)'));
          gImg.appendChild(inpImgLivre);

          const btnCriar = criarEl('button', 'btn btn-dourado btn-bloco', 'Posicionar Token');
          btnCriar.type = 'button';
          btnCriar.addEventListener('click', () => {
            const nome = inpNome.value.trim();
            if (!nome) {
              window.NOVA?.toast?.('Informe um nome para o token.');
              return;
            }
            const gridEsc = normalizarTamanhoGrid(selTamanho.value);
            posicionarToken({
              tipo: selTipo.value,
              nome,
              imagem: inpImgLivre.value.trim(),
              tamanhoGrid: gridEsc,
              oculto: chkOcu.checked
            });
            core.fecharModal();
          });

          painel.appendChild(g1);
          painel.appendChild(g2);
          painel.appendChild(gImg);
          painel.appendChild(lblOcu);
          painel.appendChild(btnCriar);
        }

        corpo.appendChild(tabs);
        corpo.appendChild(painel);
        renderizarAbaModal();
      }
    });
  }

  /* ---------- Movimentação e Interação ---------- */
  function podeMoverToken(camp, token) {
    const core = getCore();
    if (core.isMestre(camp)) return true;
    return token && token.tipo === 'maculado';
  }

  function moverTokenSelecionado(camp, destX, destY) {
    const core = getCore();
    const token = (camp.tabuleiro.tokens || []).find((t) => t.id === estadoLocal.tokenSelecionadoId);
    if (!token || !podeMoverToken(camp, token)) return;

    const cols = camp.tabuleiro.colunas || 10;
    const lins = camp.tabuleiro.linhas || 8;
    const tam = resolverDadosVisuaisToken(token).tamanhoGrid || 1;
    const maxX = Math.max(0, cols - Math.min(tam, cols));
    const maxY = Math.max(0, lins - Math.min(tam, lins));

    const alvoX = Math.max(0, Math.min(maxX, destX));
    const alvoY = Math.max(0, Math.min(maxY, destY));

    const dx = Math.abs(alvoX - token.x);
    const dy = Math.abs(alvoY - token.y);
    const quadrados = Math.max(dx, dy);
    if (quadrados === 0) return;

    const metros = quadrados * METROS_POR_QUADRADO;
    estadoLocal.ultimaDistancia = `${token.nome} moveu ${formatarMetros(metros)}m (${quadrados} ${quadrados === 1 ? 'quad.' : 'quads.'})`;

    core.atualizarCampanhaAtiva((c) => {
      normalizarEstruturaCenarios(c.tabuleiro);
      c.tabuleiro.tokens = (c.tabuleiro.tokens || []).map((t) =>
        t.id === token.id ? { ...t, x: alvoX, y: alvoY } : t
      );
      salvarAtivoNaLista(c.tabuleiro);
    }, { mensagemToast: estadoLocal.ultimaDistancia });
  }

  /* =========================================================
     RENDERIZAÇÃO PRINCIPAL DA ABA TABULEIRO (ENGINE LEVE CSS)
     ========================================================= */
  function renderizar(container, camp) {
    const core = getCore();
    const souMestre = core.isMestre(camp);

    const cenarioAtivo = normalizarEstruturaCenarios(camp.tabuleiro);
    const cenarios = camp.tabuleiro.cenarios;
    const cols = cenarioAtivo.colunas || 10;
    const lins = cenarioAtivo.linhas || 8;
    const mostrarGrade = cenarioAtivo.mostrarGrade !== false;
    const cfgGrade = INTENSIDADES_GRADE.find((x) => x.id === cenarioAtivo.intensidadeGrade) || INTENSIDADES_GRADE[1];
    const celPx = obterCelPx();

    if (estadoLocal.cenarioScrollId !== cenarioAtivo.id) {
      estadoLocal.cenarioScrollId = cenarioAtivo.id;
      estadoLocal.celulaSelecionada = null;
      estadoLocal.scrollLeft = 0;
      estadoLocal.scrollTop = 0;
    }

    if (
      estadoLocal.celulaSelecionada &&
      (estadoLocal.celulaSelecionada.x >= cols || estadoLocal.celulaSelecionada.y >= lins)
    ) {
      estadoLocal.celulaSelecionada = null;
    }

    const tokensVisiveis = (cenarioAtivo.tokens || []).filter((t) => souMestre || !t.oculto);
    const tokenSel = tokensVisiveis.find((t) => t.id === estadoLocal.tokenSelecionadoId) || null;
    if (!tokenSel) estadoLocal.tokenSelecionadoId = null;

    /* Cabeçalho */
    const cab = criarEl('div', 'linha-espacada');
    const tit = criarEl('div', '');
    tit.appendChild(criarEl('h2', '', 'Tabuleiro Tático'));
    const largM = formatarMetros(cols * METROS_POR_QUADRADO);
    const altM = formatarMetros(lins * METROS_POR_QUADRADO);
    tit.appendChild(
      criarEl(
        'p',
        'texto-suave',
        `Cenário: ${cenarioAtivo.nome} • ${cols}×${lins} quads. (${largM}m × ${altM}m)`
      )
    );
    cab.appendChild(tit);
    container.appendChild(cab);

    /* Painel de Cenários Salvos */
    const boxCen = criarEl('div', 'tab-token-barra');
    const topoCen = criarEl('div', 'linha-espacada');
    topoCen.appendChild(criarEl('strong', '', `Cenários da Campanha (${cenarios.length})`));

    if (souMestre) {
      const acoesCen = criarEl('div', 'linha');
      const btnNovoCen = criarEl('button', 'btn btn-dourado btn-compacto', '+ Criar Cenário');
      btnNovoCen.type = 'button';
      btnNovoCen.addEventListener('click', () => abrirModalCenario(camp, 'novo'));

      const btnEditCen = criarEl('button', 'btn btn-contorno btn-compacto', 'Imagem / Grade');
      btnEditCen.type = 'button';
      btnEditCen.addEventListener('click', () => abrirModalCenario(camp, 'editar'));

      acoesCen.appendChild(btnNovoCen);
      acoesCen.appendChild(btnEditCen);

      if (cenarios.length > 1) {
        const btnDelCen = criarEl('button', 'btn btn-perigo btn-compacto', 'Excluir');
        btnDelCen.type = 'button';
        btnDelCen.addEventListener('click', () => excluirCenarioAtual(camp));
        acoesCen.appendChild(btnDelCen);
      }

      topoCen.appendChild(acoesCen);
    }
    boxCen.appendChild(topoCen);

    if (souMestre) {
      const chipsCen = criarEl('div', 'roll-chips');
      cenarios.forEach((cen) => {
        const b = criarEl(
          'button',
          `roll-chip${cen.id === cenarioAtivo.id ? ' ativo' : ''}`,
          `${cen.nome} (${cen.colunas}×${cen.linhas})`
        );
        b.type = 'button';
        b.addEventListener('click', () => {
          if (cen.id !== cenarioAtivo.id) trocarCenario(cen.id);
        });
        chipsCen.appendChild(b);
      });
      boxCen.appendChild(chipsCen);
    } else {
      boxCen.appendChild(
        criarEl(
          'span',
          'texto-suave',
          `Cena ativa: ${cenarioAtivo.nome} (somente o Mestre edita cenários e imagens).`
        )
      );
    }
    container.appendChild(boxCen);

    /* Controles de Tokens e Zoom */
    const ctrls = criarEl('div', 'tab-controles');

    const celSel = estadoLocal.celulaSelecionada;
    const btnAddToken = criarEl(
      'button',
      'btn btn-dourado btn-compacto',
      celSel ? `+ Token (${celSel.x + 1},${celSel.y + 1})` : '+ Token'
    );
    btnAddToken.type = 'button';
    btnAddToken.addEventListener('click', () => abrirModalAdicionarToken(camp));
    ctrls.appendChild(btnAddToken);

    if (souMestre) {
      const btnSinc = criarEl('button', 'btn btn-contorno btn-compacto', 'Colocar Grupo');
      btnSinc.type = 'button';
      btnSinc.addEventListener('click', () => sincronizarGrupoNoTabuleiro(camp));
      ctrls.appendChild(btnSinc);

      const btnGrade = criarEl(
        'button',
        'btn btn-fantasma btn-compacto',
        mostrarGrade ? 'Grade: Ligada' : 'Grade: Oculta'
      );
      btnGrade.type = 'button';
      btnGrade.addEventListener('click', () => {
        core.atualizarCampanhaAtiva((c) => {
          normalizarEstruturaCenarios(c.tabuleiro);
          c.tabuleiro.mostrarGrade = !mostrarGrade;
          salvarAtivoNaLista(c.tabuleiro);
        });
      });
      ctrls.appendChild(btnGrade);

      if ((cenarioAtivo.tokens || []).length > 0) {
        const btnLimpar = criarEl('button', 'btn btn-perigo btn-compacto', 'Limpar Tokens');
        btnLimpar.type = 'button';
        btnLimpar.addEventListener('click', () => {
          if (!window.confirm(`Remover todos os tokens do cenário "${cenarioAtivo.nome}"?`)) return;
          estadoLocal.tokenSelecionadoId = null;
          core.atualizarCampanhaAtiva((c) => {
            normalizarEstruturaCenarios(c.tabuleiro);
            c.tabuleiro.tokens = [];
            salvarAtivoNaLista(c.tabuleiro);
          }, { mensagemToast: 'Tokens removidos deste cenário.' });
        });
        ctrls.appendChild(btnLimpar);
      }
    }

    TAMANHOS_CELULA.forEach((z) => {
      const b = criarEl(
        'button',
        `roll-chip${estadoLocal.zoomId === z.id ? ' ativo' : ''}`,
        `Zoom ${z.nome}`
      );
      b.type = 'button';
      b.addEventListener('click', () => {
        const pxAntes = obterCelPx();
        const centroX = (estadoLocal.scrollLeft + estadoLocal.viewportW / 2) / pxAntes;
        const centroY = (estadoLocal.scrollTop + estadoLocal.viewportH / 2) / pxAntes;
        estadoLocal.zoomId = z.id;
        estadoLocal.scrollLeft = Math.max(0, centroX * z.px - estadoLocal.viewportW / 2);
        estadoLocal.scrollTop = Math.max(0, centroY * z.px - estadoLocal.viewportH / 2);
        core.renderizarConteudoAba();
      });
      ctrls.appendChild(b);
    });

    container.appendChild(ctrls);

    /* Aviso de Quadrado Selecionado para Inserir Token */
    if (!tokenSel && celSel) {
      const barraCel = criarEl('div', 'tab-token-barra');
      const linhaCel = criarEl('div', 'linha-espacada');
      const txtCel = criarEl('div', '');
      txtCel.appendChild(criarEl('strong', '', `Quadrado selecionado: (${celSel.x + 1}, ${celSel.y + 1})`));
      txtCel.appendChild(
        criarEl('div', 'texto-suave', 'Clique em "+ Token" para posicionar o personagem exatamente nesta casa.')
      );

      const acoesCel = criarEl('div', 'linha');
      const btnAddAqui = criarEl('button', 'btn btn-dourado btn-compacto', '+ Token Aqui');
      btnAddAqui.type = 'button';
      btnAddAqui.addEventListener('click', () => abrirModalAdicionarToken(camp));

      const btnLimparCel = criarEl('button', 'btn btn-fantasma btn-compacto', 'Limpar');
      btnLimparCel.type = 'button';
      btnLimparCel.addEventListener('click', () => {
        estadoLocal.celulaSelecionada = null;
        core.renderizarConteudoAba();
      });

      acoesCel.appendChild(btnAddAqui);
      acoesCel.appendChild(btnLimparCel);
      linhaCel.appendChild(txtCel);
      linhaCel.appendChild(acoesCel);
      barraCel.appendChild(linhaCel);
      container.appendChild(barraCel);
    }

    /* Atalho Rápido de Câmera para Localizar Tokens em Mapas Grandes */
    if (tokensVisiveis.length > 0) {
      const chipsTok = criarEl('div', 'roll-chips');
      tokensVisiveis.forEach((tok) => {
        const b = criarEl(
          'button',
          `roll-chip${tok.id === estadoLocal.tokenSelecionadoId ? ' ativo' : ''}`,
          `${tok.nome} (${tok.x + 1},${tok.y + 1})`
        );
        b.type = 'button';
        b.title = 'Selecionar e centralizar câmera neste token';
        b.addEventListener('click', () => {
          estadoLocal.celulaSelecionada = null;
          estadoLocal.tokenSelecionadoId = tok.id;
          estadoLocal.focarTokenId = tok.id;
          core.renderizarConteudoAba();
        });
        chipsTok.appendChild(b);
      });
      container.appendChild(chipsTok);
    }

    /* Barra do Token Selecionado */
    if (tokenSel) {
      const barra = criarEl('div', 'tab-token-barra');
      const topoSel = criarEl('div', 'linha-espacada');
      const infoVisSel = resolverDadosVisuaisToken(tokenSel);

      let movTxt = '';
      if (tokenSel.tipo === 'maculado' && tokenSel.refId) {
        const mac = window.NOVA_MACULADOS?.obterPorId?.(tokenSel.refId);
        if (mac) {
          const rec = window.NOVA_MACULADOS.calcularResumo(mac).recursos;
          movTxt = ` • Mov: ${rec.movimentoMetros}m (${rec.movimentoQuadrados}q)`;
        }
      }

      const infoSel = criarEl('div', '');
      infoSel.appendChild(criarEl('strong', '', `Selecionado: ${tokenSel.nome}`));
      infoSel.appendChild(
        criarEl(
          'div',
          'texto-suave',
          `Posição (${tokenSel.x + 1}, ${tokenSel.y + 1}) • ${rotuloTamanhoGrid(infoVisSel.tamanhoGrid, infoVisSel.tamanhoTexto)}${movTxt} • Toque no mapa para mover.`
        )
      );
      topoSel.appendChild(infoSel);

      const acoesTopoSel = criarEl('div', 'linha');
      if (tokenSel.tipo === 'maculado' && tokenSel.refId && typeof core.abrirFichaFlutuante === 'function') {
        const btnFicha = criarEl('button', 'btn btn-dourado btn-compacto', 'Abrir Ficha');
        btnFicha.type = 'button';
        btnFicha.addEventListener('click', () => core.abrirFichaFlutuante(tokenSel.refId, tokenSel.nome));
        acoesTopoSel.appendChild(btnFicha);
      }

      const btnDesel = criarEl('button', 'btn btn-fantasma btn-compacto', 'Soltar');
      btnDesel.type = 'button';
      btnDesel.addEventListener('click', () => {
        estadoLocal.tokenSelecionadoId = null;
        core.renderizarConteudoAba();
      });
      acoesTopoSel.appendChild(btnDesel);
      topoSel.appendChild(acoesTopoSel);
      barra.appendChild(topoSel);

      if (souMestre) {
        const acoesSel = criarEl('div', 'linha');

        const selTamRapido = document.createElement('select');
        selTamRapido.style.width = 'auto';
        selTamRapido.style.padding = '0.35rem 0.5rem';
        selTamRapido.style.fontSize = '0.78rem';
        selTamRapido.title = 'Ajustar tamanho na grade';
        TAMANHOS_TOKEN_OPCOES.forEach((o) => {
          const opt = document.createElement('option');
          opt.value = String(o.grid);
          opt.textContent = o.nome;
          if (infoVisSel.tamanhoGrid === o.grid) opt.selected = true;
          selTamRapido.appendChild(opt);
        });
        selTamRapido.addEventListener('change', () => {
          const novoGrid = normalizarTamanhoGrid(selTamRapido.value);
          core.atualizarCampanhaAtiva((c) => {
            normalizarEstruturaCenarios(c.tabuleiro);
            const maxX = Math.max(0, (c.tabuleiro.colunas || 10) - novoGrid);
            const maxY = Math.max(0, (c.tabuleiro.linhas || 8) - novoGrid);
            c.tabuleiro.tokens = (c.tabuleiro.tokens || []).map((t) =>
              t.id === tokenSel.id
                ? {
                    ...t,
                    tamanhoGrid: novoGrid,
                    tamanhoGridManual: novoGrid,
                    x: Math.min(maxX, Math.max(0, t.x)),
                    y: Math.min(maxY, Math.max(0, t.y))
                  }
                : t
            );
            salvarAtivoNaLista(c.tabuleiro);
          }, { mensagemToast: `Tamanho de "${tokenSel.nome}" ajustado para ${novoGrid}×${novoGrid}.` });
        });
        acoesSel.appendChild(selTamRapido);

        const btnVis = criarEl(
          'button',
          'btn btn-contorno btn-compacto',
          tokenSel.oculto ? 'Revelar Token' : 'Ocultar Token'
        );
        btnVis.type = 'button';
        btnVis.addEventListener('click', () => {
          core.atualizarCampanhaAtiva((c) => {
            normalizarEstruturaCenarios(c.tabuleiro);
            c.tabuleiro.tokens = (c.tabuleiro.tokens || []).map((t) =>
              t.id === tokenSel.id ? { ...t, oculto: !t.oculto } : t
            );
            salvarAtivoNaLista(c.tabuleiro);
          }, {
            mensagemToast: tokenSel.oculto
              ? `"${tokenSel.nome}" agora está visível.`
              : `"${tokenSel.nome}" ocultado dos jogadores.`
          });
        });

        const btnRem = criarEl('button', 'btn btn-perigo btn-compacto', 'Remover do Mapa');
        btnRem.type = 'button';
        btnRem.addEventListener('click', () => {
          estadoLocal.tokenSelecionadoId = null;
          core.atualizarCampanhaAtiva((c) => {
            normalizarEstruturaCenarios(c.tabuleiro);
            c.tabuleiro.tokens = (c.tabuleiro.tokens || []).filter((t) => t.id !== tokenSel.id);
            salvarAtivoNaLista(c.tabuleiro);
          }, { mensagemToast: `"${tokenSel.nome}" removido do cenário.` });
        });

        acoesSel.appendChild(btnVis);
        acoesSel.appendChild(btnRem);
        barra.appendChild(acoesSel);
      }

      container.appendChild(barra);
    }

    /* Viewport e Superfície Única do Tabuleiro (Zero lag mesmo em 600x600) */
    const viewport = criarEl('div', 'tab-viewport');
    const larguraPx = cols * celPx;
    const alturaPx = lins * celPx;

    const superficie = document.createElement('div');
    superficie.style.position = 'relative';
    superficie.style.width = `${larguraPx}px`;
    superficie.style.height = `${alturaPx}px`;
    superficie.style.backgroundColor = '#141419';
    superficie.style.overflow = 'hidden';
    superficie.style.userSelect = 'none';
    superficie.style.cursor = (tokenSel && podeMoverToken(camp, tokenSel)) ? 'crosshair' : 'pointer';

    /* 1. Camada de Imagem do Cenário */
    if (cenarioAtivo.fundoImagem) {
      const imgFundo = document.createElement('img');
      imgFundo.src = cenarioAtivo.fundoImagem;
      imgFundo.alt = cenarioAtivo.nome;
      imgFundo.draggable = false;
      imgFundo.style.position = 'absolute';
      imgFundo.style.inset = '0';
      imgFundo.style.width = '100%';
      imgFundo.style.height = '100%';
      imgFundo.style.objectFit = 'cover';
      imgFundo.style.pointerEvents = 'none';
      superficie.appendChild(imgFundo);
    }

    /* 2. Camada de Grade Tática por CSS (1 único elemento para qualquer tamanho) */
    if (mostrarGrade) {
      const gradeOverlay = document.createElement('div');
      gradeOverlay.style.position = 'absolute';
      gradeOverlay.style.inset = '0';
      gradeOverlay.style.pointerEvents = 'none';
      gradeOverlay.style.backgroundImage =
        `linear-gradient(to right, ${cfgGrade.corLinha} 1px, transparent 1px), ` +
        `linear-gradient(to bottom, ${cfgGrade.corLinha} 1px, transparent 1px)`;
      gradeOverlay.style.backgroundSize = `${celPx}px ${celPx}px`;
      gradeOverlay.style.boxShadow = `inset -1px -1px 0 ${cfgGrade.corLinha}`;
      superficie.appendChild(gradeOverlay);
    }

    /* 2.5. Camada do Quadrado Alvo Selecionado */
    if (!tokenSel && celSel) {
      const alvoEl = criarEl('div', 'tab-celula-alvo');
      alvoEl.style.left = `${celSel.x * celPx}px`;
      alvoEl.style.top = `${celSel.y * celPx}px`;
      alvoEl.style.width = `${celPx}px`;
      alvoEl.style.height = `${celPx}px`;
      if (celPx >= 28) {
        alvoEl.appendChild(criarEl('span', 'tab-celula-alvo-coord', `${celSel.x + 1},${celSel.y + 1}`));
      }
      superficie.appendChild(alvoEl);
    }

    /* 3. Camada de Tokens (renderiza respeitando tamanhoGrid e personagem recortado sem moldura) */
    tokensVisiveis.forEach((tok) => {
      const vis = resolverDadosVisuaisToken(tok);
      const tam = vis.tamanhoGrid || 1;
      const ladoPx = tam * celPx;

      const slot = document.createElement('div');
      slot.className = 'tab-token-slot';
      slot.style.position = 'absolute';
      slot.style.left = `${tok.x * celPx}px`;
      slot.style.top = `${tok.y * celPx}px`;
      slot.style.width = `${ladoPx}px`;
      slot.style.height = `${ladoPx}px`;
      slot.style.display = 'flex';
      slot.style.alignItems = 'center';
      slot.style.justifyContent = 'center';
      slot.style.cursor = 'pointer';
      slot.style.zIndex = tok.id === estadoLocal.tokenSelecionadoId ? '6' : String(Math.max(2, 5 - Math.min(tam, 3)));

      const tokEl = criarEl('div', 'tab-token');
      tokEl.style.fontSize = `${Math.max(8, Math.round(ladoPx * 0.26))}px`;
      if (tok.tipo === 'inimigo') tokEl.classList.add('inimigo');
      else if (tok.tipo === 'npc') tokEl.classList.add('npc');
      else tokEl.classList.add('maculado');

      if (tok.oculto) tokEl.classList.add('oculto-jogadores');
      if (tok.id === estadoLocal.tokenSelecionadoId) tokEl.classList.add('selecionado');
      if (vis.minusculo) tokEl.classList.add('minusculo');
      tokEl.title = `${tok.nome} • ${rotuloTamanhoGrid(tam, vis.tamanhoTexto)} • (${tok.x + 1}, ${tok.y + 1})`;

      if (vis.imgUrl) {
        tokEl.classList.add('com-imagem');
        const img = document.createElement('img');
        img.src = vis.imgUrl;
        img.alt = tok.nome;
        img.draggable = false;
        img.addEventListener('error', () => {
          tokEl.classList.remove('com-imagem');
          tokEl.classList.add('sem-imagem');
          if (tok.borda && tok.tipo === 'maculado') tokEl.style.borderColor = tok.borda;
          tokEl.textContent = iniciaisNome(tok.nome);
        }, { once: true });
        tokEl.appendChild(img);
      } else {
        tokEl.classList.add('sem-imagem');
        if (tok.borda && tok.tipo === 'maculado') tokEl.style.borderColor = tok.borda;
        tokEl.textContent = iniciaisNome(tok.nome);
      }

      slot.addEventListener('click', (evt) => {
        evt.stopPropagation();
        estadoLocal.celulaSelecionada = null;
        estadoLocal.tokenSelecionadoId = estadoLocal.tokenSelecionadoId === tok.id ? null : tok.id;
        core.renderizarConteudoAba();
      });

      slot.appendChild(tokEl);
      superficie.appendChild(slot);
    });

    /* Clique na superfície: move token selecionado OU marca quadrado para "+ Token" */
    superficie.addEventListener('click', (evt) => {
      const rect = superficie.getBoundingClientRect();
      const x = Math.max(0, Math.min(cols - 1, Math.floor((evt.clientX - rect.left) / celPx)));
      const y = Math.max(0, Math.min(lins - 1, Math.floor((evt.clientY - rect.top) / celPx)));

      if (tokenSel) {
        if (podeMoverToken(camp, tokenSel)) {
          moverTokenSelecionado(camp, x, y);
        }
        return;
      }

      if (estadoLocal.celulaSelecionada &&
        estadoLocal.celulaSelecionada.x === x &&
        estadoLocal.celulaSelecionada.y === y) {
        estadoLocal.celulaSelecionada = null;
      } else {
        estadoLocal.celulaSelecionada = { x, y };
      }
      core.renderizarConteudoAba();
    });

    viewport.appendChild(superficie);
    container.appendChild(viewport);

    /* Preserva posição da câmera (e foca em token quando solicitado) */
    viewport.addEventListener('scroll', () => {
      estadoLocal.scrollLeft = viewport.scrollLeft;
      estadoLocal.scrollTop = viewport.scrollTop;
      if (viewport.clientWidth > 0) estadoLocal.viewportW = viewport.clientWidth;
      if (viewport.clientHeight > 0) estadoLocal.viewportH = viewport.clientHeight;
    }, { passive: true });

    window.requestAnimationFrame(() => {
      if (viewport.clientWidth > 0) estadoLocal.viewportW = viewport.clientWidth;
      if (viewport.clientHeight > 0) estadoLocal.viewportH = viewport.clientHeight;

      if (estadoLocal.focarTokenId) {
        const alvo = tokensVisiveis.find((t) => t.id === estadoLocal.focarTokenId);
        estadoLocal.focarTokenId = null;
        if (alvo) {
          const tamAlvo = resolverDadosVisuaisToken(alvo).tamanhoGrid || 1;
          const centroX = (alvo.x + tamAlvo / 2) * celPx;
          const centroY = (alvo.y + tamAlvo / 2) * celPx;
          viewport.scrollLeft = Math.max(0, centroX - viewport.clientWidth / 2);
          viewport.scrollTop = Math.max(0, centroY - viewport.clientHeight / 2);
          estadoLocal.scrollLeft = viewport.scrollLeft;
          estadoLocal.scrollTop = viewport.scrollTop;
          return;
        }
      }

      viewport.scrollLeft = estadoLocal.scrollLeft;
      viewport.scrollTop = estadoLocal.scrollTop;
    });

    const legenda = criarEl('div', 'tab-legenda');
    legenda.appendChild(criarEl('span', '', `Tokens: ${tokensVisiveis.length}`));
    legenda.appendChild(criarEl('span', '', '• Dourado: Maculados'));
    legenda.appendChild(criarEl('span', '', '• Rubi: Ameaças'));
    legenda.appendChild(criarEl('span', '', '• Azul: NPCs'));
    legenda.appendChild(criarEl('span', '', '• Toque num quadrado vazio + "+ Token" para escolher onde nasce'));
    if (estadoLocal.ultimaDistancia) {
      legenda.appendChild(criarEl('span', '', `• Último mov.: ${estadoLocal.ultimaDistancia}`));
    }
    container.appendChild(legenda);
  }

  /* Atualiza tokens do Códice automaticamente assim que o carregador JSON terminar */
  window.addEventListener('nova:codice-carregado', () => {
    const core = getCore();
    if (core && core.getCampanhaAtiva && core.getCampanhaAtiva()) {
      core.renderizarConteudoAba();
    }
  });

  window.NOVA_CAMP_TABULEIRO = {
    renderizar,
    posicionarToken
  };
})();
