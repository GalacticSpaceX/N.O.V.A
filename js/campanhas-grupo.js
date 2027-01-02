/* =========================================================
   N.O.V.A • COROA DE CINZAS — CAMPANHAS: GRUPO & DIÁRIO (v5.1)
   Arquivo: js/campanhas-grupo.js
   Depende de: js/campanhas-core.js, js/maculados-lista.js,
               dados/sistema-config.js, dados/homebrew/carregador.js,
               dados/classes/registro.js, dados/origens.js
   Exporta: window.NOVA_CAMP_GRUPO
   ========================================================= */

(function () {
  'use strict';

  const LIMITE_MODIFICACOES_PADRAO = 3;

  const ATRIBUTOS_MESTRE = [
    { id: 'VIG', nome: 'Vigor' },
    { id: 'MEN', nome: 'Mente' },
    { id: 'FTD', nome: 'Fortitude' },
    { id: 'FOR', nome: 'Força' },
    { id: 'DES', nome: 'Destreza' },
    { id: 'INT', nome: 'Inteligência' },
    { id: 'FE', nome: 'Fé' },
    { id: 'ARC', nome: 'Arcano' }
  ];

  const STATS_BASE_OFICIAIS_FALLBACK = {
    barbaro:   { VIG: 14, MEN: 7,  FTD: 15, FOR: 13, DES: 10, INT: 7,  FE: 7,  ARC: 7  },
    guerreiro: { VIG: 12, MEN: 8,  FTD: 13, FOR: 13, DES: 13, INT: 7,  FE: 7,  ARC: 7  },
    feiticeiro:{ VIG: 9,  MEN: 13, FTD: 8,  FOR: 7,  DES: 9,  INT: 11, FE: 8,  ARC: 15 },
    druida:    { VIG: 11, MEN: 11, FTD: 10, FOR: 8,  DES: 9,  INT: 8,  FE: 12, ARC: 11 },
    mago:      { VIG: 8,  MEN: 14, FTD: 8,  FOR: 7,  DES: 10, INT: 15, FE: 8,  ARC: 10 },
    sacerdote: { VIG: 10, MEN: 13, FTD: 9,  FOR: 8,  DES: 8,  INT: 8,  FE: 15, ARC: 9  },
    arqueiro:  { VIG: 10, MEN: 9,  FTD: 12, FOR: 9,  DES: 15, INT: 8,  FE: 8,  ARC: 9  },
    assassino: { VIG: 9,  MEN: 10, FTD: 10, FOR: 8,  DES: 15, INT: 9,  FE: 7,  ARC: 12 }
  };

  const CATEGORIAS_DIARIO = [
    { id: 'pista', nome: 'Pista' },
    { id: 'missao', nome: 'Missão' },
    { id: 'lore', nome: 'Lore / NPC' },
    { id: 'sessao', nome: 'Resumo de Sessão' }
  ];

  const PRESETS_CHROMA = [50, 100, 250, 500, 1000, -100];

  const estadoLocal = {
    filtroDiario: 'todas',
    filtroPresente: 'raros_ocultos'
  };

  function getCore() {
    return window.NOVA_CAMPANHAS;
  }

  function criarEl(tag, classe, texto) {
    return getCore().criarEl(tag, classe, texto);
  }

  function percentual(atual, max) {
    if (!max || max <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((atual / max) * 100)));
  }

  function fmtChroma(valor) {
    if (window.NOVA_SISTEMA?.formatarNumero) {
      return window.NOVA_SISTEMA.formatarNumero(valor);
    }
    return Math.floor(Number(valor) || 0).toLocaleString('pt-BR');
  }

  function custoProximoNivel(maculado) {
    const nv = Math.max(1, Math.floor(Number(maculado?.nivel || 1)));
    if (window.NOVA_SISTEMA?.calcularCustoNivel) {
      return window.NOVA_SISTEMA.calcularCustoNivel(nv);
    }
    const delta = nv - 1;
    const bruto = 500 + (200 * delta) + (40 * delta * delta);
    return Math.round(bruto / 50) * 50;
  }

  function calcularModStatSeguro(valor) {
    const v = Number(valor ?? 10);
    if (window.NOVA_SISTEMA?.calcularTesteStat) {
      const res = window.NOVA_SISTEMA.calcularTesteStat(v);
      if (res && Number.isFinite(Number(res.mod))) return Number(res.mod);
    }
    if (v >= 10) return Math.floor((v - 10) / 5);
    if (v >= 8) return -1;
    return -2;
  }

  function obterStatsBaseOficiaisClasse(classeId) {
    const viaApi = window.NOVA_CLASSES?.obterStatsBaseOficiais?.(classeId);
    if (viaApi && typeof viaApi === 'object') return { ...viaApi };
    const chave = classeId === 'paladino' ? 'guerreiro' : classeId;
    if (STATS_BASE_OFICIAIS_FALLBACK[chave]) {
      return { ...STATS_BASE_OFICIAIS_FALLBACK[chave] };
    }
    return null;
  }

  function coletarBonusModsGrupo(maculado) {
    const total = {
      stats: { VIG: 0, MEN: 0, FTD: 0, FOR: 0, DES: 0, INT: 0, FE: 0, ARC: 0 },
      pv: 0,
      pm: 0,
      est: 0,
      armadura: 0,
      defesaOutros: 0
    };

    const inv = Array.isArray(maculado?.inventario) ? maculado.inventario : [];
    inv.forEach((item) => {
      if (!item || !item.equipado || !Array.isArray(item.modificacoes)) return;
      item.modificacoes.forEach((mod) => {
        if (!mod || typeof mod !== 'object') return;
        const b = (mod.bonus && typeof mod.bonus === 'object') ? mod.bonus : {};
        const bStats = (b.stats && typeof b.stats === 'object') ? b.stats : {};

        ATRIBUTOS_MESTRE.forEach(({ id }) => {
          const valAninhado = Number(bStats[id] || 0);
          const valPlano = bStats[id] === undefined ? Number(b[id] || 0) : 0;
          total.stats[id] += valAninhado + valPlano;
        });

        total.pv += Number(b.pv || 0);
        total.pm += Number(b.pm || 0);
        total.est += Number(b.est || 0);
        total.armadura += Number(b.armadura || 0);
        total.defesaOutros += Number(b.defesaOutros || 0);
      });
    });

    return total;
  }

  function calcularResumoGrupo(maculado) {
    const bruto = window.NOVA_MACULADOS.calcularResumo(maculado);
    if (!bruto || !bruto.recursos) return bruto;

    const resumo = {
      ...bruto,
      stats: { ...(bruto.stats || maculado.stats || {}) },
      recursos: {
        ...bruto.recursos,
        defesaDetalhes: { ...(bruto.recursos.defesaDetalhes || {}) }
      },
      extras: { ...(bruto.extras || {}) }
    };

    const mods = coletarBonusModsGrupo(maculado);
    const statsBase = maculado.stats || {};
    const statsSemMods = { ...resumo.stats };

    if (!resumo._modsV51Aplicados) {
      const desAntes = Number(statsSemMods.DES ?? statsBase.DES ?? 10);
      const modDesAntes = calcularModStatSeguro(desAntes);

      ATRIBUTOS_MESTRE.forEach(({ id }) => {
        const valAntes = Number(statsSemMods[id] ?? statsBase[id] ?? 10);
        resumo.stats[id] = valAntes + Number(mods.stats[id] || 0);
      });

      const desDepois = Number(resumo.stats.DES ?? desAntes);
      const modDesDepois = calcularModStatSeguro(desDepois);
      const deltaDefDes = modDesDepois - modDesAntes;

      const multCarga = maculado.origemId === 'humano' ? 1.25 : 1;
      const deltaPv = (Number(mods.stats.VIG || 0) * 5) + mods.pv;
      const deltaPm = (Number(mods.stats.MEN || 0) * 3) + mods.pm;
      const deltaEst = (Number(mods.stats.FTD || 0) * 3) + mods.est;
      const deltaCarga = Math.round(Number(mods.stats.FTD || 0) * 5 * multCarga);
      const deltaDefMods = mods.armadura + mods.defesaOutros;

      resumo.recursos.pvMax = Math.max(1, Number(resumo.recursos.pvMax || 0) + deltaPv);
      resumo.recursos.pmMax = Math.max(0, Number(resumo.recursos.pmMax || 0) + deltaPm);
      resumo.recursos.estMax = Math.max(0, Number(resumo.recursos.estMax || 0) + deltaEst);
      resumo.recursos.cargaMax = Math.max(0, Number(resumo.recursos.cargaMax || 0) + deltaCarga);
      resumo.recursos.defesa = Number(resumo.recursos.defesa || 10) + deltaDefDes + deltaDefMods;
      resumo._modsV51Aplicados = true;
    }

    if (maculado.especializacaoId === 'paladino' && !resumo._paladinoPvAplicado) {
      const bonusPctPv = Math.floor(resumo.recursos.pvMax * 0.1);
      resumo.recursos.pvMax += bonusPctPv;
      resumo._paladinoPvAplicado = true;
    }

    const statsDetalhados = {};
    ATRIBUTOS_MESTRE.forEach(({ id }) => {
      const base = Number(statsBase[id] ?? 10);
      const semMods = Number(statsSemMods[id] ?? base);
      const mod = Number(mods.stats[id] || 0);
      const equip = semMods - base;
      statsDetalhados[id] = { base, equip, mod, total: base + equip + mod };
    });
    resumo.statsDetalhados = statsDetalhados;

    return resumo;
  }

  function resolverClasse(mac) {
    if (mac.classeNome) return mac.classeNome;
    const cls = window.NOVA_CLASSES?.obterPorId?.(mac.classeId);
    return cls ? cls.nome : (mac.classeId || 'Sem classe');
  }

  function resolverOrigem(mac) {
    if (mac.origemNome) return mac.origemNome;
    const orig = window.NOVA_ORIGENS?.obterPorId?.(mac.origemId);
    return orig ? orig.nome : (mac.origemId || 'Sem origem');
  }

  function listarMaculadosDaCampanha(camp) {
    const ids = Array.isArray(camp?.maculadosIds) ? camp.maculadosIds : [];
    return ids
      .map((id) => ({ id, maculado: window.NOVA_MACULADOS?.obterPorId?.(id) || null }));
  }

  function calcularGanhoChromaParaMaculado(mac, deltaBase, aplicarPassivaFeiticeiro) {
    const base = Math.floor(Number(deltaBase) || 0);
    if (base <= 0 || !aplicarPassivaFeiticeiro || !window.NOVA_SISTEMA?.aplicarBonusChroma) {
      return { base, percentualBonus: 0, bonusExtra: 0, total: base };
    }
    const resumo = calcularResumoGrupo(mac);
    const arcEfetivo = Number(resumo?.stats?.ARC ?? mac.stats?.ARC ?? 10);
    return window.NOVA_SISTEMA.aplicarBonusChroma(base, mac.classeId, arcEfetivo);
  }

  /* ---------- Modais da Aba Grupo ---------- */
  function abrirModalVincularMaculado(camp) {
    const core = getCore();
    const todos = window.NOVA_MACULADOS?.listarTodos?.() || [];
    const jaNaMesa = new Set(camp.maculadosIds || []);
    const disponiveis = todos.filter((m) => !jaNaMesa.has(m.id));

    core.abrirModal({
      titulo: 'Vincular Maculado à Mesa',
      montarCorpo: (corpo) => {
        if (disponiveis.length === 0) {
          const aviso = criarEl('div', 'estado-vazio pilha-sm');
          aviso.appendChild(
            criarEl(
              'p',
              '',
              todos.length === 0
                ? 'Nenhum Maculado criado ainda neste navegador.'
                : 'Todos os Maculados salvos já estão vinculados a esta campanha.'
            )
          );
          const link = criarEl('a', 'btn btn-dourado btn-compacto', '+ Criar Maculado');
          link.href = 'maculados.html?novo=1';
          aviso.appendChild(link);
          corpo.appendChild(aviso);
          return;
        }

        const lista = criarEl('div', 'pilha-sm');
        disponiveis.forEach((mac) => {
          const box = criarEl('div', 'catalogo-opcao');
          const info = criarEl('div', 'pilha-sm');
          info.style.flex = '1';
          info.appendChild(criarEl('strong', '', mac.nome));
          info.appendChild(
            criarEl(
              'span',
              'texto-suave',
              `${resolverClasse(mac)} • ${resolverOrigem(mac)} • Nív. ${mac.nivel || 1} • ${fmtChroma(mac.chroma || 0)} Chroma`
            )
          );

          const btnAdd = criarEl('button', 'btn btn-dourado btn-compacto', 'Vincular');
          btnAdd.type = 'button';
          btnAdd.addEventListener('click', () => {
            core.atualizarCampanhaAtiva((c) => {
              c.maculadosIds = Array.from(new Set([...(c.maculadosIds || []), mac.id]));
            }, { mensagemToast: `"${mac.nome}" entrou no grupo.` });
            core.fecharModal();
          });

          box.appendChild(info);
          box.appendChild(btnAdd);
          lista.appendChild(box);
        });
        corpo.appendChild(lista);
      }
    });
  }

  function concederRegistroAoMaculado(maculadoId, item) {
    const mac = window.NOVA_MACULADOS?.obterPorId?.(maculadoId);
    if (!mac || !item) return false;

    const categoria = item.categoria || 'itens';
    if (categoria === 'itens') {
      const inv = Array.isArray(mac.inventario) ? [...mac.inventario] : [];
      inv.push({
        id: window.NOVA_MACULADOS.gerarId('inv'),
        refId: item.id,
        nome: item.nome,
        subtipo: item.subtipo || 'item',
        raridade: item.raridade || 'comum',
        peso: Number(item.peso || 0),
        quantidade: Number(item.cargasIniciais || 1),
        equipado: false,
        requisitos: item.requisitos || {},
        statExigido: item.statExigido || '',
        escalaAtributo: item.escalaAtributo || '',
        alcance: item.alcance || '',
        critico: item.critico || '',
        tipoDano: item.tipoDano || '',
        custo: item.custo || '',
        bonusAcerto: Number(item.bonusAcerto || 0),
        bonusDano: Number(item.bonusDano || 0),
        bonus: item.bonus ? { ...item.bonus } : {},
        acoesArma: Array.isArray(item.acoesArma) ? JSON.parse(JSON.stringify(item.acoesArma)) : [],
        limiteModificacoes: Math.max(1, Math.floor(Number(item.limiteModificacoes || LIMITE_MODIFICACOES_PADRAO))),
        modificacoes: Array.isArray(item.modificacoes) ? JSON.parse(JSON.stringify(item.modificacoes)) : [],
        descricao: item.descricao || '',
        concedidoPorMestre: true
      });
      mac.inventario = inv;
    } else {
      const destino = (categoria === 'magias' || categoria === 'oracoes' || categoria === 'feiticaria')
        ? 'gracas'
        : 'habilidades';
      const arr = Array.isArray(mac[destino]) ? [...mac[destino]] : [];
      arr.push({
        id: window.NOVA_MACULADOS.gerarId(destino === 'gracas' ? 'grc' : 'hab'),
        refId: item.id,
        nome: item.nome,
        fonte: destino === 'gracas' ? 'graca' : 'homebrew',
        tipoAcao: item.tipoAcao || 'acao',
        custo: item.custo || '',
        alcance: item.alcance || '',
        tipoDano: item.tipoDano || '',
        escalaDano: Boolean(item.escalaAtributo),
        atributoEscala: item.escalaAtributo || item.statExigido || '',
        descricao: item.descricao || '',
        concedidoPorMestre: true
      });
      mac[destino] = arr;
    }

    return Boolean(window.NOVA_MACULADOS.salvar(mac));
  }

  function abrirModalConcederItem(camp, maculadoAlvoId = '') {
    const core = getCore();
    if (!core.isMestre(camp)) {
      window.NOVA?.toast?.('Apenas o Mestre da campanha pode conceder itens Raros e Ocultos.');
      return;
    }

    const membrosValidos = listarMaculadosDaCampanha(camp)
      .map((x) => x.maculado)
      .filter(Boolean);

    if (membrosValidos.length === 0) {
      window.NOVA?.toast?.('Vincule ao menos um Maculado ao grupo antes de conceder itens.');
      return;
    }

    const todosItens = window.NOVA_HOMEBREW_DADOS?.listarTodos?.(true) || [];
    let alvoId = maculadoAlvoId || membrosValidos[0].id;

    core.abrirModal({
      titulo: 'Conceder Item / Relíquia (Mestre)',
      montarCorpo: (corpo) => {
        corpo.appendChild(
          criarEl(
            'p',
            'texto-suave',
            'Exclusivo do Mestre: entrega itens Comuns, Raros ou Ocultos direto na ficha do Maculado.'
          )
        );

        const grpAlvo = criarEl('div', 'pilha-sm');
        grpAlvo.appendChild(criarEl('label', '', 'Destinatário'));
        const selAlvo = document.createElement('select');
        membrosValidos.forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m.id;
          opt.textContent = `${m.nome} (${resolverClasse(m)})`;
          if (m.id === alvoId) opt.selected = true;
          selAlvo.appendChild(opt);
        });
        selAlvo.addEventListener('change', () => { alvoId = selAlvo.value; });
        grpAlvo.appendChild(selAlvo);
        corpo.appendChild(grpAlvo);

        const chipsWrap = criarEl('div', 'roll-chips');
        const listaWrap = criarEl('div', 'pilha-sm');

        function renderizarOpcoes() {
          chipsWrap.textContent = '';
          [
            { id: 'raros_ocultos', nome: 'Raros & Ocultos' },
            { id: 'comum', nome: 'Comuns' },
            { id: 'todos', nome: 'Todos' }
          ].forEach((f) => {
            const b = criarEl(
              'button',
              `roll-chip${estadoLocal.filtroPresente === f.id ? ' ativo' : ''}`,
              f.nome
            );
            b.type = 'button';
            b.addEventListener('click', () => {
              estadoLocal.filtroPresente = f.id;
              renderizarOpcoes();
            });
            chipsWrap.appendChild(b);
          });

          listaWrap.textContent = '';
          const filtrados = todosItens.filter((it) => {
            const rar = (it.raridade || 'comum').toLowerCase();
            if (estadoLocal.filtroPresente === 'raros_ocultos') {
              return rar === 'raro' || rar === 'oculto';
            }
            if (estadoLocal.filtroPresente === 'comum') return rar === 'comum';
            return true;
          });

          if (filtrados.length === 0) {
            listaWrap.appendChild(criarEl('div', 'estado-vazio', 'Nenhum registro nesta categoria.'));
            return;
          }

          filtrados.forEach((item) => {
            const rar = (item.raridade || 'comum').toLowerCase();
            const box = criarEl('div', 'catalogo-opcao');

            const info = criarEl('div', 'pilha-sm');
            info.style.flex = '1';
            const titLinha = criarEl('div', 'linha');
            titLinha.appendChild(criarEl('strong', '', item.nome));
            titLinha.appendChild(
              criarEl('span', `selo selo-raridade-${rar}`, rar.toUpperCase())
            );
            info.appendChild(titLinha);

            info.appendChild(
              criarEl(
                'span',
                'texto-suave',
                `${item.subtipo || item.categoria || 'item'}${item.peso ? ` • ${item.peso} kg` : ''}`
              )
            );
            if (item.descricao) {
              info.appendChild(criarEl('p', 'texto-suave', item.descricao));
            }

            const btnDar = criarEl('button', 'btn btn-dourado btn-compacto', 'Conceder');
            btnDar.type = 'button';
            btnDar.addEventListener('click', () => {
              const alvo = window.NOVA_MACULADOS?.obterPorId?.(alvoId);
              if (concederRegistroAoMaculado(alvoId, item)) {
                core.renderizarConteudoAba();
                window.NOVA?.toast?.(
                  `"${item.nome}" (${rar.toUpperCase()}) concedido a ${alvo ? alvo.nome : 'Maculado'}!`
                );
                core.fecharModal();
              }
            });

            box.appendChild(info);
            box.appendChild(btnDar);
            listaWrap.appendChild(box);
          });
        }

        corpo.appendChild(chipsWrap);
        corpo.appendChild(listaWrap);
        renderizarOpcoes();
      }
    });
  }

  /* ---------- Modal Exclusivo do Mestre: Editar Stats & Nível Livremente (v5.1) ---------- */
  function abrirModalEditarStatsMestre(camp, maculadoAlvoId = '') {
    const core = getCore();
    if (!core.isMestre(camp)) {
      window.NOVA?.toast?.('Apenas o Mestre da campanha pode editar Stats manualmente.');
      return;
    }

    const membrosValidos = listarMaculadosDaCampanha(camp)
      .map((x) => x.maculado)
      .filter(Boolean);

    if (membrosValidos.length === 0) {
      window.NOVA?.toast?.('Vincule ao menos um Maculado ao grupo antes de editar Stats.');
      return;
    }

    let alvoId = membrosValidos.some((m) => m.id === maculadoAlvoId)
      ? maculadoAlvoId
      : membrosValidos[0].id;

    let nivelTemp = 1;
    let statsTemp = {};

    function obterAlvoAtual() {
      return window.NOVA_MACULADOS?.obterPorId?.(alvoId)
        || membrosValidos.find((m) => m.id === alvoId)
        || membrosValidos[0];
    }

    function carregarRascunhoAlvo() {
      const mac = obterAlvoAtual();
      nivelTemp = Math.max(1, Math.floor(Number(mac?.nivel || 1)));
      statsTemp = {};
      ATRIBUTOS_MESTRE.forEach(({ id }) => {
        statsTemp[id] = Math.max(1, Math.floor(Number(mac?.stats?.[id] ?? 10)));
      });
    }

    carregarRascunhoAlvo();

    core.abrirModal({
      titulo: 'Editar Stats & Nível (Mestre)',
      montarCorpo: (corpo) => {
        corpo.appendChild(
          criarEl(
            'p',
            'texto-suave',
            'Exclusivo do Mestre: ajuste livremente o Nível e os 8 Atributos Base do Maculado (jogadores permanecem bloqueados no Criador e na Ficha).'
          )
        );

        const grpAlvo = criarEl('div', 'pilha-sm');
        grpAlvo.appendChild(criarEl('label', '', 'Maculado'));
        const selAlvo = document.createElement('select');
        membrosValidos.forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m.id;
          opt.textContent = `${m.nome} — ${resolverClasse(m)} (Nív. ${m.nivel || 1})`;
          if (m.id === alvoId) opt.selected = true;
          selAlvo.appendChild(opt);
        });
        grpAlvo.appendChild(selAlvo);
        corpo.appendChild(grpAlvo);

        /* Nível + Soma Total Base + Botão Restaurar 80 pts */
        const topoLinha = criarEl('div', 'linha-espacada');
        topoLinha.style.flexWrap = 'wrap';
        topoLinha.style.gap = '0.5rem';

        const grpNivel = criarEl('div', 'linha');
        grpNivel.style.alignItems = 'center';
        grpNivel.style.gap = '0.4rem';
        grpNivel.appendChild(criarEl('label', '', 'Nível:'));
        const btnNivelMenos = criarEl('button', 'comb-pv-btn', '−1');
        btnNivelMenos.type = 'button';
        const inpNivel = document.createElement('input');
        inpNivel.type = 'number';
        inpNivel.min = '1';
        inpNivel.style.width = '74px';
        inpNivel.style.textAlign = 'center';
        const btnNivelMais = criarEl('button', 'comb-pv-btn', '+1');
        btnNivelMais.type = 'button';
        grpNivel.appendChild(btnNivelMenos);
        grpNivel.appendChild(inpNivel);
        grpNivel.appendChild(btnNivelMais);

        const seloTotalPts = criarEl('span', 'selo selo-dourado', 'Base: 80 pts');
        const btnRestaurar = criarEl('button', 'btn btn-fantasma btn-compacto', 'Restaurar 80 pts');
        btnRestaurar.type = 'button';
        btnRestaurar.title = 'Preenche os 8 campos com a base oficial da classe (sem salvar ainda)';

        topoLinha.appendChild(grpNivel);
        topoLinha.appendChild(seloTotalPts);
        topoLinha.appendChild(btnRestaurar);
        corpo.appendChild(topoLinha);

        /* Grade dos 8 Atributos */
        const gradeStats = criarEl('div', 'pilha-sm');
        gradeStats.style.display = 'grid';
        gradeStats.style.gridTemplateColumns = 'repeat(auto-fit, minmax(150px, 1fr))';
        gradeStats.style.gap = '0.5rem';
        corpo.appendChild(gradeStats);

        /* Prévia de impacto em PV/PM/EST/Defesa/Carga */
        const previaBox = criarEl('div', 'chroma-previa-lista');
        corpo.appendChild(previaBox);

        /* Opção de acompanhar aumento de máximos nos recursos atuais */
        const chkAjustarAtuais = document.createElement('input');
        chkAjustarAtuais.type = 'checkbox';
        chkAjustarAtuais.checked = true;
        chkAjustarAtuais.style.width = 'auto';

        const lblAjustar = criarEl('label', 'linha');
        lblAjustar.style.cursor = 'pointer';
        lblAjustar.appendChild(chkAjustarAtuais);
        lblAjustar.appendChild(
          criarEl('span', 'texto-suave', 'Somar eventuais ganhos de PV/PM/EST máximos nos valores atuais')
        );
        corpo.appendChild(lblAjustar);

        function somarTotalBase() {
          return ATRIBUTOS_MESTRE.reduce((acc, a) => acc + (Number(statsTemp[a.id]) || 0), 0);
        }

        function simularComRascunho(mac) {
          const clone = {
            ...mac,
            nivel: nivelTemp,
            stats: { ...(mac.stats || {}), ...statsTemp },
            recursosAtuais: { ...(mac.recursosAtuais || {}) }
          };
          return calcularResumoGrupo(clone);
        }

        function renderizarPrevia() {
          const mac = obterAlvoAtual();
          const antes = calcularResumoGrupo(mac);
          const depois = simularComRascunho(mac);

          seloTotalPts.textContent = `Base: ${somarTotalBase()} pts`;
          inpNivel.value = String(nivelTemp);

          const linhas = [
            { rotulo: 'Vida Máx. (PV)', a: antes.recursos.pvMax, d: depois.recursos.pvMax },
            { rotulo: 'Mana Máx. (PM)', a: antes.recursos.pmMax, d: depois.recursos.pmMax },
            { rotulo: 'Estamina (EST)', a: antes.recursos.estMax, d: depois.recursos.estMax },
            { rotulo: 'Defesa', a: antes.recursos.defesa, d: depois.recursos.defesa },
            { rotulo: 'Carga Máx.', a: antes.recursos.cargaMax, d: depois.recursos.cargaMax }
          ];

          previaBox.textContent = '';
          linhas.forEach((l) => {
            const diff = l.d - l.a;
            const row = criarEl('div', 'chroma-previa-item');
            row.appendChild(criarEl('span', 'texto-suave', l.rotulo));
            const valStr = diff === 0
              ? String(l.d)
              : `${l.a} → ${l.d} (${diff > 0 ? `+${diff}` : diff})`;
            row.appendChild(criarEl('strong', '', valStr));
            previaBox.appendChild(row);
          });
        }

        function renderizarGradeStats() {
          const mac = obterAlvoAtual();
          const resumoSim = simularComRascunho(mac);
          gradeStats.textContent = '';

          ATRIBUTOS_MESTRE.forEach(({ id, nome }) => {
            const det = resumoSim.statsDetalhados?.[id] || {
              base: statsTemp[id],
              equip: 0,
              mod: 0,
              total: statsTemp[id]
            };

            const card = criarEl('div', 'catalogo-opcao');
            card.style.flexDirection = 'column';
            card.style.alignItems = 'stretch';
            card.style.gap = '0.35rem';
            card.style.padding = '0.55rem';

            const cab = criarEl('div', 'linha-espacada');
            cab.appendChild(criarEl('strong', '', `${id} • ${nome}`));
            if (det.equip !== 0 || det.mod !== 0) {
              cab.appendChild(criarEl('span', 'selo', `Tot. ${det.total}`));
            }
            card.appendChild(cab);

            const ctrls = criarEl('div', 'linha');
            ctrls.style.gap = '0.3rem';

            const btnMenos = criarEl('button', 'comb-pv-btn', '−1');
            btnMenos.type = 'button';

            const inp = document.createElement('input');
            inp.type = 'number';
            inp.min = '1';
            inp.value = String(statsTemp[id]);
            inp.style.flex = '1';
            inp.style.minWidth = '48px';
            inp.style.textAlign = 'center';
            inp.setAttribute('aria-label', `${nome} (${id}) base`);

            const btnMais = criarEl('button', 'comb-pv-btn', '+1');
            btnMais.type = 'button';

            function atualizarValor(novoVal) {
              statsTemp[id] = Math.max(1, Math.floor(Number(novoVal) || 1));
              inp.value = String(statsTemp[id]);
              renderizarGradeStats();
              renderizarPrevia();
            }

            btnMenos.addEventListener('click', () => atualizarValor(statsTemp[id] - 1));
            btnMais.addEventListener('click', () => atualizarValor(statsTemp[id] + 1));
            inp.addEventListener('change', () => atualizarValor(inp.value));

            ctrls.appendChild(btnMenos);
            ctrls.appendChild(inp);
            ctrls.appendChild(btnMais);
            card.appendChild(ctrls);

            if (det.equip !== 0 || det.mod !== 0) {
              const partes = [`Base ${det.base}`];
              if (det.equip !== 0) partes.push(`Eq ${det.equip > 0 ? `+${det.equip}` : det.equip}`);
              if (det.mod !== 0) partes.push(`Mod ${det.mod > 0 ? `+${det.mod}` : det.mod}`);
              card.appendChild(criarEl('span', 'texto-suave', partes.join(' • ')));
            }

            gradeStats.appendChild(card);
          });
        }

        btnNivelMenos.addEventListener('click', () => {
          nivelTemp = Math.max(1, nivelTemp - 1);
          renderizarPrevia();
        });
        btnNivelMais.addEventListener('click', () => {
          nivelTemp = Math.max(1, nivelTemp + 1);
          renderizarPrevia();
        });
        inpNivel.addEventListener('change', () => {
          nivelTemp = Math.max(1, Math.floor(Number(inpNivel.value) || 1));
          renderizarPrevia();
        });

        btnRestaurar.addEventListener('click', () => {
          const mac = obterAlvoAtual();
          const oficiais = obterStatsBaseOficiaisClasse(mac.classeId);
          if (!oficiais) {
            window.NOVA?.toast?.('Tabela oficial da classe não encontrada.');
            return;
          }
          ATRIBUTOS_MESTRE.forEach(({ id }) => {
            statsTemp[id] = Number(oficiais[id] ?? 10);
          });
          renderizarGradeStats();
          renderizarPrevia();
          window.NOVA?.toast?.(`Valores base de ${resolverClasse(mac)} (80 pts) carregados no formulário.`);
        });

        selAlvo.addEventListener('change', () => {
          alvoId = selAlvo.value;
          carregarRascunhoAlvo();
          renderizarGradeStats();
          renderizarPrevia();
        });

        const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Salvar Stats na Ficha');
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          const atual = window.NOVA_MACULADOS?.obterPorId?.(alvoId);
          if (!atual) {
            window.NOVA?.toast?.('Maculado não encontrado.');
            return;
          }

          const antesRec = calcularResumoGrupo(atual).recursos;
          atual.nivel = Math.max(1, Math.floor(Number(nivelTemp) || 1));
          atual.stats = { ...(atual.stats || {}) };
          ATRIBUTOS_MESTRE.forEach(({ id }) => {
            atual.stats[id] = Math.max(1, Math.floor(Number(statsTemp[id]) || 1));
          });

          const depoisRec = calcularResumoGrupo(atual).recursos;
          const somarGanhos = chkAjustarAtuais.checked;
          const ganhoPv = somarGanhos ? Math.max(0, depoisRec.pvMax - antesRec.pvMax) : 0;
          const ganhoPm = somarGanhos ? Math.max(0, depoisRec.pmMax - antesRec.pmMax) : 0;
          const ganhoEst = somarGanhos ? Math.max(0, depoisRec.estMax - antesRec.estMax) : 0;

          atual.recursosAtuais = {
            pv: Math.max(0, Math.min(depoisRec.pvMax, Number(atual.recursosAtuais?.pv ?? antesRec.pvMax) + ganhoPv)),
            pm: Math.max(0, Math.min(depoisRec.pmMax, Number(atual.recursosAtuais?.pm ?? antesRec.pmMax) + ganhoPm)),
            est: Math.max(0, Math.min(depoisRec.estMax, Number(atual.recursosAtuais?.est ?? antesRec.estMax) + ganhoEst))
          };

          if (window.NOVA_MACULADOS.salvar(atual)) {
            core.fecharModal();
            core.renderizarConteudoAba();
            window.NOVA?.toast?.(`Stats e Nível de "${atual.nome}" atualizados pelo Mestre.`);
          }
        });

        corpo.appendChild(btnSalvar);
        renderizarGradeStats();
        renderizarPrevia();
      }
    });
  }

  /* ---------- Modal Exclusivo do Mestre: Distribuir / Ajustar Chroma (v4.4 → v5.1) ---------- */
  function abrirModalChroma(camp, maculadoAlvoId = '__todos__') {
    const core = getCore();
    if (!core.isMestre(camp)) {
      window.NOVA?.toast?.('Apenas o Mestre da campanha pode distribuir ou ajustar Chroma.');
      return;
    }

    const membrosValidos = listarMaculadosDaCampanha(camp)
      .map((x) => x.maculado)
      .filter(Boolean);

    if (membrosValidos.length === 0) {
      window.NOVA?.toast?.('Nenhum Maculado no grupo para receber Chroma.');
      return;
    }

    const temFeiticeiro = membrosValidos.some((m) => m.classeId === 'feiticeiro');

    core.abrirModal({
      titulo: 'Distribuir Chroma (Mestre)',
      montarCorpo: (corpo) => {
        corpo.appendChild(
          criarEl(
            'p',
            'texto-suave',
            'Exclusivo do Mestre: conceda recompensas de combate/exploração ou faça ajustes manuais no saldo de Chroma.'
          )
        );

        const selAlvo = document.createElement('select');
        const optTodos = document.createElement('option');
        optTodos.value = '__todos__';
        optTodos.textContent = `Todo o Grupo (${membrosValidos.length} Maculados)`;
        selAlvo.appendChild(optTodos);

        membrosValidos.forEach((m) => {
          const opt = document.createElement('option');
          opt.value = m.id;
          opt.textContent = `${m.nome} — Nív. ${m.nivel || 1} (${fmtChroma(m.chroma || 0)} / ${fmtChroma(custoProximoNivel(m))})`;
          if (m.id === maculadoAlvoId) opt.selected = true;
          selAlvo.appendChild(opt);
        });

        const inpValor = document.createElement('input');
        inpValor.type = 'number';
        inpValor.value = '250';
        inpValor.step = '50';

        const g1 = criarEl('div', 'pilha-sm');
        g1.appendChild(criarEl('label', '', 'Quem recebe'));
        g1.appendChild(selAlvo);

        const g2 = criarEl('div', 'pilha-sm');
        g2.appendChild(criarEl('label', '', 'Quantidade base de Chroma (use negativo para descontar)'));
        g2.appendChild(inpValor);

        /* Atalhos rápidos */
        const presets = criarEl('div', 'chroma-presets');
        PRESETS_CHROMA.forEach((val) => {
          const b = criarEl('button', 'roll-chip', val > 0 ? `+${fmtChroma(val)}` : fmtChroma(val));
          b.type = 'button';
          b.addEventListener('click', () => {
            inpValor.value = String(val);
            atualizarPrevia();
          });
          presets.appendChild(b);
        });
        g2.appendChild(presets);

        /* Toggle de passiva do Feiticeiro */
        const chkFeiticeiro = document.createElement('input');
        chkFeiticeiro.type = 'checkbox';
        chkFeiticeiro.checked = true;
        chkFeiticeiro.style.width = 'auto';

        const lblFeiticeiro = criarEl('label', 'linha');
        lblFeiticeiro.style.cursor = 'pointer';
        lblFeiticeiro.appendChild(chkFeiticeiro);
        lblFeiticeiro.appendChild(
          criarEl('span', 'texto-suave', 'Aplicar bônus passivo de Feiticeiro (+1% Chroma a cada 10 ARC)')
        );

        /* Prévia em tempo real */
        const grpPrevia = criarEl('div', 'pilha-sm');
        grpPrevia.appendChild(criarEl('label', '', 'Prévia do saldo após aplicar'));
        const previaLista = criarEl('div', 'chroma-previa-lista');
        grpPrevia.appendChild(previaLista);

        function obterAlvosSelecionados() {
          return selAlvo.value === '__todos__'
            ? membrosValidos
            : membrosValidos.filter((m) => m.id === selAlvo.value);
        }

        function atualizarPrevia() {
          const deltaBase = Math.floor(Number(inpValor.value) || 0);
          const aplicarFeit = chkFeiticeiro.checked;
          const alvos = obterAlvosSelecionados();

          previaLista.textContent = '';
          alvos.forEach((m) => {
            const atual = Math.max(0, Number(m.chroma || 0));
            const calc = calcularGanhoChromaParaMaculado(m, deltaBase, aplicarFeit);
            const novoSaldo = Math.max(0, atual + calc.total);
            const custoProx = custoProximoNivel(m);
            const pronto = novoSaldo >= custoProx;

            const row = criarEl('div', `chroma-previa-item${pronto ? ' pronto' : ''}`);
            const esq = criarEl('div', '');
            esq.appendChild(criarEl('strong', '', m.nome));
            const extraTxt = calc.bonusExtra > 0
              ? ` (+${fmtChroma(calc.bonusExtra)} Feiticeiro ${calc.percentualBonus}%)`
              : '';
            const statusProx = pronto
              ? ` • Pronto p/ Nív. ${(m.nivel || 1) + 1}!`
              : ` / ${fmtChroma(custoProx)}`;
            esq.appendChild(
              criarEl('div', 'texto-suave', `${fmtChroma(atual)} → ${fmtChroma(novoSaldo)}${statusProx}${extraTxt}`)
            );

            const dir = criarEl(
              'span',
              `chroma-previa-ganho${calc.total < 0 ? ' negativo' : ''}`,
              calc.total > 0 ? `+${fmtChroma(calc.total)}` : fmtChroma(calc.total)
            );

            row.appendChild(esq);
            row.appendChild(dir);
            previaLista.appendChild(row);
          });
        }

        selAlvo.addEventListener('change', atualizarPrevia);
        inpValor.addEventListener('input', atualizarPrevia);
        chkFeiticeiro.addEventListener('change', atualizarPrevia);

        const btnAplicar = criarEl('button', 'btn btn-dourado btn-bloco', 'Aplicar Chroma');
        btnAplicar.type = 'button';
        btnAplicar.addEventListener('click', () => {
          const deltaBase = Math.floor(Number(inpValor.value) || 0);
          if (!deltaBase) {
            window.NOVA?.toast?.('Informe um valor diferente de zero.');
            return;
          }

          const alvos = obterAlvosSelecionados();
          const aplicarFeit = chkFeiticeiro.checked;
          let bonusAplicadoAlgum = false;

          alvos.forEach((m) => {
            const atual = window.NOVA_MACULADOS.obterPorId(m.id);
            if (!atual) return;
            const calc = calcularGanhoChromaParaMaculado(atual, deltaBase, aplicarFeit);
            if (calc.bonusExtra > 0) bonusAplicadoAlgum = true;
            atual.chroma = Math.max(0, Number(atual.chroma || 0) + calc.total);
            window.NOVA_MACULADOS.salvar(atual);
          });

          core.fecharModal();
          core.renderizarConteudoAba();

          const sinal = deltaBase > 0 ? `+${fmtChroma(deltaBase)}` : fmtChroma(deltaBase);
          const notaBonus = bonusAplicadoAlgum ? ' (com bônus de Feiticeiro)' : '';
          window.NOVA?.toast?.(
            `${sinal} Chroma aplicado a ${alvos.length} ${alvos.length === 1 ? 'Maculado' : 'Maculados'}${notaBonus}.`
          );
        });

        corpo.appendChild(g1);
        corpo.appendChild(g2);
        if (temFeiticeiro) corpo.appendChild(lblFeiticeiro);
        corpo.appendChild(grpPrevia);
        corpo.appendChild(btnAplicar);
        atualizarPrevia();
      }
    });
  }

  function descansarGrupoNaGraca(camp) {
    if (!getCore().isMestre(camp)) {
      window.NOVA?.toast?.('Apenas o Mestre pode aplicar o Descanso na Graça ao grupo inteiro.');
      return;
    }

    const membros = listarMaculadosDaCampanha(camp)
      .map((x) => x.maculado)
      .filter(Boolean);

    if (membros.length === 0) {
      window.NOVA?.toast?.('Nenhum Maculado no grupo.');
      return;
    }

    const ok = window.confirm(
      `Restaurar 100% de PV, PM, EST, Frascos e Fragmentos de Graça de todos os ${membros.length} Maculados do grupo?`
    );
    if (!ok) return;

    membros.forEach((m) => {
      const atual = window.NOVA_MACULADOS.obterPorId(m.id);
      if (!atual) return;
      const res = calcularResumoGrupo(atual).recursos;
      atual.recursosAtuais = { pv: res.pvMax, pm: res.pmMax, est: res.estMax };
      atual.frascos = {
        ...atual.frascos,
        vidaAtual: Number(atual.frascos?.vidaMax ?? 3),
        focoAtual: Number(atual.frascos?.focoMax ?? 2)
      };
      if (atual.fragmentosGraca && typeof atual.fragmentosGraca === 'object') {
        atual.fragmentosGraca.atual = Number(atual.fragmentosGraca.max ?? 3);
      }
      atual.posicaoCombate = 'neutra';
      window.NOVA_MACULADOS.salvar(atual);
    });

    getCore().renderizarConteudoAba();
    window.NOVA?.toast?.('Graça alcançada pelo grupo inteiro!');
  }

  function ajustarPvRapidoMaculado(maculadoId, delta) {
    const mac = window.NOVA_MACULADOS?.obterPorId?.(maculadoId);
    if (!mac) return;
    const resumo = calcularResumoGrupo(mac);
    const novoPv = Math.max(0, Math.min(resumo.recursos.pvMax, resumo.pvAtual + delta));
    mac.recursosAtuais = { ...mac.recursosAtuais, pv: novoPv };
    window.NOVA_MACULADOS.salvar(mac);
    getCore().renderizarConteudoAba();
  }

  function enviarMaculadoAoTabuleiro(camp, mac) {
    const core = getCore();
    const jaExiste = (camp.tabuleiro?.tokens || []).some((t) => t.refId === mac.id);

    if (jaExiste) {
      core.setAbaAtiva('tabuleiro');
      window.NOVA?.toast?.(`Token de ${mac.nome} já está no Tabuleiro.`);
      return;
    }

    core.atualizarCampanhaAtiva((c) => {
      const cols = c.tabuleiro.colunas || 10;
      const lins = c.tabuleiro.linhas || 8;
      const ocupadas = new Set((c.tabuleiro.tokens || []).map((t) => `${t.x},${t.y}`));

      let livreX = 0;
      let livreY = 0;
      let achou = false;
      for (let y = 0; y < lins && !achou; y += 1) {
        for (let x = 0; x < cols && !achou; x += 1) {
          if (!ocupadas.has(`${x},${y}`)) {
            livreX = x;
            livreY = y;
            achou = true;
          }
        }
      }

      c.tabuleiro.tokens.push({
        id: core.gerarId('tok'),
        tipo: 'maculado',
        refId: mac.id,
        nome: mac.nome,
        imagem: mac.tokenImagem || mac.retrato || '',
        borda: mac.tokenBorda || '#c9a255',
        x: livreX,
        y: livreY,
        oculto: false
      });
    }, { reRenderSala: false, mensagemToast: `Token de "${mac.nome}" posicionado no Tabuleiro.` });

    core.setAbaAtiva('tabuleiro');
  }

  /* =========================================================
     ABA 1: RENDERIZAÇÃO DO GRUPO
     ========================================================= */
  function criarMiniBarraGrupo(rotulo, clsTipo, atual, max) {
    const item = criarEl('div', `grupo-mini-item ${clsTipo}`);
    const cab = criarEl('div', 'grupo-mini-rotulo');
    cab.appendChild(criarEl('span', '', rotulo));
    cab.appendChild(criarEl('span', '', `${atual}/${max}`));

    const trilho = criarEl('div', 'barra-trilho');
    const preench = criarEl('div', 'barra-preenchimento');
    preench.style.width = `${percentual(atual, max)}%`;
    trilho.appendChild(preench);

    item.appendChild(cab);
    item.appendChild(trilho);
    return item;
  }

  function renderizarGrupo(container, camp) {
    const core = getCore();
    const souMestre = core.isMestre(camp);
    const membros = listarMaculadosDaCampanha(camp);
    const membrosValidos = membros.map((x) => x.maculado).filter(Boolean);
    const prontosNivel = membrosValidos.filter(
      (m) => Number(m.chroma || 0) >= custoProximoNivel(m)
    ).length;

    const cab = criarEl('div', 'linha-espacada');
    cab.appendChild(criarEl('h2', '', 'Grupo de Maculados'));
    const btnVinc = criarEl('button', 'btn btn-dourado btn-compacto', '+ Vincular Maculado');
    btnVinc.type = 'button';
    btnVinc.addEventListener('click', () => abrirModalVincularMaculado(camp));
    cab.appendChild(btnVinc);
    container.appendChild(cab);

    /* Painel Exclusivo do Mestre (reconhecido por posse da campanha) */
    if (souMestre) {
      const painel = criarEl('div', 'mestre-painel');
      const topoM = criarEl('div', 'mestre-painel-topo');
      topoM.appendChild(criarEl('h3', '', 'Painel do Mestre'));

      const selosM = criarEl('div', 'camp-card-selos');
      selosM.appendChild(criarEl('span', 'selo camp-selo-mestre', 'Acesso por Posse'));
      if (prontosNivel > 0) {
        selosM.appendChild(
          criarEl(
            'span',
            'selo selo-alerta-dourado',
            `${prontosNivel} ${prontosNivel === 1 ? 'pronto p/ evoluir' : 'prontos p/ evoluir'}`
          )
        );
      }
      topoM.appendChild(selosM);
      painel.appendChild(topoM);

      painel.appendChild(
        criarEl(
          'p',
          'texto-suave',
          'Distribua Chroma, edite Stats/Nível livremente, conceda relíquias Raras/Ocultas ou restaure o grupo em uma Graça.'
        )
      );

      const acoesM = criarEl('div', 'linha');
      const btnChroma = criarEl('button', 'btn btn-dourado btn-compacto', 'Distribuir Chroma');
      btnChroma.type = 'button';
      btnChroma.addEventListener('click', () => abrirModalChroma(camp));

      const btnStatsMestre = criarEl('button', 'btn btn-contorno btn-compacto', 'Editar Stats (Mestre)');
      btnStatsMestre.type = 'button';
      btnStatsMestre.addEventListener('click', () => abrirModalEditarStatsMestre(camp));

      const btnConceder = criarEl('button', 'btn btn-contorno btn-compacto', 'Conceder Raro / Oculto');
      btnConceder.type = 'button';
      btnConceder.addEventListener('click', () => abrirModalConcederItem(camp));

      const btnGraca = criarEl('button', 'btn btn-fantasma btn-compacto', 'Descanso na Graça');
      btnGraca.type = 'button';
      btnGraca.addEventListener('click', () => descansarGrupoNaGraca(camp));

      acoesM.appendChild(btnChroma);
      acoesM.appendChild(btnStatsMestre);
      acoesM.appendChild(btnConceder);
      acoesM.appendChild(btnGraca);
      painel.appendChild(acoesM);
      container.appendChild(painel);
    }

    if (membros.length === 0) {
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl('p', '', 'Nenhum Maculado vinculado a esta campanha ainda.')
      );
      const btnAdd = criarEl('button', 'btn btn-dourado btn-compacto', '+ Vincular Maculado');
      btnAdd.type = 'button';
      btnAdd.addEventListener('click', () => abrirModalVincularMaculado(camp));
      vazio.appendChild(btnAdd);
      container.appendChild(vazio);
      return;
    }

    const lista = criarEl('div', 'grupo-lista');
    membros.forEach(({ id, maculado }) => {
      const card = criarEl('article', 'grupo-card');

      if (!maculado) {
        card.appendChild(criarEl('strong', '', 'Maculado removido localmente'));
        card.appendChild(criarEl('p', 'texto-suave', `ID: ${id}`));
        const btnLimpar = criarEl('button', 'btn btn-perigo btn-compacto', 'Desvincular');
        btnLimpar.type = 'button';
        btnLimpar.addEventListener('click', () => {
          core.atualizarCampanhaAtiva((c) => {
            c.maculadosIds = (c.maculadosIds || []).filter((x) => x !== id);
          });
        });
        card.appendChild(btnLimpar);
        lista.appendChild(card);
        return;
      }

      const resumo = calcularResumoGrupo(maculado);
      const saldoChroma = Math.max(0, Number(maculado.chroma || 0));
      const custoProx = custoProximoNivel(maculado);
      const prontoEvoluir = saldoChroma >= custoProx;
      const pctChroma = percentual(saldoChroma, custoProx);
      const bonusFeit = window.NOVA_SISTEMA?.calcularBonusChromaFeiticeiro?.(
        maculado.classeId,
        resumo.stats?.ARC ?? maculado.stats?.ARC ?? 10
      ) || 0;

      const topo = criarEl('div', 'grupo-card-topo');
      const avatar = criarEl('div', 'grupo-avatar');
      avatar.style.borderColor = maculado.tokenBorda || '#c9a255';
      if (maculado.retrato) {
        const img = document.createElement('img');
        img.src = maculado.retrato;
        img.alt = maculado.nome;
        img.addEventListener('error', () => {
          avatar.textContent = (maculado.nome || 'M').charAt(0).toUpperCase();
        }, { once: true });
        avatar.appendChild(img);
      } else {
        avatar.textContent = (maculado.nome || 'M').charAt(0).toUpperCase();
      }

      const meta = criarEl('div', 'grupo-meta');
      meta.appendChild(criarEl('div', 'grupo-nome', maculado.nome));

      const classeExib = maculado.especializacaoNome
        ? `${resolverClasse(maculado)} (${maculado.especializacaoNome})`
        : resolverClasse(maculado);
      meta.appendChild(
        criarEl(
          'div',
          'texto-suave',
          `${classeExib} • ${resolverOrigem(maculado)} • Nív. ${maculado.nivel || 1}`
        )
      );

      const selos = criarEl('div', 'camp-card-selos');
      selos.appendChild(criarEl('span', 'selo selo-dourado', `Def ${resumo.recursos.defesa}`));
      selos.appendChild(criarEl('span', 'selo', `Mov ${resumo.recursos.movimentoMetros}m`));
      if (bonusFeit > 0) {
        selos.appendChild(criarEl('span', 'selo selo-dourado', `+${bonusFeit}% Chroma`));
      }
      if (prontoEvoluir) {
        selos.appendChild(
          criarEl('span', 'selo selo-alerta-dourado', `Pronto Nív. ${(maculado.nivel || 1) + 1} ★`)
        );
      }
      meta.appendChild(selos);

      topo.appendChild(avatar);
      topo.appendChild(meta);
      card.appendChild(topo);

      /* Mini barras PV / PM / EST */
      const barras = criarEl('div', 'grupo-mini-barras');
      barras.appendChild(criarMiniBarraGrupo('PV', 'barra-pv', resumo.pvAtual, resumo.recursos.pvMax));
      barras.appendChild(criarMiniBarraGrupo('PM', 'barra-pm', resumo.pmAtual, resumo.recursos.pmMax));
      barras.appendChild(criarMiniBarraGrupo('EST', 'barra-est', resumo.estAtual, resumo.recursos.estMax));
      card.appendChild(barras);

      /* Barra de Progresso de Chroma (visível ao grupo; ajuste exclusivo do Mestre) */
      const chromaBox = criarEl('div', `grupo-chroma-box${prontoEvoluir ? ' pronto' : ''}`);
      const chromaCab = criarEl('div', 'grupo-chroma-cab');
      chromaCab.appendChild(criarEl('span', '', 'Chroma'));
      chromaCab.appendChild(
        criarEl('strong', '', `${fmtChroma(saldoChroma)} / ${fmtChroma(custoProx)}`)
      );
      chromaBox.appendChild(chromaCab);

      const trilhoC = criarEl('div', 'grupo-chroma-trilho');
      const fillC = criarEl('div', 'grupo-chroma-fill');
      fillC.style.width = `${pctChroma}%`;
      trilhoC.appendChild(fillC);
      chromaBox.appendChild(trilhoC);

      const chromaMeta = criarEl('div', 'grupo-chroma-meta');
      if (prontoEvoluir) {
        chromaMeta.appendChild(
          criarEl('strong', '', `Pronto para Nível ${(maculado.nivel || 1) + 1} (abra a ficha para evoluir)`)
        );
      } else {
        chromaMeta.appendChild(
          criarEl('span', '', `Faltam ${fmtChroma(custoProx - saldoChroma)} para o Nív. ${(maculado.nivel || 1) + 1}`)
        );
      }
      chromaMeta.appendChild(criarEl('span', '', `${pctChroma}%`));
      chromaBox.appendChild(chromaMeta);
      card.appendChild(chromaBox);

      /* Ações do Cartão */
      const acoes = criarEl('div', 'linha');
      const btnFicha = criarEl('button', 'btn btn-dourado btn-compacto', 'Abrir Ficha');
      btnFicha.type = 'button';
      btnFicha.style.flex = '1';
      btnFicha.addEventListener('click', () => {
        if (typeof core.abrirFichaFlutuante === 'function') {
          core.abrirFichaFlutuante(maculado.id, maculado.nome);
        } else {
          window.location.href = `ficha.html?id=${encodeURIComponent(maculado.id)}`;
        }
      });
      acoes.appendChild(btnFicha);

      const btnTab = criarEl('button', 'btn btn-contorno btn-compacto', 'No Tabuleiro');
      btnTab.type = 'button';
      btnTab.addEventListener('click', () => enviarMaculadoAoTabuleiro(camp, maculado));
      acoes.appendChild(btnTab);
      card.appendChild(acoes);

      /* Controles Rápidos Exclusivos do Mestre */
      if (souMestre) {
        const ctrlM = criarEl('div', 'grupo-controles-mestre');

        const btnMenosPv = criarEl('button', 'comb-pv-btn', '−5 PV');
        btnMenosPv.type = 'button';
        btnMenosPv.addEventListener('click', () => ajustarPvRapidoMaculado(maculado.id, -5));

        const btnMaisPv = criarEl('button', 'comb-pv-btn', '+5 PV');
        btnMaisPv.type = 'button';
        btnMaisPv.addEventListener('click', () => ajustarPvRapidoMaculado(maculado.id, 5));

        const btnStats = criarEl('button', 'btn btn-contorno btn-compacto', 'Stats');
        btnStats.type = 'button';
        btnStats.addEventListener('click', () => abrirModalEditarStatsMestre(camp, maculado.id));

        const btnChromaInd = criarEl('button', 'btn btn-contorno btn-compacto', '+ Chroma');
        btnChromaInd.type = 'button';
        btnChromaInd.addEventListener('click', () => abrirModalChroma(camp, maculado.id));

        const btnItem = criarEl('button', 'btn btn-fantasma btn-compacto', '+ Item');
        btnItem.type = 'button';
        btnItem.addEventListener('click', () => abrirModalConcederItem(camp, maculado.id));

        const btnDesv = criarEl('button', 'btn btn-perigo btn-compacto', 'Desvincular');
        btnDesv.type = 'button';
        btnDesv.addEventListener('click', () => {
          core.atualizarCampanhaAtiva((c) => {
            c.maculadosIds = (c.maculadosIds || []).filter((x) => x !== maculado.id);
          }, { mensagemToast: `"${maculado.nome}" removido do grupo.` });
        });

        ctrlM.appendChild(btnMenosPv);
        ctrlM.appendChild(btnMaisPv);
        ctrlM.appendChild(btnStats);
        ctrlM.appendChild(btnChromaInd);
        ctrlM.appendChild(btnItem);
        ctrlM.appendChild(btnDesv);
        card.appendChild(ctrlM);
      }

      lista.appendChild(card);
    });

    container.appendChild(lista);
  }

  /* =========================================================
     ABA 5: DIÁRIO DE PISTAS & NOTAS DO MESTRE
     ========================================================= */
  function abrirModalNotaDiario(camp, notaEditar = null) {
    const core = getCore();
    const souMestre = core.isMestre(camp);
    const editando = Boolean(notaEditar);

    core.abrirModal({
      titulo: editando ? 'Editar Anotação' : 'Nova Anotação no Diário',
      montarCorpo: (corpo) => {
        const inpTitulo = document.createElement('input');
        inpTitulo.type = 'text';
        inpTitulo.maxLength = 80;
        inpTitulo.placeholder = 'Ex.: O Selo Quebrado de Camelot';
        inpTitulo.value = notaEditar?.titulo || '';

        const selCat = document.createElement('select');
        CATEGORIAS_DIARIO.forEach((cat) => {
          const opt = document.createElement('option');
          opt.value = cat.id;
          opt.textContent = cat.nome;
          if ((notaEditar?.categoria || 'pista') === cat.id) opt.selected = true;
          selCat.appendChild(opt);
        });

        const txtCorpo = document.createElement('textarea');
        txtCorpo.rows = 5;
        txtCorpo.placeholder = 'Descreva a pista, objetivo, nome de NPC ou anotação de sessão...';
        txtCorpo.value = notaEditar?.conteudo || '';

        const grpTit = criarEl('div', 'pilha-sm');
        grpTit.appendChild(criarEl('label', '', 'Título *'));
        grpTit.appendChild(inpTitulo);

        const grpCat = criarEl('div', 'pilha-sm');
        grpCat.appendChild(criarEl('label', '', 'Categoria'));
        grpCat.appendChild(selCat);

        const grpTxt = criarEl('div', 'pilha-sm');
        grpTxt.appendChild(criarEl('label', '', 'Conteúdo *'));
        grpTxt.appendChild(txtCorpo);

        corpo.appendChild(grpTit);
        corpo.appendChild(grpCat);
        corpo.appendChild(grpTxt);

        let chkSecreto = null;
        if (souMestre) {
          const lblSec = criarEl('label', 'linha');
          lblSec.style.cursor = 'pointer';
          chkSecreto = document.createElement('input');
          chkSecreto.type = 'checkbox';
          chkSecreto.checked = Boolean(notaEditar?.secreto);
          chkSecreto.style.width = 'auto';
          lblSec.appendChild(chkSecreto);
          lblSec.appendChild(criarEl('span', '', 'Nota Secreta (visível apenas para o Mestre)'));
          corpo.appendChild(lblSec);
        }

        const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Salvar no Diário');
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          const titulo = inpTitulo.value.trim();
          const conteudo = txtCorpo.value.trim();
          if (!titulo || !conteudo) {
            window.NOVA?.toast?.('Preencha o título e o conteúdo da anotação.');
            return;
          }

          const usuario = core.getUsuarioAtual();
          const dataFmt = new Date().toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
          });

          core.atualizarCampanhaAtiva((c) => {
            const lista = Array.isArray(c.diario) ? [...c.diario] : [];
            if (editando) {
              c.diario = lista.map((n) => (n.id === notaEditar.id ? {
                ...n,
                titulo,
                categoria: selCat.value,
                conteudo,
                secreto: souMestre ? Boolean(chkSecreto?.checked) : false,
                atualizadoEm: dataFmt
              } : n));
            } else {
              lista.unshift({
                id: core.gerarId('nota'),
                titulo,
                categoria: selCat.value,
                conteudo,
                secreto: souMestre ? Boolean(chkSecreto?.checked) : false,
                autor: usuario.nome || 'Visitante',
                criadoEm: dataFmt
              });
              c.diario = lista;
            }
          }, { mensagemToast: editando ? 'Anotação atualizada.' : 'Anotação salva no Diário.' });

          core.fecharModal();
        });

        corpo.appendChild(btnSalvar);
      }
    });
  }

  function renderizarDiario(container, camp) {
    const core = getCore();
    const souMestre = core.isMestre(camp);

    const cab = criarEl('div', 'linha-espacada');
    cab.appendChild(criarEl('h2', '', 'Diário de Pistas'));
    const btnNova = criarEl('button', 'btn btn-dourado btn-compacto', '+ Nova Nota');
    btnNova.type = 'button';
    btnNova.addEventListener('click', () => abrirModalNotaDiario(camp));
    cab.appendChild(btnNova);
    container.appendChild(cab);

    /* Filtros */
    const filtros = [
      { id: 'todas', nome: 'Todas' },
      ...CATEGORIAS_DIARIO
    ];
    if (souMestre) filtros.push({ id: 'secreto', nome: 'Segredos' });

    const chips = criarEl('div', 'roll-chips');
    filtros.forEach((f) => {
      const b = criarEl(
        'button',
        `roll-chip${estadoLocal.filtroDiario === f.id ? ' ativo' : ''}`,
        f.nome
      );
      b.type = 'button';
      b.addEventListener('click', () => {
        estadoLocal.filtroDiario = f.id;
        core.renderizarConteudoAba();
      });
      chips.appendChild(b);
    });
    container.appendChild(chips);

    const visiveis = (camp.diario || []).filter((n) => {
      if (n.secreto && !souMestre) return false;
      if (estadoLocal.filtroDiario === 'todas') return true;
      if (estadoLocal.filtroDiario === 'secreto') return Boolean(n.secreto);
      return n.categoria === estadoLocal.filtroDiario;
    });

    const lista = criarEl('div', 'diario-lista');
    if (visiveis.length === 0) {
      lista.appendChild(
        criarEl(
          'div',
          'estado-vazio',
          'Nenhuma pista ou anotação registrada neste filtro ainda.'
        )
      );
      container.appendChild(lista);
      return;
    }

    visiveis.forEach((nota) => {
      const card = criarEl('article', `diario-card${nota.secreto ? ' secreto' : ''}`);
      const topo = criarEl('div', 'diario-card-topo');

      const esq = criarEl('div', '');
      esq.appendChild(criarEl('div', 'diario-card-titulo', nota.titulo));

      const selos = criarEl('div', 'camp-card-selos');
      const nomeCat = CATEGORIAS_DIARIO.find((c) => c.id === nota.categoria)?.nome || 'Nota';
      selos.appendChild(criarEl('span', 'selo selo-dourado', nomeCat));
      if (nota.secreto) {
        selos.appendChild(criarEl('span', 'selo selo-raridade-oculto', 'Segredo do Mestre'));
      }
      selos.appendChild(criarEl('span', 'selo', `${nota.autor || 'Mesa'} • ${nota.criadoEm || ''}`));
      esq.appendChild(selos);
      topo.appendChild(esq);
      card.appendChild(topo);

      const corpoTxt = criarEl('p', '', nota.conteudo);
      corpoTxt.style.whiteSpace = 'pre-wrap';
      card.appendChild(corpoTxt);

      if (souMestre) {
        const acoes = criarEl('div', 'linha');
        const btnVis = criarEl(
          'button',
          'btn btn-contorno btn-compacto',
          nota.secreto ? 'Revelar ao Grupo' : 'Tornar Secreta'
        );
        btnVis.type = 'button';
        btnVis.addEventListener('click', () => {
          core.atualizarCampanhaAtiva((c) => {
            c.diario = (c.diario || []).map((n) =>
              n.id === nota.id ? { ...n, secreto: !n.secreto } : n
            );
          }, {
            mensagemToast: nota.secreto
              ? 'Pista revelada ao grupo!'
              : 'Anotação ocultada (apenas Mestre).'
          });
        });

        const btnEdit = criarEl('button', 'btn btn-fantasma btn-compacto', 'Editar');
        btnEdit.type = 'button';
        btnEdit.addEventListener('click', () => abrirModalNotaDiario(camp, nota));

        const btnDel = criarEl('button', 'btn btn-perigo btn-compacto', 'Excluir');
        btnDel.type = 'button';
        btnDel.addEventListener('click', () => {
          core.atualizarCampanhaAtiva((c) => {
            c.diario = (c.diario || []).filter((n) => n.id !== nota.id);
          }, { mensagemToast: 'Anotação removida.' });
        });

        acoes.appendChild(btnVis);
        acoes.appendChild(btnEdit);
        acoes.appendChild(btnDel);
        card.appendChild(acoes);
      }

      lista.appendChild(card);
    });

    container.appendChild(lista);
  }

  window.NOVA_CAMP_GRUPO = {
    renderizarGrupo,
    renderizarDiario,
    abrirModalConcederItem,
    abrirModalChroma,
    abrirModalEditarStatsMestre
  };
})();
