/* =========================================================
   N.O.V.A • COROA DE CINZAS — NÚCLEO DA FICHA ABERTA
   Arquivo: js/ficha-core.js
   Depende de: js/menu-atalhos.js, dados/sistema-config.js,
               dados/temporadas.js, dados/origens.js,
               dados/classes/registro.js, js/maculados-lista.js
   Exporta: window.NOVA_FICHA e window.NOVA.ficha
   ========================================================= */

(function () {
  'use strict';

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

  /* ---------- Utilitários DOM ---------- */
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

  function aplicarLimitesRecursos(maculado) {
    const resumo = window.NOVA_MACULADOS.calcularResumo(maculado);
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

    estado.maculado = salvo;
    estado.resumo = window.NOVA_MACULADOS.calcularResumo(salvo);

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

  /* ---------- Ações de Recursos, Frascos e Descansos ---------- */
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
    /* Recuperação base sugerida: 40% do máximo (mínimo 15 PV ou 10 PM) */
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

  function fazerDescanso(tipo) {
    if (!estado.maculado) return;

    if (tipo === 'curto') {
      const ok = window.confirm(
        'Realizar Descanso Curto?\nRecupera 50% de PV e PM máximos e 100% de Estamina.'
      );
      if (!ok) return;

      salvarEAtualizar((m) => {
        const res = window.NOVA_MACULADOS.calcularResumo(m).recursos;
        const pvNovo = Math.min(res.pvMax, Number(m.recursosAtuais.pv) + Math.ceil(res.pvMax * 0.5));
        const pmNovo = Math.min(res.pmMax, Number(m.recursosAtuais.pm) + Math.ceil(res.pmMax * 0.5));
        m.recursosAtuais = { pv: pvNovo, pm: pmNovo, est: res.estMax };
      }, { mensagemToast: 'Descanso Curto concluído: recursos parcialmente restaurados.' });
      return;
    }

    const okLongo = window.confirm(
      'Descansar em uma Graça (Descanso Longo)?\nRestaura 100% de PV, PM, Estamina e todos os Frascos.'
    );
    if (!okLongo) return;

    salvarEAtualizar((m) => {
      const res = window.NOVA_MACULADOS.calcularResumo(m).recursos;
      m.recursosAtuais = { pv: res.pvMax, pm: res.pmMax, est: res.estMax };
      m.frascos = {
        ...m.frascos,
        vidaAtual: Number(m.frascos?.vidaMax ?? 3),
        focoAtual: Number(m.frascos?.focoMax ?? 2)
      };
    }, { mensagemToast: 'Graça alcançada: PV, PM, EST e Frascos restaurados.' });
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
      desvantagemBase
    });
    registrarRolagem(res);
    const extra = res.critico ? ' (Crítico!)' : (res.falhaCritica ? ' (Falha Crítica)' : '');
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
    const res = window.NOVA_SISTEMA.rolarIniciativa(
      estado.maculado.stats,
      per.treino || 'destreinado',
      Number(per.outros || 0)
    );
    registrarRolagem(res);
    window.NOVA?.toast?.(`Iniciativa: ${res.total}`);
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

        /* Cor da Borda do Token */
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
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.value = m.nome || '';

        const inpJogador = document.createElement('input');
        inpJogador.type = 'text';
        inpJogador.value = m.jogador || '';

        const inpNivel = document.createElement('input');
        inpNivel.type = 'number';
        inpNivel.min = '1';
        inpNivel.value = String(m.nivel || 1);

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
        g1.appendChild(campo('Nível', inpNivel));
        corpo.appendChild(g1);

        const g2 = criarEl('div', 'modal-grid-2');
        g2.appendChild(campo('Temporada', selTemp));
        g2.appendChild(campo('Defesa (Outros)', inpDefOutros));
        corpo.appendChild(g2);

        const g3 = criarEl('div', 'modal-grid-2');
        g3.appendChild(campo('Frascos Vida (Máx.)', inpFrascoVidaMax));
        g3.appendChild(campo('Frascos Foco (Máx.)', inpFrascoFocoMax));
        corpo.appendChild(g3);

        corpo.appendChild(campo('Objetivo', txtObj));

        const btnSalvar = criarEl('button', 'btn btn-dourado btn-bloco', 'Salvar Alterações');
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          salvarEAtualizar((mac) => {
            mac.nome = inpNome.value.trim() || mac.nome;
            mac.jogador = inpJogador.value.trim();
            mac.nivel = Math.max(1, Math.floor(Number(inpNivel.value) || 1));
            mac.temporadaId = selTemp.value || mac.temporadaId;
            mac.defesaOutros = Number(inpDefOutros.value) || 0;
            mac.objetivo = txtObj.value.trim();
            const vMax = Math.max(0, Math.floor(Number(inpFrascoVidaMax.value) || 0));
            const fMax = Math.max(0, Math.floor(Number(inpFrascoFocoMax.value) || 0));
            mac.frascos = {
              vidaMax: vMax,
              vidaAtual: Math.min(vMax, Number(mac.frascos?.vidaAtual ?? vMax)),
              focoMax: fMax,
              focoAtual: Math.min(fMax, Number(mac.frascos?.focoAtual ?? fMax))
            };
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
          const det = `${r.formula || ''} • Dados: [${(r.dados || []).join(', ')}]`;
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
    if (!els.heroi || !estado.maculado) return;
    const m = estado.maculado;
    const temp = window.NOVA_TEMPORADAS?.obterPorId?.(m.temporadaId);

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
    ident.appendChild(
      criarEl('div', 'ficha-subtitulo', `${resolverNomeClasse(m)} • ${resolverNomeOrigem(m)}`)
    );

    const selos = criarEl('div', 'ficha-selos');
    selos.appendChild(criarEl('span', 'selo selo-dourado', `Nív. ${m.nivel || 1}`));
    if (temp) selos.appendChild(criarEl('span', 'selo', `Temp. ${temp.numeroRomano}`));
    if (m.linhagemElemental) selos.appendChild(criarEl('span', 'selo', `Linhagem: ${m.linhagemElemental}`));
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

    const btnFotoTxt = criarEl('button', 'btn btn-contorno btn-compacto', 'Foto / Token');
    btnFotoTxt.type = 'button';
    btnFotoTxt.addEventListener('click', abrirModalRetrato);

    const btnEditar = criarEl('button', 'btn btn-fantasma btn-compacto', 'Editar Ficha');
    btnEditar.type = 'button';
    btnEditar.addEventListener('click', abrirModalEditarIdentidade);

    acoes.appendChild(btnInic);
    acoes.appendChild(btnFotoTxt);
    acoes.appendChild(btnEditar);
    els.heroi.appendChild(acoes);
  }

  /* ---------- Renderização: Barras PV/PM/EST + Status + Frascos + Condições ---------- */
  function criarCardBarra({ tipo, rotulo, classe, atual, max, bonusEquip }) {
    const card = criarEl('div', `ficha-barra-card ${classe}`);

    const cab = criarEl('div', 'ficha-barra-cab');
    cab.appendChild(criarEl('span', 'ficha-barra-rotulo', rotulo));

    const valWrap = criarEl('div', 'ficha-barra-valor-wrap');
    valWrap.appendChild(criarEl('span', 'ficha-barra-numeros', `${atual} / ${max}`));
    if (bonusEquip) {
      valWrap.appendChild(
        criarEl('span', 'ficha-barra-bonus', `(${bonusEquip > 0 ? `+${bonusEquip}` : bonusEquip} eq.)`)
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
    const { recursos, extras, pvAtual, pmAtual, estAtual, pesoAtual } = estado.resumo;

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
    boxDef.appendChild(
      criarEl('span', 'status-detalhe', `10 + DES(${d.des ?? 0}) + Eq(${(d.armadura || 0) + (d.escudo || 0) + (d.outros || 0)})`)
    );
    grade.appendChild(boxDef);

    const boxMov = criarEl('div', 'status-box');
    boxMov.appendChild(criarEl('span', 'status-rotulo', 'Movimento'));
    boxMov.appendChild(criarEl('span', 'status-valor', `${recursos.movimentoMetros}m`));
    boxMov.appendChild(criarEl('span', 'status-detalhe', `${recursos.movimentoQuadrados} quadrados (1,5m)`));
    grade.appendChild(boxMov);

    const sobrecarregado = pesoAtual > recursos.cargaMax;
    const boxCarga = criarEl('div', `status-box${sobrecarregado ? ' sobrecarga' : ''}`);
    boxCarga.appendChild(criarEl('span', 'status-rotulo', 'Carga'));
    boxCarga.appendChild(criarEl('span', 'status-valor', `${pesoAtual}/${recursos.cargaMax}`));
    boxCarga.appendChild(criarEl('span', 'status-detalhe', sobrecarregado ? 'Sobrecarregado' : 'Dentro do limite'));
    grade.appendChild(boxCarga);

    const boxChroma = criarEl('div', 'status-box');
    boxChroma.appendChild(criarEl('span', 'status-rotulo', 'Chroma'));
    const chromaWrap = criarEl('div', 'chroma-controles');
    const inpChroma = document.createElement('input');
    inpChroma.type = 'number';
    inpChroma.min = '0';
    inpChroma.value = String(m.chroma || 0);
    inpChroma.setAttribute('aria-label', 'Chroma atual');
    inpChroma.addEventListener('change', () => {
      const val = Math.max(0, Math.floor(Number(inpChroma.value) || 0));
      salvarEAtualizar((mac) => { mac.chroma = val; }, { reRenderAbas: false });
    });
    chromaWrap.appendChild(inpChroma);
    boxChroma.appendChild(chromaWrap);
    boxChroma.appendChild(criarEl('span', 'status-detalhe', 'Moeda / Evolução'));
    grade.appendChild(boxChroma);

    els.recursos.appendChild(grade);

    /* 3. Frascos & Descansos */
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

      const det = criarEl('div', 'rolagem-detalhes');
      const tituloExtra = r.tipo === 'dano'
        ? (r.critico ? ' • CRÍTICO ×2' : '')
        : (r.critico ? ' • ACERTO CRÍTICO!' : (r.falhaCritica ? ' • FALHA CRÍTICA' : ''));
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
    renderizarHeroi();
    renderizarRecursos();
    renderizarBarraRolagem();
    renderizarNavAbas();
    window.NOVA_FICHA_ABAS?.renderizar?.();
  }

  /* ---------- Exportação da API ---------- */
  const API_FICHA = {
    ABAS,
    criarEl,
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
    ajustarRecurso,
    setRecursoExato,
    usarFrasco,
    fazerDescanso,
    rolarTesteFicha,
    rolarDanoFicha,
    rolarIniciativaFicha,
    abrirModal,
    fecharModal,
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

    estado.maculado = carregado;
    estado.resumo = window.NOVA_MACULADOS.calcularResumo(carregado);
    estado.historicoRolagens = carregarHistorico(carregado.id);
    estado.ultimaRolagem = estado.historicoRolagens[0] || null;
    document.title = `${carregado.nome} • Ficha N.O.V.A`;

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
          estado.maculado = atualizado;
          estado.resumo = window.NOVA_MACULADOS.calcularResumo(atualizado);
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
