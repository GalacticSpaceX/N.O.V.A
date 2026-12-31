/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: MAGO (v5.0)
   Arquivo: dados/classes/mago.js
   80 pts fixos | INT • Espaços 2+1 → 4+1 (Cajado) • Imediata
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'mago',
    nome: 'Mago',
    versao: '5.0',
    temporadaId: 'temp1',
    papel: 'Artilharia Arcana • Conjuração Imediata & Controle de Grimório',
    dificuldade: 'Avançado',
    atributosChave: ['INT', 'MEN', 'ARC'],
    statsBase: {
      VIG: 8,
      MEN: 14,
      FTD: 8,
      FOR: 7,
      DES: 10,
      INT: 15,
      FE: 8,
      ARC: 10
    },
    nivelEspecializacao: null,
    proficiencias: 'Cajados, Varinhas, Adagas, Grimórios e Vestes Arcanas.',
    periciasSugeridas: ['História / Saberes', 'Investigação', 'Ocultismo', 'Vontade'],
    equipamentoInicial: [
      'Cajado de Carvalho Rúnico',
      'Grimório de Cinza Selada',
      'Túnica de Erudito'
    ],
    resumo:
      'Conjurador das Magias de Aeloren com execução imediata (0 turnos) e espaços de grimório que evoluem de 2+1 até 4+1 no Cajado.',
    descricao:
      'Estudioso rigoroso das leis arcanas de Aeloren, capaz de moldar magias imediatas (0 turnos de preparo) com precisão cirúrgica. Prepara suas magias em Graças Menores utilizando espaços de grimório (2 iniciais, subindo +1 a cada 10 níveis até o teto de 4) somados a +1 espaço exclusivo gravado no Cajado.',
    regrasConjuracao: {
      atributo: 'INT',
      tipo: 'Magias de Aeloren',
      limite: '2+1 (Nív. 1) → 3+1 (Nív. 10) → 4+1 Cajado (Nív. 20)',
      execucao: 'Ação | Imediata (0 turnos)',
      aprendizado: 'Graças Menores',
      recursoExclusivo: 'Espaço de Magia do Cajado (+1)'
    },
    passiva: {
      id: 'pas_mag_receptaculo_cajado',
      nome: 'Receptáculo do Cajado',
      nivel: 1,
      nivelDesbloqueio: 1,
      tipoAcao: 'passiva',
      custo: 'Passiva (2+1 Espaços)',
      descricao:
        'Suas Magias de Aeloren têm conjuração imediata (0 turnos). Você inicia com 2 espaços de magia preparados + 1 espaço exclusivo vinculado ao seu Cajado (trocados em Graças Menores), ganhando +1 espaço base no Nív. 10 (3+1) e no Nív. 20 (4+1).'
    },
    habilidadesIniciais: [
      {
        id: 'hab_mag_disparo_arcano',
        nome: 'Disparo Arcano',
        nivel: 1,
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '5 PM',
        alcance: '18m (12 quadrados)',
        tipoDano: 'Arcano',
        escalaDano: true,
        atributoEscala: 'INT',
        descricao:
          'Conjuração imediata (0 turnos): dispara um projétil concentrado de energia arcana que causa dano na sua escala de INT (1d20 a 6d20).'
      },
      {
        id: 'hab_mag_escudo_arcano',
        nome: 'Escudo Arcano',
        nivel: 5,
        nivelDesbloqueio: 5,
        tipoAcao: 'reacao',
        custo: '6 PM',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'INT',
        descricao:
          'Ao ser alvo de um ataque, ergue uma barreira rúnica que concede +4 de Defesa contra esse golpe e reduz eventual dano mágico em 1d20.'
      },
      {
        id: 'hab_mag_expansao_mental',
        nome: 'Expansão Mental (3+1) & Recuperação Arcana',
        nivel: 10,
        nivelDesbloqueio: 10,
        tipoAcao: 'bonus',
        custo: '1x/DC',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'INT',
        descricao:
          'Passivo: abre seu 3º espaço de magia (3+1 no Cajado). Ativo (Ação Bônus, 1x por Descanso Curto): Recuperação Arcana restaura até o seu valor de INT em PM (máximo de 30% do PM máximo).'
      },
      {
        id: 'hab_mag_contra_feitico',
        nome: 'Contra-Feitiço',
        nivel: 15,
        nivelDesbloqueio: 15,
        tipoAcao: 'reacao',
        custo: '12 PM',
        alcance: '12m (8 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'INT',
        descricao:
          'Interrompe uma magia, encantamento ou oração sendo conjurada a até 12m, anulando efeitos simples ou iniciando disputa oposta de INT contra o conjurador.'
      },
      {
        id: 'hab_mag_apice_grimorio',
        nome: 'Ápice do Grimório (4+1)',
        nivel: 20,
        nivelDesbloqueio: 20,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'INT',
        descricao:
          'Atinge o teto de 4 espaços de magia + 1 no Cajado. Modelar Magia: ao conjurar magias de área, pode proteger automaticamente até 2 aliados dentro da zona de efeito.'
      },
      {
        id: 'hab_mag_liberacao_cajado',
        nome: 'Liberação do Cajado',
        nivel: 25,
        nivelDesbloqueio: 25,
        tipoAcao: 'bonus',
        custo: '1x/DC',
        alcance: 'Da magia do Cajado',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'INT',
        descricao:
          'Conjura instantaneamente a magia armazenada no espaço do Cajado como Ação Bônus, sem gastar PM (1x por Descanso Curto).'
      },
      {
        id: 'hab_mag_mente_cristalina',
        nome: 'Mente Cristalina',
        nivel: 30,
        nivelDesbloqueio: 30,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'INT',
        descricao:
          'Uma vez por turno, a 1ª magia conjurada custa 25% menos PM (mínimo 1 PM). Você também recebe +2 permanente em acerto e CD arcana.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Receptáculo do Cajado (2+1 espaços, conjuração imediata 0t) e Disparo Arcano (Ação, 5 PM, escala INT).' },
      { nivel: 5, marco: 'Escudo Arcano (Reação, 6 PM): +4 Defesa contra 1 ataque e reduz dano mágico em 1d20.' },
      { nivel: 10, marco: 'Expansão Mental (3+1 espaços) + Recuperação Arcana (Bônus, 1x/DC: restaura até INT em PM, máx. 30%).' },
      { nivel: 15, marco: 'Contra-Feitiço (Reação, 12 PM): cancela ou disputa (INT oposto) magia, encantamento ou oração a até 12m.' },
      { nivel: 20, marco: 'Ápice do Grimório (4+1 espaços): teto completo e Modelar Magia protege até 2 aliados em magias de área.' },
      { nivel: 25, marco: 'Liberação do Cajado (Bônus, 1x/DC): conjura a magia do Cajado instantaneamente sem gastar PM.' },
      { nivel: 30, marco: 'Mente Cristalina (Passiva): 1x/turno −25% PM na 1ª magia (mín. 1) e +2 em acerto/CD arcana. Pós-Nív. 30: +1 carga/descanso a cada 20 níveis.' }
    ],
    progressaoPos30: '+1 carga por descanso nas habilidades limitadas a cada 20 níveis (Nív. 50, 70, 90...).',
    especializacoes: []
  });
})();
