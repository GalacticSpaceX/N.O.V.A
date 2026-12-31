/* =========================================================
   N.O.V.A • COROA DE CINZAS — ABAS INTERNAS DA FICHA (v5.1)
   Arquivo: js/ficha-abas.js
   Depende de: dados/sistema-config.js, dados/origens.js,
               dados/acoes-universais.js, dados/homebrew/carregador.js,
               js/maculados-lista.js, js/ficha-core.js
   Exporta: window.NOVA_FICHA_ABAS
   ========================================================= */

(function () {
  'use strict';

  const LIMITE_MODIFICACOES_PADRAO = 3;

  const ROTULOS_ACAO = {
    acao: 'Ação',
    acao_bonus: 'Ação Bônus',
    reacao: 'Reação',
    passiva: 'Passiva',
    livre: 'Livre'
  };

  const ROTULOS_BONUS = {
    pv: 'PV',
    pm: 'PM',
    est: 'EST',
    armadura: 'Armadura',
    escudo: 'Escudo',
    defesaOutros: 'Defesa',
    carga: 'Carga',
    movimento: 'Mov. (m)',
    bonusAcerto: 'Acerto',
    bonusDano: 'Dano'
  };

  const ROTULOS_TIPO_MOD = {
    runa: 'Runa',
    cinza_guerra: 'Cinza de Guerra',
    infusao: 'Infusão',
    melhoria: 'Melhoria',
    outro: 'Outro'
  };

  const filtros = {
    periciaBusca: '',
    periciaSoTreinadas: false,
    habFonte: 'todas',
    acaoUnivTipo: 'todas'
  };

  function getCore() {
    return window.NOVA_FICHA;
  }

  function getSistema() {
    return window.NOVA_SISTEMA;
  }

  function criarEl(tag, classe, texto) {
    return getCore().criarEl(tag, classe, texto);
  }

  function gerarId(prefixo) {
    if (window.NOVA_MACULADOS && typeof window.NOVA_MACULADOS.gerarId === 'function') {
      return window.NOVA_MACULADOS.gerarId(prefixo);
    }
    return `${prefixo || 'id'}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function clonarObjeto(obj) {
    if (!obj || typeof obj !== 'object') return obj;
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (_err) {
      return { ...obj };
    }
  }

  function formatarSigla(attrId) {
    if (!attrId) return '';
    return attrId === 'FE' ? 'FÉ' : attrId;
  }

  function formatarTipoAcao(tipo) {
    return ROTULOS_ACAO[tipo] || tipo || 'Ação';
  }

  function formatarTipoMod(tipo) {
    return ROTULOS_TIPO_MOD[tipo] || 'Modificação';
  }

  function obterLimiteModificacoes(item) {
    const lim = Number(item?.limiteModificacoes);
    return Number.isFinite(lim) && lim > 0 ? Math.floor(lim) : LIMITE_MODIFICACOES_PADRAO;
  }

  function obterModificacoesItem(item) {
    return Array.isArray(item?.modificacoes) ? item.modificacoes : [];
  }

  function extrairBonusCombateDireto(obj) {
    if (!obj || typeof obj !== 'object') return { bonusAcerto: 0, bonusDano: 0 };
    const b = obj.bonus && typeof obj.bonus === 'object' ? obj.bonus : {};
    const acerto = Number(obj.bonusAcerto ?? b.bonusAcerto ?? 0) || 0;
    const dano = Number(obj.bonusDano ?? b.bonusDano ?? 0) || 0;
    return { bonusAcerto: acerto, bonusDano: dano };
  }

  function extrairBonusCombateMod(mod) {
    if (!mod || typeof mod !== 'object') return { bonusAcerto: 0, bonusDano: 0 };
    const b = mod.bonus && typeof mod.bonus === 'object' ? mod.bonus : {};
    const acerto = Number(b.bonusAcerto ?? mod.bonusAcerto ?? 0) || 0;
    const dano = Number(b.bonusDano ?? mod.bonusDano ?? 0) || 0;
    return { bonusAcerto: acerto, bonusDano: dano };
  }

  function extrairAcoesArmaComOrigem(item) {
    const lista = [];
    if (!item || typeof item !== 'object') return lista;

    if (Array.isArray(item.acoesArma)) {
      item.acoesArma.forEach((ac) => {
        if (!ac || !ac.nome) return;
        lista.push({ ...ac, _origemItem: item.nome, _origemMod: '' });
      });
    }

    obterModificacoesItem(item).forEach((mod) => {
      if (!Array.isArray(mod?.acoesArma)) return;
      mod.acoesArma.forEach((ac) => {
        if (!ac || !ac.nome) return;
        lista.push({ ...ac, _origemItem: item.nome, _origemMod: mod.nome || 'Modificação' });
      });
    });

    return lista;
  }

  function somarBonusStatsDeEquipamentos(inventario) {
    const equip = {};
    const mods = {};

    (Array.isArray(inventario) ? inventario : []).forEach((it) => {
      if (!it || !it.equipado) return;

      const bStats = it.bonus && typeof it.bonus.stats === 'object' ? it.bonus.stats : null;
      if (bStats) {
        Object.entries(bStats).forEach(([attr, val]) => {
          const n = Number(val || 0);
          if (n) equip[attr] = (equip[attr] || 0) + n;
        });
      }

      obterModificacoesItem(it).forEach((mod) => {
        const mStats = mod?.bonus && typeof mod.bonus.stats === 'object' ? mod.bonus.stats : null;
        if (!mStats) return;
        Object.entries(mStats).forEach(([attr, val]) => {
          const n = Number(val || 0);
          if (n) mods[attr] = (mods[attr] || 0) + n;
        });
      });
    });

    return { equip, mods };
  }

  /* Compatível com ficha-core.js v4.x e v5.1 sem dupla contagem */
  function obterStatsComDetalhes() {
    const core = getCore();
    const sistema = getSistema();
    const m = core.getMaculado();
    const resumo = core.getResumo() || {};
    const statsBase = resumo.statsBase || m?.stats || {};
    const bonusTraco = resumo.bonusTraco || {};
    const local = somarBonusStatsDeEquipamentos(m?.inventario);

    const coreTemEquip = Boolean(
      resumo.bonusEquipStats || resumo.bonusStatsEquip || resumo.bonusEquipamentosStats
    );
    const coreTemMods = Boolean(
      resumo.bonusModStats || resumo.bonusStatsMods || resumo.bonusModificacoesStats
    );

    const bonusEquip = resumo.bonusEquipStats || resumo.bonusStatsEquip || resumo.bonusEquipamentosStats || local.equip;
    const bonusMods = resumo.bonusModStats || resumo.bonusStatsMods || resumo.bonusModificacoesStats || local.mods;

    const stats = {};
    (sistema?.ATRIBUTOS || []).forEach((attr) => {
      const id = attr.id;
      const base = Number(statsBase[id] ?? 10);
      const traco = Number(bonusTraco[id] || 0);
      const eq = Number(bonusEquip[id] || 0);
      const mod = Number(bonusMods[id] || 0);
      const valorCore = Number(resumo.stats?.[id] ?? (base + traco));

      if (coreTemEquip || coreTemMods) {
        stats[id] = valorCore;
      } else if (valorCore === base + traco && (eq !== 0 || mod !== 0)) {
        stats[id] = base + traco + eq + mod;
      } else {
        stats[id] = valorCore;
      }
    });

    return { statsBase, bonusTraco, bonusEquip, bonusMods, stats };
  }

  /* Tenta descontar custos no formato "6 PM" ou "5 EST" */
  function tentarGastarCusto(custoTexto, nomeAcao) {
    const core = getCore();
    const m = core.getMaculado();
    if (!m || !custoTexto) return true;

    const match = String(custoTexto).match(/(\d+)\s*(PM|EST|PV)/i);
    if (!match) {
      window.NOVA?.toast?.(`${nomeAcao} ativada (${custoTexto}).`);
      return true;
    }

    const qtd = Number(match[1]);
    const rec = match[2].toLowerCase();
    const atual = Number(m.recursosAtuais?.[rec] ?? 0);

    if (qtd <= 0) {
      window.NOVA?.toast?.(`${nomeAcao} executada (sem custo).`);
      return true;
    }

    if (atual < qtd) {
      window.NOVA?.toast?.(
        `${rec.toUpperCase()} insuficiente para ${nomeAcao} (precisa de ${qtd}, atual: ${atual}).`
      );
      return false;
    }

    core.salvarEAtualizar((mac) => {
      mac.recursosAtuais = {
        ...mac.recursosAtuais,
        [rec]: Math.max(0, atual - qtd)
      };
    }, {
      reRenderAbas: false,
      mensagemToast: `${nomeAcao} usada (−${qtd} ${rec.toUpperCase()}).`
    });
    return true;
  }

  function verificarRequisitos(requisitos, stats) {
    const faltando = [];
    if (!requisitos || typeof requisitos !== 'object') return faltando;

    Object.entries(requisitos).forEach(([attr, minimo]) => {
      const valAtual = Number(stats?.[attr] ?? 0);
      const valMin = Number(minimo || 0);
      if (valAtual < valMin) {
        faltando.push(`${formatarSigla(attr)} ${valMin} (atual ${valAtual})`);
      }
    });
    return faltando;
  }

  function formatarListaBonus(bonus, extrasCombate) {
    const lista = [];
    const b = bonus && typeof bonus === 'object' ? bonus : {};

    if (b.stats && typeof b.stats === 'object') {
      Object.entries(b.stats).forEach(([attr, valor]) => {
        const num = Number(valor || 0);
        if (!num) return;
        const sinal = num > 0 ? `+${num}` : String(num);
        lista.push(`${sinal} ${formatarSigla(attr)}`);
      });
    }

    const jaTemAcerto = Number(b.bonusAcerto || 0) !== 0;
    const jaTemDano = Number(b.bonusDano || 0) !== 0;

    Object.entries(b).forEach(([chave, valor]) => {
      if (chave === 'stats') return;
      const num = Number(valor || 0);
      if (!num) return;
      const sinal = num > 0 ? `+${num}` : String(num);
      const rotulo = ROTULOS_BONUS[chave] || chave;
      lista.push(`${sinal} ${rotulo}`);
    });

    if (extrasCombate && typeof extrasCombate === 'object') {
      const ac = Number(extrasCombate.bonusAcerto || 0);
      const dn = Number(extrasCombate.bonusDano || 0);
      if (ac && !jaTemAcerto) lista.push(`${ac > 0 ? `+${ac}` : ac} Acerto`);
      if (dn && !jaTemDano) lista.push(`${dn > 0 ? `+${dn}` : dn} Dano`);
    }

    return lista;
  }

  function inferirTipoModDeItem(item) {
    const sub = String(item?.subtipo || '').toLowerCase();
    const nome = String(item?.nome || '').toLowerCase();
    if (sub === 'runa' || nome.includes('runa')) return 'runa';
    if (sub === 'cinza_guerra' || sub === 'cinza' || nome.includes('cinza')) return 'cinza_guerra';
    if (sub === 'infusao' || nome.includes('infus')) return 'infusao';
    return 'melhoria';
  }

  function converterItemEmModificacao(item, tipoEscolhido) {
    const snapshot = clonarObjeto(item);
    snapshot.equipado = false;
    snapshot.quantidade = 1;

    const bonusOrig = item.bonus && typeof item.bonus === 'object' ? clonarObjeto(item.bonus) : {};
    const statsObj = {};
    (getSistema()?.ATRIBUTOS || []).forEach((a) => {
      const v = Number(bonusOrig.stats?.[a.id] || 0);
      if (v) statsObj[a.id] = v;
    });

    const comb = extrairBonusCombateDireto(item);
    const bonusNorm = {
      stats: statsObj,
      pv: Number(bonusOrig.pv || 0),
      pm: Number(bonusOrig.pm || 0),
      est: Number(bonusOrig.est || 0),
      armadura: Number(bonusOrig.armadura || 0),
      escudo: Number(bonusOrig.escudo || 0),
      defesaOutros: Number(bonusOrig.defesaOutros || 0),
      carga: Number(bonusOrig.carga || 0),
      movimento: Number(bonusOrig.movimento || 0),
      bonusAcerto: comb.bonusAcerto,
      bonusDano: comb.bonusDano
    };

    const acoes = Array.isArray(item.acoesArma) ? clonarObjeto(item.acoesArma) : [];

    return {
      id: gerarId('mod'),
      origem: 'mochila',
      tipo: tipoEscolhido || inferirTipoModDeItem(item),
      nome: item.nome || 'Modificação',
      descricao: item.descricao || '',
      bonus: bonusNorm,
      acoesArma: acoes,
      itemOriginal: snapshot
    };
  }

  function devolverModParaMochila(mac, mod) {
    if (!mod || mod.origem !== 'mochila' || !mod.itemOriginal) return false;
    const inv = Array.isArray(mac.inventario) ? mac.inventario : [];
    const orig = clonarObjeto(mod.itemOriginal);
    orig.equipado = false;
    orig.quantidade = Math.max(1, Number(orig.quantidade || 1));

    const existente = inv.find((x) => x && x.id === orig.id && !x.equipado);
    if (existente) {
      existente.quantidade = Number(existente.quantidade || 1) + orig.quantidade;
    } else {
      if (inv.some((x) => x && x.id === orig.id)) {
        orig.id = gerarId('inv');
      }
      inv.push(orig);
    }

    mac.inventario = inv;
    return true;
  }

  /* =========================================================
     ABA 1: OS 8 ATRIBUTOS (BLOQUEADOS P/ JOGADOR) + NOTAS
     ========================================================= */
  function renderizarAbaAtributos(container) {
    const core = getCore();
    const sistema = getSistema();
    const m = core.getMaculado();
    const { statsBase, bonusTraco, bonusEquip, bonusMods, stats } = obterStatsComDetalhes();

    const somaBase = Object.values(statsBase).reduce((acc, n) => acc + Number(n || 0), 0);
    const somaEfetiva = Object.values(stats).reduce((acc, n) => acc + Number(n || 0), 0);

    const cab = criarEl('div', 'linha-espacada');
    const tit = criarEl('div', '');
    tit.appendChild(criarEl('h2', '', 'Atributos (8 Stats)'));
    const infoSoma = somaEfetiva !== somaBase
      ? `Base: ${somaBase} pts • Efetivo total: ${somaEfetiva} pts • Toque em Teste ou Poder.`
      : `Base fixa: ${somaBase} pts • Toque em Teste ou Poder para rolar.`;
    tit.appendChild(criarEl('p', 'texto-suave', infoSoma));
    cab.appendChild(tit);

    if (typeof core.abrirModalSubirNivel === 'function') {
      const btnSubir = criarEl('button', 'btn btn-dourado btn-compacto', 'Subir de Nível');
      btnSubir.type = 'button';
      btnSubir.addEventListener('click', () => core.abrirModalSubirNivel());
      cab.appendChild(btnSubir);
    }
    container.appendChild(cab);

    const avisoTrava = criarEl('div', 'ficha-aviso-trava');
    avisoTrava.appendChild(criarEl('span', 'selo selo-dourado', 'Edição Bloqueada'));
    avisoTrava.appendChild(
      criarEl(
        'span',
        'texto-suave',
        'Os 8 atributos evoluem ao Subir de Nível (Chroma) ou por equipamentos, relíquias e modificações equipadas.'
      )
    );
    container.appendChild(avisoTrava);

    const grid = criarEl('div', 'ficha-stats-grid');

    sistema.ATRIBUTOS.forEach((attr) => {
      const valorBase = Number(statsBase[attr.id] ?? 10);
      const bTraco = Number(bonusTraco[attr.id] || 0);
      const bEquip = Number(bonusEquip[attr.id] || 0);
      const bMods = Number(bonusMods[attr.id] || 0);
      const valorEfetivo = Number(stats[attr.id] ?? valorBase);
      const teste = sistema.calcularTesteStat(valorEfetivo);
      const dano = sistema.calcularEscalaDano(valorEfetivo);

      const card = criarEl('div', 'ficha-stat-card');

      const topo = criarEl('div', 'ficha-stat-cab');
      topo.appendChild(criarEl('span', 'ficha-stat-sigla', attr.sigla));
      topo.appendChild(criarEl('span', 'ficha-stat-nome', attr.nome));
      card.appendChild(topo);

      const valorLinha = criarEl('div', 'ficha-stat-valor-travado');
      valorLinha.appendChild(criarEl('span', 'ficha-stat-num', String(valorEfetivo)));
      valorLinha.appendChild(criarEl('span', 'ficha-stat-badge-fixo', 'Fixo'));
      card.appendChild(valorLinha);

      /* Separação clara: Base + Traço + Equip./Relíquias + Modificações */
      const partes = [];
      if (bTraco) partes.push({ cls: '', txt: `${sistema.formatarSinal(bTraco)} Traço` });
      if (bEquip) partes.push({ cls: 'equip', txt: `${sistema.formatarSinal(bEquip)} Equip.` });
      if (bMods) partes.push({ cls: 'mods', txt: `${sistema.formatarSinal(bMods)} Mods` });

      const breakdown = criarEl('div', 'ficha-stat-breakdown');
      if (partes.length > 0) {
        breakdown.appendChild(criarEl('span', 'ficha-stat-sub base', `Base ${valorBase}`));
        partes.forEach((p) => {
          breakdown.appendChild(criarEl('span', `ficha-stat-sub${p.cls ? ` ${p.cls}` : ''}`, p.txt));
        });
      } else {
        breakdown.appendChild(criarEl('span', 'ficha-stat-sub base', `Base ${valorBase}`));
      }
      card.appendChild(breakdown);

      card.appendChild(
        criarEl('div', 'ficha-stat-escala', `Teste ${sistema.formatarSinal(teste.bonus)} • ${dano.formula}`)
      );

      const acoes = criarEl('div', 'ficha-stat-acoes');
      const btnTeste = criarEl('button', 'btn btn-contorno', 'Teste');
      btnTeste.type = 'button';
      btnTeste.addEventListener('click', () => {
        core.rolarTesteFicha({
          rotulo: `Teste de ${attr.nome} (${attr.sigla})`,
          bonus: teste.bonus,
          desvantagemBase: teste.desvantagemBase
        });
      });

      const btnPoder = criarEl('button', 'btn btn-fantasma', 'Poder');
      btnPoder.type = 'button';
      btnPoder.addEventListener('click', () => {
        core.rolarDanoFicha({
          rotulo: `Escala de ${attr.nome} (${attr.sigla})`,
          valorStat: valorEfetivo
        });
      });

      acoes.appendChild(btnTeste);
      acoes.appendChild(btnPoder);
      card.appendChild(acoes);

      grid.appendChild(card);
    });

    container.appendChild(grid);
    container.appendChild(criarEl('hr', 'divisor-dourado'));

    /* Campos de Texto Complementares */
    const camposGrid = criarEl('div', 'ficha-campos-texto');
    [
      { chave: 'protecao', rotulo: 'Proteção / Armadura', placeholder: 'Ex.: Armadura leve, escudo de madeira...' },
      { chave: 'resistencias', rotulo: 'Resistências & Imunidades', placeholder: 'Ex.: Resistência a Chama, vantagem contra sono...' },
      { chave: 'proficiencias', rotulo: 'Proficiências', placeholder: 'Ex.: Espadas retas, escudos leves, armaduras leves...' },
      { chave: 'notasMestre', rotulo: 'Anotações do Maculado', placeholder: 'Histórico, juramentos, pistas pessoais ou notas de mesa...' }
    ].forEach((c) => {
      const grp = criarEl('div', 'pilha-sm');
      grp.appendChild(criarEl('label', '', c.rotulo));
      const txt = document.createElement('textarea');
      txt.rows = 2;
      txt.placeholder = c.placeholder;
      txt.value = m[c.chave] || '';
      txt.addEventListener('change', () => {
        core.salvarEAtualizar((mac) => {
          mac[c.chave] = txt.value.trim();
        }, { reRenderAbas: false, mensagemToast: `${c.rotulo} salvo.` });
      });
      grp.appendChild(txt);
      camposGrid.appendChild(grp);
    });

    container.appendChild(camposGrid);
  }

  /* =========================================================
     ABA 2: PERÍCIAS MEDIEVAIS (COM MONTARIA)
     ========================================================= */
  function renderizarAbaPericias(container) {
    const core = getCore();
    const sistema = getSistema();
    const { stats } = obterStatsComDetalhes();

    container.appendChild(criarEl('h2', '', 'Perícias'));

    const filtroLinha = criarEl('div', 'pericias-filtro-linha');
    const inpBusca = document.createElement('input');
    inpBusca.type = 'search';
    inpBusca.placeholder = 'Filtrar perícia ou atributo...';
    inpBusca.value = filtros.periciaBusca;
    inpBusca.addEventListener('input', () => {
      filtros.periciaBusca = inpBusca.value;
      renderizarListaPericias();
    });

    const btnTreinadas = criarEl(
      'button',
      `modo-chip${filtros.periciaSoTreinadas ? ' ativo' : ''}`,
      'Só Treinadas'
    );
    btnTreinadas.type = 'button';
    btnTreinadas.addEventListener('click', () => {
      filtros.periciaSoTreinadas = !filtros.periciaSoTreinadas;
      btnTreinadas.classList.toggle('ativo', filtros.periciaSoTreinadas);
      renderizarListaPericias();
    });

    filtroLinha.appendChild(inpBusca);
    filtroLinha.appendChild(btnTreinadas);
    container.appendChild(filtroLinha);

    const listaEl = criarEl('div', 'pericias-lista');
    container.appendChild(listaEl);

    function renderizarListaPericias() {
      listaEl.textContent = '';
      const termo = filtros.periciaBusca.trim().toLowerCase();
      const macAtual = core.getMaculado();

      const filtradas = sistema.PERICIAS.filter((per) => {
        const reg = macAtual.pericias?.[per.id] || {};
        const grau = reg.treino || 'destreinado';
        if (filtros.periciaSoTreinadas && grau === 'destreinado') return false;
        if (!termo) return true;
        const txt = `${per.nome} ${formatarSigla(per.atributo)}`.toLowerCase();
        return txt.includes(termo);
      });

      if (filtradas.length === 0) {
        listaEl.appendChild(criarEl('div', 'estado-vazio', 'Nenhuma perícia encontrada para esse filtro.'));
        return;
      }

      filtradas.forEach((per) => {
        const reg = macAtual.pericias?.[per.id] || {};
        const grauId = reg.treino || 'destreinado';
        const outros = Number(reg.outros || 0);
        const calc = sistema.calcularPericia(per.id, stats, grauId, outros);

        const row = criarEl('div', 'pericia-linha');

        const info = criarEl('div', 'pericia-info');
        info.appendChild(criarEl('div', 'pericia-nome', per.nome));
        const metaTxt = `${formatarSigla(per.atributo)} (${sistema.formatarSinal(calc.modStat)}) + Treino (${sistema.formatarSinal(calc.bonusTreino)})${outros ? ` + Outros (${sistema.formatarSinal(outros)})` : ''}${per.opcional ? ' • Opcional' : ''}`;
        info.appendChild(criarEl('div', 'pericia-meta', metaTxt));

        const totalEl = criarEl('div', 'pericia-total', sistema.formatarSinal(calc.total));

        const ctrls = criarEl('div', 'pericia-controles');

        const selGrau = document.createElement('select');
        selGrau.setAttribute('aria-label', `Grau de treino em ${per.nome}`);
        sistema.GRAUS_TREINO.forEach((g) => {
          const opt = document.createElement('option');
          opt.value = g.id;
          opt.textContent = `${g.nome} (${sistema.formatarSinal(g.bonus)})`;
          if (g.id === grauId) opt.selected = true;
          selGrau.appendChild(opt);
        });
        selGrau.addEventListener('change', () => {
          core.salvarEAtualizar((mac) => {
            mac.pericias = {
              ...(mac.pericias || {}),
              [per.id]: { treino: selGrau.value, outros }
            };
          });
        });

        const inpOutros = criarEl('input', 'pericia-outros');
        inpOutros.type = 'number';
        inpOutros.value = String(outros);
        inpOutros.title = 'Bônus ou penalidade extra';
        inpOutros.setAttribute('aria-label', `Outros em ${per.nome}`);
        inpOutros.addEventListener('change', () => {
          const novoOutros = Number(inpOutros.value) || 0;
          core.salvarEAtualizar((mac) => {
            mac.pericias = {
              ...(mac.pericias || {}),
              [per.id]: { treino: grauId, outros: novoOutros }
            };
          });
        });

        const btnRolar = criarEl('button', 'btn btn-dourado btn-compacto', 'Rolar');
        btnRolar.type = 'button';
        btnRolar.addEventListener('click', () => {
          core.rolarTesteFicha({
            rotulo: `${per.nome} (${formatarSigla(per.atributo)})`,
            bonus: calc.total,
            desvantagemBase: calc.desvantagemBase
          });
        });

        ctrls.appendChild(selGrau);
        ctrls.appendChild(inpOutros);
        ctrls.appendChild(btnRolar);

        row.appendChild(info);
        row.appendChild(totalEl);
        row.appendChild(ctrls);
        listaEl.appendChild(row);
      });
    }

    renderizarListaPericias();
  }

  /* =========================================================
     ABA 3: COMBATE, POSIÇÃO, TURNO, AÇÕES UNIVERSAIS & ARMAS
     ========================================================= */
  function executarAcaoUniversal(acao) {
    const core = getCore();
    const sistema = getSistema();
    const m = core.getMaculado();
    const resumo = core.getResumo();
    const { stats } = obterStatsComDetalhes();
    const posMods = resumo.posicaoMods || {};

    if (acao.id === 'trocar_posicao') {
      window.NOVA?.toast?.('Escolha Neutra, Ataque ou Defesa no seletor de Posição acima.');
      return;
    }

    if (acao.id === 'beber_frasco') {
      if (!core.gastarAcaoTurno('acao_bonus')) return;
      core.usarFrasco('vida');
      return;
    }

    if (acao.id === 'usar_skill') {
      core.setAbaAtiva('habilidades');
      window.NOVA?.toast?.('Selecione a Skill ou Magia na aba Habilidades.');
      return;
    }

    const custoEst = Number(acao.custoEst || 0);
    if (custoEst > 0) {
      const estAtual = Number(m.recursosAtuais?.est ?? 0);
      if (estAtual < custoEst) {
        window.NOVA?.toast?.(`EST insuficiente para ${acao.nome} (precisa de ${custoEst}, atual: ${estAtual}).`);
        return;
      }
    }

    if (!core.gastarAcaoTurno(acao.tipo)) return;

    if (custoEst > 0) {
      core.salvarEAtualizar((mac) => {
        const estCur = Number(mac.recursosAtuais?.est ?? 0);
        mac.recursosAtuais = { ...mac.recursosAtuais, est: Math.max(0, estCur - custoEst) };
      }, { reRenderAbas: false });
    }

    if (acao.rolavel && acao.pericia) {
      const reg = m.pericias?.[acao.pericia] || {};
      let extraMod = Number(reg.outros || 0);
      if (acao.id === 'atacar' || acao.id === 'ataque_oportunidade') {
        extraMod += Number(posMods.acerto || 0);
      } else if (acao.id === 'bloquear_aparar') {
        extraMod += Number(m.bloqueioBonus || 0) + Number(posMods.bloqueio || 0);
      } else if (acao.id === 'esquivar') {
        extraMod += Number(m.esquivaBonus || 0) + Number(posMods.esquiva || 0);
      }

      const calc = sistema.calcularPericia(
        acao.pericia,
        stats,
        reg.treino || 'destreinado',
        extraMod
      );
      if (calc) {
        core.rolarTesteFicha({
          rotulo: acao.nome,
          bonus: calc.total,
          desvantagemBase: calc.desvantagemBase
        });
        return;
      }
    }

    const custoTxt = custoEst > 0 ? ` (−${custoEst} EST)` : '';
    window.NOVA?.toast?.(`${acao.nome} executada${custoTxt}.`);
  }

  function criarPainelTurnoEPosicao() {
    const core = getCore();
    const m = core.getMaculado();
    const resumo = core.getResumo();
    const turno = m.estadoTurno || {};
    const posicaoAtiva = resumo.posicao || { id: 'neutra', nome: 'Neutra', resumo: 'Sem bônus ou penalidades.' };

    const card = criarEl('section', 'combate-turno-card');

    const topo = criarEl('div', 'linha-espacada');
    const tit = criarEl('div', '');
    tit.appendChild(criarEl('h3', '', 'Posição & Economia de Turno'));
    tit.appendChild(criarEl('p', 'texto-suave', posicaoAtiva.resumo));
    topo.appendChild(tit);

    const btnNovoTurno = criarEl('button', 'btn btn-dourado btn-compacto', 'Novo Turno');
    btnNovoTurno.type = 'button';
    btnNovoTurno.addEventListener('click', () => core.novoTurno());
    topo.appendChild(btnNovoTurno);
    card.appendChild(topo);

    const posicoes = window.NOVA_ACOES
      ? window.NOVA_ACOES.listarPosicoes()
      : [
          { id: 'neutra', nome: 'Neutra' },
          { id: 'ataque', nome: 'Ataque' },
          { id: 'defesa', nome: 'Defesa' }
        ];

    const posGrid = criarEl('div', 'posicao-grid');
    posicoes.forEach((p) => {
      const ativa = posicaoAtiva.id === p.id;
      const btn = criarEl('button', `posicao-btn ${p.id}${ativa ? ' ativa' : ''}`, p.nome);
      btn.type = 'button';
      btn.title = p.resumo || p.nome;
      btn.addEventListener('click', () => core.trocarPosicaoCombate(p.id));
      posGrid.appendChild(btn);
    });
    card.appendChild(posGrid);

    const ecoGrid = criarEl('div', 'economia-grid');
    [
      { tipo: 'acao', nome: 'Ações', atual: turno.acoesAtuais ?? 1, max: turno.acoesMax ?? 1 },
      { tipo: 'acao_bonus', nome: 'A. Bônus', atual: turno.bonusAtuais ?? 1, max: turno.bonusMax ?? 1 },
      { tipo: 'reacao', nome: 'Reações', atual: turno.reacoesAtuais ?? 1, max: turno.reacoesMax ?? 1 }
    ].forEach((e) => {
      const box = criarEl('div', `economia-box${e.atual === 0 ? ' zerada' : ''}`);
      box.appendChild(criarEl('span', 'economia-rotulo', e.nome));
      box.appendChild(criarEl('span', 'economia-valor', `${e.atual}/${e.max}`));

      const ctrls = criarEl('div', 'economia-controles');
      const bMenos = criarEl('button', 'btn-recurso', '−');
      bMenos.type = 'button';
      bMenos.setAttribute('aria-label', `Gastar ${e.nome}`);
      bMenos.addEventListener('click', () => core.ajustarAcaoTurno(e.tipo, -1));

      const bMais = criarEl('button', 'btn-recurso', '+');
      bMais.type = 'button';
      bMais.setAttribute('aria-label', `Recuperar ${e.nome}`);
      bMais.addEventListener('click', () => core.ajustarAcaoTurno(e.tipo, 1));

      ctrls.appendChild(bMenos);
      ctrls.appendChild(bMais);
      box.appendChild(ctrls);
      ecoGrid.appendChild(box);
    });
    card.appendChild(ecoGrid);

    return card;
  }

  function criarSecaoAcoesUniversais() {
    const m = getCore().getMaculado();
    const todas = Array.isArray(m.acoesBase) && m.acoesBase.length > 0
      ? m.acoesBase
      : (window.NOVA_ACOES ? window.NOVA_ACOES.listarAcoes() : []);

    const wrap = criarEl('section', 'pilha-sm');

    const cab = criarEl('div', 'linha-espacada');
    cab.appendChild(criarEl('h3', '', 'Ações Universais'));
    const filt = criarEl('div', 'acoes-univ-filtros');
    [
      { id: 'todas', nome: 'Todas' },
      { id: 'acao', nome: 'Ação' },
      { id: 'acao_bonus', nome: 'Bônus' },
      { id: 'reacao', nome: 'Reação' }
    ].forEach((f) => {
      const b = criarEl('button', `modo-chip${filtros.acaoUnivTipo === f.id ? ' ativo' : ''}`, f.nome);
      b.type = 'button';
      b.addEventListener('click', () => {
        filtros.acaoUnivTipo = f.id;
        renderizar();
      });
      filt.appendChild(b);
    });
    cab.appendChild(filt);
    wrap.appendChild(cab);

    const filtradas = todas.filter((a) => filtros.acaoUnivTipo === 'todas' || a.tipo === filtros.acaoUnivTipo);
    const grid = criarEl('div', 'acoes-univ-grid');

    filtradas.forEach((acao) => {
      const card = criarEl('div', 'acao-univ-card');
      const topo = criarEl('div', 'acao-univ-topo');

      const titWrap = criarEl('div', 'pilha-sm');
      titWrap.appendChild(criarEl('strong', '', acao.nome));
      const tags = criarEl('div', 'ataque-selos');
      tags.appendChild(criarEl('span', 'selo selo-dourado', formatarTipoAcao(acao.tipo)));
      if (Number(acao.custoEst || 0) > 0) {
        tags.appendChild(criarEl('span', 'selo', `${acao.custoEst} EST`));
      }
      titWrap.appendChild(tags);
      topo.appendChild(titWrap);

      const btnUsar = criarEl(
        'button',
        `btn ${acao.rolavel ? 'btn-dourado' : 'btn-contorno'} btn-compacto`,
        acao.rolavel ? 'Usar / Rolar' : 'Usar'
      );
      btnUsar.type = 'button';
      btnUsar.addEventListener('click', () => executarAcaoUniversal(acao));
      topo.appendChild(btnUsar);

      card.appendChild(topo);
      if (acao.descricao) {
        card.appendChild(criarEl('p', 'texto-suave', acao.descricao));
      }
      grid.appendChild(card);
    });

    wrap.appendChild(grid);
    return wrap;
  }

  function criarSubcardAcaoArma(acao) {
    const origemMod = acao._origemMod || '';
    const origemItem = acao._origemItem || '';
    const sub = criarEl('div', `acao-arma-subcard${origemMod ? ' origem-mod' : ''}`);
    const subTopo = criarEl('div', 'acao-arma-topo');

    const tit = criarEl('div', 'pilha-sm');
    const linhaTit = criarEl('span', '', `${acao.nome} • ${formatarTipoAcao(acao.tipoAcao)}`);
    tit.appendChild(linhaTit);

    if (origemMod || origemItem) {
      const selos = criarEl('div', 'ataque-selos');
      if (origemMod) {
        selos.appendChild(criarEl('span', 'selo selo-mod-tipo', `Mod: ${origemMod}`));
      }
      if (origemItem && !origemMod) {
        selos.appendChild(criarEl('span', 'selo', origemItem));
      } else if (origemItem && acao._exibirItem) {
        selos.appendChild(criarEl('span', 'selo', origemItem));
      }
      tit.appendChild(selos);
    }

    subTopo.appendChild(tit);

    const btnUsar = criarEl('button', 'btn btn-fantasma btn-compacto', acao.custo || 'Usar');
    btnUsar.type = 'button';
    btnUsar.addEventListener('click', () => tentarGastarCusto(acao.custo, acao.nome));
    subTopo.appendChild(btnUsar);

    sub.appendChild(subTopo);
    if (acao.descricao) {
      sub.appendChild(criarEl('p', 'texto-suave', acao.descricao));
    }
    return sub;
  }

  function criarCardAtaque({
    nome,
    origemTag,
    atributo,
    alcance,
    critico,
    tipoDano,
    custo,
    bonusAcerto,
    bonusDano,
    qtdDadosFixos,
    descricao,
    modificacoesAtivas,
    acoesArma,
    onRemover
  }) {
    const core = getCore();
    const sistema = getSistema();
    const resumo = core.getResumo();
    const { stats } = obterStatsComDetalhes();
    const posMods = resumo.posicaoMods || {};

    const attrId = atributo || 'FOR';
    const valorStat = stats[attrId] ?? 10;
    const testeStat = sistema.calcularTesteStat(valorStat);
    const escalaDano = sistema.calcularEscalaDano(valorStat);

    const modAcertoTotal = testeStat.bonus + Number(bonusAcerto || 0) + Number(posMods.acerto || 0);
    const qtdDados = Number(qtdDadosFixos) > 0 ? Number(qtdDadosFixos) : escalaDano.qtdDados;
    const modDanoTotal =
      (Number(qtdDadosFixos) > 0 ? 0 : escalaDano.bonus) +
      Number(bonusDano || 0) +
      Number(posMods.dano || 0);

    const card = criarEl('article', 'ataque-card');

    const topo = criarEl('div', 'ataque-topo');
    const esq = criarEl('div', '');
    esq.appendChild(criarEl('div', 'ataque-nome', nome));

    const selos = criarEl('div', 'ataque-selos');
    if (origemTag) selos.appendChild(criarEl('span', 'selo selo-dourado', origemTag));
    selos.appendChild(criarEl('span', 'selo', `Escala: ${formatarSigla(attrId)}`));
    if (tipoDano) selos.appendChild(criarEl('span', 'selo', tipoDano));
    if (alcance) selos.appendChild(criarEl('span', 'selo', alcance));
    if (critico) selos.appendChild(criarEl('span', 'selo', `Crít: ${critico}`));
    if (custo) selos.appendChild(criarEl('span', 'selo', custo));
    if (Array.isArray(modificacoesAtivas) && modificacoesAtivas.length > 0) {
      selos.appendChild(criarEl('span', 'selo selo-mod-tipo', `${modificacoesAtivas.length} Mod(s)`));
    }
    if (posMods.acerto || posMods.dano) {
      const txtPos = `Posição: ${sistema.formatarSinal(posMods.acerto || 0)} Ac${posMods.dano ? ` / ${sistema.formatarSinal(posMods.dano)} Dano` : ''}`;
      selos.appendChild(criarEl('span', 'selo selo-dourado', txtPos));
    }
    esq.appendChild(selos);
    topo.appendChild(esq);

    if (typeof onRemover === 'function') {
      const btnDel = criarEl('button', 'btn btn-perigo btn-compacto', '×');
      btnDel.type = 'button';
      btnDel.title = 'Remover ataque';
      btnDel.addEventListener('click', onRemover);
      topo.appendChild(btnDel);
    }
    card.appendChild(topo);

    if (Array.isArray(modificacoesAtivas) && modificacoesAtivas.length > 0) {
      const modsResumo = criarEl('div', 'ataque-mods-resumo');
      modificacoesAtivas.forEach((mod) => {
        const bList = formatarListaBonus(mod.bonus);
        const rotulo = bList.length > 0 ? `${mod.nome} (${bList.join(', ')})` : mod.nome;
        modsResumo.appendChild(criarEl('span', 'pilula-mod-combate', rotulo));
      });
      card.appendChild(modsResumo);
    }

    if (descricao) {
      card.appendChild(criarEl('p', 'texto-suave', descricao));
    }

    const botoes = criarEl('div', 'ataque-acoes-btns');
    const btnAcerto = criarEl(
      'button',
      'btn btn-dourado btn-compacto',
      `Acerto (${sistema.formatarSinal(modAcertoTotal)})`
    );
    btnAcerto.type = 'button';
    btnAcerto.addEventListener('click', () => {
      core.rolarTesteFicha({
        rotulo: `Acerto: ${nome}`,
        bonus: modAcertoTotal,
        desvantagemBase: testeStat.desvantagemBase
      });
    });

    const formulaDanoTxt = `${qtdDados}d20${modDanoTotal !== 0 ? ` ${sistema.formatarSinal(modDanoTotal)}` : ''}`;
    const btnDano = criarEl('button', 'btn btn-contorno btn-compacto', `Dano (${formulaDanoTxt})`);
    btnDano.type = 'button';
    btnDano.addEventListener('click', () => {
      core.rolarDanoFicha({
        rotulo: `Dano: ${nome}${tipoDano ? ` (${tipoDano})` : ''}`,
        qtdDados,
        faces: 20,
        bonus: modDanoTotal
      });
    });

    botoes.appendChild(btnAcerto);
    botoes.appendChild(btnDano);
    card.appendChild(botoes);

    if (Array.isArray(acoesArma) && acoesArma.length > 0) {
      const listaAcoes = criarEl('div', 'acoes-arma-lista');
      listaAcoes.appendChild(criarEl('span', 'texto-suave', 'Ações de Arma & Modificações:'));
      acoesArma.forEach((acao) => {
        listaAcoes.appendChild(criarSubcardAcaoArma(acao));
      });
      card.appendChild(listaAcoes);
    }

    return card;
  }

  function abrirModalNovoAtaque() {
    const core = getCore();
    const sistema = getSistema();

    core.abrirModal({
      titulo: 'Novo Ataque Personalizado',
      montarCorpo: (corpo) => {
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.placeholder = 'Ex.: Golpe Desarmado, Adaga Oculta...';

        const selAttr = document.createElement('select');
        sistema.ATRIBUTOS.forEach((a) => {
          const opt = document.createElement('option');
          opt.value = a.id;
          opt.textContent = `${a.sigla} (${a.nome})`;
          if (a.id === 'FOR') opt.selected = true;
          selAttr.appendChild(opt);
        });

        const inpTipoDano = document.createElement('input');
        inpTipoDano.type = 'text';
        inpTipoDano.placeholder = 'Ex.: Cortante, Contundente, Fogo';

        const inpAlcance = document.createElement('input');
        inpAlcance.type = 'text';
        inpAlcance.placeholder = 'Ex.: 1,5m ou 18m';
        inpAlcance.value = '1,5m';

        const inpBonusAcerto = document.createElement('input');
        inpBonusAcerto.type = 'number';
        inpBonusAcerto.value = '0';

        const inpBonusDano = document.createElement('input');
        inpBonusDano.type = 'number';
        inpBonusDano.value = '0';

        const inpCusto = document.createElement('input');
        inpCusto.type = 'text';
        inpCusto.placeholder = 'Ex.: 0 EST ou 6 PM';

        const txtDesc = document.createElement('textarea');
        txtDesc.rows = 2;
        txtDesc.placeholder = 'Efeitos adicionais, propriedades ou observações...';

        function campo(rotulo, el) {
          const g = criarEl('div', 'pilha-sm');
          g.appendChild(criarEl('label', '', rotulo));
          g.appendChild(el);
          return g;
        }

        corpo.appendChild(campo('Nome do Ataque *', inpNome));

        const g1 = criarEl('div', 'modal-grid-2');
        g1.appendChild(campo('Atributo Base', selAttr));
        g1.appendChild(campo('Tipo de Dano', inpTipoDano));
        corpo.appendChild(g1);

        const g2 = criarEl('div', 'modal-grid-2');
        g2.appendChild(campo('Alcance', inpAlcance));
        g2.appendChild(campo('Custo', inpCusto));
        corpo.appendChild(g2);

        const g3 = criarEl('div', 'modal-grid-2');
        g3.appendChild(campo('Bônus Acerto', inpBonusAcerto));
        g3.appendChild(campo('Bônus Dano', inpBonusDano));
        corpo.appendChild(g3);

        corpo.appendChild(campo('Descrição', txtDesc));

        const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Adicionar Ataque');
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          const nome = inpNome.value.trim();
          if (!nome) {
            window.NOVA?.toast?.('Informe o nome do ataque.');
            return;
          }
          core.salvarEAtualizar((mac) => {
            const lista = Array.isArray(mac.ataques) ? mac.ataques : [];
            lista.push({
              id: gerarId('atk'),
              nome,
              atributo: selAttr.value,
              tipoDano: inpTipoDano.value.trim(),
              alcance: inpAlcance.value.trim(),
              custo: inpCusto.value.trim(),
              bonusAcerto: Number(inpBonusAcerto.value) || 0,
              bonusDano: Number(inpBonusDano.value) || 0,
              critico: '20 (x2 dados)',
              descricao: txtDesc.value.trim()
            });
            mac.ataques = lista;
          }, { mensagemToast: `Ataque "${nome}" adicionado.` });
          core.fecharModal();
        });

        corpo.appendChild(btnSalvar);
      }
    });
  }

  function renderizarAbaCombate(container) {
    const core = getCore();
    const sistema = getSistema();
    const m = core.getMaculado();
    const resumo = core.getResumo();
    const { stats } = obterStatsComDetalhes();
    const posMods = resumo.posicaoMods || {};

    const cab = criarEl('div', 'linha-espacada');
    cab.appendChild(criarEl('h2', '', 'Combate'));
    const btnNovo = criarEl('button', 'btn btn-dourado btn-compacto', '+ Novo Ataque');
    btnNovo.type = 'button';
    btnNovo.addEventListener('click', abrirModalNovoAtaque);
    cab.appendChild(btnNovo);
    container.appendChild(cab);

    /* 1. Posição de Combate & Economia de Turno */
    container.appendChild(criarPainelTurnoEPosicao());

    /* 2. Modificadores Táticos (Defesa Outros, Bloqueio, Esquiva) */
    const gridBonus = criarEl('div', 'combate-resumo-grid');
    [
      { chave: 'defesaOutros', rotulo: 'Defesa Extra' },
      { chave: 'bloqueioBonus', rotulo: 'Bloqueio (+)' },
      { chave: 'esquivaBonus', rotulo: 'Esquiva (+)' }
    ].forEach((cfg) => {
      const box = criarEl('div', 'combate-bonus-box');
      box.appendChild(criarEl('label', '', cfg.rotulo));
      const inp = document.createElement('input');
      inp.type = 'number';
      inp.value = String(m[cfg.chave] || 0);
      inp.addEventListener('change', () => {
        const val = Number(inp.value) || 0;
        core.salvarEAtualizar((mac) => { mac[cfg.chave] = val; });
      });
      box.appendChild(inp);
      gridBonus.appendChild(box);
    });
    container.appendChild(gridBonus);

    /* 3. Botões Rápidos de Defesa Ativa (com Modificador da Posição) */
    const defAcoes = criarEl('div', 'ataque-acoes-btns');
    const calcPostura = sistema.calcularPericia(
      'postura_bloqueio',
      stats,
      m.pericias?.postura_bloqueio?.treino || 'destreinado',
      Number(m.pericias?.postura_bloqueio?.outros || 0) + Number(m.bloqueioBonus || 0) + Number(posMods.bloqueio || 0)
    );
    const btnBloq = criarEl(
      'button',
      'btn btn-contorno btn-compacto',
      `Bloquear (${sistema.formatarSinal(calcPostura.total)})`
    );
    btnBloq.type = 'button';
    btnBloq.addEventListener('click', () => {
      core.rolarTesteFicha({
        rotulo: 'Bloqueio / Postura',
        bonus: calcPostura.total,
        desvantagemBase: calcPostura.desvantagemBase
      });
    });

    const calcRef = sistema.calcularPericia(
      'reflexos',
      stats,
      m.pericias?.reflexos?.treino || 'destreinado',
      Number(m.pericias?.reflexos?.outros || 0) + Number(m.esquivaBonus || 0) + Number(posMods.esquiva || 0)
    );
    const btnEsq = criarEl(
      'button',
      'btn btn-contorno btn-compacto',
      `Esquivar (${sistema.formatarSinal(calcRef.total)})`
    );
    btnEsq.type = 'button';
    btnEsq.addEventListener('click', () => {
      core.rolarTesteFicha({
        rotulo: 'Esquiva / Reflexos',
        bonus: calcRef.total,
        desvantagemBase: calcRef.desvantagemBase
      });
    });

    defAcoes.appendChild(btnBloq);
    defAcoes.appendChild(btnEsq);
    container.appendChild(defAcoes);

    /* 4. Armas Equipadas, Modificações Ativas & Ataques Manuais */
    const lista = criarEl('div', 'lista-cards-ficha');
    const inventario = Array.isArray(m.inventario) ? m.inventario : [];

    const ehArma = (it) => Boolean(it && (it.subtipo === 'arma' || it.escalaAtributo));
    const armasEquipadas = inventario.filter((it) => it && it.equipado && ehArma(it));
    const outrosEquipados = inventario.filter((it) => it && it.equipado && !ehArma(it));

    /* Bônus globais de Acerto/Dano e Ações de Arma vindos de amuletos, armaduras, escudos e suas modificações */
    let bonusAcertoGlobal = 0;
    let bonusDanoGlobal = 0;
    const acoesExtrasEquip = [];

    outrosEquipados.forEach((eq) => {
      const combItem = extrairBonusCombateDireto(eq);
      bonusAcertoGlobal += combItem.bonusAcerto;
      bonusDanoGlobal += combItem.bonusDano;

      obterModificacoesItem(eq).forEach((mod) => {
        const combMod = extrairBonusCombateMod(mod);
        bonusAcertoGlobal += combMod.bonusAcerto;
        bonusDanoGlobal += combMod.bonusDano;
      });

      extrairAcoesArmaComOrigem(eq).forEach((ac) => {
        acoesExtrasEquip.push({ ...ac, _exibirItem: true });
      });
    });

    armasEquipadas.forEach((arma) => {
      const modsArma = obterModificacoesItem(arma);
      const combArma = extrairBonusCombateDireto(arma);
      let modAcertoMods = 0;
      let modDanoMods = 0;

      modsArma.forEach((mod) => {
        const c = extrairBonusCombateMod(mod);
        modAcertoMods += c.bonusAcerto;
        modDanoMods += c.bonusDano;
      });

      lista.appendChild(criarCardAtaque({
        nome: arma.nome,
        origemTag: 'Equipado',
        atributo: arma.escalaAtributo || arma.statExigido || 'FOR',
        alcance: arma.alcance,
        critico: arma.critico,
        tipoDano: arma.tipoDano,
        custo: arma.custo,
        bonusAcerto: combArma.bonusAcerto + modAcertoMods + bonusAcertoGlobal,
        bonusDano: combArma.bonusDano + modDanoMods + bonusDanoGlobal,
        descricao: arma.descricao,
        modificacoesAtivas: modsArma,
        acoesArma: extrairAcoesArmaComOrigem(arma)
      }));
    });

    (m.ataques || []).forEach((atk) => {
      lista.appendChild(criarCardAtaque({
        nome: atk.nome,
        origemTag: 'Manual',
        atributo: atk.atributo || 'FOR',
        alcance: atk.alcance,
        critico: atk.critico,
        tipoDano: atk.tipoDano,
        custo: atk.custo,
        bonusAcerto: Number(atk.bonusAcerto || 0) + bonusAcertoGlobal,
        bonusDano: Number(atk.bonusDano || 0) + bonusDanoGlobal,
        descricao: atk.descricao,
        onRemover: () => {
          core.salvarEAtualizar((mac) => {
            mac.ataques = (mac.ataques || []).filter((a) => a.id !== atk.id);
          }, { mensagemToast: `Ataque "${atk.nome}" removido.` });
        }
      }));
    });

    if (acoesExtrasEquip.length > 0) {
      const cardExtras = criarEl('article', 'ataque-card');
      cardExtras.appendChild(criarEl('div', 'ataque-nome', 'Ações de Equipamentos & Modificações'));
      const listaAcoes = criarEl('div', 'acoes-arma-lista');
      acoesExtrasEquip.forEach((ac) => {
        listaAcoes.appendChild(criarSubcardAcaoArma(ac));
      });
      cardExtras.appendChild(listaAcoes);
      lista.appendChild(cardExtras);
    }

    if (lista.children.length === 0) {
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl(
          'p',
          '',
          'Nenhum ataque ativo. Equipe uma arma no Inventário ou cadastre um ataque manual.'
        )
      );
      const btnIrInv = criarEl('button', 'btn btn-contorno btn-compacto', 'Ir para Inventário');
      btnIrInv.type = 'button';
      btnIrInv.addEventListener('click', () => core.setAbaAtiva('inventario'));
      vazio.appendChild(btnIrInv);
      lista.appendChild(vazio);
    }

    container.appendChild(lista);
    container.appendChild(criarEl('hr', 'divisor-dourado'));

    /* 5. Ações Universais */
    container.appendChild(criarSecaoAcoesUniversais());
  }

  /* =========================================================
     ABA 4: HABILIDADES, EVOLUÇÃO DE ORIGEM & GRAÇAS
     ========================================================= */
  function criarPainelEvolucaoOrigem() {
    const core = getCore();
    const m = core.getMaculado();
    const origensApi = window.NOVA_ORIGENS;
    if (!m || !origensApi) return null;

    const origemId = String(m.origemId || '').toLowerCase();

    /* --- ELFO: Graça da Linhagem (Nív. 1–3) --- */
    if (origemId === 'elfo') {
      const card = criarEl('section', 'origem-progresso-card');
      const nvAtual = m.elfoGracaNivel || 1;
      const dadosNv = origensApi.obterNivelGracaElfo(nvAtual);

      card.appendChild(criarEl('h3', '', 'Origem Elfo • Graça da Linhagem'));
      card.appendChild(
        criarEl(
          'p',
          'texto-suave',
          `Nível ${dadosNv.nivel} (${dadosNv.usosPorDescanso}x / Descanso) • ${dadosNv.alcance}: ${dadosNv.resumo}`
        )
      );

      const chips = criarEl('div', 'modo-chips');
      (origensApi.ELFO_GRACA_NIVEIS || []).forEach((n) => {
        const b = criarEl(
          'button',
          `modo-chip${nvAtual === n.nivel ? ' ativo' : ''}`,
          `Nível ${n.nivel} (${n.usosPorDescanso}x)`
        );
        b.type = 'button';
        b.addEventListener('click', () => {
          core.salvarEAtualizar((mac) => {
            mac.elfoGracaNivel = n.nivel;
          }, { mensagemToast: `Graça da Linhagem ajustada para Nível ${n.nivel}.` });
        });
        chips.appendChild(b);
      });
      card.appendChild(chips);
      return card;
    }

    /* --- HUMANO: Eco de Maestria --- */
    if (origemId === 'humano') {
      const usos = origensApi.calcularUsosEcoHumano(m.nivel || 1);
      const card = criarEl('section', 'origem-progresso-card');
      card.appendChild(criarEl('h3', '', 'Origem Humano • Eco de Maestria'));
      card.appendChild(
        criarEl(
          'p',
          'texto-suave',
          `Usos por batalha no Nível ${m.nivel || 1}: ${usos}× (1 base + 1 a cada 10 níveis). Repete imediatamente a última skill ou ataque da sua Classe sem gastar ação.`
        )
      );
      return card;
    }

    /* --- ARISTOCRATA: Ascensão da Casa (A cada 20 níveis) + Árvore da Linhagem --- */
    if (origemId === 'aristocrata') {
      const card = criarEl('section', 'origem-progresso-card');
      const escolhasNivel = Math.floor((m.nivel || 1) / 20);
      const desbloqueadas = Array.isArray(m.aristocrataHabilidadesLinhagem)
        ? m.aristocrataHabilidadesLinhagem
        : [];
      const usadasTotal = desbloqueadas.length + Number(m.acoesBonusExtras || 0);

      const topo = criarEl('div', 'linha-espacada');
      topo.appendChild(criarEl('h3', '', `Aristocrata • Ascensão da Casa (${m.linhagemElemental || 'Sem Linhagem'})`));
      topo.appendChild(criarEl('span', 'selo selo-dourado', `Escolhas Nív. 20+: ${usadasTotal} / ${escolhasNivel}`));
      card.appendChild(topo);

      card.appendChild(
        criarEl(
          'p',
          'texto-suave',
          'A cada 20 níveis (20, 40, 60...), escolha +1 Ação Bônus permanente OU desbloqueie uma das 5 habilidades da árvore da sua linhagem.'
        )
      );

      if (!m.linhagemElementalId) {
        const chipsLin = criarEl('div', 'modo-chips');
        (origensApi.LINHAGENS_ARISTOCRATA || []).forEach((lin) => {
          const b = criarEl('button', 'modo-chip', lin.nome);
          b.type = 'button';
          b.addEventListener('click', () => {
            core.salvarEAtualizar((mac) => {
              mac.linhagemElementalId = lin.id;
              mac.linhagemElemental = lin.nome;
            }, { mensagemToast: `Linhagem ${lin.nome} definida.` });
          });
          chipsLin.appendChild(b);
        });
        card.appendChild(chipsLin);
        return card;
      }

      const btnBonusAcao = criarEl(
        'button',
        'btn btn-contorno btn-compacto',
        `+1 Ação Bônus Permanente (Extras atuais: +${m.acoesBonusExtras || 0})`
      );
      btnBonusAcao.type = 'button';
      btnBonusAcao.addEventListener('click', () => {
        core.salvarEAtualizar((mac) => {
          mac.acoesBonusExtras = Number(mac.acoesBonusExtras || 0) + 1;
        }, { mensagemToast: '+1 Ação Bônus permanente adicionada!' });
      });
      card.appendChild(btnBonusAcao);

      const arvore = origensApi.obterHabilidadesLinhagem(m.linhagemElementalId);
      const listaArv = criarEl('div', 'origem-arvore-lista');

      arvore.forEach((hab) => {
        const ativa = desbloqueadas.includes(hab.id);
        const item = criarEl('div', `origem-arvore-item${ativa ? ' ativa' : ''}`);
        const info = criarEl('div', 'pilha-sm');
        info.style.flex = '1';
        info.appendChild(criarEl('strong', '', `${hab.nome} (${formatarTipoAcao(hab.tipoAcao)} • ${hab.custo})`));
        info.appendChild(criarEl('span', 'texto-suave', hab.descricao));

        const btnToggle = criarEl(
          'button',
          `btn ${ativa ? 'btn-dourado' : 'btn-fantasma'} btn-compacto`,
          ativa ? 'Desbloqueada' : 'Desbloquear'
        );
        btnToggle.type = 'button';
        btnToggle.addEventListener('click', () => {
          core.salvarEAtualizar((mac) => {
            const setIds = new Set(mac.aristocrataHabilidadesLinhagem || []);
            const habs = Array.isArray(mac.habilidades) ? mac.habilidades : [];

            if (setIds.has(hab.id)) {
              setIds.delete(hab.id);
              mac.habilidades = habs.filter((h) => h.id !== hab.id);
            } else {
              setIds.add(hab.id);
              if (!habs.some((h) => h.id === hab.id)) {
                habs.push({
                  id: hab.id,
                  nome: hab.nome,
                  fonte: 'origem',
                  tipoAcao: hab.tipoAcao || 'acao',
                  custo: hab.custo || '',
                  escalaDano: Boolean(hab.escalaDano),
                  atributoEscala: 'MEN',
                  descricao: hab.descricao || ''
                });
              }
              mac.habilidades = habs;
            }
            mac.aristocrataHabilidadesLinhagem = Array.from(setIds);
          }, {
            mensagemToast: ativa
              ? `"${hab.nome}" removida da ficha.`
              : `"${hab.nome}" desbloqueada na árvore da casa!`
          });
        });

        item.appendChild(info);
        item.appendChild(btnToggle);
        listaArv.appendChild(item);
      });

      card.appendChild(listaArv);
      return card;
    }

    /* --- PIGMEU: Traço de Atributo (+15% / +5%) & 0% Erro Crítico --- */
    if (origemId === 'pigmeu') {
      const card = criarEl('section', 'origem-progresso-card');
      const tracoAtual = origensApi.obterTracoPigmeu(m.pigmeuTracoId);

      card.appendChild(criarEl('h3', '', 'Origem Pigmeu • Traço de Atributo (+15% / +5%)'));
      card.appendChild(
        criarEl(
          'p',
          'texto-suave',
          tracoAtual
            ? `Traço ativo: ${tracoAtual.nome} (+15% ${formatarSigla(tracoAtual.atributoPrincipal)}) + 5% em ${formatarSigla(m.pigmeuStatBonusLivre) || 'não definido'}. ${tracoAtual.efeitoExtra}`
            : 'Selecione seu Traço de Atributo (+15%) e o atributo livre (+5%) abaixo.'
        )
      );

      const gridSel = criarEl('div', 'modal-grid-2');

      const selTraco = document.createElement('select');
      const optT0 = document.createElement('option');
      optT0.value = '';
      optT0.textContent = 'Traço (+15%)...';
      selTraco.appendChild(optT0);
      (origensApi.TRACOS_PIGMEU || []).forEach((t) => {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = `${t.nome} (${formatarSigla(t.atributoPrincipal)})`;
        if (m.pigmeuTracoId === t.id) opt.selected = true;
        selTraco.appendChild(opt);
      });
      selTraco.addEventListener('change', () => {
        core.salvarEAtualizar((mac) => {
          mac.pigmeuTracoId = selTraco.value;
          const tSel = origensApi.obterTracoPigmeu(selTraco.value);
          if (tSel && mac.pigmeuStatBonusLivre === tSel.atributoPrincipal) {
            mac.pigmeuStatBonusLivre = '';
          }
        }, { mensagemToast: 'Traço de Pigmeu atualizado.' });
      });

      const selLivre = document.createElement('select');
      const optL0 = document.createElement('option');
      optL0.value = '';
      optL0.textContent = 'Atributo livre (+5%)...';
      selLivre.appendChild(optL0);
      (getSistema()?.ATRIBUTOS || []).forEach((a) => {
        if (tracoAtual && tracoAtual.atributoPrincipal === a.id) return;
        const opt = document.createElement('option');
        opt.value = a.id;
        opt.textContent = `${a.sigla} (${a.nome})`;
        if (m.pigmeuStatBonusLivre === a.id) opt.selected = true;
        selLivre.appendChild(opt);
      });
      selLivre.addEventListener('change', () => {
        core.salvarEAtualizar((mac) => {
          mac.pigmeuStatBonusLivre = selLivre.value;
        }, { mensagemToast: 'Atributo de +5% atualizado.' });
      });

      gridSel.appendChild(selTraco);
      gridSel.appendChild(selLivre);
      card.appendChild(gridSel);
      return card;
    }

    return null;
  }

  function abrirModalCatalogoHabilidades() {
    const core = getCore();
    const publicos = (window.NOVA_HOMEBREW_DADOS?.listarPublicos?.(true) || []).filter(
      (it) => it.categoria === 'habilidades' || it.categoria === 'magias' || it.categoria === 'oracoes' || it.categoria === 'feiticaria'
    );

    core.abrirModal({
      titulo: 'Catálogo Público (Habilidades e Magias)',
      montarCorpo: (corpo) => {
        if (publicos.length === 0) {
          corpo.appendChild(criarEl('div', 'estado-vazio', 'Nenhuma habilidade ou magia pública carregada.'));
          return;
        }

        const lista = criarEl('div', 'pilha-sm');
        publicos.forEach((item) => {
          const box = criarEl('div', 'catalogo-opcao');
          const info = criarEl('div', 'pilha-sm');
          info.style.flex = '1';
          info.appendChild(criarEl('strong', '', item.nome));
          info.appendChild(
            criarEl(
              'span',
              'texto-suave',
              `${formatarTipoAcao(item.tipoAcao)} • ${item.custo || 'Livre'}${item.escalaAtributo ? ` • Escala ${formatarSigla(item.escalaAtributo)}` : ''}`
            )
          );
          if (item.descricao) info.appendChild(criarEl('p', 'texto-suave', item.descricao));

          const btnAdd = criarEl('button', 'btn btn-dourado btn-compacto', 'Adicionar');
          btnAdd.type = 'button';
          btnAdd.addEventListener('click', () => {
            core.salvarEAtualizar((mac) => {
              const destino = item.categoria === 'magias' || item.categoria === 'oracoes' || item.categoria === 'feiticaria'
                ? 'gracas'
                : 'habilidades';
              const arr = Array.isArray(mac[destino]) ? mac[destino] : [];
              arr.push({
                id: gerarId(destino === 'gracas' ? 'grc' : 'hab'),
                refId: item.id,
                nome: item.nome,
                fonte: destino === 'gracas' ? 'graca' : 'homebrew',
                tipoAcao: item.tipoAcao || 'acao',
                custo: item.custo || '',
                alcance: item.alcance || '',
                tipoDano: item.tipoDano || '',
                escalaDano: Boolean(item.escalaAtributo),
                atributoEscala: item.escalaAtributo || item.statExigido || '',
                descricao: item.descricao || ''
              });
              mac[destino] = arr;
            }, { mensagemToast: `"${item.nome}" adicionada à ficha.` });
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

  function abrirModalNovaHabilidade() {
    const core = getCore();
    const sistema = getSistema();

    core.abrirModal({
      titulo: 'Nova Habilidade / Magia / Graça',
      montarCorpo: (corpo) => {
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.placeholder = 'Ex.: Chama Sagrada, Postura do Lobo...';

        const selTipo = document.createElement('select');
        [
          { id: 'habilidades', nome: 'Habilidade / Técnica' },
          { id: 'gracas', nome: 'Magia / Oração / Graça' }
        ].forEach((o) => {
          const opt = document.createElement('option');
          opt.value = o.id;
          opt.textContent = o.nome;
          selTipo.appendChild(opt);
        });

        const selAcao = document.createElement('select');
        sistema.ECONOMIA_TURNO.forEach((a) => {
          const opt = document.createElement('option');
          opt.value = a.id;
          opt.textContent = a.nome;
          selAcao.appendChild(opt);
        });

        const inpCusto = document.createElement('input');
        inpCusto.type = 'text';
        inpCusto.placeholder = 'Ex.: 6 PM, 5 EST, Passiva';

        const selEscala = document.createElement('select');
        const optSem = document.createElement('option');
        optSem.value = '';
        optSem.textContent = 'Sem rolagem de dano/cura';
        selEscala.appendChild(optSem);
        sistema.ATRIBUTOS.forEach((a) => {
          const opt = document.createElement('option');
          opt.value = a.id;
          opt.textContent = `Escala em ${a.sigla} (${a.nome})`;
          selEscala.appendChild(opt);
        });

        const txtDesc = document.createElement('textarea');
        txtDesc.rows = 3;
        txtDesc.placeholder = 'Descreva o efeito, alcance e duração...';

        function campo(rotulo, el) {
          const g = criarEl('div', 'pilha-sm');
          g.appendChild(criarEl('label', '', rotulo));
          g.appendChild(el);
          return g;
        }

        corpo.appendChild(campo('Nome *', inpNome));

        const g1 = criarEl('div', 'modal-grid-2');
        g1.appendChild(campo('Categoria', selTipo));
        g1.appendChild(campo('Economia', selAcao));
        corpo.appendChild(g1);

        const g2 = criarEl('div', 'modal-grid-2');
        g2.appendChild(campo('Custo', inpCusto));
        g2.appendChild(campo('Escala de Poder', selEscala));
        corpo.appendChild(g2);

        corpo.appendChild(campo('Descrição', txtDesc));

        const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Salvar na Ficha');
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          const nome = inpNome.value.trim();
          if (!nome) {
            window.NOVA?.toast?.('Informe o nome da habilidade.');
            return;
          }
          const destino = selTipo.value;
          core.salvarEAtualizar((mac) => {
            const arr = Array.isArray(mac[destino]) ? mac[destino] : [];
            arr.push({
              id: gerarId(destino === 'gracas' ? 'grc' : 'hab'),
              nome,
              fonte: destino === 'gracas' ? 'graca' : 'extra',
              tipoAcao: selAcao.value,
              custo: inpCusto.value.trim() || 'Livre',
              escalaDano: Boolean(selEscala.value),
              atributoEscala: selEscala.value,
              descricao: txtDesc.value.trim()
            });
            mac[destino] = arr;
          }, { mensagemToast: `"${nome}" salva.` });
          core.fecharModal();
        });
        corpo.appendChild(btnSalvar);
      }
    });
  }

  function renderizarAbaHabilidades(container) {
    const core = getCore();
    const sistema = getSistema();
    const m = core.getMaculado();
    const { stats } = obterStatsComDetalhes();

    const cab = criarEl('div', 'linha-espacada');
    cab.appendChild(criarEl('h2', '', 'Habilidades & Graças'));
    const acoesTopo = criarEl('div', 'linha');

    const btnCat = criarEl('button', 'btn btn-contorno btn-compacto', '+ Catálogo');
    btnCat.type = 'button';
    btnCat.addEventListener('click', abrirModalCatalogoHabilidades);

    const btnNova = criarEl('button', 'btn btn-dourado btn-compacto', '+ Manual');
    btnNova.type = 'button';
    btnNova.addEventListener('click', abrirModalNovaHabilidade);

    acoesTopo.appendChild(btnCat);
    acoesTopo.appendChild(btnNova);
    cab.appendChild(acoesTopo);
    container.appendChild(cab);

    const painelOrigem = criarPainelEvolucaoOrigem();
    if (painelOrigem) {
      container.appendChild(painelOrigem);
    }

    const filtrosWrap = criarEl('div', 'hab-filtros');
    [
      { id: 'todas', nome: 'Todas' },
      { id: 'classe', nome: 'Classe / Espec.' },
      { id: 'origem', nome: 'Origem' },
      { id: 'graca', nome: 'Magias / Graças' },
      { id: 'extra', nome: 'Extras / Homebrew' }
    ].forEach((f) => {
      const b = criarEl('button', `modo-chip${filtros.habFonte === f.id ? ' ativo' : ''}`, f.nome);
      b.type = 'button';
      b.addEventListener('click', () => {
        filtros.habFonte = f.id;
        renderizar();
      });
      filtrosWrap.appendChild(b);
    });
    container.appendChild(filtrosWrap);

    const combinadas = [
      ...(m.habilidades || []).map((h) => ({ ...h, _lista: 'habilidades', _fonteNorm: h.fonte || 'extra' })),
      ...(m.gracas || []).map((g) => ({ ...g, _lista: 'gracas', _fonteNorm: 'graca' }))
    ];

    const filtradas = combinadas.filter((item) => {
      if (filtros.habFonte === 'todas') return true;
      if (filtros.habFonte === 'classe') {
        return item._fonteNorm === 'classe' || item._fonteNorm === 'especializacao';
      }
      if (filtros.habFonte === 'extra') {
        return item._fonteNorm === 'extra' || item._fonteNorm === 'homebrew';
      }
      return item._fonteNorm === filtros.habFonte;
    });

    const lista = criarEl('div', 'lista-cards-ficha');

    if (filtradas.length === 0) {
      lista.appendChild(criarEl('div', 'estado-vazio', 'Nenhuma habilidade nesta categoria.'));
      container.appendChild(lista);
      return;
    }

    filtradas.forEach((hab) => {
      const card = criarEl('article', `hab-card fonte-${hab._fonteNorm}`);

      const topo = criarEl('div', 'hab-cab');
      const esq = criarEl('div', '');
      esq.appendChild(criarEl('div', 'hab-nome', hab.nome));

      const selos = criarEl('div', 'ataque-selos');
      const rotuloFonte = {
        classe: 'Classe',
        especializacao: 'Especialização',
        origem: 'Origem',
        graca: 'Magia / Graça',
        homebrew: 'Homebrew',
        extra: 'Extra'
      }[hab._fonteNorm] || 'Habilidade';

      selos.appendChild(criarEl('span', 'selo selo-dourado', rotuloFonte));
      selos.appendChild(criarEl('span', 'selo', formatarTipoAcao(hab.tipoAcao)));
      if (hab.custo) selos.appendChild(criarEl('span', 'selo', hab.custo));
      if (hab.nivel) selos.appendChild(criarEl('span', 'selo', `Nív. ${hab.nivel}`));
      if (hab.alcance) selos.appendChild(criarEl('span', 'selo', hab.alcance));
      esq.appendChild(selos);
      topo.appendChild(esq);

      const btnDel = criarEl('button', 'btn btn-perigo btn-compacto', '×');
      btnDel.type = 'button';
      btnDel.title = 'Remover';
      btnDel.addEventListener('click', () => {
        core.salvarEAtualizar((mac) => {
          mac[hab._lista] = (mac[hab._lista] || []).filter((x) => x.id !== hab.id);
        }, { mensagemToast: `"${hab.nome}" removida.` });
      });
      topo.appendChild(btnDel);
      card.appendChild(topo);

      if (hab.descricao) {
        card.appendChild(criarEl('p', 'texto-suave', hab.descricao));
      }

      const acoes = criarEl('div', 'linha');
      if (hab.tipoAcao !== 'passiva') {
        const btnUsar = criarEl('button', 'btn btn-fantasma btn-compacto', 'Ativar / Gastar');
        btnUsar.type = 'button';
        btnUsar.addEventListener('click', () => tentarGastarCusto(hab.custo || 'Livre', hab.nome));
        acoes.appendChild(btnUsar);
      }

      if (hab.escalaDano || hab.atributoEscala) {
        const attrId = hab.atributoEscala || (hab._fonteNorm === 'graca' ? 'INT' : 'ARC');
        const val = stats[attrId] ?? 10;
        const teste = sistema.calcularTesteStat(val);
        const escala = sistema.calcularEscalaDano(val);

        if (hab._fonteNorm === 'graca') {
          const btnAcerto = criarEl(
            'button',
            'btn btn-contorno btn-compacto',
            `Acerto (${sistema.formatarSinal(teste.bonus)})`
          );
          btnAcerto.type = 'button';
          btnAcerto.addEventListener('click', () => {
            core.rolarTesteFicha({
              rotulo: `Conjuração: ${hab.nome}`,
              bonus: teste.bonus,
              desvantagemBase: teste.desvantagemBase
            });
          });
          acoes.appendChild(btnAcerto);
        }

        const btnPoder = criarEl(
          'button',
          'btn btn-dourado btn-compacto',
          `Rolar ${escala.formula} (${formatarSigla(attrId)})`
        );
        btnPoder.type = 'button';
        btnPoder.addEventListener('click', () => {
          core.rolarDanoFicha({
            rotulo: `${hab.nome} (${formatarSigla(attrId)})`,
            valorStat: val
          });
        });
        acoes.appendChild(btnPoder);
      }

      if (acoes.children.length > 0) {
        card.appendChild(acoes);
      }

      lista.appendChild(card);
    });

    container.appendChild(lista);
  }

  /* =========================================================
     ABA 5: INVENTÁRIO + MODIFICAÇÕES DE EQUIPAMENTO (3 SLOTS)
     ========================================================= */
  function abrirModalAdicionarModificacao(itemAlvoId) {
    const core = getCore();
    const sistema = getSistema();
    const m = core.getMaculado();
    const inventario = Array.isArray(m?.inventario) ? m.inventario : [];
    const itemAlvo = inventario.find((x) => x && x.id === itemAlvoId);
    if (!itemAlvo) return;

    const limite = obterLimiteModificacoes(itemAlvo);
    const modsAtuais = obterModificacoesItem(itemAlvo);
    if (modsAtuais.length >= limite) {
      window.NOVA?.toast?.(`"${itemAlvo.nome}" já atingiu o limite de ${limite} modificações.`);
      return;
    }

    const elegiveisMochila = inventario.filter(
      (x) =>
        x &&
        x.id !== itemAlvo.id &&
        !x.equipado &&
        obterModificacoesItem(x).length === 0
    );

    let abaModal = elegiveisMochila.length > 0 ? 'mochila' : 'manual';
    let filtroMochila = '';

    core.abrirModal({
      titulo: `Modificação • ${itemAlvo.nome} (${modsAtuais.length}/${limite})`,
      montarCorpo: (corpo) => {
        const tabsWrap = criarEl('div', 'mod-modal-tabs');
        const btnTabMochila = criarEl(
          'button',
          `mod-modal-tab${abaModal === 'mochila' ? ' ativa' : ''}`,
          `Da Mochila (${elegiveisMochila.length})`
        );
        btnTabMochila.type = 'button';

        const btnTabManual = criarEl(
          'button',
          `mod-modal-tab${abaModal === 'manual' ? ' ativa' : ''}`,
          'Modificador Manual'
        );
        btnTabManual.type = 'button';

        tabsWrap.appendChild(btnTabMochila);
        tabsWrap.appendChild(btnTabManual);
        corpo.appendChild(tabsWrap);

        const painel = criarEl('div', 'pilha-sm');
        corpo.appendChild(painel);

        function atualizarAbas() {
          btnTabMochila.classList.toggle('ativa', abaModal === 'mochila');
          btnTabManual.classList.toggle('ativa', abaModal === 'manual');
          painel.textContent = '';

          if (abaModal === 'mochila') {
            montarAbaMochila();
          } else {
            montarAbaManual();
          }
        }

        btnTabMochila.addEventListener('click', () => {
          abaModal = 'mochila';
          atualizarAbas();
        });

        btnTabManual.addEventListener('click', () => {
          abaModal = 'manual';
          atualizarAbas();
        });

        function montarAbaMochila() {
          painel.appendChild(
            criarEl(
              'p',
              'texto-suave',
              'Escolha um item já presente na sua mochila (não equipado). Ao acoplar, ele sai da mochila e ocupa 1 slot; ao remover, volta intacto.'
            )
          );

          if (elegiveisMochila.length === 0) {
            const vazio = criarEl('div', 'estado-vazio pilha-sm');
            vazio.appendChild(
              criarEl(
                'p',
                '',
                'Nenhum item disponível na mochila para acoplar. Desequipe uma runa/cinza ou crie um Modificador Manual.'
              )
            );
            const btnIrManual = criarEl('button', 'btn btn-dourado btn-compacto', 'Ir para Modificador Manual');
            btnIrManual.type = 'button';
            btnIrManual.addEventListener('click', () => {
              abaModal = 'manual';
              atualizarAbas();
            });
            vazio.appendChild(btnIrManual);
            painel.appendChild(vazio);
            return;
          }

          const listaWrap = criarEl('div', 'pilha-sm');

          if (elegiveisMochila.length > 4) {
            const inpBusca = document.createElement('input');
            inpBusca.type = 'search';
            inpBusca.placeholder = 'Filtrar item da mochila...';
            inpBusca.value = filtroMochila;
            inpBusca.addEventListener('input', () => {
              filtroMochila = inpBusca.value;
              desenharItensMochila();
            });
            painel.appendChild(inpBusca);
          }

          painel.appendChild(listaWrap);

          function desenharItensMochila() {
            listaWrap.textContent = '';
            const termo = filtroMochila.trim().toLowerCase();
            const filtrados = elegiveisMochila.filter((it) => {
              if (!termo) return true;
              return `${it.nome} ${it.subtipo || ''} ${it.descricao || ''}`.toLowerCase().includes(termo);
            });

            if (filtrados.length === 0) {
              listaWrap.appendChild(criarEl('div', 'estado-vazio', 'Nenhum item corresponde ao filtro.'));
              return;
            }

            filtrados.forEach((cand) => {
              const box = criarEl('div', 'catalogo-opcao');
              const info = criarEl('div', 'pilha-sm');
              info.style.flex = '1';

              const titLinha = criarEl('div', 'linha');
              titLinha.appendChild(criarEl('strong', '', cand.nome));
              if (Number(cand.quantidade || 1) > 1) {
                titLinha.appendChild(criarEl('span', 'selo', `×${cand.quantidade}`));
              }
              info.appendChild(titLinha);

              const bonusTxt = formatarListaBonus(cand.bonus, extrairBonusCombateDireto(cand));
              const metaPartes = [cand.subtipo || 'item', ...bonusTxt];
              if (Array.isArray(cand.acoesArma) && cand.acoesArma.length > 0) {
                metaPartes.push(`${cand.acoesArma.length} Ação(ões) de Arma`);
              }
              info.appendChild(criarEl('span', 'texto-suave', metaPartes.join(' • ')));
              if (cand.descricao) {
                info.appendChild(criarEl('p', 'texto-suave', cand.descricao));
              }

              const controlesDir = criarEl('div', 'mod-mochila-acoes');
              const selTipo = document.createElement('select');
              selTipo.className = 'mod-tipo-select-compacto';
              selTipo.setAttribute('aria-label', `Tipo de modificação para ${cand.nome}`);
              const tipoSugerido = inferirTipoModDeItem(cand);
              Object.entries(ROTULOS_TIPO_MOD).forEach(([k, rot]) => {
                const opt = document.createElement('option');
                opt.value = k;
                opt.textContent = rot;
                if (k === tipoSugerido) opt.selected = true;
                selTipo.appendChild(opt);
              });

              const btnAcoplar = criarEl('button', 'btn btn-dourado btn-compacto', 'Acoplar');
              btnAcoplar.type = 'button';
              btnAcoplar.addEventListener('click', () => {
                let acoplou = false;
                core.salvarEAtualizar((mac) => {
                  const inv = Array.isArray(mac.inventario) ? mac.inventario : [];
                  const alvo = inv.find((x) => x && x.id === itemAlvoId);
                  const origemIdx = inv.findIndex((x) => x && x.id === cand.id && !x.equipado);
                  if (!alvo || origemIdx === -1) return;

                  const lim = obterLimiteModificacoes(alvo);
                  const mods = obterModificacoesItem(alvo).slice();
                  if (mods.length >= lim) return;

                  const itemOrigem = inv[origemIdx];
                  const modNovo = converterItemEmModificacao(itemOrigem, selTipo.value);
                  mods.push(modNovo);
                  alvo.limiteModificacoes = lim;
                  alvo.modificacoes = mods;

                  const qtdAtual = Number(itemOrigem.quantidade || 1);
                  if (qtdAtual > 1) {
                    itemOrigem.quantidade = qtdAtual - 1;
                  } else {
                    inv.splice(origemIdx, 1);
                  }
                  mac.inventario = inv;
                  acoplou = true;
                }, {
                  mensagemToast: `"${cand.nome}" acoplado em "${itemAlvo.nome}".`
                });
                if (acoplou) core.fecharModal();
              });

              controlesDir.appendChild(selTipo);
              controlesDir.appendChild(btnAcoplar);

              box.appendChild(info);
              box.appendChild(controlesDir);
              listaWrap.appendChild(box);
            });
          }

          desenharItensMochila();
        }

        function montarAbaManual() {
          painel.appendChild(
            criarEl(
              'p',
              'texto-suave',
              'Crie um modificador direto neste equipamento (ocupa 1 slot; ao remover, é descartado).'
            )
          );

          function campo(rotulo, el) {
            const g = criarEl('div', 'pilha-sm');
            g.appendChild(criarEl('label', '', rotulo));
            g.appendChild(el);
            return g;
          }

          const inpNome = document.createElement('input');
          inpNome.type = 'text';
          inpNome.placeholder = 'Ex.: Cinza do Corte Sombrio, Runa da Chama...';

          const selTipo = document.createElement('select');
          Object.entries(ROTULOS_TIPO_MOD).forEach(([id, nome]) => {
            const opt = document.createElement('option');
            opt.value = id;
            opt.textContent = nome;
            selTipo.appendChild(opt);
          });

          const txtDesc = document.createElement('textarea');
          txtDesc.rows = 2;
          txtDesc.placeholder = 'Efeito narrativo ou regras especiais da modificação...';

          const inpAcerto = document.createElement('input');
          inpAcerto.type = 'number';
          inpAcerto.value = '0';

          const inpDano = document.createElement('input');
          inpDano.type = 'number';
          inpDano.value = '0';

          const inpPv = document.createElement('input');
          inpPv.type = 'number';
          inpPv.value = '0';

          const inpPm = document.createElement('input');
          inpPm.type = 'number';
          inpPm.value = '0';

          const inpEst = document.createElement('input');
          inpEst.type = 'number';
          inpEst.value = '0';

          const inpArmadura = document.createElement('input');
          inpArmadura.type = 'number';
          inpArmadura.value = '0';

          const inpDefesa = document.createElement('input');
          inpDefesa.type = 'number';
          inpDefesa.value = '0';

          const inpCarga = document.createElement('input');
          inpCarga.type = 'number';
          inpCarga.value = '0';

          const inpMov = document.createElement('input');
          inpMov.type = 'number';
          inpMov.value = '0';

          const gTop = criarEl('div', 'modal-grid-2');
          gTop.appendChild(campo('Nome da Modificação *', inpNome));
          gTop.appendChild(campo('Tipo', selTipo));
          painel.appendChild(gTop);

          painel.appendChild(campo('Descrição', txtDesc));

          const gComb = criarEl('div', 'modal-grid-2');
          gComb.appendChild(campo('Bônus Acerto', inpAcerto));
          gComb.appendChild(campo('Bônus Dano', inpDano));
          painel.appendChild(gComb);

          const gRec = criarEl('div', 'modal-grid-3');
          gRec.appendChild(campo('Bônus PV', inpPv));
          gRec.appendChild(campo('Bônus PM', inpPm));
          gRec.appendChild(campo('Bônus EST', inpEst));
          painel.appendChild(gRec);

          const gDef = criarEl('div', 'modal-grid-3');
          gDef.appendChild(campo('Armadura', inpArmadura));
          gDef.appendChild(campo('Defesa Extra', inpDefesa));
          gDef.appendChild(campo('Carga / Mov.', inpCarga));
          painel.appendChild(gDef);

          /* Ajuste de Movimento dedicado */
          const gMov = criarEl('div', 'modal-grid-2');
          gMov.appendChild(campo('Bônus Mov. (m)', inpMov));
          gMov.appendChild(criarEl('div', ''));
          painel.appendChild(gMov);

          /* Bônus nos 8 Stats */
          const secStats = criarEl('div', 'mod-secao-box');
          secStats.appendChild(criarEl('label', '', 'Bônus de Atributos (Opcional)'));
          const statsGrid = criarEl('div', 'mod-stats-grid');
          const inputsStats = {};
          (sistema?.ATRIBUTOS || []).forEach((attr) => {
            const box = criarEl('div', 'mod-stat-campo');
            box.appendChild(criarEl('span', 'mod-stat-rotulo', attr.sigla));
            const inp = document.createElement('input');
            inp.type = 'number';
            inp.value = '0';
            inp.setAttribute('aria-label', `Bônus em ${attr.nome}`);
            inputsStats[attr.id] = inp;
            box.appendChild(inp);
            statsGrid.appendChild(box);
          });
          secStats.appendChild(statsGrid);
          painel.appendChild(secStats);

          /* Ação de Arma opcional (ex.: Cinza de Guerra) */
          const secAcao = criarEl('div', 'mod-secao-box');
          secAcao.appendChild(criarEl('label', '', 'Ação de Arma Concedida (Opcional — ex.: Cinza de Guerra)'));

          const inpAcaoNome = document.createElement('input');
          inpAcaoNome.type = 'text';
          inpAcaoNome.placeholder = 'Ex.: Corte Sombrio (deixe vazio se não concede ação)';

          const selAcaoTipo = document.createElement('select');
          ['acao', 'acao_bonus', 'reacao', 'passiva'].forEach((t) => {
            const opt = document.createElement('option');
            opt.value = t;
            opt.textContent = formatarTipoAcao(t);
            selAcaoTipo.appendChild(opt);
          });

          const inpAcaoCusto = document.createElement('input');
          inpAcaoCusto.type = 'text';
          inpAcaoCusto.placeholder = 'Ex.: 6 EST ou 5 PM';

          const txtAcaoDesc = document.createElement('textarea');
          txtAcaoDesc.rows = 2;
          txtAcaoDesc.placeholder = 'Descrição do efeito da ação de arma...';

          secAcao.appendChild(campo('Nome da Ação', inpAcaoNome));
          const gAc = criarEl('div', 'modal-grid-2');
          gAc.appendChild(campo('Economia', selAcaoTipo));
          gAc.appendChild(campo('Custo', inpAcaoCusto));
          secAcao.appendChild(gAc);
          secAcao.appendChild(campo('Descrição da Ação', txtAcaoDesc));
          painel.appendChild(secAcao);

          const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Adicionar Modificação');
          btnSalvar.type = 'button';
          btnSalvar.addEventListener('click', () => {
            const nome = inpNome.value.trim();
            if (!nome) {
              window.NOVA?.toast?.('Informe o nome da modificação.');
              return;
            }

            const statsBonus = {};
            Object.entries(inputsStats).forEach(([attrId, el]) => {
              const v = Number(el.value) || 0;
              if (v) statsBonus[attrId] = v;
            });

            const acoesArma = [];
            const nomeAcao = inpAcaoNome.value.trim();
            if (nomeAcao) {
              acoesArma.push({
                id: gerarId('act'),
                nome: nomeAcao,
                tipoAcao: selAcaoTipo.value,
                custo: inpAcaoCusto.value.trim() || '0 EST',
                descricao: txtAcaoDesc.value.trim()
              });
            }

            const modNovo = {
              id: gerarId('mod'),
              origem: 'manual',
              tipo: selTipo.value,
              nome,
              descricao: txtDesc.value.trim(),
              bonus: {
                stats: statsBonus,
                pv: Number(inpPv.value) || 0,
                pm: Number(inpPm.value) || 0,
                est: Number(inpEst.value) || 0,
                armadura: Number(inpArmadura.value) || 0,
                escudo: 0,
                defesaOutros: Number(inpDefesa.value) || 0,
                carga: Number(inpCarga.value) || 0,
                movimento: Number(inpMov.value) || 0,
                bonusAcerto: Number(inpAcerto.value) || 0,
                bonusDano: Number(inpDano.value) || 0
              },
              acoesArma
            };

            let salvou = false;
            core.salvarEAtualizar((mac) => {
              const inv = Array.isArray(mac.inventario) ? mac.inventario : [];
              const alvo = inv.find((x) => x && x.id === itemAlvoId);
              if (!alvo) return;
              const lim = obterLimiteModificacoes(alvo);
              const mods = obterModificacoesItem(alvo).slice();
              if (mods.length >= lim) return;

              mods.push(modNovo);
              alvo.limiteModificacoes = lim;
              alvo.modificacoes = mods;
              salvou = true;
            }, {
              mensagemToast: `Modificação "${nome}" adicionada em "${itemAlvo.nome}".`
            });

            if (salvou) core.fecharModal();
          });

          painel.appendChild(btnSalvar);
        }

        atualizarAbas();
      }
    });
  }

  function abrirModalCatalogoItens() {
    const core = getCore();
    const itensPublicos = (window.NOVA_HOMEBREW_DADOS?.listarPublicos?.(true) || []).filter(
      (it) => it.categoria === 'itens'
    );

    core.abrirModal({
      titulo: 'Adicionar do Catálogo (Comuns)',
      montarCorpo: (corpo) => {
        corpo.appendChild(
          criarEl(
            'p',
            'texto-suave',
            'Exibindo apenas equipamentos Comuns. Itens Raros e Ocultos são concedidos exclusivamente pelo Mestre nas Campanhas.'
          )
        );

        if (itensPublicos.length === 0) {
          corpo.appendChild(criarEl('div', 'estado-vazio', 'Nenhum item público carregado.'));
          return;
        }

        const lista = criarEl('div', 'pilha-sm');
        itensPublicos.forEach((item) => {
          const box = criarEl('div', 'catalogo-opcao');
          const info = criarEl('div', 'pilha-sm');
          info.style.flex = '1';
          info.appendChild(criarEl('strong', '', item.nome));

          const meta = [
            item.subtipo || 'item',
            `${item.peso ?? 0} kg`,
            ...formatarListaBonus(item.bonus, extrairBonusCombateDireto(item))
          ].join(' • ');
          info.appendChild(criarEl('span', 'texto-suave', meta));
          if (item.descricao) info.appendChild(criarEl('p', 'texto-suave', item.descricao));

          const btnAdd = criarEl('button', 'btn btn-dourado btn-compacto', 'Pegar');
          btnAdd.type = 'button';
          btnAdd.addEventListener('click', () => {
            core.salvarEAtualizar((mac) => {
              const inv = Array.isArray(mac.inventario) ? mac.inventario : [];
              inv.push({
                id: gerarId('inv'),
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
                bonus: item.bonus ? clonarObjeto(item.bonus) : {},
                acoesArma: Array.isArray(item.acoesArma) ? clonarObjeto(item.acoesArma) : [],
                limiteModificacoes: LIMITE_MODIFICACOES_PADRAO,
                modificacoes: [],
                descricao: item.descricao || ''
              });
              mac.inventario = inv;
            }, { mensagemToast: `"${item.nome}" adicionado ao inventário.` });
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

  function abrirModalNovoItemManual() {
    const core = getCore();
    const sistema = getSistema();

    core.abrirModal({
      titulo: 'Novo Item Personalizado',
      montarCorpo: (corpo) => {
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.placeholder = 'Ex.: Machado Curto, Runa de Fogo, Cinza de Guerra...';

        const selSub = document.createElement('select');
        [
          { id: 'arma', nome: 'Arma' },
          { id: 'armadura', nome: 'Armadura' },
          { id: 'escudo', nome: 'Escudo' },
          { id: 'amuleto', nome: 'Amuleto / Anel' },
          { id: 'runa', nome: 'Runa / Infusão' },
          { id: 'cinza_guerra', nome: 'Cinza de Guerra' },
          { id: 'consumivel', nome: 'Consumível' },
          { id: 'item', nome: 'Equipamento / Geral' }
        ].forEach((o) => {
          const opt = document.createElement('option');
          opt.value = o.id;
          opt.textContent = o.nome;
          selSub.appendChild(opt);
        });

        const inpPeso = document.createElement('input');
        inpPeso.type = 'number';
        inpPeso.step = '0.1';
        inpPeso.min = '0';
        inpPeso.value = '1';

        const inpQtd = document.createElement('input');
        inpQtd.type = 'number';
        inpQtd.min = '1';
        inpQtd.value = '1';

        const selEscala = document.createElement('select');
        const optNenhum = document.createElement('option');
        optNenhum.value = '';
        optNenhum.textContent = 'Nenhuma (não gera ataque)';
        selEscala.appendChild(optNenhum);
        sistema.ATRIBUTOS.forEach((a) => {
          const opt = document.createElement('option');
          opt.value = a.id;
          opt.textContent = `Escala em ${a.sigla}`;
          selEscala.appendChild(opt);
        });

        const inpArmadura = document.createElement('input');
        inpArmadura.type = 'number';
        inpArmadura.value = '0';

        const inpPv = document.createElement('input');
        inpPv.type = 'number';
        inpPv.value = '0';

        const inpPm = document.createElement('input');
        inpPm.type = 'number';
        inpPm.value = '0';

        const inpEst = document.createElement('input');
        inpEst.type = 'number';
        inpEst.value = '0';

        const inpAcerto = document.createElement('input');
        inpAcerto.type = 'number';
        inpAcerto.value = '0';

        const inpDano = document.createElement('input');
        inpDano.type = 'number';
        inpDano.value = '0';

        const txtDesc = document.createElement('textarea');
        txtDesc.rows = 2;
        txtDesc.placeholder = 'Detalhes do item, propriedades ou efeito...';

        function campo(rotulo, el) {
          const g = criarEl('div', 'pilha-sm');
          g.appendChild(criarEl('label', '', rotulo));
          g.appendChild(el);
          return g;
        }

        corpo.appendChild(campo('Nome do Item *', inpNome));

        const g1 = criarEl('div', 'modal-grid-2');
        g1.appendChild(campo('Tipo', selSub));
        g1.appendChild(campo('Escala (se Arma)', selEscala));
        corpo.appendChild(g1);

        const g2 = criarEl('div', 'modal-grid-2');
        g2.appendChild(campo('Peso Unitário', inpPeso));
        g2.appendChild(campo('Quantidade', inpQtd));
        corpo.appendChild(g2);

        const g3 = criarEl('div', 'modal-grid-3');
        g3.appendChild(campo('Armadura/Def', inpArmadura));
        g3.appendChild(campo('Bônus PV', inpPv));
        g3.appendChild(campo('Bônus PM', inpPm));
        corpo.appendChild(g3);

        const g4 = criarEl('div', 'modal-grid-3');
        g4.appendChild(campo('Bônus EST', inpEst));
        g4.appendChild(campo('Bônus Acerto', inpAcerto));
        g4.appendChild(campo('Bônus Dano', inpDano));
        corpo.appendChild(g4);

        corpo.appendChild(campo('Descrição', txtDesc));

        const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Adicionar ao Inventário');
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          const nome = inpNome.value.trim();
          if (!nome) {
            window.NOVA?.toast?.('Informe o nome do item.');
            return;
          }
          const sub = selSub.value;
          const bonus = {};
          const bDef = Number(inpArmadura.value) || 0;
          const bPv = Number(inpPv.value) || 0;
          const bPm = Number(inpPm.value) || 0;
          const bEst = Number(inpEst.value) || 0;
          const bAc = Number(inpAcerto.value) || 0;
          const bDn = Number(inpDano.value) || 0;

          if (bDef) bonus[sub === 'escudo' ? 'escudo' : 'armadura'] = bDef;
          if (bPv) bonus.pv = bPv;
          if (bPm) bonus.pm = bPm;
          if (bEst) bonus.est = bEst;
          if (bAc) bonus.bonusAcerto = bAc;
          if (bDn) bonus.bonusDano = bDn;

          core.salvarEAtualizar((mac) => {
            const inv = Array.isArray(mac.inventario) ? mac.inventario : [];
            inv.push({
              id: gerarId('inv'),
              nome,
              subtipo: sub,
              raridade: 'comum',
              peso: Math.max(0, Number(inpPeso.value) || 0),
              quantidade: Math.max(1, Math.floor(Number(inpQtd.value) || 1)),
              equipado: false,
              escalaAtributo: selEscala.value || (sub === 'arma' ? 'FOR' : ''),
              alcance: sub === 'arma' ? '1,5m' : '',
              critico: sub === 'arma' ? '20 (x2 dados)' : '',
              bonusAcerto: bAc,
              bonusDano: bDn,
              bonus,
              acoesArma: [],
              limiteModificacoes: LIMITE_MODIFICACOES_PADRAO,
              modificacoes: [],
              descricao: txtDesc.value.trim()
            });
            mac.inventario = inv;
          }, { mensagemToast: `"${nome}" adicionado ao inventário.` });
          core.fecharModal();
        });
        corpo.appendChild(btnSalvar);
      }
    });
  }

  function renderizarBlocoModificacoes(item) {
    const core = getCore();
    const limite = obterLimiteModificacoes(item);
    const mods = obterModificacoesItem(item);

    const bloco = criarEl('div', 'inv-mods-bloco');

    const topo = criarEl('div', 'inv-mods-topo');
    const esq = criarEl('div', 'inv-mods-titulo-wrap');
    esq.appendChild(criarEl('span', 'inv-mods-rotulo', `Modificações (${mods.length}/${limite})`));

    const pips = criarEl('div', 'inv-slots-pips');
    for (let i = 0; i < limite; i += 1) {
      pips.appendChild(criarEl('span', `inv-slot-pip${i < mods.length ? ' preenchido' : ''}`));
    }
    esq.appendChild(pips);
    topo.appendChild(esq);

    if (mods.length < limite) {
      const btnAdd = criarEl('button', 'btn btn-contorno btn-compacto', '+ Modificação');
      btnAdd.type = 'button';
      btnAdd.addEventListener('click', () => abrirModalAdicionarModificacao(item.id));
      topo.appendChild(btnAdd);
    } else {
      topo.appendChild(criarEl('span', 'selo selo-dourado', `Cheio (${limite}/${limite})`));
    }
    bloco.appendChild(topo);

    if (mods.length === 0) {
      bloco.appendChild(
        criarEl('p', 'inv-mods-vazio', 'Nenhum slot ocupado. Acople um item da mochila ou crie um modificador manual.')
      );
      return bloco;
    }

    const lista = criarEl('div', 'inv-mods-lista');
    mods.forEach((mod) => {
      const origem = mod.origem === 'mochila' ? 'mochila' : 'manual';
      const row = criarEl('div', `inv-mod-item origem-${origem}`);

      const modTopo = criarEl('div', 'inv-mod-cab');
      const info = criarEl('div', 'pilha-sm');
      info.style.flex = '1';
      info.appendChild(criarEl('strong', 'inv-mod-nome', mod.nome || 'Modificação'));

      const selos = criarEl('div', 'ataque-selos');
      selos.appendChild(criarEl('span', 'selo selo-mod-tipo', formatarTipoMod(mod.tipo)));
      selos.appendChild(
        criarEl(
          'span',
          `selo ${origem === 'mochila' ? 'selo-mod-mochila' : 'selo-mod-manual'}`,
          origem === 'mochila' ? 'Mochila' : 'Manual'
        )
      );
      if (Array.isArray(mod.acoesArma) && mod.acoesArma.length > 0) {
        mod.acoesArma.forEach((ac) => {
          selos.appendChild(criarEl('span', 'selo selo-dourado', `Ação: ${ac.nome}`));
        });
      }
      info.appendChild(selos);
      modTopo.appendChild(info);

      const btnRem = criarEl('button', 'btn btn-perigo btn-compacto', '×');
      btnRem.type = 'button';
      btnRem.title = origem === 'mochila'
        ? 'Desacoplar e devolver à mochila'
        : 'Remover modificador manual';
      btnRem.addEventListener('click', () => {
        core.salvarEAtualizar((mac) => {
          const inv = Array.isArray(mac.inventario) ? mac.inventario : [];
          const alvo = inv.find((x) => x && x.id === item.id);
          if (!alvo) return;
          const listaAtual = obterModificacoesItem(alvo);
          const removida = listaAtual.find((mMod) => mMod.id === mod.id);
          alvo.modificacoes = listaAtual.filter((mMod) => mMod.id !== mod.id);
          if (removida && removida.origem === 'mochila') {
            devolverModParaMochila(mac, removida);
          }
        }, {
          mensagemToast: origem === 'mochila'
            ? `"${mod.nome}" desacoplada e devolvida à mochila.`
            : `Modificação manual "${mod.nome}" removida.`
        });
      });
      modTopo.appendChild(btnRem);
      row.appendChild(modTopo);

      const bMod = formatarListaBonus(mod.bonus);
      if (bMod.length > 0) {
        const bWrap = criarEl('div', 'inv-bonus-lista');
        bMod.forEach((txt) => bWrap.appendChild(criarEl('span', 'pilula-bonus', txt)));
        row.appendChild(bWrap);
      }

      if (mod.descricao) {
        row.appendChild(criarEl('p', 'texto-suave', mod.descricao));
      }

      lista.appendChild(row);
    });

    bloco.appendChild(lista);
    return bloco;
  }

  function renderizarAbaInventario(container) {
    const core = getCore();
    const m = core.getMaculado();
    const { recursos, pesoAtual } = core.getResumo();
    const { stats } = obterStatsComDetalhes();
    const inventario = Array.isArray(m.inventario) ? m.inventario : [];
    const equipadosQtd = inventario.filter((i) => i && i.equipado).length;

    const cab = criarEl('div', 'linha-espacada');
    cab.appendChild(criarEl('h2', '', 'Inventário'));
    const acoesTopo = criarEl('div', 'linha');

    const btnCat = criarEl('button', 'btn btn-contorno btn-compacto', '+ Catálogo');
    btnCat.type = 'button';
    btnCat.addEventListener('click', abrirModalCatalogoItens);

    const btnManual = criarEl('button', 'btn btn-dourado btn-compacto', '+ Item');
    btnManual.type = 'button';
    btnManual.addEventListener('click', abrirModalNovoItemManual);

    acoesTopo.appendChild(btnCat);
    acoesTopo.appendChild(btnManual);
    cab.appendChild(acoesTopo);
    container.appendChild(cab);

    const resumoEl = criarEl('div', 'inv-resumo');
    resumoEl.appendChild(
      criarEl('span', '', `Carga: ${pesoAtual} / ${recursos.cargaMax} • Equipados: ${equipadosQtd}`)
    );
    resumoEl.appendChild(
      criarEl(
        'span',
        `selo${pesoAtual > recursos.cargaMax ? '' : ' selo-dourado'}`,
        pesoAtual > recursos.cargaMax ? 'Sobrecarregado' : 'Carga Normal'
      )
    );
    container.appendChild(resumoEl);

    const lista = criarEl('div', 'lista-cards-ficha');

    if (inventario.length === 0) {
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl('p', '', 'Seu inventário está vazio. Use "+ Catálogo" para adicionar equipamentos comuns ou "+ Item" para cadastrar itens.')
      );
      const btnAbrir = criarEl('button', 'btn btn-dourado btn-compacto', 'Abrir Catálogo Comum');
      btnAbrir.type = 'button';
      btnAbrir.addEventListener('click', abrirModalCatalogoItens);
      vazio.appendChild(btnAbrir);
      lista.appendChild(vazio);
      container.appendChild(lista);
      return;
    }

    inventario.forEach((item) => {
      const raridade = (item.raridade || 'comum').toLowerCase();
      const aceitaMods = item.subtipo !== 'consumivel';
      const mods = obterModificacoesItem(item);
      const limite = obterLimiteModificacoes(item);

      const card = criarEl(
        'article',
        `inv-item-card${item.equipado ? ' equipado' : ''} raridade-${raridade}`
      );

      const topo = criarEl('div', 'hab-cab');
      const esq = criarEl('div', '');
      esq.appendChild(criarEl('div', 'hab-nome', item.nome));

      const selos = criarEl('div', 'ataque-selos');
      selos.appendChild(criarEl('span', `selo selo-raridade-${raridade}`, raridade.toUpperCase()));
      if (item.subtipo) selos.appendChild(criarEl('span', 'selo', item.subtipo));
      const pesoTotalItem = Math.round(Number(item.peso || 0) * Number(item.quantidade || 1) * 10) / 10;
      selos.appendChild(criarEl('span', 'selo', `${pesoTotalItem} kg`));
      if (item.equipado) selos.appendChild(criarEl('span', 'selo selo-dourado', 'Equipado'));
      if (aceitaMods && mods.length > 0) {
        selos.appendChild(criarEl('span', 'selo selo-mod-tipo', `Mods ${mods.length}/${limite}`));
      }
      esq.appendChild(selos);
      topo.appendChild(esq);

      const btnDel = criarEl('button', 'btn btn-perigo btn-compacto', '×');
      btnDel.type = 'button';
      btnDel.title = 'Remover item';
      btnDel.addEventListener('click', () => {
        let devolvidas = 0;
        core.salvarEAtualizar((mac) => {
          const inv = Array.isArray(mac.inventario) ? mac.inventario : [];
          const alvo = inv.find((x) => x && x.id === item.id);
          mac.inventario = inv.filter((x) => x && x.id !== item.id);

          if (alvo) {
            obterModificacoesItem(alvo).forEach((mMod) => {
              if (mMod.origem === 'mochila' && devolverModParaMochila(mac, mMod)) {
                devolvidas += 1;
              }
            });
          }
        }, {
          mensagemToast: devolvidas > 0
            ? `"${item.nome}" removido (${devolvidas} modificação(ões) devolvida(s) à mochila).`
            : `"${item.nome}" removido.`
        });
      });
      topo.appendChild(btnDel);
      card.appendChild(topo);

      const bonusLista = formatarListaBonus(item.bonus, extrairBonusCombateDireto(item));
      if (bonusLista.length > 0) {
        const bWrap = criarEl('div', 'inv-bonus-lista');
        bonusLista.forEach((txt) => bWrap.appendChild(criarEl('span', 'pilula-bonus', txt)));
        card.appendChild(bWrap);
      }

      const faltando = verificarRequisitos(item.requisitos, stats);
      if (faltando.length > 0) {
        const aviso = criarEl('p', 'texto-suave', `Requisitos pendentes: ${faltando.join(', ')}`);
        aviso.style.color = '#f0a6a9';
        card.appendChild(aviso);
      }

      if (item.descricao) {
        card.appendChild(criarEl('p', 'texto-suave', item.descricao));
      }

      /* Bloco de Modificações (até 3 slots) */
      if (aceitaMods) {
        card.appendChild(renderizarBlocoModificacoes(item));
      }

      const rodape = criarEl('div', 'inv-item-rodape');

      const acoesEsq = criarEl('div', 'linha');
      if (item.subtipo !== 'consumivel') {
        const btnEquip = criarEl(
          'button',
          `btn ${item.equipado ? 'btn-dourado' : 'btn-contorno'} btn-compacto`,
          item.equipado ? 'Desequipar' : 'Equipar'
        );
        btnEquip.type = 'button';
        btnEquip.addEventListener('click', () => {
          core.salvarEAtualizar((mac) => {
            mac.inventario = (mac.inventario || []).map((x) =>
              x.id === item.id ? { ...x, equipado: !x.equipado } : x
            );
          }, {
            mensagemToast: item.equipado
              ? `"${item.nome}" desequipado.`
              : `"${item.nome}" equipado (bônus e modificações aplicados).`
          });
        });
        acoesEsq.appendChild(btnEquip);
      } else {
        const btnUsar = criarEl('button', 'btn btn-dourado btn-compacto', 'Usar (−1)');
        btnUsar.type = 'button';
        btnUsar.addEventListener('click', () => {
          core.salvarEAtualizar((mac) => {
            mac.inventario = (mac.inventario || [])
              .map((x) => (x.id === item.id ? { ...x, quantidade: Number(x.quantidade || 1) - 1 } : x))
              .filter((x) => Number(x.quantidade || 0) > 0);
          }, { mensagemToast: `1× "${item.nome}" utilizado.` });
        });
        acoesEsq.appendChild(btnUsar);
      }

      const qtdWrap = criarEl('div', 'inv-qtd-controle');
      const btnMenos = criarEl('button', 'btn-recurso', '−');
      btnMenos.type = 'button';
      btnMenos.addEventListener('click', () => {
        core.salvarEAtualizar((mac) => {
          mac.inventario = (mac.inventario || []).map((x) =>
            x.id === item.id ? { ...x, quantidade: Math.max(1, Number(x.quantidade || 1) - 1) } : x
          );
        });
      });

      const qtdSpan = criarEl('span', '', `×${item.quantidade || 1}`);

      const btnMais = criarEl('button', 'btn-recurso', '+');
      btnMais.type = 'button';
      btnMais.addEventListener('click', () => {
        core.salvarEAtualizar((mac) => {
          mac.inventario = (mac.inventario || []).map((x) =>
            x.id === item.id ? { ...x, quantidade: Number(x.quantidade || 1) + 1 } : x
          );
        });
      });

      qtdWrap.appendChild(btnMenos);
      qtdWrap.appendChild(qtdSpan);
      qtdWrap.appendChild(btnMais);

      rodape.appendChild(acoesEsq);
      rodape.appendChild(qtdWrap);
      card.appendChild(rodape);

      lista.appendChild(card);
    });

    container.appendChild(lista);
  }

  /* =========================================================
     DESPACHO PRINCIPAL DAS 5 ABAS
     ========================================================= */
  function renderizar() {
    const container = document.getElementById('ficha-aba-conteudo');
    const core = getCore();
    if (!container || !core || !core.getMaculado()) return;

    container.textContent = '';
    const aba = core.getAbaAtiva();

    if (aba === 'atributos') renderizarAbaAtributos(container);
    else if (aba === 'pericias') renderizarAbaPericias(container);
    else if (aba === 'combate') renderizarAbaCombate(container);
    else if (aba === 'habilidades') renderizarAbaHabilidades(container);
    else if (aba === 'inventario') renderizarAbaInventario(container);
  }

  window.NOVA_FICHA_ABAS = {
    renderizar,
    LIMITE_MODIFICACOES_PADRAO,
    obterLimiteModificacoes,
    obterModificacoesItem
  };
})();
