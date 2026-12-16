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
- **Tiro rápido do HBV**: linha própria, com o dano do ataque primário numa cadência bem maior (6 a 10 tiros por segundo, conforme o nível da habilidade) enquanto dura; tiros por uso, intervalo e recarga editáveis.
- **Linhas e colunas à escolha**: um seletor para quem ataca (linhas) e outro para quem defende (colunas); duplo clique deixa só aquele personagem.
- **Maestrias** dos níveis 5, 10 e 15: escolha no retrato do personagem e veja o efeito na matriz (vida e escudo, resistência, dano, cadência, golpes a mais). Cada uma só vale a partir do seu nível.
- **Comparação**: fixe os ajustes de agora como base (A), mude nível, cartas ou maestrias, e cada célula mostra o valor novo com a diferença para a base. Com um só personagem nas linhas (ou um só nas colunas), cada configuração guardada (A, B, C…) ganha a sua linha (ou coluna), com os números reais e a diferença no fim.
- **Cores** da escala à escolha.
- Português e inglês.

## Duelo (`duel.html`)

Dois personagens lutando no relógio, com os mesmos números da matriz (inclusive os valores base que você mudou nela).

- Cada lado: personagem, nível, nível das habilidades, vida + escudo no início, cartas (com cópias) e **maestrias**.
- **Chance de acertar**, separada para o ataque primário e para as habilidades. A página simula 300 lutas e mostra quanto cada lado vence, em quanto tempo, e uma luta típica em detalhe.
- **Formas do ataque primário** (ApeX-9, Caleo, Marte, Stern e Kali): quanto do tempo vai para cada uma e até que distância é usada. A espingarda do Stern perde dano com a distância e, com a maestria do nível 15, atordoa a cada 10 s.
- **Estratégia em blocos**: cada habilidade ou carta ativa tem a sua corrente "quando… e… ou… usar". Há condições sobre o rival (usou tal habilidade, está atordoado, está em recarga, vida), sobre o próprio lutador (vida, estado, usou tal habilidade) e sobre a luta (tempo, distância).
- **Estados que mudam a luta**: atordoar cancela a habilidade que está saindo ou sendo mantida e impede de atacar; silenciar impede habilidades; alvo lento ou parado é mais fácil de acertar; cegueira atrapalha a mira; veneno tira vida; imunidade a controle protege.
- **Medalhão da tartaruga** jogado nos próprios pés: espera a habilidade do rival e protege a Caleo na hora certa.
- **Áreas no chão**: segundos que o rival fica dentro (2 s por padrão); atordoado ou imobilizado, ele não sai.
- Curas com recarga (Smith, Zara), escudo, modos de tiro, roubo de vida e a explosão de Oblivion.
- Resultado: gráfico de vida + escudo, barras dos estados, dano, cura e acertos por fonte e o registro da luta.

As chances de acerto, o tempo de reação, os 3 m do corpo a corpo e a parte dos projéteis da espingarda que acerta são escolhas desta página, não números do jogo; todos podem ser mudados, menos o último. A distância é a mesma durante toda a luta.

## Salvar e compartilhar

- **Salvos** (nas duas páginas): guarde com um nome a matriz ou o duelo da tela, com os valores base alterados, e depois abra, atualize, renomeie ou apague. Fica só no navegador de quem salvou.
- **Compartilhar**: gera uma imagem da matriz ou do duelo, para copiar e colar num chat ou baixar; no celular, também para enviar a outro aplicativo. A imagem é feita no próprio navegador e não é enviada a lugar nenhum.

Itens não entram. Os valores são aproximados. Retratos: arte pública dos personagens.

É uma página estática (HTML, CSS e JavaScript, sem dependências): abra `index.html` (a matriz) ou `duel.html` (o duelo), ou publique a pasta no GitHub Pages.
