// The map page: the game's map from above, with marks of what is where (towers, core, artifacts, vision
// towers, portals…), and a guide to those things. The marks are kept in this browser and can be copied out.
"use strict";

const MTEXT = {
  pt: {
    mapTitle: "StarVault — Mapa",
    mapBrand: "Mapa",
    mapLead: "O mapa visto de cima, com o que fica em cada lugar. Ligue “Editar” para pôr, mover ou tirar marcações; elas ficam salvas neste navegador.",
    mapFooter: "Página de fã, não oficial. Mapa e imagens do kit de criadores do jogo.",
    edit: "Editar",
    editing: "Editando",
    zoomIn: "Aproximar",
    zoomOut: "Afastar",
    fit: "Ver tudo",
    full: "Tela cheia",
    cancelFull: "Sair da tela cheia",
    tabMap: "Mapa",
    show: "Mostrar",
    team: "Time",
    teams: { azul: "Azul", vermelho: "Vermelho", neutro: "Neutro" },
    place: "Clique no mapa para pôr",
    placeHint: "Escolha o que pôr e de que time, e clique no mapa. Arraste uma marcação para mover; clique nela para mudar ou tirar.",
    viewHint: "Toque numa marcação para ver o que é. Use dois dedos ou a roda do mouse para aproximar; arraste para mover o mapa.",
    name: "Nome",
    kind: "O que é",
    remove: "Tirar marcação",
    copy: "Copiar marcações",
    paste: "Colar marcações",
    reset: "Voltar ao padrão",
    resetAsk: "Trocar todas as suas marcações pelas do padrão?",
    copied: "Marcações copiadas: cole numa mensagem para mandar.",
    pasteHint: "Cole aqui as marcações copiadas desta página.",
    pasteBad: "Isso não parece ser uma lista de marcações desta página.",
    apply: "Usar estas",
    cancel: "Cancelar",
    count: "{n} marcações",
    nothing: "Nenhuma marcação selecionada.",
    seeGuide: "Ver no guia",
    guide: "Guia do mapa",
    guideLead: "O que existe numa partida, além dos heróis.",
    toConfirm: "a confirmar",
    health: "Vida",
    damage: "Dano por ataque",
    rate: "Ataques",
    each: "1 a cada {n} s",
    healthWild: "Vida, selvagem",
    healthTeam: "Vida, controlado",
    byMinute: "{a} (início) a {b} (minuto 30)",
    siege: "Protocolo de Cerco",
    siegeTxt: "+4% de dano contra ele por cópia",
    types: {
      core: "Core",
      torre: "Torre de defesa",
      tita: "Titã",
      visao: "Torre de visão",
      artefato: "Artefato",
      portal: "Portal",
      rito: "Rito do cristal",
      cura: "Fonte de cura",
      jumppad: "Plataforma de salto",
    },
    about: {
      core: "O objetivo da partida: destruir o core inimigo dá a vitória. Não ataca, e só pode ser atacado depois que cai a última torre de uma rota.",
      torre: "Protege a rota. Abre quando um herói ou creep inimigo entra na zona dela: só então pode ser atacada, e aí atira em quem está na zona, 2.400 de dano a cada 1,5 s. As torres de uma rota caem em ordem, da mais de fora para a de dentro. Deixe os creeps da onda entrarem primeiro: a torre mira neles e não em você. Quando a vida dela chega a 2/3 e a 1/3, entra em fúria: gira por 2,6 segundos, alcança bem mais longe e solta 3 rajadas, uma a cada 2 segundos, de 3 projéteis de 3.000 de dano em cada alvo ao alcance. Eles explodem numa área grande, mas são lentos: dá para desviar.",
      tita: "Fica no meio da arena. Quem o derrota pode controlá-lo, ficando 3 segundos na zona dele: o Titã mata heróis e creeps com um golpe e causa dano enorme em torres.",
      visao: "Dá visão da região em volta para o time que a controla, até o outro time tomá-la. Não mostra heróis invisíveis.",
      artefato: "Guardado por três creeps do mesmo nível. Derrotar os guardas e pegar o artefato dá ao time um bônus que sobe de nível: velocidade e ataque, tempo de volta menor ou escudo e regeneração.",
      portal: "Só funciona para o time que o capturou: liga a base a ele. Mais heróis não capturam mais rápido.",
      rito: "Evento que acontece de tempos em tempos na partida: dois portais se abrem no meio do mapa. O time que derrotar mais creeps especiais do rito e coletar mais moedas douradas ganha um bônus de ataque e defesa nos seus creeps, também nos alfas e nos bombas. Empate: ninguém ganha.",
      cura: "Recupera a vida de quem fica perto. A energia dela é limitada e volta aos poucos depois de 5 segundos sem uso.",
      jumppad: "Lança o herói longe, para atravessar o mapa mais rápido.",
    },
    facts: {
      core: [["Recupera vida", "não"]],
      torre: [["Zona", "44 m; em fúria, 79 m"], ["Recompensa", "1.000 de XP e 480 créditos"]],
      tita: [["Aparece", "aos 5:00 e 4 min depois de cair"], ["Bola de fogo", "1 a cada 3,5 s; explode em 4 m"], ["Velocidade", "8 m/s; controlado, 10 m/s"], ["Tempo de controle", "até 2 min"], ["Sozinho", "recupera 10% da vida por segundo"]],
      visao: [["Captura", "10 s, a até 9,5 m"], ["Visão", "100 m"]],
      artefato: [["Guardas aparecem", "a 1:00 e 3 min depois de cair"], ["Vida de cada guarda", "6.050 · 10.050 · 14.050"], ["Dano de cada guarda", "400 · 600 · 1.000 a cada 1,6 s"], ["XP de cada guarda", "110 · 200 · 250"], ["Atacam", "quem chega a 10 m"]],
      portal: [["Captura", "10 s, a até 2 m"], ["Tirar do inimigo", "5 s"]],
      rito: [["Começa", "aos 5:00 e a cada 10 min"], ["Duração", "3 min"], ["Vitória", "40 moedas, 1 por creep"], ["Creeps do rito", "1.050 de vida, 90 de dano"], ["Duração do bônus", "2 min"]],
      cura: [["Cura", "20% da vida por segundo"], ["Alcance", "6 m"]],
    },
    more: {
      creeps: ["Creeps de rota", "Cada base manda uma onda por rota. De seis em seis ondas, o quarto creep da 2ª e da 4ª é um alfa e o da 6ª é um bomba.", [["Onda", "5 creeps a cada 27 s"], ["Vida", "{h0} (início) a {h1} (minuto 30)"], ["Dano por ataque", "{d0} a {d1}, 1 a cada 1,6 s"], ["Velocidade", "4,5 m/s"], ["Alfa", "+75% de dano nos creeps a até 16 m"], ["Bomba", "20.000 em torre e core, 5.000 no resto, 20 m"], ["Recompensa", "110 de XP e 52,8 créditos, mais um cristal de 92"]]],
      rules: ["Regras da partida", "O que vale para todos os heróis.", [["Começo", "600 créditos e 400 de XP"], ["Créditos", "48% do XP ganho"], ["XP dividido", "com aliados a até 90 m (45 m na floresta)"], ["Vida que volta sozinha", "1,4% por segundo, depois de 5 s sem dano"], ["Habilidades 1 e 2 sobem", "nos níveis 1, 3, 5, 7 e 9"], ["Suprema sobe", "nos níveis 4, 7, 10, 13 e 16"], ["Vender uma carta", "devolve 70%"]]],
    },
    artifacts: "Os três artefatos",
    whichArt: "Qual artefato",
    artUnknown: "Não informado",
    artNames: { green: "Verde", purple: "Roxo", orange: "Laranja" },
    camps: "Creeps",
  },
  en: {
    mapTitle: "StarVault — Map",
    mapBrand: "Map",
    mapLead: "The map from above, with what is where. Turn on “Edit” to add, move or remove marks; they stay saved in this browser.",
    mapFooter: "Unofficial fan page. Map and pictures from the game's creator kit.",
    edit: "Edit",
    editing: "Editing",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    full: "Full screen",
    cancelFull: "Leave full screen",
    tabMap: "Map",
    fit: "Whole map",
    show: "Show",
    team: "Team",
    teams: { azul: "Blue", vermelho: "Red", neutro: "Neutral" },
    place: "Click the map to place",
    placeHint: "Pick what to place and for which team, then click the map. Drag a mark to move it; click it to change or remove it.",
    viewHint: "Hover over or tap a mark to see what it is. Scroll the mouse wheel (or pinch) to zoom; drag to move the map.",
    name: "Name",
    kind: "What it is",
    remove: "Remove mark",
    copy: "Copy marks",
    paste: "Paste marks",
    reset: "Back to default",
    resetAsk: "Replace all your marks with the default ones?",
    copied: "Marks copied: paste them in a message to send them.",
    pasteHint: "Paste here the marks copied from this page.",
    pasteBad: "This doesn't look like a list of marks from this page.",
    apply: "Use these",
    cancel: "Cancel",
    count: "{n} marks",
    nothing: "No mark selected.",
    seeGuide: "See in the guide",
    guide: "Map guide",
    guideLead: "What there is in a match besides the heroes.",
    toConfirm: "to be confirmed",
    health: "Health",
    damage: "Damage per attack",
    rate: "Attacks",
    each: "1 every {n} s",
    healthWild: "Health, wild",
    healthTeam: "Health, controlled",
    byMinute: "{a} (start) to {b} (minute 30)",
    siege: "Siege Protocol",
    siegeTxt: "+4% damage against it per copy",
    types: {
      core: "Core",
      torre: "Defense tower",
      tita: "Titan",
      visao: "Vision tower",
      artefato: "Artifact",
      portal: "Portal",
      rito: "Rite of the Crystal",
      cura: "Healing fountain",
      jumppad: "Jump pad",
    },
    about: {
      core: "The goal of the match: destroying the enemy core wins it. It doesn't attack, and it can only be attacked after the last tower of a lane falls.",
      torre: "Guards the lane. It opens when an enemy hero or creep walks into its zone: only then can it be attacked, and it shoots whoever is in its zone, 2,400 damage every 1.5 s. The towers of a lane fall in order, from the outermost in. Let the creep wave walk in first: the tower aims at them and not at you. When its health comes down to 2/3 and to 1/3, it goes into a fury: it spins for 2.6 seconds, reaches much further and throws 3 salvos, one every 2 seconds, of 3 projectiles of 3,000 damage at each target in range. They blow up over a wide area, but they are slow: you can dodge them.",
      tita: "Stands in the middle of the arena. Whoever defeats it can control it by staying 3 seconds in its zone: the Titan kills heroes and creeps in one hit and deals huge damage to towers.",
      visao: "Gives the team that holds it sight of the area around it, until the other team takes it. It doesn't show invisible heroes.",
      artefato: "Guarded by three creeps of the same level. Defeating the guards and taking the artifact gives the team a bonus that levels up: speed and attack, shorter respawn, or shield and regeneration.",
      portal: "Only works for the team that captured it: it links the base to it. More heroes don't capture it faster.",
      rito: "An event that happens every so often in the match: two portals open in the middle of the map. The team that defeats more of the rite's special creeps and collects more golden coins gets an attack and defense bonus on its creeps, alphas and bombs too. In a tie, nobody wins.",
      cura: "Restores the health of whoever stays near it. Its energy is limited and comes back little by little after 5 seconds without use.",
      jumppad: "Throws the hero far, to cross the map faster.",
    },
    facts: {
      core: [["Recovers health", "no"]],
      torre: [["Zone", "44 m; in a fury, 79 m"], ["Reward", "1,000 XP and 480 credits"]],
      tita: [["Shows up", "at 5:00 and 4 min after falling"], ["Fireball", "1 every 3.5 s; blows up over 4 m"], ["Speed", "8 m/s; controlled, 10 m/s"], ["Time under control", "up to 2 min"], ["Left alone", "recovers 10% of its health a second"]],
      visao: [["Capture", "10 s, within 9.5 m"], ["Sight", "100 m"]],
      artefato: [["Guards show up", "at 1:00 and 3 min after falling"], ["Health of each guard", "6,050 · 10,050 · 14,050"], ["Damage of each guard", "400 · 600 · 1,000 every 1.6 s"], ["XP of each guard", "110 · 200 · 250"], ["They attack", "whoever comes within 10 m"]],
      portal: [["Capture", "10 s, within 2 m"], ["Taking it from the enemy", "5 s"]],
      rito: [["Starts", "at 5:00 and every 10 min"], ["Lasts", "3 min"], ["Victory", "40 coins, 1 per creep"], ["Rite creeps", "1,050 health, 90 damage"], ["The bonus lasts", "2 min"]],
      cura: [["Healing", "20% of the health a second"], ["Reach", "6 m"]],
    },
    more: {
      creeps: ["Lane creeps", "Each base sends a wave down each lane. Out of every six waves, the fourth creep of the 2nd and the 4th is an alpha, and that of the 6th is a bomb.", [["Wave", "5 creeps every 27 s"], ["Health", "{h0} (start) to {h1} (minute 30)"], ["Damage per attack", "{d0} to {d1}, 1 every 1.6 s"], ["Speed", "4.5 m/s"], ["Alpha", "+75% damage for the creeps within 16 m"], ["Bomb", "20,000 to towers and the core, 5,000 to the rest, 20 m"], ["Reward", "110 XP and 52.8 credits, plus a crystal of 92"]]],
      rules: ["Match rules", "What goes for every hero.", [["Start", "600 credits and 400 XP"], ["Credits", "48% of the XP earned"], ["Shared XP", "with allies within 90 m (45 m in the forest)"], ["Health that comes back by itself", "1.4% a second, after 5 s without damage"], ["Abilities 1 and 2 level up", "at levels 1, 3, 5, 7 and 9"], ["The ultimate levels up", "at levels 4, 7, 10, 13 and 16"], ["Selling a card", "gives 70% back"]]],
    },
    artifacts: "The three artifacts",
    whichArt: "Which artifact",
    artUnknown: "Not set",
    artNames: { green: "Green", purple: "Purple", orange: "Orange" },
    camps: "Creeps",
  },
};
Object.assign(WTEXT.pt, MTEXT.pt);
Object.assign(WTEXT.en, MTEXT.en);

/** What can be marked: colour, shape and a short sign for the map. */
const KINDS_MAP = {
  core: { color: "#7fd8ff", sign: "C", shape: "circle" },
  torre: { color: "#e3e6ef", sign: "T", shape: "square" },
  tita: { color: "#ff9a3c", sign: "Ti", shape: "circle" },
  visao: { color: "#b98cff", sign: "V", shape: "triangle" },
  artefato: { color: "#ffd23f", sign: "", shape: "crystal" },
  portal: { color: "#c86eff", sign: "P", shape: "circle" },
  rito: { color: "#ff8fd8", sign: "R", shape: "circle" },
  cura: { color: "#a6f7a0", sign: "+", shape: "circle" },
  jumppad: { color: "#9fb4ff", sign: "J", shape: "circle" },
};
/** The three artifacts, by the card of their bonus. */
const ARTS = ["green", "purple", "orange"];

/** The colour of each artifact, for the edge of its crystal. */
const ART_HEX = { green: "#45e06a", purple: "#b46bff", orange: "#ff8a1f" };

/** What a team captures: nobody's until then, and in its team's colour after. */
const CAUGHT = ["visao", "portal"];
/** A mark's sign: its shape filled with its colour, ringed in the team's colour (an artifact is a yellow crystal edged in its own colour). */
function shapeSvg(type, team, size, art) {
  const ring = TEAM_HEX[team] || TEAM_HEX.neutro;
  const k = CAUGHT.includes(type) && (team === "azul" || team === "vermelho") ? { ...KINDS_MAP[type], color: ring } : KINDS_MAP[type];
  const s = size || 24;
  const body = {
    circle: `<circle cx="12" cy="12" r="9.6" fill="color-mix(in srgb, ${k.color} 34%, #0b0718)" stroke="${ring}" stroke-width="2.4"/>`,
    square: `<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="2.5" fill="color-mix(in srgb, ${k.color} 34%, #0b0718)" stroke="${ring}" stroke-width="2.4"/>`,
    triangle: `<path d="M12 2.2 22.4 20.8H1.6Z" fill="color-mix(in srgb, ${k.color} 40%, #0b0718)" stroke="${ring}" stroke-width="2.2" stroke-linejoin="round"/>`,
    crystal: `<path d="M12 1.5 18.5 8 15.5 22.5h-7L5.5 8Z" fill="${k.color}" stroke="${ART_HEX[art] || "#4a3500"}" stroke-width="${ART_HEX[art] ? 2.4 : 1.4}" stroke-linejoin="round"/><path d="M5.5 8h13M12 1.5 9.5 8 12 22.5 14.5 8Z" fill="none" stroke="#a87b00" stroke-width="0.9" stroke-linejoin="round"/>`,
  }[k.shape];
  const y = k.shape === "triangle" ? 17 : 15.6;
  const sign = k.sign ? `<text x="12" y="${y}" text-anchor="middle" font-size="${k.sign.length > 1 ? 8.5 : 10}" font-weight="800" fill="#fff">${k.sign}</text>` : "";
  return `<svg class="mshape" width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${body}${sign}</svg>`;
}
const TEAM_HEX = { azul: SIDE_HEX_MAP(0), vermelho: SIDE_HEX_MAP(1), neutro: "#d9c27a" };
function SIDE_HEX_MAP(i) {
  return ["#3b8cff", "#ff4358"][i];
}

/** The marks everyone starts with (x, y from 0 to 1 over the picture), as placed by the page's maintainer. */
const DEFAULT_MARKS = [
  { id: "c1", type: "core", team: "azul", x: 0.081, y: 0.912 },
  { id: "c2", type: "core", team: "vermelho", x: 0.91, y: 0.083 },
  { id: "t1", type: "tita", team: "neutro", x: 0.51, y: 0.495 },
  { id: "a1", type: "artefato", team: "neutro", x: 0.3703, y: 0.7199, art: "orange" },
  { id: "a2", type: "artefato", team: "neutro", x: 0.7116, y: 0.8573, art: "purple" },
  { id: "a3", type: "artefato", team: "neutro", x: 0.8403, y: 0.7083, art: "green" },
  { id: "a4", type: "artefato", team: "neutro", x: 0.2951, y: 0.1486, art: "purple" },
  { id: "a5", type: "artefato", team: "neutro", x: 0.6407, y: 0.2397, art: "orange" },
  { id: "a6", type: "artefato", team: "neutro", x: 0.1633, y: 0.3182, art: "green" },
  { id: "h1", type: "cura", team: "neutro", x: 0.5892, y: 0.9084 },
  { id: "h2", type: "cura", team: "neutro", x: 0.0881, y: 0.4621 },
  { id: "h3", type: "cura", team: "neutro", x: 0.9206, y: 0.5507 },
  { id: "h4", type: "cura", team: "neutro", x: 0.4189, y: 0.0874 },
  { id: "r1", type: "torre", team: "vermelho", x: 0.9279, y: 0.44 },
  { id: "r2", type: "torre", team: "vermelho", x: 0.893, y: 0.304 },
  { id: "r3", type: "torre", team: "vermelho", x: 0.9383, y: 0.3047 },
  { id: "r4", type: "torre", team: "vermelho", x: 0.4236, y: 0.2343 },
  { id: "r5", type: "torre", team: "vermelho", x: 0.5448, y: 0.1254 },
  { id: "r6", type: "torre", team: "vermelho", x: 0.7163, y: 0.0724 },
  { id: "r7", type: "torre", team: "vermelho", x: 0.7197, y: 0.1111 },
  { id: "r8", type: "torre", team: "vermelho", x: 0.8331, y: 0.5445 },
  { id: "b1", type: "torre", team: "azul", x: 0.6059, y: 0.7719 },
  { id: "b2", type: "torre", team: "azul", x: 0.4467, y: 0.8848 },
  { id: "b3", type: "torre", team: "azul", x: 0.2919, y: 0.9269 },
  { id: "b4", type: "torre", team: "azul", x: 0.2939, y: 0.8833 },
  { id: "b5", type: "torre", team: "azul", x: 0.1144, y: 0.6847 },
  { id: "b6", type: "torre", team: "azul", x: 0.0717, y: 0.6865 },
  { id: "b7", type: "torre", team: "azul", x: 0.0748, y: 0.5587 },
  { id: "b8", type: "torre", team: "azul", x: 0.1969, y: 0.4568 },
  { id: "w1", type: "rito", team: "neutro", x: 0.6219, y: 0.6056 },
  { id: "w2", type: "rito", team: "neutro", x: 0.3799, y: 0.4014 },
  { id: "v1", type: "visao", team: "neutro", x: 0.544, y: 0.6424 },
  { id: "v2", type: "visao", team: "neutro", x: 0.4591, y: 0.353 },
  { id: "j1", type: "jumppad", team: "neutro", x: 0.5025, y: 0.7933 },
  { id: "j2", type: "jumppad", team: "neutro", x: 0.0381, y: 0.8615 },
  { id: "j3", type: "jumppad", team: "neutro", x: 0.1947, y: 0.9467 },
  { id: "j4", type: "jumppad", team: "neutro", x: 0.1969, y: 0.5036 },
  { id: "j5", type: "jumppad", team: "neutro", x: 0.5023, y: 0.1856 },
  { id: "j6", type: "jumppad", team: "neutro", x: 0.8109, y: 0.4879 },
  { id: "j7", type: "jumppad", team: "neutro", x: 0.8013, y: 0.0372 },
  { id: "j8", type: "jumppad", team: "neutro", x: 0.9806, y: 0.1501 },
  { id: "j9", type: "jumppad", team: "neutro", x: 0.7742, y: 0.6481 },
  { id: "j10", type: "jumppad", team: "neutro", x: 0.2214, y: 0.354 },
  { id: "p1", type: "portal", team: "neutro", x: 0.6869, y: 0.648 },
  { id: "p2", type: "portal", team: "neutro", x: 0.3293, y: 0.3505 },
];

// own = the person changed the marks: theirs are kept; otherwise the page's (which may get better) are shown
const M = { marks: [], own: false, edit: false, kind: "torre", team: "azul", sel: null, zoom: 1, hide: [] };
/** The same marks, whatever their ids (places compared to a thousandth of the map, after the 4 decimals the page keeps). */
const sameMarks = (a, b) => {
  const at = (v) => (+v.toFixed(4)).toFixed(3);
  const key = (l) => l.map((m) => [m.type, m.team, at(m.x), at(m.y), m.label || "", m.art || ""].join("|")).sort().join(";");
  return key(a) === key(b);
};
const defaults = () => cleanMarks(DEFAULT_MARKS);

function loadMap() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem("sv_map") || "null");
  } catch (e) {}
  const mine = cleanMarks(saved && saved.marks);
  // (marks saved before this flag existed count as the person's own when they differ from the page's)
  M.own = !!mine && (saved.own ?? true) && !sameMarks(mine, cleanMarks(DEFAULT_MARKS));
  M.marks = M.own ? mine : defaults();
  RT.own = cleanRoutes(saved && saved.routes);
  TR.own = ownTerrain(saved && saved.terrain);
  TR.up = cleanUp(saved && saved.up);
  TR.show = !(saved && saved.landOff);
  TZ.own = cleanZones(saved && saved.zones);
  TZ.show = !(saved && saved.zonesOff);
  if (saved && Array.isArray(saved.hide)) M.hide = saved.hide.filter((k) => KINDS_MAP[k]);
}
const saveMap = () => localStorage.setItem("sv_map", JSON.stringify(Object.assign({ hide: M.hide }, M.own ? { own: true, marks: M.marks } : {}, Object.keys(RT.own).length ? { routes: RT.own } : {}, TR.own ? { terrain: TR.own } : {}, Object.keys(TR.up).length ? { up: TR.up } : {}, TR.show ? {} : { landOff: true }, TZ.own ? { zones: TZ.own } : {}, TZ.show ? {} : { zonesOff: true })));
/** The marks were changed here: from now on they are the person's own. */
function changed() {
  M.own = true;
  stopWaves();
  saveMap();
}

/** A list of marks as this page keeps them, or null when it isn't one. */
function cleanMarks(list) {
  if (!Array.isArray(list)) return null;
  const out = [];
  for (const m of list.slice(0, 400)) {
    if (!m) continue;
    const type = m.type === "creeps" ? "rito" : m.type;
    if (!KINDS_MAP[type] || !isFinite(+m.x) || !isFinite(+m.y)) continue;
    const one = { id: String(m.id || "m" + out.length).slice(0, 14), type, team: TEAM_HEX[m.team] ? m.team : "neutro", x: clamp(+m.x, 0, 1), y: clamp(+m.y, 0, 1), label: String(m.label || "").slice(0, 40) };
    if (type === "artefato" && ARTS.includes(m.art)) one.art = m.art;
    out.push(one);
  }
  return out;
}
const newId = () => "m" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);

// ------------------------------------------------------------------ the map

function markHtml(m) {
  const k = KINDS_MAP[m.type];
  const t = X();
  const title = (m.label ? m.label + " · " : "") + t.types[m.type] + (m.team !== "neutro" ? ` (${t.teams[m.team]})` : "");
  return `<div class="mk${m.type === "artefato" ? " art" : ""}${M.sel === m.id ? " on" : ""}" role="button" tabindex="0" data-id="${m.id}" style="left:${m.x * 100}%;top:${m.y * 100}%;--k:${k.color};--tm:${TEAM_HEX[m.team]}" aria-label="${esc(title)}">${shapeSvg(m.type, m.team, 26, m.art)}</div>`;
}

function drawMarks() {
  $("mlayer").innerHTML = M.marks.filter((m) => !M.hide.includes(m.type)).map(markHtml).join("");
  $("min").classList.toggle("editing", M.edit);
  drawRoutes();
  drawLand();
  drawZones();
  drawPlan();
  drawWaves();
  drawRange();
}

function drawBar() {
  const t = X();
  // the switch to the strategy board (plan.js); editing the marks is for the marks' side only
  const edit = PL.on || RG.on ? "" : `<button class="small${M.edit ? " on" : ""}" data-m="edit" aria-pressed="${M.edit}">✎ ${M.edit ? t.editing : t.edit}</button>`;
  let html = `<div class="mrow">${modeSwitch()}</div>`;
  // what to show: one switch per kind of mark
  html += `<div class="mrow mkinds mshow"><span class="m">${t.show}:</span>${Object.keys(KINDS_MAP)
    .map((k) => `<button class="kbtn${M.hide.includes(k) ? "" : " on"}" data-m="hide" data-k="${k}" style="--c:${KINDS_MAP[k].color}" aria-pressed="${!M.hide.includes(k)}">${esc(t.types[k])}</button>`)
    .join("")}${terrainNow().length ? `<button class="kbtn${TR.show ? " on" : ""}" data-t2="show" style="--c:#e2e05a" aria-pressed="${TR.show}">${t.trTitle}</button>` : ""}${M.hide.includes("torre") || RG.on ? "" : `<button class="kbtn${TZ.show ? " on" : ""}" data-zshow style="--c:#e3e6ef" aria-pressed="${TZ.show}">${t.zShow}</button>`}<span class="sp"></span><span class="m">${put(t.count, { n: M.marks.length })}</span>${edit}</div>`;
  if (M.edit) {
    html += `<div class="mrow mkinds"><span class="m">${t.place}:</span>${Object.keys(KINDS_MAP)
      .map((k) => `<button class="kbtn${M.kind === k && !RT.lane && !TR.tool ? " on" : ""}" data-m="kind" data-k="${k}" style="--c:${KINDS_MAP[k].color}" aria-pressed="${M.kind === k && !RT.lane && !TR.tool}">${shapeSvg(k, "neutro", 18)}${esc(t.types[k])}</button>`)
      .join("")}</div>`;
    html += `<div class="mrow"><span class="m">${t.team}:</span><span class="seg">${Object.keys(TEAM_HEX)
      .map((k) => `<button class="${M.team === k ? "on" : ""}" data-m="team" data-k="${k}" style="color:${TEAM_HEX[k]}">${t.teams[k]}</button>`)
      .join("")}</span><span class="sp"></span><button class="small" data-m="copy">${t.copy}</button><button class="small" data-m="paste">${t.paste}</button><button class="small" data-m="reset">${t.reset}</button></div>`;
    html += routeBar() + landBar();
  }
  if (PL.on) html += drawPlanBar() + waveBar();
  if (RG.on) html += drawRangeBar();
  html += `<p class="hint">${PL.on ? (PL.tool === "route" ? t.hHint : t.planHint) : RG.on ? t.rangeHint : drawingLand() ? t.trHints[TR.tool] : drawingRoute() ? t.routeHint : M.edit ? t.placeHint : t.viewHint}</p>`;
  $("mbar").innerHTML = html;
  drawZoom();
  wireLandBar();
  if (PL.on) drawWaveInfo();
}

/** The buttons over the map: closer, farther, all of it, and the whole screen. */
function drawZoom() {
  const t = X();
  const full = $("mframe").classList.contains("full");
  const btn = (act, title, sign) => `<button data-m="${act}" title="${title}" aria-label="${title}">${sign}</button>`;
  const sign = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  $("mzoom").innerHTML =
    btn("full", full ? t.cancelFull : t.full, sign(full ? "M6 6l12 12M18 6 6 18" : "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5")) + btn("in", t.zoomIn, sign("M12 5v14M5 12h14")) + btn("out", t.zoomOut, sign("M5 12h14")) + btn("fit", t.fit, sign("M12 3l9 9-9 9-9-9z"));
}

/** The map over the whole screen, filling its height. */
function setFull(on) {
  $("mframe").classList.toggle("full", on);
  const box = $("mbox");
  setZoom(on ? Math.max(1, box.clientHeight / box.clientWidth) : 1);
  drawZoom();
}

/** The box beside the map: the selected mark, to read about (or change, while editing). */
function drawSide() {
  if (PL.on) return drawPlanSide();
  if (RG.on) return drawRangeSide();
  const t = X();
  const m = M.marks.find((x) => x.id === M.sel);
  if (!m) return void ($("mside").innerHTML = `<p class="m">${t.nothing}</p>`);
  const k = KINDS_MAP[m.type];
  let html = `<div class="mshead" style="--k:${k.color}">${shapeSvg(m.type, m.team, 38, m.art)}<div><b>${esc(m.label || t.types[m.type])}</b><span class="m">${esc(t.types[m.type])}${m.art ? " · " + t.artNames[m.art] : ""}${m.team !== "neutro" ? " · " + t.teams[m.team] : ""}</span></div></div>`;
  if (M.edit) {
    html += `<label class="mfield"><span>${t.kind}</span><select data-f="type">${Object.keys(KINDS_MAP).map((x) => `<option value="${x}"${x === m.type ? " selected" : ""}>${esc(t.types[x])}</option>`).join("")}</select></label>`;
    html += `<label class="mfield"><span>${t.team}</span><select data-f="team">${Object.keys(TEAM_HEX).map((x) => `<option value="${x}"${x === m.team ? " selected" : ""}>${t.teams[x]}</option>`).join("")}</select></label>`;
    if (m.type === "artefato") html += `<label class="mfield"><span>${t.whichArt}</span><select data-f="art"><option value="">${t.artUnknown}</option>${ARTS.map((a) => `<option value="${a}"${m.art === a ? " selected" : ""}>${t.artNames[a]}${CARD[a] ? " · " + esc(CARD[a].text[S.lang][0]) : ""}</option>`).join("")}</select></label>`;
    html += `<label class="mfield"><span>${t.name}</span><input data-f="label" maxlength="40" value="${esc(m.label)}"></label>`;
    if (m.type === "torre") html += zoneFields();
    html += `<button class="small danger" data-m="del">${t.remove}</button>`;
  } else {
    html += `<p>${esc(t.about[m.type])}</p><a class="small" href="#g-${m.type}">${t.seeGuide} ↓</a>`;
  }
  $("mside").innerHTML = html;
  wireZoneFields();
  $("mside").querySelectorAll("[data-f]").forEach(
    (el) =>
      (el.onchange = () => {
        const f = el.dataset.f;
        if (f === "art") {
          if (ARTS.includes(el.value)) m.art = el.value;
          else delete m.art;
        } else m[f] = f === "label" ? el.value.trim().slice(0, 40) : el.value;
        if (m.type !== "artefato") delete m.art;
        changed();
        drawMarks();
        drawSide();
      })
  );
}

function setZoom(z, cx, cy) {
  const box = $("mbox");
  const old = M.zoom;
  M.zoom = clamp(z, 1, 6);
  // keep the point under the pointer (or the middle) where it is
  const px = cx ?? box.clientWidth / 2,
    py = cy ?? box.clientHeight / 2;
  const fx = (box.scrollLeft + px) / old,
    fy = (box.scrollTop + py) / old;
  $("min").style.width = M.zoom * 100 + "%";
  box.classList.toggle("zoomed", M.zoom > 1);
  box.scrollLeft = fx * M.zoom - px;
  box.scrollTop = fy * M.zoom - py;
  placeMenu();
}

/** Where a pointer is over the picture, from 0 to 1. */
function spot(e) {
  const r = $("min").getBoundingClientRect();
  return [clamp((e.clientX - r.left) / r.width, 0, 1), clamp((e.clientY - r.top) / r.height, 0, 1)];
}

const MOVING = { on: false };
function wireMap() {
  const box = $("mbox");
  let drag = null;
  box.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    const mk = e.target.closest(".mk");
    drag = { x: e.clientX, y: e.clientY, sl: box.scrollLeft, st: box.scrollTop, mark: mk && M.edit ? M.marks.find((m) => m.id === mk.dataset.id) : null, id: mk ? mk.dataset.id : null, moved: false, touch: e.pointerType !== "mouse" };
    if (drag.mark || !drag.touch)
      try {
        box.setPointerCapture(e.pointerId);
      } catch (err) {}
  });
  box.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    MOVING.on = true;
    if (drag.mark) {
      [drag.mark.x, drag.mark.y] = spot(e);
      const el = $("mlayer").querySelector(`[data-id="${drag.mark.id}"]`);
      if (el) Object.assign(el.style, { left: drag.mark.x * 100 + "%", top: drag.mark.y * 100 + "%" });
    } else if (!drag.touch) {
      box.scrollLeft = drag.sl - dx;
      box.scrollTop = drag.st - dy;
    }
  });
  box.addEventListener("pointerup", (e) => {
    const d = drag;
    drag = null;
    setTimeout(() => (MOVING.on = false));
    if (!d) return;
    if (d.moved) {
      if (d.mark) changed();
      return;
    }
    if (d.id) {
      // (the marks stay where they are: the tap goes on to show the balloon)
      M.sel = M.sel === d.id && M.edit ? null : d.id;
      $("mlayer").querySelectorAll(".mk").forEach((el) => el.classList.toggle("on", el.dataset.id === M.sel));
      drawZones();
      if (PL.on) openMenu({ m: d.id });
      else if (d.touch && !M.edit) showTip(markTip(M.marks.find((m) => m.id === d.id)), e, true);
      return void drawSide();
    } else if (M.edit) {
      const [x, y] = spot(e);
      const m = { id: newId(), type: M.kind, team: CAUGHT.includes(M.kind) || M.kind === "tita" ? "neutro" : M.team, x, y, label: "" };
      M.marks.push(m);
      M.sel = m.id;
      changed();
      drawBar();
    } else M.sel = null;
    drawMarks();
    drawSide();
  });
  box.addEventListener("pointercancel", () => (drag = null));
  // two fingers: closer or farther, around the point between them
  let pinch = null;
  const two = (e) => {
    const r = box.getBoundingClientRect();
    const [a, b] = e.touches;
    return { d: Math.max(Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), 1), x: (a.clientX + b.clientX) / 2 - r.left, y: (a.clientY + b.clientY) / 2 - r.top };
  };
  box.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 2) return void (pinch = null);
      // (a finger already dragging a mark or drawing keeps doing that)
      if (e.target.closest(".tok, .mk, .rpin") && M.edit) return;
      e.preventDefault();
      drag = null;
      pinch = { ...two(e), z: M.zoom };
    },
    { passive: false }
  );
  box.addEventListener(
    "touchmove",
    (e) => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const now = two(e);
      box.scrollLeft -= now.x - pinch.x;
      box.scrollTop -= now.y - pinch.y;
      pinch.x = now.x;
      pinch.y = now.y;
      setZoom((pinch.z * now.d) / pinch.d, now.x, now.y);
    },
    { passive: false }
  );
  box.addEventListener("touchend", () => (pinch = null));
  box.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const r = box.getBoundingClientRect();
      setZoom(M.zoom * Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false }
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("mframe").classList.contains("full") && !$("picker").open) return setFull(false);
    if (!M.edit || !M.sel || (e.key !== "Delete" && e.key !== "Backspace") || e.target.closest("input, select, textarea")) return;
    removeSel();
  });
}

function removeSel() {
  M.marks = M.marks.filter((m) => m.id !== M.sel);
  M.sel = null;
  changed();
  drawAll();
}

function pasteMarks() {
  const t = X();
  const dlg = $("picker");
  dlg.innerHTML = `<div class="phead"><span class="dt">${t.paste}</span><span class="sp"></span><button class="small xbtn" id="pclose" aria-label="×">✕</button></div><div class="plist"><p class="hint">${t.pasteHint}</p><textarea id="mpaste" rows="8" class="mpaste"></textarea><p class="warn" id="mbad" hidden>${t.pasteBad}</p><div class="mrow"><span class="sp"></span><button class="small" id="mno">${t.cancel}</button><button class="btn go" id="mok">${t.apply}</button></div></div>`;
  dlg.showModal();
  $("pclose").onclick = $("mno").onclick = () => dlg.close();
  $("mok").onclick = () => {
    let list = null,
      routes = {},
      land = null;
    try {
      const v = JSON.parse($("mpaste").value);
      list = cleanMarks(Array.isArray(v) ? v : v && v.marks);
      routes = cleanRoutes(v && v.routes);
      land = cleanTerrain(v && v.terrain);
      if (land && v.up) TR.up = cleanUp(v.up);
    } catch (e) {}
    const drawn = Object.keys(routes).length > 0;
    if (!drawn && !land && (!list || !list.length)) return void ($("mbad").hidden = false);
    if (land) changeLand(() => (TR.own = land));
    if (drawn) changeRoutes(() => (RT.own = routes));
    if (list && list.length) {
      M.marks = list;
      M.sel = null;
      changed();
    }
    dlg.close();
    drawAll();
  };
}

const MACTS = {
  edit: () => {
    M.edit = !M.edit;
    drawAll();
  },
  in: () => setZoom(M.zoom * 1.4),
  out: () => setZoom(M.zoom / 1.4),
  fit: () => setZoom(1),
  full: () => setFull(!$("mframe").classList.contains("full")),
  hide: (d) => {
    M.hide = M.hide.includes(d.k) ? M.hide.filter((x) => x !== d.k) : M.hide.concat(d.k);
    saveMap();
    drawBar();
    drawMarks();
  },
  kind: (d) => {
    M.kind = d.k;
    RT.lane = TR.tool = TR.sel = TR.draft = null;
    drawBar();
    drawRoutes();
    drawLand();
  },
  team: (d) => {
    M.team = d.k;
    drawBar();
  },
  del: removeSel,
  copy: () => {
    const text = JSON.stringify({ marks: M.marks.map((m) => ({ type: m.type, team: m.team, x: +m.x.toFixed(4), y: +m.y.toFixed(4), label: m.label || undefined, art: m.art })) });
    const done = () => (typeof toast === "function" ? toast(X().copied) : alert(X().copied));
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => prompt(X().copy, text));
    else prompt(X().copy, text);
  },
  paste: pasteMarks,
  reset: () => {
    if (!confirm(X().resetAsk)) return;
    stopWaves();
    M.marks = defaults();
    M.own = false;
    M.sel = null;
    saveMap();
    drawAll();
  },
};

// ------------------------------------------------------------------ the guide

/** One thing of the map in the guide: picture, what it does, its numbers. */
function entryHtml(key) {
  const t = X();
  const k = KINDS_MAP[key];
  const { img, nums, extra } = infoOf(key);
  let html = `<article class="gent" id="g-${key}" style="--k:${k.color}">${img ? `<div class="gimg"><img src="${img}" alt="" loading="lazy"></div>` : ""}<div class="gbody"><h3 class="gname">${shapeSvg(key, "neutro", 22)}${esc(t.types[key])}</h3><p>${esc(t.about[key])}</p>`;
  html += numsHtml(nums);
  return html + (extra || "") + "</div></article>";
}
const numsHtml = (nums) => (nums && nums.length ? `<ul class="dfx">${nums.map(([a, b, unsure]) => `<li><span>${esc(a)}</span><b>${esc(b)}${unsure ? ` <small class="warn">(${X().toConfirm})</small>` : ""}</b></li>`).join("")}</ul>` : "");

/** The balloon of a mark on the map: the same picture, words and numbers as its entry in the guide. */
function markTip(m) {
  const t = X();
  const k = KINDS_MAP[m.type];
  let { img, nums, extra } = infoOf(m.type);
  const who = m.team !== "neutro" ? ` · ${t.teams[m.team]}` : "";
  // a known artifact: its own bonus instead of the three
  const c = m.art && CARD[m.art];
  if (c) extra = `<ul class="dfx">${artLine(c)}</ul>`;
  const head = c && c.icon ? `<img class="mticon" src="${c.icon}" alt="">` : img ? `<img class="mtimg" src="${img}" alt="">` : "";
  return `<div class="mtip" style="--k:${k.color}">${head}<b>${esc(m.label || (c ? `${t.types[m.type]} ${t.artNames[m.art].toLowerCase()}` : t.types[m.type]))}</b><br><span class="m">${esc(t.types[m.type])}${who}</span><p>${esc(t.about[m.type])}</p>${numsHtml(nums)}${extra || ""}</div>`;
}

/** One artifact's bonus: its picture, its colour and what each level gives. */
const artLine = (c) => `<li><span class="gart">${c.icon ? `<img src="${c.icon}" alt="">` : ""}${esc(X().artNames[c.key] || nm(c.name))}</span><b>${esc(c.text[S.lang][0])}</b></li>`;

/** What the guide and the balloons say of each kind: picture, numbers and anything more. */
function infoOf(key) {
  const t = X();
  const tower = D.heroes.find((h) => h.structure === "tower");
  const core = D.heroes.find((h) => h.structure === "core");
  const shot = tower && tower.rows[0] ? tower.values[tower.rows[0].value].base[0] : 2400;
  const every = tower && tower.rows[0] ? tower.rows[0].every[0] : 1.5;
  const siege = [t.siege, t.siegeTxt];
  // what grows with the match: from its first minute to the last one it grows in
  const grows = (key, label) => [label, put(t.byMinute, { a: fmtInt(HERO[key].health[0]), b: fmtInt(HERO[key].health[32]) })];
  // the three artifacts: their cards, with what each level gives
  const arts = ARTS
    .map((k) => CARD[k])
    .filter(Boolean)
    .map(artLine)
    .join("");
  const info = {
    core: { img: "img/guide/core.jpg", nums: [[t.health, fmtInt(core ? core.health[0] : 90000)], siege] },
    torre: { img: "img/guide/torre.jpg", nums: [[t.health, fmtInt(tower ? tower.health[0] : 72000)], [t.damage, fmtInt(shot)], [t.rate, put(t.each, { n: fmtNum(every, 1) })], siege] },
    tita: { img: "img/guide/titan.png", nums: [grows("titan", t.healthWild), grows("titan-team", t.healthTeam), siege] },
    visao: { img: "img/guide/obelisco.jpg" },
    artefato: { img: null, extra: (arts ? `<h3>${t.artifacts}</h3><ul class="dfx">${arts}</ul>` : "") + `<div class="gnpc"><img src="img/guide/woodcreep.png" alt="" loading="lazy"><img src="img/guide/stonecreep.png" alt="" loading="lazy"></div>` },
    portal: { img: "img/guide/portal.jpg" },
    rito: { img: null },
    cura: { img: "img/guide/cura.jpg" },
    jumppad: { img: "img/guide/jumppad.jpg" },
  };
  const i = info[key] || {};
  return Object.assign({}, i, { nums: (i.nums || []).concat(t.facts[key] || []) });
}

/** What the map has no mark for: the lane creeps, and the rules of the match. */
function moreOf(key) {
  const [name, about, nums] = X().more[key];
  const c = HERO["creep-lane"];
  const pool = (m) => fmtInt(c.health[m] + c.shield[m]);
  const of = { h0: pool(0), h1: pool(c.health.length - 1), d0: fmtInt(c.values[0].base[0]), d1: fmtInt(c.values[0].base[c.health.length - 1]) };
  return { name, about, nums: nums.map(([a, b]) => [a, put(b, of)]) };
}
function moreHtml(key) {
  const { name, about, nums } = moreOf(key);
  const img = key === "creeps" ? `<div class="gnpc"><img src="img/creep-lane.png" alt="" loading="lazy"></div>` : "";
  return `<article class="gent" id="g-${key}" style="--k:#9aa3b8"><div class="gbody"><h3 class="gname">${esc(name)}</h3><p>${esc(about)}</p>${numsHtml(nums)}${img}</div></article>`;
}

function drawGuide() {
  const t = X();
  $("guide").innerHTML = `<h2>${t.guide}</h2><p class="hint">${t.guideLead}</p><div class="gents">${Object.keys(KINDS_MAP).map(entryHtml).join("")}${Object.keys(t.more).map(moreHtml).join("")}</div>`;
  // phones: the names first, and what is said about each one when it is touched
  $("guide").querySelectorAll(".gname").forEach((h) => {
    if (!PHONE.matches) return;
    h.setAttribute("role", "button");
    h.tabIndex = 0;
    h.setAttribute("aria-expanded", "false");
    h.onclick = () => h.setAttribute("aria-expanded", h.closest(".gent").classList.toggle("open"));
    h.onkeydown = (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      h.onclick();
    };
  });
}
PHONE.addEventListener("change", drawGuide);
// a link to something in the guide opens it
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#g-"]');
  const to = a && document.getElementById(a.getAttribute("href").slice(1));
  if (!to) return;
  to.classList.add("open");
  const h = to.querySelector(".gname");
  if (PHONE.matches) h.setAttribute("aria-expanded", "true");
});

function drawAll() {
  drawBar();
  drawMarks();
  drawSide();
  drawGuide();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-m]");
  if (b && MACTS[b.dataset.m]) MACTS[b.dataset.m](b.dataset);
});
loadMap();
wireMap();
// the balloon over a mark (with the mouse; a tap shows it at the bottom of the screen), not while dragging
startWiki("map", drawAll, (e) => {
  const el = e.target.closest && e.target.closest(".mk");
  const m = el && !MOVING.on && !HR.menu && M.marks.find((x) => x.id === el.dataset.id);
  return m ? markTip(m) : null;
});
