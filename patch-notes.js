// The game's patch notes, newest first, as the page "Updates" shows them. `version` is the date of the numbers on
// this site that already have the patch, so the notes lead to the comparison.
window.SV_NOTES = [
  {
    date: "2026-12-31",
    version: "2026-12-31",
    fix: true,
    title: { en: "HBV correction", pt: "Correção do HBV" },
    sections: [
      {
        kind: "balance",
        title: { en: "What was fixed on this site", pt: "O que foi corrigido neste site" },
        groups: [
          {
            hero: "hbv",
            items: [
              {
                en: "The site counted 30% more resistance against Arcane damage, which the HBV does not have in the game. It now counts only the 20% damage resistance of tanks, like the game.",
                pt: "O site contava 30% a mais de resistência contra dano Arcano, que o HBV não tem no jogo. Agora conta só os 20% de resistência a dano dos tanques, como no jogo.",
                up: false,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    date: "2026-12-23",
    version: "2026-12-23",
    title: { en: "Season 5", pt: "Temporada 5" },
    sections: [
      {
        kind: "content",
        title: { en: "New content", pt: "Novidades" },
        items: [
          { en: "Season 5 begins!", pt: "Começa a Temporada 5!", big: true },
          { en: "New Battle Pass.", pt: "Novo Passe de Batalha." },
          { en: "Christmas Chests: a chance to unlock any Epic skin.", pt: "Baús de Natal: chance de liberar qualquer skin Épica." },
          { en: "The Hub now has daytime lighting.", pt: "O Hub agora tem iluminação de dia." },
          { en: "Holiday decorations in the Hub and on the main map.", pt: "Decorações de fim de ano no Hub e no mapa principal." },
        ],
      },
      {
        kind: "balance",
        title: { en: "Balance", pt: "Balanceamento" },
        groups: [
          {
            hero: "apex-9",
            items: [
              { en: "Movement speed increased from 900 to 1000.", pt: "Velocidade de movimento aumentou de 900 para 1000.", up: true },
              { en: "Minigun base damage increased by 5%.", pt: "Dano base da minigun aumentou 5%.", up: true },
            ],
          },
          {
            hero: "daniel-slater",
            items: [
              { en: "Base attack damage increased by 5%.", pt: "Dano base do ataque aumentou 5%.", up: true },
              { en: "Flash Module: radius increased by 2 m.", pt: "Módulo de Flash: raio aumentou 2 m.", up: true },
            ],
          },
          {
            hero: "dr-j-stern",
            items: [
              { en: "Shotgun Stun: stun duration reduced from 1.5 s to 1.2 s.", pt: "Atordoamento da espingarda: duração caiu de 1,5 s para 1,2 s.", up: false },
              { en: "Health reduced from 7800 to 7300.", pt: "Vida caiu de 7800 para 7300.", up: false },
            ],
          },
          {
            hero: "marte",
            items: [{ en: "Shield Push: cooldown increased from 10 s to 12 s.", pt: "Impulso de escudo: recarga aumentou de 10 s para 12 s.", up: false }],
          },
        ],
      },
      {
        kind: "shop",
        title: { en: "Module shop", pt: "Loja de módulos" },
        groups: [
          { card: "necromancy", items: [{ en: "Cost reduced from 3000 to 2000.", pt: "Preço caiu de 3000 para 2000.", up: true }] },
          { card: "last-stand", items: [{ en: "Cost increased from 1500 to 2500.", pt: "Preço subiu de 1500 para 2500.", up: false }] },
          { card: "berserk", items: [{ en: "Cost increased from 1500 to 2000.", pt: "Preço subiu de 1500 para 2000.", up: false }] },
          { card: "jump-boost", items: [{ en: "Cooldown reduced from 60 s to 30 s.", pt: "Recarga caiu de 60 s para 30 s.", up: true }] },
        ],
      },
    ],
  },
];
