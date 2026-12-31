/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: ARQUEIRO (v5.0)
   Arquivo: dados/classes/arqueiro.js
   80 pts fixos | DES/FTD • Especialização Nív. 10
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'arqueiro',
    nome: 'Arqueiro',
    versao: '5.0',
    temporadaId: 'temp1',
    papel: 'Dano à Distância • Precisão, Mobilidade & Controle de Alvos',
    dificuldade: 'Iniciante',
    atributosChave: ['DES', 'FTD', 'MEN'],
    statsBase: {
      VIG: 10,
      MEN: 9,
      FTD: 12,
      FOR: 9,
      DES: 15,
      INT: 8,
      FE: 8,
      ARC: 9
    },
    nivelEspecializacao: 10,
    proficiencias: 'Arcos, Bestas, Armas Leves, Adagas e Armaduras Leves.',
    periciasSugeridas: ['Pontaria', 'Percepção', 'Furtividade', 'Sobrevivência'],
    equipamentoInicial: [
      'Arco Longo de Teixo',
      'Aljava com 20 Flechas de Aço',
      'Adaga de Caça',
      'Armadura de Couro Batido'
    ],
    resumo:
      'Atirador ágil focado em marcação de alvos, rajadas e controle de distância, especializando-se no Nível 10 em Arqueiro Mágico ou Caçador.',
    descricao:
      'Vigia preciso que controla linhas de visão e pune alvos marcados com disparos múltiplos e debilitantes. No Nível 10 escolhe entre a letalidade arcana do Arqueiro Mágico ou a evasão sobrenatural do Caçador.',
    passiva: {
      id: 'pas_arq_passo_ligeiro',
      nome: 'Olhos de Caça: Passo Ligeiro',
      nivel: 1,
      nivelDesbloqueio: 1,
      tipoAcao: 'passiva',
      custo: 'Passiva',
      descricao:
        'Sempre que usar Recuo / Desengajar, ganha +1,5m (+1 quadrado) de deslocamento adicional para manter distância segura.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_arq_marca_cacador',
        nome: 'Olhos de Caça: Marca do Caçador',
        nivel: 1,
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '4 EST',
        alcance: '18m (12 quadrados)',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Marca um inimigo visível por 3 turnos: seus ataques contra o alvo marcado causam +1d20 de dano adicional OU concedem +2 em testes de acerto e rastreio contra ele.'
      },
      {
        id: 'hab_arq_tiro_multiplo',
        nome: 'Tiro Múltiplo / Rajada',
        nivel: 5,
        nivelDesbloqueio: 5,
        tipoAcao: 'acao',
        custo: '6 EST',
        alcance: '18m (12 quadrados)',
        tipoDano: 'Perfurante',
        escalaDano: true,
        atributoEscala: 'DES',
        descricao:
          'Dispara 2 flechas em sequência rápida até 18m, podendo atingir o mesmo alvo ou dois alvos distintos dentro do alcance.'
      },
      {
        id: 'hab_arq_disparo_debilitante',
        nome: 'Disparo Debilitante',
        nivel: 15,
        nivelDesbloqueio: 15,
        tipoAcao: 'acao',
        custo: '8 EST',
        alcance: 'Arma à distância',
        tipoDano: 'Perfurante',
        escalaDano: true,
        atributoEscala: 'DES',
        descricao:
          'Realiza um disparo cirúrgico. Ao acertar, aplica 1 efeito à sua escolha por 1 turno: −3m de movimento, Desvantagem no próximo ataque do alvo OU −2 de Defesa.'
      },
      {
        id: 'hab_arq_chuva_flechas',
        nome: 'Chuva de Flechas',
        nivel: 20,
        nivelDesbloqueio: 20,
        tipoAcao: 'acao',
        custo: '12 EST',
        alcance: '24m (raio de 3m)',
        tipoDano: 'Perfurante',
        escalaDano: true,
        atributoEscala: 'DES',
        descricao:
          'Dispara uma saraivada em área de 3m de raio a até 24m (teste de Reflexos reduz o dano à metade). Arqueiro Mágico: pode gastar +4 PM para ignorar Resistência física. Caçador: recebe Vantagem no ataque após usar Intangibilidade.'
      },
      {
        id: 'hab_arq_olho_falcao',
        nome: 'Olho de Falcão',
        nivel: 25,
        nivelDesbloqueio: 25,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Arma à distância',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Seus disparos ignoram cobertura leve e cobertura média, além de receber +2 fixo permanente em jogadas de acerto à distância.'
      },
      {
        id: 'hab_arq_rajada_suprema',
        nome: 'Rajada Suprema',
        nivel: 30,
        nivelDesbloqueio: 30,
        tipoAcao: 'acao',
        custo: '18 EST',
        alcance: 'Arma à distância',
        tipoDano: 'Perfurante',
        escalaDano: true,
        atributoEscala: 'DES',
        descricao:
          'Dispara até 3 flechas rápidas no mesmo turno. Cada disparo contra o alvo sob sua Marca do Caçador soma +1d20 de dano adicional.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Olhos de Caça: Marca do Caçador (Bônus, 4 EST, 3t: +1d20 ou +2 acerto/rastreio) + Passo Ligeiro (+1,5m no Recuo).' },
      { nivel: 5, marco: 'Tiro Múltiplo / Rajada (Ação, 6 EST): 2 flechas até 18m (mesmo alvo ou distintos).' },
      { nivel: 10, marco: 'Especialização de Caça (Marco Permanente): Arqueiro Mágico ou Caçador.' },
      { nivel: 15, marco: 'Disparo Debilitante (Ação, 8 EST): ao acertar, aplica 1 efeito por 1t (−3m mov., Desvantagem no próx. ataque ou −2 Defesa).' },
      { nivel: 20, marco: 'Chuva de Flechas (Ação, 12 EST): raio 3m a 24m (Reflexos = metade). Arq. Mágico (+4 PM ignora Res. física); Caçador (Vantagem pós-Intangibilidade).' },
      { nivel: 25, marco: 'Olho de Falcão (Passiva): ignora cobertura leve/média e +2 fixo em acerto à distância.' },
      { nivel: 30, marco: 'Rajada Suprema (Ação, 18 EST): até 3 flechas rápidas no mesmo turno (+1d20 vs. marcado). Pós-Nív. 30: +1 carga/descanso a cada 20 níveis.' }
    ],
    progressaoPos30: '+1 carga por descanso nas habilidades limitadas a cada 20 níveis (Nív. 50, 70, 90...).',
    especializacoes: [
      {
        id: 'arqueiro_magico',
        nome: 'Arqueiro Mágico',
        nivel: 10,
        nivelMinimo: 10,
        eixo: 'DES + INT',
        resumo: '+5 MEN (+15 PM) e +10 de dano fixo em acertos críticos.',
        descricao:
          'Atirador que infunde energia mística na corda do arco para maximizar golpes letais. Recebe +5 MEN permanente (+15 PM base) e soma +10 de dano fixo sempre que obtém um acerto crítico.',
        bonusStats: { MEN: 5 },
        bonus: { stats: { MEN: 5 } },
        habilidades: [
          {
            id: 'esp_arq_critico_arcano',
            nome: 'Flecha Crítica Arcana',
            nivel: 10,
            nivelDesbloqueio: 10,
            tipoAcao: 'passiva',
            custo: 'Passiva',
            alcance: 'Arma à distância',
            tipoDano: 'Arcano / Perfurante',
            escalaDano: false,
            atributoEscala: 'INT',
            descricao:
              'Concede +5 MEN (+15 PM) permanente e adiciona +10 de dano fixo em todos os seus acertos críticos. No Nível 20, pode gastar +4 PM na Chuva de Flechas para ignorar Resistência física.'
          }
        ]
      },
      {
        id: 'cacador',
        nome: 'Caçador',
        nivel: 10,
        nivelMinimo: 10,
        eixo: 'DES + FTD',
        resumo: '+2 em FOR, DES, FTD e VIG. Intangibilidade por 1 turno (1x/DC; +1 uso a cada 10 níveis).',
        descricao:
          'Predador incansável de condicionamento superior. Recebe +2 permanente em FOR, DES, FTD e VIG e domina a técnica de Intangibilidade para atravessar ataques letais.',
        bonusStats: { FOR: 2, DES: 2, FTD: 2, VIG: 2 },
        bonus: { stats: { FOR: 2, DES: 2, FTD: 2, VIG: 2 } },
        habilidades: [
          {
            id: 'esp_arq_intangibilidade',
            nome: 'Intangibilidade',
            nivel: 10,
            nivelDesbloqueio: 10,
            tipoAcao: 'reacao',
            custo: '1x/DC (+1 uso a cada 10 níveis)',
            alcance: 'Pessoal',
            tipoDano: '',
            escalaDano: false,
            atributoEscala: 'DES',
            descricao:
              'Torna-se intangível por 1 turno completo, evitando golpes físicos e travessias de inimigos. Recarga: 1x por Descanso Curto no Nível 10, ganhando +1 uso por Descanso Curto a cada 10 níveis (Nív. 20: 2x/DC; Nív. 30: 3x/DC...). No Nível 20, recebe Vantagem no ataque após usar Intangibilidade.'
          }
        ]
      }
    ]
  });
})();
