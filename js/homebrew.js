/* =========================================================
   N.O.V.A • COROA DE CINZAS — LÓGICA DEFINITIVA DO HOMEBREW
   Arquivo: js/homebrew.js
   Depende de: js/menu-atalhos.js, dados/homebrew/carregador.js,
               js/maculados-lista.js (opcional para envio à ficha)
   Exporta: window.NOVA_HOMEBREW
   ========================================================= */

(function () {
  'use strict';

  const CHAVE_CUSTOM = 'nova_homebrew_custom_v1';

  const CATEGORIAS_FILTRO = [
    { id: 'todos', nome: 'Todos' },
    { id: 'itens', nome: 'Itens & Equip.' },
    { id: 'magias', nome: 'Magias & Orações' },
    { id: 'habilidades', nome: 'Habilidades' },
    { id: 'custom', nome: 'Meus Homebrews' }
  ];

  const RARIDADES_FILTRO = [
    { id: 'todas', nome: 'Todas Raridades', cls: '' },
    { id: 'comum', nome: 'Comum', cls: '' },
    { id: 'raro', nome: 'Raro', cls: 'hb-chip-raro' },
    { id: 'oculto', nome: 'Oculto', cls: 'hb-chip-oculto' }
  ];

  const ATRIBUTOS_NOVA = ['', 'VIG', 'MEN', 'FTD', 'FOR', 'DES', 'INT', 'FE', 'ARC'];

  const TIPOS_ACAO = [
    { id: 'acao', nome: 'Ação' },
    { id: 'acao_bonus', nome: 'Ação Bônus' },
    { id: 'reacao', nome: 'Reação' },
    { id: 'passiva', nome: 'Passiva' }
  ];

  let els = {};

  const estado = {
    filtroCategoria: 'todos',
    filtroRaridade: 'todas',
    termoBusca: ''
  };

  /* ---------- Utilitários ---------- */
  function criarEl(tag, classe, texto) {
    const el = document.createElement(tag);
    if (classe) el.className = classe;
    if (texto !== undefined) el.textContent = texto;
    return el;
  }

  function gerarId(prefixo = 'hb') {
    const aleat = Math.random().toString(36).slice(2, 8);
    return `${prefixo}_${Date.now().toString(36)}_${aleat}`;
  }

  function normalizarRaridade(valor) {
    const r = String(valor || 'comum').trim().toLowerCase();
    if (r === 'raro' || r === 'rara') return 'raro';
    if (r === 'oculto' || r === 'oculta' || r === 'reliquia' || r === 'relíquia') return 'oculto';
    return 'comum';
  }

  function rotuloRaridade(rar) {
    if (rar === 'raro') return 'Raro';
    if (rar === 'oculto') return 'Oculto';
    return 'Comum';
  }

  function rotuloTipoAcao(tipo) {
    const t = String(tipo || '').trim().toLowerCase();
    if (t === 'acao') return 'Ação';
    if (t === 'acao_bonus') return 'Ação Bônus';
    if (t === 'reacao') return 'Reação';
    if (t === 'passiva') return 'Passiva';
    return tipo ? String(tipo) : '';
  }

  function grupoCategoria(reg) {
    const cat = String(reg?.categoria || 'itens').trim().toLowerCase();
    if (cat === 'magias' || cat === 'magia' || cat === 'oracoes' || cat === 'oracao' || cat === 'feiticaria' || cat === 'gracas') {
      return 'magias';
    }
    if (cat === 'habilidades' || cat === 'habilidade' || cat === 'tracos' || cat === 'talentos') {
      return 'habilidades';
    }
    return 'itens';
  }

  function rotuloCategoria(reg) {
    const cat = String(reg?.categoria || 'itens').trim().toLowerCase();
    if (cat === 'oracoes' || cat === 'oracao') return 'Oração';
    if (cat === 'feiticaria') return 'Feitiçaria';
    if (cat === 'magias' || cat === 'magia' || cat === 'gracas') return 'Magia / Graça';
    if (cat === 'habilidades' || cat === 'habilidade') return 'Habilidade';
    return 'Item';
  }

  function formatarSinal(n) {
    const v = Number(n) || 0;
    return v >= 0 ? `+${v}` : String(v);
  }

  /* ---------- Armazenamento Local (Homebrews do Usuário) ---------- */
  function lerCustomBruto() {
    try {
      const bruto = localStorage.getItem(CHAVE_CUSTOM);
      const lista = JSON.parse(bruto || '[]');
      return Array.isArray(lista) ? lista : [];
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao ler Homebrews locais:', erro);
      return [];
    }
  }

  function gravarCustomBruto(lista) {
    try {
      localStorage.setItem(CHAVE_CUSTOM, JSON.stringify(lista));
      return true;
    } catch (erro) {
      console.warn('[N.O.V.A] Falha ao salvar Homebrew local:', erro);
      window.NOVA?.toast?.('Erro ao salvar Homebrew localmente.');
      return false;
    }
  }

  function salvarCustom(dados) {
    const lista = lerCustomBruto();
    const registro = {
      ...dados,
      id: dados.id || gerarId('hb'),
      categoria: dados.categoria || 'itens',
      subtipo: (dados.subtipo || '').trim(),
      raridade: normalizarRaridade(dados.raridade),
      origemRegistro: 'personalizado',
      personalizado: true,
      atualizadoEm: new Date().toISOString()
    };

    const idx = lista.findIndex((r) => r.id === registro.id);
    if (idx >= 0) lista[idx] = registro;
    else lista.unshift(registro);

    if (!gravarCustomBruto(lista)) return null;
    window.dispatchEvent(new CustomEvent('nova:homebrew-mudou', { detail: { id: registro.id } }));
    return registro;
  }

  function removerCustom(id) {
    const lista = lerCustomBruto();
    const nova = lista.filter((r) => r.id !== id);
    if (nova.length === lista.length) return false;
    const ok = gravarCustomBruto(nova);
    if (ok) {
      window.dispatchEvent(new CustomEvent('nova:homebrew-mudou', { detail: { removidoId: id } }));
    }
    return ok;
  }

  /* ---------- Exportar & Importar JSON ---------- */
  function exportarCustomJson() {
    const lista = lerCustomBruto();
    if (lista.length === 0) {
      window.NOVA?.toast?.('Crie ao menos 1 Homebrew local antes de exportar.');
      return;
    }

    const limpos = lista.map((item) => {
      const copia = { ...item };
      delete copia.personalizado;
      copia.origemRegistro = 'oficial';
      return copia;
    });

    const blob = new Blob([JSON.stringify(limpos, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `homebrew-lote-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    window.NOVA?.toast?.(`${limpos.length} ${limpos.length === 1 ? 'item exportado' : 'itens exportados'} em JSON!`);
  }

  async function importarJsonArquivo(arquivo) {
    if (!arquivo) return;
    try {
      const texto = await arquivo.text();
      const json = JSON.parse(texto);
      const bruto = Array.isArray(json)
        ? json
        : (Array.isArray(json?.itens) ? json.itens : (json && typeof json === 'object' ? [json] : []));

      if (bruto.length === 0) {
        window.NOVA?.toast?.('Nenhum registro válido encontrado no arquivo JSON.');
        return;
      }

      let importados = 0;
      bruto.forEach((item) => {
        if (!item || !item.nome) return;
        const salvo = salvarCustom({
          ...item,
          id: item.id || gerarId('hb')
        });
        if (salvo) importados += 1;
      });

      renderizar();
      window.NOVA?.toast?.(`${importados} ${importados === 1 ? 'Homebrew importado' : 'Homebrews importados'}!`);
    } catch (erro) {
      console.warn('[N.O.V.A] Erro ao importar JSON:', erro);
      window.NOVA?.toast?.('Arquivo JSON inválido. Verifique o formato.');
    }
  }

  /* ---------- Unificação: Pacotes Oficiais + Customizados ---------- */
  function listarTodosRegistros(incluirOcultos = true) {
    const fonte = window.NOVA_HOMEBREW_DADOS;
    let lista = [];

    if (fonte && typeof fonte.listarTodos === 'function') {
      lista = fonte.listarTodos(true);
    } else {
      lista = lerCustomBruto().map((r) => ({
        ...r,
        raridade: normalizarRaridade(r.raridade),
        personalizado: true
      }));
    }

    return lista
      .map((r) => ({
        ...r,
        raridade: normalizarRaridade(r.raridade),
        personalizado: Boolean(r.personalizado || r.origemRegistro === 'personalizado')
      }))
      .filter((r) => incluirOcultos || r.raridade === 'comum');
  }

  function obterPorId(id) {
    if (!id) return null;
    return listarTodosRegistros(true).find((r) => r.id === id) || null;
  }

  /* ---------- Envio de Registro para um Maculado ---------- */
  function aplicarRegistroAoMaculado(maculadoId, item) {
    const mac = window.NOVA_MACULADOS?.obterPorId?.(maculadoId);
    if (!mac || !item) return false;

    const grupo = grupoCategoria(item);
    const rar = normalizarRaridade(item.raridade);

    if (grupo === 'itens') {
      const inv = Array.isArray(mac.inventario) ? [...mac.inventario] : [];
      inv.push({
        id: window.NOVA_MACULADOS.gerarId('inv'),
        refId: item.id,
        nome: item.nome,
        subtipo: item.subtipo || 'item',
        raridade: rar,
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
    } else {
      const destino = grupo === 'magias' ? 'gracas' : 'habilidades';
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
        descricao: item.descricao || ''
      });
      mac[destino] = arr;
    }

    return Boolean(window.NOVA_MACULADOS.salvar(mac));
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

  function abrirModalEnviarMaculado(item) {
    const maculados = window.NOVA_MACULADOS?.listarTodos?.() || [];
    const rar = normalizarRaridade(item.raridade);

    abrirModal({
      titulo: `Enviar "${item.nome}"`,
      montarCorpo: (corpo) => {
        if (rar !== 'comum') {
          const avisoRar = criarEl(
            'p',
            'texto-suave',
            `Atenção: este registro é ${rotuloRaridade(rar).toUpperCase()}. Em mesa, itens Raros e Ocultos normalmente são concedidos pelo Mestre.`
          );
          corpo.appendChild(avisoRar);
        }

        if (maculados.length === 0) {
          const vazio = criarEl('div', 'estado-vazio pilha-sm');
          vazio.appendChild(criarEl('p', '', 'Nenhum Maculado criado neste dispositivo ainda.'));
          const link = criarEl('a', 'btn btn-dourado hb-btn-compacto', '+ Criar Maculado');
          link.href = 'maculados.html?novo=1';
          vazio.appendChild(link);
          corpo.appendChild(vazio);
          return;
        }

        const lista = criarEl('div', 'pilha-sm');
        maculados.forEach((mac) => {
          const row = criarEl('div', 'hb-mac-opcao');
          const info = criarEl('div', '');
          info.appendChild(criarEl('strong', '', mac.nome));
          info.appendChild(
            criarEl('div', 'texto-suave', `Nív. ${mac.nivel || 1} • ${mac.classeNome || mac.classeId || 'Maculado'}`)
          );

          const btnAdd = criarEl('button', 'btn btn-dourado hb-btn-compacto', 'Adicionar');
          btnAdd.type = 'button';
          btnAdd.addEventListener('click', () => {
            if (aplicarRegistroAoMaculado(mac.id, item)) {
              fecharModal();
              window.NOVA?.toast?.(`"${item.nome}" adicionado à ficha de ${mac.nome}!`);
            } else {
              window.NOVA?.toast?.('Não foi possível adicionar à ficha.');
            }
          });

          row.appendChild(info);
          row.appendChild(btnAdd);
          lista.appendChild(row);
        });
        corpo.appendChild(lista);
      }
    });
  }

  /* ---------- Modal: Detalhes do Registro ---------- */
  function abrirModalDetalhes(item) {
    const rar = normalizarRaridade(item.raridade);

    abrirModal({
      titulo: item.nome,
      montarCorpo: (corpo) => {
        const selos = criarEl('div', 'hb-selos');
        selos.appendChild(criarEl('span', `selo hb-selo-${rar}`, rotuloRaridade(rar).toUpperCase()));
        selos.appendChild(criarEl('span', 'selo selo-dourado', rotuloCategoria(item)));
        if (item.subtipo) selos.appendChild(criarEl('span', 'selo', item.subtipo));
        if (item.personalizado) selos.appendChild(criarEl('span', 'selo', 'Homebrew Local'));
        corpo.appendChild(selos);

        /* Grade de Atributos / Métricas */
        const caixas = [];
        if (item.peso !== undefined && item.peso !== '' && Number(item.peso) > 0) {
          caixas.push({ r: 'Peso', v: `${item.peso} kg` });
        }
        if (item.custo) caixas.push({ r: 'Custo', v: String(item.custo) });
        if (item.alcance) caixas.push({ r: 'Alcance', v: String(item.alcance) });
        if (item.tipoDano) caixas.push({ r: 'Tipo de Dano', v: String(item.tipoDano) });
        if (item.escalaAtributo || item.statExigido) {
          caixas.push({ r: 'Escala / Stat', v: String(item.escalaAtributo || item.statExigido).toUpperCase() });
        }
        if (item.critico) caixas.push({ r: 'Crítico', v: String(item.critico) });
        if (Number(item.bonusAcerto)) caixas.push({ r: 'Acerto', v: formatarSinal(item.bonusAcerto) });
        if (Number(item.bonusDano)) caixas.push({ r: 'Bônus Dano', v: formatarSinal(item.bonusDano) });
        if (item.tipoAcao) caixas.push({ r: 'Ação', v: rotuloTipoAcao(item.tipoAcao) });

        if (caixas.length > 0) {
          const grid = criarEl('div', 'hb-stat-grid');
          caixas.forEach((c) => {
            const box = criarEl('div', 'hb-stat-box');
            box.appendChild(criarEl('span', 'hb-stat-rotulo', c.r));
            box.appendChild(criarEl('span', 'hb-stat-valor', c.v));
            grid.appendChild(box);
          });
          corpo.appendChild(grid);
        }

        /* Requisitos */
        if (item.requisitos && typeof item.requisitos === 'object' && Object.keys(item.requisitos).length > 0) {
          const reqs = Object.entries(item.requisitos)
            .map(([k, v]) => `${k.toUpperCase()} ${v}`)
            .join(' • ');
          const bReq = criarEl('div', 'hb-bloco-detalhe');
          bReq.appendChild(criarEl('strong', '', 'Requisitos'));
          bReq.appendChild(criarEl('span', 'texto-suave', reqs));
          corpo.appendChild(bReq);
        }

        /* Bônus Passivos */
        if (item.bonus && typeof item.bonus === 'object' && Object.keys(item.bonus).length > 0) {
          const bns = Object.entries(item.bonus)
            .map(([k, v]) => `${k.toUpperCase()} ${formatarSinal(v)}`)
            .join(' • ');
          const bBox = criarEl('div', 'hb-bloco-detalhe');
          bBox.appendChild(criarEl('strong', '', 'Bônus ao Equipar'));
          bBox.appendChild(criarEl('span', 'texto-suave', bns));
          corpo.appendChild(bBox);
        }

        /* Ações de Arma (se houver) */
        if (Array.isArray(item.acoesArma) && item.acoesArma.length > 0) {
          const bAcoes = criarEl('div', 'hb-bloco-detalhe');
          bAcoes.appendChild(criarEl('strong', '', 'Ataques / Ações Especiais'));
          item.acoesArma.forEach((a) => {
            const linha = [
              a.nome || 'Golpe',
              a.custo ? `(${a.custo})` : '',
              a.qtdDados ? `${a.qtdDados}d20` : ''
            ].filter(Boolean).join(' ');
            bAcoes.appendChild(criarEl('strong', '', linha));
            if (a.descricao) bAcoes.appendChild(criarEl('p', 'texto-suave', a.descricao));
          });
          corpo.appendChild(bAcoes);
        }

        /* Descrição Completa */
        if (item.descricao) {
          const bDesc = criarEl('div', 'hb-bloco-detalhe');
          bDesc.appendChild(criarEl('strong', '', 'Descrição & Efeito'));
          const p = criarEl('p', '', item.descricao);
          p.style.whiteSpace = 'pre-wrap';
          bDesc.appendChild(p);
          corpo.appendChild(bDesc);
        }

        /* Ações no Rodapé */
        const acoes = criarEl('div', 'linha');
        if (window.NOVA_MACULADOS) {
          const btnEnv = criarEl('button', 'btn btn-dourado', 'Adicionar a Maculado');
          btnEnv.type = 'button';
          btnEnv.style.flex = '1';
          btnEnv.addEventListener('click', () => abrirModalEnviarMaculado(item));
          acoes.appendChild(btnEnv);
        }

        if (item.personalizado) {
          const btnEdit = criarEl('button', 'btn btn-contorno hb-btn-compacto', 'Editar');
          btnEdit.type = 'button';
          btnEdit.addEventListener('click', () => abrirModalCriarHomebrew(item));

          const btnDel = criarEl('button', 'btn btn-perigo hb-btn-compacto', 'Excluir');
          btnDel.type = 'button';
          btnDel.addEventListener('click', () => {
            if (!window.confirm(`Excluir o Homebrew "${item.nome}"?`)) return;
            removerCustom(item.id);
            fecharModal();
            renderizar();
            window.NOVA?.toast?.(`"${item.nome}" removido.`);
          });

          acoes.appendChild(btnEdit);
          acoes.appendChild(btnDel);
        }

        corpo.appendChild(acoes);
      }
    });
  }

  /* ---------- Modal: Criar / Editar Homebrew ---------- */
  function abrirModalCriarHomebrew(itemEditar = null) {
    const editando = Boolean(itemEditar);

    abrirModal({
      titulo: editando ? `Editar: ${itemEditar.nome}` : 'Criar Novo Homebrew',
      montarCorpo: (corpo) => {
        const inpNome = document.createElement('input');
        inpNome.type = 'text';
        inpNome.maxLength = 70;
        inpNome.placeholder = 'Ex.: Espada das Cinzas, Bênção do Crepúsculo...';
        inpNome.value = itemEditar?.nome || '';

        const selCat = document.createElement('select');
        [
          { id: 'itens', nome: 'Item / Equipamento' },
          { id: 'magias', nome: 'Magia / Feitiçaria' },
          { id: 'oracoes', nome: 'Oração / Graça' },
          { id: 'habilidades', nome: 'Habilidade / Traço' }
        ].forEach((o) => {
          const opt = document.createElement('option');
          opt.value = o.id;
          opt.textContent = o.nome;
          if ((itemEditar?.categoria || 'itens') === o.id) opt.selected = true;
          selCat.appendChild(opt);
        });

        const selRar = document.createElement('select');
        [
          { id: 'comum', nome: 'Comum' },
          { id: 'raro', nome: 'Raro' },
          { id: 'oculto', nome: 'Oculto' }
        ].forEach((o) => {
          const opt = document.createElement('option');
          opt.value = o.id;
          opt.textContent = o.nome;
          if (normalizarRaridade(itemEditar?.raridade) === o.id) opt.selected = true;
          selRar.appendChild(opt);
        });

        const inpSubtipo = document.createElement('input');
        inpSubtipo.type = 'text';
        inpSubtipo.maxLength = 40;
        inpSubtipo.placeholder = 'Ex.: arma, armadura, amuleto, runa, consumivel...';
        inpSubtipo.value = itemEditar?.subtipo || '';

        const selAcao = document.createElement('select');
        TIPOS_ACAO.forEach((o) => {
          const opt = document.createElement('option');
          opt.value = o.id;
          opt.textContent = o.nome;
          if ((itemEditar?.tipoAcao || 'acao') === o.id) opt.selected = true;
          selAcao.appendChild(opt);
        });

        const inpPeso = document.createElement('input');
        inpPeso.type = 'number';
        inpPeso.step = '0.5';
        inpPeso.min = '0';
        inpPeso.value = String(itemEditar?.peso ?? 0);

        const inpCusto = document.createElement('input');
        inpCusto.type = 'text';
        inpCusto.placeholder = 'Ex.: 6 PM, 5 EST, Equipado...';
        inpCusto.value = itemEditar?.custo || '';

        const inpAlcance = document.createElement('input');
        inpAlcance.type = 'text';
        inpAlcance.placeholder = 'Ex.: Corpo a corpo (1,5m), 9m...';
        inpAlcance.value = itemEditar?.alcance || '';

        const inpTipoDano = document.createElement('input');
        inpTipoDano.type = 'text';
        inpTipoDano.placeholder = 'Ex.: Cortante, Fogo, Arcano...';
        inpTipoDano.value = itemEditar?.tipoDano || '';

        const selEscala = document.createElement('select');
        ATRIBUTOS_NOVA.forEach((st) => {
          const opt = document.createElement('option');
          opt.value = st;
          opt.textContent = st || 'Nenhuma';
          if (String(itemEditar?.escalaAtributo || '').toUpperCase() === st) opt.selected = true;
          selEscala.appendChild(opt);
        });

        const inpAcerto = document.createElement('input');
        inpAcerto.type = 'number';
        inpAcerto.value = String(itemEditar?.bonusAcerto ?? 0);

        const inpDano = document.createElement('input');
        inpDano.type = 'number';
        inpDano.value = String(itemEditar?.bonusDano ?? 0);

        const txtDesc = document.createElement('textarea');
        txtDesc.rows = 4;
        txtDesc.placeholder = 'Regras, efeitos especiais, requisitos ou história do Homebrew...';
        txtDesc.value = itemEditar?.descricao || '';

        function campo(rotulo, el) {
          const g = criarEl('div', 'pilha-sm');
          g.appendChild(criarEl('label', '', rotulo));
          g.appendChild(el);
          return g;
        }

        corpo.appendChild(campo('Nome *', inpNome));

        const g1 = criarEl('div', 'hb-grid-2');
        g1.appendChild(campo('Categoria', selCat));
        g1.appendChild(campo('Raridade', selRar));
        corpo.appendChild(g1);

        const g2 = criarEl('div', 'hb-grid-2');
        g2.appendChild(campo('Subtipo', inpSubtipo));
        g2.appendChild(campo('Tipo de Ação', selAcao));
        corpo.appendChild(g2);

        const g3 = criarEl('div', 'hb-grid-2');
        g3.appendChild(campo('Peso (kg)', inpPeso));
        g3.appendChild(campo('Custo (PM / EST)', inpCusto));
        corpo.appendChild(g3);

        const g4 = criarEl('div', 'hb-grid-2');
        g4.appendChild(campo('Alcance', inpAlcance));
        g4.appendChild(campo('Tipo de Dano', inpTipoDano));
        corpo.appendChild(g4);

        const g5 = criarEl('div', 'hb-grid-2');
        g5.appendChild(campo('Atributo de Escala', selEscala));
        g5.appendChild(campo('Bônus de Acerto', inpAcerto));
        corpo.appendChild(g5);

        corpo.appendChild(campo('Bônus de Dano', inpDano));
        corpo.appendChild(campo('Descrição & Efeitos *', txtDesc));

        const btnSalvar = criarEl(
          'button',
          'btn btn-dourado btn-bloco',
          editando ? 'Salvar Alterações' : 'Criar Homebrew'
        );
        btnSalvar.type = 'button';
        btnSalvar.addEventListener('click', () => {
          const nome = inpNome.value.trim();
          const descricao = txtDesc.value.trim();
          if (!nome) {
            window.NOVA?.toast?.('Informe o nome do Homebrew.');
            return;
          }
          if (!descricao) {
            window.NOVA?.toast?.('Escreva a descrição ou efeito do Homebrew.');
            return;
          }

          const salvo = salvarCustom({
            ...(itemEditar || {}),
            nome,
            categoria: selCat.value,
            raridade: selRar.value,
            subtipo: inpSubtipo.value.trim() || (selCat.value === 'itens' ? 'item' : selCat.value),
            tipoAcao: selAcao.value,
            peso: Math.max(0, Number(inpPeso.value) || 0),
            custo: inpCusto.value.trim(),
            alcance: inpAlcance.value.trim(),
            tipoDano: inpTipoDano.value.trim(),
            escalaAtributo: selEscala.value,
            statExigido: selEscala.value,
            bonusAcerto: Number(inpAcerto.value) || 0,
            bonusDano: Number(inpDano.value) || 0,
            descricao
          });

          if (salvo) {
            fecharModal();
            renderizar();
            window.NOVA?.toast?.(`Homebrew "${salvo.nome}" salvo!`);
          }
        });

        corpo.appendChild(btnSalvar);
      }
    });
  }

  /* ---------- Renderização dos Filtros e Lista ---------- */
  function renderizarFiltros() {
    if (els.filtrosCat) {
      els.filtrosCat.textContent = '';
      CATEGORIAS_FILTRO.forEach((cat) => {
        const b = criarEl(
          'button',
          `hb-chip${estado.filtroCategoria === cat.id ? ' ativo' : ''}`,
          cat.nome
        );
        b.type = 'button';
        b.addEventListener('click', () => {
          estado.filtroCategoria = cat.id;
          renderizar();
        });
        els.filtrosCat.appendChild(b);
      });
    }

    if (els.filtrosRar) {
      els.filtrosRar.textContent = '';
      RARIDADES_FILTRO.forEach((rar) => {
        const cls = `hb-chip${rar.cls ? ` ${rar.cls}` : ''}${estado.filtroRaridade === rar.id ? ' ativo' : ''}`;
        const b = criarEl('button', cls, rar.nome);
        b.type = 'button';
        b.addEventListener('click', () => {
          estado.filtroRaridade = rar.id;
          renderizar();
        });
        els.filtrosRar.appendChild(b);
      });
    }
  }

  function renderizar() {
    if (!els.lista) return;

    const todos = listarTodosRegistros(true);
    const busca = estado.termoBusca.trim().toLowerCase();

    if (els.contador) {
      els.contador.textContent = `${todos.length} ${todos.length === 1 ? 'Registro' : 'Registros'}`;
    }

    renderizarFiltros();

    const filtrados = todos.filter((item) => {
      if (estado.filtroCategoria === 'custom' && !item.personalizado) return false;
      if (
        estado.filtroCategoria !== 'todos' &&
        estado.filtroCategoria !== 'custom' &&
        grupoCategoria(item) !== estado.filtroCategoria
      ) {
        return false;
      }

      const rar = normalizarRaridade(item.raridade);
      if (estado.filtroRaridade !== 'todas' && rar !== estado.filtroRaridade) return false;

      if (!busca) return true;
      const texto = [
        item.nome,
        item.categoria,
        item.subtipo,
        rar,
        item.tipoDano,
        item.alcance,
        item.escalaAtributo,
        item.descricao
      ].join(' ').toLowerCase();
      return texto.includes(busca);
    });

    els.lista.textContent = '';

    if (filtrados.length === 0) {
      const vazio = criarEl('div', 'estado-vazio pilha-sm');
      vazio.appendChild(
        criarEl(
          'p',
          '',
          todos.length === 0
            ? 'Nenhum registro de Homebrew encontrado ainda. Crie o primeiro item, magia ou habilidade da sua mesa!'
            : 'Nenhum Homebrew corresponde aos filtros atuais.'
        )
      );
      const btn = criarEl('button', 'btn btn-dourado hb-btn-compacto', '+ Criar Homebrew');
      btn.type = 'button';
      btn.addEventListener('click', () => abrirModalCriarHomebrew());
      vazio.appendChild(btn);
      els.lista.appendChild(vazio);
      return;
    }

    filtrados.forEach((item) => {
      const rar = normalizarRaridade(item.raridade);
      const card = criarEl('article', `hb-card raridade-${rar}`);

      const topo = criarEl('div', 'hb-card-topo');
      const titulo = criarEl('div', 'hb-card-titulo', item.nome);
      titulo.addEventListener('click', () => abrirModalDetalhes(item));
      topo.appendChild(titulo);
      topo.appendChild(criarEl('span', `selo hb-selo-${rar}`, rotuloRaridade(rar).toUpperCase()));
      card.appendChild(topo);

      const selos = criarEl('div', 'hb-selos');
      selos.appendChild(criarEl('span', 'selo selo-dourado', rotuloCategoria(item)));
      if (item.subtipo) selos.appendChild(criarEl('span', 'selo', item.subtipo));
      if (item.personalizado) selos.appendChild(criarEl('span', 'selo', 'Personalizado'));
      card.appendChild(selos);

      if (item.descricao) {
        const resumo = item.descricao.length > 135
          ? `${item.descricao.slice(0, 132)}...`
          : item.descricao;
        card.appendChild(criarEl('p', 'texto-suave', resumo));
      }

      /* Mini estatísticas rápidas */
      const stats = criarEl('div', 'hb-mini-stats');
      if (Number(item.peso) > 0) {
        const sp = criarEl('span', '');
        sp.appendChild(document.createTextNode('Peso '));
        sp.appendChild(criarEl('strong', '', `${item.peso}kg`));
        stats.appendChild(sp);
      }
      if (item.custo) {
        const sp = criarEl('span', '');
        sp.appendChild(document.createTextNode('Custo '));
        sp.appendChild(criarEl('strong', '', String(item.custo)));
        stats.appendChild(sp);
      }
      if (item.escalaAtributo) {
        const sp = criarEl('span', '');
        sp.appendChild(document.createTextNode('Escala '));
        sp.appendChild(criarEl('strong', '', String(item.escalaAtributo).toUpperCase()));
        stats.appendChild(sp);
      }
      if (item.tipoDano) {
        const sp = criarEl('span', '');
        sp.appendChild(document.createTextNode('Dano '));
        sp.appendChild(criarEl('strong', '', String(item.tipoDano)));
        stats.appendChild(sp);
      }
      if (stats.childElementCount > 0) card.appendChild(stats);

      /* Botões de Ação */
      const acoes = criarEl('div', 'hb-card-acoes');

      const btnVer = criarEl('button', 'btn btn-contorno hb-btn-compacto', 'Ver Detalhes');
      btnVer.type = 'button';
      btnVer.addEventListener('click', () => abrirModalDetalhes(item));
      acoes.appendChild(btnVer);

      if (window.NOVA_MACULADOS) {
        const btnFicha = criarEl('button', 'btn btn-dourado hb-btn-compacto', '+ Ficha');
        btnFicha.type = 'button';
        btnFicha.addEventListener('click', () => abrirModalEnviarMaculado(item));
        acoes.appendChild(btnFicha);
      }

      if (item.personalizado) {
        const btnEdit = criarEl('button', 'btn btn-fantasma hb-btn-compacto', 'Editar');
        btnEdit.type = 'button';
        btnEdit.addEventListener('click', () => abrirModalCriarHomebrew(item));
        acoes.appendChild(btnEdit);
      }

      card.appendChild(acoes);
      els.lista.appendChild(card);
    });
  }

  /* ---------- Inicialização ---------- */
  function iniciarHomebrew() {
    const listaEl = document.getElementById('hb-lista');
    if (!listaEl) return;

    els = {
      contador: document.getElementById('hb-contador'),
      busca: document.getElementById('hb-busca'),
      btnNovo: document.getElementById('btn-hb-novo'),
      btnExportar: document.getElementById('btn-hb-exportar'),
      btnImportar: document.getElementById('btn-hb-importar'),
      inpImportar: document.getElementById('inp-hb-importar'),
      filtrosCat: document.getElementById('hb-filtros-categoria'),
      filtrosRar: document.getElementById('hb-filtros-raridade'),
      lista: listaEl,
      modalBackdrop: document.getElementById('hb-modal-backdrop'),
      modalTitulo: document.getElementById('hb-modal-titulo'),
      modalCorpo: document.getElementById('hb-modal-corpo'),
      modalFechar: document.getElementById('hb-modal-fechar')
    };

    if (els.busca) {
      els.busca.addEventListener('input', () => {
        estado.termoBusca = els.busca.value || '';
        renderizar();
      });
    }

    if (els.btnNovo) {
      els.btnNovo.addEventListener('click', () => abrirModalCriarHomebrew());
    }

    if (els.btnExportar) {
      els.btnExportar.addEventListener('click', exportarCustomJson);
    }

    if (els.btnImportar && els.inpImportar) {
      els.btnImportar.addEventListener('click', () => els.inpImportar.click());
      els.inpImportar.addEventListener('change', (e) => {
        const arq = e.target.files?.[0];
        if (arq) importarJsonArquivo(arq);
        els.inpImportar.value = '';
      });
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

    /* Atualiza automaticamente assim que carregador.js terminar de ler indice.json */
    window.addEventListener('nova:homebrew-carregado', renderizar);

    renderizar();
  }

  window.NOVA_HOMEBREW = {
    listarTodos: listarTodosRegistros,
    obterPorId,
    salvarCustom,
    removerCustom,
    exportarCustomJson
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarHomebrew);
  } else {
    iniciarHomebrew();
  }
})();
