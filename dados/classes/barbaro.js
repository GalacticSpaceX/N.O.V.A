/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: BÁRBARO (v5.0)
   Arquivo: dados/classes/barbaro.js
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'barbaro',
    nome: 'Bárbaro',
    versao: '5.0',
    temporadaId: 'temp1',
    papel: 'Linha de Frente • Brutalidade & Resistência',
    dificuldade: 'Iniciante',
    atributosChave: ['FTD', 'VIG', 'FOR'],
    recursos: ['EST'],
    statsBase: { VIG: 14, MEN: 7, FTD: 15, FOR: 13, DES: 10, INT: 7, FE: 7, ARC: 7 },
    nivelEspecializacao: 15,
    proficiencias: 'Armas Simples, Armas Marciais Pesadas, Armaduras Leves e Médias.',
    periciasSugeridas: ['Atletismo', 'Intimidação', 'Sobrevivência', 'Resistência Física'],
    equipamentoInicial: [
      'Machado Grande de Ferro Cinzento',
      '2 Machadinhas de Arremesso',
      'Gibão de Peles Reforçado'
    ],
    resumo:
      'Combatente de linha de frente (FTD 15 / FOR 13) que canaliza a Fúria das Cinzas para suportar impactos e devastar inimigos.',
    descricao:
      'Guerreiro indomável que canaliza a Fúria das Cinzas para ignorar ferimentos, sustentar a linha de frente e esmagar defesas com golpes devastadores.',
    habilidadesIniciais: [
      {
        id: 'hab_bar_furia_cinzas',
        nome: 'Fúria das Cinzas',
        nivel: 1,
        tipoAcao: 'bonus',
        custo: '2x / Desc. Longo',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FTD',
        descricao:
          'Por 3 turnos: concede Resistência física e +2 de dano corpo a corpo (não pode conjurar enquanto durar). Passiva: Defesa Sem Armadura soma o modificador de VIG.'
      }
    ],
    habilidades: [
      {
        id: 'hab_bar_furia_cinzas',
        nome: 'Fúria das Cinzas',
        nivel: 1,
        tipoAcao: 'bonus',
        custo: '2x / Desc. Longo',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FTD',
        descricao:
          'Por 3 turnos: concede Resistência física e +2 de dano corpo a corpo (não pode conjurar enquanto durar). Passiva: Defesa Sem Armadura soma o modificador de VIG.'
      },
      {
        id: 'hab_bar_ataque_descuidado',
        nome: 'Ataque Descuidado',
        nivel: 5,
        tipoAcao: 'livre',
        custo: 'Ação Livre',
        alcance: 'Corpo a corpo',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FOR',
        descricao:
          'Concede Vantagem nos ataques corpo a corpo neste turno; inimigos têm Vantagem contra você até o início do seu próximo turno.'
      },
      {
        id: 'hab_bar_sentido_perigo',
        nome: 'Sentido de Perigo',
        nivel: 10,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Vantagem em testes de Reflexos contra perigos visíveis e +2 em Iniciativa.'
      },
      {
        id: 'hab_bar_brutalidade_crua',
        nome: 'Brutalidade Crua',
        nivel: 20,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Corpo a corpo',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FOR',
        descricao:
          'Acertos críticos corpo a corpo somam +1d20 extra além da dobra padrão de dados.'
      },
      {
        id: 'hab_bar_furia_apex',
        nome: 'Fúria Apex',
        nivel: 25,
        tipoAcao: 'passiva',
        custo: 'Passiva / Marco',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FTD',
        descricao:
          'Berserker: ao cair a 0 PV em Fúria, teste FTD DT 12 para ficar com 1 PV (1x/combate). Sentinela: inimigos adjacentes têm Desvantagem contra aliados. Bestial: o Urso ganha +2 Defesa e derruba se falharem FOR/FTD.'
      },
      {
        id: 'hab_bar_furia_eterna',
        nome: 'Fúria Eterna',
        nivel: 30,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FTD',
        descricao:
          'Fúria sobe para 4 cargas/Descanso Longo, dura 5 turnos e recupera 2 EST sempre que você sofrer dano.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Fúria das Cinzas (2x/DL, 3t, +2 melee, Res. física e mod VIG na Defesa sem armadura).' },
      { nivel: 5, marco: 'Ataque Descuidado (Ação Livre: Vantagem melee; inimigos têm Vantagem até próx. turno).' },
      { nivel: 10, marco: 'Sentido de Perigo (Vantagem em Reflexos vs. perigos visíveis e +2 em Iniciativa).' },
      { nivel: 15, marco: 'Especialização Primal (Berserker, Sentinela ou Bestial).' },
      { nivel: 20, marco: 'Brutalidade Crua (críticos melee somam +1d20 extra além da dobra padrão).' },
      { nivel: 25, marco: 'Fúria Apex (evolução da Especialização escolhida).' },
      { nivel: 30, marco: 'Fúria Eterna (4 cargas/DL, 5 turnos e +2 EST ao sofrer dano).' }
    ],
    especializacoes: [
      {
        id: 'berserker',
        nome: 'Berserker',
        eixo: 'VIG + FOR',
        nivelMinimo: 15,
        nivelRequerido: 15,
        bonusStats: { FOR: 10, VIG: 10 },
        bonusResumo: '+10 FOR, +10 VIG',
        resumo: 'Converte ferimentos sofridos em dano bruto.',
        passivaNome: 'Fúria Sangrenta',
        passivaDescricao: 'Soma 10% do PV perdido no dano (ex.: −100 PV → +10 dano).',
        habilidades: []
      },
      {
        id: 'sentinela',
        nome: 'Sentinela',
        eixo: 'FTD + VIG',
        nivelMinimo: 15,
        nivelRequerido: 15,
        bonusStats: { VIG: 5 },
        bonusResumo: '+5 VIG',
        resumo: 'Muralha inabalável capaz de negar dano por 2 turnos.',
        passivaNome: 'Bastião de Cinzas',
        passivaDescricao: 'Nega todo o dano recebido por 2 turnos, mas perde 50% do movimento. (Recarga proposta: 1x/Desc. Longo — pendente confirmação.)',
        habilidades: []
      },
      {
        id: 'bestial',
        nome: 'Bestial',
        eixo: 'FTD + ARC',
        nivelMinimo: 15,
        nivelRequerido: 15,
        bonusStats: { ARC: 5 },
        bonusResumo: '+5 ARC',
        resumo: 'Canaliza a selva ancestral para invocar um Urso aliado.',
        passivaNome: 'Invocar Urso',
        passivaDescricao: 'Invoca um Urso aliado para lutar ao seu lado. (Proposta: 10 EST ou 1x/Desc. Longo, PV = FTD×4 — pendente confirmação.)',
        habilidades: []
      }
    ]
  });
})();
