/* =========================================================
   N.O.V.A • COROA DE CINZAS — CLASSE BASE: ASSASSINO (v5.0)
   Arquivo: dados/classes/assassino.js
   80 pts fixos | DES/ARC • Especialização Nív. 10
   ========================================================= */

(function () {
  'use strict';

  if (!window.NOVA_CLASSES) return;

  window.NOVA_CLASSES.registrar({
    id: 'assassino',
    nome: 'Assassino',
    versao: '5.0',
    temporadaId: 'temp1',
    papel: 'Infiltração & Explosão • Ataque Furtivo, Venenos & Mobilidade Sombria',
    dificuldade: 'Intermediário',
    atributosChave: ['DES', 'ARC', 'FTD'],
    statsBase: {
      VIG: 9,
      MEN: 10,
      FTD: 10,
      FOR: 8,
      DES: 15,
      INT: 9,
      FE: 7,
      ARC: 12
    },
    nivelEspecializacao: 10,
    proficiencias: 'Adagas, Espadas Curtas, Lâminas Duplas, Bestas de Mão, Ferramentas de Ladino e Armaduras Leves.',
    periciasSugeridas: ['Furtividade', 'Acrobacia', 'Ladinagem', 'Iniciativa'],
    equipamentoInicial: [
      'Par de Adagas Cinzentas',
      'Capa Sombria',
      'Frasco de Veneno Comum (2 cargas)'
    ],
    resumo:
      'Especialista em ataques furtivos em escala d20, venenos e evasão, escolhendo no Nível 10 entre Assassino de Elite, Templário ou Joker.',
    descricao:
      'Sombra precisa que explora brechas na guarda inimiga com Ataque Furtivo (+1d20 → +3d20) e Ação Ardilosa. No Nível 10 ramifica sua lâmina para infiltração pura (Assassino de Elite) ou suporte tático único em aliados (Templário e Joker).',
    passiva: {
      id: 'pas_ass_ataque_furtivo',
      nome: 'Lâmina nas Sombras: Ataque Furtivo',
      nivel: 1,
      nivelDesbloqueio: 1,
      tipoAcao: 'passiva',
      custo: 'Passiva (+1d20 / +2d20 / +3d20)',
      descricao:
        'Uma vez por turno, soma dano furtivo ao acertar um alvo com Vantagem, flanqueado ou desprevenido: +1d20 no Nível 1, +2d20 no Nível 15 e +3d20 no Nível 30.'
    },
    habilidadesIniciais: [
      {
        id: 'hab_ass_acao_ardilosa',
        nome: 'Lâmina nas Sombras: Ação Ardilosa',
        nivel: 1,
        nivelDesbloqueio: 1,
        tipoAcao: 'bonus',
        custo: '0 EST',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Pode usar Disparada (Correr), Recuo / Desengajar ou Esconder-se como Ação Bônus sem custo de Estamina.'
      },
      {
        id: 'hab_ass_aplicar_veneno',
        nome: 'Aplicar Veneno',
        nivel: 5,
        nivelDesbloqueio: 5,
        tipoAcao: 'bonus',
        custo: '4 EST',
        alcance: 'Pessoal (arma equipada)',
        tipoDano: 'Veneno',
        escalaDano: false,
        atributoEscala: 'ARC',
        descricao:
          'Reveste sua lâmina com toxina por 3 turnos: inimigos atingidos devem passar em teste de Resistência Física (VIG) ou ficam Envenenados por 2 turnos.'
      },
      {
        id: 'hab_ass_esquiva_sobrenatural',
        nome: 'Esquiva Sobrenatural',
        nivel: 15,
        nivelDesbloqueio: 15,
        tipoAcao: 'reacao',
        custo: '4 EST',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Quando sofre um ataque visível, reduz o dano recebido pela metade. Neste marco, seu Ataque Furtivo também evolui para +2d20.'
      },
      {
        id: 'hab_ass_evasao_evolucao',
        nome: 'Evasão & Evolução Sombria',
        nivel: 20,
        nivelDesbloqueio: 20,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Evasão: em testes de Reflexos para reduzir dano pela metade, não sofre dano ao passar e sofre apenas metade ao falhar. Evolução: Assassino de Elite (+2d20 e crítico automático saindo da Invisibilidade); Templário (cura sobe para 1d8 + mod FÉ e limpa 1 condição); Joker (recuperação sobe para 1d6 + mod INT PM e concede +1 Defesa por 1t).'
      },
      {
        id: 'hab_ass_golpe_mortal',
        nome: 'Golpe Mortal',
        nivel: 25,
        nivelDesbloqueio: 25,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Contra alvos Surpreendidos ou durante o 1º turno de combate, seus ataques têm Vantagem e margem de acerto crítico ampliada para 18–20.'
      },
      {
        id: 'hab_ass_sombra_perfeita',
        nome: 'Sombra Perfeita',
        nivel: 30,
        nivelDesbloqueio: 30,
        tipoAcao: 'passiva',
        custo: 'Passiva',
        alcance: 'Pessoal',
        tipoDano: '',
        escalaDano: false,
        atributoEscala: 'DES',
        descricao:
          'Seu Ataque Furtivo atinge +3d20 e você pode usar Esconder-se mesmo sob penumbra mínima.'
      }
    ],
    progressao: [
      { nivel: 1, marco: 'Lâmina nas Sombras: Ataque Furtivo (+1d20; +2d20 Nív. 15; +3d20 Nív. 30) + Ação Ardilosa (Bônus, 0 EST: Correr, Desengajar ou Esconder-se).' },
      { nivel: 5, marco: 'Aplicar Veneno (Bônus, 4 EST, 3t): acertos exigem teste de VIG ou o alvo fica Envenenado por 2t.' },
      { nivel: 10, marco: 'Especialização Sombria (Marco Permanente): Assassino de Elite, Templário ou Joker.' },
      { nivel: 15, marco: 'Esquiva Sobrenatural (Reação, 4 EST): corta pela metade o dano de 1 ataque visível. Ataque Furtivo sobe para +2d20.' },
      { nivel: 20, marco: 'Evasão (Reflexos: 0 / metade) + Evolução da Especialização (Elite, Templário ou Joker).' },
      { nivel: 25, marco: 'Golpe Mortal (Passiva): contra Surpreendidos ou no 1º turno, Vantagem e crítico 18–20.' },
      { nivel: 30, marco: 'Sombra Perfeita (Passiva): Ataque Furtivo +3d20 e Esconder-se em penumbra mínima. Pós-Nív. 30: +1 carga/descanso a cada 20 níveis.' }
    ],
    progressaoPos30: '+1 carga por descanso nas habilidades limitadas a cada 20 níveis (Nív. 50, 70, 90...).',
    especializacoes: [
      {
        id: 'assassino_elite',
        nome: 'Assassino de Elite',
        nivel: 10,
        nivelMinimo: 10,
        eixo: 'DES',
        resumo: 'Invisibilidade por 3 turnos (encerra ao atacar; 1x/DC, +1 uso a cada 10 níveis).',
        descricao:
          'Mestre absoluto da emboscada e do desaparecimento. Pode ficar completamente invisível por até 3 turnos para reposicionamento ou execução cirúrgica.',
        bonusStats: {},
        bonus: {},
        habilidades: [
          {
            id: 'esp_ass_invisibilidade',
            nome: 'Invisibilidade',
            nivel: 10,
            nivelDesbloqueio: 10,
            tipoAcao: 'bonus',
            custo: '1x/DC (+1 uso a cada 10 níveis)',
            alcance: 'Pessoal',
            tipoDano: '',
            escalaDano: false,
            atributoEscala: 'DES',
            descricao:
              'Fica invisível por até 3 turnos (o efeito encerra imediatamente ao realizar um ataque). Recarga: 1x por Descanso Curto no Nível 10, ganhando +1 uso por Descanso Curto a cada 10 níveis (Nív. 20: 2x/DC; Nív. 30: 3x/DC...). No Nível 20, atacar saindo da Invisibilidade concede +2d20 e acerto crítico automático.'
          }
        ]
      },
      {
        id: 'templario',
        nome: 'Templário',
        nivel: 10,
        nivelMinimo: 10,
        eixo: 'DES + FÉ',
        resumo: '+5 FÉ. Cura aliados ao atacá-los (1d8 PV, sem causar dano).',
        descricao:
          'Lâmina devota capaz de canalizar a Graça diretamente por cortes precisos que restauram companheiros sem feri-los. Recebe +5 FÉ permanente.',
        bonusStats: { FE: 5 },
        bonus: { stats: { FE: 5 } },
        habilidades: [
          {
            id: 'esp_ass_lamina_curativa',
            nome: 'Toque do Templário',
            nivel: 10,
            nivelDesbloqueio: 10,
            tipoAcao: 'acao',
            custo: 'Passiva / Ataque',
            alcance: 'Alcance da arma',
            tipoDano: 'Cura',
            escalaDano: false,
            atributoEscala: 'FE',
            descricao:
              'Concede +5 FÉ permanente. Ao atacar um aliado, você não causa dano e restaura 1d8 PV do aliado. No Nível 20, evolui para 1d8 + modificador de FÉ e limpa 1 condição negativa.'
          }
        ]
      },
      {
        id: 'joker',
        nome: 'Joker',
        nivel: 10,
        nivelMinimo: 10,
        eixo: 'DES + INT',
        resumo: '+5 INT. Recupera PM de aliados ao atacá-los (1d6 PM, sem causar dano).',
        descricao:
          'Estrategista imprevisível que redireciona o fluxo mental em combate através de golpes táticos em aliados. Recebe +5 INT permanente.',
        bonusStats: { INT: 5 },
        bonus: { stats: { INT: 5 } },
        habilidades: [
          {
            id: 'esp_ass_lamina_foco',
            nome: 'Corte do Joker',
            nivel: 10,
            nivelDesbloqueio: 10,
            tipoAcao: 'acao',
            custo: 'Passiva / Ataque',
            alcance: 'Alcance da arma',
            tipoDano: 'Foco (PM)',
            escalaDano: false,
            atributoEscala: 'INT',
            descricao:
              'Concede +5 INT permanente. Ao atacar um aliado, você não causa dano e restaura 1d6 PM do aliado. No Nível 20, evolui para 1d6 + modificador de INT em PM e concede +1 Defesa por 1 turno.'
          }
        ]
      }
    ]
  });
})();
