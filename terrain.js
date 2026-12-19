// The heights of the map page, drawn by hand in the marks' editor: high ground, walls, ways up and jump pads.
// paths.js turns them into the way each hero takes.
"use strict";

const TTEXT = {
  pt: {
    trTitle: "Alturas",
    trTools: { sel: "Escolher", area: "Área alta", wall: "Parede", climb: "Subida", jump: "Salto" },
    trHints: {
      sel: "Clique numa área, parede, subida ou salto para mudar a altura, mover os pontos ou apagar.",
      area: "Contorne um lugar mais alto (ou mais baixo, com altura negativa) arrastando, ou clique ponto a ponto e feche no primeiro. O resto do mapa tem altura 0; a borda vira penhasco sozinha.",
      wall: "Desenhe o que barra a passagem, como um muro ou uma fila de pedras. Só passa por cima quem sobe mais que a altura dela.",
      climb: "Arraste por cima do penhasco ou da parede onde há escada, rampa ou ponte: ali todo mundo passa. Comece e termine um pouco para fora da borda.",
      jump: "Arraste da plataforma de salto até onde ela joga o herói.",
    },
    trH: "Altura (m)",
    trNever: "Ninguém passa",
    trMirror: "Espelhar no outro lado",
    trMirrorTip: "O mapa é quase igual dos dois lados: o que você desenha aparece também no lado oposto.",
    trFinish: "Concluir",
    trCancel: "Cancelar",
    trUndo: "Desfazer",
    trDel: "Apagar",
    trDelPt: "Apagar ponto",
    trCopy: "Copiar alturas",
    trCopied: "Alturas copiadas: cole numa mensagem para mandar.",
    trClear: "Apagar todas",
    trClearAsk: "Apagar todas as alturas?",
    trItem: { area: "Área de {h} m", wall: "Parede de {h} m", wallNo: "Parede que ninguém passa", climb: "Subida", jump: "Salto" },
    upTitle: "Sobe sem escada até (m)",
    upBy: "com {a}",
    upTip: "Quantos metros este herói sobe sozinho, com o pulo ou uma habilidade. É estimativa: mude se souber o valor certo. Para descer, qualquer um pula.",
    hNoWay: "não há caminho andando até aqui",
    hClimbs: ["1 subida sozinho", "{n} subidas sozinho"],
  },
  en: {
    trTitle: "Heights",
    trTools: { sel: "Pick", area: "High ground", wall: "Wall", climb: "Way up", jump: "Jump" },
    trHints: {
      sel: "Click an area, a wall, a way up or a jump to change its height, move its points or delete it.",
      area: "Trace a higher place (or a lower one, with a negative height) by dragging, or click point by point and close it on the first one. The rest of the map is at height 0; the edge becomes a cliff by itself.",
      wall: "Draw what blocks the way, such as a wall or a row of rocks. Only those who climb more than its height get over it.",
      climb: "Drag across the cliff or the wall where there are stairs, a ramp or a bridge: everyone gets through there. Start and end a little outside the edge.",
      jump: "Drag from the jump pad to where it throws the hero.",
    },
    trH: "Height (m)",
    trNever: "Nobody gets over",
    trMirror: "Mirror on the other side",
    trMirrorTip: "The map is nearly the same on both sides: what you draw also shows up on the opposite one.",
    trFinish: "Finish",
    trCancel: "Cancel",
    trUndo: "Undo",
    trDel: "Delete",
    trDelPt: "Delete point",
    trCopy: "Copy heights",
    trCopied: "Heights copied: paste them in a message to send.",
    trClear: "Delete all",
    trClearAsk: "Delete all the heights?",
    trItem: { area: "Area at {h} m", wall: "{h} m wall", wallNo: "Wall nobody gets over", climb: "Way up", jump: "Jump" },
    upTitle: "Climbs without stairs up to (m)",
    upBy: "with {a}",
    upTip: "How many metres this hero climbs alone, with a jump or an ability. It is an estimate: change it if you know the right value. Anyone can jump down.",
    hNoWay: "there is no way to walk here",
    hClimbs: ["1 climb alone", "{n} climbs alone"],
  },
};
Object.assign(WTEXT.pt, TTEXT.pt);
Object.assign(WTEXT.en, TTEXT.en);

// ------------------------------------------------------------------ what is drawn

// An item: {k:"area", h, p} (a closed shape h metres high), {k:"wall", h, p} (a line; h null = nobody gets over),
// {k:"climb", p:[a,b]} (everyone gets through along it) and {k:"jump", p:[a,b]} (a pad and where it throws to).
const TKINDS = ["area", "wall", "climb", "jump"];
/** The heights the page comes with, drawn over the map by hand. */
const DEFAULT_TERRAIN = [
  { k: "area", h: 6, p: [[0.5752, 0.4475], [0.583, 0.4407], [0.5941, 0.4398], [0.5958, 0.4252], [0.5847, 0.4244], [0.5727, 0.4184], [0.571, 0.4132], [0.5881, 0.4064], [0.613, 0.3884], [0.6138, 0.3746], [0.6018, 0.3584], [0.5924, 0.3515], [0.5547, 0.3498], [0.5341, 0.3575], [0.5247, 0.3566], [0.5272, 0.3283], [0.5212, 0.3258], [0.4947, 0.3258], [0.4912, 0.3309], [0.4749, 0.3275], [0.4518, 0.3301], [0.4261, 0.3549], [0.4218, 0.3738], [0.4029, 0.4021], [0.3832, 0.4252], [0.3686, 0.4329], [0.3712, 0.4141], [0.3678, 0.4115], [0.3532, 0.4124], [0.3403, 0.4269], [0.3266, 0.4621], [0.3386, 0.4732], [0.3446, 0.4869], [0.3566, 0.4998], [0.3584, 0.5135], [0.3652, 0.5144], [0.3669, 0.5204], [0.3755, 0.5204], [0.3772, 0.5152], [0.3858, 0.511], [0.3901, 0.5178], [0.4089, 0.5178], [0.4166, 0.5144], [0.4226, 0.5007], [0.4235, 0.4887], [0.4389, 0.4612], [0.4732, 0.4218], [0.4844, 0.4166], [0.5178, 0.4158], [0.5341, 0.4226], [0.5538, 0.4372], [0.5667, 0.4518], [0.5795, 0.4527]] },
  { k: "area", h: 6, p: [[0.4328, 0.5525], [0.425, 0.5593], [0.4139, 0.5602], [0.4122, 0.5748], [0.4233, 0.5756], [0.4353, 0.5816], [0.437, 0.5868], [0.4199, 0.5936], [0.395, 0.6116], [0.3942, 0.6254], [0.4062, 0.6416], [0.4156, 0.6485], [0.4533, 0.6502], [0.4739, 0.6425], [0.4833, 0.6434], [0.4808, 0.6717], [0.4868, 0.6742], [0.5133, 0.6742], [0.5168, 0.6691], [0.5331, 0.6725], [0.5562, 0.6699], [0.5819, 0.6451], [0.5862, 0.6262], [0.6051, 0.5979], [0.6248, 0.5748], [0.6394, 0.5671], [0.6368, 0.5859], [0.6402, 0.5885], [0.6548, 0.5876], [0.6677, 0.5731], [0.6814, 0.5379], [0.6694, 0.5268], [0.6634, 0.5131], [0.6514, 0.5002], [0.6496, 0.4865], [0.6428, 0.4856], [0.6411, 0.4796], [0.6325, 0.4796], [0.6308, 0.4848], [0.6222, 0.489], [0.6179, 0.4822], [0.5991, 0.4822], [0.5914, 0.4856], [0.5854, 0.4993], [0.5845, 0.5113], [0.5691, 0.5388], [0.5348, 0.5782], [0.5236, 0.5834], [0.4902, 0.5842], [0.4739, 0.5774], [0.4542, 0.5628], [0.4413, 0.5482], [0.4285, 0.5473]] },
  { k: "climb", p: [[0.3239, 0.5365], [0.3468, 0.5073]] },
  { k: "climb", p: [[0.6841, 0.4635], [0.6612, 0.4927]] },
  { k: "climb", p: [[0.3449, 0.506], [0.3436, 0.4711]] },
  { k: "climb", p: [[0.6631, 0.494], [0.6644, 0.5289]] },
  { k: "climb", p: [[0.3449, 0.4673], [0.3887, 0.4387]] },
  { k: "climb", p: [[0.6631, 0.5327], [0.6193, 0.5613]] },
  { k: "climb", p: [[0.3715, 0.6213], [0.4462, 0.6412]] },
  { k: "climb", p: [[0.6365, 0.3787], [0.5618, 0.3588]] },
  { k: "climb", p: [[0.4502, 0.6412], [0.4891, 0.6322]] },
  { k: "climb", p: [[0.5578, 0.3588], [0.5189, 0.3678]] },
  { k: "jump", p: [[0.1947, 0.9467], [0.4813, 0.8075]] },
  { k: "jump", p: [[0.8013, 0.0372], [0.5267, 0.1925]] },
  { k: "jump", p: [[0.0381, 0.8615], [0.1743, 0.5175]] },
  { k: "jump", p: [[0.9806, 0.1501], [0.8337, 0.4825]] },
  { k: "jump", p: [[0.2214, 0.354], [0.7177, 0.4889]] },
  { k: "jump", p: [[0.7742, 0.6481], [0.2903, 0.5111]] },
  { k: "jump", p: [[0.1969, 0.5036], [0.3778, 0.1817]] },
  { k: "jump", p: [[0.8109, 0.4879], [0.6302, 0.8183]] },
  { k: "jump", p: [[0.5025, 0.7933], [0.787, 0.569]] },
  { k: "jump", p: [[0.5023, 0.1856], [0.221, 0.431]] },
  { k: "wall", h: 6, p: [[0.3738, 0.6464], [0.4208, 0.6464], [0.4356, 0.6531], [0.4437, 0.6612], [0.4625, 0.6612], [0.4881, 0.6679], [0.5096, 0.68], [0.5633, 0.68], [0.5956, 0.6571], [0.6158, 0.5912], [0.6696, 0.5899], [0.6763, 0.5872], [0.6938, 0.5684], [0.6884, 0.5509], [0.6884, 0.5267], [0.683, 0.52], [0.683, 0.5119]] },
  { k: "wall", h: 6, p: [[0.6342, 0.3536], [0.5872, 0.3536], [0.5724, 0.3469], [0.5643, 0.3388], [0.5455, 0.3388], [0.5199, 0.3321], [0.4984, 0.32], [0.4447, 0.32], [0.4124, 0.3429], [0.3922, 0.4088], [0.3384, 0.4101], [0.3317, 0.4128], [0.3142, 0.4316], [0.3196, 0.4491], [0.3196, 0.4733], [0.325, 0.48], [0.325, 0.4881]] },
  { k: "wall", h: 6, p: [[0.4313, 0.505], [0.4318, 0.4836], [0.4373, 0.4776], [0.4428, 0.4612], [0.469, 0.4339], [0.4854, 0.429], [0.5138, 0.4284], [0.5379, 0.435], [0.5603, 0.4503]] },
  { k: "wall", h: 6, p: [[0.5767, 0.495], [0.5762, 0.5164], [0.5707, 0.5224], [0.5652, 0.5388], [0.539, 0.5661], [0.5226, 0.571], [0.4942, 0.5716], [0.4701, 0.565], [0.4477, 0.5497]] },
  { k: "wall", h: 6, p: [[0.6325, 0.8777], [0.6325, 0.9236], [0.629, 0.9271], [0.5866, 0.9307], [0.576, 0.9165], [0.5707, 0.9148], [0.5159, 0.9148], [0.5141, 0.9218], [0.5035, 0.9342], [0.4929, 0.9377], [0.4912, 0.9413], [0.4717, 0.943], [0.4682, 0.9483], [0.4523, 0.9572], [0.4452, 0.966], [0.4346, 0.9554], [0.424, 0.9519], [0.4081, 0.9519], [0.3922, 0.966], [0.3587, 0.9678], [0.3534, 0.9731]] },
  { k: "wall", h: 6, p: [[0.3755, 0.1223], [0.3755, 0.0764], [0.379, 0.0729], [0.4214, 0.0693], [0.432, 0.0835], [0.4373, 0.0852], [0.4921, 0.0852], [0.4939, 0.0782], [0.5045, 0.0658], [0.5151, 0.0623], [0.5168, 0.0587], [0.5363, 0.057], [0.5398, 0.0517], [0.5557, 0.0428], [0.5628, 0.034], [0.5734, 0.0446], [0.584, 0.0481], [0.5999, 0.0481], [0.6158, 0.034], [0.6493, 0.0322], [0.6546, 0.0269]] },
  { k: "wall", h: 6, p: [[0.0248, 0.6165], [0.0349, 0.5746], [0.0298, 0.5384], [0.0597, 0.4692], [0.0788, 0.4419], [0.0889, 0.4012], [0.108, 0.3561], [0.1061, 0.3466], [0.094, 0.3269], [0.0915, 0.3034]] },
  { k: "wall", h: 6, p: [[0.9832, 0.3835], [0.9731, 0.4254], [0.9782, 0.4616], [0.9483, 0.5308], [0.9292, 0.5581], [0.9191, 0.5988], [0.9, 0.6439], [0.9019, 0.6534], [0.914, 0.6731], [0.9165, 0.6966]] },
  { k: "wall", h: 6, p: [[0.0935, 0.3005], [0.0973, 0.2907], [0.1137, 0.2704], [0.1121, 0.2502], [0.1153, 0.2448], [0.1301, 0.2327], [0.146, 0.2273], [0.1514, 0.2213], [0.1656, 0.2174], [0.176, 0.1972], [0.2066, 0.1775], [0.2148, 0.1639], [0.2165, 0.1502]] },
  { k: "wall", h: 6, p: [[0.9145, 0.6995], [0.9107, 0.7093], [0.8943, 0.7296], [0.8959, 0.7498], [0.8927, 0.7552], [0.8779, 0.7673], [0.862, 0.7727], [0.8566, 0.7787], [0.8424, 0.7826], [0.832, 0.8028], [0.8014, 0.8225], [0.7932, 0.8361], [0.7915, 0.8498]] },
  { k: "wall", h: 6, p: [[0.2166, 0.1472], [0.2134, 0.09], [0.2216, 0.0678], [0.2464, 0.0526], [0.2807, 0.0449], [0.296, 0.0424], [0.3112, 0.0875], [0.3442, 0.1262], [0.3645, 0.1313], [0.3722, 0.1281], [0.3779, 0.1186]] },
  { k: "wall", h: 6, p: [[0.7914, 0.8528], [0.7946, 0.91], [0.7864, 0.9322], [0.7616, 0.9474], [0.7273, 0.9551], [0.712, 0.9576], [0.6968, 0.9125], [0.6638, 0.8738], [0.6435, 0.8687], [0.6358, 0.8719], [0.6301, 0.8814]] },
  { k: "wall", h: 6, p: [[0.8648, 0.4477], [0.8458, 0.4368], [0.8197, 0.4273], [0.8027, 0.4283], [0.7936, 0.4453], [0.7728, 0.4586], [0.7813, 0.5079], [0.7723, 0.5136], [0.7595, 0.5293], [0.7566, 0.5468], [0.7529, 0.5525]] },
  { k: "wall", h: 6, p: [[0.1432, 0.5523], [0.1622, 0.5632], [0.1883, 0.5727], [0.2053, 0.5717], [0.2144, 0.5547], [0.2352, 0.5414], [0.2267, 0.4921], [0.2357, 0.4864], [0.2485, 0.4707], [0.2514, 0.4532], [0.2551, 0.4475]] },
  { k: "wall", h: 6, p: [[0.8482, 0.5174], [0.8302, 0.5274], [0.8012, 0.5279], [0.797, 0.5426], [0.7766, 0.5459], [0.7623, 0.5535]] },
  { k: "wall", h: 6, p: [[0.1598, 0.4826], [0.1778, 0.4726], [0.2068, 0.4721], [0.211, 0.4574], [0.2314, 0.4541], [0.2457, 0.4465]] },
  { k: "wall", h: 6, p: [[0.8672, 0.4904], [0.8639, 0.4724], [0.8653, 0.4487]] },
  { k: "wall", h: 6, p: [[0.1408, 0.5096], [0.1441, 0.5276], [0.1427, 0.5513]] },
  { k: "area", h: 6, p: [[0.843, 0.5128], [0.8069, 0.5185], [0.7927, 0.5062], [0.787, 0.4606], [0.7932, 0.4492], [0.8027, 0.445], [0.8325, 0.444], [0.8539, 0.4573], [0.8634, 0.4715], [0.8643, 0.4843], [0.8392, 0.5138]] },
  { k: "area", h: 6, p: [[0.165, 0.4872], [0.2011, 0.4815], [0.2153, 0.4938], [0.221, 0.5394], [0.2148, 0.5508], [0.2053, 0.555], [0.1755, 0.556], [0.1541, 0.5427], [0.1446, 0.5285], [0.1437, 0.5157], [0.1688, 0.4862]] },
  { k: "climb", p: [[0.8643, 0.5089], [0.8392, 0.4923]] },
  { k: "climb", p: [[0.1437, 0.4911], [0.1688, 0.5077]] },
  { k: "area", h: 6, p: [[0.4696, 0.8351], [0.4559, 0.8337], [0.4456, 0.8205], [0.4432, 0.8149], [0.4446, 0.8003], [0.4578, 0.7768], [0.4714, 0.7716], [0.4945, 0.7721], [0.5105, 0.7754], [0.5166, 0.7815], [0.5218, 0.79], [0.5232, 0.8125], [0.5091, 0.8285], [0.4865, 0.8309], [0.4719, 0.8365]] },
  { k: "area", h: 6, p: [[0.5384, 0.1649], [0.5521, 0.1663], [0.5624, 0.1795], [0.5648, 0.1851], [0.5634, 0.1997], [0.5502, 0.2232], [0.5366, 0.2284], [0.5135, 0.2279], [0.4975, 0.2246], [0.4914, 0.2185], [0.4862, 0.21], [0.4848, 0.1875], [0.4989, 0.1715], [0.5215, 0.1691], [0.5361, 0.1635]] },
  { k: "wall", h: 6, p: [[0.5077, 0.7569], [0.4479, 0.7569], [0.4409, 0.7753], [0.4281, 0.7569], [0.4206, 0.755], [0.4253, 0.7927], [0.4249, 0.8247], [0.4329, 0.8228], [0.4559, 0.8421], [0.4728, 0.8468], [0.4879, 0.8449]] },
  { k: "wall", h: 6, p: [[0.5003, 0.2431], [0.5601, 0.2431], [0.5671, 0.2247], [0.5799, 0.2431], [0.5874, 0.245], [0.5827, 0.2073], [0.5831, 0.1753], [0.5751, 0.1772], [0.5521, 0.1579], [0.5352, 0.1532], [0.5201, 0.1551]] },
  { k: "wall", h: 6, p: [[0.5081, 0.755], [0.5326, 0.7696], [0.5392, 0.7884], [0.5392, 0.8035], [0.5354, 0.8152], [0.5246, 0.8294], [0.5124, 0.8369]] },
  { k: "wall", h: 6, p: [[0.4999, 0.245], [0.4754, 0.2304], [0.4688, 0.2116], [0.4688, 0.1965], [0.4726, 0.1848], [0.4834, 0.1706], [0.4956, 0.1631]] },
  { k: "climb", p: [[0.5128, 0.8665], [0.4964, 0.8237]] },
  { k: "climb", p: [[0.4952, 0.1335], [0.5116, 0.1763]] },
  { k: "wall", h: 4, p: [[0.2804, 0.763], [0.2717, 0.7455], [0.2564, 0.7378], [0.2181, 0.6985], [0.1585, 0.6586]] },
  { k: "wall", h: 4, p: [[0.7276, 0.237], [0.7363, 0.2545], [0.7516, 0.2622], [0.7899, 0.3015], [0.8495, 0.3414]] },
  { k: "wall", h: 4, p: [[0.1684, 0.6635], [0.1629, 0.6564], [0.1563, 0.6536], [0.1044, 0.6471]] },
  { k: "wall", h: 4, p: [[0.8396, 0.3365], [0.8451, 0.3436], [0.8517, 0.3464], [0.9036, 0.3529]] },
  { k: "wall", h: 4, p: [[0.0825, 0.6427], [0.0169, 0.6427]] },
  { k: "wall", h: 4, p: [[0.9255, 0.3573], [0.9911, 0.3573]] },
  { k: "wall", h: 4, p: [[0.0765, 0.6788], [0.0355, 0.6788], [0.0208, 0.6761]] },
  { k: "wall", h: 4, p: [[0.9315, 0.3212], [0.9725, 0.3212], [0.9872, 0.3239]] },
  { k: "wall", h: 4, p: [[0.1107, 0.6779], [0.1439, 0.6801], [0.1749, 0.7038], [0.1859, 0.72], [0.2258, 0.7384], [0.2487, 0.7716], [0.2671, 0.7879], [0.2841, 0.8085], [0.2929, 0.8314]] },
  { k: "wall", h: 4, p: [[0.8973, 0.3221], [0.8641, 0.3199], [0.8331, 0.2962], [0.8221, 0.28], [0.7822, 0.2616], [0.7593, 0.2284], [0.7409, 0.2121], [0.7239, 0.1915], [0.7151, 0.1686]] },
  { k: "wall", h: 4, p: [[0.2813, 0.7607], [0.3099, 0.8064], [0.341, 0.8953]] },
  { k: "wall", h: 4, p: [[0.7267, 0.2393], [0.6981, 0.1936], [0.667, 0.1047]] },
  { k: "wall", h: 4, p: [[0.2928, 0.8325], [0.3036, 0.861], [0.3068, 0.8953]] },
  { k: "wall", h: 4, p: [[0.7152, 0.1675], [0.7044, 0.139], [0.7012, 0.1047]] },
  { k: "wall", h: 4, p: [[0.3404, 0.9163], [0.3436, 0.948]] },
  { k: "wall", h: 4, p: [[0.6676, 0.0837], [0.6644, 0.052]] },
  { k: "wall", h: 4, p: [[0.3068, 0.9214], [0.3061, 0.9423], [0.301, 0.9544]] },
  { k: "wall", h: 4, p: [[0.7012, 0.0786], [0.7019, 0.0577], [0.707, 0.0456]] },
  { k: "area", h: 4, p: [[0.0212, 0.6166], [0, 0.6166], [0, 0], [0.6537, 0], [0.6661, 0.0088], [0.6643, 0.023], [0.659, 0.0283], [0.6396, 0.03], [0.6378, 0.0336], [0.6254, 0.0389], [0.5848, 0.0389], [0.5742, 0.0283], [0.5424, 0.0283], [0.5194, 0.0389], [0.5124, 0.053], [0.5018, 0.0636], [0.4912, 0.0671], [0.4364, 0.0689], [0.4293, 0.0618], [0.3816, 0.0618], [0.3604, 0.083], [0.3604, 0.1078], [0.3569, 0.1148], [0.341, 0.1042], [0.3198, 0.0777], [0.3039, 0.0618], [0.3039, 0.0565], [0.2986, 0.0495], [0.2774, 0.0336], [0.2509, 0.0336], [0.2297, 0.0477], [0.2208, 0.0548], [0.2208, 0.0989], [0.2173, 0.1042], [0.2173, 0.1131], [0.1926, 0.1484], [0.1926, 0.1537], [0.1873, 0.1608], [0.1855, 0.1784], [0.1749, 0.1979], [0.159, 0.2138], [0.1184, 0.2279], [0.1042, 0.2367], [0.1042, 0.2633], [0.1007, 0.2774], [0.083, 0.2986], [0.0795, 0.3127], [0.0795, 0.3693], [0.0777, 0.3392], [0.0954, 0.3693], [0.0954, 0.3816], [0.083, 0.4028], [0.0742, 0.4099], [0.0618, 0.4505], [0.0265, 0.5], [0.0265, 0.5919], [0.0177, 0.6201]] },
  { k: "area", h: 4, p: [[0.9868, 0.3834], [1, 0.3834], [1, 1], [0.3543, 1], [0.3419, 0.9912], [0.3437, 0.977], [0.349, 0.9717], [0.3684, 0.97], [0.3702, 0.9664], [0.3826, 0.9611], [0.4232, 0.9611], [0.4338, 0.9717], [0.4656, 0.9717], [0.4886, 0.9611], [0.4956, 0.947], [0.5062, 0.9364], [0.5168, 0.9329], [0.5716, 0.9311], [0.5787, 0.9382], [0.6264, 0.9382], [0.6476, 0.917], [0.6476, 0.8922], [0.6511, 0.8852], [0.667, 0.8958], [0.6882, 0.9223], [0.7041, 0.9382], [0.7041, 0.9435], [0.7094, 0.9505], [0.7306, 0.9664], [0.7571, 0.9664], [0.7783, 0.9523], [0.7872, 0.9452], [0.7872, 0.9011], [0.7907, 0.8958], [0.7907, 0.8869], [0.8154, 0.8516], [0.8154, 0.8463], [0.8207, 0.8392], [0.8225, 0.8216], [0.8331, 0.8021], [0.849, 0.7862], [0.8896, 0.7721], [0.9038, 0.7633], [0.9038, 0.7367], [0.9073, 0.7226], [0.925, 0.7014], [0.9285, 0.6873], [0.9285, 0.6307], [0.9303, 0.6608], [0.9126, 0.6307], [0.9126, 0.6184], [0.925, 0.5972], [0.9338, 0.5901], [0.9462, 0.5495], [0.9815, 0.5], [0.9815, 0.4081], [0.9903, 0.3799]] },
];

// own = this person's heights (null = the page's); tool = what is being drawn (null = the editor places marks);
// sel / pt = the item and the point picked; draft = the points of the shape being clicked; up = climbs changed by hand;
// v = a number that changes with the heights
const TR = { own: null, tool: null, h: 6, never: false, mirror: true, sel: null, pt: null, draft: null, past: [], show: true, up: {}, v: 0 };
const terrainNow = () => TR.own || DEFAULT_TERRAIN;
const drawingLand = () => !!(M.edit && TR.tool && !PL.on && !RG.on);
const fewest = (k) => (k === "area" ? 3 : 2);
const twoPoints = (k) => k === "climb" || k === "jump";

/** Heights as this page keeps them, or null when it isn't a list of them. */
function cleanTerrain(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const x of raw.slice(0, 600)) {
    if (!x || !TKINDS.includes(x.k) || !Array.isArray(x.p)) continue;
    const p = x.p
      .slice(0, 400)
      .filter((q) => Array.isArray(q) && isFinite(+q[0]) && isFinite(+q[1]))
      .map((q) => [+clamp(+q[0], 0, 1).toFixed(4), +clamp(+q[1], 0, 1).toFixed(4)]);
    if (p.length < fewest(x.k)) continue;
    // (a way up or a jump that goes nowhere: a click without dragging)
    if (twoPoints(x.k) && Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]) < 0.002) continue;
    const one = { k: x.k, p: twoPoints(x.k) ? [p[0], p[p.length - 1]] : p };
    if (x.k === "area") one.h = clamp(+x.h || 0, -50, 100);
    if (x.k === "wall") one.h = x.h == null || !isFinite(+x.h) ? null : clamp(+x.h, 0.5, 100);
    out.push(one);
  }
  return out;
}
/** This person's heights, or null when they are the page's own (which may get better). */
const ownTerrain = (raw) => {
  const l = cleanTerrain(raw);
  return l && JSON.stringify(l) === JSON.stringify(cleanTerrain(DEFAULT_TERRAIN)) ? null : l;
};
const cleanUp = (raw) => Object.fromEntries(Object.entries(raw || {}).filter(([k, v]) => W.heroes[k] && v !== "" && v != null && isFinite(+v)).map(([k, v]) => [k, clamp(+v, 0, 100)]));

/** The opposite side of the map: it is nearly the same turned halfway around its middle (as the marks of both sides say). */
const opposite = (p) => [+clamp(1.008 - p[0], 0, 1).toFixed(4), +clamp(1 - p[1], 0, 1).toFixed(4)];

/** Changes the heights, keeping the way back. */
function changeLand(fn) {
  TR.past.push(JSON.stringify(TR.own));
  if (TR.past.length > 80) TR.past.shift();
  if (!TR.own) TR.own = JSON.parse(JSON.stringify(DEFAULT_TERRAIN));
  fn(TR.own);
  landChanged();
}
function landChanged() {
  TR.v++;
  saveMap();
  stopWaves();
  drawBar();
  drawLand();
}
function addLand(k, pts) {
  const item = { k, p: pts };
  if (k === "area") item.h = TR.h;
  if (k === "wall") item.h = TR.never ? null : Math.max(Math.abs(TR.h), 0.5);
  const list = cleanTerrain([item].concat(TR.mirror ? { ...item, p: pts.map(opposite) } : []));
  if (list.length) changeLand((own) => own.push(...list));
  else drawLand();
}

// ------------------------------------------------------------------ the drawing on the map

/** A height's colour: blue below the ground, then green, yellow and red; pink for what nobody gets over. */
const heightHex = (h) => (h == null ? "#ff4fa3" : h < 0 ? "#4aa8ff" : h < 4 ? "#7be08a" : h < 8 ? "#e2e05a" : h < 14 ? "#ffb347" : "#ff7045");

/** A place inside a shape for its label: its middle, or the middle of its widest stretch when that is outside. */
function landMiddle(p) {
  const mid = [0, 1].map((k) => p.reduce((a, q) => a + q[k], 0) / p.length);
  if (inside(p, ...mid)) return mid;
  let best = [mid, 0];
  for (let y = 0.02; y < 1; y += 0.04) {
    const cuts = [];
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length];
      if (a[1] > y !== b[1] > y) cuts.push(((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]);
    });
    cuts.sort((a, b) => a - b);
    for (let i = 1; i < cuts.length; i += 2) if (cuts[i] - cuts[i - 1] > best[1]) best = [[(cuts[i] + cuts[i - 1]) / 2, y], cuts[i] - cuts[i - 1]];
  }
  return best[0];
}

/** The heights on the map: while they are drawn (with the picked item's points), and faintly behind the rest. */
function drawLand(stroke) {
  const el = heroLayer("trlayer", $("lanelayer") || $("mlayer"));
  const edit = drawingLand();
  $("min").classList.toggle("landing", edit);
  if (edit) $("mbox").classList.add("drawing");
  el.classList.toggle("edit", edit);
  if (RG.on || (!edit && !TR.show)) return void (el.innerHTML = "");
  const pts = (p) => p.map((q) => `${(q[0] * 1000).toFixed(1)},${(q[1] * 1000).toFixed(1)}`).join(" ");
  const pad = KINDS_MAP.jumppad.color;
  let svg = "",
    html = "";
  const dot = (p, attrs, end) => `<i class="rpt${end ? " end" : ""}"${attrs} style="left:${p[0] * 100}%;top:${p[1] * 100}%;--c:#fff"></i>`;
  // (bigger areas first: a smaller one inside is drawn, and counts, over it)
  const order = terrainNow()
    .map((x, i) => [x, i, x.k === "area" ? landSize(x.p) : 0])
    .sort((a, b) => TKINDS.indexOf(a[0].k) - TKINDS.indexOf(b[0].k) || b[2] - a[2]);
  for (const [x, i] of order) {
    const c = x.k === "climb" ? "#ffffff" : x.k === "jump" ? pad : heightHex(x.h);
    const on = edit && TR.sel === i ? " on" : "";
    const look = `points="${pts(x.p)}" style="--c:${c}"`;
    if (x.k === "area") {
      const mid = landMiddle(x.p);
      svg += `<polygon class="land-area${on}" data-tr="${i}" ${look}/>`;
      html += `<i class="landh" style="left:${mid[0] * 100}%;top:${mid[1] * 100}%;--c:${c}">${fmtNum(x.h, 1)} m</i>`;
      continue;
    }
    svg += `<polyline class="land-${x.k}${on}" ${look}${x.k === "jump" ? ' marker-end="url(#trarrow)"' : ""}/>`;
    // (an invisible wider line, easier to click)
    if (edit) svg += `<polyline class="land-hit" data-tr="${i}" ${look}/>`;
  }
  if (edit) {
    const x = TR.sel != null && terrainNow()[TR.sel];
    if (x) html += x.p.map((p, i) => dot(p, ` data-tp="${i}"`, TR.pt === i)).join("");
    const d = TR.draft || stroke;
    if (d && d.length > 1) svg += `<polyline class="land-draft" points="${pts(d)}"/>`;
    if (TR.draft) html += TR.draft.map((p, i) => dot(p, i ? "" : " data-first", !i)).join("");
  }
  el.innerHTML = `<svg class="landsvg" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><defs><marker id="trarrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10Z" fill="${pad}"/></marker></defs>${svg}</svg>${html}`;
}

/** Ends the shape being clicked point by point. */
function finishDraft() {
  const d = TR.draft;
  TR.draft = null;
  if (d && d.length >= fewest(TR.tool)) return addLand(TR.tool, d);
  drawBar();
  drawLand();
}

/** The pointer while heights are being drawn: strokes, shapes clicked point by point, and points picked or moved. */
function wireLand() {
  const box = $("mbox");
  let drag = null;
  box.addEventListener(
    "pointerdown",
    (e) => {
      if (!drawingLand() || e.button !== 0) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const tp = e.target.closest("[data-tp]"),
        it = e.target.closest("[data-tr]");
      drag = { x: e.clientX, y: e.clientY, tp: tp ? +tp.dataset.tp : null, it: it ? +it.dataset.tr : null, first: !!e.target.closest("[data-first]"), pts: [spot(e)], moved: false, was: JSON.stringify(TR.own), sl: box.scrollLeft, st: box.scrollTop };
      try {
        box.setPointerCapture(e.pointerId);
      } catch (err) {}
    },
    true
  );
  box.addEventListener(
    "pointermove",
    (e) => {
      if (!drag) return;
      e.stopImmediatePropagation();
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      const p = spot(e);
      if (drag.tp != null) {
        if (!TR.own) TR.own = JSON.parse(JSON.stringify(DEFAULT_TERRAIN));
        TR.own[TR.sel].p[drag.tp] = p.map((v) => +v.toFixed(4));
      } else if (TR.tool === "sel") {
        // (the map itself can still be moved around)
        box.scrollLeft = drag.sl - dx;
        box.scrollTop = drag.st - dy;
        return;
      } else if (twoPoints(TR.tool)) drag.pts = [drag.pts[0], p];
      else {
        const last = drag.pts[drag.pts.length - 1];
        if (Math.hypot(p[0] - last[0], p[1] - last[1]) > 0.0015) drag.pts.push(p);
      }
      drawLand(drag.pts);
    },
    true
  );
  const end = (e) => {
    const d = drag;
    drag = null;
    if (!d) return;
    e.stopImmediatePropagation();
    if (!drawingLand()) return;
    const k = TR.tool;
    if (e.type === "pointercancel") {
      TR.own = JSON.parse(d.was);
      return drawLand();
    }
    if (d.tp != null && d.moved) {
      // (already in place: only the way back is missing)
      const now = TR.own;
      TR.own = JSON.parse(d.was);
      return changeLand(() => (TR.own = now));
    }
    if (d.tp != null) TR.pt = TR.pt === d.tp ? null : d.tp;
    else if (k === "sel") {
      if (d.moved) return;
      TR.sel = d.it === TR.sel ? null : d.it;
      TR.pt = null;
    } else if (d.moved) {
      TR.draft = null;
      if (twoPoints(k)) return addLand(k, d.pts);
      // (a closed stroke is made simple in two halves, or its ends, at the same place, would leave nothing)
      const half = Math.floor(d.pts.length / 2);
      return addLand(k, k === "wall" ? simplify(d.pts, 0.002) : simplify(d.pts.slice(0, half + 1), 0.002).slice(0, -1).concat(simplify(d.pts.slice(half), 0.002)));
    } else {
      // clicks: one point after another; an area is closed by a click on its first point
      if (d.first && TR.draft && TR.draft.length >= fewest(k)) return finishDraft();
      TR.draft = (TR.draft || []).concat([d.pts[0]]);
      if (twoPoints(k) && TR.draft.length === 2) return finishDraft();
    }
    drawBar();
    drawLand();
  };
  box.addEventListener("pointerup", end, true);
  box.addEventListener("pointercancel", end, true);
  document.addEventListener("keydown", (e) => {
    if (!drawingLand() || e.target.closest("input, select, textarea")) return;
    if (e.key === "Enter" && TR.draft) finishDraft();
    else if (e.key === "Escape" && TR.draft) TACTS.drop();
    else if ((e.key === "Delete" || e.key === "Backspace") && TR.sel != null) TACTS[TR.pt != null ? "cut" : "del"]();
    else if (e.key.toLowerCase() === "z" && (e.ctrlKey || e.metaKey)) TACTS.undo();
    else return;
    e.preventDefault();
  });
}

// ------------------------------------------------------------------ the editor's rows

const landName = (x) => put(X().trItem[x.k === "wall" && x.h == null ? "wallNo" : x.k], { h: x.h != null ? fmtNum(x.h, 1) : "" });

function landBar() {
  const t = X();
  const hex = { sel: "#fff", area: "#e2e05a", wall: "#ff7045", climb: "#ffffff", jump: KINDS_MAP.jumppad.color };
  const any = terrainNow().length > 0;
  const btn = (act, label, on, cls) => `<button class="small${cls || ""}" data-t2="${act}"${on ? "" : " disabled"}>${label}</button>`;
  let html = `<div class="mrow mkinds"><span class="m">${t.trTitle}:</span>${Object.keys(t.trTools)
    .map((k) => `<button class="kbtn${TR.tool === k ? " on" : ""}" data-t2="tool" data-k="${k}" style="--c:${hex[k]}" aria-pressed="${TR.tool === k}">${k === "sel" ? "" : "✎ "}${t.trTools[k]}</button>`)
    .join("")}${btn("copy", t.trCopy, any)}</div>`;
  if (!TR.tool) return html;
  const x = TR.sel != null ? terrainNow()[TR.sel] : null;
  const k = x ? x.k : TR.tool;
  html += `<div class="mrow landrow">`;
  if (x) html += `<b>${esc(landName(x))}</b>`;
  if (k === "area" || k === "wall") {
    const h = x ? x.h : k === "wall" && TR.never ? null : TR.h;
    html += `<label class="wnum"><span>${t.trH}</span><input type="number" step="0.5" min="${k === "area" ? -50 : 0.5}" max="100" value="${h ?? ""}" data-tf="h"${h == null ? " disabled" : ""}></label>`;
    if (k === "wall") html += `<label class="check mini"><input type="checkbox" data-tf="never"${h == null ? " checked" : ""}><span>${t.trNever}</span></label>`;
  }
  if (TR.tool !== "sel") html += `<label class="check mini" title="${esc(t.trMirrorTip)}"><input type="checkbox" data-tf="mirror"${TR.mirror ? " checked" : ""}><span>${t.trMirror}</span></label>`;
  if (TR.draft) html += btn("finish", "✓ " + t.trFinish, TR.draft.length >= fewest(TR.tool)) + btn("drop", t.trCancel, true);
  if (x && TR.pt != null) html += btn("cut", t.trDelPt, x.p.length > fewest(x.k) && !twoPoints(x.k));
  if (x) html += btn("del", t.trDel, true, " danger");
  return html + `<span class="sp"></span>${btn("undo", t.trUndo, TR.past.length || TR.draft)}${btn("clear", t.trClear, any)}</div>`;
}
/** The fields of those rows. */
function wireLandBar() {
  $("mbar")
    .querySelectorAll("[data-tf]")
    .forEach((el) => {
      el.onchange = () => {
        const f = el.dataset.tf;
        const i = TR.sel;
        if (f === "mirror") return void (TR.mirror = el.checked);
        const wall = Math.max(Math.abs(f === "h" ? +el.value || 0 : TR.h), 0.5);
        if (i != null) return changeLand((own) => (own[i].h = f === "never" ? (el.checked ? null : wall) : own[i].k === "wall" ? wall : clamp(+el.value || 0, -50, 100)));
        if (f === "never") TR.never = el.checked;
        else TR.h = clamp(+el.value || 0, -50, 100);
        drawBar();
      };
    });
}

const TACTS = {
  tool: (d) => {
    TR.tool = TR.tool === d.k ? null : d.k;
    TR.sel = TR.pt = TR.draft = null;
    RT.lane = null;
    M.sel = null;
    drawAll();
  },
  finish: finishDraft,
  drop: () => {
    TR.draft = null;
    drawBar();
    drawLand();
  },
  undo: () => {
    if (TR.draft) {
      TR.draft = TR.draft.length > 1 ? TR.draft.slice(0, -1) : null;
      drawBar();
      return drawLand();
    }
    if (!TR.past.length) return;
    TR.own = JSON.parse(TR.past.pop());
    TR.sel = TR.pt = null;
    landChanged();
  },
  del: () => {
    const i = TR.sel;
    TR.sel = TR.pt = null;
    if (i != null) changeLand((own) => own.splice(i, 1));
  },
  cut: () => {
    const [i, p] = [TR.sel, TR.pt];
    const x = i != null && terrainNow()[i];
    if (!x || p == null || twoPoints(x.k) || x.p.length <= fewest(x.k)) return;
    TR.pt = null;
    changeLand((own) => own[i].p.splice(p, 1));
  },
  clear: () => {
    if (!confirm(X().trClearAsk)) return;
    TR.sel = TR.pt = null;
    changeLand(() => (TR.own = []));
  },
  copy: () => {
    const text = JSON.stringify({ terrain: terrainNow(), ...(Object.keys(TR.up).length ? { up: TR.up } : {}) });
    const done = () => (typeof toast === "function" ? toast(X().trCopied) : alert(X().trCopied));
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => prompt(X().trCopy, text));
    else prompt(X().trCopy, text);
  },
  show: () => {
    TR.show = !TR.show;
    saveMap();
    drawBar();
    drawLand();
  },
};
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-t2]");
  if (b && !b.disabled && TACTS[b.dataset.t2]) TACTS[b.dataset.t2](b.dataset);
});
wireLand();
