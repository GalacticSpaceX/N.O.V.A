/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: MAGO (v4.4)
   Arquivo: dados/classes/mago.js
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'mago',
    nome: 'Mago',
    temporadaId: 'temp1',
    papel: 'Artilharia Arcana • Precisão, Controle & Grimório',
    dificuldade: 'Avançado',
    atributosChave: ['INT', 'MEN', 'ARC'],
    bonusIniciais: { INT: 2, MEN: 1 },
    proficiencias: 'Cajados, Varinhas, Adagas, Grimórios e Vestes Arcanas.',
    periciasSugeridas: ['Arcanismo', 'História', 'Investigação', 'Tática'],
    equipamentoInicial: [
      'Cajado de Carvalho Rúnico',
      'Grimório de Cinza Selada',
      'Túnica de Erudito'
    ],
    descricao:
      'Estudioso rigoroso das leis que sustentam a realidade, capaz de decifrar padrões elementais e desatar feitiçarias de alto impacto.',
    passiva: {
      id: 'pas_grimorio_fluido',
      nome: 'Estudo Metódico',
      tipoAcao: 'passiva',
      descricao:
        'A primeira magia de dano ou controle que você conjura em cada combate custa 2 PM a menos (mínimo 1 PM).'
    },
    habilidadesIniciais: [
      {
        id: 'hab_mag_projetil_runico',
        nome: 'Projétil Rúnico',
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '4 PM',
        alcance: '18m (12 quadrados)',
        tipoDano: 'Arcano / Gelo',
        escalaDano: true,
        atributoEscala: 'INT',
        descricao:
          'Lança feixes precisos de runas brilhantes que causam 2d6 + modificador de INT e recebem +2 em acerto contra alvos descobertos.'
      },
      {
        id: 'hab_mag_barreira_arcana',
        nome: 'Barreira Rúnica',
        nivelDesbloqueio: 1,
        tipoAcao: 'reacao',
        custo: '4 PM',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'INT',
        descricao:
          'Ao ser alvo de um ataque, ergue um selo mágico que concede +4 de Defesa contra esse golpe.'
      },
      {
        id: 'hab_mag_explosao_gelo',
        nome: 'Estilhaço Glacial',
        nivelDesbloqueio: 3,
        tipoAcao: 'acao',
        custo: '6 PM',
        alcance: '15m (10 quadrados)',
        tipoDano: 'Gelo',
        escalaDano: true,
        atributoEscala: 'INT',
        descricao:
          'Detona gelo em 3m de raio causando 2d8 + modificador de INT de dano de Gelo e reduzindo o movimento dos alvos em 3m.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Estudo Metódico, Projétil Rúnico e Barreira Rúnica.' },
      { nivel: 3, marco: 'Estilhaço Glacial e +1 na CD de suas feitiçarias.' },
      { nivel: 5, marco: 'Desbloqueio de Especialização (Erudito da Chama Fria ou Lâmina Arcana).' },
      { nivel: 7, marco: 'Recuperação Mental: recupera 25% do PM Máximo uma vez entre Graças.' },
      { nivel: 10, marco: 'Arquimago: pode aplicar +1 alvo adicional a feitiçarias de alvo único.' }
    ],
    especializacoes: [
      {
        id: 'erudito_chama_fria',
        nome: 'Erudito da Chama Fria',
        nivelMinimo: 5,
        resumo: 'Domina magias elementais de área com dano amplificado e congelamento tático.',
        bonus: { pm: 8 },
        habilidades: [
          {
            id: 'esp_eru_cometa',
            nome: 'Cometa de Cinza Gélida',
            tipoAcao: 'acao',
            custo: '9 PM',
            alcance: '18m (12 quadrados)',
            tipoDano: 'Gelo / Arcano',
            escalaDano: true,
            atributoEscala: 'INT',
            descricao:
              'Impacta uma área de 4,5m causando 4d6 + modificador de INT e deixando o solo congelado por 2 rodadas.'
          }
        ]
      },
      {
        id: 'lamina_arcana',
        nome: 'Lâmina Arcana',
        nivelMinimo: 5,
        resumo: 'Integra esgrima ágil com lâminas conjuradas e defesas rúnicas de curto alcance.',
        bonus: { defesaOutros: 2 },
        habilidades: [
          {
            id: 'esp_lam_corte_runico',
            nome: 'Corte Rúnico',
            tipoAcao: 'acao',
            custo: '5 PM',
            alcance: 'Corpo a corpo',
            tipoDano: 'Arcano',
            escalaDano: true,
            atributoEscala: 'INT',
            descricao:
              'Realiza um ataque corpo a corpo usando INT no acerto e dano (2d8 + INT) e pode recuar 1,5m sem provocar reação.'
          }
        ]
      }
    ]
  });
})();
