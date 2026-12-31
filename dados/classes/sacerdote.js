/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: SACERDOTE (v5.0)
   Arquivo: dados/classes/sacerdote.js
   80 pts fixos | FÉ • Orações Ilimitadas & Fragmentos de Graça
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'sacerdote',
    nome: 'Sacerdote',
    versao: '5.0',
    temporadaId: 'temp1',
    papel: 'Suporte & Orações • Cura, Proteção & Luz Purificadora',
    dificuldade: 'Iniciante',
    atributosChave: ['FE', 'MEN', 'VIG'],
    statsBase: {
      VIG: 10,
      MEN: 13,
      FTD: 9,
      FOR: 8,
      DES: 8,
      INT: 8,
      FE: 15,
      ARC: 9
    },
    nivelEspecializacao: null,
    proficiencias: 'Maças, Cajados, Sinos Sagrados, Armaduras Leves e Médias, Escudos.',
    periciasSugeridas: ['Teologia / Religião', 'Medicina / Alquimia', 'Intuição', 'Persuasão'],
    equipamentoInicial: [
      'Sino Sagrado de Latão',
      'Maça Curta Consagrada',
      'Hábito Litúrgico Reforçado'
    ],
    resumo:
      'Intercessor da Graça de Azura com Orações ilimitadas (aprendidas em Graças Menores) e uso exclusivo de Fragmentos de Graça.',
    descricao:
      'Intercessor da Graça que sustenta a esperança dos Maculados com Orações de Azura, bênçãos protetoras e luz purificadora. Pode aprender Orações ilimitadas em Graças Menores (cada nova Oração torna-se mais difícil conforme critério do Mestre) e canaliza Fragmentos de Graça (3/3) para acelerar preces ou intensificar seus milagres.',
    regrasConjuracao: {
      atributo: 'FE',
      tipo: 'Orações de Azura',
      limite: 'Ilimitadas (dificuldade crescente a critério do Mestre)',
      execucao: 'Ação | Comum: 0–1 turno; Rara+: 1–3 turnos',
      aprendizado: 'Graças Menores',
      recursoExclusivo: 'Fragmentos de Graça (3/3)'
    },
    passiva: {
      id: 'pas_sac_fragmentos_graca',
      nome: 'Fragmentos de Graça',
      nivel: 1,
      nivelDesbloqueio: 1,
      tipoAcao: 'passiva',
      custo: 'Passiva (3/3 Fragmentos)',
      descricao:
        'Você possui 3 Fragmentos de Graça (recuperados em Graças Menores). Ao conjurar uma Oração, pode gastar 1 Fragmento de Graça para reduzir o tempo de preparo em 1 turno OU somar +1d20 na cura ou dano da Oração.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_sac_palavra_curativa',
        nome: 'Devoção: Palavra Curativa',
        nivel: 1,
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '5 PM',
        alcance: '12m (8 quadrados)',
        tipoDano: 'Cura',
        escalaDano: true,
        atributoEscala: 'FE',
        descricao:
          'Profere uma prece rápida que restaura PV de um aliado visível na sua escala de FÉ (1d20 a 6d20). Pode gastar 1 Fragmento de Graça para somar +1d20 adicional à cura.'
      },
      {
        id: 'hab_sac_bencao_graca',
        nome: 'Bênção da Graça',
        nivel: 5,
        nivelDesbloqueio: 5,
        tipoAcao: 'acao',
        custo: '6 PM (1 turno)',
        alcance: '12m (8 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Oração (1 turno de preparo): até 2 aliados escolhidos recebem +2 em testes de acerto e de resistência por 3 turnos.'
      },
      {
        id: 'hab_sac_expulsar_profanos',
        nome: 'Expulsar Profanos',
        nivel: 10,
        nivelDesbloqueio: 10,
        tipoAcao: 'acao',
        custo: '12 PM (1 turno)',
        alcance: 'Cone de 6m (4 quadrados)',
        tipoDano: 'Luz',
        escalaDano: true,
        atributoEscala: 'FE',
        descricao:
          'Oração (1 turno de preparo): libera uma onda de Luz em cone de 6m causando dano na escala de FÉ. Mortos-vivos e criaturas corrompidas que falharem em teste de Vontade recuam 3m (2 quadrados).'
      },
      {
        id: 'hab_sac_fervor_inabalavel',
        nome: 'Fervor Inabalável',
        nivel: 15,
        nivelDesbloqueio: 15,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Enquanto estiver canalizando o preparo de uma Oração, recebe +3 em Defesa e Vantagem em testes para manter a concentração.'
      },
      {
        id: 'hab_sac_santuario_aurora',
        nome: 'Santuário da Aurora',
        nivel: 20,
        nivelDesbloqueio: 20,
        tipoAcao: 'acao',
        custo: '18 PM (2 turnos)',
        alcance: 'Aura de 4,5m (3 quadrados)',
        tipoDano: 'Cura',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Oração (2 turnos de preparo): consagra uma aura de 4,5m ao seu redor por 3 turnos. Aliados na área curam 1d20 PV por turno e ganham Resistência a dano Sombrio e Necrótico.'
      },
      {
        id: 'hab_sac_graca_martir',
        nome: 'Graça do Mártir',
        nivel: 25,
        nivelDesbloqueio: 25,
        tipoAcao: 'reacao',
        custo: '1x/DL',
        alcance: '9m (6 quadrados)',
        tipoDano: 'Cura',
        escalaDano: true,
        atributoEscala: 'FE',
        descricao:
          'Quando um aliado a até 9m cair a 0 PV, intervém pela Graça: o aliado permanece com 1 PV e recebe cura imediata na sua escala de FÉ (1x por Descanso Longo).'
      },
      {
        id: 'hab_sac_voz_fragmentos',
        nome: 'Voz dos Fragmentos',
        nivel: 30,
        nivelDesbloqueio: 30,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FE',
        descricao:
          'Orações Comuns passam a ter preparo 0 (imediatas) e Orações Raras ou superiores têm −1 turno de preparo (mínimo 1 turno). Descansar em uma Graça Menor restaura +1 Fragmento de Graça adicional.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Devoção & Fragmentos: Palavra Curativa (Bônus, 5 PM, escala FÉ) e Fragmentos de Graça (3/3: −1t preparo ou +1d20).' },
      { nivel: 5, marco: 'Bênção da Graça (Ação, 6 PM, 1t): até 2 aliados ganham +2 em acerto e resistência por 3t.' },
      { nivel: 10, marco: 'Expulsar Profanos (Ação, 12 PM, 1t): cone 6m de Luz na escala FÉ; mortos-vivos/corrompidos recuam 3m se falharem em Vontade.' },
      { nivel: 15, marco: 'Fervor Inabalável (Passiva): canalizando Oração, +3 Defesa e Vantagem para manter concentração.' },
      { nivel: 20, marco: 'Santuário da Aurora (Ação, 18 PM, 2t): aura 4,5m por 3t curando 1d20 PV/t e concedendo Resistência a Sombrio/Necrótico.' },
      { nivel: 25, marco: 'Graça do Mártir (Reação, 1x/DL): aliado em 9m que cair a 0 PV fica com 1 PV + cura na escala FÉ.' },
      { nivel: 30, marco: 'Voz dos Fragmentos (Passiva): Comuns 0t, Raras+ −1t (mín. 1t) e Graça Menor restaura +1 Fragmento. Pós-Nív. 30: +1 carga/descanso a cada 20 níveis.' }
    ],
    progressaoPos30: '+1 carga por descanso nas habilidades limitadas a cada 20 níveis (Nív. 50, 70, 90...).',
    especializacoes: []
  });
})();
