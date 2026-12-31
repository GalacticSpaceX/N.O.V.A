/* =========================================================
   N.O.V.A • COROA DE CINZAS — CRIADOR DE MACULADOS (4 ETAPAS v5.0)
   Arquivo: js/maculados-criador.js
   Depende de: js/menu-atalhos.js, dados/sistema-config.js,
               dados/temporadas.js, dados/origens.js,
               dados/acoes-universais.js, dados/classes/registro.js,
               js/maculados-lista.js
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
      pigmeuTracoId: '',
      pigmeuStatBonusLivre: '',
      magiaCajado: '',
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

  function fmtNum(valor) {
    if (window.NOVA_SISTEMA?.formatarNumero) {
      return window.NOVA_SISTEMA.formatarNumero(valor);
    }
    return Math.floor(Number(valor) || 0).toLocaleString('pt-BR');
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

  function obterEspecializacoesParaCard(cls) {
    if (!cls) return null;

    if (cls.versao === '5.0' && Array.isArray(cls.especializacoes) && cls.especializacoes.length > 0) {
      return {
        nivelRequerido: cls.nivelEspecializacao
          || window.NOVA_CLASSES?.obterNivelEspecializacao?.(cls.id)
          || 15,
        opcoes: cls.especializacoes
      };
    }

    const doSistema = window.NOVA_SISTEMA?.obterEspecializacoesClasse?.(cls.id);
    if (doSistema && Array.isArray(doSistema.opcoes) && doSistema.opcoes.length > 0) {
      return doSistema;
    }

    if (Array.isArray(cls.especializacoes) && cls.especializacoes.length > 0) {
      const nivelReq = cls.nivelEspecializacao
        || cls.especializacoes[0].nivelRequerido
        || cls.especializacoes[0].nivelMinimo
        || window.NOVA_CLASSES?.obterNivelEspecializacao?.(cls.id)
        || 15;
      return {
        nivelRequerido: nivelReq,
        opcoes: cls.especializacoes
      };
    }

    return null;
  }

  function etapaConcluida(num) {
    if (num === 1) return rascunho.nome.trim().length > 0;
    if (num === 2) return Boolean(rascunho.classeId);
    if (num === 3) {
      if (!rascunho.origemId) return false;
      const orig = obterOrigemSelecionada();
      if (orig?.exigeEscolhaLinhagem && !rascunho.linhagemElemental) return false;
      if ((orig?.periciasLivres || 0) > 0 && !rascunho.periciaLivreHumano) return false;
      if (orig?.exigeEscolhaTraco && (!rascunho.pigmeuTracoId || !rascunho.pigmeuStatBonusLivre)) return false;
      return true;
    }
    if (num === 4) return Boolean(rascunho.classeId && rascunho.origemId);
    return false;
  }

  function aplicarStatsDaClasse(classe) {
    if (!classe) return;
    const statsFonte = classe.statsBase
      || window.NOVA_CLASSES?.obterStatsBaseOficiais?.(classe.id);
    if (!statsFonte) return;

    rascunho.stats = window.NOVA_SISTEMA
      ? window.NOVA_SISTEMA.criarStatsPadrao(statsFonte)
      : { ...statsFonte };
  }

  function calcularStatsComTracoRascunho() {
    const base = { ...rascunho.stats };
    const bonus = { VIG: 0, MEN: 0, FTD: 0, FOR: 0, DES: 0, INT: 0, FE: 0, ARC: 0 };

    if (
      rascunho.origemId === 'pigmeu' &&
      rascunho.pigmeuTracoId &&
      window.NOVA_ORIGENS?.calcularBonusTracoPigmeu
    ) {
      const calc = window.NOVA_ORIGENS.calcularBonusTracoPigmeu(
        base,
        rascunho.pigmeuTracoId,
        rascunho.pigmeuStatBonusLivre
      );
      Object.keys(bonus).forEach((k) => {
        bonus[k] = Number(calc[k] || 0);
      });
    }

    const efetivos = {};
    Object.keys(base).forEach((k) => {
      efetivos[k] = Number(base[k] || 10) + Number(bonus[k] || 0);
    });

    return { base, bonus, efetivos };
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

  /* ---------- ETAPA 2: Classe (8 Classes Base + Prévia de Especializações v5.0) ---------- */
  function renderizarEtapa2() {
    const box = criarEl('div', 'criador-painel');
    const sis = window.NOVA_SISTEMA;

    const intro = criarEl('div', 'pilha-sm');
    intro.appendChild(criarEl('h3', '', '2. Classe por Temporada'));
    intro.appendChild(
      criarEl(
        'p',
        'texto-suave',
        'Escolha a temporada e uma das classes base. Os 8 atributos iniciais da classe são fixos na criação e só aumentam por nível ou por equipamentos/relíquias equipados.'
      )
    );
    box.appendChild(intro);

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

    const classesExtras = obterClassesCustomHomebrew();
    const classes = window.NOVA_CLASSES?.listarPorTemporada?.(rascunho.temporadaId, classesExtras) || [];

    if (classes.length === 0) {
      const tempAtual = window.NOVA_TEMPORADAS?.obterPorId?.(rascunho.temporadaId);
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl(
          'p',
          '',
          `As classes exclusivas de "${tempAtual ? tempAtual.nome : 'esta temporada'}" serão adicionadas em expansões futuras ou via Homebrew.`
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

      const seloTexto = selecionada
        ? 'Selecionada'
        : ((cls.recursos && cls.recursos.length > 0 ? cls.recursos : cls.atributosChave) || []).join(' + ');

      const topo = criarEl('div', 'opcao-titulo-linha');
      topo.appendChild(criarEl('span', 'opcao-nome', cls.nome));
      topo.appendChild(
        criarEl('span', `selo${selecionada ? ' selo-dourado' : ''}`, seloTexto || 'Base')
      );
      card.appendChild(topo);

      const resumoCls = cls.resumo || cls.descricao || '';
      if (resumoCls) {
        card.appendChild(criarEl('p', 'texto-suave', resumoCls));
      }

      if (cls.statsBase) {
        const statsWrap = criarEl('div', 'opcao-stats-mini');
        const attrs = sis?.ATRIBUTOS || [];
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

      const espGrupo = obterEspecializacoesParaCard(cls);
      if (espGrupo && Array.isArray(espGrupo.opcoes) && espGrupo.opcoes.length > 0) {
        const especLinha = criarEl('div', 'opcao-espec-previa');
        especLinha.appendChild(
          criarEl('span', 'opcao-espec-rotulo', `Especializações (Nív. ${espGrupo.nivelRequerido}):`)
        );
        especLinha.appendChild(
          criarEl('span', 'opcao-espec-nomes', espGrupo.opcoes.map((o) => o.nome).join(' • '))
        );
        card.appendChild(especLinha);
      }

      if (Array.isArray(cls.habilidades) && cls.habilidades.length > 0) {
        const ul = criarEl('ul', 'opcao-lista-tracos');
        cls.habilidades.slice(0, 3).forEach((hab) => {
          const li = document.createElement('li');
          const niv = hab.nivel ?? hab.nivelDesbloqueio ?? 1;
          const strong = criarEl('strong', '', `${hab.nome}: `);
          li.appendChild(strong);
          const prefixoNiv = niv > 1 ? `Nív. ${niv} • ` : '';
          li.appendChild(document.createTextNode(`${prefixoNiv}${hab.custo || hab.tipoAcao || ''}`));
          ul.appendChild(li);
        });
        if (cls.habilidades.length > 3) {
          ul.appendChild(criarEl('li', '', `+ ${cls.habilidades.length - 3} habilidades no arsenal da classe`));
        }
        card.appendChild(ul);
      }

      card.addEventListener('click', () => {
        const mudouClasse = rascunho.classeId !== cls.id;
        rascunho.classeId = cls.id;
        if (mudouClasse && cls.id !== 'mago') {
          rascunho.magiaCajado = '';
        }
        aplicarStatsDaClasse(cls);
        renderizarCriador();
      });

      grid.appendChild(card);
    });

    box.appendChild(grid);

    /* Painel Detalhado da Classe Selecionada (Especializações + Mecânica) */
    const classeSel = obterClasseSelecionada();
    if (classeSel) {
      const espGrupoSel = obterEspecializacoesParaCard(classeSel);
      const conjInfo = sis?.obterInfoConjuracao?.(classeSel.id, 1, classeSel.statsBase || rascunho.stats);
      const temExtra =
        Boolean(espGrupoSel) ||
        Boolean(conjInfo) ||
        classeSel.id === 'mago' ||
        classeSel.id === 'druida' ||
        classeSel.id === 'sacerdote' ||
        classeSel.id === 'feiticeiro';

      if (temExtra) {
        const detBox = criarEl('div', 'subescolha-box classe-detalhe-box');
        const detTopo = criarEl('div', 'opcao-titulo-linha');
        detTopo.appendChild(criarEl('h4', '', `Progressão & Mecânicas — ${classeSel.nome}`));

        const selosClasse = criarEl('div', 'chips-escolha');
        if (conjInfo) {
          selosClasse.appendChild(criarEl('span', 'selo selo-dourado', `${conjInfo.tipo}: ${conjInfo.limiteTexto}`));
          if (conjInfo.bonusChromaPct > 0) {
            selosClasse.appendChild(criarEl('span', 'selo selo-dourado', `+${conjInfo.bonusChromaPct}% Chroma`));
          }
        }
        if (classeSel.id === 'sacerdote') {
          selosClasse.appendChild(criarEl('span', 'selo selo-dourado', 'Fragmentos de Graça: 3/3'));
        }
        if (classeSel.id === 'druida') {
          selosClasse.appendChild(criarEl('span', 'selo selo-dourado', 'Cinzas Equipadas'));
        }
        detTopo.appendChild(selosClasse);
        detBox.appendChild(detTopo);

        if (classeSel.id === 'sacerdote') {
          detBox.appendChild(
            criarEl(
              'p',
              'texto-suave',
              'Inicia com 3 Fragmentos de Graça (recarregam ao descansar numa Graça Menor): gaste 1 para reduzir −1 turno de Oração ou somar +1d20 de poder.'
            )
          );
        } else if (classeSel.id === 'feiticeiro') {
          const pct = sis?.calcularBonusChromaFeiticeiro?.('feiticeiro', (classeSel.statsBase?.ARC ?? 10)) || 0;
          detBox.appendChild(
            criarEl(
              'p',
              'texto-suave',
              `Passiva de Feiticeiro: recebe +${pct}% de Chroma extra em recompensas (+1% a cada 10 ARC), acelerando a subida de nível.`
            )
          );
        } else if (classeSel.id === 'druida') {
          detBox.appendChild(
            criarEl(
              'p',
              'texto-suave',
              'O Druida canaliza espíritos e forças naturais. A aba Habilidades da ficha traz um gestor dedicado para as suas Cinzas Equipadas.'
            )
          );
        } else if (classeSel.id === 'mago') {
          const grpCajado = criarEl('div', 'campo-grupo');
          const lblCajado = criarEl('label', '', 'Magia do Cajado (Opcional — pode editar depois na ficha)');
          lblCajado.setAttribute('for', 'criador-magia-cajado');
          const inpCajado = document.createElement('input');
          inpCajado.id = 'criador-magia-cajado';
          inpCajado.type = 'text';
          inpCajado.maxLength = 90;
          inpCajado.placeholder = 'Ex.: Seta Arcana, Lança de Geada...';
          inpCajado.value = rascunho.magiaCajado || '';
          inpCajado.addEventListener('input', () => {
            rascunho.magiaCajado = inpCajado.value;
          });
          grpCajado.appendChild(lblCajado);
          grpCajado.appendChild(inpCajado);
          detBox.appendChild(grpCajado);
        }

        if (espGrupoSel && Array.isArray(espGrupoSel.opcoes) && espGrupoSel.opcoes.length > 0) {
          detBox.appendChild(
            criarEl(
              'p',
              'texto-suave',
              `Caminhos de Especialização desbloqueados no Nível ${espGrupoSel.nivelRequerido} (escolha definitiva feita na ficha):`
            )
          );

          const espGrid = criarEl('div', 'espec-previa-grid');
          espGrupoSel.opcoes.forEach((op) => {
            const cardEsp = criarEl('div', 'espec-previa-card');
            const topoEsp = criarEl('div', 'opcao-titulo-linha');
            topoEsp.appendChild(criarEl('strong', 'espec-previa-nome', op.nome));
            if (op.eixo) {
              topoEsp.appendChild(criarEl('span', 'selo selo-dourado', op.eixo));
            }
            cardEsp.appendChild(topoEsp);

            if (op.bonusResumo) {
              cardEsp.appendChild(criarEl('div', 'espec-previa-bonus', op.bonusResumo));
            }
            if (op.passivaNome || op.passivaDescricao || op.resumo) {
              const pDesc = criarEl('p', 'texto-suave');
              if (op.passivaNome) {
                pDesc.appendChild(criarEl('strong', '', `${op.passivaNome}: `));
              }
              pDesc.appendChild(document.createTextNode(op.passivaDescricao || op.resumo || ''));
              cardEsp.appendChild(pDesc);
            }
            espGrid.appendChild(cardEsp);
          });
          detBox.appendChild(espGrid);
        }

        box.appendChild(detBox);
      }
    }

    return box;
  }

  /* ---------- ETAPA 3: Origem / Raça (v4.3 / v4.4) ---------- */
  function renderizarEtapa3() {
    const box = criarEl('div', 'criador-painel');

    const intro = criarEl('div', 'pilha-sm');
    intro.appendChild(criarEl('h3', '', '3. Origem / Raça'));
    intro.appendChild(
      criarEl(
        'p',
        'texto-suave',
        'Elfos possuem traços élficos próprios; Aristocratas têm pele pálida e olhos claros; Pigmeus medem entre 1,80m e 2,10m; Humanos possuem aparência comum.'
      )
    );
    box.appendChild(intro);

    const origens = window.NOVA_ORIGENS?.listar?.(obterOrigensCustomHomebrew()) || [];
    const grid = criarEl('div', 'opcoes-grid');

    origens.forEach((orig) => {
      const selecionada = rascunho.origemId === orig.id;
      const eco = orig.economiaBase || { acoes: 1, acoesBonus: 1, reacoes: 1 };
      const card = criarEl('button', `opcao-card${selecionada ? ' selecionada' : ''}`);
      card.type = 'button';

      const topo = criarEl('div', 'opcao-titulo-linha');
      topo.appendChild(criarEl('span', 'opcao-nome', orig.nome));
      topo.appendChild(
        criarEl(
          'span',
          `selo${selecionada ? ' selo-dourado' : ''}`,
          selecionada
            ? 'Selecionada'
            : `${eco.acoes}A • ${eco.acoesBonus}B • ${orig.movimentoBase || 9}m`
        )
      );
      card.appendChild(topo);

      if (orig.aparencia) {
        card.appendChild(criarEl('p', 'texto-suave', `Aparência: ${orig.aparencia}`));
      }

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
        if (!orig.exigeEscolhaTraco) {
          rascunho.pigmeuTracoId = '';
          rascunho.pigmeuStatBonusLivre = '';
        }
        renderizarCriador();
      });

      grid.appendChild(card);
    });

    box.appendChild(grid);

    const origemAtual = obterOrigemSelecionada();

    /* Sub-info: Elfo (Graça da Linhagem em 3 Níveis) */
    if (origemAtual?.id === 'elfo') {
      const sub = criarEl('div', 'subescolha-box');
      sub.appendChild(criarEl('h4', '', 'Graça da Linhagem (Fé • Evolução em 3 Níveis)'));
      sub.appendChild(
        criarEl(
          'p',
          'texto-suave',
          'Todo Elfo inicia no Nível 1 (1 uso por descanso) e evolui na ficha durante a campanha até o Nível 3 (3 usos por descanso).'
        )
      );
      const ul = criarEl('ul', 'opcao-lista-tracos');
      (window.NOVA_ORIGENS?.ELFO_GRACA_NIVEIS || []).forEach((nv) => {
        const li = document.createElement('li');
        li.appendChild(criarEl('strong', '', `Nível ${nv.nivel} (${nv.usosPorDescanso}x): `));
        li.appendChild(document.createTextNode(`${nv.alcance} — ${nv.resumo}`));
        ul.appendChild(li);
      });
      sub.appendChild(ul);
      box.appendChild(sub);
    }

    /* Subescolha: Linhagem Elemental do Aristocrata + Prévia da Árvore */
    if (origemAtual?.exigeEscolhaLinhagem) {
      const sub = criarEl('div', 'subescolha-box');
      sub.appendChild(criarEl('h4', '', 'Herança de Casa — Escolha sua Linhagem Elemental *'));
      sub.appendChild(
        criarEl(
          'p',
          'texto-suave',
          'Define sua Resistência, Manifestação do Brasão e a Árvore de 5 Habilidades disponível na Ascensão da Casa (a cada 20 níveis).'
        )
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

      const linSel = window.NOVA_ORIGENS?.obterLinhagem?.(rascunho.linhagemElemental);
      if (linSel && Array.isArray(linSel.habilidades)) {
        sub.appendChild(
          criarEl('p', 'texto-suave', `Árvore da Casa (${linSel.nome}) — 5 habilidades desbloqueáveis a cada 20 níveis:`)
        );
        const ul = criarEl('ul', 'opcao-lista-tracos');
        linSel.habilidades.forEach((h) => {
          const li = document.createElement('li');
          li.appendChild(criarEl('strong', '', `${h.nome} (${h.custo}): `));
          li.appendChild(document.createTextNode(h.descricao));
          ul.appendChild(li);
        });
        sub.appendChild(ul);
      }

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

    /* Subescolha: Traço de Atributo do Pigmeu (+15% Principal / +5% Livre) */
    if (origemAtual?.exigeEscolhaTraco) {
      const sub = criarEl('div', 'subescolha-box pilha-sm');
      sub.appendChild(criarEl('h4', '', 'Traço de Atributo (Pigmeu) — +15% Principal e +5% Livre *'));
      sub.appendChild(
        criarEl(
          'p',
          'texto-suave',
          'Escolha o Traço de destaque (+15% no atributo do Traço) e outro atributo para o bônus fixo de +5% (mín. +1).'
        )
      );

      const chips = criarEl('div', 'chips-escolha');
      (origemAtual.opcoesTraco || []).forEach((traco) => {
        const sigla = traco.atributoPrincipal === 'FE' ? 'FÉ' : traco.atributoPrincipal;
        const btn = criarEl(
          'button',
          `chip-opcao${rascunho.pigmeuTracoId === traco.id ? ' ativo' : ''}`,
          `${traco.nome} (${sigla})`
        );
        btn.type = 'button';
        btn.addEventListener('click', () => {
          rascunho.pigmeuTracoId = traco.id;
          if (rascunho.pigmeuStatBonusLivre === traco.atributoPrincipal) {
            rascunho.pigmeuStatBonusLivre = '';
          }
          renderizarCriador();
        });
        chips.appendChild(btn);
      });
      sub.appendChild(chips);

      const tracoSel = window.NOVA_ORIGENS?.obterTracoPigmeu?.(rascunho.pigmeuTracoId);
      if (tracoSel) {
        const siglaPrinc = tracoSel.atributoPrincipal === 'FE' ? 'FÉ' : tracoSel.atributoPrincipal;
        sub.appendChild(
          criarEl(
            'p',
            'texto-suave',
            `${tracoSel.nome}: +15% em ${siglaPrinc} + 5% em atributo livre. Efeito extra: ${tracoSel.efeitoExtra}`
          )
        );
      }

      const grpLivre = criarEl('div', 'campo-grupo');
      const lblLivre = criarEl('label', '', 'Atributo para o bônus fixo de +5% *');
      const selLivre = document.createElement('select');

      const opt0 = document.createElement('option');
      opt0.value = '';
      opt0.textContent = 'Selecione o atributo do bônus de +5%...';
      selLivre.appendChild(opt0);

      (window.NOVA_SISTEMA?.ATRIBUTOS || []).forEach((attr) => {
        if (tracoSel && tracoSel.atributoPrincipal === attr.id) return;
        const opt = document.createElement('option');
        opt.value = attr.id;
        opt.textContent = `${attr.sigla} — ${attr.nome}`;
        if (rascunho.pigmeuStatBonusLivre === attr.id) opt.selected = true;
        selLivre.appendChild(opt);
      });

      selLivre.addEventListener('change', () => {
        rascunho.pigmeuStatBonusLivre = selLivre.value;
        renderizarAbasEtapas();
      });

      grpLivre.appendChild(lblLivre);
      grpLivre.appendChild(selLivre);
      sub.appendChild(grpLivre);

      box.appendChild(sub);
    }

    return box;
  }

  /* ---------- ETAPA 4: Os 8 Stats FIXOS da Classe (SOMENTE LEITURA v5.0) ---------- */
  function renderizarEtapa4() {
    const box = criarEl('div', 'criador-painel');
    const sistema = window.NOVA_SISTEMA;
    const classe = obterClasseSelecionada();

    if (!classe) {
      const aviso = criarEl('div', 'estado-vazio pilha-sm');
      aviso.appendChild(criarEl('h3', '', '4. Atributos (8 Stats)'));
      aviso.appendChild(
        criarEl(
          'p',
          'texto-suave',
          'Escolha uma Classe na Etapa 2 para carregar os 8 atributos iniciais fixos. A edição livre de stats é bloqueada na criação.'
        )
      );
      const btnIrEtapa2 = criarEl('button', 'btn btn-dourado', 'Escolher Classe (Etapa 2)');
      btnIrEtapa2.type = 'button';
      btnIrEtapa2.addEventListener('click', () => {
        rascunho.etapa = 2;
        renderizarCriador();
      });
      aviso.appendChild(btnIrEtapa2);
      box.appendChild(aviso);
      return box;
    }

    /* Garante sincronização estrita com a base oficial da classe */
    aplicarStatsDaClasse(classe);

    const { base, bonus, efetivos } = calcularStatsComTracoRascunho();
    const somaAtual = Object.values(base).reduce((acc, n) => acc + Number(n || 0), 0);

    const cab = criarEl('div', 'linha-espacada');
    const tit = criarEl('div', '');
    tit.appendChild(criarEl('h3', '', '4. Atributos (8 Stats)'));
    tit.appendChild(
      criarEl(
        'p',
        'texto-suave',
        `Total base fixo: ${somaAtual} pontos (${classe.nome}). Aumentos apenas ao Subir de Nível ou via equipamentos, relíquias e modificações equipadas.`
      )
    );
    cab.appendChild(tit);
    cab.appendChild(criarEl('span', 'selo selo-dourado', 'Base Fixa • Bloqueada'));
    box.appendChild(cab);

    /* Resumo Automático de PV / PM / EST e Economia de Turno */
    const recursos = sistema.calcularRecursos(efetivos, {}, rascunho.origemId);
    const eco = window.NOVA_ACOES
      ? window.NOVA_ACOES.calcularEconomiaTurno({ origemId: rascunho.origemId })
      : { acoes: rascunho.origemId === 'pigmeu' ? 2 : 1, acoesBonus: rascunho.origemId === 'aristocrata' ? 2 : 1, reacoes: 1 };
    const conjInfo = sistema.obterInfoConjuracao?.(classe.id, 1, efetivos) || null;
    const custoNv2 = sistema.calcularCustoNivel?.(1) || 500;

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
      criarEl('span', 'selo selo-dourado', `Turno: ${eco.acoes}A • ${eco.acoesBonus}B • ${eco.reacoes}R`)
    );
    selosSec.appendChild(
      criarEl('span', 'selo', `Movimento: ${recursos.movimentoMetros}m (${recursos.movimentoQuadrados} quad.)`)
    );
    selosSec.appendChild(criarEl('span', 'selo', `Carga Máx.: ${recursos.cargaMax}`));
    selosSec.appendChild(criarEl('span', 'selo', `Nív. 2: ${fmtNum(custoNv2)} Chroma`));

    if (conjInfo) {
      selosSec.appendChild(criarEl('span', 'selo selo-dourado', `${conjInfo.tipo}: ${conjInfo.limiteTexto}`));
      if (conjInfo.bonusChromaPct > 0) {
        selosSec.appendChild(criarEl('span', 'selo selo-dourado', `+${conjInfo.bonusChromaPct}% Chroma`));
      }
    }
    if (classe.id === 'sacerdote') {
      selosSec.appendChild(criarEl('span', 'selo selo-dourado', 'Fragmentos de Graça: 3/3'));
    }
    box.appendChild(selosSec);

    /* Linhas Somente Leitura dos 8 Atributos */
    const listaStats = criarEl('div', 'stats-editor-grid');
    sistema.ATRIBUTOS.forEach((attr) => {
      const valorBase = base[attr.id] ?? 10;
      const bonusAttr = bonus[attr.id] || 0;
      const valorFinal = efetivos[attr.id] ?? valorBase;
      const teste = sistema.calcularTesteStat(valorFinal);
      const dano = sistema.calcularEscalaDano(valorFinal);

      const linha = criarEl('div', 'stat-linha');

      const info = criarEl('div', 'stat-info');
      const nomeLinha = criarEl('div', 'stat-nome-linha');
      nomeLinha.appendChild(criarEl('span', 'stat-sigla', attr.sigla));
      nomeLinha.appendChild(criarEl('span', 'stat-nome', attr.nome));
      if (bonusAttr > 0) {
        nomeLinha.appendChild(criarEl('span', 'selo selo-dourado', `+${bonusAttr} Traço = ${valorFinal}`));
      }
      info.appendChild(nomeLinha);
      info.appendChild(
        criarEl('div', 'stat-escala', `Teste: ${teste.formula} • Dano/Poder: ${dano.formula}`)
      );

      const controles = criarEl('div', 'stat-controles');
      controles.appendChild(criarEl('span', 'selo', 'Fixo'));
      controles.appendChild(criarEl('span', 'stat-valor', String(valorBase)));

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

  /* ---------- Finalização e Salvamento (v5.0) ---------- */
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
    const idsAdicionados = new Set();

    const tracoPigmeu = rascunho.pigmeuTracoId
      ? window.NOVA_ORIGENS?.obterTracoPigmeu?.(rascunho.pigmeuTracoId)
      : null;

    (origem?.habilidades || []).forEach((hab) => {
      let descricao = hab.descricao || '';
      if (hab.id === 'traco_de_atributo' && tracoPigmeu) {
        const siglaP = tracoPigmeu.atributoPrincipal === 'FE' ? 'FÉ' : tracoPigmeu.atributoPrincipal;
        const siglaL = rascunho.pigmeuStatBonusLivre === 'FE' ? 'FÉ' : rascunho.pigmeuStatBonusLivre;
        descricao = `Traço ${tracoPigmeu.nome}: +15% em ${siglaP} e +5% em ${siglaL} (mín. +1). ${tracoPigmeu.efeitoExtra}`;
      }

      const idFinal = hab.id || window.NOVA_MACULADOS.gerarId('hab');
      idsAdicionados.add(idFinal);
      lista.push({
        id: idFinal,
        nome: hab.id === 'traco_de_atributo' && tracoPigmeu ? `Traço: ${tracoPigmeu.nome}` : hab.nome,
        fonte: 'origem',
        tipoAcao: hab.tipoAcao || 'passiva',
        custo: hab.custo || 'Passiva',
        escalaDano: Boolean(hab.escalaDano),
        atributoEscala: hab.atributoEscala || hab.atributoBase || '',
        descricao
      });
    });

    /* Compatibilidade com classes que separam passiva fora de habilidades */
    if (classe?.passiva && classe.passiva.nome) {
      const idPas = classe.passiva.id || window.NOVA_MACULADOS.gerarId('hab');
      if (!idsAdicionados.has(idPas)) {
        idsAdicionados.add(idPas);
        lista.push({
          id: idPas,
          nome: classe.passiva.nome,
          fonte: 'classe',
          nivel: 1,
          tipoAcao: classe.passiva.tipoAcao || 'passiva',
          custo: classe.passiva.custo || 'Passiva',
          escalaDano: Boolean(classe.passiva.escalaDano),
          atributoEscala: classe.passiva.atributoEscala || '',
          descricao: classe.passiva.descricao || ''
        });
      }
    }

    /* Na criação (Nív. 1), adiciona apenas habilidades de nível 1 */
    (classe?.habilidades || []).forEach((hab) => {
      const nivelHab = Number(hab.nivel ?? hab.nivelDesbloqueio ?? 1);
      if (nivelHab > 1) return;

      const idHab = hab.id || window.NOVA_MACULADOS.gerarId('hab');
      if (idsAdicionados.has(idHab)) return;
      idsAdicionados.add(idHab);

      lista.push({
        id: idHab,
        nome: hab.nome,
        fonte: 'classe',
        nivel: nivelHab,
        tipoAcao: hab.tipoAcao || 'acao',
        custo: hab.custo || '',
        escalaDano: Boolean(hab.escalaDano),
        atributoEscala: hab.atributoEscala || '',
        descricao: hab.descricao || ''
      });
    });

    return lista;
  }

  function montarProficienciasIniciais(origem, classe) {
    const set = new Set();
    const adicionar = (lista) => {
      if (Array.isArray(lista)) {
        lista.forEach((p) => {
          const txt = String(p || '').trim();
          if (txt) set.add(txt);
        });
      } else if (typeof lista === 'string' && lista.trim()) {
        set.add(lista.trim());
      }
    };
    adicionar(classe?.proficiencias);
    adicionar(origem?.proficiencias);
    return Array.from(set).join(', ');
  }

  function montarResistenciasIniciais(origem, linhagemObj) {
    const partes = [];
    if (linhagemObj) partes.push(`Resistência a ${linhagemObj.nome}`);
    if (origem?.id === 'elfo') partes.push('Resistência a dano psíquico/mental (Voto da Fé)');
    return partes.join(' • ');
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

    if (origem.exigeEscolhaTraco && (!rascunho.pigmeuTracoId || !rascunho.pigmeuStatBonusLivre)) {
      rascunho.etapa = 3;
      renderizarCriador();
      window.NOVA?.toast?.('Escolha o Traço de Atributo (+15%) e o atributo livre (+5%) do Pigmeu.');
      return;
    }

    /* Trava final: garante que o personagem nasça com os statsBase oficiais da classe */
    aplicarStatsDaClasse(classe);

    const linhagemObj = rascunho.linhagemElemental
      ? window.NOVA_ORIGENS?.obterLinhagem?.(rascunho.linhagemElemental)
      : null;

    const payload = {
      nome: rascunho.nome.trim(),
      jogador: rascunho.jogador.trim() || getNomeJogadorPadrao(),
      objetivo: rascunho.objetivo.trim(),
      nivel: 1,
      chroma: 0,
      temporadaId: rascunho.temporadaId,
      classeId: classe.id,
      classeNome: classe.nome,
      especializacaoId: null,
      especializacaoNome: '',
      especializacaoNivel: null,
      especializacaoAplicada: false,
      origemId: origem.id,
      origemNome: origem.nome,
      linhagemElementalId: linhagemObj ? linhagemObj.id : '',
      linhagemElemental: linhagemObj ? linhagemObj.nome : '',
      periciaLivreHumano: rascunho.periciaLivreHumano,
      elfoGracaNivel: 1,
      aristocrataHabilidadesLinhagem: [],
      pigmeuTracoId: rascunho.pigmeuTracoId || '',
      pigmeuStatBonusLivre: rascunho.pigmeuStatBonusLivre || '',
      posicaoCombate: 'neutra',
      acoesExtras: 0,
      acoesBonusExtras: 0,
      reacoesExtras: 0,
      acoesBase: window.NOVA_ACOES ? window.NOVA_ACOES.listarAcoes() : [],
      retrato: rascunho.retrato,
      stats: { ...rascunho.stats },
      proficiencias: montarProficienciasIniciais(origem, classe),
      resistencias: montarResistenciasIniciais(origem, linhagemObj),
      pericias: montarPericiasIniciais(origem),
      habilidades: montarHabilidadesIniciais(origem, classe)
    };

    /* Campos específicos de classe (v4.4 / v5.0) */
    if (classe.id === 'sacerdote') {
      payload.fragmentosGraca = { atual: 3, max: 3 };
    }
    if (classe.id === 'mago') {
      payload.magiaCajado = (rascunho.magiaCajado || '').trim();
    }
    if (classe.id === 'druida') {
      payload.cinzasEquipadas = [];
    }

    const salvo = window.NOVA_MACULADOS.salvar(payload);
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
