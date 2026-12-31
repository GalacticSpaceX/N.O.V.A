/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: DRUIDA (v5.0)
   Arquivo: dados/classes/druida.js
   80 pts fixos | FÉ/ARC • Invocador por Cinzas + Forma Selvagem
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'druida',
    nome: 'Druida',
    versao: '5.0',
    temporadaId: 'temp1',
    papel: 'Invocador & Metamorfose • Cinzas Espirituais, Forma Selvagem & Suporte Misto',
    dificuldade: 'Intermediário',
    atributosChave: ['FE', 'ARC', 'VIG'],
    statsBase: {
      VIG: 11,
      MEN: 11,
      FTD: 10,
      FOR: 8,
      DES: 9,
      INT: 8,
      FE: 12,
      ARC: 11
    },
    nivelEspecializacao: null,
    proficiencias: 'Cajados, Sinos de Cinzas, Lanças, Foices, Armaduras Leves e Médias (não metálicas), Escudos de Madeira.',
    periciasSugeridas: ['Sobrevivência', 'Medicina / Alquimia', 'Percepção', 'Ocultismo'],
    equipamentoInicial: [
      'Sino de Invocação de Cinzas',
      'Cajado de Raiz Antiga',
      'Foice Curva de Pedra',
      'Veste de Couro e Musgo'
    ],
    resumo:
      'Invocador espiritual por Cinzas aliado à Forma Selvagem e a um repertório restrito de até 2 técnicas místicas mistas.',
    descricao:
      'Guardião dos ciclos que resistem sob as cinzas. Canaliza espíritos adormecidos através de Cinzas equipadas, assume a Forma Selvagem para lutar ao lado de sua matilha e mantém um repertório de no máximo 2 técnicas mistas (somando Orações, Magias e Encantamentos aprendidos em Graças Menores).',
    regrasConjuracao: {
      atributo: 'FE / ARC',
      tipo: 'Invocação por Cinzas + Forma Selvagem + Máx. 2 Mistas',
      limite: '1 Cinza ativa (2 menores no Nív. 20) + máx. 2 skills somando Oração/Magia/Encantamento',
      execucao: 'Ação (Invocação) / Bônus (Forma Selvagem)',
      aprendizado: 'Graças Menores',
      recursoExclusivo: 'Cinzas Equipadas & Forma Selvagem'
    },
    passiva: {
      id: 'pas_dru_veu_selvagem',
      nome: 'Repertório do Véu Cinza',
      nivel: 1,
      nivelDesbloqueio: 1,
      tipoAcao: 'passiva',
      custo: 'Passiva (Máx. 2 Mistas)',
      descricao:
        'Você pode preparar no máximo 2 técnicas místicas no total (somando Orações, Magias e Encantamentos em Graças Menores) e canaliza Cinzas equipadas junto à sua Forma Selvagem. Ignora terreno difícil natural.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_dru_sino_cinzas',
        nome: 'Sino de Cinzas',
        nivel: 1,
        nivelDesbloqueio: 1,
        tipoAcao: 'acao',
        custo: '6 PM',
        alcance: '9m (6 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Toca o sino espiritual para invocar 1 Cinza equipada em um espaço desocupado a até 9m (1 Cinza ativa por vez até o Nív. 20).'
      },
      {
        id: 'hab_dru_forma_selvagem',
        nome: 'Forma Selvagem',
        nivel: 1,
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '6 PM (2x/DC)',
        alcance: 'Pessoal',
        tipoDano: 'Cortante / Perfurante',
        escalaDano: true,
        atributoEscala: 'FE',
        descricao:
          'Assume forma bestial ou aspecto feral por 3 turnos: ganha +3m de movimento (+2 quadrados), +2 em Defesa e ataques naturais (garras/presas) usando a escala d20 de FÉ ou VIG (o que for maior). Pode lutar em Forma Selvagem mantendo sua Cinza ativa.'
      },
      {
        id: 'hab_dru_raizes_protetoras',
        nome: 'Raízes Protetoras',
        nivel: 5,
        nivelDesbloqueio: 5,
        tipoAcao: 'reacao',
        custo: '6 PM',
        alcance: '9m (6 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Ergue raízes espirituais em reação a um ataque, concedendo +3 de Defesa e reduzindo 1d20 de dano físico em você (inclusive em Forma Selvagem) ou em uma Cinza ativa.'
      },
      {
        id: 'hab_dru_elo_cinza',
        nome: 'Elo de Cinza',
        nivel: 10,
        nivelDesbloqueio: 10,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal / Cinzas',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Suas Cinzas invocadas somam PV adicionais iguais a VIG×2 ou FÉ×2 do Druida (o maior) e acompanham sua escala de dados d20. Ao entrar em Forma Selvagem, recebe PV temporários iguais ao maior entre VIG ou FÉ.'
      },
      {
        id: 'hab_dru_comandar_matilha',
        nome: 'Comandar Matilha',
        nivel: 15,
        nivelDesbloqueio: 15,
        tipoAcao: 'bonus',
        custo: '8 PM',
        alcance: '15m (10 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Suas Cinzas ativas recebem +2 no acerto e executam imediatamente 1 ataque básico OU se deslocam 3m (2 quadrados) sem provocar Ataque de Oportunidade.'
      },
      {
        id: 'hab_dru_dupla_evocacao',
        nome: 'Dupla Evocação',
        nivel: 20,
        nivelDesbloqueio: 20,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Permite manter simultaneamente até 2 Cinzas menores ou 1 Cinza Grande/Elite em campo, com redução de −25% no custo em PM das invocações.'
      },
      {
        id: 'hab_dru_fusao_cinzas',
        nome: 'Fusão das Cinzas',
        nivel: 25,
        nivelDesbloqueio: 25,
        tipoAcao: 'acao',
        custo: '1x/DL',
        alcance: 'Pessoal (1 Cinza ativa)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Absorve 1 Cinza ativa por 3 turnos (compatível com Forma Selvagem): restaura 40% do seu PV máximo, soma +1d20 de dano nos ataques e concede Resistência a dano físico (1x por Descanso Longo).'
      },
      {
        id: 'hab_dru_soberano_veu',
        nome: 'Soberano do Véu Cinza',
        nivel: 30,
        nivelDesbloqueio: 30,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Cinzas invocadas passam a agir no mesmo turno da invocação e você pode reevocar uma Cinza caída 1x por combate pagando metade do custo de PM.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Sino de Cinzas (Ação, 6 PM, 1 Cinza ativa), Forma Selvagem (Bônus, 6 PM, 3t: +3m mov., +2 Def, ataques na escala d20) e Repertório Misto (máx. 2 técnicas).' },
      { nivel: 5, marco: 'Raízes Protetoras (Reação, 6 PM): +3 Defesa e reduz 1d20 de dano físico em você ou em Cinza ativa.' },
      { nivel: 10, marco: 'Elo de Cinza (Passiva): Cinzas somam PV = VIG×2 ou FÉ×2 e acompanham sua escala d20; Forma Selvagem ganha PV temp. = maior entre VIG/FÉ.' },
      { nivel: 15, marco: 'Comandar Matilha (Bônus, 8 PM): Cinzas ativas recebem +2 acerto e 1 ataque imediato ou movem 3m sem AdO.' },
      { nivel: 20, marco: 'Dupla Evocação (Passiva): mantém 2 Cinzas menores ou 1 Grande/Elite (−25% PM).' },
      { nivel: 25, marco: 'Fusão das Cinzas (Ação, 1x/DL): absorve 1 Cinza por 3t (cura 40% PV, +1d20 dano e Resistência física; compatível com Forma Selvagem).' },
      { nivel: 30, marco: 'Soberano do Véu Cinza (Passiva): Cinza age no turno da invocação e reevoca 1x/combate por metade do PM. Pós-Nív. 30: +1 carga/descanso a cada 20 níveis.' }
    ],
    progressaoPos30: '+1 carga por descanso nas habilidades limitadas a cada 20 níveis (Nív. 50, 70, 90...).',
    especializacoes: []
  });
})();
