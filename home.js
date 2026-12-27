// The first page: what the site answers, and the way to each tool.
"use strict";

Object.assign(WTEXT.pt, {
  homeTitle: "StarVault — Calculadora de fã",
  homeFooter: "Página de fã, não oficial. STARVAULT, sua arte e seu logotipo pertencem à Theia Games. Os valores são aproximados.",
  homeHead: "Conheça cada luta antes dela",
  homeLead: "Dano, duelos, cartas, times e mapa do STARVAULT em um só lugar. Escolha o que você quer saber.",
  homeAsk: "O que você quer saber?",
  homeCards: [
    ["duel", "Quem ganha no 1 contra 1?", "Escolha dois heróis e assista à luta. Mude cartas e níveis para virar o resultado.", "Abrir o Duelo"],
    ["heroes", "Como deixar meu herói mais forte?", "Vida, dano e habilidades em cada nível, com as cartas e maestrias que você montar.", "Abrir Heróis"],
    ["matrix", "Quantos golpes para derrubar?", "Cada ataque contra cada herói: quantos acertos ou quantos segundos.", "Abrir a Matriz"],
    ["cards", "O que esta carta faz?", "Todas as cartas com preço e o efeito exato de cada cópia.", "Abrir Cartas"],
    ["teams", "Meu time está equilibrado?", "Monte cinco contra cinco e veja o que falta e quem leva vantagem.", "Abrir Times"],
    ["map", "O que existe no mapa?", "Torres, artefatos e rotas. Desenhe uma jogada e simule a partida.", "Abrir o Mapa"],
  ],
  homeHero: "Comece pelo seu herói",
  homeRank: "Quem está mais forte no duelo?",
  homeRankText: "Os cinco que mais vencem duelos 1v1 simulados no nível 15. Veja a tier list inteira e quem escolher contra cada herói.",
  homeRankGo: "Abrir o Ranking",
  homeAi: "Prefere perguntar a uma IA?",
  homeAiText: "O Claude e outros assistentes podem usar estas ferramentas e responder em português.",
  homeAiGo: "Ver como instalar",
});
Object.assign(WTEXT.en, {
  homeTitle: "StarVault — Fan calculator",
  homeFooter: "Unofficial fan page. STARVAULT, its art and its logo belong to Theia Games. Values are approximate.",
  homeHead: "Know every fight before it starts",
  homeLead: "STARVAULT damage, duels, cards, teams and map in one place. Pick what you want to know.",
  homeAsk: "What do you want to know?",
  homeCards: [
    ["duel", "Who wins the 1v1?", "Pick two heroes and watch the fight. Change cards and levels to turn the result.", "Open the Duel"],
    ["heroes", "How do I make my hero stronger?", "Health, damage and abilities at every level, with the cards and masteries you build.", "Open Heroes"],
    ["matrix", "How many hits to bring them down?", "Every attack against every hero: how many hits or how many seconds.", "Open the Matrix"],
    ["cards", "What does this card do?", "Every card with its price and the exact effect of each copy.", "Open Cards"],
    ["teams", "Is my team balanced?", "Build five against five and see what is missing and who has the edge.", "Open Teams"],
    ["map", "What is on the map?", "Towers, artifacts and lanes. Draw a play and simulate the match.", "Open the Map"],
  ],
  homeHero: "Start with your hero",
  homeRank: "Who is strongest in the duel?",
  homeRankText: "The five that win the most simulated 1v1 duels at level 15. See the whole tier list and who to pick against each hero.",
  homeRankGo: "Open the Ranking",
  homeAi: "Would you rather ask an AI?",
  homeAiText: "Claude and other assistants can use these tools and answer you.",
  homeAiGo: "See how to install",
});

const ASK_HEX = { duel: "#ff4358", heroes: "#a06bff", matrix: "#ff9a3c", cards: "#ffc53d", teams: "#3b8cff", map: "#4be04b" };
/** The same drawing the page has in the bar. */
const iconOf = (page) => document.querySelector(`.nav a[href="${page}.html"] svg`).outerHTML;

/** The five that win the most duels at level 15 (the middle of the match), from builds.js. */
function homeRank(t) {
  const B = window.SV_BUILDS;
  const at = B && B.moments ? B.moments.findIndex((m) => m[0] === 15) : -1;
  if (at < 0) return "";
  const top = HEROES.filter((h) => B.heroes[h.key] && B.heroes[h.key].power).sort((a, b) => B.heroes[b.key].power[at] - B.heroes[a.key].power[at]).slice(0, 5);
  return `<section class="panel homeai homerank"><div><h2>${t.homeRank}</h2><p>${t.homeRankText}</p><div class="hrtop">${top.map((h, i) => `<a href="ranking.html#vs=${h.key}@15"><b>${i + 1}</b>${tile(h)}<span>${esc(nm(h.name))}</span><em>${Math.round(B.heroes[h.key].power[at] * 100)}%</em></a>`).join("")}</div></div><a class="btn go" href="ranking.html">${t.homeRankGo}</a></section>`;
}

function drawHome() {
  const t = X();
  $("page").innerHTML = `<section class="hero"><h1>${t.homeHead}</h1><p>${t.homeLead}</p></section>
  <section><h2>${t.homeAsk}</h2><div class="slots6">${t.homeCards.map(([page, ask, what, go]) => `<a class="slot" href="${page}.html" style="--c:${ASK_HEX[page]}">${iconOf(page)}<b>${ask}</b><span>${what}</span><em>${go}</em></a>`).join("")}</div></section>
  <section><h2>${t.homeHero}</h2><div class="faces">${HEROES.map((h) => `<a href="heroes.html#${h.key}" style="--c:${D.types[W.heroes[h.key].type].color}"><img src="${h.portrait}" alt="" width="150" height="150" loading="lazy"><span>${esc(nm(h.name))}</span></a>`).join("")}</div></section>
  ${homeRank(t)}
  <section class="panel homeai"><div><h2>${t.homeAi}</h2><p>${t.homeAiText}</p></div><a class="btn" href="mcp.html">${t.homeAiGo}</a></section>`;
}
startWiki("home", drawHome);
