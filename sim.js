// StarVault — Duelo: dois personagens lutando no relógio, sem dependências.
// Usa os números da matriz (data.js + app.js: vida, escudo, ataques, cartas, valores alterados pelo usuário) e o que
// cada habilidade, maestria e carta ativa faz no tempo (duel-data.js). Cada golpe passa pela mesma conta da matriz.
"use strict";

const K = window.SV_KITS;
const EPS = 1e-6;
const HERO = Object.fromEntries(D.heroes.map((h) => [h.key, h]));
const SIDE_HEX = ["#3b8cff", "#ff4358"];
const STATE_HEX = {
  stun: "#f3c55f",
  freeze: "#8cdcff",
  disarm: "#ff8c3c",
  mute: "#be6eff",
  root: "#c08a5a",
  slow: "#7f93bd",
  haste: "#50dc8c",
  invincible: "#ffffff",
  controlImmune: "#3cd2be",
  invisible: "#98a1bf",
  noHeal: "#d0506a",
  deathProof: "#96ffaa",
  weak: "#c98a8a",
  blind: "#e8e0a0",
};

const DTEXT = {
  pt: {
    brand: "Duelo",
    tabFight: "Luta",
    tabSet: "Ajustes",
    tabMore: "Detalhes",
    title: "StarVault — Duelo",
    lead: "Dois personagens lutando no relógio. Diga o quanto cada um acerta, como usa o ataque primário e quando usa cada habilidade; a página simula centenas de lutas e mostra quem costuma vencer.",
    navMatrix: "Matriz",
    navDuel: "Duelo",
    navHeroes: "Heróis",
    navCards: "Cartas",
    navTeams: "Times",
    navMap: "Mapa",
    fighter: ["Lutador A", "Lutador B"],
    change: "trocar",
    pickHero: "Escolha o personagem",
    close: "fechar",
    search: "buscar carta…",
    level: "Nível",
    skill: "Nível das habilidades",
    hp0: "Vida + escudo no início",
    cards: "Cartas",
    addCard: "+ carta",
    noCards: "sem cartas",
    primary: "Ataque primário",
    every: "um golpe a cada {x} s",
    least: "no mínimo {x} s entre golpes (o ritmo real segue o gesto)",
    burst: "{n} prontos, um a cada {g} s; depois, um a cada {x} s",
    energy: "energia para ~{s} s de tiro seguido; depois atira no ritmo em que ela volta",
    plan: "Estratégia",
    planHint: "Cada card é uma habilidade: ela sai quando a recarga deixa e as condições valem. Se duas puderem sair juntas, vai a que está mais acima.",
    resetPlan: "estratégia padrão",
    aim: "Chance de acertar",
    aimHint: "O estado do alvo muda essa chance: lento, parado, veloz… (veja “Regras de acerto” em Luta).",
    aimP: "Ataque primário",
    aimA: "Habilidades",
    mixHint: "Quanto do tempo atacando vai para cada forma",
    reach: "usar até",
    reachAny: "∞",
    outOfReach: "não alcança a {d} m",
    noForm: "Nenhuma forma do ataque primário alcança a {d} m: este lutador não ataca.",
    pellets: "a {d} m, ~{p}% dos projéteis acertam (estimativa)",
    proc: "Disparar sempre que o atordoamento estiver pronto (a cada {s} s), mesmo com 0% do tempo",
    procNeeds: "Com a maestria “{m}” (nível 15), atordoa a cada {s} s",
    when: "quando",
    then: "usar",
    and: "e",
    or: "ou",
    ready: "assim que estiver pronta",
    addCond: "+ condição",
    addAnd: "+ e",
    addOr: "+ ou",
    removeCond: "tirar condição",
    condTitle: "Usar {l} quando…",
    condHint: "Escolha uma; os valores podem ser mudados depois, no próprio card.",
    cats: { foe: "Sobre o rival", me: "Sobre este lutador", fight: "Sobre a luta" },
    never: "o rival não usa nada assim nesta luta",
    neverMe: "este lutador não usa isso nesta luta",
    stay: "O rival fica na área por",
    stayOf: "s, de {n} s",
    stayHint: "Atordoado ou imobilizado, ele não sai: esse tempo não é descontado.",
    throwAt: "Jogar",
    throwMe: "aos próprios pés (proteger)",
    throwFoe: "no rival (deixar lento)",
    guardHint: "Espera a hora certa: protege por {s} s quando a habilidade do rival chega.",
    cond: {
      foeUses: "rival usou {a} há até {s} s",
      foeCd: "{a} do rival em recarga",
      foeHas: "rival {not} {st}",
      foeHp: "vida do rival {op} {v} %",
      meHp: "minha vida {op} {v} %",
      meHas: "eu {not} {st}",
      meUsed: "usei {a} há até {s} s",
      time: "luta {op} {v} s",
      dist: "distância {op} {v} m",
    },
    ops: { hp: ["abaixo de", "acima de"], time: ["antes de", "depois de"], dist: ["até", "a partir de"] },
    isFoe: ["está", "não está"],
    isMe: ["estou", "não estou"],
    any: "qualquer habilidade",
    control: "algo que atordoa, silencia ou prende",
    sts: { cantAct: "atordoado ou congelado", still: "sem poder sair do lugar", slow: "lento", mute: "silenciado", root: "imobilizado", haste: "veloz", poison: "envenenado", weak: "com ataque reduzido", blind: "cego", invincible: "invencível", controlImmune: "imune a controle", invisible: "invisível" },
    rulesT: "Regras de acerto e reação",
    rulesHint: "Números escolhidos para esta simulação, não do jogo. Mude como achar mais real.",
    rSlow: "Alvo lento: acerto +",
    rStill: "Alvo atordoado, congelado ou imobilizado: acerto mínimo",
    rHaste: "Alvo veloz: acerto −",
    rSmall: "Alvo sem bolha de escudo (Mars, Niederhorn): acerto − (Nitro, bolha menor: 60% disso; habilidades: metade)",
    nLess: "{h} tem a bolha de escudo menor e passa boa parte da luta no ar: é mais difícil de acertar (estimativa). Golpes de perto e explosões grandes não mudam.",
    nArmed: "{h} anda {p}% mais devagar com a arma em mãos (estimativa). Com o rival fora do alcance dela, anda na velocidade normal.",
    eAway: "{l}: vai {d} m para longe",
    eDragged: "{l}: puxa o rival até {d} m",
    eNoDrag: "{l}: não é arrastado",
    eSelf: "{l}: −{d} em quem usou (resta {r})",
    eFenced: "{l}: fecha o caminho atrás do rival",
    eShelter: "{l}: protege dos tiros",
    eLeft: "{l}: no chão, ativa em {s} s",
    eStepped: "{l}: o rival entrou na área",
    eLoads: "recarrega ({n} tiros)",
    eRuns: "voo rápido",
    rocketJump: "salto com foguete",
    bigStep: "teleporte",
    cFlee: "afasta-se até {v} m",
    cPulls: "puxa o rival ou se puxa até {v} m",
    cFence: "muro com {v} de vida",
    cTurret: "torre com {v} de vida e escudo na frente",
    cShots: "{n} usos na barra",
    cLoads: "recarrega {n} tiros, {s} s cada",
    cLoadsAll: "recarrega os {n} tiros em {s} s",
    nHero: {"apex-9": "atirando com as duas miniguns quase não sai do lugar (10% da velocidade). Para andar, atira com um braço só: metade da velocidade e metade dos tiros. Ganchos não o puxam.", "artheya": "a flecha com gancho puxa o rival até 4 m dela, ou a puxa para longe de quem luta de perto. Nemesis, HBV e ApeX-9 levam o dano, mas não são puxados.", "caleo": "luta pulando, o que atrapalha a mira do rival. Com a maestria Inverter, muda de direção no ar (pulos e distâncias estimados).", "cel-george-smith": "a torre só atira com Smith nela, na metade da frente, e tem um escudo que segura tiros. Ela perde vida sozinha até acabar o tempo, mais rápido se for atingida. Um atordoamento durante a montagem não gasta a habilidade.", "daniel-slater": "começa com a arma vazia e recarrega a cada 4 tiros, 0,45 s por munição. Pode atirar com uma munição só: com a IA jogando bem, ele não espera encher, a não ser pelo empurrão da maestria. Fica parado para chamar o ataque orbital, que também o fere se estiver na área.", "dr-j-stern": "6 tiros na arma, 0,35 s por munição (estimativa). A granada explode por cima de barreiras, e o relâmpago globular fere a barreira e segue em frente. A armadilha temporal serve para ganhar distância.", "hbv": "a onda do salto passa pelo escudo da Jones. Os mísseis teleguiados voam a 18 m/s (estimativa).", "kali": "as duas mãos lançam juntas, e as bolas de fogo se curvam um pouco para quem passa a até 3 m delas. Ganha 5 pontos de acerto por isso (estimativa).", "marte": "só arremessa outro machado quando o anterior acerta alguém, bate na parede ou voa 80 m.", "niederhorn": "atacar acaba com a invisibilidade.", "nitro": "pula e usa o jetpack para ficar no ar. Salta com o próprio foguete para fugir de quem chega perto, e sofre parte do dano. Não ataca durante a invencibilidade.", "nemesis": "a parede de cristal fecha a saída de quem está na Zona de medo, ou segura os tiros do rival. Ninguém passa por ela.", "r3-prometheus": "um atordoamento enquanto prepara a Explosão de Estase não gasta a habilidade.", "rsd": "de tempos em tempos entra no voo rápido: só para a frente, com o dobro da velocidade e o dobro de tiros. O Fogo do Inferno só sai nesse voo, na direção dele. A mina espera enterrada até alguém chegar a 8 m.", "vael-um": "o Núcleo de Explosão fica no chão e é detonado quando o rival está na área, ou sozinho em 3 s. Como colosso, só ataca de perto (6 m, estimativa) e usa o teleporte para chegar.", "zara-lex": "quem joga bem evita o confronto e esquiva mais enquanto a cura recarrega."},
    mOwn: {"apex-9": {"1-1": "não conta: os saltos dele não entram na luta"}, "artheya": {"1-1": "puxa-se até 60 m para fugir, em vez de 40"}, "caleo": {"0-1": "muda de direção no ar a cada pulo: mais difícil de acertar"}, "cel-george-smith": {"1-1": "a torre aguenta mais 5.000 de dano"}, "daniel-slater": {"0-0": "o 1º tiro de cada carga completa empurra o rival 5 m (estimativa)", "0-1": "o tiro atravessa a barreira e acerta atrás dela com 50% do dano", "1-0": "recarrega os 4 tiros de uma vez: 0,45 s em vez de 1,8 s", "1-1": "anda 50% mais rápido com o rifle nas mãos"}, "dr-j-stern": {"0-0": "=A armadilha temporal fica pronta em 2 s, em vez de 4 s"}, "nitro": {"0-0": "o salto com foguete tira 15% do dano dele, em vez de 30%", "0-1": "pula 30% mais alto", "1-1": "fica no ar pelo dobro do tempo", "2-0": "=Estilingue: 5 usos na barra, em vez de 3"}, "rsd": {"0-1": "a mina espera pelo dobro do tempo", "2-0": "a faixa de fogo fica 30% maior", "2-1": "a mina se enterra em 1 s, em vez de 2 s"}, "ten-c-jones": {"0-0": "barreira 25% mais larga, e só assim ela segura os tiros da torre"}, "vael-um": {"0-0": "área 30% maior: mais difícil de escapar (com a IA jogando)"}},
    nSmall: "{h} não tem a bolha de escudo em volta do corpo: é um alvo menor, mais difícil de acertar (tamanho estimado). Não muda golpes de perto, escopeta nem explosões grandes.",
    rBlind: "Atacante cego: acerto −",
    rReact: "Tempo de reação a uma habilidade do rival",
    rBack: "Velocidade ao recuar, da normal",
    ptsU: "pontos",
    earlier: "usar antes",
    later: "usar depois",
    useIt: "usar no duelo",
    card: "carta",
    cooldown: "recarga {x} s",
    barFills: "a barra vazia enche em {x} s",
    barFrom: "Usar a partir de",
    barFromOf: "% da barra",
    barHint: "Com a barra vazia, espera ela voltar até aqui. Menos: rajadas curtas e seguidas; 100: só com a barra cheia.",
    cast: "leva {x} s para sair",
    once: "sem recarga: usada uma vez",
    weak: "valores estimados",
    nothing: "sem efeito num duelo",
    whenReady: "assim que pronta",
    below: "com vida abaixo de",
    masteries: "Maestrias (uma de cada par)",
    mastLevel: "Nível {n}",
    opensAt: "abre quando o personagem chega ao nível {n}",
    pickOne: "escolha uma das duas (clique de novo para tirar)",
    fight: "Luta",
    distance: "Distância inicial",
    move: "Movimento",
    moves: { auto: "automático", in: "aproximar", keep: "manter distância", stay: "ficar parado" },
    moveAt: { in: "chegar até", keep: "ficar a", auto: "distância" },
    moveSays: { in: "Vai para cima até ficar a {d} m e segue o rival se ele recuar.", keep: "Luta a {d} m: chega mais perto se estiver longe e recua se o rival se aproximar.", stay: "Não sai do lugar." },
    moveSpeed: "Corre a {v} m/s.",
    moveMax: "Quem persegue pode não alcançar um rival mais rápido.",
    pick: "Qual forma usar",
    picks: { best: "a melhor para a distância", mix: "dividir o tempo" },
    pickHint: "Usa a que causa mais dano por segundo na distância do momento, dentro dos limites abaixo.",
    from: "de",
    upTo: "até",
    idle: "{name} não ataca nenhuma vez: a luta acontece a {d} m e nada do que usa alcança essa distância.",
    mSpeed: "velocidade +{p}%",
    mReach: "alcança {v} m",
    mSlow: "deixa o alvo {p}% mais lento",
    mHaste: "velocidade +{p}%",
    idleLate: "{name} cai antes de conseguir atacar.",
    idleFix: "deixar se aproximar",
    gapT: "Distância entre os dois",
    eCloser: "{l}: chega a {d} m do rival",
    limit: "Tempo máximo",
    useAbil: "usar habilidades e cartas ativas",
    swap: "⇄ trocar lados",
    result: "Resultado",
    wins: "{name} vence em {t} s",
    winsOf: "{name} vence {p}% das lutas",
    even: "Luta equilibrada: {a}% × {b}%",
    mostDraw: "Em {p}% das lutas ninguém cai",
    fights: "{n} lutas simuladas",
    winTime: "{name}: vitória típica em {t} s (de {a} a {b} s)",
    winFew: "{name}: vitória típica em {t} s",
    sure: "Nada foi deixado ao acaso nesta configuração: toda luta é igual.",
    shown: "Uma luta típica",
    shownOther: "Outra luta (nº {n})",
    fl: "Escolher uma luta",
    flAll: "todas",
    flNone: "ninguém cai",
    flBy: { seed: "em ordem", close: "mais apertadas", fast: "mais rápidas", slow: "mais longas" },
    flSort: "Mostrar primeiro",
    flWins: "{name} vence",
    flBoth: "os dois caem",
    flDraw: "ninguém cai",
    flLeft: "sobrou {p}%",
    flEmpty: "Nenhuma das {n} lutas terminou assim.",
    flN: "{n} de {t}",
    au: "Simulação automática com cartas",
    auHint: "Testa kits de cartas recomendados para cada personagem, comprados com os mesmos créditos. Nível, maestrias, acerto e estratégia continuam os que você escolheu acima.",
    auCredits: "Créditos",
    auVs: { one: "contra {name}", all: "contra todos" },
    auRun: "Simular os kits",
    auRunning: "Simulando… {p}%",
    auStale: "Os ajustes mudaram: simule de novo.",
    auKits: { mine: "Cartas de agora", game: "Lista do jogo", sim: "Melhor na simulação", attack: "Ataque", defense: "Defesa", active: "Cartas ativas" },
    auWhat: { mine: "as cartas que estão equipadas agora", game: "a ordem de compra automática que o jogo usa para o personagem", sim: "a ordem que deu mais vantagem em lutas simuladas contra todos, no nível 15", attack: "dano primeiro", defense: "proteção, com a carta contra o tipo de dano do rival", active: "cartas de ativar primeiro" },
    auBest: "Para {name}, o melhor kit é {kit}: vence {p}% das lutas, na média dos kits do rival.",
    auBestAll: "Para {name}, o melhor kit é {kit}: vence {p}% das lutas, na média dos {n} rivais.",
    auCell: "Chance de vitória de {name} (linhas). Toque numa célula para levar os dois kits para o duelo.",
    auMean: "média",
    auFoot: "{n} lutas por célula, com margem de uns {m} pontos. No modo contra todos, cada rival usa a lista do jogo e a estratégia comum dele.",
    auCost: "{n} créditos",
    auDid: "Kits levados para o duelo",
    auNone: "nenhuma carta",
    another: "ver outra luta",
    backTypical: "voltar à típica",
    landed: "{p}% acertaram",
    draw: "Ninguém caiu em {t} s",
    both: "Os dois caíram em {t} s",
    dealt: "dano causado",
    primHits: "{n} golpes do primário",
    healed: "curou / escudo",
    left: "sobrou",
    of: "de {n}",
    chartNote: "Linhas verticais = uso de habilidade ou carta (cor do lutador). Linha tracejada = {low}% (Last Stand / Berserk).",
    seconds: "segundos",
    pool: "vida + escudo",
    lanes: "{name} — estados e efeitos",
    none: "nada",
    bySource: "{name} — por fonte",
    source: "Fonte",
    uses: "Usos",
    damage: "Dano",
    healCol: "Cura/escudo",
    primEvery: "primário a cada {x} s",
    log: "Registro da luta",
    filters: ["habilidades", "estados", "curas", "golpes"],
    limits: "Limites desta simulação ({n})",
    edited: "{n} valores alterados na Matriz valem aqui",
    footer: "Ferramenta de fã, não oficial. A luta real depende de mira, esquiva e terreno; aqui isso vira uma chance de acertar. Itens não entram.",
    states: {
      stun: "Atordoado",
      freeze: "Congelado",
      disarm: "Desarmado",
      mute: "Silenciado",
      root: "Imobilizado",
      slow: "Lento",
      haste: "Veloz",
      invincible: "Invencível",
      controlImmune: "Imune a controle",
      invisible: "Invisível",
      noHeal: "Sem cura",
      deathProof: "À prova de morte",
      weak: "Ataque reduzido",
      blind: "Cego",
    },
    // what a kit does, in short
    cDmg: "dano {v}",
    cDmgN: "dano {v}×{n}",
    cDps: "{v}/s",
    cHeal: "cura {v}",
    cHot: "cura {v}/s",
    cShield: "escudo +{v}",
    cMode: "modo de tiro",
    cLocked: "não atira",
    cModeFast: "primário a cada {x} s",
    cCleanse: "limpa controle",
    cFor: " por {x} s",
    onRival: " (no rival)",
    onNext: "no próximo golpe",
    aTaken: "dano recebido",
    aTakenT: "dano {t} recebido",
    aAttack: "ataque",
    aAttackT: "ataque {t}",
    aHp: "vida",
    aShield: "escudo",
    aHeal: "cura feita",
    aHealTaken: "cura recebida",
    aVamp: "roubo de vida",
    // what a mastery changes
    mFaster: "ataque primário {p}% mais rápido",
    mPace: "um golpe a cada {v} s, em vez de {b} s",
    mBoth: "as bolas de fogo que acertam a até 5 m também curam quem as lança",
    mSlower: "ataque primário {p}% mais lento",
    mPrimary: "dano do primário ×{v}",
    mCooldown: "recarga {v} s",
    mCooldownX: "recarga ×{v}",
    mCast: "tempo de uso {v} s",
    mDamage: "dano ×{v}",
    mSwap: "troca o dano",
    mDuration: "duração {v} s",
    mDurationX: "duração ×{v}",
    mRange: "alcance {v} m",
    mNoRange: "sem limite de alcance",
    mGains: "ganha",
    mPassive: "sempre",
    // the fight log
    eInvincible: "recebe {l}: invencível, 0",
    eHit: "recebe {l}: −{d} (resta {r})",
    eDeathProof: "à prova de morte: o golpe não mata",
    eHeal: "{l}: +{d}",
    eImmune: "{l}: imune a controle, {s} ignorado",
    eBuilding: "{l}: estruturas não sofrem {s}",
    eCreeps: "A torre atira nos creeps da onda até {s} s",
    heroesH: "Heróis",
    hpOf: "{n} de vida",
    structuresH: "Estruturas",
    unitsH: "Creeps e Titã",
    minute: "Minuto",
    minuteOf: "minuto {n}",
    tierOf: "nível {n}",
    aimUnit: "Acerto",
    unitNote: {
      minute: "Ele fica mais forte a cada minuto da partida, até o 30: {h} de vida + escudo e {d} de dano por ataque neste minuto, um ataque a cada {s} s.",
      tier: "{h} de vida + escudo e {d} de dano por ataque neste nível, um ataque a cada {s} s.",
      titan: "{h} de vida e {d} de dano por bola de fogo neste minuto; uma a cada {s} s; ele fica mais forte até o minuto 30. Aqui o Titã não sofre controle nem efeitos, e todo ataque contra ele acerta.",
    },
    towerNote: "A torre abre quando um herói ou creep inimigo entra na zona dela: só então pode ser atacada, e aí atira em quem está na zona, {d} de dano a cada {s} s. Das defesas, só as que valem para todo tipo de dano (como a Sentinela Omni) reduzem os tiros dela. Aqui o herói fica na zona dela a luta toda. Estruturas não sofrem controle nem efeitos, e todo ataque contra elas acerta.",
    coreNote: "O core não ataca: é o objetivo da partida, e destruir o core inimigo dá a vitória. Estruturas não sofrem controle nem efeitos, e todo ataque contra elas acerta.",
    creeps: "Creeps segurando a torre",
    creepsHint: "Segundos em que a torre atira nos creeps da onda e não no herói (a torre já está aberta e pode ser atacada).",
    aimTower: "Acerto da torre",
    noAutoStructure: "A comparação de kits é entre heróis: com uma torre, o core, um creep ou o Titã na luta, teste as cartas à mão (o Protocolo de Cerco aumenta o dano contra torres, core e Titã; o Impulsionador de Farm, contra creeps).",
    eInterrupted: "{l} interrompida",
    eState: "{s} por {d} s ({l})",
    eWaits: "{l}: espera o próximo golpe",
    eShield: "{l}: +{d} de escudo",
    eCleanse: "{l}: estados de controle removidos",
    eUses: "usa {l}",
    eFell: "{l} caiu",
    eMissed: "{l}: errou",
    eHeld: "{w} segura {l}: {d} (restam {r})",
    eWallGone: "{w} acabou: segurou {d} de dano",
    cBarrier: "barreira: segura {v}",
    cBoost: "×{v} de velocidade por até {x} s",
    cMend: "ou cura {v} por bola de fogo",
    ePushed: "{l}: empurra o rival {d} m",
    eAtOnce: "{l}: atira no elemento e cura na hora",
    nField: "{l} cura quem está perto de onde foi lançado. Com a IA, quem se afasta para de se curar, e quem joga bem atira no elemento para curar na hora 2/3 do que resta.",
    nBoost: "{l} é usado em arrancadas de {s} s (estimativa), que gastam uma parte da barra de energia. Na chance fixa, sai quando o rival chega a menos de 10 m.",
    nMend: "{l}: com a IA, quem joga bem (Experiente ou Profissional) lança em si mesmo as bolas de fogo de cura quando precisa. Conta {p}% da cura de cada uma, porque a bola explode no chão embaixo dela (estimativa).",
    nPush: "{l} empurra o rival até {m} m à queima-roupa, e menos quanto mais longe (estimativa). Quem é imune a empurrão ou a controle não sai do lugar.",
    nBarrier: "{l} é uma barreira parada no chão: segura os tiros do rival que passam por ela, perde força com o tempo e não devolve vida nem escudo. Golpes corpo a corpo e o que cai do céu passam. A largura (6 m) e a distância até quem usa (2,5 m) são estimativas.",
    eLeaves: "sai da área: {l}",
    eTooLate: "{l}: sem tempo de reagir a {x}",
    eBusy: "{l}: não dá para reagir a {x}, ainda usando outra habilidade",
    bDot: "{l} (dano/s)",
    bHot: "{l} (cura/s)",
    nOnce: "{l}: recarga desconhecida; usada uma vez",
    hitCol: "Acertos",
    nMissing: "{l}: um efeito sem valor conhecido; ignorado",
    nSpared: "{l}: não causa dano {w}, então não é usado",
    nSparedW: { tower: "na torre", core: "no core", titan: "no Titã" },
    nAlways: "Mira, esquiva e cobertura entram só pela chance de acertar. Os dois se movem em linha reta, num campo aberto: não há paredes nem saltos.",
    nFirst: "{l} dá imunidade a controle desde o começo do avanço. Com a IA, quem joga bem (Experiente ou Profissional) avança na hora em que o rival vai atordoar ou prender.",
    eShort: "{l}: não chegou ao rival",
    nBack: "{l} vai reto até {r} m e volta reto para a mão, a {v} m/s (estimativa). Pode acertar uma vez na ida e outra na volta. Com a IA, a volta só acerta quem estiver no caminho; com chance fixa, cada passagem tem o seu sorteio.",
    eBack: "{l}, na volta",
    nGuess: "São estimativas desta página, não números do jogo: as chances de acerto, o tempo de reação, os 3 m do corpo a corpo, a velocidade ao recuar, a lentidão das habilidades sem valor conhecido (30%) e a parte dos projéteis da espingarda que acerta a cada distância.",
    cShare: "cura {v}% da vida + escudo/s",
    cWeak: "ataque do rival {v}",
    cRadius: "raio {v} m",
  },
  en: {
    brand: "Duel",
    tabFight: "Fight",
    tabSet: "Settings",
    tabMore: "Details",
    title: "StarVault — Duel",
    lead: "Two characters fighting on a clock. Say how often each one hits, how it uses its primary attack and when it uses each ability; the page simulates hundreds of fights and shows who usually wins.",
    navMatrix: "Matrix",
    navDuel: "Duel",
    navHeroes: "Heroes",
    navCards: "Cards",
    navTeams: "Teams",
    navMap: "Map",
    fighter: ["Duelist A", "Duelist B"],
    change: "change",
    pickHero: "Pick the character",
    close: "close",
    search: "search a card…",
    level: "Level",
    skill: "Ability level",
    hp0: "Health + shield at the start",
    cards: "Cards",
    addCard: "+ card",
    noCards: "no cards",
    primary: "Primary attack",
    every: "one hit every {x} s",
    least: "at least {x} s between hits (the real pace follows the gesture)",
    burst: "{n} ready, one every {g} s; then one every {x} s",
    energy: "energy for ~{s} s of non-stop fire; then it fires as fast as the energy comes back",
    plan: "Strategy",
    planHint: "Each card is an ability: it goes out when its cooldown allows and its conditions hold. If two could go out together, the higher one does.",
    resetPlan: "default strategy",
    aim: "Chance to hit",
    aimHint: "The target's state changes this chance: slowed, still, hasted… (see “Hit rules” under Fight).",
    aimP: "Primary attack",
    aimA: "Abilities",
    mixHint: "How much of the attacking time goes to each form",
    reach: "use up to",
    reachAny: "∞",
    outOfReach: "does not reach {d} m",
    noForm: "No form of the primary attack reaches {d} m: this fighter does not attack.",
    pellets: "at {d} m, ~{p}% of the pellets hit (estimate)",
    proc: "Fire it whenever its stun is ready (every {s} s), even at 0% of the time",
    procNeeds: "With the “{m}” mastery (level 15), it stuns every {s} s",
    when: "when",
    then: "use",
    and: "and",
    or: "or",
    ready: "as soon as it is ready",
    addCond: "+ condition",
    addAnd: "+ and",
    addOr: "+ or",
    removeCond: "remove condition",
    condTitle: "Use {l} when…",
    condHint: "Pick one; its values can be changed later, on the card itself.",
    cats: { foe: "About the rival", me: "About this fighter", fight: "About the fight" },
    never: "the rival uses nothing like that in this fight",
    neverMe: "this fighter does not use that in this fight",
    stay: "The rival stays in the area for",
    stayOf: "s, of {n} s",
    stayHint: "Stunned or rooted, it cannot leave: that time is not counted.",
    throwAt: "Throw it",
    throwMe: "at one's own feet (protect)",
    throwFoe: "at the rival (slow down)",
    guardHint: "It waits for the right moment: protects for {s} s when the rival's ability arrives.",
    cond: {
      foeUses: "rival used {a} within {s} s",
      foeCd: "rival's {a} on cooldown",
      foeHas: "rival {not} {st}",
      foeHp: "rival's health {op} {v} %",
      meHp: "my health {op} {v} %",
      meHas: "I {not} {st}",
      meUsed: "I used {a} within {s} s",
      time: "fight {op} {v} s",
      dist: "distance {op} {v} m",
    },
    ops: { hp: ["below", "above"], time: ["before", "after"], dist: ["up to", "from"] },
    isFoe: ["is", "is not"],
    isMe: ["am", "am not"],
    any: "any ability",
    control: "something that stuns, mutes or holds",
    sts: { cantAct: "stunned or frozen", still: "unable to move", slow: "slowed", mute: "muted", root: "rooted", haste: "hasted", poison: "poisoned", weak: "with a reduced attack", blind: "blinded", invincible: "invincible", controlImmune: "immune to control", invisible: "invisible" },
    rulesT: "Hit and reaction rules",
    rulesHint: "Numbers chosen for this simulation, not the game's. Change them to what feels right.",
    rSlow: "Slowed target: chance +",
    rStill: "Stunned, frozen or rooted target: least chance",
    rHaste: "Hasted target: chance −",
    rSmall: "Target without a shield bubble (Mars, Niederhorn): chance − (abilities: half)",
    nLess: "{h} has a smaller shield bubble and spends much of the fight in the air: harder to hit (an estimate). Close attacks and big explosions are not affected.",
    nArmed: "{h} walks {p}% slower with the weapon in hand (an estimate). With the rival out of its reach, it walks at the usual speed.",
    eAway: "{l}: gets {d} m away",
    eDragged: "{l}: drags the rival to {d} m",
    eNoDrag: "{l}: cannot be dragged",
    eSelf: "{l}: −{d} to its user ({r} left)",
    eFenced: "{l}: shuts the way behind the rival",
    eShelter: "{l}: shelter from the shots",
    eLeft: "{l}: on the ground, active in {s} s",
    eStepped: "{l}: the rival stepped in",
    eLoads: "reloads ({n} shots)",
    eRuns: "fast flight",
    rocketJump: "rocket jump",
    bigStep: "teleport",
    cFlee: "gets up to {v} m away",
    cPulls: "drags the rival, or its user up to {v} m away",
    cFence: "wall with {v} health",
    cTurret: "turret with {v} health and a shield in front",
    cShots: "{n} uses in its bar",
    cLoads: "reloads {n} shots, {s} s each",
    cLoadsAll: "reloads all {n} shots in {s} s",
    nHero: {"apex-9": "firing both miniguns it hardly moves (10% of its speed). To walk, it fires with one arm only: half the speed and half the shots. Hooks don't drag it.", "artheya": "the hook arrow drags the rival to 4 m from her, or pulls her away from who fights close. Nemesis, HBV and ApeX-9 take the damage but are not dragged.", "caleo": "fights jumping, which spoils the rival's aim. With the Flip mastery, changes direction in the air (jumps and distances are estimates).", "cel-george-smith": "the turret only fires with Smith on it, over the half in front, and has a shield that holds shots. It loses health by itself until its time is over, faster when hit. A stun while it is set up doesn't spend the ability.", "daniel-slater": "starts with an empty weapon and reloads every 4 shots, 0.45 s a round. One round is enough to fire: when the AI plays well, he doesn't wait to fill it, except for the push of the mastery. Stands still to call the orbital strike, which also hurts him inside its area.", "dr-j-stern": "6 shots in the weapon, 0.35 s a round (an estimate). The grenade goes off over barriers, and the ball lightning hurts the barrier and goes on. The time trap is used to gain distance.", "hbv": "the wave of the jump goes through Jones's shield. The homing missiles fly at 18 m/s (an estimate).", "kali": "both hands throw together, and the fireballs bend a little towards who they pass within 3 m of. That is worth 5 points of chance to hit (an estimate).", "marte": "throws another axe only when the last one hits somebody or a wall, or has flown 80 m.", "niederhorn": "attacking ends the invisibility.", "nitro": "jumps and uses the jetpack to stay in the air. Jumps with a rocket of their own to get away from who comes close, taking part of the damage. Doesn't attack while invincible.", "nemesis": "the crystal wall shuts the way out of the Zone of Fear, or holds the rival's shots. Nobody goes through it.", "r3-prometheus": "a stun while Stasis Burst is being prepared doesn't spend the ability.", "rsd": "now and then goes into fast flight: only forwards, at twice the speed and twice the shots. Hellfire only goes out in that flight, along its way. The mine waits buried until somebody comes within 8 m.", "vael-um": "the Burst Core stays on the ground and is set off with the rival in its area, or by itself after 3 s. As a colossus, only attacks from close (6 m, an estimate) and teleports to get there.", "zara-lex": "who plays well avoids the fight and dodges more while the healing recharges."},
    mOwn: {"apex-9": {"1-1": "doesn't count: its jumps are not part of the fight"}, "artheya": {"1-1": "pulls herself up to 60 m away, instead of 40"}, "caleo": {"0-1": "changes direction in the air at each jump: harder to hit"}, "cel-george-smith": {"1-1": "the turret takes 5,000 more damage"}, "daniel-slater": {"0-0": "the 1st shot of each full load pushes the rival 5 m (an estimate)", "0-1": "the shot goes through the barrier and hits behind it with 50% of the damage", "1-0": "reloads all 4 shots at once: 0.45 s instead of 1.8 s", "1-1": "walks 50% faster with the rifle in hand"}, "dr-j-stern": {"0-0": "=The time trap is ready in 2 s, instead of 4 s"}, "nitro": {"0-0": "the rocket jump costs 15% of its damage, instead of 30%", "0-1": "jumps 30% higher", "1-1": "stays in the air for twice as long", "2-0": "=Slingshot: 5 uses in its bar, instead of 3"}, "rsd": {"0-1": "the mine waits for twice as long", "2-0": "the strip of fire is 30% bigger", "2-1": "the mine buries itself in 1 s, instead of 2 s"}, "ten-c-jones": {"0-0": "barrier 25% wider, and only then it holds the tower's shots"}, "vael-um": {"0-0": "area 30% bigger: harder to get out of (with the AI playing)"}},
    nSmall: "{h} has no shield bubble around the body: a smaller target, harder to hit (estimated size). It changes nothing for close attacks, shotguns and big explosions.",
    rBlind: "Blinded attacker: chance −",
    rReact: "Time to react to a rival's ability",
    rBack: "Speed when backing away, of the normal one",
    ptsU: "points",
    earlier: "use earlier",
    later: "use later",
    useIt: "use in the duel",
    card: "card",
    cooldown: "cooldown {x} s",
    barFills: "an empty bar fills up in {x} s",
    barFrom: "Use from",
    barFromOf: "% of the bar",
    barHint: "Once empty, it waits until the bar is back to this. Less: short bursts, often; 100: only with a full bar.",
    cast: "takes {x} s to go out",
    once: "no cooldown: used once",
    weak: "estimated values",
    nothing: "no effect in a duel",
    whenReady: "when ready",
    below: "with health below",
    masteries: "Masteries (one of each pair)",
    mastLevel: "Level {n}",
    opensAt: "opens when the character reaches level {n}",
    pickOne: "pick one of the two (click again to clear)",
    fight: "Fight",
    distance: "Starting distance",
    move: "Movement",
    moves: { auto: "automatic", in: "close in", keep: "keep distance", stay: "stand still" },
    moveAt: { in: "get within", keep: "stay at", auto: "distance" },
    moveSays: { in: "Closes in to {d} m and follows the rival if it backs away.", keep: "Fights at {d} m: gets closer when far and backs away when the rival comes in.", stay: "Doesn't move." },
    moveSpeed: "Runs at {v} m/s.",
    moveMax: "A chaser may not catch a faster rival.",
    pick: "Which form to use",
    picks: { best: "the best at each distance", mix: "split the time" },
    pickHint: "Uses the one with the most damage per second at the current distance, within the limits below.",
    from: "from",
    upTo: "to",
    idle: "{name} never attacks: the fight happens at {d} m and nothing it uses reaches that far.",
    mSpeed: "speed +{p}%",
    mReach: "reaches {v} m",
    mSlow: "target {p}% slower",
    mHaste: "speed +{p}%",
    idleLate: "{name} falls before it can attack.",
    idleFix: "let it close in",
    gapT: "Distance between them",
    eCloser: "{l}: gets to {d} m from the rival",
    limit: "Time limit",
    useAbil: "use abilities and active cards",
    swap: "⇄ swap sides",
    result: "Result",
    wins: "{name} wins in {t} s",
    winsOf: "{name} wins {p}% of the fights",
    even: "Even fight: {a}% × {b}%",
    mostDraw: "In {p}% of the fights nobody falls",
    fights: "{n} fights simulated",
    winTime: "{name}: typical win in {t} s (from {a} to {b} s)",
    winFew: "{name}: typical win in {t} s",
    sure: "Nothing was left to chance with these settings: every fight is the same.",
    shown: "A typical fight",
    shownOther: "Another fight (no. {n})",
    fl: "Pick a fight",
    flAll: "all",
    flNone: "nobody falls",
    flBy: { seed: "in order", close: "closest", fast: "fastest", slow: "longest" },
    flSort: "Show first",
    flWins: "{name} wins",
    flBoth: "both fall",
    flDraw: "nobody falls",
    flLeft: "{p}% left",
    flEmpty: "None of the {n} fights ended that way.",
    flN: "{n} of {t}",
    au: "Automatic simulation with cards",
    auHint: "Tries card kits recommended for each character, all bought with the same credits. Level, masteries, aim and strategy stay as you set them above.",
    auCredits: "Credits",
    auVs: { one: "vs {name}", all: "vs everyone" },
    auRun: "Simulate the kits",
    auRunning: "Simulating… {p}%",
    auStale: "The settings changed: simulate again.",
    auKits: { mine: "Current cards", game: "Game's list", sim: "Best in simulation", attack: "Attack", defense: "Defense", active: "Active cards" },
    auWhat: { mine: "the cards equipped now", game: "the automatic purchase order the game uses for the character", sim: "the order that gained the most in simulated fights against everyone, at level 15", attack: "damage first", defense: "protection, with the card against the rival's damage type", active: "activated cards first" },
    auBest: "For {name}, the best kit is {kit}: it wins {p}% of the fights, averaged over the rival's kits.",
    auBestAll: "For {name}, the best kit is {kit}: it wins {p}% of the fights, averaged over the {n} rivals.",
    auCell: "Chance that {name} (rows) wins. Tap a cell to bring both kits to the duel.",
    auMean: "average",
    auFoot: "{n} fights per cell, give or take about {m} points. Against everyone, each rival uses the game's list and its usual strategy.",
    auCost: "{n} credits",
    auDid: "Kits brought to the duel",
    auNone: "no cards",
    another: "see another fight",
    backTypical: "back to the typical one",
    landed: "{p}% landed",
    draw: "Nobody fell in {t} s",
    both: "Both fell in {t} s",
    dealt: "damage dealt",
    primHits: "{n} primary hits",
    healed: "healed / shield",
    left: "left",
    of: "of {n}",
    chartNote: "Vertical lines = an ability or card used (fighter's colour). Dashed line = {low}% (Last Stand / Berserk).",
    seconds: "seconds",
    pool: "health + shield",
    lanes: "{name} — states and effects",
    none: "nothing",
    bySource: "{name} — by source",
    source: "Source",
    uses: "Uses",
    damage: "Damage",
    healCol: "Heal/shield",
    primEvery: "primary every {x} s",
    log: "Fight log",
    filters: ["abilities", "states", "heals", "hits"],
    limits: "Limits of this simulation ({n})",
    edited: "{n} values changed in the Matrix count here",
    footer: "Fan-made, unofficial tool. A real fight depends on aim, dodging and terrain; here that becomes a chance to hit. Items are not included.",
    states: {
      stun: "Stunned",
      freeze: "Frozen",
      disarm: "Disarmed",
      mute: "Muted",
      root: "Rooted",
      slow: "Slowed",
      haste: "Hasted",
      invincible: "Invincible",
      controlImmune: "Control immune",
      invisible: "Invisible",
      noHeal: "No healing",
      deathProof: "Death-proof",
      weak: "Attack reduced",
      blind: "Blinded",
    },
    cDmg: "damage {v}",
    cDmgN: "damage {v}×{n}",
    cDps: "{v}/s",
    cHeal: "heal {v}",
    cHot: "heal {v}/s",
    cShield: "shield +{v}",
    cMode: "fire mode",
    cLocked: "can't shoot",
    cModeFast: "primary every {x} s",
    cCleanse: "cleanse",
    cFor: " for {x} s",
    onRival: " (on rival)",
    onNext: "on the next hit",
    aTaken: "damage taken",
    aTakenT: "{t} damage taken",
    aAttack: "attack",
    aAttackT: "{t} attack",
    aHp: "health",
    aShield: "shield",
    aHeal: "healing done",
    aHealTaken: "healing received",
    aVamp: "life steal",
    mFaster: "primary attack {p}% faster",
    mPace: "one hit every {v} s, instead of {b} s",
    mBoth: "fireballs that hit within 5 m also heal their user",
    mSlower: "primary attack {p}% slower",
    mPrimary: "primary damage ×{v}",
    mCooldown: "cooldown {v} s",
    mCooldownX: "cooldown ×{v}",
    mCast: "use time {v} s",
    mDamage: "damage ×{v}",
    mSwap: "swaps the damage",
    mDuration: "duration {v} s",
    mDurationX: "duration ×{v}",
    mRange: "range {v} m",
    mNoRange: "no range limit",
    mGains: "gains",
    mPassive: "always",
    eInvincible: "takes {l}: invincible, 0",
    eHit: "takes {l}: −{d} ({r} left)",
    eDeathProof: "death-proof: the hit does not kill",
    eHeal: "{l}: +{d}",
    eImmune: "{l}: control immune, {s} ignored",
    eBuilding: "{l}: buildings take no {s}",
    eCreeps: "The tower shoots the creep wave until {s} s",
    heroesH: "Heroes",
    hpOf: "{n} health",
    structuresH: "Buildings",
    unitsH: "Creeps and Titan",
    minute: "Minute",
    minuteOf: "minute {n}",
    tierOf: "level {n}",
    aimUnit: "Chance to hit",
    unitNote: {
      minute: "It gets stronger every minute of the match, until minute 30: {h} health + shield and {d} damage per attack at this minute, one attack every {s} s.",
      tier: "{h} health + shield and {d} damage per attack at this level, one attack every {s} s.",
      titan: "{h} health and {d} damage per fireball at this minute; one every {s} s; it gets stronger until minute 30. Here the Titan takes no control or effects, and every attack on it lands.",
    },
    towerNote: "A tower opens when an enemy hero or creep walks into its zone: only then can it be attacked, and it shoots whoever is in its zone, {d} damage every {s} s. Of the defenses, only those against every type of damage (such as the Omni Ward) reduce its shots. Here the hero stays in its zone the whole fight. Buildings take no control or effects, and every attack on them lands.",
    coreNote: "The core doesn't attack: it is the goal of the match, and destroying the enemy core wins it. Buildings take no control or effects, and every attack on them lands.",
    creeps: "Creeps holding the tower",
    creepsHint: "Seconds in which the tower shoots the creep wave and not the hero (the tower is already open and can be attacked).",
    aimTower: "Tower's hit chance",
    noAutoStructure: "The kit comparison is between heroes: with a tower, the core, a creep or the Titan in the fight, try cards by hand (Siege Protocol adds damage against towers, the core and the Titan; Farm Booster, against creeps).",
    eInterrupted: "{l} interrupted",
    eState: "{s} for {d} s ({l})",
    eWaits: "{l}: waits for the next hit",
    eShield: "{l}: +{d} shield",
    eCleanse: "{l}: control states removed",
    eUses: "uses {l}",
    eFell: "{l} fell",
    eMissed: "{l}: missed",
    eHeld: "{w} holds {l}: {d} ({r} left)",
    eWallGone: "{w} is gone: it held {d} damage",
    cBarrier: "barrier: holds {v}",
    cBoost: "×{v} speed for up to {x} s",
    cMend: "or heals {v} per fireball",
    ePushed: "{l}: pushes the rival {d} m",
    eAtOnce: "{l}: shoots the element to heal at once",
    nField: "{l} heals whoever is near the place it was thrown at. With the AI, who walks away stops healing, and good players shoot the element to heal at once 2/3 of what is left.",
    nBoost: "{l} is used in bursts of {s} s (an estimate), each one spending part of the energy bar. With a fixed chance, it goes out when the rival gets closer than 10 m.",
    nMend: "{l}: with the AI, good players (Skilled or Pro) throw the healing fireballs at themselves when they need to. {p}% of each one's healing counts, because it goes off on the ground under her (an estimate).",
    nPush: "{l} pushes the rival up to {m} m at point-blank range, and less from afar (an estimate). Who is immune to knockback or control stays in place.",
    nBarrier: "{l} is a barrier that stays on the ground: it holds the rival's shots that go through it, gets weaker with time and gives back no health or shield. Melee attacks and what falls from the sky get past it. Its width (6 m) and its distance from its user (2.5 m) are estimates.",
    eLeaves: "leaves the area: {l}",
    eTooLate: "{l}: no time to react to {x}",
    eBusy: "{l}: cannot react to {x}, still using another ability",
    bDot: "{l} (dmg/s)",
    bHot: "{l} (heal/s)",
    nOnce: "{l}: unknown cooldown; used once",
    hitCol: "Landed",
    nMissing: "{l}: an effect with no known value; skipped",
    nSpared: "{l}: deals no damage {w}, so it is not used",
    nSparedW: { tower: "to the tower", core: "to the core", titan: "to the Titan" },
    nAlways: "Aim, dodging and cover only count through the chance to hit. Both move in a straight line over open ground: no walls or jumps.",
    nFirst: "{l} gives immunity to control from the start of the dash. With the AI, good players (Skilled or Pro) dash when the rival is about to stun or hold them.",
    eShort: "{l}: did not get to the rival",
    nBack: "{l} goes straight for {r} m and comes straight back to the hand, at {v} m/s (an estimate). It can hit once on each way. With the AI, the way back only hits who is in its path; with a fixed chance, each pass has its own roll.",
    eBack: "{l}, on its way back",
    nGuess: "These are estimates of this page, not the game's numbers: the chances to hit, the reaction time, the 3 m of melee attacks, the speed when backing away, the slowdown of abilities without a known value (30%) and the share of the shotgun's pellets that hits at each distance.",
    cShare: "heal {v}% of health + shield/s",
    cWeak: "rival's attack {v}",
    cRadius: "radius {v} m",
  },
};
const X = () => DTEXT[S.lang];
const put = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] ?? ""));

// ------------------------------------------------------------------ the fighters

/** The matrix keeps its own picks of masteries; here each fighter has its own, so the values are read plain
 *  (the user's changed base values still count). */
function plainValues() {
  const keep = S.mast;
  S.mast = {};
  applyEdits();
  S.mast = keep;
}
plainValues();

const mainRow = (hero) => hero.rows.find((r) => r.slot === 0 && r.main) || hero.rows.find((r) => r.slot === 0) || hero.rows[0];
const kitOfKey = (side, key) => (key[0] === "s" ? (K.heroes[side.hero] || { skills: [] }).skills[+key.slice(1)] : K.cards[key.slice(2)]);

/** The abilities of the hero and the equipped active cards, in the order they are used. Keeps the order and the
 *  choices already made, adds what is missing (with its usual trigger) and drops cards no longer equipped. */
function syncPlan(side) {
  const who = HERO[side.hero];
  if (who && unitOf(who)) {
    // no cards or masteries; a tower's shots land (it aims at whoever is in its zone)
    side.cards = [];
    side.mast = [null, null, null];
    if (!side.acc && who.structure) side.acc = { p: 100, a: 100 };
  }
  // a creep's or the Titan's level: the minute of the match, or 1–3 for the forest creeps
  if (who && who.npc) side.level = clamp(Math.round(+side.level) || 1, 1, who.health.length);
  if (who && who.structure) side.creeps = clamp(+side.creeps || 0, 0, 300);
  else delete side.creeps;
  const hk = K.heroes[side.hero] || { skills: [] };
  const wanted = hk.skills.map((k, i) => ["s" + i, k]).filter(([, k]) => !(k.more && k.more.variant));
  for (const [k] of side.cards) if (K.cards[k]) wanted.push(["c:" + k, K.cards[k]]);
  side.plan = (side.plan || []).filter((p) => wanted.some(([key]) => key === p.key));
  for (const [key, kit] of wanted) {
    if (!side.plan.some((p) => p.key === key)) side.plan.push(defaultUse(key, kit));
  }
  for (const p of side.plan) {
    // a plan saved by the page's first version: "with health below" was its only condition
    if (!Array.isArray(p.when)) p.when = p.low != null ? [[{ k: "meHp", op: "<", v: Math.round(p.low * 100) }]] : [];
    delete p.low;
    p.when = p.when.map((g) => (Array.isArray(g) ? g.filter((c) => c && CONDS[c.k]) : [])).filter((g) => g.length);
  }
  if (!side.acc) side.acc = { p: ACC.p, a: ACC.a };
  side.acc.p = clamp(+side.acc.p || 0, 0, 100);
  side.acc.a = clamp(+side.acc.a || 0, 0, 100);
  const usual = side.hero === "marte" ? 50 : 0;
  // how it chooses between two forms of the primary attack: the best one at each distance, or a share of the time
  if (side.pick !== "best" && side.pick !== "mix") side.pick = side.mix == null || side.mix === usual ? "best" : "mix";
  if (side.mix == null) side.mix = usual;
  if (!side.reach || typeof side.reach !== "object") side.reach = {};
  if (!side.from || typeof side.from !== "object") side.from = {};
  // what it does about the distance (a building and a creep stay where they are, the Titan walks after the rival)
  if (who && unitOf(who)) side.move = { k: WALK.beast(side.hero) ? "in" : "stay", at: null };
  else if (!side.move || !MOVES.includes(side.move.k)) side.move = { k: "auto", at: null };
  if (side.proc == null) side.proc = true;
  return side;
}

/** Chance to hit a fighter starts with, in % (a choice of this page, not a number of the game). */
const ACC = { p: 70, a: 80 };
/** Share of its energy bar (%) an ability waits for before it is used again, until told otherwise. */
const BAR_FROM = 25;
/** What being slow, still, fast or blinded does to the chance, in points, how long a fighter takes to react, and the
 *  share of its speed (%) it keeps while it backs away. */
const RULES = { slow: 20, still: 95, haste: 10, blind: 50, small: 20, react: 0.2, back: 60 };
/** Ways of dealing with the distance: by the hero's attacks, closing in, keeping a distance, not moving. */
const MOVES = ["auto", "in", "keep", "stay"];
/** Metres a melee form of the primary attack reaches (an estimate). */
const MELEE = { "apex-9": [null, 3], caleo: [null, 3], marte: [3, null] };
/** A barrier on the ground (estimates): metres from its user, half its width, and how far an attack by hand gets. */
const BARRIER = { ahead: 2.5, half: 3, hand: 5 };
/** More estimates: seconds of each burst of speed that runs on an energy bar, the share of a healing blast that gets to
 *  who throws it at the ground under itself, and how a shotgun's push goes: metres at point-blank range and seconds. */
const BURST = 0.8;
const MEND = 0.5;
const PUSH = { most: 8, time: 0.5 };
/** Heroes that nothing pushes. */
const STEADY = ["nemesis"];
/** Conditions of use: what each one starts with. */
const CONDS = {
  foeUses: { cat: "foe", a: "any", s: 3 },
  foeCd: { cat: "foe", a: "s2" },
  foeHas: { cat: "foe", st: "cantAct", not: false },
  foeHp: { cat: "foe", op: "<", v: 40 },
  meHp: { cat: "me", op: "<", v: 50 },
  meHas: { cat: "me", st: "slow", not: false },
  meUsed: { cat: "me", a: "s2", s: 4 },
  time: { cat: "fight", op: ">", v: 5 },
  dist: { cat: "fight", op: "<", v: 10 },
};

/** How an ability or card is used until told otherwise. */
function defaultUse(key, kit) {
  const m = kit.more || {};
  const p = { key, on: kit.use !== "never" || !!(m.hook || m.trap || m.block), when: [] };
  if (kit.use === "low") p.when = [[{ k: "meHp", op: "<", v: Math.round((kit.low ?? 0.5) * 100) }]];
  // a hook to get away, and a trap for who comes close
  if (m.hook && !m.hook.pulls) p.when = [[{ k: "dist", op: "<", v: 10 }]];
  if (m.trap) p.when = [[{ k: "dist", op: "<", v: 12 }]];
  // a wall behind who is held in the zone of fear
  if (m.block) p.when = [[{ k: "meUsed", a: "s2", s: 3 }]];
  // a burst of speed to get away from who comes close
  if (kit.more && kit.more.boost) p.when = [[{ k: "dist", op: "<", v: 10 }]];
  // thrown at one's own feet against an ability that would stop the fighter
  if (kit.more && kit.more.feet) Object.assign(p, { aim: "me", when: [[{ k: "foeUses", a: "control", s: 3 }]] });
  return p;
}

function newSide(hero) {
  return syncPlan({ hero, level: 10, sl: 3, hp: 100, cards: [], mast: [null, null, null], plan: [] });
}

// ------------------------------------------------------------------ the fight on a clock

/** A kit number at an ability level (card copies for a card) and a hero level. */
function kn(x, sl, hl) {
  if (x == null) return null;
  if (typeof x === "number") return x;
  if (x.s) return x.s[clamp(sl, 1, 5) - 1] ?? null;
  if (x.h) return x.h[clamp(hl, 1, D.maxLevel) - 1] ?? null;
  return null;
}
const valBase = (v, sl, hl) => (v.skill ? v.base[clamp(sl, 1, 5) - 1] : v.base[clamp(hl, 1, v.base.length) - 1]);
const actAims = (a) => (a.do === "damage" || a.do === "dot" ? true : a.do === "mode" ? false : !a.me);
const purgeable = (s) => s === "stun" || s === "mute" || s === "slow" || s === "root";

/** One thing a kit does, with its numbers at these levels (null = unknown). An amount that is
 *  one of the matrix's damage values is read from there, so changed base values count; `own` = also follow
 *  the hits, gaps and durations changed there. */
function resolve(a, sl, hl, hero, own) {
  const n = (x) => kn(x, sl, hl);
  const v = hero && a.val != null ? hero.values[a.val] : null;
  const ed = (f) => !!v && own && heroEdits(hero.key)[`values.${a.val}.${f}`] !== undefined;
  const amount = () => (v ? valBase(v, sl, hl) * (a.mult ?? 1) : n(a.amount));
  switch (a.do) {
    case "damage": {
      const amt = amount();
      if (amt == null) return null;
      let hits = Math.max(1, Math.round(n(a.hits) ?? 1));
      let every = Math.max(n(a.every) ?? 0, 0);
      if (ed("hits") && lv(v.hits, sl) != null) hits = Math.max(1, Math.round(lv(v.hits, sl)));
      if (ed("hitEvery")) every = Math.max(lv(v.hitEvery, sl) || 0, 0);
      return { do: "damage", amount: amt, type: a.type, hits, every, own: ed("hitEvery"), delay: Math.max(n(a.delay) ?? 0, 0) };
    }
    case "dot": {
      const dps = amount();
      let dur = n(a.dur);
      if (ed("duration") && v.duration && v.duration[sl - 1] != null) dur = v.duration[sl - 1];
      if (dps == null || dur == null) return null;
      return { do: "dot", dps, dur, type: a.type, tick: Math.max(a.tick ?? 1, 0.05), delay: Math.max(n(a.delay) ?? 0, 0), zone: !!a.zone, homing: !!a.homing, poison: !!a.poison };
    }
    case "heal":
    case "shield": {
      const amt = n(a.amount);
      return amt == null ? null : { do: a.do, amount: amt, me: a.me };
    }
    case "hot": {
      const hps = n(a.amount),
        dur = n(a.dur);
      return hps == null || dur == null ? null : { do: "hot", hps, dur, me: a.me };
    }
    case "effect":
      return { do: "effect", fx: a.fx, dur: n(a.dur), me: a.me, level: a.level === "hero" ? hl : typeof a.level === "number" ? a.level : sl };
    case "status": {
      const dur = n(a.dur);
      return dur == null ? null : { do: "status", st: a.st, dur, me: a.me };
    }
    case "mode":
      return { do: "mode", dur: n(a.dur) ?? Infinity, interval: n(a.interval), damage: v ? valBase(v, sl, hl) * (a.mult ?? 1) : n(a.amount), mult: n(a.by) ?? 1, type: a.type };
    case "cleanse":
      return { do: "cleanse", me: a.me };
  }
  return null;
}

/** An ability or an active card ready to be used: its numbers at these levels. */
function prepareKit(kit, sl, hl, hero, label, own, notes, live) {
  const acts = [];
  const more = (live && kit.more) || null;
  for (const a of kit.acts) {
    let x = resolve(a, sl, hl, hero, own);
    // a heal that is a share of one's own health + shield
    if (!x && more && more.healShare && a.do === "hot") x = { do: "hot", share: lv(more.healShare, sl), hps: 0, dur: kn(a.dur, sl, hl), me: a.me };
    if (x) acts.push(x);
    else if (notes) notes.push(put(X().nMissing, { l: label }));
  }
  let cd = kn(kit.cd, sl, hl);
  if (own && hero) {
    const e = heroEdits(hero.key);
    // the ability's cooldown as changed in the matrix's base values
    if (kit.cdv != null && e[`values.${kit.cdv}.cooldown`] !== undefined && hero.values[kit.cdv].cooldown[sl - 1] != null) cd = hero.values[kit.cdv].cooldown[sl - 1];
    // a weapon mode's shots and pace as changed there
    if (kit.mv != null && (e[`values.${kit.mv}.hits`] !== undefined || e[`values.${kit.mv}.hitEvery`] !== undefined)) {
      const mv = hero.values[kit.mv];
      for (const a of acts) {
        if (a.do !== "mode") continue;
        const gap = lv(mv.hitEvery, sl);
        if (gap > 0) a.interval = gap;
        if (lv(mv.hits, sl) != null && a.interval > 0) a.dur = lv(mv.hits, sl) * a.interval;
      }
    }
  }
  if (more) {
    if (more.weaken) acts.push({ do: "status", st: "weak", dur: more.weakenFor, val: lv(more.weaken, sl), me: false });
    if (more.barrier) {
      acts.push({ do: "barrier", amount: lv(more.barrier.hold, sl), dur: lv(more.barrier.dur, sl), me: true });
      if (notes) notes.push(put(X().nBarrier, { l: label }));
    }
    if (more.boost) {
      acts.push({ do: "boost", speed: more.boost.speed, lasts: lv(more.boost.lasts, sl), me: true });
      cd = more.boost.refill;
      if (notes) notes.push(put(X().nBoost, { l: label, s: fmtNum(BURST, 1) }));
    }
    if (more.hook) acts.push({ do: "flee", m: lv(more.hook.far, sl), pulls: !!more.hook.pulls, me: true });
    if (more.block) acts.push({ do: "fence", amount: lv(more.block.hold, sl), dur: lv(more.block.dur, sl), me: true });
    if (more.turret) acts.push({ do: "turret", amount: lv(more.turret.hold, sl), dur: lv(more.turret.dur, sl), me: true });
    // a bar with several shots, spent one by one
    if (more.charges) {
      for (const a of acts) if (a.do === "dot") a.dur = lv(more.charges.each, sl);
      cd = lv(more.charges.refill, sl);
    }
    if (more.first && live && notes) notes.push(put(X().nFirst, { l: label }));
    if (more.flies && live && notes) notes.push(put(X().nBack, { l: label, r: fmtNum(kn(kit.range, sl, hl), 0), v: fmtNum(more.flies, 0) }));
    if (more.field && notes) notes.push(put(X().nField, { l: label }));
    if (more.mend && notes) notes.push(put(X().nMend, { l: label, p: fmtNum(MEND * 100, 0) }));
    if (more.blind) acts.push({ do: "status", st: "blind", dur: Math.max(...acts.map((a) => a.dur || 0)), me: false });
    for (const a of acts) {
      if (a.do === "dot" && "zone" in more) a.zone = true;
      if (more.poison && (a.do === "dot" || a.do === "effect")) a.poison = true;
    }
  }
  return {
    more,
    sl,
    label,
    cooldown: cd != null && cd > 0 ? cd : null,
    // (a burst of speed goes on while a button is held)
    // (what flies there and back: its time to go out counts 7.5 m of flight, which a fight on a clock does apart)
    cast: more && more.boost ? 0 : Math.max((kn(kit.cast, sl, hl) ?? 0.5) - (more && more.flies && live ? 7.5 / more.flies : 0), 0),
    range: kn(kit.range, sl, hl),
    mobility: !!kit.mobility,
    low: null,
    acts,
    aims: acts.some(actAims) && !kit.nextHit,
    nextHit: !!kit.nextHit,
    spares: kit.spares || null,
    charges: more && more.charges ? { n: more.charges.n, full: cd } : null,
  };
}

function scaleDamage(a, m) {
  if (a.do === "damage") a.amount *= m;
  else if (a.do === "dot") a.dps *= m;
  else if (a.do === "mode") {
    if (a.damage != null) a.damage *= m;
    else a.mult *= m;
  }
}
function changeDuration(a, add, mult) {
  if (a.do === "dot" || a.do === "hot" || a.do === "status" || a.do === "mode" || (a.do === "effect" && a.dur != null)) a.dur = Math.max(a.dur * mult + add, 0);
}

/** A side ready to fight: its primary attack's pace, the masteries applied, and the plan's abilities and cards.
 *  cfg.web = the matrix's own rules for the primary attack (a stock of shots, a weapon that runs on energy). */
function prepare(side, cfg, notes) {
  const hero = HERO[side.hero];
  // a tower, the core, a creep or the Titan: no cards, abilities or masteries; one attack is all they have
  if (unitOf(hero)) {
    const row = mainRow(hero);
    const every = row ? Math.max(row.every[0] || 1, 0.05) : Infinity;
    const value = row ? hero.values[row.value] : null;
    const out = { items: [], skills: [], interval: every, fire: every, energy: null, primaryMult: 1, permanent: [], value, hero, structure: hero.structure || null, unit: true, pack: Math.max(1, Math.round(side.pack || 1)), spared: hero.structure || hero.npc, solid: !!hero.structure || hero.npc === "titan" };
    const walks = WALK.beast(side.hero);
    if (walks && cfg.live) Object.assign(out, { speed: [walks.v, walks.v], want: { k: "in", at: walks.at, auto: true } });
    if (cfg.live) out.forms = row ? [{ k: 0, name: row.name, base: valBase(value, 1, side.level), type: value.type, bow: false, every, fire: every, energy: null, procs: [], weight: 100, usual: null, reach: null, inReach: true, first: false }] : [];
    return out;
  }
  const hk = K.heroes[side.hero] || { interval: [], skills: [], masteries: [] };
  const sl = clamp(side.sl, 1, 5),
    hl = side.level;
  const row = mainRow(hero);
  const own = !!cfg.web;
  let interval = Math.max((own ? row.every[sl - 1] : null) ?? hk.interval[sl - 1] ?? 1, 0.05);
  let primaryMult = 1;
  const permanent = [];
  const live = !!cfg.live;
  const skills = hk.skills.map((kit) => prepareKit(kit, sl, hl, hero, nm(kit.name), own, live && kit.more && kit.more.variant ? null : notes, live));
  side.mast.forEach((pick, pair) => {
    if (pick == null || side.level < 5 * (pair + 1)) return;
    const changes = hk.masteries[pair] && hk.masteries[pair][pick];
    for (const c of changes || []) {
      if (c.c === "interval") interval *= Math.max(c.v, 0.05);
      else if (c.c === "primary") primaryMult *= c.v;
      else if (c.c === "effect") permanent.push([c.fx, 1]);
      else if (c.c === "add") {
        const p = skills[c.slot];
        const a = p && resolve(c.act, sl, hl, hero, own);
        if (a) {
          p.aims = p.aims || actAims(a);
          p.acts.push(a);
        }
      } else if (c.c === "skill") {
        const p = skills[c.slot];
        if (!p) continue;
        if (c.v == null) {
          if (c.field === "range_add") p.range = null;
          continue;
        }
        if (c.field === "cooldown_add") p.cooldown = p.cooldown == null ? null : Math.max(p.cooldown + c.v, 0);
        else if (c.field === "cooldown_mult") p.cooldown = p.cooldown == null ? null : p.cooldown * c.v;
        else if (c.field === "cast_time_add") p.cast = Math.max(p.cast + c.v, 0);
        else if (c.field === "damage_mult") p.acts.forEach((a) => scaleDamage(a, c.v));
        else if (c.field === "duration_add") p.acts.forEach((a) => changeDuration(a, c.v, 1));
        // (more shots in its bar)
        else if (c.field === "duration_mult" && p.charges) p.charges = Object.assign({}, p.charges, { n: p.more.charges.more });
        else if (c.field === "duration_mult") p.acts.forEach((a) => changeDuration(a, 0, c.v));
        else if (c.field === "range_add") p.range = p.range == null ? null : p.range + c.v;
      }
    }
  });
  // a mastery that multiplies an ability's damage by 0 swaps it for another
  for (const p of skills) p.acts = p.acts.filter((a) => !(a.do === "damage" && a.amount <= 0) && !(a.do === "dot" && a.dps <= 0));
  const items = [];
  if (cfg.abilities) {
    for (const p of side.plan) {
      if (!p.on) continue;
      let pr = null;
      if (p.key[0] === "s") {
        const s = skills[+p.key.slice(1)];
        if (s) pr = Object.assign({}, s, { acts: s.acts.slice() });
      } else {
        const key = p.key.slice(2);
        const kit = K.cards[key];
        const copies = (side.cards.find(([k]) => k === key) || [key, 1])[1];
        if (kit && CARD[key]) pr = prepareKit(kit, copies, hl, null, nm(CARD[key].name), false, notes, live);
      }
      if (!pr) continue;
      // (the reference fight knows one condition: "with health below")
      const below = (p.when || []).length === 1 && p.when[0].length === 1 && p.when[0][0].k === "meHp" ? p.when[0][0].v / 100 : null;
      pr.low = live ? null : (p.low ?? below);
      pr.key = p.key;
      // conditions that are not the usual ones of this ability: whoever plays keeps to them
      if (live) pr.asked = JSON.stringify(p.when || []) !== JSON.stringify(defaultUse(p.key, p.key[0] === "s" ? hk.skills[+p.key.slice(1)] : K.cards[p.key.slice(2)]).when);
      if (live) ownWays(side, WALK.ready(side, readyForUse(pr, p)));
      if (pr.cooldown == null && pr.acts.length) notes.push(put(X().nOnce, { l: pr.label }));
      if (pr.acts.length) items.push(pr);
    }
  }
  // the primary attack: one hit every `fire` seconds; with a stock of shots or an energy bar, each shot spends
  // `energy[0] × fire` of a bar that fills by `energy[1]` a second
  let fire = interval,
    energy = null;
  if (own && row.stock > 1) {
    fire = Math.max(row.stockEvery || 0, 0.01);
    energy = [1 / (row.stock * fire), 1 / (row.stock * Math.max(interval, 0.01))];
  } else if (own && row.energy) energy = row.energy.slice();
  const out = { items, skills, interval, fire, energy, primaryMult, permanent, value: hero.values[row.value], hero, pack: 1 };
  if (live) {
    out.forms = primaryForms(side, out, cfg.dist);
    Object.assign(out, WALK.traits(side));
    if (notes && WALK.BARE[side.hero]) notes.push(put(out.air ? X().nLess : X().nSmall, { h: nm(hero.name) }));
    if (notes && out.armed < 1) notes.push(put(X().nArmed, { h: nm(hero.name), p: fmtNum((1 - out.armed) * 100, 0) }));
    if (notes && X().nHero[side.hero]) notes.push(`${nm(hero.name)}: ${X().nHero[side.hero]}`);
    if (notes) for (const f of out.forms) if (f.push) notes.push(put(X().nPush, { l: nm(f.name), m: fmtNum(PUSH.most, 0) }));
    out.speed = WALK.speed(side);
    out.want = WALK.want(side, out.forms, items.filter((x) => x.aims));
  }
  return out;
}

/** What an ability has of its own in a fight that its numbers alone do not say, with its user's masteries. */
function ownWays(side, pr) {
  const m = pr.more || {};
  const has = (tier, opt) => WALK.picked(side, tier, opt);
  if (m.trap) {
    // set up on the ground: its user is free while it gets ready
    Object.assign(pr, { arm: pr.cast, cast: Math.min(pr.cast, 0.5), aims: false, reach: null, left: { kind: "trap", near: lv(m.trap.near, pr.sl), radius: lv(m.trap.radius, pr.sl), lasts: m.trap.lasts } });
  } else if (m.mine) {
    pr.arm = has(2, 1) ? 1 : lv(m.mine.bury, pr.sl);
    pr.left = { kind: "mine", near: lv(m.mine.near, pr.sl), radius: lv(m.mine.radius, pr.sl), lasts: lv(m.mine.lasts, pr.sl) * (has(0, 1) ? 2 : 1) };
  } else if (m.core) {
    const r = (WALK.shapes(side, pr.key)[0] || {}).radius || 6;
    pr.arm = 0.1;
    pr.left = { kind: "core", near: r, radius: r, lasts: m.core.lasts };
  }
  for (const a of pr.acts) {
    if (a.do === "flee" && a.pulls && has(1, 1)) a.m *= 1.5;
    if (a.do === "turret" && has(1, 1)) a.amount += m.turret.more;
    // (the bigger shield of a mastery is the only one that holds a tower's shots)
    if (a.do === "barrier") Object.assign(a, has(0, 0) ? { half: BARRIER.half * 1.25, tower: true } : { half: BARRIER.half, tower: false });
  }
  return pr;
}

/** States that stop a fighter or its abilities: what "an ability of control" means in a condition. */
const HARD = ["stun", "freeze", "mute", "root", "disarm"];

/** What the plan says about one ability: when, where it is thrown, how long the rival stays in its area. */
function readyForUse(pr, p) {
  const m = pr.more || {};
  pr.when = p.when || [];
  pr.feet = m.feet ? { immune: lv(m.feet.immune, pr.sl), radius: lv(m.feet.radius, pr.sl), me: p.aim !== "foe" } : null;
  pr.zoned = pr.acts.some((a) => a.do === "dot" && a.zone && !a.homing) || !!m.zoneStates;
  // an area that only holds and mutes is taken in full unless told otherwise
  pr.stay = pr.zoned ? (p.stay !== undefined ? p.stay : m.zoneStates ? null : 2) : null;
  pr.sure = "zone" in m;
  pr.hard = pr.acts.some((a) => !a.me && ((a.do === "status" && HARD.includes(a.st)) || (a.do === "effect" && K.effects[a.fx].states.some((x) => HARD.includes(x)))));
  // seconds of protection it gives its user: used against something, it waits for the right moment
  pr.guard = pr.feet && pr.feet.me ? pr.feet.immune : Math.max(0, ...pr.acts.filter((a) => a.me && a.do === "status" && ["invincible", "controlImmune", "freeze"].includes(a.st)).map((a) => a.dur));
  if (pr.feet && pr.feet.me) pr.aims = false;
  // it runs on an energy bar: the share it waits for before being used again
  pr.gauge = (m.gauge || m.boost) && pr.cooldown ? { from: clamp(p.from ?? BAR_FROM, 1, 100) / 100, full: pr.cooldown } : null;
  return pr;
}

/** Share of the shotgun's rays that meet a fighter (about 1 m² seen from the front) at d metres: the rays open in a
 *  cone of 20° to each side; at least one of its 20 rays. */
const pelletShare = (d) => clamp(1 / (Math.PI * Math.pow(Math.max(d, 0.1) * Math.tan(Math.PI / 9), 2)), 0.05, 1);

/** Does this form of the primary attack (or ability) get to a rival d metres away, where its user wants to use it? */
const reaches = (x, d) => (x.reach == null || d <= x.reach + EPS) && d >= (x.from || 0) - EPS;
/** Damage of one hit of a form at d metres: fewer of the shotgun's rays hit from afar. */
const formBase = (f, d) => (f.cone ? f.base * pelletShare(d) : f.base);

/** The ways a hero has of making its primary attack, with pace, damage, reach and share of the time. */
function primaryForms(side, p, dist) {
  const hero = p.hero,
    sl = clamp(side.sl, 1, 5),
    hl = side.level;
  const main = mainRow(hero);
  const changes = [];
  side.mast.forEach((pick, pair) => {
    const m = pick != null && side.level >= 5 * (pair + 1) && hero.masteries[pair] && hero.masteries[pair][pick];
    if (m) changes.push(...m.fx.filter((f) => f.k === "mul"));
  });
  const forms = [];
  const rows = hero.rows.filter((r) => r.slot === 0).sort((a, b) => (b === main) - (a === main));
  for (const row of rows) {
    const v = hero.values[row.value];
    if (row === main) {
      forms.push({ name: row.name, base: valBase(v, sl, hl) * p.primaryMult, type: v.type, bow: !!v.bow, swing: !!v.swing, every: p.interval, fire: p.fire, energy: p.energy, procs: [], spares: row.spares || null });
      continue;
    }
    const at = `rows.${hero.rows.indexOf(row)}.every`;
    const every = Math.max(changes.filter((f) => f.path === at).reduce((x, f) => x * f.v, row.every[sl - 1] ?? 1), 0.05);
    forms.push({ name: row.name, base: valBase(v, sl, hl), type: v.type, bow: false, every, fire: every, energy: row.energy ? row.energy.slice() : null, procs: [], spares: row.spares || null });
  }
  (K.heroes[side.hero] || { skills: [] }).skills.forEach((kit, i) => {
    if (!kit.more || !kit.more.variant) return;
    const sk = p.skills[i];
    const mode = sk.acts.find((a) => a.do === "mode");
    if (!mode || mode.damage == null) return;
    const cone = !!kit.more.range;
    const every = mode.interval ?? p.interval;
    forms.push({ name: kit.name, base: mode.damage, cone, type: mode.type || p.value.type, bow: false, every, fire: every, energy: null, procs: sk.acts.filter((a) => a.do === "status"), procEvery: kit.more.procEvery || 0, push: !!kit.more.push, range: kit.more.range ? lv(kit.more.range, sl) : null });
  });
  const mix = clamp(side.mix ?? 0, 0, 100);
  // (a limit of 80 m or more is the edge of what can be seen, not of the weapon)
  const far = WALK.primary(side);
  const short = far != null && far < 80 ? far : null;
  forms.forEach((f, k) => {
    f.k = k;
    f.weight = forms.length < 2 ? 100 : k === 0 ? 100 - mix : k === 1 ? mix : 0;
    f.usual = (MELEE[side.hero] || [])[k] ?? f.range ?? (k === 0 && forms.length < 2 ? short : null);
    const own = (side.reach || {})[k];
    f.reach = own === undefined ? f.usual : own;
    f.from = (side.from || {})[k] || 0;
    f.inReach = reaches(f, dist);
    f.first = side.proc !== false && f.procs.length > 0;
  });
  return forms;
}

/** Oblivion's blast when its holder falls: full up to 7.5 m, down to 0.3× at 15 m, nothing beyond. */
function oblivionMult(d) {
  const o = K.oblivion;
  if (d > o.reach) return 0;
  if (d <= o.full) return 1;
  return clamp(o.least + (1 - o.least) * (1 - (d - o.full) / (o.reach - o.full)), 0, 1);
}

const SPOKEN = { put, fmtInt: (v) => fmtInt(v), fmtNum: (v, d) => fmtNum(v, d) };
const SILENT = { put: () => "", fmtInt: () => "", fmtNum: () => "" };

/** Numbers in [0, 1) that are always the same for a seed. */
function dice(seed) {
  let a = Math.imul(seed, 0x9e3779b1) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** The duel: sides = [{hero, level, sl, hp (0–1), cards, mast, plan}, …], cfg = {dist, maxTime, abilities, web}.
 *  cfg.live = the rules of the page's fight: {rules, seed, quiet, shared}. Attacks may miss, states change the chance
 *  to hit, abilities follow conditions, areas can be left. Without it every attack lands (the reference). */
/** Against a tower, the core or the Titan, what leaves it unhurt is not used (some ultimates, ApeX-9's punch). */
function spareBuildings(prep, notes) {
  prep.forEach((p, i) => {
    const foe = prep[1 - i].spared;
    if (!foe || p.unit) return;
    const off = (x) => !!(x.spares && x.spares.includes(foe));
    for (const it of p.items.filter(off)) notes.push(put(X().nSpared, { l: it.label, w: X().nSparedW[foe] }));
    p.items = p.items.filter((it) => !off(it));
    if (!p.forms || !p.forms.some(off)) return;
    for (const f of p.forms.filter(off)) notes.push(put(X().nSpared, { l: nm(f.name), w: X().nSparedW[foe] }));
    p.forms = p.forms.filter((f) => !off(f));
    p.forms.forEach((f, k) => (f.k = k));
    if (p.forms.length && !p.forms.some((f) => f.weight > 0)) p.forms[0].weight = 100;
  });
  return prep;
}

function simulate(sides, cfg) {
  const live = cfg.live || null;
  const quiet = !!live && !!live.quiet;
  const rules = live ? live.rules : null;
  const { put, fmtInt, fmtNum } = quiet ? SILENT : SPOKEN;
  const t_ = X();
  const shared = live && live.shared;
  const notes = shared && shared.notes ? shared.notes.slice() : [];
  const prep = shared && shared.prep ? shared.prep : spareBuildings([prepare(sides[0], cfg, notes), prepare(sides[1], cfg, notes)], notes);
  if (shared && !shared.prep) {
    shared.prep = prep;
    shared.notes = notes.slice();
    shared.cache = [new Map(), new Map()];
  }
  // each fighter's attacks and abilities have dice of their own: changing one chance leaves the luck of the rest as it was
  const rand = live ? [0, 1].map((i) => ({ p: dice((live.seed || 1) * 4 + i), a: dice((live.seed || 1) * 4 + 2 + i) })) : null;
  // who goes first when both do something at the same instant: one fight each, so that neither side gains from it
  const order = live && (live.seed || 1) % 2 === 0 ? [1, 0] : [0, 1];
  const names = sides.map((s) => nm(HERO[s.hero].name));
  // metres between the two now, how fast that changes (m/s) and since when
  let gap = cfg.dist,
    drift = 0,
    gapT = 0;
  const rep = { gap: [[0, cfg.dist]], acted: [0, 0], winner: null, time: 0, series: [[], []], maxPool: [0, 0], bands: [], events: [], sources: [[], []], dealt: [0, 0], healed: [0, 0], hits: [0, 0], missed: [0, 0], rolled: false, interval: [0, 0], both: false, notes };
  // the cards the fight does not play itself (the active ones only count when the plan uses them)
  const passive = sides.map((s) => s.cards.filter(([k]) => CARD[k] && CARD[k].kind !== "active"));
  const fs = [null, null];
  const cache = shared ? shared.cache : [new Map(), new Map()];
  /** A side's numbers at second t: hero, cards, what its share of health switches on, and the effects on it. */
  const statsAt = (i, t) => {
    const f = fs[i],
      side = sides[i];
    const share = f ? f.share() : clamp(side.hp, 0, 1);
    const on = f ? prep[i].permanent.concat(f.effects.filter((e) => e[2] > t + EPS)) : prep[i].permanent;
    const key = (share < R.lowHp ? "1" : "0") + on.map((e) => e[0] + ":" + e[1]).join(",");
    let st = cache[i].get(key);
    if (st) return st;
    st = stats(prep[i].hero, side.level, passive[i], share, { oppLevel: prep[1 - i].unit ? 0 : sides[1 - i].level, t, actives: true, tower: false, sl: side.sl });
    for (const [fx, level] of on) {
      const e = K.effects[fx];
      for (const m of e.mods) st.mods.push({ a: m.a, op: m.op, v: Array.isArray(m.v) ? m.v[clamp(m.by === "holder" ? side.level : level, 1, m.v.length) - 1] : m.v });
      e.tags.forEach((x) => st.tags.add(x));
    }
    // (several creeps together count as one, with the health of all of them)
    st.maxh = st.get("hp") * prep[i].pack;
    st.maxs = st.get("shield") * prep[i].pack;
    cache[i].set(key, st);
    return st;
  };
  const attr = (st, a, base) => aggregate(base, st.mods.filter((m) => m.a === a));
  for (let i = 0; i < 2; i++) {
    const st = statsAt(i, 0);
    const maxpool = Math.max(st.maxh + st.maxs, 1);
    const [h, s] = pools(st, clamp(sides[i].hp, 0.01, 1));
    rep.maxPool[i] = maxpool;
    rep.series[i].push([0, h + s]);
    rep.interval[i] = prep[i].interval;
    const forms = prep[i].forms || [];
    const used = (f) => f.weight > 0 || f.first;
    rep.sources[i].push({ label: forms.filter(used).length > 1 ? nm(forms[0].name) : t_.primary, uses: 0, damage: 0, heal: 0 });
    const formSrc = forms.map((f, k) => (k > 0 && used(f) ? rep.sources[i].push({ label: nm(f.name), uses: 0, damage: 0, heal: 0 }) - 1 : 0));
    const itemSrc = prep[i].items.map((it) => rep.sources[i].push({ key: it.key, label: it.label, uses: 0, damage: 0, heal: 0 }) - 1);
    fs[i] = {
      h,
      s,
      maxH: st.maxh,
      maxS: st.maxs,
      maxpool,
      shieldFirst: st.shieldFirst,
      // (abilities still recharging from an earlier fight: side.ready = {key: seconds})
      ready: prep[i].items.map((it) => (sides[i].ready && sides[i].ready[it.key]) || 0),
      casting: null,
      busyUntil: 0,
      statuses: [],
      effects: [],
      dots: [],
      hots: [],
      pending: [],
      mode: null,
      // energy bars of the abilities that run on one: [share at second t, t]
      tank: prep[i].items.map(() => [1, 0]),
      armed: [],
      // a tower shoots the creep wave first (some seconds); the core never attacks
      nextPrimary: prep[i].structure ? (prep[i].value ? clamp(+sides[i].creeps || 0, 0, 300) : Infinity) : 0,
      lastPrimary: null,
      itemSrc,
      energy: 1,
      energyT: 0,
      formSrc,
      spent: forms.map(() => 0),
      bar: forms.map(() => [1, 0]),
      procAt: 0,
      log: [],
      wake: [],
      flying: [],
      legs: [],
      chan: null,
      // until when an ability keeps it on the spot
      holdT: 0,
      // until when a burst of speed lasts, and where something pushes it: {to, v (m/s), u (which way)}
      burst: 0,
      thrown: null,
      want: prep[i].want,
      // rounds in the weapon, when the next one gets in, and whether they were all in
      rounds: prep[i].load ? prep[i].load.start : 0,
      loadAt: null, toldAt: -9,
      full: !!prep[i].load && prep[i].load.start === prep[i].load.n,
      // when what it threw by hand is back, its fast flight {to, from}, and the times of its other moves
      gone: 0,
      run: null,
      runAt: 2.5,
      stepAt: 0,
      kickAt: 0,
      flee: false,
      fenced: 0,
      astride: 0,
      share() {
        return clamp((this.h + this.s) / this.maxpool, 0, 1);
      },
    };
  }
  const has = (i, st, t) => fs[i].statuses.some((x) => x[0] === st && x[1] > t + EPS);
  const controlled = (i, t) => has(i, "stun", t) || has(i, "freeze", t);
  const event = (t, side, kind, text, use) => {
    if (!quiet && rep.events.length < 4000) rep.events.push({ t, side, kind, text, use });
  };
  // what arena.js needs to play the fight: who moves and how, every attack, and health and shield apart
  const film = (rep.film = quiet || !live ? null : { path: [], acts: [], wait: [[], []], life: [0, 1].map((i) => [[0, fs[i].h, fs[i].s]]), max: fs.map((f) => [f.maxH, f.maxS]) });
  const frame = (t, k, i, more) => film && film.acts.length < 60000 && film.acts.push(Object.assign({ t, k, i }, more));
  const point = (i, t) => {
    if (quiet) return;
    rep.series[i].push([t, Math.max(fs[i].h + fs[i].s, 0)]);
    if (film) film.life[i].push([t, Math.max(fs[i].h, 0), Math.max(fs[i].s, 0)]);
  };
  // a tower busy with the creep wave for its first seconds
  for (let i = 0; i < 2; i++) {
    const wave = prep[i].structure && prep[i].value ? fs[i].nextPrimary : 0;
    if (wave > 0 && isFinite(wave)) {
      rep.bands.push({ side: i, label: put(t_.eCreeps, { s: fmtNum(wave, 0) }), st: null, from: 0, to: wave });
      event(0, i, "state", put(t_.eCreeps, { s: fmtNum(wave, 0) }));
    }
  }
  const still = (i, t) => controlled(i, t) || has(i, "root", t);
  // fighters played by somebody with a level of skill (brain.js) instead of a fixed chance to hit
  const mind =
    live && typeof BRAIN !== "undefined" && sides.some((s, i) => s.ai && !prep[i].unit)
      ? BRAIN.make({ prep, sides, fs, dist: cfg.dist, seed: live.seed || 1, has, still, speedAt: (i, t) => speedAt(i, t), castable: (t, i, n) => castable(t, i, n), held: (i) => traps.some((z) => z.j === i), traps: () => left, loading: (i) => fs[i].loadAt, back: rules.back / 100, blind: rules.blind / 100, walled: (t, i, x) => walled(t, i, x), bursting: (i, t) => bursting(i, t), wallOf: (i, t) => (fs[i].wall && wallEnd(fs[i].wall) > t ? fs[i].wall.spot : null) })
      : null;
  if (mind) {
    rep.rolled = true;
    gap = mind.gap();
    // (nobody fires before seeing the other)
    for (const i of [0, 1]) if (mind.level[i]) fs[i].nextPrimary = mind.startsAt(i);
    if (film) film.ground = { step: mind.STEP, paths: mind.past, tall: mind.tall };
  }
  // fights without an end (cfg.endless) keep, by second, what each side took, got back and used
  if (cfg.endless) Object.assign(rep, { flow: [[], []], back: [[], []], uses: [[], []] });
  const gain = (t, i, v) => cfg.endless && v > 0 && rep.back[i].push([t, v]);

  /** Does an attack of side i land now? what = "p" (primary) or "a" (abilities). The rival's states and a blinded
   *  attacker change the chance set for the fighter. */
  function lands(i, what, t, x) {
    const j = 1 - i;
    // a building (or the Titan, as big as one) does not dodge
    if (prep[j].solid) return true;
    let p = sides[i].acc[what];
    if (p > 0) {
      if (still(j, t)) p = Math.max(p, rules.still);
      else {
        if (has(j, "slow", t)) p += rules.slow;
        if (has(j, "haste", t)) p -= rules.haste;
        // no bubble of shield around it: a smaller target, except for what takes in a lot of room (abilities
        // are slower to come, or follow the rival: half of it)
        const bare = WALK.BARE[sides[j].hero];
        const wide = WALK.wide(sides[i], x || {});
        if (bare && !wide) p -= rules.small * ((1 - bare) / 0.5) * (what === "a" ? 0.5 : 1);
        // who fights in the air, or flies fast, is harder to follow; who fires with both arms hardly moves
        if (prep[j].air && !wide) p -= prep[j].air.hard * (what === "a" ? 0.5 : 1);
        if (fs[j].run) p -= rules.haste;
        if (prep[j].arms && armsAt(j, t) === "both") p += rules.slow;
        const b = prep[i].bends;
        if (b && x && x.form && x.form.k === b.form) p += b.hard;
        p = Math.min(p, 100);
      }
      if (has(i, "blind", t)) p -= rules.blind;
    }
    // (the dice roll even when nothing can go wrong, so that the next attacks keep their luck)
    const roll = rand[i][what]() * 100;
    if (p >= 100) return true;
    rep.rolled = true;
    return roll < p;
  }

  /** The same, whoever plays: an attack played by somebody lands when it gets to where the rival is. x = what
   *  attacks: {form, mode} or {item}. Returns {hit, at: where it went (only when somebody plays)}. */
  function meets(i, what, t, x) {
    if (!mind || !mind.level[i] || prep[1 - i].solid) return { hit: lands(i, what, t, x), at: null };
    return mind.strike(t, i, x);
  }

  /** The states of a fighter that `gone` picks end now. */
  function lose(who, t, gone) {
    fs[who].statuses = fs[who].statuses.filter((x) => {
      if (!gone(x)) return true;
      if (x[4]) x[4].to = Math.min(x[4].to, t);
      return false;
    });
  }
  /** A stun stops what its target was doing: an ability about to go out, or one that only goes on while its user holds
   *  it (a channel). A mute stops some of them too. */
  function breakOff(t, who, st) {
    const f = fs[who];
    const c = f.casting;
    if (c && (st !== "mute" || (prep[who].items[c[0]].more || {}).muteStops)) {
      f.casting = null;
      f.busyUntil = t;
      // (some can be tried again at once)
      if ((prep[who].items[c[0]].more || {}).keeps) {
        f.ready[c[0]] = t;
        if (film) film.wait[who].push([t, prep[who].items[c[0]].key, t]);
      }
      if (f.use) Object.assign(f.use, { to: t, off: true });
      const u = f.log[f.log.length - 1];
      if (u) u.off = true;
      event(t, who, "cast", put(t_.eInterrupted, { l: prep[who].items[c[0]].label }));
    }
    const h = f.chan;
    if (h && h.until > t + EPS && (st !== "mute" || h.muteStops)) {
      f.chan = null;
      if (h.use) Object.assign(h.use, { to: t, off: true });
      fs[1 - who].dots = fs[1 - who].dots.filter((d) => !d.held);
      lose(who, t, (x) => x[3]);
      if (f.mode && f.mode.held) f.mode = null;
      h.bands.forEach((b) => (b.to = Math.min(b.to, t)));
      event(t, who, "cast", put(t_.eInterrupted, { l: h.label }));
    }
  }
  /** Share of its energy bar an ability has at second t, while it is not in use. */
  const tankAt = (i, n, t) => Math.min(1, fs[i].tank[n][0] + Math.max(t - fs[i].tank[n][1], 0) / prep[i].items[n].gauge.full);
  /** Puts away a weapon mode that runs on an energy bar: the bar fills up again from what is left. */
  function putAway(i, t) {
    const f = fs[i],
      m = f.mode;
    if (!m || m.tank == null) return;
    const { from, full } = prep[i].items[m.tank].gauge;
    const left = Math.max(m.until - t, 0) / m.whole;
    f.tank[m.tank] = [left, t];
    f.ready[m.tank] = t + Math.max(from - left, 0) * full;
    if (film) film.wait[i].push([t, prep[i].items[m.tank].key, f.ready[m.tank]]);
    m.band.to = Math.min(m.band.to, t);
    f.mode = null;
  }
  const modeOf = (i, t) => (fs[i].mode && fs[i].mode.until > t + EPS ? fs[i].mode : null);

  // ---- the distance

  /** Metres a second fighter i can do at second t (0 = it cannot move). */
  function speedAt(i, t) {
    const f = fs[i],
      p = prep[i];
    if (!p.speed || still(i, t) || f.holdT > t + EPS) return 0;
    if (f.casting && p.items[f.casting[0]].hold === "cast") return 0;
    let slow = 1,
      haste = 1;
    for (const x of f.statuses) {
      if (x[1] <= t + EPS) continue;
      if (x[0] === "slow") slow = Math.min(slow, x[2] ?? WALK.GUESS.slow);
      else if (x[0] === "haste") haste = Math.max(haste, x[2] ?? 1);
    }
    const held = f.chan && f.chan.until > t + EPS ? f.chan.pace : 1;
    return p.speed[f.share() < R.lowHp ? 1 : 0] * slow * haste * held * burden(i, t) * (mind && f.run ? p.runs.speed : 1);
  }
  /** How fighter i holds its guns now, when it walks with the arms that fire them: "both" (it hardly moves) or "one"
   *  (half the speed, half the shots); null = it is not firing them. */
  function armsAt(i, t) {
    const f = fs[i],
      p = prep[i];
    if (!p.arms || modeOf(i, t) || has(i, "disarm", t) || has(1 - i, "invisible", t) || (p.forms[1] && reaches(p.forms[1], gap))) return null;
    if (mind && mind.level[i]) return mind.hurries(t, i) ? "one" : "both";
    const w = f.want;
    return w && w.k !== "stay" && (gap > w.at + 0.5 || (w.k === "keep" && gap < w.at - 0.5)) ? "one" : "both";
  }
  /** What carrying its weapon leaves of the speed of fighter i: nothing is lost while the rival is out of its reach or
   *  out of sight. */
  function burden(i, t) {
    const p = prep[i];
    if (p.arms) return p.arms[armsAt(i, t)] || 1;
    if (!(p.armed < 1) || has(i, "disarm", t) || has(1 - i, "invisible", t) || bursting(i, t)) return 1;
    const far = Math.max(...p.forms.map((f) => f.reach ?? Infinity));
    // (a rifle being loaded is not held up with both hands)
    return gap > far + 1 ? 1 : fs[i].loadAt != null ? Math.max(p.armed, WALK.ARMED.share) : p.armed;
  }
  /** Is fighter i in a burst of speed? (It looks where it goes: no pace is lost backing away.) */
  const bursting = (i, t) => fs[i].burst > t + EPS;
  /** How the distance changes from now on, with each fighter going where it wants (m/s, negative = closer). */
  function walk(t) {
    const v = [0, 0];
    const hold = [false, false];
    const pace = [speedAt(0, t), speedAt(1, t)];
    const back = [0, 1].map((i) => (bursting(i, t) ? 1 : rules.back / 100));
    for (const i of [0, 1]) {
      const w = fs[i].want;
      // (nobody goes after a rival it cannot see)
      if (!w || w.k === "stay" || !pace[i] || has(1 - i, "invisible", t)) continue;
      if (gap > w.at + EPS) v[i] = -pace[i];
      else if (gap < w.at - EPS) v[i] = w.k === "keep" ? pace[i] * back[i] : 0;
      else hold[i] = true;
    }
    // whoever is where it wants follows the other one, as fast as it can
    for (const i of [0, 1]) if (hold[i] && !hold[1 - i]) v[i] = clamp(-v[1 - i], -pace[i], fs[i].want.k === "keep" ? pace[i] * back[i] : 0);
    // (a wall behind it)
    for (const i of [0, 1]) if (v[i] > 0 && fs[i].fenced > t + EPS) v[i] = 0;
    // (in the air, pushed away)
    for (const i of [0, 1]) if (fs[i].thrown && fs[i].thrown.to > t + EPS) v[i] = fs[i].thrown.v;
    if (film) {
      const was = film.path[film.path.length - 1];
      const same = (a, b) => Math.abs(a[0] - b[0]) < EPS && Math.abs(a[1] - b[1]) < EPS;
      if (!was || !same(was.v, v) || !same(was.pace, pace)) film.path.push({ t, gap, v, pace });
    }
    return Math.abs(v[0] + v[1]) < EPS ? 0 : v[0] + v[1];
  }
  /** The distances at which something changes: what each one wants, how far each attack gets, and the conditions. */
  const marks = !live ? [] : [...new Set(prep.flatMap((p) => [p.want && p.want.at, ...(p.items.some((x) => x.more && x.more.giant) ? [WALK.GIANT.reach, WALK.GIANT.reach - 2] : []), ...p.items.map((x) => x.left && x.left.near), ...(p.forms || []).flatMap((f) => [f.reach, f.reach != null && p.armed < 1 ? f.reach + 1 : null, f.from]), ...p.items.flatMap((it) => [it.reach, it.longer, ...it.when.flat().filter((c) => c.k === "dist").map((c) => c.v)])]))].filter((x) => x != null && x >= 0).sort((a, b) => a - b);
  /** How many of them the distance is beyond. */
  const passed = () => {
    let n = 0;
    while (n < marks.length && marks[n] < gap - EPS) n++;
    return n;
  };
  const mark = (t) => {
    const last = rep.gap[rep.gap.length - 1];
    if (quiet || (last[0] === t && last[1] === gap)) return;
    rep.gap.push([t, gap]);
  };
  /** Brings the distance up to second t; on a mark it is exactly that (no crumbs left by the sums). */
  function moveTo(t) {
    if (mind) {
      mind.advance(t);
      gap = mind.gap();
      mark(t);
    } else if (drift) {
      gap = Math.max(gap + drift * (t - gapT), 0);
      const m = marks.find((x) => Math.abs(x - gap) < 1e-5);
      if (m != null) gap = m;
    }
    gapT = t;
  }
  /** Decides how both move from now on. Returns the second at which the distance gets to the next mark. */
  function steer(t) {
    const was = drift;
    drift = walk(t);
    if (drift !== was) mark(t);
    if (!drift) return Infinity;
    const next = drift < 0 ? marks.filter((x) => x < gap - 1e-5).pop() : marks.find((x) => x > gap + 1e-5);
    return next == null ? Infinity : t + (next - gap) / drift;
  }
  /** The rival of side i is pushed away by a shot of a form that does that: less from afar. */
  function shove(t, i, form, label) {
    const j = 1 - i;
    if (prep[j].solid || !prep[j].speed || STEADY.includes(sides[j].hero) || has(j, "controlImmune", t)) return;
    const m = PUSH.most * pelletShare(gap) * Math.max(1 - Math.pow(gap / (form.range || 10), 2), 0);
    if (m < 0.3) return;
    drive(t, j, m, label);
  }
  /** Fighter j goes m metres back. */
  function drive(t, j, m, label) {
    if (prep[j].solid || !prep[j].speed || STEADY.includes(sides[j].hero) || has(j, "controlImmune", t)) return;
    mark(t);
    fs[j].thrown = { to: t + PUSH.time, v: m / PUSH.time, u: mind ? mind.away(j) : null };
    event(t, j, "info", put(t_.ePushed, { l: label, d: fmtNum(m, 1) }));
  }
  /** Fighter i gets itself away from the rival: up to m metres at v m/s. Returns where it goes, or null. */
  function fling(t, i, m, v, label) {
    const way = mind ? mind.escape(i, m) : { u: null, m: Math.min(m, Math.max(30 - gap, 0)) };
    if (way.m < 1 || still(i, t)) return null;
    mark(t);
    // (in whole steps of the ground's clock)
    const n = mind ? Math.max(Math.round(way.m / v / mind.STEP), 1) * mind.STEP : way.m / v;
    fs[i].thrown = { to: t + n, v: way.m / n, u: way.u };
    event(t, i, "info", put(t_.eAway, { l: label, d: fmtNum(way.m, 0) }));
    return way;
  }
  /** The hook of side i drags the rival towards it. */
  function drag(t, i, label) {
    const j = 1 - i;
    const m = gap - WALK.PULL.to;
    if (prep[j].proof || prep[j].solid || has(j, "controlImmune", t)) return void event(t, j, "state", put(t_.eNoDrag, { l: label }));
    if (m < 0.5) return;
    mark(t);
    const n = mind ? Math.max(Math.round(m / WALK.PULL.v / mind.STEP), 1) * mind.STEP : m / WALK.PULL.v;
    fs[j].thrown = { to: t + n, v: mind ? m / n : -m / n, u: mind ? mind.away(j).map((x) => -x) : null };
    event(t, j, "info", put(t_.eDragged, { l: label, d: fmtNum(WALK.PULL.to, 0) }));
  }
  /** Fighter i hurts itself. It can fall by it: `down` says who did. */
  let down = null;
  function harm(t, i, amount, label) {
    const f = fs[i];
    if (amount <= 0 || has(i, "invincible", t)) return;
    const st = statsAt(i, t);
    const [sl, hl] = hitOnce(amount, f.h, f.s, st.shieldFirst);
    f.h -= hl;
    f.s -= sl;
    point(i, t);
    frame(t, "self", i, { v: sl + hl });
    event(t, i, "hit", put(t_.eSelf, { l: label, d: fmtInt(sl + hl), r: fmtInt(Math.max(f.h + f.s, 0)) }));
    if (!alive(f.shieldFirst, f.h, f.s)) down = i;
  }
  /** An ability that takes its user to the rival. */
  function carry(t, i, item) {
    if (item.carry == null || gap <= WALK.GUESS.touch || !fs[i].want || fs[i].want.k === "stay") return;
    mark(t);
    const was = gap;
    gap = Math.max(WALK.GUESS.touch, gap - item.carry);
    if (mind) mind.leap(t, i, gap);
    mark(t);
    frame(t, "leap", i, { key: item.key, from: was, to: gap, cast: item.cast });
    event(t, i, "info", put(t_.eCloser, { l: item.label, d: fmtNum(gap, 1) }));
  }
  /** Is the rival where ability or card `it` of side i gets? One that only moves or arms its user still needs it. */
  const inRange = (i, it) => (it.aims || it.shots ? reaches(it, gap) : it.carry == null || fs[i].want.k === "stay" || gap <= it.carry + (it.longer ?? WALK.GUESS.touch) + EPS);

  function addStatus(t, who, st, dur, label, val, held) {
    if (prep[who].solid) return void event(t, who, "state", put(t_.eBuilding, { l: label, s: t_.states[st] || st }));
    if (purgeable(st) && has(who, "controlImmune", t)) return void event(t, who, "state", put(t_.eImmune, { l: label, s: t_.states[st] }));
    const until = t + dur;
    const band = { side: who, label: t_.states[st], st, from: t, to: until };
    fs[who].statuses.push([st, until, val, held, band]);
    if (live) {
      if (st === "stun" || st === "freeze" || st === "mute") breakOff(t, who, st);
    } else if (st === "stun" || st === "freeze") {
      // a stun interrupts a cast in progress (its cooldown is already spent)
      const c = fs[who].casting;
      if (c) {
        fs[who].casting = null;
        fs[who].busyUntil = t;
        event(t, who, "cast", put(t_.eInterrupted, { l: prep[who].items[c[0]].label }));
      }
    }
    rep.bands.push(band);
    event(t, who, "state", put(t_.eState, { s: t_.states[st], d: fmtNum(dur, 1), l: label }));
  }

  /** One hit from side a on the other: an ability's amount, or the primary attack when null. True when the target falls. */
  function hit(t, a, amount, type, src, form, wall, say, part) {
    const b = 1 - a;
    const label = say ? put(say, { l: rep.sources[a][src].label }) : rep.sources[a][src].label;
    if (!wall && has(b, "invincible", t)) {
      event(t, b, "hit", put(t_.eInvincible, { l: label }));
      frame(t, "hurt", a, { src, v: 0, type, none: true });
      return false;
    }
    const ast = statsAt(a, t),
      bst = statsAt(b, t);
    const value = prep[a].value;
    const primary = amount == null;
    const mode = modeOf(a, t);
    let base = amount,
      ty = type || value.type,
      bow = false,
      swing = false;
    if (form) {
      base = formBase(form, gap);
      ty = form.type;
      bow = form.bow;
      swing = !!form.swing;
      // a group of creeps hits with as many as are still standing
      if (prep[a].pack > 1) base *= Math.max(1, Math.ceil(fs[a].share() * prep[a].pack - 1e-6));
    } else if (primary) {
      base = valBase(value, sides[a].sl, sides[a].level);
      ty = value.type;
      bow = !!value.bow;
      swing = !!value.swing;
      if (mode) {
        if (mode.damage != null) {
          base = mode.damage;
          bow = swing = false;
        }
        if (mode.type) ty = mode.type;
      }
    }
    // Artheya's bow: Power Draw from the time since the previous arrow (the first one gets the full bonus);
    // Niederhorn's sword: the share of its damage that the time since the previous swing says
    let pull = 1;
    if (primary && (bow || swing)) {
      const since = fs[a].lastPrimary == null ? Infinity : t - fs[a].lastPrimary;
      pull = bow ? tension(since) : swingMult(since);
      fs[a].lastPrimary = t;
    }
    let v = aggregate(
      base,
      wall ? [] : bst.mods.filter((m) => isTaken(m, ty))
    );
    v *= ast.get("attack." + ty);
    if (ast.tags.has("berserk") && fs[a].share() < R.berserkBelow) v *= R.berserk;
    if (ast.tags.has("near") && gap <= R.rangeM) v *= R.range;
    if (ast.tags.has("far") && gap > R.rangeM) v *= R.range;
    if (!wall) v *= versus(ast, bst);
    if (!wall && bst.tags.has("invincible")) v = 0;
    if (primary) v *= (form ? 1 : prep[a].primaryMult) * (mode ? mode.mult : 1) * pull;
    if (part != null) v *= part;
    if (live) for (const x of fs[a].statuses) if (x[0] === "weak" && x[1] > t + EPS) v *= x[2];
    if (wall) {
      wall.took += v;
      wall.band.to = Math.max(wallEnd(wall), t);
      frame(t, "held", a, { src, v });
      event(t, b, "hit", put(t_.eHeld, { w: wall.label, l: label, d: fmtInt(v), r: fmtInt(wallLeft(wall, t)) }));
      if (wall.firm && wall.took >= wall.max) fellWall(t, b);
      return false;
    }
    const fb = fs[b];
    const [sl, hl] = hitOnce(v, fb.h, fb.s, bst.shieldFirst);
    fb.h -= hl;
    fb.s -= sl;
    const dealt = sl + hl;
    rep.dealt[a] += dealt;
    if (mind) mind.hurt(t, b, dealt);
    rep.sources[a][src].damage += dealt;
    frame(t, "hurt", a, { src, v: dealt, s: sl, h: hl, type: ty });
    if (primary) {
      rep.hits[a]++;
      // life steal gives shield back to the attacker
      if (ast.tags.has("vampirism")) {
        const back = dealt * (attr(ast, "vamp", 0) + attr(bst, "vamp.taken", 0));
        if (back > 0) {
          gain(t, a, Math.min(back, fs[a].maxS - fs[a].s));
          fs[a].s = Math.min(fs[a].s + back, fs[a].maxS);
          point(a, t);
        }
      }
    }
    point(b, t);
    event(t, b, "hit", put(t_.eHit, { l: label, d: fmtInt(dealt), r: fmtInt(Math.max(fb.h + fb.s, 0)) }));
    if (has(b, "deathProof", t)) {
      if (!alive(fb.shieldFirst, fb.h, fb.s)) {
        fb.h = Math.max(fb.h, 1);
        fb.s = Math.max(fb.maxS * 0.19, fb.s);
        point(b, t);
        event(t, b, "state", t_.eDeathProof);
      }
      if (fb.share() < 0.05 && !has(b, "invincible", t)) addStatus(t, b, "invincible", 3, t_.states.deathProof);
    }
    if (cfg.endless) {
      // (only the damage matters: whoever falls goes on with full health)
      rep.flow[b].push([t, rep.dealt[a]]);
      if (!alive(fb.shieldFirst, fb.h, fb.s)) [fb.h, fb.s] = [fb.maxH, fb.maxS];
    }
    if (!alive(fb.shieldFirst, fb.h, fb.s)) return true;
    if (dealt > 0 && fs[a].armed.length) {
      const armed = fs[a].armed;
      fs[a].armed = [];
      for (const [idx, s2] of armed) if (applyActs(t, a, prep[a].items[idx], s2, actAims)) return true;
    }
    return false;
  }

  function heal(t, healer, to, base, src) {
    if (has(to, "noHeal", t) || base <= 0) return;
    const hst = statsAt(healer, t),
      tst = statsAt(to, t);
    const total = Math.max(attr(tst, "heal.taken", base), 0) * attr(hst, "heal", 1);
    const f = fs[to];
    const toH = Math.min(Math.max(f.maxH - f.h, 0), total);
    const toS = Math.min(Math.max(f.maxS - f.s, 0), total - toH);
    f.h += toH;
    f.s += toS;
    gain(t, to, toH + toS);
    if (toH + toS > 0) {
      rep.healed[to] += toH + toS;
      rep.sources[healer][src].heal += toH + toS;
      point(to, t);
      frame(t, "heal", to, { v: toH + toS, src });
      event(t, to, "heal", put(t_.eHeal, { l: rep.sources[healer][src].label, d: fmtInt(toH + toS) }));
    }
  }

  // ---- a barrier on the ground: it holds the rival's shots, gets weaker as time goes by, and gives nothing back

  /** When it ends: its time, sooner the more it has held. */
  const wallEnd = (w) => (w.firm ? w.from + w.dur : w.from + w.dur * Math.max(1 - w.took / w.max, 0));
  const wallLeft = (w, t) => Math.max(w.max * (w.firm ? 1 : 1 - (t - w.from) / w.dur) - w.took, 0);
  /** o = {half, ahead, firm (it keeps its strength until its time is over), solid (nobody walks through it), tower (it
   *  holds a tower's shots), gun (Smith's turret, with him on it), fence (behind the rival)}. */
  function raise(t, i, item, a, o = {}) {
    if (fs[i].wall) fellWall(t, i);
    const band = { side: i, label: item.label, st: null, from: t, to: t + a.dur };
    rep.bands.push(band);
    const half = o.half || BARRIER.half;
    const ahead = o.fence ? gap + 2.5 : Math.min(o.ahead || BARRIER.ahead, gap / 2);
    const spot = mind ? mind.wall(i, ahead, half) : null;
    fs[i].wall = Object.assign({ from: t, dur: a.dur, max: a.amount, took: 0, ahead, spot, band, label: item.label }, o);
    if (o.gun) fs[i].astride = t;
    frame(t, "wall", i, { key: item.key, band, ahead, half, spot, solid: !!o.solid, gun: !!o.gun });
  }
  function fellWall(t, i) {
    const w = fs[i].wall;
    w.band.to = Math.min(w.band.to, t);
    event(t, i, "state", put(t_.eWallGone, { w: w.label, d: fmtInt(Math.min(w.took, w.max)) }));
    fs[i].wall = null;
    // Smith is on foot again, with his own gun
    if (w.gun && fs[i].mode && fs[i].mode.gun) {
      fs[i].mode.band.to = Math.min(fs[i].mode.band.to, t);
      fs[i].mode = null;
      fs[i].holdT = t;
      fs[i].nextPrimary = Math.max(fs[i].nextPrimary, t + 0.4);
    }
  }
  /** The rival's barrier that an attack of side i runs into, if any. x = {form} of the primary attack or {item}. */
  function walled(t, i, x) {
    const w = fs[1 - i].wall;
    if (!w || wallEnd(w) <= t + EPS || (prep[i].unit && !(prep[i].structure && w.tower))) return null;
    // an arm of the colossus; a grenade set off over it; on a clock, the rival has gone round the turret's shield
    if (x.giant || (x.form && x.form.k === prep[i].over) || (!mind && w.gun && t > w.from + 4)) return null;
    if (!mind && w.fence) return null;
    if (x.item) {
      const it = x.item;
      const s = it.key[0] === "s" ? WALK.shapes(sides[i], it.key)[0] || {} : null;
      // a card, a leap, a wave on the ground, what strikes all around or falls from above: not a shot
      if (!s || !it.aims || it.carry != null || (it.more && it.more.wave) || s.anchor === "aim" || (s.anchor === "self" && s.shape === "circle")) return null;
    } else if (x.form && x.form.reach != null && x.form.reach <= BARRIER.hand) return null;
    return (w.spot ? mind.behind(1 - i, w.spot) : gap > w.ahead + EPS) ? w : null;
  }
  /** Where a shot of side i stops at it. */
  const wallPoint = (w, i) => (w.spot ? mind.behind(1 - i, w.spot) || w.spot.at : null);

  /** Applies the actions of `item` (used by side i) that `pick` selects. True when the enemy falls. */
  function applyActs(t, i, item, src, pick, missed, where) {
    const j = 1 - i;
    // an area that holds whoever is in it (Zone of fear)
    const trap = live && mind && mind.level[j] && item.more && item.more.zoneStates && !missed ? mind.zone(t, i, item, where, t + Math.max(...item.acts.map((a) => a.dur || 0))) : null;
    if (trap) traps.push({ zone: trap, j, until: trap.to, fx: item.acts.filter((a) => a.do === "effect" && !a.me).map((a) => a.fx) });
    const had = trap ? new Set(fs[j].statuses) : null;
    const held = !!(live && item.more && item.more.channel);
    const bandsFrom = rep.bands.length;
    if (held) fs[i].chan = { until: t + Math.max(...item.acts.filter((a) => a.do === "dot").map((a) => a.dur)), label: item.label, muteStops: !!item.more.muteStops, pace: item.held, bands: [], use: fs[i].use };
    if (held && fs[i].use) fs[i].use.to = fs[i].chan.until;
    for (const a of item.acts) {
      if (!pick(a)) continue;
      const to = a.me ? i : j;
      // a use that missed still does what it does to its user, and leaves its area on the ground
      if (missed && onUse(a)) continue;
      if (a.do === "damage") {
        // several hits in a row: each one may land or not
        const each = !!live && a.hits > 1 && !item.nextHit;
        const first = a.delay > EPS ? 0 : 1;
        for (let k = first; k < a.hits; k++) fs[i].pending.push([t + a.delay + a.every * k, a.amount, a.type, src, each, item]);
        if (first === 1) {
          const m = each ? meets(i, "a", t, { item }) : null;
          if (m && !m.hit) frame(t, "miss", i, { src, at: m.at });
          else if (hit(t, i, a.amount, a.type, src)) return true;
        }
      } else if (a.do === "dot") {
        // (missiles that follow the rival take their time to get there)
        const way = live && a.homing ? gap / WALK.HOMING : 0;
        const start = t + a.delay + way;
        if (way) frame(t, "swarm", i, { key: item.key, to: start, till: start + a.dur });
        const band = { side: j, label: put(t_.bDot, { l: item.label }), st: null, from: start, to: start + a.dur };
        const ground = live && a.zone && !a.homing && !prep[j].solid;
        // (somebody who plays walks out of it when it can)
        const zone = ground && mind && mind.level[j] ? mind.zone(t, i, item, where, start + a.dur) : null;
        const stay = ground && !zone ? (item.stay ?? null) : null;
        if (stay != null && stay <= EPS) continue;
        fs[j].dots.push({ zone, dps: a.dps, type: a.type, until: start + a.dur, next: start + a.tick, tick: a.tick, src, stay, held, poison: a.poison, band, label: item.label });
        rep.bands.push(band);
        frame(start, "area", i, { key: item.key, band, zone: !!a.zone, ground: zone });
      } else if (a.do === "heal") heal(t, i, to, a.amount, src);
      else if (a.do === "hot") {
        const band = { side: to, label: put(t_.bHot, { l: item.label }), st: null, from: t, to: t + a.dur };
        const hot = { hps: a.share ? a.share * (fs[to].maxH + fs[to].maxS) : a.hps, until: t + a.dur, next: t + 1, src, healer: i };
        const ring = live && item.more && item.more.field;
        // a field on the ground heals at once and then every second, whoever is still in it
        if (ring) Object.assign(hot, { until: t + a.dur - 0.5, next: t, end: t + a.dur, now: ring.now, spot: mind ? { at: mind.posAt(i, t), r: lv(ring.radius, item.sl) } : null, from: t, band, label: item.label });
        fs[to].hots.push(hot);
        rep.bands.push(band);
        frame(t, "aura", i, { key: item.key, band });
      } else if (a.do === "barrier") raise(t, i, item, a, { half: a.half, tower: a.tower });
      else if (a.do === "turret") raise(t, i, item, a, { half: 1.5, ahead: 1.2, gun: true });
      else if (a.do === "fence") {
        // behind who is held in the zone of fear, or in front of its user
        const behind = has(j, "mute", t) && fs[i].log.some((u) => (prep[i].items[u.idx].more || {}).zoneStates && t < u.land + 10);
        if (behind) fs[j].fenced = t + a.dur;
        raise(t, i, item, a, { half: 8.4, firm: true, solid: true, tower: true, fence: behind });
        event(t, i, "info", put(behind ? t_.eFenced : t_.eShelter, { l: item.label }));
      }
      else if (a.do === "boost") {
        const n = prep[i].items.indexOf(item);
        const { from, full } = item.gauge;
        const share = tankAt(i, n, t);
        const dur = Math.min(share * a.lasts, BURST);
        const left = share - dur / a.lasts;
        fs[i].tank[n] = [left, t + dur];
        fs[i].ready[n] = t + dur + Math.max(from - left, 0) * full;
        fs[i].burst = t + dur;
        if (film) film.wait[i].push([t, item.key, fs[i].ready[n]]);
        addStatus(t, i, "haste", dur, item.label, a.speed);
      }
      else if (a.do === "shield") {
        const f = fs[to];
        const add = Math.min(Math.max(f.maxS - f.s, 0), a.amount);
        f.s += add;
        gain(t, to, add);
        rep.sources[i][src].heal += add;
        point(to, t);
        frame(t, "heal", to, { v: add, src });
        event(t, to, "heal", put(t_.eShield, { l: item.label, d: fmtInt(add) }));
      } else if (a.do === "effect" && prep[to].solid) {
        // a building or the Titan takes no effects
      } else if (a.do === "effect") {
        const until = t + (a.dur ?? Infinity);
        fs[to].effects = fs[to].effects.filter((e) => e[0] !== a.fx);
        fs[to].effects.push([a.fx, a.level, until, !!a.poison]);
        // the states the effect brings; a band for the effect only when it is not already drawn as a state
        let asState = a.dur != null && item.acts.some((x) => x.do === "status" && Math.abs(x.dur - a.dur) < 1e-6);
        for (const st of K.effects[a.fx].states) {
          asState = true;
          if (item.acts.some((x) => x.do === "status" && x.st === st)) continue;
          addStatus(t, to, st, a.dur ?? cfg.maxTime, item.label, item.pace && item.pace[st]);
        }
        if (a.dur != null && !asState) rep.bands.push({ side: to, label: item.label, st: null, from: t, to: until });
        if (a.dur != null) frame(t, a.me ? "aura" : "mark", i, { key: item.key, band: { from: t, to: until } });
      } else if (a.do === "status") {
        const dur = live && !trap && !a.me && item.more && item.more.zoneStates && item.stay != null ? Math.min(a.dur, item.stay) : a.dur;
        if (dur > EPS) addStatus(t, to, a.st, dur, item.label, a.val ?? (item.pace && item.pace[a.st]), held && a.me);
      } else if (a.do === "mode") {
        putAway(i, t);
        const n = live && item.gauge ? prep[i].items.indexOf(item) : -1;
        const dur = n >= 0 ? a.dur * tankAt(i, n, t) : a.dur;
        const band = { side: i, label: item.label, st: null, from: t, to: t + dur };
        frame(t, "mode", i, { key: item.key, band, fires: a.damage != null || a.interval != null });
        fs[i].mode = { key: item.key, until: t + dur, interval: a.interval, damage: a.damage, mult: a.mult, type: a.type, held, mend: (live && item.more && lv(item.more.mend, item.sl)) || 0, both: !!(item.more && item.more.mend) && sides[i].mast[2] === 0 && sides[i].level >= 15, src, reach: live && item.more && item.more.giant ? WALK.GIANT.reach : (item.reach ?? null), longer: item.longer ?? null, gun: !!(live && item.more && item.more.turret), giant: !!(live && item.more && item.more.giant), band };
        if (fs[i].mode.giant && fs[i].want && fs[i].want.k !== "stay") {
          fs[i].want = { k: "in", at: WALK.GIANT.reach - 2, auto: true };
          fs[i].stepAt = t + 1.2;
        }
        if (n >= 0) {
          Object.assign(fs[i].mode, { tank: n, whole: a.dur, band });
          fs[i].ready[n] = t + dur + item.gauge.from * item.gauge.full;
          if (film) film.wait[i].push([t, item.key, fs[i].ready[n]]);
        }
        rep.bands.push(band);
        if (a.interval != null) fs[i].nextPrimary = Math.min(fs[i].nextPrimary, t + a.interval);
      } else if (a.do === "cleanse") cleanse(t, to, item.label);
    }
    if (trap) traps[traps.length - 1].states = fs[j].statuses.filter((x) => !had.has(x));
    if (held && fs[i].chan) fs[i].chan.bands = rep.bands.slice(bandsFrom).filter((b) => b.side === i || !b.st);
    return false;
  }

  /** Whoever walked out of an area that held it is free of what the area did. */
  const traps = [];
  function walkOut(t) {
    for (let n = traps.length - 1; n >= 0; n--) {
      const z = traps[n];
      if (t < z.until - EPS && mind.inside(z.zone, z.j)) continue;
      if (t < z.until - EPS) {
        lose(z.j, t, (x) => z.states.includes(x));
        fs[z.j].effects = fs[z.j].effects.filter((e) => !z.fx.includes(e[0]));
      }
      traps.splice(n, 1);
    }
  }

  /** The part of an ability that its one roll decides (areas and volleys have their own ways). */
  const onUse = (a) => actAims(a) && !(a.do === "dot" && a.zone) && !(a.do === "damage" && a.hits > 1);

  function cleanse(t, to, label) {
    const f = fs[to];
    lose(to, t, (s) => purgeable(s[0]));
    frame(t, "clean", to);
    if (live) {
      f.dots.forEach((d) => d.poison && (d.band.to = Math.min(d.band.to, t)));
      f.dots = f.dots.filter((d) => !d.poison);
      f.effects = f.effects.filter((e) => !e[3]);
    }
    event(t, to, "state", put(t_.eCleanse, { l: label }));
  }

  /** Seconds from going out to getting to the rival, of what travels apart from its cast. */
  const travel = (it, d) => (it.more && it.more.wave ? d / lv(it.more.wave, it.sl) : it.more && it.more.flies ? d / it.more.flies : 0);
  /** What is thrown in a straight line gets to the rival: it goes on to the end of its range, turns and comes straight
   *  back to the hand. It can hit on each way. True when the enemy falls. */
  function passes(t, i, item, src, out) {
    const a = item.acts.find((x) => x.do === "damage");
    const played = mind && mind.level[i];
    const far = Math.max(item.range || 0, 1);
    const m = mind || !item.sure ? meets(i, "a", t, { item }) : null;
    const missed = !item.sure && ((m && !m.hit) || gap > far + EPS);
    const past = Math.max(far - gap, 0);
    // turn = when it turns, end = where (only when somebody plays); back = when it gets to the rival again
    const leg = { out, far, turn: t + (a && a.own ? a.every / 2 : past / item.more.flies), past, end: played ? mind.ahead(i, t - out, (m && m.at) || mind.posAt(1 - i, t), far) : null, back: null, hit: false };
    if (missed) {
      event(t, i, "cast", put(t_.eMissed, { l: item.label }));
      frame(t, "miss", i, { src });
      rep.sources[i][src].miss = (rep.sources[i][src].miss || 0) + 1;
    }
    frame(t, "land", i, { key: item.key, missed, cast: item.cast, gap, at: m && m.at, leg });
    if (a && a.hits > 1) fs[i].legs.push([leg.turn, leg, item, src, a]);
    if (!missed && a && hit(t, i, a.amount, a.type, src)) return true;
    return applyActs(t, i, item, src, (x) => x.do !== "damage", missed, m && m.at);
  }
  /** It turns (its second way back starts), or gets to the rival on that way. True when the enemy falls. */
  function comesBack(t, i, [, leg, item, src, a]) {
    const played = mind && mind.level[i];
    if (leg.back == null) {
      leg.back = t + (a.own ? a.every / 2 : (leg.end ? mind.off(1 - i, leg.end) : leg.past) / item.more.flies);
      fs[i].legs.push([leg.back, leg, item, src, a]);
      if (mind) mind.returns(t, i, leg.back);
      return false;
    }
    leg.hit = prep[1 - i].solid || (played ? mind.crosses(i, leg.end, item) : meets(i, "a", t, { item }).hit);
    if (!leg.hit) {
      event(t, i, "cast", put(t_.eMissed, { l: put(t_.eBack, { l: item.label }) }));
      return false;
    }
    if (hit(t, i, a.amount, a.type, src, null, null, t_.eBack)) return true;
    return applyActs(t, i, item, src, (x) => onUse(x) && x.do === "effect");
  }

  /** A strike from the sky, weaker far from its middle, that also hurts who called it: aimed a little behind the rival
   *  when that keeps its user out of it. True when the enemy falls. */
  const SKY = { r: 18, full: 9, least: 0.3 };
  const fade = (d) => (d > SKY.r ? 0 : d <= SKY.full ? 1 : 1 - ((1 - SKY.least) * (d - SKY.full)) / (SKY.r - SKY.full));
  function strikes(t, i, item, src) {
    const j = 1 - i;
    const m = mind || !item.sure ? meets(i, "a", t, { item }) : null;
    const past = clamp(SKY.r + 1 - gap, 0, 7);
    let at = null,
      theirs = m && !m.hit ? 0 : 1,
      mine = fade(gap + past);
    if (mind && mind.level[i]) {
      const to = m.at || mind.posAt(j, t);
      at = mind.ahead(i, t, to, mind.off(i, to) + past);
      theirs = fade(mind.off(j, at));
      mine = fade(mind.off(i, at));
    } else if (theirs) theirs = fade(past);
    const missed = theirs <= 0;
    if (missed) {
      event(t, i, "cast", put(t_.eMissed, { l: item.label }));
      frame(t, "miss", i, { src });
      rep.sources[i][src].miss = (rep.sources[i][src].miss || 0) + 1;
    }
    frame(t, "land", i, { key: item.key, missed, cast: item.cast, gap, at });
    const a = item.acts.find((x) => x.do === "damage");
    if (a && mine > 0) harm(t, i, a.amount * statsAt(i, t).get("attack." + a.type) * mine, item.label);
    if (a && !missed && hit(t, i, a.amount, a.type, src, null, null, null, theirs)) return true;
    return applyActs(t, i, item, src, (x) => x !== a, missed, at);
  }

  // ---- what is left on the ground and waits for the rival: a mine, a time trap, a core about to blow up

  const left = [];
  function leave(t, i, idx, src) {
    const item = prep[i].items[idx];
    const { kind, near, radius, lasts } = item.left;
    const m = kind === "trap" ? null : meets(i, "a", t, { item });
    const at = !mind ? null : kind === "trap" ? mind.posAt(i, t) : m.at || mind.posAt(1 - i, t);
    // without anybody playing, the dice have already said whether the rival is in it
    const sure = kind !== "trap" && !(mind && mind.level[i]);
    if (sure && !m.hit) {
      event(t, i, "cast", put(t_.eMissed, { l: item.label }));
      frame(t, "miss", i, { src });
      rep.sources[i][src].miss = (rep.sources[i][src].miss || 0) + 1;
      return false;
    }
    const z = { kind, i, item, src, at, arm: t + item.arm, until: t + item.arm + lasts, near, radius, sure };
    left.push(z);
    fs[i].wake.push(z.arm, z.until);
    frame(t, "left", i, { key: item.key, z });
    if (mind) mind.waits(t, z);
    if (kind !== "core") event(t, i, "info", put(t_.eLeft, { l: item.label, s: fmtNum(item.arm, 1) }));
    return false;
  }
  const beside = (z, r) => z.sure || (mind ? mind.off(1 - z.i, z.at) <= r && mind.high(1 - z.i, now()) < 3 : gap <= r + EPS);
  let clock = 0;
  const now = () => clock;
  /** Does something on the ground go off now? */
  const stirs = (t) => left.some((z) => t >= z.arm - EPS && (t >= z.until - EPS || beside(z, z.near)));
  /** Sets off what has the rival beside it. Returns who brought the other down with it, or null. */
  function springs(t) {
    for (let n = left.length - 1; n >= 0; n--) {
      const z = left[n],
        j = 1 - z.i;
      if (t < z.arm - EPS || (t < z.until - EPS && !beside(z, z.near))) continue;
      const late = t >= z.until - EPS && !beside(z, z.near);
      left.splice(n, 1);
      z.end = t;
      if (z.zone) z.zone.to = t;
      if (late && z.kind !== "core") continue;
      const hits = beside(z, z.radius);
      z.off = true;
      frame(t, "spring", z.i, { key: z.item.key, z, missed: !hits });
      if (!hits) {
        event(t, z.i, "cast", put(t_.eMissed, { l: z.item.label }));
        rep.sources[z.i][z.src].miss = (rep.sources[z.i][z.src].miss || 0) + 1;
        continue;
      }
      if (z.kind !== "core") event(t, j, "info", put(t_.eStepped, { l: z.item.label }));
      if (applyActs(t, z.i, z.item, z.src, () => true, false, z.at)) return z.i;
    }
    return null;
  }

  /** The use of item idx of side i lands. True when the enemy falls. */
  function land(t, i, idx, arrived) {
    const item = prep[i].items[idx];
    const src = fs[i].itemSrc[idx];
    if (live) {
      if (fs[i].flee && item.more && item.more.hook) {
        fs[i].flee = false;
        const way = fling(t, i, item.acts.find((a) => a.do === "flee").m, WALK.PULL.v, item.label);
        frame(t, "hook", i, { key: item.key, to: way && fs[i].thrown.to, u: way && way.u, m: way && way.m });
        return false;
      }
      if (item.left) return leave(t, i, idx, src);
      carry(t, i, item);
      // (a dash that began out of reach)
      if (item.more && item.more.first && item.carry != null && gap > WALK.GUESS.touch + 1.5 && fs[i].want && fs[i].want.k !== "stay") {
        event(t, i, "cast", put(t_.eShort, { l: item.label }));
        return false;
      }
      if (item.hold === "use") fs[i].holdT = t + Math.max(0, ...item.acts.map((a) => (isFinite(a.dur ?? Infinity) ? a.dur : 0)));
      // a wave on the ground takes its time to get to the rival
      if (!arrived && item.more && item.more.wave) {
        fs[i].flying.push([t + gap / lv(item.more.wave, item.sl), idx]);
        frame(t, "wave", i, { key: item.key, to: t + gap / lv(item.more.wave, item.sl) });
        return false;
      }
      if (!arrived && item.more && item.more.flies) {
        fs[i].flying.push([t + travel(item, gap), idx, travel(item, gap)]);
        return false;
      }
      if (item.feet) {
        // everyone in the blast: its user gets rid of the control states and is immune for a moment, the rival slows down
        const near = gap <= item.feet.radius;
        if (item.feet.me || near) {
          cleanse(t, i, item.label);
          addStatus(t, i, "controlImmune", item.feet.immune, item.label);
        }
        if (item.feet.me && !near) return false;
      }
      if (!item.nextHit) {
        const wall = walled(t, i, { item });
        if (wall && item.more && item.more.through) {
          // what goes through it hurts it, and goes on
          for (const a of item.acts) if (a.do === "damage") hit(t, i, a.amount, a.type, src, null, wall);
        } else if (wall) {
          frame(t, "land", i, { key: item.key, missed: true, held: true, cast: item.cast, gap, at: wallPoint(wall, i) });
          rep.sources[i][src].miss = (rep.sources[i][src].miss || 0) + 1;
          rep.rolled = true;
          // (what comes back stops at it: it never gets behind the rival)
          for (const a of item.acts) if (a.do === "damage") hit(t, i, a.amount * (item.more && item.more.flies ? 1 : a.hits), a.type, src, null, wall);
          if (!item.acts.some((a) => a.do === "damage")) event(t, 1 - i, "hit", put(t_.eHeld, { w: wall.label, l: item.label, d: 0, r: fmtInt(wallLeft(wall, t)) }));
          return applyActs(t, i, item, src, (a) => !!a.me && !(item.more && item.more.first));
        }
        if (item.more && item.more.flies) return passes(t, i, item, src, arrived);
        const aimed = !(item.feet && item.feet.me) && item.acts.some((a) => onUse(a) || (mind && a.do === "dot" && a.zone));
        if (item.more && item.more.own) return strikes(t, i, item, src);
        const m = aimed && (mind || !item.sure) ? meets(i, "a", t, { item }) : null;
        const missed = !!m && !m.hit && !item.sure && item.acts.some(onUse);
        if (missed) {
          event(t, i, "cast", put(t_.eMissed, { l: item.label }));
          frame(t, "miss", i, { src });
          rep.sources[i][src].miss = (rep.sources[i][src].miss || 0) + 1;
        }
        frame(t, "land", i, { key: item.key, missed, cast: item.cast, gap, at: m && m.at });
        if (applyActs(t, i, item, src, (a) => !(a.me && item.more && item.more.first), missed, m && m.at)) return true;
        if (!missed && item.more && item.more.hook) drag(t, i, item.label);
        return false;
      }
    }
    if (item.nextHit) {
      const fell = applyActs(t, i, item, src, (a) => !actAims(a));
      fs[i].armed.push([idx, src]);
      frame(t, "land", i, { key: item.key, missed: false, cast: item.cast, gap, armed: true });
      event(t, i, "info", put(t_.eWaits, { l: item.label }));
      return fell;
    }
    return applyActs(t, i, item, src, () => true);
  }

  /** Is fighter i in a state (or a group of them) now? */
  function inState(i, st, t) {
    if (st === "cantAct") return controlled(i, t);
    if (st === "still") return still(i, t);
    if (st === "poison") return fs[i].dots.some((d) => d.poison && d.until > t + EPS);
    return has(i, st, t);
  }

  /** Is the use u (an ability of side j) one of those a condition talks about? */
  const isUse = (j, u, a) => a === "any" || (a === "control" ? prep[j].items[u.idx].hard : prep[j].items[u.idx].key === a);
  /** When a protection goes out so that it is on when the use u lands. */
  const guardAt = (it, u) => Math.max(u.at + rules.react, u.land - it.cast - Math.min(it.guard / 2, 0.2));

  function holds(t, i, it, c) {
    const j = 1 - i;
    switch (c.k) {
      case "foeUses":
        for (const u of fs[j].log) {
          if (!isUse(j, u, c.a)) continue;
          if (it.guard > 0 && !u.off) {
            if (t < guardAt(it, u) - EPS) continue;
            if (t + it.cast <= u.land + EPS) return true;
          }
          // the moment is gone: a protection of an instant is kept for the next time
          if (it.feet && it.feet.me) continue;
          if (t >= u.at + rules.react - EPS && t <= u.at + c.s + EPS) return true;
        }
        return false;
      case "foeCd": {
        const n = prep[j].items.findIndex((x) => x.key === c.a);
        return n >= 0 && fs[j].ready[n] > t + EPS;
      }
      case "foeHas":
        return inState(j, c.st, t) !== !!c.not;
      case "meHas":
        return inState(i, c.st, t) !== !!c.not;
      case "meUsed":
        return fs[i].log.some((u) => isUse(i, u, c.a) && prep[i].items[u.idx] !== it && t <= u.at + c.s + EPS);
      case "meHp":
      case "foeHp": {
        const p = fs[c.k === "meHp" ? i : j].share() * 100;
        return c.op === "<" ? p < c.v : p > c.v;
      }
      case "time":
        return c.op === "<" ? t < c.v - EPS : t >= c.v - EPS;
      case "dist":
        return c.op === "<" ? gap <= c.v + EPS : gap >= c.v - EPS;
    }
    return true;
  }

  /** Side j starts to use its ability idx: the rival may have something waiting for it. */
  function noteUse(t, j, idx) {
    const i = 1 - j;
    const it = prep[j].items[idx];
    if (mind) mind.seen(t, j, idx);
    const u = { idx, at: t, land: t + it.cast + travel(it, gap), off: false };
    fs[j].log.push(u);
    prep[i].items.forEach((x, n) => {
      if (!x.when.some((g) => g.some((c) => c.k === "foeUses" && isUse(j, u, c.a)))) return;
      fs[i].wake.push(t + rules.react);
      if (x.guard > 0) fs[i].wake.push(guardAt(x, u));
      if (x.feet && x.feet.me && fs[i].ready[n] <= t + EPS) {
        if (guardAt(x, u) + x.cast > u.land + EPS) event(t, i, "info", put(t_.eTooLate, { l: x.label, x: it.label }));
        else if (fs[i].busyUntil + x.cast > u.land + EPS) event(t, i, "info", put(t_.eBusy, { l: x.label, x: it.label }));
      }
    });
  }

  /** The form of the primary attack fighter i uses now: the one furthest behind its share of the time, among those
   *  that reach the rival and have shots ready. Returns the form, or the second to look again. */
  function pickForm(t, i) {
    const f = fs[i];
    const forms = prep[i].forms;
    const m = modeOf(i, t);
    const one = prep[i].one;
    const ok = (x) => (!one || x.k !== one.form || f.gone <= t + EPS) && (reaches(x, gap) || (!!m && m.longer != null && gap <= m.longer + EPS));
    if (one && f.gone > t + EPS) f.wake.push(f.gone);
    const special = forms.find((x) => x.first && ok(x));
    if (special && f.procAt <= t + EPS && !controlled(1 - i, t) && !has(1 - i, "controlImmune", t) && !has(1 - i, "invincible", t)) return special;
    // somebody who plays well keeps off who fights by hand
    const shield = mind && mind.level[i] ? forms.find((x) => x.push && ok(x)) : null;
    if (shield && mind.pushes(t, i)) return shield;
    let again = special ? Math.max(f.procAt, t + 0.25) : Infinity;
    // the best one for this distance, or the one furthest behind its share of the time
    const best = sides[i].pick !== "mix" && forms.length > 1;
    const worth = (x) => formBase(x, gap) / x.every;
    const order = forms.filter((x) => (best || x.weight > 0) && ok(x)).sort((a, b) => (best ? worth(b) - worth(a) : f.spent[a.k] / a.weight - f.spent[b.k] / b.weight));
    // too far: it looks again when the distance changes
    if (!order.length && !special) return null;
    for (const x of order) {
      // (a much weaker form is no stand-in while the best one recharges)
      if (best && worth(x) < worth(order[0]) / 2) break;
      if (!x.energy) return x;
      const [cost, regen] = x.energy;
      const bar = f.bar[x.k];
      bar[0] = Math.min(1, bar[0] + regen * (t - bar[1]));
      bar[1] = t;
      const need = cost * x.fire;
      if (bar[0] + 1e-9 >= need) return x;
      again = Math.min(again, t + Math.max((need - bar[0]) / Math.max(regen, 1e-6), 0.01));
    }
    return again;
  }

  /** One primary attack of side i, in one of its forms or with a weapon mode on. True when the enemy falls. */
  function shoot(t, i, form, src) {
    rep.acted[i]++;
    const mode = modeOf(i, t);
    const how = { src, form: form ? form.k : null, mode: mode ? mode.key : null, gap };
    const m = meets(i, "p", t, { form, mode: form || !mode ? null : mode.key });
    const p = prep[i];
    // a full load: its first shot pushes
    const kicks = p.load && p.load.kick && fs[i].full;
    fs[i].full = false;
    // thrown by hand: it is back when it hits something, or at the end of its way
    if (p.one && form && form.k === p.one.form) fs[i].gone = t + (m.hit ? gap : Math.min(mind && m.at ? mind.run(i, m.at, p.one.far) : gap + 15, p.one.far)) / p.one.v;
    const wall = walled(t, i, { form, giant: !form && mode && mode.giant });
    if (wall && p.load && p.load.pierce && m.hit) {
      // it goes through, with less strength
      frame(t, "shot", i, how);
      rep.rolled = true;
      hit(t, i, null, null, src, form, wall);
      return hit(t, i, null, null, src, form, null, null, p.load.pierce);
    }
    if (wall) {
      frame(t, "shot", i, Object.assign(how, { missed: true, held: true, at: wallPoint(wall, i) }));
      rep.missed[i]++;
      rep.rolled = true;
      rep.sources[i][src].miss = (rep.sources[i][src].miss || 0) + 1;
      return hit(t, i, null, null, src, form, wall);
    }
    if (!m.hit) {
      frame(t, "shot", i, Object.assign(how, { missed: true, at: m.at }));
      rep.missed[i]++;
      const s = rep.sources[i][src];
      s.miss = (s.miss || 0) + 1;
      event(t, i, "hit", put(t_.eMissed, { l: s.label }));
      return false;
    }
    frame(t, "shot", i, how);
    if (hit(t, i, null, null, src, form)) return true;
    if (form && form.push) shove(t, i, form, rep.sources[i][src].label);
    if (kicks) drive(t, 1 - i, p.load.kick, rep.sources[i][src].label);
    // (a mastery: the same fireball heals who throws it, when it goes off near enough)
    if (!form && mode && mode.both && gap <= 5) heal(t, i, i, mode.mend * clamp(1 - gap / 5, 0.5, 1), mode.src);
    if (form && form.procs.length && fs[i].procAt <= t + EPS) {
      fs[i].procAt = t + form.procEvery;
      for (const a of form.procs) addStatus(t, 1 - i, a.st, a.dur, rep.sources[i][src].label, a.val);
    }
    return false;
  }

  /** Is the rival after fighter i, who would rather keep away? */
  const chased = (i) => !!fs[i].want && fs[i].want.k === "keep" && !!fs[1 - i].want && fs[1 - i].want.k === "in";
  /** Is fighter i out of danger by an ability that keeps it from attacking? */
  const calm = (i, t) => {
    const n = prep[i].items.findIndex((x) => x.more && x.more.calm);
    return n >= 0 && has(i, "invincible", t) && fs[i].log.some((u) => u.idx === n && t < u.land + prep[i].items[n].guard + EPS);
  };
  /** Has fighter i a round to fire now? It loads one by one when it has none, and fires before it has them all when
   *  that is enough. */
  function loaded(t, i, form) {
    const f = fs[i],
      m = prep[i].load;
    while (f.loadAt != null && f.loadAt <= t + EPS) {
      f.rounds = m.all ? m.n : f.rounds + 1;
      f.full = f.rounds >= m.n;
      f.loadAt = f.full ? null : f.loadAt + m.each;
    }
    if (f.loadAt == null && !f.rounds) {
      f.loadAt = t + m.each;
      frame(t, "load", i, { to: t + (m.all ? 1 : m.n) * m.each });
      if (t >= f.toldAt + 2) event(t, i, "info", put(t_.eLoads, { n: m.n }));
      f.toldAt = t;
    }
    const enough = f.rounds > 0 && (form.base * f.rounds >= fs[1 - i].h + fs[1 - i].s || (mind && mind.level[i] ? mind.hastens(t, i) : false));
    if (!f.rounds || (f.loadAt != null && !enough)) {
      f.nextPrimary = f.loadAt;
      return false;
    }
    f.loadAt = null;
    return true;
  }
  /** Fast flight: straight on, twice as fast, firing twice as often. */
  function flies(t, i, dur) {
    const p = prep[i].runs;
    fs[i].run = { from: t, to: t + dur, u: mind ? mind.towards(i) : null };
    fs[i].runAt = t + dur + p.every;
    fs[i].wake.push(t + dur);
    frame(t, "run", i, { to: t + dur });
    event(t, i, "info", t_.eRuns);
  }
  /** What a fighter does with its body between attacks: fast flight, a rocket at its own feet, the colossus's step. */
  function moves(t, i) {
    const f = fs[i],
      p = prep[i];
    const played = mind && mind.level[i];
    if (f.run && f.run.to <= t + EPS) f.run = null;
    if (f.busyUntil > t + EPS || still(i, t) || (f.thrown && f.thrown.to > t + EPS)) return;
    if (p.runs && !f.run && t >= f.runAt - EPS && !has(1 - i, "invisible", t)) {
      const dur = played ? mind.flight(t, i) : f.want && f.want.k !== "stay" ? p.runs.s : 0;
      if (dur) flies(t, i, dur);
    }
    if (p.kick && t >= f.kickAt - EPS && f.nextPrimary <= t + EPS && !has(i, "disarm", t) && !calm(i, t) && p.forms[0]) {
      const cost = p.forms[0].base * p.kick.own;
      if (played ? mind.kicks(t, i, cost) : chased(i) && gap < 5 && f.share() > 0.35) {
        f.kickAt = t + p.kick.every;
        f.nextPrimary = t + p.forms[0].fire;
        const way = fling(t, i, p.kick.m, p.kick.v, t_.rocketJump);
        frame(t, "kick", i, { splash: 3 });
        if (way) harm(t, i, cost * statsAt(i, t).get("attack." + p.forms[0].type), t_.rocketJump);
      }
    }
    if (f.mode && f.mode.giant && f.mode.until > t + EPS && f.want.k !== "stay" && gap > WALK.GIANT.reach && t >= f.stepAt - EPS) {
      f.stepAt = t + WALK.GIANT.every;
      f.wake.push(f.stepAt);
      const was = gap;
      mark(t);
      gap = Math.max(WALK.GIANT.reach - 2, gap - WALK.GIANT.step);
      if (mind) mind.leap(t, i, gap);
      mark(t);
      frame(t, "leap", i, { key: f.mode.key, from: was, to: gap, cast: 0.3 });
      event(t, i, "info", put(t_.eCloser, { l: t_.bigStep, d: fmtNum(gap, 1) }));
    }
    // the turret only turns half way round: with the rival behind it, Smith gets off
    if (f.mode && f.mode.gun && f.wall && f.wall.gun && mind) {
      if (mind.faces(i, f.wall.spot)) f.astride = t;
      else if (t - f.astride > (played && mind.level[i].wait >= 2 ? 1 : 2.5)) fellWall(t, i);
    }
  }

  function castable(t, i, idx) {
    const f = fs[i],
      it = prep[i].items[idx];
    if (f.ready[idx] > t + EPS || f.casting || f.busyUntil > t + EPS) return false;
    if (controlled(i, t) || has(i, "mute", t)) return false;
    if (live) {
      // only with the arms of the colossus, or the gun of the turret
      if (f.mode && f.mode.until > t + EPS && (f.mode.giant || (f.mode.gun && (it.aims || it.shots)))) return false;
      // nothing that hurts while nothing can hurt it
      if (it.aims && calm(i, t)) return false;
      if (f.thrown && f.thrown.to > t + EPS && it.hold) return false;
      // a fighter without a plan of its own doesn't drag to it who wants to get close
      if (it.more && it.more.hook && it.more.hook.pulls && !(mind && mind.level[i]) && !it.asked && chased(i) && gap > 10) return false;
      if (it.more && it.more.pass && mind && mind.level[i] && !mind.lined(t, i, it)) return false;
    }
    if (it.low != null && f.share() >= it.low) return false;
    const free = mind && mind.level[i] && !it.asked && !(it.feet && it.feet.me);
    if (live && !free && it.when.length && !it.when.some((g) => g.every((c) => holds(t, i, it, c)))) return false;
    if (it.aims && has(1 - i, "invisible", t)) return false;
    if (it.gauge && ((has(1 - i, "invisible", t) && !it.more.boost) || has(i, "disarm", t))) return false;
    // an ability in course that locks the weapon (artillery, Static Storm): no other weapon mode until it ends
    if (f.mode && f.mode.until > t + EPS && f.mode.mult <= 0 && it.acts.some((a) => a.do === "mode")) return false;
    if (has(i, "root", t) && (it.mobility || (it.range != null && it.range < gap))) return false;
    if (live && !inRange(i, it) && !(it.more && it.more.first && mind && mind.level[i] && mind.braces(t, i, it))) return false;
    return true;
  }

  function finish(winner, t) {
    rep.winner = winner;
    rep.time = t;
    mark(t);
    if (film) film.path.push({ t, gap, v: [0, 0], pace: [0, 0] });
    for (const b of rep.bands) b.to = Math.min(b.to, t);
    if (winner != null) event(t, 1 - winner, "death", put(t_.eFell, { l: names[1 - winner] }));
    for (let i = 0; i < 2; i++) rep.series[i].push([t, Math.max(fs[i].h + fs[i].s, 0)]);
    rep.notes = [...new Set(rep.notes)].sort();
    // what is still recharging at the end (nothing, for what has no known recharge)
    rep.ready = fs.map((f, i) => Object.fromEntries(prep[i].items.map((it, n) => [it.key, isFinite(f.ready[n]) ? Math.max(f.ready[n] - t, 0) : 0])));
    return rep;
  }

  /** Side `killer` brought the other down at t: a death card may still take the killer along. */
  function end(killer, t) {
    const dead = 1 - killer;
    const card = K.oblivion.card;
    const mult = oblivionMult(gap);
    if (sides[dead].cards.some(([k, q]) => k === card && q > 0) && CARD[card] && mult > 0) {
      const src = rep.sources[dead].push({ label: nm(CARD[card].name), uses: 1, damage: 0, heal: 0 }) - 1;
      if (hit(t, dead, K.oblivion.damage * mult, null, src)) {
        rep.both = true;
        event(t, dead, "death", put(t_.eFell, { l: names[dead] }));
        return finish(null, t);
      }
    }
    return finish(killer, t);
  }

  // conditions on the fight's clock
  if (live) prep.forEach((p, i) => p.items.forEach((it) => it.when.forEach((g) => g.forEach((c) => c.k === "time" && c.op === ">" && fs[i].wake.push(c.v)))));

  const swift = live && (prep[0].runs || prep[0].kick || prep[1].runs || prep[1].kick || prep.some((p) => p.items.some((x) => x.more && (x.more.giant || x.more.turret))));
  let t = 0;
  for (let guard = 0; guard < 400000 && t <= cfg.maxTime + EPS; guard++) {
    clock = t;
    if (left.length) {
      const by = springs(t);
      if (by != null) return end(by, t);
    }
    // 1. uses landing, later hits, damage and healing over time, things running out
    for (const i of order) {
      const f = fs[i];
      if (f.wall && wallEnd(f.wall) <= t + EPS) fellWall(t, i);
      if (f.casting && f.casting[1] <= t + EPS) {
        const idx = f.casting[0];
        f.casting = null;
        if (land(t, i, idx)) return end(i, t);
      }
      if (live && f.flying.length) {
        const here = f.flying.filter((x) => x[0] <= t + EPS);
        f.flying = f.flying.filter((x) => x[0] > t + EPS);
        for (const [, idx, out] of here) if (land(t, i, idx, out || true)) return end(i, t);
        }
        if (f.legs.length) {
          const here = f.legs.filter((x) => x[0] <= t + EPS);
          f.legs = f.legs.filter((x) => x[0] > t + EPS);
          for (const x of here) if (comesBack(t, i, x)) return end(i, t);
      }
      const due = f.pending.filter((p) => p[0] <= t + EPS);
      f.pending = f.pending.filter((p) => p[0] > t + EPS);
      for (const [, amount, type, src, each, item] of due) {
        const m = each ? meets(i, "a", t, { item }) : null;
        const wall = each ? walled(t, i, { item }) : null;
        if (wall) hit(t, i, amount, type, src, null, wall);
        else if (m && !m.hit) frame(t, "miss", i, { src, at: m.at });
        else if (hit(t, i, amount, type, src)) return end(i, t);
      }
      // damage over time standing on side i, dealt by the other side
      const ticks = [];
      for (const d of f.dots) {
        while (d.next <= t + EPS && d.next <= d.until + EPS) {
          let secs = d.tick;
          // an area on the ground: the rival walks out after some seconds, unless something holds it there
          if (d.stay != null && !still(i, d.next - d.tick)) {
            secs = Math.min(d.tick, d.stay);
            d.stay -= secs;
            if (d.stay <= EPS) {
              const out = d.next - d.tick + secs;
              if (d.until > out + EPS) event(t, i, "state", put(t_.eLeaves, { l: d.label }));
              d.until = Math.min(d.until, d.next);
              d.band.to = Math.min(d.band.to, out);
            }
          }
          if (!d.zone || mind.inside(d.zone, i)) ticks.push([d.dps * secs, d.type, d.src]);
          d.next += d.tick;
        }
      }
      f.dots = f.dots.filter((d) => d.next <= d.until + EPS);
      for (const [amount, type, src] of ticks) if (hit(t, 1 - i, amount, type, src)) return end(1 - i, t);
      const heals = [];
      for (const h of f.hots) {
        while (h.next <= t + EPS && h.next <= h.until + EPS) {
          if (!h.spot || mind.near(i, h.spot)) heals.push([h.hps, h.src, h.healer]);
          h.next += 1;
        }
      }
      f.hots = f.hots.filter((h) => h.next <= h.until + EPS);
      for (const [amount, src, healer] of heals) heal(t, healer, i, amount, src);
      f.statuses = f.statuses.filter((s) => s[1] > t + EPS);
      f.effects = f.effects.filter((e) => e[2] > t + EPS);
      if (f.mode && f.mode.until <= t + EPS) {
        if (f.mode.giant) f.want = prep[i].want;
        putAway(i, t);
        f.mode = null;
      }
      if (down != null) return end(1 - down, t);
    }
    if (traps.length) walkOut(t);
    // 2. what each side does now: the first ability of its plan that can go out, then the primary attack
    for (const i of order) {
      const f = fs[i];
      if (swift && !prep[i].unit) {
        moves(t, i);
        if (down != null) return end(1 - down, t);
      }
      const pick = mind && mind.level[i] ? mind.choose(t, i) : null;
      for (let idx = 0; idx < prep[i].items.length; idx++) {
        if (mind && mind.level[i] ? !pick || pick.idx !== idx : !castable(t, i, idx)) continue;
        const it = prep[i].items[idx];
        f.ready[idx] = it.cooldown != null ? t + it.cooldown : Infinity;
        if (it.charges) {
          // one shot of its bar, that fills up little by little
          const { n, full } = it.charges;
          const share = Math.min(1, f.tank[idx][0] + (t - f.tank[idx][1]) / full) - 1 / n;
          f.tank[idx] = [share, t];
          f.ready[idx] = t + it.cast + Math.max(1 / n - share - 1e-9, 0) * full + 0.3;
        }
        if (film) film.wait[i].push([t, it.key, f.ready[idx]]);
        if (cfg.endless && isFinite(f.ready[idx])) rep.uses[i].push([it.key, t, f.ready[idx]]);
        f.busyUntil = t + it.cast;
        f.casting = [idx, t + it.cast];
        if (f.loadAt != null) f.loadAt += it.cast;
        if (live && it.more && it.more.hook) f.flee = !it.more.hook.pulls || (pick ? !!pick.flee : chased(i));
        if (live && it.more && it.more.pass && prep[i].runs) flies(t, i, it.cast + 0.5);
        rep.sources[i][f.itemSrc[idx]].uses++;
        // how long this use keeps the fighter busy: a stun may cut it, a held ability goes on after going out
        f.use = { key: it.key, label: it.label, to: t + it.cast, off: false };
        event(t, i, "cast", put(t_.eUses, { l: it.label }) + (pick ? ` (${t_.aiWhy[pick.why]})` : ""), f.use);
        if (pick) f.use.why = pick.why;
        if (live) {
          noteUse(t, i, idx);
          if (it.aims) rep.acted[i]++;
        }
        // aiming at the enemy breaks one's own invisibility
        frame(t, "use", i, { key: it.key, cast: it.cast, use: f.use });
        if (it.aims) lose(i, t, (s) => s[0] === "invisible");
        // what it does to its user from the start
        if (live && it.more && it.more.first) applyActs(t, i, it, f.itemSrc[idx], (a) => !!a.me);
        if (it.cast <= EPS) {
          f.casting = null;
          if (land(t, i, idx)) return end(i, t);
        }
        break;
      }
      // a shot at its own healing field: what is left of it at once, and less of it
      const field = mind && mind.level[i] && !controlled(i, t) && !has(i, "disarm", t) && f.busyUntil <= t + EPS ? f.hots.find((h) => h.now && h.spot && h.end > t + EPS) : null;
      if (field && mind.near(i, field.spot) && mind.bursts(t, i, field)) {
        f.hots = f.hots.filter((h) => h !== field);
        field.band.to = t;
        if (film) for (const a of film.acts) if (a.k === "land" && a.i === i && a.t === field.from) a.till = t;
        event(t, i, "info", put(t_.eAtOnce, { l: field.label }));
        f.nextPrimary = Math.max(f.nextPrimary, t + 0.2);
        frame(t, "burst", i, { spot: field.spot });
        heal(t, i, i, field.hps * field.now * (field.end - t), field.src);
      }
      // an energy bar is not spent while its user cannot fire
      if (f.mode && f.mode.tank != null && (controlled(i, t) || has(i, "disarm", t) || f.busyUntil > t + EPS || has(1 - i, "invisible", t))) putAway(i, t);
      const mode = modeOf(i, t);
      const channel = !!mode && mode.mult <= 0;
      // fireballs that heal, thrown by somebody who plays well at the ground under itself
      if (mode && mode.mend && mind && mind.level[i] && !controlled(i, t) && !has(i, "disarm", t) && f.busyUntil <= t + EPS && f.nextPrimary <= t + EPS && mind.mends(t, i, mode)) {
        f.nextPrimary = t + Math.max(mode.interval, 0.03);
        rep.sources[i][0].uses++;
        frame(t, "mend", i, { key: mode.key });
        heal(t, i, i, mode.mend * MEND, mode.src);
        continue;
      }
      // (a rival that cannot be hurt, or seen: the moment to load)
      if (prep[i].load && f.loadAt == null && f.rounds < prep[i].load.n && (has(1 - i, "invincible", t) || has(1 - i, "invisible", t)) && !controlled(i, t)) f.loadAt = Math.max(t, f.nextPrimary) + prep[i].load.each;
      if (live && (calm(i, t) || (mind && f.run && !mind.facing(i)) || (f.mode && f.mode.gun && f.wall && mind && !mind.faces(i, f.wall.spot)))) continue;
      const canFire = !(mind && mind.idle(t, i)) && !channel && !controlled(i, t) && !has(i, "disarm", t) && f.busyUntil <= t + EPS && f.nextPrimary <= t + EPS && !has(1 - i, "invisible", t);
      if (!canFire) continue;
      const own = !(mode && mode.interval != null);
      if (live && own && !(mode && mode.damage != null)) {
        const x = pickForm(t, i);
        if (!x) continue;
        if (typeof x === "number") {
          f.nextPrimary = x;
          continue;
        }
        if (prep[i].load) {
          if (!loaded(t, i, x)) continue;
          f.rounds--;
        }
        if (x.energy) f.bar[x.k][0] -= x.energy[0] * x.fire;
        f.spent[x.k] += x.fire;
        lose(i, t, (s) => s[0] === "invisible");
        f.nextPrimary = t + x.fire * (x.k === 0 && armsAt(i, t) === "one" ? 2 : 1) * (f.run ? 0.5 : 1);
        // (both hands throw together, and charge again)
        if (prep[i].pair === x.k) f.nextPrimary = (f.twin = !f.twin) ? t + 0.04 : t + x.fire * 2 - 0.04;
        rep.sources[i][f.formSrc[x.k]].uses++;
        if (shoot(t, i, x, f.formSrc[x.k])) return end(i, t);
        if (down != null) return end(1 - down, t);
        continue;
      }
      // a weapon mode's shots get as far as the ability says, or as the primary attack itself
      if (live && !reaches({ reach: mode && mode.reach != null ? mode.reach : prep[i].forms[0] && prep[i].forms[0].reach }, gap)) continue;
      if (prep[i].energy && own) {
        const [cost, regen] = prep[i].energy;
        f.energy = Math.min(1, f.energy + regen * (t - f.energyT));
        f.energyT = t;
        const need = cost * prep[i].fire;
        if (f.energy + 1e-9 < need) {
          f.nextPrimary = t + Math.max((need - f.energy) / Math.max(regen, 1e-6), 0.01);
          continue;
        }
        f.energy -= need;
      }
      lose(i, t, (s) => s[0] === "invisible");
      f.nextPrimary = t + (own ? prep[i].fire : Math.max(mode.interval, 0.03));
      rep.sources[i][0].uses++;
      if (live ? shoot(t, i, null, 0) : hit(t, i, null, null, 0)) return end(i, t);
    }
    // 3. the next moment something can happen
    let next = Infinity;
    for (const f of fs) {
      const c = [f.nextPrimary, f.busyUntil, ...f.ready, ...f.pending.map((p) => p[0]), ...f.dots.map((d) => d.next), ...f.hots.map((h) => h.next), ...f.statuses.map((s) => s[1]), ...f.effects.map((e) => e[2])];
      if (f.casting) c.push(f.casting[1]);
      if (f.mode) c.push(f.mode.until);
      if (f.wall) c.push(Math.max(wallEnd(f.wall), t + 2 * EPS));
      if (f.thrown) c.push(f.thrown.to);
      if (live) {
        for (const x of f.flying) c.push(x[0]);
        for (const x of f.legs) c.push(x[0]);
        if (f.wake.length) {
          f.wake = f.wake.filter((x) => x > t + EPS);
          c.push(...f.wake);
        }
      }
      for (const x of c) if (x > t + EPS && x < next) next = x;
    }
    if (mind) {
      // step by step over the ground, until something happens
      next = Math.min(next, cfg.maxTime + 2 * EPS);
      let at = t;
      if (at >= mind.next() - 1e-7 || at === 0) mind.tick(at);
      const look = passed();
      for (;;) {
        const step = mind.next();
        if (step >= next) {
          t = next;
          moveTo(Math.min(t, cfg.maxTime));
          break;
        }
        t = step;
        moveTo(t);
        clock = t;
        if (mind.due(t) || traps.length || passed() !== look || (left.length && stirs(t))) break;
        mind.tick(t);
      }
      continue;
    }
    if (live) next = Math.min(next, steer(t));
    if (!isFinite(next)) break;
    t = next;
    moveTo(Math.min(t, cfg.maxTime));
  }
  return finish(null, Math.min(t, cfg.maxTime));
}

/** Where two fighters end up (they close in or keep a distance), starting cfg.dist metres apart. */
const settleOf = (a, b, cfg) => WALK.settle(prepare(a, Object.assign({ live: { rules: RULES } }, cfg), []), prepare(b, Object.assign({ live: { rules: RULES } }, cfg), []), cfg.dist);

/** Many fights with the same settings: how often each side wins, how long it takes, and a typical one in full.
 *  With nothing left to chance a single fight says it all (or two, when it matters who is faster by a hair).
 *  list = every fight: {seed, winner, time, left: [share of health + shield each one ends with]}; who fell has
 *  nothing left, even with a shield that doesn't cover the body (Mars). */
function manyFights(sides, cfg, rules, count) {
  const shared = {};
  const run = (seed, quiet) => simulate(sides, Object.assign({}, cfg, { web: true, live: { rules, seed, quiet, shared } }));
  const brief = (seed) => {
    const r = run(seed, true);
    return { seed, winner: r.winner, time: r.time, left: [0, 1].map((i) => (r.both || r.winner === 1 - i ? 0 : r.series[i][r.series[i].length - 1][1] / r.maxPool[i])), rolled: r.rolled, acted: r.acted };
  };
  let list = [brief(1), brief(2)];
  if (list[0].rolled || list[1].rolled) for (let seed = 3; seed <= count; seed++) list.push(brief(seed));
  else if (list[0].winner === list[1].winner && Math.abs(list[0].time - list[1].time) < EPS) list = [list[0]];
  const wins = [0, 1].map((i) => list.filter((r) => r.winner === i).length);
  const none = list.length - wins[0] - wins[1];
  // the typical fight: the most common outcome, at its middle length
  const top = wins[0] >= wins[1] && wins[0] >= none ? 0 : wins[1] >= none ? 1 : null;
  const lengths = (w) => list.filter((r) => r.winner === w).sort((a, b) => a.time - b.time);
  const part = (rs, q) => rs[Math.floor((rs.length - 1) * q)];
  const times = [0, 1].map((i) => (wins[i] ? [0.1, 0.5, 0.9].map((q) => part(lengths(i), q).time) : null));
  // who never got to attack in any of them
  const idle = [0, 1].map((i) => list.every((r) => !r.acted[i]));
  return { count: list.length, wins, none, times, list, idle, typical: part(lengths(top), 0.5).seed, show: (seed) => run(seed, false) };
}

/** The fights of a list that interest: who = "all", 0, 1 or "none" (nobody fell); by = "seed", "fast", "slow" or
 *  "close" (the winner ended with the least). */
function pickFights(list, who, by) {
  const out = list.filter((r) => who === "all" || (who === "none" ? r.winner == null : r.winner === who));
  const edge = (r) => (r.winner == null ? Math.abs(r.left[0] - r.left[1]) : r.left[r.winner]);
  const sorts = { seed: (a, b) => a.seed - b.seed, fast: (a, b) => a.time - b.time, slow: (a, b) => b.time - a.time, close: (a, b) => edge(a) - edge(b) };
  return out.sort((a, b) => (sorts[by] || sorts.seed)(a, b) || a.seed - b.seed);
}

// ------------------------------------------------------------------ kits of cards

/** Cards a fight between two has no use for: creeps, towers, credits, the way back to base, jumps… The blast of
 *  Oblivion and the level difference of Underdog count in a fight but are no advice for one. */
const NOT_FOR_DUEL = ["siege-protocol", "guardian-matrix", "necromancy", "farm-booster", "phoenix-stone", "shield-patch", "homeward-rune", "oblivion", "wisdom-glyph", "fortune-rune", "pathfinder-s-eye", "crystal-magnet", "jump-boost", "underdog"];

const WARD = { energy: "energy-ward", explosive: "blast-guard", arcane: "arcane-veil" };
const times = (k, n) => Array(n).fill(k);

/** The order of purchase of each kit for a hero against a rival: [key, cards]. "game" is the hero's own list in the
 *  game's automatic shop; "sim" is the order that did best in fights against everyone; the others follow one idea. */
function kitOrders(hero, rival, dist) {
  const own = ((window.SV_BUILDS || {}).heroes || {})[hero] || {};
  // each of the two range cards works on its side of 10 m only
  const near = dist <= R.rangeM;
  const range = near ? "near-attack-inc" : "dist-attack-inc";
  const fit = (list) => list.map((k) => (k === "near-attack-inc" || k === "dist-attack-inc" ? range : k));
  const type = HERO[rival].values[mainRow(HERO[rival]).value].type;
  const out = [];
  if (own.game) out.push(["game", own.game]);
  if (own.sim) out.push(["sim", fit(own.sim)]);
  out.push(["attack", [range, ...times("fury-glyph", 5), "vampirism", "overcharge", "berserk"]]);
  out.push(["defense", [...times("omni-ward", 5), ...times(WARD[type] || "omni-ward", 5), "shield-extender", "last-stand", "null-field"]]);
  out.push(["active", ["null-field", "overcharge", "pinpoint-shock", range, ...times("fury-glyph", 5)]]);
  return out;
}

/** The kits a fighter tries: bought with the same credits, without repeated ones, plus the cards it has now. */
function kitsFor(side, rival, dist, credits) {
  const list = kitOrders(side.hero, rival, dist).map(([key, order]) => ({ key, cards: buyCards(order, credits) }));
  if (side.cards.length) list.unshift({ key: "mine", cards: side.cards.map((c) => c.slice()) });
  const seen = new Set();
  return list
    .filter((k) => {
      const id = JSON.stringify(k.cards.slice().sort());
      return k.cards.length && !seen.has(id) && seen.add(id);
    })
    .map((k) => Object.assign(k, { price: priceOf(k.cards) }));
}

/** A fighter with another kit: all the rest as it is; the cards it already had keep their place in the strategy. */
const withCards = (side, cards) => syncPlan(Object.assign(JSON.parse(JSON.stringify(side)), { cards: cards.map((c) => c.slice()) }));

/** The rival with the kit of a column. Another hero in its place has the same level and aim, and its usual strategy. */
const kitRival = (side, c) => (c.hero === side.hero ? withCards(side, c.cards) : syncPlan({ hero: c.hero, level: side.level, sl: side.sl, hp: side.hp, acc: Object.assign({}, side.acc), ai: side.ai, cards: c.cards.map((x) => x.slice()), mast: [null, null, null], plan: [] }));

/** Fights of every kit of side 0 against every kit of side 1 (or, with `all`, against every hero carrying the game's
 *  own list). opts.extra = other kits of side 0 to try: [{key, label, cards}]. Yields how much is done (0–1) as it goes; returns {rows, cols, win: [[{a, b, none}]], count}, in % . */
function* kitFights(sides, cfg, rules, opts) {
  const rows = (opts.extra || []).map((k) => Object.assign(k, { price: priceOf(k.cards) })).concat(kitsFor(sides[0], sides[1].hero, settleOf(specOf(sides[0]), specOf(sides[1]), cfg), opts.credits));
  // (the two range cards go by the distance where the fight happens, not by where it starts)
  const cols = opts.all
    ? HEROES.filter((h) => h.key !== sides[0].hero).map((h) => {
        const there = settleOf(specOf(sides[0]), specOf(kitRival(sides[1], { hero: h.key, cards: [] })), cfg);
        const kit = kitsFor(Object.assign({}, sides[1], { hero: h.key, cards: [] }), sides[0].hero, there, opts.credits)[0];
        return Object.assign(kit, { hero: h.key });
      })
    : kitsFor(sides[1], sides[0].hero, settleOf(specOf(sides[0]), specOf(sides[1]), cfg), opts.credits).map((k) => Object.assign(k, { hero: sides[1].hero }));
  const win = [];
  let done = 0;
  for (const r of rows) {
    const line = [];
    for (const c of cols) {
      const f = manyFights([specOf(withCards(sides[0], r.cards)), specOf(kitRival(sides[1], c))], cfg, rules, opts.count);
      line.push({ a: (f.wins[0] / f.count) * 100, b: (f.wins[1] / f.count) * 100, none: (f.none / f.count) * 100 });
      yield ++done / (rows.length * cols.length);
    }
    win.push(line);
  }
  const mean = (l, k) => l.reduce((a, x) => a + x[k], 0) / l.length;
  rows.forEach((r, i) => (r.mean = mean(win[i], "a")));
  cols.forEach((c, j) => (c.mean = mean(win.map((l) => l[j]), "b")));
  return { hero: sides[0].hero, rows, cols, win, count: opts.count, all: !!opts.all, credits: opts.credits, sides: JSON.stringify(sides) };
}

// ------------------------------------------------------------------ the duel on screen

/** Abilities that did nothing in a fight until some version of the page: switched off in a duel saved before it, they
 *  start again from the usual. */
const WOKEN = { "zara-lex": ["s1", 4], "daniel-slater": ["s1", 5], "dr-j-stern": ["s1", 5], nemesis: ["s1", 5] };
const asleep = (hero, p, v) => !!WOKEN[hero] && p.key === WOKEN[hero][0] && !(v >= WOKEN[hero][1]) && p.on === false;
const DUEL_DEFAULTS = { dist: 20, maxTime: 120, abil: true, filter: [true, true, true, false], rules: RULES, credits: 14000, v: 5 };

let DS = null;

/** A duel that comes from outside (a link, an agent), made safe: only heroes, cards, masteries and conditions that
 *  exist, and numbers within their limits. null when there is no duel in it. */
function cleanDuel(raw) {
  const own = (o, k) => typeof k === "string" && Object.prototype.hasOwnProperty.call(o, k);
  const num = (v, a, b, d) => (typeof v === "number" && isFinite(v) ? clamp(v, a, b) : d);
  const whole = (v, a, b, d) => Math.round(num(v, a, b, d));
  const list = (v, most) => (Array.isArray(v) ? v.slice(0, most) : []);
  const isUse = (a) => typeof a === "string" && (/^s\d$/.test(a) || (a.startsWith("c:") && own(K.cards, a.slice(2))));
  const condition = (c) => {
    if (!c || !own(CONDS, c.k)) return null;
    const usual = CONDS[c.k];
    const out = { k: c.k };
    if ("a" in usual) {
      if (!isUse(c.a) && !(c.k === "foeUses" && (c.a === "any" || c.a === "control"))) return null;
      out.a = c.a;
    }
    if ("st" in usual) {
      if (!own(DTEXT.en.sts, c.st)) return null;
      out.st = c.st;
      out.not = c.not === true;
    }
    if ("op" in usual) out.op = c.op === "<" || c.op === ">" ? c.op : usual.op;
    if ("s" in usual) out.s = num(c.s, 0, 300, usual.s);
    if ("v" in usual) out.v = num(c.v, 0, c.k === "meHp" || c.k === "foeHp" ? 100 : 300, usual.v);
    return out;
  };
  if (!raw || !Array.isArray(raw.sides) || raw.sides.length !== 2 || !raw.sides.every((s) => s && own(HERO, s.hero))) return null;
  // a building, a creep or the Titan fights a hero, never another of them
  if (raw.sides.every((s) => unitOf(HERO[s.hero]))) return null;
  const sides = raw.sides.map((s) => {
    const cards = [];
    for (const c of list(s.cards, 60)) if (Array.isArray(c) && own(CARD, c[0]) && !cards.some((x) => x[0] === c[0])) cards.push([c[0], whole(c[1], 1, CARD[c[0]].maxQ, 1)]);
    const plan = [];
    for (const p of list(s.plan, 40)) {
      if (!p || !isUse(p.key) || plan.some((x) => x.key === p.key)) continue;
      // saved when this ability did nothing here: it starts again from the usual
      if (asleep(s.hero, p, raw.v)) continue;
      const one = { key: p.key, on: p.on !== false, when: list(p.when, 12).map((g) => list(g, 12).map(condition).filter(Boolean)).filter((g) => g.length) };
      if (p.aim === "me" || p.aim === "foe") one.aim = p.aim;
      if (typeof p.stay === "number") one.stay = num(p.stay, 0, 60, 2);
      if (typeof p.from === "number") one.from = whole(p.from, 1, 100, BAR_FROM);
      plan.push(one);
    }
    const acc = s.acc || {};
    const sure = HERO[s.hero].structure ? 100 : null;
    const reach = {},
      from = {};
    for (const k of ["0", "1", "2", "3"]) {
      if (s.reach && own(s.reach, k)) reach[k] = s.reach[k] === null ? null : num(s.reach[k], 0, 60, null);
      if (s.from && own(s.from, k)) from[k] = num(s.from[k], 0, 60, 0);
    }
    const side = { hero: s.hero, level: whole(s.level, 1, D.maxLevel, 10), sl: whole(s.sl, 1, 5, 3), hp: num(s.hp, 1, 100, 100), cards, mast: [0, 1, 2].map((k) => (s.mast && (s.mast[k] === 0 || s.mast[k] === 1) ? s.mast[k] : null)), plan, acc: { p: num(acc.p, 0, 100, sure ?? ACC.p), a: num(acc.a, 0, 100, sure ?? ACC.a) }, reach, from, proc: s.proc !== false };
    if (s.pick === "best" || s.pick === "mix") side.pick = s.pick;
    if (!unitOf(HERO[s.hero]) && typeof s.ai === "number" && s.ai >= 1) side.ai = whole(s.ai, 1, 4, 3);
    if (s.move && MOVES.includes(s.move.k)) side.move = { k: s.move.k, at: typeof s.move.at === "number" ? num(s.move.at, 0, 60, null) : null };
    if (typeof s.mix === "number") side.mix = num(s.mix, 0, 100, 0);
    if (sure) side.creeps = num(s.creeps, 0, 300, 0);
    return syncPlan(side);
  });
  const rules = {};
  for (const k of Object.keys(RULES)) rules[k] = num(raw.rules && raw.rules[k], 0, k === "react" ? 3 : 100, RULES[k]);
  const out = { sides, dist: num(raw.dist, 0, 60, DUEL_DEFAULTS.dist), maxTime: num(raw.maxTime, 20, 300, DUEL_DEFAULTS.maxTime), abil: raw.abil !== false, rules, v: 5 };
  const seed = whole(raw.seed, 0, COUNT, 0);
  if (seed) out.seed = seed;
  return out;
}

/** The same duel without what is already the usual choice, to fit in a link. cleanDuel puts it back. */
function packDuel(d) {
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const sides = d.sides.map((s) => {
    const usual = syncPlan({ hero: s.hero, cards: s.cards, plan: [] });
    const out = { hero: s.hero, level: s.level, sl: s.sl };
    if (s.hp !== 100) out.hp = s.hp;
    if (s.cards.length) out.cards = s.cards;
    if (s.mast.some((x) => x != null)) out.mast = s.mast;
    for (const k of ["plan", "acc", "mix", "pick", "reach", "from", "move", "proc", "creeps", "ai"]) if (!same(s[k], usual[k])) out[k] = s[k];
    // (a share of the time that isn't in use would bring that way of choosing back)
    if (s.pick === "best") delete out.mix;
    return out;
  });
  const out = { sides, dist: d.dist };
  if (d.maxTime !== DUEL_DEFAULTS.maxTime) out.maxTime = d.maxTime;
  if (!d.abil) out.abil = false;
  if (!same(d.rules, RULES)) out.rules = d.rules;
  if (d.seed) out.seed = d.seed;
  if (sides.some((s) => s.plan)) out.v = 5;
  return out;
}

const specOf = (s) => ({ hero: s.hero, level: s.level, sl: s.sl, hp: s.hp / 100, cards: s.cards, mast: s.mast, plan: s.plan, acc: s.acc, mix: s.mix, pick: s.pick, reach: s.reach, from: s.from, move: s.move, proc: s.proc, creeps: s.creeps, ai: s.ai });

let REP = null;

const LIVE = () => ({ dist: DS.dist, abilities: true, web: true, live: { rules: DS.rules } });

let FIGHTS = null;

let SEED = 1;

const COUNT = 300;

const sideNames = () => DS.sides.map((s, i) => nm(HERO[s.hero].name) + (DS.sides[0].hero === DS.sides[1].hero ? ` (${"AB"[i]})` : ""));
// ------------------------------------------------------------------ a duel in words

const pct = (f) => {
  const p = (f - 1) * 100;
  return (p >= 0 ? "+" : "−") + fmtNum(Math.abs(p), 1) + "%";
};

const signed = (v, d = 2) => (v >= 0 ? "+" : "−") + fmtNum(Math.abs(v), d);

/** What an effect changes on whoever has it, at a level: ["damage taken −20%", …]. */
function fxLines(fxi, level) {
  const t = X();
  const e = K.effects[fxi];
  const groups = new Map();
  for (const m of e.mods) {
    if (m.a === "wild") continue;
    const v = Array.isArray(m.v) ? m.v[clamp(level, 1, m.v.length) - 1] : m.v;
    if (m.op === "add" ? Math.abs(v) < 1e-9 : m.op !== "set" && (Math.abs(v - 1) < 1e-9 || v === 0)) continue;
    const [kind, type] = m.a.startsWith("taken.") || m.a.startsWith("attack.") ? m.a.split(".") : [m.a, null];
    const how = m.op === "add" ? (kind.startsWith("vamp") ? pct(1 + v) : signed(v, 0)) : m.op === "mul" ? pct(v) : m.op === "div" ? pct(1 / v) : "= " + fmtNum(v, 2);
    const key = kind + "|" + how;
    if (!groups.has(key)) groups.set(key, { kind, how, types: [] });
    if (type) groups.get(key).types.push(type);
  }
  const names = { hp: t.aHp, shield: t.aShield, heal: t.aHeal, "heal.taken": t.aHealTaken, vamp: t.aVamp, "vamp.taken": t.aVamp };
  const out = [];
  for (const g of groups.values()) {
    if (g.kind === "taken" || g.kind === "attack") {
      const all = g.types.length >= HERO_TYPES.length;
      const [plain, typed] = g.kind === "taken" ? [t.aTaken, t.aTakenT] : [t.aAttack, t.aAttackT];
      if (all) out.push(`${plain} ${g.how}`);
      else for (const ty of g.types) out.push(`${put(typed, { t: nm(D.types[ty].name).toLowerCase() })} ${g.how}`);
    } else out.push(`${names[g.kind] || g.kind} ${g.how}`);
  }
  return out;
}

/** Short chips that say what a prepared kit does: [text, colour]. */
function kitChips(p) {
  const t = X();
  const secs = (d) => (d == null || !isFinite(d) ? "" : ` ${fmtNum(d, 1)} s`);
  const lasts = (d) => (d == null || !isFinite(d) ? "" : put(t.cFor, { x: fmtNum(d, 1) }));
  const out = [];
  for (const a of p.acts) {
    const who = a.me === false && a.do !== "damage" && a.do !== "dot" ? t.onRival : "";
    if (a.do === "damage") out.push([a.hits > 1 ? put(t.cDmgN, { v: fmtInt(a.amount), n: a.hits }) : put(t.cDmg, { v: fmtInt(a.amount) }), "#f05078"]);
    else if (a.do === "dot") out.push([put(t.cDps, { v: fmtInt(a.dps) }) + lasts(a.dur), "#f05078"]);
    else if (a.do === "heal") out.push([put(t.cHeal, { v: fmtInt(a.amount) }) + who, "#50dc8c"]);
    else if (a.do === "hot" && a.share) out.push([put(t.cShare, { v: fmtNum(a.share * 100, 1) }) + lasts(a.dur), "#50dc8c"]);
    else if (a.do === "status" && a.st === "weak") out.push([put(t.cWeak, { v: pct(a.val) }) + secs(a.dur), STATE_HEX.weak]);
    else if (a.do === "hot") out.push([put(t.cHot, { v: fmtInt(a.hps) }) + lasts(a.dur) + who, "#50dc8c"]);
    else if (a.do === "barrier") out.push([put(t.cBarrier, { v: fmtInt(a.amount) }) + lasts(a.dur), "#50aaff"]);
    else if (a.do === "boost") out.push([put(t.cBoost, { v: fmtNum(a.speed, 1), x: fmtNum(a.lasts, 1) }), STATE_HEX.haste]);
    else if (a.do === "flee") out.push([put(a.pulls ? t.cPulls : t.cFlee, { v: fmtNum(a.m, 0) }), "#f3c55f"]);
    else if (a.do === "fence") out.push([put(t.cFence, { v: fmtInt(a.amount) }) + lasts(a.dur), "#50aaff"]);
    else if (a.do === "turret") out.push([put(t.cTurret, { v: fmtInt(a.amount) }), "#50aaff"]);
    else if (a.do === "shield") out.push([put(t.cShield, { v: fmtInt(a.amount) }) + who, "#50aaff"]);
    else if (a.do === "status") out.push([t.states[a.st] + secs(a.dur), STATE_HEX[a.st]]);
    else if (a.do === "cleanse") out.push([t.cCleanse, STATE_HEX.controlImmune]);
    else if (a.do === "mode" && a.mult <= 0) out.push([t.cLocked + lasts(a.dur), "#98a1bf"]);
    else if (a.do === "mode") out.push([(a.interval != null ? put(t.cModeFast, { x: fmtNum(a.interval, 2) }) : t.cMode) + (a.mult !== 1 && a.damage == null ? ` ×${fmtNum(a.mult, 2)}` : "") + lasts(a.dur), "#f3c55f"]);
    else if (a.do === "effect") {
      const e = K.effects[a.fx];
      // a state the kit also gives by itself is shown once
      for (const st of e.states) if (!p.acts.some((x) => x.do === "status" && x.st === st)) out.push([t.states[st] + secs(a.dur) + who, STATE_HEX[st]]);
      for (const line of fxLines(a.fx, a.level)) out.push([line + secs(a.dur) + (a.me ? "" : t.onRival), "#a99cff"]);
    }
  }
  if (p.more && p.more.feet) out.push([t.cCleanse, STATE_HEX.controlImmune], [t.states.controlImmune + secs(lv(p.more.feet.immune, p.sl)), STATE_HEX.controlImmune], [put(t.cRadius, { v: fmtNum(lv(p.more.feet.radius, p.sl), 1) }), "#98a1bf"]);
  if (p.more && p.more.mend) out.push([put(t.cMend, { v: fmtInt(lv(p.more.mend, p.sl)) }), "#50dc8c"]);
  if (p.charges) out.push([put(t.cShots, { n: p.charges.n }), "#98a1bf"]);
  if (p.nextHit && out.length) out.push([t.onNext, "#98a1bf"]);
  return out;
}

/** What a mastery changes in the duel, in words. */
function masteryLines(side, tier, opt) {
  const t = X();
  const hk = K.heroes[side.hero];
  const hero = HERO[side.hero];
  const out = [];
  const skill = (i) => (hk.skills[i] ? nm(hk.skills[i].name) : "#" + (i + 1));
  // what it changes in how the hero fights ("=" = that is all it does here)
  const mine = (t.mOwn[side.hero] || {})[`${tier}-${opt}`];
  if (mine && mine[0] === "=") return [mine.slice(1)];
  if (mine) out.push(mine);
  for (const c of (hk.masteries[tier] || [])[opt] || []) {
    if (c.c === "interval") out.push(put(c.v <= 1 ? t.mFaster : t.mSlower, { p: fmtNum(Math.abs(1 / c.v - 1) * 100, 0) }));
    else if (c.c === "primary") out.push(put(t.mPrimary, { v: fmtNum(c.v, 2) }));
    else if (c.c === "effect") {
      const lines = fxLines(c.fx, 1);
      if (lines.length) out.push(`${t.mPassive}: ${lines.join(", ")}`);
    } else if (c.c === "add") {
      const a = resolve(c.act, side.sl, side.level, hero, true);
      const chips = a ? kitChips({ acts: [a] }) : [];
      if (chips.length) out.push(`${skill(c.slot)}: ${t.mGains} ${chips.map((x) => x[0]).join(", ")}`);
    } else if (c.c === "skill") {
      const f = c.field;
      let text = null;
      if (f === "range_add") text = c.v == null ? t.mNoRange : put(t.mRange, { v: signed(c.v, 1) });
      else if (c.v == null) text = null;
      else if (f === "cooldown_add") text = put(t.mCooldown, { v: signed(c.v, 2) });
      else if (f === "cooldown_mult") text = put(t.mCooldownX, { v: fmtNum(c.v, 2) });
      else if (f === "cast_time_add") text = put(t.mCast, { v: signed(c.v, 2) });
      else if (f === "damage_mult") text = c.v === 0 ? t.mSwap : put(t.mDamage, { v: fmtNum(c.v, 2) });
      else if (f === "duration_add") text = put(t.mDuration, { v: signed(c.v, 2) });
      else if (f === "duration_mult") text = put(t.mDurationX, { v: fmtNum(c.v, 2) });
      // (the reach comes from the ranges, below)
      if (text && !(f === "range_add" && c.v != null)) out.push(`${skill(c.slot)}: ${text}`);
    }
  }
  // the pace of the other forms of the primary attack (Mars's axe, thrown)
  const own = (hero.masteries[tier] || [])[opt];
  hero.rows.forEach((row, n) => {
    if (row.slot !== 0 || row === mainRow(hero)) return;
    const mult = ((own && own.fx) || []).filter((f) => f.k === "mul" && f.path === `rows.${n}.every`).reduce((x, f) => x * f.v, 1);
    const base = row.every[clamp(side.sl, 1, 5) - 1];
    if (mult !== 1 && base) out.push(`${nm(row.name)}: ${put(t.mPace, { v: fmtNum(base * mult, 2), b: fmtNum(base, 2) })}`);
  });
  if (tier === 2 && opt === 0) hk.skills.forEach((kit, n) => kit.more && kit.more.mend && out.push(`${skill(n)}: ${t.mBoth}`));
  for (const m of WALK.mastery(side, tier, opt)) {
    if (m.speed) out.push(put(t.mSpeed, { p: fmtNum((m.speed - 1) * 100, 0) }));
    else if (m.reach) out.push(`${m.slot ? skill(m.slot - 1) : nm(mainRow(hero).name)}: ${put(t.mReach, { v: fmtNum(m.reach, 1) })}`);
    else out.push(`${skill(+m.key.slice(1))}: ${put(m.st === "slow" ? t.mSlow : t.mHaste, { p: fmtNum(Math.abs(1 - m.v) * 100, 0) })}${m.dur ? ` ${fmtNum(m.dur, 1)} s` : ""}`);
  }
  return out;
}

const fmtPlain = (v) => String(Math.round(v * 100) / 100);

/** The abilities of a side a condition can name: [key, name]. */
function namedUses(i, except) {
  const side = DS.sides[i];
  return side.plan
    .filter((p) => p.key !== except)
    .map((p) => [p, kitOfKey(side, p.key)])
    .filter(([, kit]) => kit && kit.acts.length)
    .map(([p, kit]) => [p.key, p.key[0] === "c" ? nm(CARD[p.key.slice(2)].name) : nm(kit.name)]);
}

/** The choices a word of a condition has: [value, text]. */
function condChoices(i, key, c, word) {
  const t = X();
  if (word === "a") {
    if (c.k === "meUsed") return namedUses(i, key);
    const list = namedUses(1 - i);
    return c.k === "foeUses" ? [["any", t.any], ["control", t.control], ...list] : list;
  }
  if (word === "st") return Object.entries(t.sts);
  if (word === "not") return (c.k === "foeHas" ? t.isFoe : t.isMe).map((x, k) => [k ? "1" : "", x]);
  const [below, above] = t.ops[c.k === "meHp" || c.k === "foeHp" ? "hp" : c.k];
  return [["<", below], [">", above]];
}

/** A condition as a sentence; with `edit`, its words are the controls that change it. */
function condHtml(i, key, c, edit) {
  const t = X();
  return esc(t.cond[c.k]).replace(/\{(\w+)\}( %| s| m)?/g, (_, word, unit) => {
    if (word === "s" || word === "v") {
      const v = c[word];
      return edit ? `<span class="cnum"><input type="number" data-c="${word}" value="${v}" min="0" max="${word === "v" && (c.k === "meHp" || c.k === "foeHp") ? 100 : 300}">${unit || ""}</span>` : `<b>${fmtPlain(v)}${unit || ""}</b>`;
    }
    const list = condChoices(i, key, c, word);
    const now = word === "not" ? (c.not ? "1" : "") : c[word];
    if (!edit) return `<b>${esc((list.find((x) => x[0] === now) || ["", "…"])[1])}</b>`;
    const known = list.some((x) => x[0] === now);
    return `<select data-c="${word}">${known ? "" : `<option value="${esc(now)}" selected>—</option>`}${list.map(([v, text]) => `<option value="${esc(v)}" ${v === now ? "selected" : ""}>${esc(text)}</option>`).join("")}</select>${unit || ""}`;
  });
}

/** Who usually wins, over all the fights: shares of [A, B, nobody], the sentence, its colour and the usual times. */
function oddsOf(names) {
  const t = X();
  const f = FIGHTS;
  const pc = [f.wins[0], f.wins[1], f.none].map((x) => (x / f.count) * 100);
  const show = (v) => (v > 0 && v < 1 ? "<1" : v > 99 && v < 100 ? ">99" : fmtNum(v, 0));
  const top = pc[2] > pc[0] && pc[2] > pc[1] ? 2 : pc[0] >= pc[1] ? 0 : 1;
  const open = top === 2 || Math.abs(pc[0] - pc[1]) < 6;
  const text = top === 2 ? put(t.mostDraw, { p: show(pc[2]) }) : open ? put(t.even, { a: show(pc[0]), b: show(pc[1]) }) : put(t.winsOf, { name: names[top], p: show(pc[top]) });
  const times = [0, 1].filter((i) => f.times[i]).map((i) => put(f.wins[i] < 10 ? t.winFew : t.winTime, { name: names[i], t: fmtNum(f.times[i][1], 1), a: fmtNum(f.times[i][0], 1), b: fmtNum(f.times[i][2], 1) }));
  return { pc, show, top, open, text, times, color: open ? "#f3c55f" : SIDE_HEX[top] };
}

const niceStep = (span, parts) => {
  const raw = span / parts;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const m of [1, 2, 2.5, 5, 10]) if (raw <= m * pow) return m * pow;
  return 10 * pow;
};

/** The value of a stepped series at second t. */
function seriesAt(ser, t) {
  let v = ser.length ? ser[0][1] : 0;
  for (const p of ser) {
    if (p[0] > t + 1e-9) break;
    v = p[1];
  }
  return v;
}
