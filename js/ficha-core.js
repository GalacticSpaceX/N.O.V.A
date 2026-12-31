/* =========================================================
   N.O.V.A • COROA DE CINZAS — NÚCLEO DA FICHA ABERTA (v5.1)
   Arquivo: js/ficha-core.js
   Depende de: js/menu-atalhos.js, dados/sistema-config.js,
               dados/temporadas.js, dados/origens.js,
               dados/acoes-universais.js, dados/classes/registro.js,
               js/maculados-lista.js
   Exporta: window.NOVA_FICHA e window.NOVA.ficha
   ========================================================= */

(function () {
  'use strict';

  const VERSAO_FICHA_CORE = '5.1';
  const LIMITE_MODIFICACOES_PADRAO = 3;
  const STATS_BLOQUEADOS_JOGADOR = true;
  const ATRIBUTOS_IDS = ['VIG', 'MEN', 'FTD', 'FOR', 'DES', 'INT', 'FE', 'ARC'];

  const ABAS = [
    { id: 'atributos', nome: 'Atributos' },
    { id: 'pericias', nome: 'Perícias' },
    { id: 'combate', nome: 'Combate' },
    { id: 'habilidades', nome: 'Habilidades' },
    { id: 'inventario', nome: 'Inventário' }
  ];

  const CONDICOES_SUGERIDAS = [
    'Sangramento',
    'Veneno',
    'Queimadura',
    'Geada',
    'Atordoado',
    'Caído',
    'Cego',
    'Medo',
    'Silenciado',
    'Exaustão',
    'Fúria',
    'Bênção'
  ];

  const CORES_BORDA_TOKEN = [
    { nome: 'Ouro Velho', hex: '#c9a255' },
    { nome: 'Rubi', hex: '#c9323a' },
    { nome: 'Ametista', hex: '#7b6b9e' },
    { nome: 'Esmeralda', hex: '#2f9e66' },
    { nome: 'Aço', hex: '#7f95a8' }
  ];

  const MARCOS_ESPECIALIZACAO_OFICIAIS = {
    guerreiro: 15,
    barbaro: 15,
    arqueiro: 10,
    assassino: 10
  };

  const HISTORICO_MAX = 30;

  let els = {};
  let salvandoInterno = false;

  const estado = {
    maculado: null,
    resumo: null,
    abaAtiva: 'atributos',
    modoRolagem: 'normal',
    forcarCritico: false,
    ultimaRolagem: null,
    historicoRolagens: []
  };

  /* ---------- Utilitários DOM & Regras Seguras ---------- */
  function criarEl(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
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

  /* Curva Oficial de Chroma — Opção A (Custo Global Quadrático Puro, arred. de 50 em 50) */
  function calcularCustoNivelSeguro(nivel) {
    const nv = Math.max(1, Math.floor(Number(nivel || 1)));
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

  function obterNivelEspecializacaoSeguro(classeId, grupoSistema) {
    const viaClasses = window.NOVA_CLASSES?.obterNivelEspecializacao?.(classeId);
    if (viaClasses) return Number(viaClasses);
    if (MARCOS_ESPECIALIZACAO_OFICIAIS[classeId]) {
      return MARCOS_ESPECIALIZACAO_OFICIAIS[classeId];
    }
    return Number(grupoSistema?.nivelRequerido || 999);
  }

  function criarMapaStatsZerado() {
    return { VIG: 0, MEN: 0, FTD: 0, FOR: 0, DES: 0, INT: 0, FE: 0, ARC: 0 };
  }

  function chaveHistorico(id) {
    return `nova_rolagens_v1_${id}`;
  }

  function carregarHistorico(id) {
    try {
      const bruto = localStorage.getItem(chaveHistorico(id));
      const lista = JSON.parse(bruto || '[]');
      return Array.isArray(lista) ? lista : [];
    } catch (e) {
      return [];
    }
  }

  function salvarHistorico(id, lista) {
    try {
      localStorage.setItem(chaveHistorico(id), JSON.stringify(lista.slice(0, HISTORICO_MAX)));
    } catch (e) {
      /* Ignora limite de armazenamento */
    }
  }

  function registrarRolagem(resultado) {
    if (!resultado || !estado.maculado) return;
    const item = {
      ...resultado,
      em: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
    estado.ultimaRolagem = item;
    estado.historicoRolagens.unshift(item);
    if (estado.historicoRolagens.length > HISTORICO_MAX) {
      estado.historicoRolagens.length = HISTORICO_MAX;
    }
    salvarHistorico(estado.maculado.id, estado.historicoRolagens);
    renderizarBarraRolagem();
  }

  function resolverNomeClasse(maculado) {
    if (maculado.classeNome) return maculado.classeNome;
    const cls = window.NOVA_CLASSES?.obterPorId?.(maculado.classeId);
    return cls ? cls.nome : (maculado.classeId || 'Sem classe');
  }

  function resolverNomeOrigem(maculado) {
    if (maculado.origemNome) return maculado.origemNome;
    const orig = window.NOVA_ORIGENS?.obterPorId?.(maculado.origemId);
    return orig ? orig.nome : (maculado.origemId || 'Sem origem');
  }

  function usaFragmentosGraca(maculado) {
    if (!maculado) return false;
    return maculado.classeId === 'sacerdote' || maculado.especializacaoId === 'paladino';
  }

  function especializacaoDisponivel(maculado) {
    if (!maculado || maculado.especializacaoId) return null;
    const grupo = window.NOVA_SISTEMA?.obterEspecializacoesClasse?.(maculado.classeId);
    if (!grupo) return null;
    const nivelReq = obterNivelEspecializacaoSeguro(maculado.classeId, grupo);
    if (Number(maculado.nivel || 1) >= nivelReq) {
      return { ...grupo, nivelRequerido: nivelReq };
    }
    return null;
  }

  /* Garante compatibilidade com fichas antigas salvas antes da v4.3, v4.4 e v5.1 */
  function garantirCamposV51(maculado) {
    if (!maculado) return maculado;
    const eco = window.NOVA_ACOES
      ? window.NOVA_ACOES.calcularEconomiaTurno(maculado)
      : {
          acoes: (maculado.origemId === 'pigmeu' ? 2 : 1) + Number(maculado.acoesExtras || 0),
          acoesBonus: (maculado.origemId === 'aristocrata' ? 2 : 1) + Number(maculado.acoesBonusExtras || 0),
          reacoes: 1 + Number(maculado.reacoesExtras || 0)
        };

    maculado.nivel = Math.max(1, Math.floor(Number(maculado.nivel || 1)));
    maculado.chroma = Math.max(0, Math.floor(Number(maculado.chroma || 0)));

    /* Garante os 8 stats base com fallback seguro */
    const oficiaisClasse = window.NOVA_CLASSES?.obterStatsBaseOficiais?.(maculado.classeId) || null;
    if (!maculado.stats || typeof maculado.stats !== 'object') {
      maculado.stats = {};
    }
    ATRIBUTOS_IDS.forEach((statId) => {
      const atual = Number(maculado.stats[statId]);
      if (!Number.isFinite(atual)) {
        maculado.stats[statId] = Number(oficiaisClasse?.[statId] ?? 10);
      }
    });

    if (!['neutra', 'ataque', 'defesa'].includes(maculado.posicaoCombate)) {
      maculado.posicaoCombate = 'neutra';
    }

    if (!Array.isArray(maculado.acoesBase) || maculado.acoesBase.length === 0) {
      maculado.acoesBase = window.NOVA_ACOES ? window.NOVA_ACOES.listarAcoes() : [];
    }

    if (!maculado.estadoTurno || typeof maculado.estadoTurno !== 'object') {
      maculado.estadoTurno = {
        posicao: maculado.posicaoCombate,
        trocouPosicaoNoTurno: false,
        acoesMax: eco.acoes,
        acoesAtuais: eco.acoes,
        bonusMax: eco.acoesBonus,
        bonusAtuais: eco.acoesBonus,
        reacoesMax: eco.reacoes,
        reacoesAtuais: eco.reacoes
      };
    } else {
      maculado.estadoTurno.posicao = maculado.posicaoCombate;
      maculado.estadoTurno.acoesMax = eco.acoes;
      maculado.estadoTurno.bonusMax = eco.acoesBonus;
      maculado.estadoTurno.reacoesMax = eco.reacoes;
      maculado.estadoTurno.acoesAtuais = Math.max(0, Math.min(eco.acoes, Number(maculado.estadoTurno.acoesAtuais ?? eco.acoes)));
      maculado.estadoTurno.bonusAtuais = Math.max(0, Math.min(eco.acoesBonus, Number(maculado.estadoTurno.bonusAtuais ?? eco.acoesBonus)));
      maculado.estadoTurno.reacoesAtuais = Math.max(0, Math.min(eco.reacoes, Number(maculado.estadoTurno.reacoesAtuais ?? eco.reacoes)));
    }

    if (!maculado.linhagemElementalId && maculado.linhagemElemental) {
      const lin = (window.NOVA_ORIGENS?.LINHAGENS_ARISTOCRATA || []).find(
        (l) => String(l.nome).toLowerCase() === String(maculado.linhagemElemental).toLowerCase()
      );
      if (lin) maculado.linhagemElementalId = lin.id;
    }

    if (!maculado.elfoGracaNivel) maculado.elfoGracaNivel = 1;
    if (!Array.isArray(maculado.aristocrataHabilidadesLinhagem)) {
      maculado.aristocrataHabilidadesLinhagem = [];
    }

    /* Campos v4.4 (Especialização, Fragmentos de Graça, Cajado e Cinzas) */
    if (maculado.especializacaoId === undefined) maculado.especializacaoId = null;
    if (maculado.especializacaoNome === undefined) maculado.especializacaoNome = '';
    if (maculado.especializacaoNivel === undefined) maculado.especializacaoNivel = null;
    if (maculado.especializacaoAplicada === undefined) maculado.especializacaoAplicada = false;

    if (usaFragmentosGraca(maculado)) {
      if (!maculado.fragmentosGraca || typeof maculado.fragmentosGraca !== 'object') {
        maculado.fragmentosGraca = { atual: 3, max: 3 };
      } else {
        const fMax = Math.max(0, Math.floor(Number(maculado.fragmentosGraca.max ?? 3)));
        const fAtual = Math.max(0, Math.min(fMax, Math.floor(Number(maculado.fragmentosGraca.atual ?? fMax))));
        maculado.fragmentosGraca = { atual: fAtual, max: fMax };
      }
    }

    if (maculado.classeId === 'mago' && maculado.magiaCajado === undefined) {
      maculado.magiaCajado = '';
    }
    if (maculado.classeId === 'druida' && !Array.isArray(maculado.cinzasEquipadas)) {
      maculado.cinzasEquipadas = [];
    }

    /* Campos v5.1 (Modificações de Equipamento — até 3 slots por item com fallback seguro) */
    if (!Array.isArray(maculado.inventario)) {
      maculado.inventario = [];
    } else {
      maculado.inventario.forEach((item) => {
        if (!item || typeof item !== 'object') return;
        const lim = Math.floor(Number(item.limiteModificacoes));
        if (!Number.isFinite(lim) || lim < 1) {
          item.limiteModificacoes = LIMITE_MODIFICACOES_PADRAO;
        }
        if (!Array.isArray(item.modificacoes)) {
          item.modificacoes = [];
        }
      });
    }

    return maculado;
  }

  /* ---------- Motor v5.1: Modificações em Equipamentos Equipados ---------- */
  function coletarBonusModificacoesEquipadas(maculado) {
    const total = {
      quantidade: 0,
      stats: criarMapaStatsZerado(),
      pv: 0,
      pm: 0,
      est: 0,
      armadura: 0,
      defesaOutros: 0,
      bonusAcerto: 0,
      bonusDano: 0,
      acoesArma: []
    };

    const inv = Array.isArray(maculado?.inventario) ? maculado.inventario : [];
    inv.forEach((item) => {
      if (!item || !item.equipado || !Array.isArray(item.modificacoes)) return;
      item.modificacoes.forEach((mod) => {
        if (!mod || typeof mod !== 'object') return;
        total.quantidade += 1;

        const b = (mod.bonus && typeof mod.bonus === 'object') ? mod.bonus : {};
        const bStats = (b.stats && typeof b.stats === 'object') ? b.stats : {};

        ATRIBUTOS_IDS.forEach((statId) => {
          const valAninhado = Number(bStats[statId] || 0);
          const valPlano = bStats[statId] === undefined ? Number(b[statId] || 0) : 0;
          total.stats[statId] += valAninhado + valPlano;
        });

        total.pv += Number(b.pv || 0);
        total.pm += Number(b.pm || 0);
        total.est += Number(b.est || 0);
        total.armadura += Number(b.armadura || 0);
        total.defesaOutros += Number(b.defesaOutros || 0);
        total.bonusAcerto += Number(b.bonusAcerto ?? mod.bonusAcerto ?? 0);
        total.bonusDano += Number(b.bonusDano ?? mod.bonusDano ?? 0);

        if (Array.isArray(mod.acoesArma)) {
          mod.acoesArma.forEach((acao, idx) => {
            if (!acao || typeof acao !== 'object') return;
            total.acoesArma.push({
              ...acao,
              id: acao.id || `mod_act_${mod.id || total.quantidade}_${idx}`,
              origemTipo: 'modificacao',
              itemOrigemId: item.id || '',
              itemOrigemNome: item.nome || 'Equipamento',
              modOrigemId: mod.id || '',
              modOrigemNome: mod.nome || 'Modificação'
            });
          });
        }
      });
    });

    return total;
  }

  function coletarAcoesArmaModificacoes(maculado) {
    return coletarBonusModificacoesEquipadas(maculado).acoesArma;
  }

  /* Calcula resumo incluindo Equipamentos/Relíquias, Modificações (v5.1) e Paladino (+10% PV) */
  function calcularResumoFicha(maculado) {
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

    const mods = coletarBonusModificacoesEquipadas(maculado);
    const statsBase = maculado.stats || {};
    const statsSemMods = { ...resumo.stats };

    if (!resumo._modsV51Aplicados) {
      const desAntes = Number(statsSemMods.DES ?? statsBase.DES ?? 10);
      const modDesAntes = calcularModStatSeguro(desAntes);

      ATRIBUTOS_IDS.forEach((statId) => {
        const valAntes = Number(statsSemMods[statId] ?? statsBase[statId] ?? 10);
        resumo.stats[statId] = valAntes + Number(mods.stats[statId] || 0);
      });

      const desDepois = Number(resumo.stats.DES ?? desAntes);
      const modDesDepois = calcularModStatSeguro(desDepois);
      const deltaDefDes = modDesDepois - modDesAntes;

      const ganhoPvStat = Number(mods.stats.VIG || 0) * 5;
      const ganhoPmStat = Number(mods.stats.MEN || 0) * 3;
      const ganhoEstStat = Number(mods.stats.FTD || 0) * 3;
      const multCarga = maculado.origemId === 'humano' ? 1.25 : 1;
      const ganhoCargaStat = Math.round(Number(mods.stats.FTD || 0) * 5 * multCarga);

      const deltaPv = ganhoPvStat + mods.pv;
      const deltaPm = ganhoPmStat + mods.pm;
      const deltaEst = ganhoEstStat + mods.est;
      const deltaDefMods = mods.armadura + mods.defesaOutros;

      resumo.recursos.pvMax = Math.max(1, Number(resumo.recursos.pvMax || 0) + deltaPv);
      resumo.recursos.pmMax = Math.max(0, Number(resumo.recursos.pmMax || 0) + deltaPm);
      resumo.recursos.estMax = Math.max(0, Number(resumo.recursos.estMax || 0) + deltaEst);
      resumo.recursos.cargaMax = Math.max(0, Number(resumo.recursos.cargaMax || 0) + ganhoCargaStat);
      resumo.recursos.defesa = Number(resumo.recursos.defesa || 10) + deltaDefDes + deltaDefMods;

      resumo.recursos.defesaDetalhes = {
        ...resumo.recursos.defesaDetalhes,
        des: modDesDepois,
        armadura: Number(resumo.recursos.defesaDetalhes.armadura || 0) + mods.armadura,
        outros: Number(resumo.recursos.defesaDetalhes.outros || 0) + mods.defesaOutros,
        modificacoes: deltaDefMods
      };

      resumo.extras = {
        ...resumo.extras,
        pv: Number(resumo.extras.pv || 0) + deltaPv,
        pm: Number(resumo.extras.pm || 0) + deltaPm,
        est: Number(resumo.extras.est || 0) + deltaEst,
        armadura: Number(resumo.extras.armadura || 0) + mods.armadura,
        defesaOutros: Number(resumo.extras.defesaOutros || 0) + mods.defesaOutros,
        bonusAcerto: Number(resumo.extras.bonusAcerto || 0) + mods.bonusAcerto,
        bonusDano: Number(resumo.extras.bonusDano || 0) + mods.bonusDano
      };

      resumo._modsV51Aplicados = true;
    }

    if (maculado.especializacaoId === 'paladino' && !resumo._paladinoPvAplicado) {
      const bonusPctPv = Math.floor(resumo.recursos.pvMax * 0.1);
      resumo.recursos.pvMax += bonusPctPv;
      resumo.extras = {
        ...(resumo.extras || {}),
        pv: Number(resumo.extras?.pv || 0) + bonusPctPv
      };
      resumo._paladinoPvAplicado = true;
    }

    /* Detalhamento claro por Atributo: Base + Equip./Relíquias + Modificações = Total */
    const statsDetalhados = {};
    ATRIBUTOS_IDS.forEach((statId) => {
      const base = Number(statsBase[statId] ?? 10);
      const semMods = Number(statsSemMods[statId] ?? base);
      const mod = Number(mods.stats[statId] || 0);
      const equip = semMods - base;
      const total = base + equip + mod;
      statsDetalhados[statId] = { base, equip, mod, total };
    });

    resumo.statsDetalhados = statsDetalhados;
    resumo.modificacoesAtivas = mods;
    resumo.acoesArmaModificacoes = mods.acoesArma;

    return resumo;
  }

  function aplicarLimitesRecursos(maculado) {
    garantirCamposV51(maculado);
    const resumo = calcularResumoFicha(maculado);
    maculado.recursosAtuais = {
      pv: Math.max(0, Math.min(resumo.recursos.pvMax, Number(maculado.recursosAtuais?.pv ?? resumo.recursos.pvMax))),
      pm: Math.max(0, Math.min(resumo.recursos.pmMax, Number(maculado.recursosAtuais?.pm ?? resumo.recursos.pmMax))),
      est: Math.max(0, Math.min(resumo.recursos.estMax, Number(maculado.recursosAtuais?.est ?? resumo.recursos.estMax)))
    };
    return resumo;
  }

  /* ---------- Salvamento e Atualização Central ---------- */
  function salvarEAtualizar(mutadorFn, { reRenderAbas = true, mensagemToast = '' } = {}) {
    if (!estado.maculado || !window.NOVA_MACULADOS) return null;

    if (typeof mutadorFn === 'function') {
      mutadorFn(estado.maculado);
    }

    aplicarLimitesRecursos(estado.maculado);

    salvandoInterno = true;
    const salvo = window.NOVA_MACULADOS.salvar(estado.maculado);
    salvandoInterno = false;

    if (!salvo) return null;

    estado.maculado = garantirCamposV51(salvo);
    estado.resumo = calcularResumoFicha(estado.maculado);

    atualizarBotaoSubirNivelTopo();
    renderizarHeroi();
    renderizarRecursos();
    renderizarBarraRolagem();
    renderizarNavAbas();

    if (reRenderAbas) {
      window.NOVA_FICHA_ABAS?.renderizar?.();
    }

    if (mensagemToast) {
      window.NOVA?.toast?.(mensagemToast);
    }

    return salvo;
  }

  function atualizarBotaoSubirNivelTopo() {
    if (!els.btnSubirNivelTopo || !estado.maculado) return;
    const custo = calcularCustoNivelSeguro(estado.maculado.nivel);
    const pronto = Number(estado.maculado.chroma || 0) >= custo;
    els.btnSubirNivelTopo.textContent = pronto ? 'Subir Nível ★' : 'Subir Nível';
  }

  /* ---------- Controle de Turno e Posição de Combate (v4.3) ---------- */
  function novoTurno({ silencioso = false } = {}) {
    if (!estado.maculado) return;
    salvarEAtualizar((m) => {
      const eco = window.NOVA_ACOES
        ? window.NOVA_ACOES.calcularEconomiaTurno(m)
        : { acoes: 1, acoesBonus: 1, reacoes: 1 };
      m.estadoTurno = {
        posicao: m.posicaoCombate || 'neutra',
        trocouPosicaoNoTurno: false,
        acoesMax: eco.acoes,
        acoesAtuais: eco.acoes,
        bonusMax: eco.acoesBonus,
        bonusAtuais: eco.acoesBonus,
        reacoesMax: eco.reacoes,
        reacoesAtuais: eco.reacoes
      };
    }, {
      mensagemToast: silencioso ? '' : 'Novo turno iniciado: ações e reações restauradas.'
    });
  }

  function ajustarAcaoTurno(tipo, delta) {
    if (!estado.maculado) return;
    const mapa = {
      acao: { atual: 'acoesAtuais', max: 'acoesMax' },
      acao_bonus: { atual: 'bonusAtuais', max: 'bonusMax' },
      reacao: { atual: 'reacoesAtuais', max: 'reacoesMax' }
    };
    const cfg = mapa[tipo];
    if (!cfg) return;

    salvarEAtualizar((m) => {
      garantirCamposV51(m);
      const maxVal = Number(m.estadoTurno[cfg.max] || 1);
      const curVal = Number(m.estadoTurno[cfg.atual] ?? maxVal);
      m.estadoTurno[cfg.atual] = Math.max(0, Math.min(maxVal, curVal + Number(delta || 0)));
    });
  }

  function gastarAcaoTurno(tipo) {
    if (!estado.maculado) return false;
    garantirCamposV51(estado.maculado);
    const mapa = {
      acao: { atual: 'acoesAtuais', rotulo: 'Ação' },
      acao_bonus: { atual: 'bonusAtuais', rotulo: 'Ação Bônus' },
      reacao: { atual: 'reacoesAtuais', rotulo: 'Reação' }
    };
    const cfg = mapa[tipo];
    if (!cfg) return true;

    const atual = Number(estado.maculado.estadoTurno[cfg.atual] ?? 0);
    if (atual <= 0) {
      window.NOVA?.toast?.(`Sem ${cfg.rotulo} restante neste turno (toque em "Novo Turno").`);
      return false;
    }

    salvarEAtualizar((m) => {
      m.estadoTurno[cfg.atual] = Math.max(0, atual - 1);
    });
    return true;
  }

  function trocarPosicaoCombate(novaPosicaoId, { ignorarCusto = false } = {}) {
    if (!estado.maculado) return false;
    const pos = ['neutra', 'ataque', 'defesa'].includes(novaPosicaoId) ? novaPosicaoId : 'neutra';
    garantirCamposV51(estado.maculado);

    if (estado.maculado.posicaoCombate === pos) return true;

    if (!ignorarCusto) {
      if (estado.maculado.estadoTurno.trocouPosicaoNoTurno) {
        window.NOVA?.toast?.('Você já trocou de Posição neste turno (máx. 1 por turno). Use "Novo Turno" para trocar novamente.');
        return false;
      }
      const bonusAtual = Number(estado.maculado.estadoTurno.bonusAtuais ?? 0);
      if (bonusAtual <= 0) {
        window.NOVA?.toast?.('Trocar Posição exige 1 Ação Bônus disponível (use "Novo Turno").');
        return false;
      }
    }

    const posObj = window.NOVA_ACOES?.obterPosicao?.(pos);
    salvarEAtualizar((m) => {
      m.posicaoCombate = pos;
      m.estadoTurno.posicao = pos;
      if (!ignorarCusto) {
        m.estadoTurno.bonusAtuais = Math.max(0, Number(m.estadoTurno.bonusAtuais ?? 1) - 1);
        m.estadoTurno.trocouPosicaoNoTurno = true;
      }
    }, {
      mensagemToast: `Posição alterada para ${posObj ? posObj.nome : pos}.`
    });
    return true;
  }

  /* ---------- Ações de Recursos, Frascos, Fragmentos e Descansos ---------- */
  function obterMaxRecurso(tipo) {
    const rec = estado.resumo?.recursos;
    if (!rec) return 0;
    if (tipo === 'pv') return rec.pvMax;
    if (tipo === 'pm') return rec.pmMax;
    return rec.estMax;
  }

  function ajustarRecurso(tipo, delta) {
    if (!estado.maculado) return;
    const max = obterMaxRecurso(tipo);
    salvarEAtualizar((m) => {
      const atual = Number(m.recursosAtuais?.[tipo] ?? max);
      const novo = delta === 'cheio' ? max : Math.max(0, Math.min(max, atual + Number(delta || 0)));
      m.recursosAtuais = { ...m.recursosAtuais, [tipo]: novo };
    });
  }

  function setRecursoExato(tipo, valor) {
    if (!estado.maculado) return;
    const max = obterMaxRecurso(tipo);
    const num = Number(valor);
    if (!Number.isFinite(num)) return;
    salvarEAtualizar((m) => {
      m.recursosAtuais = {
        ...m.recursosAtuais,
        [tipo]: Math.max(0, Math.min(max, Math.floor(num)))
      };
    });
  }

  function usarFrasco(tipo) {
    if (!estado.maculado) return;
    const isVida = tipo === 'vida';
    const chaveAtual = isVida ? 'vidaAtual' : 'focoAtual';
    const atual = Number(estado.maculado.frascos?.[chaveAtual] ?? 0);

    if (atual <= 0) {
      window.NOVA?.toast?.(`Sem cargas de Frasco de ${isVida ? 'Vida' : 'Foco'}.`);
      return;
    }

    const alvo = isVida ? 'pv' : 'pm';
    const max = obterMaxRecurso(alvo);
    const cura = Math.max(isVida ? 15 : 10, Math.round(max * 0.4));

    salvarEAtualizar((m) => {
      m.frascos = { ...m.frascos, [chaveAtual]: atual - 1 };
      const recAtual = Number(m.recursosAtuais?.[alvo] ?? 0);
      m.recursosAtuais = {
        ...m.recursosAtuais,
        [alvo]: Math.min(max, recAtual + cura)
      };
    }, {
      mensagemToast: `Frasco de ${isVida ? 'Vida' : 'Foco'} usado (+${cura} ${alvo.toUpperCase()}).`
    });
  }

  function ajustarFrasco(tipo, delta) {
    if (!estado.maculado) return;
    const chaveAtual = tipo === 'vida' ? 'vidaAtual' : 'focoAtual';
    const chaveMax = tipo === 'vida' ? 'vidaMax' : 'focoMax';

    salvarEAtualizar((m) => {
      const fMax = Math.max(0, Number(m.frascos?.[chaveMax] ?? 0));
      const fAtual = Number(m.frascos?.[chaveAtual] ?? 0);
      m.frascos = {
        ...m.frascos,
        [chaveAtual]: Math.max(0, Math.min(fMax, fAtual + delta))
      };
    });
  }

  function usarFragmentoGraca() {
    if (!estado.maculado || !usaFragmentosGraca(estado.maculado)) return;
    const atual = Number(estado.maculado.fragmentosGraca?.atual ?? 0);
    if (atual <= 0) {
      window.NOVA?.toast?.('Sem Fragmentos de Graça disponíveis (descanse em uma Graça Menor).');
      return;
    }
    salvarEAtualizar((m) => {
      m.fragmentosGraca = {
        ...m.fragmentosGraca,
        atual: Math.max(0, atual - 1)
      };
    }, {
      reRenderAbas: false,
      mensagemToast: 'Fragmento de Graça consumido (−1 turno de Oração ou +1d20 de poder).'
    });
  }

  function ajustarFragmentoGraca(delta) {
    if (!estado.maculado || !usaFragmentosGraca(estado.maculado)) return;
    salvarEAtualizar((m) => {
      const fMax = Math.max(0, Number(m.fragmentosGraca?.max ?? 3));
      const fAtual = Number(m.fragmentosGraca?.atual ?? 0);
      m.fragmentosGraca = {
        ...m.fragmentosGraca,
        atual: Math.max(0, Math.min(fMax, fAtual + delta))
      };
    }, { reRenderAbas: false });
  }

  function fazerDescanso(tipo) {
    if (!estado.maculado) return;

    if (tipo === 'curto') {
      const ok = window.confirm(
        'Realizar Descanso Curto?\nRecupera 50% de PV e PM máximos e 100% de Estamina.'
      );
      if (!ok) return;

      salvarEAtualizar((m) => {
        const res = calcularResumoFicha(m).recursos;
        const eco = window.NOVA_ACOES ? window.NOVA_ACOES.calcularEconomiaTurno(m) : { acoes: 1, acoesBonus: 1, reacoes: 1 };
        const pvNovo = Math.min(res.pvMax, Number(m.recursosAtuais.pv) + Math.ceil(res.pvMax * 0.5));
        const pmNovo = Math.min(res.pmMax, Number(m.recursosAtuais.pm) + Math.ceil(res.pmMax * 0.5));
        m.recursosAtuais = { pv: pvNovo, pm: pmNovo, est: res.estMax };
        m.estadoTurno = {
          posicao: m.posicaoCombate || 'neutra',
          trocouPosicaoNoTurno: false,
          acoesMax: eco.acoes,
          acoesAtuais: eco.acoes,
          bonusMax: eco.acoesBonus,
          bonusAtuais: eco.acoesBonus,
          reacoesMax: eco.reacoes,
          reacoesAtuais: eco.reacoes
        };
      }, { mensagemToast: 'Descanso Curto concluído: recursos parcialmente restaurados.' });
      return;
    }

    const okLongo = window.confirm(
      'Descansar em uma Graça Menor (Descanso Longo)?\nRestaura 100% de PV, PM, Estamina, Frascos e Fragmentos de Graça.'
    );
    if (!okLongo) return;

    salvarEAtualizar((m) => {
      const res = calcularResumoFicha(m).recursos;
      const eco = window.NOVA_ACOES ? window.NOVA_ACOES.calcularEconomiaTurno(m) : { acoes: 1, acoesBonus: 1, reacoes: 1 };
      m.recursosAtuais = { pv: res.pvMax, pm: res.pmMax, est: res.estMax };
      m.frascos = {
        ...m.frascos,
        vidaAtual: Number(m.frascos?.vidaMax ?? 3),
        focoAtual: Number(m.frascos?.focoMax ?? 2)
      };
      if (usaFragmentosGraca(m) && m.fragmentosGraca) {
        m.fragmentosGraca.atual = Number(m.fragmentosGraca.max ?? 3);
      }
      m.posicaoCombate = 'neutra';
      m.estadoTurno = {
        posicao: 'neutra',
        trocouPosicaoNoTurno: false,
        acoesMax: eco.acoes,
        acoesAtuais: eco.acoes,
        bonusMax: eco.acoesBonus,
        bonusAtuais: eco.acoesBonus,
        reacoesMax: eco.reacoes,
        reacoesAtuais: eco.reacoes
      };
    }, { mensagemToast: 'Graça Menor alcançada: PV, PM, EST e cargas restaurados.' });
  }

  /* ---------- Funções de Rolagem ---------- */
  function rolarTesteFicha({ rotulo = 'Teste', bonus = 0, desvantagemBase = false, modoOverride = '' } = {}) {
    if (!window.NOVA_SISTEMA) {
      window.NOVA?.toast?.('Motor de regras não carregado.');
      return null;
    }
    const modo = modoOverride || estado.modoRolagem || 'normal';
    const res = window.NOVA_SISTEMA.rolarTeste({
      rotulo,
      bonus,
      modo,
      desvantagemBase,
      origemId: estado.maculado?.origemId || ''
    });
    registrarRolagem(res);
    let extra = '';
    if (res.critico) extra = ' (Crítico!)';
    else if (res.falhaCritica) extra = ' (Falha Crítica)';
    else if (res.erroCriticoAnulado) extra = ' (1 natural • Erro Crítico anulado!)';
    window.NOVA?.toast?.(`${rotulo}: ${res.total}${extra}`);
    return res;
  }

  function rolarDanoFicha({
    rotulo = 'Dano',
    valorStat = null,
    qtdDados = null,
    faces = 20,
    bonus = 0,
    criticoOverride = null
  } = {}) {
    if (!window.NOVA_SISTEMA) {
      window.NOVA?.toast?.('Motor de regras não carregado.');
      return null;
    }
    const critico = criticoOverride !== null ? Boolean(criticoOverride) : estado.forcarCritico;
    const res = window.NOVA_SISTEMA.rolarDano({
      rotulo,
      valorStat,
      qtdDados,
      faces,
      bonus,
      critico
    });
    if (estado.forcarCritico && criticoOverride === null) {
      estado.forcarCritico = false;
    }
    registrarRolagem(res);
    window.NOVA?.toast?.(`${rotulo}: ${res.total}${res.critico ? ' (Crítico ×2!)' : ''}`);
    return res;
  }

  function rolarIniciativaFicha() {
    if (!window.NOVA_SISTEMA || !estado.maculado) return null;
    const per = estado.maculado.pericias?.iniciativa || {};
    const statsEfetivos = estado.resumo?.stats || estado.maculado.stats;
    const res = window.NOVA_SISTEMA.rolarIniciativa(
      statsEfetivos,
      per.treino || 'destreinado',
      Number(per.outros || 0),
      { origemId: estado.maculado.origemId || '' }
    );
    registrarRolagem(res);
    const extra = res.erroCriticoAnulado ? ' (Erro Crítico anulado!)' : '';
    window.NOVA?.toast?.(`Iniciativa: ${res.total}${extra}`);
    return res;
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
    document.body.style.overflow = '';
  }

  /* ---------- Modal: Subir de Nível com Chroma (v5.1 — Opção A) ---------- */
  function abrirModalSubirNivel() {
    if (!estado.maculado || !window.NOVA_SISTEMA) return;
    const m = estado.maculado;
    const sis = window.NOVA_SISTEMA;
    const nivelAtual = Math.max(1, Number(m.nivel || 1));
    const proximoNivel = nivelAtual + 1;
    const custo = calcularCustoNivelSeguro(nivelAtual);
    const saldoAtual = Math.max(0, Number(m.chroma || 0));
    const saldoPos = saldoAtual - custo;
    const temChroma = saldoAtual >= custo;
    const statsBase = m.stats || {};
    const statsEfetivosAtuais = estado.resumo?.stats || statsBase;
    const detalhesAtuais = estado.resumo?.statsDetalhados || {};

    let statSelecionado = sis.ATRIBUTOS[0].id;

    abrirModal({
      titulo: `Subir de Nível (${nivelAtual} → ${proximoNivel})`,
      montarCorpo: (corpo) => {
        /* 1. Resumo de Chroma */
        const resumoGrid = criarEl('div', 'levelup-resumo');

        const metAtual = criarEl('div', 'levelup-metrica');
        metAtual.appendChild(criarEl('span', 'status-rotulo', 'Seu Chroma'));
        metAtual.appendChild(criarEl('span', 'status-valor', fmtChroma(saldoAtual)));
        resumoGrid.appendChild(metAtual);

        const metCusto = criarEl('div', `levelup-metrica ${temChroma ? 'ok' : 'insuficiente'}`);
        metCusto.appendChild(criarEl('span', 'status-rotulo', `Custo Nív. ${proximoNivel}`));
        metCusto.appendChild(criarEl('span', 'status-valor', fmtChroma(custo)));
        resumoGrid.appendChild(metCusto);

        const metSaldo = criarEl('div', `levelup-metrica ${temChroma ? 'ok' : 'insuficiente'}`);
        metSaldo.appendChild(criarEl('span', 'status-rotulo', temChroma ? 'Restará' : 'Faltam'));
        metSaldo.appendChild(criarEl('span', 'status-valor', fmtChroma(Math.abs(saldoPos))));
        resumoGrid.appendChild(metSaldo);

        corpo.appendChild(resumoGrid);

        if (m.classeId === 'feiticeiro') {
          const pct = sis.calcularBonusChromaFeiticeiro('feiticeiro', statsEfetivosAtuais.ARC);
          corpo.appendChild(
            criarEl(
              'p',
              'texto-suave',
              `Passiva de Feiticeiro: +${pct}% de Chroma bônus em recompensas (+1% a cada 10 ARC).`
            )
          );
        }

        /* 2. Grade de escolha de +1 Atributo */
        corpo.appendChild(criarEl('label', '', 'Escolha +1 ponto de Atributo Base (Curva Chroma Opção A):'));
        const gridStats = criarEl('div', 'levelup-stats-grid');
        const previaBox = criarEl('div', 'levelup-previa');
        const marcosBox = criarEl('div', 'pilha-sm');

        function simularResumo(statId) {
          const clone = {
            ...m,
            nivel: proximoNivel,
            stats: {
              ...statsBase,
              [statId]: Number(statsBase[statId] || 10) + 1
            },
            recursosAtuais: { ...(m.recursosAtuais || {}) }
          };
          return calcularResumoFicha(clone);
        }

        function atualizarPrevia() {
          const attr = sis.ATRIBUTOS_MAPA[statSelecionado];
          const atualRes = estado.resumo;
          const novoRes = simularResumo(statSelecionado);

          const detAntes = atualRes.statsDetalhados?.[statSelecionado] || {
            base: Number(statsBase[statSelecionado] || 10),
            equip: 0,
            mod: 0,
            total: Number(atualRes.stats?.[statSelecionado] ?? statsBase[statSelecionado] ?? 10)
          };
          const detDepois = novoRes.statsDetalhados?.[statSelecionado] || {
            base: detAntes.base + 1,
            equip: detAntes.equip,
            mod: detAntes.mod,
            total: Number(novoRes.stats?.[statSelecionado] ?? detAntes.total + 1)
          };

          const testeAntes = sis.calcularTesteStat(detAntes.total);
          const testeDepois = sis.calcularTesteStat(detDepois.total);
          const danoAntes = sis.calcularEscalaDano(detAntes.total);
          const danoDepois = sis.calcularEscalaDano(detDepois.total);

          previaBox.textContent = '';
          previaBox.appendChild(criarEl('strong', '', `Prévia — ${attr.nome} (${attr.sigla})`));

          function addLinha(rotulo, textoVal) {
            const l = criarEl('div', 'levelup-previa-linha');
            l.appendChild(criarEl('span', 'texto-suave', rotulo));
            l.appendChild(criarEl('strong', '', textoVal));
            previaBox.appendChild(l);
          }

          addLinha('Base', `${detAntes.base} → ${detDepois.base}`);
          if (detAntes.equip !== 0 || detDepois.equip !== 0) {
            const eqFmt = detDepois.equip > 0 ? `+${detDepois.equip}` : String(detDepois.equip);
            addLinha('Equip. / Relíquias / Origem', eqFmt);
          }
          if (detAntes.mod !== 0 || detDepois.mod !== 0) {
            const modFmt = detDepois.mod > 0 ? `+${detDepois.mod}` : String(detDepois.mod);
            addLinha('Modificações Ativas', modFmt);
          }
          if (detAntes.total !== detAntes.base || detDepois.total !== detDepois.base) {
            addLinha('Total Efetivo', `${detAntes.total} → ${detDepois.total}`);
          }

          const dPv = novoRes.recursos.pvMax - atualRes.recursos.pvMax;
          const dPm = novoRes.recursos.pmMax - atualRes.recursos.pmMax;
          const dEst = novoRes.recursos.estMax - atualRes.recursos.estMax;
          const dDef = novoRes.recursos.defesa - atualRes.recursos.defesa;
          const dCarga = novoRes.recursos.cargaMax - atualRes.recursos.cargaMax;

          if (dPv !== 0) addLinha('Vida Máxima (PV)', `${atualRes.recursos.pvMax} → ${novoRes.recursos.pvMax} (+${dPv})`);
          if (dPm !== 0) addLinha('Mana / Foco (PM)', `${atualRes.recursos.pmMax} → ${novoRes.recursos.pmMax} (+${dPm})`);
          if (dEst !== 0) addLinha('Estamina (EST)', `${atualRes.recursos.estMax} → ${novoRes.recursos.estMax} (+${dEst})`);
          if (dCarga !== 0) addLinha('Capacidade de Carga', `${atualRes.recursos.cargaMax} → ${novoRes.recursos.cargaMax} (+${dCarga})`);
          if (dDef !== 0) addLinha('Defesa', `${atualRes.recursos.defesa} → ${novoRes.recursos.defesa} (+${dDef})`);

          if (testeAntes.formula !== testeDepois.formula) {
            addLinha('Teste (1d20)', `${testeAntes.formula} → ${testeDepois.formula}`);
          }
          if (danoAntes.formula !== danoDepois.formula) {
            addLinha('Escala de Dano / Cura', `${danoAntes.formula} → ${danoDepois.formula}`);
          }
          if (m.classeId === 'feiticeiro' && statSelecionado === 'ARC') {
            const pAntes = sis.calcularBonusChromaFeiticeiro('feiticeiro', detAntes.total);
            const pDepois = sis.calcularBonusChromaFeiticeiro('feiticeiro', detDepois.total);
            if (pDepois > pAntes) {
              addLinha('Bônus de Chroma (Feiticeiro)', `+${pAntes}% → +${pDepois}%`);
            }
          }
          if (dPv === 0 && dPm === 0 && dEst === 0 && dDef === 0 && testeAntes.formula === testeDepois.formula && danoAntes.formula === danoDepois.formula) {
            addLinha('Efeito', `Aproxima ${attr.sigla} do próximo degrau de bônus/dano.`);
          }
        }

        function renderBotoesStats() {
          gridStats.textContent = '';
          sis.ATRIBUTOS.forEach((attr) => {
            const baseVal = Number(statsBase[attr.id] || 10);
            const det = detalhesAtuais[attr.id];
            const efVal = Number(det?.total ?? statsEfetivosAtuais[attr.id] ?? baseVal);
            const btn = criarEl(
              'button',
              `levelup-stat-opcao${statSelecionado === attr.id ? ' selecionado' : ''}`
            );
            btn.type = 'button';

            const topo = criarEl('div', 'levelup-stat-topo');
            topo.appendChild(criarEl('span', 'levelup-stat-sigla', attr.sigla));
            topo.appendChild(criarEl('span', 'levelup-stat-val', `${baseVal} → ${baseVal + 1}`));
            btn.appendChild(topo);

            const subTxt = efVal !== baseVal
              ? `${attr.nome} (tot. ${efVal})`
              : attr.nome;
            btn.appendChild(criarEl('span', 'levelup-stat-sub', subTxt));

            btn.addEventListener('click', () => {
              statSelecionado = attr.id;
              renderBotoesStats();
              atualizarPrevia();
            });
            gridStats.appendChild(btn);
          });
        }

        renderBotoesStats();
        atualizarPrevia();
        corpo.appendChild(gridStats);
        corpo.appendChild(previaBox);

        /* 3. Marcos desbloqueados no próximo nível */
        const marcos = sis.obterMarcosNivel ? sis.obterMarcosNivel(proximoNivel, m) : [];
        if (marcos.length > 0) {
          const boxM = criarEl('div', 'levelup-marcos');
          boxM.appendChild(criarEl('strong', '', `Desbloqueios no Nível ${proximoNivel}:`));
          marcos.forEach((mc) => {
            const item = criarEl('div', 'levelup-marco-item');
            item.appendChild(criarEl('strong', '', `${mc.fonte}: `));
            item.appendChild(document.createTextNode(mc.texto));
            boxM.appendChild(item);
          });
          marcosBox.appendChild(boxM);
          corpo.appendChild(marcosBox);
        }

        /* 4. Botão de confirmação */
        const btnConfirmar = criarEl(
          'button',
          'btn btn-dourado btn-bloco',
          temChroma
            ? `Confirmar Nível ${proximoNivel} (−${fmtChroma(custo)} Chroma)`
            : `Chroma insuficiente (faltam ${fmtChroma(custo - saldoAtual)})`
        );
        btnConfirmar.type = 'button';
        btnConfirmar.disabled = !temChroma;

        btnConfirmar.addEventListener('click', () => {
          if (!temChroma) return;
          const antesRec = { ...estado.resumo.recursos };

          salvarEAtualizar((mac) => {
            mac.chroma = Math.max(0, Number(mac.chroma || 0) - custo);
            mac.nivel = proximoNivel;
            mac.stats = {
              ...(mac.stats || {}),
              [statSelecionado]: Number(mac.stats?.[statSelecionado] || 10) + 1
            };
            const depoisRec = calcularResumoFicha(mac).recursos;
            const ganhoPv = Math.max(0, depoisRec.pvMax - antesRec.pvMax);
            const ganhoPm = Math.max(0, depoisRec.pmMax - antesRec.pmMax);
            const ganhoEst = Math.max(0, depoisRec.estMax - antesRec.estMax);
            mac.recursosAtuais = {
              pv: Math.min(depoisRec.pvMax, Number(mac.recursosAtuais?.pv ?? 0) + ganhoPv),
              pm: Math.min(depoisRec.pmMax, Number(mac.recursosAtuais?.pm ?? 0) + ganhoPm),
              est: Math.min(depoisRec.estMax, Number(mac.recursosAtuais?.est ?? 0) + ganhoEst)
            };
          }, {
            mensagemToast: `Nível ${proximoNivel} alcançado! +1 em ${sis.ATRIBUTOS_MAPA[statSelecionado].nome}.`
          });

          fecharModal();

          /* Se acabou de liberar a Especialização, abre o seletor automaticamente */
          if (especializacaoDisponivel(estado.maculado)) {
            setTimeout(() => abrirModalEspecializacao(), 180);
          }
        });

        corpo.appendChild(btnConfirmar);
      }
    });
  }

  /* ---------- Modal: Especialização de Classe (Nív. 10 / 15) ---------- */
  function abrirModalEspecializacao() {
    if (!estado.maculado || !window.NOVA_SISTEMA) return;
    const m = estado.maculado;
    const grupoBruto = window.NOVA_SISTEMA.obterEspecializacoesClasse?.(m.classeId);

    if (!grupoBruto) {
      window.NOVA?.toast?.('Esta classe não possui árvore de Especialização separada.');
      return;
    }

    const nivelRequerido = obterNivelEspecializacaoSeguro(m.classeId, grupoBruto);
    const grupo = { ...grupoBruto, nivelRequerido };

    const escolhida = m.especializacaoId
      ? window.NOVA_SISTEMA.obterEspecializacaoPorId?.(m.classeId, m.especializacaoId)
      : null;

    abrirModal({
      titulo: escolhida
        ? `Especialização: ${escolhida.nome}`
        : `Escolher Especialização (Nív. ${grupo.nivelRequerido})`,
      montarCorpo: (corpo) => {
        if (escolhida) {
          const card = criarEl('div', 'espec-card selecionada');
          const topo = criarEl('div', 'espec-topo');
          topo.appendChild(criarEl('span', 'espec-nome', escolhida.nome));
          topo.appendChild(criarEl('span', 'selo selo-dourado', escolhida.eixo));
          card.appendChild(topo);
          card.appendChild(criarEl('div', 'pilula-bonus', `Bônus aplicados: ${escolhida.bonusResumo}`));
          card.appendChild(criarEl('strong', '', escolhida.passivaNome));
          card.appendChild(criarEl('p', 'espec-passiva', escolhida.passivaDescricao));
          corpo.appendChild(card);
          corpo.appendChild(
            criarEl('p', 'texto-suave', 'Especialização permanente ativa na sua ficha.')
          );
          return;
        }

        const nivelAtual = Number(m.nivel || 1);
        if (nivelAtual < grupo.nivelRequerido) {
          corpo.appendChild(
            criarEl(
              'p',
              'texto-suave',
              `Especializações de ${resolverNomeClasse(m)} desbloqueiam no Nível ${grupo.nivelRequerido} (você está no Nível ${nivelAtual}).`
            )
          );
        } else {
          corpo.appendChild(
            criarEl(
              'p',
              'texto-suave',
              `Escolha sua Especialização definitiva de ${resolverNomeClasse(m)}. Os bônus de atributo e a passiva serão aplicados automaticamente.`
            )
          );
        }

        const lista = criarEl('div', 'espec-lista');
        (grupo.opcoes || []).forEach((op) => {
          const card = criarEl('div', 'espec-card');
          const topo = criarEl('div', 'espec-topo');
          topo.appendChild(criarEl('span', 'espec-nome', op.nome));
          topo.appendChild(criarEl('span', 'selo selo-dourado', op.eixo));
          card.appendChild(topo);

          const bonusLinha = criarEl('div', 'inv-bonus-lista');
          bonusLinha.appendChild(criarEl('span', 'pilula-bonus', op.bonusResumo));
          card.appendChild(bonusLinha);

          card.appendChild(
            criarEl('p', 'espec-passiva', `${op.passivaNome}: ${op.passivaDescricao}`)
          );

          if (nivelAtual >= grupo.nivelRequerido) {
            const btn = criarEl('button', 'btn btn-dourado btn-compacto', `Escolher ${op.nome}`);
            btn.type = 'button';
            btn.addEventListener('click', () => {
              const ok = window.confirm(
                `Confirmar a Especialização "${op.nome}"?\n\nBônus: ${op.bonusResumo}\nPassiva: ${op.passivaDescricao}\n\nEsta escolha é permanente.`
              );
              if (!ok) return;

              const antesRec = { ...estado.resumo.recursos };

              salvarEAtualizar((mac) => {
                mac.especializacaoId = op.id;
                mac.especializacaoNome = op.nome;
                mac.especializacaoNivel = grupo.nivelRequerido;

                if (!mac.especializacaoAplicada && op.bonusStats) {
                  const novosStats = { ...(mac.stats || {}) };
                  Object.entries(op.bonusStats).forEach(([k, val]) => {
                    novosStats[k] = Number(novosStats[k] || 10) + Number(val || 0);
                  });
                  mac.stats = novosStats;
                  mac.especializacaoAplicada = true;
                }

                if (op.usaFragmentosGraca && !mac.fragmentosGraca) {
                  mac.fragmentosGraca = { atual: 3, max: 3 };
                }

                /* Registra a passiva da Especialização na aba Habilidades */
                const habs = Array.isArray(mac.habilidades) ? mac.habilidades : [];
                const idHab = `esp_${op.id}`;
                if (!habs.some((h) => h.id === idHab)) {
                  habs.unshift({
                    id: idHab,
                    nome: `${op.passivaNome} (${op.nome})`,
                    fonte: 'especializacao',
                    tipo: op.passivaTipo || 'passiva',
                    custo: op.passivaCusto || 'Passiva',
                    descricao: op.passivaDescricao
                  });
                  mac.habilidades = habs;
                }

                const depoisRec = calcularResumoFicha(mac).recursos;
                const ganhoPv = Math.max(0, depoisRec.pvMax - antesRec.pvMax);
                const ganhoPm = Math.max(0, depoisRec.pmMax - antesRec.pmMax);
                const ganhoEst = Math.max(0, depoisRec.estMax - antesRec.estMax);
                mac.recursosAtuais = {
                  pv: Math.min(depoisRec.pvMax, Number(mac.recursosAtuais?.pv ?? 0) + ganhoPv),
                  pm: Math.min(depoisRec.pmMax, Number(mac.recursosAtuais?.pm ?? 0) + ganhoPm),
                  est: Math.min(depoisRec.estMax, Number(mac.recursosAtuais?.est ?? 0) + ganhoEst)
                };
              }, {
                mensagemToast: `Especialização "${op.nome}" aplicada à ficha!`
              });

              fecharModal();
            });
            card.appendChild(btn);
          }

          lista.appendChild(card);
        });

        corpo.appendChild(lista);
      }
    });
  }

  /* ---------- Modais do Núcleo ---------- */
  function abrirModalRetrato() {
    if (!estado.maculado) return;
    let urlTemp = estado.maculado.retrato || '';
    let bordaTemp = estado.maculado.tokenBorda || '#c9a255';

    abrirModal({
      titulo: 'Retrato e Token',
      montarCorpo: (corpo) => {
        const previewWrap = criarEl('div', 'linha');
        previewWrap.style.justifyContent = 'center';

        const preview = criarEl('div', 'ficha-retrato-btn');
        preview.style.cursor = 'default';
        preview.style.width = '92px';
        preview.style.height = '92px';

        function atualizarPreview() {
          preview.textContent = '';
          preview.style.borderColor = bordaTemp;
          if (urlTemp) {
            const img = document.createElement('img');
            img.src = urlTemp;
            img.alt = estado.maculado.nome;
            img.addEventListener('error', () => {
              preview.textContent = (estado.maculado.nome || 'M').charAt(0).toUpperCase();
            }, { once: true });
            preview.appendChild(img);
          } else {
            preview.textContent = (estado.maculado.nome || 'M').charAt(0).toUpperCase();
          }
        }
        atualizarPreview();
        previewWrap.appendChild(preview);
        corpo.appendChild(previewWrap);

        const inputFile = criarEl('input', 'oculto');
        inputFile.type = 'file';
        inputFile.accept = 'image/*';

        const btnGaleria = criarEl('button', 'btn btn-contorno btn-bloco', 'Escolher Foto da Galeria');
        btnGaleria.type = 'button';
        btnGaleria.addEventListener('click', () => inputFile.click());

        const inputUrl = document.createElement('input');
        inputUrl.type = 'url';
        inputUrl.placeholder = 'Ou cole o link direto da imagem';
        inputUrl.value = urlTemp.startsWith('data:') ? '' : urlTemp;
        inputUrl.addEventListener('change', () => {
          urlTemp = inputUrl.value.trim();
          atualizarPreview();
        });

        inputFile.addEventListener('change', async () => {
          const arquivo = inputFile.files?.[0];
          if (!arquivo) return;
          btnGaleria.disabled = true;
          btnGaleria.textContent = 'Otimizando imagem...';
          try {
            urlTemp = await window.NOVA_MACULADOS.comprimirImagemArquivo(arquivo, 320, 0.78);
            inputUrl.value = '';
            atualizarPreview();
          } catch (erro) {
            window.NOVA?.toast?.(erro.message || 'Falha ao carregar imagem.');
          } finally {
            btnGaleria.disabled = false;
            btnGaleria.textContent = 'Escolher Foto da Galeria';
            inputFile.value = '';
          }
        });

        corpo.appendChild(inputFile);
        corpo.appendChild(btnGaleria);
        corpo.appendChild(inputUrl);

        const grpCor = criarEl('div', 'pilha-sm');
        grpCor.appendChild(criarEl('label', '', 'Borda do Token (Tabuleiro)'));
        const chipsCor = criarEl('div', 'modo-chips');
        CORES_BORDA_TOKEN.forEach((c) => {
          const b = criarEl('button', `modo-chip${bordaTemp === c.hex ? ' ativo' : ''}`, c.nome);
          b.type = 'button';
          b.style.borderColor = c.hex;
          b.addEventListener('click', () => {
            bordaTemp = c.hex;
            atualizarPreview();
          });
          chipsCor.appendChild(b);
        });
        grpCor.appendChild(chipsCor);
        corpo.appendChild(grpCor);

        const rodape = criarEl('div', 'linha');
        const btnLimpar = criarEl('button', 'btn btn-fantasma', 'Remover Foto');
        btnLimpar.type = 'button';
        btnLimpar.addEventListener('click', () => {
          urlTemp = '';
          inputUrl.value = '';
          atualizarPreview();
        });

        const btnSalvar = criarEl('button', 'btn btn-dourado', 'Salvar');
        btnSalvar.type = 'button';
        btnSalvar.style.flex = '1';
        btnSalvar.addEventListener('click', () => {
          salvarEAtualizar((m) => {
            m.retrato = urlTemp;
            m.tokenImagem = urlTemp;
            m.tokenBorda = bordaTemp;
          }, { reRenderAbas: false, mensagemToast: 'Retrato e token atualizados.' });
          fecharModal();
        });

        rodape.appendChild(btnLimpar);
        rodape.appendChild(btnSalvar);
        corpo.appendChild(rodape);
      }
    });
  }

  function abrirModalEditarIdentidade() {
    if (!estado.maculado) return;
    const m = estado.maculado;

    abrirModal({
      titulo: 'Editar Ficha e Recursos',
      montarCorpo: (corpo) => {
        corpo.appendChild(
          criarEl(
            'p',
            'texto-suave',
            'Os 8 Atributos e o Nível são bloqueados para edição manual na ficha do jogador. Evolua usando Chroma em "Subir de Nível", equipe itens/modificações ou peça ajuste ao Mestre na Campanha.'
          )
        );

        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.value = m.nome || '';

        const inpJogador = document.createElement('input');
        inpJogador.type = 'text';
        inpJogador.value = m.jogador || '';

        const inpNivel = document.createElement('input');
        inpNivel.type = 'text';
        inpNivel.value = `Nív. ${m.nivel || 1} (Bloqueado)`;
        inpNivel.readOnly = true;
        inpNivel.disabled = true;

        const inpDefOutros = document.createElement('input');
        inpDefOutros.type = 'number';
        inpDefOutros.value = String(m.defesaOutros || 0);

        const inpFrascoVidaMax = document.createElement('input');
        inpFrascoVidaMax.type = 'number';
        inpFrascoVidaMax.min = '0';
        inpFrascoVidaMax.value = String(m.frascos?.vidaMax ?? 3);

        const inpFrascoFocoMax = document.createElement('input');
        inpFrascoFocoMax.type = 'number';
        inpFrascoFocoMax.min = '0';
        inpFrascoFocoMax.value = String(m.frascos?.focoMax ?? 2);

        const inpFragMax = document.createElement('input');
        inpFragMax.type = 'number';
        inpFragMax.min = '0';
        inpFragMax.value = String(m.fragmentosGraca?.max ?? 3);

        const inpAcoesExtras = document.createElement('input');
        inpAcoesExtras.type = 'number';
        inpAcoesExtras.min = '0';
        inpAcoesExtras.value = String(m.acoesExtras || 0);

        const inpBonusExtras = document.createElement('input');
        inpBonusExtras.type = 'number';
        inpBonusExtras.min = '0';
        inpBonusExtras.value = String(m.acoesBonusExtras || 0);

        const inpReacoesExtras = document.createElement('input');
        inpReacoesExtras.type = 'number';
        inpReacoesExtras.min = '0';
        inpReacoesExtras.value = String(m.reacoesExtras || 0);

        const selTemp = document.createElement('select');
        (window.NOVA_TEMPORADAS?.listar?.() || []).forEach((t) => {
          const opt = document.createElement('option');
          opt.value = t.id;
          opt.textContent = `${t.numeroRomano} • ${t.nome}`;
          if (m.temporadaId === t.id) opt.selected = true;
          selTemp.appendChild(opt);
        });

        const txtObj = document.createElement('textarea');
        txtObj.rows = 3;
        txtObj.value = m.objetivo || '';

        function campo(rotulo, input) {
          const g = criarEl('div', 'pilha-sm');
          g.appendChild(criarEl('label', '', rotulo));
          g.appendChild(input);
          return g;
        }

        corpo.appendChild(campo('Nome do Maculado', inpNome));

        const g1 = criarEl('div', 'modal-grid-2');
        g1.appendChild(campo('Jogador', inpJogador));
        g1.appendChild(campo('Nível (Chroma / Mestre)', inpNivel));
        corpo.appendChild(g1);

        const g2 = criarEl('div', 'modal-grid-2');
        g2.appendChild(campo('Temporada', selTemp));
        g2.appendChild(campo('Defesa (Outros)', inpDefOutros));
        corpo.appendChild(g2);

        const g3 = criarEl('div', 'modal-grid-2');
        g3.appendChild(campo('Frascos Vida (Máx.)', inpFrascoVidaMax));
        g3.appendChild(campo('Frascos Foco (Máx.)', inpFrascoFocoMax));
        corpo.appendChild(g3);

        if (usaFragmentosGraca(m)) {
          corpo.appendChild(campo('Fragmentos de Graça (Máx.)', inpFragMax));
        }

        const g4 = criarEl('div', 'modal-grid-3');
        g4.appendChild(campo('+ Ações', inpAcoesExtras));
        g4.appendChild(campo('+ A. Bônus', inpBonusExtras));
        g4.appendChild(campo('+ Reações', inpReacoesExtras));
        corpo.appendChild(g4);

        corpo.appendChild(campo('Objetivo', txtObj));

        const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Salvar Alterações');
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          salvarEAtualizar((mac) => {
            mac.nome = inpNome.value.trim() || mac.nome;
            mac.jogador = inpJogador.value.trim();
            mac.temporadaId = selTemp.value || mac.temporadaId;
            mac.defesaOutros = Number(inpDefOutros.value) || 0;
            mac.acoesExtras = Math.max(0, Math.floor(Number(inpAcoesExtras.value) || 0));
            mac.acoesBonusExtras = Math.max(0, Math.floor(Number(inpBonusExtras.value) || 0));
            mac.reacoesExtras = Math.max(0, Math.floor(Number(inpReacoesExtras.value) || 0));
            mac.objetivo = txtObj.value.trim();
            const vMax = Math.max(0, Math.floor(Number(inpFrascoVidaMax.value) || 0));
            const fMax = Math.max(0, Math.floor(Number(inpFrascoFocoMax.value) || 0));
            mac.frascos = {
              vidaMax: vMax,
              vidaAtual: Math.min(vMax, Number(mac.frascos?.vidaAtual ?? vMax)),
              focoMax: fMax,
              focoAtual: Math.min(fMax, Number(mac.frascos?.focoAtual ?? fMax))
            };
            if (usaFragmentosGraca(mac)) {
              const fgMax = Math.max(0, Math.floor(Number(inpFragMax.value) || 0));
              mac.fragmentosGraca = {
                max: fgMax,
                atual: Math.min(fgMax, Number(mac.fragmentosGraca?.atual ?? fgMax))
              };
            }
          }, { mensagemToast: 'Dados da ficha atualizados.' });
          fecharModal();
        });
        corpo.appendChild(btnSalvar);
      }
    });
  }

  function abrirModalCondicao() {
    if (!estado.maculado) return;

    abrirModal({
      titulo: 'Adicionar Condição',
      montarCorpo: (corpo) => {
        corpo.appendChild(criarEl('p', 'texto-suave', 'Toque em uma condição rápida ou digite uma personalizada.'));

        const chips = criarEl('div', 'modo-chips');
        CONDICOES_SUGERIDAS.forEach((nome) => {
          const jaTem = (estado.maculado.condicoes || []).includes(nome);
          const b = criarEl('button', `modo-chip${jaTem ? ' ativo' : ''}`, nome);
          b.type = 'button';
          b.addEventListener('click', () => {
            salvarEAtualizar((m) => {
              const set = new Set(m.condicoes || []);
              if (set.has(nome)) set.delete(nome);
              else set.add(nome);
              m.condicoes = Array.from(set);
            }, { reRenderAbas: false });
            fecharModal();
          });
          chips.appendChild(b);
        });
        corpo.appendChild(chips);

        const linhaCustom = criarEl('div', 'linha');
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.placeholder = 'Ex.: Maldição Antiga';
        inp.style.flex = '1';

        const btnAdd = criarEl('button', 'btn btn-dourado', 'Adicionar');
        btnAdd.type = 'button';
        btnAdd.addEventListener('click', () => {
          const val = inp.value.trim();
          if (!val) return;
          salvarEAtualizar((m) => {
            const lista = Array.isArray(m.condicoes) ? m.condicoes : [];
            if (!lista.includes(val)) lista.push(val);
            m.condicoes = lista;
          }, { reRenderAbas: false, mensagemToast: `Condição "${val}" aplicada.` });
          fecharModal();
        });

        linhaCustom.appendChild(inp);
        linhaCustom.appendChild(btnAdd);
        corpo.appendChild(linhaCustom);
      }
    });
  }

  function abrirModalHistorico() {
    abrirModal({
      titulo: 'Histórico de Rolagens',
      montarCorpo: (corpo) => {
        if (estado.historicoRolagens.length === 0) {
          corpo.appendChild(criarEl('div', 'estado-vazio', 'Nenhuma rolagem registrada nesta ficha ainda.'));
          return;
        }

        const lista = criarEl('div', 'historico-lista');
        estado.historicoRolagens.forEach((r) => {
          const row = criarEl('div', 'historico-item');
          const esq = criarEl('div', '');
          esq.appendChild(criarEl('div', '', `${r.rotulo} (${r.em || '--:--'})`));
          const notaAnulado = r.erroCriticoAnulado ? ' • Erro Crítico anulado' : '';
          const det = `${r.formula || ''} • Dados: [${(r.dados || []).join(', ')}]${notaAnulado}`;
          esq.appendChild(criarEl('div', 'texto-suave', det));
          row.appendChild(esq);
          row.appendChild(criarEl('strong', '', String(r.total)));
          lista.appendChild(row);
        });
        corpo.appendChild(lista);

        const btnLimpar = criarEl('button', 'btn btn-perigo btn-bloco', 'Limpar Histórico');
        btnLimpar.type = 'button';
        btnLimpar.addEventListener('click', () => {
          estado.historicoRolagens = [];
          estado.ultimaRolagem = null;
          salvarHistorico(estado.maculado.id, []);
          renderizarBarraRolagem();
          fecharModal();
          window.NOVA?.toast?.('Histórico de rolagens limpo.');
        });
        corpo.appendChild(btnLimpar);
      }
    });
  }

  function abrirModalBackup() {
    if (!estado.maculado) return;
    const json = JSON.stringify(estado.maculado, null, 2);

    abrirModal({
      titulo: 'Backup da Ficha (JSON)',
      montarCorpo: (corpo) => {
        corpo.appendChild(
          criarEl('p', 'texto-suave', 'Baixe ou copie este backup para guardar sua ficha com segurança.')
        );

        const area = document.createElement('textarea');
        area.rows = 8;
        area.readOnly = true;
        area.value = json;
        corpo.appendChild(area);

        const acoes = criarEl('div', 'linha');
        const btnCopiar = criarEl('button', 'btn btn-contorno', 'Copiar JSON');
        btnCopiar.type = 'button';
        btnCopiar.style.flex = '1';
        btnCopiar.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(json);
            window.NOVA?.toast?.('JSON copiado para a área de transferência.');
          } catch (e) {
            area.select();
            window.NOVA?.toast?.('Selecione e copie o texto acima manualmente.');
          }
        });

        const btnBaixar = criarEl('button', 'btn btn-dourado', 'Baixar .json');
        btnBaixar.type = 'button';
        btnBaixar.style.flex = '1';
        btnBaixar.addEventListener('click', () => {
          const slug = (estado.maculado.nome || 'maculado')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '');
          const blob = new Blob([json], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `ficha-${slug || 'maculado'}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
        });

        acoes.appendChild(btnCopiar);
        acoes.appendChild(btnBaixar);
        corpo.appendChild(acoes);
      }
    });
  }

  /* ---------- Renderização: Cabeçalho / Herói ---------- */
  function renderizarHeroi() {
    if (!els.heroi || !estado.maculado || !estado.resumo) return;
    const m = estado.maculado;
    const sis = window.NOVA_SISTEMA;
    const temp = window.NOVA_TEMPORADAS?.obterPorId?.(m.temporadaId);
    const eco = estado.resumo.economiaTurno;
    const pos = estado.resumo.posicao;
    const tracoPigmeu = m.pigmeuTracoId
      ? window.NOVA_ORIGENS?.obterTracoPigmeu?.(m.pigmeuTracoId)
      : null;
    const espGrupoBruto = sis?.obterEspecializacoesClasse?.(m.classeId);
    const espGrupo = espGrupoBruto
      ? { ...espGrupoBruto, nivelRequerido: obterNivelEspecializacaoSeguro(m.classeId, espGrupoBruto) }
      : null;
    const espDisp = especializacaoDisponivel(m);
    const conjInfo = sis?.obterInfoConjuracao?.(m.classeId, m.nivel, estado.resumo.stats);
    const custoProx = calcularCustoNivelSeguro(m.nivel);
    const podeEvoluir = Number(m.chroma || 0) >= custoProx;

    els.heroi.textContent = '';

    const topo = criarEl('div', 'ficha-heroi-topo');

    const btnFoto = criarEl('button', 'ficha-retrato-btn');
    btnFoto.type = 'button';
    btnFoto.title = 'Alterar retrato e borda do token';
    btnFoto.style.borderColor = m.tokenBorda || '#c9a255';
    if (m.retrato) {
      const img = document.createElement('img');
      img.src = m.retrato;
      img.alt = m.nome;
      img.addEventListener('error', () => {
        btnFoto.textContent = (m.nome || 'M').charAt(0).toUpperCase();
      }, { once: true });
      btnFoto.appendChild(img);
    } else {
      btnFoto.textContent = (m.nome || 'M').charAt(0).toUpperCase();
    }
    btnFoto.addEventListener('click', abrirModalRetrato);

    const ident = criarEl('div', 'ficha-identidade');
    ident.appendChild(criarEl('h1', 'ficha-nome', m.nome));

    const classeExib = m.especializacaoNome
      ? `${resolverNomeClasse(m)} (${m.especializacaoNome})`
      : resolverNomeClasse(m);
    ident.appendChild(
      criarEl('div', 'ficha-subtitulo', `${classeExib} • ${resolverNomeOrigem(m)}`)
    );

    const selos = criarEl('div', 'ficha-selos');
    selos.appendChild(criarEl('span', 'selo selo-dourado', `Nív. ${m.nivel || 1}`));
    selos.appendChild(criarEl('span', 'selo selo-dourado', `${eco.acoes}A • ${eco.acoesBonus}B • ${eco.reacoes}R`));
    selos.appendChild(criarEl('span', 'selo', `Posição: ${pos ? pos.nome : 'Neutra'}`));
    if (m.especializacaoNome) {
      selos.appendChild(criarEl('span', 'selo selo-dourado', `Esp.: ${m.especializacaoNome}`));
    } else if (espDisp) {
      selos.appendChild(criarEl('span', 'selo selo-alerta-dourado', `Especialização Nív. ${espDisp.nivelRequerido}!`));
    }
    if (conjInfo) {
      selos.appendChild(criarEl('span', 'selo', `${conjInfo.tipo}: ${conjInfo.limiteTexto}`));
      if (conjInfo.bonusChromaPct > 0) {
        selos.appendChild(criarEl('span', 'selo selo-dourado', `+${conjInfo.bonusChromaPct}% Chroma`));
      }
    }
    if (temp) selos.appendChild(criarEl('span', 'selo', `Temp. ${temp.numeroRomano}`));
    if (m.linhagemElemental) selos.appendChild(criarEl('span', 'selo', `Linhagem: ${m.linhagemElemental}`));
    if (m.origemId === 'elfo') selos.appendChild(criarEl('span', 'selo', `Graça Nív. ${m.elfoGracaNivel || 1}`));
    if (tracoPigmeu) selos.appendChild(criarEl('span', 'selo', `Traço: ${tracoPigmeu.nome}`));
    if (m.origemId === 'pigmeu') selos.appendChild(criarEl('span', 'selo', '0% Erro Crítico'));
    if (m.jogador) selos.appendChild(criarEl('span', 'selo', m.jogador));
    ident.appendChild(selos);

    topo.appendChild(btnFoto);
    topo.appendChild(ident);
    els.heroi.appendChild(topo);

    if (m.objetivo) {
      els.heroi.appendChild(criarEl('p', 'ficha-objetivo', `“${m.objetivo}”`));
    }

    const acoes = criarEl('div', 'linha');
    const btnInic = criarEl('button', 'btn btn-dourado btn-compacto', 'Rolar Iniciativa');
    btnInic.type = 'button';
    btnInic.addEventListener('click', rolarIniciativaFicha);

    const btnSubir = criarEl(
      'button',
      `btn ${podeEvoluir ? 'btn-dourado' : 'btn-contorno'} btn-compacto`,
      podeEvoluir ? 'Subir de Nível ★' : `Subir Nível (${fmtChroma(custoProx)})`
    );
    btnSubir.type = 'button';
    btnSubir.addEventListener('click', abrirModalSubirNivel);

    acoes.appendChild(btnInic);
    acoes.appendChild(btnSubir);

    if (espGrupo) {
      const btnEsp = criarEl(
        'button',
        `btn ${espDisp ? 'btn-dourado' : 'btn-fantasma'} btn-compacto`,
        m.especializacaoNome
          ? `Esp.: ${m.especializacaoNome}`
          : (espDisp ? 'Escolher Especialização ★' : `Esp. (Nív. ${espGrupo.nivelRequerido})`)
      );
      btnEsp.type = 'button';
      btnEsp.addEventListener('click', abrirModalEspecializacao);
      acoes.appendChild(btnEsp);
    }

    const btnFotoTxt = criarEl('button', 'btn btn-contorno btn-compacto', 'Foto / Token');
    btnFotoTxt.type = 'button';
    btnFotoTxt.addEventListener('click', abrirModalRetrato);

    const btnEditar = criarEl('button', 'btn btn-fantasma btn-compacto', 'Editar Ficha');
    btnEditar.type = 'button';
    btnEditar.addEventListener('click', abrirModalEditarIdentidade);

    acoes.appendChild(btnFotoTxt);
    acoes.appendChild(btnEditar);
    els.heroi.appendChild(acoes);
  }

  /* ---------- Renderização: Barras PV/PM/EST + Status + Frascos + Fragmentos + Condições ---------- */
  function criarCardBarra({ tipo, rotulo, classe, atual, max, bonusEquip }) {
    const card = criarEl('div', `ficha-barra-card ${classe}`);

    const cab = criarEl('div', 'ficha-barra-cab');
    cab.appendChild(criarEl('span', 'ficha-barra-rotulo', rotulo));

    const valWrap = criarEl('div', 'ficha-barra-valor-wrap');
    valWrap.appendChild(criarEl('span', 'ficha-barra-numeros', `${atual} / ${max}`));
    if (bonusEquip) {
      valWrap.appendChild(
        criarEl('span', 'ficha-barra-bonus', `(${bonusEquip > 0 ? `+${bonusEquip}` : bonusEquip} bônus)`)
      );
    }
    cab.appendChild(valWrap);
    card.appendChild(cab);

    const trilho = criarEl('div', 'barra-trilho');
    const preench = criarEl('div', 'barra-preenchimento');
    preench.style.width = `${percentual(atual, max)}%`;
    trilho.appendChild(preench);
    card.appendChild(trilho);

    const ctrls = criarEl('div', 'ficha-barra-controles');
    [-10, -5, -1].forEach((n) => {
      const b = criarEl('button', 'btn-recurso', String(n));
      b.type = 'button';
      b.addEventListener('click', () => ajustarRecurso(tipo, n));
      ctrls.appendChild(b);
    });

    const inp = criarEl('input', 'input-recurso-atual');
    inp.type = 'number';
    inp.min = '0';
    inp.max = String(max);
    inp.value = String(atual);
    inp.setAttribute('aria-label', `${rotulo} atual`);
    inp.addEventListener('change', () => setRecursoExato(tipo, inp.value));
    ctrls.appendChild(inp);

    [1, 5, 10].forEach((n) => {
      const b = criarEl('button', 'btn-recurso', `+${n}`);
      b.type = 'button';
      b.addEventListener('click', () => ajustarRecurso(tipo, n));
      ctrls.appendChild(b);
    });

    const btnCheio = criarEl('button', 'btn-recurso cheio', 'Cheio');
    btnCheio.type = 'button';
    btnCheio.addEventListener('click', () => ajustarRecurso(tipo, 'cheio'));
    ctrls.appendChild(btnCheio);

    card.appendChild(ctrls);
    return card;
  }

  function renderizarRecursos() {
    if (!els.recursos || !estado.maculado || !estado.resumo) return;
    const m = estado.maculado;
    const { recursos, extras, posicao, posicaoMods, pvAtual, pmAtual, estAtual, pesoAtual } = estado.resumo;

    els.recursos.textContent = '';

    /* 1. Barras PV / PM / EST */
    const barras = criarEl('div', 'ficha-barras-wrap');
    barras.appendChild(criarCardBarra({
      tipo: 'pv',
      rotulo: 'Vida (PV)',
      classe: 'barra-pv',
      atual: pvAtual,
      max: recursos.pvMax,
      bonusEquip: extras.pv
    }));
    barras.appendChild(criarCardBarra({
      tipo: 'pm',
      rotulo: 'Mana / Foco (PM)',
      classe: 'barra-pm',
      atual: pmAtual,
      max: recursos.pmMax,
      bonusEquip: extras.pm
    }));
    barras.appendChild(criarCardBarra({
      tipo: 'est',
      rotulo: 'Estamina (EST)',
      classe: 'barra-est',
      atual: estAtual,
      max: recursos.estMax,
      bonusEquip: extras.est
    }));
    els.recursos.appendChild(barras);

    /* 2. Defesa, Movimento, Carga e Chroma */
    const grade = criarEl('div', 'ficha-grade-status');

    const boxDef = criarEl('div', 'status-box');
    boxDef.appendChild(criarEl('span', 'status-rotulo', 'Defesa'));
    boxDef.appendChild(criarEl('span', 'status-valor', String(recursos.defesa)));
    const d = recursos.defesaDetalhes || {};
    const modPosDef = Number(posicaoMods?.defesa || 0);
    const modItemDef = Number(d.modificacoes || 0);
    const eqSemPosNemMod = (d.armadura || 0) + (d.escudo || 0) + (d.outros || 0) - modPosDef - modItemDef;
    const modTxt = modItemDef ? ` ${modItemDef > 0 ? `+${modItemDef}` : modItemDef} Mod.` : '';
    const posTxt = modPosDef ? ` ${modPosDef > 0 ? `+${modPosDef}` : modPosDef} Pos.` : '';
    boxDef.appendChild(
      criarEl('span', 'status-detalhe', `10 + DES(${d.des ?? 0}) + Eq(${eqSemPosNemMod})${modTxt}${posTxt}`)
    );
    grade.appendChild(boxDef);

    const boxMov = criarEl('div', 'status-box');
    boxMov.appendChild(criarEl('span', 'status-rotulo', 'Movimento'));
    boxMov.appendChild(criarEl('span', 'status-valor', `${recursos.movimentoMetros}m`));
    const movDet = posicao?.id === 'defesa'
      ? `${recursos.movimentoQuadrados} quad. (−3m Pos. Defesa)`
      : `${recursos.movimentoQuadrados} quadrados (1,5m)`;
    boxMov.appendChild(criarEl('span', 'status-detalhe', movDet));
    grade.appendChild(boxMov);

    const sobrecarregado = pesoAtual > recursos.cargaMax;
    const boxCarga = criarEl('div', `status-box${sobrecarregado ? ' sobrecarga' : ''}`);
    boxCarga.appendChild(criarEl('span', 'status-rotulo', 'Carga'));
    boxCarga.appendChild(criarEl('span', 'status-valor', `${pesoAtual}/${recursos.cargaMax}`));
    boxCarga.appendChild(criarEl('span', 'status-detalhe', sobrecarregado ? 'Sobrecarregado' : 'Dentro do limite'));
    grade.appendChild(boxCarga);

    /* Box de Chroma com custo do próximo nível e atalho direto */
    const custoProx = calcularCustoNivelSeguro(m.nivel);
    const saldoChroma = Math.max(0, Number(m.chroma || 0));
    const prontoNivel = saldoChroma >= custoProx;

    const boxChroma = criarEl('div', `status-box${prontoNivel ? ' chroma-pronto' : ''}`);
    boxChroma.appendChild(criarEl('span', 'status-rotulo', 'Chroma'));
    const chromaWrap = criarEl('div', 'chroma-controles');
    const inpChroma = document.createElement('input');
    inpChroma.type = 'number';
    inpChroma.min = '0';
    inpChroma.value = String(saldoChroma);
    inpChroma.setAttribute('aria-label', 'Chroma atual');
    inpChroma.addEventListener('change', () => {
      const val = Math.max(0, Math.floor(Number(inpChroma.value) || 0));
      salvarEAtualizar((mac) => { mac.chroma = val; }, { reRenderAbas: false });
    });
    chromaWrap.appendChild(inpChroma);
    boxChroma.appendChild(chromaWrap);

    const trilhoChroma = criarEl('div', 'chroma-progresso-trilho');
    const fillChroma = criarEl('div', 'chroma-progresso-fill');
    fillChroma.style.width = `${percentual(saldoChroma, custoProx)}%`;
    trilhoChroma.appendChild(fillChroma);
    boxChroma.appendChild(trilhoChroma);

    boxChroma.appendChild(
      criarEl(
        'span',
        'status-detalhe',
        prontoNivel
          ? `Pronto p/ Nív. ${m.nivel + 1}!`
          : `Nív. ${m.nivel + 1}: ${fmtChroma(custoProx)}`
      )
    );

    const btnEvoluirBox = criarEl(
      'button',
      `btn ${prontoNivel ? 'btn-dourado' : 'btn-contorno'} btn-subir-nivel-inline`,
      prontoNivel ? 'Evoluir Agora' : 'Subir Nível'
    );
    btnEvoluirBox.type = 'button';
    btnEvoluirBox.addEventListener('click', abrirModalSubirNivel);
    boxChroma.appendChild(btnEvoluirBox);

    grade.appendChild(boxChroma);

    els.recursos.appendChild(grade);

    /* 3. Frascos & Fragmentos de Graça */
    const frascosGrid = criarEl('div', 'ficha-frascos-grid');
    [
      { tipo: 'vida', nome: 'Frasco de Vida', atual: m.frascos?.vidaAtual ?? 3, max: m.frascos?.vidaMax ?? 3 },
      { tipo: 'foco', nome: 'Frasco de Foco', atual: m.frascos?.focoAtual ?? 2, max: m.frascos?.focoMax ?? 2 }
    ].forEach((f) => {
      const box = criarEl('div', 'frasco-box');
      const topo = criarEl('div', 'frasco-topo');
      topo.appendChild(criarEl('span', 'frasco-nome', f.nome));
      topo.appendChild(criarEl('span', 'frasco-qtd', `${f.atual}/${f.max}`));
      box.appendChild(topo);

      const acoes = criarEl('div', 'frasco-acoes');
      const btnBeber = criarEl('button', 'btn-recurso', 'Beber');
      btnBeber.type = 'button';
      btnBeber.style.borderColor = 'var(--borda-dourada)';
      btnBeber.style.color = 'var(--dourado-claro)';
      btnBeber.addEventListener('click', () => usarFrasco(f.tipo));

      const btnMenos = criarEl('button', 'btn-recurso', '−');
      btnMenos.type = 'button';
      btnMenos.addEventListener('click', () => ajustarFrasco(f.tipo, -1));

      const btnMais = criarEl('button', 'btn-recurso', '+');
      btnMais.type = 'button';
      btnMais.addEventListener('click', () => ajustarFrasco(f.tipo, 1));

      acoes.appendChild(btnBeber);
      acoes.appendChild(btnMenos);
      acoes.appendChild(btnMais);
      box.appendChild(acoes);
      frascosGrid.appendChild(box);
    });

    if (usaFragmentosGraca(m)) {
      const fg = m.fragmentosGraca || { atual: 3, max: 3 };
      const boxFg = criarEl('div', 'frasco-box fragmentos-box');
      boxFg.style.gridColumn = '1 / -1';
      const topoFg = criarEl('div', 'frasco-topo');
      topoFg.appendChild(criarEl('span', 'frasco-nome', 'Fragmentos de Graça'));
      topoFg.appendChild(criarEl('span', 'frasco-qtd', `${fg.atual}/${fg.max}`));
      boxFg.appendChild(topoFg);

      const acoesFg = criarEl('div', 'frasco-acoes');
      const btnUsarFg = criarEl('button', 'btn-recurso', 'Gastar Fragmento');
      btnUsarFg.type = 'button';
      btnUsarFg.style.borderColor = 'var(--borda-dourada)';
      btnUsarFg.style.color = 'var(--dourado-claro)';
      btnUsarFg.addEventListener('click', usarFragmentoGraca);

      const btnMenosFg = criarEl('button', 'btn-recurso', '−');
      btnMenosFg.type = 'button';
      btnMenosFg.addEventListener('click', () => ajustarFragmentoGraca(-1));

      const btnMaisFg = criarEl('button', 'btn-recurso', '+');
      btnMaisFg.type = 'button';
      btnMaisFg.addEventListener('click', () => ajustarFragmentoGraca(1));

      acoesFg.appendChild(btnUsarFg);
      acoesFg.appendChild(btnMenosFg);
      acoesFg.appendChild(btnMaisFg);
      boxFg.appendChild(acoesFg);
      frascosGrid.appendChild(boxFg);
    }

    els.recursos.appendChild(frascosGrid);

    const descansos = criarEl('div', 'descansos-linha');
    const btnCurto = criarEl('button', 'btn btn-fantasma btn-compacto', 'Descanso Curto');
    btnCurto.type = 'button';
    btnCurto.addEventListener('click', () => fazerDescanso('curto'));

    const btnLongo = criarEl('button', 'btn btn-contorno btn-compacto', 'Descansar na Graça');
    btnLongo.type = 'button';
    btnLongo.addEventListener('click', () => fazerDescanso('longo'));

    descansos.appendChild(btnCurto);
    descansos.appendChild(btnLongo);
    els.recursos.appendChild(descansos);

    /* 4. Condições Ativas */
    const condWrap = criarEl('div', 'ficha-condicoes-wrap');
    condWrap.appendChild(criarEl('span', 'texto-suave', 'Condições:'));

    (m.condicoes || []).forEach((cond) => {
      const chip = criarEl('span', 'condicao-chip', cond);
      const btnX = criarEl('button', '', '×');
      btnX.type = 'button';
      btnX.setAttribute('aria-label', `Remover ${cond}`);
      btnX.addEventListener('click', () => {
        salvarEAtualizar((mac) => {
          mac.condicoes = (mac.condicoes || []).filter((c) => c !== cond);
        }, { reRenderAbas: false });
      });
      chip.appendChild(btnX);
      condWrap.appendChild(chip);
    });

    const btnAddCond = criarEl('button', 'btn btn-fantasma btn-compacto', '+ Condição');
    btnAddCond.type = 'button';
    btnAddCond.addEventListener('click', abrirModalCondicao);
    condWrap.appendChild(btnAddCond);

    els.recursos.appendChild(condWrap);
  }

  /* ---------- Renderização: Modo de Rolagem e Último Resultado ---------- */
  function renderizarBarraRolagem() {
    if (!els.rolagem) return;
    els.rolagem.textContent = '';

    const barra = criarEl('div', 'rolagem-modo-bar');
    const chips = criarEl('div', 'modo-chips');

    [
      { id: 'normal', nome: 'Normal' },
      { id: 'vantagem', nome: 'Vantagem' },
      { id: 'desvantagem', nome: 'Desvantagem' }
    ].forEach((modo) => {
      const b = criarEl('button', `modo-chip${estado.modoRolagem === modo.id ? ' ativo' : ''}`, modo.nome);
      b.type = 'button';
      b.addEventListener('click', () => {
        estado.modoRolagem = modo.id;
        renderizarBarraRolagem();
      });
      chips.appendChild(b);
    });

    const btnCrit = criarEl(
      'button',
      `modo-chip critico${estado.forcarCritico ? ' ativo' : ''}`,
      'Crítico ×2'
    );
    btnCrit.type = 'button';
    btnCrit.addEventListener('click', () => {
      estado.forcarCritico = !estado.forcarCritico;
      renderizarBarraRolagem();
    });
    chips.appendChild(btnCrit);

    barra.appendChild(chips);

    const btnHist = criarEl(
      'button',
      'btn btn-fantasma btn-compacto',
      `Histórico (${estado.historicoRolagens.length})`
    );
    btnHist.type = 'button';
    btnHist.addEventListener('click', abrirModalHistorico);
    barra.appendChild(btnHist);

    els.rolagem.appendChild(barra);

    const r = estado.ultimaRolagem;
    const painel = criarEl('div', 'ficha-rolagem-painel');
    if (r) {
      if (r.critico) painel.classList.add('critico');
      if (r.falhaCritica) painel.classList.add('falha-critica');
      if (r.erroCriticoAnulado) painel.classList.add('anulado');

      const det = criarEl('div', 'rolagem-detalhes');
      let tituloExtra = '';
      if (r.tipo === 'dano') {
        tituloExtra = r.critico ? ' • CRÍTICO ×2' : '';
      } else if (r.critico) {
        tituloExtra = ' • ACERTO CRÍTICO!';
      } else if (r.falhaCritica) {
        tituloExtra = ' • FALHA CRÍTICA';
      } else if (r.erroCriticoAnulado) {
        tituloExtra = ' • 1 NATURAL (ERRO CRÍTICO ANULADO)';
      }

      det.appendChild(criarEl('div', 'rolagem-titulo', `${r.rotulo}${tituloExtra}`));
      det.appendChild(
        criarEl(
          'div',
          'rolagem-formula',
          `${r.formula} • Dados: [${(r.dados || []).join(', ')}]${r.em ? ` • ${r.em}` : ''}`
        )
      );
      painel.appendChild(det);
      painel.appendChild(criarEl('div', 'rolagem-total', String(r.total)));
    } else {
      const det = criarEl('div', 'rolagem-detalhes');
      det.appendChild(criarEl('div', 'rolagem-titulo', 'Pronto para Rolar'));
      det.appendChild(
        criarEl(
          'div',
          'rolagem-formula',
          'Toque em um atributo, perícia ou ataque abaixo. Dano/Cura soma de 1d20 até 6d20.'
        )
      );
      painel.appendChild(det);
      painel.appendChild(criarEl('div', 'rolagem-total', 'd20'));
    }
    els.rolagem.appendChild(painel);
  }

  /* ---------- Renderização: 5 Abas Internas ---------- */
  function renderizarNavAbas() {
    if (!els.abasNav) return;
    els.abasNav.textContent = '';

    ABAS.forEach((aba) => {
      const btn = criarEl(
        'button',
        `ficha-aba-btn${estado.abaAtiva === aba.id ? ' ativa' : ''}`,
        aba.nome
      );
      btn.type = 'button';
      btn.addEventListener('click', () => {
        estado.abaAtiva = aba.id;
        renderizarNavAbas();
        window.NOVA_FICHA_ABAS?.renderizar?.();
      });
      els.abasNav.appendChild(btn);
    });
  }

  function renderizarTudo() {
    atualizarBotaoSubirNivelTopo();
    renderizarHeroi();
    renderizarRecursos();
    renderizarBarraRolagem();
    renderizarNavAbas();
    window.NOVA_FICHA_ABAS?.renderizar?.();
  }

  /* ---------- Exportação da API ---------- */
  const API_FICHA = {
    VERSAO: VERSAO_FICHA_CORE,
    ABAS,
    LIMITE_MODIFICACOES_PADRAO,
    STATS_BLOQUEADOS_JOGADOR,
    podeEditarStatsManualmente: () => false,
    criarEl,
    calcularCustoNivelSeguro,
    coletarBonusModificacoesEquipadas,
    coletarAcoesArmaModificacoes,
    calcularResumoFicha,
    getMaculado: () => estado.maculado,
    getResumo: () => estado.resumo,
    getAbaAtiva: () => estado.abaAtiva,
    setAbaAtiva: (abaId) => {
      estado.abaAtiva = abaId;
      renderizarNavAbas();
      window.NOVA_FICHA_ABAS?.renderizar?.();
    },
    getModoRolagem: () => estado.modoRolagem,
    isCriticoForcado: () => estado.forcarCritico,
    salvarEAtualizar,
    novoTurno,
    ajustarAcaoTurno,
    gastarAcaoTurno,
    trocarPosicaoCombate,
    ajustarRecurso,
    setRecursoExato,
    usarFrasco,
    usarFragmentoGraca,
    ajustarFragmentoGraca,
    fazerDescanso,
    rolarTesteFicha,
    rolarDanoFicha,
    rolarIniciativaFicha,
    abrirModal,
    fecharModal,
    abrirModalSubirNivel,
    abrirModalEspecializacao,
    abrirModalRetrato,
    abrirModalEditarIdentidade,
    abrirModalCondicao,
    abrirModalHistorico,
    abrirModalBackup,
    renderizarTudo
  };

  window.NOVA_FICHA = API_FICHA;
  window.NOVA = Object.assign(window.NOVA || {}, { ficha: API_FICHA });

  /* ---------- Inicialização ---------- */
  function iniciarFicha() {
    const appEl = document.getElementById('ficha-app');
    if (!appEl) return;

    els = {
      naoEncontrada: document.getElementById('ficha-nao-encontrada'),
      app: appEl,
      heroi: document.getElementById('ficha-heroi-container'),
      recursos: document.getElementById('ficha-recursos-container'),
      rolagem: document.getElementById('ficha-rolagem-container'),
      abasNav: document.getElementById('ficha-abas-nav'),
      btnSubirNivelTopo: document.getElementById('btn-ficha-subir-nivel'),
      btnBackup: document.getElementById('btn-ficha-backup'),
      btnHistoricoTopo: document.getElementById('btn-ficha-historico'),
      modalBackdrop: document.getElementById('ficha-modal-backdrop'),
      modalTitulo: document.getElementById('ficha-modal-titulo'),
      modalCorpo: document.getElementById('ficha-modal-corpo'),
      modalFechar: document.getElementById('ficha-modal-fechar')
    };

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || '';
    const carregado = id ? window.NOVA_MACULADOS?.obterPorId?.(id) : null;

    if (!carregado) {
      els.app.classList.add('oculto');
      if (els.naoEncontrada) els.naoEncontrada.classList.remove('oculto');
      return;
    }

    estado.maculado = garantirCamposV51(carregado);
    estado.resumo = calcularResumoFicha(estado.maculado);
    estado.historicoRolagens = carregarHistorico(carregado.id);
    estado.ultimaRolagem = estado.historicoRolagens[0] || null;
    document.title = `${carregado.nome} • Ficha N.O.V.A`;

    if (els.btnSubirNivelTopo) {
      els.btnSubirNivelTopo.addEventListener('click', abrirModalSubirNivel);
    }
    if (els.btnBackup) {
      els.btnBackup.addEventListener('click', abrirModalBackup);
    }
    if (els.btnHistoricoTopo) {
      els.btnHistoricoTopo.addEventListener('click', abrirModalHistorico);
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

    window.addEventListener('nova:maculados-mudou', (e) => {
      if (salvandoInterno || !estado.maculado) return;
      if (e.detail?.id === estado.maculado.id) {
        const atualizado = window.NOVA_MACULADOS.obterPorId(estado.maculado.id);
        if (atualizado) {
          estado.maculado = garantirCamposV51(atualizado);
          estado.resumo = calcularResumoFicha(estado.maculado);
          renderizarTudo();
        }
      }
    });

    if (els.naoEncontrada) els.naoEncontrada.classList.add('oculto');
    els.app.classList.remove('oculto');
    renderizarTudo();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarFicha);
  } else {
    iniciarFicha();
  }
})();
