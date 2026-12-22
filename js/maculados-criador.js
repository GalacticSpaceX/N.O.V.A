/* =========================================================
   N.O.V.A • COROA DE CINZAS — CRIADOR DE MACULADOS (4 ETAPAS)
   Arquivo: js/maculados-criador.js
   Depende de: js/menu-atalhos.js, dados/sistema-config.js,
               dados/temporadas.js, dados/origens.js,
               dados/classes/registro.js, js/maculados-lista.js
   ========================================================= */

(function () {
  'use strict';

  const ETAPAS = [
    { num: 1, titulo: 'Especificações' },
    { num: 2, titulo: 'Classe' },
    { num: 3, titulo: 'Origem' },
    { num: 4, titulo: 'Stats' }
  ];

  let els = {};
  let rascunho = criarRascunhoInicial();

  /* ---------- Estado Inicial ---------- */
  function getNomeJogadorPadrao() {
    const usuario = window.NOVA?.auth?.getUsuario?.();
    if (usuario && !usuario.isVisitante && usuario.nome) {
      return usuario.nome;
    }
    return 'Visitante';
  }

  function criarRascunhoInicial() {
    const statsPadrao = window.NOVA_SISTEMA
      ? window.NOVA_SISTEMA.criarStatsPadrao()
      : { VIG: 10, MEN: 10, FTD: 10, FOR: 10, DES: 10, INT: 10, FE: 10, ARC: 10 };

    return {
      etapa: 1,
      nome: '',
      jogador: getNomeJogadorPadrao(),
      objetivo: '',
      retrato: '',
      temporadaId: 'temp1',
      classeId: '',
      origemId: '',
      linhagemElemental: '',
      periciaLivreHumano: '',
      stats: statsPadrao
    };
  }

  /* ---------- Utilitários ---------- */
  function criarEl(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function obterClassesCustomHomebrew() {
    const lista = window.NOVA_HOMEBREW_DADOS?.listarPublicos?.(true) || [];
    return lista.filter((item) => item.categoria === 'classes');
  }

  function obterOrigensCustomHomebrew() {
    const lista = window.NOVA_HOMEBREW_DADOS?.listarPublicos?.(true) || [];
    return lista.filter((item) => item.categoria === 'origens');
  }

  function obterClasseSelecionada() {
    if (!rascunho.classeId) return null;
    return window.NOVA_CLASSES?.obterPorId(rascunho.classeId, obterClassesCustomHomebrew()) || null;
  }

  function obterOrigemSelecionada() {
    if (!rascunho.origemId) return null;
    return window.NOVA_ORIGENS?.obterPorId(rascunho.origemId, obterOrigensCustomHomebrew()) || null;
  }

  function etapaConcluida(num) {
    if (num === 1) return rascunho.nome.trim().length > 0;
    if (num === 2) return Boolean(rascunho.classeId);
    if (num === 3) {
      if (!rascunho.origemId) return false;
      const orig = obterOrigemSelecionada();
      if (orig?.exigeEscolhaLinhagem && !rascunho.linhagemElemental) return false;
      if ((orig?.periciasLivres || 0) > 0 && !rascunho.periciaLivreHumano) return false;
      return true;
    }
    if (num === 4) return Boolean(rascunho.classeId && rascunho.origemId);
    return false;
  }

  function aplicarStatsDaClasse(classe) {
    if (!classe || !classe.statsBase) return;
    rascunho.stats = window.NOVA_SISTEMA
      ? window.NOVA_SISTEMA.criarStatsPadrao(classe.statsBase)
      : { ...classe.statsBase };
  }

  /* ---------- Renderização da Barra de 4 Etapas ---------- */
  function renderizarAbasEtapas() {
    if (!els.navEtapas) return;
    els.navEtapas.textContent = '';

    ETAPAS.forEach((etapa) => {
      const btn = criarEl('button', 'etapa-btn');
      btn.type = 'button';

      const ativa = rascunho.etapa === etapa.num;
      const concluida = !ativa && etapaConcluida(etapa.num);

      if (ativa) btn.classList.add('ativa');
      if (concluida) btn.classList.add('concluida');

      const numEl = criarEl('span', 'etapa-num', concluida ? '✓' : String(etapa.num));
      const titEl = criarEl('span', '', etapa.titulo);

      btn.appendChild(numEl);
      btn.appendChild(titEl);
      btn.addEventListener('click', () => {
        rascunho.etapa = etapa.num;
        renderizarCriador();
      });

      els.navEtapas.appendChild(btn);
    });
  }

  /* ---------- ETAPA 1: Especificações + Retrato Próprio ---------- */
  function renderizarEtapa1() {
    const box = criarEl('div', 'criador-painel');

    const intro = criarEl('div', 'pilha-sm');
    intro.appendChild(criarEl('h3', '', '1. Especificações do Maculado'));
    intro.appendChild(
      criarEl(
        'p',
        'texto-suave',
        'Defina identidade, objetivo e o retrato que também servirá como Token nas Campanhas.'
      )
    );
    box.appendChild(intro);

    /* Editor de Retrato Próprio */
    const retratoBox = criarEl('div', 'retrato-editor');
    const preview = criarEl('div', 'retrato-preview');

    function atualizarPreviewRetrato() {
      preview.textContent = '';
      if (rascunho.retrato) {
        const img = document.createElement('img');
        img.src = rascunho.retrato;
        img.alt = rascunho.nome || 'Retrato do Maculado';
        img.addEventListener('error', () => {
          preview.textContent = (rascunho.nome.trim() || 'M').charAt(0).toUpperCase();
        }, { once: true });
        preview.appendChild(img);
      } else {
        preview.textContent = (rascunho.nome.trim() || 'M').charAt(0).toUpperCase();
      }
    }
    atualizarPreviewRetrato();

    const controles = criarEl('div', 'retrato-controles');
    const inputArquivo = criarEl('input', 'input-arquivo-oculto');
    inputArquivo.type = 'file';
    inputArquivo.accept = 'image/*';

    const linhaBotoes = criarEl('div', 'linha');
    const btnGaleria = criarEl('button', 'btn btn-contorno', 'Escolher da Galeria');
    btnGaleria.type = 'button';
    btnGaleria.addEventListener('click', () => inputArquivo.click());

    const btnRemoverFoto = criarEl('button', 'btn btn-fantasma', 'Remover');
    btnRemoverFoto.type = 'button';
    btnRemoverFoto.classList.toggle('oculto', !rascunho.retrato);
    btnRemoverFoto.addEventListener('click', () => {
      rascunho.retrato = '';
      inputUrl.value = '';
      btnRemoverFoto.classList.add('oculto');
      atualizarPreviewRetrato();
    });

    linhaBotoes.appendChild(btnGaleria);
    linhaBotoes.appendChild(btnRemoverFoto);

    const inputUrl = document.createElement('input');
    inputUrl.type = 'url';
    inputUrl.placeholder = 'Ou cole o link direto de uma imagem (opcional)';
    inputUrl.value = rascunho.retrato.startsWith('data:') ? '' : rascunho.retrato;
    inputUrl.addEventListener('change', () => {
      rascunho.retrato = inputUrl.value.trim();
      btnRemoverFoto.classList.toggle('oculto', !rascunho.retrato);
      atualizarPreviewRetrato();
    });

    inputArquivo.addEventListener('change', async () => {
      const arquivo = inputArquivo.files?.[0];
      if (!arquivo) return;
      btnGaleria.disabled = true;
      btnGaleria.textContent = 'Comprimindo...';
      try {
        const comprimida = await window.NOVA_MACULADOS.comprimirImagemArquivo(arquivo, 320, 0.78);
        rascunho.retrato = comprimida;
        inputUrl.value = '';
        btnRemoverFoto.classList.remove('oculto');
        atualizarPreviewRetrato();
        window.NOVA?.toast?.('Retrato carregado e otimizado.');
      } catch (erro) {
        window.NOVA?.toast?.(erro.message || 'Falha ao carregar imagem.');
      } finally {
        btnGaleria.disabled = false;
        btnGaleria.textContent = 'Escolher da Galeria';
        inputArquivo.value = '';
      }
    });

    controles.appendChild(inputArquivo);
    controles.appendChild(linhaBotoes);
    controles.appendChild(inputUrl);

    retratoBox.appendChild(preview);
    retratoBox.appendChild(controles);
    box.appendChild(retratoBox);

    /* Nome do Personagem */
    const grpNome = criarEl('div', 'campo-grupo');
    const lblNome = criarEl('label', '', 'Nome do Maculado *');
    lblNome.setAttribute('for', 'criador-nome');
    const inpNome = document.createElement('input');
    inpNome.id = 'criador-nome';
    inpNome.type = 'text';
    inpNome.maxLength = 60;
    inpNome.placeholder = 'Ex.: Aldric de Cinzas';
    inpNome.value = rascunho.nome;
    inpNome.addEventListener('input', () => {
      rascunho.nome = inpNome.value;
      if (!rascunho.retrato) atualizarPreviewRetrato();
      renderizarAbasEtapas();
    });
    grpNome.appendChild(lblNome);
    grpNome.appendChild(inpNome);
    box.appendChild(grpNome);

    /* Jogador */
    const grpJog = criarEl('div', 'campo-grupo');
    const lblJog = criarEl('label', '', 'Nome do Jogador');
    lblJog.setAttribute('for', 'criador-jogador');
    const inpJog = document.createElement('input');
    inpJog.id = 'criador-jogador';
    inpJog.type = 'text';
    inpJog.maxLength = 50;
    inpJog.placeholder = 'Seu nome na mesa';
    inpJog.value = rascunho.jogador;
    inpJog.addEventListener('input', () => {
      rascunho.jogador = inpJog.value;
    });
    grpJog.appendChild(lblJog);
    grpJog.appendChild(inpJog);
    box.appendChild(grpJog);

    /* Objetivo */
    const grpObj = criarEl('div', 'campo-grupo');
    const lblObj = criarEl('label', '', 'Objetivo do Personagem');
    lblObj.setAttribute('for', 'criador-objetivo');
    const txtObj = document.createElement('textarea');
    txtObj.id = 'criador-objetivo';
    txtObj.rows = 3;
    txtObj.maxLength = 280;
    txtObj.placeholder = 'O que move este Maculado nas Terras Intermédias?';
    txtObj.value = rascunho.objetivo;
    txtObj.addEventListener('input', () => {
      rascunho.objetivo = txtObj.value;
    });
    grpObj.appendChild(lblObj);
    grpObj.appendChild(txtObj);
    box.appendChild(grpObj);

    return box;
  }

  /* ---------- ETAPA 2: Classe (por Divisórias de Temporada) ---------- */
  function renderizarEtapa2() {
    const box = criarEl('div', 'criador-painel');

    const intro = criarEl('div', 'pilha-sm');
    intro.appendChild(criarEl('h3', '', '2. Classe por Temporada'));
    intro.appendChild(
      criarEl(
        'p',
        'texto-suave',
        'Escolha a temporada e a classe base. Os 8 atributos iniciais serão preenchidos automaticamente e poderão ser ajustados na Etapa 4.'
      )
    );
    box.appendChild(intro);

    /* Divisórias das 7 Temporadas */
    const temporadas = window.NOVA_TEMPORADAS?.listar?.() || [];
    const abasTemp = criarEl('div', 'temp-abas');
    temporadas.forEach((temp) => {
      const chip = criarEl('button', 'temp-chip', `${temp.numeroRomano} • ${temp.nome}`);
      chip.type = 'button';
      if (rascunho.temporadaId === temp.id) chip.classList.add('ativa');
      chip.addEventListener('click', () => {
        rascunho.temporadaId = temp.id;
        renderizarCriador();
      });
      abasTemp.appendChild(chip);
    });
    box.appendChild(abasTemp);

    /* Lista de Classes da Temporada Ativa */
    const classesExtras = obterClassesCustomHomebrew();
    const classes = window.NOVA_CLASSES?.listarPorTemporada?.(rascunho.temporadaId, classesExtras) || [];

    if (classes.length === 0) {
      const tempAtual = window.NOVA_TEMPORADAS?.obterPorId?.(rascunho.temporadaId);
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl(
          'p',
          '',
          `As classes exclusivas de "${tempAtual ? tempAtual.nome : 'esta temporada'}" serão adicionadas na Etapa 3 ou via Homebrew.`
        )
      );
      const btnVoltarTemp1 = criarEl('button', 'btn btn-contorno', 'Ver Classes da Temporada I');
      btnVoltarTemp1.type = 'button';
      btnVoltarTemp1.addEventListener('click', () => {
        rascunho.temporadaId = 'temp1';
        renderizarCriador();
      });
      vazio.appendChild(btnVoltarTemp1);
      box.appendChild(vazio);
      return box;
    }

    const grid = criarEl('div', 'opcoes-grid');
    classes.forEach((cls) => {
      const selecionada = rascunho.classeId === cls.id;
      const card = criarEl('button', `opcao-card${selecionada ? ' selecionada' : ''}`);
      card.type = 'button';

      const topo = criarEl('div', 'opcao-titulo-linha');
      topo.appendChild(criarEl('span', 'opcao-nome', cls.nome));
      topo.appendChild(
        criarEl(
          'span',
          `selo${selecionada ? ' selo-dourado' : ''}`,
          selecionada ? 'Selecionada' : (cls.recursos || []).join(' + ')
        )
      );
      card.appendChild(topo);

      if (cls.resumo) {
        card.appendChild(criarEl('p', 'texto-suave', cls.resumo));
      }

      /* Mini pílulas dos 8 Stats Base */
      if (cls.statsBase) {
        const statsWrap = criarEl('div', 'opcao-stats-mini');
        const attrs = window.NOVA_SISTEMA?.ATRIBUTOS || [];
        attrs.forEach((a) => {
          const val = cls.statsBase[a.id] ?? 10;
          const pilula = criarEl(
            'span',
            `stat-pilula${val >= 13 ? ' destaque' : ''}`,
            `${a.sigla} ${val}`
          );
          statsWrap.appendChild(pilula);
        });
        card.appendChild(statsWrap);
      }

      /* Preview curto de habilidades iniciais */
      if (Array.isArray(cls.habilidades) && cls.habilidades.length > 0) {
        const ul = criarEl('ul', 'opcao-lista-tracos');
        cls.habilidades.slice(0, 3).forEach((hab) => {
          const li = document.createElement('li');
          const strong = criarEl('strong', '', `${hab.nome}: `);
          li.appendChild(strong);
          li.appendChild(document.createTextNode(hab.custo || hab.tipoAcao || ''));
          ul.appendChild(li);
        });
        if (cls.habilidades.length > 3) {
          ul.appendChild(criarEl('li', '', `+ ${cls.habilidades.length - 3} habilidades no arsenal da classe`));
        }
        card.appendChild(ul);
      }

      card.addEventListener('click', () => {
        rascunho.classeId = cls.id;
        aplicarStatsDaClasse(cls);
        renderizarCriador();
      });

      grid.appendChild(card);
    });

    box.appendChild(grid);
    return box;
  }

  /* ---------- ETAPA 3: Origem / Raça ---------- */
  function renderizarEtapa3() {
    const box = criarEl('div', 'criador-painel');

    const intro = criarEl('div', 'pilha-sm');
    intro.appendChild(criarEl('h3', '', '3. Origem / Raça'));
    intro.appendChild(
      criarEl(
        'p',
        'texto-suave',
        'Humanos, Aristocratas e Pigmeus possuem aparência humana comum; apenas Elfos apresentam traços estéticos físicos próprios.'
      )
    );
    box.appendChild(intro);

    const origens = window.NOVA_ORIGENS?.listar?.(obterOrigensCustomHomebrew()) || [];
    const grid = criarEl('div', 'opcoes-grid');

    origens.forEach((orig) => {
      const selecionada = rascunho.origemId === orig.id;
      const card = criarEl('button', `opcao-card${selecionada ? ' selecionada' : ''}`);
      card.type = 'button';

      const topo = criarEl('div', 'opcao-titulo-linha');
      topo.appendChild(criarEl('span', 'opcao-nome', orig.nome));
      topo.appendChild(
        criarEl(
          'span',
          `selo${selecionada ? ' selo-dourado' : ''}`,
          selecionada ? 'Selecionada' : `${orig.movimentoBase || 9}m`
        )
      );
      card.appendChild(topo);

      if (orig.resumo) {
        card.appendChild(criarEl('p', 'texto-suave', orig.resumo));
      }

      if (Array.isArray(orig.habilidades) && orig.habilidades.length > 0) {
        const ul = criarEl('ul', 'opcao-lista-tracos');
        orig.habilidades.forEach((hab) => {
          const li = document.createElement('li');
          li.appendChild(criarEl('strong', '', `${hab.nome}: `));
          li.appendChild(document.createTextNode(hab.descricao || ''));
          ul.appendChild(li);
        });
        card.appendChild(ul);
      }

      card.addEventListener('click', () => {
        rascunho.origemId = orig.id;
        if (!orig.exigeEscolhaLinhagem) rascunho.linhagemElemental = '';
        if (!(orig.periciasLivres > 0)) rascunho.periciaLivreHumano = '';
        renderizarCriador();
      });

      grid.appendChild(card);
    });

    box.appendChild(grid);

    /* Subescolha: Linhagem Elemental do Aristocrata */
    const origemAtual = obterOrigemSelecionada();
    if (origemAtual?.exigeEscolhaLinhagem) {
      const sub = criarEl('div', 'subescolha-box');
      sub.appendChild(criarEl('h4', '', 'Herança de Casa — Escolha sua Linhagem Elemental *'));
      sub.appendChild(
        criarEl('p', 'texto-suave', 'Concede Resistência ao elemento e define sua Manifestação do Brasão.')
      );

      const chips = criarEl('div', 'chips-escolha');
      (origemAtual.opcoesLinhagem || []).forEach((lin) => {
        const btn = criarEl(
          'button',
          `chip-opcao${rascunho.linhagemElemental === lin.id ? ' ativo' : ''}`,
          lin.nome
        );
        btn.type = 'button';
        btn.addEventListener('click', () => {
          rascunho.linhagemElemental = lin.id;
          renderizarCriador();
        });
        chips.appendChild(btn);
      });
      sub.appendChild(chips);
      box.appendChild(sub);
    }

    /* Subescolha: Perícia Treinada Livre do Humano */
    if ((origemAtual?.periciasLivres || 0) > 0) {
      const sub = criarEl('div', 'subescolha-box');
      sub.appendChild(criarEl('h4', '', 'Versatilidade Humana — Escolha 1 Perícia Treinada *'));
      const sel = document.createElement('select');

      const optPadrao = document.createElement('option');
      optPadrao.value = '';
      optPadrao.textContent = 'Selecione uma perícia...';
      sel.appendChild(optPadrao);

      (window.NOVA_SISTEMA?.PERICIAS || []).forEach((per) => {
        const opt = document.createElement('option');
        opt.value = per.id;
        opt.textContent = `${per.nome} (${per.atributo === 'FE' ? 'FÉ' : per.atributo})`;
        if (rascunho.periciaLivreHumano === per.id) opt.selected = true;
        sel.appendChild(opt);
      });

      sel.addEventListener('change', () => {
        rascunho.periciaLivreHumano = sel.value;
        renderizarAbasEtapas();
      });

      sub.appendChild(sel);
      box.appendChild(sub);
    }

    return box;
  }

  /* ---------- ETAPA 4: Os 8 Stats + Cálculo Automático ---------- */
  function renderizarEtapa4() {
    const box = criarEl('div', 'criador-painel');
    const sistema = window.NOVA_SISTEMA;
    const classe = obterClasseSelecionada();

    const somaAtual = Object.values(rascunho.stats).reduce((acc, n) => acc + Number(n || 0), 0);

    const cab = criarEl('div', 'linha-espacada');
    const tit = criarEl('div', '');
    tit.appendChild(criarEl('h3', '', '4. Atributos (8 Stats)'));
    tit.appendChild(
      criarEl('p', 'texto-suave', `Total atual: ${somaAtual} pontos (base das classes: 80).`)
    );
    cab.appendChild(tit);

    if (classe?.statsBase) {
      const btnReset = criarEl('button', 'btn btn-fantasma', 'Restaurar Classe');
      btnReset.type = 'button';
      btnReset.addEventListener('click', () => {
        aplicarStatsDaClasse(classe);
        renderizarCriador();
        window.NOVA?.toast?.(`Atributos restaurados para a base de ${classe.nome}.`);
      });
      cab.appendChild(btnReset);
    }
    box.appendChild(cab);

    /* Resumo Automático de PV / PM / EST e Secundários */
    const recursos = sistema.calcularRecursos(rascunho.stats, {}, rascunho.origemId);

    const gridRec = criarEl('div', 'resumo-recursos');
    [
      { cls: 'pv', rotulo: 'Vida (PV)', valor: recursos.pvMax },
      { cls: 'pm', rotulo: 'Mana (PM)', valor: recursos.pmMax },
      { cls: 'est', rotulo: 'Estamina', valor: recursos.estMax }
    ].forEach((r) => {
      const item = criarEl('div', `recurso-box ${r.cls}`);
      item.appendChild(criarEl('span', 'recurso-rotulo', r.rotulo));
      item.appendChild(criarEl('span', 'recurso-valor', String(r.valor)));
      gridRec.appendChild(item);
    });
    box.appendChild(gridRec);

    const selosSec = criarEl('div', 'linha');
    selosSec.appendChild(criarEl('span', 'selo selo-dourado', `Defesa Base: ${recursos.defesa}`));
    selosSec.appendChild(
      criarEl('span', 'selo', `Movimento: ${recursos.movimentoMetros}m (${recursos.movimentoQuadrados} quad.)`)
    );
    selosSec.appendChild(criarEl('span', 'selo', `Carga Máx.: ${recursos.cargaMax}`));
    box.appendChild(selosSec);

    /* Linhas Editáveis dos 8 Atributos */
    const listaStats = criarEl('div', 'stats-editor-grid');
    sistema.ATRIBUTOS.forEach((attr) => {
      const valor = rascunho.stats[attr.id] ?? 10;
      const teste = sistema.calcularTesteStat(valor);
      const dano = sistema.calcularEscalaDano(valor);

      const linha = criarEl('div', 'stat-linha');

      const info = criarEl('div', 'stat-info');
      const nomeLinha = criarEl('div', 'stat-nome-linha');
      nomeLinha.appendChild(criarEl('span', 'stat-sigla', attr.sigla));
      nomeLinha.appendChild(criarEl('span', 'stat-nome', attr.nome));
      info.appendChild(nomeLinha);
      info.appendChild(
        criarEl('div', 'stat-escala', `Teste: ${teste.formula} • Dano/Poder: ${dano.formula}`)
      );

      const controles = criarEl('div', 'stat-controles');
      const btnMenos = criarEl('button', 'stat-btn', '−');
      btnMenos.type = 'button';
      btnMenos.setAttribute('aria-label', `Diminuir ${attr.nome}`);
      btnMenos.addEventListener('click', () => {
        rascunho.stats[attr.id] = Math.max(1, valor - 1);
        renderizarCriador();
      });

      const valEl = criarEl('span', 'stat-valor', String(valor));

      const btnMais = criarEl('button', 'stat-btn', '+');
      btnMais.type = 'button';
      btnMais.setAttribute('aria-label', `Aumentar ${attr.nome}`);
      btnMais.addEventListener('click', () => {
        rascunho.stats[attr.id] = Math.min(99, valor + 1);
        renderizarCriador();
      });

      controles.appendChild(btnMenos);
      controles.appendChild(valEl);
      controles.appendChild(btnMais);

      linha.appendChild(info);
      linha.appendChild(controles);
      listaStats.appendChild(linha);
    });
    box.appendChild(listaStats);

    return box;
  }

  /* ---------- Renderização Geral do Criador ---------- */
  function renderizarCriador() {
    if (!els.corpo) return;

    renderizarAbasEtapas();
    els.corpo.textContent = '';

    if (rascunho.etapa === 1) els.corpo.appendChild(renderizarEtapa1());
    else if (rascunho.etapa === 2) els.corpo.appendChild(renderizarEtapa2());
    else if (rascunho.etapa === 3) els.corpo.appendChild(renderizarEtapa3());
    else els.corpo.appendChild(renderizarEtapa4());

    /* Botões de rodapé */
    if (els.btnAnterior) {
      els.btnAnterior.disabled = rascunho.etapa <= 1;
    }
    if (els.btnProximo) {
      els.btnProximo.classList.toggle('oculto', rascunho.etapa >= 4);
    }
    if (els.btnFinalizar) {
      els.btnFinalizar.classList.toggle('oculto', rascunho.etapa < 4);
    }
  }

  /* ---------- Finalização e Salvamento ---------- */
  function montarPericiasIniciais(origem) {
    const mapa = {};
    (origem?.periciasTreinadas || []).forEach((perId) => {
      mapa[perId] = { treino: 'treinado', outros: 0 };
    });
    if (rascunho.periciaLivreHumano) {
      mapa[rascunho.periciaLivreHumano] = { treino: 'treinado', outros: 0 };
    }
    return mapa;
  }

  function montarHabilidadesIniciais(origem, classe) {
    const lista = [];

    (origem?.habilidades || []).forEach((hab) => {
      lista.push({
        id: hab.id || window.NOVA_MACULADOS.gerarId('hab'),
        nome: hab.nome,
        fonte: 'origem',
        tipoAcao: hab.tipoAcao || 'passiva',
        custo: hab.custo || 'Passiva',
        escalaDano: Boolean(hab.escalaDano),
        atributoEscala: hab.atributoEscala || '',
        descricao: hab.descricao || ''
      });
    });

    (classe?.habilidades || []).forEach((hab) => {
      lista.push({
        id: hab.id || window.NOVA_MACULADOS.gerarId('hab'),
        nome: hab.nome,
        fonte: 'classe',
        nivel: hab.nivel || 1,
        tipoAcao: hab.tipoAcao || 'acao',
        custo: hab.custo || '',
        escalaDano: Boolean(hab.escalaDano),
        atributoEscala: hab.atributoEscala || '',
        descricao: hab.descricao || ''
      });
    });

    return lista;
  }

  function finalizarCriacao() {
    if (!rascunho.nome.trim()) {
      rascunho.etapa = 1;
      renderizarCriador();
      window.NOVA?.toast?.('Informe o nome do Maculado na Etapa 1.');
      return;
    }

    const classe = obterClasseSelecionada();
    if (!classe) {
      rascunho.etapa = 2;
      renderizarCriador();
      window.NOVA?.toast?.('Escolha uma Classe na Etapa 2.');
      return;
    }

    const origem = obterOrigemSelecionada();
    if (!origem) {
      rascunho.etapa = 3;
      renderizarCriador();
      window.NOVA?.toast?.('Escolha uma Origem na Etapa 3.');
      return;
    }

    if (origem.exigeEscolhaLinhagem && !rascunho.linhagemElemental) {
      rascunho.etapa = 3;
      renderizarCriador();
      window.NOVA?.toast?.('Escolha a Linhagem Elemental do Aristocrata.');
      return;
    }

    if ((origem.periciasLivres || 0) > 0 && !rascunho.periciaLivreHumano) {
      rascunho.etapa = 3;
      renderizarCriador();
      window.NOVA?.toast?.('Escolha a perícia treinada da Versatilidade Humana.');
      return;
    }

    const linhagemObj = rascunho.linhagemElemental
      ? window.NOVA_ORIGENS?.obterLinhagem?.(rascunho.linhagemElemental)
      : null;

    const salvo = window.NOVA_MACULADOS.salvar({
      nome: rascunho.nome.trim(),
      jogador: rascunho.jogador.trim() || getNomeJogadorPadrao(),
      objetivo: rascunho.objetivo.trim(),
      temporadaId: rascunho.temporadaId,
      classeId: classe.id,
      classeNome: classe.nome,
      origemId: origem.id,
      origemNome: origem.nome,
      linhagemElemental: linhagemObj ? linhagemObj.nome : '',
      periciaLivreHumano: rascunho.periciaLivreHumano,
      retrato: rascunho.retrato,
      stats: { ...rascunho.stats },
      proficiencias: (origem.proficiencias || []).join(', '),
      resistencias: linhagemObj ? `Resistência a ${linhagemObj.nome}` : '',
      pericias: montarPericiasIniciais(origem),
      habilidades: montarHabilidadesIniciais(origem, classe)
    });

    if (!salvo) return;

    window.NOVA?.toast?.(`Maculado "${salvo.nome}" criado com sucesso!`);
    rascunho = criarRascunhoInicial();
    window.NOVA_MACULADOS_UI?.mostrarLista?.();
  }

  /* ---------- Inicialização ---------- */
  function iniciarCriador() {
    const corpo = document.getElementById('criador-corpo');
    if (!corpo) return;

    els = {
      navEtapas: document.getElementById('criador-etapas-nav'),
      corpo,
      btnVoltarLista: document.getElementById('btn-criador-voltar-lista'),
      btnAnterior: document.getElementById('btn-criador-anterior'),
      btnProximo: document.getElementById('btn-criador-proximo'),
      btnFinalizar: document.getElementById('btn-criador-finalizar')
    };

    if (els.btnVoltarLista) {
      els.btnVoltarLista.addEventListener('click', () => {
        window.NOVA_MACULADOS_UI?.mostrarLista?.();
      });
    }

    if (els.btnAnterior) {
      els.btnAnterior.addEventListener('click', () => {
        if (rascunho.etapa > 1) {
          rascunho.etapa -= 1;
          renderizarCriador();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    if (els.btnProximo) {
      els.btnProximo.addEventListener('click', () => {
        if (rascunho.etapa < 4) {
          rascunho.etapa += 1;
          renderizarCriador();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    if (els.btnFinalizar) {
      els.btnFinalizar.addEventListener('click', finalizarCriacao);
    }

    window.addEventListener('nova:abrir-criador-maculado', () => {
      rascunho = criarRascunhoInicial();
      renderizarCriador();
    });

    renderizarCriador();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarCriador);
  } else {
    iniciarCriador();
  }
})();
