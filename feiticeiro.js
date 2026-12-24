/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: FEITICEIRO (v4.4)
   Arquivo: dados/classes/feiticeiro.js
   Passiva oficial: +1% de Chroma ganho a cada 10 pontos de ARC.
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'feiticeiro',
    nome: 'Feiticeiro',
    temporadaId: 'temp1',
    papel: 'Conjurador Instintivo • Arcano & Sifão de Chroma',
    dificuldade: 'Intermediário',
    atributosChave: ['ARC', 'MEN', 'DES'],
    bonusIniciais: { ARC: 2, MEN: 1 },
    proficiencias: 'Armas Simples, Adagas, Catalisadores Arcanos e Armaduras Leves.',
    periciasSugeridas: ['Ocultismo', 'Arcanismo', 'Enganação', 'Persuasão'],
    equipamentoInicial: [
      'Catalisador de Cinza Cristalina',
      'Adaga Ritualística',
      'Manto do Sifão'
    ],
    descricao:
      'Portador de sangue ressonante com a Coroa de Cinzas, capaz de drenar Chroma residual dos caídos e moldar feitiçarias voláteis.',
    passiva: {
      id: 'pas_sifao_chroma',
      nome: 'Sifão de Chroma',
      tipoAcao: 'passiva',
      descricao:
        'Recebe +1% de Chroma adicional a cada 10 pontos de ARC em qualquer recompensa de Chroma concedida pelo Mestre.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_fei_seta_cinza',
        nome: 'Lança de Chroma',
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '4 PM',
        alcance: '15m (10 quadrados)',
        tipoDano: 'Arcano',
        escalaDano: true,
        atributoEscala: 'ARC',
        descricao:
          'Dispara um dardo condensado de energia arcana que causa 2d6 + modificador de ARC. Em acerto crítico, recupera 3 PM.'
      },
      {
        id: 'hab_fei_pulso_instavel',
        nome: 'Pulso Instável',
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '3 PM',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Potencializa sua próxima feitiçaria neste turno, adicionando +1d6 de dano ou +3m de alcance.'
      },
      {
        id: 'hab_fei_dreno_essencia',
        nome: 'Colheita Residual',
        nivelDesbloqueio: 3,
        tipoAcao: 'reacao',
        custo: '0 PM',
        alcance: '9m (6 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Quando um inimigo cai a 0 PV a até 9m, absorve fagulhas da queda e recupera 1d6 PM (1 vez por rodada).'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Sifão de Chroma (+1% por 10 ARC), Lança de Chroma e Pulso Instável.' },
      { nivel: 3, marco: 'Colheita Residual e +1 em testes de conjuração Arcana.' },
      { nivel: 5, marco: 'Desbloqueio de Especialização (Tecelão do Abismo ou Pacto Rubro).' },
      { nivel: 7, marco: 'Sobrecarga: pode gastar PV no lugar de PM em emergências (2 PV por 1 PM).' },
      { nivel: 10, marco: 'Ressonância Suprema: Pulso Instável passa a conceder +2d6 de dano.' }
    ],
    especializacoes: [
      {
        id: 'tecelao_abismo',
        nome: 'Tecelão do Abismo',
        nivelMinimo: 5,
        resumo: 'Manipula fendas sombrias para controlar o campo e drenar o foco inimigo.',
        bonus: { pm: 6 },
        habilidades: [
          {
            id: 'esp_tec_ruptura',
            nome: 'Fenda Devoradora',
            tipoAcao: 'acao',
            custo: '8 PM',
            alcance: '12m (8 quadrados)',
            tipoDano: 'Sombrio',
            escalaDano: true,
            atributoEscala: 'ARC',
            descricao:
              'Abre uma fenda de 3m de raio que causa 3d6 de dano Sombrio e puxa alvos afetados 1,5m para o centro.'
          }
        ]
      },
      {
        id: 'pacto_rubro',
        nome: 'Pacto Rubro',
        nivelMinimo: 5,
        resumo: 'Sacrifica vitalidade controlada para amplificar feitiços com poder explosivo.',
        bonus: { pv: 10 },
        habilidades: [
          {
            id: 'esp_pac_chama_sangue',
            nome: 'Chama Escarlate',
            tipoAcao: 'bonus',
            custo: '6 PV',
            alcance: 'Pessoal',
            tipoDano: 'Fogo / Arcano',
            escalaDano: true,
            atributoEscala: 'ARC',
            descricao:
              'Sua próxima habilidade mágica ignora resistência elemental e causa +2d6 de dano adicional.'
          }
        ]
      }
    ]
  });
})();
