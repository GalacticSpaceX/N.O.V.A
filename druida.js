/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: DRUIDA (v4.4)
   Arquivo: dados/classes/druida.js
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'druida',
    nome: 'Druida',
    temporadaId: 'temp1',
    papel: 'Híbrido Natural • Controle de Terreno, Cura & Metamorfose',
    dificuldade: 'Intermediário',
    atributosChave: ['FE', 'MEN', 'VIG'],
    bonusIniciais: { FE: 2, VIG: 1 },
    proficiencias: 'Cajados, Lanças, Foices, Armaduras Leves e Médias (não metálicas), Escudos de Madeira.',
    periciasSugeridas: ['Natureza', 'Sobrevivência', 'Medicina', 'Percepção'],
    equipamentoInicial: [
      'Cajado de Raiz Antiga',
      'Foice Curva de Pedra',
      'Veste de Couro e Musgo'
    ],
    descricao:
      'Guardião dos ciclos antigos que ainda resistem sob as cinzas, moldando flora, tempestades e formas bestiais.',
    passiva: {
      id: 'pas_vinculo_primordial',
      nome: 'Vínculo Primordial',
      tipoAcao: 'passiva',
      descricao:
        'Ignora terreno difícil natural. Ao iniciar seu turno em terreno natural ou afetado por sua magia, recupera 2 PV.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_dru_espinhos',
        nome: 'Chicote de Espinhos',
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '4 PM',
        alcance: '9m (6 quadrados)',
        tipoDano: 'Perfurante / Natureza',
        escalaDano: true,
        atributoEscala: 'FE',
        descricao:
          'Invoca vinhas espinhosas que causam 1d10 + modificador de FE e reduzem o movimento do alvo em 3m até o próximo turno.'
      },
      {
        id: 'hab_dru_seiva',
        nome: 'Seiva Restauradora',
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '4 PM',
        alcance: '9m (6 quadrados)',
        tipoDano: '',
        escalaDano: true,
        atributoEscala: 'FE',
        descricao:
          'Envolve um aliado em seiva luminosa, restaurando 1d8 + modificador de FE de PV.'
      },
      {
        id: 'hab_dru_forma_feral',
        nome: 'Aspecto da Fera',
        nivelDesbloqueio: 3,
        tipoAcao: 'bonus',
        custo: '6 PM',
        alcance: 'Pessoal',
        tipoDano: 'Cortante',
        escalaDano: true,
        atributoEscala: 'VIG',
        descricao:
          'Por 3 rodadas, manifesta garras e pelagem espectral: +3m de movimento, +2 Defesa e ataques desarmados causam 1d8 + VIG.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Vínculo Primordial, Chicote de Espinhos e Seiva Restauradora.' },
      { nivel: 3, marco: 'Aspecto da Fera e resistência a veneno.' },
      { nivel: 5, marco: 'Desbloqueio de Especialização (Círculo das Feras ou Guardião das Raízes).' },
      { nivel: 7, marco: 'Seiva Restauradora cura também 1 condição física leve (sangramento ou veneno).' },
      { nivel: 10, marco: 'Avatar do Ciclo: pode sustentar duas zonas naturais simultâneas.' }
    ],
    especializacoes: [
      {
        id: 'circulo_feras',
        nome: 'Círculo das Feras',
        nivelMinimo: 5,
        resumo: 'Aprimora metamorfoses selvagens para lutar na linha de frente com ferocidade.',
        bonus: { pv: 12, movimento: 1.5 },
        habilidades: [
          {
            id: 'esp_fer_investida',
            nome: 'Bote do Predador',
            tipoAcao: 'acao',
            custo: '5 EST',
            alcance: 'Corpo a corpo',
            tipoDano: 'Cortante',
            escalaDano: true,
            atributoEscala: 'FOR',
            descricao:
              'Salta até 4,5m e ataca com garras causando 2d8 de dano. Se acertar, o alvo deve resistir ou cai derrubado.'
          }
        ]
      },
      {
        id: 'guardiao_raizes',
        nome: 'Guardião das Raízes',
        nivelMinimo: 5,
        resumo: 'Especialista em controle de área, barreiras vivas e suporte sustentado ao grupo.',
        bonus: { pm: 6 },
        habilidades: [
          {
            id: 'esp_rai_bosque',
            nome: 'Bosque Cinzento',
            tipoAcao: 'acao',
            custo: '8 PM',
            alcance: '12m (8 quadrados)',
            tipoDano: '',
            escalaDano: false,
            atributoEscala: 'FE',
            descricao:
              'Cria uma área de 4,5m de raio por 3 rodadas: inimigos ficam com terreno difícil e aliados curam 1d6 PV no início do turno.'
          }
        ]
      }
    ]
  });
})();
