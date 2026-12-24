/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: BÁRBARO (v4.4)
   Arquivo: dados/classes/barbaro.js
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'barbaro',
    nome: 'Bárbaro',
    temporadaId: 'temp1',
    papel: 'Linha de Frente • Brutalidade & Resistência',
    dificuldade: 'Iniciante',
    atributosChave: ['FOR', 'VIG', 'FTD'],
    bonusIniciais: { FOR: 2, VIG: 1 },
    proficiencias: 'Armas Simples, Armas Marciais Pesadas, Armaduras Leves e Médias.',
    periciasSugeridas: ['Atletismo', 'Intimidação', 'Sobrevivência', 'Resistência'],
    equipamentoInicial: [
      'Machado Grande de Ferro Cinzento',
      '2 Machadinhas de Arremesso',
      'Gibão de Peles Reforçado'
    ],
    descricao:
      'Guerreiro indomável que canaliza a fúria das cinzas para ignorar ferimentos e esmagar defesas com golpes devastadores.',
    passiva: {
      id: 'pas_furia_cinzas',
      nome: 'Fúria das Cinzas',
      tipoAcao: 'passiva',
      descricao:
        'Quando está com 50% ou menos de PV, recebe +2 em rolagens de dano corpo a corpo e reduz em 2 todo dano físico sofrido.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_bar_furia',
        nome: 'Despertar da Fúria',
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '4 EST',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FOR',
        descricao:
          'Por 3 rodadas, recebe +2 de dano corpo a corpo, vantagem em testes de FOR e resistência a dano cortante e contundente. Não pode conjurar feitiçarias enquanto durar.'
      },
      {
        id: 'hab_bar_golpe_brutal',
        nome: 'Golpe Esmagador',
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '5 EST',
        alcance: 'Corpo a corpo',
        tipoDano: 'Contundente / Cortante',
        escalaDano: true,
        atributoEscala: 'FOR',
        descricao:
          'Desfere um golpe pesado com +1d8 de dano adicional. Se o alvo estiver em Posição de Defesa, quebra a guarda dele e o retorna para Posição Neutra.'
      },
      {
        id: 'hab_bar_grito_guerra',
        nome: 'Rugido de Batalha',
        nivelDesbloqueio: 3,
        tipoAcao: 'bonus',
        custo: '4 EST',
        alcance: '6m (4 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'VIG',
        descricao:
          'Inimigos a até 6m devem passar em teste de MEN ou sofrem -2 no próximo ataque. Aliados no alcance ganham +1d4 no próximo teste de ataque.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Fúria das Cinzas, Despertar da Fúria e Golpe Esmagador.' },
      { nivel: 3, marco: 'Rugido de Batalha e +1 em testes de Resistência física.' },
      { nivel: 5, marco: 'Desbloqueio de Especialização (Berserker da Forja ou Guardião Totêmico).' },
      { nivel: 7, marco: 'Fúria passa a durar 4 rodadas e concede +3 de dano corpo a corpo.' },
      { nivel: 10, marco: 'Inquebrável: uma vez por descanso na Graça, permanece com 1 PV ao cair a 0.' }
    ],
    especializacoes: [
      {
        id: 'berserker_forja',
        nome: 'Berserker da Forja',
        nivelMinimo: 5,
        resumo: 'Converte dor em poder ofensivo extremo, incendiando sua arma com cinza viva.',
        bonus: { danoCorpoACorpo: 2 },
        habilidades: [
          {
            id: 'esp_ber_frenesi',
            nome: 'Frenesi Incandescente',
            tipoAcao: 'bonus',
            custo: '6 EST',
            alcance: 'Corpo a corpo',
            tipoDano: 'Fogo',
            escalaDano: true,
            atributoEscala: 'FOR',
            descricao:
              'Realiza um ataque adicional com sua arma corpo a corpo causando +1d6 de dano de Fogo.'
          }
        ]
      },
      {
        id: 'guardiao_totemico',
        nome: 'Guardião Totêmico',
        nivelMinimo: 5,
        resumo: 'Canaliza espíritos primordiais para proteger aliados e absorver impacto no fronte.',
        bonus: { defesaOutros: 1 },
        habilidades: [
          {
            id: 'esp_tot_pele_pedra',
            nome: 'Pele de Cinza Petrificada',
            tipoAcao: 'reacao',
            custo: '5 EST',
            alcance: 'Pessoal',
            tipoDano: '',
            escalaDano: false,
            atributoEscala: 'VIG',
            descricao:
              'Ao sofrer um ataque, reduz o dano recebido em 1d10 + modificador de VIG.'
          }
        ]
      }
    ]
  });
})();
