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
- **Tiro rápido do HBV**: linha própria, com o dano do ataque primário numa cadência bem maior (6 a 10 tiros por segundo, conforme o nível da habilidade) enquanto dura; tiros por uso, intervalo e recarga editáveis.
- **Linhas e colunas à escolha**: um seletor para quem ataca (linhas) e outro para quem defende (colunas); duplo clique deixa só aquele personagem.
- **Maestrias** dos níveis 5, 10 e 15: escolha no retrato do personagem e veja o efeito na matriz (vida e escudo, resistência, dano, cadência, golpes a mais). Cada uma só vale a partir do seu nível.
- **Comparação**: fixe os ajustes de agora como base (A), mude nível, cartas ou maestrias, e cada célula mostra o valor novo com a diferença para a base. Com um só personagem nas linhas (ou um só nas colunas), cada configuração guardada (A, B, C…) ganha a sua linha (ou coluna), com os números reais e a diferença no fim.
- **Cores** da escala à escolha.
- Português e inglês.

## Duelo (`duel.html`)

Dois personagens lutando no relógio, com os mesmos números da matriz (inclusive os valores base que você mudou nela).

- Cada lado: personagem, nível, nível das habilidades, vida + escudo no início, cartas (com cópias) e **maestrias**.
- **Ordem de uso** das habilidades e das cartas ativas, com liga/desliga e gatilho ("assim que pronta" ou "com vida abaixo de X%").
- Estados que mudam a luta: atordoar, congelar, silenciar, desarmar, imobilizar, invencível, invisível, imune a controle, sem cura, à prova de morte.
- Dano e cura por segundo, escudo, modos de tiro, roubo de vida, o próximo golpe carregado (Choque Preciso) e a explosão de Oblivion quando o dono cai.
- O ataque primário segue a matriz: energia da arma do Smith, as 5 adagas da Caleo, o arco da Artheya.
- Resultado: quem vence e em quanto tempo, gráfico de vida + escudo, barras dos estados, dano e cura por fonte e o registro da luta.
- Distância, tempo máximo e a opção de lutar só com o ataque primário.

Os dois sempre se acertam: mira, esquiva, cobertura e alcance do ataque primário não entram.

Itens não entram. Os valores são aproximados. Retratos: arte pública dos personagens.

É uma página estática (HTML, CSS e JavaScript, sem dependências): abra `index.html` (a matriz) ou `duel.html` (o duelo), ou publique a pasta no GitHub Pages.
