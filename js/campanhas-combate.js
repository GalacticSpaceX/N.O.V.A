/* =========================================================
   N.O.V.A • COROA DE CINZAS — CAMPANHAS: COMBATE & CHEFES (v4.3)
   Arquivo: js/campanhas-combate.js
   Depende de: js/campanhas-core.js, js/maculados-lista.js,
               dados/sistema-config.js, dados/acoes-universais.js,
               dados/codice/temp1-camelot.js, js/campanhas-tabuleiro.js
   Exporta: window.NOVA_CAMP_COMBATE
   ========================================================= */

(function () {
  'use strict';

  const POSICOES_FALLBACK = [
    {
      id: 'neutra',
      nome: 'Neutra',
      resumo: 'Sem bônus ou penalidades.',
      mods: { acerto: 0, dano: 0, defesa: 0, bloqueio: 0, esquiva: 0, movimento: 0 }
    },
    {
      id: 'ataque',
      nome: 'Ataque',
      resumo: '+2 Acerto, +2 Dano | -2 Defesa, -2 Bloqueio/Esquiva.',
      mods: { acerto: 2, dano: 2, defesa: -2, bloqueio: -2, esquiva: -2, movimento: 0 }
    },
    {
      id: 'defesa',
      nome: 'Defesa',
      resumo: '+2 Defesa, +2 Bloqueio/Esquiva | -2 Acerto, -3m Mov.',
      mods: { acerto: -2, dano: 0, defesa: 2, bloqueio: 2, esquiva: 2, movimento: -3 }
    }
  ];

  function getCore() {
    return window.NOVA_CAMPANHAS;
  }

  function getSistema() {
    return window.NOVA_SISTEMA;
  }

  function getAcoesApi() {
    return window.NOVA_ACOES || null;
  }

  function criarEl(tag, classe, texto) {
    return getCore().criarEl(tag, classe, texto);
  }

  function percentual(atual, max) {
    if (!max || max <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((atual / max) * 100)));
  }

  function formatarSinal(n) {
    if (getSistema()?.formatarSinal) return getSistema().formatarSinal(n);
    const v = Number(n) || 0;
    return v >= 0 ? `+${v}` : String(v);
  }

  /* ---------- Utilitários v4.3: Posições & Economia de Turno ---------- */
  function listarPosicoesCombate() {
    const api = getAcoesApi();
    if (api?.listarPosicoes) return api.listarPosicoes();
    return POSICOES_FALLBACK;
  }

  function obterPosicaoObj(posId) {
    const idNorm = ['neutra', 'ataque', 'defesa'].includes(posId) ? posId : 'neutra';
    const api = getAcoesApi();
    if (api?.obterPosicao) return api.obterPosicao(idNorm);
    return POSICOES_FALLBACK.find((p) => p.id === idNorm) || POSICOES_FALLBACK[0];
  }

  function calcularEconomiaParaAlvo(cmb, maculado) {
    const api = getAcoesApi();
    if (maculado) {
      if (api?.calcularEconomiaTurno) return api.calcularEconomiaTurno(maculado);
      return {
        acoes: (maculado.origemId === 'pigmeu' ? 2 : 1) + Number(maculado.acoesExtras || 0),
        acoesBonus: (maculado.origemId === 'aristocrata' ? 2 : 1) + Number(maculado.acoesBonusExtras || 0),
        reacoes: 1 + Number(maculado.reacoesExtras || 0)
      };
    }
    return {
      acoes: Math.max(1, Number(cmb?.acoesMax ?? cmb?.estadoTurno?.acoesMax ?? 1)),
      acoesBonus: Math.max(0, Number(cmb?.bonusMax ?? cmb?.estadoTurno?.bonusMax ?? 1)),
      reacoes: Math.max(0, Number(cmb?.reacoesMax ?? cmb?.estadoTurno?.reacoesMax ?? 1))
    };
  }

  function normalizarEstadoTurno(estadoAtual, eco, posicaoId) {
    const pos = ['neutra', 'ataque', 'defesa'].includes(posicaoId) ? posicaoId : 'neutra';
    const est = estadoAtual && typeof estadoAtual === 'object' ? estadoAtual : {};
    const acoesMax = Math.max(1, Number(eco?.acoes ?? 1));
    const bonusMax = Math.max(0, Number(eco?.acoesBonus ?? 1));
    const reacoesMax = Math.max(0, Number(eco?.reacoes ?? 1));

    return {
      posicao: pos,
      trocouPosicaoNoTurno: Boolean(est.trocouPosicaoNoTurno),
      acoesMax,
      acoesAtuais: Math.max(0, Math.min(acoesMax, Number(est.acoesAtuais ?? acoesMax))),
      bonusMax,
      bonusAtuais: Math.max(0, Math.min(bonusMax, Number(est.bonusAtuais ?? bonusMax))),
      reacoesMax,
      reacoesAtuais: Math.max(0, Math.min(reacoesMax, Number(est.reacoesAtuais ?? reacoesMax)))
    };
  }

  function criarEstadoTurnoCheio(eco, posicaoId) {
    const pos = ['neutra', 'ataque', 'defesa'].includes(posicaoId) ? posicaoId : 'neutra';
    const acoesMax = Math.max(1, Number(eco?.acoes ?? 1));
    const bonusMax = Math.max(0, Number(eco?.acoesBonus ?? 1));
    const reacoesMax = Math.max(0, Number(eco?.reacoes ?? 1));
    return {
      posicao: pos,
      trocouPosicaoNoTurno: false,
      acoesMax,
      acoesAtuais: acoesMax,
      bonusMax,
      bonusAtuais: bonusMax,
      reacoesMax,
      reacoesAtuais: reacoesMax
    };
  }

  function resetarTurnoDoCombatenteObj(cmb) {
    if (!cmb) return cmb;

    if (cmb.tipo === 'maculado' && cmb.refId) {
      const mac = window.NOVA_MACULADOS?.obterPorId?.(cmb.refId);
      if (mac) {
        const eco = calcularEconomiaParaAlvo(cmb, mac);
        const pos = ['neutra', 'ataque', 'defesa'].includes(mac.posicaoCombate)
          ? mac.posicaoCombate
          : 'neutra';
        const novoTurno = criarEstadoTurnoCheio(eco, pos);
        mac.posicaoCombate = pos;
        mac.estadoTurno = novoTurno;
        window.NOVA_MACULADOS.salvar(mac);
        return {
          ...cmb,
          posicaoCombate: pos,
          estadoTurno: { ...novoTurno }
        };
      }
    }

    const ecoCmb = calcularEconomiaParaAlvo(cmb, null);
    const posCmb = ['neutra', 'ataque', 'defesa'].includes(cmb.posicaoCombate)
      ? cmb.posicaoCombate
      : 'neutra';
    return {
      ...cmb,
      posicaoCombate: posCmb,
      estadoTurno: criarEstadoTurnoCheio(ecoCmb, posCmb)
    };
  }

  function obterUidUsuarioAtual() {
    return (
      window.NOVA?.usuario?.uid ||
      window.NOVA_AUTH?.usuario?.uid ||
      getCore()?.getUsuarioAtual?.()?.uid ||
      ''
    );
  }

  function podeControlarTurnoCombatente(cmb, vivos, souMestre) {
    if (souMestre) return true;
    if (cmb.tipo !== 'maculado' || !vivos.maculado) return false;
    const uid = obterUidUsuarioAtual();
    if (!vivos.maculado.donoUid || !uid) return true;
    return vivos.maculado.donoUid === uid;
  }

  /* ---------- Normalização de Ameaças / Chefes do Códice ---------- */
  function extrairBonusInicCodice(reg) {
    if (typeof reg.bonusIniciativa === 'number') return reg.bonusIniciativa;
    if (typeof reg.iniciativa === 'number') return reg.iniciativa;
    if (reg.stats && typeof reg.stats.DES === 'number' && getSistema()) {
      return getSistema().calcularTesteStat(reg.stats.DES).bonus;
    }
    return 0;
  }

  function extrairAtaques(origem) {
    const lista = Array.isArray(origem?.ataques) ? origem.ataques : [];
    return lista.map((a) => ({
      nome: a.nome || 'Ataque',
      bonusAcerto: Number(a.bonusAcerto ?? a.acerto ?? 0),
      qtdDados: Math.max(1, Number(a.qtdDados ?? a.dados ?? 1)),
      bonusDano: Number(a.bonusDano ?? 0),
      danoTexto: a.dano || '',
      tipoDano: a.tipoDano || '',
      alcance: a.alcance || '',
      descricao: a.descricao || ''
    }));
  }

  function extrairFases(reg) {
    if (!Array.isArray(reg?.fases) || reg.fases.length === 0) return [];
    return reg.fases.map((f, idx) => ({
      indice: idx,
      nome: f.nome || `Fase ${idx + 1}`,
      gatilho: f.gatilho || '',
      pvMax: Number(f.pvMax ?? f.pv ?? reg.pvMax ?? reg.pv ?? 50),
      defesa: Number(f.defesa ?? reg.defesa ?? 12),
      descricao: f.descricao || f.efeito || '',
      ataques: extrairAtaques(f)
    }));
  }

  function criarCombatenteDoCodice(reg, sufixoNumero = 0) {
    const core = getCore();
    const fases = extrairFases(reg);
    const isChefe = Boolean(reg.chefe || reg.tipo === 'chefe' || fases.length > 1);
    const fase0 = fases[0] || null;
    const pvInicial = Number(fase0?.pvMax ?? reg.pvMax ?? reg.pv ?? 40);
    const defInicial = Number(fase0?.defesa ?? reg.defesa ?? 12);
    const eco = {
      acoes: Math.max(1, Number(reg.acoesPorTurno ?? reg.acoesMax ?? 1)),
      acoesBonus: Math.max(0, Number(reg.acoesBonusPorTurno ?? reg.bonusMax ?? 1)),
      reacoes: Math.max(0, Number(reg.reacoesPorTurno ?? reg.reacoesMax ?? 1))
    };

    return {
      id: core.gerarId('cmb'),
      tipo: isChefe ? 'chefe' : 'inimigo',
      refId: reg.id || '',
      nome: sufixoNumero > 0 ? `${reg.nome} #${sufixoNumero}` : (reg.nome || 'Ameaça'),
      pvAtual: pvInicial,
      pvMax: pvInicial,
      defesa: defInicial,
      bonusIniciativa: extrairBonusInicCodice(reg),
      iniciativa: null,
      faseAtual: 0,
      fases,
      ataques: fase0 && fase0.ataques.length > 0 ? fase0.ataques : extrairAtaques(reg),
      acoesMax: eco.acoes,
      bonusMax: eco.acoesBonus,
      reacoesMax: eco.reacoes,
      posicaoCombate: 'neutra',
      estadoTurno: criarEstadoTurnoCheio(eco, 'neutra')
    };
  }

  function obterDadosVivosCombatente(cmb) {
    if (cmb.tipo === 'maculado' && cmb.refId) {
      const mac = window.NOVA_MACULADOS?.obterPorId?.(cmb.refId);
      if (mac) {
        const res = window.NOVA_MACULADOS.calcularResumo(mac);
        const eco = calcularEconomiaParaAlvo(cmb, mac);
        const posId = ['neutra', 'ataque', 'defesa'].includes(mac.posicaoCombate)
          ? mac.posicaoCombate
          : 'neutra';
        const posObj = obterPosicaoObj(posId);
        return {
          nome: mac.nome,
          pvAtual: res.pvAtual,
          pvMax: res.recursos.pvMax,
          defesa: res.recursos.defesa,
          maculado: mac,
          posicao: posObj,
          economia: eco,
          estadoTurno: normalizarEstadoTurno(mac.estadoTurno, eco, posId)
        };
      }
    }

    const eco = calcularEconomiaParaAlvo(cmb, null);
    const posId = ['neutra', 'ataque', 'defesa'].includes(cmb.posicaoCombate)
      ? cmb.posicaoCombate
      : 'neutra';
    const posObj = obterPosicaoObj(posId);
    const defBase = Number(cmb.defesa ?? 10);
    const defModPos = Number(posObj.mods?.defesa || 0);

    return {
      nome: cmb.nome,
      pvAtual: Number(cmb.pvAtual ?? 0),
      pvMax: Math.max(1, Number(cmb.pvMax ?? 1)),
      defesa: defBase + defModPos,
      maculado: null,
      posicao: posObj,
      economia: eco,
      estadoTurno: normalizarEstadoTurno(cmb.estadoTurno, eco, posId)
    };
  }

  /* ---------- Ações de Turno & Posição por Combatente ---------- */
  function trocarPosicaoCombatente(cmb, novaPosId, { ignorarCusto = false } = {}) {
    const core = getCore();
    const posId = ['neutra', 'ataque', 'defesa'].includes(novaPosId) ? novaPosId : 'neutra';
    const posObj = obterPosicaoObj(posId);
    const camp = core.getCampanhaAtiva();
    const livrePreCombate = !camp?.combate?.ativo;
    const semCusto = ignorarCusto || livrePreCombate;

    if (cmb.tipo === 'maculado' && cmb.refId) {
      const mac = window.NOVA_MACULADOS?.obterPorId?.(cmb.refId);
      if (mac) {
        const eco = calcularEconomiaParaAlvo(cmb, mac);
        const posAtual = ['neutra', 'ataque', 'defesa'].includes(mac.posicaoCombate)
          ? mac.posicaoCombate
          : 'neutra';
        if (posAtual === posId) return;

        const turno = normalizarEstadoTurno(mac.estadoTurno, eco, posAtual);
        if (!semCusto) {
          if (turno.trocouPosicaoNoTurno) {
            window.NOVA?.toast?.(`${mac.nome} já trocou de Posição neste turno (máx. 1 por turno).`);
            return;
          }
          if (turno.bonusAtuais <= 0) {
            window.NOVA?.toast?.(`${mac.nome} precisa de 1 Ação Bônus disponível para trocar de Posição.`);
            return;
          }
          turno.bonusAtuais = Math.max(0, turno.bonusAtuais - 1);
          turno.trocouPosicaoNoTurno = true;
        }

        turno.posicao = posId;
        mac.posicaoCombate = posId;
        mac.estadoTurno = turno;
        window.NOVA_MACULADOS.salvar(mac);
        core.renderizarConteudoAba();
        window.NOVA?.toast?.(`${mac.nome}: Posição ${posObj.nome}.`);
        return;
      }
    }

    let bloqueadoMsg = '';
    core.atualizarCampanhaAtiva((c) => {
      c.combate.combatentes = (c.combate.combatentes || []).map((item) => {
        if (item.id !== cmb.id) return item;
        const eco = calcularEconomiaParaAlvo(item, null);
        const posAtual = ['neutra', 'ataque', 'defesa'].includes(item.posicaoCombate)
          ? item.posicaoCombate
          : 'neutra';
        if (posAtual === posId) return item;

        const turno = normalizarEstadoTurno(item.estadoTurno, eco, posAtual);
        if (!semCusto) {
          if (turno.trocouPosicaoNoTurno) {
            bloqueadoMsg = `${item.nome} já trocou de Posição neste turno.`;
            return item;
          }
          if (turno.bonusAtuais <= 0) {
            bloqueadoMsg = `${item.nome} está sem Ação Bônus para trocar de Posição.`;
            return item;
          }
          turno.bonusAtuais = Math.max(0, turno.bonusAtuais - 1);
          turno.trocouPosicaoNoTurno = true;
        }

        turno.posicao = posId;
        return {
          ...item,
          posicaoCombate: posId,
          estadoTurno: turno
        };
      });
    }, {
      mensagemToast: bloqueadoMsg || `${cmb.nome}: Posição ${posObj.nome}.`
    });
  }

  function ajustarMarcadorTurnoCombatente(cmb, tipo, delta) {
    const core = getCore();
    const mapa = {
      acao: { atual: 'acoesAtuais', max: 'acoesMax' },
      acao_bonus: { atual: 'bonusAtuais', max: 'bonusMax' },
      reacao: { atual: 'reacoesAtuais', max: 'reacoesMax' }
    };
    const cfg = mapa[tipo];
    if (!cfg) return;

    if (cmb.tipo === 'maculado' && cmb.refId) {
      const mac = window.NOVA_MACULADOS?.obterPorId?.(cmb.refId);
      if (mac) {
        const eco = calcularEconomiaParaAlvo(cmb, mac);
        const pos = ['neutra', 'ataque', 'defesa'].includes(mac.posicaoCombate)
          ? mac.posicaoCombate
          : 'neutra';
        const turno = normalizarEstadoTurno(mac.estadoTurno, eco, pos);
        turno[cfg.atual] = Math.max(0, Math.min(turno[cfg.max], turno[cfg.atual] + Number(delta || 0)));
        mac.estadoTurno = turno;
        window.NOVA_MACULADOS.salvar(mac);
        core.renderizarConteudoAba();
        return;
      }
    }

    core.atualizarCampanhaAtiva((c) => {
      c.combate.combatentes = (c.combate.combatentes || []).map((item) => {
        if (item.id !== cmb.id) return item;
        const eco = calcularEconomiaParaAlvo(item, null);
        const pos = ['neutra', 'ataque', 'defesa'].includes(item.posicaoCombate)
          ? item.posicaoCombate
          : 'neutra';
        const turno = normalizarEstadoTurno(item.estadoTurno, eco, pos);
        turno[cfg.atual] = Math.max(0, Math.min(turno[cfg.max], turno[cfg.atual] + Number(delta || 0)));
        return { ...item, estadoTurno: turno };
      });
    });
  }

  function resetarTurnoIndividual(cmb) {
    const core = getCore();
    if (cmb.tipo === 'maculado' && cmb.refId) {
      resetarTurnoDoCombatenteObj(cmb);
      core.renderizarConteudoAba();
      window.NOVA?.toast?.(`Ações de ${cmb.nome} restauradas.`);
      return;
    }

    core.atualizarCampanhaAtiva((c) => {
      c.combate.combatentes = (c.combate.combatentes || []).map((item) =>
        item.id === cmb.id ? resetarTurnoDoCombatenteObj(item) : item
      );
    }, { mensagemToast: `Ações de ${cmb.nome} restauradas.` });
  }

  /* ---------- Ações de Preparo e Fluxo de Combate ---------- */
  function trazerGrupoParaCombate(camp) {
    const core = getCore();
    const ids = Array.isArray(camp.maculadosIds) ? camp.maculadosIds : [];
    if (ids.length === 0) {
      window.NOVA?.toast?.('Vincule Maculados na aba Grupo primeiro.');
      return;
    }

    let adicionados = 0;
    core.atualizarCampanhaAtiva((c) => {
      const jaEstao = new Set(
        (c.combate.combatentes || [])
          .filter((x) => x.tipo === 'maculado')
          .map((x) => x.refId)
      );

      ids.forEach((id) => {
        if (jaEstao.has(id)) return;
        const mac = window.NOVA_MACULADOS?.obterPorId?.(id);
        if (!mac) return;
        const res = window.NOVA_MACULADOS.calcularResumo(mac);
        const eco = calcularEconomiaParaAlvo(null, mac);
        const pos = ['neutra', 'ataque', 'defesa'].includes(mac.posicaoCombate)
          ? mac.posicaoCombate
          : 'neutra';
        const turno = normalizarEstadoTurno(mac.estadoTurno, eco, pos);

        c.combate.combatentes.push({
          id: core.gerarId('cmb'),
          tipo: 'maculado',
          refId: mac.id,
          nome: mac.nome,
          pvAtual: res.pvAtual,
          pvMax: res.recursos.pvMax,
          defesa: res.recursos.defesa,
          bonusIniciativa: 0,
          iniciativa: null,
          faseAtual: 0,
          fases: [],
          ataques: [],
          posicaoCombate: pos,
          estadoTurno: turno
        });
        adicionados += 1;
      });
    }, {
      mensagemToast: adicionados > 0
        ? `${adicionados} ${adicionados === 1 ? 'Maculado adicionado' : 'Maculados adicionados'} ao combate.`
        : 'Todos os Maculados do grupo já estão no combate.'
    });
  }

  function rolarIniciativaEIniciar(camp) {
    const core = getCore();
    const sistema = getSistema();
    if (!camp.combate.combatentes || camp.combate.combatentes.length === 0) {
      window.NOVA?.toast?.('Adicione o Grupo e/ou Ameaças antes de iniciar o combate.');
      return;
    }

    const rolagensNovas = [];

    core.atualizarCampanhaAtiva((c) => {
      c.combate.combatentes = c.combate.combatentes.map((cmbOriginal) => {
        const cmb = resetarTurnoDoCombatenteObj(cmbOriginal);
        if (cmb.iniciativa !== null && cmb.iniciativa !== undefined) return cmb;

        let res = null;
        if (cmb.tipo === 'maculado' && cmb.refId && sistema) {
          const mac = window.NOVA_MACULADOS?.obterPorId?.(cmb.refId);
          if (mac) {
            const resumoMac = window.NOVA_MACULADOS.calcularResumo(mac);
            const per = mac.pericias?.iniciativa || {};
            res = sistema.rolarIniciativa(
              resumoMac.stats || mac.stats,
              per.treino || 'destreinado',
              Number(per.outros || 0),
              { origemId: mac.origemId || '' }
            );
          }
        }

        if (!res && sistema) {
          res = sistema.rolarTeste({
            rotulo: 'Iniciativa',
            bonus: Number(cmb.bonusIniciativa || 0),
            modo: 'normal'
          });
        }

        const total = res ? res.total : Math.floor(Math.random() * 20) + 1;
        if (res) rolagensNovas.push({ autor: cmb.nome, res });
        return { ...cmb, iniciativa: total };
      });

      c.combate.combatentes.sort((a, b) => Number(b.iniciativa ?? 0) - Number(a.iniciativa ?? 0));
      c.combate.ativo = true;
      c.combate.rodada = Math.max(1, c.combate.rodada || 1);
      c.combate.turnoIndex = 0;

      /* Registra no feed de rolagens da mesa */
      const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const registros = rolagensNovas.map(({ autor, res }) => ({
        id: core.gerarId('roll'),
        autor,
        rotulo: res.rotulo || 'Iniciativa',
        formula: res.formula || '',
        dados: Array.isArray(res.dados) ? res.dados : [],
        total: res.total ?? 0,
        tipo: 'teste',
        critico: Boolean(res.critico),
        falhaCritica: Boolean(res.falhaCritica),
        erroCriticoAnulado: Boolean(res.erroCriticoAnulado),
        em: hora
      }));
      if (registros.length > 0) {
        c.rolagens = [...registros, ...(c.rolagens || [])].slice(0, 60);
      }
    }, { mensagemToast: 'Combate iniciado, iniciativas definidas e ações restauradas!' });
  }

  function avancarTurno(direcao = 1) {
    const core = getCore();
    const camp = core.getCampanhaAtiva();
    if (!camp || !camp.combate.combatentes.length) return;

    let nomeVez = '';
    core.atualizarCampanhaAtiva((c) => {
      const total = c.combate.combatentes.length;
      c.combate.ativo = true;
      let novoIdx = (c.combate.turnoIndex || 0) + direcao;

      if (novoIdx >= total) {
        novoIdx = 0;
        c.combate.rodada = (c.combate.rodada || 1) + 1;
      } else if (novoIdx < 0) {
        novoIdx = total - 1;
        c.combate.rodada = Math.max(1, (c.combate.rodada || 1) - 1);
      }

      c.combate.turnoIndex = novoIdx;

      /* Reseta automaticamente Ações, Ações Bônus, Reações e trava de troca de Posição do combatente da vez */
      const alvoVez = c.combate.combatentes[novoIdx];
      if (alvoVez) {
        c.combate.combatentes[novoIdx] = resetarTurnoDoCombatenteObj(alvoVez);
        nomeVez = alvoVez.nome;
      }
    }, { mensagemToast: nomeVez ? `Turno de ${nomeVez} (ações restauradas)` : '' });
  }

  function ajustarPvCombatente(cmb, delta) {
    const core = getCore();

    if (cmb.tipo === 'maculado' && cmb.refId) {
      const mac = window.NOVA_MACULADOS?.obterPorId?.(cmb.refId);
      if (mac) {
        const res = window.NOVA_MACULADOS.calcularResumo(mac);
        const novoPv = Math.max(0, Math.min(res.recursos.pvMax, res.pvAtual + delta));
        mac.recursosAtuais = { ...mac.recursosAtuais, pv: novoPv };
        window.NOVA_MACULADOS.salvar(mac);
        core.renderizarConteudoAba();
        return;
      }
    }

    core.atualizarCampanhaAtiva((c) => {
      c.combate.combatentes = (c.combate.combatentes || []).map((item) => {
        if (item.id !== cmb.id) return item;
        const max = Math.max(1, Number(item.pvMax || 1));
        const novo = Math.max(0, Math.min(max, Number(item.pvAtual ?? max) + delta));
        return { ...item, pvAtual: novo };
      });
    });
  }

  function trocarFaseChefe(cmb, novoIndice) {
    const core = getCore();
    const fase = cmb.fases?.[novoIndice];
    if (!fase) return;

    const restaurarPv = window.confirm(
      `Ativar "${fase.nome}" de ${cmb.nome}?\n\nClique em OK para ajustar o PV para o máximo desta fase (${fase.pvMax} PV), ou Cancelar para apenas trocar a fase mantendo o PV atual.`
    );

    core.atualizarCampanhaAtiva((c) => {
      c.combate.combatentes = (c.combate.combatentes || []).map((item) => {
        if (item.id !== cmb.id) return item;
        return {
          ...item,
          faseAtual: novoIndice,
          pvMax: fase.pvMax || item.pvMax,
          pvAtual: restaurarPv ? (fase.pvMax || item.pvMax) : Math.min(item.pvAtual, fase.pvMax || item.pvMax),
          defesa: fase.defesa || item.defesa,
          ataques: fase.ataques && fase.ataques.length > 0 ? fase.ataques : item.ataques
        };
      });
    }, { mensagemToast: `${cmb.nome} entrou na ${fase.nome}!` });
  }

  function rolarAtaqueInimigo(cmb, atk, tipoRoll) {
    const core = getCore();
    const sistema = getSistema();
    if (!sistema) return;

    const posObj = obterPosicaoObj(cmb.posicaoCombate);
    const modPosAcerto = Number(posObj.mods?.acerto || 0);
    const modPosDano = Number(posObj.mods?.dano || 0);

    if (tipoRoll === 'acerto') {
      const res = sistema.rolarTeste({
        rotulo: `Acerto: ${atk.nome}${posObj.id !== 'neutra' ? ` (${posObj.nome})` : ''}`,
        bonus: Number(atk.bonusAcerto || 0) + modPosAcerto,
        modo: 'normal'
      });
      core.registrarRolagemCampanha(res, cmb.nome);
      const extra = res.critico ? ' (CRÍTICO!)' : (res.falhaCritica ? ' (Falha Crítica)' : '');
      window.NOVA?.toast?.(`${cmb.nome} — ${atk.nome} (Acerto): ${res.total}${extra}`);
      return;
    }

    const resDano = sistema.rolarDano({
      rotulo: `Dano: ${atk.nome}${atk.tipoDano ? ` (${atk.tipoDano})` : ''}${modPosDano ? ` (${posObj.nome})` : ''}`,
      qtdDados: Math.max(1, Number(atk.qtdDados || 1)),
      faces: 20,
      bonus: Number(atk.bonusDano || 0) + modPosDano,
      critico: false
    });
    core.registrarRolagemCampanha(resDano, cmb.nome);
    window.NOVA?.toast?.(`${cmb.nome} — ${atk.nome} (Dano): ${resDano.total}`);
  }

  /* ---------- Modais do Mestre ---------- */
  function abrirModalCodiceCombate() {
    const core = getCore();
    const registros = (window.NOVA_CODICE_DADOS?.listarTodos?.() || []).filter(
      (r) => r.tipo !== 'npc'
    );

    core.abrirModal({
      titulo: 'Adicionar Ameaça / Chefe do Códice',
      montarCorpo: (corpo) => {
        if (registros.length === 0) {
          corpo.appendChild(
            criarEl('div', 'estado-vazio', 'Nenhuma ameaça carregada no Códice ainda.')
          );
          return;
        }

        const lblTab = criarEl('label', 'linha');
        lblTab.style.cursor = 'pointer';
        const chkTab = document.createElement('input');
        chkTab.type = 'checkbox';
        chkTab.checked = true;
        chkTab.style.width = 'auto';
        lblTab.appendChild(chkTab);
        lblTab.appendChild(criarEl('span', '', 'Posicionar token automaticamente no Tabuleiro'));
        corpo.appendChild(lblTab);

        const lista = criarEl('div', 'pilha-sm');
        registros.forEach((reg) => {
          const fases = extrairFases(reg);
          const isChefe = Boolean(reg.chefe || reg.tipo === 'chefe' || fases.length > 1);

          const box = criarEl('div', 'catalogo-opcao');
          const info = criarEl('div', 'pilha-sm');
          info.style.flex = '1';

          const tit = criarEl('div', 'linha');
          tit.appendChild(criarEl('strong', '', reg.nome));
          if (isChefe) {
            tit.appendChild(criarEl('span', 'selo selo-dourado', `Chefe (${fases.length} Fases)`));
          }
          info.appendChild(tit);

          info.appendChild(
            criarEl(
              'span',
              'texto-suave',
              `Nív. ${reg.nivel || 1} • PV ${reg.pvMax || reg.pv || 40} • Def ${reg.defesa || 12}`
            )
          );
          if (reg.resumo || reg.descricao) {
            info.appendChild(criarEl('p', 'texto-suave', reg.resumo || reg.descricao));
          }

          const acoes = criarEl('div', 'pilha-sm');
          const selQtd = document.createElement('select');
          selQtd.style.padding = '0.32rem 0.45rem';
          [1, 2, 3, 4].forEach((n) => {
            const opt = document.createElement('option');
            opt.value = String(n);
            opt.textContent = `${n}×`;
            selQtd.appendChild(opt);
          });

          const btnAdd = criarEl('button', 'btn btn-dourado btn-compacto', 'Adicionar');
          btnAdd.type = 'button';
          btnAdd.addEventListener('click', () => {
            const qtd = Math.max(1, Number(selQtd.value) || 1);
            const novos = [];

            core.atualizarCampanhaAtiva((c) => {
              const existentesMesmo = (c.combate.combatentes || []).filter(
                (x) => x.refId === reg.id
              ).length;

              for (let i = 0; i < qtd; i += 1) {
                const sufixo = (qtd > 1 || existentesMesmo > 0) ? (existentesMesmo + i + 1) : 0;
                const cmb = criarCombatenteDoCodice(reg, sufixo);
                c.combate.combatentes.push(cmb);
                novos.push(cmb);
              }
            }, {
              mensagemToast: `${qtd}× "${reg.nome}" adicionado ao combate.`
            });

            if (chkTab.checked && window.NOVA_CAMP_TABULEIRO?.posicionarToken) {
              novos.forEach((cmb) => {
                window.NOVA_CAMP_TABULEIRO.posicionarToken({
                  tipo: 'inimigo',
                  refId: cmb.refId,
                  nome: cmb.nome,
                  oculto: false
                }, { silencioso: true });
              });
            }

            core.fecharModal();
          });

          if (!isChefe) acoes.appendChild(selQtd);
          acoes.appendChild(btnAdd);
          box.appendChild(info);
          box.appendChild(acoes);
          lista.appendChild(box);
        });
        corpo.appendChild(lista);
      }
    });
  }

  function abrirModalCombatenteManual() {
    const core = getCore();

    core.abrirModal({
      titulo: 'Adicionar Combatente Manual',
      montarCorpo: (corpo) => {
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.placeholder = 'Ex.: Soldado Cinzento, Lobo das Ruínas...';

        const inpPv = document.createElement('input');
        inpPv.type = 'number';
        inpPv.min = '1';
        inpPv.value = '45';

        const inpDef = document.createElement('input');
        inpDef.type = 'number';
        inpDef.min = '1';
        inpDef.value = '12';

        const inpInic = document.createElement('input');
        inpInic.type = 'number';
        inpInic.value = '1';

        const inpAcoes = document.createElement('input');
        inpAcoes.type = 'number';
        inpAcoes.min = '1';
        inpAcoes.value = '1';

        const inpBonus = document.createElement('input');
        inpBonus.type = 'number';
        inpBonus.min = '0';
        inpBonus.value = '1';

        const inpReacoes = document.createElement('input');
        inpReacoes.type = 'number';
        inpReacoes.min = '0';
        inpReacoes.value = '1';

        const inpAtkNome = document.createElement('input');
        inpAtkNome.type = 'text';
        inpAtkNome.placeholder = 'Ex.: Golpe de Lança (opcional)';

        const inpAtkAcerto = document.createElement('input');
        inpAtkAcerto.type = 'number';
        inpAtkAcerto.value = '3';

        const inpAtkDados = document.createElement('input');
        inpAtkDados.type = 'number';
        inpAtkDados.min = '1';
        inpAtkDados.max = '6';
        inpAtkDados.value = '1';

        function campo(rotulo, el) {
          const g = criarEl('div', 'pilha-sm');
          g.appendChild(criarEl('label', '', rotulo));
          g.appendChild(el);
          return g;
        }

        corpo.appendChild(campo('Nome *', inpNome));

        const g1 = criarEl('div', 'modal-grid-2');
        g1.appendChild(campo('PV Máximo', inpPv));
        g1.appendChild(campo('Defesa', inpDef));
        corpo.appendChild(g1);

        corpo.appendChild(campo('Bônus de Iniciativa', inpInic));

        const gEco = criarEl('div', 'modal-grid-3');
        gEco.appendChild(campo('Ações', inpAcoes));
        gEco.appendChild(campo('A. Bônus', inpBonus));
        gEco.appendChild(campo('Reações', inpReacoes));
        corpo.appendChild(gEco);

        corpo.appendChild(campo('Ataque Principal (opcional)', inpAtkNome));

        const g2 = criarEl('div', 'modal-grid-2');
        g2.appendChild(campo('Acerto (+)', inpAtkAcerto));
        g2.appendChild(campo('Dados de Dano (d20)', inpAtkDados));
        corpo.appendChild(g2);

        const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Adicionar ao Combate');
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          const nome = inpNome.value.trim();
          if (!nome) {
            window.NOVA?.toast?.('Informe o nome do combatente.');
            return;
          }
          const pv = Math.max(1, Math.floor(Number(inpPv.value) || 40));
          const def = Math.max(1, Math.floor(Number(inpDef.value) || 12));
          const eco = {
            acoes: Math.max(1, Math.floor(Number(inpAcoes.value) || 1)),
            acoesBonus: Math.max(0, Math.floor(Number(inpBonus.value) || 0)),
            reacoes: Math.max(0, Math.floor(Number(inpReacoes.value) || 0))
          };
          const ataques = inpAtkNome.value.trim()
            ? [{
                nome: inpAtkNome.value.trim(),
                bonusAcerto: Number(inpAtkAcerto.value) || 0,
                qtdDados: Math.max(1, Math.min(6, Math.floor(Number(inpAtkDados.value) || 1))),
                bonusDano: 0,
                tipoDano: 'Físico'
              }]
            : [];

          core.atualizarCampanhaAtiva((c) => {
            c.combate.combatentes.push({
              id: core.gerarId('cmb'),
              tipo: 'inimigo',
              refId: '',
              nome,
              pvAtual: pv,
              pvMax: pv,
              defesa: def,
              bonusIniciativa: Number(inpInic.value) || 0,
              iniciativa: null,
              faseAtual: 0,
              fases: [],
              ataques,
              acoesMax: eco.acoes,
              bonusMax: eco.acoesBonus,
              reacoesMax: eco.reacoes,
              posicaoCombate: 'neutra',
              estadoTurno: criarEstadoTurnoCheio(eco, 'neutra')
            });
          }, { mensagemToast: `"${nome}" entrou no combate.` });
          core.fecharModal();
        });

        corpo.appendChild(btnSalvar);
      }
    });
  }

  function editarIniciativaManual(cmb) {
    const core = getCore();
    const entrada = window.prompt(
      `Definir iniciativa manual para "${cmb.nome}":`,
      cmb.iniciativa !== null && cmb.iniciativa !== undefined ? String(cmb.iniciativa) : '10'
    );
    if (entrada === null) return;
    const val = Number(entrada);
    if (!Number.isFinite(val)) return;

    core.atualizarCampanhaAtiva((c) => {
      c.combate.combatentes = (c.combate.combatentes || []).map((x) =>
        x.id === cmb.id ? { ...x, iniciativa: Math.floor(val) } : x
      );
      c.combate.combatentes.sort((a, b) => Number(b.iniciativa ?? -99) - Number(a.iniciativa ?? -99));
    });
  }

  /* ---------- Bloco Visual: Posição & Economia de Turno no Cartão ---------- */
  function criarBlocoTaticoCombatente(cmb, vivos, podeControlar) {
    const box = criarEl('div', 'comb-tatico-box');
    const posAtiva = vivos.posicao || obterPosicaoObj('neutra');
    const turno = vivos.estadoTurno;

    const cab = criarEl('div', 'linha-espacada');
    const infoPos = criarEl('div', '');
    infoPos.appendChild(criarEl('span', 'comb-tatico-rotulo', `Posição: ${posAtiva.nome}`));
    if (posAtiva.resumo) {
      infoPos.appendChild(criarEl('div', 'texto-suave', posAtiva.resumo));
    }
    cab.appendChild(infoPos);

    if (podeControlar) {
      const btnReset = criarEl('button', 'btn btn-fantasma btn-compacto', 'Resetar Turno');
      btnReset.type = 'button';
      btnReset.addEventListener('click', () => resetarTurnoIndividual(cmb));
      cab.appendChild(btnReset);
    }
    box.appendChild(cab);

    /* Seletor de Posição (Neutra / Ataque / Defesa) */
    const posLinha = criarEl('div', 'comb-pos-linha');
    listarPosicoesCombate().forEach((p) => {
      const ativa = posAtiva.id === p.id;
      const btn = criarEl('button', `comb-pos-btn ${p.id}${ativa ? ' ativa' : ''}`, p.nome);
      btn.type = 'button';
      btn.disabled = !podeControlar;
      btn.title = p.resumo || p.nome;
      if (podeControlar) {
        btn.addEventListener('click', () => trocarPosicaoCombatente(cmb, p.id));
      }
      posLinha.appendChild(btn);
    });
    box.appendChild(posLinha);

    /* Contadores de Ações, Ações Bônus e Reações */
    const ecoGrid = criarEl('div', 'comb-eco-grid');
    [
      { tipo: 'acao', nome: 'Ações', atual: turno.acoesAtuais, max: turno.acoesMax },
      { tipo: 'acao_bonus', nome: 'A. Bônus', atual: turno.bonusAtuais, max: turno.bonusMax },
      { tipo: 'reacao', nome: 'Reações', atual: turno.reacoesAtuais, max: turno.reacoesMax }
    ].forEach((e) => {
      const item = criarEl('div', `comb-eco-item${e.atual <= 0 ? ' zerada' : ''}`);
      item.appendChild(criarEl('span', 'comb-eco-rotulo', e.nome));
      item.appendChild(criarEl('span', 'comb-eco-valor', `${e.atual}/${e.max}`));

      if (podeControlar) {
        const ctrls = criarEl('div', 'comb-eco-btns');
        const bMenos = criarEl('button', 'comb-pv-btn', '−');
        bMenos.type = 'button';
        bMenos.setAttribute('aria-label', `Gastar ${e.nome} de ${vivos.nome}`);
        bMenos.addEventListener('click', () => ajustarMarcadorTurnoCombatente(cmb, e.tipo, -1));

        const bMais = criarEl('button', 'comb-pv-btn', '+');
        bMais.type = 'button';
        bMais.setAttribute('aria-label', `Recuperar ${e.nome} de ${vivos.nome}`);
        bMais.addEventListener('click', () => ajustarMarcadorTurnoCombatente(cmb, e.tipo, 1));

        ctrls.appendChild(bMenos);
        ctrls.appendChild(bMais);
        item.appendChild(ctrls);
      }

      ecoGrid.appendChild(item);
    });
    box.appendChild(ecoGrid);

    return box;
  }

  /* =========================================================
     RENDERIZAÇÃO PRINCIPAL DA ABA COMBATE
     ========================================================= */
  function renderizar(container, camp) {
    const core = getCore();
    const souMestre = core.isMestre(camp);
    const comb = camp.combate;
    const combatentes = Array.isArray(comb.combatentes) ? comb.combatentes : [];

    const cab = criarEl('div', 'linha-espacada');
    cab.appendChild(criarEl('h2', '', 'Combate & Iniciativa'));
    if (souMestre) {
      const acoesPrep = criarEl('div', 'linha');
      const btnGrupo = criarEl('button', 'btn btn-contorno btn-compacto', '+ Grupo');
      btnGrupo.type = 'button';
      btnGrupo.addEventListener('click', () => trazerGrupoParaCombate(camp));

      const btnCod = criarEl('button', 'btn btn-dourado btn-compacto', '+ Códice');
      btnCod.type = 'button';
      btnCod.addEventListener('click', abrirModalCodiceCombate);

      const btnMan = criarEl('button', 'btn btn-fantasma btn-compacto', '+ Manual');
      btnMan.type = 'button';
      btnMan.addEventListener('click', abrirModalCombatenteManual);

      acoesPrep.appendChild(btnGrupo);
      acoesPrep.appendChild(btnCod);
      acoesPrep.appendChild(btnMan);
      cab.appendChild(acoesPrep);
    }
    container.appendChild(cab);

    /* Barra de Controle de Rodada e Turnos */
    const barra = criarEl('div', 'comb-topo-barra');
    const statusTxt = comb.ativo
      ? `Rodada ${comb.rodada} • ${combatentes.length} combatentes`
      : `Preparo Pré-Combate • ${combatentes.length} na lista`;
    barra.appendChild(criarEl('span', 'comb-rodada-badge', statusTxt));

    if (souMestre) {
      const ctrls = criarEl('div', 'linha');
      if (!comb.ativo) {
        const btnIniciar = criarEl('button', 'btn btn-dourado btn-compacto', 'Rolar Iniciativa e Iniciar');
        btnIniciar.type = 'button';
        btnIniciar.addEventListener('click', () => rolarIniciativaEIniciar(camp));
        ctrls.appendChild(btnIniciar);
      } else {
        const btnAnt = criarEl('button', 'btn btn-fantasma btn-compacto', '← Anterior');
        btnAnt.type = 'button';
        btnAnt.addEventListener('click', () => avancarTurno(-1));

        const btnProx = criarEl('button', 'btn btn-dourado btn-compacto', 'Próximo Turno →');
        btnProx.type = 'button';
        btnProx.addEventListener('click', () => avancarTurno(1));

        const btnEnc = criarEl('button', 'btn btn-perigo btn-compacto', 'Encerrar');
        btnEnc.type = 'button';
        btnEnc.addEventListener('click', () => {
          if (!window.confirm('Encerrar o combate atual e limpar a lista de iniciativa?')) return;
          core.atualizarCampanhaAtiva((c) => {
            c.combate = { ativo: false, rodada: 1, turnoIndex: 0, combatentes: [] };
          }, { mensagemToast: 'Combate encerrado.' });
        });

        ctrls.appendChild(btnAnt);
        ctrls.appendChild(btnProx);
        ctrls.appendChild(btnEnc);
      }
      barra.appendChild(ctrls);
    }
    container.appendChild(barra);

    /* Lista de Combatentes */
    if (combatentes.length === 0) {
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl(
          'p',
          '',
          souMestre
            ? 'Monte o encontro usando "+ Grupo" e "+ Códice" (incluindo Chefes com múltiplas fases), depois toque em "Rolar Iniciativa e Iniciar".'
            : 'Nenhum combate ativo no momento. Aguarde o Mestre iniciar o encontro.'
        )
      );
      container.appendChild(vazio);
      return;
    }

    const lista = criarEl('div', 'comb-iniciativa-lista');

    combatentes.forEach((cmb, idx) => {
      const vivos = obterDadosVivosCombatente(cmb);
      const derrotado = vivos.pvAtual <= 0;
      const vezAtiva = comb.ativo && idx === (comb.turnoIndex || 0);
      const podeControlar = podeControlarTurnoCombatente(cmb, vivos, souMestre);

      const card = criarEl(
        'article',
        `comb-combatente${vezAtiva ? ' ativo' : ''}${derrotado ? ' derrotado' : ''}`
      );

      /* Topo do Combatente */
      const topo = criarEl('div', 'comb-comb-topo');

      const inicBox = criarEl('button', 'comb-inic-num');
      inicBox.type = 'button';
      inicBox.disabled = !souMestre;
      inicBox.title = souMestre ? 'Toque para editar a iniciativa' : 'Iniciativa';
      inicBox.appendChild(criarEl('span', '', 'INIC'));
      inicBox.appendChild(
        document.createTextNode(cmb.iniciativa !== null && cmb.iniciativa !== undefined ? String(cmb.iniciativa) : '—')
      );
      if (souMestre) {
        inicBox.addEventListener('click', () => editarIniciativaManual(cmb));
      }

      const info = criarEl('div', 'comb-comb-info');
      info.appendChild(criarEl('div', 'comb-comb-nome', vivos.nome));

      const selos = criarEl('div', 'camp-card-selos');
      const tagTipo = cmb.tipo === 'maculado' ? 'Maculado' : (cmb.tipo === 'chefe' ? 'Chefe' : 'Ameaça');
      selos.appendChild(criarEl('span', `selo${vezAtiva ? ' selo-dourado' : ''}`, vezAtiva ? 'TURNO ATUAL' : tagTipo));
      selos.appendChild(criarEl('span', 'selo', `Def ${vivos.defesa}`));
      selos.appendChild(criarEl('span', `selo comb-selo-pos-${vivos.posicao.id}`, `Pos: ${vivos.posicao.nome}`));
      selos.appendChild(
        criarEl(
          'span',
          'selo',
          `${vivos.estadoTurno.acoesAtuais}/${vivos.estadoTurno.acoesMax}A • ${vivos.estadoTurno.bonusAtuais}/${vivos.estadoTurno.bonusMax}B • ${vivos.estadoTurno.reacoesAtuais}/${vivos.estadoTurno.reacoesMax}R`
        )
      );
      if (vivos.maculado?.origemId === 'pigmeu') {
        selos.appendChild(criarEl('span', 'selo', '0% Erro Crít.'));
      }
      if (derrotado) selos.appendChild(criarEl('span', 'selo', 'Derrotado'));
      info.appendChild(selos);

      topo.appendChild(inicBox);
      topo.appendChild(info);

      if (souMestre) {
        const btnRem = criarEl('button', 'btn btn-perigo btn-compacto', '×');
        btnRem.type = 'button';
        btnRem.title = 'Remover do combate';
        btnRem.addEventListener('click', () => {
          core.atualizarCampanhaAtiva((c) => {
            c.combate.combatentes = (c.combate.combatentes || []).filter((x) => x.id !== cmb.id);
            if (c.combate.turnoIndex >= c.combate.combatentes.length) {
              c.combate.turnoIndex = 0;
            }
          });
        });
        topo.appendChild(btnRem);
      }

      card.appendChild(topo);

      /* Barra de PV (Jogadores veem barra dos Maculados; Mestre vê e controla todos) */
      if (souMestre || cmb.tipo === 'maculado') {
        const pvWrap = criarEl('div', 'pilha-sm barra-pv');
        const pvCab = criarEl('div', 'linha-espacada');
        pvCab.appendChild(criarEl('span', 'texto-suave', 'Vida (PV)'));
        pvCab.appendChild(criarEl('strong', '', `${vivos.pvAtual} / ${vivos.pvMax}`));

        const trilho = criarEl('div', 'barra-trilho');
        const preench = criarEl('div', 'barra-preenchimento');
        preench.style.width = `${percentual(vivos.pvAtual, vivos.pvMax)}%`;
        trilho.appendChild(preench);

        pvWrap.appendChild(pvCab);
        pvWrap.appendChild(trilho);

        if (souMestre) {
          const pvBtns = criarEl('div', 'comb-pv-linha');
          [-10, -5, -1, 1, 5, 10].forEach((n) => {
            const b = criarEl('button', 'comb-pv-btn', n > 0 ? `+${n}` : String(n));
            b.type = 'button';
            b.addEventListener('click', () => ajustarPvCombatente(cmb, n));
            pvBtns.appendChild(b);
          });
          pvWrap.appendChild(pvBtns);
        }

        card.appendChild(pvWrap);
      }

      /* Bloco Tático v4.3: Posição de Combate + Contadores de Ações/Bônus/Reações */
      if (souMestre || cmb.tipo === 'maculado') {
        card.appendChild(criarBlocoTaticoCombatente(cmb, vivos, podeControlar));
      }

      /* Bloco de Fases de Chefe (ex.: Guardião do Portão Quebrado Fase 1 / Fase 2) */
      if (souMestre && Array.isArray(cmb.fases) && cmb.fases.length > 1) {
        const faseAtiva = cmb.fases[cmb.faseAtual || 0] || cmb.fases[0];
        const fasesBox = criarEl('div', 'comb-chefe-fases');
        fasesBox.appendChild(criarEl('strong', '', `Fases do Chefe — Ativa: ${faseAtiva.nome}`));

        const btnsFase = criarEl('div', 'comb-fase-btns');
        cmb.fases.forEach((f, fIdx) => {
          const b = criarEl(
            'button',
            `comb-fase-btn${fIdx === (cmb.faseAtual || 0) ? ' ativa' : ''}`,
            f.nome
          );
          b.type = 'button';
          b.addEventListener('click', () => {
            if (fIdx !== (cmb.faseAtual || 0)) trocarFaseChefe(cmb, fIdx);
          });
          btnsFase.appendChild(b);
        });
        fasesBox.appendChild(btnsFase);

        if (faseAtiva.gatilho) {
          fasesBox.appendChild(criarEl('p', 'texto-suave', `Gatilho: ${faseAtiva.gatilho}`));
        }
        if (faseAtiva.descricao) {
          fasesBox.appendChild(criarEl('p', 'texto-suave', faseAtiva.descricao));
        }
        card.appendChild(fasesBox);
      }

      /* Ataques Rápidos de Ameaças / Chefes (Apenas Mestre — já com bônus/penalidade da Posição) */
      if (souMestre && cmb.tipo !== 'maculado' && Array.isArray(cmb.ataques) && cmb.ataques.length > 0) {
        const atksBox = criarEl('div', 'comb-ataques-mini');
        const modPosAc = Number(vivos.posicao.mods?.acerto || 0);
        const modPosDn = Number(vivos.posicao.mods?.dano || 0);

        cmb.ataques.forEach((atk) => {
          const acertoEfetivo = Number(atk.bonusAcerto || 0) + modPosAc;
          const danoEfetivo = Number(atk.bonusDano || 0) + modPosDn;

          const row = criarEl('div', 'comb-atk-linha');
          const esq = criarEl('div', '');
          esq.appendChild(criarEl('strong', '', atk.nome));
          const sub = `Acerto ${formatarSinal(acertoEfetivo)} • ${atk.qtdDados}d20${danoEfetivo ? ` ${formatarSinal(danoEfetivo)}` : ''}${atk.tipoDano ? ` (${atk.tipoDano})` : ''}`;
          esq.appendChild(criarEl('div', 'texto-suave', sub));

          const btns = criarEl('div', 'linha');
          const bAc = criarEl('button', 'btn btn-dourado btn-compacto', 'Acerto');
          bAc.type = 'button';
          bAc.addEventListener('click', () => rolarAtaqueInimigo(cmb, atk, 'acerto'));

          const bDn = criarEl('button', 'btn btn-contorno btn-compacto', 'Dano');
          bDn.type = 'button';
          bDn.addEventListener('click', () => rolarAtaqueInimigo(cmb, atk, 'dano'));

          btns.appendChild(bAc);
          btns.appendChild(bDn);
          row.appendChild(esq);
          row.appendChild(btns);
          atksBox.appendChild(row);
        });
        card.appendChild(atksBox);
      }

      /* Link rápido para ficha se for Maculado */
      if (cmb.tipo === 'maculado' && cmb.refId) {
        const link = criarEl('a', 'btn btn-fantasma btn-compacto', 'Abrir Ficha');
        link.href = `ficha.html?id=${encodeURIComponent(cmb.refId)}`;
        card.appendChild(link);
      }

      lista.appendChild(card);
    });

    container.appendChild(lista);
  }

  window.NOVA_CAMP_COMBATE = {
    renderizar
  };
})();
