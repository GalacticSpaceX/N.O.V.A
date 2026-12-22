/* =========================================================
   N.O.V.A • COROA DE CINZAS — ABAS INTERNAS DA FICHA ABERTA
   Arquivo: js/ficha-abas.js
   Depende de: dados/sistema-config.js, dados/homebrew/pacote-teste.js,
               js/maculados-lista.js, js/ficha-core.js
   Exporta: window.NOVA_FICHA_ABAS
   ========================================================= */

(function () {
  'use strict';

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
    movimento: 'Mov. (m)'
  };

  const filtros = {
    periciaBusca: '',
    periciaSoTreinadas: false,
    habFonte: 'todas'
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

  function formatarSigla(attrId) {
    if (!attrId) return '';
    return attrId === 'FE' ? 'FÉ' : attrId;
  }

  function formatarTipoAcao(tipo) {
    return ROTULOS_ACAO[tipo] || tipo || 'Ação';
  }

  /* Tenta descontar custos no formato "6 PM" ou "5 EST" */
  function tentarGastarCusto(custoTexto, nomeAcao) {
    const core = getCore();
    const m = core.getMaculado();
    if (!m || !custoTexto) return;

    const match = String(custoTexto).match(/(\d+)\s*(PM|EST|PV)/i);
    if (!match) {
      window.NOVA?.toast?.(`${nomeAcao} ativada (${custoTexto}).`);
      return;
    }

    const qtd = Number(match[1]);
    const rec = match[2].toLowerCase();
    const atual = Number(m.recursosAtuais?.[rec] ?? 0);

    if (qtd <= 0) {
      window.NOVA?.toast?.(`${nomeAcao} executada (sem custo).`);
      return;
    }

    if (atual < qtd) {
      window.NOVA?.toast?.(
        `${rec.toUpperCase()} insuficiente para ${nomeAcao} (precisa de ${qtd}, atual: ${atual}).`
      );
      return;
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

  function formatarListaBonus(bonus) {
    if (!bonus || typeof bonus !== 'object') return [];
    const lista = [];
    Object.entries(bonus).forEach(([chave, valor]) => {
      const num = Number(valor || 0);
      if (!num) return;
      const sinal = num > 0 ? `+${num}` : String(num);
      const rotulo = ROTULOS_BONUS[chave] || chave;
      lista.push(`${sinal} ${rotulo}`);
    });
    return lista;
  }

  /* =========================================================
     ABA 1: OS 8 ATRIBUTOS + NOTAS DE DEFESA/PROFICIÊNCIAS
     ========================================================= */
  function renderizarAbaAtributos(container) {
    const core = getCore();
    const sistema = getSistema();
    const m = core.getMaculado();
    const stats = core.getResumo().stats;

    const soma = Object.values(stats).reduce((acc, n) => acc + Number(n || 0), 0);

    const cab = criarEl('div', 'linha-espacada');
    const tit = criarEl('div', '');
    tit.appendChild(criarEl('h2', '', 'Atributos (8 Stats)'));
    tit.appendChild(
      criarEl('p', 'texto-suave', `Soma atual: ${soma} pts • Toque em Teste ou Poder para rolar.`)
    );
    cab.appendChild(tit);
    container.appendChild(cab);

    const grid = criarEl('div', 'ficha-stats-grid');

    sistema.ATRIBUTOS.forEach((attr) => {
      const valor = stats[attr.id] ?? 10;
      const teste = sistema.calcularTesteStat(valor);
      const dano = sistema.calcularEscalaDano(valor);

      const card = criarEl('div', 'ficha-stat-card');

      const topo = criarEl('div', 'ficha-stat-cab');
      topo.appendChild(criarEl('span', 'ficha-stat-sigla', attr.sigla));
      topo.appendChild(criarEl('span', 'ficha-stat-nome', attr.nome));
      card.appendChild(topo);

      const ctrl = criarEl('div', 'ficha-stat-controle');
      const btnMenos = criarEl('button', 'ficha-stat-btn', '−');
      btnMenos.type = 'button';
      btnMenos.setAttribute('aria-label', `Diminuir ${attr.nome}`);
      btnMenos.addEventListener('click', () => {
        core.salvarEAtualizar((mac) => {
          mac.stats = { ...mac.stats, [attr.id]: Math.max(1, valor - 1) };
        });
      });

      const num = criarEl('span', 'ficha-stat-num', String(valor));

      const btnMais = criarEl('button', 'ficha-stat-btn', '+');
      btnMais.type = 'button';
      btnMais.setAttribute('aria-label', `Aumentar ${attr.nome}`);
      btnMais.addEventListener('click', () => {
        core.salvarEAtualizar((mac) => {
          mac.stats = { ...mac.stats, [attr.id]: Math.min(99, valor + 1) };
        });
      });

      ctrl.appendChild(btnMenos);
      ctrl.appendChild(num);
      ctrl.appendChild(btnMais);
      card.appendChild(ctrl);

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
          valorStat: valor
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
    const m = core.getMaculado();
    const stats = core.getResumo().stats;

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
     ABA 3: COMBATE, ARMAS EQUIPADAS & AÇÕES DE ARMA
     ========================================================= */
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
    acoesArma,
    onRemover
  }) {
    const core = getCore();
    const sistema = getSistema();
    const stats = core.getResumo().stats;

    const attrId = atributo || 'FOR';
    const valorStat = stats[attrId] ?? 10;
    const testeStat = sistema.calcularTesteStat(valorStat);
    const escalaDano = sistema.calcularEscalaDano(valorStat);

    const modAcertoTotal = testeStat.bonus + Number(bonusAcerto || 0);
    const qtdDados = Number(qtdDadosFixos) > 0 ? Number(qtdDadosFixos) : escalaDano.qtdDados;
    const modDanoTotal = (Number(qtdDadosFixos) > 0 ? 0 : escalaDano.bonus) + Number(bonusDano || 0);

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

    /* Ações de Arma (técnicas próprias acopladas à arma equipada) */
    if (Array.isArray(acoesArma) && acoesArma.length > 0) {
      const listaAcoes = criarEl('div', 'acoes-arma-lista');
      listaAcoes.appendChild(criarEl('span', 'texto-suave', 'Ações de Arma:'));

      acoesArma.forEach((acao) => {
        const sub = criarEl('div', 'acao-arma-subcard');
        const subTopo = criarEl('div', 'acao-arma-topo');
        subTopo.appendChild(
          criarEl('span', '', `${acao.nome} • ${formatarTipoAcao(acao.tipoAcao)}`)
        );

        const btnUsar = criarEl('button', 'btn btn-fantasma btn-compacto', acao.custo || 'Usar');
        btnUsar.type = 'button';
        btnUsar.addEventListener('click', () => tentarGastarCusto(acao.custo, acao.nome));
        subTopo.appendChild(btnUsar);

        sub.appendChild(subTopo);
        if (acao.descricao) {
          sub.appendChild(criarEl('p', 'texto-suave', acao.descricao));
        }
        listaAcoes.appendChild(sub);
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
              id: window.NOVA_MACULADOS.gerarId('atk'),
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
    const stats = core.getResumo().stats;

    const cab = criarEl('div', 'linha-espacada');
    cab.appendChild(criarEl('h2', '', 'Combate'));
    const btnNovo = criarEl('button', 'btn btn-dourado btn-compacto', '+ Novo Ataque');
    btnNovo.type = 'button';
    btnNovo.addEventListener('click', abrirModalNovoAtaque);
    cab.appendChild(btnNovo);
    container.appendChild(cab);

    /* Modificadores Táticos (Defesa Outros, Bloqueio, Esquiva) */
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

    /* Botões Rápidos de Defesa Ativa (Bloqueio / Esquiva) */
    const defAcoes = criarEl('div', 'ataque-acoes-btns');
    const calcPostura = sistema.calcularPericia(
      'postura_bloqueio',
      stats,
      m.pericias?.postura_bloqueio?.treino || 'destreinado',
      Number(m.pericias?.postura_bloqueio?.outros || 0) + Number(m.bloqueioBonus || 0)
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
      Number(m.pericias?.reflexos?.outros || 0) + Number(m.esquivaBonus || 0)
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

    /* Lista Combinada: Armas Equipadas + Ataques Manuais */
    const lista = criarEl('div', 'lista-cards-ficha');

    const armasEquipadas = (m.inventario || []).filter(
      (it) => it && it.equipado && (it.subtipo === 'arma' || it.escalaAtributo)
    );

    armasEquipadas.forEach((arma) => {
      lista.appendChild(criarCardAtaque({
        nome: arma.nome,
        origemTag: 'Equipado',
        atributo: arma.escalaAtributo || arma.statExigido || 'FOR',
        alcance: arma.alcance,
        critico: arma.critico,
        tipoDano: arma.tipoDano,
        custo: arma.custo,
        bonusAcerto: arma.bonusAcerto || 0,
        bonusDano: arma.bonusDano || 0,
        descricao: arma.descricao,
        acoesArma: arma.acoesArma || []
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
        bonusAcerto: atk.bonusAcerto || 0,
        bonusDano: atk.bonusDano || 0,
        descricao: atk.descricao,
        onRemover: () => {
          core.salvarEAtualizar((mac) => {
            mac.ataques = (mac.ataques || []).filter((a) => a.id !== atk.id);
          }, { mensagemToast: `Ataque "${atk.nome}" removido.` });
        }
      }));
    });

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
  }

  /* =========================================================
     ABA 4: HABILIDADES, MAGIAS & GRAÇAS
     ========================================================= */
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
              id: window.NOVA_MACULADOS.gerarId(destino === 'gracas' ? 'grc' : 'hab'),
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
    const stats = core.getResumo().stats;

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

    /* Filtros por Origem */
    const filtrosWrap = criarEl('div', 'hab-filtros');
    [
      { id: 'todas', nome: 'Todas' },
      { id: 'classe', nome: 'Classe' },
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

      /* Botões de Uso e Rolagem */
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
     ABA 5: INVENTÁRIO (PACOTE DE TESTE + EQUIPAR + PESO)
     ========================================================= */
  function abrirModalCatalogoItens() {
    const core = getCore();
    /* Apenas itens Comuns / Públicos: Raros e Ocultos ficam bloqueados para jogadores */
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
            ...formatarListaBonus(item.bonus)
          ].join(' • ');
          info.appendChild(criarEl('span', 'texto-suave', meta));
          if (item.descricao) info.appendChild(criarEl('p', 'texto-suave', item.descricao));

          const btnAdd = criarEl('button', 'btn btn-dourado btn-compacto', 'Pegar');
          btnAdd.type = 'button';
          btnAdd.addEventListener('click', () => {
            core.salvarEAtualizar((mac) => {
              const inv = Array.isArray(mac.inventario) ? mac.inventario : [];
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
        inpNome.placeholder = 'Ex.: Machado Curto, Corda, Anel de Ferro...';

        const selSub = document.createElement('select');
        [
          { id: 'arma', nome: 'Arma' },
          { id: 'armadura', nome: 'Armadura' },
          { id: 'escudo', nome: 'Escudo' },
          { id: 'amuleto', nome: 'Amuleto / Anel' },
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

        const inpEst = document.createElement('input');
        inpEst.type = 'number';
        inpEst.value = '0';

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

        const g3 = criarEl('div', 'modal-grid-2');
        g3.appendChild(campo('Bônus Armadura/Def', inpArmadura));
        g3.appendChild(campo('Bônus PV', inpPv));
        corpo.appendChild(g3);

        corpo.appendChild(campo('Bônus EST', inpEst));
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
          const bEst = Number(inpEst.value) || 0;
          if (bDef) bonus[sub === 'escudo' ? 'escudo' : 'armadura'] = bDef;
          if (bPv) bonus.pv = bPv;
          if (bEst) bonus.est = bEst;

          core.salvarEAtualizar((mac) => {
            const inv = Array.isArray(mac.inventario) ? mac.inventario : [];
            inv.push({
              id: window.NOVA_MACULADOS.gerarId('inv'),
              nome,
              subtipo: sub,
              raridade: 'comum',
              peso: Math.max(0, Number(inpPeso.value) || 0),
              quantidade: Math.max(1, Math.floor(Number(inpQtd.value) || 1)),
              equipado: false,
              escalaAtributo: selEscala.value || (sub === 'arma' ? 'FOR' : ''),
              alcance: sub === 'arma' ? '1,5m' : '',
              critico: sub === 'arma' ? '20 (x2 dados)' : '',
              bonus,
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

  function renderizarAbaInventario(container) {
    const core = getCore();
    const m = core.getMaculado();
    const { recursos, pesoAtual, stats } = core.getResumo();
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

    /* Barra Resumo de Carga */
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
        criarEl('p', '', 'Seu inventário está vazio. Use "+ Catálogo" para testar os equipamentos do pacote inicial.')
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
      esq.appendChild(selos);
      topo.appendChild(esq);

      const btnDel = criarEl('button', 'btn btn-perigo btn-compacto', '×');
      btnDel.type = 'button';
      btnDel.title = 'Remover item';
      btnDel.addEventListener('click', () => {
        core.salvarEAtualizar((mac) => {
          mac.inventario = (mac.inventario || []).filter((x) => x.id !== item.id);
        }, { mensagemToast: `"${item.nome}" removido.` });
      });
      topo.appendChild(btnDel);
      card.appendChild(topo);

      /* Bônus aplicados ao equipar */
      const bonusLista = formatarListaBonus(item.bonus);
      if (bonusLista.length > 0) {
        const bWrap = criarEl('div', 'inv-bonus-lista');
        bonusLista.forEach((txt) => bWrap.appendChild(criarEl('span', 'pilula-bonus', txt)));
        card.appendChild(bWrap);
      }

      /* Alerta de Requisitos */
      const faltando = verificarRequisitos(item.requisitos, stats);
      if (faltando.length > 0) {
        const aviso = criarEl('p', 'texto-suave', `Requisitos pendentes: ${faltando.join(', ')}`);
        aviso.style.color = '#f0a6a9';
        card.appendChild(aviso);
      }

      if (item.descricao) {
        card.appendChild(criarEl('p', 'texto-suave', item.descricao));
      }

      /* Rodapé: Equipar, Quantidade, Consumir */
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
              : `"${item.nome}" equipado (bônus aplicados).`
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

  window.NOVA_FICHA_ABAS = { renderizar };
})();
