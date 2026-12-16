// The browser and OpenGame's deterministic runner share this rule module.
export const meta = { minPlayers: 1, maxPlayers: 1, tickRate: 1 };
export const CURRENT_BATTLE_RULES = 11;
export const MAX_MONTHS = 24000;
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
  venom: { name: '青瘴壶', kind: 'poison', cost: 1, text: '为敌方本体添 2 层毒，上限 4。染毒后续 6 息，每层每息失 3 血。' },
  thorn: { name: '蚀锋钗', kind: 'poison', cost: 1, text: '飞针直取本体，伤 15。引路香标记另加 6 伤；真正伤到染毒本体再添 2 层。' },
  fuse: { name: '绛雾引', kind: 'poison', cost: 2, text: '耗掉敌人全部毒层与倒数，每层立刻打 14 伤，可被护体挡下。' },
  cleanse: { name: '洗露盏', kind: 'guard', cost: 1, text: '先于攻击清掉己方毒层、余息与发作倒数，当息护体 8。之后仍可再中毒。' },
  brace: { name: '回澜盾', kind: 'guard', cost: 1, text: '本息护体 18。首个直接重击实挡至少 14，且双方都活着，回震实挡量的两倍，最多 32。' },
  ember: { name: '卷焰灯', mark: '焰', kind: 'poison', cost: 2, text: '直击 17，受引路香标记时 +7。伤及本体便熔掉霜壳；至少两层毒时取两层，撤去满毒倒数，留下随后三息各 9 伤的火毒。洗露能洗毒，寒针能灭火毒。' },
  frost: { name: '凝霜针', mark: '霜', kind: 'thunder', cost: 1, text: '直击 8，伤及本体便封住下一息能出手的攻招。随后两息剑可碎冰加 12 点普通伤，雷可破壳添一道雷纹。中霜后四息内免疫，火毒在身时先灭火。' },
  hollow: { name: '空蝉啸', cost: 2, text: '先蓄势，越过前排造成 34 点伤害。' },
};
export const POISON_RELICS = ['venom', 'thorn', 'fuse', 'cleanse', 'brace'];
export const ELEMENT_RELICS = ['ember', 'frost'];
export const ELEMENT_EVENTS = ['burnMark', 'burnTick', 'burnGone', 'frostMark', 'frostStop', 'frostThaw', 'frostResist', 'frostBreak'];
const FREEZABLE = new Set(['twig', 'vine', 'tide', 'moon', 'thunder', 'pin', 'bolt', 'flag', 'thorn', 'fuse', 'ember', 'frost',
  'reeds', 'gale', 'cut', 'gust', 'needle', 'surge', 'rift', 'seam', 'flood', 'hollow', 'drum']);
export const NEW_RELICS = ['paper', 'ink', 'coil', 'bolt', 'cloak', 'pin', 'moon', 'jade'];
export const RELICS = [...Object.keys(ITEMS).slice(0, 12), 'twig', ...NEW_RELICS, ...POISON_RELICS, ...ELEMENT_RELICS];
export const PATHS = { sword: '听潮剑诀', swarm: '养蜂经', stone: '叠山阵法', talisman: '悬河符谱', thunder: '听雷篇', poison: '青瘴经' };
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

export const TRIBULATIONS = ['cloudBolt', 'hollowWind', 'oldFlame'];
export const ASCENT_ROADS = {
  lamp: { name: '引灯入云', arena: 'carryLamp', trial: 'immortalLamp',
    text: '护住渡灯至第八息。灯火牵住旧乡，也能在仙界替你护身。' },
  blade: { name: '踏罅开门', arena: 'openGate', trial: 'immortalBlade',
    text: '在天门开缝时攻破门枢。破门之势可带去仙界。' },
};
export const HERITAGES = {
  oar: { name: '许照水的桨痕', text: '飞升路与仙界战第二息回 1 气。' },
  seed: { name: '阿芦的苇灯种', text: '飞升路与仙界战第六息获 26 本息护体。' },
};
export const TRIBULATION_AIDS = {
  breath: { name: '纳息', text: '下一劫以 4 气起手。' },
  ward: { name: '温灯', text: '下一劫首次险息得 26 本息护体。' },
  lineage: { name: '借宗门印', text: '取已学宗门的印，下一劫首次险息回 1 气并得 30 本息护体。' },
  rift: { name: '借秘境水星印', text: '取井蛟或星鼋留下的印，下一劫前两次险息各有 16 本息护体。' },
};

const skyArena = (name, foe, place, hp, style, board, danger, notes) =>
  highArena(name, foe, place, hp, board, danger, notes, '', style);

export const SKY_ARENAS = {
  joinSelf: skyArena('双影同舟', '断楫守者', '双影松津', 215, 'union',
    [null, 'mirror', null, 'seam', null, 'flood', null, 'hollow'], [4, 6, 8],
    ['第四息照隙直击，第六息水压可拦，第八息蝉啸直击。', '此为合体关。用已经掌握的虚位错开护镜，或先稳住阵脚。']),
  joinedCrossing: skyArena('一舟两岸', '守潮槎灵', '双影松津', 232, 'union',
    [null, null, 'flood', null, 'seam', null, null, 'seam'], [3, 5, 8],
    ['第三息水压可拦，第五、八息照隙直击。', '把合体排在护器或攻器真正出手的同一息，再看是否剩 1 气。']),
  grandVow: skyArena('万灯证道', '听誓灯官', '九垒灯原', 252, 'grand',
    ['mirror', null, 'seam', null, 'hollow', null, 'flood', null], [3, 5, 7],
    ['第一息立镜，第三、五息直击，第七息水压可拦。', '让合体顺着成功发动的法器落势。此关胜后可积攒道力。']),
  vowWatch: skyArena('灯原候雨', '引雨石鸦', '九垒灯原', 261, 'grand',
    [null, 'mirror', null, 'seam', null, 'hollow', null, 'flood'], [4, 6, 8],
    ['第四、六息直击，第八息水压可拦。', '空位吐纳或法器发动都能积道力。安排在第六息镇劫或开锋，再用预演确认。']),
  cloudBolt: { ...skyArena('一劫 · 天雷', '压江雷云', '雷过九垒', 280, 'boltSky',
    [null, null, null, null, null, null, null, null], [3, 7],
    ['守过八息，第三、七息各落 66 直击。每一道须挡住至少 24 点，哪怕存活也要完成两次。', '护身镜可护两息。护域、合体和镇劫均可叠加。']),
    objective: 'lightning', max: 8 },
  hollowWind: { ...skyArena('二劫 · 偃息风', '截流风核', '逆风石峡', 187, 'windSky',
    [null, 'mirror', null, 'seam', null, null, null, 'cut'], [2, 5, 7],
    ['十六息内击碎风核。每周第二、五、七格，吐纳后抽至多 2 气，再结算天地之力与法器。', '利用聚灵印、回灵域或本命回气；把重器挪出风口。']),
    objective: 'wind', max: 16 },
  oldFlame: { ...skyArena('三劫 · 迷途灯', '无面旧客', '心河灯岸', 276, 'heartSky',
    [null, 'cut', null, null, 'seam', null, null, null], [3, 6, 8],
    ['守灯至第八息。第三、六、八息各耗灯 1 芯；若当时还留有至少 15 护体则免耗。灯有 2 芯，心魔会先打薄护体。', '前排挡住第二息断水，护体留给险息。攻击心魔能压低威胁，但不能提前结束守灯。']),
    objective: 'heart', max: 8 },
  carryLamp: { ...skyArena('引灯入云', '卷灯潮', '天门云渡', 288, 'heavenGate',
    [null, null, 'cut', null, null, 'hollow', null, null], [2, 5, 8],
    ['守灯至第八息。第二、五、八息袭灯，结算伤害后须留至少 20 护体，方免耗 1 芯。灯有 2 芯。', '同时应对第三息断水与第六息蝉啸。早亮镜或给末息留道力。']),
    objective: 'lamp', max: 8 },
  openGate: { ...skyArena('踏罅开门', '天门枢', '天门云渡', 190, 'heavenGate',
    [null, null, 'seam', null, null, 'flood', null, 'hollow'], [3, 6, 8],
    ['十六息内破门枢。每周第三、六、八格门缝开启，全伤打入，其余格伤害仅三分之一。', '把开锋、雷锥、虚位或符雨压在门缝打开之时。']),
    objective: 'gate', max: 16 },
  immortalLamp: skyArena('仙界试炼 · 归照', '问路云鹿', '上清苇洲', 248, 'upperSky',
    [null, 'cut', null, null, 'seam', null, null, 'hollow'], [2, 5, 8],
    ['引灯入云带来回照：第五息多 26 本息护体。所选人间传承照常生效。', '此战可复战，年谱会留最快胜局与同用息最高气血。']),
  immortalBlade: skyArena('仙界试炼 · 开霁', '衔云石鸢', '上清苇洲', 260, 'upperSky',
    ['mirror', null, 'seam', null, null, 'flood', null, 'hollow'], [3, 6, 8],
    ['踏罅开门带来开霁：第六息对本体直击 34。所选人间传承照常生效。', '此战可复战，年谱会留最快胜局与同用息最高气血。']),
};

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
  ...SKY_ARENAS,
  treasureDuel: { name:'白芦试宝', foe:'守匣纸傀', place:'雁回渡', hp:96, max:12, danger:[3, 6],
    board:[null, null, 'cut', null, null, 'cut'], notes:['第三、六息落纸刀，可把护身镜提前。剑穗和白狐要在吐纳后接剑。'], reward:'试阵不耗资源' },
  shoalRelay: { name:'粥棚接灯', foe:'守灶纸傀', place:'雁回渡', hp:100, max:12, danger:[6, 8],
    board:[null, null, null, null, null, 'cut', null, 'cut'], notes:['先让青瘴壶染毒，再用卷焰灯点燃。趁火未灭用凝霜针，让螺灯接毒。', '读盘上余气。寒针耗 1 气，把太密的法器挪开。'], reward:'主动接毒即可续话，击倒纸傀是额外挑战' },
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

const schoolDuel = (name, foe, hp, board, danger, notes) => ({
  name, foe, hp, board, danger, notes, max: 18, place: '洗药汀', ordinary: true,
  reward: '首胜得 5 灵石 · 毒修参悟',
});
export const POISON_ARENAS = {
  moss: schoolDuel('苔关借力', '苔衣石客', 115, ['venom', null, 'flood', 'seam', null, null], [1, 4],
    ['每周第 1 格施毒，第 3 格重压 46，第 4 格直击 46。空吐纳后才有气重复重击。', '适合守毒、洗露和盾反。护身镜可顶住其中一击，石傀接重压，回澜盾要压在直击当息。']),
  reedWash: schoolDuel('洗药问脉', '白苇药师', 78, [null, null, 'cut', 'cleanse', null, 'hollow'], [3, 6],
    ['每周第 4 格先洗毒再结算攻势，同时得 8 护体。第 3 格断水可拦，第 6 格蝉啸直击。', '适合试剑、蜂、傀、符、雷。毒修可在第 3 格引爆，或等洗露过后再上毒。']),
};
export const SCHOOL_DUELS = {
  schoolMoss: { ...POISON_ARENAS.moss, reward: '试招不写年谱',
    notes: ['第 1 格施毒，第 3 格重压 46，第 4 格直击 50。空吐纳后才有气重复重击。', POISON_ARENAS.moss.notes[1]] },
  schoolWash: { ...POISON_ARENAS.reedWash, reward: '试招不写年谱' },
};
Object.assign(ARENAS, POISON_ARENAS, SCHOOL_DUELS);

export const ELEMENT_DUELS = {
  schoolEmber: schoolDuel('烟汀试火', '拭露客', 77, [null, null, 'cleanse', 'twig', 'flood', null], [3, 5],
    ['第 3 格先洗毒并护体 8，第 4 格青竹剑直击 24，第 5 格重压 46。', '青瘴壶第 1 格，卷焰灯第 2 格，在洗露前点燃。把灯挪到第 3 格，可见洗露先清毒、护体再挡火。']),
  schoolFrost: schoolDuel('霜峡截锋', '破峡客', 83, [null, null, 'seam', 'flood', null, 'hollow'], [3, 4],
    ['第 3 格直击 38，第 4 格重压 46，第 6 格蝉啸。', '凝霜针第 2 格，封第 3 息直击，青竹剑第 4 格碎冰。霜针提前一格会冻在吐纳息。']),
};
for (const arena of Object.values(ELEMENT_DUELS)) arena.reward = '试招不写年谱';
// Ferry outings use the same deterministic combat rules as the campaign.
export const TIDE_ARENAS = {
  tideCross: {
    name:'抢潮', foe:'拦舟潮灵', hp:66, max:7, ordinary:true, place:'雁回渡', scene:'lantern',
    board:[null, null, 'seam', 'cleanse', 'flood', null], danger:[3,5],
  },
  tideBeacon: {
    name:'守一盏灯', foe:'扑灯浪', hp:200, max:7, ordinary:true, place:'回灯汀', scene:'lantern',
    board:[null, null, 'seam', null, 'flood', null], danger:[3,5],
  },
  tideWeir: {
    name:'逆流开堰', foe:'抱堰石灵', hp:92, max:7, ordinary:true, place:'断苇堰', scene:'weave',
    board:[null, 'venom', 'cleanse', null, 'seam', 'flood'], danger:[3,5],
  },
  tideMirror: {
    name:'照破双浪', foe:'回声渡影', hp:86, max:8, ordinary:true, place:'天水渡', scene:'lastFerry',
    board:['mirror', null, 'venom', 'seam', 'cleanse', 'flood', null, null], danger:[4,6],
  },
};

export const TIDE_COMPANIONS = {
  frost:{ name:'许照水', move:'截浪接剑', text:'第二格凝霜针封第三息，第三格青竹剑趁势碎冰。', items:['frost', 'twig', 'mirror', 'vine', 'brace'] },
  ember:{ name:'陆蒲', move:'借毒点焰', text:'第一格青瘴壶、第二格卷焰灯，在第四息洗露前点燃。', items:['venom', 'ember', 'twig', 'mirror', 'vine', 'brace'] },
};

const rounds = {
  first: { name:'潮水倒流', next:'tideBeacon', line:'汀上漂来一盏湿灯，两位故人在等你。' },
  shelter: { name:'苇汀歇脚', next:'tideBeacon', line:'阿芦把渡船系稳了。你先歇一息，再陪故人守一盏灯。' },
  switch: { name:'换一手过滩', next:'tideWeir', line:'断苇堰来了新对手。故人想借你一招。' },
  surge: { name:'逆潮试锋', opening:'tideWeir', next:'tideMirror', line:'两叠反浪即将同来。先开苇堰，再随故人追上潮头。' },
  return: { name:'天水重逢', opening:'tideBeacon', next:'tideMirror', line:'天水也知渡口的旧路。有人提着你从前保下的灯，在水上等你。' },
};
const introductions = {
  treasure:{ name:'木匣有声', line:'阿芦把赠匣留在宝舍。开匣选一件宝具，白狐也在等你。' },
  party:{ name:'阿芦留了一席', line:'她把另一柄桨放到你手边。借阵和她过一趟渡，试着集火。' },
  elements:{ name:'洗药汀借器', line:'陆蒲在晾冰针和焰灯。试器可带回器囊，下一场就能用。' },
  sect:{ name:'门后还有条水路', line:'筑基后可拜入山门，再探九曲苇井。带回的宝物可以养器。' },
};
const natural = ['first','treasure','party','switch','elements','surge','sect','shelter','return'];
const repeat = ['switch','surge','shelter','return'];
const named = {...rounds, ...introductions};

export const tideEligible = campaign => Boolean(campaign.done.toad || campaign.battleCount?.toad >= 2 || campaign.foundation || campaign.journey || campaign.conclusion);
const isUpper = campaign => Boolean(Object.keys(campaign.sky?.lineages ?? {}).length);
const available = (campaign, id) => ({
  first: !campaign.tide?.completed && !campaign.journey && !isUpper(campaign),
  treasure: !campaign.treasure?.pets?.fox && !Object.keys(campaign.treasure?.owned ?? {}).length,
  party: !Object.keys(campaign.party?.attempts ?? {}).length && !Object.keys(campaign.party?.wins ?? {}).length &&
    !campaign.party?.active && !campaign.party?.last,
  elements: !campaign.growth?.elementKit && !campaign.growth?.poisonKit && !campaign.inventory?.frost &&
    !campaign.inventory?.ember && !campaign.inventory?.brace,
  sect: campaign.foundation && (!campaign.conclusion || campaign.journey) && !campaign.frontier?.sect && !campaign.frontier?.run &&
    !Object.values(campaign.frontier?.houses ?? {}).some(house => house.earned || house.knows),
  surge: campaign.board.length >= 6,
  return: isUpper(campaign) || ['nascent','spirit','void','union','grand'].includes(campaign.journey?.rank),
})[id] ?? true;

const integer = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;

export function restoreTide(campaign) {
  if (!tideEligible(campaign)) return null;
  const prior = campaign.tide ?? {};
  const run = prior.run;
  campaign.tide = {
    beats:integer(prior.beats), after:integer(prior.after), completed:integer(prior.completed),
    seen:Array.isArray(prior.seen) ? [...new Set(prior.seen.filter(id => Object.hasOwn(named,id)))] : [],
    recent:Array.isArray(prior.recent) ? prior.recent.filter(row => row && typeof row.id === 'string' &&
      typeof row.board === 'string' && ['win','loss','draw'].includes(row.result)).slice(-4) : [],
    milestones:Array.isArray(prior.milestones) ? prior.milestones.filter(id => typeof id === 'string').slice(-24) : [],
    shifted:Array.isArray(prior.shifted) ? [...new Set(prior.shifted.filter(id => Object.hasOwn(named,id)))] : [],
    offered:Array.isArray(prior.offered) ? [...new Set(prior.offered.filter(id => Object.hasOwn(named,id)))] : [],
    auto:Object.hasOwn(named,prior.auto?.id) ? {id:prior.auto.id, until:integer(prior.auto.until)} : null,
    lastSignal:typeof prior.lastSignal === 'string' ? prior.lastSignal : '',
    signalAt:integer(prior.signalAt),
    seedlings:[1,2].includes(prior.seedlings) ? prior.seedlings : null,
    memory:Object.hasOwn(TIDE_COMPANIONS, prior.memory) ? prior.memory : null,
    run:run && Object.hasOwn(rounds, run.id) && ['pick','cross','rest','second','done'].includes(run.step) &&
      (run.step === 'pick' || Object.hasOwn(TIDE_COMPANIONS,run.ally)) ?
      {id:run.id, step:run.step, ally:run.ally ?? null, linked:run.linked === true, shelved:run.shelved === true && ['cross','rest','second'].includes(run.step), board:Array.isArray(run.board) ? run.board : null, reward:run.reward === true} : null,
  };
  queueTide(campaign);
  return campaign.tide;
}

function tickTide(campaign) {
  campaign.tide.beats++;
  queueTide(campaign);
}

export function tideMilestone(campaign, id) {
  if (!tideEligible(campaign)) return;
  const tide = campaign.tide ?? restoreTide(campaign);
  if (tide.milestones.includes(id)) return;
  tide.milestones.push(id);
  tickTide(campaign);
}

export function tideBattle(campaign, battle) {
  if (!tideEligible(campaign) || battle.practice || !battle.settled || Object.hasOwn(TIDE_ARENAS,battle.id)) return;
  const tide = campaign.tide ?? restoreTide(campaign);
  if (battle.id === 'toad' && battle.phase === 'win' && !tide.seedlings && [1,2].includes(battle.crop)) tide.seedlings = battle.crop;
  const board = battle.you.board.join('/');
  tide.recent.push({id:battle.id, board, result:battle.phase,
    easy:battle.phase === 'win' && battle.you.hp >= battle.you.maxHp * .55 && battle.turn <= (battle.limit ?? 12) * .8});
  tide.recent = tide.recent.slice(-4);
  tickTide(campaign);
}

function candidates(campaign) {
  const tide = campaign.tide;
  const seasonal = repeat.slice().sort((a,b) => tide.offered.indexOf(a) - tide.offered.indexOf(b));
  const next = isUpper(campaign) ? ['return',...natural] : campaign.journey && !tide.completed ? ['switch',...natural] : natural;
  return [...new Set([...next.filter(id => !tide.offered.includes(id)), ...seasonal])]
    .filter(id => eligibleTideOffer(campaign,id));
}

function eligibleTideOffer(campaign, id) {
  return Object.hasOwn(named,id) && id !== campaign.tide.run?.id && available(campaign,id);
}

function queueTide(campaign) {
  const tide = campaign.tide;
  if ((tide.run && !tide.run.shelved) || tide.beats < tide.after) return;
  const recent = tide.recent;
  const last = recent.at(-1);
  const pair = recent.slice(-2);
  if (pair.length === 2 && last.result === 'win' && pair[0].result !== 'win' && last.board !== pair[0].board &&
      ['shelter','switch'].includes(tide.auto?.id)) {
    tide.auto = null;
    tide.after = tide.beats + 1;
    tide.lastSignal = '';
    return;
  }
  const three = recent.slice(-3);
  const stillGuarding = !campaign.done.toad && !campaign.foundation && campaign.battleCount?.toad >= 2;
  const signal = (stillGuarding && last?.id === 'toad' && last.result !== 'win') ||
    pair.length === 2 && pair.every(row => row.result !== 'win') ? 'shelter' :
    three.length === 3 && three.every(row => row.board === last.board || row.id === last.id) ? 'switch' :
    three.length === 3 && three.every(row => row.easy) && available(campaign,'surge') ? 'surge' : '';
  const interrupt = signal && eligibleTideOffer(campaign,signal) && (signal !== tide.lastSignal || signal === 'shelter' && tide.beats - tide.signalAt >= 4) &&
    tide.auto?.id !== signal;
  if (!signal) tide.lastSignal = '';
  if (!interrupt && tide.auto && tide.auto.until > tide.beats && eligibleTideOffer(campaign,tide.auto.id)) return;
  const pool = candidates(campaign);
  const id = interrupt ? signal : pool.find(entry => !tide.shifted.includes(entry) && entry !== tide.auto?.id) ?? pool[0];
  if (!id) return;
  if (signal) {
    tide.lastSignal = signal;
    tide.signalAt = interrupt ? tide.beats : tide.signalAt;
  }
  tide.auto = {id, until:tide.beats + 2};
  tide.offered = tide.offered.filter(entry => entry !== id).concat(id);
}

export function tideOffer(campaign, manual = false) {
  if (!tideEligible(campaign)) return null;
  const tide = campaign.tide ?? restoreTide(campaign);
  const context = id => {
    if (id === 'treasure') {
      const gift = ferryGift(campaign);
      return { name:gift.title, line:gift.handoff + '宝舍可以开匣。' };
    }
    return id === 'first' && tide.seedlings === 1 ?
      {line:'幸存的药苗旁漂来一枚湿灯芯。许照水、陆蒲都在汀上，先去接谁？'} : {};
  };
  if (tide.run && !tide.run.shelved) {
    return {id:tide.run.id, ...rounds[tide.run.id], ...context(tide.run.id), active:true};
  }
  const auto = eligibleTideOffer(campaign,tide.auto?.id) ? tide.auto.id : null;
  const next = [...new Set([...candidates(campaign), ...natural.filter(id => eligibleTideOffer(campaign,id))])];
  const last = next.indexOf(tide.shifted.at(-1));
  const id = manual ? (auto && !tide.shifted.includes(auto) && auto ||
    next.find(entry => !tide.shifted.includes(entry)) || next[(last + 1) % next.length]) :
    tide.beats >= tide.after ? auto : null;
  return id ? {id, ...named[id], ...context(id), discovery:Object.hasOwn(introductions,id)} : null;
}

function quietTide(tide) {
  tide.after = tide.beats + 2;
  tide.auto = null;
}

export function shelveTide(campaign) {
  const tide = campaign.tide;
  if (!tide?.run || tide.run.shelved) return;
  tide.run.shelved = true;
  quietTide(tide);
}

export function postponeTide(campaign, id, swap = false) {
  const tide = campaign.tide;
  if (!tide || (tide.run && !tide.run.shelved) || !Object.hasOwn(named,id)) return;
  tide.shifted = tide.shifted.filter(entry => entry !== id);
  tide.shifted.push(id);
  if (!swap) quietTide(tide);
}

export function visitTide(campaign, id, replace = false) {
  const tide = campaign.tide ?? restoreTide(campaign);
  if (!tide || !eligibleTideOffer(campaign,id)) return false;
  const outing = Object.hasOwn(rounds,id);
  if (tide.run && (!tide.run.shelved || outing && !replace)) return false;
  if (!tide.seen.includes(id)) tide.seen.push(id);
  tide.offered = tide.offered.filter(entry => entry !== id).concat(id);
  tide.recent = [];
  tide.lastSignal = '';
  tide.shifted = [];
  quietTide(tide);
  if (outing) tide.run = {id, step:'pick', ally:null, linked:false, shelved:false, board:null, reward:false};
  return true;
}

export function tideArena(run) {
  return run?.step === 'cross' ? rounds[run.id].opening ?? 'tideCross' : rounds[run?.id]?.next;
}

export function tideRecommended(id, ally) {
  if (id === 'tideBeacon') return ['vine', null, 'brace', 'mirror', ally === 'frost' ? 'frost' : 'venom', null];
  if (id === 'tideMirror') return ally === 'frost' ? ['vine', null, 'frost', 'twig', null, 'brace', null, null] :
    [null, null, 'venom', 'ember', 'vine', 'brace', null, null];
  if (id === 'tideWeir') return ally === 'frost' ? ['vine', null, null, 'frost', 'twig', 'brace'] :
    ['venom','ember',null,'twig','brace',null];
  return ally === 'frost' ? [null,'frost','twig','mirror','vine',null] :
    ['venom','ember',null,'mirror','vine',null];
}

export function tideBrief(id, ally) {
  if (id === 'tideCross') return TIDE_COMPANIONS[ally].text;
  if (id === 'tideBeacon') return '守到第七息。回澜盾摆第三格，挡下直击来反震；护身镜摆第四格，接住第五息的浪。';
  if (id === 'tideMirror') return ally === 'frost' ? '凝霜针摆第三格，第四息截双浪，剑同息碎冰。第六息举回澜盾。' :
    '第三格上毒，第四格点燃，在第五息洗露之前做完。第六息举回澜盾。';
  return ally === 'frost' ? '第四格凝霜针避开洗露，第五息封重击，剑同时碎冰。七息内开堰。' :
    '第一格上毒、第二格点火。第五格举回澜盾反震，陆蒲会顺势夺回渡灯。';
}

export function tideMemory(campaign) {
  const name = TIDE_COMPANIONS[campaign.tide?.memory]?.name;
  if (!name) return '';
  if (isUpper(campaign)) return name + '从天水捎来一盏灯：「那夜你来过，今朝换我来接你。」';
  return campaign.journey ? name + '把先前留下的渡灯系在舟头，照着你往下一程走。' : '';
}

Object.assign(ARENAS, ELEMENT_DUELS, TIDE_ARENAS);

export function tideFormation(run, ageMonths = 0, id = tideArena(run)) {
  const formation = newCampaign('tide');
  const loan = TIDE_COMPANIONS[run.ally];
  const recommended = tideRecommended(id,run.ally);
  Object.assign(formation, {
    progression:false, months:ageMonths, path:run.ally === 'ember' ? 'poison' : 'sword', formationSlots:4,
    board:recommended, inventory:Object.fromEntries(loan.items.map(item => [item,1])), tideAlly:run.ally, tideJoined:run.linked === true,
  });
  if (Array.isArray(run.board) && !boardError(run.board,formation)) formation.board = run.board.slice();
  return formation;
}

export function settleTide(campaign, ledger, battle) {
  const run = ledger?.run;
  if (!run || run.shelved || battle.practice || battle.settled || battle.phase === 'playing' ||
      !['cross','second'].includes(run.step) || battle.id !== tideArena(run) || battle.tideAlly !== run.ally) return '';
  battle.settled = true;
  if (campaign) considerSecret(campaign,'battle');
  if (battle.phase !== 'win') return '渡灯还在。换一格再来，或先回原行程。';
  const linked = battle.events.some(event => event.power === 'tide');
  if (run.step === 'cross') {
    run.linked = linked;
    run.step = 'rest';
    run.board = null;
    return linked ? '故人已登舟。下一局合招更强。' : '渡船已靠岸。下一局还能与故人合招。';
  }
  run.step = 'done';
  run.board = null;
  run.linked = run.linked || linked;
  if (run.linked) ledger.memory = run.ally;
  ledger.completed++;
  if (!campaign) return '两局已通。渡口等你再来。';
  if (run.reward) return '';
  run.reward = true;
  const items = (run.linked ? run.ally === 'ember' ? ['venom','ember','brace'] : ['frost','brace'] : []).filter(id => !campaign.inventory[id]);
  items.forEach(id => addRelic(campaign,id));
  const coins = run.id === 'surge' || run.id === 'return' ? 5 : 3;
  campaign.stones += coins;
  const powder = run.linked ? 2 : 1;
  sand(campaign,powder);
  const name = TIDE_COMPANIONS[run.ally].name;
  chronicle(campaign, '潮信·' + ARENAS[battle.id].name + '，' + (run.linked ? '与' + name + '一同' : '') + '带回渡灯。');
  return '带回 ' + coins + ' 灵石、' + powder + ' 铭砂' + (items.length ? '、' + items.map(id => ITEMS[id].name).join('与') : '') + '。';
}

function tideIntervention(battle, slot) {
  if (!battle.tideAlly || battle.you.hp <= 0 || battle.events.some(event => event.power === 'tide')) return;
  const events = battle.events.filter(event => event.turn === battle.turn);
  const you = events.filter(event => event.side === 'you');
  const sealed = events.some(event => event.type === 'frostStop' && event.side === 'foe');
  const shattered = you.some(event => event.type === 'frostBreak');
  const lit = you.some(event => event.type === 'burnMark');
  const reflected = you.some(event => event.type === 'recoil');
  const beacon = battle.id === 'tideBeacon';
  const weir = battle.id === 'tideWeir';
  const frost = battle.tideAlly === 'frost';
  const onTime = beacon ? battle.turn === 3 && reflected :
    weir && !frost ? battle.turn === 5 && reflected && battle.events.some(event => event.type === 'burnMark' && event.side === 'you' && event.turn <= 2) :
    frost ? battle.turn === (battle.id === 'tideCross' ? 3 : weir ? 5 : 4) && sealed && shattered :
    battle.turn === (battle.id === 'tideMirror' ? 4 : 2) && lit;
  if (!onTime) return;
  const name = TIDE_COMPANIONS[battle.tideAlly].name;
  const amount = (beacon ? frost ? 26 : 20 : battle.id === 'tideCross' ? 30 : 48) + (battle.tideJoined ? 8 : 0);
  if (beacon && !frost) {
    const healing = Math.min(16,battle.you.maxHp - battle.you.hp);
    battle.you.hp += healing;
    log(battle,'heal','you','陆蒲敷药 · 气血 +' + healing + '。',{item:'brace',slot,amount:healing});
  }
  log(battle, 'realm', 'you', name + (beacon ? '护灯，接上反震 · 护体 +' : '接住你的奇招 · 追击 ') + amount + '。', {
    power:'tide', item:beacon ? 'brace' : frost ? 'frost' : 'ember', timing:beacon ? 'ward' : 'strike', slot, amount,
  });
  if (beacon) addWard(battle,battle.you,amount,slot);
  else if (battle.foe.hp > 0) {
    const hits = [];
    strike(battle,hits,'you',{amount, slot, item:frost ? 'frost' : 'ember', effect:'tide', direct:true});
    applyHits(battle,hits);
  }
}

export const SCHOOL_PRESETS = {
  sword: { name: '剑修', board: ['twig', null, 'mirror', null, 'vine', null] },
  swarm: { name: '虫修', board: ['hive', null, 'bell', null, 'drum', null] },
  stone: { name: '傀儡', board: ['stone', null, 'lamp', null, 'flag', null] },
  talisman: { name: '符修', board: ['paper', null, 'ink', null, 'cloak', null] },
  thunder: { name: '雷修', board: ['coil', null, 'bolt', null, 'mirror', null] },
  hold: { name: '毒修 · 守发作', board: ['venom', 'thorn', null, 'mirror', null, null], path: 'poison', branch: 'linger' },
  burst: { name: '毒修 · 抢引爆', board: ['venom', 'thorn', 'fuse', null, null, 'cleanse'], path: 'poison', branch: 'ignite' },
  recoil: { name: '守势 · 卡重击', board: ['stone', null, null, 'brace', 'vine', null], path: 'stone' },
  holdLate: { name: '镜迟一格', board: ['venom', 'thorn', null, null, 'mirror', null], path: 'poison', branch: 'linger' },
  burstLate: { name: '引爆迟一格', board: ['venom', 'thorn', null, 'fuse', null, 'cleanse'], path: 'poison', branch: 'ignite' },
  recoilWash: { name: '洗露接反震', board: ['stone', null, 'cleanse', 'brace', null, 'twig'], path: 'stone' },
};

export const ELEMENT_PRESETS = {
  ember: { name: '洗前点燃', board: ['venom', 'ember', null, 'vine', null, null], path: 'poison' },
  emberLate: { name: '灯迟一格', board: ['venom', null, 'ember', 'vine', null, null], path: 'poison' },
  frostToEmber: { name: '先霜后焰', board: [null, null, 'venom', 'frost', 'ember', null], path: 'poison' },
  frost: { name: '寒针接剑', board: [null, 'frost', 'mirror', 'twig', null, 'vine'], path: 'sword' },
  frostEarly: { name: '针早一格', board: ['frost', null, 'mirror', 'twig', null, 'vine'], path: 'sword' },
  frostBolt: { name: '寒针接雷', board: [null, 'frost', 'pin', 'mirror', null, 'bolt'], path: 'thunder' },
};

export function newSchoolTrial() {
  const campaign = newTrial();
  campaign.board = SCHOOL_PRESETS.hold.board.slice();
  campaign.path = 'poison';
  campaign.progression = true;
  campaign.choice = { essence: 'gift' };
  campaign.growth = {
    ready: true, gear: {}, study: Object.fromEntries(Object.keys(STUDIES).map(path => [path, { points: 4, branch: null }])),
  };
  campaign.growth.study.poison.branch = 'linger';
  return campaign;
}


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

const FIRST_FORMATIONS = {
  lesson: { board: ['twig', null], label: '先出剑，留一格回气',
    cue: '第一格出剑，第二格回气，转一圈还能再出剑。' },
  guard: { board: ['twig', null, 'mirror'], label: '第三格摆镜',
    cue: '竹哨第三息打来，同一格亮镜就挡得住。' },
  toad: { board: [null, 'hive', null, 'drum'], label: '摆蜂鼓护苗阵',
    cue: '空格攒气养蜂，两次石蟾扑来都有蜂替药苗挡。' },
  kiln: { board: [null, 'stone', null, null, null, 'hive'], label: '摆石傀护身阵',
    cue: '石傀先站稳替你接重刀，留足气到第六格再放蜂。' },
  crane: { board: ['vine', null, null, null, 'hive', null], label: '摆风后放蜂阵',
    cue: '青藤剑先削血，第五格才放蜂，避开第四息的风。' },
  rival: { board: ['hive', null, 'mirror', null, 'twig', null, null, null], label: '摆蜂镜接剑阵',
    cue: '蜂群牵住芦卫，第三格举镜挡断水，第五格再出剑。' },
};

export function firstFormation(campaign, id) {
  if (!Object.hasOwn(FIRST_FORMATIONS, id)) return null;
  const plan = FIRST_FORMATIONS[id];
  if (plan.board.length > campaign.board.length || (isOpening(id) && plan.board.length !== campaign.board.length)) return null;
  const board = [...plan.board, ...Array(campaign.board.length - plan.board.length).fill(null)];
  if (boardError(board, campaign)) return null;
  return { ...plan, board };
}

export function presetsFor(campaign, arena) {
  const length = campaign.board.length;
  const fill = (...cells) => cells.concat(Array(length - cells.length).fill(null));
  const poison = campaign.growth?.poisonKit ? {
    hold: { name: '守毒候发', board: length === 4 ? fill('venom', 'thorn', 'mirror', null) :
      fill('venom', 'thorn', 'mirror', null, ...(campaign.foundation ? ['cleanse'] : [])) },
    burst: { name: '蚀锋催瘴', board: fill('venom', 'thorn', 'fuse', null, ...(campaign.foundation ? ['mirror'] : [])) },
    recoil: { name: '回澜接重击', board: fill('twig', null, 'brace', 'mirror') },
  } : {};
  const elements = campaign.growth?.elementKit ? {
    ...(arena === 'moss' ? { icePoison: { name: '冰毒候发', board: fill('venom', 'thorn', 'frost', null) } } : {}),
    ...(arena === 'reedWash' ? {
      washEmber: { name: '火毒过洗露', board: fill('venom', 'ember', null, 'twig') },
      washFrost: { name: '寒针接青藤', board: fill(null, 'frost', null, 'vine') },
    } : {}),
  } : {};
  if (!campaign.progression) return { ...PRESETS, ...poison, ...elements };
  if (length === 2) return {
    trial: { name: '先出剑', board: fill('twig', null) },
    breathe: { name: '先吐纳', board: fill(null, 'twig') },
  };
  if (length === 3) return {
    guard: { name: '第三息举镜', board: fill('twig', null, 'mirror') },
    early: { name: '第一息举镜', board: fill('mirror', null, 'twig') },
  };
  if (length === 4) return {
    ...elements,
    ...(arena === 'kiln' && campaign.growth?.elementKit ? {
      kilnEmber: { name: '毒后吐纳 · 第四息点火', board: fill('venom', null, null, 'ember') },
      kilnFrost: { name: '先破镜 · 第四息封招', board: fill(null, 'twig', 'frost', campaign.inventory.thunder ? 'thunder' : null) },
    } : {}),
    ...poison,
    sword: { name: '青藤直取', board: arena === 'toad' ? fill('twig', null, 'vine', null) : fill(null, 'twig', null, 'vine') },
    swarm: { name: '蜂鼓守苗', board: fill('hive', null, 'drum', null) },
    talisman: { name: '符修起手', board: fill('paper', null, 'hive', 'twig') },
    thunder: { name: '雷修起手', board: fill('coil', null, 'bolt', 'twig') },
  };
  if (length === 6) return {
    ...elements,
    ...poison,
    sword: { name: '轻重双剑', board: fill('vine', null, 'twig', null, campaign.inventory.thunder ? 'thunder' : null, null) },
    swarm: { name: '归巢追击', board: fill('hive', null, 'bell', null, 'drum', null) },
    stone: { name: '石傀守前', board: fill('stone', null, null, 'vine', null, null) },
    talisman: { name: '符修起手', board: fill('paper', 'ink', null, 'vine', null, null) },
    thunder: { name: '雷修起手', board: fill('coil', null, 'bolt', null, 'twig', null) },
  };
  return {
    counter: { name: '石傀接剑', board: [null, null, 'twig', null, 'mirror', 'stone', null, 'vine'] },
    ...PRESETS,
    ...elements,
    ...poison,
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
      powers: battle.events.filter(entry => entry.turn === battle.turn && ['realm', 'sigil', 'volts', 'terrain', 'omen'].includes(entry.type)),
      foe: battle.events.find(entry => entry.turn === battle.turn && entry.side === 'foe' && ['cast','dry','skip','sealed','frostStop'].includes(entry.type)) };
    (i < battle.you.board.length ? first : next).push(row);
  }
  while (battle.phase === 'playing') stepBattle(battle);
  return { first, next, result: { phase: battle.phase, turn: battle.turn, hp: battle.you.hp, foe: battle.foe.hp },
    ...(battle.rules >= 10 ? { tactics: battle.events.filter(event =>
      ['poisonMark', 'poisonBurst', 'poisonEmpty', 'poisonBloom', 'poisonTick', 'cleanse', 'recoil', 'block'].includes(event.type) ||
      ELEMENT_EVENTS.includes(event.type) || event.type === 'dry' && [...POISON_RELICS, ...ELEMENT_RELICS].includes(event.item)) } : {}),
  };
}

export function oneSlotRemedy(formation, arena) {
  const candidates = [];
  const { board } = formation;
  for (let slot = 0; slot < board.length; slot++) {
    for (const item of [null, ...RELICS.filter(id => formation.inventory[id] && !board.includes(id) && ITEMS[id].span !== 2)]) {
      if (item === board[slot]) continue;
      const next = board.with(slot, item);
      if (boardError(next, formation)) continue;
      const trial = runBattle(arena, { ...formation, board:next });
      if (trial.phase !== 'win') continue;
      const cast = trial.events.find(event => event.side === 'you' && event.slot === slot && event.type === (item ? 'cast' : 'qi'));
      if (!cast) continue;
      candidates.push({ slot, item, turn:cast.turn, cost:item ? -cast.amount : 0,
        empty:board[slot] === null, loses:trial.you.maxHp - trial.you.hp, end:trial.turn });
    }
  }
  return candidates.sort((a,b) => Number(b.empty) - Number(a.empty) || a.loses - b.loses ||
    a.end - b.end || a.cost - b.cost || a.turn - b.turn)[0] ?? null;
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
  if (!growthAvailable(campaign) || !campaign.growth) return null;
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
    ...(hasRealm(snapshot, 'void') ? { imprint: imprintSetting(snapshot.imprint, board, true) } : {}),
    ...(hasRealm(snapshot, 'union') ? { union: timedPower(snapshot.union, board, ['join']) } : {}),
    ...(hasRealm(snapshot, 'grand') ? { mandate: timedPower(snapshot.mandate, board, ['ward', 'strike']) } : {}) };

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
    layers: target + '添毒 ' + amount + ' 层',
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
    ({ gold: 15, nascent: 30, spirit: 42, void: 54, union: 62, grand: 70 }[realm?.rank] ?? 0);
  const growth = isOpening(id) ? null : snapshotGrowth(campaign);
  const [terrain, risk] = riftTerrain(id, campaign);
  const lineage = isOpening(id) ? null : activeLineage(campaign);
  const sky = SKY_ARENAS[id] ? skySnapshot(campaign, id) : null;
  const treasure = isOpening(id) ? null : treasureSnapshot(campaign);
  const poisonRules = arena.ordinary || [...campaign.board, ...board].some(item => POISON_RELICS.includes(item));
  const elementalRules = [...campaign.board, ...board].some(item => ELEMENT_RELICS.includes(item));
  const currentRules = sky || hasRealm(realm, 'union');
  const newRules = lineage || terrain || realm?.field || realm?.imprint || ['spirit', 'void'].includes(arena.style);
  const playerStartQi = arena.ordinary || sky?.aid === 'breath' ? 4 : 2;
  const foeStartQi = arena.ordinary || sky || id === 'lantern' || ['spirit', 'void', 'marsh', 'stars'].includes(arena.style) ? 4 : 2;
  return {
    id, ...(campaign.tideAlly && TIDE_ARENAS[id] ? { tideAlly:campaign.tideAlly, tideJoined:campaign.tideJoined === true } : {}), rules: elementalRules ? CURRENT_BATTLE_RULES : poisonRules ? 10 : treasure ? 9 : currentRules ? 8 : newRules ? 7 : realm || ARENAS[id]?.style || campaign.board.some(item => NEW_RELICS.includes(item))
      ? 6 : growth ? 5 : campaign.progression ? 4 : 2,
    ...(lineage ? { lineage } : {}),
    ...(sky ? { sky, objective: skyObjective(sky.kind) } : {}),
    ...(treasure ? { treasure } : {}),
    ...(terrain ? { terrain, risk, riftTicket: practice ? null : riftTicket(campaign, id) } : {}),
    ...(realm ? { realm } : {}),
    ...(foeStartQi !== 2 ? { foeStartQi } : {}),
    ...(growth ? { growth, progression: Boolean(campaign.progression) } : {}), turn: 0, phase: 'playing', reason: '',
    practice: practice || Object.hasOwn(TRIALS, id) || Object.hasOwn(SCHOOL_DUELS, id) || Object.hasOwn(ELEMENT_DUELS, id), events: [], history: [], ward,
    limit: arena.max, guardHp: arena.guardHp, crop: id === 'toad' ? 2 : null, nextUnit: arena.guardHp ? 2 : 1,
    swarmSize: campaign.nurture.hive >= 30 ? 3 : 2,
    path: campaign.path, mastery: campaign.mastery[campaign.path] ?? 0, response: campaign.foundation && campaign.response,
    stoneLife: Math.min(10, Math.floor(campaign.nurture.stone / 3)),
    swordEdge: Math.min(6, Math.floor(campaign.nurture.vine / 5)),
    tactic: campaign.tactic, you: { ...sideState(baseHp, campaign.board, canAttune(campaign) ? campaign.spiritSlot : null), qi: playerStartQi },
    foe: battleFoe(arena.hp, board, arena.guardHp, foeStartQi),
    ...(playerStartQi !== 2 ? { playerStartQi } : {}),
  };
}

export function replayBattle(battle) {
  const guardHp = battle.guardHp ?? TRIALS[battle.id]?.guardHp;
  const record = { ...battle };
  delete record.settled;
  return {
    ...record, ...(battle.sky ? { objective: skyObjective(battle.sky.kind) } : {}), turn: 0, phase: 'playing', reason: '', practice: true, events: [], history: [], nextUnit: guardHp ? 2 : 1,
    crop: battle.id === 'toad' ? 2 : null, you: { ...sideState(battle.you.maxHp, battle.you.board, battle.you.spiritSlot), qi: battle.playerStartQi ?? 2 },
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
  if (battle.rules >= 11 && team.frost?.at === battle.turn - 1) {
    log(battle, 'frostThaw', side, '霜封已解。' + (team.frost.shell ? '仍可碎冰，本息后霜壳消融。' : '') +
      '抗冻至第' + team.frost.resist + '息末。', { item: 'frost', slot });
  }
  if (team.shieldUntil < battle.turn) team.shield = 0;
  if (battle.rules >= 7) team.pulseWard = 0;
  if (team.recoil) delete team.recoil;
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
  if (battle.rules >= 11 && team.frost?.at === battle.turn && FREEZABLE.has(id)) {
    log(battle, 'frostStop', side, '霜封截住' + item.name + '，此息未耗气。', source);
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
  if (battle.rules >= 8 && side === 'you') team.success = { turn: battle.turn, item: id, slot };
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

const SUPPORT = ['seal', 'mirror', 'lamp', 'incense', 'bell', 'hive', 'stone', 'paper', 'ink', 'coil', 'cloak', 'jade', 'cleanse', 'brace'];

function support(battle, side, id, slot) {
  if (!pay(battle, side, id, slot)) return;
  const team = battle[side];
  const enemy = battle[other(side)];
  switch (id) {
    case 'cleanse': {
      const removed = team.poison?.layers ?? 0;
      delete team.poison;
      const amount = 8;
      team.pulseWard += amount;
      team.pulseSlot = slot;
      log(battle, 'cleanse', side, (removed ? '洗掉 ' + removed + ' 层毒，撤去倒数。' : '洗露在身，无毒可解。') + '本息护体 +' + amount + '。' +
        (team.burn ? '火毒仍在。' : ''), { item: id, slot, removed, poison: null });
      break;
    }
    case 'brace': {
      team.recoil = { slot, amount: 18 };
      log(battle, 'recoilReady', side, '回澜盾立起，本息护体 18；实挡重击至少 14 才能反震。', { item: id, slot });
      break;
    }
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
    case 'ember':
      hit(17 + (enemy.markUntil >= battle.turn ? 7 : 0), 'ember');
      break;
    case 'frost':
      hit(8, 'frost');
      break;
    case 'venom':
      poisonTarget(battle, side, slot, id, 2 + studyEffect(battle, side, 'poison', null, '敌本体', 1, 'layers', slot));
      break;
    case 'thorn':
      hit(15 + (enemy.markUntil >= battle.turn ? 6 : 0), 'thorn', true);
      break;
    case 'fuse': {
      const layer = enemy.poison?.layers ?? 0;
      if (!layer) {
        log(battle, 'poisonEmpty', side, '绛雾引找不到毒，耗气落空。', { item: id, slot });
        break;
      }
      delete enemy.poison;
      const bonus = studyEffect(battle, side, 'poison', 'ignite', '敌本体', battle.growth?.level === 3 ? 12 : 7, 'damage', slot);
      log(battle, 'poisonBurst', side, '绛雾引耗尽 ' + layer + ' 层毒与倒数，本息炸开。', { item: id, slot, layers: layer, poison: null });
      hit(poisonLimit(battle, side, layer * 14 + bonus), 'poisonBurst');
      break;
    }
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
      hit(({ starsLord:34, moss:46, schoolMoss:50 })[battle.id] ?? 38, 'lightning');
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

function poisonLimit(battle, side, amount) {
  if (side === 'foe' || ARENAS[battle.id].ordinary) return amount;
  const enemy = battle.foe;
  const phaseFloor = ['furnace', 'rival'].includes(battle.id) && !enemy.enraged && enemy.hp > enemy.maxHp / 2
    ? Math.floor(enemy.maxHp / 2) : ARENAS[battle.id].objective || battle.crop !== null || battle.id === 'crane' ? 1 : 0;
  return Math.max(0, Math.min(amount, 40, enemy.hp - phaseFloor));
}

function poisonTarget(battle, side, slot, item, added) {
  const target = battle[other(side)];
  if (!target.hp) return;
  const previous = target.poison;
  const layers = Math.min(4, (previous?.layers ?? 0) + added);
  const due = previous?.due ?? (layers === 4 ? battle.turn + 2 : null);
  target.poison = { layers, until: battle.turn + 6, due, slot, marked: battle.turn };
  log(battle, 'poisonMark', side, '本体染毒 ' + layers + '/4 层。' +
    (due ? '第' + due + '息末发作。' : '下息起每息失 ' + (layers * 3) + ' 血。'),
  { item, slot, target: 'body', layers, due, poison: battleStatus(target, battle.turn).poison });
  if (due && !previous?.due) {
    const ward = studyEffect(battle, side, 'poison', 'linger', '自己', battle.growth?.level === 3 ? 20 : 12, 'ward', slot);
    if (ward) addWard(battle, battle[side], ward, slot);
  }
}

export function battleStatus(team, turn) {
  const poison = team.poison;
  return {
    shield: team.shield + (team.pulseWard ?? 0) + (team.recoil?.amount ?? 0),
    shieldUntil: Math.max(team.shield ? team.shieldUntil : 0, team.pulseWard || team.recoil?.amount ? turn : 0),
    poison: poison ? { layers: poison.layers, next: poison.layers * 3, ends: poison.until, due: poison.due } : null,
    ...(team.burn ? { burn: { ends: team.burn.ends, next: 9 } } : {}),
    ...(team.frost?.resist >= turn ? { frost: { at: team.frost.at, shell: team.frost.shell >= turn && team.frost.shell || null,
      resist: team.frost.resist } } : {}),
  };
}

function elementalContact(battle, hit, target) {
  if (!target.hp) return;
  const { side, slot, item, effect } = hit;
  const turn = battle.turn;
  const detail = { item, slot, target: 'body' };
  if (effect === 'ember') {
    if (target.frost?.shell >= turn) {
      target.frost.shell = 0;
      target.frost.at = 0;
      log(battle, 'frostThaw', other(side), '火焰熔掉霜壳，抗冻仍在。', { ...detail, status: battleStatus(target, turn) });
    }
    if (!(target.poison?.layers >= 2)) return;
    const layers = target.poison.layers - 2;
    if (layers) target.poison = { ...target.poison, layers, due: null };
    else delete target.poison;
    const ember = target.burn?.ember || (side === 'you' && battle.treasure?.keepsake === 'snailLamp' && !battle.you.keptEmber);
    if (ember) battle.you.keptEmber = true;
    target.burn = { slot, ends: turn + 3, ...(ember ? {ember} : {}) };
    log(battle, 'burnMark', side, '取两层毒点成火毒，撤去倒数。第' + (turn + 1) + '至' + (turn + 3) +
      '息末各伤 9，洗露无法熄火。', { ...detail, layers, status: battleStatus(target, turn) });
  } else if (effect === 'frost') {
    if (target.burn) {
      const ember = target.burn.ember;
      delete target.burn;
      if (ember) rekindlePoison(battle,slot,true);
      log(battle, 'burnGone', side, '寒针先熄火毒，这一针未封招。', { ...detail, status: battleStatus(target, turn) });
      return;
    }
    const protectedFoe = side === 'you' && (battle.sky || ARENAS[battle.id].objective ||
      battle.crop !== null || battle.id === 'crane' || isOpening(battle.id));
    if (protectedFoe || target.frost?.resist >= turn) {
      log(battle, 'frostResist', side, protectedFoe ? '关隘护住出招，只受寒针伤害。' :
        '对手抗冻至第' + target.frost.resist + '息末。', detail);
      return;
    }
    target.frost = { at: turn + 1, shell: turn + 2, resist: turn + 4 };
    log(battle, 'frostMark', side, '第' + (turn + 1) + '息封攻招；霜壳留到第' + (turn + 2) + '息末。', {
      ...detail, status: battleStatus(target, turn),
    });
  }
}

function breakFrost(battle, hit, target) {
  const { side, item, slot, sword } = hit;
  const shell = target.frost?.shell;
  if (!target.hp || !shell || shell < battle.turn || battle.turn < target.frost.at ||
      (!sword && !['bolt', 'pin', 'thunder', 'flag'].includes(item))) return 0;
  target.frost.shell = 0;
  const detail = { item, slot, target: 'body', status: battleStatus(target, battle.turn) };
  if (sword) {
    if (side === 'you' && battle.treasure?.keepsake === 'iceLedger' && !battle.you.iceRecorded) {
      battle.you.iceRecorded = battle.turn;
    }
    log(battle, 'frostBreak', side, '剑刃劈开霜壳，剑伤 +12，可被护体挡下。', { ...detail, kind: 'sword', amount: 12 });
    return 12;
  }
  const team = battle[side];
  const amount = Math.min(1, 3 - (team.volts ?? 0));
  log(battle, 'frostBreak', side, '雷击震碎霜壳，' + (amount ? '回收一道雷纹。' : '雷纹已满。'), { ...detail, kind: 'thunder', amount });
  if (amount) addVolts(battle, side, amount, item, slot);
  return 0;
}

function settlePoison(battle) {
  const hits = [];
  let cooledSlot;
  for (const side of ['you', 'foe']) {
    const target = battle[other(side)];
    const poison = target.poison;
    if (!poison || !target.hp || poison.marked === battle.turn && poison.due !== battle.turn) continue;
    const bloom = poison.due !== null && poison.due <= battle.turn;
    const fatal = bloom && (side === 'foe' || ARENAS[battle.id].ordinary);
    const amount = poisonLimit(battle, side, bloom ? (fatal ? target.hp : 40) : poison.layers * 3);
    const effect = bloom ? 'poisonBloom' : 'poisonTick';
    if (bloom || poison.until <= battle.turn) delete target.poison;
    log(battle, effect, side, (bloom ? fatal ? '满毒发作，绝脉。' : amount ? '满毒发作，首领承受重创。' : '满毒发作，关隘仍在。' :
      poison.layers + ' 层毒蚀' + (poison.until <= battle.turn ? '，毒迹消散。' : '。')) + '气血 −' + amount + '。',
    { item: 'venom', slot: poison.slot, layers: poison.layers, amount, poison: battleStatus(target, battle.turn).poison });
    hits.push({ side, amount, effect, item: 'venom', slot: poison.slot, target: 'body', internal: true });
  }
  if (battle.rules >= 11) for (const side of ['you', 'foe']) {
    const target = battle[other(side)];
    const burn = target.burn;
    if (!burn || !target.hp || battle.turn <= burn.ends - 3) continue;
    if (burn.ends <= battle.turn) {
      delete target.burn;
      if (burn.ember) cooledSlot = burn.slot;
    }
    const amount = poisonLimit(battle, side, 9);
    log(battle, 'burnTick', side, '火毒灼身，气血 −' + amount + '。' + (target.burn ? '' : '余火熄灭。'), {
      item: 'ember', slot: burn.slot, amount, status: battleStatus(target, battle.turn),
    });
    hits.push({ side, amount, effect: 'burnTick', item: 'ember', slot: burn.slot, target: 'body', internal: true });
  }
  applyHits(battle, hits);
  if (cooledSlot != null && battle.you.hp > 0) rekindlePoison(battle,cooledSlot);
}

const recoilThreat = hit => ['hammer', 'lightning'].includes(hit.effect) && hit.amount >= 34;

function applyHits(battle, hits) {
  for (const hit of hits) {
    const targetSide = other(hit.side);
    const defending = battle[targetSide];
    const attacking = battle[hit.side];
    const wardBefore = battle.rules >= 10 ? battleStatus(defending, battle.turn) : null;
    let amount = hit.amount;
    if (battle.sky?.kind === 'gate' && hit.side === 'you' && hit.target === 'body' &&
        !ARENAS[battle.id].danger.includes(battleSlot(battle) + 1)) amount = Math.floor(amount / 3);
    let lost;
    let defeated;
    let reflect = 0;
    if (hit.target === 'body') {
      if (battle.rules >= 11 && !hit.internal) amount += breakFrost(battle, hit, defending);
      if (['ember', 'frost', 'burnTick'].includes(hit.effect)) amount = poisonLimit(battle, hit.side, amount);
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
      const guard = defending.recoil;
      const intercepted = hit.internal ? 0 : Math.min(amount, guard?.amount ?? 0);
      if (intercepted) {
        guard.amount -= intercepted;
        amount -= intercepted;
        log(battle, 'block', targetSide, '回澜盾实挡 ' + intercepted + '。', { item: hit.item, sourceSlot: guard.slot, amount: intercepted, full: amount === 0 });
        if (!guard.used && intercepted >= 14 && recoilThreat(hit)) {
          guard.used = true;
          reflect = Math.min(32, intercepted * 2);
        }
      }
      const pulse = hit.internal ? 0 : Math.min(amount, defending.pulseWard ?? 0);
      if (pulse) {
        defending.pulseWard -= pulse;
        amount -= pulse;
        log(battle, 'block', targetSide, '本息护体吸收' + pulse + '点伤害。', {
          amount: pulse, item: hit.item, full: amount === 0, sourceSlot: defending.pulseSlot,
        });
      }
      const blocked = hit.internal ? 0 : Math.min(amount, defending.shield);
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
    log(battle, 'hit', hit.side, (hit.target === 'body' ? '本体' : '随从') + '受伤' + (battle.rules >= 10 ? lost : amount) + '点。', { ...hit, amount, lost, defeated, ...(wardBefore ? { wardBefore, wardAfter: battleStatus(defending, battle.turn) } : {}) });
    if (battle.rules >= 11 && hit.target === 'body' && lost) elementalContact(battle, hit, defending);
    if (hit.effect === 'thorn' && lost && defending.poison) poisonTarget(battle, hit.side, hit.slot, 'thorn', 2);
    if (reflect && defending.hp && attacking.hp) {
      (battle.rebounds ??= []).push({ side: targetSide, target: 'body', item: 'brace', effect: 'recoil', slot: defending.recoil.slot, amount: reflect });
    }
  }
}

function judge(battle) {
  if (battle.you.hp <= 0 && battle.foe.hp <= 0 && !keepsWatch(battle)) [battle.phase, battle.reason] = ['draw', 'double'];
  else if (battle.you.hp <= 0) [battle.phase, battle.reason] = ['loss', 'fallen'];
  else if (battle.foe.hp <= 0 && !keepsWatch(battle) && battle.id !== 'tideBeacon') [battle.phase, battle.reason] = ['win','defeat'];
  else if (battle.crop !== null && battle.crop <= 0) [battle.phase, battle.reason] = ['loss', 'crop'];
  return battle.phase !== 'playing';
}

function announceIntent(battle, slot) {
  if (!battle.rules) return;
  const item = battle.foe.board[nextSlot(slot, battle.foe.board)];
  if (battle.rules >= 10 && ['cleanse', 'venom'].includes(item) && battle.foe.qi >= ITEMS[item].cost) {
    log(battle, 'intent', 'foe', ITEMS[item].name + '备妥，下息' + (item === 'cleanse' ? '先净化。' : '施毒。'), { item });
  }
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
  if (battle.rules >= 8 && battle.realm?.union || !echo || echo.kind !== timing || battle.turn !== echo.slot + 1) return;
  const team = battle.you;
  const data = { power: 'echo', slot: echo.slot, item: 'echo', qi:team.qi };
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
  const actions = { you: prepareBeat(battle, 'you', slots.you), foe: battle.foe.hp > 0 ? prepareBeat(battle, 'foe', slots.foe) : null };
  const sides = ['you', 'foe'];
  announceIntent(battle, slots.foe);
  if (battle.rules >= 7) {
    if (battle.rules >= 8) skyOpening(battle, slots.you);
    applyRiftWeather(battle, slots);
    applyLineage(battle, slots.you);
    applyField(battle, slots.you);
  }
  if (battle.treasure) {
    if (battle.you.iceRecorded === battle.turn - 1 && battle.foe.hp > 0) {
      const amount = Math.min(1,battle.foe.qi);
      battle.foe.qi -= amount;
      keepsakeEffect(battle,slots.you,'drain',amount,amount ? '冰痕翻起，散去对手一气。' : '冰痕翻起，对手此时已无气可散。');
    }
    if (battle.you.bridgeHeld === battle.turn - 1) {
      pulseWard(battle.you,24,slots.you);
      keepsakeEffect(battle,slots.you,'ward',24,'螯扣裂处，本息护体 +24。');
    }
    treasureOpening(battle, slots.you);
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
    if (battle.treasure) treasureDuring(battle, hits, slots.you);
    if (battle.rules >= 8) {
      resolveUnion(battle, hits, slots.you);
      resolveMandate(battle, hits, slots.you);
      skyStrike(battle, hits, slots.you);
    }
    actEcho(battle, 'guard');
    if (battle.rules >= 7) {
      releaseImprint(battle, hits);
      releaseLineage(battle, hits, slots.you);
    }
  }
  applyHits(battle, hits);
  if (battle.rebounds) {
    const rebounds = battle.rebounds.filter(hit => battle[hit.side].hp > 0 && battle[other(hit.side)].hp > 0);
    delete battle.rebounds;
    for (const hit of rebounds) log(battle, 'recoil', hit.side, '回澜借重击反震 ' + hit.amount + '。', { item: hit.item, slot: hit.slot, amount: hit.amount });
    if (battle.treasure?.keepsake === 'bridgeCrab' && !battle.you.bridgeHeld && rebounds.some(hit => hit.side === 'you')) {
      battle.you.bridgeHeld = battle.turn;
    }
    applyHits(battle, rebounds);
  }
  tideIntervention(battle,slots.you);
  if (judge(battle)) return battle;
  actEcho(battle, 'strike');
  if (judge(battle)) return battle;
  const attacks = [];
  for (const side of sides) {
    const enemy = battle[other(side)];
    if (side === 'foe' && battle.foe.hp === 0 && keepsWatch(battle)) continue;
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
      const stoneDamage = battle.rules >= 6 && (Object.hasOwn(LATE_ARENAS, battle.id) || Object.hasOwn(RIFT_ARENAS, battle.id) || Object.hasOwn(SKY_ARENAS, battle.id)) && battle.path === 'stone' ? 11 : 8;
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
  if (battle.treasure) {
    treasureAfter(battle, slots.you);
    if (judge(battle)) return battle;
  }
  if (battle.rules >= 10) {
    settlePoison(battle);
    if (judge(battle)) return battle;
  }
  if (keepsWatch(battle) && settleWatch(battle, slots.you)) return battle;
  checkFurnace(battle);
  const limit = battle.limit ?? ARENAS[battle.id].max;
  if (battle.turn >= 25 && limit > 8) {
    const pressure = 8 + (battle.turn - 25) * 3;
    for (const side of sides) battle[side].hp = Math.max(0, battle[side].hp - pressure);
    log(battle, 'pressure', 'foe', '周天灵压加深，双方均失' + pressure + '血。');
    if (judge(battle)) return battle;
  }
  if (battle.turn === limit) {
    if (battle.tideAlly) {
      const safe = battle.id === 'tideBeacon' && battle.you.hp >= 30;
      [battle.phase, battle.reason] = safe ? ['win','tide-hold'] : ['loss','tide-missed'];
      return battle;
    }
    if (battle.sky?.kind === 'wind' || battle.sky?.kind === 'gate') {
      [battle.phase, battle.reason] = ['loss', 'objective-time'];
      return battle;
    }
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
  const before = battle.rules >= 10 ? { you: battleStatus(battle.you, battle.turn - 1), foe: battleStatus(battle.foe, battle.turn - 1) } : null;
  resolveBeat(battle);
  (battle.history ??= []).push({ turn: battle.turn, qi: battle.you.qi, enemyQi: battle.foe.qi, hpBefore, enemyHpBefore,
    ...(before ? { before, after: { you: battleStatus(battle.you, battle.turn), foe: battleStatus(battle.foe, battle.turn) } } : {}) });
  return battle;
}

const SLOT_OUTCOMES = new Set(['qi', 'charge', 'empty', 'dry', 'sealed', 'cast', 'skip', 'frostStop']);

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
  const tactics = rows.findLast(event => ['poisonBloom', 'poisonBurst', 'recoil', 'poisonMark', 'cleanse'].includes(event.type));
  const element = rows.findLast(event => ['burnMark', 'burnGone', 'frostStop', 'frostBreak', 'frostMark', 'burnTick'].includes(event.type));
  if (element) return { text: (element.side === 'you' ? '我方 · ' : '敌方 · ') + element.text,
    tone: (element.type === 'frostStop' ? element.side === 'foe' : element.side === 'you') ? 'good' : 'danger' };
  if (tactics && !['guard', 'lesson'].includes(battle.id)) return { text: (tactics.type === 'cleanse' ? (tactics.side === 'you' ? '我方 · ' : '敌方 · ') :
    (tactics.side === 'you' ? '我方 → 敌方 · ' : '敌方 → 我方 · ')) + tactics.text, tone: tactics.side === 'you' ? 'good' : 'danger' };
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

  if (battle.sky && SKY_ARENAS[battle.id]?.objective) {
    const turnRows = battle.events.filter(event => event.type === 'omen');
    const pivotal = turnRows.find(event => event.missed) ?? turnRows.at(-1);
    const arena = SKY_ARENAS[battle.id];
    const text = battle.reason === 'lightning' ? '雷已过去，但两次落雷中有一击没有挡足 24 点。' :
      battle.reason === 'lamp-out' ? '灯芯耗尽，未能守到第八息。' :
      battle.reason === 'objective-time' ? '十六息已尽，对手仍有 ' + battle.foe.hp + ' 气血。' :
      won ? '已完成本局目标，余 ' + battle.you.hp + ' 气血。' : '本体倒下，劫象尚未结束。';
    return report(pivotal?.turn ?? turn, text, (pivotal ? pivotal.text + ' ' : '') + arena.notes[1]);
  }
  if (battle.rules >= 10 && battle.reason === 'double') return report(turn, beat(turn) + '双方同息倒下，判平。');
  if (battle.rules >= 11 && (Object.hasOwn(ELEMENT_DUELS, battle.id) || battle.id === 'kiln')) {
    const burn = you.find(event => event.type === 'burnMark');
    const crystal = you.find(event => event.type === 'frostMark');
    const fracture = you.find(event => event.type === 'frostBreak');
    const stopped = battle.events.find(event => event.type === 'frostStop' && event.side === 'foe');
    const wash = battle.events.find(event => event.type === 'cleanse' && event.side === 'foe' && event.removed);
    const remaining = '你剩 ' + battle.you.hp + ' 气血，敌剩 ' + battle.foe.hp + '。';
    const extinguished = battle.events.find(event => event.type === 'burnGone' && event.side === 'you' && event.turn > (burn?.turn ?? turn));
    if (extinguished) return report(extinguished.turn, beat(extinguished.turn) + '寒针熄灭了你在' + beat(burn.turn) +
      '点燃的火毒。' + remaining, '要连用冰火，先让霜封截住重击，再出卷焰灯。', extinguished.slot);
    if (burn) return report(burn.turn, (stopped?.turn === burn.turn ? beat(stopped.turn) + stopped.text + ' 同息点燃。' :
      beat(burn.turn) + '先点燃。') + '火毒共灼去 ' +
      you.filter(event => event.type === 'hit' && event.effect === 'burnTick').reduce((sum, event) => sum + hitLoss(event), 0) +
      ' 气血。' + remaining, '');
    if (board.includes('ember') && wash) return report(wash.turn, beat(wash.turn) + '洗露先洗去 ' + wash.removed +
      ' 层毒，卷焰灯来不及点燃。' + remaining, '把卷焰灯移到洗露前一格，并留足 2 气。', board.indexOf('ember'));
    if (stopped) return report(stopped.turn, beat(stopped.turn) + stopped.text + (fracture ? beat(fracture.turn) + fracture.text : '') + remaining,
      '霜封只管下一息的一次攻招。趁霜壳还在接剑或雷。', crystal?.slot);
    if (crystal) return report(crystal.turn, beat(crystal.turn) + '结霜，下一息没有可截的攻招。' + remaining,
      '把凝霜针摆在敌方重击前一格。', crystal.slot);
  }
  if (battle.rules >= 10) {
    const finalHit = battle.events.find(event => event.type === 'hit' && event.target === 'body' && event.defeated &&
      event.turn === turn && event.side === (won ? 'you' : 'foe'));
    const washed = battle.events.find(event => event.type === 'cleanse' && event.side === 'foe' && event.removed);
    const poisonFinish = finalHit?.effect.startsWith('poison');
    if (poisonFinish && won) {
      const dryWash = battle.events.find(event => event.side === 'foe' && event.type === 'dry' && event.item === 'cleanse');
      const detail = dryWash ? beat(dryWash.turn) + '敌方少 ' + dryWash.missing + ' 气，未能再次净化。' : '';
      return report(turn, detail + beat(turn) + (finalHit.effect === 'poisonBloom' ? '满毒发作，击倒对手。' :
      finalHit.effect === 'poisonBurst' ? '绛雾引抢先引爆，击倒对手。' : '毒蚀击倒对手。') + '你剩 ' + battle.you.hp + ' 气血。', '', finalHit.slot);
    }
    if (!won && washed) return report(washed.turn, beat(washed.turn) + '对手先洗去 ' + washed.removed + ' 层毒，发作倒数中断。',
      '把绛雾引放到净化前一格，留 2 气。也可等洗露过后重新叠毒。', board.indexOf('fuse') < 0 ? (washed.turn - 2) % board.length : board.indexOf('fuse'));
    if (!won && poisonFinish) return report(turn, beat(turn) + '敌毒耗尽你的气血。',
      '把洗露盏移到发作当息或之前，先洗掉层数与倒数。', (turn - 1) % board.length);
    const rebound = you.find(event => event.type === 'recoil');
    if (won && rebound) return report(rebound.turn, beat(rebound.turn) + '卡住重击。' + rebound.text, '', rebound.slot);
    if (!won && finalHit) {
      const shield = board.indexOf('mirror');
      const attacker = ITEMS[finalHit.item]?.name ?? ({ guard:'芦卫', bee:'灵蜂', split:'灵蜂', stone:'石傀', skyBolt:'天雷' })[finalHit.effect] ?? '对手';
      return report(turn, beat(turn) + attacker + '击倒了你，敌余 ' + battle.foe.hp + ' 血。' +
        (battle.foe.poison?.due === turn ? '本息先倒下，敌毒来不及发作。' : ''),
        '查看敌情，让护身镜覆盖两次重击。回澜盾要压在直击当息。', shield >= 0 ? shield : (turn - 1) % board.length);
    }
  }
  if (Object.hasOwn(LATE_ARENAS, battle.id) || Object.hasOwn(SKY_ARENAS, battle.id)) {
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
  reserve: { name: '留息', text: '耗尽灵气发动此器时，回 1 气。每战一次。', items: ['twig', 'vine', 'tide', 'hive', 'bell', 'drum', 'incense', 'stone', 'flag', 'mirror', ...NEW_RELICS, ...POISON_RELICS, ...ELEMENT_RELICS] },
  rain: { name: '叠墨', text: '每战第一次悬河符落雨时，符伤 +6。', items: ['paper'] },
  spark: { name: '余电', text: '每战首次用鸣钧簪收雷或用劈云锥释出雷纹，雷伤 +6。', items: ['bolt', 'pin'] },
  glaze: { name: '拂霜', text: '每战首次发动此器，获得 5 点护体，护到下一息。', items: ['ink', 'coil', 'cloak', 'jade', 'cleanse', 'frost'] },
  heal: { name: '回春', text: '气血过半损伤后首次发动此器，自己回 6 血。', items: RELICS.filter(id => !ITEMS[id].single) },
};

export const STUDIES = {
  poison: {
    name: '毒修', evidence: '以蚀毒、发作或引爆伤到敌人',
    passive: ['初识 · 入脉', '每战首壶青瘴多添 1 层毒。'],
    branches: {
      linger: ['驻息', '每战首次叠满四层，获得 12 点护体，护到下一息。通玄后 +20。'],
      ignite: ['催发', '每战第一次引爆有毒目标，炸伤 +7。通玄后 +12。'],
    },
  },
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

// The secret trails advance on completed in-game actions.
export const KEEPSAKES = {
  snailLamp: { name:'归涂螺灯', path:'poison', tier:'rare',
    text:'本局第一次点成火毒时，螺灯藏下这缕火。其后三息，若活着的对手被寒针熄火，或残火自然烧尽，添一层新毒。',
    plan:'先用青瘴叠毒，再点卷焰灯。六格起可用寒针主动熄火接毒，并添本息护体。', gear:['venom','ember'] },
  iceLedger: { name:'照冤冰牒', path:'sword', tier:'rare',
    text:'本局第一次用剑碎霜时，记下裂纹。下一息若对手仍活着，冰牒震碎余霜，散对手一气。',
    plan:'让凝霜针打中本体，接一柄剑。散气能截断下一件高耗法器。', gear:['frost'] },
  bridgeCrab: { name:'负桥螯', path:'stone', tier:'rare',
    text:'每局一次。你用回澜盾实挡雷锤重击并返震时，石蟹扣住裂口，为下一息添 24 护体。',
    plan:'可在「潮前再约」接第六息重槌，或在「归港再问·潮」接第三息涌浪。把回澜盾放到那一息。', gear:['brace'] },
};

const secretTrailEntry = (id, title, art, routes, text, choices, hint, extra = {}) =>
  ({ id, title, art, routes, text, choices, hint, ...extra });

const secretChoice = (id, name, detail, note, effects = {}) => ({ id, name, detail, note, ...effects });

const secretRoad = ['river','convoy'];
const secretMountain = ['hills','retreat'];
const secretCombat = ['battle','hills'];

const secretStories = [
  [
    secretTrailEntry('snail', '壳里一豆灯', 'snailLamp', secretRoad,
      ({months}) => '渡船底的苇绳绞住一只黑螺。每逢漏水，壳里便亮一下。' +
        (months < 360 ? '阿芦蹲在船边看了很久。' : '掌舵人提灯照向水面。') +
        '岸上药客认得这类螺，说若连壳入药，灯能亮一冬。',
      [
        secretChoice('free','拆绳，放它回水','赔给船家一枚灵石。','你拆苇绳放螺。它用触角碰了碰你的手，拖一星火游往背流处。',{stones:1}),
        secretChoice('keep','用湿瓦搭一间小屋','在渡口留一处浅水窝，等它自己离开。','螺在瓦底自行钻走，给你剩下一圈烫手的泥纹。'),
      ], '留意背水岸上的螺纹。过几年再寻，或从山里带回些见闻。'),
    secretTrailEntry('snailShoal', '退水后两道光', 'snailLamp', secretMountain,
      ({months, records}) => (months - records.snail.month >= 132 ? '十余年后' : '再访旧渡时') +
        '，一群黑螺围住冷灶。浅滩漂着上游药窑的青沫；背流的螺壳亮，顺流的壳一碰就冷。一只大的用触角碰你的手。',
      [
        secretChoice('backflow','顺着亮壳逆水查','踮过冷灶旁三块没入水的青砖。','活螺引你摸到旧窑的暗孔。青沫入水便冷，暗孔里却有尚活的火。'),
        secretChoice('downstream','循青沫往下游','先查那一道最显眼的水痕。','下游只见死火。撑船人从你鞋底剥下一只活螺，放回了背水的砖孔。'),
      ], '螺往背流去，窑火却顺流走。回旧渡时看哪一处还暖。', {gap:96}),
    secretTrailEntry('snailKiln', '窑心留余火', 'snailLamp', secretRoad,
      '落潮露出一寸窑心。黑螺浮成一盏灯，热只在背流的那半边。火已够一屋人煮粥，也够给一位行人带一盏灯。',
      [
        secretChoice('public','留下整炉火，给渡口煮粥','后来的旅人可以在这里吃顿热饭。','渡口开出小粥棚。后人添柴前总把第一勺水泼向背流处。',{favorGain:3}),
        secretChoice('channel','开背流小槽，借一缕余火','灵石压槽，水一直能过。','撑船人用船桨量了水槽。螺灯在你掌中转了一圈，仍朝着回渡的方向。',{
          stones:2, reward:'snailLamp', needs:['snailShoal','backflow']}),
        secretChoice('recheck','等退水，再探背流','得辨清活火，才敢在暗孔开槽。','你在冷灶旁刻下记号，下次从这里找亮壳。',{
          missing:['snailShoal','backflow'], revisit:'snailShoal'}),
      ], '熬下一锅粥时，船家会把第一勺水倒向背流。', {gap:12}),
    secretTrailEntry('snailGift','粥棚借灯','snailLamp', secretRoad,
      '粥棚的人用旧壳烧出新灯。潮过七回，窑火一直未冷。他们把头一盏装进湿苇篓，请你亲手提走。',
      [
        secretChoice('gift','提灯回洞','每季把灯在活水里洗一回。','粥棚里有灯，你也带了一盏。此后头一锅水总为借宿的人留着。',{reward:'snailLamp'}),
        secretChoice('lampstand','挂在夜渡的桩上','连夜行船的人能看见背流口。','归涂灯有了新的去处。夜渡从此认那一星暖色。'),
      ], '', {gap:24, after:['snailKiln','public']}),
  ],
  [
    secretTrailEntry('salt', '雪封盐账', 'iceLedger', secretRoad,
      '霜夜，有人把药盐短少栽给十九岁的抄账学徒宋未晞。盐票盖着红印，船账却记载那一班渡船被冻在北汊。',
      [
        secretChoice('mirror','拓一份底印','买纸留下原票的纹理。','你把印拓在纸背。未晞指出，旧印缺一角，票上的印却四角齐全。',{stones:2}),
        secretChoice('testify','担保未晞，暂缓处分','用自己在渡口的一份信誉作保。','未晞没被逐出柜房。她把最后一张船牌缝进旧衣，约你待化雪再看。',{favor:1}),
        secretChoice('believe','照红印作证','依现有凭证作答。','未晞离开药柜。临去时她在台阶上放了只旧印匣，没有讨回清白。'),
      ], '一枚印能翻面，两份账却未必相认。去北汊找船牌。', {minAge:25, experience:8}),
    secretTrailEntry('saltWake', '冰上倒印', 'iceLedger', secretMountain,
      ({records}) => records.salt.choice === 'believe'
        ? '你在北汊找到未晞委托渔家晾出的旧船牌。角落有一道新刻的印痕，四角俱全；船板上老刻痕则缺一角。'
        : '雪水从盐仓后渗进冻汊。旧船牌浮出冰面，四角齐全的木戳压在私仓麻袋上；船牌上的官印偏缺一角。',
      [
        secretChoice('trace','找压痕的原主','从北汊到盐仓，反着对一遍印。','双印并排，私仓戳终于认得出。未晞请你带她一同回柜，亲手翻页。'),
        secretChoice('hurry','先送药盐过江','付路钱搭渡，为等药的人争一程。','盐渡过去了，旧账仍封存。你将双印留在未晞能找到的窗台。',{stones:2}),
      ], '盐已经过江，谁能亲手翻这本账，还未写定。', {gap:36}),
    secretTrailEntry('saltVerdict', '借霜还名', 'iceLedger', secretRoad,
      '柜房的霜映出一正一倒两枚印。短盐一事可当众复核。未晞把苦练的字留在最后一页，说请你决定，谁去读第一行。',
      [
        secretChoice('open','请未晞翻页，当众对印','留半日听她作证。','药盐退还，旧过销去。未晞截下不会融开的页角，托你以后遇见假印时照一照。',{
          reward:'iceLedger', needs:['saltWake','trace']}),
        secretChoice('verify','去北汊补查印主','有账有票，还缺私仓用印的凭据。','未晞把未签的纸交给你，下次找到印主再开账。',{
          missing:['saltWake','trace'], revisit:'saltWake'}),
        secretChoice('quiet','只把原账送回她手里','账房自此由她接管，她可以自行决定如何追究。','未晞焚去了那张伪票。后来的盐账每册都有两名验印人。',{sand:3}),
      ], '', {gap:12}),
  ],
  [
    secretTrailEntry('bridgePeg', '桥底空榫', 'bridgeCrab', secretCombat,
      '山洪后，桥上压着石灰记号，底下却响着空木声。二十四岁的石匠晏桥想过完这一趟货再修，石缝里伸出半只硬螯。',
      [
        secretChoice('brace','垫自己的硬木撑桥','两枚灵石买木，让人先下桥。','石螯扣住硬木，好像替晏桥按住另一只手。你画下它扣紧的位置。',{stones:2}),
        secretChoice('rope','封住桥，拉一道岸绳','货在岸上过夜，明早从浅滩绕道。','桥上没人。水来时，你听见石螯自桥心扣住两岸。'),
      ], '记住空榫的两声响。下一次进山或斗法后，听第二声从哪来。', {minAge:44, experience:18, sky:true}),
    secretTrailEntry('bridgeStep', '旧桥认足音', 'bridgeCrab', secretCombat,
      ({months,records}) => (months - records.bridgePeg.month >= 96 ? '多年过去，换了石墩，桥还认得你的脚步。' : '你再踏上木桥，第二声叩在对岸。') +
        '桥心的旧榫随雷声退了一寸，石蟹只在雷落后的那一息才扣紧。',
      [
        secretChoice('second','记雷后第二响','在石蟹松钳前把旧榫塞回去。','你听懂了石蟹的守法：挡过头击，还须留手给追来的那一下。'),
        secretChoice('first','在第一声时抽榫','先把桥面的断木换下。','第一阵雷荡开新榫，石蟹却把真正的断处扣住。你欠它一根能吃力的榫。'),
      ], '桥还留着一处空榫。雷过之后再去看。', {gap:96}),
    secretTrailEntry('bridgeRest', '一桥两岸', 'bridgeCrab', secretMountain,
      ({months,records}) => (months - records.bridgePeg.month >= 360 ? '晏家的后人' : '晏桥') +
        '在桥墩补刻了一道水线。石蟹从老榫里褪出一只壳螯。' + (records.bridgeStep.choice === 'first' ? '断榫仍压着桥脚，得先换一根。' : '你按第二声的节拍推榫，桥脚让出了一线。'),
      [
        secretChoice('stay','把空螯嵌在断榫外','石蟹的旧壳留作下一代的护桥记号。','过桥人从此先叩两声才牵马。晏家在榫口给你留了题名的位置。',{sand:3}),
        secretChoice('replace','补榫，收下空螯','待桥安稳，再从水线上取下它。','晏家把这一次修桥记在水线上。空螯带着桥石的温度，替你记住雷后的那一息。',{
          cost: records => records.bridgeStep.choice === 'first' ? 3 : 0, reward:'bridgeCrab'}),
        secretChoice('relisten','再听一次桥声','去掉枯木，等两岸各回一声。','你把空螯按回旧榫，回头从对岸再听一遍。',{
          missing:['bridgeStep','second'], revisit:'bridgeStep'}),
      ], '', {gap:12}),
  ],
];

const secretVignettes = [
  secretTrailEntry('bellFog','雾里数铃','iceLedger', ['retreat','hills','battle'],
    '雾深得看不见渡灯。船上每三声铃后便有两声回铃，今夜却在第二声就有回应。',
    [
      secretChoice('answer','等第三声再答','先数清船铃，免得把人引进暗汊。','船离开暗汊后，众人才发现早响的铃是崖上的回声。',{favorGain:1}),
      secretChoice('lamp','提灯照浅滩','把一盏灯挂在能看见礁石的地方。','雾散后有人送来磨去锋口的灯钩，你将它熔作铭砂。',{sand:1}),
    ], ''),
  secretTrailEntry('richMud','药畦泥哨','bridgeCrab', secretRoad,
    '两株新苗在涨水前低低作响。孩子们把根下的泥孔当哨孔，陆蒲留下两截苇管，问要给谁留。',
    [
      secretChoice('drain','通苇管给药畦泄水','白忙一季也得先护苗。','下次大水前，陆蒲带药童照你的法子多开了两道孔。',{favorGain:1}),
      secretChoice('whistle','烧成泥哨交给巡田人','哨响两声便唤人来搬药苗。','此后药谷只在水上第一股浑色时吹哨。',{sand:1}),
    ], ''),
  secretTrailEntry('paperRain','雨中倒笔','iceLedger', secretMountain,
    '倒在山亭的碑，干的一面空空，雨面反倒有字。一张纸只能拓一面。',
    [
      secretChoice('wet','拓湿面','在亭里等雨停，晾干这一页。','雨痕写的是避山洪的退路，猎人后来照此换了路。',{sand:2}),
      secretChoice('dry','垫纸抬碑','借两枚灵石给路人买杠木。','碑底写着旧亭守夜人名。新亭沿用这份名字。',{stones:2,favorGain:2}),
    ], '', {minAge:24}),
  secretTrailEntry('sparringTea','半盏冷茶','snailLamp', secretCombat,
    '战后收阵，茶摊只剩半盏冷茶。小掌柜说，上一位受伤的修士一文也没欠，只托人记下那记伤他的招。',
    [
      secretChoice('share','给茶添热水，帮他画破绽','用阵脚说明重击来自哪一息。','摊上多了一张画着周天格的茶单。后人学会在重击前留气。',{sand:2}),
      secretChoice('cup','洗净茶盏还回去','把那位客人的茶钱留给下一位。','茶摊留出一张空椅，给每位收阵后腿脚发软的人。',{favorGain:2}),
    ], '', {minAge:38}),
  secretTrailEntry('skyFerry','天门的旧船钉','bridgeCrab', ['battle','retreat','river'],
    '上清苇洲的泊船处，高悬着一枚下界船钉。持灯童子说，抬眼只见星，低头却能看见当年的渡口。',
    [
      secretChoice('yuan','把船钉钉回渡桩','请童子记下下界渡船的名字。','引路簿自此在雁回渡下留一页空白，给后来飞上来的人写。',{favorGain:3}),
      secretChoice('ring','留钉作钟舌','每逢人间涨水，愿这一钟能响。','钟声沿松根落下，惊起下界旧汀一群青雀。',{sand:4}),
    ], '', {ascended:true}),
];

const secretGroups = [...secretStories, ...secretVignettes.map(event => [event])];
const secretEntries = new Map(secretGroups.flat().map(event => [event.id,event]));
const secretTrialChronicles = new WeakSet();
const SECRET_TRIAL_MONTH_LIMIT = 47;
const matchesSecretChoice = (records, condition) => !condition || records[condition[0]]?.choice === condition[1];
const secretChoicesFor = (event, records) => event.choices.filter(choice => !choice.needs || matchesSecretChoice(records,choice.needs))
  .filter(choice => !choice.missing || !matchesSecretChoice(records,choice.missing));
const freshSecrets = () => ({ steps:0, pending:null, since:0, pinned:false, records:{}, holds:{}, archive:{}, equipped:null });
const secretsAvailable = campaign => campaign.board.length >= 4 &&
  Boolean(campaign.done.toad || campaign.foundation || campaign.journey || (campaign.done.guard && campaign.months >= 120));

function secretEligible(campaign, event) {
  if (event.ascended) return Object.keys(campaign.sky?.lineages ?? {}).length > 0;
  return campaign.months >= ((event.minAge ?? 16) - 16) * 12 ||
    (campaign.secrets?.steps ?? 0) >= (event.experience ?? Infinity) || Boolean(event.sky && campaign.journey?.skyward);
}

export function keepsakeIds(campaign) {
  return Object.values(campaign.secrets?.records ?? {}).flatMap(record => record.reward ? [record.reward] : []);
}

export function restoreSecrets(campaign) {
  const old = campaign.secrets;
  const state = freshSecrets();
  const count = (value, limit) => Number.isInteger(value) && value >= 0 && value <= limit ? value : 0;
  state.steps = count(old?.steps, 1_000_000);
  for (const group of secretGroups) for (const event of group) {
    if (!matchesSecretChoice(state.records,event.after)) break;
    const record = old?.records?.[event.id];
    const choice = secretChoicesFor(event,state.records).find(option => option.id === record?.choice && !option.revisit);
    const hold = count(old?.holds?.[event.id], state.steps + 3);
    if (hold) state.holds[event.id] = hold;
    if (!choice) {
      if (event.id === old?.pending) state.pending = event.id;
      else if (old?.archive?.[event.id] === true) state.archive[event.id] = true;
      break;
    }
    state.records[event.id] = {
      choice:choice.id, month:count(record.month, campaign.months), step:count(record.step, state.steps),
      ...(choice.reward ? {reward:choice.reward} : {}),
    };
  }
  state.since = Number.isInteger(old?.since) && old.since >= 0 && old.since <= state.steps ? old.since : Math.max(0, state.steps - 1);
  state.pinned = Boolean(state.pending && old?.pinned === true);
  campaign.secrets = state;
  if (keepsakeIds(campaign).includes(old?.equipped)) state.equipped = old.equipped;
}

export function secretArchive(campaign) {
  return Object.keys(campaign.secrets?.archive ?? {}).map(id => ({ id, title:secretEntries.get(id).title }));
}

function archiveSecret(state) {
  if (state.pending) state.archive[state.pending] = true;
  state.pending = null;
  state.pinned = false;
}

export function visitSecret(campaign, id) {
  const state = campaign.secrets;
  if (!state?.archive[id] || state.pinned || !secretsAvailable(campaign)) return false;
  archiveSecret(state);
  delete state.archive[id];
  state.pending = id;
  state.since = state.steps;
  return true;
}

export function secretEvent(campaign) {
  const state = campaign.secrets;
  const event = secretEntries.get(state?.pending);
  if (!event || !secretsAvailable(campaign)) return null;
  const context = {months:campaign.months, records:state.records};
  return {
    ...event, text:typeof event.text === 'function' ? event.text(context) : event.text,
    choices:secretChoicesFor(event,state.records).map(choice => {
      const stones = choice.cost?.(state.records) ?? choice.stones ?? 0;
      return {...choice, stones, affordable:campaign.stones >= stones && campaign.favor >= (choice.favor ?? 0)};
    }),
  };
}

export function secretHint(campaign) {
  const state = campaign.secrets;
  if (!secretsAvailable(campaign) || !state) return '';
  const held = Object.keys(state.holds).find(id => !state.records[id]);
  if (held) return '暂别的缘分仍在。再走几程，也会遇见。';
  const latest = secretStories.map(group => group.filter(event => state.records[event.id]).at(-1))
    .filter(event => event?.hint && (!state.records.snailKiln || event.id !== 'snailKiln' || state.records.snailKiln.choice === 'public'))
    .sort((a,b) => state.records[b.id].step - state.records[a.id].step)[0];
  if (secretTrialChronicles.has(campaign) && latest?.id === 'snail') return '退水后再看背水岸上的螺纹。';
  return latest?.hint ?? '';
}

function encounterStep(campaign, route, hash) {
  if (!secretsAvailable(campaign)) return null;
  const state = campaign.secrets ??= freshSecrets();
  state.steps = Math.min(1_000_000, state.steps + 1);
  const preview = secretTrialChronicles.has(campaign);
  if (state.pending) {
    if (preview || state.pinned || state.steps - state.since < 2) return null;
    archiveSecret(state);
  }
  const seed = campaign.growth?.seed ?? 'old-ferry';
  const cycle = hash(seed + '/encounter-month') % 2 + 2;
  const pool = [];
  for (const group of secretGroups) {
    const snailTrail = group === secretStories[0];
    if (preview && !snailTrail && group[0].id !== 'richMud') continue;
    const next = group.findIndex(event => !state.records[event.id]);
    if (next < 0) continue;
    const event = group[next];
    if (state.archive[event.id] || !matchesSecretChoice(state.records,event.after) || !secretEligible(campaign,event) || (state.holds[event.id] ?? 0) > state.steps) continue;
    const previous = next ? state.records[group[next - 1].id] : null;
    const travelled = previous ? state.steps - previous.step : state.steps;
    const due = preview || campaign.months - (previous?.month ?? 0) >= (event.gap ?? 0);
    const matching = event.routes.includes(route);
    if (previous) {
      if (travelled < 1 || (!due && travelled < cycle + 2) || (!matching && travelled < 2)) continue;
    } else if (!event.ascended && !(campaign.journey && state.steps === 1) &&
        (state.steps < cycle || !matching && state.steps < cycle + 1)) continue;
    const recent = Object.values(state.records).some(record => record.step === state.steps - 1);
    if (!previous && !event.ascended && recent) continue;
    const weight = hash(seed + '/' + state.steps + '/' + event.id) % 100;
    const overdue = previous && travelled >= cycle + 3;
    pool.push({event, priority:weight + (preview && snailTrail ? 150 : overdue ? 100 : previous ? 27 : 0) +
      (matching ? 23 : 0) + (event.ascended ? 50 : 0)});
  }
  pool.sort((a,b) => b.priority - a.priority);
  const event = pool[0]?.event;
  if (event) {
    state.pending = event.id;
    state.since = state.steps;
  }
  return event;
}

function takeSecret(campaign, id, option) {
  const event = secretEvent(campaign);
  if (event?.id !== id) return null;
  const state = campaign.secrets;
  if (option === 'pin' || option === 'unpin') {
    state.pinned = option === 'pin';
    state.since = state.steps;
    return { note:state.pinned ? '已钉住这桩奇缘。' : '已解钉，再走两程可在待访里找到。', quiet:true };
  }
  if (option === 'archive') {
    archiveSecret(state);
    return { note:'已留记号，可从年谱待访回来。' };
  }
  if (option === 'defer') {
    state.holds[id] = state.steps + 3;
    state.pending = null;
    state.pinned = false;
    return { note:'你在路口留了个记号，隔几程再来。' };
  }
  const choice = event.choices.find(entry => entry.id === option && entry.affordable);
  if (!choice) return null;
  state.pending = null;
  state.pinned = false;
  delete state.holds[id];
  if (choice.revisit) {
    delete state.records[choice.revisit];
    state.holds[choice.revisit] = state.steps + 2;
    return choice;
  }
  state.records[id] = {
    choice:option, month:campaign.months, step:state.steps, ...(choice.reward ? {reward:choice.reward} : {}),
  };
  campaign.stones -= choice.stones;
  campaign.favor += (choice.favorGain ?? 0) - (choice.favor ?? 0);
  return choice;
}

export function equipKeepsake(campaign, id) {
  if (!campaign.secrets || id !== null && !keepsakeIds(campaign).includes(id)) return false;
  campaign.secrets.equipped = id;
  return true;
}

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
  { id: 'echo', title: '一束苇丝的回信', text: '渡口留存着你为蜂箱织的苇丝。河灯旁那群野蜂已换了几代，照管蜂箱的人把蜂纹铸在铃舌上。',
    choices: [
      { id: 'bell', name: '收下祖传蜂纹铃', gear: ['bell', 'return'], study: ['swarm', 2] },
      { id: 'share', name: '把铃留给渡口药童', study: ['swarm', 3], sand: 3 },
    ] },
];

const TRAIL_BY_ID = Object.fromEntries(TRAILS.map(event => [event.id, event]));
const stoneScenes = {
  alu: {
    pledge:'把织好的苇丝交给阿芦。她请你过些年再来看河灯。',
    accepted:'阿芦把苇丝系在灯下，托你过些年再来。',
    echo:'灯下的苇丝已经晒干。阿芦请补铃匠照绳结打了一枚蜂纹铃，把它搁在渡棚等你。',
    bell:'阿芦把蜂纹铃递给你。',
    shared:'你把铃留在渡棚，请阿芦转交药童。',
  },
  ating: {
    first:'阿汀取出祖母封存的砺石和苇丝。你可以磨剑，或替渡灯织一道护蜂绳。',
    pledge:'把织好的苇丝交给阿汀，请掌桨一家照祖母的旧法补灯，过三年回渡验绳。',
    accepted:'阿汀将护蜂绳系在灯下，把归来看灯的日子记进舟簿。',
    echo:'掌桨一家照舟簿验过灯绳。补铃匠沿你织的苇结刻出蜂纹，把铃和回信装进旧木匣。',
    bell:'掌桨人照舟簿把蜂纹铃交给你。',
    shared:'你请掌桨人将蜂纹铃交给药棚。',
  },
  empty: {
    first:'空渡桩系着一只木屉。砺石底下压着苇丝和阿芦的旧信，信里请你磨剑或替渡灯织一道护蜂绳。',
    pledge:'照旧信把织好的苇丝系在空渡桩，让守灯人接过去补灯，过三年再查桩上的回信。',
    accepted:'你将护蜂绳系上空渡桩，留下年谱上的姓名给守灯人。',
    echo:'药棚的守灯人巡岸时认出苇绳上的名字，照旧信修了灯。补铃匠把蜂纹刻在铃舌上，用油布包好，挂回渡桩。',
    bell:'你在空渡桩解开油布，取走蜂纹铃。',
    shared:'你把包好的蜂纹铃留给药棚守灯人。',
  },
};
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
  if (old?.poisonKit === true) growth.poisonKit = true;
  if (old?.elementKit === true) growth.elementKit = true;
  if (growth.poisonKit) for (const id of Object.keys(POISON_ARENAS)) if (old?.won?.[id] === true) growth.won[id] = true;
  if (['talisman', 'thunder'].includes(old?.gift)) growth.gift = old.gift;
  campaign.growth = growth;
  if (growthAvailable(campaign) && old?.studyLedger !== 1 && !growth.ready) {
    const credited = [];
    for (const path of Object.keys(STUDIES)) {
      const years = campaign.mastery[path];
      if (!Number.isFinite(years) || years <= 0) continue;
      const months = Math.floor(years * 12 + 1e-6);
      const progress = pathStudy(campaign, path);
      const points = Math.min(8, Math.floor(months / 12));
      if (points > progress.points) {
        growth.study[path] = { ...growth.study[path], points, branch:progress.branch };
        credited.push(STUDIES[path].name + '补记 ' + (points - progress.points) + ' 心得');
      }
      growth.trained[path] = Math.max(growth.trained[path], months % 12);
    }
    if (credited.length) chronicle(campaign, '旧年谱核对已修年岁：' + credited.join('、') + '。');
  }
  growth.studyLedger = 1;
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
  const stages = ['','初识','分途，可自行择一分支','通玄，所选分支加强'];
  for (let level = progress.level + 1; level <= studyLevel(progress.points + learned); level++) {
    chronicle(campaign, STUDIES[path].name + ' · ' + STUDY_LEVELS[level] + ' 心得，' + stages[level] + '。');
  }
  return message;
}

export function selectStudy(campaign, path, branch = null) {
  if (!growthAvailable(campaign) || !Object.hasOwn(STUDIES, path) || (path === 'poison' && !campaign.growth?.poisonKit)) return false;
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
  const growth = campaign.growth;
  const echoDue = growth?.pledgeMonth != null && age(campaign) >= 36 && campaign.months - growth.pledgeMonth >= 36 && !growth.seen.echo;
  const event = TRAIL_BY_ID[echoDue ? 'echo' : growth?.pending];
  if (!event) return null;
  const scene = stoneScenes[ferryEra(campaign).captain];
  const text = event.id === 'first' ? scene.first ?? event.text : event.id === 'echo' ? scene.echo : event.text;
  return { ...event, text, choices: [...event.choices, { id: 'leave', name: '谢过离开', sand: 1 }].map(option => ({
    ...option, result: eventGear(campaign, event, option),
    ...(option.pledge ? { detail:scene.pledge, note:scene.accepted } : {}),
    ...(event.id === 'echo' ? { note:option.id === 'bell' ? scene.bell : option.id === 'share' ? scene.shared : '你读完回信，把铃留在原处。' } : {}),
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

function considerSecret(campaign, route) {
  const event = encounterStep(campaign, route, seedHash);
  if (event) chronicle(campaign, '路过「' + event.title + '」，可改日拜访。');
}

export function resolveSecret(campaign, id, choice) {
  const selected = takeSecret(campaign,id,choice);
  if (!selected) return null;
  if (selected.quiet) return selected;
  if (selected.sand) sand(campaign,selected.sand);
  if (selected.reward) {
    const item = KEEPSAKES[selected.reward];
    for (const gear of item.gear) if (!campaign.inventory[gear]) addRelic(campaign,gear);
    chronicle(campaign, selected.note + '结得奇珍「' + item.name + '」。');
  } else chronicle(campaign,selected.note);
  return selected;
}

export function resolveEncounter(campaign, id, choice) {
  const event = encounterNow(campaign);
  const option = event?.id === id && event.choices.find(entry => entry.id === choice);
  if (!option?.affordable) return '';
  const growth = campaign.growth;
  growth.seen[id] = choice;
  growth.last = id;
  if (growth.pending === id) growth.pending = null;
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
  const entry = message + '。' + (option.note ?? '');
  chronicle(campaign, entry);
  return option.note ? entry : message;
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
    lateRun: false, conclusion: null, scouts: {}, growth: { ...freshGrowth(String(seed)), studyLedger:1 },
  };
}

export function age(campaign) {
  return 16 + Math.floor(campaign.months / 12);
}

export function ferryEra(campaign) {
  const year = age(campaign);
  const repaired = campaign.choice.boat === 'repair';
  const captain = year < 66 ? 'alu' : campaign.boatBond ? 'ating' : 'empty';
  if (year < 36) return { captain, repaired, shore:'landing', text:'矮苇边一座渡棚，阿芦认水也认人。' };
  if (year < 66) return { captain, repaired, shore:'market', text:repaired ? '新木补在旧船肋上，药棚从苇边扩到石阶。' : '苇滩没到旧船边，赶集的人在新药棚候渡。' };
  const boat = captain === 'ating' ? '阿汀接了桨' + (repaired ? '，还能看见你钉的船板。' : '，把旧桨安在新舟。') : '旧船空系芦荡，阿芦的来信留在渡桩。';
  if (year < 100) return { captain, repaired, shore:'market', text:boat };
  const sect = campaign.frontier?.sect && SECTS[campaign.frontier.sect]?.name;
  return { captain, repaired, shore:sect ? 'sect' : 'ruin', text:boat + (sect ? sect + '沿石阶设了巡药亭。' : '集棚已散，旧山门石柱间又生出一片芦苇。') };
}

export function ferryGift(campaign) {
  const { captain } = ferryEra(campaign);
  if (captain === 'ating') return { title:'掌桨人家的赠匣', handoff:'掌桨一家从祖母的旧木匣取出钥匙，连同阿芦留下的名单一起交还。',
    opened:'掌桨一家把阿芦留下的名单收回木匣，在你的名字旁添了一个小小的狐爪印。' };
  if (captain === 'empty') return { title:'空渡桩的留匣', handoff:'空渡桩的油布里裹着钥匙和阿芦的信。宝舍照信上的名字验封。',
    opened:'宝舍把阿芦的旧信重新包好，钥匙旁留了一枚白狐踩出的泥印。' };
  return { title:'渡口的一只箱', handoff:'阿芦把钥匙交给你。',
    opened:'你拆开阿芦留下的绳结，箱边的白狐也跟了上来。' };
}

function payCropService(campaign) {
  const service = campaign.choice.cropService;
  if (!service || !campaign.choice.market || campaign.choice.cropPaid) return;
  campaign.choice.cropPaid = true;
  if (service === 'nursery') {
    campaign.favor += 2;
    chronicle(campaign, '陆蒲将护苗法写进药方，药棚补记两份贡献，可用来换主药。');
  } else {
    campaign.stones += 2;
    chronicle(campaign, '渡口商客照旧账付清蟾蜕赶集钱：两枚灵石。');
  }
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

export function grantPartyReward(campaign, grant) {
  if (!grant) return '';
  if (grant.relic) {
    const duplicate = campaign.inventory[grant.relic] && !ITEMS[grant.relic].single;
    if (duplicate) campaign.stones += 2;
    else addRelic(campaign, grant.relic);
    chronicle(campaign, grant.text + (duplicate ? ' 已有此器，换得两枚灵石。' : ''));
    grant = { ...grant, text:grant.text + (duplicate ? ' 已有此器，换得两枚灵石。' : ' 器囊已收录。') };
  }
  campaign.favor += grant.favor;
  return grant.text + (grant.favor ? ' 贡献 +' + grant.favor + '。' : '');
}

function addYears(years, months) {
  return Math.round((years * 12 + months) * 1e8) / 12e8;
}

export function advanceTime(campaign, months, training = true) {
  if (!Number.isInteger(months) || months < 1) return [];
  const from = campaign.months;
  const oldAge = age(campaign);
  const oldNurture = campaign.nurture.hive;
  const preview = secretTrialChronicles.has(campaign);
  const limit = preview ? SECRET_TRIAL_MONTH_LIMIT : campaign.journey?.beyond ? MAX_MONTHS : campaign.journey ? 3600 : 720;
  campaign.months = Math.min(limit, campaign.months + months);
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
  if (training && months && growthAvailable(campaign) && campaign.growth) {
    const total = (campaign.growth.trained[campaign.path] ?? 0) + months;
    campaign.growth.trained[campaign.path] = total % 12;
    const study = teach(campaign, campaign.path, Math.floor(total / 12));
    if (study) news.unshift(study + '。');
    considerEncounter(campaign, 'retreat', from);
  }
  if (training && (months || campaign.journey || preview)) considerSecret(campaign,'retreat');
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
  if (event === 'market') payCropService(campaign);
  if (event === 'kiln') expandBoard(campaign, 6);
  if (event === 'essence' && growthAvailable(campaign) && campaign.growth && !campaign.growth.ready) {
    campaign.growth.pending = 'first';
  }
  return '';
}

export function canBattle(campaign, id, practice = false) {
  if (Object.hasOwn(TIDE_ARENAS,id)) return false;
  if (Object.hasOwn(SCHOOL_DUELS, id) || Object.hasOwn(ELEMENT_DUELS, id)) return false;
  if (Object.hasOwn(POISON_ARENAS, id)) return Boolean(growthAvailable(campaign) && campaign.growth?.poisonKit);
  if ((!Object.hasOwn(ARENAS, id) && id !== 'guard') || Object.hasOwn(TRIALS, id) || (campaign.conclusion && !campaign.journey)) return false;
  if (id === 'shoalRelay') return practice && keepsakeIds(campaign).includes('snailLamp');
  if (id === 'treasureDuel') return practice && treasureAvailable(campaign);
  if (Object.hasOwn(SKY_ARENAS, id)) return canSkyBattle(campaign, id, practice);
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
  if (Object.hasOwn(TIDE_ARENAS,battle.id)) return '';
  if (Object.hasOwn(POISON_ARENAS, battle.id) && !canBattle(campaign, battle.id)) return '';
  if (battle.practice || ['treasureDuel','shoalRelay'].includes(battle.id) || Object.hasOwn(TRIALS, battle.id) || battle.phase === 'playing' ||
      (campaign.progression && isOpening(battle.id))) return '';
  if (battle.settled) return '';
  const id = battle.id;
  if (SKY_ARENAS[id]) {
    const reward = settleSkyBattle(campaign,battle);
    if (battle.settled) considerSecret(campaign,'battle');
    return reward;
  }
  if (LATE_ARENAS[id] && !canBattle(campaign, id)) return '';
  if (RIFT_ARENAS[id] && (!battle.riftTicket || battle.riftTicket !== riftTicket(campaign, id))) return '';
  battle.settled = true;
  campaign.seen[id] = true;
  campaign.battleCount[id] = (campaign.battleCount[id] || 0) + 1;
  for (const item of battle.you.spent) {
    campaign.inventory[item] = Math.max(0, (campaign.inventory[item] || 0) - 1);
    if (!campaign.inventory[item]) campaign.board = campaign.board.map(id => id === item ? null : id);
  }
  if (RIFT_ARENAS[id]) {
    const message = settleRift(campaign,battle);
    considerSecret(campaign,'battle');
    return message;
  }
  if (id !== 'toad' || campaign.done.toad) considerSecret(campaign,'battle');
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
    if (id === 'toad' && campaign.guidance === true && campaign.battleCount[id] === 1) {
      chronicle(campaign, '阿芦收起余苗，陪你就地换阵，不误时节。');
      return '阿芦给你留了余苗，可以原地换阵再守。';
    }
    advanceTime(campaign, 3, false);
    chronicle(campaign, ARENAS[id].name + '失利，调息一季。');
    return '调息一季。长线器物和修为仍在，此处可以换阵再来。';
  }
  creditSect(campaign, 'duel', id);
  if (['finalTide', 'finalSky'].includes(id)) recordFinal(campaign, battle);
  let study = '';
  const poisonDuel = Object.hasOwn(POISON_ARENAS, id);
  if (battle.growth && !campaign.growth.won[id] && (!campaign.done[id] || poisonDuel)) {
    const actions = battle.events.filter(event => event.side === 'you');
    const trained = {
      sword: actions.some(event => event.type === 'hit' && event.sword && event.target === 'body' && event.lost > 0),
      swarm: actions.some(event => event.type === 'hit' && ['bee', 'split'].includes(event.effect) && event.lost > 0),
      stone: actions.some(event => event.type === 'intercept') ||
        actions.some(event => event.type === 'hit' && event.item === 'flag' && event.lost > 0),
      talisman: actions.some(event => event.type === 'hit' && event.item === 'paper' && event.lost > 0),
      poison: actions.some(event => event.type === 'hit' && (event.effect.startsWith('poison') || event.effect === 'burnTick') && event.lost > 0),
      thunder: actions.some(event => event.type === 'hit' && ['bolt', 'pin'].includes(event.item) && event.lost > 0 ||
        event.type === 'frostBreak' && event.kind === 'thunder' && event.amount > 0),
    };
    if (!poisonDuel || trained.poison) campaign.growth.won[id] = true;
    if (poisonDuel ? trained.poison : trained[battle.path]) {
      study = teach(campaign, poisonDuel ? 'poison' : battle.path, poisonDuel ? 3 : 2);
      if (study) chronicle(campaign, '实战参悟：' + study + '。');
    }
    if (!campaign.done[id] && !Object.hasOwn(LATE_ARENAS, id)) sand(campaign, 1);
  }
  if (!campaign.done[id]) {
    campaign.done[id] = true;
    if (id === 'toad') considerSecret(campaign,'battle');
    const box = grantCache(campaign, LATE_ARENAS[id]?.style === 'spirit' || LATE_ARENAS[id]?.style === 'void' ? 'sky' : 'reed');
    if (Object.hasOwn(POISON_ARENAS, id)) {
      campaign.stones += 5;
      chronicle(campaign, ARENAS[id].name + '得胜。');
      return '首胜得 5 灵石。' + (study ? study + '。' : '');
    }
    if (Object.hasOwn(LATE_ARENAS, id)) return settleJourney(campaign, id, study) + box;
    campaign.stones += { crane: 6, toad: 4, kiln: 6, rival: 8 }[id] || 0;
    campaign.favor += id === 'rival' ? 0 : 2;
    if (id === 'crane' && !campaign.medicine) campaign.medicine = '鹤妖谷亲采';
    if (id === 'toad') {
      const defended = battle.events.some(event => event.side === 'foe' && event.type === 'hit' && event.effect === 'gulp');
      const service = battle.crop === 2 && defended ? 'nursery' : 'harvest';
      campaign.choice.cropService = service;
      chronicle(campaign, service === 'nursery' ? '药童把防扑的护苗阵写进药方，二十六岁到小会领取。' : '断下的蟾蜕有商客求购，二十六岁到小会取赶集钱。');
      payCropService(campaign);
    }
    if (id === 'kiln') addRelic(campaign, 'flag');
    if (id === 'rival') campaign.rivalBond++;
    const growth = ['toad', 'kiln'].includes(id) ? expandBoard(campaign, 6) : '';
    chronicle(campaign, ARENAS[id].name + '得胜。');
    return '入手：' + ARENAS[id].reward + '。' + (growth ? ' ' + growth + '。' : '') +
      (battle.growth ? ' 铭砂 +1。' : '') + (study ? ' ' + study + '。' : '') + box;
  }
  campaign.stones += 1;
  return '复战得一枚灵石。' + (study ? ' ' + study + '。' : '');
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
    considerSecret(campaign,route);
    return '赶上护送小会，得五石与归潮剑。';
  }
  const river = route === 'river';
  const extra = river && campaign.choice.essence === 'gift' ? 2 : 0;
  advanceTime(campaign, river ? 3 : 6, false);
  campaign.stones += (river ? 2 : 4) + extra;
  campaign.favor += river ? 1 : 2;
  chronicle(campaign, river ? (extra ? (age(campaign) < 66 ? '阿芦载你' : '渡船后人照旧舟契载你') + '走旧水路，带回额外两石。' : '沿芦岸采药，稳稳回到渡口。') : '入山循废窑旧路，替陆蒲找齐材料。');
  considerEncounter(campaign, route, from);
  considerSecret(campaign,route);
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

export function claimPoisonKit(campaign) {
  if (!growthAvailable(campaign) || campaign.growth.poisonKit) return false;
  campaign.growth.poisonKit = true;
  for (const id of POISON_RELICS) addRelic(campaign, id);
  teach(campaign, 'poison', 2);
  chronicle(campaign, '陆蒲在洗药汀授你青瘴经，赠试器五件。');
  return true;
}

export function claimElementKit(campaign) {
  if (!growthAvailable(campaign) || campaign.growth.elementKit) return false;
  campaign.growth.elementKit = true;
  for (const id of ELEMENT_RELICS) if (!campaign.inventory[id]) addRelic(campaign, id);
  chronicle(campaign, '陆蒲在洗药汀赠你卷焰灯、凝霜针。');
  return true;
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
    delete campaign.sky;
    delete campaign.journey;
    return campaign;
  }
  const rank = !campaign.foundation ? 'recover' : campaign.done.grandVow ? 'grand' : campaign.done.joinSelf ? 'union' :
    campaign.done.seamGate ? 'void' : campaign.done.weave ? 'spirit' :
    campaign.done.hollowSky ? 'nascent' : campaign.done.steles ? 'gold' : 'foundation';
  const power = restoreBattleRealm({ ...old, rank }, campaign.board);
  // The bonded relic can be moved off the board without discarding its tuning.
  const bond = RELICS.includes(old.bond) && !ITEMS[old.bond].single && campaign.inventory[old.bond] ? old.bond : null;
  campaign.journey = { rank, bond, mode: power?.mode ?? 'breath', echo: power?.echo ?? null,
    goldRoute: Object.hasOwn(JOURNEY_ROUTES.gold, old.goldRoute) ? old.goldRoute : null,
    nascentRoute: Object.hasOwn(JOURNEY_ROUTES.nascent, old.nascentRoute) ? old.nascentRoute : null,
    ...(old.beyond && campaign.done.lantern ? { beyond: true, spiritRoute: restoreRoad('spirit', old.spiritRoute), voidRoute: restoreRoad('void', old.voidRoute) } : {}),
    ...(REALM_RANKS.indexOf(rank) >= 2 ? { field: power?.field } : {}),
    ...(hasRealm({ rank }, 'void') ? { imprint: imprintSetting(old.imprint, campaign.board) } : {}),
    ...(old.skyward && campaign.done.lastFerry ? { skyward: true, unionRoute: restoreRoad('union', old.unionRoute),
      grandRoute: restoreRoad('grand', old.grandRoute) } : {}),
    ...(hasRealm({ rank }, 'union') ? { union: power?.union } : {}),
    ...(hasRealm({ rank }, 'grand') ? { mandate: power?.mandate } : {}) };
  restoreSky(campaign);
  return campaign;
}

export function continueJourney(campaign) {
  if (campaign.journey || !campaign.conclusion || age(campaign) < 76) return false;
  campaign.journey = { rank: campaign.foundation ? 'foundation' : 'recover', bond: null, mode: 'breath', echo: null,
    goldRoute: null, nascentRoute: null };
  chronicle(campaign, campaign.foundation ? '循师父刻在水印里的字，向沉碑峡续行。' :
    (campaign.boatBond ? '阿汀截回了信，把灯递给你。' : '一封旧信随空船靠岸，信中指了补修道基的路。') + '仍可回洞府补齐道基，旧年谱留存。');
  return true;
}

export function journeyStep(campaign) {
  const journey = campaign.journey;
  if (!journey) return null;
  if (journey.rank === 'recover') return { title: '续灯筑基', place: '雁回洞府', style: 'gold',
    text: (campaign.boatBond ? '阿汀带回了信。' : '空渡桩上的灯照出师父的旧信。') + '缺药可替药棚采药，缺修为可闭关；六格周天也可在守苗或废窑之约开启。' };
  if (!journey.goldRoute) return { route: 'gold', title: '沉碑下的半篇丹诀', place: '沉碑峡', style: 'gold',
    text: (campaign.boatBond ? '阿汀在旧船桨上找到了师父的刻记。' : '空船搁浅后，退水露出了师父刻在桨腹的字。') +
      '两条路都能拓全丹诀，所历年岁与带回的法器各异。' };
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
  const emptyFerry = !campaign.boatBond && road === 'river';
  chronicle(campaign, emptyFerry && step.route === 'gold' ? '新药棚翻出空船里一张水图。枯水季循图拓碑，见师父刻下的半篇丹诀。' :
    emptyFerry && step.route === 'nascent' ? '旧渡换了三回岸。槁船朽进泥中，老桨却给渔人立成渡灯，你循灯看见师父少时的倒影。' : route.text);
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
  else if (setting === 'imprint' && hasRealm(journey, 'void')) journey.imprint = imprintSetting(value, campaign.board);
  else if (setting === 'union' && hasRealm(journey, 'union')) journey.union = timedPower(value, campaign.board, ['join']);
  else if (setting === 'mandate' && hasRealm(journey, 'grand')) journey.mandate = timedPower(value, campaign.board, ['ward', 'strike']);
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
export const REALM_RANKS = ['gold', 'nascent', 'spirit', 'void', 'union', 'grand'];
export const hasRealm = (journey, rank) => REALM_RANKS.indexOf(journey?.rank) >= REALM_RANKS.indexOf(rank);
const timedPower = (value, board, kinds) =>
  inBoard(value?.slot, board) && kinds.includes(value.kind) ? { slot: value.slot, kind: value.kind } : null;
export const VOLUME_NAMES = {
  gold: '卷二 · 沉碑问丹', nascent: '卷三 · 月潭归灯', spirit: '卷四 · 苇天织神', void: '卷五 · 星外有渡', union: '卷六 · 松津合影', grand: '卷七 · 九垒问天',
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

Object.assign(JOURNEY_ROUTES, {
  union: {
    river: { name: '在渡口修两岸', years: 84, items: ['mirror', 'lamp', 'vine', 'stone'], stones: 8, sand: 1,
      text: '你与水中的自己各守一岸。八十四年里，船上的人换了三代，船底仍刻着许照水教你的绳结。' },
    ridge: { name: '追向折桨的倒影', years: 112, items: ['mirror', 'pin', 'paper', 'cloak'], stones: 8, sand: 2,
      text: '你循半截旧桨入松津，等了一百一十二年，才见水里的你先解开了师父留下的绳结。' },
  },
  grand: {
    river: { name: '教后人添灯油', years: 106, items: ['cloak', 'tide', 'hive', 'drum'], stones: 8, sand: 2,
      text: '你留在灯原一百零六年。最后一次添灯的是阿芦的后人，她把第一粒苇种放进了灯座。' },
    ridge: { name: '沿雷脉修石垒', years: 132, items: ['cloak', 'lamp', 'coil', 'bolt'], stones: 8, sand: 2,
      text: '你在山脊修了九道石垒。一百三十二年后，雷从石缝入地，第一次没烧去山脚的船棚。' },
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
  if (journey.skyward) return skyStep(campaign);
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
    return '值守完成 · 门功 +2。' + grantCache(campaign, 'reed');
  }
  if (!Object.hasOwn(COMMISSIONS, id) || house.paid[id]) return '';
  const { reward, name } = COMMISSIONS[id];
  house.paid[id] = true;
  house.marks += reward;
  house.earned += reward;
  data.commission = null;
  chronicle(campaign, SECTS[data.sect].name + '交托「' + name + '」，门功 +' + reward + '。');
  return '门功 +' + reward + '，现为' + sectRank(house) + '。' + grantCache(campaign, 'reed');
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
  const box = victory ? grantCache(campaign, 'sky') : run.trail.length >= 2 && stones > 0 ? grantCache(campaign, 'reed') : '';
  data.last = label + ' · ' + stones + ' 灵石，' + powder + ' 铭砂' + material + '。' + box;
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

export const TREASURES = {
  swordKnot: { name:'藏锋剑穗', path:'sword', tier:'fine', text:'本局首次在空格后的下一息成功出剑，追加 16 直击，白狐随这一剑扑出。', plan:'把一格吐纳放在飞剑前。' },
  swordShard: { name:'断璧剑镡', path:'sword', tier:'rare', text:'护身镜首次因承伤破碎，若仍站立，玉刃返击 20 点。', plan:'让镜光恰好被重击打碎。' },
  swarmBell: { name:'回巢雷铃', path:'swarm', tier:'rare', text:'归巢蜂首次返场，引雷直击 22 并添 1 道雷纹。雷隼此时啄雷额外伤 8，且免耗纹。', plan:'让蜂先归巢，再摆雷器或雷隼。' },
  honeyPot: { name:'花酿小瓮', path:'swarm', tier:'fine', text:'花鼓首次催动在场蜂群后，回 2 气。正身合体可用这口余气。', plan:'蜂房在前，花鼓在后，紧接一件高耗器。' },
  stonePlate: { name:'松纹压舱石', path:'stone', tier:'rare', text:'石傀首次拦下一击时，本体另添 20 当息护体。', plan:'在两股攻击同来的息次让石傀守前。' },
  stoneClock: { name:'石城漏刻', path:'stone', tier:'fine', text:'石傀或蓄雷阵旗首次蓄势时回 1 气，并添 10 当息护体。', plan:'把蓄势排在需要存气的位置。' },
  inkTwin: { name:'双鱼墨拓', path:'talisman', tier:'rare', text:'首次悬河符雨落下时，两尾墨鱼另追击 18。', plan:'让符雨越过护镜，或由催墨砚改期。' },
  paperCurtain: { name:'空符帘', path:'talisman', tier:'fine', text:'符雨仍在蓄势时，本局首次空格吐纳便织出 22 当息护体。', plan:'把空格夹在符匣和雷雨之间，抢挡一击。' },
  thunderNeedle: { name:'惊枝引针', path:'thunder', tier:'rare', text:'劈云锥首次真正放出至少 2 道雷纹，余电铺开 23 当息护体。', plan:'让蓄电之后的雷击同息抵住重击。' },
  thunderGourd: { name:'回春雷葫', path:'thunder', tier:'fine', text:'气血有缺时首次空格吐纳，若有雷纹，消 1 道回至多 20 气血。', plan:'留一道余雷，把回气格放在承伤之后。' },
  porcelain: { name:'青瓷暖盏', path:'all', tier:'fine', text:'本体首次承伤至半血以下且仍站立，回至多 21 气血。', plan:'缓冲一记险招，留出继续输出的时机。' },
  pawPact: { name:'同行玉坠', path:'all', tier:'rare', text:'灵宠第一次出手时留下一枚护契，下一息自动添 18 当息护体。', plan:'选出手较早的灵宠，为敌方后续攻势备盾。' },
};

export const PETS = {
  fox: { name:'白狐 · 逐灯', text:'看见你空格后的第一剑便跃斩 14。与藏锋剑穗同出时改为 22。', likes:'藏锋剑穗、飞剑、空格吐纳', cost:0 },
  turtle: { name:'玄龟 · 听石', text:'第三息立壳护主 20。若石傀已在场，改为 30。', likes:'早摆石傀、松纹压舱石', cost:5 },
  hawk: { name:'雷隼 · 剪霁', text:'见至少两道雷纹时消一道，扑击 18。若同息回巢雷铃响，免耗纹并另伤 8。', likes:'回巢雷铃、藏电螺、鸣钧簪', cost:5 },
  deer: { name:'灵鹿 · 含苇', text:'本体首次受伤落到七成或以下且仍站立，回至多 20 气血。', likes:'同行玉坠、护镜、不抢气的阵', cost:5 },
};

export const CACHES = {
  welcome: { name:'渡口赠匣', detail:'四格周天后的赠礼。三选一，另得白狐「逐灯」。', dust:1, pity:0 },
  reed: { name:'青纹宝匣', detail:'正篇与人间试约首胜、秘境携宝、宗门委托。三选一，每三匣必见珍品。', dust:2, pity:3 },
  sky: { name:'云纹宝匣', detail:'秘境首领、过三劫、飞升和仙界试炼。三选一，每两匣必见珍品。', dust:3, pity:2 },
};

const treasurePool = Object.keys(TREASURES);
const petPool = Object.keys(PETS);
export const treasureAvailable = campaign => campaign.board.length >= 4 && Boolean(!campaign.progression || campaign.done.guard || campaign.foundation);
const blankTreasure = () => ({ serial:0, boxes:{ welcome:1, reed:0, sky:0 }, pity:{ reed:0, sky:0 }, dust:0,
  owned:{}, pets:{}, equipped:[null,null], active:null, offer:null, last:null });
export const treasureSlots = campaign => campaign.board.length >= 8 && Object.keys(campaign.treasure?.owned ?? {}).length >= 3 ? 2 : 1;

export function restoreTreasure(campaign) {
  if (!treasureAvailable(campaign)) { delete campaign.treasure; return; }
  const old = campaign.treasure;
  const state = blankTreasure();
  if (old) {
    state.serial = bounded(old.serial, 1_000_000_000);
    for (const tier of Object.keys(CACHES)) state.boxes[tier] = bounded(old.boxes?.[tier], tier === 'welcome' ? 1 : 9999);
    for (const tier of ['reed','sky']) state.pity[tier] = bounded(old.pity?.[tier], CACHES[tier].pity - 1);
    state.dust = bounded(old.dust, 1_000_000);
    for (const id of treasurePool) {
      if (['welcome','reed','sky','exchange'].includes(old.owned?.[id])) state.owned[id] = old.owned[id];
    }
    for (const id of petPool) if (Object.hasOwn(old.pets ?? {}, id)) state.pets[id] = bounded(old.pets[id], 2);
    state.active = Object.hasOwn(state.pets, old.active) ? old.active : null;
    state.equipped = [0,1].map(slot => Object.hasOwn(state.owned, old.equipped?.[slot]) ? old.equipped[slot] : null);
    if (state.equipped[0] === state.equipped[1]) state.equipped[1] = null;
    const shelf = (offer, claimed) => offer && Object.hasOwn(CACHES, offer.tier) && Number.isInteger(offer.serial) &&
      offer.serial > 0 && offer.serial <= state.serial && Array.isArray(offer.relics) && offer.relics.length === 3 &&
      new Set(offer.relics).size === 3 && offer.relics.every(id => Object.hasOwn(TREASURES, id)) &&
      (!claimed || offer.relics.includes(offer.chosen)) ? { tier:offer.tier, serial:offer.serial, relics:offer.relics.slice(),
        ...(claimed ? { chosen:offer.chosen } : {}) } : null;
    state.offer = shelf(old.offer, false);
    state.last = shelf(old.last, true);
    if (Object.hasOwn(state.pets, 'fox') || state.offer?.tier === 'welcome' || state.last?.tier === 'welcome') state.boxes.welcome = 0;
  }
  campaign.treasure = state;
}

function treasureOf(campaign) {
  if (!campaign.treasure && treasureAvailable(campaign)) restoreTreasure(campaign);
  return campaign.treasure;
}

function grantCache(campaign, tier) {
  const state = treasureOf(campaign);
  if (!state) return '';
  state.boxes[tier] = Math.min(9999, state.boxes[tier] + 1);
  return ' · 获' + CACHES[tier].name;
}

export function openCache(campaign, tier) {
  const state = treasureOf(campaign);
  if (!state || !Object.hasOwn(CACHES, tier) || !state.boxes[tier] || state.offer) return false;
  const { pity } = CACHES[tier];
  const serial = state.serial + 1;
  let roll = seedHash((campaign.growth?.seed ?? 'ferry') + '/treasure/' + tier + '/' + serial);
  const relics = [];
  const pick = ids => {
    const candidates = ids.filter(id => !relics.includes(id));
    if (!candidates.length) return;
    roll = (Math.imul(roll, 1664525) + 1013904223) >>> 0;
    relics.push(candidates[(roll >>> 8) % candidates.length]);
  };
  const unowned = treasurePool.filter(id => !state.owned[id]);
  const preferred = treasurePool.filter(id => TREASURES[id].path === campaign.path);
  const rare = treasurePool.filter(id => TREASURES[id].tier === 'rare');
  if (tier === 'welcome') {
    relics.push('swordKnot');
    pick(preferred.filter(id => TREASURES[id].tier === 'fine' && id !== 'swordKnot'));
    if (relics.length === 1) pick(['honeyPot', 'stoneClock', 'paperCurtain', 'thunderGourd']);
    pick(['porcelain','pawPact']);
  } else {
    const forced = state.pity[tier] + 1 >= pity;
    const lucky = roll % (tier === 'sky' ? 2 : 5) === 0;
    if (forced || lucky) {
      pick(rare.filter(id => !state.owned[id]));
      if (!relics.length) pick(rare);
    }
    pick(preferred.filter(id => !state.owned[id] && (TREASURES[id].tier === 'fine' || tier === 'sky')));
    if (!relics.length || !relics.some(id => !state.owned[id])) pick(unowned);
    if (relics.length < 3) pick(treasurePool.filter(id => TREASURES[id].path !== campaign.path && TREASURES[id].tier === 'fine'));
    while (relics.length < 3) pick(treasurePool);
    state.pity[tier] = relics.some(id => TREASURES[id].tier === 'rare') ? 0 : state.pity[tier] + 1;
  }
  state.serial = serial;
  state.boxes[tier]--;
  state.offer = { tier, serial, relics };
  return true;
}

export function claimCache(campaign, serial, id) {
  const state = campaign.treasure;
  const offer = state?.offer;
  if (!offer || offer.serial !== serial || !offer.relics.includes(id)) return '';
  const repeat = Boolean(state.owned[id]);
  if (!repeat) state.owned[id] = offer.tier;
  const dust = CACHES[offer.tier].dust + (repeat ? (TREASURES[id].tier === 'rare' ? 4 : 2) : 0);
  state.dust = Math.min(1_000_000, state.dust + dust);
  if (offer.tier === 'welcome') {
    state.pets.fox = 0;
    if (!state.active) state.active = 'fox';
  }
  state.last = { ...offer, chosen:id };
  state.offer = null;
  chronicle(campaign, '开启' + CACHES[offer.tier].name + '，择「' + TREASURES[id].name + '」。' +
    (offer.tier === 'welcome' ? '逐灯白狐自此同路。' : ''));
  return (repeat ? '重复宝具已化为拓砂' : '收录' + TREASURES[id].name) + ' · 拓砂 +' + dust +
    (offer.tier === 'welcome' ? ' · 白狐已同行' : '') + '。';
}

export const treasureCost = id => TREASURES[id]?.tier === 'rare' ? 7 : 4;

export function exchangeTreasure(campaign, id) {
  const state = campaign.treasure;
  if (!state || !Object.hasOwn(TREASURES,id) || state.owned[id] || state.dust < treasureCost(id)) return false;
  state.dust -= treasureCost(id);
  state.owned[id] = 'exchange';
  chronicle(campaign, '在渡口以拓砂定领「' + TREASURES[id].name + '」。');
  return true;
}

export function equipTreasure(campaign, slot, id) {
  const state = campaign.treasure;
  if (!state || !Number.isInteger(slot) || slot < 0 || slot >= treasureSlots(campaign) ||
    id !== null && !Object.hasOwn(state.owned,id)) return false;
  const previous = state.equipped.indexOf(id);
  if (id && previous >= 0 && previous !== slot) state.equipped[previous] = null;
  state.equipped[slot] = id;
  return true;
}

export function befriendPet(campaign, id) {
  const state = campaign.treasure;
  if (!state || !Object.hasOwn(PETS,id) || id === 'fox' || Object.hasOwn(state.pets,id) || state.dust < PETS[id].cost) return false;
  state.dust -= PETS[id].cost;
  state.pets[id] = 0;
  chronicle(campaign, PETS[id].name + '应约同行。');
  return true;
}

export function trainPet(campaign, id) {
  const state = campaign.treasure;
  const rank = state?.pets[id];
  if (rank == null || rank >= 2 || state.dust < 3 + rank) return false;
  state.dust -= 3 + rank;
  state.pets[id]++;
  return true;
}

export function equipPet(campaign, id) {
  const state = campaign.treasure;
  if (!state || id !== null && !Object.hasOwn(state.pets,id)) return false;
  state.active = id;
  return true;
}

export function newTreasureTrial() {
  const campaign = newGrowthWalk('treasure-practice');
  campaign.board = [null, 'vine', null, 'mirror'];
  campaign.tending = null;
  campaign.inventory = { vine:1, twig:1, mirror:1, hive:1, drum:1 };
  campaign.growth.study = {};
  restoreTreasure(campaign);
  return campaign;
}

export const TREASURE_SETS = {
  fish: { name:'双鱼穿帘', pieces:['inkTwin','paperCurtain'], text:'先织帘，再落符雨。牵开前卫，并截断敌人的蓄势。' },
};

const treasureRelicNeeds = {
  swordShard:['mirror'], swarmBell:['hive','bell'], honeyPot:['hive','drum'], stonePlate:['stone'],
  inkTwin:['paper'], paperCurtain:['paper'], thunderNeedle:['bolt'],
};

export function treasureRehearsal(formation, id, tier, arena = 'treasureDuel') {
  const placed = formation.treasure.equipped.slice();
  const partner = TREASURE_SETS.fish.pieces.find(piece => piece !== id);
  const other = TREASURE_SETS.fish.pieces.includes(id) && placed[0] === partner && treasureSlots(formation) > 1 ? 1 : 0;
  if (!placed.includes(id)) placed[other] = id;
  const pet = formation.treasure.active ?? (tier === 'welcome' ? 'fox' : null);
  const simulated = { ...formation, treasure:{ ...formation.treasure, equipped:placed,
    owned:{ ...formation.treasure.owned, [id]:tier }, active:pet } };
  const battle = runBattle(arena,simulated);
  const base = runBattle(arena,formation);
  const event = battle.events.find(row => row.treasureId === id);
  const requirements = treasureRelicNeeds[id] ?? [];
  const missing = requirements.filter(relic => !formation.inventory[relic]);
  const packing = requirements.filter(relic => formation.inventory[relic] && !formation.board.includes(relic));
  const gain = event?.timing === 'qi' && battle.events.find(row => row.side === 'you' && row.type === 'cast' && row.turn === event.turn + 1 &&
    base.events.some(old => old.side === 'you' && old.turn === row.turn && old.item === row.item && old.type === 'dry'));
  return { battle, base, event, missing, packing, gain, slot:placed.indexOf(id) };
}

export function newSecretTrial() {
  const campaign = newTreasureTrial();
  secretTrialChronicles.add(campaign);
  campaign.growth.seed = 'quiet-shoal';
  campaign.months = 24;
  campaign.done.toad = true;
  campaign.inventory = { ...campaign.inventory, venom:1, ember:1, frost:1, brace:1 };
  campaign.board = [null, null, 'venom', 'ember'];
  for (let trip = 0; trip < 3; trip++) travel(campaign,'river');
  return campaign;
}

export function newRelayLoan(campaign) {
  const loan = newTreasureTrial();
  loan.secrets = structuredClone(campaign.secrets);
  loan.secrets.equipped = 'snailLamp';
  loan.board = Array(6).fill(null);
  loan.inventory = { venom:1, ember:1, frost:1, mirror:1 };
  return loan;
}

export const relayContact = battle => battle.events.find(event => event.treasureId === 'snailLamp' && event.timing === 'relay');

export function restoreBattleTreasure(snapshot) {
  if (!snapshot) return null;
  const relics = Array.isArray(snapshot.relics) ? [...new Set(snapshot.relics.filter(id => Object.hasOwn(TREASURES,id)))].slice(0,2) : [];
  const pet = Object.hasOwn(PETS,snapshot.pet) ? snapshot.pet : null;
  const keepsake = Object.hasOwn(KEEPSAKES,snapshot.keepsake) ? snapshot.keepsake : null;
  return relics.length || pet || keepsake ? { relics, pet, rank:pet ? bounded(snapshot.rank, 2) : 0,
    ...(snapshot.sets === true ? { sets:true } : {}), ...(snapshot.relay === true && keepsake === 'snailLamp' ? { relay:true } : {}),
    ...(keepsake ? {keepsake} : {}) } : null;
}

function treasureSnapshot(campaign) {
  const state = campaign.treasure;
  const equipped = campaign.secrets?.equipped;
  return restoreBattleTreasure({
    relics:state?.equipped.slice(0, treasureSlots(campaign)).filter(id => state.owned[id]),
    pet:state?.active, rank:state?.pets[state?.active], sets:true, relay:campaign.board.length >= 6,
    keepsake:keepsakeIds(campaign).includes(equipped) ? equipped : null,
  });
}

function keepsakeEffect(battle, slot, timing, amount, text) {
  const treasureId = battle.treasure.keepsake;
  log(battle,'realm','you',KEEPSAKES[treasureId].name + ' · ' + text,
    { power:'trinket', treasureId, slot, timing, amount });
}

function rekindlePoison(battle, slot, activeRelay = false) {
  if (battle.you.hp <= 0 || battle.foe.hp <= 0) return;
  poisonTarget(battle,'you',slot,'venom',1);
  if (activeRelay && battle.treasure.relay) {
    pulseWard(battle.you, 12, slot);
    keepsakeEffect(battle,slot,'relay',1,'灯芯亮起：寒针熄火接毒，补一层毒，本息护体 +12。');
  } else keepsakeEffect(battle,slot,'poison',1,'余烬回落，补一层毒。');
}

function trinket(battle, id) {
  return battle.treasure.relics.includes(id) && !battle.you.treasureUsed?.[id];
}

function treasureMove(battle, id, slot, timing, amount, hits, detail = '') {
  const { you } = battle;
  const pet = PETS[id];
  (you.treasureUsed ??= {})[id] = battle.turn;
  if (timing === 'ward') pulseWard(you, amount, slot);
  else if (timing === 'strike') strike(battle, hits, 'you', { effect:pet ? 'pet' : 'trinket', amount, slot, direct:true });
  else if (timing === 'qi') you.qi += amount;
  else if (timing === 'heal') you.hp += amount;
  log(battle, 'realm', 'you', (pet?.name ?? TREASURES[id].name) + ' · ' +
    ({ ward:'护体 +', strike:'直击 ', qi:'回气 +', heal:'回生 +', pact:'护契已结，下一息护体 +' })[timing] + amount + '。' + detail,
    { power:pet ? 'pet' : 'trinket', treasureId:id, slot, timing, amount });
  if (pet && trinket(battle, 'pawPact')) {
    you.treasureUsed.pawPact = battle.turn;
    log(battle, 'realm', 'you', '同行玉坠 · 护契已结，下一息护体 +18。', { power:'trinket', treasureId:'pawPact', slot, timing:'pact', amount:18 });
  }
}

function treasureOpening(battle, slot) {
  const { you, turn } = battle;
  const initial = battle.events.filter(row => row.turn === turn && row.side === 'you');
  const breath = initial.some(row => row.slot === slot && row.type === 'qi' && !row.item);
  if (breath) you.treasureBreath = turn;
  if (trinket(battle, 'stoneClock') && initial.some(row => row.type === 'charge' && ['stone','flag'].includes(row.item))) {
    pulseWard(you, 10, slot);
    treasureMove(battle, 'stoneClock', slot, 'qi', Math.min(1, 4 - you.qi), null, '蓄势护体 +10。');
  }
  if (trinket(battle, 'paperCurtain') && breath && you.sigil?.due >= turn) treasureMove(battle, 'paperCurtain', slot, 'ward', 22);
  if (trinket(battle, 'thunderGourd') && breath && you.hp < you.maxHp && you.volts) {
    you.volts--;
    treasureMove(battle, 'thunderGourd', slot, 'heal', Math.min(20, you.maxHp - you.hp), null, '化去 1 道雷纹。');
  }
  if (you.treasureUsed?.pawPact === turn - 1) {
    pulseWard(you, 18, slot);
    log(battle, 'realm', 'you', '同行玉坠 · 护契生效，本息护体 +18。', { power:'trinket', treasureId:'pawPact', slot, timing:'ward', amount:18 });
  }
  you.treasureVolts = you.volts ?? 0;
}

function treasureDuring(battle, hits, slot) {
  const { you, turn, treasure } = battle;
  const rows = battle.events.filter(row => row.turn === turn && row.side === 'you');
  const cast = item => rows.some(row => row.type === 'cast' && row.item === item);
  const sword = rows.some(row => row.type === 'cast' && ITEMS[row.item]?.kind === 'sword');
  const afterBreath = you.treasureBreath === turn - 1;
  if (sword && afterBreath && trinket(battle, 'swordKnot')) treasureMove(battle, 'swordKnot', slot, 'strike', 16, hits);
  if (trinket(battle, 'swarmBell') && rows.some(row => row.type === 'return')) {
    you.volts = Math.min(3, (you.volts ?? 0) + 1);
    treasureMove(battle, 'swarmBell', slot, 'strike', 22, hits, '牵来一道雷纹。');
  }
  if (trinket(battle, 'honeyPot') && cast('drum') && (!treasure.sets || active(you,'bee',turn).length)) {
    const amount = Math.min(2,4 - you.qi);
    if (amount || !treasure.sets) treasureMove(battle, 'honeyPot', slot, 'qi', amount);
  }
  if (trinket(battle, 'stonePlate') && hits.some(hit => hit.side === 'foe' &&
      hit.intercept && you.units.some(unit => unit.id === hit.target && unit.kind === 'stone'))) {
    treasureMove(battle, 'stonePlate', slot, 'ward', 20);
  }
  if (trinket(battle, 'inkTwin') && hits.some(hit => hit.side === 'you' && hit.item === 'paper')) {
    treasureMove(battle, 'inkTwin', slot, 'strike', 18, hits);
    if (treasure.sets && you.treasureUsed?.paperCurtain) {
      const guards = active(battle.foe, 'guard', turn);
      const interrupted = battle.foe.intent?.due > turn && !battle.foe.intent.broken;
      for (const guard of guards) guard.openUntil = turn + 1;
      if (interrupted) battle.foe.intent.broken = true;
      const effects = [guards.length ? '牵开前卫至下一息' : '', interrupted ? '截断' + ITEMS[battle.foe.intent.item].name : ''].filter(Boolean);
      if (effects.length) log(battle, 'realm', 'you', '双鱼穿帘 · ' + effects.join('，') + '。',
        { power:'trinket', treasureId:'inkTwin', slot, timing:'set' });
    }
  }
  if (trinket(battle, 'thunderNeedle') && cast('bolt') && you.treasureVolts >= 2) treasureMove(battle, 'thunderNeedle', slot, 'ward', 23);
  const { pet, rank } = treasure;
  if (!pet || you.treasureUsed?.[pet]) return;
  if (pet === 'fox' && sword && afterBreath) {
    treasureMove(battle, pet, slot, 'strike', (you.treasureUsed?.swordKnot === turn ? 22 : 14) + rank * 3, hits);
  } else if (pet === 'turtle' && turn === 3) {
    const stone = active(you, 'stone', turn).length;
    treasureMove(battle, pet, slot, 'ward', (stone ? 30 : 20) + rank * 3, null, stone ? '石傀与龟壳齐护。' : '');
  } else if (pet === 'hawk' && you.volts >= 2) {
    const paired = you.treasureUsed?.swarmBell === turn;
    if (!paired) you.volts--;
    treasureMove(battle, pet, slot, 'strike', (paired ? 26 : 18) + rank * 3, hits, paired ? '追随回巢雷铃，未耗雷纹。' : '耗去一道雷纹。');
  }
}

function treasureAfter(battle, slot) {
  const { you, treasure, turn } = battle;
  if (trinket(battle, 'swordShard') && you.board[you.shieldSlot] === 'mirror' &&
    battle.events.some(row => row.turn === turn && row.side === 'you' && row.type === 'shatter') &&
    battle.events.some(row => row.turn === turn && row.side === 'you' && row.type === 'block')) {
    const hits = [];
    treasureMove(battle, 'swordShard', slot, 'strike', 20, hits);
    applyHits(battle, hits);
  }
  const wounded = battle.events.some(row => row.turn === turn && row.side === 'foe' && row.type === 'hit' && row.target === 'body' && row.lost > 0);
  if (!wounded) return;
  if (trinket(battle, 'porcelain') && you.hp <= you.maxHp / 2) {
    treasureMove(battle, 'porcelain', slot, 'heal', Math.min(21, you.maxHp - you.hp));
  }
  if (treasure.pet === 'deer' && !you.treasureUsed?.deer && you.hp <= you.maxHp * .7) {
    treasureMove(battle, 'deer', slot, 'heal', Math.min(20 + treasure.rank * 3, you.maxHp - you.hp));
  }
}

const skyDuels = ['joinSelf', 'joinedCrossing', 'grandVow', 'vowWatch'];
const skyRoutes = Object.keys(ASCENT_ROADS);
const freshSky = () => ({ leg: null, aid: 'breath', serial: 0, plan: null, lineages: {}, best: {} });
const skyTicket = (state, id) => state.serial + '/' + id;

const canContinueSkyward = campaign => Boolean(campaign.journey?.beyond && campaign.done.lastFerry && !campaign.journey.skyward);
const canBeginTribulation = campaign => Boolean(campaign.done.vowWatch && campaign.sky?.leg === null);

export function continueSkyward(campaign) {
  if (!canContinueSkyward(campaign)) return false;
  campaign.journey.skyward = true;
  campaign.sky = freshSky();
  for (const id of ['twig', 'vine', 'mirror', 'cloak', 'lamp', 'stone', 'hive', 'drum']) {
    if (!campaign.inventory[id]) addRelic(campaign, id);
  }
  chronicle(campaign, '在炼虚归藏灯册的最后一页，你发现许照水留的背面墨迹，去双影松津觅另一支桨。');
  return true;
}

function restoreSky(campaign) {
  if (!campaign.journey.skyward) { delete campaign.sky; return; }
  const old = campaign.sky;
  const state = freshSky();
  state.serial = bounded(old?.serial, 1_000_000_000);
  if (campaign.done.vowWatch && old?.leg != null) {
    state.leg = TRIBULATIONS.findIndex(id => !campaign.done[id]);
    if (state.leg < 0) state.leg = TRIBULATIONS.length;
    if (Object.hasOwn(TRIBULATION_AIDS, old.aid)) state.aid = old.aid;
  }
  if (state.leg === TRIBULATIONS.length && Object.hasOwn(ASCENT_ROADS, old?.plan?.road) &&
      Object.hasOwn(HERITAGES, old.plan.heritage)) state.plan = { road: old.plan.road, heritage: old.plan.heritage };
  for (const [road, { arena }] of Object.entries(ASCENT_ROADS)) {
    const entry = old?.lineages?.[road];
    if (campaign.done[arena] && Object.hasOwn(HERITAGES, entry?.heritage)) {
      state.lineages[road] = { heritage: entry.heritage, age: bounded(entry.age, 2016) };
    }
  }
  for (const id of Object.keys(SKY_ARENAS)) {
    const best = old?.best?.[id];
    if (campaign.done[id] && Number.isInteger(best?.turn) && best.turn > 0 && best.turn <= SKY_ARENAS[id].max) {
      state.best[id] = { turn: best.turn, hp: bounded(best.hp, 300),
        ...(Object.hasOwn(HERITAGES, best.heritage) ? { heritage: best.heritage } : {}) };
    }
  }
  campaign.sky = state;
}

function skyStep(campaign) {
  const { done, journey, sky } = campaign;
  const step = (style, title, place, text, action) => ({ style, title, place, text, ...action });
  const union = (title, text, action) => step('union', title, '双影松津', text, action);
  const grand = (title, text, action) => step('grand', title, '九垒灯原', text, action);
  if (!journey.unionRoute) return union('旧桨还有另一面', '水里另有一人与你同岁。他记得许照水最初的三个动作，你却记得第四个。也许该到另一岸问问。', { route: 'union' });
  if (!done.joinSelf) return union('两个人抬一条船', '守者试的是你肯不肯把半条船交给倒影。赢下松津这一局，分身可同本体合招。', { arena: 'joinSelf' });
  if (!done.joinedCrossing) return union('一息同舟', '把合影落在法器实际发动的那一息。留一气给合体，或仍让分身独立护主、追击。', { arena: 'joinedCrossing' });
  if (!journey.grandRoute) return grand('九座垒上，哪一盏灯', '松津路尽，雷在旱田上走。你可以守住山脚的灯，也可在山脊为雷引路。', { route: 'grand' });
  if (!done.grandVow) return grand('万人留下的一句话', '灯官收着人们大雪里轮流添灯时的誓言。他愿以一局相试，看看你能否把道力留到需要之时。', { arena: 'grandVow' });
  if (!done.vowWatch) return grand('把道力留到落雨时', '吐纳与成功出手能攒道力。预先选一息，把积蓄转为护体或攻势，再往灯原险处候雨。', { arena: 'vowWatch' });
  if (sky?.leg == null) return grand('三劫将至', '先挡天雷，再迎偃息风，最后守过迷途灯。每劫全血起阵，援力和阵法可在劫间更换。', { sky: 'ready' });
  if (sky.leg < TRIBULATIONS.length) {
    const arena = SKY_ARENAS[TRIBULATIONS[sky.leg]];
    return step('grand', arena.name, arena.place, arena.notes[0], { sky: 'ordeal' });
  }
  if (Object.keys(sky.lineages).length) return step('grand', '云上仍有雁回', '上清苇洲',
    '天门上方也长着芦苇。你可携已带来的传承试炼、重访天门，或换一条路再走。人间的洞府、宗门与年谱随时可回。', { sky: 'immortal' });
  return step('grand', '天门前，最后一件旧物', '天门云渡',
    '你可以带上许照水的桨痕，也可以带走阿芦的一粒苇种。护灯与破门各有一路。', { sky: 'ascent' });
}

export function beginTribulation(campaign) {
  if (!canBeginTribulation(campaign)) return false;
  campaign.sky.leg = 0;
  chronicle(campaign, '九垒收灯，三劫次第将至。');
  return true;
}

export function tribulationAids(campaign) {
  return ['breath', 'ward', ...(activeLineage(campaign) ? ['lineage'] : []),
    ...(campaign.frontier?.cleared?.marsh || campaign.frontier?.cleared?.stars ? ['rift'] : [])];
}

export function chooseTribulationAid(campaign, aid) {
  const sky = campaign.sky;
  if (sky?.leg == null || sky.leg >= TRIBULATIONS.length || !tribulationAids(campaign).includes(aid)) return false;
  if (sky.aid !== aid) {
    sky.serial++;
    sky.aid = aid;
  }
  return true;
}

export function planAscent(campaign, road, heritage) {
  const sky = campaign.sky;
  if (sky?.leg !== TRIBULATIONS.length || !Object.hasOwn(ASCENT_ROADS, road) ||
      !Object.hasOwn(HERITAGES, heritage)) return false;
  if (sky.plan?.road !== road || sky.plan?.heritage !== heritage) {
    sky.plan = { road, heritage };
    sky.serial++;
    chronicle(campaign, '天门前择「' + ASCENT_ROADS[road].name + '」，携「' + HERITAGES[heritage].name + '」。');
  }
  return true;
}

function canSkyBattle(campaign, id, practice) {
  if (practice && campaign.seen[id]) return true;
  const sky = campaign.sky;
  if (!campaign.journey?.skyward || !sky) return false;
  if (skyDuels.includes(id)) return skyStep(campaign).arena === id || Boolean(campaign.done[id]);
  if (TRIBULATIONS.includes(id)) return TRIBULATIONS[sky.leg] === id;
  const road = skyRoutes.find(key => [ASCENT_ROADS[key].arena, ASCENT_ROADS[key].trial].includes(id));
  return Boolean(road && (ASCENT_ROADS[road].arena === id ? sky.plan?.road === road : sky.lineages[road]));
}

function skySnapshot(campaign, id) {
  const state = campaign.sky;
  const road = skyRoutes.find(key => [ASCENT_ROADS[key].arena, ASCENT_ROADS[key].trial].includes(id));
  const heritage = road && (ASCENT_ROADS[road].trial === id ? state?.lineages[road]?.heritage :
    state?.plan?.road === road ? state.plan.heritage : state?.lineages[road]?.heritage);
  const aid = TRIBULATIONS.includes(id) && TRIBULATIONS[state?.leg] === id ? state.aid : null;
  return { ...restoreSkyBattle({ heritage, aid }, id), ticket: state ? skyTicket(state, id) : null };
}

export function restoreSkyBattle(snapshot, id) {
  if (!Object.hasOwn(SKY_ARENAS, id)) return null;
  return { kind: SKY_ARENAS[id].objective ?? null,
    heritage: Object.hasOwn(HERITAGES, snapshot?.heritage) ? snapshot.heritage : null,
    aid: TRIBULATIONS.includes(id) && Object.hasOwn(TRIBULATION_AIDS, snapshot?.aid) ? snapshot.aid : null };
}

function skyObjective(kind) {
  if (kind === 'lightning') return { protected: 0 };
  if (kind === 'heart' || kind === 'lamp') return { lamp: 2 };
  return null;
}

function keepsWatch(battle) {
  return ['lightning', 'heart', 'lamp'].includes(battle.sky?.kind);
}

function skyOpening(battle, slot) {
  const { you, turn, id, sky } = battle;
  if (!sky) return;
  const danger = SKY_ARENAS[id].danger;
  const omen = danger.indexOf(turn);
  if (sky.kind === 'wind' && danger.includes(slot + 1)) {
    const drain = Math.min(2, you.qi);
    you.qi -= drain;
    log(battle, 'omen', 'you', '偃息风抽走 ' + drain + ' 气。', { slot, power: 'ordeal', amount: drain });
  }
  const gain = (amount, name) => {
    const recovered = Math.min(amount, 4 - you.qi);
    you.qi += recovered;
    log(battle, 'realm', 'you', name + '回 ' + recovered + ' 气。', { slot, power: 'heritage', amount: recovered });
  };
  const ward = (amount, name) => {
    pulseWard(you, amount, slot);
    log(battle, 'realm', 'you', name + '护体 +' + amount + '。', { slot, power: 'heritage', amount, timing: 'ward' });
  };
  if (omen === 0 && sky.aid === 'ward') ward(26, '温灯');
  if (omen === 0 && sky.aid === 'lineage') {
    gain(1, '宗印');
    ward(30, '宗印');
  }
  if ((omen === 0 || omen === 1) && sky.aid === 'rift') ward(16, '秘境印');
  if (turn === 2 && sky.heritage === 'oar') gain(1, '桨痕');
  if (turn === 6 && sky.heritage === 'seed') ward(26, '苇灯种');
  if (turn === 5 && id === 'immortalLamp') ward(26, '回照');
  if (sky.kind === 'gate' && danger.includes(slot + 1)) {
    log(battle, 'omen', 'you', '天门开缝，本息伤害全数入门。', { slot, power: 'ordeal' });
  }
}

function skyStrike(battle, hits, slot) {
  if (battle.sky?.kind === 'lightning' && SKY_ARENAS[battle.id].danger.includes(battle.turn)) {
    strike(battle, hits, 'foe', { amount: 66, slot, effect: 'skyBolt', direct: true });
  }
  if (battle.id === 'immortalBlade' && battle.turn === 6) {
    strike(battle, hits, 'you', { amount: 34, slot, effect: 'ascentBlade', direct: true });
    log(battle, 'realm', 'you', '开霁破云，直击 34。', { slot, power: 'heritage', amount: 34, timing: 'strike' });
  }
}

function settleWatch(battle, slot) {
  const { turn, id, objective, sky, you } = battle;
  const lightning = sky.kind === 'lightning';
  if (SKY_ARENAS[id].danger.includes(turn)) {
    if (lightning) {
      const hit = battle.events.find(row => row.turn === turn && row.type === 'hit' && row.effect === 'skyBolt');
      const blocked = hit ? 66 - hit.amount : 0;
      if (blocked >= 24) objective.protected++;
      log(battle, 'omen', 'you', '天雷被挡 ' + blocked + '/24' + (blocked >= 24 ? '，雷印已稳。' : '，本息漏雷。'),
        { slot, power: 'ordeal', missed: blocked < 24 });
    } else {
      const threshold = sky.kind === 'lamp' ? 20 : 15;
      const guarded = you.shield + you.pulseWard >= threshold;
      if (guarded) {
        const pulse = Math.min(threshold, you.pulseWard);
        you.pulseWard -= pulse;
        you.shield -= threshold - pulse;
      } else objective.lamp--;
      log(battle, 'omen', 'you', guarded ? '余护体达 ' + threshold + '，保住渡灯。' : '余护体不足 ' + threshold + '，渡灯耗去一芯。',
        { slot, power: 'ordeal', missed: !guarded });
      if (!objective.lamp) [battle.phase, battle.reason] = ['loss', 'lamp-out'];
    }
  }
  if (battle.phase === 'playing' && turn === battle.limit) {
    [battle.phase, battle.reason] = lightning && objective.protected < 2 ? ['loss', 'lightning'] : ['win', 'watch'];
  }
  return battle.phase !== 'playing';
}

function resolveUnion(battle, hits, slot) {
  const union = battle.realm?.union;
  if (!union || battle.turn !== union.slot + 1) return;
  const team = battle.you;
  const success = team.success;
  const data = { slot, power: 'union', item: success?.turn === battle.turn ? success.item : null };
  if (!data.item || success.slot !== slot || !team.qi) {
    log(battle, 'realm', 'you', '合体未成：' + (!data.item || success.slot !== slot ? '本格无成功发动的法器。' : '法器出手后须余 1 气。'),
      { ...data, missed: true });
    return;
  }
  team.qi--;
  const kind = IMPRINTS[data.item]?.[0] ?? (SUPPORT.includes(data.item) ? 'ward' : 'strike');
  const amount = kind === 'ward' ? 42 : 48;
  if (kind === 'ward') pulseWard(team, amount, slot);
  else strike(battle, hits, 'you', { amount, slot, item: data.item, effect: 'union', direct: true });
  log(battle, 'realm', 'you', '合体·' + ITEMS[data.item].name + '耗 1 气，' + (kind === 'ward' ? '本息护体 +' : '同息直击 ') + amount + '。',
    { ...data, timing: kind, amount });
}

function resolveMandate(battle, hits, slot) {
  const mandate = battle.realm?.mandate;
  if (!mandate || battle.turn > mandate.slot + 1) return;
  const team = battle.you;
  const row = battle.events.find(event => event.turn === battle.turn && event.side === 'you' && event.slot === slot &&
    ['qi', 'cast'].includes(event.type));
  team.dao = Math.min(4, (team.dao ?? 0) + Number(Boolean(row)));
  if (battle.turn !== mandate.slot + 1) return;
  const data = { slot, power: 'mandate', dao: team.dao };
  if (team.dao < 3) {
    log(battle, 'realm', 'you', '道力仅 ' + team.dao + '/3，未能成势。可推后一息或补足灵气。', { ...data, missed: true });
    return;
  }
  const ward = mandate.kind === 'ward';
  const amount = team.dao * (ward ? 15 : 16);
  if (ward) pulseWard(team, amount, slot);
  else strike(battle, hits, 'you', { amount, slot, effect: 'mandate', direct: true });
  team.dao = 0;
  log(battle, 'realm', 'you', '道力 ' + data.dao + (ward ? ' · 镇劫护体 +' : ' · 开锋直击 ') + amount + '。', { ...data, timing: mandate.kind, amount });
}

function settleSkyBattle(campaign, battle) {
  const sky = campaign.sky;
  const { id, turn, you } = battle;
  if (!sky || battle.sky?.ticket !== skyTicket(sky, id) || !canSkyBattle(campaign, id, false)) return '';
  battle.settled = true;
  sky.serial++;
  campaign.seen[id] = true;
  campaign.battleCount[id] = (campaign.battleCount[id] ?? 0) + 1;
  if (battle.phase !== 'win') return battle.reason === 'lamp-out' ? '渡灯失芯。阵位与当前关照常保留。' : '当前关已保留。可看复盘并换阵重来。';
  const wasDone = campaign.done[id];
  const best = sky.best[id];
  const heritage = battle.sky.heritage;
  if (!best || turn < best.turn || (turn === best.turn && you.hp > best.hp)) {
    sky.best[id] = { turn, hp: you.hp, ...(heritage ? { heritage } : {}) };
  }
  const road = skyRoutes.find(key => ASCENT_ROADS[key].arena === id);
  if (road && heritage) {
    sky.lineages[road] = { heritage, age: age(campaign) };
    chronicle(campaign, ASCENT_ROADS[road].name + '得成，携「' + HERITAGES[heritage].name + '」入上清苇洲。');
  }
  const box = id === 'oldFlame' || road || skyRoutes.some(key => ASCENT_ROADS[key].trial === id) ? grantCache(campaign, 'sky') :
    !wasDone && skyDuels.includes(id) ? grantCache(campaign, 'reed') : '';
  if (wasDone) return '本局成绩已记入年谱。' + box;
  campaign.done[id] = true;
  creditSect(campaign, 'duel', id);
  if (id === 'joinSelf') {
    campaign.journey.rank = 'union';
    const slots = boardCells(campaign.board);
    const slot = slots.findIndex(cell => cell && !cell.charge && IMPRINTS[cell.id]?.[0] === 'strike');
    campaign.journey.union = slot < 0 ? null : { kind: 'join', slot };
    advanceTime(campaign, 168, false);
  }
  if (id === 'grandVow') {
    campaign.journey.rank = 'grand';
    campaign.journey.mandate = { kind: 'ward', slot: 5 };
    advanceTime(campaign, 216, false);
  }
  if (TRIBULATIONS[sky.leg] === id) {
    chronicle(campaign, SKY_ARENAS[id].name + '已过，携「' + TRIBULATION_AIDS[sky.aid].name + '」应劫。');
    sky.leg++;
    sky.aid = 'breath';
    return sky.leg === TRIBULATIONS.length ? '三劫皆过。去天门前选择接引路。' + box : '已记入年谱。下一劫可换阵与援力。';
  }
  campaign.stones += 8;
  sand(campaign, 2);
  chronicle(campaign, SKY_ARENAS[id].name + '首胜。');
  return (road ? '飞升 · 开启仙界试炼' : id === 'joinSelf' ? '合体 · 同息合招' :
    id === 'grandVow' ? '大乘 · 积蓄道力' : '首胜已记') + ' · 8 灵石，2 铭砂。' + box;
}

export function newSkyTrial(chapter) {
  const trial = newFrontierTrial();
  Object.assign(trial.done, { steles: true, pass: true, hollowSky: true, lastFerry: true });
  Object.assign(trial.journey, { goldRoute: 'river', nascentRoute: 'river', spiritRoute: 'river', voidRoute: 'river' });
  trial.frontier = { ...freshFrontier(), marshSeal: true, starsSeal: true };
  continueSkyward(trial);
  trial.journey.unionRoute = 'river';
  trial.done.joinSelf = true;
  trial.journey.rank = 'union';
  if (chapter === 'union') return trial;
  trial.done.joinedCrossing = true;
  trial.journey.grandRoute = 'river';
  trial.done.grandVow = true;
  trial.journey.rank = 'grand';
  if (chapter === 'grand') return trial;
  trial.done.vowWatch = true;
  beginTribulation(trial);
  if (chapter === 'ascent') {
    for (const id of TRIBULATIONS) trial.done[id] = true;
    trial.sky.leg = TRIBULATIONS.length;
  }
  return trial;
}

const skyDefenses = {
  cloudBolt: { board: [null, 'mirror', null, 'lamp', null, 'cloak', null, 'vine'], spirit: 0, bond: 'mirror', union: 5, mandate: 6, field: 4 },
  oldFlame: { board: [null, 'mirror', null, 'lamp', null, 'cloak', null, 'vine'], spirit: 0, bond: 'mirror', union: 5, mandate: 7, field: 1 },
  carryLamp: { board: [null, 'mirror', null, 'lamp', 'cloak', null, null, 'vine'], spirit: 0, bond: 'mirror', union: 4, mandate: 7, field: 0 },
};

const skySchools = {
  swarm: { board: ['hive', null, null, 'mirror', 'vine', null, 'drum', null],
    spirit: 2, bond: 'drum', field: 0, echo: 5, union: 4, mandate: 3 },
  sword: { board: [null, null, 'mirror', null, 'vine', 'twig', 'tide', null],
    spirit: 4, bond: 'vine', field: 4, echo: 5, union: 5, mandate: 7 },
  stone: { board: [null, null, 'stone', null, 'vine', 'lamp', 'flag', null],
    spirit: 4, bond: 'stone', field: 5, echo: 5, union: 4, mandate: 5 },
  talisman: { board: [null, 'paper', 'mirror', null, 'tide', 'ink', null, null],
    spirit: 5, bond: 'ink', field: 3, echo: 2, union: 4, mandate: 7 },
  thunder: { board: ['pin', null, null, 'coil', 'bolt', null, null, 'mirror'],
    spirit: 2, bond: 'bolt', field: 2, echo: 0, union: 0, mandate: 4, guardField: true },
};
const skyAttacks = {
  hollowWind: { board: ['hive', null, 'lamp', 'vine', null, 'cloak', null, null], spirit: 0, bond: 'hive', union: 3, mandate: 5 },
  openGate: { board: ['hive', null, 'vine', 'lamp', null, 'twig', null, null], spirit: 0, bond: 'hive', union: 2, mandate: 5 },
};

export function applySkyPreset(campaign, id, path = campaign.path, trial = false) {
  const defense = skyDefenses[id];
  const school = ['joinedCrossing', 'vowWatch'].includes(id) ? skySchools[path] : skySchools.swarm;
  const fallback = school && !boardError(school.board, campaign) ? school : skySchools.swarm;
  const preset = defense ?? skyAttacks[id] ?? fallback;
  if (boardError(preset.board, campaign)) return false;
  if (trial && Object.hasOwn(JOURNEY_PRESETS, path)) {
    campaign.path = path;
    campaign.growth.study[path] = { points: 8, branch: JOURNEY_PRESETS[path].branch };
  }
  campaign.board = preset.board.slice();
  campaign.spiritSlot = preset.spirit;
  campaign.tactic = 'flank';
  const journey = campaign.journey;
  journey.bond = preset.bond;
  journey.mode = 'breath';
  journey.echo = { slot: preset.echo ?? 3, kind: 'guard' };
  journey.field = { slot: preset.field ?? 1, kind: defense || preset.guardField ? 'ward' : 'breath' };
  journey.imprint = null;
  if (hasRealm(journey, 'union')) journey.union = { slot: preset.union, kind: 'join' };
  if (hasRealm(journey, 'grand')) journey.mandate = { slot: preset.mandate, kind: defense ? 'ward' : 'strike' };
  return true;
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
    case 'secret': return secretEvent(campaign)?.id === action.id;
    case 'keepsake': return action.id === null || keepsakeIds(campaign).includes(action.id);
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
    case 'sky-continue': return canContinueSkyward(campaign);
    case 'sky-begin': return canBeginTribulation(campaign);
    case 'sky-aid': return campaign.sky?.leg != null && campaign.sky.leg < TRIBULATIONS.length && tribulationAids(campaign).includes(action.id);
    case 'sky-ascent': return campaign.sky?.leg === TRIBULATIONS.length && Object.hasOwn(ASCENT_ROADS, action.road) &&
      Object.hasOwn(HERITAGES, action.heritage);
    case 'cache-open': return treasureAvailable(campaign) && Object.hasOwn(CACHES, action.id) &&
      !campaign.treasure?.offer && Boolean(campaign.treasure ? campaign.treasure.boxes[action.id] : action.id === 'welcome');
    case 'cache-claim': return campaign.treasure?.offer?.serial === action.serial && Boolean(campaign.treasure?.offer?.relics.includes(action.id));
    case 'treasure-equip': return Boolean(campaign.treasure) && (action.id === null || Object.hasOwn(campaign.treasure.owned, action.id));
    case 'pet-equip': return Boolean(campaign.treasure) && (action.id === null || Object.hasOwn(campaign.treasure.pets, action.id));
    case 'sky-preset': return campaign.journey?.skyward && canBattle(campaign, action.id, true);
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
    case 'secret': resolveSecret(campaign, action.id, action.option); break;
    case 'keepsake': equipKeepsake(campaign, action.id); break;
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
    case 'sky-continue': continueSkyward(campaign); break;
    case 'sky-begin': beginTribulation(campaign); break;
    case 'sky-aid': chooseTribulationAid(campaign, action.id); break;
    case 'sky-ascent': planAscent(campaign, action.road, action.heritage); break;
    case 'sky-preset': applySkyPreset(campaign, action.id); break;
    case 'cache-open': openCache(campaign, action.id); break;
    case 'cache-claim': claimCache(campaign, action.serial, action.id); break;
    case 'treasure-equip': equipTreasure(campaign, action.slot, action.id); break;
    case 'pet-equip': equipPet(campaign, action.id); break;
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
  const over = campaign.journey?.skyward ? Object.keys(campaign.sky?.lineages ?? {}).length > 0 : campaign.journey?.beyond ? Boolean(campaign.done.lastFerry) : campaign.journey ? Boolean(campaign.done.lantern) : Boolean(campaign.conclusion);
  return { over, winners: over && campaign.foundation ? [state.player] : [] };
}

export function viewFor(state) {
  return {
    phase: state.campaign.conclusion && !state.campaign.journey ? 'ending' : state.battle?.phase || 'ready',
    realm: state.campaign.journey?.rank ?? null,
    ...(state.campaign.sky ? { ordeal: state.campaign.sky.leg, ascended: Object.keys(state.campaign.sky.lineages) } : {}),
    ...(secretEvent(state.campaign) ? { encounter:secretEvent(state.campaign).id } : {}),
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
  const heavens = newSkyTrial('ordeal');
  heavens.nurture.hive = 0;
  const toll = [];
  for (const id of TRIBULATIONS) {
    applySkyPreset(heavens, id, 'swarm', true);
    const duel = startBattle(id, heavens);
    while (duel.phase === 'playing') stepBattle(duel);
    settleBattle(heavens, duel);
    toll.push(duel.phase);
  }
  planAscent(heavens, 'lamp', 'seed');
  applySkyPreset(heavens, 'carryLamp', 'swarm', true);
  const gate = runBattle('carryLamp', heavens);
  const gateReplay = replayBattle(gate);
  while (gateReplay.phase === 'playing') stepBattle(gateReplay);
  check('three deterministic tribulations unlock a reproducible ascension path', [toll, gate.phase, gate.objective.lamp], [['win', 'win', 'win'], 'win', 2]);
  check('the ascension objective resets and replays exactly', gateReplay.events, gate.events);
  const trial = newTreasureTrial();
  openCache(trial, 'welcome');
  claimCache(trial, trial.treasure.offer.serial, 'swordKnot');
  equipTreasure(trial, 0, 'swordKnot');
  const paired = runBattle('treasureDuel', trial);
  const bare = runBattle('treasureDuel', { ...trial, treasure:null });
  check('a seeded treasure house supports a real same-board pet combination',
    [paired.phase, bare.phase, paired.events.find(row => row.treasureId === 'fox')?.amount], ['win', 'draw', 22]);
  return report;
}
