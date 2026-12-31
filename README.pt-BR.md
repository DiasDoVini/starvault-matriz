[English](README.md) | **Português (Brasil)**

# StarVault — Matriz

Página de fã, não oficial: quantos golpes (ou quanto tempo) cada ataque de cada personagem de STARVAULT
leva para derrubar cada um dos outros. Linhas atacam, colunas defendem.

- **Golpes**, **Tempo até matar**, **Dano por golpe** e **% por golpe**.
- Nível, vida + escudo inicial e **cartas** (com o número de cópias) de quem ataca e de quem defende; nível das habilidades e distância.
- Cartas de situação: Last Stand liga no meio da sequência, Berserk pela vida de quem ataca, Underdog pela diferença de nível, Matriz Guardiã perto de torre, ativas (Sobrecarga, Campo Nulo) nas suas janelas de tempo.
- **Diferença das cartas**: golpes a mais ou a menos que sem nenhuma carta.
- Linhas por ataque: primário (cinza), habilidade 1 (azul), habilidade 2 (laranja) e ultimate (roxo), com filtro.
- Passe o mouse numa célula para ver o detalhe (no celular, toque).
- **Valores base**: vida, escudo, dano, intervalo, recarga e duração de cada personagem podem ser mudados (ficam só no seu navegador). Clicar no retrato de um personagem na matriz abre os valores dele.
- Habilidades que valem mais de um golpe por uso (a ultimate da Kali) ou que causam dano por alguns segundos (as ultimates de RSD e Nitro) têm o máximo de golpes e a duração editáveis; a marca ×2 no canto da célula avisa quando um uso só não basta.
- **Tempo das habilidades**: a linha de uma habilidade mostra quanto UM uso dela leva para derrubar, sem contar a recarga; quando um uso não basta, a célula mostra quantos usos são precisos (×3). A linha do primário pode usar junto as habilidades de dano, e dá para escolher quais no retrato de cada personagem.
- **Rajada da Caleo**: 5 adagas prontas, jogadas uma atrás da outra; depois cada adaga leva 0,7 s para voltar (valores editáveis).
- **Gancho da Morte da Caleo**: linha própria, com as adagas que cabem nos 3 s em que o alvo fica atordoado; as maestrias que aumentam esse dano contam, e os segundos são editáveis.
- **Tiro rápido do HBV**: linha própria, com o dano do ataque primário a 6 a 10 tiros por segundo conforme o nível da habilidade, enquanto houver energia na barra (24 a 60 tiros). Junto com o primário, a barra funciona como uma rajada: os tiros a mais saem assim que há energia, sem esperar ela encher. Tiros por barra, intervalo e tempo para encher são editáveis.
- **Linhas e colunas à escolha**: um seletor para quem ataca (linhas) e outro para quem defende (colunas); duplo clique deixa só aquele personagem.
- **Maestrias** dos níveis 5, 10 e 15: escolha no retrato do personagem e veja o efeito na matriz (vida e escudo, resistência, dano, cadência, golpes a mais). Cada uma só vale a partir do seu nível.
- **Comparação**: fixe os ajustes de agora como base (A), mude nível, cartas ou maestrias, e cada célula mostra o valor novo com a diferença para a base. Com um só personagem nas linhas (ou um só nas colunas), cada configuração guardada (A, B, C…) ganha a sua linha (ou coluna), com os números reais e a diferença no fim.
- **Torre e core**: colunas próprias como alvos (72.000 e 144.000 de vida), e a torre também como linha de ataque (2.400 por tiro, um por segundo). O Protocolo de Cerco dá +4% de dano contra eles por cópia; as médias continuam só entre heróis.
- **Creeps e Titã**: creep de rota, creep da floresta, Titã selvagem e Titã controlado nas linhas e nas colunas. O Titã e os creeps de rota ficam mais fortes a cada minuto de partida, até o 33, e os da floresta têm três níveis: dois controles nos ajustes escolhem o minuto e o nível. O ritmo dos ataques, o dano da bola de fogo e os números dos creeps da floresta são estimativas.
- **Cores** da escala à escolha.
- Inglês (padrão) e português: use o botão PT/EN no topo; a escolha fica salva no navegador.

## Duelo (`duel.html`)

Dois personagens lutando no relógio, com os mesmos números da matriz (inclusive os valores base que você mudou nela).

- Cada lado: personagem, nível, nível das habilidades, vida + escudo no início, cartas (com cópias) e **maestrias**.
- **Torre e core como adversários**: a torre atira no herói que está na zona dela (2.400 por segundo), com a opção de creeps segurando a torre por alguns segundos; o core não ataca. Estruturas não sofrem controle nem efeitos, e todo ataque contra elas acerta.
- **Creeps e Titã como adversários**: cada um com o seu minuto ou nível. Alguns ataques não causam dano no Titã e ficam de fora.
- **Chance de acertar**, separada para o ataque primário e para as habilidades. A página simula 300 lutas e mostra quanto cada lado vence, em quanto tempo, e uma luta típica em detalhe.
- **Formas do ataque primário** (ApeX-9, Caleo, Marte, Stern e Kali): quanto do tempo vai para cada uma e até que distância é usada. A espingarda do Stern perde dano com a distância e, com a maestria do nível 15, atordoa a cada 10 s.
- **Estratégia em blocos**: cada habilidade ou carta ativa tem a sua corrente "quando… e… ou… usar". Há condições sobre o rival (usou tal habilidade, está atordoado, está em recarga, vida), sobre o próprio lutador (vida, estado, usou tal habilidade) e sobre a luta (tempo, distância).
- **Estados que mudam a luta**: atordoar cancela a habilidade que está saindo ou sendo mantida e impede de atacar; silenciar impede habilidades; alvo lento ou parado é mais fácil de acertar; cegueira atrapalha a mira; veneno tira vida; imunidade a controle protege.
- **Medalhão da tartaruga** jogado nos próprios pés: espera a habilidade do rival e protege a Caleo na hora certa.
- **Áreas no chão**: segundos que o rival fica dentro (2 s por padrão); atordoado ou imobilizado, ele não sai.
- A barra de energia do Tiro rápido do HBV: gasta enquanto ele atira, volta quando ele para, e dá para escolher a partir de quanto ela é usada de novo.
- Curas com recarga (Smith, Zara), escudo, modos de tiro, roubo de vida e a explosão de Oblivion.
- **Escolher uma luta**: a lista das 300 lutas simuladas, com filtro por quem vence e ordem (mais apertadas, mais rápidas, mais longas); tocar numa abre o gráfico e o registro dela.
- **Simulação automática com cartas**: kits recomendados para cada personagem (a lista do próprio jogo, a melhor na simulação, ataque, defesa, cartas ativas e as cartas de agora), comprados com os mesmos créditos, uns contra os outros ou contra todos os personagens. Tocar numa célula leva os kits para o duelo. "Melhor na simulação" foi procurada carta a carta em lutas no nível 15, a 8 m, contra rivais com a lista do jogo.
- Resultado: gráfico de vida + escudo, barras dos estados, dano, cura e acertos por fonte e o registro da luta.

As chances de acerto, o tempo de reação, os 3 m do corpo a corpo e a parte dos projéteis da espingarda que acerta são escolhas desta página, não números do jogo; todos podem ser mudados, menos o último. A distância é a mesma durante toda a luta.

## No celular

- As páginas ficam numa barra embaixo da tela, e cada página mostra uma seção por vez; os mesmos botões, no computador, levam até a seção.
- **Matriz**: “Um herói” mostra o herói escolhido contra todos, atacando ou defendendo; “Tabela inteira” volta à tabela completa.
- **Mapa**: aproxime com dois dedos ou abra em tela cheia.
- As fontes (Teko, Saira e Orbitron) vêm junto com a página, com a licença em `fonts/OFL.txt`.

## Heróis (`heroes.html`)

A ficha de cada personagem, do nível 1 ao 33.

- Facção, função, tipo de dano e as notas de velocidade, armadura, dano e dificuldade.
- **Cartas equipadas**: 5 lugares para passivas e 3 para ativas, mais os artefatos, com cópias e custo; ou uma lista pronta (a do jogo, a melhor na simulação). Vida, escudo, velocidade, dano, cura e defesa aparecem com o valor novo, o de antes e a diferença.
- **Situações** das cartas (vida baixa, ativas ligadas, perto de torre, rival acima, distância): o interruptor só aparece quando uma carta equipada depende dela.
- **Maestrias** dos níveis 5, 10 e 15.
- Ataque primário, passivas e habilidades: o que fazem, como usar e a tabela dos 5 níveis; dano, cura e recarga ganham uma segunda linha quando as cartas ou maestrias mudam o valor.
- Vida, escudo e dano por nível em gráfico e em tabela, sem e com as cartas.
- **Ordem de compra**: o que comprar primeiro com 2.000, 5.000 e 10.000 créditos, pela lista que mais vence nas lutas simuladas.
- **Cura e recarga de escudo**: cada fonte de cura, por segundo, por uso e numa luta de alguns segundos, ao lado das de todos os personagens, das fontes de cura e do remendo de escudo.
- **Comparar**: até 4 personagens lado a lado, com vida, dano, velocidade, cura, alcance, duelos vencidos em cada momento da partida e um contra o outro.
- **Ficha em imagem**: uma imagem do personagem com números, cartas, maestrias e rivais, para copiar, baixar ou enviar.
- `heroes.html#kali` abre direto num personagem.

## Times (`teams.html`)

Monte dois times de 5, escolha o momento da partida e veja o que cada um tem (vida, dano, cura, tempo para derrubar uma torre), o que falta (cura, tanque, controle, variedade de dano), quem leva vantagem contra quem e bons personagens contra o time inimigo. **Copiar link** abre os mesmos times em outro navegador, e “Levar para a Estratégia” põe os dois no mapa. Os confrontos são 1 contra 1.

## Cartas (`cards.html`)

Todas as cartas por tipo, com busca, filtro e ordem por nome ou preço. Cada uma mostra o preço, o texto e o efeito por número de cópias, e pode ser equipada no personagem aberto na página Heróis.

As duas páginas usam sempre os valores originais (o que foi editado na matriz não entra). 

## Mapa (`map.html`)

- **Mapa visto de cima** com marcações de core, torres, Titã, torres de visão, artefatos (verde, roxo ou laranja), portais, Rito do cristal, fontes de cura e plataformas de salto, por time. Passe o mouse ou toque numa marcação para ver um balão com a imagem e a descrição. Aproxime com a roda do mouse ou com os botões.
- **Editar**: põe, move, renomeia e tira marcações; elas ficam no navegador, e dá para copiar e colar a lista.
- **Rotas das lanes**: em Editar, desenhe com o mouse ou o dedo o caminho de cada rota; “Copiar rotas” copia o desenho e “Colar marcações” também aceita rotas. Sem desenho, valem as rotas da página.
- **Guia do mapa**: o que cada coisa faz, com os números conhecidos.
- **Estratégia** (5 contra 5): escolha os heróis, o nível, as habilidades, os créditos e o kit de cartas de cada time, arraste os heróis pelo mapa e desenhe setas das jogadas, em etapas que dá para animar. **Copiar link** abre a mesma estratégia em outro navegador (os dados vão depois do `#`).
- **Cerco**: no modo Estratégia, clique numa torre ou num core para ver em quanto tempo o time inimigo o derruba. Cada herói luta como no duelo, contra a estrutura; a torre atira nos creeps pelo tempo informado e depois num herói por vez, na ordem da lista, até derrubá-lo. Não conta defensores nem cura de aliados.
- **Ondas de creeps**: no modo Estratégia, “Soltar ondas” faz os creeps dos dois times andarem pelas rotas, lutarem entre si e atacarem as torres e o core, com a vida e o dano do minuto da partida. Dá para escolher quem manda ondas em cada rota, a velocidade, o intervalo, o tamanho da onda e o dano da bomba. Os heróis só entram nessa conta quando têm uma rota; ritmo, alcance e creeps especiais são estimativas.
- **Rota de um herói**: no modo Estratégia, botão “Rota”: escolha o herói e clique ou arraste no mapa para traçar por onde ele anda. Clique num artefato, portal, torre de visão, torre de defesa, core, Titã, fonte ou herói inimigo para escolher o objetivo. “Simular” faz o herói andar na velocidade dele, matar os creeps do caminho, derrotar os 3 guardas antes de o artefato aparecer, capturar e batalhar. Cada luta é a do simulador de duelo, com nível, cartas, artefatos e a vida que sobrou, na distância em que as habilidades alcançam (ou na que você escolher). Perto de uma torre, ele espera os creeps do time e recua quando vira o alvo. Tempos de captura, guardas e fonte são estimativas que dá para mudar.
- **Alcance das torres**: cada torre mostra a zona dela, e em fúria (aos 75% e aos 25% da vida) a zona maior. Em Editar, clique numa torre e arraste os círculos: todas mudam juntas. Os tamanhos são estimativas.
- **Portais e torres de visão**: ficam com a cor do time que os capturou, e só esse time usa o portal.
- **Alturas**: o mapa já vem com os lugares altos, os paredões, as subidas e os saltos marcados; em Editar dá para mudar tudo. Os heróis fazem o caminho mais curto até cada objetivo e dão a volta onde não passam; quem voa, pula alto ou escala sobe direto, e qualquer um pode pular de um lugar alto para baixo. Portais e plataformas de salto entram no caminho. Eles desviam da zona das torres inimigas de pé quando há por onde. O quanto cada herói sobe é estimativa.
- **Lutas em grupo**: numa rota que termina num inimigo ou no Titã, quem está perto entra na luta, de 2 contra 2 até 5 contra 5, com a cura dos aliados. O Titã pode ser disputado pelos dois times.
- **Gravar vídeo**: grava a simulação (ou as etapas, quando não há rota) num vídeo de até 2 minutos, feito no próprio navegador, para baixar ou enviar. O formato é MP4, ou WebM nos navegadores que não gravam MP4.
- **Alcance**: coloque heróis no mapa e veja, em escala, até onde vai cada ataque: linha para tiros e projéteis, círculo, retângulo ou cone para áreas. As maestrias escolhidas mudam o alcance e a área. Arraste a mira para apontar; passe o mouse num ataque da lista para destacá-lo ou clique para ver só ele. Linhas na mesma direção ficam lado a lado, com a distância na ponta. “≈” marca distâncias aproximadas.

## MCP (`mcp.html`)

As ferramentas desta página para agentes de IA (Claude, Codex e outros): tabela de golpes, duelos, builds, times, mapa, alcances, cercos, ondas e jogadas, com imagens e animações.

- O botão **MCP**, no topo de todas as páginas, leva aos instaladores do Claude para Windows e Mac e aos comandos do Claude Code e do Codex.
- O programa instalado baixa os arquivos desta página (listados em `mcp/index.json`, com a soma de verificação de cada um) e roda tudo no computador da pessoa. Quando a página muda, as ferramentas mudam junto.
- `mcp/tools.js` descreve as ferramentas e `mcp/agent-*.js` chama as funções de cada página.

## Salvar e compartilhar

- **Salvos** (nas duas páginas): guarde com um nome a matriz ou o duelo da tela, com os valores base alterados, e depois abra, atualize, renomeie ou apague. Fica só no navegador de quem salvou.
- **Compartilhar**: gera uma imagem da matriz ou do duelo, para copiar e colar num chat ou baixar; no celular, também para enviar a outro aplicativo. A imagem é feita no próprio navegador e não é enviada a lugar nenhum.

- **Copiar link** (no duelo): um endereço que abre o mesmo duelo. Os dados vão depois do `#`, então não chegam a servidor nenhum.

Itens não entram. Os valores são aproximados. Retratos: arte pública dos personagens. STARVAULT, o logotipo e a arte pertencem à Theia Games e vêm do kit de criadores do jogo; esta página não é feita nem endossada por ela.

É uma página estática (HTML, CSS e JavaScript, sem dependências): abra `index.html` (a página inicial), `matrix.html` (a matriz), `duel.html` (o duelo), `heroes.html` (os heróis), `cards.html` (as cartas), `teams.html` (os times) ou `map.html` (o mapa), ou publique a pasta no GitHub Pages.
