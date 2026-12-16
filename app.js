import {
  AFFIXES, ARENAS, CHOICES, CURRENT_BATTLE_RULES, GOODS, ITEMS, LINKS, MILESTONES, PATHS, QUALITY, RELICS, STUDIES, TRIALS, TRIAL_PRESETS,
  advanceOpening, advanceTime, age, arenaFor, arrange, attune, battleMoment, battleReview, battleSlot, battleSummary, boardCells, boardError, breakthrough, buyRelic, canAttune, canBattle, castCost,
  conclude, exchangeMedicine, firstFormation, growthText, isOpening, makeChoice, newCampaign, newOpening, newTrial, nextYear, pendingChoice, playerTurnOutcomes, predict, presetsFor, recoveryAt,
  encounterNow, growthAvailable, growthRecap, newGrowthWalk, pathStudy, previewRefine, refineRelic, relicGrowth, resolveEncounter,
  replayBattle, restoreBattleGrowth, restoreGrowth, runSelfTests, selectStudy, settleBattle, startBattle, stepBattle, travel,
  applyJourneyPreset, continueJourney, journeyPresets, journeyStep, JOURNEY_ROUTES, LATE_ARENAS, learnNewPath, MAX_MONTHS,
  newJourneyTrial, restoreBattleRealm, restoreJourney, tuneJourney, walkJourney,
  COMMISSIONS, IMPRINTS, REALM_RANKS, RIFTS, RIFT_ARENAS, SECTS, VOLUME_NAMES,
  activeLineage, exchangeSectSand, patrolTarget, chooseRiftNode, claimCommission, continueBeyond, enterRift, entryFee, joinSect, learnLineage, leaveRift,
  newFrontierTrial, restoreFrontier, restoreLineage, riftAvailable, riftEncounter, riftMap, riftOptions, riftVault, sectAvailable,
  sectRank, takeCommission,
  ASCENT_ROADS, HERITAGES, SKY_ARENAS, TRIBULATIONS, TRIBULATION_AIDS,
  applySkyPreset, beginTribulation, chooseTribulationAid, continueSkyward, hasRealm,
  newSkyTrial, planAscent, restoreSkyBattle, tribulationAids, runBattle,
  KEEPSAKES, equipKeepsake, keepsakeIds, newSecretTrial, newRelayLoan, relayContact, restoreSecrets, resolveSecret, secretArchive, secretEvent, secretHint, visitSecret,
  CACHES, PETS, TREASURES, befriendPet, claimCache, equipPet, equipTreasure, exchangeTreasure, newTreasureTrial, openCache,
  restoreBattleTreasure, restoreTreasure, trainPet, treasureAvailable, treasureCost, treasureRehearsal, TREASURE_SETS, treasureSlots,
  POISON_ARENAS, SCHOOL_DUELS, SCHOOL_PRESETS, newSchoolTrial, claimPoisonKit, battleStatus,
  ELEMENT_DUELS, ELEMENT_PRESETS, ELEMENT_EVENTS, claimElementKit, grantPartyReward, settleTide, tideFormation,
  TIDE_ARENAS, TIDE_COMPANIONS, postponeTide, restoreTide, shelveTide, tideArena, tideBattle, tideBrief,
  tideEligible, tideMemory, tideMilestone, tideOffer, tideRecommended, visitTide, ferryEra, ferryGift, oneSlotRemedy,
} from './logic.js?v=ferry-polish-1';
import { cacheArt, createScenery, encounterArt, treasureArt } from './art.js?v=chronicle-1';
import { createSound } from './audio.js?v=secret-1';
import { CONTACT, healthAt, scoreBeat } from './playback.js';
import { partyAvailable, restoreParty } from './party.js?v=tide-1';
import { createPartyUI } from './party-ui.js?v=chronicle-1';

const $ = selector => document.querySelector(selector);
const root = $('#game');
const stage = $('#stage-ui');
const side = $('#side');
const dock = $('#dock');
const modal = $('#modal');
const guide = $('#battle-guide');
const toast = $('#toast');
const saveKey = 'shanzhong-yijiazi-chronicle-v1';
const sound = createSound();
const sdk = () => window.OpenDesignGameSDK;
const chars = ['一', '二', '三', '四', '五', '六', '七', '八'];
const slots = [[1,2],[1,3],[2,3],[3,3],[3,2],[3,1],[2,1],[1,1]];
const lifeSeed = () => [...crypto.getRandomValues(new Uint32Array(2))].join('-');
let campaign = newCampaign(lifeSeed());
let growthWalk = null;
let saved = null;
let trial = null;
let partyTrial = false;
let partyLearn = false;
let partyReturn = null;
const partyUI = createPartyUI({
  stage,side,dock,button:actionButton,sound,announce,persist:store,
  reward:grant=>grantPartyReward(campaign,grant),leave:leaveParty,
});
let borrowedTide = null;
let tideManual = false;
const tideTrial = () => trial?.kind === 'tide';
const tideLedger = () => tideTrial() ? trial.tide : campaign.tide;
const tideRun = () => tideLedger()?.run;
const tideCombat = () => Object.hasOwn(TIDE_ARENAS,encounter);
const loadout = () => trial?.kind === 'replay' ? trial.loadout : borrowedTide ?? trial?.loadout ?? campaign;
const openingTrial = () => trial?.kind === 'opening';
const formationTrial = () => trial?.kind === 'formation';
const earlyBattle = () => isOpening(encounter) && loadout().progression;
const guidance = () => !trial && !growthWalk && campaign.progression && campaign.guidance !== false;
const firstBattleGuide = () => guidance() && !practice && !localPlayback &&
  (isOpening(encounter) || encounter === 'toad') && firstFormation(campaign, encounter);
const sameBoard = (left, right) => left.every((item, index) => item === right[index]);
const earlyWorldGuide = () => guidance() && tab === 'story' && !campaign.journey && !campaign.conclusion && !campaign.done.rival;
const arenaNow = () => arenaFor(encounter, loadout());
const frontierTrial = () => trial?.kind === 'frontier';
const schoolTrial = () => trial?.kind === 'schools';
const elementDuel = () => Object.hasOwn(ELEMENT_DUELS, encounter);
const tacticalArena = () => Object.hasOwn(POISON_ARENAS, encounter) || Object.hasOwn(SCHOOL_DUELS, encounter) || elementDuel();
const schoolPresets = () => elementDuel() ? ELEMENT_PRESETS : SCHOOL_PRESETS;
const compactCombat = matchMedia('(max-width: 480px)');
const desktopDrag = matchMedia('(pointer: fine)');
const treasureTrial = () => trial?.kind === 'treasure';
const secretTrial = () => trial?.kind === 'secret';
const relayLoan = () => trial?.kind === 'relay' || Boolean(secretTrial() && trial.shoreLoadout);
const worldLoadout = () => frontierTrial() || treasureTrial() || secretTrial() ? loadout() : campaign;
let treasurePane = 'relics';
let cachePresentation = null;
let cacheTimers = [];
const frontierBattle = () => RIFT_ARENAS[encounter];
const skyBattle = () => SKY_ARENAS[encounter];
const ascentRoad = () => Object.keys(ASCENT_ROADS).find(id => ASCENT_ROADS[id].arena === encounter);
let selectingSky = null;
let skyDraft = {};
let skyRoutesOpen = false;
let skyCeremony = null;
const promotionNames = { steles:'金丹初成', hollowSky:'元婴出窍', weave:'化神领域初开', seamGate:'炼虚 · 虚位留影', joinSelf:'合体 · 双影归身', grandVow:'大乘 · 道力初成', carryLamp:'携灯飞升', openGate:'开门飞升' };
const realmNames = { gold:'金丹', nascent:'元婴', spirit:'化神', void:'炼虚', union:'合体', grand:'大乘' };
const worldTabs = ['home','shop','story','routes','journal','sect','rift','treasure'];
const monthCap = current => current.journey?.beyond ? MAX_MONTHS : current.journey ? 3600 : 720;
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
let resultAt = 0;
let beatAt = 0;
let nextBeat = 0;
let pauseLeft = 0;
let pauseAt = 0;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const effectDuration = () => 880 / speed;
const beatLength = () => (earlyBattle() ? 1120 : 1450) / speed;
let speed = 1;
let paused = false;
let beatScore = scoreBeat([]);
let beatEvents = [];
let soundCursor = 0;
let hiddenAt = null;
let reviewFrame = null;
let growthFrom = null;
let selectingSpirit = false;
let toastTimer;
let cancellation;
let touchDrag = null;
let logOpen = false;
let intelOpen = false;
let renderedFrames = 0;
let storageTask = Promise.resolve();
let guideExample;
let guideBeat = 0;
let retryFrom = null;
let reviewSlot = null;
let localPlayback = null;
let relicFilter = '';

const formationLessons = {
  lesson: { title:'一剑一息', board:[null, null] },
  guard: { title:'迎击举镜', board:['twig', null, null] },
  toad: { title:'换阵护苗', board:['twig', null, 'mirror', null] },
};

function formationExercise(state = 'active') {
  const current = loadout();
  const lesson = formationLessons[encounter];
  if (!practice && (formationTrial() || guidance()) && current.formationLessons?.[encounter] === state &&
      lesson?.board.length === current.board.length) return lesson;
  return null;
}

function formationStep(selection = selected) {
  if (!formationExercise()) return null;
  const board = loadout().board;
  if (encounter === 'lesson' || encounter === 'guard') {
    const sword = encounter === 'lesson';
    const item = sword ? 'twig' : 'mirror';
    const target = sword ? 0 : 2;
    if (board[target] !== item) {
      const lead = sword ? '一格走一息，走完再回第一格。' : '看盘上的「竹哨」：许照水第三息重击。';
      return selection === item
        ? { action:'slot', id:target, item, target, text:sword ? '点第一格，放入青竹剑。' : '点第三格，让镜与竹哨同息。' }
        : { action:'relic', id:item, item, target, text:'点器囊里的' + ITEMS[item].name + '。', hint:lead };
    }
    return { action:'start', text:sword ? '青竹剑已入盘。开阵看它再出一剑。' : '护身镜已入第三格。开阵看镜挡竹哨。',
      hint:sword ? '第二格留空，第二息就能回 1 气。' : '第二格回气，给下一周的举镜留气。' };
  }
  if (board.some(id => id && id !== 'hive' && id !== 'drum')) return {
    action:'formation-clear', text:'点清盘，腾出旧阵的格子。', hint:'青竹剑和护身镜会留在器囊。石蟾第三、六息扑苗。',
  };
  const hive = board.indexOf('hive');
  if (hive === -1 || selection === hive) return selection === 'hive' || selection === hive
    ? { action:'slot', item:'hive', source:selection === hive ? hive : undefined, targets:[1,2].filter(slot => slot !== hive),
      text:hive < 0 ? '把蜂房放第二或第三格，赶上扑咬。' : '把蜂房换到高亮格，再试另一种时机。',
      hint:'第一格留空回气。第三息同格时，先放蜂再结算扑咬。' }
    : { action:'relic', id:'hive', item:'hive', text:'点器囊里的蜂房。', hint:'石蟾第三、六息扑苗。有蜂在场，它就先扑蜂。' };
  if (!board.includes('drum')) return selection === 'drum'
    ? { action:'slot', item:'drum', targets:[3], text:'点第四格，让花鼓在蜂房之后催蜂。', hint:'其余空格留着回气，让下周也能出蜂。' }
    : { action:'relic', id:'drum', item:'drum', text:'蜂房已换位。点器囊里的花鼓。', hint:'有活蜂在场，花鼓才能催它们再攻。' };
  return { action:'start', text:'蜂鼓就位。开阵，看看谁替药苗挨扑。', hint:'也可点盘上的蜂房，再点空格换位。' };
}

function formationMarker(action, id) {
  const step = formationStep();
  if (step?.action === action && (step.id === id || step.targets?.includes(id))) return ' data-formation-target';
  return '';
}

function focusFormationStep() {
  const step = formationStep();
  const target = step ? focusAction(step.action, step.id ?? step.targets?.[0]) :
    formationExercise('recommended') ? focusAction('start') : null;
  if (!target) return false;
  const bounds = target.getBoundingClientRect();
  if (bounds.top < 0 || bounds.bottom > (window.visualViewport?.height ?? innerHeight))
    target.scrollIntoView({ block:'nearest', behavior:'instant' });
  return true;
}

function formationWarning(message) {
  const node = $('#formation-warning');
  if (node) node.textContent = message;
}

function checkFormationMove(step, source, target, board) {
  if (step.action === 'start') return '摆法已齐。可开阵实试，或跳过后自由换位。';
  if (step.action === 'formation-clear') return '先点清盘，给蜂房和花鼓腾出空位。';
  if (step.item === 'hive') {
    if (source !== 'hive' && source !== step.source) return '先点蜂房，再点要放入的格。';
    if (target === 0) return '第一格先留空回气，试把蜂房挪到第二或第三格。';
    if (target !== 1 && target !== 2) return '第四格赶不上第三息，试第二或第三格。';
    if (target === step.source) return '蜂房已在这一格。点另一格换位，或按 Esc 取消。';
  } else if (source !== step.item) return '先从器囊选' + ITEMS[step.item].name + '。';
  if (step.target !== undefined && target !== step.target) {
    if (encounter === 'guard' && target === 1) return '提前一息也能挡。第二格留空回气，下一周还能举镜。试第三格。';
    return encounter === 'lesson' ? '试第一格出剑，让第二格吐纳。' : '竹哨第三息落下，请点第三格。';
  }
  if (step.item === 'drum') {
    if (target <= board.indexOf('hive')) return '花鼓要等活蜂出场。试蜂房后面的空格。';
  }
  const nextBoard = arrange(loadout(), source, target).board;
  if (encounter === 'toad' && nextBoard?.includes('drum')) {
    const { first, next } = predict({ ...loadout(), board:nextBoard }, encounter);
    const turns = [...first, ...next];
    const blocked = turns.findIndex(row => row.missing || row.type === 'empty');
    if (blocked >= 0) {
      const row = turns[blocked];
      if (step.item === 'drum' && row.missing) return beatName(blocked + 1) + '花鼓差 ' + row.missing + ' 气。第三格留空，点第四格放鼓。';
      return '这一格会使下周缺气或错过催蜂。换个位置，留下两处空格。';
    }
  }
  return '';
}

function formationRecap() {
  if (!battle.formationExercise || localPlayback) return '';
  const events = battle.events;
  if (encounter === 'lesson') {
    const breath = events.find(event => event.type === 'qi' && event.side === 'you' && event.slot === 1);
    const strike = events.find(event => event.type === 'cast' && event.side === 'you' && event.item === 'twig' && event.turn > 2);
    if (breath && strike) return '第二息吐纳回了 ' + breath.amount + ' 气，第三息回到第一格，青竹剑再出手。';
  }
  if (encounter === 'guard') {
    const block = events.find(event => event.type === 'block' && event.side === 'you' && event.item === 'reeds' && event.sourceSlot === 2);
    if (block) return '第三息亮镜，挡下竹哨 ' + block.amount + ' 点伤害。第二格回的气，下一周还能用。';
  }
  if (encounter === 'toad' && battle.phase === 'win' && battle.crop === 2) {
    const bites = events.filter(event => event.type === 'hit' && event.side === 'foe' && event.effect === 'gulp' && event.target !== 'body' &&
      !events.some(row => row.type === 'intercept' && row.turn === event.turn && row.unit === event.target));
    if (bites.length) return bites.map(event => beatName(event.turn)).join('、') + '，灵蜂替药苗接下扑咬。守住 ' + battle.crop + ' 株。';
  }
  return '';
}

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
  sprout:'M12 21v-9m0 3C5 15 4 11 4 7c5 0 8 3 8 6m0 1c0-6 3-9 8-9 0 5-3 9-8 9M7 21h10',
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

symbols.twig = symbols.vine;
Object.assign(symbols, {
  paper:'M5 3h11l3 4-2 14-4-2-3 2-4-2ZM9 7h6m-7 4c8-3 1 6 7 4',
  ink:'M3 13 8 7h11l2 7-4 5H5ZM5 13h12l3 2m-5-7 5-6',
  coil:'M8 3c9 0 15 8 11 15-4 7-17 3-16-4 0-5 7-7 10-3 2 4-5 6-5 2',
  bolt:'M3 20 8 9 20 3l-6 12ZM8 9l6 6m-4-2 6-6',
  cloak:'M5 5c4-4 10-4 14 0l3 14-6-2-4 4-4-4-6 2ZM8 8l-3 8m11-8 3 8m-7-8v10',
  pin:'M4 20 16 8m-5-4 4 2 4-4-1 6 3 2-6 1-4-7',
  moon:'M4 20c2-6 9-8 13-17 5 8-3 13-9 13Zm0-6 6 6',
  jade:'M8 22V8l4-6 4 6v14ZM10 9l4 3-4 3 4 3',
  fen:'M3 17c6 1 9-4 17-8l-3 8c-5 4-10 5-14 0ZM8 15l5-9m-1 7 7-9',
  ridge:'M2 19 9 7l3 5 4-8 6 15ZM6 19l4-6 3 3m3 3 3-5',
  star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM12 8v8m-4-4h8',
  field:'M12 3C4 3 2 7 2 12s5 9 10 9 10-4 10-9S18 3 12 3Zm0 4c-4 0-6 2-6 5s3 5 6 5 6-2 6-5-2-5-6-5Z',
  imprint:'M3 5h10v10H3ZM11 9h10v10H11ZM4 20l16-16',
  treasure:'M3 8l4-4h10l4 4v12H3ZM3 11h18M10 10h4v5h-4Z',
  venom:'M9 3h6m-5 0v4L5 13v5l3 3h8l3-3v-5l-5-6V3M5 15c5-4 7 4 14 0',
  thorn:'M3 20 21 3l-4 2m4-2-2 5M8 12l4 4m-5 1 3 3',
  ember:'M6 18h12l2 3H4Zm2-1C3 11 13 9 11 3c6 4 9 9 5 14m-6 0c-2-3 3-4 3-7 3 3 3 5 0 7',
  frost:'M3 21 20 4m-9 10 1-7m0 7 7-1m-3-3 1-6m-1 6 6-1M3 21l5-2-3-3Z',
  fuse:'M12 3c0 5 6 6 6 10a6 6 0 1 1-12 0c0-3 4-6 6-10Zm-3 13 3 3 3-3',
  cleanse:'M12 3c2 5 7 8 7 12a7 7 0 0 1-14 0c0-4 5-7 7-12Zm-4 12 3 3 5-5',
  brace:'M4 6 12 3l8 3v8c0 4-4 7-8 8-4-1-8-4-8-8V6Zm4 2 8 4-8 4',
  echo:'M10 3a3 3 0 1 0 0 6m0 2c-5 0-7 4-6 9h6m5-15a3 3 0 1 1 0 6m0 2c5 0 7 3 6 7h-6',
});

function icon(name, extra = '') {
  return '<span class="icon ' + extra + '" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="' + symbols[name] + '"/></svg></span>';
}

function actionButton(action, label, options = {}) {
  const { kind = 'secondary', id, disabled, pressed, arrow = false, ariaLabel } = options;
  return '<button type="button" class="' + kind + '" data-action="' + action + '"' + (id == null ? '' : ' data-id="' + id + '"') +
    (ariaLabel ? ' aria-label="' + escapeText(ariaLabel) + '"' : '') +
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

function validReplay(battle) {
  const playerBoard = battle?.you?.board;
  const foeBoard = battle?.foe?.board;
  const validBoard = board => Array.isArray(board) && board.every(id => id === null || Object.hasOwn(ITEMS, id));
  const validLife = team => Number.isFinite(team?.maxHp) && team.maxHp > 0 && team.maxHp <= 300;
  return (Object.hasOwn(ARENAS, battle?.id) || battle?.id === 'guard') &&
    [2, 3, 4, 6, 8].includes(playerBoard?.length) && [4, 6, 8].includes(foeBoard?.length) &&
    validBoard(playerBoard) && validBoard(foeBoard) && validLife(battle.you) && validLife(battle.foe);
}

function readSave(value) {
  try {
    const data = typeof value === 'string' ? JSON.parse(value) : value;
    const current = data?.campaign;
    if (current?.version !== 1 || !Number.isInteger(current.months) || current.months < 0 || current.months > MAX_MONTHS ||
      !Array.isArray(current.board) || !(current.progression ? [2, 3, 4, 6, 8] : [8]).includes(current.board.length) || !current.board.every(id => id === null || RELICS.includes(id)) ||
      !Array.isArray(current.timeline) || !current.inventory || !current.choice || !current.done || !current.seen ||
      !current.nurture || !current.mastery || !Object.hasOwn(PATHS, current.path)) return null;
    if (current.progression && (!canAttune(current) || !Number.isInteger(current.spiritSlot) || current.spiritSlot < 0 ||
        current.spiritSlot >= current.board.length)) current.spiritSlot = null;
    if (data.battle && !validReplay(data.battle)) return null;
    current.battleCount ??= {};
    current.scouts ??= {};
    restoreGrowth(current);
    restoreJourney(current);
    restoreFrontier(current);
    restoreTreasure(current);
    restoreParty(current);
    restoreTide(current);
    restoreSecrets(current);
    if (Object.hasOwn(TIDE_ARENAS,data.battle?.id) && !Object.hasOwn(TIDE_COMPANIONS,data.battle.tideAlly)) return null;
    if (data.battle?.growth) data.battle.growth = restoreBattleGrowth(data.battle.growth, data.battle.path);
    if (data.battle?.rules >= 7) data.battle.lineage = restoreLineage(data.battle.lineage);
    if (data.battle?.rules >= 9) data.battle.treasure = restoreBattleTreasure(data.battle.treasure);
    if (data.battle?.rules >= 8 && SKY_ARENAS[data.battle.id]) {
      const ticket = typeof data.battle.sky?.ticket === 'string' ? data.battle.sky.ticket : null;
      data.battle.sky = { ...restoreSkyBattle(data.battle.sky, data.battle.id), ticket };
    }
    if (data.battle?.rules >= 6) data.battle.realm = restoreBattleRealm(data.battle.realm, data.battle.you.board);
    return data;
  } catch { return null; }
}

function store() {
  if (localPlayback) return;
  const run = tideRun();
  if (borrowedTide && ['cross','second'].includes(run?.step) && ['prep','battle'].includes(view)) {
    run.board = borrowedTide.board.slice();
  }
  if (view === 'title' || trial || partyTrial || growthWalk) return;
  const snapshot = JSON.stringify({ campaign, tab, encounter, view, battle: view === 'battle' || view === 'result' ? battle : null,
    retryFrom: view === 'prep' ? retryFrom : null, practice, resultReward });
  saved = readSave(snapshot);
  try { localStorage.setItem(saveKey, snapshot); } catch { canStore = false; }
  if (sdk()?.storage?.setJson) storageTask = storageTask.then(() => sdk().storage.setJson(saveKey, readSave(snapshot))).catch(() => {});
}

function show(next, targetTab = tab) {
  if (['battle','result'].includes(view) && !['battle','result'].includes(next)) sound.silence();
  view = next;
  tideManual = false;
  if (next === 'world' && !trial && !campaign.treasure && treasureAvailable(campaign)) restoreTreasure(campaign);
  skyCeremony = null;
  tab = targetTab;
  warning = '';
  draw();
  store();
}

function topbar() {
  $('#audio-mark').innerHTML = icon(sound.muted() ? 'mute' : 'sound');
  $('#audio-label').textContent = sound.muted() ? '静音' : '声音';
  $('#menu-mark').innerHTML = icon('menu');
  $('#world-guide').hidden = view !== 'world' || earlyWorldGuide();
  $('#world-trial').hidden = trial || view === 'prep' && (formationExercise() || formationExercise('recommended')) || !['world', 'prep', 'result'].includes(view);
  const active = borrowedTide && !tideTrial() ? campaign : loadout();
  const rank = active.journey?.rank;
  const step = journeyStep(campaign);
  const fightVolume = ['prep','battle','result'].includes(view) && skyBattle() ? (skyBattle().style === 'union' ? 'union' : 'grand') : null;
  $('#volume').textContent = view === 'tide' || tideCombat() && ['prep','battle','result'].includes(view) ? '雁回渡 · 潮信' : view === 'party' ? '雁回渡 · 结伴斗法' : schoolTrial() ? '洗药汀 · 流派试招' : treasureTrial() ? '快试 · 开箱共斗' : frontierTrial() ? '后续试玩 · ' + realmNames[rank] :
    trial?.kind === 'journey' ? '境界试玩' : step && view !== 'title' && rank !== 'recover' ? VOLUME_NAMES[fightVolume ?? step.style] : '卷一 · 雁回渡';
  const ascended = Object.keys(active.sky?.lineages ?? {}).length > 0;
  const level = ascended ? '飞升' : realmNames[rank] ??
    (campaign.foundation ? '筑基初期' : '炼气' + Math.min(13, Math.ceil(Math.max(1,campaign.cultivation) / 6.5)) + '层');
  $('#resources').innerHTML = view === 'title' || trial || partyTrial ? '' : '<div class="age">' + age(campaign) + '岁 <small>' + (campaign.months % 12 + 1) + '月</small></div>' +
    '<div class="resource"><b>' + level + '</b><span>' + (({ grand:'道力已成', union:'分身可合', void:'虚位已开', spirit:'领域已布', nascent:'分身已成', gold:'本命已启' })[rank] ??
      (
      campaign.foundation ? '道基已成' : '修为 ' + Math.min(84,Math.floor(campaign.cultivation)) + '/84')) + '</span></div>' +
    '<div class="resource"><b>' + Number(campaign.stones) + '</b><span>灵石</span></div>' +
    '<div class="resource"><b>' + Number(campaign.favor) + '</b><span>贡献</span></div>';
}

function drawTitle() {
  stage.innerHTML = '<div class="opening"><span class="section-type">卷一　·　雁回渡</span><h1><span>山中</span><span>一甲子</span></h1>' +
    '<p>十六岁，你从江里捞起一只蜂箱。<br>六十年后，等潮水送你去找师父。</p><div class="actions-row">' +
    (saved ? actionButton('continue', '继续修行', { kind: 'primary', arrow: true }) + actionButton('new-prompt', '重开一生') :
      actionButton('new', '入山修行', { kind: 'primary', arrow: true })) +
    actionButton('tide-trial', '快试潮信') + actionButton('formation-trial', '手把手布阵') + '</div><details class="opening-extras"><summary>更多试玩与入门</summary><div class="actions-row">' +
    actionButton('secret-trial', '快试奇缘') + actionButton('party-learn', '结伴入门') + actionButton('party-trial', '结伴自由试阵') +
    actionButton('frontier-trial', '快试后续篇') + actionButton('treasure-trial', '开箱试宠') + actionButton('school-trial', '流派试招') +
    actionButton('journey-trial', '快试金丹 / 元婴') + actionButton('opening-trial', '渡口试练') + actionButton('trial', '试剑台') +
    actionButton('growth-walk', '雁回游历') + actionButton('guide', icon('book') + '斗法入门') + '</div></details></div><div class="opening-mark">潮往山中　｜　故人待渡</div>';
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
    story: guidance() ? '许照水在渡口等你。先看一格出剑、一格回气。' : '渡口的雾还没散，阿芦已经拽住了半沉的木箱。箱盖是师父的字。许照水在船桩前等你，说先试一剑。给剑留一格吐纳，下周便还能出手。',
    action: actionButton('prep', '布阵试手', { id: 'lesson', kind: 'primary', arrow: true }),
  };
  if (campaign.progression && !campaign.done.guard) return {
    overline: '第三格 · 护身镜', title: '借镜照水',
    story: '竹哨在第三息响。把镜摆在竹哨前一息或同一息，再看它挡下多少。',
    action: actionButton('prep', '试一试护身镜', { id: 'guard', kind: 'primary', arrow: true }),
  };
  if (campaign.progression && campaign.board.length === 4 && campaign.choice.essence && !campaign.done.toad) return {
    overline: '第四格 · 飞剑与蜂群', title: '药谷守苗',
    story: guidance() ? '带蜂去药谷，它们会替你拦下石蟾，护住两株苗。' : '剑走直路，蜂能留场。石蟾先扑随从，扑不到才吞苗。用实战挑一套顺手的阵，守成便可开第五、六格。',
    action: actionButton('prep', '去守药苗', { id: 'toad', kind: 'primary', arrow: true }) +
      (guidance() ? '' : campaign.journey ? actionButton('tab', '去洞府补修为', { id: 'home', kind: 'quiet' }) :
        actionButton('retreat', '先去修行', { id: 'next', kind: 'quiet' })),
  };
  if (earlyWorldGuide() && age(campaign) >= 36 && age(campaign) < 46 && canBattle(campaign, 'kiln') && !campaign.done.kiln) return {
    overline: '药谷 · 废窑旧约', title: '石傀初阵', story: '先让石傀替你挡废窑的重刀，再放灵蜂。胜后能取一道蓄雷阵旗。',
    action: actionButton('prep', '去废窑试石傀', { id:'kiln', kind:'primary', arrow:true }) +
      actionButton('retreat', '先去修行', { id:'next', kind:'quiet' }),
  };
  const step = journeyStep(campaign);
  if (step && campaign.foundation) {
    const routeOptions = step.route && Object.entries(JOURNEY_ROUTES[step.route]).map(([id, route]) =>
      option('journey-road', id, route.name, '+' + route.years + ' 年 · ' + route.items.map(item => ITEMS[item].name).join('、') +
        ' · ' + route.stones + ' 石、' + route.sand + ' 铭砂')).join('');
    const arena = LATE_ARENAS[step.arena] ?? SKY_ARENAS[step.arena];
    return {
      overline: VOLUME_NAMES[step.style],
      title: step.title, story: step.text,
      action: routeOptions ? '<div class="choice-list">' + routeOptions + '</div>' :
        step.sky ? skyActions(campaign, step.sky) :
        arena ? actionButton(skyStepArena(step.arena) ? 'sky-prep' : 'prep', '布阵 · ' + arena.name, { id: step.arena, kind: 'primary', arrow: true }) +
          actionButton('practice-prep', '免费推演', { id: step.arena, kind: 'quiet' }) :
          step.rift ? actionButton('tab', '去' + RIFTS[step.rift].name, { id:'rift', kind:'primary', arrow:true }) :
          step.complete ? continueSkyButton() + ['finalTide', 'finalSky'].map(finalTrial).join('') :
          actionButton('beyond', '继续修行 · 苇天织神', { kind:'primary', arrow:true }) +
          actionButton('prep', '归港再问 · 潮', { id:'lanternTide' }) +
          actionButton('prep', '归港再问 · 月', { id:'lanternMoon' }),
    };
  }
  if (!campaign.journey && age(campaign) >= 76 && (campaign.done.rival || !campaign.foundation)) return {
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
  if (step) return { overline: '卷一续灯 · 筑基补修', title: step.title, story: step.text,
    action: actionButton('tab', '入洞府补修行', { id: 'home', kind: 'primary' }) };
  return {
    overline: campaign.done.rival ? '潮前　·　归舟未至' : '雁回渡　·　年岁如流',
    title: campaign.done.rival ? '静候甲子潮' : '养一方山水',
    story: campaign.done.rival ? '许照水把旧路图系上船桩，陪你等甲子潮。' :
      campaign.done.toad ? '养好六格周天，下次约期再去试阵。' : '洞府灵脉只能温养一物。下山可往芦滩采药、去坊市盘货，也可以闭关到下一桩约期。',
    action: actionButton('retreat', '修行至' + milestone.year + '岁', { id: 'next', kind: 'primary', arrow: true }) +
      actionButton('tab', '先下山', { id: 'routes', kind: 'quiet' }),
  };
}

function yearsText(years) {
  return Number(years.toFixed(1)) + '年';
}

function encounterNotice() {
  const event = encounterNow(campaign);
  if (!event) return '';
  return '<div class="growth-notice"><div><small>雁回奇遇</small><strong>' + event.title + '</strong></div>' +
    actionButton('encounter-open', '前去看看', { kind: 'tag-button', arrow: true }) + '</div>';
}

function secretNotice(current, prominent = false) {
  const event = secretEvent(current);
  const archive = secretArchive(current);
  const journal = archive.length ? actionButton('secret-archive','待访 · ' + archive.length,{kind:'tag-button'}) : '';
  if (event) return '<div class="growth-notice"><div><small>山中奇缘' + (current.secrets.pinned ? ' · 已钉住' : '') + '</small><strong>' + event.title + '</strong></div>' +
    actionButton('secret-open','前去看看',{kind:prominent ? 'primary' : 'tag-button', arrow:true}) + journal + '</div>';
  const hint = secretHint(current);
  return (hint ? '<p class="meridian-cue">' + hint + '</p>' : '') + journal;
}

function openSecret() {
  if (view !== 'world') return;
  const event = secretEvent(worldLoadout());
  if (!event) return;
  const choices = event.choices.map(choice => {
    const costs = [choice.stones && choice.stones + ' 灵石', choice.favor && choice.favor + ' 贡献'].filter(Boolean);
    return option('secret-choice',event.id + '.' + choice.id,choice.name,
      choice.detail + (costs.length ? ' 耗 ' + costs.join('、') + '。' : ''),!choice.affordable);
  }).join('');
  openDialog(event.title,'<div class="encounter-art" aria-hidden="true">' + encounterArt(event.art) +
    '</div><p>' + event.text + '</p><div class="choice-list">' + choices + '</div>',
    actionButton('close','稍后再来') +
    (secretTrial() ? actionButton('secret-choice','留记号，过几程再来',{id:event.id + '.defer',kind:'quiet'}) :
      actionButton('secret-choice','留记号',{id:event.id + '.archive',kind:'quiet'}) + actionButton('secret-choice',worldLoadout().secrets.pinned ? '解钉' : '钉住',
        {id:event.id + (worldLoadout().secrets.pinned ? '.unpin' : '.pin'),kind:'tag-button'})));
}

function keepsakeCard(id, action) {
  const item = KEEPSAKES[id];
  return '<article class="treasure-card rare">' + treasureArt(id) +
    '<div class="treasure-card-body"><small class="treasure-rarity">奇珍</small><h3>' + item.name + '</h3><p>' + item.text +
    '</p><p class="treasure-plan">' + item.plan + '</p><div class="actions-row">' + action + '</div></div></article>';
}

function keepsakeEntry(current) {
  if (!keepsakeIds(current).length) return '';
  const mounted = KEEPSAKES[current.secrets.equipped]?.name;
  return '<div class="treasure-entry"><div><strong>随身奇珍</strong><small>' + (mounted ?? '尚未佩带') +
    '</small></div>' + actionButton('keepsake-kit','查看',{kind:'tag-button'}) + '</div>';
}

function keepsakeKit() {
  const formation = loadout();
  const ids = keepsakeIds(formation);
  if (!ids.length) return;
  openDialog('随身奇珍','<p>奇珍有独立位置，可同时随身带一件。</p><div class="treasure-gallery">' +
    ids.map(id => {
      const active = formation.secrets.equipped === id;
      return keepsakeCard(id,actionButton('keepsake-equip',active ? '取下' : '佩带',{id:active ? 'none' : id,kind:'tag-button'}));
    }).join('') + '</div>',
    actionButton('close','收起',{kind:'primary'}));
  modal.classList.add('treasure-dialog');
}

function showKeepsakeReward(selected) {
  openDialog('奇珍入囊','<p>' + selected.note + '</p>' +
    keepsakeCard(selected.reward,actionButton('keepsake-equip','佩带奇珍',{id:selected.reward,kind:'primary'})),
    actionButton('close','先收下'));
  sound.keepsake();
}

function enterSecretTrial() {
  if (trial || growthWalk) return;
  trial = { kind:'secret', loadout:newSecretTrial(), returnTo:{ view, tab, encounter, battle, practice, resultReward, speed,
    paused, selected, itemDetail, intelOpen, logOpen, growthFrom, retryFrom, reviewSlot, relicFilter } };
  speed = 1;
  show('world','story');
  scrollTop();
}

function drawSecretTrial() {
  const current = loadout();
  const records = current.secrets.records;
  const found = keepsakeIds(current).includes('snailLamp');
  const pending = Boolean(secretEvent(current));
  const ended = records.snailGift?.choice === 'lampstand';
  drawStage('雁回渡','奇缘试玩 · ' + age(current) + ' 岁','水从苇根分成两股。');
  const walk = records.snailShoal ? ['river','沿岸寻访'] : records.snail ? ['retreat','等退水再访'] : ['river','沿岸采药'];
  side.innerHTML = '<div class="section-type">独立试玩 · 不写年谱</div><h2>浅滩微光</h2>' +
    (trial.response ? '<p class="verse" role="status" data-secret-response>' + escapeText(trial.response) + '</p>' :
      ended ? '<p class="verse">每逢夜渡，你都能看见桩上留着的灯。</p>' : '') +
    (ended ? '' : secretNotice(current,true)) +
    (found ? keepsakeEntry(current) : '') + '<div class="side-footer">' +
    (found ? actionButton('secret-fight','去白芦试阵',{kind:'primary',arrow:true}) :
      pending || ended ? '' : actionButton('secret-walk',walk[1],{id:walk[0],kind:'primary',arrow:true})) +
    (trial.sparred ? actionButton('relay-entry','借六格到粥棚接灯',{kind:'tag-button'}) : '') +
    actionButton('secret-restart','重走浅滩',{kind:ended ? 'primary' : 'quiet'}) +
    actionButton('return','退出奇缘试玩',{kind:'quiet'}) + '</div>';
  dock.replaceChildren();
}

function qualityMark(rank) {
  return '<span class="quality" data-rank="' + rank + '"><i aria-hidden="true"></i>' + QUALITY[rank] + '</span>';
}

function openEncounter() {
  const event = encounterNow(campaign);
  if (!event || view !== 'world') return;
  const choices = event.choices.map(choice => {
    const { result, study } = choice;
    const cost = [choice.stones && choice.stones + ' 石', choice.favor && choice.favor + ' 贡献'].filter(Boolean).join('、');
    const rewards = [];
    if (result?.trait) {
      const owned = campaign.inventory[result.id];
      const before = relicGrowth(campaign, result.id);
      rewards.push(ITEMS[result.id].name + ' · ' + (owned ? QUALITY[before.rank] + ' → ' : '') +
        QUALITY[result.rank] + '「' + AFFIXES[result.trait].name + '」', AFFIXES[result.trait].text);
    }
    const powder = (choice.sand || 0) + (result?.sand || 0);
    if (powder) rewards.push('铭砂 +' + powder + (result?.sand ? '（原器满品，仍留器囊）' : ''));
    if (study) {
      const points = Math.min(study[1], 8 - pathStudy(campaign, study[0]).points);
      if (points) rewards.push(STUDIES[study[0]].name + '心得 +' + points);
    }
    if (choice.detail) rewards.push(choice.detail);
    return option('encounter-choice', event.id + '.' + choice.id, choice.name,
      (cost ? '耗 ' + cost + ' · ' : '') + rewards.join(' · '), !choice.affordable);
  }).join('');
  openDialog(event.title, '<div class="encounter-art" aria-hidden="true">' + encounterArt(event.id) + '</div><p>' + event.text + '</p>' +
    '<div class="choice-list">' + choices + '</div>', actionButton('close', '稍后再来'));
}

let growthPane = 'study';
let growthRelic = 'vine';

function traitInfo(trait, source) {
  const affix = AFFIXES[trait];
  return '<li><strong>' + affix.name + '</strong><span>' + affix.text + '</span>' +
    (source ? '<small>得自 · ' + escapeText(source) + '</small>' : '') + '</li>';
}

function studyPanel() {
  const studies = Object.entries(STUDIES).filter(([id]) => id !== 'poison' || campaign.growth.poisonKit);
  return '<p>首胜用对应招式得 2 心得。主修每闭关一年得 1，奇遇也可获心得。各路上限 8，可随时改修。</p>' +
    '<div class="growth-rows">' + studies.map(([id, study]) => {
      const progress = pathStudy(campaign, id);
      const stage = ['未入门', '初识', '分途', '通玄'][progress.level];
      const main = campaign.path === id;
      return '<section class="study-row"><div class="growth-heading">' + icon(({ sword:'vine', swarm:'hive', stone:'stone', talisman:'paper', thunder:'bolt', poison:'venom' })[id]) +
        '<h3>' + study.name + '</h3><span>' + stage + ' · ' + progress.points + '/8 心得</span>' +
        actionButton('study-select', main ? '主修中' : '改为主修', { id, kind: 'tag-button', pressed: main, disabled: main }) + '</div>' +
        '<p>' + study.passive[0] + '，2 心得。' + study.passive[1] + '</p>' +
        (progress.level < 2 ? '<p>4 心得择一分支。实战：' + study.evidence + '。</p>' :
          '<div class="choice-list">' + Object.entries(study.branches).map(([branch, [name, description]]) =>
            '<button type="button" class="option study-branch" data-action="study-branch" data-id="' + id + '.' + branch +
            '" aria-pressed="' + (progress.branch === branch) + '"><strong>' + name +
            (progress.branch === branch ? ' · 已选' : '') + '</strong><small>' + description + '</small></button>').join('') + '</div>') +
        (progress.next ? '<small>下一阶还需 ' + (progress.next - progress.points) + ' 心得</small>' : '') + '</section>';
    }).join('') + '</div>';
}

function studyNotice(current) {
  if (trial || !current.done.toad || !growthAvailable(current)) return '';
  const study = STUDIES[current.path];
  const progress = pathStudy(current,current.path);
  const name = ['参悟','初识','分途','通玄'][progress.level];
  const branch = study.branches[progress.branch]?.[0];
  const next = progress.level >= 2 && !branch ? '选一支，可在废窑与洞府换阵试招。' :
    branch ? '已修' + branch + ' · ' + study.branches[progress.branch][1] : study.passive[1] + ' 四心得可择分支。';
  const milestone = progress.level >= 2 ? '' : actionButton('retreat','闭关至分途',
    {id:(4 - progress.points) * 12 - (current.growth.trained[current.path] ?? 0),kind:'quiet'});
  return '<div class="growth-notice study-current"><div><small>主修 · ' + name + ' · ' + progress.points + '/8 心得</small><strong>' +
    study.name + '</strong><small>' + next + '</small></div>' + actionButton('growth-open', progress.level >= 2 && !branch ? '择流派分支' : '修习与分支',
    {id:'study',kind:'tag-button'}) + milestone + '</div>';
}

function relicPanel() {
  const ids = RELICS.filter(id => campaign.inventory[id] && !ITEMS[id].single);
  const id = ids.includes(growthRelic) ? growthRelic : ids[0];
  if (!id) return '<p>器囊尚无可温养的法器。</p>';
  const gear = relicGrowth(campaign, id);
  const item = ITEMS[id];
  const compare = (replace = null) => {
    const preview = previewRefine(campaign, id, replace);
    if (!preview) return '';
    const name = replace ? AFFIXES[replace].name + ' → ' + AFFIXES[preview.trait].name :
      QUALITY[gear.rank] + ' → ' + QUALITY[preview.rank] + ' · 添「' + AFFIXES[preview.trait].name + '」';
    return option('refine', id + '.' + (replace ?? 'rank'), name,
      '耗 ' + preview.stones + ' 石、' + preview.sand + ' 铭砂 · ' + AFFIXES[preview.trait].text, !preview.affordable);
  };
  return '<p>良品一铭，上品两铭。首胜、奇遇和重得同器可得铭砂。温养会保留旧铭。</p>' +
    '<div class="relic-picker">' + ids.map(key => actionButton('growth-relic', relicIcon(key) + ITEMS[key].name, { id:key, kind:'tag-button', pressed:id === key })).join('') + '</div>' +
    '<section class="relic-detail"><div class="growth-heading">' + relicIcon(id) + '<h3>' + item.name + '</h3>' +
    qualityMark(gear.rank) + '<small>' + gear.affixes.length + '/' + gear.rank + ' 铭</small></div><p>' + item.text + '</p>' +
    (gear.affixes.length ? '<ul class="trait-list">' + gear.affixes.map(trait => traitInfo(trait, gear.source[trait])).join('') + '</ul>' : '<p>此器还没有铭文。</p>') +
    (campaign.growth.ready ? '<div class="choice-list">' + compare() + gear.affixes.map(trait => compare(trait)).join('') + '</div>' :
      '<p>先去处理渡头磨剑石的奇遇，开启温养。</p>') + '</section>';
}

function openGrowth(pane = growthPane) {
  if (trial || !growthAvailable(campaign) || !['world', 'prep', 'result'].includes(view)) return;
  growthPane = pane;
  const nav = '<div class="growth-nav actions-row" role="group" aria-label="修行与器囊">' +
    actionButton('growth-tab', '流派', { id:'study', kind:'tag-button', pressed:pane === 'study' }) +
    actionButton('growth-tab', '养器', { id:'relic', kind:'tag-button', pressed:pane === 'relic' }) +
    '<small>灵石 ' + campaign.stones + ' · 铭砂 ' + campaign.growth.sand + '</small></div>';
  openDialog('修行与器囊', nav + (pane === 'study' ? studyPanel() : relicPanel()), actionButton('close', '收好'));
}

function beginGrowthWalk() {
  if (trial || growthWalk || !['title', 'world'].includes(view)) return;
  modal.close();
  growthWalk = { campaign, tab, view, encounter, battle, practice, resultReward, growthFrom };
  campaign = newGrowthWalk(lifeSeed());
  encounter = 'toad';
  battle = null;
  practice = false;
  resultReward = '';
  growthFrom = null;
  show('world', 'home');
  scrollTop();
}

function leaveGrowthWalk() {
  if (!growthWalk) return;
  modal.close();
  ({ campaign, tab, view, encounter, battle, practice, resultReward, growthFrom } = growthWalk);
  growthWalk = null;
  draw();
  scrollTop();
  focusAction('growth-walk');
}

function worldSide() {
  const pending = pendingChoice(campaign);
  if (pending) {
    const event = CHOICES[pending];
    let choices = event.options;
    if (pending === 'market' && age(campaign) > 30) choices = choices.filter(entry => entry.id !== 'bid');
    const essenceGuide = earlyWorldGuide() && pending === 'essence';
    const essenceNotes = { drink:'立得十二修为。', feed:'温养蜂后，日后能多一只灵蜂。', gift:'结下舟契，往后采药多得灵石。' };
    return '<div class="section-type">旧约与取舍</div><h2>' + (essenceGuide ? '一瓶灵髓' : event.name) + '</h2><p class="verse">' +
      (essenceGuide ? '按喜好选，三种选法都能守苗。' : event.text) + '</p>' +
      '<div class="choice-list">' + choices.map(entry => option('choice', pending + '.' + entry.id, entry.name, essenceGuide ? essenceNotes[entry.id] : entry.text, entry.id === 'bid' && campaign.stones < 5)).join('') + '</div>' +
      (pending === 'market' && age(campaign) > 30 ? '<div class="site-notice">小会已散，陆蒲仍在渡口接活。</div>' : '') +
      '<div class="site-notice">' + (pending === 'essence' ? '这一生只选一次。' : '后续取舍会写入年谱。') + '</div>';
  }
  const goal = worldGoal();
  const headlines = earlyWorldGuide() || tideEligible(campaign) && tab === 'story' ? [] : campaign.timeline.slice(0, 3);
  return '<div class="section-type">' + goal.overline + '</div><h2>' + goal.title + '</h2><p class="verse">' + goal.story +
    '</p>' + (headlines.length ? '<ul class="timeline">' + headlines.map(row => '<li><time>' + row.age + '岁</time>' + escapeText(row.text) + '</li>').join('') + '</ul>' : '') +
    '<div class="side-footer">' + goal.action + '</div>';
}

function calendar() {
  const step = journeyStep(campaign);
  if (step) return '<div class="journey-summary">' + (!step.sky ? '<p>' + escapeText(step.text) + '</p>' : '') +
    actionButton('first-ending', '回望甲子潮') + '</div>';
  return openingCalendar();
}

function openingCalendar() {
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
    (sectAvailable(campaign) ? actionButton('tab', icon('ridge') + '宗门', { id:'sect', kind:'tag-button', pressed:tab === 'sect' }) +
      actionButton('tab', icon('star') + '秘境', { id:'rift', kind:'tag-button', pressed:tab === 'rift' }) : '') +
    (campaign.treasure ? actionButton('tab', icon('treasure') + '宝舍', { id:'treasure', kind:'tag-button', pressed:tab === 'treasure' }) : '') +
    actionButton('tab', icon('book') + '年谱', { id: 'journal', kind: 'tag-button last', pressed: tab === 'journal' }) + '</nav>';
}

function poisonEntry(current) {
  if (!growthAvailable(current) || growthWalk) return '';
  return '<div class="site-notice"><b>洗药汀 · 青瘴经</b>' +
    (current.growth.poisonKit ? actionButton('growth-open', '修习青瘴经', { id:'study', kind:'tag-button' }) +
      Object.entries(POISON_ARENAS).map(([id, arena]) =>
        actionButton('prep', arena.name, { id, kind:'tag-button' })).join('') :
      actionButton('poison-kit', '向陆蒲领毒修试器', { kind:'tag-button' })) +
    actionButton('school-trial', '流派试招', { kind:'tag-button' }) +
    (current.growth.elementKit ? '<details class="prep-intel"><summary>冰火试器 · 怎么搭配</summary>' +
      '<p>火毒需先领毒修试器。苔关可用「冰毒候发」，洗药问脉可用「火毒过洗露」或「寒针接青藤」。</p>' +
      '<p>二气起手的「寻访废窑」可用青瘴壶、空、空、卷焰灯，绕过第二、三息的镜光。' +
      '冰控用空、青竹剑、凝霜针、空；先用剑破镜，再截第四息断水，第四格有引雷符还能碎冰。</p>' +
      '<p>用护体挡住本体命中，火毒成形前先洗露。寒针会先熄灭目标身上的火毒，即使是你点的火。药苗和劫象依原时序。</p></details>' :
      actionButton('element-kit', '领冰火试器', { kind:'tag-button' })) + '</div>';
}

function homeDock() {
  const opened = Boolean(campaign.choice.essence);
  const available = opened && campaign.months < monthCap(campaign);
  const medicineAvailable = age(campaign) >= 46 && !campaign.medicine;
  const medicine = campaign.medicine ? '主药已备 · ' + escapeText(campaign.medicine) : '主药待取 · 四十六岁花期';
  return (growthAvailable(campaign) ? '<div class="growth-notice"><div><small>雁回洞府</small><strong>修行与器囊</strong></div>' +
      actionButton('growth-open', '修习与温养', { kind:'tag-button' }) +
      (growthWalk ? actionButton('growth-exit', '结束游历', { kind:'quiet' }) : actionButton('growth-walk', '雁回游历', { kind:'quiet' })) + '</div>' : '') +
    (campaign.conclusion && !growthWalk ? '<div class="site-notice">' +
      (campaign.journey ? actionButton('first-ending', '回望甲子潮') :
        actionButton('journey-continue', campaign.foundation ? '继续修行 · 沉碑问丹' : '续灯修行 · 补筑基', { kind: 'primary' })) + '</div>' : '') +
    (campaign.done.lantern && !growthWalk ? '<div class="site-notice">' + (campaign.journey.beyond ? '' :
      actionButton('beyond', '继续修行 · 苇天织神', { kind:'primary' })) +
      actionButton('port-ending', '回望百年灯渡', { kind:'quiet' }) +
      actionButton('prep', '归港再问 · 潮', { id:'lanternTide' }) +
      actionButton('prep', '归港再问 · 月', { id:'lanternMoon' }) + '</div>' : '') +
    (campaign.done.lastFerry && !growthWalk ? '<div class="site-notice">' +
      (campaign.journey.skyward ? actionButton('tab', campaign.sky.leg === null ? '续行七卷' : '返回渡劫与天门', { id:'story', kind:'primary' }) : continueSkyButton()) +
      actionButton('void-ending', '回望山外有渡', { kind:'quiet' }) + '</div><div class="site-grid two">' +
      ['finalTide', 'finalSky'].map(finalTrial).join('') + '</div>' + skyRecord(campaign) : '') +
    realmTools(campaign) +
    '<div class="site-grid three">' +
    option('retreat', '12', '闭关一年', '专修当前功法。', !available) +
    option('retreat', '36', '闭关三年', '洞府灵物照常生长。', !available) +
    option('retreat', '120', '闭关十年', '先查看途中约期，再确认。', !available) +
    (campaign.journey?.beyond ? option('retreat', '720', '闭关一甲子', '长年温养与参悟。', !available) : '') +
    option('exchange', 'favor', '四贡献兑换主药', '找陆蒲换取玉髓芝。', !medicineAvailable || campaign.favor < 4) +
    option('exchange', 'debt', '替陆蒲采药两年', '无需灵石和贡献，换一味主药。', !medicineAvailable) +
    option('foundation', 'now', '叩关筑基', medicine + '。', Boolean(!campaign.medicine || campaign.cultivation < 84 || campaign.foundation)) + '</div>' +
    '<div class="site-notice"><span>主修 · ' + PATHS[campaign.path] + ' · ' + yearsText(campaign.mastery[campaign.path] ?? 0) +
    '</span><label>灵脉温养 <select data-setting="tending"' + (opened ? '' : ' disabled') + '><option value="">静养灵脉</option>' +
    (campaign.choice.essence === 'feed' ? '<option value="hive"' + (campaign.tending === 'hive' ? ' selected' : '') + '>蜂后 · ' + yearsText(campaign.nurture.hive) + '/30</option>' : '') +
    '<option value="vine"' + (campaign.tending === 'vine' ? ' selected' : '') + '>青藤剑胚 · ' + yearsText(campaign.nurture.vine) + '</option>' +
    (campaign.inventory.stone ? '<option value="stone"' + (campaign.tending === 'stone' ? ' selected' : '') + '>石傀 · ' + yearsText(campaign.nurture.stone) + '</option>' : '') +
    '</select></label>' + (campaign.foundation ? '<label>应变 <select data-setting="response"><option value="recall"' + (campaign.response ? ' selected' : '') + '>见风护蜂</option><option value=""' + (!campaign.response ? ' selected' : '') + '>关闭</option></select></label>' : '') + '</div>' +
    (Object.keys(campaign.seen).length ? '<div class="site-notice"><b>洞府免费推演</b>' + Object.keys(campaign.seen).map(id => actionButton('practice-prep', arenaFor(id, campaign).name, { id, kind: 'tag-button' })).join('') + '</div>' : '');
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
    GOODS.filter(good => !good.age || age(campaign) >= good.age).map(good => {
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

let sectPreview = null;

function finalTrial(id) {
  const record = campaign.frontier?.best[id];
  return option('prep', id, ARENAS[id].name, record ? '最快 ' + record.turn + ' 息 · 余血 ' + record.hp :
    ARENAS[id].reward + ' · 可重复实战');
}

function lineageLabel(lineage) {
  const sect = SECTS[lineage.id];
  return sect.name + ' · ' + sect.artName + (lineage.deep ? '（内门）' : '') + '。' + sect.power;
}

function sectDock(current) {
  const data = current.frontier;
  const id = sectPreview ?? data?.sect ?? 'fen';
  const sect = SECTS[id];
  const house = data?.houses[id];
  const member = data?.sect === id;
  const commission = data?.commission;
  const busy = Boolean(data?.run);
  const patrol = patrolTarget(current);
  return '<div class="site-grid three sect-tabs" role="group" aria-label="择宗">' + Object.entries(SECTS).map(([key, entry]) =>
    actionButton('sect-preview', icon(key) + '<span>' + entry.name + '</span>', { id:key, pressed:id === key })).join('') + '</div>' +
    '<div class="frontier-detail"><div class="sect-mark">' + icon(id) + '</div><div><h3>' + sect.name + '</h3><p>' + sect.artText + '</p>' +
    '<p><b>' + sect.artName + '</b> · ' + sect.power + '</p><p>' + sect.survey + '</p></div></div>' +
    (member ? '<div class="site-notice">身份 · ' + sectRank(house) + '　门功 ' + house.marks + '　历得 ' + house.earned +
      '<small>历得 3 门功升行走，6 门功入内门。门功与渡口贡献各自记账。</small></div>' +
      '<div class="dock-header"><h3>委托</h3><small>一次一件。换领会交还未完成的旧委托。</small></div><div class="site-grid three">' +
      Object.entries(COMMISSIONS).map(([key, task]) => {
        const active = commission?.id === key;
        return active && commission.ready ? option('sect-claim', key, '交付 · ' + task.name, '领取 ' + task.reward + ' 门功', busy) :
          option('commission', key, (house.paid[key] ? '已交 · ' : active ? '进行中 · ' : '') + task.name,
            task.text + '　' + task.reward + ' 门功', active || house.paid[key] || commission?.ready || busy);
      }).join('') + (patrol ? (commission?.id === 'patrol' && commission.ready ?
        option('sect-claim','patrol','交付 · 值守' + RIFTS[patrol].name,'领取 2 门功',busy) :
        option('commission','patrol',(commission?.id === 'patrol' ? '进行中 · ' : '') + '值守' + RIFTS[patrol].name,
          '胜首领，或打守关后带着至少两层险携宝出境。交付后换另一处秘境。',busy || commission?.ready || commission?.id === 'patrol')) : '') +
      '</div>' +
      '<div class="actions-row">' + actionButton('sect-learn', house.knows ? '传承已习得' : '修习' + sect.artName + ' · 3 门功', {
        kind:'primary', disabled:house.knows || house.marks < 3 || busy,
      }) + (house.knows ? actionButton('sect-exchange', '兑 1 铭砂 · 2 门功', {
        disabled:busy || house.marks < 2 || current.growth.sand >= 99,
      }) : '') + (frontierTrial() && !house.paid.survey && !commission?.ready ? actionButton('sect-trial-credit', '借用已完成的秘路委托') : '') +
      actionButton('tab', '前往秘境', { id:'rift', kind:'quiet' }) + '</div>' :
      '<p class="subtle">' + (busy ? '出境后可择宗。' : data?.sect ?
        '改投付 4 灵石。未交委托归还，旧门功和传承可在回门后继续使用。' : '三宗均可搭配五派主修，首次拜入免费。') + '</p>' +
      actionButton('sect-join', data?.sect ? '改投' : '拜入', { id, kind:'primary', disabled:busy || data?.sect && current.stones < 4 }));
}

const nodeLabels = { loot:'宝物', duel:'守关', rest:'修整', omen:'奇遇', boss:'首领' };
const nodeIcons = { loot:'jade', duel:'vine', rest:'lamp', omen:'star', boss:'ridge' };

function riftDescription(node, run) {
  if (node.id === 'boss') return ARENAS[node.arena].foe + ' · 胜则携全囊出境，另得首领奖赏。';
  if (node.id === 'rest') return '险层 −' + (node.amount + (run.sect === 'ridge' ? 1 : 0)) + ' · 保留宝囊。';
  return '宝囊 +' + (node.stones + (node.id === 'loot' && run.sect === 'star' ? 2 : 0)) + ' 石' +
    (['duel','omen'].includes(node.id) ? '、1 铭砂' : '') + ' · 险层 +' + node.amount +
    (node.id === 'duel' ? ' · 击败' + ARENAS[node.arena].foe + '才可取得。' : '。');
}

function riftRoute(run) {
  const depth = run.trail.length;
  return '<ol class="rift-map" aria-label="秘境路线">' + riftMap(run).map((nodes, index) => {
    const current = index === depth;
    return '<li' + (current ? ' aria-current="step"' : '') + '><span class="map-step">' + ['入径','回廊','险眼','深处'][index] + '</span>' +
      '<div>' + nodes.map(node => {
        const taken = run.trail[index] === node.id || current && run.pending === node.id;
        return '<span class="map-node' + (taken ? ' taken' : '') + '">' + icon(nodeIcons[node.id]) +
          (taken || current ? node.title : nodeLabels[node.id]) + '</span>';
      }).join('') + '</div></li>';
  }).join('') + '</ol>';
}

function riftDock(current) {
  const data = current.frontier;
  const run = data?.run;
  if (!run) {
    const chapterRift = journeyStep(current)?.rift;
    return (data?.last ? '<p class="site-notice">' + escapeText(data.last) + '</p>' : '') +
      '<div class="site-grid two">' + Object.entries(RIFTS).map(([id, entry]) => {
        const fee = entryFee(current,id);
        const canEnter = riftAvailable(current,id);
        return '<section class="rift-entry"><h3>' + entry.name + '</h3><p>' + entry.summary + '</p><p>' +
          (canEnter ? '入场 ' + fee + ' 石 · ' + (id === 'marsh' ? '一季' : '一年') + '入径' : entry.unlock) +
          (chapterRift === id ? ' · 当前行程所需' : '') + '</p>' +
          actionButton('rift-start', canEnter && current.stones < fee ? '灵石不足' : '入境探路',
            { id, kind:'primary', disabled:!canEnter || current.stones < fee }) + '</section>';
      }).join('') + '</div>' +
      '<p class="subtle">失利会丢失本次宝囊、入场费和斗法所用符箓。长线修为、器物与已携归的材料保留。缺灵石可下山采药。</p>';
  }
  const { risk, stones, sand } = riftVault(run);
  const next = riftEncounter(current);
  const rift = RIFTS[run.kind];
  return '<div class="dock-header"><h3>' + rift.name + '</h3><small>宝囊 ' + stones + ' 石、' + sand + ' 铭砂 · 险层 ' + risk + '</small></div>' +
    riftRoute(run) +
    (next ? '<div class="actions-row">' + actionButton('prep', '布阵 · ' + ARENAS[next].name, { id:next, kind:'primary' }) +
      actionButton('practice-prep', '免费推演', { id:next, kind:'quiet' }) + '</div>' :
      '<div class="site-grid two">' + riftOptions(current).map(node => option('rift-node', node.id,
        nodeLabels[node.id] + ' · ' + node.title, riftDescription(node, run))).join('') + '</div>') +
    '<div class="actions-row">' + actionButton('rift-leave', stones ? '携宝折返' : '空手折返') +
    (stones && run.kind === 'marsh' && run.trail.length >= 2 && !data.marshSeal ? '<small>折返可取苇井水纹。</small>' : '') + '</div>';
}

function frontierNav() {
  return '<nav class="place-tabs" aria-label="后续试玩">' +
    [['lab','演法'], ...(trial?.skyChapter ? [['sky','本次续篇']] : []), ['sect','宗门'],['rift','秘境']].map(([id, text]) =>
      actionButton('tab', text, { id, kind:'tag-button', pressed:tab === id })).join('') +
    actionButton('return', '退出后续试玩', { kind:'quiet' }) + '</nav>';
}

function enterFrontierTrial() {
  modal.close();
  if (trial) return;
  trial = { kind:'frontier', returnTo:{ view, tab, encounter, battle, practice, resultReward, speed, paused, selected,
    itemDetail, intelOpen, logOpen, growthFrom, retryFrom, reviewSlot, relicFilter }, loadout:newFrontierTrial() };
  Object.assign(trial.returnTo, { skyDraft, skyRoutesOpen });
  skyDraft = {};
  skyRoutesOpen = false;
  sectPreview = null;
  speed = 1;
  show('world', 'lab');
  scrollTop();
}

function drawFrontier() {
  const current = worldLoadout();
  if (tab === 'sky' && frontierTrial()) { drawSkyTrial(current); return; }
  const id = sectPreview ?? current.frontier?.sect ?? 'fen';
  const kind = current.frontier?.run?.kind ?? journeyStep(current)?.rift ?? 'marsh';
  const sect = tab === 'sect';
  const rift = tab === 'rift';
  const title = sect ? SECTS[id].place : rift ? RIFTS[kind].name : '堰上试阵';
  drawStage(title, frontierTrial() ? '后续试玩 · 临时年谱' : '雁回山外 · ' + age(current) + '岁',
    sect ? SECTS[id].artText : rift ? '水门可随时折返。越深入，守关越难。' : '在潮声与星光间推演八格周天。');
  side.innerHTML = '<h2>' + (sect ? '山门择道' : rift ? '秘境探路' : '后续试玩') + '</h2><p class="verse">' +
    (sect ? '先看三座山门，再找一种能补你周天的传承。' :
      rift ? '每段择一路。宝囊可先携出，也可冒险走到首领。' : '可先入宗门或秘境，也可直接演法。每一局都留有预演与复盘。') + '</p>' +
    (!frontierTrial() ? '<div class="side-footer">' + actionButton('tab', '返回行程', { id:'story' }) + '</div>' : '');
  const html = sect ? sectDock(current) : rift ? riftDock(current) :
    '<div class="site-grid two">' +
    option('frontier-demo', 'spirit', '化神 · 留灯过堰', '选择连续三息的回灵域或护域。') +
    option('frontier-demo', 'void', '炼虚 · 山外有渡', '选一件法器留影，再选同周回响时机。') + '</div>' + skyTrialMenu();
  dock.innerHTML = '<div class="dock-panel frontier-panel">' + (frontierTrial() ? frontierNav() : dockNav()) + html + '</div>';
}

const continueSkyButton = () => actionButton('sky-continue', '继续修行 · 松津合影', { kind:'primary', arrow:true });

function skyRecord(current) {
  const records = Object.entries(current.sky?.best ?? {});
  if (!records.length) return '';
  return '<details class="prep-intel"><summary>天门与云上战绩</summary><ul>' + records.map(([id, row]) =>
    '<li>' + SKY_ARENAS[id].name + ' · ' + row.turn + ' 息 · 余血 ' + row.hp +
    (row.heritage ? ' · ' + HERITAGES[row.heritage].name : '') + '</li>').join('') + '</ul></details>';
}

function skyChoices(entries, action, selected, label) {
  return '<div class="choice-list sky-choices" role="group" aria-label="' + label + '">' + entries.map(([id, entry]) =>
    '<button type="button" class="option" data-action="' + action + '" data-id="' + id + '" aria-pressed="' + (selected === id) +
    '"><strong>' + entry.name + '</strong><small>' + entry.text + '</small></button>').join('') + '</div>';
}

function skyPathPanel(current) {
  const state = current.sky;
  const road = skyDraft.road ?? state.plan?.road ?? 'lamp';
  const heritage = skyDraft.heritage ?? state.plan?.heritage ?? 'oar';
  return '<section class="sky-path"><h3>选接引路</h3>' +
    skyChoices(Object.entries(ASCENT_ROADS), 'sky-path', road, '接引路') +
    '<h3>带一件人间传承</h3>' +
    skyChoices(Object.entries(HERITAGES), 'sky-heritage', heritage, '人间传承') +
    '<div class="actions-row">' + actionButton('sky-ascent', '布阵 · ' + ASCENT_ROADS[road].name, { kind:'primary', arrow:true }) + '</div></section>';
}

function skyActions(current, stage) {
  const sky = current.sky;
  if (stage === 'ready') return actionButton('sky-begin', '走上渡劫台', { kind:'primary', arrow:true }) +
    '<p class="sky-note">一 · 挡雷　　二 · 破风核　　三 · 守渡灯</p>';
  if (stage === 'ordeal') {
    const id = TRIBULATIONS[sky.leg];
    const arena = SKY_ARENAS[id];
    return '<div class="sky-path"><ol class="sky-rounds" aria-label="渡劫进度">' + TRIBULATIONS.map((key, i) =>
      '<li' + (i === sky.leg ? ' aria-current="step"' : '') + '>' + SKY_ARENAS[key].name +
      (i < sky.leg ? ' ✓' : '') + '</li>').join('') + '</ol>' +
      '<p>' + arena.notes[1] + '</p><h3>本劫援力</h3>' +
      skyChoices(tribulationAids(current).map(key => [key, TRIBULATION_AIDS[key]]), 'sky-aid', sky.aid, '本劫援力') +
      '<div class="actions-row">' + actionButton('sky-prep', '布阵 · ' + arena.name, { id, kind:'primary', arrow:true }) + '</div></div>';
  }
  if (stage === 'ascent') return skyPathPanel(current);
  if (stage === 'immortal') return '<div class="sky-path"><div class="choice-list">' +
    Object.entries(sky.lineages).map(([key, memory]) => {
      const { trial: id, name } = ASCENT_ROADS[key];
      const record = sky.best[id];
      return option('sky-prep', id, SKY_ARENAS[id].name, HERITAGES[memory.heritage].name +
        (record ? ' · 最快 ' + record.turn + ' 息，余血 ' + record.hp : ' · 初到上清苇洲')) +
        actionButton('sky-ending', '回看' + name + '结局', { id:key, kind:'quiet' });
    }).join('') + '</div><details class="prep-intel sky-route-details"' + (skyRoutesOpen ? ' open' : '') +
    '><summary>重访天门或换一路</summary>' + skyPathPanel(current) + '</details>' + skyRecord(current) + '</div>';
  return '';
}

function skyTrialMenu() {
  return '<div class="site-grid two">' +
    option('sky-demo', 'union', '合体 · 一舟两岸', '在本体法器发动时合影，或保留独立分身。') +
    option('sky-demo', 'grand', '大乘 · 灯原候雨', '纠正错息，攒道力护身或开锋。') +
    option('sky-demo', 'ordeal', '完整渡劫 · 三劫', '从挡雷开始，劫间换阵，逐关守过。') +
    option('sky-demo', 'ascent', '飞升 · 两路与仙界', '带一件旧物走天门，飞升后再赴云上试炼。') + '</div>';
}

function drawSkyTrial(current) {
  const journey = journeyStep(current);
  const repeat = { union:'joinedCrossing', grand:'vowWatch' }[trial.skyChapter];
  const step = repeat && current.done[repeat] ? { ...journey, arena:repeat, title:SKY_ARENAS[repeat].name,
    style:SKY_ARENAS[repeat].style, place:SKY_ARENAS[repeat].place, text:'可保留这套阵再斗，或更换流派、试另一息。' } : journey;
  drawStage(step.place, '后续试玩 · 临时年谱', step.title);
  side.innerHTML = '<div class="section-type">' + VOLUME_NAMES[step.style] + '</div><h2>' + step.title + '</h2><p class="verse">' + step.text + '</p>' +
    (step.arena ? '<div class="side-footer">' +
      actionButton('sky-prep', '布阵 · ' + SKY_ARENAS[step.arena].name, { id:step.arena, kind:'primary', arrow:true }) + '</div>' :
      skyActions(current, step.sky));
  dock.innerHTML = '<div class="dock-panel">' + frontierNav() + '</div>';
}

function skyControls(formation, forecast) {
  const { journey } = formation;
  const { union, mandate } = journey;
  const button = (id, label, pressed) => actionButton('sky-timing', label, { id, kind:'tag-button', pressed });
  const note = (entry, name) => entry ? name + ' · ' + beatName(entry.slot + 1) : name;
  return '<div class="sky-tools"><div class="sky-rule"><h3>合体</h3><div class="actions-row" role="group" aria-label="分身方式">' +
    button('union-off', '保留分身', !union) + button('union', note(union, '同息合招'), Boolean(union)) + '</div>' +
    '<p>点「同息合招」后选一格。该格法器成功发动，再耗 1 气。同息攻器直击 48；护器等助阵器护体 42。</p></div>' +
    (hasRealm(journey, 'grand') ? '<div class="sky-rule"><h3>大乘道力</h3><div class="actions-row" role="group" aria-label="大乘道力">' +
      button('mandate-off', '不蓄势', !mandate) +
      button('ward', note(mandate?.kind === 'ward' ? mandate : null, '镇劫'), mandate?.kind === 'ward') +
      button('strike', note(mandate?.kind === 'strike' ? mandate : null, '开锋'), mandate?.kind === 'strike') + '</div>' +
      '<p>点「镇劫」或「开锋」后选一格。吐纳或本格法器发动各攒 1 点，至多 4。选中息含当息，满 3 点即按每点护体 15 或直击 16。</p></div>' : '') +
    '<details class="prep-intel"><summary>同息先后与耗气</summary><p>吐纳 → 劫象抽气与援力 → 领域与本体法器 → 合体 → 大乘道力 → 护主分身（独立时）→ 虚位回响 → 双方伤害 → 追击分身与随从。合体时，本场独立分身不上阵。大乘不用灵气。</p></details>' +
    (forecast ? powerForecast(forecast) || '<p>本局首周无额外触发。</p>' : '') + '</div>';
}

const rarityLabel = id => TREASURES[id].tier === 'rare' ? '珍品' : '良品';
const treasureSource = { welcome:'渡口赠匣', reed:'青纹宝匣', sky:'云纹宝匣', exchange:'拓砂定领' };

function treasureEntry(current) {
  const state = current.treasure;
  if (!state) return '';
  const slots = state.equipped.slice(0, treasureSlots(current)).map(id => TREASURES[id]?.name ?? '空位').join(' / ');
  return '<div class="treasure-entry"><div><strong>随身宝具与灵宠</strong><small>' + slots + ' · ' +
    (PETS[state.active]?.name ?? '独行') + '</small></div>' +
    actionButton('treasure-kit', '更换', { kind:'tag-button' }) + '</div>';
}

function treasureCard(id, state, action = '') {
  const item = TREASURES[id];
  const owned = state.owned[id];
  return '<article class="treasure-card ' + item.tier + '">' + treasureArt(id) +
    '<div class="treasure-card-body"><small class="treasure-rarity">' + rarityLabel(id) + '</small><h3>' + item.name + '</h3>' +
    '<small>' + (owned ? '已典藏 · ' + treasureSource[owned] : '新发现') + ' · ' + (PATHS[item.path] ?? '通用') + '</small>' +
    '<p>' + item.text + '</p><p class="treasure-plan">' + item.plan + '</p>' +
    action + '</div></article>';
}

function petCard(id, state) {
  const pet = PETS[id];
  const has = Object.hasOwn(state.pets, id);
  const rank = state.pets[id];
  const active = state.active === id;
  return '<article class="treasure-card pet-card">' + treasureArt(id) + '<div class="treasure-card-body"><h3>' + pet.name + '</h3>' +
    '<small>' + (has ? ['初识','同心','相契'][rank] + (rank ? ' · 本领 +' + rank * 3 : '') : '未同行') + '</small><p>' + pet.text +
    '</p><p class="treasure-plan">合拍 · ' + pet.likes + '</p><div class="actions-row">' +
    (has ? actionButton('pet-equip', active ? '改为独行' : '邀请同行', { id, kind:active ? 'quiet' : 'tag-button' }) +
      (rank < 2 && !treasureTrial() ? actionButton('pet-train', '养成 · ' + (3 + rank) + ' 拓砂', { id, kind:'tag-button', disabled:state.dust < 3 + rank }) : '') :
      id === 'fox' ? '<small>开赠匣后同行</small>' : actionButton('pet-befriend', '结契 · ' + pet.cost + ' 拓砂',
        { id, kind:'tag-button', disabled:state.dust < pet.cost })) + '</div></div></article>';
}

function treasureKit(pane = treasurePane) {
  const current = worldLoadout();
  const state = current.treasure;
  if (!state) return;
  treasurePane = pane === 'pets' ? 'pets' : 'relics';
  const owned = Object.keys(state.owned);
  const canEquip = treasureSlots(current);
  const slots = state.equipped.slice(0, canEquip);
  const options = Object.keys(TREASURES).filter(id => !treasureTrial() || state.owned[id]);
  const controls = '<nav class="actions-row" aria-label="宝具与灵宠">' +
    actionButton('treasure-pane', '宝具 ' + owned.length + '/12', { id:'relics', kind:'tag-button', pressed:treasurePane === 'relics' }) +
    actionButton('treasure-pane', '灵宠 ' + Object.keys(state.pets).length + '/4', { id:'pets', kind:'tag-button', pressed:treasurePane === 'pets' }) +
    '</nav><p class="treasure-wallet">拓砂 ' + state.dust + ' · ' + (canEquip === 1 ? '八格且藏品满三件开启第二位' : '可同时配两件宝具') + '</p>';
  const relicKit = '<div class="actions-row treasure-active">' + slots.map((id, slot) => id ? actionButton('treasure-equip',
    '卸下 ' + TREASURES[id].name, { id:slot + '.none', kind:'tag-button' }) : '').join('') + '</div>';
  const relics = options.map(id => {
    const fitted = slots.indexOf(id);
    const buttons = state.owned[id] ? Array.from({length:canEquip}, (_, slot) => actionButton('treasure-equip',
      fitted === slot ? '已在宝具位 ' + (slot + 1) : '装备到 ' + (slot + 1), { id:slot + '.' + id, kind:'tag-button', disabled:fitted === slot })).join('') :
      actionButton('treasure-exchange', '定领 · ' + treasureCost(id) + ' 拓砂', { id, kind:'tag-button', disabled:state.dust < treasureCost(id) });
    return treasureCard(id, state, '<div class="actions-row">' + buttons + '</div>');
  });
  openDialog('渡口藏品', controls + (treasurePane === 'pets' ? '' : relicKit) +
    '<div class="treasure-gallery">' + (treasurePane === 'pets' ? Object.keys(PETS).map(id => petCard(id, state)) : relics).join('') +
    '</div>', actionButton('close', '返回', { kind:'primary' }));
  modal.classList.add('treasure-dialog');
}

function cacheShelf(current) {
  const state = current.treasure;
  if (!state) return '';
  return '<div class="cache-shelf site-grid two">' + Object.entries(CACHES).map(([id, cache]) => {
    if (id === 'welcome' && !state.boxes[id] && state.offer?.tier !== id) return '';
    if (treasureTrial() && id !== 'welcome') return '';
    const pity = cache.pity ? ' · 未见珍品 ' + state.pity[id] + '/' + cache.pity : '';
    return '<article class="cache-tile">' + cacheArt(id, false) + '<div><h3>' + cache.name + ' · ' + state.boxes[id] +
      '</h3><p>' + cache.detail + pity + '</p>' + actionButton('cache-open', '开匣', { id, kind:'tag-button', disabled:!state.boxes[id] || Boolean(state.offer) }) + '</div></article>';
  }).join('') + '</div>' + (state.offer ? '<div class="actions-row">' +
    actionButton('cache-resume', '继续选这匣', { kind:'primary', arrow:true }) + '</div>' : '') + (state.last ? '<div class="actions-row">' +
    actionButton('cache-replay', '重看上次开匣', { kind:'quiet' }) + '</div>' : '');
}

function drawTreasureHouse() {
  const current = worldLoadout();
  const state = current.treasure;
  const gift = ferryGift(current);
  drawStage('雁回渡宝舍', treasureTrial() ? '开箱试宠 · 临时器囊' : age(current) + '岁 · 渡口藏品',
    state.pets.fox !== undefined ? gift.opened : '箱盖下传来爪尖挠木的声音。');
  const call = state.offer ? actionButton('cache-resume', '挑一件宝具', { kind:'primary', arrow:true }) :
    state.boxes.welcome ? actionButton('cache-open', '开启渡口赠匣', { id:'welcome', kind:'primary', arrow:true }) :
    actionButton('treasure-fight', '带上宝具与灵宠试阵', { kind:'primary', arrow:true });
  side.innerHTML = '<div class="section-type">宝匣与共斗</div><h2>' + (state.pets.fox !== undefined ? '把新宝具用起来' : gift.title) +
    '</h2><p class="verse">' + (state.pets.fox !== undefined ?
      '法器仍按原来的格位运转。宝具看时机插手，灵宠会在阵中自行寻找机会。' :
      gift.handoff + '三件宝具选一件带走，白狐也愿跟你去试一局。') +
    '</p>' + treasureEntry(current) + keepsakeEntry(current) + '<div class="side-footer">' + call +
    (treasureTrial() ? actionButton('return', '退出开箱试玩', { kind:'quiet' }) : actionButton('tab', '返回行程', { id:'story', kind:'quiet' })) +
    '</div>' + setProgress(current);
  dock.innerHTML = '<div class="dock-panel">' + (treasureTrial() ? '' : dockNav()) +
    '<div class="dock-header"><h3>宝匣</h3><small>拓砂 ' + state.dust + '</small></div>' + cacheShelf(current) +
    '<details class="prep-intel"><summary>掉落与兑换</summary><p>宝匣里有 12 件良品与珍品。只要还有未收录宝具，每匣至少出现一件；保底按打开此档宝匣计算，看见珍品即重计。选重样会多得拓砂，可在藏品里定领或结契养宠。</p></details>' +
    '</div>';
}

function setProgress(current) {
  if (treasureTrial()) return '';
  const {name,pieces,text} = TREASURE_SETS.fish;
  const missing = pieces.filter(id => !current.treasure.owned[id]);
  const equipped = pieces.every(id => current.treasure.equipped.includes(id));
  const stage = missing.length ? '尚缺 ' + missing.map(id => TREASURES[id].name).join('、') + '。青纹、云纹匣可出，也可在藏品用拓砂定领。' :
    equipped ? '两件已装备。把吐纳格摆在悬河符匣和落雨之间。' : treasureSlots(current) < 2 ? '两件已收齐。八格并收录三件宝具后，可开第二宝具位。' : '两件已收齐，到藏品分别装入两格。';
  return '<details class="prep-intel treasure-set"><summary>套装 · ' + name + ' · ' + (pieces.length - missing.length) + '/2</summary><p>' + text +
    '</p><p>' + stage + '</p>' + actionButton('treasure-kit','打开藏品',{kind:'tag-button'}) + '</details>';
}

function cacheTrialCard(current, id, offer) {
  const sample = cachePresentation?.arena ?? 'treasureDuel';
  const { battle,base,event,missing,packing,gain,slot } = treasureRehearsal(current,id,offer.tier,sample);
  const needs = missing.length ? '器囊缺' + missing.map(relic => ITEMS[relic].name).join('、') + '。' +
    (missing.includes('paper') ? '到行程「初学符雷」试符修，或坊市购悬河符匣。' : '可在坊市寻器。') :
    packing.length ? '把器囊里的' + packing.map(relic => ITEMS[relic].name).join('、') + '排入周天。' : '当前阵未触发。' + TREASURES[id].plan;
  const cue = event ? beatName(event.turn) + ' · ' + event.text + (gain ? ' ' + beatName(gain.turn) + '因此能用' + ITEMS[gain.item].name + '。' : '') : needs;
  const score = fight => ({ win:'胜', loss:'败',draw:'平' })[fight.phase] + '，' + fight.turn + ' 息 · 己 ' + fight.you.hp + ' / 敌 ' + fight.foe.hp;
  return '<p class="treasure-plan" data-cache-fit="' + id + '">' + cue + '</p><details class="prep-intel"><summary>同阵试放</summary>' +
    '<p>' + arenaFor(sample,current).name + ' · 试放到宝具位 ' + (slot + 1) + '</p><p>现阵 ' + score(base) + '<br>加此宝具 ' + score(battle) +
    '</p></details>';
}

function cacheView(offer, replay = false, revealed = false) {
  const state = worldLoadout().treasure;
  const readOnly = replay || offer.serial !== state.offer?.serial;
  const cards = offer.relics.map((id,index) => '<div class="cache-reveal-card" data-rarity="' + TREASURES[id].tier + '" style="--reveal-delay:' + (620+index*215) + 'ms">' +
    treasureCard(id, state, revealed && !readOnly ? cacheTrialCard(worldLoadout(),id,offer) + actionButton('cache-claim', '选这件',
      { id:offer.serial + '.' + id, kind:'primary', arrow:true, ariaLabel:'选择' + TREASURES[id].name }) : readOnly && offer.chosen === id ? '<small>上次选择</small>' : '') + '</div>').join('');
  openDialog(CACHES[offer.tier].name, '<div class="cache-ceremony' + (revealed ? ' revealed' : '') + '">' +
    '<div class="cache-stage">' + cacheArt(offer.tier, true) + (!revealed ? '<div class="cache-flight" aria-hidden="true">' +
      offer.relics.map(id => '<span>' + treasureArt(id) + '</span>').join('') + '</div>' : '') +
    '</div><p class="cache-caption">' + (offer.tier === 'welcome' ? '三选一 · 白狐逐灯随你同行' : '三选一 · 好物择一带走') +
    (revealed && offer.relics.some(id => TREASURES[id].tier === 'rare') ? ' · 珍品现匣' : '') +
    '</p><div class="treasure-gallery cache-gallery">' + cards + '</div></div>',
    (revealed && !readOnly ? '' : !revealed ? actionButton('cache-skip', '快速揭晓', { kind:'tag-button' }) : '') +
    actionButton('close', readOnly ? '合上宝匣' : '稍后再选', { kind:'quiet' }));
  modal.classList.add('treasure-dialog', 'cache-dialog');
}

function stopCacheAnimation() {
  for (const timer of cacheTimers) clearTimeout(timer);
  cacheTimers = [];
}

function revealCache() {
  if (!cachePresentation) return;
  const keepClose = modal.contains(document.activeElement) && document.activeElement.dataset.action === 'close';
  stopCacheAnimation();
  const { offer, replay } = cachePresentation;
  cacheView(offer, replay, true);
  const next = modal.querySelector(keepClose ? '.dialog-header [data-action="close"]' : '[data-action="cache-claim"]');
  next?.focus({ preventScroll:true });
}

function showCache(offer, replay = false) {
  if (!offer) return;
  stopCacheAnimation();
  const current = worldLoadout();
  const previous = Object.keys(current.seen).findLast(id => ['toad','kiln','crane','rival','pass'].includes(id));
  cachePresentation = { offer, replay, arena:previous && !treasureTrial() ? previous : 'treasureDuel' };
  if (reducedMotion.matches) {
    revealCache();
    sound.chest('revealed');
    return;
  }
  cacheView(offer, replay);
  sound.chest('unlock');
  cacheTimers.push(setTimeout(() => sound.chest('rising'), 235));
  cacheTimers.push(setTimeout(() => sound.chest('revealed'), 565));
  cacheTimers.push(setTimeout(() => sound.chest('settle'), 980));
  cacheTimers.push(setTimeout(() => {
    if (modal.matches('.cache-dialog[open]')) revealCache();
  }, 1350));
}

function treasureComparison(formation) {
  const keepsake = formation.secrets?.equipped;
  if (!keepsake && !formation.treasure?.active && !formation.treasure?.equipped.some(Boolean)) return '';
  const withGear = runBattle(encounter, formation);
  const bare = runBattle(encounter, keepsake ? { ...formation, secrets:{ ...formation.secrets, equipped:null } } :
    { ...formation, treasure:null });
  const label = row => ({ win:'胜', loss:'败', draw:'平' })[row.phase] + ' · ' + row.turn + ' 息 · 己余 ' + row.you.hp + ' / 敌余 ' + row.foe.hp;
  if (keepsake) {
    const item = KEEPSAKES[keepsake];
    const fired = withGear.events.find(event => event.treasureId === keepsake);
    return '<details class="prep-intel" data-keepsake-comparison' +
      '><summary>同阵对照 · ' + item.name + '</summary><ul><li>未佩带 · ' + label(bare) +
      '</li><li>佩带 · ' + label(withGear) + '</li></ul><p>' +
      (fired ? '第 ' + fired.turn + ' 息 · ' + fired.text : '当前周天未触发。' + item.plan) + '</p></details>';
  }
  return '<details class="prep-intel"><summary>同阵对照 · 宝宠带来什么</summary><ul>' +
    '<li>原周天 · ' + label(bare) + '</li><li>带宝具与灵宠 · ' + label(withGear) + '</li></ul></details>';
}

function enterTreasureTrial() {
  if (trial) return;
  trial = { kind:'treasure', returnTo:{ view, tab, encounter, battle, practice, resultReward, speed, paused, selected,
    itemDetail, intelOpen, logOpen, growthFrom, retryFrom, reviewSlot, relicFilter }, loadout:newTreasureTrial() };
  speed = 1;
  show('world','treasure');
  scrollTop();
}

function highControls(formation, choices) {
  const { board, journey } = formation;
  if (!hasRealm(journey, 'spirit')) return '';
  const field = journey.field;
  const imprint = journey.imprint;
  const beats = (length, start) => Array.from({ length }, (_, index) => [index + start, beatName(index + start + 1)]);
  const candidates = board.filter(id => IMPRINTS[id]);
  const imprintLabel = id => {
    const [kind, amount] = IMPRINTS[id];
    return ITEMS[id].name + ' · ' + (kind === 'ward' ? '护体 ' : '直击 ') + amount;
  };
  const castSlot = imprint && board.indexOf(imprint.item);
  const canMark = castSlot >= 0 && imprint && castSlot + (ITEMS[imprint.item].span ?? 1) <= imprint.slot;
  return '<fieldset class="realm-high"><legend>' + icon('field') + '化神领域</legend><div class="realm-controls">' +
    '<label>领域 <select data-setting="realm-field">' +
    choices([['', '不设领域'], ['breath','回灵 · 每息 1 气'], ['ward','护阵 · 每息 14 护体']], field?.kind ?? '') + '</select></label>' +
    '<label>开域 <select data-setting="realm-field-slot"' + (field ? '' : ' disabled') + '>' +
    choices(beats(board.length - 2, 0), field?.slot ?? 1) + '</select></label></div>' +
    '<p>首周花 1 气开域。吐纳后、法器前生效，连护或回灵三息。</p></fieldset>' +
    (!hasRealm(journey, 'void') ? '' : '<fieldset class="realm-high"><legend>' + icon('imprint') + '炼虚留影</legend><div class="realm-controls">' +
      '<label>映像 <select data-setting="realm-imprint">' + choices([['','不留影'], ...candidates.map(id => [id, imprintLabel(id)]),
        ...(imprint && !candidates.includes(imprint.item) ? [[imprint.item, ITEMS[imprint.item].name + '（未上阵）']] : [])], imprint?.item ?? '') +
      '</select></label><label>回响 <select data-setting="realm-imprint-slot"' + (imprint ? '' : ' disabled') + '>' +
      choices(beats(board.length - 1, 1), imprint?.slot ?? board.length - 1) + '</select></label></div>' +
      '<p>源器先成功出手，再在同周后息耗 2 气回响。护主分身先取气，回响与正身伤害齐结，追击分身随后。映像只响一次。</p>' +
      (imprint && !canMark ? '<p class="warning">把回响排到源器发动之后，或换一件已上阵的源器。</p>' : '') + '</fieldset>');
}

function tideResumeLink() {
  const run = tideRun();
  const companion = TIDE_COMPANIONS[run?.ally];
  return run?.shelved && companion ? actionButton('tide-resume','续旧约 · ' + companion.name,{kind:'quiet'}) : '';
}

function tideNotice(atResult = false) {
  if (trial || growthWalk || !tideEligible(campaign)) return '';
  const resume = tideResumeLink();
  const pending = pendingChoice(campaign);
  const offer = pending || atResult && encounter === 'toad' ? null : tideOffer(campaign,tideManual);
  if (!offer || offer.active) {
    if ((atResult || pending) && !resume) return '';
    return '<div class="tide-peek">' + (atResult || pending ? '' :
      actionButton('tide-find','去渡头找潮信',{kind:'quiet'})) + resume + '</div>';
  }
  return '<section class="tide-peek" aria-label="潮信"><div class="section-type">雁回渡 · 潮信</div><h3>' +
    offer.name + '</h3><p>' + offer.line + '</p><div class="actions-row">' +
    actionButton('tide-visit',offer.discovery ? '过去看看' : '赴潮',{id:offer.id,kind:'tag-button',arrow:true}) +
    actionButton('tide-later','稍后',{id:offer.id,kind:'quiet'}) +
    actionButton('tide-swap','换一件',{id:offer.id,kind:'quiet'}) + '</div>' +
    (resume ? '<div class="actions-row">' + resume + '</div>' : '') + '</section>';
}

function canVisitTide() {
  return !trial && !growthWalk && !localPlayback && ['world','result'].includes(view);
}

function resumeTide() {
  const run = tideRun();
  if (!canVisitTide() || !run?.shelved) return;
  run.shelved = false;
  if (run.step === 'rest') { show('tide','story'); scrollTop(); }
  else prepareTide();
}

function enterTide(id, replace = false) {
  if (!canVisitTide()) return;
  const offer = tideOffer(campaign,tideManual);
  if (!offer || offer.active || id !== offer.id) return;
  const old = tideRun();
  if (old && !offer.discovery && !replace) {
    openDialog('换赴「' + offer.name + '」？',
      '<p>渡口一次只能保留一趟借阵。赴新约会放下与' + TIDE_COMPANIONS[old.ally].name + '的旧约，旧约的阵位和进度会清除。</p>',
      actionButton('close','保留旧约',{kind:'primary'}) +
      actionButton('tide-replace','放下旧约，赴新约',{id,kind:'quiet'}));
    return;
  }
  if (!visitTide(campaign,id,replace)) return;
  if (modal.open) modal.close();
  tideManual = false;
  if (offer.discovery) {
    if (id === 'party') {
      show('world','story');
      enterParty(false);
    } else if (id === 'elements') {
      claimPoisonKit(campaign);
      claimElementKit(campaign);
      show('world','home');
      announce('青瘴壶、卷焰灯、凝霜针和回澜盾已入器囊。');
    } else show('world',id);
    scrollTop();
    return;
  }
  if (['cross','second'].includes(tideRun()?.step)) prepareTide();
  else { show('tide','story'); scrollTop(); }
}

function enterTideTrial() {
  if (view !== 'title' || trial) return;
  const sample = newCampaign('tide-demo');
  sample.done.toad = true;
  const tide = restoreTide(sample);
  visitTide(sample,'first');
  trial = {kind:'tide',tide,returnTo:{view,tab,encounter,battle,practice,resultReward,speed,paused,selected,
    itemDetail,intelOpen,logOpen,growthFrom,retryFrom,reviewSlot,relicFilter}};
  show('tide','story');
  scrollTop();
}

function prepareTide() {
  const run = tideRun();
  if (!['cross','second'].includes(run?.step)) return;
  borrowedTide = tideFormation(run,tideTrial() ? 0 : campaign.months);
  encounter = tideArena(run);
  practice = false;
  battle = null;
  selected = null;
  warning = '';
  logOpen = false;
  retryFrom = null;
  reviewSlot = null;
  selectingSpirit = false;
  selectingSky = null;
  speed = 1;
  show('prep','story');
  scrollTop();
  focusAction('start');
}

function leaveTide() {
  if (localPlayback) { goBack(); return; }
  if (modal.open) modal.close();
  borrowedTide = null;
  if (tideTrial()) { goBack(); return; }
  const run = tideRun();
  if (run?.step === 'done' || run?.step === 'pick') {
    tideLedger().run = null;
    postponeTide(campaign,run.id);
  } else if (run) shelveTide(campaign);
  battle = null;
  encounter = 'lesson';
  practice = false;
  paused = false;
  sound.setPaused(false);
  show('world','story');
  scrollTop();
}

function drawTide() {
  const run = tideRun();
  if (!run) return;
  const companion = TIDE_COMPANIONS[run.ally];
  const offer = tideTrial() ? null : tideOffer(campaign);
  const ready = run.step === 'pick';
  drawStage(ready ? '雁回渡' : TIDE_ARENAS[tideArena(run)]?.place ?? '回灯汀','雁回渡 · 潮信',
    ready ? '潮水打湿了两行脚印。' : '船缆在苇影里松了半寸。');
  const scene = ready ? (offer?.line ?? '药苗喝饱了水，汀上却浮着一盏湿灯。今夜先去找谁？') :
    run.step === 'done' ? companion.name + '把点亮的渡灯绑回船头。' :
    (run.linked ? companion.name + '已经登舟，下一局合招威力更强。' : companion.name + '从浅滩赶来，还能与你合招。') +
    (run.ally === 'frost' ? '捡起灯，在灯柄刻下一道冰痕。「下一浪，我跟你的剑走。」' :
      '把灯浸进药水，再递回你手里。「火留给你点，我帮你接住下一波。」');
  side.innerHTML = '<div class="section-type">' + (tideTrial() ? '独立快试 · 不写年谱' : '潮信 · 借器登舟') + '</div><h2>' +
    (ready ? offer?.name ?? '潮水倒流' : run.step === 'done' ? '渡灯重明' : '系舟歇一息') + '</h2><p class="verse">' +
    scene + '</p>' + (ready ? '<div class="choice-list">' + Object.entries(TIDE_COMPANIONS).map(([id,ally]) =>
      option('tide-ally',id,'去找' + ally.name,ally.move + ' · ' + (id === 'frost' ? '先封住重击，再用剑碎冰。' : '抢在洗露前点燃火毒。'))).join('') +
      '</div>' : run.step === 'rest' ? '<div class="side-footer">' + actionButton('tide-next','去' + TIDE_ARENAS[tideArena(run)].place,
        {kind:'primary',arrow:true}) + '</div>' : '') + '<div class="side-footer">' +
    actionButton('tide-exit',tideTrial() ? '退出快试' : '回原行程',{kind:run.step === 'done' ? 'primary' : 'quiet'}) + '</div>';
  dock.replaceChildren();
}

function drawTidePrep() {
  const arena = arenaNow();
  const formation = loadout();
  const ally = tideRun().ally;
  const forecast = predict(formation,encounter);
  drawStage(arena.place, '借器布阵 · ' + TIDE_COMPANIONS[ally].name, '对手 · ' + arena.foe,
    encounter === 'tideBeacon' ? '守到第 7 息 · 至少余 30 血' : '第 ' + arena.max + ' 息前破局');
  side.innerHTML = '<div class="section-type">潮信 · ' + (tideRun().step === 'cross' ? '上半程' : '下半程') + '</div><h2>' +
    arena.name + '</h2><p class="verse">合招 · ' + tideBrief(encounter,ally) + '</p><div class="actions-row tide-start">' +
    actionButton('start','开阵',{kind:'primary',arrow:true}) + actionButton('tide-exit',tideTrial() ? '退出快试' : '回原行程',{kind:'quiet'}) + '</div>' +
    wheel(formation,forecast) + '<div class="prep-note"><span' + (warning ? ' class="warning"' : '') + '>' +
    (warning || (selected === null ? '点盘上器物，再点格位换位。' : '点另一格确定位置。')) + '</span>' +
    (typeof selected === 'number' ? actionButton('remove','取下',{kind:'quiet'}) : '') + '</div>' +
    '<details class="prep-intel"><summary>查看预演</summary><p>按现阵预计 · ' +
    (forecast.result.phase === 'win' ? '顺利过渡' : forecast.result.phase === 'loss' ? '没接住潮头' : '尚未分出胜负') +
    '。实际开阵才结算。</p></details>';
  dock.innerHTML = '<div class="dock-panel"><div class="dock-header"><h3>借用器囊</h3><small>至多四件法器</small></div>' +
    '<div class="relic-row">' + Object.keys(formation.inventory).map(id => relicButton(formation,id)).join('') + '</div>' +
    '<div class="actions-row">' + actionButton('tide-reset','还原借阵',{id:'loan',kind:'tag-button'}) +
    actionButton('tide-reset','清盘',{id:'blank',kind:'quiet'}) + '</div></div>';
}

function drawTideResult() {
  if (localPlayback) {
    side.innerHTML = '<div class="section-type">潮信 · 回放</div><h2>回看潮头</h2><p class="verse">' + arenaNow().name + '</p>' +
      actionButton('return','返回原局复盘',{kind:'primary'});
    return;
  }
  const won = battle.phase === 'win';
  const crossing = tideRun()?.step === 'rest';
  const next = crossing ? TIDE_ARENAS[tideArena(tideRun())] : null;
  const ally = TIDE_COMPANIONS[battle.tideAlly];
  const help = tideBrief(encounter,battle.tideAlly);
  const surge = battle.events.find(event => event.power === 'tide');
  side.innerHTML = '<div class="section-type">潮信 · ' + arenaNow().name + '</div><h2>' +
    (won ? crossing ? '舟入静水' : '渡灯重明' : '浪还没退') + '</h2><p class="verse">' +
    (won ? (encounter === 'tideBeacon' ? '第七息余 ' + battle.you.hp + ' 血，' + (battle.you.hp === 30 ? '灯焰贴线接住最后一浪。' : '越过三十血守灯线。') :
      surge?.text ?? (crossing ? '顺利过渡。这一局没有出合招。' : '渡灯平安。')) :
      encounter === 'tideBeacon' ? '守灯需余 30 血，本局剩 ' + battle.you.hp + ' 血，还差 ' + (30 - battle.you.hp) + '。' :
        (surge ? '奇招接上了，对手还剩 ' + battle.foe.hp + ' 血。' : '还没和' + ally.name + '接上奇招。')) +
    '</p><p class="result-notice">' + (won ? escapeText(resultReward) : help) + '</p><div class="side-footer">' +
    (won && crossing ? actionButton('tide-rest','靠岸歇息',{kind:'primary',arrow:true}) :
      won ? actionButton('tide-exit',tideTrial() ? '结束快试' : '收灯回行程',{kind:'primary',arrow:true}) :
        actionButton('tide-retry','换阵再试',{kind:'primary',arrow:true})) +
    (won && !crossing ? '' : actionButton('tide-exit',tideTrial() ? '退出快试' : '回原行程',{kind:'quiet'})) +
    '</div>' + (next ? '<p class="tide-next">下一程 · ' + next.name + '</p>' : '') +
    '<details class="formation-details"><summary>回放与战帖</summary><div class="action-list">' +
    option('replay','same','回放这一局','按原阵重演。') +
    (surge ? option('replay-moment',surge.turn,'重看' + beatName(surge.turn),'回看故人接招。') : '') +
    actionButton('copy-replay','复制回放',{kind:'tag-button'}) + '</div></details>';
}

function drawWorld() {
  if (secretTrial()) { drawSecretTrial(); return; }
  if (tab === 'treasure' && worldLoadout().treasure && !frontierTrial()) { drawTreasureHouse(); return; }
  if (tab === 'sect' || tab === 'rift' || frontierTrial()) {
    drawFrontier();
    if (!trial && !growthWalk) side.insertAdjacentHTML('beforeend',secretNotice(campaign));
    return;
  }
  const home = tab === 'home';
  const ending = campaign.conclusion;
  const step = journeyStep(campaign);
  const point = home ? '雁回洞府' : tab === 'shop' ? '渡口坊市' : step?.place ?? '雁回渡';
  const caption = home ? '樵灯一盏，江水照旧。' : step && campaign.foundation ? step.title : '雁过回汀，烟水连山。';
  drawStage(point, (growthWalk ? '雁回游历 · 不写入年谱 · ' : '雁回渡 · ') + age(campaign) + '岁' + (campaign.months % 12 ? ' · ' + (campaign.months % 12 + 1) + '月' : ''), caption,
    home && campaign.choice.essence === 'feed' ? '蜂后温养 ' + yearsText(campaign.nurture.hive) + ' / 30 年' : '');
  if (ending && !step) {
    side.innerHTML = '<div class="section-type">卷一　·　' + ((ending.foundation ?? campaign.foundation) ? '筑基结局' : '凡身结局') + '</div><h2>' + escapeText(ending.title) +
      '</h2><p class="verse">' + escapeText(ending.text) + '</p><p>' + escapeText(ending.rival) + '</p><div class="side-footer">' +
      (growthWalk ? actionButton('growth-exit', '结束游历', { kind:'primary' }) :
        actionButton('journey-continue', campaign.foundation ? '继续修行 · 沉碑问丹' : '续灯修行 · 补筑基', { kind:'primary', arrow: true }) +
        actionButton('growth-walk', '雁回游历')) +
      actionButton('tab', '翻阅年谱', { id: 'journal', kind: 'quiet' }) + '</div>';
  } else side.innerHTML = worldSide();
  if (campaign.choice.essence && !growthWalk && tab === 'story') {
    side.insertAdjacentHTML('beforeend','<p class="meridian-cue">' + ferryEra(campaign).text + '</p>' + studyNotice(campaign));
  }
  if (tab === 'story') side.insertAdjacentHTML('beforeend',tideNotice());
  if (!growthWalk && ['story','routes','home','journal'].includes(tab)) side.insertAdjacentHTML('beforeend',secretNotice(campaign));
  if (!pendingChoice(campaign)) {
    const activities = partyEntry() + encounterNotice() +
      (growthAvailable(campaign) && !campaign.growth.gift && (!ending || step) ?
        '<div class="growth-notice"><div><small>陆蒲赠试器与心得</small><strong>初学符雷</strong></div>' +
        actionButton('learn-path','试符修',{id:'talisman',kind:'tag-button'}) +
        actionButton('learn-path','试雷修',{id:'thunder',kind:'tag-button'}) + '</div>' : '') +
      poisonEntry(campaign) +
      (campaign.treasure?.boxes.welcome && !growthWalk && campaign.treasure.pets.fox === undefined ?
        '<div class="treasure-entry"><div><strong>渡口赠匣</strong><small>择一件宝具，白狐也愿同行。</small></div>' +
        actionButton('tab','去开箱',{id:'treasure',kind:'tag-button'}) + '</div>' : '');
    if (activities) side.insertAdjacentHTML('beforeend','<details class="world-side-activities"><summary>渡口旧事与试器</summary>' + activities + '</details>');
  }
  if (tab === 'routes' && keepsakeIds(campaign).includes('snailLamp')) side.insertAdjacentHTML('beforeend',
    actionButton('relay-entry','去粥棚借六格接灯',{kind:'tag-button'}) +
    (campaign.board.length >= 6 ? actionButton('practice-prep','用年谱周天试接灯',{id:'shoalRelay',kind:'tag-button'}) : ''));
  worldDock();
}

const beatName = turn => '第' + (chars[turn - 1] ?? turn) + '息';
const beatPosition = (turn, size) => '第' + Math.ceil(turn / size) + '周 · 第' + ((turn - 1) % size + 1) + '格';
const THREATS = new Set(['reeds', 'gulp', 'cut', 'gale', 'gust', 'needle', 'surge', 'rift', 'hollow', 'seam', 'flood', 'venom', 'cleanse']);

const skyStepArena = id => Object.hasOwn(SKY_ARENAS, id);
const skyDanger = (arena, turn, size = 8) => arena.danger.includes(
  ['wind', 'gate', undefined].includes(arena.objective) ? (turn - 1) % size + 1 : turn);
const omenName = arena => ({ lightning:'落雷', wind:'抽气', heart:'袭灯', lamp:'袭灯', gate:'天门开缝' })[arena.objective] ?? '重击';
function dangerLabel(arena, size) {
  if (skyBattle()) return arena.danger.map(beatName).join('、') + ' · ' + omenName(arena);
  if (elementDuel()) return encounter === 'schoolEmber' ? '第 3 息洗露 · 第 4、5 息重击' : '第 3、4 息重击';
  if (tacticalArena()) return arena.board.includes('cleanse') ? '第 4 格净化' : '第 1 格施毒 · 第 3、4 格重击';
  const [start, end] = arena.danger;
  if (arena.board.includes('gulp')) return '第三、六息扑咬';
  if (start === end) return beatName(start) + (start > size ? ' · ' + beatPosition(start, size) : '');
  return '第' + chars[start - 1] + '至' + chars[end - 1] + '息';
}

function relicIcon(id) {
  return icon(id || 'empty', 'slot-icon kind-' + (id ? ITEMS[id].kind : 'empty'));
}

function wheel(formation, forecast, exercise = false) {
  const cells = boardCells(formation.board);
  const arena = arenaNow();
  const full = cells.length === 8;
  return '<div class="wheel' + (full ? '' : ' short-wheel') + '" data-slots="' + cells.length + '" aria-label="' + chars[cells.length - 1] + '格周天盘">' +
    (full ? '<div class="wheel-core"><b>' + PATHS[formation.path] + '</b><span>顺时针行气</span></div>' : '') +
    cells.map((cell, index) => {
      const id = cell?.id;
      const item = ITEMS[id];
      const spirit = formation.spiritSlot === index;
      const gear = item && !item.single && formation.growth?.ready ? relicGrowth(formation, id) : null;
      const name = item ? item.name : spirit ? '聚灵吐纳' : '吐纳';
      const tx = forecast.first[index];
      const next = forecast.next[index];
      const echo = !formation.journey?.union && formation.journey?.echo?.slot === index;
      const bond = id && formation.journey?.bond === id && !cell.charge;
      const triggers = tx?.powers;
      const active = selectingSky ? formation.journey[selectingSky]?.slot === index : selectingSpirit ? spirit : typeof selected === 'number' && selected === (cell?.start ?? index);
      const dangerous = skyBattle() ? skyDanger(arena, index + 1) : THREATS.has(arena.board[index]);
      const reviewed = index === reviewSlot;
      const cost = item ? castCost(formation, index, id) : 0;
      const recovery = tx?.type === 'qi' ? tx.amount : recoveryAt(formation, index, cell);
      const economy = cell?.charge ? '蓄势' : item ? '耗' + cost : recovery ? '回' + recovery : '气已满';
      const blocked = tx?.missing ? '差' + tx.missing + '气' : tx?.type === 'sealed' || tx?.type === 'frostStop' ? '受封' :
        tx?.type === 'empty' ? (cell?.follow ? '待蓄势' : '无响应') : '';
      const detail = economy + (blocked ? ' · ' + blocked : tx ? ' · 余' + tx.qi : '');
      const magicHere = triggers?.find(event => ['union','mandate'].includes(event.power)) ??
        triggers?.find(event => ['field','imprint','lineage'].includes(event.power) && event.timing !== 'mark');
      const extra = magicHere ? ({ field:'领域', imprint:magicHere.missed ? '回响未成' : '虚位回响', lineage:'传承', union:magicHere.missed ? '合体未成' : '合体', mandate:magicHere.missed ? '道力不足' : '道力' })[magicHere.power] : echo ? (triggers?.some(event => event.power === 'echo' && !event.missed) ? '分身应时' : '分身待应') :
        bond ? '本命' : blocked ? '余' + tx.qi + '气' : next?.missing ? '次周差' + next.missing + '气' :
        spirit && item?.cost === 1 ? '已是最低1气' : '';
      const secondary = extra ? '<small' + (!blocked && next?.missing ? ' class="warning"' : '') + '>' + extra + '</small>' : '';
      const emerging = growthFrom != null && index >= growthFrom;
      return '<button type="button" class="slot ' + (dangerous ? 'danger ' : '') + (id ? '' : 'empty ') +
        (spirit ? 'spirit-slot ' : '') + (emerging ? 'slot-awaken ' : '') +
        (echo || bond || magicHere ? 'realm-slot ' : '') +
        (reviewed ? 'review-slot ' : '') +
        '" aria-pressed="' + active + '"' + (full ? ' style="grid-area:' + slots[index].join('/') + '"' : '') +
        ' data-action="slot" data-id="' + index + '"' + (exercise ? formationMarker('slot', index) : '') +
        ' aria-label="第' + chars[index] + '格，' + name + '，' + detail + (spirit ? '，有聚灵印' : '') +
        (reviewed ? '，上局转折格' : '') + (extra ? '，' + extra : '') +
        (exercise && index === 2 ? encounter === 'guard' ? '，第三息竹哨' : encounter === 'toad' ? '，第三息扑咬' : '' : '') +
        '" draggable="' + Boolean(desktopDrag.matches && id && !selectingSpirit) + '">' +
        '<span class="slot-n">' + chars[index] + '</span>' + relicIcon(id) + '<span><strong>' + name + '</strong>' +
        (gear?.rank ? qualityMark(gear.rank) : '') + '<small' +
        (tx?.missing ? ' class="warning"' : '') + '>' + detail + '</small>' + secondary +
        (exercise && index === 2 ? '<small class="formation-threat">' + (encounter === 'guard' ? '竹哨重击' : '石蟾扑咬') + '</small>' : '') + '</span></button>';
    }).join('') + '</div>';
}

function trialOpponents() {
  if (trial?.kind === 'replay') return '';
  return '<div class="trial-opponents" role="group" aria-label="试剑台对手">' +
    actionButton('opening-trial', '渡口试练', { kind: 'tag-button', pressed: openingTrial() }) +
    Object.entries(TRIALS).map(([id, arena]) => actionButton('trial-foe', arena.name, {
      id, kind: 'tag-button', pressed: encounter === id,
    })).join('') + '</div>';
}

function journeyTrials() {
  return '<div class="trial-opponents" role="group" aria-label="境界体验">' +
    actionButton('journey-demo', '金丹 · 石桥试丹', { id:'gold', kind:'tag-button', pressed:encounter === 'pass' }) +
    actionButton('journey-demo', '元婴 · 百年灯渡', { id:'nascent', kind:'tag-button', pressed:encounter === 'lantern' }) + '</div>';
}

function relicFilterField(owned) {
  const kinds = { sword:'剑', swarm:'虫', stone:'傀儡', talisman:'符', thunder:'雷', poison:'毒', guard:'护体' };
  return owned.length > 6 ? '<label class="relic-filter">器囊筛选 <select data-setting="relic-filter"><option value="">全部法器</option>' +
    Object.entries(kinds).filter(([kind]) => owned.some(id => ITEMS[id].kind === kind)).map(([kind, name]) =>
      '<option value="' + kind + '"' + (relicFilter === kind ? ' selected' : '') + '>' + name + '</option>').join('') +
    '<option value="equipped"' + (relicFilter === 'equipped' ? ' selected' : '') + '>已上阵</option></select></label>' : '';
}

function powerForecast(forecast) {
  const rows = forecast?.first.flatMap((row, index) => row.powers.filter(event =>
    ['bond', 'echo', 'field', 'imprint', 'lineage', 'terrain', 'sigil', 'volts', 'union', 'mandate', 'ordeal', 'heritage', 'pet', 'trinket'].includes(event.power ?? event.type))
    .map(event => '<li><time>' + beatName(index + 1) + '</time> ' + escapeText(event.text) + '</li>')).join('');
  return rows ? '<details class="prep-intel"><summary>查看首周触发预演</summary><ul class="power-forecast">' + rows + '</ul></details>' : '';
}

function realmTools(formation, forecast = null) {
  const journey = formation.journey;
  if (!REALM_RANKS.includes(journey?.rank)) return '';
  const choices = (entries, current) => entries.map(([value, label]) =>
    '<option value="' + value + '"' + (String(value) === String(current) ? ' selected' : '') + '>' + label + '</option>').join('');
  const relics = formation.board.filter(id => id && !ITEMS[id].single);
  const high = hasRealm(journey, 'union');
  const echoRow = journey.echo && !journey.union && forecast?.first[journey.echo.slot];
  const echoEvent = echoRow?.powers?.find(event => event.power === 'echo');
  const echoBudget = echoEvent ? '<p data-echo-budget>' + beatName(journey.echo.slot + 1) + '正身后余 ' + echoEvent.qi +
    ' 气 · ' + (echoEvent.missed ? '分身缺 1 气' : '够分身耗 1 气') + '</p>' : '';
  const open = root.querySelector('.sky-legacy[open]');
  return '<div class="realm-tools">' + (high && forecast ? skyControls(formation, forecast) : '') +
    (high ? '<details class="prep-intel sky-legacy"' + (open ? ' open' : '') + '><summary>本命、独立分身与前境</summary>' : '') +
    '<div class="realm-controls">' +
    '<label>本命法器 <select data-setting="realm-bond">' + choices([['', '不设本命'], ...relics.map(id => [id, ITEMS[id].name])], journey.bond ?? '') +
    '</select></label><label>丹法 <select data-setting="realm-mode">' +
    choices([['breath', '回 2 气'], ['ward', '护体 14']], journey.mode) + '</select></label>' +
    (journey.rank === 'gold' ? '' : '<label>分身 <select data-setting="realm-echo">' +
      choices([['', '不上阵'], ['guard', '护主 · 28 护体'], ['strike', '追击 · 37 伤害']], journey.echo?.kind ?? '') +
      '</select></label><label>时机 <select data-setting="realm-slot"' + (journey.echo ? '' : ' disabled') + '>' +
      choices(formation.board.map((_, index) => [index, beatName(index + 1)]), journey.echo?.slot ?? 3) + '</select></label>') + '</div>' +
    (journey.bond && !relics.includes(journey.bond) ? '<p>本命「' + ITEMS[journey.bond].name + '」未上阵，本局不触发。</p>' : '') +
    '<p>本命首次成功出手即回应。' + (journey.rank !== 'gold' ?
      '分身首周只动一次，正身先行气，再耗 1 气。护主先挡，追击待首轮伤害后双方仍存。' : '') + '</p>' +
    echoBudget + highControls(formation, choices) + (high ? '</details>' : '') +
    (forecast && !high ? powerForecast(forecast) || '<p>本局首周无额外触发。</p>' : '') + '</div>';
}

function formationLinks(formation) {
  const equipped = formation.board;
  const relevant = Object.values(LINKS).filter(({ items }) => equipped.includes(items[0]) &&
    items.slice(1).some(id => equipped.includes(id)));
  return relevant.map(({ name, text }) => '<p class="formation-link"><b>' + name + '</b>　' + text + '</p>').join('');
}

function spiritStatus(formation) {
  const mark = formation.spiritSlot;
  if (mark == null) return '限一枚 · 空格回 2 气，有器少耗 1';
  const lead = '第' + chars[mark] + '格 · ';
  const cell = boardCells(formation.board)[mark];
  if (!cell) return lead + '空格回 2 气';
  const item = ITEMS[cell.id];
  if (item.cost === 1) return lead + item.name + '已是最低 1 气' + (item.single ? '，用后回 2 气' : '');
  const settle = cell.charge ? (mark + 1) % formation.board.length : mark;
  const cost = castCost(formation, settle, cell.id);
  return lead + item.name + ' ' + item.cost + ' → ' + cost + ' 气' + (item.span === 2 ? ' · 第' + chars[settle] + '格结算' : '');
}

function schoolOpponents() {
  const elements = elementDuel();
  return '<div class="trial-opponents" role="group" aria-label="对手">' + Object.entries(elements ? ELEMENT_DUELS : SCHOOL_DUELS)
    .map(([id, arena]) => actionButton('school-foe', arena.name, { id, kind:'tag-button', pressed: encounter === id })).join('') +
    actionButton('school-foe', elements ? '回六派试招' : '冰火联动', { id: elements ? 'schoolMoss' : 'schoolEmber', kind:'quiet' }) + '</div>';
}

function tacticForecast(forecast) {
  const rows = (forecast.tactics ?? []).filter(row => row.type !== 'poisonTick' && row.type !== 'block');
  const result = { win:'胜', loss:'败', draw:'平' }[forecast.result.phase];
  return '<details class="prep-intel" data-tactic-forecast><summary>查看预演胜负与余血</summary><p>' + forecast.result.turn + ' 息 · ' + (result ?? '前两周') +
    ' · 余血 我 ' + forecast.result.hp + ' / 敌 ' + forecast.result.foe + '</p>' +
    (rows.length ? feed(rows) : '') + '</details>';
}

function relicButton(formation, id, exercise = false) {
  const item = ITEMS[id];
  return '<button type="button" class="relic' + (formation.board.includes(id) ? ' is-equipped' : '') +
    '" data-action="relic" data-id="' + id + '"' + (exercise ? formationMarker('relic', id) : '') +
    ' draggable="' + desktopDrag.matches + '" aria-pressed="' + (selected === id) + '">' +
    relicIcon(id) + '<span>' + item.name + ' <small>' + item.cost + '气' + (item.span ? ' · 两格' :
      item.single ? ' · ' + Number(formation.inventory[id]) + '张' : '') + '</small>' +
    (!item.single && formation.growth?.ready ? qualityMark(relicGrowth(formation, id).rank) : '') + '</span></button>';
}

function drawFormationExercise(formation, forecast, lesson, recommended) {
  const step = recommended
    ? { action:'start', text:'推荐阵已摆好。准备好就开阵。', hint:'此局仍可看每一格如何出手。' } : formationStep();
  const arena = arenaNow();
  const bag = encounter === 'lesson' ? ['twig'] : encounter === 'guard' ? ['twig','mirror'] : ['hive','drum'];
  drawStage(arena.place, arena.name, arena.foe, encounter === 'toad' ? '第三、六息扑苗' : '一格一息');
  side.innerHTML = '<div class="formation-coach"><div class="section-type">' + (formationTrial() ? '独立练习 · 不写年谱' : '手把手布阵') +
    '　' + ({ lesson:'1', guard:'2', toad:'3' })[encounter] + ' / 3</div><h2>' + lesson.title + '</h2>' +
    '<div aria-live="polite" aria-atomic="true"><p class="formation-instruction">' + step.text + '</p>' +
    (step.hint ? '<p class="formation-hint">' + step.hint + '</p>' : '') + '</div></div>' +
    '<div class="formation-board-heading"><h3 class="formation-label">周天盘' + (step.action === 'slot' && step.id == null ? ' <span aria-hidden="true">↓</span>' : '') + '</h3>' +
    (step.action === 'formation-clear' ? actionButton('formation-clear', '清盘', { kind:'tag-button formation-ready' }) : '') + '</div>' +
    wheel(formation, forecast, true) +
    '<h3 class="formation-label">' + (formationTrial() ? '试用器囊' : '随身器囊') +
    (encounter === 'toad' ? ' <small>本课只用蜂房、花鼓</small>' : '') + '</h3><div class="relic-row formation-bag">' +
    bag.filter(id => formation.inventory[id]).map(id => relicButton(formation, id, true)).join('') +
    '</div><p id="formation-warning" class="formation-warning" role="status"></p>' +
    '<div class="formation-actions">' +
    actionButton('start', '开阵', { kind:step.action === 'start' ? 'primary formation-ready' : 'secondary' }) +
    (recommended ? actionButton('formation-free', '自己换阵', { kind:'quiet' }) :
      actionButton('formation-skip', '跳过本段，用推荐阵', { kind:'quiet' })) +
    actionButton('return', formationTrial() ? '退出练习' : '返回行程', { kind:'quiet' }) + '</div>';
  dock.replaceChildren();
}

function drawPrep() {
  if (tideCombat()) { drawTidePrep(); return; }
  const formation = loadout();
  const recommended = formationExercise('recommended');
  const exercise = recommended || formationExercise();
  root.toggleAttribute('data-formation-exercise', Boolean(exercise));
  if (exercise) {
    drawFormationExercise(formation, predict(formation, encounter), exercise, recommended);
    return;
  }
  const help = firstBattleGuide();
  const suggested = help && sameBoard(formation.board, help.board);
  const detailsOpen = side.querySelector('.formation-details')?.open;
  root.toggleAttribute('data-guided', Boolean(help));
  const forecast = predict(formation, encounter);
  const count = formation.board.length;
  const advanced = trial?.kind === 'advanced';
  const journeyDemo = trial?.kind === 'journey';
  const sandbox = frontierTrial();
  const elementChoices = encounter === 'schoolEmber' ? ['ember', 'emberLate', 'frostToEmber'] : ['frost', 'frostEarly', 'frostBolt'];
  const presets = Object.entries(journeyDemo || sandbox ? journeyPresets(formation) : advanced ? TRIAL_PRESETS : schoolTrial() ? schoolPresets() : presetsFor(formation, encounter))
    .filter(([id, preset]) => (!elementDuel() || elementChoices.includes(id)) && !boardError(preset.board, formation));
  const arena = arenaNow();
  const ward = encounter === 'rival' && campaign.rivalSawBell;
  const spirit = canAttune(formation);
  const startQi = tacticalArena() || TRIBULATIONS[formation.sky?.leg] === encounter && formation.sky?.aid === 'breath' ? 4 : 2;
  const enemyForecast = (tacticalArena() || LATE_ARENAS[encounter] || frontierBattle() || skyBattle()) ? forecast.first.filter(row => row.foe).map(({foe}) =>
    beatName(foe.turn) + ' ' + ITEMS[foe.item].name + (foe.type === 'cast' ? '' : foe.type === 'frostStop' ? '（被霜封）' : '（落空）')).join(' · ') : '';
  drawStage(arena.place, (trial ? arena.name : (practice ? '洞府推演 · ' : '临战 · ') + arena.name),
    '对手 · ' + arena.foe + '　' + arena.hp + ' 气血' + (arena.guardHp ? ' · 前卫 ' + arena.guardHp : ''),
    count > 2 ? dangerLabel(arena, count) : '两息一周');
  const intro = encounter === 'shoalRelay' ? '先用壶上毒、用卷焰灯点燃，再趁火未灭以凝霜针接回毒。点亮灯芯即可续话，击倒纸傀是额外挑战。' :
    elementDuel() ? '每格一息，从第一格开始。选择阵型后，可点盘格换位。' :
    tacticalArena() ? '毒满四层，两息后在息末发作。普通敌人绝脉，首领最多受 40 伤；渡劫与护送照常。' : arena.objective ? arena.notes[0] : count === 2 ? '剑耗一气，空格回一气。第三息是第2周第1格，许照水吹竹哨。' :
    encounter === 'guard' && count === 3 ? '第三息走到第三格。先亮镜，再结算竹哨。镜光护两息。' :
    encounter === 'toad' ? '击倒石蟾，或守到第八息末仍有药苗，即可得胜。两株耗尽时，石蟾还站着就算败。' :
    spirit && (encounter === 'crane' || encounter === 'kiln') ? '聚灵印可加回气或减耗。石傀先蓄势，下一格才耗气。' : '';
  const recommendation = skyBattle() ? '<div class="actions-row sky-presets">' +
    actionButton('sky-recommend', '推荐阵 · ' + (arena.objective ? '应劫布阵' : '试新境'), { kind:'tag-button' }) + '</div>' : '';
  const schoolsOpen = Boolean(side.querySelector('.sky-schools[open]'));
  const comparisons = ['holdLate', 'burstLate', 'recoilWash', 'emberLate', 'frostEarly'];
  const presetControl = ([id, preset]) => actionButton('preset', preset.name, {
    id, kind: 'tag-button', pressed: formation.board.every((item, index) => item === preset.board[index]),
  });
  const controls = presets.filter(([id]) => !comparisons.includes(id)).map(presetControl).join('');
  const counter = elementDuel() ? ['emberLate', 'frostEarly'] : encounter === 'schoolMoss' ? ['holdLate', 'recoilWash'] : ['burstLate'];
  const contrast = schoolTrial() ? '<div class="trial-presets" role="group" aria-label="时机对照">' +
    presets.filter(([id]) => counter.includes(id)).map(presetControl).join('') + '</div>' : '';
  const presetList = controls ? '<div class="trial-presets" role="group" aria-label="推荐阵型">' + controls + '</div>' + contrast : '';
  const readyRecommendation = !help && !trial && !skyBattle() && (presets.length > 0 || firstFormation(formation,encounter)) ?
    actionButton('full-recommend','用完整推荐阵',{kind:'tag-button'}) : '';
  const mount = treasureEntry(formation) + keepsakeEntry(formation);
  const relay = encounter === 'shoalRelay';
  const echo = formation.journey?.echo;
  const mobileTools = count >= 4 && !help ? '<div class="prep-quick" role="group" aria-label="临战操作">' +
    actionButton('bag-jump','器囊',{kind:'tag-button'}) +
    (echo && !formation.journey.union ? '<label>分身时机 <select data-setting="realm-slot">' + formation.board.map((_,index) =>
      '<option value="' + index + '"' + (index === echo.slot ? ' selected' : '') + '>' + beatName(index + 1) + '</option>').join('') + '</select></label>' : '') + '</div>' : '';
  const submit = '<div class="side-footer prep-actions">' +
    actionButton('start', earlyBattle() ? '开始试手' : practice ? '开始推演' : '开阵斗法', { kind:'primary', arrow:true }) +
    (relay && relayLoan() ? actionButton('relay-demo','摆示范阵',{kind:'tag-button'}) : '') +
    actionButton(relayLoan() ? 'relay-back' : secretTrial() ? 'secret-back' : treasureTrial() ? 'treasure-back' : sandbox ? 'frontier-back' : 'return', secretTrial() ? '返回浅滩' : encounter === 'treasureDuel' ? '返回宝舍' : skyBattle() ? '返回行程' : sandbox ? '返回后续试玩' :
      journeyDemo ? '退出境界试玩' : schoolTrial() ? '退出流派试招' : trial ? '离开试剑台' : '返回', { kind:'quiet' }) + mobileTools + '</div>';
  const heading = '<div class="section-type">' + (secretTrial() ? '奇缘试玩 · 不写年谱' : schoolTrial() ? '流派试招 · 不写年谱' : journeyDemo || sandbox ? '境界试玩 · 不写入年谱' : trial ? '试剑台 · 独立器囊' : (practice ? '无耗推演' : '斗法预备')) + ' · ' + arena.name + '</div>';
  const highlighted = help ? '<div class="first-action"><h2>' + arena.name + '</h2><p>' + help.cue +
    '</p><div class="actions-row">' + (suggested ?
      actionButton('start', ({ lesson:'看剑与回气', guard:'开阵接竹哨', toad:'开阵守两株苗', kiln:'开阵试石傀', crane:'开阵夺芝', rival:'开阵赴旧约' })[encounter], { kind:'primary', arrow:true }) :
      actionButton('guided-formation', help.label, { kind:'primary', arrow:true }) +
      actionButton('start', '用当前阵开打', { kind:'quiet' })) + '</div></div>' : '';
  const secondary = '<div class="prep-heading"><h2>' + chars[count - 1] + '格周天</h2>' + actionButton('guide', icon('book') + '斗法入门') + '</div>' +
    (growthFrom === null ? '' : '<p class="meridian-cue">' + growthText(count) + '</p>') +
    (intro ? '<p class="prep-intro">' + intro + '</p>' : '') +
    (encounter === 'toad' ? '<p class="prep-intro">第三、六息先扑在场灵蜂。无蜂时，已上场的石傀可拦截。</p>' : '') +
    (count === 2 ? '' : '<details class="prep-intel" data-enemy-intel' + (intelOpen ? ' open' : '') + '><summary>敌情 · ' + dangerLabel(arena, count) +
      (ward ? ' · 带封铃符' : '') + '</summary><ul>' + arena.notes.map(note => '<li>' + note + '</li>').join('') +
      (ward ? '<li>许照水听说了你的铃声路数，第三息会封住下一件响器。</li>' : '') +
      (encounter === 'rival' && campaign.rivalBond < 0 ? '<li>废窑旧怨未解。他在第八息加了一柄归潮剑。</li>' : '') + '</ul>' +
      (enemyForecast ? '<p class="power-forecast">按当前摆法，首周预计：' + enemyForecast + '</p>' : '') + '</details>') +
    recommendation + readyRecommendation + (skyBattle() && presetList ? '<details class="prep-intel sky-schools"' +
      (schoolsOpen ? ' open' : '') + '><summary>更多流派阵型</summary>' + presetList + '</details>' : presetList) +
    (help ? '' : wheel(formation, forecast)) + tacticForecast(forecast) + (count >= 4 ? formationLinks(formation) : '') +
    '<div class="prep-note"><span class="' + (warning ? 'warning' : '') + '">' +
    (warning || (selectingSky ? '点周天格，定下' + (selectingSky === 'union' ? '合体' : '道力发动') + '的时机。' : selectingSpirit ? '点空格或法器格移印，再点原格可撤。' : typeof selected === 'number' ? '点另一格换位，也可取下。' :
      selected ? '点一个格位摆放。' : count > 2 ? '起手 ' + startQi + ' 气 · 上限 4 气' : '点青竹剑，再点空格可换先后。')) + '</span>' +
    (typeof selected === 'number' && !selectingSpirit ? actionButton('remove', '取下', { kind: 'quiet' }) : '') + '</div>' +
    (spirit ? '<div class="spirit-tools">' +
      actionButton('spirit', '聚灵印', { kind: 'tag-button', pressed: selectingSpirit }) +
      '<small>' + spiritStatus(formation) + '</small>' +
      (formation.spiritSlot == null ? '' : actionButton('spirit-clear', '撤印', { kind: 'quiet' })) + '</div>' : '') +
    (activeLineage(formation) ? '<p class="site-notice">' + lineageLabel(activeLineage(formation)) + '</p>' : '') +
    (!help ? submit : '') + mount + treasureComparison(formation) +
    (realmTools(formation, forecast) || powerForecast(forecast));
  side.innerHTML = heading + (schoolTrial() ? schoolOpponents() : journeyDemo ? journeyTrials() : advanced ? trialOpponents() : '') +
    (help ? highlighted + wheel(formation, forecast) + '<details class="formation-details"' + (detailsOpen ? ' open' : '') +
      '><summary>换阵与敌情</summary>' + secondary + '</details>' + actionButton('return', '返回行程', { kind:'quiet' }) : secondary);
  growthFrom = null;
  const owned = (count === 2 ? ['twig'] : count === 3 ? ['twig', 'mirror'] : RELICS).filter(id => formation.inventory[id]);
  const filtered = owned.filter(id => !relicFilter || (relicFilter === 'equipped' ? formation.board.includes(id) : ITEMS[id].kind === relicFilter));
  const detail = itemDetail && ITEMS[itemDetail];
  const gear = detail && !detail.single && formation.growth?.ready ? relicGrowth(formation, itemDetail) : null;
  dock.innerHTML = '<div class="dock-panel"><div class="dock-header"><h3>' + (trial ? '试用器囊' : '随身器囊') + '</h3>' +
    (growthAvailable(formation) && !trial ? actionButton('growth-open', '修行与器囊', { id:'relic', kind:'tag-button' }) : '') +
    (count < 4 ? '' : '<small>常驻 ' + formation.board.filter(id => id && !ITEMS[id].single).length + ' / ' +
      (formation.formationSlots ?? (formation.foundation ? 4 : 3)) + ' · 一张符箓</small>') + '</div>' +
    (owned.length > 6 ? '<div class="site-notice">' + relicFilterField(owned) + '</div>' : '') +
    '<div class="relic-row">' + filtered.map(id => relicButton(formation, id)).join('') +
    (filtered.length ? '' : '<p>此筛选下没有法器。</p>') + '</div>' + (detail || count > 2 ? '<p class="relic-information">' +
      (detail ? '<b class="accent">' + detail.name + '</b>　' + detail.text : '盘上标注首周余气，次周缺气会预警。') + '</p>' : '') +
    (gear?.affixes.length ? '<ul class="trait-list">' + gear.affixes.map(trait => traitInfo(trait, gear.source[trait])).join('') + '</ul>' : '') +
    (count < 4 ? '' : '<div class="site-notice">' + actionButton('preset', '清盘', { id: 'clear', kind: 'tag-button' }) +
      '<label>随从路线 <select data-setting="tactic"><option value="guard"' + (formation.tactic === 'guard' ? ' selected' : '') +
      '>就近护主</option><option value="flank"' + (formation.tactic === 'flank' ? ' selected' : '') + '>侧翼绕后</option></select></label></div>') + '</div>';
}

function statusText(status, turn, ended = false) {
  const { poison, shield, shieldUntil, burn, frost } = status;
  const poisoned = poison && '毒 ' + poison.layers + '/4 · ' +
    (ended ? '斗法已止' : poison.due ? (poison.due <= turn ? '本息将发' : (poison.due - turn) + ' 息发作') :
      Math.max(0, poison.ends - turn) + ' 息余') +
    (ended ? '' : poison.due && poison.due <= turn + 1 ? ' · 下跳发作' : ' · 下跳 ' + poison.next);
  const ward = shield ? '护体 ' + shield + ' · 至' + shieldUntil + '息' : '无护体';
  const heated = burn && (ended ? '火毒未散' : '火毒 · 余 ' + Math.max(0, burn.ends - turn) + ' 息');
  const ice = frost && !ended && (frost.at >= turn ? (frost.at === turn ? '本息霜封' : '下息霜封') :
    frost.shell >= turn ? '已解冻 · 霜壳至' + frost.shell + '息' : '抗冻至' + frost.resist + '息');
  if (battle.rules >= 11 && compactCombat.matches) {
    const compactPoison = poison && ('毒' + poison.layers + '/4' + (ended ? '' : poison.due ?
      '·' + (poison.due <= turn ? '本息发' : (poison.due - turn) + '息发') : '·每息' + poison.next));
    const compactBurn = heated && (ended ? heated : '火毒余' + Math.max(0, burn.ends - turn) + '息');
    const compactIce = ice && (frost.at >= turn ? ice : frost.shell >= turn ? '霜壳至' + frost.shell + '息' : ice);
    return [compactPoison, compactBurn, compactIce, shield ? '护' + shield + '·至' + shieldUntil + '息' : '']
      .filter(Boolean).map(label => '<span>' + label + '</span>').join('');
  }
  return [poisoned, heated, ice, ward].filter(Boolean).map(label => '<span>' + label + '</span>').join('');
}

function partyHealth(team, name, enemy = false) {
  const bees = team.units.filter(unit => unit.kind === 'bee' && unit.hp > 0);
  const stones = team.units.filter(unit => unit.kind === 'stone' && unit.hp > 0);
  const guard = team.units.find(unit => unit.kind === 'guard');
  const hidden = bees.some(unit => unit.returnAt > battle.turn);
  const extras = bees.length ? '蜂 ' + bees.length + (hidden ? ' · 归巢' : ' · 追击') : stones.length ? '石傀 ' + Number(stones[0].hp) + '血' :
    guard ? '芦卫 ' + guard.hp + '/' + guard.maxHp + (guard.openUntil >= battle.turn ? ' · 被牵开' : '') :
    team.enraged ? '炉甲已裂' : '灵气';
  const previous = battle.history?.at(-1)?.[enemy ? 'enemyHpBefore' : 'hpBefore'] ?? team.hp;
  const side = enemy ? 'foe' : 'you';
  const hp = view === 'battle' ? healthAt(beatScore, side, previous, team.hp, playbackProgress(performance.now())).hp : team.hp;
  const beacon = !enemy && encounter === 'tideBeacon';
  return '<div class="health' + (enemy ? ' enemy' : '') + '"' + (beacon ? ' data-lamp="' + (hp < 30 ? 'low' : 'lit') + '"' : '') + '><div class="health-name"><span>' + name +
    '</span><small data-life="' + side + '">' + hp + '/' + team.maxHp +
    '</small></div><div class="gauge" data-party="' + side + '" style="--hp-now:' + (hp / team.maxHp * 100) +
    '%;--hp-trail:' + (hp / team.maxHp * 100) + '%"><span></span><i></i>' + (beacon ?
      '<b class="beacon-line" style="--threshold:' + (30 / team.maxHp * 100) + '%" aria-label="守灯线 30 血"></b>' : '') + '</div>' +
    (beacon ? '<small class="beacon-gauge">' + icon('lamp') + ' 第七息守灯线 · 30 血</small>' : '') +
    '<div class="qi-dots"><span>' + extras + (team.shield && battle.rules < 10 ? ' · 护体' : '') + '</span><span aria-label="灵气 ' + Number(team.qi) + '">' +
    (!enemy && battle.rules >= 4 && team.board.length >= 6 ? Number(team.qi) + '/4 ' : '') +
    Array.from({length:4},(_,i) => '<i class="' + (i < team.qi ? 'live' : '') + '"></i>').join('') + '</span></div>' +
    (battle.rules >= 10 ? '<div class="combat-status" data-combat-status="' + side + '">' +
      statusText(battleStatus(team, battle.turn), battle.turn, view === 'result') + '</div>' : '') + '</div>';
}

function recentReport() {
  const rows = battle.events.filter(event => event.type !== 'hit' && !['qi', 'cast'].includes(event.type));
  return rows.filter((event,i) => !i || event.turn !== rows[i-1].turn || event.text !== rows[i-1].text).slice(-6).reverse();
}

function tacticActor(event) {
  const victim = ['poisonMark', 'poisonBurst', 'poisonBloom', 'poisonTick', 'recoil'].includes(event.type) ||
    ELEMENT_EVENTS.includes(event.type) && !['frostStop', 'frostThaw'].includes(event.type) ||
    event.type === 'hit' && event.target === 'body';
  return event.side === 'you' ? (victim ? '我方 → 敌方 · ' : '我方 · ') :
    (victim ? '敌方 → 我方 · ' : '敌方 · ');
}

function feed(rows) {
  return '<ul class="feed">' + rows.map(event => {
    const text = event.type === 'crop' ? '石蟾扑向药畦，吞掉一株药苗。' :
      event.effect === 'gulp' ? '石蟾扑中随从，药苗保住了。' :
      event.type === 'gale' && !event.count ? battleMoment(battle, event.turn)?.text ?? '风掠过战场。' : event.text;
    const strike = view === 'battle' && event.turn === battle.turn && beatScore.strikes.find(row =>
      row.assist === event || row.event === event || row.milestone === event || row.wards.includes(event) || row.elements?.includes(event));
    const marked = ELEMENT_EVENTS.includes(event.type) || ['poisonMark', 'poisonBurst', 'poisonEmpty', 'poisonBloom', 'poisonTick', 'cleanse', 'recoil', 'recoilReady', 'block', 'dry'].includes(event.type) ||
      event.type === 'hit' && event.target === 'body';
    const who = marked && (view === 'prep' || battle?.rules >= 10) ? tacticActor(event) : '';
    return '<li' + (strike ? ' data-reveal-at="' + strike.at + '" hidden' : '') + '><time>' +
      Number(event.turn) + ' 息</time><span class="' +
      (event.type === 'growth' ? 'growth-effect' : ['dry', 'gale', 'fled', 'crop'].includes(event.type) ? 'warning' : '') + '">' + escapeText(who + text) + '</span></li>';
  }).join('') + '</ul>';
}

const CAST_ACTIONS = {
  venom: '施下青瘴', thorn: '飞针补毒', fuse: '催发毒层', cleanse: '洗清体内毒', brace: '接重击借力',
  ember: '卷火直击', frost: '飞针引霜',
  hive: '调动灵蜂', bell: '灵蜂回巢', drum: '击鼓催阵', twig: '轻剑直击', vine: '飞剑直击', tide: '飞剑直击',
  thunder: '雷击本体', incense: '标记敌方', stone: '石傀守前', lamp: '回聚灵气', mirror: '展开护体',
  flag: '雷击敌阵', seal: '布下封印',
  paper: '伏下符阵', ink: '催动伏符', cloak: '撑开雨幕', jade: '护持阵眼',
  coil: '蓄积雷纹', bolt: '释放雷纹', pin: '一击收雷', moon: '分月飞剑',
};

function outcomeText(event, current, combo) {
  switch (event.type) {
    case 'cast': {
      const label = combo ? { sword: '飞剑折光', swarm: '催蜂分群', stone: '引雷震地' }[combo.link] :
        event.slot === current ? CAST_ACTIONS[event.item] : '提前回巢';
      const cost = -event.amount || ITEMS[event.item].cost;
      const lamp = event.item === 'lamp' && battle.events.find(row => row.type === 'lamp' && row.turn === battle.turn && row.side === 'you');
      return label + ' · 耗' + cost + (cost < ITEMS[event.item].cost ? '（减1）' : '') +
        (lamp?.amount != null ? ' 回' + lamp.amount : '');
    }
    case 'qi': return (event.item ? '符已用 · ' : '') + (event.amount ? '回' + event.amount + '气' : '灵气已满');
    case 'charge': return '正在蓄势';
    case 'dry': return '缺气跳过' + (event.missing ? ' · 差' + event.missing + '气' : '');
    case 'sealed': return '被封铃符截住';
    case 'frostStop': return '被霜封 · 未耗气';
    case 'empty': return event.reason === 'uncharged' ? '尚未蓄势' : '无活蜂可响应';
    case 'skip': return '已提前发动 · 此格静置';
  }
}

function battleCue(outcomes, current, combos) {
  if (!outcomes.length) return '<span>' + (battle.turn ? '本息无出手' : '周天初启，依序行气。') + '</span>';
  return outcomes.map(event => {
    const item = ITEMS[event.item];
    const combo = event.type === 'cast' && combos.find(entry => entry.slots[1] === event.slot);
    const action = outcomeText(event, current, combo);
    return '<span class="battle-event' + (event.type === 'cast' ? ' cast' : '') + '">' + (item ? relicIcon(event.item) : '') +
      '<span>' + (item ? '<strong>' + item.name + '</strong> ' : '') + '<span>' + action + '</span></span></span>';
  }).join('');
}

function beatStrip(current, activeSlots, linkedSlots) {
  const cells = boardCells(battle.you.board);
  const foes = boardCells(battle.foe.board);
  const limit = battle.limit ?? arenaNow().max;
  const ended = view === 'result';
  return '<div class="beat-strip" data-slots="' + cells.length + '">' + cells.map((cell,index) => {
    const now = current === index;
    const last = Math.max(0, battle.turn - 1);
    const nextTurn = last + (index - last % cells.length + cells.length) % cells.length + 1;
    const foeCell = !ended && nextTurn <= limit ? foes[(nextTurn - 1) % foes.length] : null;
    const danger = skyBattle() ? skyDanger(arenaNow(), nextTurn) && nextTurn <= limit : THREATS.has(foeCell?.id);
    const known = trial || Object.hasOwn(LATE_ARENAS, encounter) || ['lesson', 'guard', 'crane', 'toad'].includes(encounter) ||
      campaign.scouts[encounter] || nextTurn <= battle.turn;
    const enemy = foeCell ? beatName(nextTurn) + (known ? ITEMS[foeCell.id].name : '敌将出手') : '';
    const rules = battle.rules ?? 0;
    const empty = !cell || battle.you.spent.includes(cell.id);
    const economy = empty ? '回' + recoveryAt(battle.you, index, cell, rules) :
      cell.charge ? '蓄势' : '耗' + castCost(battle.you, index, cell.id, rules);
    const note = [economy, danger && skyBattle() ? omenName(arenaNow()) : enemy].filter(Boolean).join(' · ');
    const echo = !battle.realm?.union && battle.realm?.echo?.slot === index && (ended || battle.turn <= index + 1);
    return '<div class="beat' + (danger ? ' danger' : '') + (now ? ' now' : '') + (activeSlots.has(index) ? ' cast' : '') + (linkedSlots.has(index) ? ' linked' : '') + '"' +
      (now ? ' aria-current="step"' : '') + '><b class="beat-title">' + (cell ? relicIcon(cell.id) + ITEMS[cell.id].name : '回气') +
      (echo ? icon('echo') : '') + '</b><small><span class="beat-index">' + chars[index] + '</span><span class="beat-note" title="' + note + '">' + note + '</span></small></div>';
  }).join('') + '</div>';
}

function upcomingThreat() {
  if (skyBattle()) {
    const arena = arenaNow();
    for (let turn = battle.turn + 1; turn <= (battle.limit ?? arena.max); turn++) {
      if (skyDanger(arena, turn)) return beatName(turn) + ' · ' + omenName(arena);
    }
    return '';
  }
  if (!tacticalArena() && !['lesson', 'guard', 'toad', 'crane'].includes(encounter)) return '';
  const board = battle.foe.board;
  const limit = battle.limit ?? arenaNow().max;
  for (let turn = battle.turn + 1; turn <= Math.min(limit, battle.turn + board.length); turn++) {
    const item = board[(turn - 1) % board.length];
    if (THREATS.has(item)) return beatName(turn) + ' · ' + beatPosition(turn, battle.you.board.length) + ' · ' + ITEMS[item].name;
  }
  return encounter === 'crane' && battle.turn < limit ? beatName(limit) + '末 · 鹤妖将离场' : '';
}

function compareAttempts() {
  const previous = battle.comparison;
  if (!previous || previous.id !== encounter ||
      ![previous.size, previous.turn, previous.hpLost, previous.foeHp].every(Number.isInteger)) return '';
  const now = battleSummary(battle);
  const outcome = { win: '胜', loss: '败', draw: '平' };
  if (!Object.hasOwn(outcome, previous.phase)) return '';
  const changes = [];
  if (now.crop !== null && Number.isInteger(previous.crop)) changes.push('药苗 ' + previous.crop + ' → ' + now.crop + ' 株');
  if (previous.hpLost !== now.hpLost) {
    const difference = previous.hpLost - now.hpLost;
    changes.push((difference > 0 ? '少失 ' : '多失 ') + Math.abs(difference) + ' 气血');
  }
  if (previous.foeHp !== now.foeHp && (now.crop === previous.crop || now.foeHp === 0)) {
    changes.push('敌余气血 ' + previous.foeHp + ' → ' + now.foeHp);
  }
  const edited = previous.board?.map((id,index) => id === battle.you.board[index] ? -1 : index).filter(index => index >= 0);
  if (edited?.length === 1 && previous.size === now.size) {
    const slot = edited[0];
    const item = battle.you.board[slot];
    const cast = battle.events.find(event => event.side === 'you' && event.slot === slot && event.type === (item ? 'cast' : 'qi'));
    const landed = battle.events.filter(event => event.side === 'you' && event.slot === slot && event.item === item && event.type === 'hit' && event.target === 'body')
      .reduce((total,event) => total + event.lost,0);
    changes.push('第' + (slot + 1) + '格 ' + (ITEMS[previous.board[slot]]?.name ?? '空') + ' → ' + (ITEMS[item]?.name ?? '吐纳') +
      (cast ? ' · ' + beatName(cast.turn) + ' · ' + (item ? '耗 ' + -cast.amount + ' 气，本器实伤 ' + landed : '回 ' + cast.amount + ' 气') : ' · 未发动'));
  }
  const label = attempt => beatName(attempt.turn) + outcome[attempt.phase];
  return '<div class="attempt-comparison"><strong>同关换阵</strong><span>' + previous.size + '格 · ' + label(previous) +
    ' → ' + now.size + '格 · ' + label(now) + '</span>' +
    (changes.length ? '<span>' + changes.join('　') + '</span>' : '') + '</div>';
}

function cropStatus(remaining) {
  return icon('sprout') + '<span>药苗 <strong>' + remaining + '/2</strong></span>';
}

function drawBattle() {
  const arena = arenaNow();
  const rows = recentReport();
  const ended = view === 'result';
  const help = firstBattleGuide();
  const exercise = !localPlayback && battle.formationExercise;
  const mirrored = battle.events.some(event => event.type === 'block' && event.side === 'you' && event.turn === 3 && event.full);
  const current = !ended && battle.turn ? battleSlot(battle) : -1;
  const outcomes = ended ? [] : playerTurnOutcomes(battle);
  const currentEvents = ended ? [] : beatEvents;
  const combos = currentEvents.filter(event => event.type === 'link' && event.side === 'you');
  const activeSlots = new Set(outcomes.filter(event => event.type === 'cast').map(event => event.slot));
  const linkedSlots = new Set(combos.flatMap(event => event.slots));
  const powers = currentEvents.filter(event => event.side === 'you' && ['realm', 'sigil', 'volts', 'terrain', 'omen'].includes(event.type));
  for (const event of powers) if (!event.missed && event.slot != null) linkedSlots.add(event.slot);
  const promotion = !battle.practice && battle.phase === 'win' && promotionNames[encounter];
  const learned = encounter === 'lesson' ? '学会一剑一息' : encounter === 'guard' && mirrored ? '镜光挡下竹哨' :
    encounter === 'toad' ? '守住' + battle.crop + '株药苗' : '';
  const tideWon = tideCombat() && battle.phase === 'win';
  const resultTitle = tideWon ? (tideRun()?.step === 'rest' ? '舟入静水' : '渡灯重明') : promotion || (battle.phase === 'win' ? (help || exercise) && (learned || (encounter === 'guard' ? '试手已毕' : '得胜')) || '得胜' :
    battle.phase === 'draw' ? help ? '且再试一招' : '两败而止' : help && encounter === 'toad' ? '药苗被石蟾吃了' : '惜败');
  const alert = ended ? '' : upcomingThreat();
  const omen = currentEvents.find(event => event.type === 'omen');
  const assist = powers.find(event => event.power === 'tide') ?? powers.find(event => event.power === 'pet') ?? powers.find(event => event.power === 'trinket');
  const moment = !ended && (omen ? { text:omen.text, tone:omen.missed ? 'danger' : 'good' } :
    assist ? { text:assist.text, tone:'good' } : battleMoment(battle));
  const element = battle.rules >= 11;
  const cutOff = currentEvents.find(event => event.type === 'frostStop');
  const shortMoment = ({
    frostMark:'凝霜 · 下息封招', frostBreak:'碎冰追击', burnMark:cutOff ? '霜封截招 · 火毒点燃' : '火毒点燃',
    burnTick:'火毒灼伤', burnGone:'寒针熄火',
  })[currentEvents.findLast(event => ['frostMark', 'frostBreak', 'burnMark', 'burnTick', 'burnGone'].includes(event.type))?.type] ??
    (cutOff ? '霜封 · ' + ITEMS[cutOff.item].name : null);
  const momentText = compactCombat.matches && element && !omen && !assist && shortMoment || moment?.text;
  const anticipating = moment && currentEvents.some(event => event.type === 'crop' || event.type === 'block' || event.type === 'hit' || event.type === 'frostStop');
  const bamboo = battle.foe.board[battleSlot(battle, 'foe')] === 'reeds';
  const mirror = currentEvents.some(event => event.type === 'shield' && event.side === 'you');
  const lead = omen ? omenName(arena) : currentEvents.some(event => event.type === 'crop') ? '石蟾扑向药畦' :
    currentEvents.some(event => event.effect === 'gulp') ? '石蟾扑向随从' :
      bamboo ? (mirror ? '镜先亮 · 竹哨将至' : '竹哨响起') : '出手';
  const onCue = localPlayback?.turn && battle.turn === localPlayback.turn;
  const intent = battle.foe.intent;
  const intentCue = intent?.due === battle.turn + 1 ?
    ITEMS[intent.item].name + (intent.broken ? ' · 已打断' : ' · 下息发动') :
    currentEvents.find(event => event.type === 'interrupt') ? '蓄力已打断' :
    currentEvents.find(event => event.type === 'gale') ? ITEMS[battle.foe.board[battleSlot(battle, 'foe')]]?.name : '';
  const objective = battle.objective;
  const mandate = battle.realm?.mandate;
  const daoStatus = !ended && mandate ? '<div class="crop-status"><span>' +
    (battle.turn <= mandate.slot + 1 ? '道力 ' + (battle.you.dao ?? 0) + '/4' : '道力已定') + '</span></div>' : '';
  const goalStatus = objective ? '<div class="crop-status">' + (objective.lamp !== undefined ?
    icon('lamp') + '<span>灯芯 <strong>' + objective.lamp + '/2</strong></span>' :
    icon('bolt') + '<span>稳雷 <strong>' + objective.protected + '/2</strong></span>') + '</div>' : '';
  stage.innerHTML = '<div class="health-row' + (element ? ' health-row--elemental' : '') + '">' + partyHealth(battle.you,'你') + '<div class="beat-count"><b>' +
    (battle.turn ? beatName(battle.turn) : '待出手') + '</b><small>' + beatPosition(Math.max(1,battle.turn), battle.you.board.length) +
    '</small>' + (battle.crop == null ? '' : '<div class="crop-status" data-crop="' + Number(battle.crop) + '">' + cropStatus(battle.crop) + '</div>') +
    goalStatus + daoStatus + '</div>' + partyHealth(battle.foe,arena.foe,true) + '</div>' +
    (ended ? '<div class="battle-end' + (promotion || tideWon ? ' realm-promotion' : '') + '"><strong>' + resultTitle + '</strong></div>' : '') +
    (combos.length ? '<div class="battle-links" aria-label="本息连携">' + combos.map(event =>
      '<strong title="' + escapeText(event.text) + '">' + LINKS[event.link].name + '</strong>').join('') + '</div>' : '') +
    '<div class="stage-caption battle-caption' + (element ? ' battle-caption--elemental' : '') + '"><div class="battle-cue" aria-label="本息结算">' + (ended ? '' : battleCue(outcomes, current, combos)) +
    '</div><span class="cue" data-cue-tone="' + (moment?.tone ?? '') + '"' +
    (anticipating ? ' data-anticipation="' + escapeText(lead) + '" data-contact="' + escapeText(momentText) + '"' : '') + '>' +
    (ended ? arena.name : escapeText(momentText || powers.at(-1)?.text || (paused ? '斗法暂停' : intentCue || alert || arena.name))) + '</span></div>';
  if (ended && tideCombat() && trial?.kind !== 'replay') {
    drawTideResult();
  } else if (ended) {
    const contributions = growthRecap(battle);
    const growthLog = contributions.length && !localPlayback ? '<details class="growth-recap" open><summary>铭文与流派 · ' +
      contributions.length + ' 项生效</summary><div class="choice-list">' + contributions.map(event => {
        const unit = { damage:'伤害加成', health:'气血上限', heal:'气血恢复', qi:'灵气恢复', absorb:'抵消伤害', ward:'护体', drain:'削减灵气', layers:'毒层' }[event.metric];
        return option('replay-moment', event.turn, event.source + '「' + event.name + '」',
          event.target + ' · ' + unit + ' ' + event.amount + ' · 第' + event.turn + '息起' + (event.count > 1 ? ' · ' + event.count + '次' : ''));
      }).join('') + '</div></details>' : '';
    const treasureHistory = battle.events.filter(event => ['pet','trinket'].includes(event.power));
    const treasureLog = treasureHistory.length && !localPlayback ? '<details class="growth-recap treasure-recap"><summary>宝具与灵宠 · ' +
      treasureHistory.length + ' 次生效</summary><div class="choice-list">' + treasureHistory.map(event =>
      option('replay-moment', event.turn, beatName(event.turn), escapeText(event.text))).join('') + '</div></details>' : '';
    const powerHistory = battle.events.filter(event => ['terrain', 'omen'].includes(event.type) ||
      event.side === 'you' && ['realm', 'sigil', 'volts'].includes(event.type) && !['pet','trinket'].includes(event.power));
    const powerLog = powerHistory.length && !localPlayback ? '<details class="growth-recap"><summary>境界与器法' + (frontierBattle() ? ' / 地势' : '') + ' · ' +
      powerHistory.length + ' 次结算</summary><div class="choice-list">' + powerHistory.map(event =>
      option('replay-moment', event.turn, beatName(event.turn), escapeText(event.text))).join('') + '</div></details>' : '';
    const elementHistory = battle.events.filter(event => ELEMENT_EVENTS.includes(event.type));
    const elementLog = elementHistory.length && !localPlayback ? '<details class="growth-recap"><summary>冰火逐息 · ' +
      elementHistory.length + ' 次结算</summary><div class="choice-list">' + elementHistory.map(event =>
      option('replay-moment', event.turn, beatName(event.turn), escapeText(tacticActor(event) + event.text))).join('') + '</div></details>' : '';
    const recap = battleReview(battle, trial?.kind === 'replay' || localPlayback ? null : loadout());
    const canAdvance = !localPlayback && earlyBattle() && !battle.practice && !loadout().done[encounter];
    const openingReturn = encounter === 'lesson' ? '开第三格，试护身镜' : formationTrial() ? '开第四格，练护苗' : '开第四格，继续修行';
    const nextOpening = kind => actionButton('opening-next', openingTrial() && encounter === 'guard' ? '完成渡口试练' : openingReturn,
      { kind, arrow:kind === 'primary' });
    const tryHelp = help && (battle.phase !== 'win' || encounter === 'guard' && !mirrored);
    const tryExercise = formationTrial() && !localPlayback && (battle.phase !== 'win' ||
      encounter === 'guard' && !mirrored || encounter === 'toad' && battle.crop < 2);
    let primary = '';
    if (tryExercise) {
      primary = actionButton('formation-restart', '重新练这一段', { id:encounter, kind:'primary', arrow:true }) +
        (canAdvance ? nextOpening('quiet') : '') + actionButton('return', '退出练习', { kind:'quiet' });
    } else if (tryHelp) {
      primary = actionButton('guided-formation', help.label + '再试', { kind:'primary', arrow:true }) + (canAdvance ? nextOpening('quiet') : '');
    } else if (help || exercise) {
      primary = canAdvance ? nextOpening('primary') :
        actionButton('return', formationTrial() ? '练习完成，返回' : '继续行程', { kind:'primary', arrow:true });
    }
    if (primary) primary = '<div class="actions-row lesson-advance">' + primary + '</div>';
    const completedSky = !battle.practice && battle.phase === 'win' && skyBattle();
    const canRetry = trial?.kind !== 'replay' && !formationTrial() && !localPlayback && !completedSky;
    const slot = recap.slot;
    const riftFailed = frontierBattle() && !battle.practice && battle.phase !== 'win';
    const retryText = riftFailed ? '无耗复盘。返回秘境可重开一条新路线。' : battle.phase === 'loss' && slot >= 0 ? '定位上局第' + chars[slot] + '格。' : '保留当前摆法。';
    const repair = canRetry && !exercise && (battle.phase === 'loss' || battle.phase === 'draw') ?
      actionButton('retry-one','保留当前阵，只改一格',{kind:'primary',arrow:true}) : '';
    const relay = !localPlayback && encounter === 'shoalRelay' ? relayContact(battle) : null;
    const relayFollowup = encounter === 'shoalRelay' && !localPlayback ? '<p class="verse" data-relay-result>' + (relay ?
      beatName(relay.turn) + '灯芯亮起。粥棚添了一枚新灯钩：「火让你截住，这一炉便赶在夜渡前熬好。」' :
      '本阵还没主动接毒。查看寒针所在格是否缺气，或是否在火已经熄灭后才出手。') + '</p>' : '';
    const extras = elementLog + growthLog + treasureLog + powerLog;
    const nextFirst = !help && !exercise && !trial && !localPlayback && !battle.practice && battle.settled &&
      battle.phase === 'win' && !canAdvance;
    const nextMain = nextFirst ? '<div class="side-footer">' + actionButton('return',completedSky ? skyNextLabel() :
      frontierBattle() ? '返回秘境' : '继续行程',{kind:'primary',arrow:true}) +
      (completedSky && ascentRoad() ? actionButton('sky-ending','观看飞升结局',{id:ascentRoad(),kind:'tag-button'}) : '') + '</div>' : '';
    side.innerHTML = '<div class="section-type">战后复盘 · ' + arena.name + '</div><h2>' + resultTitle + '</h2><p class="verse">' +
      escapeText(formationRecap() || recap.text) + '</p>' + (!exercise && recap.advice ? '<p class="recap-advice">' + escapeText(recap.advice) + '</p>' : '') +
      primary + repair + compareAttempts() + relayFollowup + (secretTrial() && !localPlayback && encounter === 'treasureDuel' ?
        actionButton('relay-entry','借六格到粥棚接灯',{kind:'tag-button'}) : '') + (help && !localPlayback && !trial && battle.settled && battle.phase !== 'win' &&
        tideOffer(campaign)?.id === 'shelter' ?
        actionButton('tide-visit','去苇汀歇一息',{id:'shelter',kind:'tag-button'}) + tideResumeLink() : '') +
      (help || nextFirst ? '' : extras) +
      (canAdvance ? help ? '' : '<div class="result-notice">此处可立即换位重试，或继续开脉。</div>' :
        '<div class="result-notice">' + (frontierTrial() && resultReward ? escapeText(resultReward) : trial ? '此局独立结算' : battle.practice ? '推演记录 · 无资源消耗' : escapeText(resultReward)) + '</div>') +
      nextMain + (tideEligible(campaign) && !help && !canAdvance && !localPlayback && !trial && !battle.practice && battle.settled &&
        !frontierBattle() ? tideNotice(true) : '') +
      (help || nextFirst ? '<details class="formation-details"><summary>换阵与回放</summary>' + extras : '') + '<div class="action-list">' +
      (!nextFirst && completedSky && ascentRoad() ? option('sky-ending', ascentRoad(), '观看飞升结局', '回望渡口与所携传承。') : '') +
      (canRetry ? option('retry', 'same', riftFailed ? '换阵推演' : '换阵再试', retryText) : '') +
      (formationTrial() && !localPlayback && !tryExercise ? option('formation-restart', encounter, '重新练这一段', '回到本段开头，重摆周天盘。') : '') +
      (!localPlayback && recap.turn > 0 ? option('replay-moment', recap.turn, '重看' + beatName(recap.turn), '回看本局转折。') : '') +
      (!localPlayback ? option('replay', 'same', '回放这一局', '用开场的阵型重演。') : '') +
      '</div>' + (help || nextFirst ? '</details>' : '') + (schoolTrial() && !localPlayback ? schoolOpponents() : trial?.kind === 'journey' ? journeyTrials() : trial?.kind === 'advanced' ? trialOpponents() : '') +
      ((help && !tryHelp && !canAdvance || exercise || nextFirst) ? '' : '<div class="side-footer">' +
      (canAdvance && !help ? nextOpening('primary') : '') +
      actionButton(relayLoan() && !localPlayback ? 'relay-back' : secretTrial() && !localPlayback ? 'secret-back' : treasureTrial() && !localPlayback ? 'treasure-back' : frontierTrial() && !localPlayback ? 'frontier-back' : 'return',
        secretTrial() && !localPlayback ? '返回浅滩' : treasureTrial() && !localPlayback ? '返回宝舍' : completedSky ? skyNextLabel() : frontierTrial() && !localPlayback ? '返回后续试玩' : localPlayback ? '返回原局复盘' : trial?.kind === 'journey' ? '退出境界试玩' :
        schoolTrial() ? '退出流派试招' : formationTrial() ? '退出练习' : trial ? '离开试剑台' : frontierBattle() ? '返回秘境' : battle.practice ? '回洞府' : canAdvance ? '返回渡口' : '收阵返回',
        { kind: canAdvance || help ? 'quiet' : 'primary', arrow: !canAdvance && !help }) + '</div>');
  } else {
    const label = localPlayback?.turn ? '关键一息' : localPlayback || trial?.kind === 'replay' ? '原局回放' : tideCombat() ? '潮信 · 周天运转' :
      schoolTrial() ? '流派试招' : trial ? '试剑台' : practice ? '洞府推演' : '周天运转';
    side.innerHTML = '<div class="battle-heading"><div class="section-type">' + label +
      '</div><h2>' + arena.name + '</h2></div><div class="battle-controls" aria-label="斗法速度">' +
      (onCue && paused && playbackProgress(performance.now()) === 1 ?
        actionButton('replay-moment', '再看一次', { id:localPlayback.turn }) : actionButton('pause', paused ? '继续' : '暂停', { pressed: paused })) +
      [1,2,4].map(value => actionButton('speed', value + '×', { id:value,kind:'tag-button',pressed:speed===value })).join('') +
      (localPlayback ? actionButton('return', '返回原局复盘', { kind: 'quiet' }) : '') + '</div>' +
      '<p class="battle-intent">' + escapeText(intentCue || alert || (tideCombat() && encounter === 'tideBeacon' ? '守到第七息 · 至少余 30 血' : '') || (help && !battle.turn ? help.cue : battle.crop == null ? '依次运转周天格位' : '守至第八息末，或击倒石蟾')) + '</p>' +
      (rows.length ? feed(rows) : '<p class="verse">两息之间，阵中自有动静。</p>');
  }
  drawGauges(performance.now());
  dock.innerHTML = '<div class="dock-panel"><div class="dock-header"><h3>出手时序</h3><small>' +
    (ended ? '共 ' + Number(battle.turn) + ' 息' : '从第一格顺时针运转') +
    '</small></div>' + beatStrip(current, activeSlots, linkedSlots) + (ended ? '<details class="prep-intel"' + (logOpen ? ' open' : '') +
      '><summary>查看逐息记录与灵气</summary><div class="analysis-log"><div class="site-notice">己方余气 · ' +
      (battle.history || []).map(row=>Number(row.qi)).join(' / ') + '</div>' +
      feed(battle.events.filter(event=>event.type!=='hit'||event.target==='body'||event.effect==='gulp').slice().reverse()) + '</div>' +
      actionButton('copy-replay', '复制回放', { kind: 'tag-button' }) + '</details>' : '') + '</div>';
}

function draw() {
  root.dataset.view = view;
  root.removeAttribute('data-formation-exercise');
  root.toggleAttribute('data-formation-battle', ['battle','result'].includes(view) && Boolean(battle?.formationExercise) && !localPlayback);
  root.toggleAttribute('data-guided', Boolean(view === 'world' ? earlyWorldGuide() : ['prep', 'battle', 'result'].includes(view) && firstBattleGuide()));
  root.toggleAttribute('data-frontier', view === 'world' && (tab === 'rift' || tab === 'sect' || frontierTrial()));
  root.toggleAttribute('data-late', Boolean((view === 'prep' || view === 'battle' || view === 'result') && (LATE_ARENAS[encounter] || frontierBattle())));
  topbar();
  switch (view) {
    case 'title': drawTitle(); break;
    case 'world': drawWorld(); break;
    case 'tide': drawTide(); break;
    case 'party': partyUI.render(); break;
    case 'prep': drawPrep(); break;
    case 'battle':
    case 'result': drawBattle(); break;
  }
}

function openDialog(title, body, buttons) {
  modal.classList.remove('treasure-dialog', 'cache-dialog');
  modal.innerHTML = '<header class="dialog-header"><h2 id="dialog-title">' + title + '</h2>' +
    actionButton('close','关闭',{kind:'quiet'}) + '</header>' + body + '<div class="actions-row">' + buttons + '</div>';
  if (!modal.open) modal.showModal();
}

function openGuide() {
  if (view === 'battle' || guide.open) return;
  const count = loadout().board.length;
  const guarding = count >= 3;
  guide.innerHTML = `<header class="guide-title">
    <h2 id="battle-guide-title">斗法入门</h2>
    <button type="button" class="quiet" data-action="guide-close" autofocus>跳过入门</button>
  </header>
  <p class="guide-intro">一格是一息。走完眼前的${chars[count - 1]}格就是一周，再回第一格。</p>
  <section class="guide-lesson">
    <h3>${guarding ? '对照 · 竹哨与镜光' : '试手 · 出剑与吐纳'}</h3>
    <div class="guide-variants" role="group" aria-label="示例阵型">
      ${actionButton('guide-variant', guarding ? '第三格举镜' : '先出剑', { id: 'trial', kind: 'tag-button', pressed: true })}
      ${actionButton('guide-variant', guarding ? '第一格举镜' : '先吐纳', { id: 'early', kind: 'tag-button', pressed: false })}
    </div>
    <div class="guide-wheel short-guide" role="group" aria-label="示例周天盘">
      ${Array.from({length: guarding ? 3 : 2}, (_, index) => actionButton('guide-beat', '', { id: index })).join('')}
    </div>
    <div class="guide-step" aria-live="polite" aria-atomic="true"></div>
  </section>
  ${count >= 4 ? '<details><summary>缺气、符箓与随从</summary><p>起手 2 气，最多 4 气。缺气会跳过。符箓用完后回气。灵蜂和石傀在场时会自行攻击。</p></details>' : ''}
  ${count >= 6 ? '<details><summary>聚灵印与蓄势</summary><p>只有一枚印。刻空格回 2 气，刻法器格每次发动少耗 1 气，最低 1 气。双格法器刻任一格，只在结算时减一次。印留在所刻格位，换器或换预设时随新摆法生效。</p></details>' : ''}
  <div class="actions-row">${actionButton('guide-close', '返回游戏', { kind: 'primary' })}</div>`;
  guideBeat = guarding ? 2 : 0;
  chooseGuideExample('trial');
  guide.showModal();
  guide.scrollTop = 0;
}

function chooseGuideExample(variant) {
  const example = newOpening();
  const guarding = loadout().board.length >= 3;
  if (guarding) advanceOpening(example, 'lesson');
  example.board = presetsFor(example)[guarding ? variant === 'early' ? 'early' : 'guard' : variant === 'early' ? 'breathe' : 'trial'].board;
  const demo = startBattle(guarding ? 'guard' : 'lesson', example, true);
  guideExample = example.board.map(item => {
    const qiBefore = demo.you.qi;
    const hpBefore = demo.you.hp;
    const foeHpBefore = demo.foe.hp;
    const eventStart = demo.events.length;
    stepBattle(demo);
    return {
      item, qiBefore, qiAfter: demo.you.qi,
      blocked: demo.events.slice(eventStart).find(event => event.side === 'you' && event.type === 'block')?.amount,
      hpLost: hpBefore - demo.you.hp, foeHpLost: foeHpBefore - demo.foe.hp,
    };
  });
  guide.querySelectorAll('[data-action="guide-variant"]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.id === variant);
  });
  guide.querySelectorAll('[data-action="guide-beat"]').forEach((button, index) => {
    const id = guideExample[index].item;
    const name = ITEMS[id]?.name || '吐纳';
    button.innerHTML = `<b>${chars[index]}</b>${relicIcon(id)}<small>${name}</small>`;
    button.setAttribute('aria-label', '第' + chars[index] + '格，' + name);
  });
  showGuideBeat(guideBeat);
}

function showGuideBeat(index) {
  guideBeat = index;
  const { item, qiBefore, qiAfter, blocked, hpLost, foeHpLost } = guideExample[index];
  const change = item ? ITEMS[item].name + '耗 ' + ITEMS[item].cost + ' 气。' : '吐纳回 ' + (qiAfter - qiBefore) + ' 气。';
  const hit = blocked ? '镜光挡住了竹哨的 ' + blocked + ' 点伤害。' : hpLost ? '镜光已散，竹哨打掉 ' + hpLost + ' 点气血。' : '';
  guide.querySelectorAll('[data-action="guide-beat"]').forEach(button => {
    button.setAttribute('aria-pressed', Number(button.dataset.id) === index);
  });
  guide.querySelector('.guide-step').innerHTML = `<p class="guide-qi">灵气 <strong>${qiBefore} → ${qiAfter}</strong></p>
    <p>${change} ${foeHpLost ? '飞剑命中 ' + foeHpLost + ' 点。' : ''} ${hit}</p>`;
}

function dismissGuide() { guide.close(); }

guide.addEventListener('cancel', event => {
  event.preventDefault();
  dismissGuide();
});

function retreatDialog(id) {
  const cap = monthCap(campaign);
  if (!campaign.choice.essence || campaign.months >= cap) return;
  const span = id === 'next' ? (nextYear(campaign)-16)*12-campaign.months : Number(id);
  const months = Math.min(span,cap-campaign.months);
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
  if (secretTrial()) {
    openDialog('奇缘试玩','<p>浅滩的行程只留在这趟试玩里。</p>',
      actionButton('secret-restart','重走浅滩') + actionButton('secret-exit','退出奇缘试玩') +
      actionButton('close','收起',{kind:'primary'}));
    return;
  }
  if (view === 'party') {
    partyUI.setPaused(true);
    openDialog('结伴斗法', '<p>' + (partyTrial ? '这趟渡口练阵不写入年谱。' : '斗法进度会随年谱保存。') + '</p>',
      actionButton('party-exit','返回') + actionButton('close','收起',{kind:'primary'}));
    return;
  }
  if (growthWalk && !trial && view !== 'battle') {
    openDialog('雁回游历', '<p>借用临时器囊与心得。结束游历就回到原处。</p>',
      actionButton('growth-exit', '结束游历', { kind:'primary' }) + actionButton('close', '继续游历'));
    return;
  }
  if (tideTrial() || borrowedTide || view === 'tide') {
    openDialog('潮信', '<p>借阵随时可换位。正式潮信可以中途回行程，回来接着走。</p>',
      actionButton('tide-exit',tideTrial() ? '退出快试' : '回原行程') +
      (!tideTrial() ? actionButton('export-save','导出年谱',{disabled:!saved}) : '') +
      actionButton('close','收起',{kind:'primary'}));
    return;
  }
  if (trial || growthWalk) {
    const journey = trial?.kind === 'journey';
    openDialog(formationTrial() ? '手把手布阵' : frontierTrial() ? '后续试玩' : journey ? '境界试玩' : growthWalk && !trial ? '雁回游历' : trial.kind === 'replay' ? '回放' : '试剑台',
      formationTrial() ? '<p>这趟练习使用临时器囊，退出即可回到原处。</p>' : '<p>开阵后自动斗法。可暂停、加速，或退出回到原处。</p>',
      (trial ? actionButton('return', formationTrial() ? '退出练习' : frontierTrial() ? '退出后续试玩' : journey ? '退出境界试玩' : '离开试剑台') : '') +
      actionButton('close', '收起', { kind: 'primary' }));
    return;
  }
  openDialog('存档与帮助',
    '<p>法器选中后点周天盘放置；点一件已上盘的法器，再点另一格换位。支持桌面拖放。</p>' +
    '<p>斗法全自动。用空格暂停或继续，或点 1×、2×、4× 改变速度。</p>' +
    '<p>' + (canStore ? '进度会保存在当前浏览器。换设备可以导出和载入年谱。' : '浏览器限制本机存储，建议导出年谱留存。') + '</p>' +
    '<input id="save-import" type="file" accept=".json,application/json" hidden>',
    (view === 'battle' ? '' : actionButton('formation-trial', '手把手布阵') + actionButton('guide', icon('book') + '斗法入门')) +
    (['world','prep','result'].includes(view) && campaign.progression ?
      actionButton('toggle-guidance', guidance() ? '收起引路，沿用自由布阵' : '开启渡口引路') : '') +
    actionButton('export-save', '导出年谱', { disabled: !saved }) + actionButton('import-save', '载入年谱') +
    (view === 'battle' ? '' : actionButton('paste-replay', '粘贴回放')) +
    actionButton('new-prompt', '重开一生') + actionButton('close', '收起', { kind:'primary' }));
}

function newDialog() {
  if (!saved && view === 'title') return beginNew();
  openDialog('重开一生', '<p>回到十六岁江上捞箱。当前年谱将由新的进度覆盖。</p>',
    actionButton('new', '从十六岁开始', { kind:'primary' }) + actionButton('close', '保留这一生'));
}

function beginNew() {
  campaign = newCampaign(lifeSeed());
  borrowedTide = null;
  tideManual = false;
  campaign.guidance = true;
  campaign.guideAuto = true;
  campaign.formationLessons = {};
  sectPreview = null;
  battle = null;
  encounter = 'lesson';
  resultReward = '';
  growthFrom = null;
  speed = 1;
  paused = false;
  retryFrom = null;
  reviewSlot = null;
  localPlayback = null;
  sdk()?.lifecycle?.gameplayStart?.();
  show('world','story');
  scrollTop();
}

function resumeGame(data = saved) {
  if (!data) return;
  campaign = data.campaign;
  borrowedTide = null;
  tideManual = false;
  sectPreview = null;
  encounter = (Object.hasOwn(ARENAS, data.encounter) || data.encounter === 'guard') && !Object.hasOwn(TRIALS, data.encounter) ? data.encounter : 'lesson';
  practice = Boolean(data.practice);
  battle = data.battle?.id === encounter ? data.battle : null;
  retryFrom = data.retryFrom?.id === encounter ? data.retryFrom : null;
  reviewSlot = null;
  localPlayback = null;
  resultReward = data.resultReward || '';
  skyDraft = {};
  skyRoutesOpen = false;
  speed = 1;
  if (battle) setBeatScore(true);
  if (battle) {
    paused = data.view === 'battle';
    sound.setPaused(paused);
    pauseLeft = 450;
    pauseAt = performance.now();
    beatAt = pauseAt - 1500;
  }
  sdk()?.lifecycle?.gameplayStart?.();
  if (data.view === 'party' && partyAvailable(campaign)) {
    view = 'world';
    tab = worldTabs.includes(data.tab) ? data.tab : 'story';
    enterParty(false);
    return;
  }
  const activeTide = campaign.tide?.run;
  if (activeTide && (data.view === 'tide' ||
      tideCombat() && (battle?.tideAlly === activeTide.ally || data.view === 'prep' && tideArena(activeTide) === encounter))) {
    borrowedTide = tideCombat() && activeTide.ally ? tideFormation(battle ? {...activeTide,board:battle.you.board} : activeTide,campaign.months,encounter) : null;
    show(data.view === 'tide' ? 'tide' : battle ? battle.phase === 'playing' ? 'battle' : 'result' : 'prep', 'story');
    scrollTop();
    return;
  }
  if (tideCombat()) battle = null;
  const next = data.view === 'prep' && canBattle(campaign,encounter,practice) ? 'prep' :
    battle ? (battle.phase === 'playing' ? 'battle' : 'result') : 'world';
  show(next, worldTabs.includes(data.tab) ? data.tab : 'story');
  scrollTop();
  if (next === 'prep') focusFormationStep();
}

function partyEntry() {
  if (growthWalk || trial || !partyAvailable(campaign)) return '';
  const ledger = campaign.party;
  const established = Boolean(ledger?.wins?.ferry);
  const echo = age(campaign) >= 56 || campaign.journey;
  const text = echo ? '舟契留影，渡口的旧友还在灯下候你。' : established ? '旧舟待渡，换道友，续探照影关。' :
    campaign.done.toad ? '阿芦听说你守住了药苗，邀你一起过滩。' : '阿芦横篙候你。两人并肩，试一次过渡。';
  return '<div class="party-entry"><div><b>雁回舟契</b><small>' + text + '</small></div>' +
    actionButton('party-campaign',ledger?.active ? '续战' : '结伴斗法',{kind:'tag-button'}) + '</div>';
}

function enterParty(independent, url = null, learn = false) {
  if (!independent && (!partyAvailable(campaign) || growthWalk || trial)) return;
  if (view === 'battle' || view === 'party') return;
  partyReturn = { view,tab };
  partyTrial = independent;
  partyLearn = learn;
  view = 'party';
  root.dataset.view = view;
  root.removeAttribute('data-frontier');
  root.removeAttribute('data-late');
  root.removeAttribute('data-guided');
  partyUI.enter(independent ? null : campaign,independent ? null : restoreParty(campaign),url,learn);
  topbar();
  store();
  scrollTop();
}

function leaveParty() {
  if (modal.open) modal.close();
  const back = partyReturn ?? { view:'title',tab:'story' };
  const fromTrial = partyTrial;
  const fromLearn = partyLearn;
  partyTrial = false;
  partyLearn = false;
  partyReturn = null;
  if (fromTrial) {
    view = back.view;
    tab = back.tab;
    draw();
  } else show(back.view,back.tab);
  scrollTop();
  focusAction(fromLearn ? 'party-learn' : fromTrial ? 'party-trial' : 'party-campaign');
}

function scrollTop() {
  if (window.scrollY > 0) window.scrollTo({ top:0, behavior: 'instant' });
}

function focusAction(action, id) {
  const target = root.querySelector('[data-action="' + action + '"]' + (id == null ? '' : '[data-id="' + id + '"]'));
  target?.focus({ preventScroll: true });
  return target;
}

function enterFormationTrial() {
  if (view === 'battle' || view === 'party' || trial || growthWalk) return;
  if (modal.open) modal.close();
  if (localPlayback) restorePlayback();
  trial = { kind:'formation', loadout:newOpening(),
    returnTo:{ view, tab, encounter, battle, practice, resultReward, speed, paused, selected, itemDetail, intelOpen, logOpen,
      growthFrom, retryFrom, reviewSlot, relicFilter, selectingSky, selectingSpirit, warning } };
  trial.loadout.formationLessons = {};
  speed = 1;
  paused = false;
  openPrep('lesson', false);
}

function enterTrial(kind, id) {
  if (view === 'battle') return;
  if (localPlayback) restorePlayback();
  if (!trial) {
    trial = { returnTo: { view, encounter, battle, practice, resultReward, speed, paused, selected, itemDetail, intelOpen, logOpen, growthFrom, retryFrom, reviewSlot, relicFilter } };
  }
  if (trial.kind !== kind) {
    trial.kind = kind;
    trial.loadout = kind === 'opening' ? (trial.opening ??= newOpening()) : (trial.advanced ??= newTrial());
  }
  speed = 1;
  openPrep(id || (kind === 'opening' ? trial.loadout.done.lesson ? 'guard' : 'lesson' : 'reedscreen'), kind !== 'opening');
  focusAction('start');
}

function enterJourneyTrial(rank) {
  if (view === 'battle' || !['gold', 'nascent'].includes(rank)) return;
  modal.close();
  if (localPlayback) restorePlayback();
  if (!trial) {
    trial = { returnTo: { view, encounter, battle, practice, resultReward, speed, paused, selected, itemDetail, intelOpen, logOpen, growthFrom, retryFrom, reviewSlot, relicFilter } };
  }
  trial.kind = 'journey';
  trial.loadout = newJourneyTrial(rank, rank === 'gold' ? 'talisman' : 'thunder');
  speed = 1;
  openPrep(rank === 'gold' ? 'pass' : 'lantern', true);
}

function enterSchoolTrial(id = 'schoolMoss') {
  const elements = Object.hasOwn(ELEMENT_DUELS, id);
  if (view === 'battle' || !(elements || Object.hasOwn(SCHOOL_DUELS, id))) return;
  if (localPlayback) restorePlayback();
  if (!schoolTrial()) {
    trial = { kind:'schools', formations: {},
      returnTo: { view, tab, encounter, battle, practice, resultReward, speed, paused, selected,
        itemDetail, intelOpen, logOpen, growthFrom, retryFrom, reviewSlot, relicFilter } };
    speed = 1;
  }
  const key = elements ? id : 'original';
  if (!trial.formations[key]) {
    const formation = newSchoolTrial();
    if (elements) {
      const preset = ELEMENT_PRESETS[id === 'schoolEmber' ? 'ember' : 'frost'];
      formation.board = preset.board.slice();
      formation.path = preset.path;
      formation.growth.study.poison.branch = null;
    }
    trial.formations[key] = formation;
  }
  trial.loadout = trial.formations[key];
  modal.close();
  openPrep(id, true);
}

function openPrep(id, usePractice, comparison = null, slot = null) {
  const access = relayLoan() ? id === 'shoalRelay' : schoolTrial() ? Object.hasOwn(SCHOOL_DUELS, id) || Object.hasOwn(ELEMENT_DUELS, id) : (treasureTrial() || secretTrial()) ? id === 'treasureDuel' : frontierTrial() ? ['tideGate', 'lastFerry'].includes(id) || canBattle(loadout(), id, usePractice) :
    formationTrial() ? canBattle(loadout(), id, usePractice) : openingTrial() ? isOpening(id) : trial?.kind === 'journey' ? ['pass', 'lantern'].includes(id) :
    trial ? Object.hasOwn(TRIALS, id) : canBattle(campaign, id, usePractice);
  if (!access) return;
  battle = null;
  retryFrom = comparison;
  reviewSlot = slot;
  encounter = id;
  practice = usePractice;
  warning = '';
  const current = loadout();
  const lesson = formationLessons[id];
  if (!usePractice && lesson?.board.length === current.board.length && (formationTrial() || guidance()) &&
      current.formationLessons && !current.formationLessons[id] && !current.done[id]) {
    current.formationLessons[id] = 'active';
    if (id !== 'toad') current.board = lesson.board.slice();
  }
  const help = firstBattleGuide();
  if (!formationExercise() && !formationExercise('recommended') && help && campaign.guideAuto &&
      ['toad','kiln','crane','rival'].includes(id) && !campaign.done[id] && !campaign.battleCount[id]) {
    campaign.board = help.board;
  }
  selected = null;
  selectingSpirit = false;
  selectingSky = null;
  itemDetail = null;
  relicFilter = '';
  logOpen = false;
  intelOpen = tacticalArena() || Boolean(skyBattle()) && matchMedia('(min-width: 761px)').matches || trial?.kind === 'advanced' || id === 'crane' || id === 'rival' ||
    ((Object.hasOwn(LATE_ARENAS, id) || Object.hasOwn(RIFT_ARENAS, id)) && matchMedia('(min-width: 761px)').matches);
  show('prep');
  scrollTop();
  if (formationExercise()) focusFormationStep();
  else if (slot !== null) {
    focusAction('slot', slot);
    document.activeElement?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }
}

function launchBattle() {
  if (view !== 'prep' || (tideCombat() ? !borrowedTide || tideArena(tideRun()) !== encounter :
    !trial && !canBattle(campaign,encounter,practice))) return;
  const exercise = formationStep();
  if (exercise && exercise.action !== 'start') { formationWarning(exercise.text); return; }
  const formation = loadout();
  const error = boardError(formation.board,formation);
  if (error) { announce(error); return; }
  battle = startBattle(encounter,formation,practice);
  if (exercise || formationExercise('recommended') || formationTrial()) battle.formationExercise = true;
  if (retryFrom?.id === encounter) battle.comparison = retryFrom;
  retryFrom = null;
  reviewSlot = null;
  beginPlayback();
}

function beginPlayback(fromCurrent = false) {
  paused = false;
  sound.silence();
  hiddenAt = document.hidden ? performance.now() : null;
  sound.setPaused(document.hidden);
  clearTimeout(toastTimer);
  toast.hidden = true;
  beatAt = performance.now();
  setBeatScore();
  nextBeat = fromCurrent ? Infinity : beatAt + 360;
  logOpen = false;
  show('battle');
  scrollTop();
}

function finishBattle() {
  const before = campaign.board.length;
  const unsettled = !battle.settled;
  resultReward = localPlayback ? '' : tideCombat() ?
    settleTide(tideTrial() ? null : campaign,tideLedger(),battle) :
    trial && !frontierTrial() ? '' : settleBattle(loadout(),battle);
  if (!trial && !growthWalk && !localPlayback && unsettled && battle.settled) tideBattle(campaign,battle);
  tideManual = false;
  if (!localPlayback && tideCombat() && battle.phase === 'win') sound.tideVictory();
  if (!localPlayback && secretTrial() && encounter === 'treasureDuel') trial.sparred = true;
  if (!localPlayback && relayContact(battle)) sound.keepsake();
  if (!localPlayback && battle.formationExercise && encounter === 'toad' && battle.phase === 'win') loadout().formationLessons.toad = 'done';
  if (campaign.board.length !== before) growthFrom = before;
  sound.note(battle.phase === 'win' ? 660 : 124);
  resultAt = performance.now();
  show('result');
}

function setBeatScore(alreadyPlayed = false) {
  beatEvents = battle.turn ? battle.events.filter(event => event.turn === battle.turn) : [];
  beatScore = scoreBeat(beatEvents, battle.rules >= 10);
  soundCursor = alreadyPlayed ? beatScore.cues.length : 0;
  reviewFrame = null;
}

const heavyBeat = () => beatEvents.some(event => event.type === 'crop' || event.precise || event.type === 'hit' &&
  (event.defeated || event.amount >= 38 || event.effect === 'hammer' || event.effect === 'quake'));

function playbackProgress(now) {
  const elapsed = ((paused ? pauseAt : hiddenAt ?? now) - beatAt) / effectDuration();
  const tail = battle?.turn && !reducedMotion.matches && heavyBeat() ? .075 : 0;
  if (elapsed >= 1 + tail) return 1;
  return Math.min(.999, Math.max(0, elapsed));
}

function drawGauges(now) {
  if (view !== 'battle') return;
  const progress = playbackProgress(now);
  for (const bar of stage.querySelectorAll('.gauge[data-party]')) {
    const side = bar.dataset.party;
    const team = battle[side];
    const previous = battle.history?.at(-1)?.[side === 'foe' ? 'enemyHpBefore' : 'hpBefore'] ?? team.hp;
    const { hp, trail } = healthAt(beatScore, side, previous, team.hp, progress);
    bar.style.setProperty('--hp-now', (hp / team.maxHp * 100) + '%');
    bar.style.setProperty('--hp-trail', ((reducedMotion.matches ? hp : trail) / team.maxHp * 100) + '%');
    const lamp = bar.closest('[data-lamp]');
    if (lamp) lamp.dataset.lamp = hp < 30 ? 'low' : 'lit';
    const life = stage.querySelector('[data-life="' + side + '"]');
    const value = hp + '/' + team.maxHp;
    if (life.textContent !== value) life.textContent = value;
  }
  const snapshot = battle.history?.at(-1);
  if (snapshot?.before) {
    for (const name of ['you', 'foe']) {
      const element = stage.querySelector('[data-combat-status="' + name + '"]');
      if (!element) continue;
      const after = snapshot.after[name];
      const before = snapshot.before[name];
      let poison = before.poison;
      let burn = before.burn;
      let frost = before.frost;
      const incoming = beatScore.strikes.filter(strike => strike.hits[0]?.side !== name && strike.hits[0]?.wardAfter);
      const latest = incoming.findLast(strike => progress >= strike.at);
      const ward = progress < .12 ? before : latest?.hits[0].wardAfter ?? incoming[0]?.hits[0].wardBefore ?? after;
      for (const strike of beatScore.strikes) {
        if (progress < strike.at) break;
        const status = strike.milestone ?? strike.event;
        if (status && Object.hasOwn(status, 'poison') &&
            (status.type === 'cleanse' ? strike.side === name : strike.side !== name)) poison = status.poison;
        for (const event of [status, ...(strike.elements ?? [])]) {
          if (!event?.status || (event.type === 'frostThaw' ? event.side !== name : event.side === name)) continue;
          ({ poison, burn, frost } = event.status);
        }
      }
      const label = statusText({ ...ward, poison, burn, frost }, battle.turn - Number(progress < .12));
      if (element.innerHTML !== label) element.innerHTML = label;
    }
  }
  const crops = stage.querySelector('.crop-status[data-crop]');
  if (crops) {
    const crop = beatScore.strikes.find(strike => strike.event?.type === 'crop');
    const lost = crop && progress >= crop.at;
    const label = (Number(crops.dataset.crop) + Number(Boolean(crop && !lost))) + '/2';
    const value = crops.querySelector('strong');
    if (value.textContent !== label) value.textContent = label;
    if (crops.dataset.lost !== String(Boolean(lost))) crops.dataset.lost = String(Boolean(lost));
  }
  for (const row of side.querySelectorAll('[data-reveal-at][hidden]')) {
    if (progress >= Number(row.dataset.revealAt)) row.hidden = false;
  }
  const cue = stage.querySelector('[data-contact]');
  if (cue) {
    const appeared = beatScore.strikes.filter(strike => progress >= strike.at);
    const assist = appeared.at(-1)?.assist;
    const last = beatScore.strikes.at(-1)?.at ?? CONTACT;
    const text = assist && progress < .86 ? assist.text :
      progress >= last ? cue.dataset.contact : cue.dataset.anticipation;
    if (cue.textContent !== text) cue.textContent = text;
  }
}

function tick(now) {
  renderedFrames++;
  if (view === 'party') partyUI.tick(now);
  if (view === 'battle' && !paused && hiddenAt === null) {
    const progress = playbackProgress(now);
    const pending = [];
    while (beatScore.cues[soundCursor]?.at <= progress) {
      const cue = beatScore.cues[soundCursor++];
      if ((progress - cue.at) * effectDuration() <= 95) pending.push(cue);
    }
    if (speed > 1) {
      // Prioritize the last contact if several cues land between rendered frames.
      const cue = pending.findLast(row => row.kind === 'contact') ?? pending.at(-1);
      if (cue) sound.cue(cue, speed);
    } else {
      for (const cue of pending) sound.cue(cue, speed);
    }
    if (localPlayback?.turn === battle.turn && progress >= 1) {
      reviewFrame = Math.min(.94, (beatScore.strikes.at(-1)?.at ?? CONTACT) + .085);
      setPaused(true);
      focusAction('replay-moment', localPlayback.turn);
    } else if (battle.phase !== 'playing') {
      if (progress >= 1) finishBattle();
    } else if (now >= nextBeat) {
      stepBattle(battle);
      beatAt = now;
      nextBeat = now + beatLength();
      setBeatScore();
      const focused = document.activeElement?.dataset.action;
      const focusId = document.activeElement?.dataset.id;
      drawBattle();
      if (focused === 'speed' || focused === 'pause') focusAction(focused, focusId);
      if (battle.phase === 'playing') store();
    }
  }
  if (view === 'battle') drawGauges(now);
  requestAnimationFrame(tick);
}

function setSpeed(value) {
  if (view !== 'battle' || ![1,2,4].includes(value)) return;
  const now = hiddenAt ?? performance.now();
  if (paused) pauseLeft *= speed / value;
  else nextBeat = now + Math.max(0,nextBeat - now) * speed / value;
  const frameAt = paused ? pauseAt : now;
  const progress = (frameAt - beatAt) / effectDuration();
  if (speed !== value) sound.silence();
  speed = value;
  beatAt = frameAt - progress * effectDuration();
  drawBattle();
  focusAction('speed',speed);
}

function setPaused(value) {
  if (view !== 'battle' || paused === value) return;
  const now = hiddenAt ?? performance.now();
  if (value) {
    pauseLeft = Math.max(0,nextBeat - now);
    pauseAt = now;
  } else {
    nextBeat = now + pauseLeft;
    beatAt += now - pauseAt;
    reviewFrame = null;
  }
  paused = value;
  sound.setPaused(value || hiddenAt !== null);
  drawBattle();
  focusAction('pause');
}

document.addEventListener('visibilitychange', () => {
  const now = performance.now();
  if (document.hidden) {
    hiddenAt = now;
    sound.setPaused(true);
  } else {
    if (hiddenAt !== null && view === 'battle' && !paused) {
      beatAt += now - hiddenAt;
      nextBeat += now - hiddenAt;
    }
    hiddenAt = null;
    sound.setPaused(view === 'battle' && paused);
  }
});

function moveRelic(source, target) {
  if (view !== 'prep') return;
  if (formationExercise('recommended')) { formationWarning('点「自己换阵」即可自由摆放。'); return; }
  reviewSlot = null;
  const formation = loadout();
  const movingHive = encounter === 'toad' && typeof source === 'number' && formation.board[source] === 'hive';
  const exercise = formationStep(movingHive ? source : selected);
  if (exercise) {
    const error = checkFormationMove(exercise, source, target, formation.board);
    if (error) { formationWarning(error); return; }
  }
  const result = arrange(formation,source,target);
  if (result.error) {
    if (exercise) { formationWarning(result.error); return; }
    warning = result.error;
    drawPrep();
    announce(result.error);
    return;
  }
  if (!exercise && !sameBoard(formation.board, result.board)) formation.guideAuto = false;
  formation.board = result.board;
  selected = null;
  warning = '';
  sound.note(414);
  drawPrep();
  store();
  if (exercise) focusFormationStep();
}

function selectRelic(id) {
  if (view !== 'prep') return;
  if (formationExercise('recommended')) { formationWarning('点「自己换阵」即可自由摆放。'); return; }
  reviewSlot = null;
  if (!loadout().inventory[id]) return;
  const exercise = formationStep();
  if (exercise) {
    if (exercise.action === 'start' || id !== exercise.item) { formationWarning(exercise.text); return; }
    if (selected !== id) {
      selected = id;
      drawPrep();
      focusFormationStep();
    }
    return;
  }
  const wasSelected = selected === id;
  selected = wasSelected ? null : id;
  itemDetail = id;
  selectingSpirit = false;
  selectingSky = null;
  warning = '';
  drawPrep();
  focusAction('relic',id);
  if (!wasSelected && matchMedia('(max-width: 760px) and (pointer: coarse)').matches) {
    const wheel = side.querySelector('.wheel');
    wheel?.scrollIntoView({block:'center',behavior:'instant'});
    side.querySelector('.slot')?.focus({preventScroll:true});
  }
}

function selectSlot(index) {
  if (view !== 'prep') return;
  if (formationExercise('recommended')) { formationWarning('点「自己换阵」即可自由摆放。'); return; }
  const exercise = formationStep();
  if (exercise) {
    const id = loadout().board[index];
    if (encounter === 'toad' && id === 'hive' && exercise.action !== 'formation-clear' && selected !== 'drum') {
      selected = selected === index ? null : index;
      drawPrep();
      focusFormationStep();
    } else if (selected !== null) moveRelic(selected, index);
    else formationWarning(exercise.text);
    return;
  }
  if (selectingSky) {
    const current = loadout();
    tuneJourney(current, selectingSky, { ...current.journey[selectingSky], slot:index });
    selectingSky = null;
    drawPrep();
    store();
    focusAction('slot', index);
    return;
  }
  reviewSlot = null;
  if (selectingSpirit) {
    if (!attune(loadout(), index)) return;
    loadout().guideAuto = false;
    selectingSpirit = false;
    warning = '';
    sound.note(580);
    drawPrep();
    store();
    focusAction('slot', index);
    return;
  }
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
  reviewSlot = null;
  if (trial?.kind === 'advanced' && Object.hasOwn(TRIAL_PRESETS, id)) {
    trial.loadout.path = id;
    trial.loadout.tactic = 'guard';
    itemDetail = null;
  }
  const formation = loadout();
  const realmTrial = trial?.kind === 'journey' || frontierTrial();
  if (['joinedCrossing', 'vowWatch'].includes(encounter) && (realmTrial || id.startsWith('late-')) && id !== 'clear') {
    if (!applySkyPreset(formation, encounter, id.replace(/^late-/, ''), realmTrial)) return;
    drawPrep();
    store();
    focusAction('preset', id);
    return;
  }
  if (id !== 'clear' && (realmTrial || id.startsWith('late-')) &&
    !applyJourneyPreset(formation, id.replace(/^late-/, ''), realmTrial)) return;
  const preset = (realmTrial ? journeyPresets(formation) : schoolTrial() ? schoolPresets() :
    trial?.kind === 'advanced' ? TRIAL_PRESETS : presetsFor(formation, encounter))[id];
  const board = id === 'clear' ? Array(formation.board.length).fill(null) : preset?.board;
  if (!board || boardError(board,formation)) return;
  if (!sameBoard(formation.board, board)) formation.guideAuto = false;
  formation.board = board.slice();
  if (schoolTrial() && preset) {
    formation.path = preset.path ?? id;
    formation.growth.study.poison.branch = preset.branch ?? null;
  }
  selected = null;
  warning = '';
  selectingSky = null;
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

async function copyReplay() {
  const { id, tideAlly, tideJoined, rules, limit, guardHp, ward, swarmSize, path, mastery, response, stoneLife, swordEdge, tactic, growth, progression, realm, foeStartQi, terrain, risk, lineage, sky, playerStartQi, treasure } = battle;
  const initial = team => ({ maxHp: team.maxHp, board: team.board, spiritSlot: team.spiritSlot });
  const text = JSON.stringify({ format: 'shanzhong-replay-v1', battle: {
    id, tideAlly, tideJoined, rules, limit, guardHp, ward, swarmSize, path, mastery, response, stoneLife, swordEdge, tactic, growth, progression, realm, foeStartQi, terrain, risk, lineage,
    sky: sky ? restoreSkyBattle(sky, id) : undefined, playerStartQi, treasure,
    you: initial(battle.you), foe: initial(battle.foe),
  } });
  try {
    await navigator.clipboard.writeText(text);
    announce('回放已复制。可在存档与帮助中粘贴播放。');
  } catch {
    openDialog('复制回放', '<textarea id="replay-text" aria-label="回放文本" rows="5" readonly>' + escapeText(text) + '</textarea>',
      actionButton('close', '关闭', { kind: 'primary' }));
    $('#replay-text').select();
  }
}

function playCopiedReplay() {
  try {
    const data = JSON.parse($('#replay-text').value);
    if (data?.format !== 'shanzhong-replay-v1' || !validReplay(data.battle) || Object.hasOwn(TIDE_ARENAS,data.battle.id) && !Object.hasOwn(TIDE_COMPANIONS,data.battle.tideAlly)) throw new Error('Invalid replay');
    const record = data.battle;
    const number = (value, max, fallback = 0) => Number.isFinite(value) ? Math.max(0, Math.min(max, Math.trunc(value))) : fallback;
    const loadout = newCampaign();
    loadout.progression = record.progression ?? record.rules >= 3;
    loadout.board = record.you.board;
    if (localPlayback) restorePlayback();
    const returnTo = { view, encounter, battle, practice, resultReward, speed, paused, selected, itemDetail, intelOpen, logOpen, growthFrom, retryFrom, reviewSlot, relicFilter };
    trial = { returnTo, loadout, kind: 'replay' };
    encounter = record.id;
    practice = true;
    speed = 1;
    battle = replayBattle({
      id: encounter, tideAlly:tideCombat() && Object.hasOwn(TIDE_COMPANIONS,record.tideAlly) ? record.tideAlly : undefined, tideJoined:record.tideJoined === true, rules: number(record.rules, CURRENT_BATTLE_RULES), limit: number(record.limit, 32) || arenaFor(encounter, loadout).max,
      guardHp: number(record.guardHp, 100) || undefined, ward: Boolean(record.ward),
      swarmSize: Math.max(2, number(record.swarmSize, 3)), path: Object.hasOwn(PATHS, record.path) ? record.path : 'sword',
      mastery: number(record.mastery, 1000), response: record.response === 'recall' ? 'recall' : null,
      stoneLife: number(record.stoneLife, 10), swordEdge: number(record.swordEdge, 6), tactic: record.tactic === 'flank' ? 'flank' : 'guard',
      growth: record.rules >= 5 ? restoreBattleGrowth(record.growth, record.path) : null,
      realm: record.rules >= 6 ? restoreBattleRealm(record.realm, record.you.board) : null,
      lineage: record.rules >= 7 ? restoreLineage(record.lineage) : null,
      terrain: record.rules >= 7 && RIFT_ARENAS[encounter]?.style === record.terrain ? record.terrain : null,
      risk: number(record.risk, 8),
      foeStartQi: record.rules >= 6 ? number(record.foeStartQi, 4, 2) : 2,
      progression: loadout.progression,
      treasure: record.rules >= 9 ? restoreBattleTreasure(record.treasure) : null,
      sky: record.rules >= 8 ? restoreSkyBattle(record.sky, record.id) : null,
      playerStartQi: record.rules >= 10 && (tacticalArena() || tideCombat()) || record.rules >= 8 && record.sky?.aid === 'breath' ? 4 : 2,
      you: { ...record.you, spiritSlot: Number.isInteger(record.you.spiritSlot) ? record.you.spiritSlot : null },
      foe: record.foe,
    });
    modal.close();
    beginPlayback();
  } catch {
    const error = $('#replay-error');
    if (error) error.hidden = false;
  }
}

function resolveChoice(id) {
  const [event,selection] = id.split('.');
  const before = campaign.board.length;
  const error = makeChoice(campaign,event,selection);
  if (error) { announce(error); return; }
  if (before !== campaign.board.length) { growthFrom = before; announce(growthText(campaign.board.length)); }
  show('world', event === 'essence' && !guidance() ? 'routes' : 'story');
  if (guidance()) scrollTop();
}

function finishFoundation() {
  const before = campaign.board.length;
  if (!breakthrough(campaign)) return;
  if (before !== campaign.board.length) growthFrom = before;
  sound.note(725);
  announce((growthText(campaign.board.length) || '筑基初期 · 多带一件常驻法器') + '，可见风护蜂。');
  show('world','story');
  scrollTop();
}

function retry() {
  const repeatPractice = practice || (!earlyBattle() && battle.phase === 'win') || Boolean(frontierBattle() && !canBattle(loadout(), encounter));
  const slot = battle.phase !== 'win' ? battleReview(battle, loadout()).slot : null;
  if (battle.formationExercise && formationExercise()) loadout().formationLessons[encounter] = 'skipped';
  openPrep(encounter, repeatPractice, { ...battleSummary(battle), board:battle.you.board.slice() }, slot >= 0 ? slot : null);
}

function retryOne() {
  const remedy = oneSlotRemedy(loadout(),encounter);
  retry();
  if (!remedy || view !== 'prep') {
    announce('已保留原阵。可以手改一格，或另选推荐阵。');
    return;
  }
  const { slot,item,turn,cost } = remedy;
  openDialog('只改一格', '<p>保留其余格位。第' + (slot + 1) + '格试' + (item ? ITEMS[item].name : '留空') +
    '，' + beatName(turn) + (item ? '耗 ' + cost + ' 气。' : '吐纳回气。') + '开阵后可对照两局的实际结算。</p>',
    actionButton('retry-apply','试放这一格',{id:slot + '.' + (item ?? 'none'),kind:'primary'}) + actionButton('close','自己换'));
}

function enterRelay() {
  if (!keepsakeIds(loadout()).includes('snailLamp') || relayLoan()) return;
  const loan = newRelayLoan(loadout());
  if (secretTrial()) {
    trial.shoreLoadout = trial.loadout;
    trial.loadout = loan;
  } else if (!trial) {
    trial = {kind:'relay',loadout:loan,returnTo:{view,tab,encounter,battle,practice,resultReward,speed,
      paused,selected,itemDetail,intelOpen,logOpen,growthFrom,retryFrom,reviewSlot,relicFilter}};
  } else return;
  openPrep('shoalRelay',true);
}

function startLocalPlayback(turn = null) {
  if (!localPlayback) localPlayback = { source: battle, reward: resultReward, speed, practice, logOpen, turn };
  battle = replayBattle(localPlayback.source);
  delete battle.comparison;
  practice = true;
  if (turn) {
    speed = 1;
    while (battle.turn < turn && battle.phase === 'playing') stepBattle(battle);
  }
  beginPlayback(Boolean(turn));
}

function restorePlayback() {
  if (!localPlayback) return;
  ({ source: battle, reward: resultReward, speed, practice, logOpen } = localPlayback);
  localPlayback = null;
  paused = false;
  sound.setPaused(false);
}

function goBack() {
  if (localPlayback) {
    restorePlayback();
    show('result');
    scrollTop();
    focusAction('replay-moment');
    return;
  }
  if ((borrowedTide || view === 'tide') && !trial) { leaveTide(); return; }
  if (trial) {
      if (modal.open) modal.close();
    if (frontierTrial()) {
      skyDraft = trial.returnTo.skyDraft;
      skyRoutesOpen = trial.returnTo.skyRoutesOpen;
    }
    const wasFormation = formationTrial();
    const entryAction = tideTrial() ? 'tide-trial' : wasFormation ? 'formation-trial' : schoolTrial() ? 'school-trial' : treasureTrial() ? 'treasure-trial' : secretTrial() ? 'secret-trial' : frontierTrial() ? 'frontier-trial' : trial.kind === 'journey' ? 'journey-trial' : 'trial';
    ({ view, encounter, battle, practice, resultReward, speed, paused, selected, itemDetail, intelOpen, logOpen, growthFrom, retryFrom, reviewSlot, relicFilter } = trial.returnTo);
    tab = trial.returnTo.tab ?? tab;
    if (wasFormation) ({ selectingSky, selectingSpirit, warning } = trial.returnTo);
    else warning = '';
    trial = null;
    sound.setPaused(paused);
    sound.silence();
    draw();
    scrollTop();
    if (wasFormation && view === 'prep' && focusFormationStep()) return;
    const entry = root.querySelector('[data-action="' + entryAction + '"]') ??
      (wasFormation ? $('.header-actions [data-action="menu"]') : $('#world-trial'));
    entry?.focus({ preventScroll: true });
    return;
  }
  const wasPractice = practice;
  battle = null;
  retryFrom = null;
  reviewSlot = null;
  paused = false;
  sound.setPaused(false);
  show('world', encounter === 'treasureDuel' ? 'treasure' : skyBattle() ? 'story' : frontierBattle() ? 'rift' : wasPractice || tacticalArena() ? 'home' : 'story');
  scrollTop();
}

function skyNextLabel() {
  const current = loadout();
  if (ascentRoad()) return '前往上清苇洲';
  if (TRIBULATIONS.includes(encounter)) return current.sky.leg === TRIBULATIONS.length ? '前往天门' : '查看下一劫';
  if (encounter === 'vowWatch') return '前往渡劫台';
  return '返回续修行程';
}

function openSkyPrep(id) {
  const current = loadout();
  if (!canBattle(current, id)) return;
  if (frontierTrial() && !current.seen[id]) applySkyPreset(current, id, current.path, true);
  openPrep(id, false);
}

function openSkyEnding(id) {
  const memory = worldLoadout().sky?.lineages[id];
  const road = ASCENT_ROADS[id];
  if (!memory || !road) return;
  const old = memory.heritage === 'seed' ?
    '袍上的苇种被云水唤开。新芽刚露头，已经朝着雁回渡的方向弯了弯。' :
    '云舟将离，你在桨柄补齐许照水留下的第四道划痕。再抬手时，仍是十六岁学过的摆桨姿势。';
  const shore = id === 'lamp' ?
    '灯走过最后一道云潮，灯芯将熄时，山脚千万家沿岸亮起。阿芦教人系灯的手法一路传到了云上。' :
    '天门断处露出一线青色。你没有斩下第二剑，转身把门缝留给仍在江下抬头的人。';
  const ferryMemory = !trial && tideMemory(campaign);
  openDialog(road.name + ' · ' + memory.age + '岁', '<p class="verse">' + shore + '</p><p>' + old + (ferryMemory ? '</p><p>' + ferryMemory : '') +
    '</p><p class="site-notice">' + SKY_ARENAS[road.trial].notes[0] + '</p>',
    actionButton('sky-scene', '重看飞升', { id, kind:'primary' }) + actionButton('close', '合上年谱'));
}

function showSkyCeremony(id) {
  if (!worldLoadout().sky?.lineages[id]) return;
  modal.close();
  const road = ASCENT_ROADS[id];
  skyCeremony = { id:road.arena, started:performance.now() };
  drawStage('天门云渡', '年谱回看 · ' + road.name, '云外还有一岸');
  stage.insertAdjacentHTML('beforeend', '<div class="battle-end realm-promotion">' +
    actionButton('sky-scene-close', '收起演出', { kind:'tag-button' }) + '</div>');
  $('button[data-action="sky-scene-close"]').focus({ preventScroll:true });
  if (reducedMotion.matches) stage.scrollIntoView({ block:'nearest', behavior:'instant' });
  else stage.scrollIntoView({ block:'nearest' });
}

const commands = {
  'tide-trial': enterTideTrial,
  'tide-find'() { tideManual = true; draw(); focusAction('tide-visit'); },
  'tide-later'(id) { postponeTide(campaign,id); tideManual = false; draw(); store(); focusAction(view === 'result' ? 'tide-resume' : 'tide-find'); },
  'tide-swap'(id) { postponeTide(campaign,id,true); tideManual = true; draw(); store(); focusAction('tide-visit'); },
  'tide-visit': enterTide,
  'tide-resume': resumeTide,
  'tide-replace'(id) { if (modal.open) enterTide(id,true); },
  'tide-ally'(id) {
    const run = tideRun();
    if (view !== 'tide' || run?.step !== 'pick' || !Object.hasOwn(TIDE_COMPANIONS,id)) return;
    run.ally = id;
    run.step = 'cross';
    prepareTide();
  },
  'tide-rest'() { borrowedTide = null; battle = null; show('tide','story'); scrollTop(); },
  'tide-next'() {
    const run = tideRun();
    if (run?.step !== 'rest') return;
    run.step = 'second';
    prepareTide();
  },
  'tide-retry': prepareTide,
  'tide-reset'(id) {
    if (view !== 'prep' || !borrowedTide) return;
    borrowedTide.board = id === 'blank' ? borrowedTide.board.map(() => null) : tideRecommended(encounter,tideRun().ally);
    selected = null;
    warning = '';
    drawPrep();
    store();
    focusAction('tide-reset',id);
  },
  'tide-exit': leaveTide,
  'party-learn'() { enterParty(true,null,true); },
  'party-trial'() { enterParty(true); },
  'party-campaign'() { enterParty(false); },
  'school-trial'() { enterSchoolTrial(); },
  'school-foe': enterSchoolTrial,
  'element-kit'() {
    if (!claimElementKit(campaign)) return;
    draw();
    store();
    announce('卷焰灯、凝霜针已入器囊。可温养，两气起手的摆法见洗药汀。');
    side.querySelector('.prep-intel summary')?.focus({ preventScroll: true });
  },
  'poison-kit'() {
    if (!claimPoisonKit(campaign)) return;
    if (modal.open) modal.close();
    draw();
    store();
    announce('青瘴经、两点心得和五件试器已入年谱。可修习青瘴经，或去洗药汀试阵。');
    focusAction('prep', 'moss');
  },
  'treasure-trial': enterTreasureTrial,
  'treasure-fight'() { openPrep('treasureDuel', true); },
  'treasure-back'() { battle = null; modal.close(); show('world','treasure'); scrollTop(); },
  'cache-open'(id) {
    const current = worldLoadout();
    if (!openCache(current,id)) return;
    draw();
    store();
    showCache(current.treasure.offer);
  },
  'cache-resume'() { showCache(worldLoadout().treasure?.offer); },
  'cache-replay'() { showCache(worldLoadout().treasure?.last, true); },
  'cache-skip'() { revealCache(); sound.chest('revealed'); },
  'cache-claim'(key) {
    const [serial, id] = key.split('.');
    const current = worldLoadout();
    const message = claimCache(current, Number(serial), id);
    if (!message) return;
    draw();
    store();
    const first = current.treasure.equipped[0];
    openDialog('宝具已入藏', '<p>' + message + '</p><div class="treasure-gallery">' + treasureCard(id, current.treasure) +
      '</div>' + (first && first !== id ? '<p class="treasure-plan">当前宝具位一 · ' + TREASURES[first].name + '</p>' : ''), [
      actionButton('cache-fit', '立即装备', { id, kind:'primary', disabled:first === id }),
      actionButton('close', '先收好', { kind:'quiet' }),
    ].join(''));
    modal.classList.remove('cache-dialog');
    modal.classList.add('treasure-dialog');
    sound.note(740);
  },
  'cache-fit'(id) {
    if (!equipTreasure(worldLoadout(), 0, id)) return;
    modal.close();
    draw();
    store();
    announce('已装备' + TREASURES[id].name + '。');
  },
  'treasure-kit'() { treasureKit('relics'); },
  'treasure-pane': treasureKit,
  'treasure-exchange'(id) {
    if (exchangeTreasure(worldLoadout(), id)) { draw(); store(); treasureKit(); announce('已定领' + TREASURES[id].name + '。'); }
  },
  'treasure-equip'(key) {
    const [slot,id] = key.split('.');
    if (equipTreasure(worldLoadout(), Number(slot), id === 'none' ? null : id)) { draw(); store(); treasureKit(); }
  },
  'pet-befriend'(id) {
    if (befriendPet(worldLoadout(), id)) { draw(); store(); treasureKit('pets'); announce(PETS[id].name + '结契。'); }
  },
  'pet-equip'(id) {
    const current = worldLoadout();
    if (equipPet(current, current.treasure.active === id ? null : id)) { draw(); store(); treasureKit('pets'); }
  },
  'pet-train'(id) {
    if (trainPet(worldLoadout(), id)) { draw(); store(); treasureKit('pets'); announce(PETS[id].name + '更信任你了。'); }
  },
  mute() { sound.setMuted(!sound.muted()); topbar(); },
  menu: menuDialog,
  guide() { openGuide(); },
  'guide-close': dismissGuide,
  'guide-variant': chooseGuideExample,
  'guide-beat'(id) { showGuideBeat(Number(id)); },
  'new-prompt': newDialog,
  new() { modal.close(); beginNew(); },
  continue() { resumeGame(); },
  tab(id) { if (worldTabs.includes(id) || frontierTrial() && ['lab','sky'].includes(id)) { show('world',id); focusAction('tab',id); } },
  'frontier-trial'() { openDialog('快试后续篇', '<p>借用八格器囊。可试合体、大乘、三劫与飞升，也可回看化神、炼虚和宗门秘境。退出即回到原来的年谱。</p>',
    actionButton('frontier-enter', '进入后续试玩', { kind:'primary' }) + actionButton('close', '返回')); },
  'frontier-enter': enterFrontierTrial,
  'frontier-back'() {
    battle = null;
    paused = false;
    sound.setPaused(false);
    show('world', frontierBattle() ? 'rift' : trial.skyChapter ? 'sky' : 'lab');
    scrollTop();
  },
  'sky-continue'() { if (continueSkyward(campaign)) { show('world', 'story'); scrollTop(); } },
  'void-ending'() {
    if (campaign.done.lastFerry) openDialog('山外有渡', '<p>你在悬空经台把归藏灯册交给仍在渡口的人。水与星还各留一道试约。灯册背面那道淡墨是许照水少年时留下的。</p>',
      actionButton('close', '合上年谱', { kind:'primary' }));
  },
  'sky-demo'(id) {
    if (!frontierTrial() || !['union', 'grand', 'ordeal', 'ascent'].includes(id)) return;
    trial.legacyLoadout ??= trial.loadout;
    trial.loadout = newSkyTrial(id);
    trial.skyChapter = id;
    applySkyPreset(trial.loadout, 'joinedCrossing', 'swarm', true);
    skyDraft = {};
    skyRoutesOpen = false;
    const step = journeyStep(trial.loadout);
    if (step.arena) openSkyPrep(step.arena);
    else { show('world', 'sky'); scrollTop(); }
  },
  'sky-begin'() { if (beginTribulation(worldLoadout())) { show('world'); scrollTop(); } },
  'sky-aid'(id) { if (chooseTribulationAid(worldLoadout(), id)) { show('world'); focusAction('sky-aid', id); } },
  'sky-path'(id) {
    if (!Object.hasOwn(ASCENT_ROADS, id)) return;
    skyDraft.road = id;
    draw();
    focusAction('sky-path', id);
  },
  'sky-heritage'(id) {
    if (!Object.hasOwn(HERITAGES, id)) return;
    skyDraft.heritage = id;
    draw();
    focusAction('sky-heritage', id);
  },
  'sky-ascent'() {
    const current = worldLoadout();
    const road = skyDraft.road ?? current.sky.plan?.road ?? 'lamp';
    const heritage = skyDraft.heritage ?? current.sky.plan?.heritage ?? 'oar';
    if (planAscent(current, road, heritage)) openSkyPrep(ASCENT_ROADS[road].arena);
  },
  'sky-ending': openSkyEnding,
  'sky-scene': showSkyCeremony,
  'sky-scene-close'() { skyCeremony = null; draw(); },
  'sky-prep': openSkyPrep,
  'sky-recommend'() {
    if (applySkyPreset(loadout(), encounter, loadout().path, frontierTrial())) {
      selectingSky = null;
      selected = null;
      drawPrep();
      store();
      focusAction('sky-recommend');
    }
  },
  'sky-timing'(id) {
    const current = loadout();
    if (view !== 'prep') return;
    const mode = id === 'union' || id === 'union-off' ? 'union' : 'mandate';
    const kind = id === 'union' ? 'join' : id;
    const old = current.journey[mode];
    const next = id.endsWith('-off') ? null : { kind, slot:old?.slot ?? (mode === 'union' ? 3 : 5) };
    if (!tuneJourney(current, mode, next)) return;
    selectingSky = next ? mode : null;
    selectingSpirit = false;
    selected = null;
    drawPrep();
    store();
    focusAction('sky-timing', id);
  },
  'frontier-demo'(id) {
    if (!frontierTrial() || !['spirit', 'void'].includes(id)) return;
    if (trial.legacyLoadout) trial.loadout = trial.legacyLoadout;
    trial.skyChapter = null;
    const current = loadout();
    current.journey.rank = id;
    applyJourneyPreset(current, 'thunder', true);
    Object.assign(current, id === 'spirit' ?
      { board:[null,'hive','stone',null,null,null,'coil','bolt'], spiritSlot:1 } :
      { board:[null,'bolt','coil',null,'hive','pin',null,null], spiritSlot:1 });
    Object.assign(current.journey, id === 'spirit' ?
      { bond:'hive', mode:'breath', echo:{ slot:3, kind:'strike' }, field:{ slot:1, kind:'ward' } } :
      { bond:'bolt', mode:'breath', echo:{ slot:1, kind:'strike' }, field:{ slot:4, kind:'ward' }, imprint:{ item:'pin', slot:7 } });
    openPrep(id === 'spirit' ? 'tideGate' : 'lastFerry', true);
  },
  beyond() { if (continueBeyond(campaign)) { show('world', 'story'); scrollTop(); } },
  'port-ending'() { if (campaign.done.lantern) openDialog('灯下归来', '<p>桨柄上仍有十六岁刻下的那道痕。你把余下灯火留给后来人。</p>',
    actionButton('close', '合上年谱', { kind:'primary' })); },
  'sect-preview'(id) { if (Object.hasOwn(SECTS, id)) { sectPreview = id; drawWorld(); focusAction('sect-preview', id); } },
  'sect-join'(id) {
    const current = worldLoadout();
    if (!Object.hasOwn(SECTS, id)) return;
    if (current.frontier?.sect && !modal.open) {
      openDialog('改投' + SECTS[id].name, '<p>转门需 4 灵石。未申领的委托会交还；旧门身份、门功和已学传承保留，再入旧门后可继续使用。</p>',
        actionButton('sect-join', '付 4 石改投', { id, kind:'primary' }) + actionButton('close', '再想一想'));
      return;
    }
    if (joinSect(current, id)) {
      modal.close();
      show('world', 'sect');
      announce('已拜入' + SECTS[id].name + '。');
    }
  },
  commission(id) { if (takeCommission(worldLoadout(), id)) { show('world', 'sect'); announce('已领取委托。'); } },
  'sect-claim'() { const text = claimCommission(worldLoadout()); if (text) { show('world', 'sect'); announce(text); } },
  'sect-exchange'() { if (exchangeSectSand(worldLoadout())) { show('world', 'sect'); announce('铭砂 +1。'); } },
  'sect-learn'() { if (learnLineage(worldLoadout())) { show('world', 'sect'); announce('传承已习得，可在布阵中预演。'); } },
  'sect-trial-credit'() {
    const current = worldLoadout();
    if (frontierTrial() && takeCommission(current, 'survey')) { current.frontier.commission.ready = true; show('world', 'sect'); }
  },
  'rift-start'(id) { if (enterRift(worldLoadout(), id)) { show('world', 'rift'); scrollTop(); } },
  'rift-node'(id) {
    const current = worldLoadout();
    if (!chooseRiftNode(current, id)) return;
    const next = riftEncounter(current);
    if (next) openPrep(next, false);
    else { show('world', 'rift'); focusAction('rift-node', riftOptions(current)[0]?.id); }
  },
  'rift-leave'() { const text = leaveRift(worldLoadout()); if (text) { show('world', 'rift'); announce(text); scrollTop(); } },
  'import-save'() { $('#save-import')?.click(); },
  'export-save': exportSave,
  'copy-replay': copyReplay,
  'paste-replay'() {
    openDialog('粘贴回放', '<textarea id="replay-text" aria-label="回放文本" rows="5" placeholder="粘贴回放文本"></textarea>' +
      '<p id="replay-error" class="warning" hidden>无法读取这段回放。</p>',
      actionButton('play-pasted', '播放', { kind: 'primary' }) + actionButton('close', '取消'));
    $('#replay-text').focus();
  },
  'play-pasted': playCopiedReplay,
  close() { modal.close(); },
  retreat: retreatDialog,
  advance(id) {
    modal.close();
    const from = age(campaign);
    const news = advanceTime(campaign,Number(id));
    if (!growthWalk && age(campaign) > from) {
      const milestone = MILESTONES.findLast(entry => entry.year > from && entry.year <= age(campaign));
      if (milestone) tideMilestone(campaign,'year-' + milestone.year);
    }
    if (news.length) announce(news.slice(0,3).join(' '));
    show('world','story');
    scrollTop();
  },
  choice: resolveChoice,
  'secret-trial': enterSecretTrial,
  'secret-open': openSecret,
  'secret-archive'() {
    const current = worldLoadout();
    const entries = secretArchive(current);
    if (!entries.length) return;
    openDialog('年谱 · 待访奇缘',(current.secrets.pinned ? '<p>当前奇缘已钉住，解钉后可换访。</p>' : '') +
      '<div class="choice-list">' + entries.map(({id,title}) => option('secret-visit',id,title,'回去续旧约',current.secrets.pinned)).join('') + '</div>',
      actionButton('close','返回'));
  },
  'secret-visit'(id) {
    if (visitSecret(worldLoadout(),id)) { show('world'); openSecret(); }
  },
  'secret-choice'(key) {
    if (view !== 'world') return;
    const [id,choice] = key.split('.');
    const selected = resolveSecret(worldLoadout(),id,choice);
    if (!selected) return;
    if (secretTrial()) trial.response = selected.reward ? '' : selected.note;
    show('world');
    if (selected.reward) showKeepsakeReward(selected);
    else {
      modal.close();
      if (!secretTrial()) announce(selected.note);
      if (secretTrial()) focusAction('secret-walk') || focusAction('secret-restart');
      else focusAction('secret-open');
    }
  },
  'secret-walk'(route) {
    if (!secretTrial() || view !== 'world' || secretEvent(loadout())) return;
    trial.response = '';
    if (route === 'retreat') advanceTime(loadout(),3);
    else travel(loadout(),'river');
    show('world');
    focusAction(secretEvent(loadout()) ? 'secret-open' : 'secret-walk');
  },
  'secret-fight'() {
    if (secretTrial() && keepsakeIds(loadout()).includes('snailLamp')) openPrep('treasureDuel',true);
  },
  'secret-exit'() {
    if (!secretTrial()) return;
    if (localPlayback) restorePlayback();
    goBack();
  },
  'secret-restart'() {
    if (!secretTrial()) return;
    modal.close();
    trial.loadout = newSecretTrial();
    delete trial.shoreLoadout;
    trial.sparred = false;
    trial.response = '';
    battle = null;
    localPlayback = null;
    retryFrom = null;
    paused = false;
    speed = 1;
    sound.setPaused(false);
    show('world','story');
    scrollTop();
    focusAction('secret-open');
  },
  'secret-back'() { if (secretTrial()) { battle = null; show('world','story'); scrollTop(); } },
  'relay-entry': enterRelay,
  'relay-demo'() {
    if (view !== 'prep' || !relayLoan()) return;
    loadout().board = ['venom',null,null,'ember',null,'frost'];
    selected = null;
    drawPrep();
    focusAction('relay-demo');
  },
  'relay-back'() {
    if (secretTrial() && trial.shoreLoadout) {
      trial.loadout = trial.shoreLoadout;
      delete trial.shoreLoadout;
      commands['secret-back']();
    } else goBack();
  },
  'keepsake-kit': keepsakeKit,
  'keepsake-equip'(id) {
    if (!['prep','world'].includes(view) || !equipKeepsake(loadout(),id === 'none' ? null : id)) return;
    modal.close();
    draw();
    store();
    announce(id === 'none' ? '已取下奇珍。' : '已佩带「' + KEEPSAKES[id].name + '」。');
    focusAction('keepsake-kit');
  },
  'encounter-open': openEncounter,
  'encounter-choice'(id) {
    if (view !== 'world') return;
    const message = resolveEncounter(campaign, ...id.split('.'));
    if (!message) return;
    modal.close();
    show('world');
    announce(message);
    sound.note(735);
  },
  'growth-open'(id) { if (itemDetail) growthRelic = itemDetail; openGrowth(id); },
  'growth-tab'(id) { openGrowth(id); modal.querySelector('[data-action="growth-tab"][data-id="' + id + '"]')?.focus(); },
  'growth-relic'(id) { growthRelic = id; openGrowth('relic'); modal.querySelector('[data-action="growth-relic"][data-id="' + id + '"]')?.focus(); },
  'growth-walk': beginGrowthWalk,
  'growth-exit': leaveGrowthWalk,
  'study-select'(path) {
    if (selectStudy(campaign, path)) { draw(); store(); openGrowth('study'); }
  },
  'study-branch'(id) {
    if (selectStudy(campaign, ...id.split('.'))) {
      draw(); store(); openGrowth('study');
      modal.querySelector('[data-action="study-branch"][data-id="' + id + '"]')?.focus();
    }
  },
  refine(id) {
    const [item, replace] = id.split('.');
    const message = refineRelic(campaign, item, replace === 'rank' ? null : replace);
    if (message) {
      draw(); store(); openGrowth('relic');
      modal.querySelector('.relic-detail h3')?.scrollIntoView({ block:'nearest' });
      sound.note(735);
    }
  },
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
  'first-ending'() {
    const ending = campaign.conclusion;
    if (ending) openDialog(escapeText(ending.title), '<p>' + escapeText(ending.text) + '</p><p>' + escapeText(ending.rival) + '</p>',
      actionButton('close', '合上年谱', { kind:'primary' }));
  },
  'journey-continue'() {
    if (continueJourney(campaign)) {
      sdk()?.lifecycle?.gameplayStart?.();
      show('world', campaign.foundation ? 'story' : 'home');
      scrollTop();
    }
  },
  'journey-road'(id) {
    if (view === 'world' && walkJourney(campaign, id)) { tideMilestone(campaign,'road-' + id); show('world', 'story'); scrollTop(); }
  },
  'learn-path'(id) {
    if (learnNewPath(campaign, id)) {
      selectStudy(campaign, id);
      show('world');
      announce('已得试器与两点心得，可在布阵时选择' + STUDIES[id].name + '起手。');
    }
  },
  'journey-trial'() {
    openDialog('境界试玩', '<p>临时借用八格器囊，五派预设可自由调整。退出后仍在原来的年谱。</p>' + journeyTrials(),
      actionButton('close', '关闭'));
  },
  'journey-demo': enterJourneyTrial,
  trial() { enterTrial('advanced'); },
  'formation-trial': enterFormationTrial,
  'formation-clear'() {
    if (view !== 'prep' || formationStep()?.action !== 'formation-clear') return;
    loadout().board = loadout().board.map(() => null);
    selected = null;
    drawPrep();
    store();
    focusFormationStep();
  },
  'formation-skip'() {
    if (view !== 'prep' || !formationExercise()) return;
    const current = loadout();
    current.board = firstFormation(current, encounter).board;
    current.formationLessons[encounter] = 'recommended';
    selected = null;
    draw();
    store();
    focusFormationStep();
  },
  'formation-free'() {
    if (view !== 'prep' || !formationExercise('recommended')) return;
    loadout().formationLessons[encounter] = 'skipped';
    draw();
    store();
    focusAction('slot', 0);
  },
  'formation-restart'() {
    if (!formationTrial() || view !== 'result' || localPlayback) return;
    const current = loadout();
    current.board = formationLessons[encounter].board.slice();
    current.formationLessons[encounter] = 'active';
    openPrep(encounter, false);
  },
  'opening-trial'() { enterTrial('opening'); },
  'trial-foe'(id) { enterTrial('advanced', id); },
  'opening-next'() {
    if (view !== 'result' || !earlyBattle() || battle.practice || battle.phase === 'playing') return;
    if (openingTrial() && encounter === 'guard') { goBack(); announce('渡口试练完成。'); return; }
    const formation = loadout();
    const before = formation.board.length;
    const news = advanceOpening(formation, encounter);
    if (!news) return;
    if (formation.formationLessons) formation.formationLessons[encounter] = 'done';
    growthFrom = before;
    if (!guidance() && !formationTrial()) announce(news);
    sound.note(735);
    if (encounter === 'lesson') {
      if (!guidance() && !formationTrial()) formation.board = presetsFor(formation).guard.board;
      battle = null;
      openPrep('guard', false);
    } else if (formationTrial()) {
      makeChoice(formation, 'essence', 'drink');
      openPrep('toad', false);
    } else goBack();
  },
  'toggle-guidance'() {
    if (view === 'prep' && formationExercise()) commands['formation-skip']();
    if (guidance()) delete campaign.formationLessons;
    campaign.guidance = !guidance();
    campaign.guideAuto = false;
    modal.close();
    draw();
    store();
  },
  'guided-formation'() {
    const recommendation = firstBattleGuide();
    if (!recommendation || !['prep','result'].includes(view)) return;
    campaign.board = recommendation.board;
    if (view === 'result') openPrep(encounter, false, battleSummary(battle));
    else { selected = null; warning = ''; drawPrep(); store(); }
    focusAction('start');
  },
  'full-recommend'() {
    if (view !== 'prep' || trial) return;
    const formation = loadout();
    const preferred = firstFormation(formation,encounter);
    const presets = [preferred?.board, ...Object.values(presetsFor(formation,encounter)).map(row => row.board)]
      .filter(board => board && !boardError(board,formation));
    if (!presets.length) return;
    const ranked = presets.map(board => runBattle(encounter,{ ...formation,board }));
    ranked.sort((a,b) => Number(b.phase === 'win') - Number(a.phase === 'win') ||
      b.you.hp - a.you.hp || a.foe.hp - b.foe.hp || a.turn - b.turn);
    formation.board = ranked[0].you.board.slice();
    formation.guideAuto = false;
    selected = null;
    warning = '';
    drawPrep();
    store();
    focusAction('full-recommend');
  },
  spirit() { selectingSpirit = !selectingSpirit; selectingSky = null; selected = null; warning = ''; drawPrep(); focusAction('spirit'); },
  'spirit-clear'() { attune(loadout(), null); loadout().guideAuto = false; selectingSpirit = false; drawPrep(); store(); focusAction('spirit'); },
  prep(id) { openPrep(id,false); },
  'practice-prep'(id) { openPrep(id,true); },
  slot(id) { selectSlot(Number(id)); },
  'bag-jump'() {
    dock.scrollIntoView({block:'start',behavior:'instant'});
    dock.querySelector('button[data-action="relic"]')?.focus({preventScroll:true});
  },
  relic: selectRelic,
  remove() { moveRelic(selected,null); },
  preset: applyPreset,
  start: launchBattle,
  retry,
  'retry-one': retryOne,
  'retry-apply'(key) {
    if (view !== 'prep') return;
    const [raw,id] = key.split('.');
    const current = loadout();
    const slot = Number(raw);
    const next = current.board.with(slot,id === 'none' ? null : id);
    if (boardError(next,current)) return;
    current.board = next;
    current.guideAuto = false;
    modal.close();
    drawPrep();
    store();
    focusAction('slot',slot);
  },
  replay() { startLocalPlayback(); },
  'replay-moment'(id) { startLocalPlayback(Number(id)); },
  return: goBack,
  pause() { setPaused(!paused); },
  speed(id) { setSpeed(Number(id)); },
};

modal.addEventListener('close', () => {
  stopCacheAnimation();
  cachePresentation = null;
  modal.classList.remove('treasure-dialog', 'cache-dialog');
});

document.addEventListener('click',event => {
  const target = event.target.closest('button[data-action]');
  if (!target || target.disabled) return;
  if (target.dataset.action !== 'mute') sound.play();
  const {action,id} = target.dataset;
  if (view === 'party' && action.startsWith('party-')) partyUI.command(action.slice(6),id);
  else commands[action]?.(id);
});

document.addEventListener('change',async event => {
  const target = event.target;
  if (view === 'party' && target.dataset.partySetting) { partyUI.change(target.dataset.partySetting,target.value); return; }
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
  if (setting === 'relic-filter' || setting.startsWith('realm-')) {
    const tools = target.closest('.prep-quick') ? '.prep-quick ' : setting === 'realm-slot' ? '.realm-controls ' : '';
    const formation = view === 'prep' ? loadout() : campaign;
    const key = setting.slice(6);
    if (setting === 'relic-filter') relicFilter = target.value;
    else if (key === 'echo') tuneJourney(formation, 'echo', target.value ?
      { kind:target.value, slot:formation.journey.echo?.slot ?? 3 } : null);
    else if (key === 'slot') tuneJourney(formation, 'echo', { ...formation.journey.echo, slot:Number(target.value) });
    else if (key === 'field') tuneJourney(formation, 'field', target.value ? { kind:target.value, slot:formation.journey.field?.slot ?? 1 } : null);
    else if (key === 'field-slot') tuneJourney(formation, 'field', { ...formation.journey.field, slot:Number(target.value) });
    else if (key === 'imprint') tuneJourney(formation, 'imprint', target.value ? { item:target.value, slot:formation.journey.imprint?.slot ?? 7 } : null);
    else if (key === 'imprint-slot') tuneJourney(formation, 'imprint', { ...formation.journey.imprint, slot:Number(target.value) });
    else tuneJourney(formation, key, target.value || null);
    if (view === 'prep') drawPrep();
    else worldDock();
    store();
    root.querySelector(tools + '[data-setting="' + setting + '"]')?.focus({ preventScroll:true });
    return;
  }
  (setting === 'tactic' ? loadout() : campaign)[setting] = target.value || null;
  store();
  if (setting === 'tactic' && view === 'prep') drawPrep();
  if (setting !== 'tactic') {
    worldDock();
    dock.querySelector('[data-setting="' + setting + '"]')?.focus();
  }
});

document.addEventListener('toggle',event => {
  if (event.target.matches('.sky-route-details')) skyRoutesOpen = event.target.open;
  if (event.target.matches('.prep-intel')) {
    if (view === 'prep' && event.target.hasAttribute('data-enemy-intel')) intelOpen = event.target.open;
    if (view === 'result' && dock.contains(event.target)) logOpen = event.target.open;
  }
},true);

document.addEventListener('keydown',event => {
  if (event.repeat && view === 'prep' && formationExercise() && ['Enter','Space'].includes(event.code)) {
    event.preventDefault();
    return;
  }
  if (event.code === 'Space' && view === 'party' && !modal.open && !event.target.closest('button,select,summary')) {
    event.preventDefault();
    partyUI.command('pause');
  }
  if (event.code === 'Space' && view === 'battle' && !modal.open && !event.target.closest('button,select')) {
    event.preventDefault();
    setPaused(!paused);
  }
  if (event.key === 'Escape' && view === 'prep' && !modal.open && !guide.open && (selected !== null || selectingSpirit || selectingSky)) {
    selected = null;
    selectingSpirit = false;
    selectingSky = null;
    drawPrep();
    focusFormationStep();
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

document.addEventListener('pointerdown',event => {
  if (event.pointerType !== 'touch' || !event.isPrimary || view !== 'prep' || modal.open || guide.open || selectingSpirit || selectingSky) return;
  const target = event.target.closest('[data-action="relic"],.slot:not(.empty)');
  if (!target) return;
  const source = target.dataset.action === 'slot' ? Number(target.dataset.id) : target.dataset.id;
  touchDrag = { id:event.pointerId, source, x:event.clientX, y:event.clientY, active:false, slot:null };
});

document.addEventListener('pointermove',event => {
  const drag = touchDrag;
  if (drag?.id !== event.pointerId) return;
  const dx = Math.abs(event.clientX - drag.x);
  const dy = Math.abs(event.clientY - drag.y);
  if (!drag.active && dy > 12 && dy >= dx) { touchDrag = null; return; }
  if (!drag.active && dx < 14) return;
  drag.active = true;
  const next = document.elementFromPoint(event.clientX,event.clientY)?.closest('.slot');
  if (drag.slot === next) return;
  drag.slot?.classList.remove('drop-target');
  drag.slot = next;
  next?.classList.add('drop-target');
});

function endTouchDrag(event) {
  const drag = touchDrag;
  if (drag?.id !== event.pointerId) return;
  touchDrag = null;
  drag.slot?.classList.remove('drop-target');
  if (drag.active && drag.slot && view === 'prep' && event.type === 'pointerup') {
    const index = Number(drag.slot.dataset.id);
    if (drag.source !== index) moveRelic(drag.source,index);
  }
}
document.addEventListener('pointerup',endTouchDrag);
document.addEventListener('pointercancel',endTouchDrag);
document.addEventListener('visibilitychange',() => {
  if (document.hidden && view === 'party') partyUI.setPaused(true);
  if (document.hidden && view === 'battle' && !paused) setPaused(true);
});

const art = createScenery($('#landscape'),now => {
  if (view === 'party') return { party:true, place:partyUI.scene(), year:partyTrial ? 16 : age(campaign),
    paused:partyUI.isPaused(), time:0 };
  const active = !skyCeremony && (view === 'battle' || view === 'result') ? battle : null;
  const shown = view === 'prep' || active ? encounter : null;
  const progress = active && view === 'battle' ? reviewFrame ?? playbackProgress(now) : 1;
  const events = active && view === 'battle' ? beatEvents : [];
  const late = shown && (LATE_ARENAS[shown] || RIFT_ARENAS[shown] || SKY_ARENAS[shown]);
  const step = view === 'world' && (tab === 'sky' && frontierTrial() || campaign.foundation && ['story','journal'].includes(tab)) ?
    journeyStep(worldLoadout()) : null;
  const tideScene = shown && TIDE_ARENAS[shown]?.scene;
  const scene = tideScene || (late ? (SKY_ARENAS[shown]?.style ?? ({ lanternTide:'lantern', lanternMoon:'hollowSky' }[shown] ?? shown)) :
    view === 'world' && tab === 'sect' ? (sectPreview ?? worldLoadout().frontier?.sect ?? 'fen') :
    view === 'world' && tab === 'rift' ? (worldLoadout().frontier?.run?.kind ?? journeyStep(worldLoadout())?.rift ?? 'marsh') :
    view === 'world' && tab === 'lab' ? 'tideGate' :
    step ? SKY_ARENAS[step.arena]?.style ?? step.arena ?? step.rift ?? (step.sky ?
      step.sky === 'immortal' ? 'upperSky' : step.sky === 'ascent' ? 'heavenGate' : SKY_ARENAS[TRIBULATIONS[worldLoadout().sky?.leg]]?.style ?? 'grand' :
      { spirit:'weave', void:'lastFerry', gold:'steles', union:'union', grand:'grand' }[step.style] ??
      (campaign.done.lantern ? 'lantern' : 'hollowSky')) : null);
  return {
    opening: view === 'title', year:secretTrial() ? age(loadout()) : trial ? 16 : age(campaign),
    ferryEra:view === 'world' && !trial && !scene ? ferryEra(campaign) : null,
    place: skyCeremony ? 'heavenGate' : tab === 'treasure' && view === 'world' ? 'home' : scene ?? (trial ? 'trial' : shown && arenaNow().place === '药谷' ? 'valley' : view === 'world' && tab === 'home' ? 'home' : 'ferry'),
    journeyEnemy: late || tideScene ? scene : null, journeyGuard: late?.guardHp,
    ceremony: Math.min(1, Math.max(0, (now - (skyCeremony?.started ?? resultAt)) / 1200)),
    tideVictory: Boolean(tideScene && active?.phase === 'win' && view === 'result'),
    promotion: skyCeremony?.id ?? (active && view === 'result' && !active.practice && active.phase === 'win' && promotionNames[shown] ? shown : null),
    encounter: shown, rivalGuard: shown === 'rival' && loadout().progression, battle: active, progress, events, score: active && view === 'battle' ? beatScore : null, paused: Boolean(active && paused), time: pauseAt,
  };
});

try { saved = readSave(localStorage.getItem(saveKey)); } catch { canStore = false; }
const directTrial = new URL(location.href).searchParams.get('trial');
if (directTrial === 'secret') enterSecretTrial();
else if (directTrial === 'tide') enterTideTrial();
else if (directTrial === 'formation') enterFormationTrial();
else if (directTrial === 'learn') enterParty(true,null,true);
else if (directTrial === 'party') enterParty(true,new URL(location.href).searchParams);
else if (directTrial === 'ember' || directTrial === 'frost') {
  enterSchoolTrial(directTrial === 'ember' ? 'schoolEmber' : 'schoolFrost');
} else draw();
requestAnimationFrame(tick);

async function initSdk() {
  const bridge = sdk();
  if (!bridge) return;
  try {
    await bridge.init?.();
    bridge.lifecycle?.firstFrameReady?.();
    bridge.lifecycle?.ready?.();
    bridge.platform?.onAudioChange?.(enabled => sound.hostEnabled(typeof enabled === 'boolean' ? enabled : enabled?.enabled !== false));
    bridge.platform?.onPauseChange?.(value => { if (value === true || value?.paused) { if (view === 'party') partyUI.setPaused(true); else setPaused(true); } });
    if (!saved && bridge.storage?.getJson) {
      const remote = readSave(await bridge.storage.getJson(saveKey,null));
      if (remote && !saved) {
        saved = remote;
        if (view === 'title') drawTitle();
      }
    }
  } catch { /* Local play and storage remain available. */ }
}
void initSdk();

function getState() {
  if (view === 'party') {
    const party = partyUI.resumeState();
    return { selfId:'player-1',players:{'player-1':{connected:true,x:322,y:0,z:0}},
      phase:party.phase,view,trial:partyTrial,paused:party.pause,speed:party.speed,party };
  }
  return {
    selfId:'player-1', players:{'player-1':{connected:true,x:322,y:0,z:0}},
    phase: view === 'battle' ? (paused ? 'paused' : 'playing') : view === 'result' ? battle.phase :
      campaign.conclusion && !campaign.journey && view === 'world' ? 'ending' : view === 'title' ? 'ready' : view,
    result: view === 'result' ? battle.phase : campaign.conclusion?.title ?? null, view, age:age(secretTrial() ? loadout() : campaign), paused, speed,
    board:loadout().board.slice(), spiritSlot:loadout().spiritSlot ?? null, trial: Boolean(trial), medicine:campaign.medicine, foundation:campaign.foundation, nurture:campaign.nurture.hive,
    encounter, ...(secretEvent(loadout()) ? {secret:secretEvent(loadout()).id} : {}), keepsake:loadout().secrets?.equipped ?? null, tide: tideTrial() || tideEligible(campaign) ? tideLedger() ?? null : null, treasure:loadout().treasure ?? null, sky: loadout().sky ?? null, objective: battle?.objective ?? null, beat:battle?.turn || 0, playerHp:battle?.you.hp ?? null, enemyHp:battle?.foe.hp ?? null,
    realm:loadout().journey?.rank ?? null,
    sect:loadout().frontier?.sect ?? null, rift:loadout().frontier?.run ?? null,
  };
}

window.__omGame = {
  getState,
  getStats: () => ({fps:art.getFps(),drawCalls:1,triangles:0,entities:view === 'party' ? partyUI.resumeState().units.length : 2+(battle?.you.units.length ?? 0),tick:renderedFrames}),
  runSelfTests,
  sendAction(action) {
    if (action?.type === 'start' && view === 'title') saved ? resumeGame() : beginNew();
    if (action?.type === 'restart' && !trial && view !== 'party') beginNew();
    if (action?.type === 'pause') {
      if (view === 'party') partyUI.command('pause');
      else setPaused(!paused);
    }
  },
};
