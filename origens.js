/* =========================================================
   N.O.V.A • COROA DE CINZAS — AS 4 ORIGENS / RAÇAS
   Arquivo: dados/origens.js
   Exporta: window.NOVA_ORIGENS e window.NOVA.origens
   ========================================================= */

(function () {
  'use strict';

  const LINHAGENS_ARISTOCRATA = [
    { id: 'chama', nome: 'Chama', descricao: 'Afinidade com fogo e brasas antigas.' },
    { id: 'geada', nome: 'Geada', descricao: 'Afinidade com frio cortante e gelo.' },
    { id: 'luz', nome: 'Luz', descricao: 'Afinidade com clarão radiante e selos solares.' },
    { id: 'veneno', nome: 'Veneno', descricao: 'Afinidade com toxinas e miasmas.' },
    { id: 'relampago', nome: 'Relâmpago', descricao: 'Afinidade com descargas e tempestades.' }
  ];

  const ORIGENS = [
    {
      id: 'elfo',
      nome: 'Elfo',
      temporadaId: 'temp1',
      origemRegistro: 'oficial',
      diferencaEstetica: true,
      aparencia: 'Única origem com traços estéticos físicos próprios.',
      resumo: 'Passo ligeiro, sentidos apurados e afinidade com a penumbra e o véu.',
      movimentoBase: 12,
      multiplicadorCarga: 1,
      periciasTreinadas: ['furtividade', 'percepcao'],
      periciasLivres: 0,
      proficiencias: [],
      exigeEscolhaLinhagem: false,
      habilidades: [
        {
          id: 'passo_veloz',
          nome: 'Passo Veloz',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: '+3m de Movimento base (12m / 8 quadrados no tabuleiro de 1,5m).'
        },
        {
          id: 'furtividade_natural',
          nome: 'Furtividade Natural',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Nasce treinado em Furtividade e Percepção.'
        },
        {
          id: 'visao_do_veu',
          nome: 'Visão do Véu',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Enxerga em penumbra e névoa, com Vantagem contra encantamentos, ilusões e sono mágico.'
        }
      ]
    },
    {
      id: 'humano',
      nome: 'Humano',
      temporadaId: 'temp1',
      origemRegistro: 'oficial',
      diferencaEstetica: false,
      aparencia: 'Aparência humana comum.',
      resumo: 'Versátil em campo, habituado ao peso da marcha e ao treino marcial de milícia.',
      movimentoBase: 9,
      multiplicadorCarga: 1.25,
      periciasTreinadas: [],
      periciasLivres: 1,
      proficiencias: ['Escudos leves', 'Armaduras leves'],
      exigeEscolhaLinhagem: false,
      habilidades: [
        {
          id: 'versatilidade_humana',
          nome: 'Versatilidade Humana',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: '+1 Perícia treinada à livre escolha na criação.'
        },
        {
          id: 'treino_de_milicia',
          nome: 'Treino de Milícia',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Proficiência com escudos leves e armaduras leves, independente da classe.'
        },
        {
          id: 'fardo_firme',
          nome: 'Fardo Firme',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: '+25% na Capacidade de Carga base.'
        }
      ]
    },
    {
      id: 'aristocrata',
      nome: 'Aristocrata',
      temporadaId: 'temp1',
      origemRegistro: 'oficial',
      diferencaEstetica: false,
      aparencia: 'Aparência humana comum.',
      resumo: 'Portador de uma herança elemental antiga ligada ao sangue e ao brasão de sua casa.',
      movimentoBase: 9,
      multiplicadorCarga: 1,
      periciasTreinadas: [],
      periciasLivres: 0,
      proficiencias: [],
      exigeEscolhaLinhagem: true,
      opcoesLinhagem: LINHAGENS_ARISTOCRATA,
      habilidades: [
        {
          id: 'heranca_de_casa',
          nome: 'Herança de Casa',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Escolhe 1 Linhagem Elemental na criação: Chama, Geada, Luz, Veneno ou Relâmpago.'
        },
        {
          id: 'resistencia_de_sangue',
          nome: 'Resistência de Sangue',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Resistência (metade do dano) contra o elemento da linhagem escolhida.'
        },
        {
          id: 'manifestacao_do_brasao',
          nome: 'Manifestação do Brasão',
          tipoAcao: 'acao',
          custo: '1 carga / Descanso Curto',
          escalaDano: true,
          descricao: 'Técnica elemental ativa vinculada ao brasão; escala na régua oficial de 1d20 até 6d20.'
        }
      ]
    },
    {
      id: 'pigmeu',
      nome: 'Pigmeu',
      temporadaId: 'temp1',
      origemRegistro: 'oficial',
      diferencaEstetica: false,
      aparencia: 'Aparência humana comum.',
      resumo: 'Resistente a pressões mentais e acostumado a se ocultar entre pedras, cinzas e ruínas.',
      movimentoBase: 9,
      multiplicadorCarga: 1,
      periciasTreinadas: [],
      periciasLivres: 0,
      proficiencias: [],
      exigeEscolhaLinhagem: false,
      habilidades: [
        {
          id: 'mente_fora_da_luz',
          nome: 'Mente Fora da Luz',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Vantagem em testes de resistência contra magias e efeitos mentais (INT, MEN e FÉ).'
        },
        {
          id: 'sombra_nas_ruinas',
          nome: 'Sombra nas Ruínas',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Vantagem em testes de Furtividade em terreno de pedra, cinzas ou ruínas.'
        }
      ]
    }
  ];

  const ORIGENS_MAPA = Object.fromEntries(ORIGENS.map((o) => [o.id, o]));

  function listar(extras = []) {
    if (!Array.isArray(extras) || extras.length === 0) {
      return ORIGENS.slice();
    }
    const porId = new Map(ORIGENS.map((o) => [o.id, o]));
    extras.forEach((item) => {
      if (item && item.id) porId.set(item.id, item);
    });
    return Array.from(porId.values());
  }

  function obterPorId(id, extras = []) {
    if (!id) return null;
    const chave = String(id).trim().toLowerCase();
    if (Array.isArray(extras) && extras.length > 0) {
      const custom = extras.find((o) => o && String(o.id).toLowerCase() === chave);
      if (custom) return custom;
    }
    return ORIGENS_MAPA[chave] || null;
  }

  function obterLinhagem(linhagemId) {
    if (!linhagemId) return null;
    const chave = String(linhagemId).trim().toLowerCase();
    return LINHAGENS_ARISTOCRATA.find((l) => l.id === chave) || null;
  }

  const API_ORIGENS = {
    LISTA: ORIGENS,
    MAPA: ORIGENS_MAPA,
    LINHAGENS_ARISTOCRATA,
    listar,
    obterPorId,
    obterLinhagem
  };

  window.NOVA_ORIGENS = API_ORIGENS;
  window.NOVA = Object.assign(window.NOVA || {}, { origens: API_ORIGENS });
})();
