/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: GUERREIRO (v4.4)
   Arquivo: dados/classes/guerreiro.js
   Nota v4.4: Paladino migrado para Especialização do Guerreiro
              (com +10% PV Máximo e habilidades consagradas).
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'guerreiro',
    nome: 'Guerreiro',
    temporadaId: 'temp1',
    papel: 'Vanguarda Marcial • Controle de Posição & Versatilidade',
    dificuldade: 'Iniciante',
    atributosChave: ['FOR', 'VIG', 'FTD'],
    bonusIniciais: { FOR: 1, VIG: 1, FTD: 1 },
    proficiencias: 'Todas as Armas Simples e Marciais, Todas as Armaduras e Escudos.',
    periciasSugeridas: ['Atletismo', 'Tática', 'Intimidação', 'Percepção'],
    equipamentoInicial: [
      'Espada Longa de Aço Temperado',
      'Escudo Redondo de Ferro',
      'Cota de Malha Cinzenta'
    ],
    descricao:
      'Mestre da disciplina marcial e das posições de combate, capaz de alternar entre muralha intransponível e lâmina implacável.',
    passiva: {
      id: 'pas_postura_batalha',
      nome: 'Maestria de Postura',
      tipoAcao: 'passiva',
      descricao:
        'A primeira troca de Posição de Combate em cada encontro não consome Ação Bônus. Em Posição de Defesa recebe +1 extra em Bloqueio; em Posição de Ataque recebe +1 extra em Acerto.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_gue_estocada_tatica',
        nome: 'Golpe Tático',
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '4 EST',
        alcance: 'Corpo a corpo',
        tipoDano: 'Cortante / Perfurante',
        escalaDano: true,
        atributoEscala: 'FOR',
        descricao:
          'Ataca com precisão calculada (+2 Acerto). Em caso de acerto, pode empurrar o alvo 1,5m (1 quadrado) ou reduzir a Defesa dele em 1 até o próximo turno.'
      },
      {
        id: 'hab_gue_retomar_folego',
        nome: 'Retomar Fôlego',
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '3 EST',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'VIG',
        descricao:
          'Recupera 1d10 + nível de PV imediatamente (1 vez por combate).'
      },
      {
        id: 'hab_gue_contra_ataque',
        nome: 'Riposta Marcial',
        nivelDesbloqueio: 3,
        tipoAcao: 'reacao',
        custo: '4 EST',
        alcance: 'Corpo a corpo',
        tipoDano: 'Arma',
        escalaDano: true,
        atributoEscala: 'FOR',
        descricao:
          'Quando um inimigo adjacente erra um ataque contra você (ou você realiza um Bloqueio bem-sucedido), desfere imediatamente um contra-ataque.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Maestria de Postura, Golpe Tático e Retomar Fôlego.' },
      { nivel: 3, marco: 'Riposta Marcial e +1 em testes de Bloqueio.' },
      { nivel: 5, marco: 'Desbloqueio de Especialização (Paladino ou Campeão da Lâmina).' },
      { nivel: 7, marco: 'Impulso de Combate: +1 Ação adicional uma vez por combate.' },
      { nivel: 10, marco: 'Veterano das Cinzas: margem de crítico ampliada em 1 com armas marciais.' }
    ],
    especializacoes: [
      {
        id: 'paladino',
        nome: 'Paladino',
        nivelMinimo: 5,
        resumo:
          'Cavaleiro juramentado que une vigor extraordinário (+10% PV Máximo) à chama sagrada da Graça para proteger aliados e punir o profano.',
        bonusPercentualPv: 0.1,
        bonus: { pvPercentual: 10 },
        habilidades: [
          {
            id: 'esp_pal_bencao_vigor',
            nome: 'Corpo Consagrado',
            tipoAcao: 'passiva',
            custo: '',
            alcance: 'Pessoal',
            tipoDano: '',
            escalaDano: false,
            atributoEscala: 'VIG',
            descricao:
              'Seu PV Máximo aumenta permanentemente em +10% (aplicado automaticamente na ficha e no painel do grupo).'
          },
          {
            id: 'esp_pal_golpe_consagrado',
            nome: 'Golpe Consagrado',
            tipoAcao: 'acao',
            custo: '5 PM + 3 EST',
            alcance: 'Corpo a corpo',
            tipoDano: 'Sagrado',
            escalaDano: true,
            atributoEscala: 'FE',
            descricao:
              'Imbui a arma com luz dourada da Graça, adicionando +2d6 de dano Sagrado ao ataque (+3d6 contra mortos-vivos e abissais).'
          },
          {
            id: 'esp_pal_aura_juramento',
            nome: 'Aura do Juramento',
            tipoAcao: 'bonus',
            custo: '6 PM',
            alcance: '4,5m (3 quadrados)',
            tipoDano: '',
            escalaDano: false,
            atributoEscala: 'FE',
            descricao:
              'Por 3 rodadas, você e aliados a até 4,5m recebem +2 em Defesa e +2 em testes de resistência contra medo e corrupção.'
          }
        ]
      },
      {
        id: 'campeao_lamina',
        nome: 'Campeão da Lâmina',
        nivelMinimo: 5,
        resumo:
          'Duelista implacável focado em golpes críticos, quebra de postura e encadeamento de ataques.',
        bonus: { acerto: 1 },
        habilidades: [
          {
            id: 'esp_cam_golpe_decisivo',
            nome: 'Corte Decisivo',
            tipoAcao: 'acao',
            custo: '6 EST',
            alcance: 'Corpo a corpo',
            tipoDano: 'Cortante',
            escalaDano: true,
            atributoEscala: 'FOR',
            descricao:
              'Desfere dois ataques rápidos ou um ataque único com margem de crítico 18–20 e +1d8 de dano extra.'
          }
        ]
      }
    ]
  });
})();
