/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: ASSASSINO (v4.4)
   Arquivo: dados/classes/assassino.js
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'assassino',
    nome: 'Assassino',
    temporadaId: 'temp1',
    papel: 'Infiltração & Explosão • Críticos, Furtividade & Venenos',
    dificuldade: 'Intermediário',
    atributosChave: ['DES', 'ARC', 'FTD'],
    bonusIniciais: { DES: 2, ARC: 1 },
    proficiencias: 'Adagas, Espadas Curtas, Lâminas Duplas, Bestas de Mão, Ferramentas de Ladino e Armaduras Leves.',
    periciasSugeridas: ['Furtividade', 'Acrobacia', 'Ladinagem', 'Percepção'],
    equipamentoInicial: [
      'Par de Adagas Cinzentas',
      'Capa Sombria',
      'Frasco de Veneno Comum (2 cargas)'
    ],
    descricao:
      'Sombra letal que explora aberturas na guarda adversária para executar ataques cirúrgicos e desaparecer antes da retaliação.',
    passiva: {
      id: 'pas_golpe_oportuno',
      nome: 'Golpe Oportuno',
      tipoAcao: 'passiva',
      descricao:
        'Uma vez por turno, adiciona +1d6 de dano extra quando acerta um alvo flanqueado, desprevenido ou em Posição de Ataque (+2d6 a partir do Nív. 5).'
    },
    habilidadesIniciais: [
      {
        id: 'hab_ass_passo_sombra',
        nome: 'Passo Furtivo',
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '3 EST',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Desloca-se até 3m sem provocar reações e recebe +2 no próximo teste de Furtividade ou ataque corpo a corpo neste turno.'
      },
      {
        id: 'hab_ass_corte_arterial',
        nome: 'Corte Arterial',
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '4 EST',
        alcance: 'Corpo a corpo',
        tipoDano: 'Cortante / Perfurante',
        escalaDano: true,
        atributoEscala: 'DES',
        descricao:
          'Golpeia um ponto vital causando dano da arma + 1d6 e aplicando Sangramento (1d4 no início do turno do alvo por 2 rodadas).'
      },
      {
        id: 'hab_ass_esquiva_instintiva',
        nome: 'Esquiva Instintiva',
        nivelDesbloqueio: 3,
        tipoAcao: 'reacao',
        custo: '4 EST',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Ao sofrer um ataque que você consegue ver, reduz o dano sofrido pela metade (arredondado para baixo).'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Golpe Oportuno (+1d6), Passo Furtivo e Corte Arterial.' },
      { nivel: 3, marco: 'Esquiva Instintiva e +2 em testes de Iniciativa.' },
      { nivel: 5, marco: 'Golpe Oportuno sobe para +2d6 e desbloqueia Especialização (Lâmina Sombria ou Envenenador Cinzento).' },
      { nivel: 7, marco: 'Morte Silenciosa: margem de crítico 19–20 contra alvos desprevenidos ou sangrando.' },
      { nivel: 10, marco: 'Sombra Perfeita: Golpe Oportuno sobe para +3d6.' }
    ],
    especializacoes: [
      {
        id: 'lamina_sombria',
        nome: 'Lâmina Sombria',
        nivelMinimo: 5,
        resumo: 'Usa deslocamentos pelas sombras para abater alvos prioritários na retaguarda.',
        bonus: { movimento: 1.5 },
        habilidades: [
          {
            id: 'esp_som_execucao',
            nome: 'Corte do Véu',
            tipoAcao: 'acao',
            custo: '5 PM + 3 EST',
            alcance: '9m (6 quadrados)',
            tipoDano: 'Sombrio / Cortante',
            escalaDano: true,
            atributoEscala: 'DES',
            descricao:
              'Teleporta-se para trás de um inimigo a até 9m e desfere um golpe com +2d6 de dano Sombrio (ativa Golpe Oportuno automaticamente).'
          }
        ]
      },
      {
        id: 'envenenador_cinzento',
        nome: 'Envenenador Cinzento',
        nivelMinimo: 5,
        resumo: 'Mestre em toxinas corrosivas que enfraquecem defesas e drenam vigor contínuo.',
        bonus: { esquiva: 1 },
        habilidades: [
          {
            id: 'esp_env_toxina',
            nome: 'Toxina da Coroa',
            tipoAcao: 'bonus',
            custo: '4 EST',
            alcance: 'Pessoal',
            tipoDano: 'Veneno',
            escalaDano: true,
            atributoEscala: 'ARC',
            descricao:
              'Reveste sua lâmina por 3 rodadas: acertos causam +1d6 de dano de Veneno e aplicam -2 na Defesa do alvo por 1 rodada.'
          }
        ]
      }
    ]
  });
})();
