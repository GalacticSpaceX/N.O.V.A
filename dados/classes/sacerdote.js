/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: SACERDOTE (v4.4)
   Arquivo: dados/classes/sacerdote.js
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'sacerdote',
    nome: 'Sacerdote',
    temporadaId: 'temp1',
    papel: 'Suporte & Orações • Cura, Proteção & Fogo Sagrado',
    dificuldade: 'Iniciante',
    atributosChave: ['FE', 'MEN', 'VIG'],
    bonusIniciais: { FE: 2, MEN: 1 },
    proficiencias: 'Maças, Cajados, Sinos Sagrados, Armaduras Leves e Médias, Escudos.',
    periciasSugeridas: ['Religião', 'Medicina', 'Intuição', 'Persuasão'],
    equipamentoInicial: [
      'Sino Sagrado de Latão',
      'Maça Curta Consagrada',
      'Hábito Litúrgico Reforçado'
    ],
    descricao:
      'Intercessor da Graça que sustenta a esperança dos Maculados com orações curativas, bênçãos protetoras e luz purificadora.',
    passiva: {
      id: 'pas_chama_graca',
      nome: 'Chama da Graça',
      tipoAcao: 'passiva',
      descricao:
        'Todas as suas orações de cura restauram +3 PV adicionais. Aliados curados por você recebem +1 em Defesa até o início do próximo turno.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_sac_prece_cura',
        nome: 'Prece de Restauração',
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '5 PM',
        alcance: '12m (8 quadrados)',
        tipoDano: '',
        escalaDano: true,
        atributoEscala: 'FE',
        descricao:
          'Restaura 2d6 + modificador de FE de PV em um aliado visível (somado à passiva Chama da Graça).'
      },
      {
        id: 'hab_sac_lanca_luz',
        nome: 'Fagulha Sagrada',
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '4 PM',
        alcance: '15m (10 quadrados)',
        tipoDano: 'Sagrado',
        escalaDano: true,
        atributoEscala: 'FE',
        descricao:
          'Invoca um lampejo dourado causando 1d10 + modificador de FE de dano Sagrado. O próximo aliado que atacar o alvo recebe +2 no acerto.'
      },
      {
        id: 'hab_sac_bencao_escudo',
        nome: 'Selo de Proteção',
        nivelDesbloqueio: 3,
        tipoAcao: 'bonus',
        custo: '4 PM',
        alcance: '9m (6 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Concede a um aliado +2 de Defesa e 6 pontos de proteção temporária por 2 rodadas.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Chama da Graça, Prece de Restauração e Fagulha Sagrada.' },
      { nivel: 3, marco: 'Selo de Proteção e +1 Fragmento de Graça máximo.' },
      { nivel: 5, marco: 'Desbloqueio de Especialização (Oráculo da Alvorada ou Inquisidor das Cinzas).' },
      { nivel: 7, marco: 'Oração em Grupo: Prece de Restauração pode curar até 2 aliados gastando +3 PM.' },
      { nivel: 10, marco: 'Milagre da Coroa: reergue um aliado caído a 0 PV com 35% do PV Máximo (1x/Graça).' }
    ],
    especializacoes: [
      {
        id: 'oraculo_alvorada',
        nome: 'Oráculo da Alvorada',
        nivelMinimo: 5,
        resumo: 'Maximiza cura em grupo, dissipação de maldições e preservação da equipe.',
        bonus: { pm: 6 },
        habilidades: [
          {
            id: 'esp_ora_hino',
            nome: 'Hino da Alvorada',
            tipoAcao: 'acao',
            custo: '8 PM',
            alcance: '9m (6 quadrados)',
            tipoDano: '',
            escalaDano: true,
            atributoEscala: 'FE',
            descricao:
              'Todos os aliados a até 9m recuperam 2d6 + modificador de FE de PV e removem 1 condição negativa.'
          }
        ]
      },
      {
        id: 'inquisidor_cinzas',
        nome: 'Inquisidor das Cinzas',
        nivelMinimo: 5,
        resumo: 'Converte fé fervorosa em chamas julgadoras contra chefes e criaturas profanas.',
        bonus: { acerto: 1 },
        habilidades: [
          {
            id: 'esp_inq_veredito',
            nome: 'Veredito Solar',
            tipoAcao: 'acao',
            custo: '7 PM',
            alcance: '15m (10 quadrados)',
            tipoDano: 'Sagrado / Fogo',
            escalaDano: true,
            atributoEscala: 'FE',
            descricao:
              'Desce uma coluna de fogo dourado causando 3d8 + modificador de FE e marcando o alvo (+2 de dano recebido até o fim da rodada).'
          }
        ]
      }
    ]
  });
})();
