/* =========================================================
   N.O.V.A • COROA DE CINZAS — METADADOS DAS 7 TEMPORADAS
   Arquivo: dados/temporadas.js
   Exporta: window.NOVA_TEMPORADAS e window.NOVA.temporadas
   ========================================================= */

(function () {
  'use strict';

  const TEMPORADAS = [
    {
      id: 'temp1',
      slot: 1,
      numeroRomano: 'I',
      nome: 'História Principal',
      subtitulo: 'As Terras Intermédias',
      inspiracao: 'Elden Ring',
      resumo: 'Crônica central do universo Coroa de Cinzas, ponto de partida das ordens, reinos e Maculados.',
      corDestaque: '#c9a255',
      arquivoCodice: 'dados/codice/temp1-camelot.js',
      disponivelNoInicio: true
    },
    {
      id: 'temp2',
      slot: 2,
      numeroRomano: 'II',
      nome: 'A Lâmina das Nuvens',
      subtitulo: 'Temporada II',
      inspiracao: 'Sekiro',
      resumo: 'Capítulo voltado a duelos de precisão, aço e disciplina sob o véu das alturas.',
      corDestaque: '#b89b6a',
      arquivoCodice: null,
      disponivelNoInicio: false
    },
    {
      id: 'temp3',
      slot: 3,
      numeroRomano: 'III',
      nome: 'Sangue de Kether',
      subtitulo: 'Temporada III',
      inspiracao: 'Bloodborne',
      resumo: 'Capítulo de caçada sombria, ritos antigos e horrores que espreitam além da vigília.',
      corDestaque: '#9e3b43',
      arquivoCodice: null,
      disponivelNoInicio: false
    },
    {
      id: 'temp4',
      slot: 4,
      numeroRomano: 'IV',
      nome: 'O Vaso de Porcelana',
      subtitulo: 'Temporada IV',
      inspiracao: 'Lies of P',
      resumo: 'Capítulo de engrenagens, artifícios delicados e promessas que se partem sob pressão.',
      corDestaque: '#7f95a8',
      arquivoCodice: null,
      disponivelNoInicio: false
    },
    {
      id: 'temp5',
      slot: 5,
      numeroRomano: 'V',
      nome: 'A Última Tela',
      subtitulo: 'Temporada V',
      inspiracao: 'Dark Souls',
      resumo: 'Capítulo de cinzas persistentes, ruínas antigas e escolhas diante do crepúsculo.',
      corDestaque: '#a67c52',
      arquivoCodice: null,
      disponivelNoInicio: false
    },
    {
      id: 'temp6',
      slot: 6,
      numeroRomano: 'VI',
      nome: 'As Terras do Banimento',
      subtitulo: 'Arco Veyloria',
      inspiracao: 'Arco Veyloria',
      resumo: 'Capítulo dedicado aos exilados e às fronteiras esquecidas do Arco Veyloria.',
      corDestaque: '#7b6b9e',
      arquivoCodice: null,
      disponivelNoInicio: false
    },
    {
      id: 'temp7',
      slot: 7,
      numeroRomano: 'VII',
      nome: 'O Deserto do Dragão',
      subtitulo: 'Temporada VII',
      inspiracao: 'Duna / Deserto',
      resumo: 'Capítulo ambientado sob areias vastas, calor implacável e vestígios ancestrais.',
      corDestaque: '#c98842',
      arquivoCodice: null,
      disponivelNoInicio: false
    }
  ];

  const TEMPORADAS_MAPA = Object.fromEntries(TEMPORADAS.map((t) => [t.id, t]));

  function listar() {
    return TEMPORADAS.slice();
  }

  function obterPorId(id) {
    if (!id) return null;
    return TEMPORADAS_MAPA[String(id).trim().toLowerCase()] || null;
  }

  function obterPorSlot(slot) {
    const num = Number(slot);
    return TEMPORADAS.find((t) => t.slot === num) || null;
  }

  function formatarTitulo(id) {
    const temp = obterPorId(id);
    if (!temp) return 'Geral';
    return temp.subtitulo && temp.subtitulo !== `Temporada ${temp.numeroRomano}`
      ? `${temp.nome} (${temp.subtitulo})`
      : temp.nome;
  }

  const API_TEMPORADAS = {
    LISTA: TEMPORADAS,
    MAPA: TEMPORADAS_MAPA,
    listar,
    obterPorId,
    obterPorSlot,
    formatarTitulo
  };

  window.NOVA_TEMPORADAS = API_TEMPORADAS;
  window.NOVA = Object.assign(window.NOVA || {}, { temporadas: API_TEMPORADAS });
})();
