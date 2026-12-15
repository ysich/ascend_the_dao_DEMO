import {
  ARENAS, CHOICES, GOODS, ITEMS, LINKS, MILESTONES, PATHS, PRESETS, RELICS, TRIALS, TRIAL_PRESETS,
  advanceTime, age, arrange, boardCells, boardError, breakthrough, buyRelic, canBattle,
  conclude, exchangeMedicine, makeChoice, newCampaign, newTrial, nextYear, pendingChoice, playerTurnOutcomes, predict,
  replayBattle, reviewBattle, runSelfTests, settleBattle, startBattle, stepBattle, travel,
} from './logic.js';
import { createScenery } from './art.js';
import { createSound } from './audio.js';

const $ = selector => document.querySelector(selector);
const root = $('#game');
const stage = $('#stage-ui');
const side = $('#side');
const dock = $('#dock');
const modal = $('#modal');
const guide = $('#battle-guide');
const toast = $('#toast');
const saveKey = 'shanzhong-yijiazi-chronicle-v1';
const guideKey = 'shanzhong-yijiazi-battle-guide-v1';
const sound = createSound();
const sdk = () => window.OpenDesignGameSDK;
const chars = ['一', '二', '三', '四', '五', '六', '七', '八'];
const slots = [[1,2],[1,3],[2,3],[3,3],[3,2],[3,1],[2,1],[1,1]];
let campaign = newCampaign();
let saved = null;
let trial = null;
const loadout = () => trial?.loadout ?? campaign;
let canStore = true;
let view = 'title';
let tab = 'story';
let encounter = 'lesson';
let practice = false;
let selected = null;
let itemDetail = null;
let warning = '';
let battle = null;
let resultReward = '';
let beatAt = 0;
let nextBeat = 0;
let pauseLeft = 0;
let pauseAt = 0;
const effectDuration = () => Math.min(1050, 1370 / speed);
let speed = 1;
let paused = false;
let resultTimer;
let toastTimer;
let cancellation;
let logOpen = false;
let intelOpen = false;
let renderedFrames = 0;
let storageTask = Promise.resolve();
let guideSeen = false;
let guideExample;
let guideBeat = 0;

const symbols = {
  bell:'M6 16h12l-2-2V9a4 4 0 0 0-8 0v5l-2 2Zm4 3a2 2 0 0 0 4 0M12 4V2',
  hive:'M5 9h14l2 4-3 5H6l-3-5 2-4Zm2 0 2-4h6l2 4M4 13h16m-6 5v-4h-4v4',
  drum:'M4 8c1-4 15-4 16 0v8c-1 4-15 4-16 0V8Zm0 0c0 3 16 3 16 0M4 13h16m-9-9 1-2m3 2 3-2',
  vine:'M3 20l4-4m-1-3 5 5M8 15l2-6 10-6-5 10-5 2m9-10-8 8',
  tide:'M3 20l4-4m-1-3 5 5M8 15l2-6 10-6-5 10-5 2m6 4c2-3 4-5 5-4',
  thunder:'M7 3h10v18H7zM13 6l-3 7h4l-2 5',
  seal:'M7 3h10v18H7zM10 8h4m-4 4h4m-4 4h4',
  incense:'M6 18h12l-2 3H8l-2-3Zm6 0v-6m-2-2c-3-2 4-3 1-7m4 11c2-2-2-3 0-6',
  stone:'M9 3h6l2 5-2 3H9L7 8l2-5ZM4 10l3 3h10l3-3 1 7-4 2-2 2-3-2-3 2-2-2-4-2 1-7Z',
  lamp:'M4 11h16c0 4-3 6-8 6s-8-2-8-6Zm5 9h6m-3-3v3m0-9c4 0 4-4 0-7 1 4-4 3 0 7Z',
  mirror:'M12 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm0 14v5m-3-2h6m-5-12 4-2',
  flag:'M6 22V3m0 1h12l-2 4 2 4H6m0-8 9 8',
  empty:'M12 4v16M4 12h16',
  arrow:'M4 12h15m-5-5 5 5-5 5',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6',
  menu:'M4 6h16M4 12h16M4 18h16',
  place:'M12 21s6-6 6-11a6 6 0 1 0-12 0c0 5 6 11 6 11Zm0-9a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  home:'M3 12 12 4l9 8M6 11v9h12v-9m-8 9v-5h4v5',
  book:'M4 4h6l2 2 2-2h6v15h-6l-2 2-2-2H4zM12 6v15',
  cart:'M3 5h2l2 10h11l2-7H6m3 11v1m7-1v1',
};

function icon(name, extra = '') {
  return '<span class="icon ' + extra + '" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + symbols[name] + '"/></svg></span>';
}

function actionButton(action, label, options = {}) {
  const { kind = 'secondary', id, disabled, pressed, arrow = false } = options;
  return '<button type="button" class="' + kind + '" data-action="' + action + '"' + (id == null ? '' : ' data-id="' + id + '"') +
    (disabled ? ' disabled' : '') + (pressed == null ? '' : ' aria-pressed="' + pressed + '"') + '>' +
    label + (arrow ? icon('arrow') : '') + '</button>';
}

function option(action, id, name, description, disabled = false) {
  return '<button type="button" class="option" data-action="' + action + '" data-id="' + id + '"' + (disabled ? ' disabled' : '') +
    '><strong>' + name + '</strong><small>' + description + '</small><span class="arrow">' + icon('arrow') + '</span></button>';
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, character => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[character]);
}

function announce(message) {
  if (!message) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 3600);
}

function readSave(value) {
  try {
    const data = typeof value === 'string' ? JSON.parse(value) : value;
    const current = data?.campaign;
    if (current?.version !== 1 || !Number.isInteger(current.months) || current.months < 0 || current.months > 720 ||
      !Array.isArray(current.board) || current.board.length !== 8 || !current.board.every(id => id === null || RELICS.includes(id)) ||
      !Array.isArray(current.timeline) || !current.inventory || !current.choice || !current.done || !current.seen ||
      !current.nurture || !current.mastery || !Object.hasOwn(PATHS, current.path)) return null;
    return data;
  } catch { return null; }
}

function store() {
  if (view === 'title' || trial) return;
  const snapshot = JSON.stringify({ campaign, tab, encounter, view, battle: view === 'battle' || view === 'result' ? battle : null, practice, resultReward });
  saved = readSave(snapshot);
  try { localStorage.setItem(saveKey, snapshot); } catch { canStore = false; }
  if (sdk()?.storage?.setJson) storageTask = storageTask.then(() => sdk().storage.setJson(saveKey, readSave(snapshot))).catch(() => {});
}

function show(next, targetTab = tab) {
  view = next;
  tab = targetTab;
  warning = '';
  draw();
  store();
  if (view === 'prep' && encounter === 'lesson' && !campaign.done.lesson && !guideSeen) openGuide(true);
}

function topbar() {
  $('#audio-mark').innerHTML = icon(sound.muted() ? 'mute' : 'sound');
  $('#audio-label').textContent = sound.muted() ? '静音' : '声音';
  $('#menu-mark').innerHTML = icon('menu');
  $('#world-guide').hidden = view !== 'world';
  $('#world-trial').hidden = trial || !['world', 'prep', 'result'].includes(view);
  const level = campaign.foundation ? '筑基初期' : '炼气' + Math.min(13, Math.ceil(Math.max(1,campaign.cultivation) / 6.5)) + '层';
  $('#resources').innerHTML = view === 'title' || trial ? '' : '<div class="age">' + age(campaign) + '岁 <small>' + (campaign.months % 12 + 1) + '月</small></div>' +
    '<div class="resource"><b>' + level + '</b><span>' + (campaign.foundation ? '道基已成' : '修为 ' + Math.min(84,Math.floor(campaign.cultivation)) + '/84') + '</span></div>' +
    '<div class="resource"><b>' + Number(campaign.stones) + '</b><span>灵石</span></div>' +
    '<div class="resource"><b>' + Number(campaign.favor) + '</b><span>贡献</span></div>';
}

function drawTitle() {
  stage.innerHTML = '<div class="opening"><span class="section-type">卷一　·　雁回渡</span><h1><span>山中</span><span>一甲子</span></h1>' +
    '<p>十六岁，你从江里捞起一只蜂箱。<br>六十年后，等潮水送你去找师父。</p><div class="actions-row">' +
    (saved ? actionButton('continue', '继续修行', { kind: 'primary', arrow: true }) + actionButton('new-prompt', '重开一生') :
      actionButton('new', '入山修行', { kind: 'primary', arrow: true })) +
    actionButton('trial', '试剑台') + actionButton('guide', icon('book') + '斗法入门') + '</div></div><div class="opening-mark">潮往山中　｜　故人待渡</div>';
  side.replaceChildren();
  dock.innerHTML = '<div class="title-footer"><span>单机修仙 · 自走斗法 · 本机存档</span><span>十六岁起，等一场甲子潮</span></div>';
}

function drawStage(label, subtitle, caption, cue = '') {
  stage.innerHTML = '<div class="stage-meta"><small>' + subtitle + '</small><strong>' + label + '</strong></div>' +
    '<div class="stage-caption"><span>' + caption + '</span><span class="cue">' + cue + '</span></div>';
}

function worldGoal() {
  if (!campaign.done.lesson) return {
    overline: '十六岁　·　第一桩旧事', title: '江上捞箱',
    story: '渡口的雾还没散，阿芦已经拽住了半沉的木箱。箱盖是师父的字。许照水在船桩前等你，说先用两件旧器试一试身手。',
    action: actionButton('prep', '布阵试手', { id: 'lesson', kind: 'primary', arrow: true }),
  };
  if (age(campaign) >= 76 && (campaign.done.rival || !campaign.foundation)) return {
    overline: '七十六岁　·　甲子潮', title: '江水倒流',
    story: '河心的石阶重新露了出来。师父留下的字迹就在那只蜂箱上。今夜，你终于能决定如何赴约。',
    action: actionButton('conclude', campaign.foundation ? '踏入旧山门' : '托人携信过江', { kind: 'primary', arrow: true }),
  };
  if (campaign.foundation && !campaign.done.rival) return {
    overline: '筑基初期　·　故人再会', title: '潮前再约',
    story: '许照水在系舟处等你。他换了旧路数。筑基后你能多带一件法器，也能让一声铃自行护住蜂群。',
    action: actionButton('prep', '赴许照水的约', { id: 'rival', kind: 'primary', arrow: true }) +
      (age(campaign) >= 76 ? actionButton('conclude', '直接过江', { kind: 'quiet' }) : ''),
  };
  if (age(campaign) >= 46 && !campaign.medicine) return {
    overline: '药谷　·　三十年一开', title: campaign.seen.crane ? '芝还在谷中' : '玉髓芝开花',
    story: campaign.seen.crane ? '先前的守谷鹤仍有同样的出手。可换阵再去，也可在洞府推演，或找陆蒲换一味主药。' :
      '断羽沉在山脚风口，花已悄悄绽开。鹤妖只给八息，第四息便有罡风。在此之前，你得想清楚要保的是谁。',
    action: actionButton('prep', '去药谷夺芝', { id: 'crane', kind: 'primary', arrow: true }) + actionButton('tab', '寻另一味药', { id: 'home', kind: 'quiet' }),
  };
  if (campaign.medicine && !campaign.foundation) return {
    overline: '洞府　·　一炉丹药', title: '筑基在望',
    story: '玉髓芝已入药匣。待修为满八十四，便可在洞府灵脉叩关。药的来历会写进这一生的年谱。',
    action: campaign.cultivation >= 84 ? actionButton('foundation', '服丹筑基', { kind: 'primary', arrow: true }) :
      actionButton('tab', '入洞府修行', { id: 'home', kind: 'primary', arrow: true }),
  };
  const milestone = MILESTONES.find(entry => entry.year === nextYear(campaign));
  return {
    overline: campaign.done.rival ? '潮前　·　归舟未至' : '雁回渡　·　年岁如流',
    title: campaign.done.rival ? '静候甲子潮' : '养一方山水',
    story: campaign.done.rival ? '你和许照水把新刻的旧路图系上船桩。离开门夜还有些时日，先看看阿芦的船。' :
      '洞府灵脉只能温养一物。下山可往芦滩采药、去坊市盘货，也可以闭关到下一桩约期。',
    action: actionButton('retreat', '修行至' + milestone.year + '岁', { id: 'next', kind: 'primary', arrow: true }) +
      actionButton('tab', '先下山', { id: 'routes', kind: 'quiet' }),
  };
}

function yearsText(years) {
  return Number(years.toFixed(1)) + '年';
}

function worldSide() {
  const pending = pendingChoice(campaign);
  if (pending) {
    const event = CHOICES[pending];
    let choices = event.options;
    if (pending === 'market' && age(campaign) > 30) choices = choices.filter(entry => entry.id !== 'bid');
    return '<div class="section-type">旧约与取舍</div><h2>' + event.name + '</h2><p class="verse">' + event.text + '</p>' +
      '<div class="choice-list">' + choices.map(entry => option('choice', pending + '.' + entry.id, entry.name, entry.text, entry.id === 'bid' && campaign.stones < 5)).join('') + '</div>' +
      (pending === 'market' && age(campaign) > 30 ? '<div class="site-notice">小会已散，陆蒲仍在渡口接活。</div>' : '') +
      '<div class="site-notice">' + (pending === 'essence' ? '这一生只选一次。' : '后续取舍会写入年谱。') + '</div>';
  }
  const goal = worldGoal();
  const headlines = campaign.timeline.slice(0, 3);
  return '<div class="section-type">' + goal.overline + '</div><h2>' + goal.title + '</h2><p class="verse">' + goal.story +
    '</p>' + (headlines.length ? '<ul class="timeline">' + headlines.map(row => '<li><time>' + row.age + '岁</time>' + escapeText(row.text) + '</li>').join('') + '</ul>' : '') +
    '<div class="side-footer">' + goal.action + '</div>';
}

function calendar() {
  const next = nextYear(campaign);
  return '<div class="calendar">' + MILESTONES.map(entry => '<div class="milestone ' +
    (entry.year > age(campaign) && entry.year === next ? 'is-next' : entry.year <= age(campaign) ? 'is-past' : '') + '">' +
    '<i></i><b>' + entry.year + '岁</b><span>' + entry.name + '</span></div>').join('') + '</div>';
}

function dockNav() {
  return '<nav class="place-tabs" aria-label="渡口去处">' +
    actionButton('tab', icon('place') + '行程', { id: 'story', kind: 'tag-button', pressed: tab === 'story' }) +
    actionButton('tab', icon('home') + '洞府', { id: 'home', kind: 'tag-button', pressed: tab === 'home' }) +
    actionButton('tab', icon('place') + '下山', { id: 'routes', kind: 'tag-button', pressed: tab === 'routes' }) +
    actionButton('tab', icon('cart') + '坊市', { id: 'shop', kind: 'tag-button', pressed: tab === 'shop' }) +
    actionButton('tab', icon('book') + '年谱', { id: 'journal', kind: 'tag-button last', pressed: tab === 'journal' }) + '</nav>';
}

function homeDock() {
  const opened = Boolean(campaign.choice.essence);
  const available = opened && campaign.months < 720;
  const medicineAvailable = age(campaign) >= 46 && !campaign.medicine;
  const medicine = campaign.medicine ? '主药已备 · ' + escapeText(campaign.medicine) : '主药待取 · 四十六岁花期';
  return '<div class="site-grid three">' +
    option('retreat', '12', '闭关一年', '专修当前功法。', !available) +
    option('retreat', '36', '闭关三年', '洞府灵物照常生长。', !available) +
    option('retreat', '120', '闭关十年', '先查看途中约期，再确认。', !available) +
    option('exchange', 'favor', '四贡献兑换主药', '找陆蒲换取玉髓芝。', !medicineAvailable || campaign.favor < 4) +
    option('exchange', 'debt', '替陆蒲采药两年', '无需灵石和贡献，换一味主药。', !medicineAvailable) +
    option('foundation', 'now', '叩关筑基', medicine + '。', Boolean(!campaign.medicine || campaign.cultivation < 84 || campaign.foundation)) + '</div>' +
    '<div class="site-notice"><label>主修 <select data-setting="path"' + (opened ? '' : ' disabled') + '>' +
    Object.entries(PATHS).map(([id, name]) => '<option value="' + id + '"' + (campaign.path === id ? ' selected' : '') + '>' + name + ' · ' + yearsText(campaign.mastery[id]) + '</option>').join('') +
    '</select></label><label>温养 <select data-setting="tending"' + (opened ? '' : ' disabled') + '><option value="">静养灵脉</option>' +
    (campaign.choice.essence === 'feed' ? '<option value="hive"' + (campaign.tending === 'hive' ? ' selected' : '') + '>蜂后 · ' + yearsText(campaign.nurture.hive) + '/30</option>' : '') +
    '<option value="vine"' + (campaign.tending === 'vine' ? ' selected' : '') + '>青藤剑胚 · ' + yearsText(campaign.nurture.vine) + '</option>' +
    (campaign.inventory.stone ? '<option value="stone"' + (campaign.tending === 'stone' ? ' selected' : '') + '>石傀 · ' + yearsText(campaign.nurture.stone) + '</option>' : '') +
    '</select></label>' + (campaign.foundation ? '<label>应变 <select data-setting="response"><option value="recall"' + (campaign.response ? ' selected' : '') + '>见风护蜂</option><option value=""' + (!campaign.response ? ' selected' : '') + '>关闭</option></select></label>' : '') + '</div>' +
    (Object.keys(campaign.seen).length ? '<div class="site-notice"><b>洞府免费推演</b>' + Object.keys(campaign.seen).map(id => actionButton('practice-prep', ARENAS[id].name, { id, kind: 'tag-button' })).join('') + '</div>' : '');
}

function routesDock() {
  const opened = Boolean(campaign.choice.essence);
  return '<div class="site-grid three">' +
    option('travel', 'river', '沿芦岸采药', '一季 · ' + (campaign.choice.essence === 'gift' ? '四石，阿芦驾船免去盘查' : '两石与一贡献'), !opened) +
    option('travel', 'hills', '走废窑旧路', '半年 · 四石与两贡献', !opened) +
    (campaign.lateRun ? option('travel', 'convoy', '赶上护送小会', '一年 · 五石与归潮剑') : '') +
    ['toad','kiln','crane','rival'].map(id => option('prep', id, ARENAS[id].name,
      canBattle(campaign,id) ? ARENAS[id].reward : ({toad:'分好灵髓后开放',kiln:'二十六岁开放',crane:'四十六岁花期开放',rival:'筑基后开放'})[id],
      !canBattle(campaign,id))).join('') + '</div>';
}

function shopDock() {
  return '<div class="dock-header"><h3>陆蒲的器摊</h3><small>现有 ' + Number(campaign.stones) + ' 枚灵石</small></div><div class="item-grid">' +
    GOODS.map(good => {
      const item = ITEMS[good.id];
      const owned = campaign.inventory[good.id];
      return option('buy', good.id, item.name + '　' + (owned && !item.single ? '已收得' : good.price + '石'),
        item.text, !campaign.choice.essence || campaign.stones < good.price || Boolean(owned && !item.single));
    }).join('') + '</div>';
}

function worldDock() {
  let content = '';
  if (tab === 'home') content = homeDock();
  else if (tab === 'routes') content = routesDock();
  else if (tab === 'shop') content = shopDock();
  else if (tab === 'journal') content = campaign.timeline.length ? '<ol class="timeline analysis-log">' +
    campaign.timeline.map(row => '<li><time>' + Number(row.age) + '岁 ' + (Number(row.month) + 1) + '月</time>' + escapeText(row.text) + '</li>').join('') + '</ol>' : '<p class="subtle">渡口的第一笔还未写下。</p>';
  else content = calendar();
  dock.innerHTML = '<div class="dock-panel">' + dockNav() + content + '</div>';
}

function drawWorld() {
  const home = tab === 'home';
  const ending = campaign.conclusion;
  const point = home ? '雁回洞府' : tab === 'shop' ? '渡口坊市' : '雁回渡';
  const caption = home ? '樵灯一盏，江水照旧。' : '雁过回汀，烟水连山。';
  drawStage(point, '雁回渡 · ' + age(campaign) + '岁' + (campaign.months % 12 ? ' · ' + (campaign.months % 12 + 1) + '月' : ''), caption,
    home && campaign.choice.essence === 'feed' ? '蜂后温养 ' + yearsText(campaign.nurture.hive) + ' / 30 年' : '');
  if (ending) {
    side.innerHTML = '<div class="section-type">卷一　·　' + (campaign.foundation ? '筑基结局' : '凡身结局') + '</div><h2>' + ending.title +
      '</h2><p class="verse">' + escapeText(ending.text) + '</p><p>' + escapeText(ending.rival) + '</p><div class="side-footer">' +
      actionButton('new-prompt', '重开一生', { kind: 'primary', arrow: true }) + actionButton('tab', '翻阅年谱', { id: 'journal', kind: 'quiet' }) + '</div>';
  } else side.innerHTML = worldSide();
  worldDock();
}

function dangerLabel(arena) {
  const [start, end] = arena.danger;
  return '第' + chars[start - 1] + (start === end ? '' : '至' + chars[end - 1]) + '息';
}

function relicIcon(id) {
  return icon(id || 'empty', 'slot-icon kind-' + (id ? ITEMS[id].kind : 'empty'));
}

function wheel(formation) {
  const forecast = predict(formation.board);
  const cells = boardCells(formation.board);
  const [badStart,badEnd] = ARENAS[encounter].danger;
  return '<div class="wheel" aria-label="八格周天盘"><div class="wheel-core"><b>' + PATHS[formation.path] +
    '</b><span>顺时针行气</span></div>' + cells.map((cell, index) => {
    const id = cell?.id;
    const item = ITEMS[id];
    const name = item ? item.name : '空位';
    const [r,c] = slots[index];
    const tx = forecast[index];
    const active = typeof selected === 'number' && (selected === (cell?.start ?? index));
    const dangerous = index + 1 >= badStart && index + 1 <= badEnd;
    const detail = tx.missing ? '缺' + tx.missing + '气' : cell?.charge ? '蓄势' : cell?.follow
      ? (index === 0 ? '次圈结算' : '结算 · ' + tx.qi + '气') : item ? '余' + tx.qi + '气' : '回气 · ' + tx.qi;
    return '<button type="button" class="slot ' + (dangerous ? 'danger ' : '') + (id ? '' : 'empty') +
      '" aria-pressed="' + active + '" style="grid-area:' + r + '/' + c + '" data-action="slot" data-id="' + index +
      '" aria-label="第' + chars[index] + '息，' + name + '，' + detail + '" draggable="' + Boolean(id) + '">' +
      '<span class="slot-n">' + chars[index] + '</span>' + relicIcon(id) + '<span><strong>' + name + '</strong><small' +
      (tx.missing ? ' class="warning"' : '') + '>' + detail + '</small></span></button>';
  }).join('') + '</div>';
}

function trialOpponents() {
  return '<div class="trial-opponents" role="group" aria-label="试剑台对手">' +
    Object.entries(TRIALS).map(([id, arena]) => actionButton('trial-foe', arena.name, {
      id, kind: 'tag-button', pressed: encounter === id,
    })).join('') + '</div>';
}

function formationLinks(formation) {
  const equipped = formation.board;
  const relevant = Object.values(LINKS).filter(({ items }) => equipped.includes(items[0]) &&
    items.slice(1).some(id => equipped.includes(id)));
  return relevant.map(({ name, text }) => '<p class="formation-link"><b>' + name + '</b>　' + text + '</p>').join('');
}

function drawPrep() {
  const formation = loadout();
  const presets = Object.entries(trial ? TRIAL_PRESETS : PRESETS).filter(([, preset]) => preset.board.some(id => id && formation.inventory[id]));
  const arena = ARENAS[encounter];
  const ward = encounter === 'rival' && campaign.rivalSawBell;
  drawStage(arena.place, (trial ? arena.name : (practice ? '洞府推演 · ' : '临战 · ') + arena.name),
    '对手 · ' + arena.foe + '　' + arena.hp + ' 气血' + (arena.guardHp ? ' · 芦卫 ' + arena.guardHp : ''), '留心' + dangerLabel(arena));
  side.innerHTML = '<div class="section-type">' + (trial ? '试剑台 · 独立器囊' : (practice ? '无耗推演' : '斗法预备') + ' · ' + arena.name) + '</div>' +
    (trial ? trialOpponents() : '') +
    '<div class="prep-heading"><h2>布下周天盘</h2>' + actionButton('guide', icon('book') + '斗法入门') + '</div>' +
    '<details class="prep-intel"' + (intelOpen ? ' open' : '') + '><summary>敌情 · ' + dangerLabel(arena) + (ward ? ' · 带封铃符' : '') +
    '</summary><ul>' + arena.notes.map(note => '<li>' + note + '</li>').join('') +
    (ward ? '<li>许照水听说了你的铃声路数，第三息会封住下一件响器。</li>' : '') +
    (encounter === 'rival' && campaign.rivalBond < 0 ? '<li>废窑旧怨未解。他在第八息加了一柄归潮剑。</li>' : '') +
    '</ul></details>' + (trial ? '<div class="trial-presets" role="group" aria-label="试用流派">' +
      presets.map(([id, preset]) => actionButton('preset', preset.name, { id, kind: 'tag-button', pressed: formation.path === id })).join('') +
      '</div>' : '') + wheel(formation) + formationLinks(formation) + '<div class="prep-note"><span class="' + (warning ? 'warning' : '') + '">' +
    (warning || (typeof selected === 'number' ? '点另一格换位，也可取下。' : selected ? '点一个格位摆放。' : '点器囊选法器，点格放置。')) + '</span>' +
    (typeof selected === 'number' ? actionButton('remove', '取下', { kind: 'quiet' }) : '') + '</div><div class="side-footer">' +
    actionButton('start', trial ? '开阵试剑' : practice ? '开始推演' : '开阵斗法', { kind: 'primary', arrow: true }) +
    actionButton('return', trial ? '离开试剑台' : '返回', { kind: 'quiet' }) + '</div>';
  const owned = RELICS.filter(id => formation.inventory[id]);
  const detail = itemDetail && ITEMS[itemDetail];
  dock.innerHTML = '<div class="dock-panel"><div class="dock-header"><h3>' + (trial ? '试用器囊' : '随身器囊') + '</h3><small>常驻 ' +
    formation.board.filter(id => id && !ITEMS[id].single).length + ' / ' + (formation.formationSlots ?? (formation.foundation ? 4 : 3)) +
    ' · 一张符箓</small></div>' +
    '<div class="relic-row">' + owned.map(id => {
      const item = ITEMS[id];
      return '<button type="button" class="relic' + (formation.board.includes(id) ? ' is-equipped' : '') +
        '" data-action="relic" data-id="' + id + '" draggable="true" aria-pressed="' + (selected === id) + '">' +
        relicIcon(id) + '<span>' + item.name + ' <small>' + item.cost + '气' + (item.span ? ' · 两格' : item.single ? ' · ' + Number(formation.inventory[id]) + '张' : '') + '</small></span></button>';
    }).join('') + '</div><p class="relic-information">' +
    (detail ? '<b class="accent">' + detail.name + '</b>　' + detail.text : '空位回一气，缺气即跳过。盘中显示首圈预计余气。') +
    '</p><div class="site-notice">' + (trial ? '' : presets.map(([id, preset]) => actionButton('preset', preset.name,
      { id, kind: 'tag-button', disabled: Boolean(boardError(preset.board,formation)) })).join('')) +
    actionButton('preset', '清盘', { id: 'clear', kind: 'tag-button' }) +
    '<label>随从路线 <select data-setting="tactic"><option value="guard"' + (formation.tactic === 'guard' ? ' selected' : '') +
    '>就近护主</option><option value="flank"' + (formation.tactic === 'flank' ? ' selected' : '') + '>侧翼绕后</option></select></label></div></div>';
}

function partyHealth(team, name, enemy = false) {
  const bees = team.units.filter(unit => unit.kind === 'bee' && unit.hp > 0);
  const stones = team.units.filter(unit => unit.kind === 'stone' && unit.hp > 0);
  const guard = team.units.find(unit => unit.kind === 'guard');
  const hidden = bees.some(unit => unit.returnAt > battle.turn);
  const extras = bees.length ? '蜂 ' + bees.length + (hidden ? ' · 归巢' : ' · 追击') : stones.length ? '石傀 ' + Number(stones[0].hp) + '血' :
    guard ? '芦卫 ' + guard.hp + '/' + guard.maxHp + (guard.openUntil >= battle.turn ? ' · 被牵开' : '') :
    team.enraged ? '炉甲已裂' : '灵气';
  return '<div class="health' + (enemy ? ' enemy' : '') + '"><div class="health-name"><span>' + name + '</span><small>' + Number(team.hp) + '/' +
    Number(team.maxHp) + '</small></div><div class="gauge"><span style="width:' + (team.hp / team.maxHp * 100) + '%"></span></div>' +
    '<div class="qi-dots"><span>' + extras + (team.shield ? ' · 护体' : '') + '</span><span aria-label="灵气 ' + Number(team.qi) + '">' +
    Array.from({length:4},(_,i) => '<i class="' + (i < team.qi ? 'live' : '') + '"></i>').join('') + '</span></div></div>';
}

function recentReport() {
  const rows = battle.events.filter(event => event.type !== 'hit' && !['qi', 'cast'].includes(event.type));
  return rows.filter((event,i) => !i || event.turn !== rows[i-1].turn || event.text !== rows[i-1].text).slice(-6).reverse();
}

function feed(rows) {
  return '<ul class="feed">' + rows.map(event => '<li><time>' + Number(event.turn) + ' 息</time><span>' +
    (event.type === 'dry' || event.type === 'gale' || event.type === 'fled' ? '<span class="warning">' + escapeText(event.text) + '</span>' : escapeText(event.text)) +
    '</span></li>').join('') + '</ul>';
}

const CAST_ACTIONS = {
  hive: '调动灵蜂', bell: '灵蜂回巢', drum: '击鼓催阵', vine: '飞剑直击', tide: '飞剑直击',
  thunder: '雷击本体', incense: '标记敌方', stone: '石傀守前', lamp: '回聚灵气', mirror: '展开护体',
  flag: '雷击敌阵', seal: '布下封印',
};

function outcomeText(event, current) {
  switch (event.type) {
    case 'cast': return event.slot === current ? CAST_ACTIONS[event.item] : '提前回巢';
    case 'qi': return (event.item ? '符已用 · ' : '') + (event.amount ? '回一气' : '灵气已满');
    case 'charge': return '正在蓄势';
    case 'dry': return '缺气跳过' + (event.missing ? ' · 差' + event.missing + '气' : '');
    case 'sealed': return '被封铃符截住';
    case 'empty': return event.reason === 'uncharged' ? '尚未蓄势' : '无活蜂可响应';
    case 'skip': return '已提前发动 · 此格静置';
  }
}

function battleCue(outcomes, current, combos) {
  if (!outcomes.length) return '<span>' + (battle.turn ? '本息无出手' : '周天初启，依序行气。') + '</span>';
  return outcomes.map(event => {
    const item = ITEMS[event.item];
    const combo = event.type === 'cast' && combos.find(entry => entry.slots[1] === event.slot);
    const action = combo ? { sword: '飞剑折光', swarm: '催蜂分群', stone: '引雷震地' }[combo.link] : outcomeText(event, current);
    return '<span class="battle-event' + (event.type === 'cast' ? ' cast' : '') + '">' + (item ? relicIcon(event.item) : '') +
      '<span>' + (item ? '<strong>' + item.name + '</strong> ' : '') + '<span>' + action + '</span></span></span>';
  }).join('');
}

function beatStrip(current, activeSlots, linkedSlots) {
  const arena = ARENAS[encounter];
  const cells = boardCells(battle.you.board);
  const foes = boardCells(battle.foe.board);
  return '<div class="beat-strip">' + cells.map((cell,index) => {
    const danger = index+1 >= arena.danger[0] && index+1 <= arena.danger[1];
    const now = current === index;
    const enemy = foes[index] ? '敌·' + (trial || encounter === 'lesson' || encounter === 'crane' || encounter === 'toad' || campaign.scouts[encounter] || index < battle.turn ? ITEMS[foes[index].id].name : '将出手') : danger ? '留心敌情' : '';
    const note = [cell?.charge ? '蓄势' : '', enemy].filter(Boolean).join(' · ') || '—';
    return '<div class="beat' + (danger ? ' danger' : '') + (now ? ' now' : '') + (activeSlots.has(index) ? ' cast' : '') + (linkedSlots.has(index) ? ' linked' : '') + '"' +
      (now ? ' aria-current="step"' : '') + '><b class="beat-title">' + (cell ? relicIcon(cell.id) + ITEMS[cell.id].name : '回气') +
      '</b><small><span class="beat-index">' + chars[index] + '</span><span class="beat-note" title="' + note + '">' + note + '</span></small></div>';
  }).join('') + '</div>';
}

function drawBattle() {
  const arena = ARENAS[encounter];
  const rows = recentReport();
  const ended = view === 'result';
  const current = !ended && battle.turn ? (battle.turn - 1) % 8 : -1;
  const outcomes = ended ? [] : playerTurnOutcomes(battle);
  const currentEvents = ended ? [] : battle.events.filter(event => event.turn === battle.turn);
  const combos = currentEvents.filter(event => event.type === 'link' && event.side === 'you');
  const activeSlots = new Set(outcomes.filter(event => event.type === 'cast').map(event => event.slot));
  const linkedSlots = new Set(combos.flatMap(event => event.slots));
  const resultTitle = battle.phase === 'win' ? '得胜' : battle.phase === 'draw' ? '两败而止' : '惜败';
  const alert = encounter === 'crane' && battle.turn < 4 ? '第四息 · 罡风将起' : encounter === 'crane' && battle.turn < 8 ? '第八息末 · 鹤妖离场' : '';
  const intent = battle.foe.intent;
  const intentCue = intent?.due === battle.turn + 1 ?
    ITEMS[intent.item].name + (intent.broken ? ' · 已打断' : ' · 下息发动') :
    currentEvents.find(event => event.type === 'interrupt') ? '蓄力已打断' :
    currentEvents.find(event => event.type === 'gale') ? ITEMS[battle.foe.board[current]].name : '';
  stage.innerHTML = '<div class="health-row">' + partyHealth(battle.you,'你') + '<div class="beat-count"><b>' + Number(battle.turn) + '</b><small>息 · ' +
    Math.ceil(Math.max(1,battle.turn)/8) + '周</small></div>' + partyHealth(battle.foe,arena.foe,true) + '</div>' +
    (ended ? '<div class="battle-end"><strong>' + resultTitle + '</strong></div>' : '') +
    (combos.length ? '<div class="battle-links" aria-label="本息连携">' + combos.map(event =>
      '<strong title="' + escapeText(event.text) + '">' + LINKS[event.link].name + '</strong>').join('') + '</div>' : '') +
    '<div class="stage-caption battle-caption"><div class="battle-cue" aria-label="本息结算">' + (ended ? '' : battleCue(outcomes, current, combos)) +
    '</div><span class="cue">' + (ended ? arena.name : paused ? '斗法暂停' : intentCue || alert || arena.name) + '</span></div>';
  if (ended) {
    side.innerHTML = '<div class="section-type">战后复盘 · ' + arena.name + '</div><h2>' + resultTitle + '</h2><p class="verse">' +
      escapeText(reviewBattle(battle)) + '</p><div class="result-notice">' + (trial ? '试剑台 · 此局独立结算' : battle.practice ? '推演记录 · 不消耗器物、时间和资源。' : escapeText(resultReward)) + '</div>' +
      '<div class="action-list">' +
      (trial ? option('retry', 'same', '换阵再试', '保留本局摆法。') + option('replay', 'same', '回放这一局', '重演同一阵型与结算。') :
        battle.practice ? option('retry', 'same', '再改阵推演', '保留当前器囊与摆法。') :
        battle.phase === 'win' ? option('replay', 'same', '回放这一局', '用本局开场的器物重新演示，无消耗。') :
          option('retry', 'same', '换阵再试', '点选法器所在格，再点目标格。')) +
      '</div>' + (trial ? trialOpponents() : '') + '<div class="side-footer">' +
      actionButton('return', trial ? '离开试剑台' : battle.practice ? '回洞府' : '收阵返回', { kind:'primary',arrow:true }) + '</div>';
  } else {
    side.innerHTML = '<div class="battle-heading"><div class="section-type">' + (trial ? '试剑台' : practice ? '洞府推演' : '周天运转') +
      '</div><h2>' + arena.name + '</h2></div><div class="battle-controls" aria-label="斗法速度">' +
      actionButton('pause', paused ? '继续' : '暂停', { pressed: paused }) +
      [1,2,4].map(value => actionButton('speed', value + '×', { id:value,kind:'tag-button',pressed:speed===value })).join('') + '</div>' +
      '<p class="battle-intent">' + (battle.crop === null ? intentCue || arena.foe + ' · ' + dangerLabel(arena) + '当心' :
        '药苗 ' + Number(battle.crop) + ' / 2 · 守至第八息') + '</p>' +
      (rows.length ? feed(rows) : '<p class="verse">两息之间，阵中自有动静。</p>');
  }
  dock.innerHTML = '<div class="dock-panel"><div class="dock-header"><h3>出手时序</h3><small>' +
    (ended ? '共 ' + Number(battle.turn) + ' 息' : '从第一格顺时针运转') +
    '</small></div>' + beatStrip(current, activeSlots, linkedSlots) + (ended ? '<details class="prep-intel"' + (logOpen ? ' open' : '') +
      '><summary>查看逐息记录与灵气</summary><div class="analysis-log"><div class="site-notice">己方余气 · ' +
      (battle.history || []).map(row=>Number(row.qi)).join(' / ') + '</div>' +
      feed(battle.events.filter(event=>event.type!=='hit'||event.target==='body').slice().reverse()) + '</div></details>' : '') + '</div>';
}

function draw() {
  root.dataset.view = view;
  topbar();
  switch (view) {
    case 'title': drawTitle(); break;
    case 'world': drawWorld(); break;
    case 'prep': drawPrep(); break;
    case 'battle':
    case 'result': drawBattle(); break;
  }
}

function openDialog(title, body, buttons) {
  modal.innerHTML = '<h2 id="dialog-title">' + title + '</h2>' + body + '<div class="actions-row">' + buttons + '</div>';
  if (!modal.open) modal.showModal();
}

const guideTopics = [
  ['气血、灵气与余气', '气血是你还能承受多少伤害，耗尽就会倒下。灵气用来发动法器，开局 2 点，最多 4 点。盘上的「余气」是首圈走过该格后预计剩下的灵气，实际还要看封印等战况。'],
  ['摆放、换位与取下', '点器囊里的法器，再点一格放上去。点盘上的法器，再点另一格可以移过去或对换。选中盘上的法器后，点「取下」可收回器囊。石傀等大件占相邻两格，前一格蓄势，后一格才花气发动。'],
  ['空格、常驻法器与符箓', '空一格回 1 气，满了就停。放了法器却缺气时，这一息跳过，既不扣气也不回气。常驻法器每圈都能再发动，炼气时可带三件，筑基后四件。另可带一张一次性符箓，发动后消耗一张，后续那格按空格回气。'],
  ['随从与暂避锋芒', '蜂房唤出灵蜂，灵蜂在场时自行叮刺。石傀也会自行攻击，并替你拦下部分攻击。敌方要横扫时，可以用归巢铃让蜂群回巢两息。它们暂时停攻，但也不会受伤，等危险过去再返场。'],
  ['敌情与胜负目标', '开打前点「敌情」，先看对手哪一息出招，再看本局目标。有时守住药苗直到时限就能赢，也有对手会在时限到后离场。渡口试手输赢都能继续修行。'],
  ['暂停、倍速与战后复盘', '开打后用「暂停／继续」或空格停下来观察，1×、2×、4× 只改变播放速度。战后展开「查看逐息记录与灵气」，找出哪一格缺气或挡住了伤害。得胜后可以无耗回放这一局。'],
];

function openGuide(firstVisit = false) {
  if (view === 'battle' || guide.open) return;
  if (firstVisit) focusAction('guide');
  guide.innerHTML = `<header class="guide-title">
    <h2 id="battle-guide-title">斗法入门</h2>
    <button type="button" class="quiet" data-action="guide-close" autofocus>${firstVisit ? '跳过入门' : '关闭入门'}</button>
  </header>
  <p class="guide-intro">开打前排好法器的顺序，开打后你和对手都会自动行动。</p>
  <p>一格就是<strong>一息</strong>。从第一格顺时针走满八格是<strong>一周天</strong>，没打完就回到第一格继续。</p>
  <section class="guide-lesson" aria-labelledby="guide-lesson-title">
    <h3 id="guide-lesson-title">首战 · ${ARENAS.lesson.name}</h3>
    <p>点格子看这一息。把护身镜前移一格，再点第二、三格对照。</p>
    <div class="guide-variants" role="group" aria-label="示例阵型">
      ${actionButton('guide-variant', '护身镜在第三格', { id: 'trial', kind: 'tag-button', pressed: true })}
      ${actionButton('guide-variant', '护身镜在第二格', { id: 'early', kind: 'tag-button', pressed: false })}
    </div>
    <div class="guide-demo">
      <div class="guide-wheel" role="group" aria-label="示例周天盘，从第一格顺时针转动">
        <div class="wheel-core"><b aria-hidden="true">↻</b><span>顺时针</span></div>
        ${slots.map(([row, column], index) => `<button type="button" data-action="guide-beat" data-id="${index}"
          style="grid-area:${row}/${column}" aria-pressed="false"></button>`).join('')}
      </div>
      <div class="guide-step" aria-live="polite" aria-atomic="true"></div>
    </div>
    <p class="guide-sandbox">这里的摆法只用于示范，不影响你的阵容或资源。</p>
  </section>
  <section class="guide-topics" aria-labelledby="guide-topics-title">
    <h3 id="guide-topics-title">遇到这些词再看</h3>
    ${guideTopics.map(([label, description]) => `<details><summary>${label}</summary><p>${description}</p></details>`).join('')}
  </section>
  <div class="actions-row">${actionButton('guide-close', firstVisit ? '懂了，去布阵' : '返回游戏', { kind: 'primary' })}</div>`;
  guideBeat = 0;
  chooseGuideExample('trial');
  guide.showModal();
  guide.scrollTop = 0;
}

function chooseGuideExample(variant) {
  const trial = newCampaign();
  if (variant === 'early') trial.board = arrange(trial, 2, 1).board;
  // Use the actual opener and advance an isolated practice battle, without settling it.
  const demo = startBattle('lesson', trial, true);
  guideExample = trial.board.map(item => {
    const qiBefore = demo.you.qi;
    const hpBefore = demo.you.hp;
    const foeHpBefore = demo.foe.hp;
    const eventStart = demo.events.length;
    stepBattle(demo);
    const events = demo.events.slice(eventStart);
    return {
      item, qiBefore, qiAfter: demo.you.qi,
      foeItem: events.find(event => event.side === 'foe' && event.type === 'cast')?.item,
      dry: events.some(event => event.side === 'you' && event.type === 'dry'),
      blocked: events.find(event => event.side === 'you' && event.type === 'block')?.amount,
      hpLost: hpBefore - demo.you.hp, foeHpLost: foeHpBefore - demo.foe.hp,
      phase: demo.phase,
    };
  });
  guide.querySelectorAll('[data-action="guide-variant"]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.id === variant);
  });
  guide.querySelectorAll('[data-action="guide-beat"]').forEach((button, index) => {
    const id = guideExample[index].item;
    const name = ITEMS[id]?.name || '空格';
    button.innerHTML = `<b>${chars[index]}</b>${id ? relicIcon(id) : '<span aria-hidden="true">·</span>'}<small>${name}</small>`;
    button.setAttribute('aria-label', '第' + chars[index] + '格，' + name);
  });
  showGuideBeat(guideBeat);
}

function showGuideBeat(index) {
  guideBeat = index;
  const { item, qiBefore, qiAfter, foeItem, dry, blocked, hpLost, foeHpLost, phase } = guideExample[index];
  const move = item ? dry ? '灵气不足，' + ITEMS[item].name + '跳过。这格有法器，也不会回气。' :
    ITEMS[item].name + '消耗 ' + ITEMS[item].cost + ' 气。' :
    qiBefore === qiAfter ? '空格运转，灵气已满。' : '空一格，回 1 气。';
  const opponent = foeItem ? ARENAS.lesson.foe + '吹响' + ITEMS[foeItem].name + '。' : ARENAS.lesson.foe + '这一息空着，未出手。';
  const outcome = blocked ? '护身镜先亮，挡下 ' + blocked + ' 点伤害，你不掉血。' :
    hpLost ? '这时没有护体，你掉 ' + hpLost + ' 点气血。' :
    foeHpLost ? '飞剑命中，许照水掉 ' + foeHpLost + ' 点气血。' : '双方气血不变。';
  const end = phase === 'win' ? '八息走完，试手得胜。' : phase === 'draw' ? '八息走完，结算为「两败而止」。' : '';
  guide.querySelectorAll('[data-action="guide-beat"]').forEach(button => {
    button.setAttribute('aria-pressed', Number(button.dataset.id) === index);
  });
  guide.querySelector('.guide-step').innerHTML = `<h4>第${chars[index]}格 · ${ITEMS[item]?.name || '空格'}</h4>
    <p class="guide-qi">灵气 <strong>${qiBefore} → ${qiAfter}</strong></p>
    <p>${move}</p><p>${opponent}</p><p class="guide-outcome">${outcome}${end}</p>`;
}

function dismissGuide() {
  guideSeen = true;
  try { localStorage.setItem(guideKey, '1'); } catch { /* Keep the current session's choice. */ }
  guide.close();
}

guide.addEventListener('cancel', event => {
  event.preventDefault();
  dismissGuide();
});

function retreatDialog(id) {
  if (!campaign.choice.essence || campaign.months >= 720) return;
  const span = id === 'next' ? (nextYear(campaign)-16)*12-campaign.months : Number(id);
  const months = Math.min(span,720-campaign.months);
  if (months <= 0) return;
  const year = 16 + Math.floor((campaign.months + months) / 12);
  const month = (campaign.months + months) % 12 + 1;
  const crossed = MILESTONES.filter(event => event.year > age(campaign) && event.year <= year);
  const practical = '<p>预计得 ' + (months / 3) + ' 修为，参悟' + PATHS[campaign.path] + ' ' + yearsText(months / 12) +
    '。' + (campaign.tending === 'hive' ? '蜂后可养至 ' + yearsText(campaign.nurture.hive + months/12) + '。' : '') + '</p>';
  const eventNotes = crossed.map(event => '<p><span class="accent">' + event.year + '岁 · ' + event.name + '</span>' +
    (event.year === 26 && year > 30 ? '　出关时鸣铃小会已散，可向陆蒲帮工换铃。' :
      event.year === 46 && year > 46 ? '　你错过初花，可循鹤妖所居再寻，也可向陆蒲换药。' :
      event.year === 56 && year > 56 ? '　阿芦将先替你留一封修船信。' : '　届时可在行程里赴约。') + '</p>').join('');
  openDialog('闭关至 ' + year + ' 岁 ' + month + ' 月', practical + eventNotes,
    actionButton('advance', '合上洞门', { id:months, kind:'primary' }) + actionButton('close', '再想一想'));
}

function menuDialog() {
  if (trial) {
    openDialog('试剑台', '<p>开阵后自动斗法。可暂停、加速，或离开试剑台回到原处。</p>',
      actionButton('return', '离开试剑台') + actionButton('close', '收起', { kind: 'primary' }));
    return;
  }
  openDialog('存档与帮助',
    '<p>法器选中后点周天盘放置；点一件已上盘的法器，再点另一格换位。支持桌面拖放。</p>' +
    '<p>斗法全自动。用空格暂停或继续，或点 1×、2×、4× 改变速度。</p>' +
    '<p>' + (canStore ? '进度会保存在当前浏览器。换设备可以导出和载入年谱。' : '浏览器限制本机存储，建议导出年谱留存。') + '</p>' +
    '<input id="save-import" type="file" accept=".json,application/json" hidden>',
    (view === 'battle' ? '' : actionButton('guide', icon('book') + '斗法入门')) +
    actionButton('export-save', '导出年谱', { disabled: !saved }) + actionButton('import-save', '载入年谱') +
    actionButton('new-prompt', '重开一生') + actionButton('close', '收起', { kind:'primary' }));
}

function newDialog() {
  if (!saved && view === 'title') return beginNew();
  openDialog('重开一生', '<p>回到十六岁江上捞箱。当前年谱将由新的进度覆盖。</p>',
    actionButton('new', '从十六岁开始', { kind:'primary' }) + actionButton('close', '保留这一生'));
}

function beginNew() {
  clearTimeout(resultTimer);
  campaign = newCampaign();
  battle = null;
  encounter = 'lesson';
  resultReward = '';
  speed = 1;
  paused = false;
  sdk()?.lifecycle?.gameplayStart?.();
  show('world','story');
  scrollTop();
}

function resumeGame(data = saved) {
  if (!data) return;
  clearTimeout(resultTimer);
  campaign = data.campaign;
  encounter = Object.hasOwn(ARENAS, data.encounter) && !Object.hasOwn(TRIALS, data.encounter) ? data.encounter : 'lesson';
  practice = Boolean(data.practice);
  battle = data.battle?.id === encounter ? data.battle : null;
  resultReward = data.resultReward || '';
  if (battle) {
    paused = data.view === 'battle';
    pauseLeft = 450;
    pauseAt = performance.now();
    beatAt = pauseAt - 1500;
  }
  sdk()?.lifecycle?.gameplayStart?.();
  const next = data.view === 'prep' && canBattle(campaign,encounter,practice) ? 'prep' :
    battle ? (battle.phase === 'playing' ? 'battle' : 'result') : 'world';
  show(next, ['home','shop','story','routes','journal'].includes(data.tab) ? data.tab : 'story');
  scrollTop();
}

function scrollTop() {
  if (window.scrollY > 0) window.scrollTo({ top:0, behavior: 'instant' });
}

function focusAction(action, id) {
  root.querySelector('[data-action="' + action + '"]' + (id == null ? '' : '[data-id="' + id + '"]'))?.focus({ preventScroll: true });
}

function openTrial() {
  if (trial || view === 'battle') return;
  trial = { returnTo: { view, encounter, battle, practice, resultReward, speed, paused, selected, itemDetail, intelOpen, logOpen },
    loadout: newTrial() };
  speed = 1;
  openPrep('reedscreen', true);
  focusAction('start');
}

function openPrep(id, usePractice) {
  if (trial ? !Object.hasOwn(TRIALS, id) : !canBattle(campaign,id,usePractice)) return;
  if (trial) battle = null;
  encounter = id;
  practice = usePractice;
  selected = null;
  itemDetail = null;
  logOpen = false;
  intelOpen = Boolean(trial) || id === 'lesson' || id === 'crane' || id === 'rival';
  show('prep');
  scrollTop();
}

function launchBattle() {
  if (!trial && !canBattle(campaign,encounter,practice)) return;
  const formation = loadout();
  const error = boardError(formation.board,formation);
  if (error) { announce(error); return; }
  battle = startBattle(encounter,formation,practice);
  beginPlayback();
}

function beginPlayback() {
  paused = false;
  beatAt = performance.now();
  nextBeat = beatAt + 540;
  logOpen = false;
  show('battle');
  scrollTop();
}

function finishBattle() {
  resultReward = trial ? '' : settleBattle(campaign,battle);
  sound.note(battle.phase === 'win' ? 660 : 124);
  show('result');
}

function tick(now) {
  renderedFrames++;
  if (view === 'battle' && !paused && battle?.phase === 'playing' && now >= nextBeat) {
    stepBattle(battle);
    beatAt = now;
    nextBeat = now + 1500 / speed;
    const events = battle.events.filter(event => event.turn === battle.turn);
    sound.react(events);
    const focused = document.activeElement?.dataset.action;
    const focusId = document.activeElement?.dataset.id;
    drawBattle();
    if (focused === 'speed' || focused === 'pause') focusAction(focused, focusId);
    if (battle.phase === 'playing') store();
    else resultTimer = window.setTimeout(finishBattle, Math.max(360, effectDuration()));
  }
  requestAnimationFrame(tick);
}

function setSpeed(value) {
  if (view !== 'battle' || ![1,2,4].includes(value)) return;
  const now = performance.now();
  if (paused) pauseLeft *= speed / value;
  else nextBeat = now + Math.max(0,nextBeat - now) * speed / value;
  const frameAt = paused ? pauseAt : now;
  const progress = (frameAt - beatAt) / effectDuration();
  speed = value;
  beatAt = frameAt - progress * effectDuration();
  drawBattle();
  focusAction('speed',speed);
}

function setPaused(value) {
  if (view !== 'battle' || paused === value || battle.phase !== 'playing') return;
  const now = performance.now();
  if (value) {
    pauseLeft = Math.max(0,nextBeat - now);
    pauseAt = now;
  } else {
    nextBeat = now + pauseLeft;
    beatAt += now - pauseAt;
  }
  paused = value;
  drawBattle();
  focusAction('pause');
}

function moveRelic(source, target) {
  const formation = loadout();
  const result = arrange(formation,source,target);
  if (result.error) {
    warning = result.error;
    drawPrep();
    announce(result.error);
    return;
  }
  formation.board = result.board;
  selected = null;
  warning = '';
  sound.note(414);
  drawPrep();
  store();
}

function selectRelic(id) {
  if (!loadout().inventory[id]) return;
  const wasSelected = selected === id;
  selected = wasSelected ? null : id;
  itemDetail = id;
  warning = '';
  drawPrep();
  focusAction('relic',id);
}

function selectSlot(index) {
  const cell = boardCells(loadout().board)[index];
  const source = cell?.start ?? index;
  if (selected === null || selected === source) {
    itemDetail = cell?.id || itemDetail;
    selected = cell && selected === null ? source : null;
    warning = '';
    drawPrep();
  } else moveRelic(selected,index);
  focusAction('slot',index);
}

function applyPreset(id) {
  if (trial && Object.hasOwn(TRIAL_PRESETS, id)) {
    trial.loadout.path = id;
    trial.loadout.tactic = 'guard';
    itemDetail = null;
  }
  const formation = loadout();
  const preset = (trial ? TRIAL_PRESETS : PRESETS)[id];
  const board = id === 'clear' ? Array(8).fill(null) : preset?.board;
  if (!board || boardError(board,formation)) return;
  formation.board = board.slice();
  selected = null;
  warning = '';
  drawPrep();
  store();
  focusAction('preset',id);
}

function exportSave() {
  if (!saved) return;
  const blob = new Blob([JSON.stringify(saved,null,2)],{type:'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = '山中一甲子-年谱.json';
  link.href = url;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url),1000);
}

function resolveChoice(id) {
  const [event,selection] = id.split('.');
  const error = makeChoice(campaign,event,selection);
  if (error) { announce(error); return; }
  show('world', event === 'essence' ? 'routes' : 'story');
}

function finishFoundation() {
  if (!breakthrough(campaign)) return;
  sound.note(725);
  announce('筑基初期 · 新增一个常驻法器位，以及见风护蜂应变。');
  show('world','story');
  scrollTop();
}

function retry() {
  const repeatPractice = practice || battle.phase === 'win';
  openPrep(encounter,repeatPractice);
}

function goBack() {
  if (trial) {
    clearTimeout(resultTimer);
    if (modal.open) modal.close();
    ({ view, encounter, battle, practice, resultReward, speed, paused, selected, itemDetail, intelOpen, logOpen } = trial.returnTo);
    trial = null;
    warning = '';
    draw();
    scrollTop();
    const entry = view === 'title' ? stage.querySelector('[data-action="trial"]') : $('#world-trial');
    entry.focus({ preventScroll: true });
    return;
  }
  const wasPractice = practice;
  battle = null;
  paused = false;
  show('world',wasPractice ? 'home' : 'story');
  scrollTop();
}

const commands = {
  mute() { sound.setMuted(!sound.muted()); topbar(); },
  menu: menuDialog,
  guide() { openGuide(); },
  'guide-close': dismissGuide,
  'guide-variant': chooseGuideExample,
  'guide-beat'(id) { showGuideBeat(Number(id)); },
  'new-prompt': newDialog,
  new() { modal.close(); beginNew(); },
  continue() { resumeGame(); },
  tab(id) { show('world',id); focusAction('tab',id); },
  'import-save'() { $('#save-import')?.click(); },
  'export-save': exportSave,
  close() { modal.close(); },
  retreat: retreatDialog,
  advance(id) {
    modal.close();
    const news = advanceTime(campaign,Number(id));
    if (news.length) announce(news.slice(0,3).join(' '));
    show('world','story');
    scrollTop();
  },
  choice: resolveChoice,
  buy(id) {
    if (buyRelic(campaign,id)) { announce(ITEMS[id].name+'已收入器囊。'); show('world','shop'); focusAction('buy',id); }
  },
  travel(id) { announce(travel(campaign,id)); show('world','routes'); focusAction('travel',id); },
  exchange(id) {
    if (exchangeMedicine(campaign,id==='debt')) { announce('玉髓芝已入药匣。'); show('world','home'); }
  },
  foundation: finishFoundation,
  conclude() {
    if (conclude(campaign)) {
      sdk()?.lifecycle?.gameplayStop?.();
      show('world','journal');
    }
  },
  trial: openTrial,
  'trial-foe'(id) {
    if (!trial || view === 'battle') return;
    openPrep(id, true);
    focusAction('trial-foe', id);
  },
  prep(id) { openPrep(id,false); },
  'practice-prep'(id) { openPrep(id,true); },
  slot(id) { selectSlot(Number(id)); },
  relic: selectRelic,
  remove() { moveRelic(selected,null); },
  preset: applyPreset,
  start: launchBattle,
  retry,
  replay() {
    battle = replayBattle(battle);
    practice = true;
    beginPlayback();
  },
  return: goBack,
  pause() { setPaused(!paused); },
  speed(id) { setSpeed(Number(id)); },
};

document.addEventListener('click',event => {
  const target = event.target.closest('button[data-action]');
  if (!target || target.disabled) return;
  if (target.dataset.action !== 'mute') sound.play();
  commands[target.dataset.action]?.(target.dataset.id);
});

document.addEventListener('change',async event => {
  const target = event.target;
  if (target.id === 'save-import') {
    const file = target.files?.[0];
    if (file && file.size <= 2_000_000) {
      const data = readSave(await file.text());
      if (data) { modal.close(); resumeGame(data); announce('已载入这一生。'); return; }
    }
    if (file) announce('这份年谱无法载入。');
  }
  const setting = target.dataset.setting;
  if (!setting) return;
  (setting === 'tactic' ? loadout() : campaign)[setting] = target.value || null;
  store();
  if (setting !== 'tactic') {
    worldDock();
    dock.querySelector('[data-setting="' + setting + '"]')?.focus();
  }
});

document.addEventListener('toggle',event => {
  if (event.target.matches('.prep-intel')) {
    if (view === 'prep' && stage.parentNode.parentNode.contains(event.target)) intelOpen = event.target.open;
    if (view === 'result' && dock.contains(event.target)) logOpen = event.target.open;
  }
},true);

document.addEventListener('keydown',event => {
  if (event.code === 'Space' && view === 'battle' && !modal.open && !event.target.closest('button,select')) {
    event.preventDefault();
    setPaused(!paused);
  }
  if (event.key === 'Escape' && view === 'prep' && !modal.open && !guide.open && selected !== null) {
    selected = null;
    drawPrep();
  }
});

document.addEventListener('dragstart',event => {
  if (view !== 'prep') return;
  const target = event.target.closest('[data-action="relic"],[data-action="slot"]');
  if (!target) return;
  const type = target.dataset.action;
  cancellation = { source: type === 'slot' ? Number(target.dataset.id) : target.dataset.id };
  event.dataTransfer.setData('text/plain',target.dataset.id);
  event.dataTransfer.effectAllowed = 'move';
});

document.addEventListener('dragover',event => {
  const target = event.target.closest('[data-action="slot"]');
  if (!cancellation || !target) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'move';
  target.classList.add('drop-target');
});

document.addEventListener('dragleave',event => event.target.closest('[data-action="slot"]')?.classList.remove('drop-target'));
document.addEventListener('drop',event => {
  const target = event.target.closest('[data-action="slot"]');
  if (!cancellation || !target) return;
  event.preventDefault();
  const source = cancellation.source;
  cancellation = null;
  moveRelic(source,Number(target.dataset.id));
});
document.addEventListener('dragend',() => {
  cancellation = null;
  document.querySelectorAll('.drop-target').forEach(node=>node.classList.remove('drop-target'));
});
document.addEventListener('visibilitychange',() => {
  if (document.hidden && view === 'battle' && !paused) setPaused(true);
});

const art = createScenery($('#landscape'),now => {
  const active = view === 'battle' || view === 'result' ? battle : null;
  const shown = view === 'prep' || active ? encounter : null;
  const progress = !active ? 1 : Math.min(1, Math.max(0, ((paused ? pauseAt : now) - beatAt) / effectDuration()));
  const events = active && active.turn && (view === 'battle' || progress < 1) ? active.events.filter(event => event.turn === active.turn) : [];
  return {
    opening: view === 'title', year: trial ? 16 : age(campaign), place: trial ? 'trial' : shown && ARENAS[shown].place === '药谷' ? 'valley' : view === 'world' && tab === 'home' ? 'home' : 'ferry',
    encounter: shown, battle: active, progress, events, paused: Boolean(active && paused), time: pauseAt,
  };
});

try { saved = readSave(localStorage.getItem(saveKey)); } catch { canStore = false; }
try { guideSeen = localStorage.getItem(guideKey) === '1'; } catch { /* Local storage may be unavailable. */ }
draw();
requestAnimationFrame(tick);

async function initSdk() {
  const bridge = sdk();
  if (!bridge) return;
  try {
    await bridge.init?.();
    bridge.lifecycle?.firstFrameReady?.();
    bridge.lifecycle?.ready?.();
    bridge.platform?.onAudioChange?.(enabled => sound.hostEnabled(typeof enabled === 'boolean' ? enabled : enabled?.enabled !== false));
    bridge.platform?.onPauseChange?.(value => { if (value === true || value?.paused) setPaused(true); });
    if (!saved && bridge.storage?.getJson) {
      const remote = readSave(await bridge.storage.getJson(saveKey,null));
      if (view === 'title' && remote && !saved) { saved = remote; drawTitle(); }
    }
  } catch { /* Local play and storage remain available. */ }
}
void initSdk();

function getState() {
  return {
    selfId:'player-1', players:{'player-1':{connected:true,x:322,y:0,z:0}},
    phase: view === 'battle' ? (paused ? 'paused' : 'playing') : view === 'result' ? battle.phase : campaign.conclusion ? 'ending' : view === 'title' ? 'ready' : view,
    result: view === 'result' ? battle.phase : campaign.conclusion?.title ?? null, view, age:age(campaign), paused, speed,
    board:loadout().board.slice(), trial: Boolean(trial), medicine:campaign.medicine, foundation:campaign.foundation, nurture:campaign.nurture.hive,
    encounter, beat:battle?.turn || 0, playerHp:battle?.you.hp ?? null, enemyHp:battle?.foe.hp ?? null,
  };
}

window.__omGame = {
  getState,
  getStats: () => ({fps:art.getFps(),drawCalls:1,triangles:0,entities:2+(battle?.you.units.length ?? 0),tick:renderedFrames}),
  runSelfTests,
  sendAction(action) {
    if (action?.type === 'start' && view === 'title') saved ? resumeGame() : beginNew();
    if (action?.type === 'restart' && !trial) beginNew();
    if (action?.type === 'pause') setPaused(!paused);
  },
};
