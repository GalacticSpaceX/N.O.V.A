/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: ARQUEIRO (v4.4)
   Arquivo: dados/classes/arqueiro.js
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'arqueiro',
    nome: 'Arqueiro',
    temporadaId: 'temp1',
    papel: 'Dano à Distância • Precisão, Mobilidade & Controle',
    dificuldade: 'Iniciante',
    atributosChave: ['DES', 'FTD', 'MEN'],
    bonusIniciais: { DES: 2, FTD: 1 },
    proficiencias: 'Arcos, Bestas, Armas Leves, Adagas e Armaduras Leves.',
    periciasSugeridas: ['Percepção', 'Furtividade', 'Sobrevivência', 'Acrobacia'],
    equipamentoInicial: [
      'Arco Longo de Teixo',
      'Aljava com 20 Flechas de Aço',
      'Adaga de Caça',
      'Armadura de Couro Batido'
    ],
    descricao:
      'Atirador vigilante que domina linhas de visão e distância segura, punindo alvos expostos antes que possam alcançar o grupo.',
    passiva: {
      id: 'pas_olho_falcao',
      nome: 'Olho de Falcão',
      tipoAcao: 'passiva',
      descricao:
        'Ignora penalidades de cobertura parcial em ataques à distância e amplia em +6m (4 quadrados) o alcance efetivo de arcos e bestas.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_arq_disparo_preciso',
        nome: 'Disparo Perfurante',
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '4 EST',
        alcance: 'Arma à distância',
        tipoDano: 'Perfurante',
        escalaDano: true,
        atributoEscala: 'DES',
        descricao:
          'Realiza um tiro mirado com +2 no acerto e +1d6 de dano adicional. Se o alvo estiver a mais de 9m, ganha +1 extra na margem de crítico.'
      },
      {
        id: 'hab_arq_marca_cacador',
        nome: 'Marca da Presa',
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '3 EST',
        alcance: '18m (12 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Marca um inimigo visível por 3 rodadas: seus ataques contra ele causam +1d4 de dano e revelam sua posição mesmo em penumbra.'
      },
      {
        id: 'hab_arq_passo_recuo',
        nome: 'Salto Evasivo',
        nivelDesbloqueio: 3,
        tipoAcao: 'reacao',
        custo: '4 EST',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Quando um inimigo termina o movimento adjacente a você, recua 3m (2 quadrados) sem provocar reação e ganha +2 em Esquiva até o próximo turno.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Olho de Falcão, Disparo Perfurante e Marca da Presa.' },
      { nivel: 3, marco: 'Salto Evasivo e +1 em testes de Esquiva.' },
      { nivel: 5, marco: 'Desbloqueio de Especialização (Atirador de Elite ou Caçador Espectral).' },
      { nivel: 7, marco: 'Chuva Rápida: pode disparar uma flecha extra como Ação Bônus (4 EST).' },
      { nivel: 10, marco: 'Flecha do Destino: 1x por combate, um acerto contra alvo marcado torna-se Crítico.' }
    ],
    especializacoes: [
      {
        id: 'atirador_elite',
        nome: 'Atirador de Elite',
        nivelMinimo: 5,
        resumo: 'Especialista em disparos letais de longa distância e anulação de chefes.',
        bonus: { acerto: 2 },
        habilidades: [
          {
            id: 'esp_ati_tiro_letal',
            nome: 'Tiro de Aniquilação',
            tipoAcao: 'acao',
            custo: '6 EST',
            alcance: 'Arma à distância',
            tipoDano: 'Perfurante',
            escalaDano: true,
            atributoEscala: 'DES',
            descricao:
              'Se não tiver se movido neste turno, dispara com +2d8 de dano extra e ignora 4 pontos de proteção/armadura.'
          }
        ]
      },
      {
        id: 'cacador_espectral',
        nome: 'Caçador Espectral',
        nivelMinimo: 5,
        resumo: 'Imbui flechas com cinzas arcanas para atingir múltiplos alvos e prender inimigos.',
        bonus: { pm: 6 },
        habilidades: [
          {
            id: 'esp_cac_flecha_cinza',
            nome: 'Salva de Cinzas',
            tipoAcao: 'acao',
            custo: '5 PM + 3 EST',
            alcance: '18m (12 quadrados)',
            tipoDano: 'Arcano / Perfurante',
            escalaDano: true,
            atributoEscala: 'DES',
            descricao:
              'Dispara uma flecha que se divide em até 3 alvos próximos (3m entre si), causando 2d6 + modificador de DES em cada.'
          }
        ]
      }
    ]
  });
})();
