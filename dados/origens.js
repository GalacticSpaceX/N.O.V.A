/* =========================================================
   N.O.V.A • COROA DE CINZAS — AS 4 ORIGENS / RAÇAS (v4.3)
   Arquivo: dados/origens.js
   Exporta: window.NOVA_ORIGENS e window.NOVA.origens
   ========================================================= */

(function () {
  'use strict';

  /* ---------- 1. Níveis da Graça da Linhagem (Elfo) ---------- */
  const ELFO_GRACA_NIVEIS = [
    {
      nivel: 1,
      usosPorDescanso: 1,
      alcance: 'Si ou 1 aliado (9m)',
      resumo: '+2 acerto/resistência e +1d20 de dano ou cura bônus no próximo golpe/feitiço (3 turnos).'
    },
    {
      nivel: 2,
      usosPorDescanso: 2,
      alcance: 'Até 2 alvos (9m)',
      resumo: '+3 acerto/resistência, +2 Defesa e PV temporários iguais ao valor de FÉ (3 turnos).'
    },
    {
      nivel: 3,
      usosPorDescanso: 3,
      alcance: 'Até 3 alvos (12m)',
      resumo: '+4 acerto/resistência, +3 Defesa, Vantagem no 1º ataque de cada turno e PV temporários = FÉ × 2 (3 turnos).'
    }
  ];

  /* ---------- 2. As 5 Linhagens & Árvores de Habilidades (Aristocrata) ---------- */
  const LINHAGENS_ARISTOCRATA = [
    {
      id: 'chama',
      nome: 'Chama',
      descricao: 'Afinidade com fogo e brasas antigas.',
      habilidades: [
        {
          id: 'chama_sangue_brasa',
          nome: 'Sangue de Brasa',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Ataques e magias somam +1d20 de Fogo e ignoram Resistência a Fogo (Imunidade vira Resistência).'
        },
        {
          id: 'chama_centelha_brasao',
          nome: 'Centelha do Brasão',
          tipoAcao: 'acao_bonus',
          custo: '6 PM',
          descricao: 'Incendeia arma ou mãos por 3 turnos; acertos aplicam Queimadura (1d20 de dano por turno).'
        },
        {
          id: 'chama_contra_chama',
          nome: 'Contra-Chama',
          tipoAcao: 'reacao',
          custo: '8 PM',
          descricao: 'Ao sofrer ataque corpo a corpo, explode em brasas: causa 2d20 de Fogo ao atacante e o empurra 1,5m.'
        },
        {
          id: 'chama_pira_casa',
          nome: 'Pira da Casa',
          tipoAcao: 'acao',
          custo: '14 PM',
          escalaDano: true,
          descricao: 'Coluna de fogo em raio de 3m a até 12m; dano de Fogo na sua escala total (Reflexos reduz à metade).'
        },
        {
          id: 'chama_coroa_incandescente',
          nome: 'Coroa Incandescente',
          tipoAcao: 'acao_bonus',
          custo: '1x / Descanso Longo',
          descricao: 'Por 3 turnos, recupera 1 carga da Manifestação do Brasão e reduz pela metade o custo de PM de habilidades de Fogo.'
        }
      ]
    },
    {
      id: 'geada',
      nome: 'Geada',
      descricao: 'Afinidade com frio cortante e gelo.',
      habilidades: [
        {
          id: 'geada_frieza_sepulcral',
          nome: 'Frieza Sepulcral',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Inimigos que sofrerem dano de Gelo seu perdem 3m (2 quadrados) de movimento até o fim do próximo turno.'
        },
        {
          id: 'geada_nos_pes',
          nome: 'Geada nos Pés',
          tipoAcao: 'acao_bonus',
          custo: '5 PM',
          descricao: 'Congela o solo em raio de 3m a até 9m (terreno difícil); inimigos que entram testam Acrobacia ou caem derrubados.'
        },
        {
          id: 'geada_armadura_escarcha',
          nome: 'Armadura de Escarcha',
          tipoAcao: 'reacao',
          custo: '7 PM',
          descricao: 'Ao ser atingido, ganha +4 na Defesa contra o golpe e 2d20 PV temporários; atacante corpo a corpo sofre metade em Gelo.'
        },
        {
          id: 'geada_lanca_inverno',
          nome: 'Lança do Inverno',
          tipoAcao: 'acao',
          custo: '12 PM',
          escalaDano: true,
          descricao: 'Estaca glacial em linha de 9m; dano de Gelo na escala e Congela o 1º alvo (imóvel por 1 turno se falhar em VIG).'
        },
        {
          id: 'geada_zero_absoluto',
          nome: 'Zero Absoluto',
          tipoAcao: 'acao',
          custo: '1x / Descanso Longo',
          escalaDano: true,
          descricao: 'Onda gélida em 6m ao redor: dano máximo da escala em Gelo e impõe Desvantagem nos ataques dos alvos por 2 turnos.'
        }
      ]
    },
    {
      id: 'luz',
      nome: 'Luz',
      descricao: 'Afinidade com clarão radiante e selos solares.',
      habilidades: [
        {
          id: 'luz_olhar_alvo',
          nome: 'Olhar Alvo',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Enxerga através de escuridão mágica e invisibilidade em até 9m; ataques de Luz causam +1d20 contra mortos-vivos e corrompidos.'
        },
        {
          id: 'luz_clarao_selo',
          nome: 'Clarão do Selo',
          tipoAcao: 'acao_bonus',
          custo: '6 PM',
          descricao: 'Pulso cegante em cone de 4,5m; alvos que falharem em VIG ficam Cegos (Desvantagem em ataques) por 1 turno.'
        },
        {
          id: 'luz_egide_radiante',
          nome: 'Égide Radiante',
          tipoAcao: 'reacao',
          custo: '8 PM',
          descricao: 'Quando você ou um aliado em 6m sofrer dano, reduz o dano em 2d20 e limpa 1 condição (medo, cegueira ou maldição).'
        },
        {
          id: 'luz_julgamento_brasao',
          nome: 'Julgamento do Brasão',
          tipoAcao: 'acao',
          custo: '14 PM',
          escalaDano: true,
          descricao: 'Feixe vertical de luz a 15m: dano de Luz na escala ao inimigo e cura aliados adjacentes (1,5m) em metade do dano.'
        },
        {
          id: 'luz_transfiguracao_alba',
          nome: 'Transfiguração Alba',
          tipoAcao: 'acao_bonus',
          custo: '1x / Descanso Longo',
          descricao: 'Por 3 turnos, +3m de movimento, +3 na Defesa e habilidades de Luz concedem +2 de acerto a aliados em 4,5m.'
        }
      ]
    },
    {
      id: 'veneno',
      nome: 'Veneno',
      descricao: 'Afinidade com toxinas e miasmas.',
      habilidades: [
        {
          id: 'veneno_sangue_peconhento',
          nome: 'Sangue Peçonhento',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Imunidade a Envenenado; seus venenos ignoram Resistência a Veneno e causam -2 na Defesa de alvos envenenados.'
        },
        {
          id: 'veneno_revestir_lamina',
          nome: 'Revestir Lâmina',
          tipoAcao: 'acao_bonus',
          custo: '5 PM',
          descricao: 'Unta arma ou munição por 3 turnos; cada acerto aplica Envenenado (Desvantagem em ataques e 1d20/turno).'
        },
        {
          id: 'veneno_nuvem_miasma',
          nome: 'Nuvem de Miasma',
          tipoAcao: 'reacao',
          custo: '7 PM',
          descricao: 'Ao sofrer dano, libera névoa tóxica em 3m por 2 turnos: obscurece a visão e inimigos testam VIG ou sofrem 2d20.'
        },
        {
          id: 'veneno_drenar_toxina',
          nome: 'Drenar Toxina',
          tipoAcao: 'acao',
          custo: '12 PM',
          escalaDano: true,
          descricao: 'Detona o veneno em até 3 alvos envenenados a 12m: dano na escala e cura você em metade do total causado.'
        },
        {
          id: 'veneno_praga_linhagem',
          nome: 'Praga da Linhagem',
          tipoAcao: 'acao',
          custo: '1x / Descanso Longo',
          escalaDano: true,
          descricao: 'Peste aristocrática por 3 turnos em alvo a 9m: dano na escala por turno; se morrer ou terminar adjacente, espalha.'
        }
      ]
    },
    {
      id: 'relampago',
      nome: 'Relâmpago',
      descricao: 'Afinidade com descargas e tempestades.',
      habilidades: [
        {
          id: 'relampago_condutor_nobre',
          nome: 'Condutor Nobre',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Alvos atingidos pelo seu Relâmpago perdem a Reação até o próximo turno; alvos com metal ou molhados sofrem +1d20.'
        },
        {
          id: 'relampago_passo_faisca',
          nome: 'Passo de Faísca',
          tipoAcao: 'acao_bonus',
          custo: '6 PM',
          descricao: 'Teleporta-se até 6m (4 quadrados) sem provocar ataque de oportunidade; inimigos adjacentes à chegada sofrem 1d20.'
        },
        {
          id: 'relampago_descarga_reflexa',
          nome: 'Descarga Reflexa',
          tipoAcao: 'reacao',
          custo: '7 PM',
          descricao: 'Ao ser alvo de ataque ou magia a até 9m, dispara raio instantâneo (2d20) antes do golpe resolver e impõe -2 no acerto.'
        },
        {
          id: 'relampago_cadeia_voltaica',
          nome: 'Cadeia Voltaica',
          tipoAcao: 'acao',
          custo: '14 PM',
          escalaDano: true,
          descricao: 'Raio a 12m com dano na escala ao alvo principal, saltando para até 2 inimigos em 4,5m dele (metade do dano).'
        },
        {
          id: 'relampago_sobrecarga_brasao',
          nome: 'Sobrecarga do Brasão',
          tipoAcao: 'acao_bonus',
          custo: '1x / Descanso Longo',
          descricao: 'Por 2 turnos, ganha +1 Ação Bônus temporária e todos os ataques ganham +1,5m de alcance e dano de Relâmpago.'
        }
      ]
    }
  ];

  /* ---------- 3. Os 8 Traços de Atributo (Pigmeu) ---------- */
  const TRACOS_PIGMEU = [
    {
      id: 'sentinela',
      nome: 'Sentinela',
      atributoPrincipal: 'FTD',
      bonusPrincipalPct: 0.15,
      bonusLivrePct: 0.05,
      efeitoExtra: '+2 em testes de Postura/Bloqueio contra empurrões e quedas.'
    },
    {
      id: 'colosso',
      nome: 'Colosso',
      atributoPrincipal: 'VIG',
      bonusPrincipalPct: 0.15,
      bonusLivrePct: 0.05,
      efeitoExtra: '+2 em Resistência Física contra sangramento e veneno.'
    },
    {
      id: 'quebrador',
      nome: 'Quebrador',
      atributoPrincipal: 'FOR',
      bonusPrincipalPct: 0.15,
      bonusLivrePct: 0.05,
      efeitoExtra: '+2 de dano fixo ao empunhar armas pesadas ou de duas mãos.'
    },
    {
      id: 'predador',
      nome: 'Predador',
      atributoPrincipal: 'DES',
      bonusPrincipalPct: 0.15,
      bonusLivrePct: 0.05,
      efeitoExtra: '+2 em Iniciativa no início de qualquer combate.'
    },
    {
      id: 'lucido',
      nome: 'Lúcido',
      atributoPrincipal: 'MEN',
      bonusPrincipalPct: 0.15,
      bonusLivrePct: 0.05,
      efeitoExtra: '+2 em Vontade e Percepção.'
    },
    {
      id: 'erudito',
      nome: 'Erudito',
      atributoPrincipal: 'INT',
      bonusPrincipalPct: 0.15,
      bonusLivrePct: 0.05,
      efeitoExtra: '-1 no custo de PM de magias de Aeloren (mínimo 1).'
    },
    {
      id: 'zelote',
      nome: 'Zelote',
      atributoPrincipal: 'FE',
      bonusPrincipalPct: 0.15,
      bonusLivrePct: 0.05,
      efeitoExtra: '+2 em qualquer rolagem de cura ou bênção de Azura.'
    },
    {
      id: 'anomalo',
      nome: 'Anômalo',
      atributoPrincipal: 'ARC',
      bonusPrincipalPct: 0.15,
      bonusLivrePct: 0.05,
      efeitoExtra: '+2 em Ocultismo e extração/sorte com Chroma.'
    }
  ];

  /* ---------- 4. As 4 Origens Oficiais ---------- */
  const ORIGENS = [
    {
      id: 'elfo',
      nome: 'Elfo',
      temporadaId: 'temp1',
      origemRegistro: 'oficial',
      diferencaEstetica: true,
      aparencia: 'Traços estéticos élficos próprios.',
      resumo: 'Passo ligeiro, visão no escuro, mente blindada pela Fé e bênçãos de linhagem que evoluem durante a jornada.',
      movimentoBase: 12,
      multiplicadorCarga: 1,
      economiaBase: { acoes: 1, acoesBonus: 1, reacoes: 1 },
      semErroCritico: false,
      periciasTreinadas: [],
      periciasLivres: 0,
      proficiencias: [],
      exigeEscolhaLinhagem: false,
      exigeEscolhaTraco: false,
      gracaLinhagemNiveis: ELFO_GRACA_NIVEIS,
      habilidades: [
        {
          id: 'passo_veloz',
          nome: 'Passo Veloz',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: '+3m de Movimento base (12m / 8 quadrados no tabuleiro de 1,5m).'
        },
        {
          id: 'visao_no_escuro',
          nome: 'Visão no Escuro',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Enxerga normalmente em penumbra, névoa e escuridão comum.'
        },
        {
          id: 'voto_da_fe',
          nome: 'Voto da Fé',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Vantagem em testes de resistência contra efeitos mentais e ilusões, além de Resistência (metade do dano) contra dano psíquico/mental.'
        },
        {
          id: 'graca_da_linhagem',
          nome: 'Graça da Linhagem',
          tipoAcao: 'acao_bonus',
          custo: '1 a 3x / Descanso (Nív. 1–3)',
          evoluivel: true,
          atributoBase: 'FE',
          descricao: 'Buff ancestral de Fé (dura 3 turnos) evoluível em 3 níveis na campanha. Nív. 1 (1x): +2 acerto/resistência e +1d20 bônus em 1 alvo; Nív. 2 (2x): +3 acerto/resist., +2 Defesa e PV temp. = FÉ em até 2 alvos; Nív. 3 (3x): +4 acerto/resist., +3 Defesa, Vantagem no 1º ataque e PV temp. = FÉ × 2 em até 3 alvos.'
        }
      ]
    },
    {
      id: 'humano',
      nome: 'Humano',
      temporadaId: 'temp1',
      origemRegistro: 'oficial',
      diferencaEstetica: false,
      aparencia: 'Aparência humana comum.',
      resumo: 'Versátil em campo, habituado ao peso da marcha, ao treino de milícia e capaz de ecoar sua própria maestria de classe.',
      movimentoBase: 9,
      multiplicadorCarga: 1.25,
      economiaBase: { acoes: 1, acoesBonus: 1, reacoes: 1 },
      semErroCritico: false,
      periciasTreinadas: [],
      periciasLivres: 1,
      proficiencias: ['Escudos leves', 'Armaduras leves'],
      exigeEscolhaLinhagem: false,
      exigeEscolhaTraco: false,
      habilidades: [
        {
          id: 'versatilidade_humana',
          nome: 'Versatilidade Humana',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: '+1 Perícia treinada à livre escolha na criação.'
        },
        {
          id: 'treino_de_milicia',
          nome: 'Treino de Milícia',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Proficiência com escudos leves e armaduras leves, independente da classe.'
        },
        {
          id: 'fardo_firme',
          nome: 'Fardo Firme',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: '+25% na Capacidade de Carga base.'
        },
        {
          id: 'eco_de_maestria',
          nome: 'Eco de Maestria',
          tipoAcao: 'livre',
          custo: '1x / Batalha (+1 a cada 10 nívs.)',
          descricao: 'Logo após usar uma habilidade ou ataque da sua Classe, pode repetir exatamente a mesma skill/ataque sem gastar outra Ação ou Ação Bônus.'
        }
      ]
    },
    {
      id: 'aristocrata',
      nome: 'Aristocrata',
      temporadaId: 'temp1',
      origemRegistro: 'oficial',
      diferencaEstetica: true,
      aparencia: 'Pele mais pálida e olhos claros, parecendo cegos.',
      resumo: 'Sangue elemental antigo com ritmo nobre acelerado (2 Ações Bônus) e árvore exclusiva de linhagem.',
      movimentoBase: 9,
      multiplicadorCarga: 1,
      economiaBase: { acoes: 1, acoesBonus: 2, reacoes: 1 },
      semErroCritico: false,
      periciasTreinadas: [],
      periciasLivres: 0,
      proficiencias: [],
      exigeEscolhaLinhagem: true,
      exigeEscolhaTraco: false,
      opcoesLinhagem: LINHAGENS_ARISTOCRATA,
      habilidades: [
        {
          id: 'heranca_de_casa',
          nome: 'Herança de Casa',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Escolhe 1 Linhagem Elemental na criação: Chama, Geada, Luz, Veneno ou Relâmpago.'
        },
        {
          id: 'resistencia_de_sangue',
          nome: 'Resistência de Sangue',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Resistência (metade do dano) contra o elemento da linhagem escolhida.'
        },
        {
          id: 'cadencia_nobre',
          nome: 'Cadência Nobre',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Todo Aristocrata possui 2 Ações Bônus por turno desde o nível 1.'
        },
        {
          id: 'ascensao_da_casa',
          nome: 'Ascensão da Casa',
          tipoAcao: 'passiva',
          custo: 'A cada 20 níveis',
          descricao: 'Nos níveis 20, 40, 60..., escolhe entre ganhar +1 Ação Bônus permanente OU desbloquear 1 das 5 habilidades da árvore da sua linhagem.'
        },
        {
          id: 'manifestacao_do_brasao',
          nome: 'Manifestação do Brasão',
          tipoAcao: 'acao',
          custo: '1 carga / Descanso Curto',
          escalaDano: true,
          descricao: 'Projeta o elemento do brasão (cone 4,5m ou disparo 9m) causando dano na escala 1d20 → 6d20 (maior entre MEN, INT, FÉ ou ARC; Reflexos reduz à metade).'
        }
      ]
    },
    {
      id: 'pigmeu',
      nome: 'Pigmeu',
      temporadaId: 'temp1',
      origemRegistro: 'oficial',
      diferencaEstetica: true,
      aparencia: 'Estatura elevada, medindo entre 1,80m e 2,10m.',
      resumo: 'Colossos de 1,80m a 2,10m com 2 Ações por turno, 0% de chance de Erro Crítico e Traços de Atributo devastadores.',
      movimentoBase: 9,
      multiplicadorCarga: 1,
      economiaBase: { acoes: 2, acoesBonus: 1, reacoes: 1 },
      semErroCritico: true,
      periciasTreinadas: [],
      periciasLivres: 0,
      proficiencias: [],
      exigeEscolhaLinhagem: false,
      exigeEscolhaTraco: true,
      opcoesTraco: TRACOS_PIGMEU,
      habilidades: [
        {
          id: 'sem_erro_critico',
          nome: 'Sem Erro Crítico',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: '0% de chance de Erro Crítico: um resultado natural 1 no d20 nunca gera falha crítica ou penalidade extra.'
        },
        {
          id: 'impeto_colossal',
          nome: 'Ímpeto Colossal',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Todo Pigmeu possui 2 Ações por turno.'
        },
        {
          id: 'traco_de_atributo',
          nome: 'Traço de Atributo',
          tipoAcao: 'passiva',
          custo: 'Passiva',
          descricao: 'Ganha +15% no atributo principal do Traço escolhido (ex.: Sentinela em FTD) e +5% fixo em outro atributo à sua escolha (mín. +1).'
        },
        {
          id: 'golpe_quebra_cinzas',
          nome: 'Golpe Quebra-Cinzas',
          tipoAcao: 'acao',
          custo: '6 EST (1x / turno)',
          escalaDano: true,
          descricao: 'Ataque corpo a corpo ou arremesso (FOR ou DES) com +2 no acerto; causa o dano da arma + 1d20 extra (+2d20 no Nív. 15; +3d20 no Nív. 30), ignora metade da Proteção/Bloqueio e exige teste de Postura/Bloqueio (FTD) ou o alvo é empurrado 3m / derrubado.'
        }
      ]
    }
  ];

  const ORIGENS_MAPA = Object.fromEntries(ORIGENS.map((o) => [o.id, o]));
  const TRACOS_MAPA = Object.fromEntries(TRACOS_PIGMEU.map((t) => [t.id, t]));

  /* ---------- 5. Funções Auxiliares ---------- */
  function listar(extras = []) {
    if (!Array.isArray(extras) || extras.length === 0) {
      return ORIGENS.slice();
    }
    const porId = new Map(ORIGENS.map((o) => [o.id, o]));
    extras.forEach((item) => {
      if (item && item.id) porId.set(item.id, item);
    });
    return Array.from(porId.values());
  }

  function obterPorId(id, extras = []) {
    if (!id) return null;
    const chave = String(id).trim().toLowerCase();
    if (Array.isArray(extras) && extras.length > 0) {
      const custom = extras.find((o) => o && String(o.id).toLowerCase() === chave);
      if (custom) return custom;
    }
    return ORIGENS_MAPA[chave] || null;
  }

  function obterLinhagem(linhagemId) {
    if (!linhagemId) return null;
    const chave = String(linhagemId).trim().toLowerCase();
    return LINHAGENS_ARISTOCRATA.find((l) => l.id === chave) || null;
  }

  function obterHabilidadesLinhagem(linhagemId) {
    const lin = obterLinhagem(linhagemId);
    return lin && Array.isArray(lin.habilidades) ? lin.habilidades.slice() : [];
  }

  function obterTracoPigmeu(tracoId) {
    if (!tracoId) return null;
    const chave = String(tracoId).trim().toLowerCase();
    return TRACOS_MAPA[chave] || null;
  }

  function calcularBonusTracoPigmeu(statsBase = {}, tracoId = '', statLivreId = '') {
    const bonus = { VIG: 0, MEN: 0, FTD: 0, FOR: 0, DES: 0, INT: 0, FE: 0, ARC: 0 };
    const traco = obterTracoPigmeu(tracoId);
    if (!traco) return bonus;

    const attrPrinc = traco.atributoPrincipal;
    if (attrPrinc && statsBase[attrPrinc] !== undefined) {
      bonus[attrPrinc] += Math.max(1, Math.floor(Number(statsBase[attrPrinc]) * traco.bonusPrincipalPct));
    }

    const attrLivre = String(statLivreId || '').trim().toUpperCase();
    if (attrLivre && Object.prototype.hasOwnProperty.call(bonus, attrLivre) && statsBase[attrLivre] !== undefined) {
      bonus[attrLivre] += Math.max(1, Math.floor(Number(statsBase[attrLivre]) * traco.bonusLivrePct));
    }

    return bonus;
  }

  function calcularUsosEcoHumano(nivel = 1) {
    const nv = Math.max(1, Math.floor(Number(nivel) || 1));
    return 1 + Math.floor(nv / 10);
  }

  function obterNivelGracaElfo(nivelGraca = 1) {
    const idx = Math.min(3, Math.max(1, Math.floor(Number(nivelGraca) || 1))) - 1;
    return ELFO_GRACA_NIVEIS[idx];
  }

  function obterEconomiaOrigem(origemId = '') {
    const origem = obterPorId(origemId);
    if (origem && origem.economiaBase) {
      return { ...origem.economiaBase };
    }
    return { acoes: 1, acoesBonus: 1, reacoes: 1 };
  }

  const API_ORIGENS = {
    LISTA: ORIGENS,
    MAPA: ORIGENS_MAPA,
    LINHAGENS_ARISTOCRATA,
    TRACOS_PIGMEU,
    ELFO_GRACA_NIVEIS,
    listar,
    obterPorId,
    obterLinhagem,
    obterHabilidadesLinhagem,
    obterTracoPigmeu,
    calcularBonusTracoPigmeu,
    calcularUsosEcoHumano,
    obterNivelGracaElfo,
    obterEconomiaOrigem
  };

  window.NOVA_ORIGENS = API_ORIGENS;
  window.NOVA = Object.assign(window.NOVA || {}, { origens: API_ORIGENS });
})();
