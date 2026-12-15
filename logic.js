// The browser and OpenGame's deterministic runner share this rule module.
export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 1 };
export const CURRENT_BATTLE_RULES = 7;
export const MAX_MONTHS = 12000;
export const ITEMS = {
  hive: { name: '蜂房', mark: '巢', kind: 'swarm', cost: 2, text: '唤出两只灵蜂。蜂后养满三十年则为三只，每只每息叮刺五点。' },
  bell: { name: '归巢铃', mark: '铃', kind: 'swarm', cost: 1, sound: true, text: '召回活蜂两息。回巢时免受伤害，也停止攻击。' },
  drum: { name: '花鼓', mark: '鼓', kind: 'swarm', cost: 1, sound: true, text: '令在场灵蜂本息各追加一次叮刺。' },
  vine: { name: '青藤剑', mark: '剑', kind: 'sword', cost: 2, text: '绕过前排，直伤本体三十点。接在引雷符后再加十二点。' },
  tide: { name: '归潮剑', mark: '潮', kind: 'sword', cost: 2, text: '绕过前排，直伤本体三十点。接在引雷符后再加十二点。' },
  thunder: { name: '引雷符', mark: '雷', kind: 'talisman', cost: 1, single: true, text: '雷伤三十点，若下一格是飞剑则另留雷印。触发后消耗一张。' },
  incense: { name: '引路香', mark: '香', kind: 'swarm', cost: 1, text: '标记敌方本体三息，攻击本体的每只灵蜂多伤二点。' },
  stone: { name: '石傀', mark: '傀', kind: 'stone', cost: 2, span: 2, text: '占相连两格。蓄势一息，召出三十四血的前排石傀，自行打击并拦截。' },
  lamp: { name: '聚灵盏', mark: '盏', kind: 'stone', cost: 1, text: '扣除一点灵气后立即回三点，仍受灵气上限限制。' },
  mirror: { name: '护身镜', mark: '镜', kind: 'guard', cost: 1, text: '展开二十四点护体，持续本息及下一息。' },
  flag: { name: '蓄雷阵旗', mark: '旗', kind: 'stone', cost: 3, span: 2, text: '占相连两格。蓄势后雷击本体二十八点，并打击在场随从。' },
  seal: { name: '封铃符', mark: '封', kind: 'talisman', cost: 1, single: true, text: '封住对方下一次发声法器，最长八息。触发后消耗一张。' },
  twig: { name: '青竹剑', mark: '剑', kind: 'sword', cost: 1, text: '耗一气，直伤本体二十四点。每圈配一格吐纳，可一直出手。' },
  reeds: { name: '竹哨', cost: 1, text: '教习出手' },
  gale: { name: '扫谷罡风', cost: 1, text: '击散所有在场灵蜂' },
  gulp: { name: '石蟾扑咬', cost: 1, text: '先扑在场灵蜂，其次由石傀拦截，无随从拦截便吞苗' },
  cut: { name: '断水诀', cost: 2, text: '击向本体，石傀可拦' },
  gust: { name: '卷芦风', cost: 1, text: '吹散在场灵蜂，归巢可避' },
  needle: { name: '芦针', cost: 2, text: '从护卫身后刺出，石傀可拦' },
  surge: { name: '翻潮重槌', cost: 2, text: '提前一息蓄力，裂炉后可越过前排' },
  paper: { name: '悬河符匣', kind: 'talisman', cost: 1, text: '反复布符。两息后符雨直击本体 31 点。' },
  ink: { name: '催墨砚', kind: 'talisman', cost: 1, text: '有待发符时，本息结算，额外加 8 伤；无符则回 1 气。' },
  coil: { name: '藏电螺', kind: 'thunder', cost: 1, text: '收 2 道雷纹，上限 3。每战首次收雷后返 1 气。' },
  bolt: { name: '劈云锥', kind: 'thunder', cost: 2, text: '直击 23 点，花掉全部雷纹，每纹再加 14 点。' },
  cloak: { name: '听雨蓑', kind: 'guard', cost: 1, text: '护体 20 点，护三息；有待发符时多护 8 点。' },
  pin: { name: '鸣钧簪', kind: 'thunder', cost: 1, text: '直击 20 点，添 1 道雷纹。' },
  moon: { name: '分月剑', kind: 'sword', cost: 2, text: '直击 30 点；消 1 道雷纹再加 11 点。' },
  jade: { name: '还山圭', kind: 'guard', cost: 1, text: '护体 13 点，护两息；已有随从时回 1 气。' },
  rift: { name: '沉碑潮', cost: 2, text: '先蓄势，落下一道 42 点重浪，可由石傀拦下。' },
  seam: { name: '照隙刃', cost: 2, text: '直取本体 38 点。' },
  flood: { name: '叠水印', cost: 2, text: '击出 46 点水压，石傀可拦。' },
  hollow: { name: '空蝉啸', cost: 2, text: '先蓄势，越过前排造成 34 点伤害。' },
};
export const NEW_RELICS = ['paper', 'ink', 'coil', 'bolt', 'cloak', 'pin', 'moon', 'jade'];
export const RELICS = [...Object.keys(ITEMS).slice(0, 12), 'twig', ...NEW_RELICS];
export const PATHS = { sword: '听潮剑诀', swarm: '养蜂经', stone: '叠山阵法', talisman: '悬河符谱', thunder: '听雷篇' };
export const LATE_ARENAS = {
  steles: { name: '松碑问丹', foe: '负碑水伯', place: '沉碑峡', hp: 124, max: 16, danger: [4, 7],
    board: [null, 'mirror', null, 'rift', null, null, 'rift', null], style: 'gold',
    notes: ['第四、七息沉碑潮，各 42 伤，石傀能拦。对手第二息立镜，持续两息。', '抢在第二道重浪前击倒水伯，或把护体留到浪头。'], reward: '结成金丹 · 开启本命法器' },
  pass: { name: '石桥试丹', foe: '桥背山君', place: '断云桥', hp: 151, max: 16, danger: [4, 6], guardHp: 28,
    board: [null, null, 'mirror', 'cut', null, 'rift', null, null], style: 'gold',
    notes: ['桥卫拦普攻。第三息立镜，第四息断水，第六息重浪。', '安排本命器在第一周成功发动，先看预演触发在哪一息。'], reward: '桥背拓印 · 还山圭' },
  hollowSky: { name: '空蝉叩婴', foe: '抱月空蝉', place: '倒悬月潭', hp: 171, max: 16, danger: [3, 7], guardHp: 35,
    board: [null, null, 'hollow', null, 'mirror', 'hollow', null, 'rift'], style: 'nascent',
    notes: ['第三、六息空蝉啸越过前排，第五息立镜。第八息若气足，沉碑潮可由石傀拦下。', '金丹本命可给后续器物留气。用镜或蓑衣护住蝉啸，同时安排稳定输出。'], reward: '结成元婴 · 开启可预设分身' },
  lantern: { name: '百年灯渡', foe: '无岸灯主', place: '星芦归港', hp: 192, max: 24, danger: [4, 8], guardHp: 40,
    board: [null, 'mirror', 'gust', 'hollow', null, 'rift', null, 'hollow'], style: 'nascent',
    notes: ['第三息风散在场灵蜂，第四息啸声越过随从，第六息重浪可拦。第八息气足时再啸。', '分身按预设在首周回应。护主可提前挡啸，出手可在双方存活时补伤。'], reward: '百年灯信 · 开启两处终局复战' },
  lanternTide: { name: '归港再问 · 潮', foe: '守潮双影', place: '星芦归港', hp: 202, max: 24, danger: [3, 8], guardHp: 52,
    board: [null, null, 'rift', null, 'mirror', 'gust', null, 'rift'], style: 'nascent',
    notes: ['第三、八息重浪，第六息风。镜护第五、六息。', '让分身填补薄弱的一息，或避开护镜。此战可随时复战。'], reward: '首胜得 6 石、1 铭砂' },
  lanternMoon: { name: '归港再问 · 月', foe: '照月蝉影', place: '倒悬月潭', hp: 201, max: 24, danger: [4, 8],
    board: ['mirror', null, null, 'hollow', null, 'mirror', null, 'hollow'], style: 'nascent',
    notes: ['第一、六息举镜，第四、八息越过随从。', '护镜与蝉啸错开。此战可随时复战。'], reward: '首胜得 6 石、1 铭砂' },
};
const highArena = (name, foe, place, hp, board, danger, notes, reward, style, guardHp) =>
  { return { name, foe, place, hp, board, danger, notes, reward, style, guardHp, max: 24 }; };

Object.assign(LATE_ARENAS, {
  weave: highArena('织潮见神', '织潮姑', '万苇天堰', 190, [null, 'mirror', null, 'flood', null, 'hollow', null, 'flood'], [4, 8],
    ['第二息亮镜。第四、八息叠水可拦，第六息蝉啸越过随从。'], '化神 · 三息领域', 'spirit', 32),
  tideGate: highArena('留灯过堰', '巡堰鳞君', '万苇天堰', 219, ['mirror', null, 'flood', null, null, 'seam', null, 'flood'], [3, 8],
    ['第三息水压先撞前排，第六息照隙刃直取本体。把护域留给照隙，或以回灵接起连招。'], '堰上灯信 · 开启悬星墟', 'spirit', 34),
  seamGate: highArena('无岸裁虚', '裁隙匠', '悬空经台', 225, [null, 'mirror', 'seam', null, 'flood', null, 'seam', null], [3, 7],
    ['第三、七息直取本体，第五息叠水可拦。可在第一轮开护域，或回气留给分身。'], '炼虚 · 虚位映像', 'void', 36),
  lastFerry: highArena('山外有渡', '照水遗形', '悬空经台', 245, [null, null, 'mirror', 'seam', null, 'flood', null, 'seam'], [4, 8],
    ['第四、八息照隙刃直击本体，第六息水压可拦截。第三息镜护两息。让映像绕过这两息，或选护器回响。'], '归藏灯册 · 两道终局试约', 'void', 38),
  finalTide: highArena('留灯试约 · 水', '千汀守影', '万苇天堰', 260, ['mirror', null, 'flood', null, 'flood', null, 'seam', null], [3, 7],
    ['第三、五息叠水，第七息直击。试约记录最快胜局与保住的气血。'], '首胜得 8 灵石、2 铭砂', 'spirit', 45),
  finalSky: highArena('留灯试约 · 星', '隔星裁影', '悬空经台', 266, [null, 'seam', null, 'mirror', null, 'seam', null, 'flood'], [2, 8],
    ['第二、六息照隙刃，第四息立镜，第八息叠水。试约记录最快胜局与保住的气血。'], '首胜得 8 灵石、2 铭砂', 'void', 35),
});

export const RIFT_ARENAS = {
  marshGuard: highArena('苇镜巡堤', '背镜螺卫', '九曲苇井', 112, [null, 'mirror', null, 'cut', null, 'rift', null, null], [4, 6],
    ['第四息断水、第六息沉碑潮，皆可由石傀拦截。'], '井中宝囊', 'marsh', 19),
  marshLord: highArena('井底分灯', '双面井蛟', '九曲苇井', 172, ['mirror', null, 'flood', null, 'cut', null, 'hollow', null], [3, 7],
    ['第三息水压撞前排，第七息蝉啸直取本体。'], '井蛟额纹', 'marsh', 26),
  starsGuard: highArena('断梯守卷', '悬卷石使', '悬星墟', 175, [null, 'seam', null, 'mirror', null, 'rift', null, null], [2, 6],
    ['第二息照隙刃直击，第六息重浪能拦。'], '星墟宝囊', 'stars', 25),
  starsLord: highArena('摘星问隙', '六轴星鼋', '悬星墟', 196, [null, 'seam', null, 'flood', null, 'seam', null, 'flood'], [2, 8],
    ['第二、六息照隙刃直击；第四、八息叠水压阵。'], '星鼋甲印', 'stars', 33),
};

export const ARENAS = {
  lesson: { name: '渡口试手', foe: '许照水', place: '雁回渡', hp: 64, max: 8, danger: [3, 4], board: [null, null, 'reeds', null, null, null, 'reeds', null], notes: ['许照水让你三招。此战输赢都可继续。', '第三息竹哨起手。第二息留空回气，第三息让护身镜与竹哨同息亮起。'], reward: '三枚灵石 · 打开蜂箱' },
  toad: { name: '守住药苗', foe: '食蜜石蟾', place: '药谷', hp: 100, max: 8, danger: [3, 6], board: [null, null, 'gulp', null, null, 'gulp', null, null], notes: ['第三、六息石蟾先扑在场灵蜂；无蜂时，已上场的石傀可拦。无人拦截便吞一株。', '同息吞尽药苗又击倒石蟾时，判击倒获胜。'], reward: '四枚灵石 · 两份贡献' },
  kiln: { name: '寻访废窑', foe: '守窑石灵', place: '药谷', hp: 103, max: 32, danger: [4, 5], board: [null, 'mirror', null, 'cut', null, 'cut', null, null], notes: ['第四息先断水，下一轮还有同样的出手。', '石灵的护体笼罩二、三息。可将飞剑挪到护镜前或之后。'], reward: '六枚灵石 · 两份贡献 · 蓄雷阵旗' },
  crane: { name: '玉髓芝之争', foe: '守谷鹤妖', place: '药谷', hp: 90, max: 8, danger: [4, 4], board: [null, null, null, 'gale', null, null, null, null], notes: ['第四息风起，凡在场的灵蜂尽数吹散。归巢的蜂躲得过。', '第八息末鹤妖衔芝飞走。此战只争主药，鹤妖无普通攻击。'], reward: '玉髓芝 · 六枚灵石 · 两份贡献' },
  rival: { name: '潮前再约', foe: '许照水', place: '雁回渡', hp: 136, max: 32, danger: [5, 6], board: ['mirror', null, null, 'cut', null, 'cut', null, null], notes: ['许照水以镜护起手，第四、六息断水斩向本体。', '筑基后可多带一器。先用石傀稳住，或借聚灵盏维持连剑。'], reward: '潮上回信 · 八枚灵石' },
  ...LATE_ARENAS,
  ...RIFT_ARENAS,
};
export const OPENING = {
  lesson: { ...ARENAS.lesson, hp: 42, max: 4, danger: [3, 3], board: [null, null, 'reeds', null],
    notes: ['剑耗一气，空格回一气。两格走完，就回到起点。', '许照水第三息才出手。试完即开第三格，输赢都能继续。'] },
  guard: { name: '渡口照镜', foe: '许照水', place: '雁回渡', hp: 64, max: 6, danger: [3, 3],
    board: [null, null, 'reeds', null, null, null],
    notes: ['第三息竹哨攻来。镜先于伤害结算，第二、三息亮镜都能挡。', '把镜放到第一格再试，看看竹哨落下时护体是否还在。'], reward: '开第四格 · 取青藤剑' },
};
const GROWTH = {
  3: '第三格开启 · 得护身镜，可预判下一招',
  4: '第四格开启 · 得青藤剑，可试飞剑与蜂群',
  6: '第五、六格开启 · 得石傀与一道聚灵印',
  8: '第七、八格开启 · 可带第四件常驻法器',
};
export const isOpening = id => Object.hasOwn(OPENING, id);
export function arenaFor(id, campaign) {
  const rift = RIFT_ARENAS[id];
  if (rift) {
    const [kind, risk] = riftTerrain(id, campaign);
    return { ...rift, hp: rift.hp + risk * 3, notes: [...rift.notes, terrainText(kind, risk)] };
  }
  if (!campaign.progression) return ARENAS[id];
  if (isOpening(id)) return OPENING[id];
  if (id === 'toad') return { ...ARENAS.toad, hp: 78 };
  if (id === 'rival') return { ...ARENAS.rival, hp: 126, guardHp: 34, danger: [4, 6],
    board: ['mirror', null, null, 'cut', null, 'surge', null, null],
    notes: ['芦卫拦普通攻击，飞剑直击本体，阵旗可以同时打两处。', '第四息断水，第五息蓄力，第六息重槌。过半血线后重槌直击本体。'] };
  return ARENAS[id];
}

export const growthText = slots => GROWTH[slots] || '';
export function expandBoard(campaign, slots) {
  if (!campaign.progression || slots <= campaign.board.length) return '';
  campaign.board = campaign.board.concat(Array(slots - campaign.board.length).fill(null));
  for (const id of { 3: ['mirror'], 4: ['vine'], 6: ['stone'], 8: [] }[slots]) addRelic(campaign, id);
  const text = growthText(slots);
  chronicle(campaign, text + '。');
  return text;
}

export function advanceOpening(campaign, id) {
  if (!isOpening(id) || campaign.done[id]) return '';
  campaign.done[id] = true;
  campaign.seen[id] = true;
  if (id === 'lesson') {
    campaign.stones += 3;
    for (const item of ['hive', 'drum']) addRelic(campaign, item);
    chronicle(campaign, '渡口试手毕，阿芦把湿漉漉的蜂箱交给了你。');
    return expandBoard(campaign, 3) || '取得蜂房与花鼓，许照水留下三枚灵石。';
  }
  return expandBoard(campaign, 4);
}

export function newOpening() {
  return newCampaign();
}

export const canAttune = campaign => Boolean(campaign.progression) && campaign.board.length >= 6;

export function attune(campaign, slot) {
  if (!canAttune(campaign) || (slot !== null && !inBoard(slot, campaign.board))) return false;
  campaign.spiritSlot = campaign.spiritSlot === slot ? null : slot;
  return true;
}
export const TRIALS = {
  reedscreen: { name: '芦关双阵', foe: '青蓑风师', place: '试剑台', hp: 110, max: 16, danger: [4, 4],
    board: ['mirror', null, null, 'gust', null, null, 'needle', null], guardHp: 56,
    notes: ['芦卫挡住普通攻击，并逐息压近。本体可被飞剑和侧翼灵蜂直取。', '第四息卷芦风吹散在场灵蜂。归巢避风，或先剪除护卫。'] },
  furnace: { name: '玄炉镇潮', foe: '玄炉镇将', place: '试剑台', hp: 137, max: 16, danger: [5, 6],
    board: ['mirror', null, null, 'cut', null, 'surge', null, null],
    notes: ['第四息断水，第五息蓄力，第六息重槌。石傀承击后以阵旗引动地波，可震断蓄力。', '气血降至一半后炉甲崩裂，重槌越过前排。也可错开护体，赶在重槌前速攻。'] },
};
Object.assign(ARENAS, TRIALS);

export const TRIAL_PRESETS = {
  sword: { name: '剑修', board: ['mirror', null, null, 'tide', null, 'vine', null, 'thunder'] },
  swarm: { name: '虫修', board: ['hive', null, 'bell', null, 'drum', null, 'thunder', null] },
  stone: { name: '傀儡', board: [null, 'stone', null, 'lamp', 'flag', null, null, null] },
};

export const JOURNEY_PRESETS = {
  talisman: { name: '符修 · 伏符落雨', board: ['paper', 'ink', null, 'vine', null, 'twig', null, null],
    branch: 'torrent', spirit: 2, bond: 'paper', echo: 'strike', slot: 4 },
  thunder: { name: '雷修 · 收雷再发', board: ['twig', null, 'coil', 'bolt', null, 'mirror', null, null],
    branch: 'tempest', spirit: 3, bond: 'coil', echo: 'strike', slot: 4 },
  sword: { name: '剑修 · 借镜折锋', board: ['twig', null, 'mirror', 'vine', null, 'tide', null, null],
    branch: 'reflection', spirit: 4, bond: 'mirror', echo: 'guard', slot: 7 },
  swarm: { name: '虫修 · 群蜂绕卫', board: [null, null, 'mirror', null, 'twig', null, 'hive', 'drum'],
    branch: 'returning', spirit: 3, bond: 'hive', echo: 'strike', slot: 3 },
  stone: { name: '傀儡 · 引势过桥', board: ['stone', null, null, 'mirror', 'flag', null, null, 'vine'],
    branch: 'quake', spirit: 4, bond: 'stone', echo: 'strike', slot: 6 },
};
const GOLD_TRIAL_PRESETS = {
  ...JOURNEY_PRESETS,
  talisman: { ...JOURNEY_PRESETS.talisman, board: [null, null, null, 'mirror', 'moon', 'paper', 'ink', null], spirit: 0, bond: 'mirror' },
  thunder: { ...JOURNEY_PRESETS.thunder, board: [null, 'coil', 'mirror', null, 'moon', 'bolt', null, null], spirit: 4 },
  stone: { ...JOURNEY_PRESETS.stone, board: ['lamp', 'tide', 'stone', null, 'flag', null, null, null], spirit: 4, bond: 'tide' },
};

export const journeyPresets = formation => formation.journey?.rank === 'gold' ? GOLD_TRIAL_PRESETS : JOURNEY_PRESETS;

export const LINKS = {
  sword: { name: '照水折锋', text: '护身镜挡伤后两息内出剑，破敌护体；敌无护体则震散一气。', items: ['mirror', 'vine', 'tide'] },
  swarm: { name: '回风分群', text: '归巢躲风，返场同一息击鼓。回巢蜂从侧翼叮刺，牵开护卫至下一息。', items: ['bell', 'drum'] },
  stone: { name: '引势震地', text: '石傀拦击且存活，三息内阵旗结算。地波打断蓄力，并震住在场敌随从一息。', items: ['stone', 'flag'] },
};

export function newTrial(path = 'swarm') {
  const preset = TRIAL_PRESETS[path];
  return {
    path, mastery: { sword: 0, swarm: 0, stone: 12 }, nurture: { hive: 30, vine: 0, stone: 12 },
    formationSlots: 4, tactic: 'guard', inventory: Object.fromEntries(RELICS.map(id => [id, 1])), board: preset.board.slice(),
  };
}

export const PRESETS = {
  trial: { name: '渡口试手', board: ['vine', null, 'mirror', null, null, null, null, null] },
  swarm: { name: '归巢追击', board: ['hive', null, null, null, 'bell', 'drum', null, null] },
  sword: { name: '双剑引雷', board: ['vine', null, null, 'tide', null, null, 'thunder', null] },
  stone: { name: '石傀守前', board: ['stone', null, 'lamp', 'vine', null, null, null, null] },
};
export const MILESTONES = [
  { year: 16, name: '江上捞箱' }, { year: 26, name: '鸣铃小会' }, { year: 36, name: '废窑旧约' },
  { year: 46, name: '玉髓芝花期' }, { year: 56, name: '阿芦修船' }, { year: 76, name: '甲子潮' },
];
const other = side => side === 'you' ? 'foe' : 'you';
const nextSlot = (index, board) => (index + 1) % board.length;
const clone = value => JSON.parse(JSON.stringify(value));
const inBoard = (slot, board) => Number.isInteger(slot) && slot >= 0 && slot < board.length;

export function boardCells(board) {
  return board.map((id, index) => {
    if (id) return { id, start: index, charge: ITEMS[id]?.span === 2 };
    const previous = (index + board.length - 1) % board.length;
    return ITEMS[board[previous]]?.span === 2 ? { id: board[previous], start: previous, follow: true } : null;
  });
}

export function boardError(board, campaign) {
  if (board.length !== campaign.board.length) return '周天盘格数不符。';
  const equipped = board.filter(Boolean);
  const singles = equipped.filter(id => ITEMS[id]?.single).length;
  if (equipped.some(id => !campaign.inventory[id])) return '器囊里没有这件法器。';
  if (new Set(equipped).size !== equipped.length) return '同一件器物只能放一次。';
  if (singles > 1) return '周天盘只容一张一次性符箓。';
  if (equipped.length - singles > (campaign.formationSlots ?? (campaign.foundation ? 4 : 3))) return '神识已满，先收下一件常驻法器。';
  if (board.some((id, slot) => ITEMS[id]?.span === 2 && board[nextSlot(slot, board)])) return '大件须占相邻两格，腾出后一格再试。';
  return '';
}

export function presetsFor(campaign) {
  if (!campaign.progression) return PRESETS;
  const length = campaign.board.length;
  const fill = (...cells) => cells.concat(Array(length - cells.length).fill(null));
  if (length === 2) return {
    trial: { name: '先出剑', board: fill('twig', null) },
    breathe: { name: '先吐纳', board: fill(null, 'twig') },
  };
  if (length === 3) return {
    guard: { name: '第三息举镜', board: fill('twig', null, 'mirror') },
    early: { name: '第一息举镜', board: fill('mirror', null, 'twig') },
  };
  if (length === 4) return {
    sword: { name: '青藤直取', board: fill(null, 'twig', null, 'vine') },
    swarm: { name: '蜂鼓守苗', board: fill('hive', null, 'drum', null) },
    talisman: { name: '符修起手', board: fill('paper', null, 'hive', 'twig') },
    thunder: { name: '雷修起手', board: fill('coil', null, 'bolt', 'twig') },
  };
  if (length === 6) return {
    sword: { name: '轻重双剑', board: fill('vine', null, 'twig', null, campaign.inventory.thunder ? 'thunder' : null, null) },
    swarm: { name: '归巢追击', board: fill('hive', null, 'bell', null, 'drum', null) },
    stone: { name: '石傀守前', board: fill('stone', null, null, 'vine', null, null) },
    talisman: { name: '符修起手', board: fill('paper', 'ink', null, 'vine', null, null) },
    thunder: { name: '雷修起手', board: fill('coil', null, 'bolt', null, 'twig', null) },
  };
  return {
    counter: { name: '石傀接剑', board: [null, null, 'twig', null, 'mirror', 'stone', null, 'vine'] },
    ...PRESETS,
    ...Object.fromEntries(Object.entries(JOURNEY_PRESETS).map(([id, preset]) => ['late-' + id, preset])),
  };
}

export function arrange(campaign, source, target) {
  const board = campaign.board.slice();
  const cells = boardCells(board);
  if (target !== null && !inBoard(target, board)) return { error: '这一格还未开通。' };
  const origin = inBoard(source, board) ? cells[source]?.start : null;
  const id = typeof source === 'string' ? source : board[origin];
  if (!id) return { error: '先点选要移动的法器。' };
  if (target === null) {
    if (origin != null) board[origin] = null;
  } else {
    const destination = cells[target]?.start === origin ? target : cells[target]?.start ?? target;
    const old = board.indexOf(id);
    if (old === destination) return { board };
    if (old !== -1) board[old] = board[destination];
    board[destination] = id;
  }
  const error = boardError(board, campaign);
  return error ? { error } : { board };
}

export function predict(campaign, id) {
  const battle = startBattle(id, campaign, true);
  const first = [];
  const next = [];
  for (let i = 0; i < battle.you.board.length * 2 && battle.phase === 'playing'; i++) {
    const before = battle.you.qi;
    stepBattle(battle);
    const event = playerTurnOutcomes(battle).find(row => row.slot === battleSlot(battle, 'you'));
    const row = { before, qi: battle.you.qi, type: event?.type, missing: event?.missing, amount: event?.amount,
      powers: battle.events.filter(entry => entry.turn === battle.turn && ['realm', 'sigil', 'volts', 'terrain'].includes(entry.type)),
      foe: battle.events.find(entry => entry.turn === battle.turn && entry.side === 'foe' && ['cast','dry','skip','sealed'].includes(entry.type)) };
    (i < battle.you.board.length ? first : next).push(row);
  }
  return { first, next };
}

export const battleSlot = (battle, side = 'you') => (battle.turn - 1) % battle[side].board.length;
const battleRound = (battle, side) => Math.floor((battle.turn - 1) / battle[side].board.length);
// Older battles and copied replays retain the rules they started with.
export function recoveryAt(team, slot, cell, rules = CURRENT_BATTLE_RULES) {
  const empty = !cell || (rules >= 4 && team.spent?.includes(cell.id));
  return empty && team.spiritSlot === slot ? 2 : 1;
}

export function castCost(team, slot, id, rules = CURRENT_BATTLE_RULES) {
  const { cost, span } = ITEMS[id];
  const mark = team.spiritSlot;
  if (rules < 4 || cost <= 1 || mark == null) return cost;
  const markedCharge = span === 2 && team.board[mark] === id && nextSlot(mark, team.board) === slot;
  return mark === slot || markedCharge ? cost - 1 : cost;
}

export function restoreBattleGrowth(snapshot, path) {
  if (!snapshot) return null;
  const gear = {};
  for (const id of RELICS) {
    const traits = snapshot.gear?.[id];
    if (Array.isArray(traits)) gear[id] = [...new Set(traits.filter(trait => compatible(id, trait)))].slice(0, 2);
  }
  const level = bounded(snapshot.level, 3);
  const branch = level >= 2 && Object.hasOwn(STUDIES[path]?.branches ?? {}, snapshot.branch) ? snapshot.branch : null;
  return { gear, level, branch };
}

function snapshotGrowth(campaign) {
  if (!growthAvailable(campaign) || !campaign.growth?.ready) return null;
  const gear = Object.fromEntries(campaign.board.filter(Boolean).map(id => [id, relicGrowth(campaign, id).affixes.slice()]));
  const { level, branch } = pathStudy(campaign, campaign.path);
  return { gear, level, branch };
}

export function restoreBattleRealm(snapshot, board) {
  if (!REALM_RANKS.includes(snapshot?.rank)) return null;
  const bond = board.includes(snapshot.bond) && RELICS.includes(snapshot.bond) && !ITEMS[snapshot.bond].single ? snapshot.bond : null;
  const mode = snapshot.mode === 'ward' ? 'ward' : 'breath';
  const echo = REALM_RANKS.indexOf(snapshot.rank) >= 1 && inBoard(snapshot.echo?.slot, board) && ['guard', 'strike'].includes(snapshot.echo.kind)
    ? { slot: snapshot.echo.slot, kind: snapshot.echo.kind } : null;
  const high = REALM_RANKS.indexOf(snapshot.rank) >= 2;
  return { rank: snapshot.rank, bond, mode, echo,
    ...(high ? { field: fieldSetting(snapshot.field, board) } : {}),
    ...(snapshot.rank === 'void' ? { imprint: imprintSetting(snapshot.imprint, board, true) } : {}) };

}

function hasAffix(battle, side, item, trait) {
  return side === 'you' && battle.rules >= 5 && battle.growth?.gear[item]?.includes(trait);
}

function studiesPath(battle, side, path, branch = null) {
  return side === 'you' && battle.rules >= 5 && battle.path === path && battle.growth?.level >= 1 &&
    (branch === null || battle.growth.branch === branch);
}

function growthEffect(battle, source, key, name, target, amount, metric, slot, once = true) {
  if (!amount || (once && battle.you.insights?.[key])) return 0;
  if (once) (battle.you.insights ??= {})[key] = true;
  const texts = {
    damage: '对' + target + '伤害 +' + amount,
    health: target + '气血上限 +' + amount,
    heal: target + '恢复 ' + amount + ' 气血',
    qi: target + '回 ' + amount + ' 气',
    absorb: target + '少受 ' + amount + ' 伤害',
    ward: target + '获得 ' + amount + ' 护体',
    drain: target + '失去 ' + amount + ' 灵气',
  };
  log(battle, 'growth', 'you', source + '「' + name + '」 · ' + texts[metric] + '。', { source, key, name, target, amount, metric, slot });
  return amount;
}

function affixEffect(battle, side, id, trait, target, amount, metric, slot, once = true) {
  if (!hasAffix(battle, side, id, trait)) return 0;
  return growthEffect(battle, ITEMS[id].name, id + '/' + trait, AFFIXES[trait].name, target, amount, metric, slot, once);
}

function studyEffect(battle, side, path, branch, target, amount, metric, slot) {
  if (!studiesPath(battle, side, path, branch)) return 0;
  const study = STUDIES[path];
  const name = branch === null ? study.passive[0].split(' · ')[1] : study.branches[branch][0];
  return growthEffect(battle, study.name, path + '/' + (branch ?? 'passive'), name, target, amount, metric, slot);
}

export function growthRecap(battle) {
  const sources = new Map();
  for (const event of battle.events) {
    if (event.type !== 'growth') continue;
    const key = event.key + '/' + event.metric + '/' + event.target;
    const previous = sources.get(key);
    if (previous) { previous.amount += event.amount; previous.count++; }
    else sources.set(key, { ...event, count: 1 });
  }
  return [...sources.values()];
}

function sideState(hp, board, spiritSlot = null) {
  return { hp, maxHp: hp, qi: 2, shield: 0, shieldUntil: 0, sealUntil: 0, markUntil: 0, brand: 0, units: [], spent: [], skip: {}, charged: null, board: board.slice(), spiritSlot };
}

function battleFoe(hp, board, life, startingQi = 2) {
  const foe = sideState(hp, board);
  foe.qi = startingQi;
  if (life) foe.units.push({ id: 1, kind: 'guard', hp: life, maxHp: life, returnAt: 0 });
  return foe;
}

export function startBattle(id, campaign, practice = false) {
  const arena = arenaFor(id, campaign);
  const board = arena.board.slice();
  const ward = id === 'rival' && campaign.rivalSawBell;
  if (ward) board[2] = 'seal';
  if (id === 'rival' && campaign.rivalBond < 0) board[7] = 'tide';
  const realm = isOpening(id) ? null : restoreBattleRealm(campaign.journey, campaign.board);
  const baseHp = isOpening(id) ? 86 : 90 + (campaign.foundation ? 32 : 0) + (ARENAS[id]?.style ? 10 : 0) +
    ({ gold: 15, nascent: 30, spirit: 42, void: 54 }[realm?.rank] ?? 0);
  const growth = isOpening(id) ? null : snapshotGrowth(campaign);
  const [terrain, risk] = riftTerrain(id, campaign);
  const lineage = isOpening(id) ? null : activeLineage(campaign);
  const newRules = lineage || terrain || realm?.field || realm?.imprint || ['spirit', 'void'].includes(arena.style);
  const foeStartQi = id === 'lantern' || ['spirit', 'void', 'marsh', 'stars'].includes(arena.style) ? 4 : 2;
  return {
    id, rules: newRules ? CURRENT_BATTLE_RULES : realm || ARENAS[id]?.style || campaign.board.some(item => NEW_RELICS.includes(item))
      ? 6 : growth ? 5 : campaign.progression ? 4 : 2,
    ...(lineage ? { lineage } : {}),
    ...(terrain ? { terrain, risk, riftTicket: practice ? null : riftTicket(campaign, id) } : {}),
    ...(realm ? { realm } : {}),
    ...(foeStartQi !== 2 ? { foeStartQi } : {}),
    ...(growth ? { growth, progression: Boolean(campaign.progression) } : {}), turn: 0, phase: 'playing', reason: '',
    practice: practice || Object.hasOwn(TRIALS, id), events: [], history: [], ward,
    limit: arena.max, guardHp: arena.guardHp, crop: id === 'toad' ? 2 : null, nextUnit: arena.guardHp ? 2 : 1,
    swarmSize: campaign.nurture.hive >= 30 ? 3 : 2,
    path: campaign.path, mastery: campaign.mastery[campaign.path] ?? 0, response: campaign.foundation && campaign.response,
    stoneLife: Math.min(10, Math.floor(campaign.nurture.stone / 3)),
    swordEdge: Math.min(6, Math.floor(campaign.nurture.vine / 5)),
    tactic: campaign.tactic, you: sideState(baseHp, campaign.board, canAttune(campaign) ? campaign.spiritSlot : null),
    foe: battleFoe(arena.hp, board, arena.guardHp, foeStartQi),
  };
}

export function replayBattle(battle) {
  const guardHp = battle.guardHp ?? TRIALS[battle.id]?.guardHp;
  const record = { ...battle };
  delete record.settled;
  return {
    ...record, turn: 0, phase: 'playing', reason: '', practice: true, events: [], history: [], nextUnit: guardHp ? 2 : 1,
    crop: battle.id === 'toad' ? 2 : null, you: sideState(battle.you.maxHp, battle.you.board, battle.you.spiritSlot),
    foe: battleFoe(battle.foe.maxHp, battle.foe.board, guardHp, battle.foeStartQi),
  };
}

function log(battle, type, side, text, info = {}) {
  battle.events.push({ turn: battle.turn, type, side, text, ...info });
}

function link(battle, side, id, text, { target = 'body', slot, sourceSlot } = {}) {
  log(battle, 'link', side, LINKS[id].name + ' · ' + text, { link: id, target, slots: [sourceSlot, slot] });
}

function active(team, kind, turn) {
  return team.units.filter(unit => unit.hp > 0 && unit.returnAt <= turn && (!kind || unit.kind === kind));
}

function prepareBeat(battle, side, slot) {
  const team = battle[side];
  if (team.shieldUntil < battle.turn) team.shield = 0;
  if (battle.rules >= 7) team.pulseWard = 0;
  for (const unit of team.units) {
    if (unit.hp > 0 && unit.kind === 'bee' && unit.returnAt === battle.turn) {
      log(battle, 'return', side, '巢盖轻颤，灵蜂重返战场！', { unit: unit.id });
    }
  }
  const cell = boardCells(team.board)[slot];
  if (!cell || team.spent.includes(cell.id) || team.skip[cell.id] === battleRound(battle, side)) {
    if (!cell || team.spent.includes(cell.id)) {
      const before = team.qi;
      team.qi = Math.min(4, team.qi + recoveryAt(team, slot, cell, battle.rules ?? 0));
      const amount = team.qi - before;
      const source = cell ? ITEMS[cell.id].name + '已用，' : team.spiritSlot === slot ? '聚灵位运转，' : '空位运转，';
      log(battle, 'qi', side, source + (amount ? '回' + amount + '气。' : '灵气已满。'), { slot, item: cell?.id ?? null, amount });
    } else {
      log(battle, 'skip', side, ITEMS[cell.id].name + '本周已提前发动，此格静置。', { slot, item: cell.id });
    }
    return null;
  }
  if (cell.charge) {
    team.charged = { id: cell.id, turn: battle.turn };
    log(battle, 'charge', side, ITEMS[cell.id].name + '正在蓄势。', { slot, item: cell.id });
    return null;
  }
  if (cell.follow && (team.charged?.id !== cell.id || team.charged.turn !== battle.turn - 1)) {
    log(battle, 'empty', side, ITEMS[cell.id].name + '等待上一格蓄势。', { slot, item: cell.id, reason: 'uncharged' });
    return null;
  }
  return cell.id;
}

function pay(battle, side, id, slot) {
  const team = battle[side];
  const item = ITEMS[id];
  const source = { slot, item: id };
  if ((id === 'bell' || id === 'drum') && !active(team, 'bee', battle.turn).length) {
    log(battle, 'empty', side, item.name + '无活蜂可响应。', { ...source, reason: 'no-target' });
    return false;
  }
  const cost = castCost(team, slot, id, battle.rules ?? 0);
  if (team.qi < cost) {
    const missing = cost - team.qi;
    log(battle, 'dry', side, item.name + '灵气不足，还差' + missing + '气。', { ...source, missing });
    return false;
  }
  if (item.sound && team.sealUntil >= battle.turn) {
    team.sealUntil = 0;
    log(battle, 'sealed', side, item.name + '被封铃符截住。', source);
    return false;
  }
  team.qi -= cost;
  if (item.single) team.spent.push(id);
  const saving = cost < item.cost ? '（聚灵印减1）' : '';
  log(battle, 'cast', side, item.name + '发动，消耗' + cost + '气' + saving + '。', { ...source, amount: -cost });
  if (team.qi === 0) team.qi += affixEffect(battle, side, id, 'reserve', '自己', 1, 'qi', slot);
  if (team.hp <= team.maxHp / 2) team.hp += affixEffect(battle, side, id, 'heal', '自己', Math.min(6, team.maxHp - team.hp), 'heal', slot);
  const glaze = affixEffect(battle, side, id, 'glaze', '自己', 5, 'ward', slot);
  if (glaze) addWard(battle, team, glaze, slot);
  if (battle.rules >= 7 && side === 'you' && battle.realm?.imprint?.item === id &&
      battle.turn <= battle.realm.imprint.slot && !team.imprintReady) {
    team.imprintReady = true;
    log(battle, 'realm', side, item.name + '留影。虚位第' + (battle.realm.imprint.slot + 1) + '息待响。', {
      power: 'imprint', item: id, slot, timing: 'mark',
    });
  }
  if (battle.rules >= 6 && side === 'you' && battle.realm?.bond === id && !team.bondUsed) {
    team.bondUsed = true;
    const guarding = battle.realm.mode === 'ward';
    const amount = guarding ? 14 : Math.min(2, 4 - team.qi);
    if (guarding) team.bondWard = { amount, slot };
    else team.qi += amount;
    log(battle, 'realm', side, '本命·' + item.name + (guarding ? '护体 +' : '回气 +') + amount + '。', {
      power: 'bond', item: id, slot, amount,
    });
  }
  return true;
}

function addWard(battle, team, amount, slot, duration = 2) {
  team.shield += amount;
  team.shieldUntil = Math.max(team.shieldUntil, battle.turn + duration - 1);
  team.shieldSlot = slot;
}

function addVolts(battle, side, amount, id, slot) {
  const team = battle[side];
  team.volts = Math.min(3, (team.volts ?? 0) + amount);
  log(battle, 'volts', side, ITEMS[id].name + '收雷，现有' + team.volts + '道雷纹。', { item: id, slot, amount: team.volts });
}

const SUPPORT = ['seal', 'mirror', 'lamp', 'incense', 'bell', 'hive', 'stone', 'paper', 'ink', 'coil', 'cloak', 'jade'];

function support(battle, side, id, slot) {
  if (!pay(battle, side, id, slot)) return;
  const team = battle[side];
  const enemy = battle[other(side)];
  switch (id) {
    case 'paper':
      if (!team.sigil) {
        team.sigil = { due: battle.turn + 2, slot, bonus: 0 };
        log(battle, 'sigil', side, '悬河符已伏，第' + team.sigil.due + '息落雨。', { item: id, slot });
      }
      break;
    case 'ink':
      if (team.sigil) {
        team.sigil.advanced = team.sigil.due > battle.turn;
        team.sigil.due = battle.turn;
        team.sigil.bonus += 8;
        log(battle, 'sigil', side, '催墨砚引符在本息落雨，符伤 +8。', { item: id, slot });
      } else {
        const recovered = Math.min(1, 4 - team.qi);
        team.qi += recovered;
        log(battle, 'sigil', side, recovered ? '无待发符，催墨砚退回 1 气。' : '无待发符，灵气已满。', { item: id, slot });
      }
      break;
    case 'coil':
      addVolts(battle, side, 2, id, slot);
      if (!team.coilUsed) {
        team.coilUsed = true;
        const amount = Math.min(1, 4 - team.qi);
        team.qi += amount;
        log(battle, 'volts', side, '藏电螺首次收雷，返 ' + amount + ' 气。', { item: id, slot });
      }
      break;
    case 'cloak':
    case 'jade': {
      const cloak = id === 'cloak';
      const amount = cloak ? (team.sigil ? 28 : 20) : 13;
      addWard(battle, team, amount, slot, cloak ? 3 : 2);
      const restore = !cloak && active(team, null, battle.turn).length && team.qi < 4;
      if (restore) team.qi++;
      log(battle, 'realm', side, ITEMS[id].name + '护体 +' + amount + (restore ? '，随从在场，回 1 气。' : '。'),
        { power: 'relicWard', item: id, slot, amount });
      break;
    }
    case 'seal':
      enemy.sealUntil = battle.turn + 7;
      log(battle, 'seal', side, '符焰燃起，截住对方下一件响器。');
      break;
    case 'mirror':
      team.shield = 24;
      team.shieldUntil = battle.turn + 1;
      team.shieldSlot = slot;
      const extra = affixEffect(battle, side, id, 'clear', '自己', 5, 'ward', slot);
      team.shield += extra;
      log(battle, 'shield', side, extra ? '镜光成屏，护体' + team.shield + '。' : '镜光成屏，护体廿四。');
      break;
    case 'lamp': {
      const amount = Math.min(3, 4 - team.qi);
      team.qi += amount;
      log(battle, 'lamp', side, '聚灵盏回' + amount + '气。', { amount, slot, item: id });
      if (team.qi < 4) team.qi += affixEffect(battle, side, id, 'dew', '自己', 1, 'qi', slot);
      const ward = affixEffect(battle, side, id, 'wick', '自己', 3, 'ward', slot);
      if (ward) {
        team.shield += ward;
        team.shieldUntil = battle.turn + 1;
        team.shieldSlot = slot;
      }
      break;
    }
    case 'incense':
      enemy.markUntil = battle.turn + 2;
      log(battle, 'mark', side, '引路香标记敌方本体。');
      break;
    case 'bell': {
      const bees = active(team, 'bee', battle.turn);
      for (const unit of bees) {
        unit.returnAt = battle.turn + 2;
        unit.bellSlot = slot;
      }
      log(battle, 'recall', side, '铃声一落，' + bees.length + '只灵蜂回巢两息。', { count: bees.length });
      break;
    }
    case 'hive':
    case 'stone': {
      const kind = id === 'hive' ? 'bee' : 'stone';
      const max = kind === 'bee' ? (side === 'you' ? battle.swarmSize : 2) : 1;
      const life = kind === 'bee' ? 5 : 34 + (side === 'you'
        ? battle.stoneLife + (battle.path === 'stone' ? Math.min(12, Math.floor(battle.mastery)) : 0) : 0);
      team.units = team.units.filter(unit => unit.hp > 0);
      const have = team.units.filter(unit => unit.kind === kind).length;
      const summoned = max - have;
      let extra = 0;
      if (summoned > 0 && kind === 'bee') {
        extra += affixEffect(battle, side, id, 'brood', '新蜂', 2 * summoned, 'health', slot, false) / summoned;
        extra += studyEffect(battle, side, 'swarm', null, '新蜂', summoned, 'health', slot) / summoned;
      }
      if (summoned > 0 && kind === 'stone') extra += studyEffect(battle, side, 'stone', null, '石傀', 4, 'health', slot);
      for (let index = have; index < max; index++) {
        team.units.push({ id: battle.nextUnit++, kind, hp: life + extra, maxHp: life + extra, returnAt: 0, slot });
      }
      log(battle, 'summon', side, kind === 'bee' ? '蜂房出动，在巢灵蜂共' + max + '只。' : '石傀入阵，镇守前排。', { count: max, kind });
      break;
    }
  }
}

function strike(battle, hits, side, payload) {
  const defending = battle[other(side)];
  const guard = payload.direct ? null : active(defending, null, battle.turn).find(unit =>
    (unit.kind === 'stone' || unit.kind === 'guard') && !(unit.openUntil >= battle.turn));
  const target = payload.target ?? guard?.id ?? 'body';
  const intercept = Boolean(guard && target === guard.id && payload.target == null);
  if (intercept) {
    const text = payload.effect === 'gulp' ? '石傀拦住石蟾，药苗保住了。' : (guard.kind === 'guard' ? '芦卫' : '石傀') + '为本体拦下一击。';
    log(battle, 'intercept', other(side), text, { unit: guard.id });
  }
  hits.push({ ...payload, side, target, ...(battle.rules && intercept ? { intercept } : {}) });
}

function magic(battle, hits, side, id, slot) {
  if (!pay(battle, side, id, slot)) return;
  const team = battle[side];
  const enemy = battle[other(side)];
  const hit = (amount, effect, direct = true, target, traits) => strike(battle, hits, side, { amount, effect, direct, target, item: id, slot, ...traits });
  switch (id) {
    case 'twig':
    case 'vine':
    case 'tide':
    case 'moon': {
      const brand = team.brand === battle.turn;
      const mastery = side === 'you' && battle.id !== 'crane' && battle.path === 'sword' ? Math.min(8, Math.floor(battle.mastery / 3)) : 0;
      const edge = id === 'vine' && side === 'you' && battle.id !== 'crane' ? battle.swordEdge : 0;
      const previous = (slot + team.board.length - 1) % team.board.length;
      const followsEmpty = battle.turn > 1 && !boardCells(team.board)[previous];
      let extra = studyEffect(battle, side, 'sword', null, '敌本体', 3, 'damage', slot);
      if (followsEmpty) {
        extra += affixEffect(battle, side, id, 'still', '敌本体', 7, 'damage', slot);
        extra += studyEffect(battle, side, 'sword', 'edge', '敌本体', battle.growth?.level === 3 ? 10 : 6, 'damage', slot);
      }
      if (enemy.shield) extra += affixEffect(battle, side, id, 'pierce', '敌本体', 6, 'damage', slot);
      if (team.edge?.turn < battle.turn && team.edge.turn >= battle.turn - 2) {
        extra += studyEffect(battle, side, 'sword', 'reflection', '敌本体', battle.growth?.level === 3 ? 13 : 8, 'damage', slot);
      }
      if (id === 'moon' && team.volts) {
        team.volts--;
        extra += 11;
        log(battle, 'volts', side, '分月剑借走一道雷纹，剑伤 +11。', { item: id, slot });
      }
      hit((id === 'twig' ? 24 : 30 + mastery + edge) + (brand ? 12 : 0) + extra, 'sword', true, undefined, battle.rules ? { sword: true, slot } : undefined);
      if (brand) log(battle, 'mark', side, '飞剑牵动雷印，多伤十二点。');
      break;
    }
    case 'thunder':
      hit(30, 'lightning');
      if (['twig', 'vine', 'tide', 'moon'].includes(team.board[nextSlot(slot, team.board)])) team.brand = battle.turn + 1;
      break;
    case 'pin':
      addVolts(battle, side, 1, id, slot);
      hit(20 + affixEffect(battle, side, id, 'spark', '敌本体', 6, 'damage', slot), 'lightning');
      break;
    case 'bolt': {
      const count = team.volts ?? 0;
      team.volts = 0;
      let amount = 23 + count * 14;
      if (count) {
        amount += affixEffect(battle, side, id, 'spark', '敌本体', 6, 'damage', slot);
        amount += studyEffect(battle, side, 'thunder', null, '敌本体', 4, 'damage', slot);
      }
      if (count >= 2) amount += studyEffect(battle, side, 'thunder', 'tempest', '敌本体', battle.growth?.level === 3 ? 15 : 9, 'damage', slot);
      if (count && team.qi < 4) team.qi += studyEffect(battle, side, 'thunder', 'conserve', '自己', Math.min(4 - team.qi, battle.growth?.level === 3 ? 2 : 1), 'qi', slot);
      hit(amount, 'lightning');
      log(battle, 'volts', side, '劈云锥释出' + count + '道雷纹，雷击 ' + amount + '。', { item: id, slot, amount });
      break;
    }
    case 'seam':
      hit(battle.id === 'starsLord' ? 34 : 38, 'lightning');
      break;
    case 'flood':
      hit(46, 'hammer', false);
      break;
    case 'rift':
      hit(42, 'hammer', false);
      break;
    case 'hollow':
      hit(34, 'lightning');
      break;
    case 'flag': {
      const charge = enemy.intent;
      const canBreak = charge && !charge.broken && charge.due >= battle.turn;
      const targets = active(enemy, null, battle.turn);
      const recentIntercept = battle.rules && active(team, 'stone', battle.turn).find(unit =>
        unit.heldAt < battle.turn && unit.heldAt >= battle.turn - 3);
      const stone = (canBreak || targets.length) && recentIntercept;
      const effect = stone ? 'quake' : 'lightning';
      let extra = 0;
      if (recentIntercept) {
        extra += affixEffect(battle, side, id, 'earth', '敌本体', 8, 'damage', slot);
        extra += studyEffect(battle, side, 'stone', 'quake', '敌本体', battle.growth?.level === 3 ? 11 : 7, 'damage', slot);
      }
      if (stone) {
        delete stone.heldAt;
        if (canBreak) {
          charge.broken = true;
          log(battle, 'interrupt', side, '地波震断' + ITEMS[charge.item].name + '，这一招落空。');
        }
        for (const unit of targets) unit.stunUntil = battle.turn;
        const consequence = canBreak ? '石傀引雷入地，震断蓄力。' : '石傀引雷入地，震住敌随从。';
        link(battle, side, 'stone', consequence, { slot, sourceSlot: stone.slot });
      }
      hit(28 + extra, effect);
      for (const unit of targets) hit(15, effect, true, unit.id);
      break;
    }
    case 'gale':
    case 'gust': {
      const bees = active(enemy, 'bee', battle.turn);
      const sheltered = enemy.units.filter(unit => unit.kind === 'bee' && unit.hp > 0 && unit.returnAt > battle.turn);
      if (battle.rules) for (const unit of sheltered) unit.sheltered = unit.returnAt;
      const wind = id === 'gale' ? '罡风' : '卷芦风';
      const result = bees.length ? '吹散' + bees.length + '只在场灵蜂。' : sheltered.length || !battle.rules ? '未伤归巢的灵蜂。' : '掠过战场。';
      const text = battle.rules ? wind + result : bees.length ?
        '罡风扫谷，吹散' + bees.length + '只在场灵蜂。' : '罡风扫过空谷，未伤归巢的灵蜂。';
      log(battle, 'gale', side, text, { count: bees.length, sheltered: sheltered.length });
      for (const unit of bees) hit(unit.hp, 'wind', true, unit.id);
      break;
    }
    case 'needle':
      hit(27, 'needle', false);
      break;
    case 'surge': {
      const rematch = battle.id === 'rival';
      hit(team.enraged ? (rematch ? 46 : 64) : (rematch ? 36 : 51), 'hammer', Boolean(team.enraged));
      break;
    }
    case 'gulp': {
      const bee = active(enemy, 'bee', battle.turn)[0];
      if (bee) hit(5, 'gulp', true, bee.id);
      else if (active(enemy, 'stone', battle.turn).length) hit(16, 'gulp', false);
      else {
        battle.crop--;
        log(battle, 'crop', side, '石蟾扑向药畦，吞掉一株药苗。', { target: 'crop', remaining: battle.crop });
      }
      break;
    }
    case 'cut':
      hit(battle.id === 'rival' ? 32 : 24, 'sword', false);
      break;
    case 'reeds':
      hit(21, 'sword', false);
      break;
    case 'drum':
      log(battle, 'drum', side, '花鼓催阵，蜂群本息再攻一次。');
      return true;
  }
  return false;
}

function applyHits(battle, hits) {
  for (const hit of hits) {
    const targetSide = other(hit.side);
    const defending = battle[targetSide];
    const attacking = battle[hit.side];
    let amount = hit.amount;
    let lost;
    let defeated;
    if (hit.target === 'body') {
      const focus = attacking.edge;
      if (battle.rules && hit.sword && focus?.turn < battle.turn && focus.turn >= battle.turn - 2 &&
        defending.hp > 0 && (defending.shield || defending.qi)) {
        const shield = defending.shield;
        if (shield) {
          defending.shield = 0;
          log(battle, 'shatter', targetSide, '飞剑折光，击碎' + shield + '点护体。');
        } else defending.qi--;
        link(battle, hit.side, 'sword', shield ? '借镜光折剑，击碎' + shield + '点护体。' : '借镜光折剑，震散敌方一气。',
          { slot: hit.slot, sourceSlot: focus.slot });
        hit.folded = true;
        delete attacking.edge;
      }
      const pulse = Math.min(amount, defending.pulseWard ?? 0);
      if (pulse) {
        defending.pulseWard -= pulse;
        amount -= pulse;
        log(battle, 'block', targetSide, '本息护体吸收' + pulse + '点伤害。', {
          amount: pulse, item: hit.item, full: amount === 0, sourceSlot: defending.pulseSlot,
        });
      }
      const blocked = Math.min(amount, defending.shield);
      defending.shield -= blocked;
      amount -= blocked;
      if (blocked) {
        log(battle, 'block', targetSide, '护体吸收' + blocked + '点伤害。', {
          amount: blocked, item: hit.item, full: amount === 0, sourceSlot: defending.shieldSlot,
          precise: amount === 0 && defending.shieldUntil === battle.turn + 1,
        });
        if (battle.rules) {
          if (battle.rules < 6 || defending.board[defending.shieldSlot] === 'mirror') {
            defending.edge = { turn: battle.turn, slot: defending.shieldSlot ?? defending.board.indexOf('mirror') };
          }
          if (!defending.shield) log(battle, 'shatter', targetSide, '护体崩散。');
        }
      }
      lost = Math.min(amount, defending.hp);
      defeated = lost > 0 && lost === defending.hp;
      defending.hp -= lost;
    } else {
      const unit = defending.units.find(entry => entry.id === hit.target);
      if (!unit) continue;
      if (hit.intercept && unit.kind === 'stone') {
        amount -= affixEffect(battle, targetSide, 'stone', 'brace', '石傀', Math.min(6, amount), 'absorb', unit.slot);
        const ward = studyEffect(battle, targetSide, 'stone', 'bulwark', '自己', battle.growth?.level === 3 ? 10 : 6, 'ward', unit.slot);
        if (ward) {
          defending.shield += ward;
          defending.shieldUntil = battle.turn + 1;
          defending.shieldSlot = unit.slot;
        }
      }
      lost = Math.min(amount, unit.hp);
      defeated = lost > 0 && lost === unit.hp;
      unit.hp -= lost;
      if (battle.rules && hit.intercept && unit.kind === 'stone' && unit.hp > 0) unit.heldAt = battle.turn;
    }
    log(battle, 'hit', hit.side, (hit.target === 'body' ? '本体' : '随从') + '受伤' + amount + '点。', { ...hit, amount, lost, defeated });
  }
}

function judge(battle) {
  if (battle.you.hp <= 0 && battle.foe.hp <= 0) [battle.phase, battle.reason] = ['draw', 'double'];
  else if (battle.you.hp <= 0) [battle.phase, battle.reason] = ['loss', 'fallen'];
  else if (battle.foe.hp <= 0) [battle.phase, battle.reason] = ['win', 'defeat'];
  else if (battle.crop !== null && battle.crop <= 0) [battle.phase, battle.reason] = ['loss', 'crop'];
  return battle.phase !== 'playing';
}

function announceIntent(battle, slot) {
  if (!battle.rules) return;
  const item = battle.foe.board[nextSlot(slot, battle.foe.board)];
  if (['cut', 'surge', 'rift', 'hollow', 'seam', 'flood'].includes(item) && battle.foe.qi >= ITEMS[item].cost) {
    battle.foe.intent = { item, due: battle.turn + 1 };
    log(battle, 'intent', 'foe', ITEMS[item].name + '蓄势，下息发动。', { item });
  }
}

function checkFurnace(battle) {
  const foe = battle.foe;
  const rematch = battle.id === 'rival' && battle.rules >= 3 && battle.progression !== false;
  if ((battle.id === 'furnace' || rematch) && !foe.enraged && foe.hp > 0 && foe.hp <= foe.maxHp / 2) {
    foe.enraged = true;
    const phase = battle.id === 'rival' ? '许照水换手立势' : '炉甲崩裂';
    if (foe.shield) log(battle, 'shatter', 'foe', '余下护体消散。');
    foe.shield = 0;
    log(battle, 'phase', 'foe', phase + '。此后重槌越过前排，直击本体。');
  }
}

function releaseSigil(battle, hits, side) {
  const team = battle[side];
  const sigil = team.sigil;
  if (!sigil || sigil.due > battle.turn) return;
  delete team.sigil;
  const enemy = battle[other(side)];
  const slot = sigil.slot;
  let amount = 31 + sigil.bonus;
  amount += affixEffect(battle, side, 'paper', 'rain', '敌本体', 6, 'damage', slot);
  amount += studyEffect(battle, side, 'talisman', null, '敌本体', 5, 'damage', slot);
  if (sigil.advanced) amount += studyEffect(battle, side, 'talisman', 'torrent', '敌本体', battle.growth?.level === 3 ? 16 : 10, 'damage', slot);
  enemy.qi -= studyEffect(battle, side, 'talisman', 'binding', '敌方', Math.min(enemy.qi, battle.growth?.level === 3 ? 2 : 1), 'drain', slot);
  log(battle, 'sigil', side, '悬河符落雨，符伤 ' + amount + '。', { item: 'paper', slot, amount });
  strike(battle, hits, side, { item: 'paper', slot, amount, effect: 'sigil', direct: true });
}

function actEcho(battle, timing) {
  const echo = battle.rules >= 6 && battle.realm?.echo;
  if (!echo || echo.kind !== timing || battle.turn !== echo.slot + 1) return;
  const team = battle.you;
  const data = { power: 'echo', slot: echo.slot, item: 'echo' };
  if (!team.qi) {
    log(battle, 'realm', 'you', '分身未起：本息正身行气后，已无 1 气可用。', { ...data, missed: true });
    return;
  }
  team.qi--;
  const guard = timing === 'guard';
  const amount = guard ? 28 : 37;
  log(battle, 'realm', 'you', '分身耗 1 气，' + (guard ? '护体 +' : '追击 ') + amount + '。', { ...data, amount, timing });
  if (guard) addWard(battle, team, amount, echo.slot);
  else {
    const hits = [];
    strike(battle, hits, 'you', { amount, item: 'echo', slot: echo.slot, effect: 'echo', direct: true });
    applyHits(battle, hits);
  }
}

function resolveBeat(battle) {
  const slots = { you: battleSlot(battle), foe: battleSlot(battle, 'foe') };
  const round = battleRound(battle, 'you');
  const actions = { you: prepareBeat(battle, 'you', slots.you), foe: prepareBeat(battle, 'foe', slots.foe) };
  const sides = ['you', 'foe'];
  announceIntent(battle, slots.foe);
  if (battle.rules >= 7) {
    applyRiftWeather(battle, slots);
    applyLineage(battle, slots.you);
    applyField(battle, slots.you);
  }
  const bellSlot = battle.you.board.indexOf('bell');
  if (battle.response === 'recall' && ['gale', 'gust'].includes(actions.foe) && bellSlot !== -1 && battle.you.skip.bell !== round && actions.you !== 'bell') {
    if (active(battle.you, 'bee', battle.turn).length && battle.you.qi >= castCost(battle.you, bellSlot, 'bell', battle.rules ?? 0) && battle.you.sealUntil < battle.turn) {
      support(battle, 'you', 'bell', bellSlot);
      battle.you.skip.bell = round;
      log(battle, 'response', 'you', '筑基应变：感风提前召回，原铃位本圈静置。');
    }
  }
  // Counter-spells, shields and deployment resolve before offensive hits.
  for (const id of SUPPORT) for (const side of sides) if (actions[side] === id) support(battle, side, id, slots[side]);
  const hits = [];
  const drum = {};
  for (const side of sides) {
    const id = actions[side];
    if (!id || SUPPORT.includes(id)) continue;
    const intent = battle[side].intent;
    if (intent?.item === id && intent.due === battle.turn && intent.broken) {
      log(battle, 'skip', side, ITEMS[id].name + '已被震断。', { slot: slots[side], item: id });
    } else drum[side] = magic(battle, hits, side, id, slots[side]);
  }
  if (battle.rules >= 6) {
    for (const side of sides) releaseSigil(battle, hits, side);
    if (battle.you.bondWard) {
      const { amount, slot } = battle.you.bondWard;
      addWard(battle, battle.you, amount, slot);
      delete battle.you.bondWard;
    }
    actEcho(battle, 'guard');
    if (battle.rules >= 7) {
      releaseImprint(battle, hits);
      releaseLineage(battle, hits, slots.you);
    }
  }
  applyHits(battle, hits);
  if (judge(battle)) return battle;
  actEcho(battle, 'strike');
  if (judge(battle)) return battle;
  const attacks = [];
  for (const side of sides) {
    const enemy = battle[other(side)];
    const allies = active(battle[side], null, battle.turn);
    const returning = drum[side] && allies.filter(unit => unit.kind === 'bee' && unit.sheltered === battle.turn);
    const guard = returning?.length && active(enemy, 'guard', battle.turn)[0];
    const bees = allies.filter(unit => unit.kind === 'bee' && !(unit.stunUntil >= battle.turn));
    const back = bees.filter(unit => unit.returnAt === battle.turn);
    const returnBoost = back.length ? affixEffect(battle, side, 'bell', 'return', '敌阵',
      back.length * 2, 'damage', back[0].bellSlot) / back.length : 0;
    const returningBonus = battle.growth?.level === 3 ? 3 : 2;
    const studyReturn = back.length ? studyEffect(battle, side, 'swarm', 'returning', '敌阵',
      back.length * returningBonus, 'damage', back[0].bellSlot) / back.length : 0;
    if (returning?.length) {
      link(battle, side, 'swarm', guard ? '灵蜂返场分群，牵开芦卫至下一息。' : '灵蜂返场分群，追加叮刺直取本体。',
        { slot: slots[side], sourceSlot: returning[0].bellSlot });
    }
    for (const unit of allies) {
      if (unit.stunUntil >= battle.turn) continue;
      const bee = unit.kind === 'bee';
      const marked = enemy.markUntil >= battle.turn;
      const flank = bee && marked && unit === bees[0] ?
        studyEffect(battle, side, 'swarm', 'flank', '敌本体', battle.growth?.level === 3 ? 7 : 4, 'damage', unit.slot) : 0;
      const direct = bee && (marked || (side === 'you' && battle.tactic === 'flank'));
      const bonus = battle.id !== 'crane' && side === 'you' && battle.path === 'swarm' && battle.mastery >= 18 ? 1 : 0;
      const stoneDamage = battle.rules >= 6 && (Object.hasOwn(LATE_ARENAS, battle.id) || Object.hasOwn(RIFT_ARENAS, battle.id)) && battle.path === 'stone' ? 11 : 8;
      const payload = { amount: bee ? 5 + (marked ? 2 : 0) + bonus : unit.kind === 'guard' ? (battle.id === 'rival' ? 4 : 5) : stoneDamage,
        effect: bee ? 'bee' : unit.kind, from: unit.id, direct };
      const scent = bee && marked ?
        affixEffect(battle, side, 'incense', 'scent', '敌本体', 5, 'damage', battle[side].board.indexOf('incense')) : 0;
      const returned = bee && unit.returnAt === battle.turn ? returnBoost + studyReturn : 0;
      strike(battle, attacks, side, { ...payload, amount: payload.amount + flank + scent + returned });
      if (bee && drum[side]) {
        const split = unit.sheltered === battle.turn;
        const extra = unit === bees[0] && bees.length >= 2 ?
          affixEffect(battle, side, 'drum', 'drum', '敌阵', 5, 'damage', slots[side]) : 0;
        strike(battle, attacks, side, { ...payload, amount: payload.amount + extra, ...(split ? { direct: true, effect: 'split' } : {}) });
      }
    }
    if (guard) guard.openUntil = battle.turn + 1;
  }
  applyHits(battle, attacks);
  if (judge(battle)) return battle;
  checkFurnace(battle);
  const limit = battle.limit ?? ARENAS[battle.id].max;
  if (battle.turn >= 25 && limit > 8) {
    const pressure = 8 + (battle.turn - 25) * 3;
    for (const side of sides) battle[side].hp = Math.max(0, battle[side].hp - pressure);
    log(battle, 'pressure', 'foe', '周天灵压加深，双方均失' + pressure + '血。');
    if (judge(battle)) return battle;
  }
  if (battle.turn === limit) {
    if (battle.id === 'crane') {
      [battle.phase, battle.reason] = ['loss', 'fled'];
      log(battle, 'fled', 'foe', '鹤妖衔芝飞走。');
    } else if (battle.id === 'toad' || (isOpening(battle.id) && battle.you.hp > 0 && battle.foe.hp < battle.foe.maxHp && battle.you.hp >= battle.foe.hp)) {
      [battle.phase, battle.reason] = ['win', battle.id === 'toad' ? 'guarded' : 'sparred'];
    } else {
      [battle.phase, battle.reason] = ['draw', 'timeout'];
    }
  }
  return battle;
}

export function stepBattle(battle) {
  if (battle.phase !== 'playing') return battle;
  battle.turn++;
  const hpBefore = battle.you.hp;
  const enemyHpBefore = battle.foe.hp;
  resolveBeat(battle);
  (battle.history ??= []).push({ turn: battle.turn, qi: battle.you.qi, enemyQi: battle.foe.qi, hpBefore, enemyHpBefore });
  return battle;
}

const SLOT_OUTCOMES = new Set(['qi', 'charge', 'empty', 'dry', 'sealed', 'cast', 'skip']);

export function playerTurnOutcomes(battle) {
  if (!battle.turn) return [];
  const slot = battleSlot(battle);
  const outcomes = battle.events.filter(event => event.turn === battle.turn && event.side === 'you' && SLOT_OUTCOMES.has(event.type));
  if (!outcomes.length && battle.you.board[slot] === 'bell' && battle.events.some(event =>
    event.type === 'response' && event.side === 'you' && event.turn >= battle.turn - slot && event.turn < battle.turn)) {
    return [{ type: 'skip', slot, item: 'bell' }];
  }
  return outcomes.map(event => {
    if (event.slot !== undefined) return event;
    // Earlier saves logged outcomes without the slot or recovery amount.
    const cell = boardCells(battle.you.board)[slot];
    const source = event.type === 'cast' && event.item === 'bell' && cell?.id !== 'bell' ? battle.you.board.indexOf('bell') : slot;
    const item = event.item ?? cell?.id ?? null;
    const before = battle.history?.[battle.turn - 2]?.qi ?? 2;
    const reason = event.type === 'empty' ? (cell?.follow ? 'uncharged' : 'no-target') : event.reason;
    return { ...event, slot: source, item, amount: event.type === 'qi' ? Math.min(1, 4 - before) : event.amount, reason };
  });
}

export function runBattle(id, campaign) {
  const battle = startBattle(id, campaign, true);
  while (battle.phase === 'playing') stepBattle(battle);
  return battle;
}

export function battleMoment(battle, turn = battle.turn) {
  const rows = battle.events.filter(event => event.turn === turn);
  const hit = (side, effect) => rows.find(event => event.type === 'hit' && event.side === side &&
    event.target === 'body' && (!effect || event.effect === effect));
  const foeItem = turn > 0 && battle.foe.board[(turn - 1) % battle.foe.board.length];
  const crop = rows.find(event => event.type === 'crop');
  const gulp = rows.find(event => event.type === 'hit' && event.effect === 'gulp');
  const finish = rows.find(event => event.type === 'hit' && event.side === 'you' && event.target === 'body' && event.defeated);
  if (crop && finish) return { text: '石蟾吞苗 · 同息击倒石蟾', tone: 'strong' };
  if (crop) return { text: '石蟾扑向药畦 · 失去一株', tone: 'danger' };
  if (gulp) return rows.some(event => event.type === 'intercept' && event.unit === gulp.target) ?
    { text: '石傀截击 · 药苗保住', tone: 'good' } : { text: '石蟾扑蜂 · 药苗保住', tone: 'good' };
  if (battle.reason === 'guarded' && turn === battle.turn) return { text: '守苗成功 · 保住 ' + battle.crop + ' 株', tone: 'strong' };
  const block = rows.find(event => event.type === 'block' && event.side === 'you');
  if (block && foeItem === 'reeds') {
    const precise = block.precise ?? (block.amount === 21 && rows.some(event => event.type === 'cast' && event.side === 'you' && event.item === 'mirror'));
    return { text: (precise ? '完美格挡' : '镜光挡住竹哨') + ' · 抵消 ' + block.amount + ' 伤害', tone: 'strong' };
  }
  const whistle = foeItem === 'reeds' && hit('foe', 'sword');
  if (whistle && (whistle.lost ?? whistle.amount) > 0) {
    const cast = battle.events.find(event => event.type === 'cast' && event.side === 'you' && event.item === 'mirror' && event.turn === turn - 2);
    return { text: (cast ? '镜光已散 · ' : '') + '竹哨命中 −' + (whistle.lost ?? whistle.amount), tone: 'danger' };
  }
  if (rows.some(event => event.type === 'shield' && event.side === 'you') && battle.id === 'guard') {
    return { text: '护体生效 · 护到第' + (turn + 1) + '息', tone: 'good' };
  }
  if (finish) {
    const item = finish.item ?? (finish.effect === 'sword' ? battle.you.board[(turn - 1) % battle.you.board.length] : null);
    return { text: (item === 'echo' ? '分身 · ' : ITEMS[item]?.name ? ITEMS[item].name + ' · ' : '') + '击倒对手', tone: 'strong' };
  }
  const power = rows.find(event => event.type === 'realm' && !event.missed && event.power !== 'relicWard') ??
    rows.find(event => event.type === 'sigil' && event.amount);
  if (power) return { text: power.text, tone: 'good' };
  const omen = rows.find(event => event.type === 'terrain');
  if (omen) return { text: omen.text, tone: 'danger' };
  const wind = rows.find(event => event.type === 'gale');
  if (wind) {
    const sheltered = wind.sheltered ?? battle.events.filter(event => event.type === 'recall' && event.side === 'you' &&
      event.turn <= turn && event.turn + 2 > turn).at(-1)?.count;
    if (wind.count) return { text: '罡风吹散 ' + wind.count + ' 只在场灵蜂', tone: 'danger' };
    if (sheltered) return { text: sheltered + ' 只灵蜂归巢避风', tone: 'good' };
  }
  return null;
}

export function battleSummary(battle) {
  return { id: battle.id, size: battle.you.board.length, turn: battle.turn, phase: battle.phase,
    hpLost: battle.you.maxHp - battle.you.hp, crop: battle.crop, foeHp: battle.foe.hp };
}

export function battleReview(battle, formation) {
  const you = battle.events.filter(event => event.side === 'you');
  const owned = id => Boolean(formation?.inventory?.[id]);
  const turn = battle.turn;
  const board = battle.you.board;
  const won = battle.phase === 'win';
  const wind = battle.events.find(event => event.type === 'gale' && event.side === 'foe');
  const combo = you.find(event => event.type === 'link');
  const finish = you.find(event => event.type === 'hit' && event.target === 'body' && event.defeated);
  const report = (at, text, advice = '', slot = (at - 1) % board.length) => ({ turn: at, text, advice, slot });
  const beat = at => '第' + at + '息';
  const hitLoss = event => event.lost ?? event.amount;

  if (Object.hasOwn(LATE_ARENAS, battle.id)) {
    const finisher = finish && (ITEMS[finish.item]?.name ?? (finish.effect === 'echo' ? '分身' : finish.effect === 'bee' ? '灵蜂' : '阵中随从'));
    if (won && finish) return report(finish.turn, beat(finish.turn) + finisher + '击倒对手，你还剩 ' + battle.you.hp + ' 气血。',
      '可在「境界与器法」里重看本命、分身、符雨和蓄雷的实际结算。', finish.slot ?? (finish.turn - 1) % board.length);
    const incoming = battle.events.filter(row => row.type === 'hit' && row.side === 'foe' && row.target === 'body' && hitLoss(row) > 0);
    const decisive = incoming.find(row => row.defeated) ?? incoming.sort((a, b) => hitLoss(b) - hitLoss(a))[0];
    const missedEcho = you.find(row => row.power === 'echo' && row.missed);
    const dry = you.find(row => row.type === 'dry');
    const advice = missedEcho ? '分身需 1 气。可移到空格，或先刻聚灵印。' :
      dry ? beat(dry.turn) + '缺气，可前置吐纳或给高耗器刻印。' :
        '查看敌情，安排护体覆盖重击，或用飞剑、符雨、雷锥绕过前排。';
    if (decisive) return report(decisive.turn, beat(decisive.turn) + '「' + (ITEMS[decisive.item]?.name ?? '敌方随从') +
      '」打掉 ' + hitLoss(decisive) + ' 气血。对手还剩 ' + battle.foe.hp + ' 气血。', advice);
    return report(turn, '最后一息结束，对手仍有 ' + battle.foe.hp + ' 气血。', advice);
  }

  if (battle.id === 'toad') {
    const eaten = battle.events.filter(event => event.type === 'crop');
    const last = eaten.at(-1);
    const save = battle.events.filter(event => event.type === 'hit' && event.effect === 'gulp' && event.side === 'foe');
    const defend = save.at(-1);
    const savedBy = event => battle.events.some(row => row.turn === event.turn && row.type === 'intercept' && row.unit === event.target) ?
      '石傀拦住扑咬' : '石蟾改扑灵蜂';
    if (battle.reason === 'crop' && last) {
      const earlier = eaten.length > 1 ? eaten.slice(0, -1).map(event => beat(event.turn)).join('、') + '先丢一株。' : '';
      const loss = battle.you.hp === battle.you.maxHp ? '你仍满血，' : '';
      const hint = owned('hive') && owned('drum') && formation.board.length === 4 ?
        '试「蜂鼓守苗」，让蜂房先召蜂，灵蜂替药苗挨扑。' : owned('hive') ?
          '把蜂房排在首次扑咬前，留足 2 气召蜂。' : owned('vine') ?
            '将青藤剑排在能攒足 2 气的格，赶在药苗耗尽时击倒石蟾。' : '把攻击排在药苗耗尽前，给耗气的法器留出吐纳位。';
      return report(last.turn, earlier + beat(last.turn) + '石蟾直扑药畦，最后一株被吞。' + loss + '石蟾还剩 ' + battle.foe.hp + ' 气血。', hint);
    }
    if (won && finish) {
      const item = finish.item ?? (finish.effect === 'sword' ? board[(finish.turn - 1) % board.length] : null);
      const by = ITEMS[item]?.name ?? ({ bee: '灵蜂', split: '灵蜂', stone: '石傀' }[finish.effect] || '你');
      const square = item ? '第' + ((finish.turn - 1) % board.length + 1) + '格的' : '';
      const opening = finish.effect === 'sword' && you.find(event => event.type === 'hit' && event.turn < finish.turn &&
        event.target === 'body' && event.item === 'vine' && hitLoss(event) > 0);
      const lead = opening ? '第' + (opening.slot + 1) + '格青藤剑先削 ' + hitLoss(opening) + ' 气血。' : '';
      const sameBeat = last?.turn === finish.turn ? (battle.crop ? '同息失去一株。' : '同息药苗耗尽，击倒仍判胜。') : '';
      return report(finish.turn, lead + beat(finish.turn) + square + by + '击倒石蟾。' + sameBeat,
        defend && !sameBeat ? beat(defend.turn) + savedBy(defend) + '，留住 ' + battle.crop + ' 株。' : '');
    }
    if (battle.reason === 'guarded') {
      return report(defend?.turn ?? turn, (defend ? beat(defend.turn) + savedBy(defend) + '。' : '') +
        '守到' + beat(turn) + '末，药苗还剩 ' + battle.crop + ' 株，守苗得胜。');
    }
  }

  if (battle.id === 'guard') {
    const block = you.find(event => event.type === 'block');
    const whistle = battle.events.find(event => event.type === 'hit' && event.side === 'foe' && event.target === 'body' &&
      battle.foe.board[(event.turn - 1) % battle.foe.board.length] === 'reeds');
    if (block) {
      const mirror = you.findLast(event => event.type === 'cast' && event.turn <= block.turn && event.item === 'mirror');
      const slot = block.sourceSlot ?? mirror?.slot ?? board.indexOf('mirror');
      return report(block.turn, '第' + (slot + 1) + '格镜光挡住' + beat(block.turn) + '的竹哨，抵消 ' + block.amount + ' 伤害。',
        '护身镜先于攻击结算，可护本息与下一息。', slot);
    }
    if (whistle && hitLoss(whistle) > 0) {
      const mirror = you.find(event => event.type === 'cast' && event.item === 'mirror' && event.turn < whistle.turn);
      return report(whistle.turn, (mirror && mirror.turn < whistle.turn - 1 ? beat(mirror.turn) + '举镜，护体在竹哨响前已散。' : '') +
        beat(whistle.turn) + '竹哨命中，失去 ' + hitLoss(whistle) + ' 气血。',
        owned('mirror') ? '把护身镜放在第二格或第三格，并留 1 气。' : '');
    }
    if (finish) return report(finish.turn, '在竹哨响前就击倒了对手。');
  }
  if (battle.rules >= 3 && battle.id === 'lesson') {
    const repeat = you.find(event => event.type === 'cast' && event.item === 'twig' && event.turn > board.length);
    const restore = you.find(event => event.type === 'qi' && event.amount > 0);
    if (repeat && restore) return report(repeat.turn, beat(restore.turn) + '吐纳补气，' + beat(repeat.turn) + '转到下一周又能出剑。');
    if (restore) return report(restore.turn, beat(restore.turn) + '吐纳补回 ' + restore.amount + ' 气。',
      owned('twig') ? '给青竹剑留一个吐纳位，下一周还能出剑。' : '');
  }
  if (combo && won) return report(combo.turn, beat(combo.turn) + '，' + combo.text);
  if (wind?.count && (!won || battle.id === 'reedscreen')) {
    return report(wind.turn, beat(wind.turn) + '有 ' + wind.count + ' 只在场灵蜂被吹散。' +
      (battle.reason === 'fled' ? '到' + beat(turn) + '仍差 ' + battle.foe.hp + ' 点伤害。' : ''),
      owned('bell') ? '让归巢铃在风起的前一息响，灵蜂下一息躲风，再下一息返场。' :
        owned('hive') ? '将召蜂挪到风过之后。' : '');
  }
  const miss = you.find(event => event.type === 'dry');
  if (!won && miss) {
    const mark = formation && canAttune(formation);
    return report(miss.turn, beat(miss.turn) + '的第' + ((miss.slot ?? (miss.turn - 1) % board.length) + 1) + '格，' + miss.text +
      (battle.reason === 'fled' ? '鹤妖到' + beat(turn) + '仍剩 ' + battle.foe.hp + ' 气血。' : ''),
      mark ? '在前一个空格刻印回气，或将聚灵印刻在高耗气的法器格。' :
        '在这件法器之前留空一格回气。', miss.slot);
  }
  if (battle.id === 'crane') {
    const recalled = wind && you.find(event => event.type === 'recall' && event.turn <= wind.turn && event.turn + 2 > wind.turn);
    const returned = recalled && you.find(event => event.type === 'return' && event.turn === recalled.turn + 2);
    if (returned && !wind.count) return report(wind.turn, beat(wind.turn) + '归巢避风，' + beat(returned.turn) + '灵蜂返场。' +
      (won ? beat(turn) + '取到玉髓芝。' : '到' + beat(turn) + '仍差 ' + battle.foe.hp + ' 点伤害。'),
      !won && owned('drum') ? '可让花鼓在返场同息催蜂。' : '');
    if (battle.reason === 'fled') return report(turn, '到' + beat(turn) + '还差 ' + battle.foe.hp + ' 点伤害，鹤妖衔芝飞走。',
      owned('thunder') ? '在灵气充足的一格补上引雷符。' : owned('vine') ? '把青藤剑提前到灵气足够的格位。' : '');
  }
  const hammer = battle.events.find(event => event.side === 'foe' && event.effect === 'hammer' && event.target === 'body' && hitLoss(event) > 0);
  if (!won && hammer) return report(hammer.turn, beat(hammer.turn) + '翻潮重槌击中本体，失去 ' + hitLoss(hammer) + ' 气血。',
    owned('flag') && owned('stone') ? '让石傀先挡断水，让阵旗赶在重槌落地前结算。' :
      owned('mirror') ? '让护身镜在重槌当息或上一息亮起。' : '');
  const sealed = you.find(event => event.type === 'sealed');
  if (!won && sealed) return report(sealed.turn, beat(sealed.turn) + sealed.text,
    owned('bell') && owned('drum') ? '可调整响器次序，让封铃符先落在另一件响器上。' : '可把响器移到封铃符发动前。', sealed.slot);
  if (finish) return report(finish.turn, beat(finish.turn) + '击倒对手。');
  if (battle.reason === 'sparred') return report(turn, '试手结束，剩 ' + battle.you.hp + ' 气血。');
  if (battle.reason === 'fallen') {
    const final = battle.events.find(event => event.side === 'foe' && event.target === 'body' && event.defeated);
    return report(turn, beat(turn) + (final?.item ? ITEMS[final.item].name + '击倒了你。' : '气血耗尽。'),
      final && owned('mirror') ? '在这次出手当息或上一息举镜。' : '');
  }
  return report(turn, '斗法在' + beat(turn) + '结束。你剩 ' + battle.you.hp + ' 气血，对手剩 ' + battle.foe.hp + ' 气血。');
}

export function reviewBattle(battle) {
  return battleReview(battle).text;
}

export const CHOICES = {
  essence: {
    name: '十六岁 · 唯一一瓶灵髓',
    text: '阿芦掀起箱盖。残蜂盘在师父的字迹边，一动不动。瓶里只剩一口灵髓，你要留给谁？',
    options: [
      { id: 'drink', name: '服下灵髓', text: '立得十二修为，省三年苦修，并多赶一场护送小会。' },
      { id: 'feed', name: '喂给蜂后', text: '开启三十年温养。到四十六岁若一天也未停，蜂房将多出第三只灵蜂。' },
      { id: 'gift', name: '送给阿芦', text: '结下舟契。以后水路采集多得灵石，七十六岁她能为你守船。' },
    ],
  },
  market: {
    name: '二十六岁 · 鸣铃小会',
    text: '渡口凉棚下，为人修器的陆蒲摆了一只铜铃。她也正缺一个懂药谷水路的人。',
    options: [
      { id: 'bid', name: '付五石买铃', text: '立即取得归巢铃。省下年份，少了买剑与符的本金。' },
      { id: 'work', name: '帮两年工换铃', text: '去陆蒲处帮工两年，换得归巢铃与两份宗门贡献。温养照常。' },
      { id: 'talisman', name: '先留钱换符', text: '买卖之外替陆蒲递一封信，得一张引雷符。铃仍可向坊市补买。' },
    ],
  },
  kiln: {
    name: '三十六岁 · 废窑旧约',
    text: '许照水带着半卷地图，邀你到废窑取一件旧物。炉墙坍塌时，你先摸到了夹层。',
    options: [
      { id: 'keep', name: '独留窑中材料', text: '获得蓄雷阵旗与三枚灵石。许照水会在再战中多带一剑。' },
      { id: 'share', name: '与许照水平分', text: '获得两份宗门贡献与一张引雷符。许照水会告诉你鹤妖罡风的来历。' },
    ],
  },
  boat: {
    name: '五十六岁 · 修船之约',
    text: '阿芦的手已握不稳刨刀。夜里她把旧船摆在你洞前，船板上刻着去旧山门的水道。',
    options: [
      { id: 'retreat', name: '闭关十年', text: '十年全用于参悟当前主修。错过修船约，开门夜可能独自过江。' },
      { id: 'repair', name: '修船两年，再闭关八年', text: '少两年进境。阿芦记得这次相助，会安排渡船和归途。' },
    ],
  },
};

export const GOODS = [
  { id: 'bell', price: 5 }, { id: 'tide', price: 4 }, { id: 'thunder', price: 2 }, { id: 'stone', price: 4 },
  { id: 'lamp', price: 3 }, { id: 'incense', price: 2 }, { id: 'flag', price: 6 }, { id: 'seal', price: 3 },
  { id: 'paper', price: 3 }, { id: 'ink', price: 3 }, { id: 'coil', price: 3 }, { id: 'bolt', price: 3 },
  { id: 'cloak', price: 5, age: 26 }, { id: 'pin', price: 5, age: 26 },
  { id: 'moon', price: 6, age: 46 }, { id: 'jade', price: 6, age: 46 },
];

export const QUALITY = ['凡品', '良品', '上品'];

export const AFFIXES = {
  still: { name: '听空', text: '每战首次从空格后出剑，剑伤 +7。', items: ['twig', 'vine', 'tide', 'moon'] },
  pierce: { name: '裂纹', text: '每战首次斩向尚有护体的本体，剑伤 +6。', items: ['twig', 'vine', 'tide', 'moon'] },
  brood: { name: '厚翅', text: '每只新生灵蜂的气血上限 +2。', items: ['hive'] },
  return: { name: '渡羽', text: '每战首批召回的灵蜂返场时，普通叮刺各 +2 伤害。', items: ['bell'] },
  drum: { name: '合鸣', text: '每战首次为至少两只蜂击鼓，领蜂的追加叮刺 +5 伤害。', items: ['drum'] },
  scent: { name: '追香', text: '每战首只命中标记本体的灵蜂，伤害 +5。', items: ['incense'] },
  brace: { name: '护脊', text: '每战首次替本体拦击，石傀少受最多 6 点伤害。', items: ['stone'] },
  earth: { name: '伏雷', text: '每战首次在石傀拦击后 3 息内落旗，本体雷伤 +8。', items: ['flag'] },
  clear: { name: '澄照', text: '每战首次架镜，护体 +5。', items: ['mirror'] },
  dew: { name: '存露', text: '聚灵盏首次以最后一气点亮，回气再 +1，仍受 4 气上限限制。', items: ['lamp'] },
  wick: { name: '青灯', text: '每战首次点亮聚灵盏，为自己加 3 护体，护到下一息。', items: ['lamp'] },
  reserve: { name: '留息', text: '耗尽灵气发动此器时，回 1 气。每战一次。', items: ['twig', 'vine', 'tide', 'hive', 'bell', 'drum', 'incense', 'stone', 'flag', 'mirror', ...NEW_RELICS] },
  rain: { name: '叠墨', text: '每战第一次悬河符落雨时，符伤 +6。', items: ['paper'] },
  spark: { name: '余电', text: '每战首次用鸣钧簪收雷或用劈云锥释出雷纹，雷伤 +6。', items: ['bolt', 'pin'] },
  glaze: { name: '拂霜', text: '每战首次发动此器，获得 5 点护体，护到下一息。', items: ['ink', 'coil', 'cloak', 'jade'] },
  heal: { name: '回春', text: '气血过半损伤后首次发动此器，自己回 6 血。', items: RELICS.filter(id => !ITEMS[id].single) },
};

export const STUDIES = {
  sword: {
    name: '剑修', evidence: '用飞剑伤到敌方本体',
    passive: ['初识 · 起锋', '每战第一剑伤害 +3。'],
    branches: {
      edge: ['踏虚', '每战首次从空格后出剑，剑伤 +6。通玄后 +10。'],
      reflection: ['借镜', '每战首次在护体挡伤后 2 息内出剑，剑伤 +8。通玄后 +13。'],
    },
  },
  swarm: {
    name: '虫修', evidence: '让灵蜂叮刺命中敌人',
    passive: ['初识 · 分膏', '每战首次唤出新蜂时，为每只新蜂加 1 点气血上限。'],
    branches: {
      returning: ['候风', '每战首批归巢蜂返场时，普通叮刺各 +2。通玄后 +3。'],
      flank: ['分翅', '每战首次有灵蜂攻击引路香标记的本体，领蜂伤害 +4。通玄后 +7。'],
    },
  },
  stone: {
    name: '傀儡', evidence: '让石傀拦下一击，或以阵旗伤敌',
    passive: ['初识 · 固形', '每战首个登场石傀加 4 点气血上限。'],
    branches: {
      bulwark: ['托山', '每战首次拦击，为自己增 6 点护体，护本息及下一息。通玄后 +10。'],
      quake: ['听雷', '每战首次在石傀拦击后 3 息内落旗，本体雷伤 +7。通玄后 +11。'],
    },
  },
  talisman: {
    name: '符修', evidence: '让悬河符落雨伤到敌人',
    passive: ['初识 · 悬锋', '每战第一次悬河符落雨，符伤 +5。'],
    branches: {
      binding: ['缚息', '每战第一次落雨，敌方在出手后失 1 气。通玄后失 2 气。'],
      torrent: ['走墨', '每战首次以催墨砚引符提前落雨，符伤 +10。通玄后 +16。'],
    },
  },
  thunder: {
    name: '雷修', evidence: '以劈云锥或鸣钧簪伤敌',
    passive: ['初识 · 握电', '每战第一次以劈云锥释出雷纹，雷伤 +4。'],
    branches: {
      tempest: ['破霄', '每战首次用劈云锥放出至少 2 道雷纹，雷伤 +9。通玄后 +15。'],
      conserve: ['伏息', '每战首次用劈云锥释雷，回 1 气。通玄后回 2 气。'],
    },
  },
};

const TRAILS = [
  { id: 'first', title: '渡头磨剑石', text: '阿芦翻出师父寄存的一方砺石，又找来一束能让幼蜂壮翅的苇丝。她想用你的心意补一盏河灯。',
    choices: [
      { id: 'blade', name: '借石淬青藤', stones: 2, gear: ['vine', 'still'], study: ['sword', 2] },
      { id: 'bees', name: '织线护蜂箱', stones: 2, gear: ['hive', 'brood'], study: ['swarm', 2], pledge: true },
    ] },
  { id: 'reed', title: '苇荡护蜂', text: '芦花底下躲着一群避雨的野蜂。老药客借你的蜂房引它们出泥潭，愿指点虫修。',
    routes: ['river'], choices: [
      { id: 'hive', name: '留钱铺一条干苇路', stones: 2, gear: ['hive'], study: ['swarm', 2] },
      { id: 'grain', name: '借出几张干药纸', favor: 1, sand: 2, study: ['swarm', 1] },
    ] },
  { id: 'ferryman', title: '雨棚换锋', text: '许照水在渡口雨棚擦剑。你可留一柄剑给他试磨，也可记下镜里那道回锋。',
    routes: ['river', 'convoy'], choices: [
      { id: 'vine', name: '换一块潮纹砺石', stones: 3, gear: ['vine'], study: ['sword', 1] },
      { id: 'lesson', name: '替他收伞，学一式', study: ['sword', 2] },
    ] },
  { id: 'kilnAsh', title: '窑下听土', text: '扫开废窑里一层薄灰，泥偶胸中还有微弱的回声。陆蒲说，保住泥偶和取出火纹只能选一项。',
    routes: ['hills'], minAge: 22, choices: [
      { id: 'doll', name: '补泥偶，借它护身', stones: 3, gear: ['stone'], study: ['stone', 2] },
      { id: 'ash', name: '拓一纸火纹', sand: 2, study: ['stone', 1] },
    ] },
  { id: 'watch', title: '夜守谷风', text: '谷口起风时，药童忘了带归巢铃。你可借他一夜灯火，也可坐下听他复述灵蜂归巢的时刻。',
    routes: ['hills', 'retreat'], minAge: 24, choices: [
      { id: 'bell', name: '亮灯照路，请他铸铃', stones: 4, gear: ['bell'], study: ['swarm', 1] },
      { id: 'watch', name: '为药童守一夜', favor: 1, study: ['swarm', 2], sand: 1 },
    ] },
  { id: 'craneFeather', title: '白羽试锋', text: '出关时一根白羽钉在松针间，风势只有数息。许照水在石上写了两个字：先后。',
    routes: ['retreat', 'hills'], minAge: 32, choices: [
      { id: 'tide', name: '取白羽换归潮剑', stones: 5, gear: ['tide'] },
      { id: 'think', name: '借风推演两式', study: ['sword', 2], sand: 1 },
    ] },
  { id: 'lantern', title: '一灯借灵', text: '陆蒲把一盏将熄的聚灵盏压在洞口。她只问，你想留住这一盏，还是记住另一种添火法。',
    routes: ['retreat'], minAge: 28, choices: [
      { id: 'lamp', name: '补灯芯，收聚灵盏', stones: 3, gear: ['lamp'] },
      { id: 'notes', name: '拓下添火手法', study: ['stone', 2], sand: 1 },
    ] },
  { id: 'incense', title: '归燕识香', text: '阿汀从祖母的船桨缝中刮出些山香。燕子循香回巢，灵蜂也认得这条路。',
    routes: ['river', 'retreat'], minAge: 46, choices: [
      { id: 'incense', name: '添一匣药粉制香', favor: 2, gear: ['incense'], study: ['swarm', 2] },
      { id: 'note', name: '换一卷旧水图', stones: 2, study: ['sword', 2], sand: 2 },
    ] },
  { id: 'flag', title: '桥石听雷', text: '甲子潮前雷声贴着桥墩而来。一位鬓白的石匠告诉你，桥石先吃过力，雷才愿意往地里走。',
    routes: ['hills', 'retreat'], minAge: 46, choices: [
      { id: 'flag', name: '以三份贡献换旗布', favor: 3, gear: ['flag'], study: ['stone', 1] },
      { id: 'listen', name: '留下听桥，抄图回洞', study: ['stone', 2], sand: 2 },
    ] },
  { id: 'echo', title: '一束苇丝的回信', text: '阿芦取出你十六岁给蜂箱织过的苇丝。当年河灯旁那群野蜂已经换了几代，后人把蜂纹铸在铃舌上。',
    choices: [
      { id: 'bell', name: '收下祖传蜂纹铃', gear: ['bell', 'return'], study: ['swarm', 2] },
      { id: 'share', name: '把铃留给渡口药童', study: ['swarm', 3], sand: 3 },
    ] },
];

const TRAIL_BY_ID = Object.fromEntries(TRAILS.map(event => [event.id, event]));
const STUDY_LEVELS = [0, 2, 4, 8];
const studyLevel = points => points >= 8 ? 3 : points >= 4 ? 2 : points >= 2 ? 1 : 0;
const sandCap = 99;

function seedHash(value) {
  let hash = 2166136261;
  for (const char of String(value)) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  return hash >>> 0;
}

function freshGrowth(seed) {
  return { seed, ready: false, gear: {}, study: {}, trained: {}, won: {}, sand: 0,
    pending: null, seen: {}, last: null, foundAt: -12, roll: 0, misses: 0, pledgeMonth: null };
}

export function growthAvailable(campaign) {
  return Boolean(campaign.choice?.essence) && campaign.board.length >= 4;
}

const bounded = (value, max) => Number.isInteger(value) && value >= 0 && value <= max ? value : 0;
const compatible = (id, trait) => Object.hasOwn(AFFIXES, trait) && AFFIXES[trait].items.includes(id);

export function restoreGrowth(campaign) {
  const old = campaign.growth;
  const seed = typeof old?.seed === 'string' && old.seed.length <= 80 ? old.seed :
    'archive-' + seedHash(JSON.stringify([campaign.choice, campaign.inventory, campaign.board, campaign.timeline]));
  const growth = freshGrowth(seed);
  growth.ready = old?.ready === true || Object.hasOwn(old?.seen ?? {}, 'first');
  growth.sand = bounded(old?.sand, sandCap);
  growth.roll = bounded(old?.roll, 1000);
  growth.misses = bounded(old?.misses, 2);
  growth.foundAt = Math.min(campaign.months, bounded(old?.foundAt, MAX_MONTHS));
  growth.last = Object.hasOwn(TRAIL_BY_ID, old?.last) ? old.last : null;
  growth.pledgeMonth = Number.isInteger(old?.pledgeMonth) && old.pledgeMonth >= 0 && old.pledgeMonth <= campaign.months ? old.pledgeMonth : null;
  for (const event of TRAILS) {
    const entry = old?.seen?.[event.id];
    if (event.choices.some(option => option.id === entry) || entry === 'leave') growth.seen[event.id] = entry;
  }
  const pending = old?.pending;
  if (Object.hasOwn(TRAIL_BY_ID, pending) && !growth.seen[pending]) growth.pending = pending;
  for (const id of RELICS) {
    const record = old?.gear?.[id];
    if (!record || ITEMS[id].single || !campaign.inventory[id]) continue;
    const rank = bounded(record.rank, QUALITY.length - 1);
    const affixes = Array.isArray(record.affixes) ? [...new Set(record.affixes.filter(trait => compatible(id, trait)))].slice(0, rank) : [];
    const source = Object.fromEntries(affixes.map(trait => [trait,
      typeof record.source?.[trait] === 'string' ? record.source[trait].slice(0, 28) : '旧器铭文']));
    growth.gear[id] = { rank, affixes, source, work: bounded(record.work, 1000) };
  }
  for (const path of Object.keys(STUDIES)) {
    const record = old?.study?.[path];
    if (record) growth.study[path] = { points: bounded(record.points, 8),
      branch: Object.hasOwn(STUDIES[path].branches, record.branch) && studyLevel(record.points) >= 2 ? record.branch : null };
    growth.trained[path] = bounded(old?.trained?.[path], 720);
  }
  for (const id of ['toad', 'kiln', 'crane', 'rival', ...Object.keys(LATE_ARENAS)]) if (old?.won?.[id] === true) growth.won[id] = true;
  if (['talisman', 'thunder'].includes(old?.gift)) growth.gift = old.gift;
  campaign.growth = growth;
  if (growthAvailable(campaign) && !growth.ready && !growth.pending) growth.pending = 'first';
  return campaign;
}

export function pathStudy(campaign, path) {
  const { points = 0, branch = null } = campaign.growth?.study[path] ?? {};
  const level = studyLevel(points);
  return { points, branch, level, next: STUDY_LEVELS[level + 1] };
}

function teach(campaign, path, points) {
  const progress = pathStudy(campaign, path);
  const learned = Math.min(8 - progress.points, points);
  if (!learned) return '';
  campaign.growth.study[path] = { points: progress.points + learned, branch: progress.branch };
  const message = STUDIES[path].name + '心得 +' + learned;
  if (studyLevel(progress.points + learned) > progress.level) chronicle(campaign, message + '，进了一阶。');
  return message;
}

export function selectStudy(campaign, path, branch = null) {
  if (!growthAvailable(campaign) || !Object.hasOwn(STUDIES, path)) return false;
  if (branch === null) {
    if (campaign.path !== path) chronicle(campaign, '改修' + STUDIES[path].name + '，旧心得仍在。');
    campaign.path = path;
    return true;
  }
  const progress = pathStudy(campaign, path);
  if (progress.level < 2 || !Object.hasOwn(STUDIES[path].branches, branch)) return false;
  if (progress.branch !== branch) chronicle(campaign, STUDIES[path].name + '分支：' + STUDIES[path].branches[branch][0] + '。');
  campaign.growth.study[path] = { points: progress.points, branch };
  return true;
}

export function relicGrowth(campaign, id) {
  return campaign.growth?.gear[id] ?? { rank: 0, affixes: [], source: {}, work: 0 };
}

function sand(campaign, amount) {
  campaign.growth.sand = Math.min(sandCap, campaign.growth.sand + amount);
}

function rollTrait(campaign, id, key, excluding) {
  const pool = Object.keys(AFFIXES).filter(trait => compatible(id, trait) && !excluding.includes(trait));
  return pool[seedHash(campaign.growth.seed + '/' + id + '/' + key) % pool.length];
}

function inscribe(campaign, id, source, key, forced) {
  const previous = relicGrowth(campaign, id);
  if (previous.rank >= QUALITY.length - 1) return '';
  const trait = forced && !previous.affixes.includes(forced) ? forced : rollTrait(campaign, id, key, previous.affixes);
  campaign.growth.gear[id] = { ...previous, rank: previous.rank + 1,
    affixes: [...previous.affixes, trait], source: { ...previous.source, [trait]: source } };
  return AFFIXES[trait].name;
}

export function previewRefine(campaign, id, replace = null) {
  if (!growthAvailable(campaign) || !campaign.growth?.ready || !campaign.inventory[id] || !RELICS.includes(id) || ITEMS[id].single) return null;
  const gear = relicGrowth(campaign, id);
  if (replace === null && gear.rank >= QUALITY.length - 1 ||
      replace !== null && !gear.affixes.includes(replace)) return null;
  const price = replace === null ? { stones: 2 + gear.rank * 2, sand: gear.rank + 1 } : { stones: 2, sand: 1 };
  const trait = rollTrait(campaign, id, replace === null ? 'raise-' + gear.rank : 'rework-' + gear.work, gear.affixes);
  return { ...price, trait, rank: gear.rank + (replace === null ? 1 : 0),
    affordable: campaign.stones >= price.stones && campaign.growth.sand >= price.sand };
}

export function refineRelic(campaign, id, replace = null) {
  const preview = previewRefine(campaign, id, replace);
  if (!preview?.affordable) return '';
  campaign.stones -= preview.stones;
  campaign.growth.sand -= preview.sand;
  const gear = relicGrowth(campaign, id);
  if (replace === null) inscribe(campaign, id, '洞府温养', 'raise-' + gear.rank);
  else {
    const source = { ...gear.source, [preview.trait]: '洞府改铭' };
    delete source[replace];
    campaign.growth.gear[id] = { ...gear, affixes: gear.affixes.map(trait => trait === replace ? preview.trait : trait), source, work: gear.work + 1 };
  }
  const message = ITEMS[id].name + ' · ' + QUALITY[preview.rank] + ' · ' + AFFIXES[preview.trait].name;
  chronicle(campaign, '养器：' + message + '。');
  return message;
}

function eventGear(campaign, event, option) {
  if (!option.gear) return null;
  const [id, forced] = option.gear;
  const gear = relicGrowth(campaign, id);
  if (gear.rank >= QUALITY.length - 1) return { id, sand: 2 };
  const key = event.id + '/' + option.id;
  return { id, rank: gear.rank + 1,
    trait: forced && !gear.affixes.includes(forced) ? forced : rollTrait(campaign, id, key, gear.affixes) };
}

export function encounterNow(campaign) {
  if (!growthAvailable(campaign)) return null;
  const event = TRAIL_BY_ID[campaign.growth?.pending];
  if (!event) return null;
  return { ...event, choices: [...event.choices, { id: 'leave', name: '谢过离开', sand: 1 }].map(option => ({
    ...option, result: eventGear(campaign, event, option),
    affordable: campaign.stones >= (option.stones ?? 0) && campaign.favor >= (option.favor ?? 0),
  })) };
}

function considerEncounter(campaign, route, from) {
  if (!growthAvailable(campaign) || !campaign.growth.ready || campaign.growth.pending || campaign.conclusion || campaign.months === from) return;
  const growth = campaign.growth;
  if (growth.pledgeMonth !== null && age(campaign) >= 36 && campaign.months - growth.pledgeMonth >= 36 && !growth.seen.echo) {
    growth.pending = 'echo';
  } else if (campaign.months - growth.foundAt >= 9) {
    const pool = TRAILS.filter(event => event.routes?.includes(route) && age(campaign) >= (event.minAge ?? 16) &&
      !growth.seen[event.id] && growth.last !== event.id);
    if (!pool.length) return;
    const roll = seedHash(growth.seed + '/road/' + growth.roll++);
    if (growth.misses < 2 && roll % 100 >= 44) {
      growth.misses++;
      return;
    }
    growth.pending = pool[Math.floor(roll / 100) % pool.length].id;
  }
  if (growth.pending) {
    growth.foundAt = campaign.months;
    growth.misses = 0;
    chronicle(campaign, '遇见「' + TRAIL_BY_ID[growth.pending].title + '」。');
  }
}

export function resolveEncounter(campaign, id, choice) {
  const event = encounterNow(campaign);
  const option = event?.id === id && event.choices.find(entry => entry.id === choice);
  if (!option?.affordable) return '';
  const growth = campaign.growth;
  growth.seen[id] = choice;
  growth.last = id;
  growth.pending = null;
  growth.ready = true;
  if (id === 'first') growth.foundAt = campaign.months;
  if (option.pledge) growth.pledgeMonth = campaign.months;
  campaign.stones -= option.stones ?? 0;
  campaign.favor -= option.favor ?? 0;
  let message = event.title + ' · ' + option.name;
  const result = option.result;
  if (result && !result.sand) {
    campaign.inventory[result.id] = 1;
    const trait = inscribe(campaign, result.id, event.title, id + '/' + choice, result.trait);
    message += ' · ' + ITEMS[result.id].name + ' ' + QUALITY[result.rank] + '「' + trait + '」';
  }
  const powder = (option.sand ?? 0) + (result?.sand ?? 0);
  if (powder) { sand(campaign, powder); message += ' · 铭砂 +' + powder; }
  if (option.study) {
    const learned = teach(campaign, ...option.study);
    if (learned) message += ' · ' + learned;
  }
  chronicle(campaign, message + '。');
  return message;
}

export function newGrowthWalk(seed) {
  const campaign = newCampaign(seed);
  advanceOpening(campaign, 'lesson');
  advanceOpening(campaign, 'guard');
  makeChoice(campaign, 'essence', 'feed');
  campaign.months = 228;
  campaign.stones = 18;
  campaign.favor = 5;
  campaign.medicine = null;
  campaign.choice.market = 'work';
  expandBoard(campaign, 6);
  for (const id of ['bell', 'lamp', 'flag', 'thunder', 'incense']) addRelic(campaign, id);
  campaign.growth.sand = 6;
  for (const path of Object.keys(STUDIES)) campaign.growth.study[path] = { points: 4, branch: null };
  campaign.board = presetsFor(campaign).sword.board.slice();
  campaign.path = 'sword';
  chronicle(campaign, '三十五岁借来一套器囊，且试一段雁回游历。');
  return campaign;
}

export function newCampaign(seed = "reference") {
  return {
    version: 1, months: 0, cultivation: 8, stones: 3, favor: 0, medicine: null,
    foundation: false, timeline: [], choice: {}, done: {}, battleCount: {}, seen: {},
    path: 'sword', tending: null, mastery: { sword: 0, swarm: 0, stone: 0 }, nurture: { hive: 0, vine: 0, stone: 0 },
    progression: true, spiritSlot: null, inventory: { twig: 1 }, board: ['twig', null],
    rivalBond: 0, boatBond: 0, rivalSawBell: false, response: null, tactic: 'guard', lastResult: null,
    lateRun: false, conclusion: null, scouts: {}, growth: freshGrowth(String(seed)),
  };
}

export function age(campaign) {
  return 16 + Math.floor(campaign.months / 12);
}

export function addRelic(campaign, id) {
  const item = ITEMS[id];
  if (item.single) {
    campaign.inventory[id] = (campaign.inventory[id] || 0) + 1;
    return;
  }
  if (campaign.inventory[id]) {
    if (campaign.growth?.ready) {
      sand(campaign, 1);
      chronicle(campaign, '重得' + item.name + '，原器留存，来件换作一份铭砂。');
    }
    return;
  }
  campaign.inventory[id] = 1;
  if (campaign.growth?.ready && ['bell', 'tide', 'lamp', 'stone', 'incense', 'flag'].includes(id)) {
    const trait = inscribe(campaign, id, '初获鉴别', 'acquire');
    chronicle(campaign, '鉴得良品' + item.name + '「' + trait + '」。');
  }
}

function chronicle(campaign, text) {
  campaign.timeline.unshift({ age: age(campaign), month: campaign.months % 12, text });
  campaign.timeline.length = Math.min(campaign.timeline.length, 120);
}

function addYears(years, months) {
  return Math.round((years * 12 + months) * 1e8) / 12e8;
}

export function advanceTime(campaign, months, training = true) {
  if (!Number.isInteger(months) || months < 1) return [];
  const from = campaign.months;
  const oldAge = age(campaign);
  const oldNurture = campaign.nurture.hive;
  campaign.months = Math.min(campaign.journey?.beyond ? MAX_MONTHS : campaign.journey ? 3600 : 720, campaign.months + months);
  months = campaign.months - from;
  if (campaign.tending) campaign.nurture[campaign.tending] = addYears(campaign.nurture[campaign.tending], months);
  if (training) {
    campaign.cultivation = Math.min(120, campaign.cultivation + months / 3);
    campaign.mastery[campaign.path] = addYears(campaign.mastery[campaign.path] ?? 0, months);
  }
  const news = [];
  for (const event of MILESTONES.filter(entry => entry.year > oldAge && entry.year <= age(campaign))) news.push(event.year + '岁，' + event.name + '。');
  if (oldNurture < 30 && campaign.nurture.hive >= 30) news.push('蜂后温养满三十年，多育出一只灵蜂。');
  if (oldAge < 66 && age(campaign) >= 66) news.push(campaign.boatBond ? '阿芦已将掌舵交给后辈，给你留了同一只船。' : '阿芦已离开渡口，旧船留在芦苇荡。');
  for (const line of news) chronicle(campaign, line);
  if (training && months && growthAvailable(campaign) && campaign.growth?.ready) {
    const total = (campaign.growth.trained[campaign.path] ?? 0) + months;
    campaign.growth.trained[campaign.path] = total % 12;
    const study = teach(campaign, campaign.path, Math.floor(total / 12));
    if (study) news.unshift(study + '。');
    considerEncounter(campaign, 'retreat', from);
  }
  return news;
}

export function nextYear(campaign) {
  return MILESTONES.find(event => event.year > age(campaign))?.year || 76;
}

export function pendingChoice(campaign) {
  if (campaign.done.lesson && (!campaign.progression || campaign.done.guard) && !campaign.choice.essence) return 'essence';
  if (!campaign.choice.essence) return null;
  if (age(campaign) >= 26 && !campaign.choice.market) return 'market';
  if (age(campaign) >= 36 && !campaign.choice.kiln) return 'kiln';
  if (age(campaign) >= 56 && !campaign.choice.boat) return 'boat';
  return null;
}

export function makeChoice(campaign, event, option) {
  if (pendingChoice(campaign) !== event || !CHOICES[event].options.some(entry => entry.id === option)) return '这桩旧约已结算。';
  if (option === 'bid' && campaign.stones < 5) return '尚欠' + (5 - campaign.stones) + '石，可选择帮工或先筹钱。';
  campaign.choice[event] = option;
  switch (option) {
    case 'drink':
      campaign.cultivation += 12;
      campaign.lateRun = true;
      break;
    case 'feed':
      campaign.tending = 'hive';
      campaign.path = 'swarm';
      break;
    case 'gift':
      campaign.boatBond += 2;
      break;
    case 'bid':
      campaign.stones -= 5;
      addRelic(campaign, 'bell');
      break;
    case 'work':
      advanceTime(campaign, 24, false);
      campaign.favor += 2;
      addRelic(campaign, 'bell');
      break;
    case 'talisman':
      addRelic(campaign, 'thunder');
      break;
    case 'keep':
      addRelic(campaign, 'flag');
      campaign.stones += 3;
      campaign.rivalBond--;
      break;
    case 'share':
      addRelic(campaign, 'thunder');
      campaign.favor += 2;
      campaign.rivalBond++;
      campaign.scouts.crane = true;
      break;
    case 'retreat':
      advanceTime(campaign, 120);
      break;
    case 'repair':
      campaign.boatBond += 2;
      advanceTime(campaign, 24, false);
      advanceTime(campaign, 96);
      break;
  }
  chronicle(campaign, CHOICES[event].options.find(entry => entry.id === option).name + '。');
  if (event === 'kiln') expandBoard(campaign, 6);
  if (event === 'essence' && growthAvailable(campaign) && campaign.growth && !campaign.growth.ready) {
    campaign.growth.pending = 'first';
  }
  return '';
}

export function canBattle(campaign, id, practice = false) {
  if ((!Object.hasOwn(ARENAS, id) && id !== 'guard') || Object.hasOwn(TRIALS, id) || (campaign.conclusion && !campaign.journey)) return false;
  if (Object.hasOwn(RIFT_ARENAS, id)) return Boolean(riftTicket(campaign, id)) || (practice && Boolean(campaign.seen[id]));
  if (practice) return Boolean(campaign.seen[id]) || (Object.hasOwn(LATE_ARENAS, id) && canBattle(campaign, id));
  if (Object.hasOwn(LATE_ARENAS, id)) return journeyStep(campaign)?.arena === id ||
    (campaign.done.lantern && ['lantern', 'lanternTide', 'lanternMoon'].includes(id)) ||
    (campaign.done.lastFerry && ['lastFerry', 'finalTide', 'finalSky'].includes(id));
  if (id === 'guard') return campaign.progression && campaign.done.lesson && !campaign.done.guard;
  if (id === 'lesson') return !campaign.done.lesson;
  if (id === 'toad') return Boolean(campaign.choice.essence);
  if (id === 'kiln') return age(campaign) >= 26;
  if (id === 'crane') return age(campaign) >= 46 && (!campaign.progression || campaign.board.length >= 6);
  return campaign.foundation;
}

export function settleBattle(campaign, battle) {
  if (battle.practice || Object.hasOwn(TRIALS, battle.id) || battle.phase === 'playing' ||
      (campaign.progression && isOpening(battle.id))) return '';
  if (battle.settled) return '';
  const id = battle.id;
  if (LATE_ARENAS[id] && !canBattle(campaign, id)) return '';
  if (RIFT_ARENAS[id] && (!battle.riftTicket || battle.riftTicket !== riftTicket(campaign, id))) return '';
  battle.settled = true;
  campaign.seen[id] = true;
  campaign.battleCount[id] = (campaign.battleCount[id] || 0) + 1;
  for (const item of battle.you.spent) {
    campaign.inventory[item] = Math.max(0, (campaign.inventory[item] || 0) - 1);
    if (!campaign.inventory[item]) campaign.board = campaign.board.map(id => id === item ? null : id);
  }
  if (RIFT_ARENAS[id]) return settleRift(campaign, battle);
  if (id === 'lesson') {
    campaign.done.lesson = true;
    campaign.stones += 3;
    for (const item of ['hive', 'drum']) addRelic(campaign, item);
    chronicle(campaign, '渡口试手毕，阿芦把湿漉漉的蜂箱交给了你。');
    return '取得蜂房与花鼓，许照水留下三枚灵石。';
  }
  if (['rival', 'kiln'].includes(id) && battle.events.some(event => event.side === 'you' && event.item === 'bell' && event.type === 'cast')) campaign.rivalSawBell = true;
  if (id === 'crane' && battle.events.some(event => event.side === 'you' && event.item === 'bell' && event.type === 'cast')) campaign.rivalSawBell = true;
  if (battle.phase !== 'win') {
    advanceTime(campaign, 3, false);
    chronicle(campaign, ARENAS[id].name + '失利，调息一季。');
    return '调息一季。长线器物和修为仍在，此处可以换阵再来。';
  }
  creditSect(campaign, 'duel', id);
  if (['finalTide', 'finalSky'].includes(id)) recordFinal(campaign, battle);
  let study = '';
  if (battle.growth && !campaign.growth.won[id] && !campaign.done[id]) {
    const actions = battle.events.filter(event => event.side === 'you');
    const trained = {
      sword: actions.some(event => event.type === 'hit' && event.sword && event.target === 'body' && event.lost > 0),
      swarm: actions.some(event => event.type === 'hit' && ['bee', 'split'].includes(event.effect) && event.lost > 0),
      stone: actions.some(event => event.type === 'intercept') ||
        actions.some(event => event.type === 'hit' && event.item === 'flag' && event.lost > 0),
      talisman: actions.some(event => event.type === 'hit' && event.item === 'paper' && event.lost > 0),
      thunder: actions.some(event => event.type === 'hit' && ['bolt', 'pin'].includes(event.item) && event.lost > 0),
    };
    campaign.growth.won[id] = true;
    if (trained[battle.path]) {
      study = teach(campaign, battle.path, 2);
      if (study) chronicle(campaign, '实战参悟：' + study + '。');
    }
    if (!Object.hasOwn(LATE_ARENAS, id)) sand(campaign, 1);
  }
  if (!campaign.done[id]) {
    campaign.done[id] = true;
    if (Object.hasOwn(LATE_ARENAS, id)) return settleJourney(campaign, id, study);
    campaign.stones += { crane: 6, toad: 4, kiln: 6, rival: 8 }[id] || 0;
    campaign.favor += id === 'rival' ? 0 : 2;
    if (id === 'crane' && !campaign.medicine) campaign.medicine = '鹤妖谷亲采';
    if (id === 'kiln') addRelic(campaign, 'flag');
    if (id === 'rival') campaign.rivalBond++;
    const growth = ['toad', 'kiln'].includes(id) ? expandBoard(campaign, 6) : '';
    chronicle(campaign, ARENAS[id].name + '得胜。');
    return '入手：' + ARENAS[id].reward + '。' + (growth ? ' ' + growth + '。' : '') +
      (battle.growth ? ' 铭砂 +1。' : '') + (study ? ' ' + study + '。' : '');
  }
  campaign.stones += 1;
  return '复战得一枚灵石。';
}

export function buyRelic(campaign, id) {
  const good = GOODS.find(entry => entry.id === id);
  if (!good || (good.age && age(campaign) < good.age) || campaign.stones < good.price || (campaign.inventory[id] && !ITEMS[id].single)) return false;
  campaign.stones -= good.price;
  addRelic(campaign, id);
  return true;
}

export function travel(campaign, route) {
  if (!campaign.choice.essence || (campaign.conclusion && !campaign.journey) || !['river', 'hills', 'convoy'].includes(route)) return '';
  const from = campaign.months;
  if (route === 'convoy') {
    if (!campaign.lateRun) return '';
    campaign.lateRun = false;
    advanceTime(campaign, 12, false);
    campaign.stones += 5;
    addRelic(campaign, 'tide');
    chronicle(campaign, '用灵髓省下的时间赶上护送小会，得归潮剑。');
    considerEncounter(campaign, route, from);
    return '赶上护送小会，得五石与归潮剑。';
  }
  const river = route === 'river';
  const extra = river && campaign.choice.essence === 'gift' ? 2 : 0;
  advanceTime(campaign, river ? 3 : 6, false);
  campaign.stones += (river ? 2 : 4) + extra;
  campaign.favor += river ? 1 : 2;
  chronicle(campaign, river ? (extra ? '阿芦载你走旧水路，带回额外两石。' : '沿芦岸采药，稳稳回到渡口。') : '入山循废窑旧路，替陆蒲找齐材料。');
  considerEncounter(campaign, route, from);
  return river ? '得' + (2 + extra) + '石与一份贡献。' : '得四石与两份贡献。';
}

export function exchangeMedicine(campaign, debt = false) {
  if (campaign.medicine || age(campaign) < 46 || (!debt && campaign.favor < 4)) return false;
  if (debt) advanceTime(campaign, 24, false);
  else campaign.favor -= 4;
  campaign.medicine = debt ? '代丹师采药所得' : '宗门贡献兑换';
  chronicle(campaign, '陆蒲以备下的玉髓芝相助。');
  return true;
}

export function breakthrough(campaign) {
  if ((campaign.progression && campaign.board.length < 6) || campaign.foundation || campaign.cultivation < 84 || age(campaign) < 46 || !campaign.medicine) return false;
  campaign.foundation = true;
  campaign.response = 'recall';
  if (campaign.journey?.rank === 'recover') campaign.journey.rank = 'foundation';
  expandBoard(campaign, 8);
  chronicle(campaign, '服下以玉髓芝炼成的丹药，在洞府筑成道基。');
  return true;
}

export function conclude(campaign) {
  if (age(campaign) < 76 || campaign.conclusion) return null;
  const captain = campaign.boatBond >= 2 ? '阿芦的孙女阿汀已在渡口掌舵。阿芦托她记着你的归路。' : '芦荡里仍系着当年的旧船，船头空着。';
  const memory = ({
    feed: campaign.nurture.hive >= 30 ? '三只灵蜂循着箱盖的旧字迹飞向河心。' : '两只灵蜂还在守那方寸的旧箱。',
    drink: '那口灵髓早已化入经脉，最初省下的三年却仍留在这一生里。',
    gift: '十六岁递出去的那一瓶灵髓，最后换成了守在潮中的一只船。',
  })[campaign.choice.essence] || '';
  campaign.conclusion = {
    foundation: campaign.foundation,
    title: campaign.foundation ? '旧山门内' : '灯信过江',
    text: (campaign.foundation ? '六十年后，江水倒流。你踏过裸露的石阶，看见师父的人影在水印里晃了一晃。' : '六十年后，江水倒流。你将信封在箱底，托过江人追索师父的遗物。') + captain + memory,
    rival: campaign.done.rival ? '许照水按约把回信系在渡头。' : '你还记得许照水留在渡口的半卷地图。',
  };
  chronicle(campaign, '甲子潮起，' + campaign.conclusion.title + '。');
  return campaign.conclusion;
}

const STARTER_KITS = { talisman: ['paper', 'ink'], thunder: ['coil', 'bolt'] };
export function learnNewPath(campaign, path) {
  if (!growthAvailable(campaign) || campaign.growth.gift || !Object.hasOwn(STARTER_KITS, path)) return false;
  campaign.growth.gift = path;
  for (const id of STARTER_KITS[path]) if (!campaign.inventory[id]) addRelic(campaign, id);
  teach(campaign, path, 2);
  chronicle(campaign, '陆蒲赠你一套' + STUDIES[path].name + '试器与两点心得。');
  return true;
}

export const JOURNEY_ROUTES = {
  gold: {
    river: { name: '拓碑寻声', years: 24, items: ['paper', 'ink', 'cloak'], stones: 3, sand: 1,
      text: '阿汀的女儿在枯水季拓下一方沉碑。师父在水线之下刻了半篇丹诀。' },
    ridge: { name: '引雷照碑', years: 36, items: ['coil', 'bolt', 'pin'], stones: 7, sand: 2,
      text: '你接过许照水留给后辈的雷针。整整三十六年，雷沿断崖一点点显出师父的笔迹。' },
  },
  nascent: {
    river: { name: '沿旧河寻灯', years: 48, items: ['pin', 'moon'], stones: 3, sand: 1,
      text: '旧渡换了三回岸。阿汀的后人把祖船拆成渡灯，你循灯看见师父少时的倒影。' },
    ridge: { name: '守月潭听蝉', years: 60, items: ['cloak', 'jade'], stones: 7, sand: 2,
      text: '桥名被新城改过两回，山坳仍听得见空蝉。第六十年，月影终于从潭底立起来。' },
  },
};

export function restoreJourney(campaign) {
  const old = campaign.journey;
  if (!old || !campaign.conclusion) {
    delete campaign.journey;
    return campaign;
  }
  const rank = !campaign.foundation ? 'recover' : campaign.done.seamGate ? 'void' : campaign.done.weave ? 'spirit' :
    campaign.done.hollowSky ? 'nascent' : campaign.done.steles ? 'gold' : 'foundation';
  const power = restoreBattleRealm({ ...old, rank }, campaign.board);
  // The bonded relic can be moved off the board without discarding its tuning.
  const bond = RELICS.includes(old.bond) && !ITEMS[old.bond].single && campaign.inventory[old.bond] ? old.bond : null;
  campaign.journey = { rank, bond, mode: power?.mode ?? 'breath', echo: power?.echo ?? null,
    goldRoute: Object.hasOwn(JOURNEY_ROUTES.gold, old.goldRoute) ? old.goldRoute : null,
    nascentRoute: Object.hasOwn(JOURNEY_ROUTES.nascent, old.nascentRoute) ? old.nascentRoute : null,
    ...(old.beyond && campaign.done.lantern ? { beyond: true, spiritRoute: restoreRoad('spirit', old.spiritRoute), voidRoute: restoreRoad('void', old.voidRoute) } : {}),
    ...(REALM_RANKS.indexOf(rank) >= 2 ? { field: power?.field } : {}),
    ...(rank === 'void' ? { imprint: imprintSetting(old.imprint, campaign.board) } : {}) };
  return campaign;
}

export function continueJourney(campaign) {
  if (campaign.journey || !campaign.conclusion || age(campaign) < 76) return false;
  campaign.journey = { rank: campaign.foundation ? 'foundation' : 'recover', bond: null, mode: 'breath', echo: null,
    goldRoute: null, nascentRoute: null };
  chronicle(campaign, campaign.foundation ? '循师父刻在水印里的字，向沉碑峡续行。' :
    '阿汀截回了信，把灯递给你。仍可回洞府补齐道基，旧年谱留存。');
  return true;
}

export function journeyStep(campaign) {
  const journey = campaign.journey;
  if (!journey) return null;
  if (journey.rank === 'recover') return { title: '续灯筑基', place: '雁回洞府', style: 'gold',
    text: '阿汀带回了信。缺药可替陆蒲采药，缺修为可闭关；六格周天也可在守苗或废窑之约开启。' };
  if (!journey.goldRoute) return { route: 'gold', title: '沉碑下的半篇丹诀', place: '沉碑峡', style: 'gold',
    text: '阿汀在旧船桨上找到了师父的刻记。两条路都能拓全丹诀，所历年岁与带回的法器各异。' };
  if (!campaign.done.steles) return { arena: 'steles', title: '一粒金丹照寒峡', place: '沉碑峡', style: 'gold',
    text: '水伯以沉碑封住峡眼。破阵方能结丹。失利只需调息一季，可免费推演，或换阵再上。' };
  if (!campaign.done.pass) return { arena: 'pass', title: '在断云桥试丹', place: '断云桥', style: 'gold',
    text: '你能把金丹的一口气或护体寄进一件常驻法器。桥背山君愿借石桥，让你听见本命在第几息回应。' };
  if (!journey.nascentRoute) return { route: 'nascent', title: '月影过了几代人', place: '倒悬月潭', style: 'nascent',
    text: '桥下已是陌生城镇。沿渡灯找归路，或在月潭等空蝉，两条路都通向自己的倒影。' };
  if (!campaign.done.hollowSky) return { arena: 'hollowSky', title: '潭底有另一个自己', place: '倒悬月潭', style: 'nascent',
    text: '空蝉要你同时顾住抬头的人和水中的影。战胜它，便可为分身预留一息。' };
  if (!campaign.done.lantern) return { arena: 'lantern', title: '千盏灯船等一位乘客', place: '星芦归港', style: 'nascent',
    text: '灯主忘了雁回渡在哪里。让元婴分身帮你渡过这局，把第一把旧船桨送回渡口。' };
  if (journey.beyond) return beyondStep(campaign);
  return { title: '灯下归来', place: '星芦归港', style: 'nascent',
    text: '归港已过数代，桨柄上仍有十六岁刻下的那道痕。你把余下灯火留给后来人。此后可再问潮、再照月。' };
}

export function walkJourney(campaign, road) {
  const step = journeyStep(campaign);
  const route = JOURNEY_ROUTES[step?.route]?.[road];
  if (!route) return false;
  campaign.journey[step.route + 'Route'] = road;
  if (step.route === 'gold') {
    for (const item of ['twig', 'vine', 'mirror', 'stone', 'flag']) if (!campaign.inventory[item]) addRelic(campaign, item);
  }
  advanceTime(campaign, route.years * 12);
  for (const item of route.items) if (!campaign.inventory[item]) addRelic(campaign, item);
  campaign.stones += route.stones;
  sand(campaign, route.sand);
  chronicle(campaign, route.text);
  return true;
}

export function tuneJourney(campaign, setting, value) {
  const journey = campaign.journey;
  if (!REALM_RANKS.includes(journey?.rank)) return false;
  if (setting === 'bond' && (value === null || (campaign.board.includes(value) && !ITEMS[value].single))) journey.bond = value;
  else if (setting === 'mode' && ['ward', 'breath'].includes(value)) journey.mode = value;
  else if (setting === 'echo' && journey.rank !== 'gold' &&
    (value === null || (inBoard(value?.slot, campaign.board) && ['guard', 'strike'].includes(value.kind)))) journey.echo = value;
  else if (setting === 'field' && REALM_RANKS.indexOf(journey.rank) >= 2) journey.field = fieldSetting(value, campaign.board);
  else if (setting === 'imprint' && journey.rank === 'void') journey.imprint = imprintSetting(value, campaign.board);
  else return false;
  return true;
}

function settleJourney(campaign, id, study) {
  const journey = campaign.journey;
  if (id === 'steles') {
    journey.rank = 'gold';
    journey.bond = campaign.board.find(item => item && !ITEMS[item].single) ?? null;
    advanceTime(campaign, 24, false);
  }
  if (id === 'pass' && !campaign.inventory.jade) addRelic(campaign, 'jade');
  if (id === 'hollowSky') {
    journey.rank = 'nascent';
    journey.echo = { slot: 3, kind: 'guard' };
    advanceTime(campaign, 96, false);
  }
  if (id === 'weave') {
    journey.rank = 'spirit';
    journey.field = { kind: 'breath', slot: 1 };
    advanceTime(campaign, 144, false);
  }
  if (id === 'seamGate') {
    journey.rank = 'void';
    setDefaultImprint(campaign);
    advanceTime(campaign, 240, false);
  }
  if (id === 'lastFerry') advanceTime(campaign, 360, false);
  if (['finalTide', 'finalSky'].includes(id)) {
    campaign.stones += 8;
    sand(campaign, 2);
    chronicle(campaign, ARENAS[id].name + '首胜。');
    return ARENAS[id].reward + '。';
  }
  if (id === 'lantern') advanceTime(campaign, 240, false);
  campaign.stones += 6;
  sand(campaign, 1);
  const reward = ['lanternTide', 'lanternMoon'].includes(id) ? '归港复战首胜' : ARENAS[id].reward;
  chronicle(campaign, ARENAS[id].name + '得胜，' + reward + '。');
  return reward + ' · 6 灵石，1 铭砂。' + (study ? ' ' + study + '。' : '');
}

export function newJourneyTrial(rank, path) {
  const campaign = newGrowthWalk('journey-trial');
  campaign.months = rank === 'nascent' ? 1944 : 1032;
  campaign.foundation = true;
  campaign.inventory = Object.fromEntries(RELICS.map(id => [id, 1]));
  campaign.nurture.hive = 30;
  campaign.board = Array(8).fill(null);
  campaign.response = 'recall';
  campaign.growth.ready = true;
  campaign.growth.pending = null;
  campaign.journey = { rank, bond: null, mode: 'breath', echo: null };
  applyJourneyPreset(campaign, path, true);
  return campaign;
}

export function applyJourneyPreset(campaign, path, trial = false) {
  const preset = (trial ? journeyPresets(campaign) : JOURNEY_PRESETS)[path];
  if (!preset || boardError(preset.board, campaign)) return false;
  campaign.board = preset.board.slice();
  campaign.spiritSlot = preset.spirit;
  if (trial) {
    campaign.path = path;
    campaign.tactic = 'flank';
    campaign.growth.study[path] = { points: 8, branch: preset.branch };
    if (campaign.journey.rank === 'nascent') tuneJourney(campaign, 'echo', { slot: preset.slot, kind: preset.echo });
  }
  if (REALM_RANKS.includes(campaign.journey?.rank) && (trial || !preset.board.includes(campaign.journey.bond))) {
    tuneJourney(campaign, 'bond', preset.bond);
  }
  if (trial && campaign.journey.rank === 'void') setDefaultImprint(campaign);
  return true;
}


// The late chapters share the existing campaign, battle and replay lifecycle.
export const REALM_RANKS = ['gold', 'nascent', 'spirit', 'void'];
export const VOLUME_NAMES = {
  gold: '卷二 · 沉碑问丹', nascent: '卷三 · 月潭归灯', spirit: '卷四 · 苇天织神', void: '卷五 · 星外有渡',
};

Object.assign(JOURNEY_ROUTES, {
  spirit: {
    river: { name: '守堰接灯', years: 72, items: ['paper', 'ink', 'bell'], stones: 5, sand: 1,
      text: '旧船桨送回雁回渡，阿芦的后人请你教他们系渡灯。七十二年里，常来学灯的人在堰下刻了百姓的名字。' },
    ridge: { name: '越岭访织潮人', years: 96, items: ['coil', 'bolt', 'moon'], stones: 8, sand: 2,
      text: '堰顶石阶无数次被风吹断。第九十六年，织潮姑带你看见师父用第一根苇丝系住的洪水。' },
  },
  void: {
    river: { name: '送灯照断梯', years: 84, items: ['jade', 'cloak', 'pin'], stones: 5, sand: 1,
      text: '你把最后一盏渡灯送上悬梯。八十四年后，梯子尽头仍有人用旧年渡口的口音唤你。' },
    ridge: { name: '随星轨访无岸', years: 108, items: ['flag', 'stone', 'tide'], stones: 8, sand: 2,
      text: '星轨每三十六年向北转一次。第三转时，你在两颗星之间摸到了师父当年折去的半截剑鞘。' },
  },
});

const restoreRoad = (rank, id) => Object.hasOwn(JOURNEY_ROUTES[rank], id) ? id : null;

export function continueBeyond(campaign) {
  if (!campaign.journey || !campaign.done.lantern || campaign.journey.beyond) return false;
  campaign.journey.beyond = true;
  chronicle(campaign, '灯下归来的那一夜，堰上来信请你再渡一程。');
  return true;
}

function beyondStep(campaign) {
  const { journey, done } = campaign;
  if (!journey.spiritRoute) return { route: 'spirit', title: '堰上一封迟信', place: '万苇天堰', style: 'spirit',
    text: '许照水的族人来信，堰上潮纹与旧桨同源。可守堰教后辈系灯，也可越岭去寻织潮姑。' };
  if (!done.weave && !campaign.frontier?.marshSeal) return { rift: 'marsh', title: '先下九曲苇井', place: '九曲苇井', style: 'spirit',
    text: '携归一道苇井水纹即可叩化神关。过两段路，带着石料从水门折返，或下到井底挑战井蛟。' };
  if (!done.weave) return { arena: 'weave', title: '织潮见神', place: '万苇天堰', style: 'spirit',
    text: '以苇井水纹对上桨痕。织潮姑请你守住一方水面，破阵后能为三息布一座领域。' };
  if (!done.tideGate) return { arena: 'tideGate', title: '第一盏领域灯', place: '万苇天堰', style: 'spirit',
    text: '三息领域可补气，也可挡重浪。先推演，试把整个领域落在巡堰鳞君出手前。' };
  if (!journey.voidRoute) return { route: 'void', title: '星梯另一端', place: '悬空经台', style: 'void',
    text: '堰灯照见一段浮在空中的石梯。梯外的星轨和师父的半截剑鞘同时指向失落的渡口。' };
  if (!campaign.frontier?.starsSeal) return { rift: 'stars', title: '取回星鼋甲印', place: '悬星墟', style: 'void',
    text: '可先在星墟试路取宝。炼虚所需的甲印在六轴星鼋身上，须走到最后一段战胜它。' };
  if (!done.seamGate) return { arena: 'seamGate', title: '无岸裁虚', place: '悬空经台', style: 'void',
    text: '裁隙匠握着桥两端的影子。赢过他，便能把一件先出手的器物留影，在后息另耗灵气回响。' };
  if (!done.lastFerry) return { arena: 'lastFerry', title: '山外有渡', place: '悬空经台', style: 'void',
    text: '师父当年在星外留下一个会等人的影。摆好法器和虚位，让新灯照到许照水停桨的那一岸。' };
  return { title: '渡灯交给后来人', place: '悬空经台', style: 'void', complete: true,
    text: '你把灯册交给仍在渡口的人。水与星各留下了一道试约，可更换传承和周天阵，再比用息或余血。' };
}

function fieldSetting(value, board) {
  return ['breath', 'ward'].includes(value?.kind) && Number.isInteger(value.slot) && value.slot >= 0 &&
    value.slot <= board.length - 3 ? { kind: value.kind, slot: value.slot } : null;
}

export const IMPRINTS = {
  twig: ['strike', 23], vine: ['strike', 34], tide: ['strike', 34], moon: ['strike', 38],
  bolt: ['strike', 43], pin: ['strike', 25], flag: ['strike', 36], paper: ['strike', 32],
  mirror: ['ward', 35], cloak: ['ward', 41], jade: ['ward', 32], stone: ['ward', 42], hive: ['ward', 38],
};

function imprintSetting(value, board, equipped = false) {
  return Object.hasOwn(IMPRINTS, value?.item) && inBoard(value.slot, board) && value.slot > 0 &&
    (!equipped || board.includes(value.item)) ? { item: value.item, slot: value.slot } : null;
}

function setDefaultImprint(campaign) {
  const board = campaign.board;
  const slot = board.findIndex((item, index) => index < board.length - (ITEMS[item]?.span ?? 1) && IMPRINTS[item]?.[0] === 'strike');
  campaign.journey.imprint = slot === -1 ? null : { item: board[slot], slot: board.length - 1 };
}

function pulseWard(team, amount, slot) {
  team.pulseWard += amount;
  team.pulseSlot = slot;
}

function applyField(battle, slot) {
  const field = battle.realm?.field;
  if (!field || battle.turn < field.slot + 1 || battle.turn > field.slot + 3) return;
  const team = battle.you;
  if (battle.turn === field.slot + 1) {
    if (!team.qi) {
      log(battle, 'realm', 'you', '领域未开：起域要先付 1 气。', { power: 'field', slot, missed: true });
      return;
    }
    team.qi--;
    team.fieldOpen = true;
  }
  if (!team.fieldOpen) return;
  const ward = field.kind === 'ward';
  const amount = ward ? 14 : Math.min(1, 4 - team.qi);
  if (ward) pulseWard(team, amount, slot);
  else team.qi += amount;
  log(battle, 'realm', 'you', (ward ? '护域 · 本息护体 +' : '回灵域 · 回气 +') + amount +
    (battle.turn === field.slot + 1 ? '（起域先付 1 气）。' : '。'), { power: 'field', slot, amount, timing: field.kind });
}

function releaseImprint(battle, hits) {
  const imprint = battle.realm?.imprint;
  if (!imprint || battle.turn !== imprint.slot + 1) return;
  const team = battle.you;
  const { item, slot } = imprint;
  const label = '虚位·' + ITEMS[item].name;
  const data = { power: 'imprint', item, slot };
  if (!team.imprintReady || team.qi < 2) {
    log(battle, 'realm', 'you', label + (team.imprintReady ? '未响：正身和护主分身行气后，余气不足 2。' : '未响：本息以前没有成功留影。'),
      { ...data, missed: true });
    return;
  }
  team.qi -= 2;
  const [kind, amount] = IMPRINTS[item];
  if (kind === 'ward') pulseWard(team, amount, slot);
  else strike(battle, hits, 'you', { amount, item, slot, effect: 'imprint', direct: true });
  log(battle, 'realm', 'you', label + '耗 2 气回响，' + (kind === 'ward' ? '本息护体 +' : '直击 ') + amount + '。',
    { ...data, amount, timing: kind });
}

export const SECTS = {
  fen: { name: '拂苇坞', place: '拂苇水门', art: 'fen', artText: '祖师以一折苇叶渡人。坞中练的是接息、回灵和留退路。',
    artName: '苇息', power: '第二息吐纳后、出手前回 1 气，内门回 2 气。', survey: '进入苇井免 2 石入场费。' },
  ridge: { name: '负岫院', place: '负岫山门', art: 'ridge', artText: '门人以肩运碑过峡，常把最稳的一手留给第三息。',
    artName: '叠岫', power: '第三息出手前添 18 护体，内门添 26。护两息。', survey: '每次选择休整额外减 1 层险。' },
  star: { name: '照渊阁', place: '照渊观星台', art: 'star', artText: '阁中不留长明烛。门人只在阵眼最静的一息点一线星火。',
    artName: '引星', power: '第三息起，首个吐纳空位引星直击 20，内门直击 29，与正身齐结算。', survey: '每次选择宝物多获 2 石。' },
};

export const COMMISSIONS = {
  survey: { name: '记两段秘路', text: '走完至少两段，从水门携宝折返或战胜首领。', reward: 3 },
  duel: { name: '整顿渡路', text: '击败废窑石灵、许照水或一道秘境守关。推演不计。', reward: 3 },
  boss: { name: '解一处险眼', text: '实战击败任一秘境首领。可以复探已通秘境。', reward: 4 },
};

export const sectAvailable = campaign => Boolean(campaign.foundation && (!campaign.conclusion || campaign.journey));
const freshRecord = () => ({ earned: 0, marks: 0, knows: false, paid: {}, patrols: 0, exchanges: 0 });
const freshFrontier = () => ({ sect: null, houses: {}, commission: null, serial: 0, run: null,
  marshSeal: false, starsSeal: false, cleared: {}, best: {}, last: null });
const frontierOf = campaign => campaign.frontier ??= freshFrontier();
const activeHouse = campaign => campaign.frontier?.houses[campaign.frontier.sect];
export const sectRank = house => house?.earned >= 6 ? '内门' : house?.earned >= 3 ? '行走' : '记名';
export const activeLineage = campaign => activeHouse(campaign)?.knows && Object.hasOwn(SECTS, campaign.frontier.sect) ?
  { id: campaign.frontier.sect, deep: activeHouse(campaign).earned >= 6 } : null;

export function restoreLineage(value) {
  return Object.hasOwn(SECTS, value?.id) ? { id: value.id, deep: Boolean(value.deep) } : null;
}

export function joinSect(campaign, id) {
  if (!sectAvailable(campaign) || !Object.hasOwn(SECTS, id)) return false;
  const data = frontierOf(campaign);
  if (data.run || data.sect === id || (data.sect && campaign.stones < 4)) return false;
  if (data.sect) campaign.stones -= 4;
  data.sect = id;
  data.houses[id] ??= freshRecord();
  data.commission = null;
  chronicle(campaign, '拜入' + SECTS[id].name + '，旧门功册仍封存。');
  return true;
}

export function takeCommission(campaign, id) {
  const data = campaign.frontier;
  const house = activeHouse(campaign);
  if (!house || data.run || data.commission?.ready || data.commission?.id === id) return false;
  if (id === 'patrol' ? !patrolTarget(campaign) : !Object.hasOwn(COMMISSIONS, id) || house.paid[id]) return false;
  data.commission = { id, ready: false };
  return true;
}

export function patrolTarget(campaign) {
  const house = activeHouse(campaign);
  if (!house || house.earned < 6 || !campaign.done.tideGate) return null;
  return house.patrols % 2 ? 'stars' : 'marsh';
}

export function exchangeSectSand(campaign) {
  const house = activeHouse(campaign);
  if (!house?.knows || house.marks < 2 || campaign.frontier.run || campaign.growth.sand >= sandCap) return false;
  house.marks -= 2;
  house.exchanges++;
  sand(campaign, 1);
  return true;
}

function creditSect(campaign, kind, detail) {
  const commission = campaign.frontier?.commission;
  const qualifies = kind === 'duel' ? ['kiln', 'rival', 'marshGuard', 'starsGuard'].includes(detail) : detail;
  if (commission?.id === kind && qualifies) commission.ready = true;
}

export function claimCommission(campaign) {
  const data = campaign.frontier;
  const house = activeHouse(campaign);
  const id = data?.commission?.id;
  if (!house || !data.commission?.ready || data.run) return '';
  if (id === 'patrol' && patrolTarget(campaign)) {
    house.patrols++;
    house.marks += 2;
    data.commission = null;
    chronicle(campaign, SECTS[data.sect].name + '交托值守，门功 +2。');
    return '值守完成 · 门功 +2。';
  }
  if (!Object.hasOwn(COMMISSIONS, id) || house.paid[id]) return '';
  const { reward, name } = COMMISSIONS[id];
  house.paid[id] = true;
  house.marks += reward;
  house.earned += reward;
  data.commission = null;
  chronicle(campaign, SECTS[data.sect].name + '交托「' + name + '」，门功 +' + reward + '。');
  return '门功 +' + reward + '，现为' + sectRank(house) + '。';
}

export function learnLineage(campaign) {
  const house = activeHouse(campaign);
  if (!house || house.knows || house.marks < 3 || campaign.frontier.run) return false;
  house.marks -= 3;
  house.knows = true;
  chronicle(campaign, '习得' + SECTS[campaign.frontier.sect].artName + '，阵中传承自动生效。');
  return true;
}

function applyLineage(battle, slot) {
  const lineage = battle.lineage;
  if (!lineage) return;
  const turn = battle.turn;
  const { you } = battle;
  const data = { power: 'lineage', slot };
  if (lineage.id === 'fen' && turn === 2) {
    const amount = Math.min(lineage.deep ? 2 : 1, 4 - you.qi);
    you.qi += amount;
    log(battle, 'realm', 'you', '拂苇·苇息 回气 +' + amount + '。', { ...data, amount });
  }
  if (lineage.id === 'ridge' && turn === 3) {
    const amount = lineage.deep ? 26 : 18;
    addWard(battle, you, amount, slot);
    log(battle, 'realm', 'you', '负岫·叠岫 护体 +' + amount + '。', { ...data, amount });
  }
}

function releaseLineage(battle, hits, slot) {
  if (battle.lineage?.id !== 'star' || battle.turn < 3 || battle.you.starUsed || boardCells(battle.you.board)[slot]) return;
  battle.you.starUsed = true;
  const amount = battle.lineage.deep ? 29 : 20;
  strike(battle, hits, 'you', { amount, effect: 'lineage', slot, direct: true });
  log(battle, 'realm', 'you', '照渊·引星 直击 ' + amount + '。', { power: 'lineage', slot, amount });
}

export const RIFTS = {
  marsh: { name: '九曲苇井', entry: 2, guard: 'marshGuard', boss: 'marshLord', material: '苇井水纹',
    summary: '筑基可入 · 退潮可折返取水纹。深入后，第 4、8 格回气后会被水雾抽走 1 气。',
    unlock: '筑基后开放' },
  stars: { name: '悬星墟', entry: 3, guard: 'starsGuard', boss: 'starsLord', material: '星鼋甲印',
    summary: '化神过堰可入 · 星鼋持甲印。每周第 2、6 格星壳张开一息，危险越高护体越厚。',
    unlock: '化神后赢过留灯过堰' },
};

const riftKinds = {
  marsh: {
    loot: ['浮苇药舟', '铜栓沉篮', '桨缝旧钱'], duel: ['截水石闸', '行镜灰廊', '伏螺窄湾'],
    rest: ['背风苇亭', '空渡轻舟', '水门干阶'], omen: ['两面井灯', '眠蛟泥印', '苇根谶语'],
  },
  stars: {
    loot: ['流星齿轮', '尘封玉柙', '坠星墨匣'], duel: ['青索断梯', '隙轴碎廊', '倒垂字碑'],
    rest: ['无风石龛', '沉星苔榭', '断阶浮亭'], omen: ['前生星图', '回声铜简', '倒书星册'],
  },
};

export const entryFee = (campaign, id) => id === 'marsh' && campaign.frontier?.sect === 'fen' ? 0 : RIFTS[id].entry;
export function riftAvailable(campaign, id) {
  return sectAvailable(campaign) && (id === 'marsh' || id === 'stars' && campaign.done.tideGate);
}

function makeRiftOptions(run, depth) {
  const rift = RIFTS[run.kind];
  if (depth === 3) return [{ id: 'boss', rank: 'boss', title: ARENAS[rift.boss].name, arena: rift.boss }];
  const choice = depth === 1 ? ['rest', 'omen'] : ['loot', 'duel'];
  return choice.map(rank => {
    const roll = seedHash(run.seed + '/' + depth + '/' + rank);
    const names = riftKinds[run.kind][rank];
    const amount = rank === 'rest' ? 2 : rank === 'omen' ? 1 + roll % 2 : rank === 'loot' ? 1 + roll % 2 : 1;
    const stones = (rank === 'rest' ? 0 : rank === 'loot' ? 2 : 3) + (rank === 'rest' ? 0 : roll % 3);
    const first = seedHash(run.seed + '/0/' + rank) % names.length;
    const index = depth === 2 ? (first + 1 + roll % (names.length - 1)) % names.length : roll % names.length;
    return { id: rank, rank, title: names[index], amount, stones,
      ...(rank === 'duel' ? { arena: rift.guard } : {}) };
  });
}

export function riftOptions(campaign) {
  const run = campaign.frontier?.run;
  if (!run || run.pending) return [];
  return makeRiftOptions(run, run.trail.length);
}

export function riftVault(run) {
  const total = { risk: 0, stones: 0, sand: 0 };
  if (!run) return total;
  for (const [depth, id] of run.trail.entries()) {
    const node = makeRiftOptions(run, depth).find(entry => entry.id === id);
    if (!node || id === 'boss') break;
    total.risk = id === 'rest' ? Math.max(0, total.risk - node.amount - (run.sect === 'ridge' ? 1 : 0)) : total.risk + node.amount;
    total.stones += node.stones + (id === 'loot' && run.sect === 'star' ? 2 : 0);
    total.sand += Number(id === 'omen' || id === 'duel');
  }
  return total;
}

export function riftMap(run) {
  return Array.from({ length: 4 }, (_, depth) => makeRiftOptions(run, depth));
}

export function enterRift(campaign, id) {
  if (!riftAvailable(campaign, id) || campaign.frontier?.run || campaign.stones < entryFee(campaign, id)) return false;
  const data = frontierOf(campaign);
  campaign.stones -= entryFee(campaign, id);
  const serial = ++data.serial;
  const seed = seedHash(campaign.growth.seed + '/' + id + '/' + serial);
  data.run = { kind: id, serial, seed, sect: data.sect, trail: [], pending: null };
  data.last = null;
  advanceTime(campaign, id === 'marsh' ? 3 : 12, false);
  return true;
}

export function chooseRiftNode(campaign, id) {
  const node = riftOptions(campaign).find(entry => entry.id === id);
  if (!node) return false;
  const run = campaign.frontier.run;
  if (node.arena) run.pending = node.id;
  else {
    run.trail.push(node.id);
    advanceTime(campaign, run.kind === 'marsh' ? 3 : 12, false);
  }
  return true;
}

export function riftEncounter(campaign) {
  const run = campaign.frontier?.run;
  if (run?.pending === 'boss') return RIFTS[run.kind].boss;
  if (run?.pending === 'duel') return RIFTS[run.kind].guard;
  return null;
}

function riftTicket(campaign, id) {
  const run = campaign.frontier?.run;
  return run && riftEncounter(campaign) === id ? [run.kind, run.serial, run.seed, run.trail.length, run.pending].join('/') : null;
}

function riftTerrain(id, campaign) {
  const arena = RIFT_ARENAS[id];
  return arena ? [arena.style, riftTicket(campaign, id) ? riftVault(campaign.frontier.run).risk : 0] : [null, 0];
}

export function terrainText(kind, risk) {
  if (kind === 'marsh') return risk >= 2 ? '水雾 · 每周第四、八息吐纳后失 1 气。' : '水雾 · 险层低于 2，本局无抽气。';
  return '星壳 · 每周第二、六息额外护敌 ' + (9 + risk * 4) + ' 点，持续本息。';
}

function applyRiftWeather(battle, slots) {
  const { terrain, risk } = battle;
  if (terrain === 'marsh' && risk >= 2 && slots.foe % 4 === 3) {
    const amount = Math.min(1, battle.you.qi);
    battle.you.qi -= amount;
    log(battle, 'terrain', 'foe', '苇井水雾 · 己方失 ' + amount + ' 气。', { slot: slots.you, amount });
  }
  if (terrain === 'stars' && slots.foe % 4 === 1) {
    const amount = 9 + risk * 4;
    pulseWard(battle.foe, amount, slots.foe);
    log(battle, 'terrain', 'foe', '星墟星壳 · 敌阵本息护体 +' + amount + '。', { slot: slots.foe, amount });
  }
}

export function leaveRift(campaign) {
  return closeRift(campaign, false);
}

function closeRift(campaign, victory) {
  const data = campaign.frontier;
  const run = data?.run;
  if (!run) return '';
  const haul = riftVault(run);
  const first = victory && !data.cleared[run.kind];
  const willMark = run.kind === 'marsh' ? run.trail.length >= 2 && haul.stones > 0 : victory;
  const seal = run.kind + 'Seal';
  const material = willMark && !data[seal] ? '，取回' + RIFTS[run.kind].material : '';
  if (willMark) data[seal] = true;
  if (victory) data.cleared[run.kind] = true;
  const stones = haul.stones + (victory ? 5 : 0) + (first ? 5 : 0);
  const powder = haul.sand + (victory ? 1 : 0) + (first ? 2 : 0);
  campaign.stones += stones;
  sand(campaign, powder);
  creditSect(campaign, 'survey', run.trail.length >= 2 && stones > 0);
  creditSect(campaign, 'boss', victory);
  creditSect(campaign, 'patrol', run.kind === patrolTarget(campaign) &&
    (victory || run.trail.length >= 2 && run.trail.includes('duel') && haul.risk >= 2));
  data.run = null;
  const label = victory ? (first ? '首领首胜，携宝出境' : '首领再胜，携宝出境') : '沿来路折返';
  data.last = label + ' · ' + stones + ' 灵石，' + powder + ' 铭砂' + material + '。';
  chronicle(campaign, RIFTS[run.kind].name + '：' + data.last);
  return data.last;
}

function settleRift(campaign, battle) {
  const data = campaign.frontier;
  const run = data.run;
  if (battle.phase !== 'win') {
    data.run = null;
    advanceTime(campaign, 3, false);
    data.last = '秘境失利：未带出的宝囊散落。调息一季，可重新入境。';
    chronicle(campaign, data.last);
    return data.last;
  }
  advanceTime(campaign, run.kind === 'marsh' ? 3 : 12, false);
  if (run.pending === 'boss') return closeRift(campaign, true);
  creditSect(campaign, 'duel', battle.id);
  run.trail.push('duel');
  run.pending = null;
  return '守关已破 · 宝物已收入局内宝囊。';
}

export function restoreFrontier(campaign) {
  const old = campaign.frontier;
  if (!old || !sectAvailable(campaign)) { delete campaign.frontier; return; }
  const fresh = freshFrontier();
  for (const id of Object.keys(SECTS)) {
    const house = old.houses?.[id];
    if (!house) continue;
    const paid = Object.fromEntries(Object.keys(COMMISSIONS).filter(key => house.paid?.[key]).map(key => [key, true]));
    const earned = Object.keys(paid).reduce((sum, key) => sum + COMMISSIONS[key].reward, 0);
    const knows = earned >= 3 && Boolean(house.knows);
    const patrols = earned >= 6 ? bounded(house.patrols, 1000000) : 0;
    const balance = earned + patrols * 2 - (knows ? 3 : 0);
    const exchanges = knows ? bounded(house.exchanges, Math.floor(balance / 2)) : 0;
    fresh.houses[id] = { paid, earned, knows, patrols, exchanges, marks: balance - exchanges * 2 };
  }
  fresh.sect = Object.hasOwn(SECTS, old.sect) && fresh.houses[old.sect] ? old.sect : null;
  const commission = old.commission?.id;
  if (fresh.sect && (commission === 'patrol' ? fresh.houses[fresh.sect].earned >= 6 && campaign.done.tideGate :
    Object.hasOwn(COMMISSIONS, commission) && !fresh.houses[fresh.sect].paid[commission])) {
    fresh.commission = { id: commission, ready: Boolean(old.commission.ready) };
  }
  fresh.serial = bounded(old.serial, Number.MAX_SAFE_INTEGER);
  const run = old.run;
  if (riftAvailable(campaign, run?.kind) && run.serial === fresh.serial && Number.isInteger(run.seed) &&
      Array.isArray(run.trail) && run.trail.length <= 3 &&
      run.trail.every((id, depth) => makeRiftOptions(run, depth).some(node => node.id === id)) &&
      (run.pending === null || makeRiftOptions(run, run.trail.length).some(node => node.arena && node.id === run.pending))) {
    fresh.run = { kind: run.kind, serial: run.serial, seed: run.seed >>> 0,
      sect: Object.hasOwn(SECTS, run.sect) ? run.sect : null, trail: run.trail.slice(), pending: run.pending };
  }
  fresh.marshSeal = Boolean(old.marshSeal);
  fresh.starsSeal = Boolean(old.starsSeal);
  for (const id of Object.keys(RIFTS)) if (old.cleared?.[id]) fresh.cleared[id] = true;
  for (const id of ['finalTide', 'finalSky']) {
    if (old.best?.[id]) fresh.best[id] = { turn: bounded(old.best[id].turn, 24), hp: bounded(old.best[id].hp, 300) };
  }
  fresh.last = typeof old.last === 'string' ? old.last.slice(0, 160) : null;
  campaign.frontier = fresh;
}

function recordFinal(campaign, battle) {
  const best = frontierOf(campaign).best;
  const { turn, you, id } = battle;
  const previous = best[id];
  if (!previous || turn < previous.turn || (turn === previous.turn && you.hp > previous.hp)) best[id] = { turn, hp: you.hp };
}

export function newFrontierTrial(rank = 'void') {
  const trial = newJourneyTrial('nascent', 'thunder');
  trial.growth.seed = 'frontier-trial';
  trial.done.lantern = true;
  trial.done.weave = true;
  trial.done.tideGate = true;
  trial.done.seamGate = rank === 'void';
  trial.journey = { ...trial.journey, rank, beyond: true, field: { kind: 'breath', slot: 1 } };
  if (rank === 'void') setDefaultImprint(trial);
  return trial;
}

export function setup(ctx, players) {
  return { player: players[0], campaign: newCampaign(ctx?.random?.() ?? 'reference'), battle: null };
}

export function validateAction(state, playerId, action) {
  if (playerId !== state.player || !action || typeof action.type !== 'string') return false;
  if (state.battle?.phase === 'playing') return action.type === 'beat';
  const campaign = state.campaign;
  switch (action.type) {
    case 'battle': return canBattle(campaign, action.id, action.practice);
    case 'choice': return Object.hasOwn(CHOICES, action.event) && pendingChoice(campaign) === action.event;
    case 'encounter': return encounterNow(campaign)?.id === action.id;
    case 'refine': return Boolean(previewRefine(campaign, action.id, action.replace)?.affordable);
    case 'study': return growthAvailable(campaign) && Object.hasOwn(STUDIES, action.path);
    case 'advance': return Boolean(campaign.choice.essence) && Number.isInteger(action.months) && action.months > 0 && action.months <= 120;
    case 'preset': return Object.hasOwn(presetsFor(campaign), action.id);
    case 'attune': return canAttune(campaign) && (action.slot === null || inBoard(action.slot, campaign.board));
    case 'opening-next': return campaign.progression && isOpening(state.battle?.id) && !state.battle.practice && state.battle.phase !== 'playing';
    case 'arrange': return (inBoard(action.source, campaign.board) || RELICS.includes(action.source)) && (action.target === null || inBoard(action.target, campaign.board));
    case 'buy': return GOODS.some(good => good.id === action.id);
    case 'travel': return ['river', 'hills', 'convoy'].includes(action.id);
    case 'exchange':
    case 'foundation':
    case 'conclude':
    case 'restart': return true;
    case 'continue-journey': return Boolean(campaign.conclusion && !campaign.journey);
    case 'journey-road': return Boolean(JOURNEY_ROUTES[journeyStep(campaign)?.route]?.[action.id]);
    case 'journey-tune': return REALM_RANKS.includes(campaign.journey?.rank);
    case 'beyond': return Boolean(campaign.done.lantern && campaign.journey && !campaign.journey.beyond);
    case 'join-sect': return sectAvailable(campaign) && Object.hasOwn(SECTS, action.id);
    case 'commission': return sectAvailable(campaign) && (action.id === 'patrol' || Object.hasOwn(COMMISSIONS, action.id));
    case 'claim-sect':
    case 'learn-lineage':
    case 'sect-exchange': return sectAvailable(campaign);
    case 'rift-start': return riftAvailable(campaign, action.id);
    case 'rift-select': return Boolean(riftOptions(campaign).some(node => node.id === action.id));
    case 'rift-leave': return Boolean(campaign.frontier?.run);
    case 'learn-path': return growthAvailable(campaign) && Object.hasOwn(STARTER_KITS, action.id);
    default: return false;
  }
}

export function applyAction(state, playerId, action) {
  const campaign = state.campaign;
  switch (action.type) {
    case 'battle':
      state.battle = startBattle(action.id, campaign, Boolean(action.practice));
      break;
    case 'beat':
      stepBattle(state.battle);
      if (state.battle.phase !== 'playing') campaign.lastResult = settleBattle(campaign, state.battle);
      break;
    case 'choice': makeChoice(campaign, action.event, action.option); break;
    case 'encounter': resolveEncounter(campaign, action.id, action.option); break;
    case 'refine': refineRelic(campaign, action.id, action.replace); break;
    case 'study': selectStudy(campaign, action.path, action.branch); break;
    case 'advance': advanceTime(campaign, action.months); break;
    case 'preset': {
      const preset = presetsFor(campaign)[action.id];
      if (action.id.startsWith('late-')) applyJourneyPreset(campaign, action.id.slice(5));
      else if (preset && !boardError(preset.board, campaign)) campaign.board = preset.board.slice();
      break;
    }
    case 'opening-next': advanceOpening(campaign, state.battle.id); break;
    case 'attune': attune(campaign, action.slot); break;
    case 'arrange': {
      const result = arrange(campaign, action.source, action.target);
      if (result.board) campaign.board = result.board;
      break;
    }
    case 'buy': buyRelic(campaign, action.id); break;
    case 'travel': travel(campaign, action.id); break;
    case 'exchange': exchangeMedicine(campaign, action.debt); break;
    case 'foundation': breakthrough(campaign); break;
    case 'conclude': conclude(campaign); break;
    case 'continue-journey': continueJourney(campaign); break;
    case 'journey-road': walkJourney(campaign, action.id); break;
    case 'beyond': continueBeyond(campaign); break;
    case 'join-sect': joinSect(campaign, action.id); break;
    case 'commission': takeCommission(campaign, action.id); break;
    case 'claim-sect': claimCommission(campaign); break;
    case 'learn-lineage': learnLineage(campaign); break;
    case 'sect-exchange': exchangeSectSand(campaign); break;
    case 'rift-start': enterRift(campaign, action.id); break;
    case 'rift-select': chooseRiftNode(campaign, action.id); break;
    case 'rift-leave': leaveRift(campaign); break;
    case 'journey-tune': tuneJourney(campaign, action.setting, action.value); break;
    case 'learn-path': learnNewPath(campaign, action.id); break;
    case 'restart': return { ...setup(null, [state.player]), campaign: newCampaign(seedHash(campaign.growth.seed + '/restart')) };
  }
  return state;
}

export function isGameOver(state) {
  const campaign = state.campaign;
  const over = campaign.journey?.beyond ? Boolean(campaign.done.lastFerry) : campaign.journey ? Boolean(campaign.done.lantern) : Boolean(campaign.conclusion);
  return { over, winners: over && campaign.foundation ? [state.player] : [] };
}

export function viewFor(state) {
  return {
    phase: state.campaign.conclusion && !state.campaign.journey ? 'ending' : state.battle?.phase || 'ready',
    realm: state.campaign.journey?.rank ?? null,
    age: age(state.campaign), cultivation: Math.floor(state.campaign.cultivation), foundation: state.campaign.foundation,
    medicine: state.campaign.medicine, choice: state.campaign.choice, victories: state.campaign.done,
    battle: state.battle && { id: state.battle.id, turn: state.battle.turn, result: state.battle.phase, enemyHp: state.battle.foe.hp },
  };
}

export function referenceRoute() {
  const route = [{ type: 'battle', id: 'lesson' }, ...Array.from({ length: 8 }, () => ({ type: 'beat' })),
    { type: 'opening-next' }, { type: 'preset', id: 'guard' }, { type: 'battle', id: 'guard' },
    ...Array.from({ length: 6 }, () => ({ type: 'beat' })), { type: 'opening-next' },
    { type: 'choice', event: 'essence', option: 'feed' },
    { type: 'advance', months: 120 }, { type: 'choice', event: 'market', option: 'bid' },
    { type: 'advance', months: 120 }, { type: 'choice', event: 'kiln', option: 'share' }, { type: 'advance', months: 120 },
    { type: 'preset', id: 'swarm' }, { type: 'arrange', source: 'bell', target: 5 }, { type: 'battle', id: 'crane' }, ...Array.from({ length: 8 }, () => ({ type: 'beat' })),
    { type: 'arrange', source: 5, target: 2 },
    { type: 'attune', slot: 3 }, { type: 'arrange', source: 'thunder', target: 5 }, { type: 'battle', id: 'crane' }, ...Array.from({ length: 8 }, () => ({ type: 'beat' })),
    { type: 'foundation' }, { type: 'buy', id: 'tide' }, { type: 'preset', id: 'sword' }, { type:'arrange', source:'mirror', target:5 },
    { type: 'battle', id: 'rival' }, ...Array.from({ length: 32 }, () => ({ type: 'beat' })),
    { type: 'advance', months: 120 }, { type: 'choice', event: 'boat', option: 'repair' },
    { type: 'advance', months: 120 }, { type: 'conclude' },
  ];
  return route.map((action, index) => ({ fromTick: index + 1, toTick: index + 1, action }));
}

export function runSelfTests() {
  const report = {};
  function check(name, actual, expected) {
    const received = JSON.stringify(actual);
    const wanted = JSON.stringify(expected);
    report[name] = { pass: received === wanted, detail: 'Expected ' + wanted + ', received ' + received + '.' };
  }
  const base = newCampaign();
  delete base.progression;
  base.inventory = Object.fromEntries(RELICS.map(id => [id, 1]));
  base.board = PRESETS.swarm.board.slice();
  base.nurture.hive = 30;
  const late = runBattle('crane', base);
  check('late bell loses at end of beat eight', [late.phase, late.turn, late.foe.hp, late.events.find(event => event.type === 'gale').count], ['loss', 8, 45, 3]);
  const early = clone(base);
  early.board = arrange(early, 4, 2).board;
  let battle = runBattle('crane', early);
  check('early bell saves all bees and wins on seven', [battle.phase, battle.turn, battle.events.find(event => event.type === 'gale').count, battle.events.filter(event => event.type === 'return').map(event => event.turn)], ['win', 7, 0, [5, 5, 5]]);
  check('same input gives exactly the same events', JSON.stringify(battle) === JSON.stringify(runBattle('crane', early)), true);
  const replay = replayBattle(battle);
  while (replay.phase === 'playing') stepBattle(replay);
  check('replay starts from the original formation and repeats its events', JSON.stringify(replay.events) === JSON.stringify(battle.events), true);
  early.nurture.hive = 0;
  battle = runBattle('crane', early);
  check('young hive deals seventy without a seal', [battle.phase, battle.foe.hp], ['loss', 20]);
  early.board[6] = 'thunder';
  battle = runBattle('crane', early);
  check('two bees and lightning win', [battle.phase, battle.turn], ['win', 7]);
  early.board = PRESETS.sword.board.slice();
  battle = runBattle('crane', early);
  check('two swords and lightning win', [battle.phase, battle.turn], ['win', 7]);
  early.board = PRESETS.stone.board.slice();
  battle = runBattle('toad', early);
  check('stone protects the seedlings', [battle.phase, battle.crop > 0, battle.events.some(event => event.type === 'intercept')], ['win', true, true]);
  const unarmed = clone(early);
  unarmed.board = Array(8).fill(null);
  battle = runBattle('toad', unarmed);
  check('empty formation loses the seedlings', [battle.phase, battle.reason, battle.turn], ['loss', 'crop', 6]);
  unarmed.board[7] = 'stone';
  check('large relic wraps to the first slot', boardCells(unarmed.board)[0], { id: 'stone', start: 7, follow: true });
  const wrapped = startBattle('kiln', unarmed);
  for (let i = 0; i < 9; i++) stepBattle(wrapped);
  check('a wrapped large relic charges before its first cast', wrapped.events.filter(event => event.side === 'you' && event.type === 'cast').map(event => event.turn), [9]);
  const bright = clone(base);
  bright.board = ['mirror', 'vine', null, null, 'thunder', 'tide', null, null];
  battle = runBattle('crane', bright);
  check('insufficient qi does not postpone the sword', [battle.events.some(event => event.type === 'dry' && event.turn === 2), battle.events.some(event => event.type === 'mark' && event.turn === 6)], [true, true]);
  const campaign = newCampaign();
  advanceOpening(campaign, 'lesson');
  advanceOpening(campaign, 'guard');
  makeChoice(campaign, 'essence', 'feed');
  advanceTime(campaign, 120);
  makeChoice(campaign, 'market', 'talisman');
  advanceTime(campaign, 120);
  makeChoice(campaign, 'kiln', 'share');
  advanceTime(campaign, 120);
  campaign.stones = campaign.favor = 0;
  check('thirty years of feeding change the swarm', [age(campaign), campaign.nurture.hive, startBattle('crane', campaign).swarmSize], [46, 30, 3]);
  check('there is a medicine fallback with zero funds', [exchangeMedicine(campaign, true), breakthrough(campaign), campaign.foundation], [true, true, true]);
  const opener = newCampaign();
  const lesson = runBattle('lesson', opener);
  check('two-beat opening repeats a sword and a breath', [lesson.phase, lesson.you.board.length,
    lesson.events.filter(event => event.side === 'you' && event.type === 'cast').map(event => event.turn)], ['win', 2, [1, 3]]);
  advanceOpening(opener, 'lesson');
  opener.board = presetsFor(opener).guard.board;
  const guard = runBattle('guard', opener);
  check('third slot teaches the mirror at the bamboo strike', [guard.you.board.length,
    guard.events.some(event => event.type === 'block' && event.turn === 3)], [3, true]);
  advanceOpening(opener, 'guard');
  makeChoice(opener, 'essence', 'drink');
  const quench = encounterNow(restoreGrowth(clone(opener)));
  resolveEncounter(opener, 'first', 'blade');
  opener.board = presetsFor(opener).sword.board;
  const etched = startBattle('toad', opener);
  while (etched.phase === 'playing') stepBattle(etched);
  settleBattle(opener, etched);
  const review = replayBattle(etched);
  while (review.phase === 'playing') stepBattle(review);
  check('encounter engraving, first victory insight and playback use a single rule path', [
    quench.id, etched.rules, growthRecap(etched).find(event => event.key === 'vine/still')?.amount,
    pathStudy(opener, 'sword').points, JSON.stringify(etched.events) === JSON.stringify(review.events),
  ], ['first', 5, 7, 4, true]);
  let simulation = setup(null, ['player-1']);
  for (const step of referenceRoute()) {
    if (validateAction(simulation, 'player-1', step.action)) simulation = applyAction(simulation, 'player-1', step.action);
  }
  check('full reference route wins crane and rematch before the ending', [simulation.campaign.done.crane, simulation.campaign.done.rival, simulation.campaign.foundation, age(simulation.campaign), simulation.campaign.conclusion?.title], [true, true, true, 76, '旧山门内']);
  const journey = simulation.campaign;
  continueJourney(journey);
  walkJourney(journey, 'river');
  applyJourneyPreset(journey, 'swarm');
  journey.tactic = 'flank';
  for (const arena of ['steles', 'pass', 'hollowSky', 'lantern']) {
    if (arena === 'hollowSky') walkJourney(journey, 'river');
    const duel = startBattle(arena, journey);
    while (duel.phase === 'playing') stepBattle(duel);
    settleBattle(journey, duel);
  }
  check('the archived ending continues to a playable Nascent epilogue', [
    journey.journey.rank, journey.conclusion.title, journey.done.lantern, canBattle(journey, 'lanternMoon'),
  ], ['nascent', '旧山门内', true, true]);
  const demoWins = ['gold', 'nascent'].flatMap(rank => Object.keys(JOURNEY_PRESETS).map(path =>
    runBattle(rank === 'gold' ? 'pass' : 'lantern', newJourneyTrial(rank, path)).phase));
  check('all five schools have a working preset for each advanced demo', demoWins, Array(10).fill('win'));
  const frontier = newFrontierTrial();
  const voidBattle = runBattle('lastFerry', frontier);
  const voidReplay = replayBattle(voidBattle);
  while (voidReplay.phase === 'playing') stepBattle(voidReplay);
  check('void echoes re-simulate from the starting record', voidReplay.events, voidBattle.events);
  enterRift(frontier, 'marsh');
  chooseRiftNode(frontier, 'loot');
  const frontierReloaded = clone(frontier);
  restoreFrontier(frontierReloaded);
  check('a new expedition retains its route and rolls through serialization',
    [riftOptions(frontierReloaded), frontierReloaded.frontier.run.trail], [riftOptions(frontier), ['loot']]);
  return report;
}
