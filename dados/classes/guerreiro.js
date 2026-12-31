/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: GUERREIRO (v5.0)
   Arquivo: dados/classes/guerreiro.js
   80 pts fixos | FOR/DES/FTD • Especialização Nív. 15
   Inclui Paladino como Especialização oficial do Guerreiro.
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'guerreiro',
    nome: 'Guerreiro',
    versao: '5.0',
    temporadaId: 'temp1',
    papel: 'Vanguarda Marcial • Controle de Posição, Versatilidade & Linha de Frente',
    dificuldade: 'Iniciante',
    atributosChave: ['FOR', 'DES', 'FTD'],
    statsBase: {
      VIG: 12,
      MEN: 8,
      FTD: 13,
      FOR: 13,
      DES: 13,
      INT: 7,
      FE: 7,
      ARC: 7
    },
    nivelEspecializacao: 15,
    proficiencias: 'Todas as Armas Simples e Marciais, Todas as Armaduras e Escudos.',
    periciasSugeridas: ['Luta', 'Atletismo', 'Postura / Bloqueio', 'Intimidação'],
    equipamentoInicial: [
      'Espada Longa de Aço Temperado',
      'Escudo Redondo de Ferro',
      'Cota de Malha Cinzenta'
    ],
    resumo:
      'Mestre da disciplina marcial e das manobras de combate, evoluindo no Nível 15 para Espadachim Mágico, Mestre Espadachim, Paladino ou Cavaleiro.',
    descricao:
      'Combatente completo da linha de frente, capaz de sustentar longas batalhas com Retomar Fôlego, Surto de Ação e Manobras Táticas. No Nível 15 escolhe sua Especialização Marcial definitiva (incluindo o juramento consagrado do Paladino).',
    passiva: {
      id: 'pas_gue_estilo_combate',
      nome: 'Base Marcial: Estilo de Combate',
      nivel: 1,
      nivelDesbloqueio: 1,
      tipoAcao: 'passiva',
      custo: 'Passiva',
      descricao:
        'Escolha um Estilo de Combate permanente: Defesa (+1 Defesa), Duelista (+2 dano com arma de 1 mão), Arma Grande (rerrola resultados 1–2 em dados de dano com armas de 2 mãos) ou Proteção (+2 em testes de Bloqueio).'
    },
    habilidadesIniciais: [
      {
        id: 'hab_gue_retomar_folego',
        nome: 'Base Marcial: Retomar Fôlego',
        nivel: 1,
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '1x/DC',
        alcance: 'Pessoal',
        tipoDano: 'Cura',
        escalaDano: false,
        atributoEscala: 'FTD',
        descricao:
          'Recupera 1d20 + FTD de PV como Ação Bônus (1x por Descanso Curto). No Nível 30 (Segundo Surto), sobe para 2d20 + FTD.'
      },
      {
        id: 'hab_gue_surto_acao',
        nome: 'Surto de Ação',
        nivel: 5,
        nivelDesbloqueio: 5,
        tipoAcao: 'livre',
        custo: '1x/DC',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FTD',
        descricao:
          'Ganha +1 Ação completa adicional neste turno (1x por Descanso Curto; sobe para 2 cargas/DC no Nível 30).'
      },
      {
        id: 'hab_gue_manobras_taticas',
        nome: 'Manobras Táticas',
        nivel: 10,
        nivelDesbloqueio: 10,
        tipoAcao: 'acao',
        custo: '4 EST (Ação / Reação)',
        alcance: 'Corpo a corpo',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FOR',
        descricao:
          'Ao acertar um ataque (ou em reação a uma abertura), gasta 4 EST para tentar Derrubar, Desarmar ou Provocar o alvo (teste oposto de FTD ou FOR).'
      },
      {
        id: 'hab_gue_ataque_extra',
        nome: 'Ataque Extra',
        nivel: 20,
        nivelDesbloqueio: 20,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Arma equipada',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FOR',
        descricao:
          'Sempre que usar a ação Atacar no seu turno, executa 1 golpe básico adicional gratuitamente.'
      },
      {
        id: 'hab_gue_indomavel_marca',
        nome: 'Indomável & Marca da Especialização',
        nivel: 25,
        nivelDesbloqueio: 25,
        tipoAcao: 'reacao',
        custo: '1x/DL + Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FTD',
        descricao:
          'Reação (1x/DL): refaz 1 teste falho com Vantagem. Passiva (Marca): Espadachim Mágico (+3 Defesa e +3 PM com PV < 20%); Mestre Espadachim (crítico 19–20); Paladino (Fragmento soma +2d20 Luz e cura 1d20 em aliados a 3m); Cavaleiro (+2 Defesa e imune a Derrubado com PV > 80%).'
      },
      {
        id: 'hab_gue_segundo_surto',
        nome: 'Segundo Surto',
        nivel: 30,
        nivelDesbloqueio: 30,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'FTD',
        descricao:
          'Surto de Ação sobe para 2 cargas por Descanso Curto e Retomar Fôlego passa a restaurar 2d20 + FTD de PV.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Base Marcial: Retomar Fôlego (Bônus, 1x/DC: 1d20 + FTD PV) + Estilo de Combate (+1 Def, +2 1M, rerrolar 1–2 em 2M ou +2 Bloqueio).' },
      { nivel: 5, marco: 'Surto de Ação (Livre, 1x/DC): +1 Ação completa adicional neste turno.' },
      { nivel: 10, marco: 'Manobras Táticas (Ação/Reação, 4 EST): ao acertar, tenta Derrubar, Desarmar ou Provocar (teste FTD/FOR).' },
      { nivel: 15, marco: 'Especialização Marcial (Marco Permanente): Espadachim Mágico, Mestre Espadachim, Paladino ou Cavaleiro.' },
      { nivel: 20, marco: 'Ataque Extra (Passiva): ao usar Atacar, executa 1 golpe básico adicional grátis.' },
      { nivel: 25, marco: 'Indomável (Reação, 1x/DL: refaz 1 teste c/ Vantagem) + Marca da Especialização.' },
      { nivel: 30, marco: 'Segundo Surto (Passiva): Surto sobe para 2 cargas/DC; Retomar Fôlego sobe para 2d20 + FTD. Pós-Nív. 30: +1 carga/descanso a cada 20 níveis.' }
    ],
    progressaoPos30: '+1 carga por descanso nas habilidades limitadas a cada 20 níveis (Nív. 50, 70, 90...).',
    especializacoes: [
      {
        id: 'espadachim_magico',
        nome: 'Espadachim Mágico',
        nivel: 15,
        nivelMinimo: 15,
        eixo: 'FOR + INT',
        resumo: '+5 INT. Quando estiver com PV abaixo de 20%, soma FOR e INT no cálculo.',
        descricao:
          'Guerreiro que entrelaça aço e poder arcano no limite da sobrevivência. Recebe +5 INT permanente e, quando seus PV caírem abaixo de 20%, soma FOR e INT no cálculo de combate.',
        bonusStats: { INT: 5 },
        bonus: { stats: { INT: 5 } },
        habilidades: [
          {
            id: 'esp_gue_ressonancia_limite',
            nome: 'Lâmina no Limite',
            nivel: 15,
            nivelDesbloqueio: 15,
            tipoAcao: 'passiva',
            custo: 'Passiva',
            alcance: 'Pessoal',
            tipoDano: 'Arcano / Arma',
            escalaDano: true,
            atributoEscala: 'INT',
            descricao:
              'Concede +5 INT permanente. Sempre que estiver com PV < 20% do máximo, soma FOR e INT no cálculo. No Nível 25, ganha também +3 Defesa e recupera +3 PM enquanto estiver com PV < 20%.'
          }
        ]
      },
      {
        id: 'mestre_espadachim',
        nome: 'Mestre Espadachim',
        nivel: 15,
        nivelMinimo: 15,
        eixo: 'FOR + DES',
        resumo: '+5 DES. Causa +25% de dano contra inimigos Elite ou Boss.',
        descricao:
          'Duelista implacável treinado para desmantelar adversários lendários. Recebe +5 DES permanente e causa +25% de dano contra inimigos Elite ou Chefes (Boss).',
        bonusStats: { DES: 5 },
        bonus: { stats: { DES: 5 } },
        habilidades: [
          {
            id: 'esp_gue_matador_elites',
            nome: 'Corte de Maestria',
            nivel: 15,
            nivelDesbloqueio: 15,
            tipoAcao: 'passiva',
            custo: 'Passiva',
            alcance: 'Pessoal',
            tipoDano: '',
            escalaDano: false,
            atributoEscala: 'DES',
            descricao:
              'Concede +5 DES permanente e +25% de dano total contra inimigos Elite ou Boss. No Nível 25, amplia a margem de acerto crítico para 19–20.'
          }
        ]
      },
      {
        id: 'paladino',
        nome: 'Paladino',
        nivel: 15,
        nivelMinimo: 15,
        eixo: 'FOR + FÉ',
        resumo: '+5 FÉ, +10% PV máximo e acesso ao uso de Fragmentos de Graça.',
        descricao:
          'Cavaleiro juramentado que une vigor consagrado (+10% PV máximo) à chama sagrada de Azura. Recebe +5 FÉ permanente e desbloqueia o uso de Fragmentos de Graça (3/3).',
        bonusPercentualPv: 0.1,
        bonusStats: { FE: 5 },
        bonus: { pvPercentual: 10, stats: { FE: 5 } },
        habilidades: [
          {
            id: 'esp_pal_juramento_graca',
            nome: 'Juramento da Graça',
            nivel: 15,
            nivelDesbloqueio: 15,
            tipoAcao: 'passiva',
            custo: 'Passiva (3/3 Fragmentos)',
            alcance: 'Pessoal',
            tipoDano: 'Luz',
            escalaDano: true,
            atributoEscala: 'FE',
            descricao:
              'Concede +5 FÉ permanente, aumenta seu PV Máximo em +10% e desbloqueia acesso aos Fragmentos de Graça (3/3). No Nível 25, gastar 1 Fragmento de Graça em um ataque soma +2d20 de dano de Luz e cura 1d20 PV em aliados a até 3m.'
          }
        ]
      },
      {
        id: 'cavaleiro',
        nome: 'Cavaleiro',
        nivel: 15,
        nivelMinimo: 15,
        eixo: 'DES + VIG',
        resumo: '+10 DES e +10 VIG. Causa +1d20 de dano enquanto estiver com PV acima de 80%.',
        descricao:
          'Bastão blindado de impecável postura ofensiva. Recebe +10 DES e +10 VIG permanentes e soma +1d20 de dano em seus ataques enquanto mantiver mais de 80% do PV máximo.',
        bonusStats: { DES: 10, VIG: 10 },
        bonus: { stats: { DES: 10, VIG: 10 } },
        habilidades: [
          {
            id: 'esp_gue_vanguarda_intacta',
            nome: 'Vanguarda Intacta',
            nivel: 15,
            nivelDesbloqueio: 15,
            tipoAcao: 'passiva',
            custo: 'Passiva',
            alcance: 'Pessoal',
            tipoDano: '',
            escalaDano: false,
            atributoEscala: 'VIG',
            descricao:
              'Concede +10 DES e +10 VIG permanentes. Enquanto estiver com PV > 80%, seus ataques causam +1d20 de dano adicional. No Nível 25, também recebe +2 Defesa e imunidade à condição Derrubado enquanto estiver com PV > 80%.'
          }
        ]
      }
    ]
  });
})();
