/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: FEITICEIRO (v5.0)
   Arquivo: dados/classes/feiticeiro.js
   80 pts fixos | ARC • Máx. 10 Encantamentos (Selos) • +% Chroma
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'feiticeiro',
    nome: 'Feiticeiro',
    versao: '5.0',
    temporadaId: 'temp1',
    papel: 'Conjurador Anômalo • Encantamentos (Selos) & Sifão de Chroma',
    dificuldade: 'Intermediário',
    atributosChave: ['ARC', 'MEN', 'INT'],
    statsBase: {
      VIG: 9,
      MEN: 13,
      FTD: 8,
      FOR: 7,
      DES: 9,
      INT: 11,
      FE: 8,
      ARC: 15
    },
    nivelEspecializacao: null,
    proficiencias: 'Armas Simples, Adagas, Catalisadores Arcanos e Armaduras Leves.',
    periciasSugeridas: ['Ocultismo', 'Enganação', 'Persuasão', 'Vontade'],
    equipamentoInicial: [
      'Catalisador de Cinza Cristalina',
      'Adaga Ritualística',
      'Manto do Sifão'
    ],
    resumo:
      'Manipulador de Encantamentos via Selos (Ação Bônus + 1–2t, máx. 10) com extração passiva de +1% de Chroma a cada 10 pontos de ARC.',
    descricao:
      'Portador de sangue ressonante com a Coroa de Cinzas, capaz de drenar Chroma residual dos caídos (+1% por 10 ARC) e gravar Encantamentos voláteis por meio de Selos preparados em Ação Bônus (máximo de 10 Encantamentos conhecidos, aprendidos em Graças Menores).',
    regrasConjuracao: {
      atributo: 'ARC',
      tipo: 'Encantamentos (Selos)',
      limite: 'Máximo de 10 Encantamentos conhecidos',
      execucao: 'Ação Bônus + Selo (1–2 turnos)',
      aprendizado: 'Graças Menores',
      recursoExclusivo: 'Sifão de Chroma (+1% por 10 ARC — floor(ARC/10)%)'
    },
    passiva: {
      id: 'pas_sifao_chroma',
      nome: 'Sifão de Chroma',
      nivel: 1,
      nivelDesbloqueio: 1,
      tipoAcao: 'passiva',
      custo: 'Passiva (+1% / 10 ARC)',
      descricao:
        'Recebe +1% de Chroma adicional a cada 10 pontos de ARC — floor(ARC / 10)% — em recompensas de Chroma. Pode conhecer até 10 Encantamentos (preparados como Selos de 1–2 turnos em Ação Bônus).'
    },
    habilidadesIniciais: [
      {
        id: 'hab_fei_estilhaco_anomalo',
        nome: 'Selo de Chroma: Estilhaço Anômalo',
        nivel: 1,
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '5 PM (Selo 1t)',
        alcance: '15m (10 quadrados)',
        tipoDano: 'Arcano',
        escalaDano: true,
        atributoEscala: 'ARC',
        descricao:
          'Grava um Selo (1 turno de preparo, ativado em Ação Bônus) que dispara estilhaços anômalos causando dano na sua escala de ARC (1d20 a 6d20).'
      },
      {
        id: 'hab_fei_pacto_sangue',
        nome: 'Pacto de Sangue',
        nivel: 5,
        nivelDesbloqueio: 5,
        tipoAcao: 'livre',
        custo: 'PV (1x/turno)',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Uma vez por turno como Ação Livre: converte 2 PV em 1 PM OU gasta 10 PV para somar +1d20 de dano no seu próximo Encantamento.'
      },
      {
        id: 'hab_fei_selo_acelerado',
        nome: 'Selo Acelerado',
        nivel: 10,
        nivelDesbloqueio: 10,
        tipoAcao: 'bonus',
        custo: '+6 PM (1x/combate)',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Metamagia I: reduz em −1 turno o tempo de preparo de um Encantamento (Selos de 1 turno tornam-se imediatos). Uso: 1x por combate.'
      },
      {
        id: 'hab_fei_estouro_caotico',
        nome: 'Estouro Caótico',
        nivel: 15,
        nivelDesbloqueio: 15,
        tipoAcao: 'reacao',
        custo: 'Passiva / Reação',
        alcance: '3m de raio (2 quadrados)',
        tipoDano: 'Puro',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Sempre que tirar 20 natural em uma rolagem OU sofrer um acerto crítico, libera uma explosão anômala de 3m de raio que causa 2d20 de dano puro.'
      },
      {
        id: 'hab_fei_selo_duplo',
        nome: 'Selo Duplo',
        nivel: 20,
        nivelDesbloqueio: 20,
        tipoAcao: 'bonus',
        custo: '+12 PM (1x/DC)',
        alcance: 'Alcance do Encantamento',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Metamagia II: duplica o alvo de um Encantamento de alvo único dentro do alcance (1x por Descanso Curto).'
      },
      {
        id: 'hab_fei_ressonancia_profana',
        nome: 'Ressonância Profana',
        nivel: 25,
        nivelDesbloqueio: 25,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Seus Encantamentos ignoram Resistência comum a dano (Imunidade do alvo é rebaixada para Resistência).'
      },
      {
        id: 'hab_fei_mare_chroma',
        nome: 'Maré de Chroma',
        nivel: 30,
        nivelDesbloqueio: 30,
        tipoAcao: 'bonus',
        custo: '1x/DL',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Por 3 turnos, todos os seus Selos duram no máximo 1 turno de preparo e cada inimigo abatido por você devolve 5 PM (1x por Descanso Longo).'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Selo de Chroma: passiva Sifão de Chroma (+1% Chroma/10 ARC) e Estilhaço Anômalo (Bônus, 5 PM, Selo 1t, escala ARC).' },
      { nivel: 5, marco: 'Pacto de Sangue (Livre, 1x/turno): converte 2 PV em 1 PM OU gasta 10 PV para +1d20 no próximo encantamento.' },
      { nivel: 10, marco: 'Selo Acelerado (Bônus, +6 PM, 1x/combate): Metamagia I, −1t de preparo no encantamento (1t vira imediato).' },
      { nivel: 15, marco: 'Estouro Caótico (Passiva / Reação): ao tirar 20 natural ou sofrer crítico, explosão de 3m causa 2d20 de dano puro.' },
      { nivel: 20, marco: 'Selo Duplo (Bônus, +12 PM, 1x/DC): Metamagia II, duplica o alvo de encantamento único no alcance.' },
      { nivel: 25, marco: 'Ressonância Profana (Passiva): Encantamentos ignoram Resistência comum (Imunidade → Resistência).' },
      { nivel: 30, marco: 'Maré de Chroma (Bônus, 1x/DL): por 3t, Selos duram máx. 1t e cada abate devolve 5 PM. Pós-Nív. 30: +1 carga/descanso a cada 20 níveis.' }
    ],
    progressaoPos30: '+1 carga por descanso nas habilidades limitadas a cada 20 níveis (Nív. 50, 70, 90...).',
    especializacoes: []
  });
})();
