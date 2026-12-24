/* =========================================================
   N.O.V.A • COROA DE CINZAS — STORAGE & LISTA DE MACULADOS (v4.4)
   Arquivo: js/maculados-lista.js
   Depende de: js/menu-atalhos.js, dados/sistema-config.js,
               dados/temporadas.js, dados/origens.js,
               dados/acoes-universais.js, dados/classes/registro.js
   Exporta: window.NOVA_MACULADOS e window.NOVA.maculados
   ========================================================= */

(function () {
  'use strict';

  const CHAVE_STORAGE = 'nova_maculados_v1';

  /* ---------- Utilitários Base ---------- */
  function gerarId(prefixo = 'mac') {
    const aleat = Math.random().toString(36).slice(2, 8);
    return `${prefixo}_${Date.now().toString(36)}_${aleat}`;
  }

  function getUsuarioAtual() {
    if (window.NOVA && window.NOVA.auth && typeof window.NOVA.auth.getUsuario === 'function') {
      return window.NOVA.auth.getUsuario();
    }
    return { uid: null, isVisitante: true, nome: 'Visitante', email: '' };
  }

  function fmtNumero(valor) {
    if (window.NOVA_SISTEMA?.formatarNumero) {
      return window.NOVA_SISTEMA.formatarNumero(valor);
    }
    return Math.floor(Number(valor) || 0).toLocaleString('pt-BR');
  }

  function custoProximoNivelSeguro(nivel = 1) {
    const nv = Math.max(1, Math.floor(Number(nivel) || 1));
    if (window.NOVA_SISTEMA?.calcularCustoNivel) {
      return window.NOVA_SISTEMA.calcularCustoNivel(nv);
    }
    return 500;
  }

  function lerTodosBruto() {
    try {
      const bruto = localStorage.getItem(CHAVE_STORAGE);
      const lista = JSON.parse(bruto || '[]');
      return Array.isArray(lista) ? lista : [];
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao ler Maculados do armazenamento local:', erro);
      return [];
    }
  }

  function gravarTodosBruto(lista) {
    try {
      localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista));
      return true;
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao salvar Maculados (limite de espaço?):', erro);
      if (window.NOVA && window.NOVA.toast) {
        window.NOVA.toast('Erro ao salvar localmente. Tente usar uma imagem menor.');
      }
      return false;
    }
  }

  function inferirLinhagemId(dados = {}) {
    if (dados.linhagemElementalId) {
      return String(dados.linhagemElementalId).trim().toLowerCase();
    }
    const nome = String(dados.linhagemElemental || '').trim().toLowerCase();
    if (!nome) return '';
    const lista = window.NOVA_ORIGENS?.LINHAGENS_ARISTOCRATA || [];
    const achada = lista.find(
      (l) => l.id === nome || String(l.nome || '').toLowerCase() === nome
    );
    return achada ? achada.id : '';
  }

  function obterPosicaoSegura(posicaoId = 'neutra') {
    if (window.NOVA_ACOES && typeof window.NOVA_ACOES.obterPosicao === 'function') {
      return window.NOVA_ACOES.obterPosicao(posicaoId);
    }
    const mapaFallback = {
      neutra: {
        id: 'neutra',
        nome: 'Neutra',
        resumo: 'Sem bônus ou penalidades.',
        mods: { acerto: 0, dano: 0, defesa: 0, bloqueio: 0, esquiva: 0, movimento: 0 }
      },
      ataque: {
        id: 'ataque',
        nome: 'Ataque',
        resumo: '+2 Acerto e +2 Dano | -2 Defesa, Bloqueio e Esquiva.',
        mods: { acerto: 2, dano: 2, defesa: -2, bloqueio: -2, esquiva: -2, movimento: 0 }
      },
      defesa: {
        id: 'defesa',
        nome: 'Defesa',
        resumo: '+2 Defesa, Bloqueio e Esquiva | -2 Acerto e -3m Movimento.',
        mods: { acerto: -2, dano: 0, defesa: 2, bloqueio: 2, esquiva: 2, movimento: -3 }
      }
    };
    return mapaFallback[posicaoId] || mapaFallback.neutra;
  }

  function calcularEconomiaSegura(maculado) {
    if (window.NOVA_ACOES && typeof window.NOVA_ACOES.calcularEconomiaTurno === 'function') {
      return window.NOVA_ACOES.calcularEconomiaTurno(maculado);
    }
    const origem = String(maculado?.origemId || '').trim().toLowerCase();
    return {
      acoes: Math.max(1, (origem === 'pigmeu' ? 2 : 1) + Number(maculado?.acoesExtras || 0)),
      acoesBonus: Math.max(1, (origem === 'aristocrata' ? 2 : 1) + Number(maculado?.acoesBonusExtras || 0)),
      reacoes: Math.max(1, 1 + Number(maculado?.reacoesExtras || 0))
    };
  }

  /* ---------- Cálculo de Bônus de Equipamentos, Especialização, Traço & Posição ---------- */
  function somarBonusEquipados(maculado) {
    const extras = {
      pv: 0,
      pm: 0,
      est: 0,
      armadura: 0,
      escudo: 0,
      defesaOutros: Number(maculado?.defesaOutros || 0),
      carga: 0,
      movimento: 0
    };

    const inventario = Array.isArray(maculado?.inventario) ? maculado.inventario : [];
    inventario.forEach((item) => {
      if (!item || !item.equipado || !item.bonus || typeof item.bonus !== 'object') return;
      extras.pv += Number(item.bonus.pv || 0);
      extras.pm += Number(item.bonus.pm || 0);
      extras.est += Number(item.bonus.est || 0);
      extras.armadura += Number(item.bonus.armadura || 0);
      extras.escudo += Number(item.bonus.escudo || 0);
      extras.defesaOutros += Number(item.bonus.defesaOutros || 0);
      extras.carga += Number(item.bonus.carga || 0);
      extras.movimento += Number(item.bonus.movimento || 0);
    });

    // Bônus planos de Especialização (ex.: PM/PV/Defesa/Movimento)
    if (maculado?.especializacaoId && window.NOVA_CLASSES?.obterEspecializacao) {
      const esp = window.NOVA_CLASSES.obterEspecializacao(maculado.classeId, maculado.especializacaoId);
      if (esp && esp.bonus && typeof esp.bonus === 'object') {
        extras.pv += Number(esp.bonus.pv || 0);
        extras.pm += Number(esp.bonus.pm || 0);
        extras.est += Number(esp.bonus.est || 0);
        extras.defesaOutros += Number(esp.bonus.defesaOutros || 0);
        extras.movimento += Number(esp.bonus.movimento || 0);
      }
    }

    return extras;
  }

  function calcularStatsEfetivos(maculado) {
    const sistema = window.NOVA_SISTEMA;
    const statsBase = sistema
      ? sistema.criarStatsPadrao(maculado?.stats || {})
      : { VIG: 10, MEN: 10, FTD: 10, FOR: 10, DES: 10, INT: 10, FE: 10, ARC: 10, ...(maculado?.stats || {}) };

    const bonusTraco = { VIG: 0, MEN: 0, FTD: 0, FOR: 0, DES: 0, INT: 0, FE: 0, ARC: 0 };
    const origemId = String(maculado?.origemId || '').trim().toLowerCase();

    if (
      origemId === 'pigmeu' &&
      maculado?.pigmeuTracoId &&
      window.NOVA_ORIGENS &&
      typeof window.NOVA_ORIGENS.calcularBonusTracoPigmeu === 'function'
    ) {
      const calc = window.NOVA_ORIGENS.calcularBonusTracoPigmeu(
        statsBase,
        maculado.pigmeuTracoId,
        maculado.pigmeuStatBonusLivre || ''
      );
      Object.keys(bonusTraco).forEach((k) => {
        bonusTraco[k] = Number(calc[k] || 0);
      });
    }

    const stats = {};
    Object.keys(statsBase).forEach((k) => {
      stats[k] = Number(statsBase[k] || 10) + Number(bonusTraco[k] || 0);
    });

    return { statsBase, bonusTraco, stats };
  }

  function calcularResumo(maculado) {
    const sistema = window.NOVA_SISTEMA;
    const { statsBase, bonusTraco, stats } = calcularStatsEfetivos(maculado);

    const extrasEquip = somarBonusEquipados(maculado);
    const posicao = obterPosicaoSegura(maculado?.posicaoCombate || 'neutra');
    const posicaoMods = posicao.mods || { acerto: 0, dano: 0, defesa: 0, bloqueio: 0, esquiva: 0, movimento: 0 };
    const economiaTurno = calcularEconomiaSegura(maculado);

    const extras = {
      ...extrasEquip,
      defesaOutros: extrasEquip.defesaOutros + Number(posicaoMods.defesa || 0),
      movimento: extrasEquip.movimento + Number(posicaoMods.movimento || 0)
    };

    const recursos = sistema
      ? { ...sistema.calcularRecursos(stats, extras, maculado?.origemId || '') }
      : {
          pvMax: (stats.VIG || 10) * 5 + extras.pv,
          pmMax: (stats.MEN || 10) * 3 + extras.pm,
          estMax: (stats.FTD || 10) * 3 + extras.est,
          defesa: 10 + extras.armadura + extras.escudo + extras.defesaOutros,
          movimentoMetros: Math.max(1.5, (maculado?.origemId === 'elfo' ? 12 : 9) + extras.movimento),
          movimentoQuadrados: Math.floor(Math.max(1.5, (maculado?.origemId === 'elfo' ? 12 : 9) + extras.movimento) / 1.5),
          cargaMax: (stats.FTD || 10) * 5
        };

    // Especialização Paladino (+10% PV Máximo oficial v4.4)
    let paladinoPvAplicado = false;
    if (String(maculado?.especializacaoId || '').toLowerCase() === 'paladino') {
      const bonusPctPv = Math.floor(recursos.pvMax * 0.1);
      recursos.pvMax += bonusPctPv;
      paladinoPvAplicado = true;
    }

    const pvAtual = maculado?.recursosAtuais?.pv !== undefined
      ? Number(maculado.recursosAtuais.pv)
      : recursos.pvMax;
    const pmAtual = maculado?.recursosAtuais?.pm !== undefined
      ? Number(maculado.recursosAtuais.pm)
      : recursos.pmMax;
    const estAtual = maculado?.recursosAtuais?.est !== undefined
      ? Number(maculado.recursosAtuais.est)
      : recursos.estMax;

    const inventario = Array.isArray(maculado?.inventario) ? maculado.inventario : [];
    const pesoAtual = inventario.reduce((acc, item) => {
      const qtd = Number(item?.quantidade ?? 1);
      const peso = Number(item?.peso ?? 0);
      return acc + (Number.isFinite(qtd) && Number.isFinite(peso) ? qtd * peso : 0);
    }, 0);

    const nivelAtual = Math.max(1, Math.floor(Number(maculado?.nivel || 1)));
    const saldoChroma = Math.max(0, Math.floor(Number(maculado?.chroma || 0)));
    const custoProximoNivel = custoProximoNivelSeguro(nivelAtual);
    const bonusChromaFeiticeiro = window.NOVA_SISTEMA?.calcularBonusChromaFeiticeiro
      ? window.NOVA_SISTEMA.calcularBonusChromaFeiticeiro(maculado?.classeId, stats.ARC ?? 10)
      : 0;

    return {
      stats,
      statsBase,
      bonusTraco,
      extras,
      posicao,
      posicaoMods,
      economiaTurno,
      recursos,
      _paladinoPvAplicado: paladinoPvAplicado,
      pvAtual: Math.max(0, pvAtual),
      pmAtual: Math.max(0, pmAtual),
      estAtual: Math.max(0, estAtual),
      pesoAtual: Math.round(pesoAtual * 10) / 10,
      custoProximoNivel,
      prontoEvoluir: saldoChroma >= custoProximoNivel,
      bonusChromaFeiticeiro
    };
  }

  /* ---------- Normalização de Registro ---------- */
  function normalizarMaculado(dados = {}) {
    const usuario = getUsuarioAtual();
    const agora = new Date().toISOString();
    const id = dados.id || gerarId('mac');
    const posicaoValida = ['neutra', 'ataque', 'defesa'].includes(dados.posicaoCombate)
      ? dados.posicaoCombate
      : 'neutra';

    // Migração transparente de fichas legadas com classeId === 'paladino'
    let classeId = String(dados.classeId || 'guerreiro').trim().toLowerCase();
    let classeNome = dados.classeNome || '';
    let especializacaoId = String(dados.especializacaoId || '').trim().toLowerCase();
    let especializacaoNome = dados.especializacaoNome || '';

    if (classeId === 'paladino') {
      classeId = 'guerreiro';
      classeNome = 'Guerreiro';
      if (!especializacaoId) {
        especializacaoId = 'paladino';
        especializacaoNome = 'Paladino';
      }
    }

    if (especializacaoId && !especializacaoNome && window.NOVA_CLASSES?.obterEspecializacao) {
      const esp = window.NOVA_CLASSES.obterEspecializacao(classeId, especializacaoId);
      if (esp) especializacaoNome = esp.nome;
    }

    const acoesBase = Array.isArray(dados.acoesBase) && dados.acoesBase.length > 0
      ? dados.acoesBase
      : (window.NOVA_ACOES ? window.NOVA_ACOES.listarAcoes() : []);

    const base = {
      id,
      donoUid: dados.donoUid || usuario.uid || 'visitante',
      nome: (dados.nome || 'Maculado Sem Nome').trim(),
      jogador: (dados.jogador || usuario.nome || 'Visitante').trim(),
      objetivo: (dados.objetivo || '').trim(),
      temporadaId: dados.temporadaId || 'temp1',
      classeId,
      classeNome,
      especializacaoId,
      especializacaoNome,
      origemId: dados.origemId || 'humano',
      origemNome: dados.origemNome || '',
      linhagemElementalId: inferirLinhagemId(dados),
      linhagemElemental: dados.linhagemElemental || '',
      periciaLivreHumano: dados.periciaLivreHumano || '',
      elfoGracaNivel: Math.min(3, Math.max(1, Math.floor(Number(dados.elfoGracaNivel) || 1))),
      aristocrataHabilidadesLinhagem: Array.isArray(dados.aristocrataHabilidadesLinhagem)
        ? dados.aristocrataHabilidadesLinhagem.slice()
        : [],
      pigmeuTracoId: dados.pigmeuTracoId || '',
      pigmeuStatBonusLivre: dados.pigmeuStatBonusLivre || '',
      nivel: Math.max(1, Math.floor(Number(dados.nivel) || 1)),
      chroma: Math.max(0, Math.floor(Number(dados.chroma) || 0)),
      pontosAtributoLivres: Math.max(0, Math.floor(Number(dados.pontosAtributoLivres) || 0)),
      retrato: dados.retrato || '',
      tokenImagem: dados.tokenImagem || '',
      tokenBorda: dados.tokenBorda || '#c9a255',
      stats: window.NOVA_SISTEMA
        ? window.NOVA_SISTEMA.criarStatsPadrao(dados.stats || {})
        : { ...(dados.stats || {}) },
      posicaoCombate: posicaoValida,
      acoesExtras: Number(dados.acoesExtras || 0),
      acoesBonusExtras: Number(dados.acoesBonusExtras || 0),
      reacoesExtras: Number(dados.reacoesExtras || 0),
      acoesBase,
      defesaOutros: Number(dados.defesaOutros || 0),
      bloqueioBonus: Number(dados.bloqueioBonus || 0),
      esquivaBonus: Number(dados.esquivaBonus || 0),
      protecao: (dados.protecao || '').trim(),
      resistencias: (dados.resistencias || '').trim(),
      proficiencias: (dados.proficiencias || '').trim(),
      pericias: dados.pericias && typeof dados.pericias === 'object' ? { ...dados.pericias } : {},
      frascos: {
        vidaAtual: Number(dados.frascos?.vidaAtual ?? 3),
        vidaMax: Number(dados.frascos?.vidaMax ?? 3),
        focoAtual: Number(dados.frascos?.focoAtual ?? 2),
        focoMax: Number(dados.frascos?.focoMax ?? 2)
      },
      fragmentosGraca: {
        atual: Number(dados.fragmentosGraca?.atual ?? 3),
        max: Number(dados.fragmentosGraca?.max ?? 3)
      },
      ataques: Array.isArray(dados.ataques) ? dados.ataques : [],
      habilidades: Array.isArray(dados.habilidades) ? dados.habilidades : [],
      gracas: Array.isArray(dados.gracas) ? dados.gracas : [],
      inventario: Array.isArray(dados.inventario) ? dados.inventario : [],
      condicoes: Array.isArray(dados.condicoes) ? dados.condicoes : [],
      notasMestre: dados.notasMestre || '',
      criadoEm: dados.criadoEm || agora,
      atualizadoEm: agora
    };

    const eco = calcularEconomiaSegura(base);
    const estAnt = dados.estadoTurno && typeof dados.estadoTurno === 'object' ? dados.estadoTurno : null;
    base.estadoTurno = {
      posicao: base.posicaoCombate,
      trocouPosicaoNoTurno: Boolean(estAnt?.trocouPosicaoNoTurno),
      acoesMax: eco.acoes,
      acoesAtuais: estAnt?.acoesAtuais !== undefined ? Math.max(0, Math.min(eco.acoes, Number(estAnt.acoesAtuais))) : eco.acoes,
      bonusMax: eco.acoesBonus,
      bonusAtuais: estAnt?.bonusAtuais !== undefined ? Math.max(0, Math.min(eco.acoesBonus, Number(estAnt.bonusAtuais))) : eco.acoesBonus,
      reacoesMax: eco.reacoes,
      reacoesAtuais: estAnt?.reacoesAtuais !== undefined ? Math.max(0, Math.min(eco.reacoes, Number(estAnt.reacoesAtuais))) : eco.reacoes
    };

    const resumo = calcularResumo(base);
    base.recursosAtuais = {
      pv: dados.recursosAtuais?.pv !== undefined ? Number(dados.recursosAtuais.pv) : resumo.recursos.pvMax,
      pm: dados.recursosAtuais?.pm !== undefined ? Number(dados.recursosAtuais.pm) : resumo.recursos.pmMax,
      est: dados.recursosAtuais?.est !== undefined ? Number(dados.recursosAtuais.est) : resumo.recursos.estMax
    };

    return base;
  }

  /* ---------- CRUD Local ---------- */
  function listarTodos() {
    return lerTodosBruto().sort((a, b) =>
      String(b.atualizadoEm || '').localeCompare(String(a.atualizadoEm || ''))
    );
  }

  function listarDoUsuario() {
    const usuario = getUsuarioAtual();
    const todos = listarTodos();

    if (!usuario.isVisitante && usuario.uid) {
      return todos.filter((m) =>
        m.donoUid === usuario.uid || !m.donoUid || m.donoUid === 'visitante'
      );
    }

    return todos.filter((m) => !m.donoUid || m.donoUid === 'visitante');
  }

  function obterPorId(id) {
    if (!id) return null;
    return lerTodosBruto().find((m) => m.id === id) || null;
  }

  function salvar(dados) {
    const registro = normalizarMaculado(dados);
    const lista = lerTodosBruto();
    const indice = lista.findIndex((m) => m.id === registro.id);

    if (indice >= 0) {
      lista[indice] = registro;
    } else {
      lista.unshift(registro);
    }

    if (!gravarTodosBruto(lista)) return null;
    window.dispatchEvent(new CustomEvent('nova:maculados-mudou', { detail: { id: registro.id } }));
    return registro;
  }

  function remover(id) {
    const lista = lerTodosBruto();
    const novaLista = lista.filter((m) => m.id !== id);
    if (novaLista.length === lista.length) return false;
    const ok = gravarTodosBruto(novaLista);
    if (ok) {
      window.dispatchEvent(new CustomEvent('nova:maculados-mudou', { detail: { removidoId: id } }));
    }
    return ok;
  }

  function duplicar(id) {
    const original = obterPorId(id);
    if (!original) return null;
    const copia = JSON.parse(JSON.stringify(original));
    copia.id = gerarId('mac');
    copia.nome = `${original.nome} (Cópia)`;
    copia.criadoEm = new Date().toISOString();
    return salvar(copia);
  }

  /* ---------- Compressor Leve de Imagem (Galeria Mobile) ---------- */
  function comprimirImagemArquivo(arquivo, maxLado = 320, qualidade = 0.78) {
    return new Promise((resolve, reject) => {
      if (!arquivo || !arquivo.type || !arquivo.type.startsWith('image/')) {
        reject(new Error('Selecione um arquivo de imagem válido.'));
        return;
      }

      const leitor = new FileReader();
      leitor.onerror = () => reject(new Error('Falha ao ler a imagem selecionada.'));
      leitor.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Formato de imagem não suportado.'));
        img.onload = () => {
          let largura = img.width;
          let altura = img.height;

          if (largura > maxLado || altura > maxLado) {
            if (largura >= altura) {
              altura = Math.round((altura * maxLado) / largura);
              largura = maxLado;
            } else {
              largura = Math.round((largura * maxLado) / altura);
              altura = maxLado;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, largura);
          canvas.height = Math.max(1, altura);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

          try {
            const dataUrl = canvas.toDataURL('image/jpeg', qualidade);
            resolve(dataUrl);
          } catch (e) {
            reject(new Error('Não foi possível comprimir a imagem.'));
          }
        };
        img.src = leitor.result;
      };
      leitor.readAsDataURL(arquivo);
    });
  }

  /* ---------- Exporta API de Dados ---------- */
  const API_MACULADOS = {
    CHAVE_STORAGE,
    gerarId,
    listarTodos,
    listarDoUsuario,
    obterPorId,
    salvar,
    remover,
    duplicar,
    somarBonusEquipados,
    calcularStatsEfetivos,
    calcularResumo,
    comprimirImagemArquivo
  };

  window.NOVA_MACULADOS = API_MACULADOS;
  window.NOVA = Object.assign(window.NOVA || {}, { maculados: API_MACULADOS });

  /* =========================================================
     INTERFACE DA TELA DE LISTA (somente em maculados.html)
     ========================================================= */
  let els = {};
  let termoBusca = '';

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

  function resolverNomeClasse(maculado) {
    let base = maculado.classeNome;
    if (!base) {
      const cls = window.NOVA_CLASSES?.obterPorId(maculado.classeId);
      base = cls ? cls.nome : (maculado.classeId || 'Sem classe');
    }
    if (maculado.especializacaoNome) {
      return `${base} (${maculado.especializacaoNome})`;
    }
    if (maculado.especializacaoId && window.NOVA_CLASSES?.obterEspecializacao) {
      const esp = window.NOVA_CLASSES.obterEspecializacao(maculado.classeId, maculado.especializacaoId);
      if (esp) return `${base} (${esp.nome})`;
    }
    return base;
  }

  function resolverNomeOrigem(maculado) {
    if (maculado.origemNome) return maculado.origemNome;
    const orig = window.NOVA_ORIGENS?.obterPorId(maculado.origemId);
    return orig ? orig.nome : (maculado.origemId || 'Sem origem');
  }

  function criarMiniBarra(rotulo, classeTipo, atual, max) {
    const item = criarEl('div', `mac-mini-item ${classeTipo}`);
    const cab = criarEl('div', 'mac-mini-rotulo');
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

  function criarCartaoMaculado(maculado) {
    const resumo = calcularResumo(maculado);
    const nomeClasse = resolverNomeClasse(maculado);
    const nomeOrigem = resolverNomeOrigem(maculado);
    const temp = window.NOVA_TEMPORADAS?.obterPorId(maculado.temporadaId);
    const eco = resumo.economiaTurno;

    const card = criarEl('article', 'mac-card');

    /* Topo com retrato e metadados */
    const topo = criarEl('div', 'mac-card-topo');
    const avatar = criarEl('div', 'mac-avatar');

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

    const meta = criarEl('div', 'mac-card-meta');
    meta.appendChild(criarEl('div', 'mac-card-nome', maculado.nome));
    meta.appendChild(criarEl('div', 'mac-card-sub', `${nomeClasse} • ${nomeOrigem}`));

    const selos = criarEl('div', 'mac-card-selos');
    selos.appendChild(criarEl('span', 'selo selo-dourado', `Nív. ${maculado.nivel || 1}`));
    selos.appendChild(
      criarEl(
        'span',
        `selo${resumo.prontoEvoluir ? ' selo-dourado' : ''}`,
        resumo.prontoEvoluir
          ? `Pronto Nív. ${(maculado.nivel || 1) + 1} ★`
          : `${fmtNumero(maculado.chroma || 0)} / ${fmtNumero(resumo.custoProximoNivel)} Chroma`
      )
    );
    selos.appendChild(criarEl('span', 'selo', `${eco.acoes}A • ${eco.acoesBonus}B • ${eco.reacoes}R`));
    if (temp) {
      selos.appendChild(criarEl('span', 'selo', `Temp. ${temp.numeroRomano}`));
    }
    if (maculado.jogador) {
      selos.appendChild(criarEl('span', 'selo', maculado.jogador));
    }
    meta.appendChild(selos);

    topo.appendChild(avatar);
    topo.appendChild(meta);

    /* Mini barras PV / PM / EST */
    const miniBarras = criarEl('div', 'mac-mini-barras');
    miniBarras.appendChild(criarMiniBarra('PV', 'barra-pv', resumo.pvAtual, resumo.recursos.pvMax));
    miniBarras.appendChild(criarMiniBarra('PM', 'barra-pm', resumo.pmAtual, resumo.recursos.pmMax));
    miniBarras.appendChild(criarMiniBarra('EST', 'barra-est', resumo.estAtual, resumo.recursos.estMax));

    /* Ações */
    const acoes = criarEl('div', 'mac-card-acoes');

    const linkFicha = criarEl('a', 'btn btn-dourado btn-acessar', 'Acessar Ficha');
    linkFicha.href = `ficha.html?id=${encodeURIComponent(maculado.id)}`;

    const btnDup = criarEl('button', 'btn btn-fantasma btn-icone', 'Duplicar');
    btnDup.type = 'button';
    btnDup.addEventListener('click', () => {
      const novo = duplicar(maculado.id);
      if (novo) {
        renderizarLista();
        window.NOVA?.toast?.(`Cópia criada: ${novo.nome}`);
      }
    });

    const btnDel = criarEl('button', 'btn btn-perigo btn-icone', 'Excluir');
    btnDel.type = 'button';
    btnDel.addEventListener('click', () => {
      const ok = window.confirm(`Deseja realmente excluir o Maculado "${maculado.nome}"?`);
      if (!ok) return;
      if (remover(maculado.id)) {
        renderizarLista();
        window.NOVA?.toast?.(`"${maculado.nome}" foi removido.`);
      }
    });

    acoes.appendChild(linkFicha);
    acoes.appendChild(btnDup);
    acoes.appendChild(btnDel);

    card.appendChild(topo);
    card.appendChild(miniBarras);
    card.appendChild(acoes);
    return card;
  }

  function renderizarLista() {
    if (!els.lista) return;

    const todos = listarDoUsuario();
    const busca = termoBusca.trim().toLowerCase();

    const filtrados = busca
      ? todos.filter((m) => {
          const texto = [
            m.nome,
            m.jogador,
            resolverNomeClasse(m),
            resolverNomeOrigem(m)
          ].join(' ').toLowerCase();
          return texto.includes(busca);
        })
      : todos;

    if (els.contador) {
      els.contador.textContent = `${todos.length} ${todos.length === 1 ? 'Maculado' : 'Maculados'}`;
    }

    els.lista.textContent = '';

    if (filtrados.length === 0) {
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl(
          'p',
          '',
          todos.length === 0
            ? 'Nenhum Maculado forjado ainda nesta conta.'
            : 'Nenhum Maculado encontrado para essa busca.'
        )
      );

      if (todos.length === 0) {
        const btnCriarVazio = criarEl('button', 'btn btn-dourado', '+ Criar Primeiro Maculado');
        btnCriarVazio.type = 'button';
        btnCriarVazio.addEventListener('click', () => abrirCriador());
        vazio.appendChild(btnCriarVazio);
      }

      els.lista.appendChild(vazio);
      return;
    }

    filtrados.forEach((maculado) => {
      els.lista.appendChild(criarCartaoMaculado(maculado));
    });
  }

  /* ---------- Alternância entre Lista e Criador ---------- */
  function mostrarLista() {
    if (els.telaLista) els.telaLista.classList.remove('oculto');
    if (els.telaCriador) els.telaCriador.classList.add('oculto');
    renderizarLista();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function abrirCriador() {
    if (els.telaLista) els.telaLista.classList.add('oculto');
    if (els.telaCriador) els.telaCriador.classList.remove('oculto');
    window.dispatchEvent(new CustomEvent('nova:abrir-criador-maculado'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  window.NOVA_MACULADOS_UI = {
    mostrarLista,
    abrirCriador,
    renderizarLista
  };

  /* ---------- Inicialização (somente quando a página possui a lista) ---------- */
  function iniciarTelaLista() {
    const listaEl = document.getElementById('mac-lista-container');
    if (!listaEl) return;

    els = {
      telaLista: document.getElementById('tela-lista-maculados'),
      telaCriador: document.getElementById('tela-criador-maculado'),
      busca: document.getElementById('mac-busca'),
      contador: document.getElementById('mac-contador'),
      lista: listaEl,
      btnNovo: document.getElementById('btn-novo-maculado')
    };

    if (els.busca) {
      els.busca.addEventListener('input', (e) => {
        termoBusca = e.target.value || '';
        renderizarLista();
      });
    }

    if (els.btnNovo) {
      els.btnNovo.addEventListener('click', abrirCriador);
    }

    window.addEventListener('nova:auth-mudou', renderizarLista);
    window.addEventListener('nova:maculados-mudou', renderizarLista);

    const params = new URLSearchParams(window.location.search);
    if (params.get('novo') === '1') {
      abrirCriador();
    } else {
      renderizarLista();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarTelaLista);
  } else {
    iniciarTelaLista();
  }
})();
