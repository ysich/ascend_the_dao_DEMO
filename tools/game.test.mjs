import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  advanceOpening, advanceTime, applyAction, arrange, attune, battleMoment, battleReview, battleSlot, battleSummary, boardError, breakthrough, castCost, expandBoard, canBattle, exchangeMedicine,
  addRelic, age, conclude, encounterNow, pathStudy, pendingChoice, previewRefine, refineRelic, relicGrowth, resolveEncounter, restoreGrowth, selectStudy, travel,
  firstFormation, isGameOver, makeChoice, newCampaign, newTrial, playerTurnOutcomes, predict, presetsFor, referenceRoute, replayBattle,
  reviewBattle, runBattle, runSelfTests, settleBattle, setup, startBattle, stepBattle, validateAction, viewFor,
  applyJourneyPreset, continueJourney, ITEMS, JOURNEY_PRESETS, journeyStep, learnNewPath, NEW_RELICS, newJourneyTrial,
  restoreBattleRealm, restoreJourney, tuneJourney, walkJourney,
  RIFTS, SECTS, exchangeSectSand, patrolTarget, activeLineage, chooseRiftNode, claimCommission, continueBeyond, enterRift, entryFee, joinSect, learnLineage,
  leaveRift, newFrontierTrial, restoreFrontier, riftEncounter, riftMap, riftOptions, riftVault, sectRank, takeCommission,
  applySkyPreset, ASCENT_ROADS, beginTribulation, chooseTribulationAid, continueSkyward, newSkyTrial,
  planAscent, TRIBULATIONS, tribulationAids,
  CACHES, PETS, TREASURES, befriendPet, claimCache, equipPet, equipTreasure, exchangeTreasure,
  newTreasureTrial, openCache, restoreBattleTreasure, restoreTreasure, trainPet, treasureSlots,
  claimPoisonKit, newSchoolTrial, SCHOOL_PRESETS, POISON_RELICS,
  claimElementKit, ELEMENT_DUELS, ELEMENT_PRESETS, ELEMENT_EVENTS,
} from '../logic.js';

import { CONTACT, contactPhase, healthAt, scoreBeat } from '../playback.js';

test('recommended drills and all eighteen early routes win through the foundation rematch with ordinary gear', () => {
  for (const essence of ['drink','feed','gift']) {
    const opening = newCampaign(essence);
    const apply = (current, id) => { current.board = firstFormation(current,id).board; };
    apply(opening,'lesson');
    const lesson = runBattle('lesson',opening);
    assert.equal(lesson.phase,'win');
    assert.ok(lesson.events.some(event => event.side === 'you' && event.type === 'qi' && event.turn === 2));
    assert.ok(lesson.events.some(event => event.side === 'you' && event.type === 'cast' && event.item === 'twig' && event.turn === 3));
    advanceOpening(opening,'lesson');
    apply(opening,'guard');
    const mirror = runBattle('guard',opening);
    assert.equal(mirror.phase,'win');
    assert.ok(mirror.events.some(event => event.side === 'you' && event.type === 'block' && event.full && event.turn === 3));
    advanceOpening(opening,'guard');
    makeChoice(opening,'essence',essence);
    apply(opening,'toad');
    const seedlings = finish(startBattle('toad',opening));
    assert.deepEqual([seedlings.phase, seedlings.crop],['win',2]);
    assert.ok(!seedlings.events.some(event => event.side === 'you' && event.type === 'dry'));
    settleBattle(opening,seedlings);
    assert.equal(opening.board.length,6);
    const before = opening.stones;
    assert.equal(settleBattle(opening,seedlings),'');
    assert.equal(opening.stones,before);
    for (const market of ['bid','work','talisman']) for (const kiln of ['share','keep']) {
      const current = structuredClone(opening);
      advanceTime(current,120);
      assert.equal(makeChoice(current,'market',market),'');
      advanceTime(current,240-current.months);
      assert.equal(makeChoice(current,'kiln',kiln),'');
      apply(current,'kiln');
      for (const slot of [null,0,1,2,3,4,5]) {
        current.spiritSlot = slot;
        const furnace = runBattle('kiln',current);
        assert.equal(furnace.phase,'win',[essence,market,kiln,slot].join('/'));
        assert.equal(furnace.you.hp,furnace.you.maxHp);
        assert.ok(!furnace.events.some(event => event.side === 'you' && event.type === 'dry'));
      }
      current.spiritSlot = null;
      advanceTime(current,360-current.months);
      apply(current,'crane');
      const crane = finish(startBattle('crane',current));
      assert.equal(crane.phase,'win',[essence,market,kiln].join('/'));
      settleBattle(current,crane);
      assert.ok(breakthrough(current));
      apply(current,'rival');
      for (const slot of [null,0,1,2,3,4,5,6,7]) {
        current.spiritSlot = slot;
        const rematch = runBattle('rival',current);
        assert.equal(rematch.phase,'win',[essence,market,kiln,slot].join('/'));
        assert.ok(rematch.you.hp >= 44);
      }
    }
  }
});

test('guided first seedling miss is free once and standard chronicles still spend a season', () => {
  for (const guidance of [undefined,false,true]) {
    const current = newCampaign();
    current.guidance = guidance;
    advanceOpening(current,'lesson');
    advanceOpening(current,'guard');
    makeChoice(current,'essence','gift');
    const fail = () => finish(startBattle('toad',current));
    const first = fail();
    assert.equal(first.phase,'loss');
    settleBattle(current,first);
    assert.equal(current.months,guidance === true ? 0 : 3);
    const after = current.months;
    assert.equal(current.battleCount.toad,1);
    settleBattle(current,first);
    assert.equal(current.months,after);
    settleBattle(current,fail());
    assert.equal(current.months,after+3);
  }
});

function elementTrial(preset) {
  const campaign = newSchoolTrial();
  const { board, path } = ELEMENT_PRESETS[preset];
  campaign.board = board.slice();
  campaign.path = path;
  campaign.growth.study.poison.branch = null;
  return campaign;
}

test('elemental presets and one-slot contrasts match preview, save continuation and replay', () => {
  for (const [arena, preset, expected] of [
    ['schoolEmber', 'ember', ['win', 5, 20, 0]], ['schoolEmber', 'emberLate', ['loss', 10, 0, 14]],
    ['schoolFrost', 'frost', ['win', 8, 34, 0]], ['schoolFrost', 'frostEarly', ['loss', 12, 0, 10]],
    ['schoolFrost', 'frostBolt', ['win', 6, 34, 0]],
  ]) {
    const campaign = elementTrial(preset);
    const result = battle => [battle.phase, battle.turn, battle.you.hp, battle.foe.hp];
    assert.equal(boardError(campaign.board, campaign), '');
    const b = startBattle(arena, campaign);
    stepBattle(b);
    stepBattle(b);
    const restored = finish(JSON.parse(JSON.stringify(b)));
    assert.deepEqual(result(restored), expected);
    assert.deepEqual(Object.values(predict(campaign, arena).result), expected);
    assert.deepEqual(finish(replayBattle(restored)).events, restored.events);
    assert.equal(canBattle(campaign, arena), false);
    assert.equal(b.practice, true);
  }
});

test('fire converts two layers, resets a pending bloom and burns after same-beat cleansing without piercing the first ward', () => {
  const b = startBattle('schoolEmber', elementTrial('ember'));
  b.foe.hp += 10;
  b.foe.poison = { layers: 2, slot: 0, until: 6, marked: 0, due: null };
  stepBattle(b);
  assert.equal(b.foe.poison.due, 3);
  stepBattle(b);
  assert.equal(b.foe.poison.layers, 2);
  assert.equal(b.foe.poison.due, null);
  stepBattle(b);
  assert.equal(b.foe.poison, undefined);
  assert.equal(b.foe.burn.ends, 5);
  assert.equal(b.events.find(event => event.turn === 3 && event.type === 'cleanse').removed, 2);
  finish(b);
  assert.deepEqual(b.events.filter(event => event.type === 'hit' && event.effect === 'burnTick').map(e => [e.turn, e.lost]),
    [[3, 9], [4, 9], [5, 9]]);
  assert.equal(b.foe.burn, undefined);
  const washed = runBattle('schoolEmber', elementTrial('emberLate'));
  assert.equal(washed.events.some(event => event.type === 'burnMark'), false);
  assert.ok(washed.events.some(event => event.type === 'block' && event.item === 'ember' && event.amount === 8));
});

test('frost gates a funded attack, then a sword or thunder can spend the shell once', () => {
  const sword = runBattle('schoolFrost', elementTrial('frost'));
  assert.ok(sword.events.some(event => event.turn === 3 && event.type === 'frostStop' && event.item === 'seam'));
  assert.equal(sword.events.some(event => event.turn === 3 && event.type === 'cast' && event.side === 'foe'), false);
  assert.ok(sword.events.some(event => event.turn === 4 && event.type === 'frostThaw'));
  assert.ok(sword.events.some(event => event.turn === 4 && event.type === 'frostBreak' && event.amount === 12));
  const thunder = runBattle('schoolFrost', elementTrial('frostBolt'));
  assert.ok(thunder.events.some(event => event.turn === 3 && event.type === 'frostBreak' && event.amount === 1));
  assert.ok(thunder.events.some(event => event.turn === 6 && event.type === 'hit' && event.item === 'bolt' && event.amount === 55));
  const soon = runBattle('schoolFrost', elementTrial('frostEarly'));
  assert.ok(!soon.events.some(event => event.type === 'frostStop'));
  assert.ok(soon.events.some(event => event.turn === 3 && event.type === 'hit' && event.item === 'seam'));
  const score = scoreBeat(sword.events.filter(event => event.turn === 4));
  assert.ok(score.strikes.find(strike => strike.hits[0]?.item === 'twig').elements.some(event => event.type === 'frostBreak'));
});

test('an unfunded or silenced strike and a pre-set sigil retain their own outcomes during frost', () => {
  const campaign = elementTrial('frost');
  const dry = startBattle('schoolFrost', campaign);
  dry.foe.board = ['incense', 'venom', 'seam', null, null, null];
  dry.foeStartQi = dry.foe.qi = 2;
  for (let i = 0; i < 3; i++) stepBattle(dry);
  assert.ok(dry.events.some(event => event.turn === 3 && event.type === 'dry' && event.item === 'seam'));
  assert.ok(!dry.events.some(event => event.type === 'frostStop'));
  const ongoing = startBattle('schoolFrost', campaign);
  ongoing.foe.board = ['paper', 'hive', 'drum', null, null, null];
  ongoing.foe.sealUntil = 3;
  ongoing.foe.qi = 4;
  for (let i = 0; i < 3; i++) stepBattle(ongoing);
  assert.ok(ongoing.events.some(event => event.turn === 3 && event.type === 'sealed' && event.item === 'drum'));
  assert.ok(ongoing.events.some(event => event.turn === 3 && event.type === 'hit' && event.effect === 'sigil'));
  assert.ok(ongoing.events.some(event => event.turn === 3 && event.type === 'hit' && event.effect === 'bee'));
});

test('frost and fire need body damage and have opposing resistances', () => {
  const b = startBattle('schoolFrost', elementTrial('frost'));
  b.foe.frost = { at: 1, shell: 1, resist: 3 };
  stepBattle(b);
  stepBattle(b);
  assert.ok(b.events.some(event => event.type === 'frostResist'));
  const blocked = startBattle('schoolEmber', elementTrial('frost'));
  blocked.foe.board[1] = 'mirror';
  stepBattle(blocked);
  stepBattle(blocked);
  assert.ok(!blocked.events.some(event => event.type === 'frostMark'));
  const cold = startBattle('schoolFrost', elementTrial('frost'));
  cold.foe.burn = { ends: 4, slot: 0 };
  stepBattle(cold);
  stepBattle(cold);
  assert.ok(cold.events.some(event => event.type === 'burnGone'));
  assert.ok(!cold.events.some(event => event.type === 'frostMark' || event.type === 'burnTick'));
});

test('mixed elemental timing can stop then ignite, or waste the burn by cooling it too late', () => {
  const campaign = elementTrial('frostToEmber');
  const mixed = runBattle('schoolEmber', campaign);
  assert.deepEqual([mixed.phase, mixed.turn, mixed.you.hp], ['win', 10, 42]);
  const turn = mixed.events.filter(event => event.turn === 5 && ELEMENT_EVENTS.includes(event.type));
  assert.deepEqual(turn.map(event => event.type), ['frostStop', 'frostThaw', 'burnMark']);
  assert.ok(!mixed.events.some(event => event.turn === 6 && event.type === 'frostThaw'));
  assert.match(battleReview(mixed).text, /霜封截住叠水印.*同息点燃/);
  const shifted = arrange(campaign, 3, 5);
  assert.equal(shifted.error, undefined);
  campaign.board = shifted.board;
  const cooled = runBattle('schoolEmber', campaign);
  assert.deepEqual([cooled.phase, cooled.turn, cooled.foe.hp], ['loss', 10, 31]);
  assert.ok(cooled.events.some(event => event.turn === 6 && event.type === 'burnGone'));
  assert.match(battleReview(cooled).text, /寒针熄灭/);
});

test('elemental damage respects guardian phases, seedling objectives and preexisting battle rules', () => {
  const normal = newSchoolTrial();
  assert.equal(startBattle('moss', normal).rules, 10);
  const campaign = elementTrial('frost');
  campaign.board = ['frost', null, null, null, null, null];
  const seedlings = runBattle('toad', campaign);
  assert.equal(seedlings.reason, 'crop');
  assert.ok(seedlings.events.some(event => event.type === 'frostResist'));
  assert.equal(seedlings.events.filter(event => event.type === 'crop').length, 2);
  const ordeal = runBattle('cloudBolt', campaign);
  assert.ok(ordeal.events.some(event => event.type === 'frostResist'));
  assert.ok(ordeal.events.some(event => event.effect === 'skyBolt'));
  const furnace = startBattle('furnace', { ...campaign, board: ['ember', null, null, null, null, null] });
  furnace.foe.hp = 73;
  furnace.foe.board[0] = null;
  stepBattle(furnace);
  assert.equal(furnace.foe.hp, 68);
  assert.ok(furnace.events.some(event => event.type === 'phase'));
  assert.deepEqual(Object.keys(ELEMENT_DUELS), ['schoolEmber', 'schoolFrost']);
});

test('claimed elemental relics are separate, temperable and usable in a two-qi four-slot campaign', () => {
  const campaign = newCampaign();
  assert.equal(claimElementKit(campaign), false);
  campaign.board = ['twig', null, null, null];
  campaign.choice.essence = 'gift';
  campaign.growth.ready = true;
  assert.ok(claimPoisonKit(campaign));
  const previous = campaign.inventory.venom;
  assert.ok(claimElementKit(campaign));
  restoreGrowth(campaign);
  assert.equal(claimElementKit(campaign), false);
  assert.equal(campaign.inventory.venom, previous);
  assert.equal(campaign.inventory.ember, 1);
  assert.ok(previewRefine(campaign, 'frost'));
  for (const [preset, type] of [['kilnEmber','burnMark'], ['kilnFrost','frostStop']]) {
    campaign.board = presetsFor(campaign, 'kiln')[preset].board;
    assert.equal(boardError(campaign.board, campaign), '');
    const battle = runBattle('kiln', campaign);
    assert.equal(battle.playerStartQi ?? 2, 2);
    assert.ok(battle.events.some(event => event.turn <= 4 && event.type === type));
  }
  for (const [arena, preset, type] of [['moss','icePoison','frostStop'], ['reedWash','washEmber','burnMark'], ['reedWash','washFrost','frostBreak']]) {
    campaign.board = presetsFor(campaign, arena)[preset].board;
    const battle = runBattle(arena, campaign);
    assert.ok(battle.events.some(event => event.type === type && event.turn <= 4));
    assert.ok(battle.events.some(event => ELEMENT_EVENTS.includes(event.type)));
  }
});

test('reports name summoned finishers and handle double knockouts first', () => {
  const b = startBattle('rival', elementTrial('ember'));
  b.turn = 8;
  b.phase = 'loss';
  b.you.hp = 0;
  b.events.push({ turn:8, side:'foe', type:'hit', effect:'guard', target:'body', lost:4, defeated:true });
  assert.match(battleReview(b).text, /芦卫击倒/);
  b.phase = 'draw';
  b.reason = 'double';
  assert.match(battleReview(b).text, /双方同息倒下/);
});

function firstEnding() {
  const state = setup(null, ['player-1']);
  for (const { action } of referenceRoute()) if (validateAction(state, 'player-1', action)) applyAction(state, 'player-1', action);
  return state.campaign;
}

test('both roads keep the first ending and reach the replayable Nascent landing through real battles', () => {
  for (const road of ['river', 'ridge']) {
    const campaign = firstEnding();
    const archive = structuredClone(campaign.conclusion);
    assert.equal(continueJourney(campaign), true);
    assert.equal(continueJourney(campaign), false);
    assert.equal(walkJourney(campaign, road), true);
    assert.equal(walkJourney(campaign, road), false);
    assert.ok(applyJourneyPreset(campaign, 'swarm'));
    campaign.tactic = 'flank';
    for (const id of ['steles', 'pass', 'hollowSky', 'lantern']) {
      if (id === 'hollowSky') assert.ok(walkJourney(campaign, road));
      assert.equal(journeyStep(campaign).arena, id);
      assert.ok(canBattle(campaign, id));
      if (id === 'steles') {
        const savedBoard = campaign.board;
        campaign.board = Array(8).fill(null);
        const loss = finish(startBattle(id, campaign));
        assert.notEqual(loss.phase, 'win');
        const oldMonths = campaign.months;
        settleBattle(campaign, loss);
        assert.equal(campaign.months, oldMonths + 3);
        campaign.board = savedBoard;
        assert.equal(campaign.journey.rank, 'foundation');
      }
      const preview = finish(startBattle(id, campaign, true));
      const before = JSON.stringify(campaign);
      assert.equal(settleBattle(campaign, preview), '');
      assert.equal(JSON.stringify(campaign), before);
      const battle = finish(startBattle(id, campaign));
      assert.equal(battle.phase, 'win', id + ' / ' + road);
      assert.ok(settleBattle(campaign, battle));
      assert.equal(settleBattle(campaign, battle), '');
      restoreJourney(restoreGrowth(campaign));
    }
    assert.equal(campaign.journey.rank, 'nascent');
    assert.ok(age(campaign) >= 178);
    assert.ok(canBattle(campaign, 'lanternTide'));
    assert.ok(canBattle(campaign, 'lanternMoon'));
    assert.deepEqual(campaign.conclusion, archive);
  }
});

test('an ended penniless mortal can recover without reopening the first chapter or buying medicine', () => {
  const campaign = newCampaign();
  advanceOpening(campaign, 'lesson');
  advanceOpening(campaign, 'guard');
  makeChoice(campaign, 'essence', 'gift');
  advanceTime(campaign, 720, false);
  const ending = conclude(campaign);
  assert.ok(continueJourney(campaign));
  assert.equal(campaign.journey.rank, 'recover');
  campaign.stones = 0;
  campaign.favor = 0;
  makeChoice(campaign, 'market', 'work');
  makeChoice(campaign, 'kiln', 'share');
  assert.ok(exchangeMedicine(campaign, true));
  for (const months of [120, 120]) advanceTime(campaign, months);
  assert.ok(breakthrough(campaign));
  assert.equal(campaign.board.length, 8);
  assert.equal(campaign.journey.rank, 'foundation');
  assert.equal(campaign.conclusion, ending);
});

test('the eight new relics offer engravings and both starter kits can be used at four slots', () => {
  assert.equal(NEW_RELICS.length, 8);
  for (const path of ['talisman','thunder']) {
    const campaign = newCampaign(path);
    advanceOpening(campaign, 'lesson');
    advanceOpening(campaign, 'guard');
    makeChoice(campaign, 'essence', 'drink');
    assert.ok(learnNewPath(campaign, path));
    assert.equal(learnNewPath(campaign, path), false);
    assert.equal(pathStudy(campaign, path).points, 2);
    resolveEncounter(campaign, 'first', 'leave');
    campaign.path = path;
    campaign.board = presetsFor(campaign)[path].board;
    assert.ok(!boardError(campaign.board, campaign));
    assert.equal(runBattle('toad', campaign).phase, 'win');
    campaign.stones = 70;
    campaign.growth.sand = 40;
    for (const id of NEW_RELICS) {
      if (!campaign.inventory[id]) addRelic(campaign, id);
      assert.equal(ITEMS[id].single, undefined);
      assert.ok(refineRelic(campaign, id));
      assert.ok(refineRelic(campaign, id));
      const [trait] = relicGrowth(campaign, id).affixes;
      assert.equal(relicGrowth(campaign, id).affixes.length, 2);
      assert.ok(refineRelic(campaign, id, trait));
      assert.ok(!relicGrowth(campaign, id).affixes.includes(trait));
    }
  }
});

test('a delayed sigil follows its own source slot and only truly early ink activates the torrent branch', () => {
  const campaign = newJourneyTrial('gold', 'talisman');
  campaign.growth.study.talisman.branch = 'torrent';
  campaign.growth.gear.paper = { rank:1, affixes:['rain'] };
  campaign.board = ['paper','ink',null,null,null,null,null,null];
  const early = runBattle('pass', campaign);
  assert.ok(early.events.some(row => row.key === 'talisman/torrent' && row.turn === 2));
  assert.ok(early.events.some(row => row.key === 'paper/rain' && row.slot === 0));
  assert.equal(early.events.filter(row => row.turn === 2 && row.effect === 'sigil').length, 1);
  campaign.board = ['paper',null,'ink',null,null,null,null,null];
  const timed = runBattle('pass', campaign);
  assert.ok(timed.events.some(row => row.effect === 'sigil' && row.turn === 3));
  assert.ok(!timed.events.some(row => row.key === 'talisman/torrent'));
  campaign.growth.study.talisman.branch = 'binding';
  assert.ok(runBattle('pass', campaign).events.some(row => row.metric === 'drain' && row.key === 'talisman/binding'));
});

test('thunder caps stored charge, expends it once, and either branch changes the same cast', () => {
  const campaign = newJourneyTrial('gold', 'thunder');
  campaign.board = ['coil','pin',null,'bolt',null,null,null,null];
  campaign.spiritSlot = null;
  tuneJourney(campaign, 'bond', null);
  campaign.growth.gear.bolt = { rank:1, affixes:['spark'] };
  const sting = runBattle('lanternMoon', campaign);
  assert.ok(sting.events.some(row => row.type === 'volts' && row.item === 'pin' && row.amount === 3));
  assert.ok(sting.events.some(row => row.key === 'bolt/spark' && row.turn === 4));
  assert.equal(sting.events.filter(row => row.key === 'thunder/tempest').length, 1);
  campaign.growth.study.thunder.branch = 'conserve';
  const conserve = runBattle('lanternMoon', campaign);
  assert.ok(conserve.events.some(row => row.key === 'thunder/conserve' && row.amount === 2));
  assert.ok(!conserve.events.some(row => row.key === 'thunder/tempest'));
  assert.ok(conserve.you.volts <= 3);
});

test('bond tuning stays locked, misses if off-board or dry, and never recurs on a second cycle', () => {
  const campaign = newJourneyTrial('gold', 'thunder');
  campaign.board = ['bolt',null,null,null,null,null,null,null];
  campaign.spiritSlot = null;
  assert.ok(tuneJourney(campaign, 'bond', 'bolt'));
  assert.ok(tuneJourney(campaign, 'mode', 'ward'));
  const battle = startBattle('lanternMoon', campaign, true);
  battle.you.qi = 1;
  stepBattle(battle);
  assert.ok(!battle.you.bondUsed);
  tuneJourney(campaign, 'mode', 'breath');
  finish(battle);
  assert.equal(battle.events.filter(row => row.power === 'bond').length, 1);
  assert.equal(battle.events.find(row => row.power === 'bond').turn, 9);
  assert.equal(battle.events.find(row => row.power === 'bond').amount, 14);
  campaign.board = Array(8).fill(null);
  assert.equal(startBattle('steles', campaign).realm.bond, null);
});

test('a clone consumes one qi only on the chosen first cycle beat and cannot strike after simultaneous death', () => {
  const campaign = newJourneyTrial('nascent', 'thunder');
  campaign.board = ['bolt',null,null,null,null,null,null,null];
  campaign.spiritSlot = null;
  tuneJourney(campaign, 'bond', null);
  tuneJourney(campaign, 'echo', { kind:'strike', slot:0 });
  const dry = runBattle('lanternMoon', campaign);
  assert.equal(dry.events.filter(row => row.power === 'echo').length, 1);
  assert.ok(dry.events.some(row => row.power === 'echo' && row.missed));
  const battle = startBattle('lanternMoon', campaign, true);
  battle.foe.board[0] = 'hollow';
  battle.you.hp = 10;
  battle.foe.hp = 10;
  battle.you.qi = 3;
  stepBattle(battle);
  assert.equal(battle.phase, 'draw');
  assert.ok(!battle.events.some(row => row.power === 'echo'));
  tuneJourney(campaign, 'echo', { kind:'guard', slot:0 });
  const guarded = startBattle('lanternMoon', campaign, true);
  guarded.you.qi = 3;
  guarded.foe.board[0] = 'hollow';
  stepBattle(guarded);
  assert.equal(guarded.you.qi, 0);
  assert.equal(guarded.you.maxHp - guarded.you.hp, 6);
  assert.equal(restoreBattleRealm({ rank:'nascent', echo:{slot:8,kind:'guard'} }, campaign.board).echo, null);
});

test('all five schools win a late fight and preview, saved runtime and replay retain matching power events', () => {
  for (const path of Object.keys(JOURNEY_PRESETS)) {
    const campaign = newJourneyTrial('nascent', path);
    const preview = predict(campaign, 'lantern');
    const live = startBattle('lantern', campaign, true);
    for (let turn = 0; turn < 4; turn++) stepBattle(live);
    const restored = finish(JSON.parse(JSON.stringify(live)));
    const played = finish(live);
    const replay = finish(replayBattle(played));
    assert.equal(played.phase, 'win', path);
    assert.deepEqual(replay.events, played.events);
    assert.equal(JSON.stringify(restored.events), JSON.stringify(played.events));
    assert.deepEqual(preview.first.flatMap(row => row.powers), played.events.filter(row =>
      row.turn <= 8 && ['realm','sigil','volts'].includes(row.type)));
  }
});

for (const [name, result] of Object.entries(runSelfTests())) {
  test(name, () => assert.ok(result.pass, result.detail));
}

const playerId = 'player-1';

function legacyCampaign() {
  const campaign = newCampaign();
  delete campaign.progression;
  delete campaign.spiritSlot;
  campaign.inventory = { vine: 1, mirror: 1 };
  campaign.board = ['vine', null, 'mirror', null, null, null, null, null];
  return campaign;
}

test('the reference campaign reaches Foundation and the ending at age seventy-six', () => {
  let state = setup(null, [playerId]);
  for (const { action } of referenceRoute()) {
    if (validateAction(state, playerId, action)) state = applyAction(state, playerId, action);
  }
  assert.deepEqual(isGameOver(state), { over: true, winners: [playerId] });
  const view = viewFor(state);
  assert.equal(view.age, 76);
  assert.equal(view.foundation, true);
  assert.equal(view.phase, 'ending');
});

test('a fresh campaign waits for the player at age sixteen', () => {
  const state = setup(null, [playerId]);
  assert.equal(validateAction(state, playerId, { type: 'beat' }), false);
  assert.deepEqual(isGameOver(state), { over: false, winners: [] });
  assert.equal(viewFor(state).age, 16);
});

const outcomes = battle => playerTurnOutcomes(battle).map(({ type, slot, item }) => [type, slot, item]);

test('current outcomes repeat over two opening slots and replay from the same start', () => {
  const campaign = newCampaign();
  const battle = startBattle('lesson', campaign);
  assert.deepEqual(outcomes(battle), []);
  const firstThree = [[['cast', 0, 'twig']], [['qi', 1, null]], [['cast', 0, 'twig']]];
  for (const expected of firstThree) assert.deepEqual(outcomes(stepBattle(battle)), expected);
  assert.equal(battle.phase, 'win');
  assert.deepEqual(battle.history.map(row => row.qi), [1, 2, 1]);
  assert.equal(battle.events.some(event => event.turn === 3 && event.side === 'foe' && event.item === 'reeds'), true);
  const replay = replayBattle(battle);
  for (const expected of firstThree) assert.deepEqual(outcomes(stepBattle(replay)), expected);
  assert.deepEqual(replay.events, battle.events);
  const reversed = { ...campaign, board: presetsFor(campaign).breathe.board };
  const retry = runBattle('lesson', reversed);
  assert.deepEqual(retry.events.filter(event => event.side === 'you' && event.type === 'cast').map(event => event.turn), [2, 4]);
});

test('opening retries do not pay out or grow the board until the player continues', () => {
  const campaign = newCampaign();
  campaign.board = [null, null];
  const loss = startBattle('lesson', campaign);
  while (loss.phase === 'playing') stepBattle(loss);
  const before = JSON.stringify(campaign);
  assert.notEqual(loss.phase, 'win');
  settleBattle(campaign, loss);
  assert.equal(JSON.stringify(campaign), before);
  assert.match(advanceOpening(campaign, 'lesson'), /第三格/);
  assert.equal(campaign.board.length, 3);
  assert.equal(campaign.inventory.mirror, 1);
  assert.equal(advanceOpening(campaign, 'lesson'), '');
  for (const [id, blocked] of [['guard', 21], ['early', undefined]]) {
    campaign.board = presetsFor(campaign)[id].board;
    const guard = runBattle('guard', campaign);
    assert.equal(guard.events.find(event => event.type === 'block' && event.turn === 3)?.amount, blocked);
    assert.equal(battleSlot(guard), 2);
  }
  assert.match(advanceOpening(campaign, 'guard'), /第四格/);
  assert.equal(campaign.board.length, 4);
});

test('both four-slot styles finish the seedling encounter and open the sixth slot', () => {
  for (const preset of ['sword', 'swarm']) {
    const campaign = newCampaign();
    advanceOpening(campaign, 'lesson');
    advanceOpening(campaign, 'guard');
    makeChoice(campaign, 'essence', 'gift');
    campaign.board = presetsFor(campaign)[preset].board;
    const fight = startBattle('toad', campaign);
    while (fight.phase === 'playing') stepBattle(fight);
    assert.equal(fight.phase, 'win');
    assert.ok(fight.events.some(event => event.side === 'you' && event.turn === 5 && event.slot === 0));
    assert.match(settleBattle(campaign, fight), /第五、六格/);
    assert.equal(campaign.board.length, 6);
    assert.equal(campaign.inventory.stone, 1);
  }
});

test('moving one spirit mark changes a six-slot cast, and preview, replay and spent spells agree', () => {
  const campaign = newCampaign();
  advanceOpening(campaign, 'lesson');
  advanceOpening(campaign, 'guard');
  makeChoice(campaign, 'essence', 'feed');
  advanceTime(campaign, 120);
  makeChoice(campaign, 'market', 'bid');
  advanceTime(campaign, 120);
  makeChoice(campaign, 'kiln', 'share');
  advanceTime(campaign, 120);
  campaign.board = ['hive', null, 'bell', null, 'drum', 'thunder'];
  assert.equal(predict(campaign, 'crane').first[5].missing, 1);
  const before = runBattle('crane', campaign);
  assert.equal(before.events.find(event => event.turn === 6 && event.side === 'you').type, 'dry');
  assert.equal(attune(campaign, 3), true);
  assert.equal(predict(campaign, 'crane').first[3].amount, 2);
  assert.equal(predict(campaign, 'crane').first[5].type, 'cast');
  const after = runBattle('crane', campaign);
  assert.ok(after.events.some(event => event.turn === 6 && event.type === 'cast' && event.item === 'thunder'));
  const replay = replayBattle(after);
  while (replay.phase === 'playing') stepBattle(replay);
  assert.deepEqual(replay.events, after.events);
  assert.equal(attune(campaign, 1), true);
  assert.equal(campaign.spiritSlot, 1);
  assert.equal(attune(campaign, 1), true);
  assert.equal(campaign.spiritSlot, null);
  campaign.board = ['stone', null, null, 'thunder', null, null];
  assert.equal(predict(campaign, 'kiln').first[1].type, 'cast');
  assert.equal(predict(campaign, 'kiln').next[3].type, 'qi');
});

function sixSlots() {
  const campaign = newCampaign();
  advanceOpening(campaign, 'lesson');
  advanceOpening(campaign, 'guard');
  expandBoard(campaign, 6);
  return campaign;
}

test('seedling recaps distinguish a full-health loss, a same-beat knockout, and a protected harvest', () => {
  const campaign = newCampaign();
  advanceOpening(campaign, 'lesson');
  advanceOpening(campaign, 'guard');
  makeChoice(campaign, 'essence', 'feed');
  campaign.board = ['twig', null, 'mirror', null];
  const lost = runBattle('toad', campaign);
  const recap = battleReview(lost, campaign);
  assert.deepEqual(battleSummary(lost), { id: 'toad', size: 4, turn: 6, phase: 'loss', hpLost: 0, crop: 0, foeHp: 30 });
  assert.equal(recap.slot, 1);
  assert.match(recap.text, /最后一株被吞.*仍满血.*30/);
  assert.match(recap.advice, /蜂鼓守苗/);
  assert.doesNotMatch(recap.text + recap.advice, /蜂群离场|石傀/);
  // Old chronicles stored the crop event without a target and used the same text for every bite.
  const archived = { ...lost, events: lost.events.map(event => event.type === 'crop' ?
    { turn: event.turn, side: event.side, type: 'crop', text: '蜂群已离场，石蟾吞掉一株药苗。' } : event) };
  assert.deepEqual(battleReview(archived, campaign), recap);

  campaign.board = presetsFor(campaign).sword.board;
  const sword = runBattle('toad', campaign);
  assert.deepEqual([sword.phase, sword.turn, sword.crop], ['win', 6, 0]);
  assert.match(battleReview(sword, campaign).text, /第2格的青竹剑.*同息药苗耗尽/);
  assert.match(battleMoment(sword).text, /同息击倒/);

  campaign.board = presetsFor(campaign).swarm.board;
  const hive = runBattle('toad', campaign);
  assert.deepEqual([hive.reason, hive.turn, hive.crop], ['guarded', 8, 2]);
  assert.match(battleMoment(hive, 6).text, /扑蜂.*保住/);
  assert.match(battleReview(hive, campaign).text, /守到第8息.*2 株/);
});

test('the mirror recap and impact cue reflect when the shield actually blocks bamboo', () => {
  const campaign = newCampaign();
  advanceOpening(campaign, 'lesson');
  const presets = presetsFor(campaign);
  campaign.board = presets.early.board;
  const early = runBattle('guard', campaign);
  assert.equal(early.you.hp, 65);
  assert.match(battleMoment(early, 3).text, /镜光已散.*21/);
  assert.match(battleReview(early, campaign).advice, /第二格或第三格/);

  campaign.board = presets.guard.board;
  const timely = runBattle('guard', campaign);
  assert.equal(timely.you.hp, 86);
  assert.match(battleMoment(timely, 3).text, /完美格挡.*21/);
  assert.match(battleReview(timely, campaign).text, /第3格镜光挡住第3息/);

  campaign.board = ['twig', 'mirror', null];
  const covered = runBattle('guard', campaign);
  assert.equal(covered.you.hp, 86);
  assert.match(battleMoment(covered, 3).text, /镜光挡住竹哨.*21/);
});

test('moving the one mark from an empty slot to the heavy sword changes a dry beat into a cast', () => {
  const fresh = setup(null, [playerId]);
  assert.equal(attune(fresh.campaign, 0), false);
  assert.equal(validateAction(fresh, playerId, { type: 'attune', slot: 0 }), false);
  const campaign = sixSlots();
  campaign.board = ['twig', 'vine', null, null, null, null];
  assert.equal(attune(campaign, 3), true);
  assert.equal(predict(campaign, 'kiln').first[1].missing, 1);
  assert.equal(predict(campaign, 'kiln').first[3].amount, 2);
  assert.equal(attune(campaign, 1), true);
  const forecast = predict(campaign, 'kiln').first;
  assert.deepEqual([forecast[1].type, forecast[1].amount, forecast[1].qi, forecast[3].amount], ['cast', -1, 0, 1]);

  const first = runBattle('kiln', campaign);
  assert.ok(first.events.some(event => event.type === 'cast' && event.item === 'vine' && event.turn === 2 &&
    event.amount === -1 && event.text.includes('聚灵印减1')));
  const replay = replayBattle(first);
  while (replay.phase === 'playing') stepBattle(replay);
  assert.deepEqual(replay.events, first.events);
  assert.deepEqual(replay.history, first.history);

  assert.equal(attune(campaign, 1), true);
  assert.equal(campaign.spiritSlot, null);
  assert.equal(predict(campaign, 'kiln').first[1].missing, 1);
  assert.equal(attune(campaign, 1), true);
  campaign.board = arrange(campaign, 1, 0).board;
  assert.equal(campaign.spiritSlot, 1, 'Swapping relics keeps the mark on its slot');
  assert.equal(castCost(campaign, 1, 'twig'), 1, 'The minimum cost is one');
  campaign.board = arrange(campaign, 1, null).board;
  assert.equal(predict(campaign, 'kiln').first[1].amount, 2);

  const state = { player: playerId, campaign, battle: null };
  applyAction(state, playerId, { type: 'preset', id: 'stone' });
  assert.equal(campaign.spiritSlot, 1);
  assert.equal(predict(campaign, 'kiln').first[1].amount, -1);
  assert.equal(attune(campaign, null), true);
  assert.equal(campaign.spiritSlot, null);
});

test('either half of a large relic discounts settlement once, including across the cycle boundary', () => {
  const campaign = sixSlots();
  campaign.inventory.flag = 1;
  campaign.board = ['twig', null, 'flag', null, null, null];
  assert.equal(predict(campaign, 'kiln').first[3].missing, 1);
  for (const mark of [2, 3]) {
    assert.equal(attune(campaign, mark), true);
    const forecast = predict(campaign, 'kiln').first;
    assert.deepEqual([forecast[2].type, forecast[2].qi, forecast[3].type, forecast[3].amount, forecast[3].qi],
      ['charge', 2, 'cast', -2, 0]);
  }
  campaign.board = [null, 'twig', null, null, null, 'flag'];
  assert.equal(attune(campaign, 5), true);
  let forecast = predict(campaign, 'kiln');
  assert.equal(forecast.first[0].type, 'empty');
  assert.equal(forecast.next[0].amount, -2);
  assert.equal(attune(campaign, 0), true);
  forecast = predict(campaign, 'kiln');
  assert.equal(forecast.next[0].amount, -2);
});

test('a marked talisman pays one, recovers two once spent, and leaves earlier replays unchanged', () => {
  const campaign = sixSlots();
  campaign.inventory.thunder = 1;
  campaign.board = ['thunder', 'vine', null, 'twig', null, 'mirror'];
  assert.equal(attune(campaign, 0), true);
  const modern = startBattle('kiln', campaign);
  const oldReplay = replayBattle({ ...modern, rules: 3 });
  for (let turn = 1; turn <= 7; turn++) {
    stepBattle(modern);
    stepBattle(oldReplay);
    if (turn === 1) {
      assert.equal(playerTurnOutcomes(modern)[0].amount, -1);
      assert.equal(modern.you.qi, 1);
    }
  }
  assert.deepEqual([playerTurnOutcomes(modern)[0].amount, modern.you.qi], [2, 3]);
  assert.deepEqual([playerTurnOutcomes(oldReplay)[0].amount, oldReplay.you.qi], [1, 2]);
  campaign.board = ['twig', 'vine', null, null, null, null];
  assert.equal(attune(campaign, 1), true);
  const oldSword = replayBattle({ ...startBattle('kiln', campaign), rules: 3 });
  stepBattle(oldSword);
  assert.deepEqual(outcomes(stepBattle(oldSword)), [['dry', 1, 'vine']]);
});

test('medicine routes and the eight-slot rematch preserve branch progress and legacy boards', () => {
  for (const essence of ['drink', 'feed', 'gift']) {
    const campaign = newCampaign();
    advanceOpening(campaign, 'lesson');
    advanceOpening(campaign, 'guard');
    makeChoice(campaign, 'essence', essence);
    advanceTime(campaign, 120);
    makeChoice(campaign, 'market', 'work');
    advanceTime(campaign, 120);
    makeChoice(campaign, 'kiln', essence === 'drink' ? 'keep' : 'share');
    advanceTime(campaign, 120);
    assert.equal(campaign.board.length, 6);
    assert.equal(exchangeMedicine(campaign, essence === 'drink'), true);
    assert.equal(breakthrough(campaign), true);
    assert.equal(campaign.board.length, 8);
    const rematch = startBattle('rival', campaign);
    assert.equal(rematch.foe.units[0].kind, 'guard');
    assert.equal(rematch.foe.board[5], 'surge');
    campaign.board = presetsFor(campaign).counter.board;
    const fight = runBattle('rival', campaign);
    assert.equal(fight.phase, 'win');
    assert.ok(fight.events.some(event => event.type === 'phase'));
    assert.ok(fight.events.some(event => event.side === 'you' && event.turn >= 8 && event.slot === 7));
  }
  const campaign = legacyCampaign();
  const original = campaign.board.slice();
  campaign.cultivation = 100;
  campaign.months = 360;
  campaign.medicine = '药';
  assert.equal(breakthrough(campaign), true);
  assert.deepEqual(campaign.board, original);
  assert.equal(startBattle('rival', campaign).foe.units.length, 0);
});

test('insufficient qi and no active target leave the slot uncast', () => {
  const campaign = newCampaign();
  campaign.board = ['vine', 'mirror', 'drum', null, null, null, null, null];
  const battle = startBattle('lesson', campaign);
  stepBattle(battle);
  assert.deepEqual(outcomes(stepBattle(battle)), [['dry', 1, 'mirror']]);
  assert.equal(playerTurnOutcomes(battle)[0].missing, 1);
  assert.deepEqual(outcomes(stepBattle(battle)), [['empty', 2, 'drum']]);
  assert.equal(playerTurnOutcomes(battle)[0].reason, 'no-target');
});

test('automatic recall highlights its own slot alongside the scheduled cast', () => {
  const campaign = newCampaign();
  campaign.foundation = true;
  campaign.response = 'recall';
  campaign.board = ['hive', null, null, 'mirror', 'bell', null, null, null];
  const battle = startBattle('crane', campaign);
  while (battle.turn < 4) stepBattle(battle);
  assert.deepEqual(outcomes(battle), [['cast', 4, 'bell'], ['cast', 3, 'mirror']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['skip', 4, 'bell']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['qi', 5, null]]);
  assert.equal(battle.events.some(event => event.turn === 6 && event.type === 'return'), true);
});

test('a wrapped relic charges before casting and a used talisman recovers qi', () => {
  const campaign = newCampaign();
  campaign.board = [null, 'thunder', null, null, null, null, null, 'stone'];
  const battle = startBattle('kiln', campaign);
  assert.deepEqual(outcomes(stepBattle(battle)), [['empty', 0, 'stone']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['cast', 1, 'thunder']]);
  while (battle.turn < 8) stepBattle(battle);
  assert.deepEqual(outcomes(battle), [['charge', 7, 'stone']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['cast', 0, 'stone']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['qi', 1, 'thunder']]);
});

const links = (battle, name) => battle.events.filter(event => event.type === 'link' && event.link === name);
const at = (battle, turn) => battle.events.filter(event => event.turn === turn);

test('a mirror hit primes the next two beats, and a folded sword shatters the new shield', () => {
  const trial = newTrial('sword');
  trial.board = ['vine', null, null, null, 'tide', null, null, 'mirror'];
  const fight = runBattle('reedscreen', trial);
  assert.deepEqual(links(fight, 'sword').map(event => [event.turn, event.slots]), [[9, [7, 0]]]);
  assert.ok(at(fight, 9).some(event => event.type === 'shatter' && event.side === 'foe'));
  assert.ok(at(fight, 9).some(event => event.effect === 'sword' && event.folded && event.amount === 30));
  trial.board = arrange(trial, 7, 1).board;
  const expiry = runBattle('reedscreen', trial);
  assert.ok(at(expiry, 2).filter(event => event.side === 'you').every(event => event.type !== 'link'));
  assert.ok(at(expiry, 9).every(event => !event.folded));
});

test('a dry sword cannot fold, and guarding and striking in the same beat is too early', () => {
  const campaign = legacyCampaign();
  campaign.board = [null, null, 'mirror', 'vine', null, null, null, null];
  const ready = runBattle('lesson', campaign);
  assert.equal(links(ready, 'sword')[0].turn, 4);
  assert.match(reviewBattle(ready), /照水折锋/);

  campaign.board = ['vine', null, 'mirror', 'tide', null, null, null, null];
  const dry = runBattle('lesson', campaign);
  assert.ok(at(dry, 4).some(event => event.type === 'dry' && event.item === 'tide'));
  assert.deepEqual(links(dry, 'sword'), []);

  campaign.board = [null, 'mirror', 'vine', null, null, null, null, null];
  const simultaneous = runBattle('lesson', campaign);
  assert.ok(at(simultaneous, 3).some(event => event.type === 'block'));
  assert.deepEqual(links(simultaneous, 'sword'), []);

  campaign.board = [null, null, 'mirror', null, null, null, 'vine', null];
  assert.deepEqual(links(runBattle('lesson', campaign), 'sword'), []);
});

test('returning bees use the additional drum attacks to flank, and open the guard for one beat', () => {
  const trial = newTrial('swarm');
  const fight = runBattle('reedscreen', trial);
  const first = links(fight, 'swarm')[0];
  assert.deepEqual([first.turn, first.slots], [5, [2, 4]]);
  const current = at(fight, 5);
  assert.ok(current.some(event => event.type === 'intercept' && event.unit === 1));
  assert.equal(current.filter(event => event.effect === 'split' && event.target === 'body').length, 3);
  assert.ok(at(fight, 6).some(event => event.effect === 'bee' && event.target === 'body'));
  assert.ok(at(fight, 7).some(event => event.type === 'intercept' && event.unit === 1));
  assert.equal(fight.phase, 'win');

  trial.board = arrange(trial, 2, 4).board;
  const noShelter = runBattle('reedscreen', trial);
  assert.ok(at(noShelter, 4).some(event => event.type === 'gale' && event.count === 3));
  assert.deepEqual(links(noShelter, 'swarm'), []);
  assert.notEqual(noShelter.phase, 'win');

  const lateDrum = newTrial();
  lateDrum.board = arrange(lateDrum, 4, 5).board;
  assert.deepEqual(links(runBattle('reedscreen', lateDrum), 'swarm'), []);
  const sealed = startBattle('reedscreen', newTrial());
  while (sealed.turn < 4) stepBattle(sealed);
  sealed.you.sealUntil = 5;
  stepBattle(sealed);
  assert.ok(at(sealed, 5).some(event => event.item === 'drum' && event.type === 'sealed'));
  assert.deepEqual(links(sealed, 'swarm'), []);
});

test('a stone that survives a guard hit breaks the heavy attack, and moving the flag misses the window', () => {
  const trial = newTrial('stone');
  const fight = runBattle('furnace', trial);
  assert.equal(fight.phase, 'win');
  assert.equal(fight.you.hp, 90);
  assert.deepEqual(links(fight, 'stone').map(event => event.turn), [6, 14]);
  assert.deepEqual(fight.events.filter(event => event.type === 'interrupt').map(event => event.turn), [6, 14]);
  assert.ok(fight.events.some(event => event.type === 'phase'));
  assert.ok(fight.events.every(event => event.effect !== 'hammer'));
  assert.ok(at(fight, 6).some(event => event.effect === 'quake' && event.amount === 28));

  trial.board = arrange(trial, 4, 5).board;
  const late = runBattle('furnace', trial);
  assert.notEqual(late.phase, 'win');
  assert.ok(at(late, 6).some(event => event.effect === 'hammer' && event.target !== 'body'));
  assert.deepEqual(links(late, 'stone'), []);

  const fragile = newTrial('stone');
  const battle = startBattle('furnace', fragile);
  while (battle.turn < 3) stepBattle(battle);
  battle.you.units[0].hp = 24;
  while (battle.turn < 6) stepBattle(battle);
  assert.deepEqual(links(battle, 'stone'), [], 'A destroyed puppet cannot contribute');
  assert.ok(at(battle, 6).some(event => event.effect === 'hammer' && event.target === 'body'));
});

test('the main encounters also resolve the new combinations and keep the old routes', () => {
  const stone = newTrial('stone');
  assert.equal(links(runBattle('kiln', stone), 'stone')[0].turn, 6);
  const bees = newTrial('swarm');
  assert.equal(links(runBattle('crane', bees), 'swarm')[0].turn, 5);
  const legacy = startBattle('lesson', legacyCampaign());
  delete legacy.rules;
  stepBattle(legacy);
  const restored = JSON.parse(JSON.stringify(legacy));
  while (restored.phase === 'playing') stepBattle(restored);
  assert.equal(restored.phase, 'win');
  assert.deepEqual(links(restored, 'sword'), []);
});

test('each challenger has two winning plans with distinct tradeoffs', () => {
  assert.equal(runBattle('reedscreen', newTrial('sword')).phase, 'win');
  assert.equal(runBattle('reedscreen', newTrial('swarm')).phase, 'win');
  assert.equal(runBattle('furnace', newTrial('swarm')).phase, 'loss');
  assert.equal(runBattle('reedscreen', newTrial('stone')).phase, 'draw');
  const swords = newTrial('sword');
  swords.board = [null, null, 'mirror', null, 'vine', null, 'thunder', 'tide'];
  const win = runBattle('furnace', swords);
  assert.equal(boardError(swords.board, swords), '');
  assert.equal(win.phase, 'win');
  assert.ok(win.you.hp < 40 && win.events.some(event => event.effect === 'hammer' && event.target === 'body'));
});

test('trial fights and replays preserve their initial inputs and never settle into the chronicle', () => {
  const campaign = newCampaign();
  const saved = JSON.stringify(campaign);
  for (const [id, path] of [['reedscreen', 'swarm'], ['furnace', 'stone']]) {
    assert.equal(canBattle(campaign, id, true), false);
    const preset = newTrial(path);
    const original = JSON.stringify(preset);
    const battle = runBattle(id, preset);
    assert.deepEqual(runBattle(id, preset), battle);
    const replay = replayBattle(battle);
    while (replay.phase === 'playing') stepBattle(replay);
    assert.deepEqual(replay, battle);
    assert.equal(JSON.stringify(preset), original);
    assert.equal(settleBattle(campaign, battle), '');
    assert.equal(settleBattle(campaign, { ...battle, practice: false }), '');
  }
  assert.equal(JSON.stringify(campaign), saved);
});

const seasoned = (seed = 'test-growth', option = 'blade') => {
  const campaign = newCampaign(seed);
  advanceOpening(campaign, 'lesson');
  advanceOpening(campaign, 'guard');
  makeChoice(campaign, 'essence', 'drink');
  resolveEncounter(campaign, 'first', option);
  return campaign;
};

const finish = battle => {
  while (battle.phase === 'playing') stepBattle(battle);
  return battle;
};

test('the first encounter appears after essence, survives reload, and settles only once', () => {
  const campaign = newCampaign('one');
  advanceOpening(campaign, 'lesson');
  assert.equal(encounterNow(campaign), null);
  advanceOpening(campaign, 'guard');
  assert.equal(encounterNow(campaign), null);
  makeChoice(campaign, 'essence', 'gift');
  const loaded = restoreGrowth(JSON.parse(JSON.stringify(campaign)));
  assert.deepEqual(encounterNow(loaded), encounterNow(campaign));
  assert.match(resolveEncounter(loaded, 'first', 'blade'), /青藤剑 良品「听空」/);
  const after = JSON.stringify(loaded);
  assert.equal(resolveEncounter(loaded, 'first', 'blade'), '');
  assert.equal(JSON.stringify(loaded), after);
  assert.equal(relicGrowth(loaded, 'vine').source.still, '渡头磨剑石');
});

test('early help returns as a single event after the later date, even on a legacy save', () => {
  const campaign = seasoned('echo', 'bees');
  advanceTime(campaign, 120);
  if (encounterNow(campaign)) resolveEncounter(campaign, encounterNow(campaign).id, 'leave');
  advanceTime(campaign, 120);
  assert.equal(encounterNow(campaign).id, 'echo');
  const loaded = restoreGrowth(JSON.parse(JSON.stringify(campaign)));
  assert.deepEqual(encounterNow(loaded), encounterNow(campaign));
  assert.match(resolveEncounter(loaded, 'echo', 'bell'), /归巢铃 良品「渡羽」/);
  assert.equal(resolveEncounter(loaded, 'echo', 'bell'), '');
  const oldRecord = structuredClone(loaded);
  delete oldRecord.growth;
  delete oldRecord.progression;
  oldRecord.board = [...oldRecord.board, null, null, null, null];
  const migrated = restoreGrowth(oldRecord);
  assert.equal(encounterNow(migrated).id, 'first');
  assert.equal(migrated.board.length, 8);
  assert.deepEqual(migrated.choice, loaded.choice);
});

test('twenty-four seeds produce distinct event sequences, with a fallback and a playable ending', () => {
  const encountered = new Set();
  const sequences = new Set();
  for (let seed = 0; seed < 24; seed++) {
    const campaign = seasoned(seed, seed % 3 === 0 ? 'bees' : seed % 3 === 1 ? 'blade' : 'leave');
    const order = [];
    const resolvePending = () => {
      const event = encounterNow(campaign);
      if (!event) return;
      assert.ok(!order.includes(event.id));
      assert.deepEqual(encounterNow(restoreGrowth(structuredClone(campaign))), event);
      order.push(event.id);
      encountered.add(event.id);
      const option = event.choices[seed % event.choices.length];
      assert.ok(resolveEncounter(campaign, event.id, option.affordable ? option.id : 'leave'));
    };
    for (let turn = 0; turn < 13 && !order.length; turn++) {
      travel(campaign, turn % 2 ? 'hills' : 'river');
      resolvePending();
    }
    assert.ok(order.length, 'eligible journeys must eventually yield an encounter');
    campaign.board = presetsFor(campaign)[seed % 2 ? 'sword' : 'swarm'].board;
    assert.equal(boardError(campaign.board, campaign), '');
    const had = campaign.months;
    const battle = finish(startBattle('toad', campaign));
    assert.equal(battle.phase, 'win');
    settleBattle(campaign, battle);
    assert.equal(campaign.months, had);
    assert.equal(campaign.board.length, 6);
    for (let turn = 0; turn < 100 && age(campaign) < 76; turn++) {
      if (pendingChoice(campaign)) {
        const event = pendingChoice(campaign);
        makeChoice(campaign, event, { market:'work', kiln:'share', boat:'repair' }[event]);
      } else if (turn % 3 === 0) travel(campaign, 'river');
      else if (turn % 3 === 1) travel(campaign, 'hills');
      else advanceTime(campaign, 36);
      resolvePending();
    }
    assert.ok(order.length >= 3, JSON.stringify(order));
    if (!campaign.medicine) assert.equal(exchangeMedicine(campaign, true), true);
    assert.equal(breakthrough(campaign), true);
    assert.equal(campaign.board.length, 8);
    assert.ok(conclude(campaign));
    sequences.add(order.join(','));
  }
  assert.ok(sequences.size >= 9);
  assert.ok(encountered.size >= 8, [...encountered].join(','));
});

test('quality and replacement preview are stable, duplicate gear preserves its unique inscriptions', () => {
  const campaign = seasoned();
  campaign.stones = 20;
  campaign.growth.sand = 10;
  const quote = previewRefine(campaign, 'vine');
  const clean = restoreGrowth(structuredClone(campaign));
  assert.deepEqual(previewRefine(clean, 'vine'), quote);
  assert.ok(refineRelic(campaign, 'vine'));
  const rare = relicGrowth(campaign, 'vine');
  assert.equal(rare.rank, 2);
  assert.equal(rare.affixes.length, 2);
  assert.ok(rare.affixes.includes('still'));
  assert.ok(rare.affixes.includes(quote.trait));
  const replace = previewRefine(campaign, 'vine', quote.trait);
  assert.ok(refineRelic(campaign, 'vine', quote.trait));
  assert.deepEqual(relicGrowth(campaign, 'vine').affixes, ['still', replace.trait]);
  const gear = structuredClone(relicGrowth(campaign, 'vine'));
  const before = campaign.growth.sand;
  addRelic(campaign, 'vine');
  assert.deepEqual(relicGrowth(campaign, 'vine'), gear);
  assert.equal(campaign.growth.sand, before + 1);
  assert.equal(previewRefine(campaign, 'thunder'), null);
  assert.equal(previewRefine(campaign, 'vine'), null);
});

test('sword encounter, real battle, first-win insight and chosen branch change the next fight', () => {
  const campaign = seasoned();
  campaign.board = presetsFor(campaign).sword.board;
  const first = finish(startBattle('toad', campaign));
  assert.match(settleBattle(campaign, first), /剑修心得 \+2/);
  assert.equal(pathStudy(campaign, 'sword').level, 2);
  assert.ok(first.events.some(event => event.key === 'vine/still' && event.amount === 7));
  const snapshot = JSON.stringify(campaign);
  assert.equal(settleBattle(campaign, first), '');
  assert.equal(settleBattle(campaign, finish(replayBattle(first))), '');
  assert.equal(JSON.stringify(campaign), snapshot);
  const formation = [null, 'vine', null, 'twig', 'thunder', null];
  campaign.board = formation;
  assert.ok(selectStudy(campaign, 'sword', 'edge'));
  const after = startBattle('toad', campaign, true);
  assert.ok(selectStudy(campaign, 'sword', 'reflection'));
  assert.deepEqual(after.growth.branch, 'edge');
  finish(after);
  assert.ok(after.events.some(event => event.key === 'sword/edge' && event.amount === 6));
  assert.deepEqual(finish(replayBattle(after)).events, after.events);
  assert.ok(!runBattle('toad', campaign).events.some(event => event.key === 'sword/edge'));
  advanceTime(campaign, 48);
  assert.equal(pathStudy(campaign, 'sword').level, 3);
});

test('swarm and stone cultivate separately, with actual branch effects and bounded progression', () => {
  const campaign = seasoned('swarm-and-stone', 'bees');
  selectStudy(campaign, 'swarm');
  campaign.board = presetsFor(campaign).swarm.board;
  const first = finish(startBattle('toad', campaign));
  assert.ok(first.events.some(event => event.key === 'hive/brood' && event.amount === 4));
  assert.ok(first.events.some(event => event.key === 'swarm/passive' && event.amount === 2));
  assert.match(settleBattle(campaign, first), /虫修心得 \+2/);
  selectStudy(campaign, 'swarm', 'returning');
  campaign.months = 360;
  addRelic(campaign, 'bell');
  addRelic(campaign, 'drum');
  campaign.board = ['hive', null, 'bell', null, 'drum', null];
  const bees = runBattle('crane', campaign);
  assert.ok(bees.events.some(event => event.key === 'swarm/returning' && event.turn === 5));
  selectStudy(campaign, 'stone');
  advanceTime(campaign, 48);
  assert.equal(pathStudy(campaign, 'stone').level, 2);
  selectStudy(campaign, 'stone', 'bulwark');
  campaign.board = ['stone', null, null, 'vine', null, null];
  const guarded = runBattle('kiln', campaign);
  assert.ok(guarded.events.some(event => event.key === 'stone/bulwark' && event.amount === 6));
  assert.equal(pathStudy(campaign, 'swarm').branch, 'returning');
  advanceTime(campaign, 120);
  assert.equal(pathStudy(campaign, 'stone').points, 8);
  assert.ok(runBattle('kiln', campaign).events.some(event => event.key === 'stone/bulwark' && event.amount === 10));
});

test('printed forecast agrees with growth, attunement, charge, a spent talisman and replay', () => {
  const campaign = seasoned();
  expandBoard(campaign, 6);
  campaign.growth.gear.stone = { rank:1, affixes:['reserve'], source:{ reserve:'fixture' }, work:0 };
  addRelic(campaign, 'seal');
  campaign.board = ['stone', null, 'seal', null, null, null];
  attune(campaign, 2);
  const forecast = predict(campaign, 'kiln');
  const battle = finish(startBattle('kiln', campaign, true));
  assert.ok(battle.events.some(event => event.key === 'stone/reserve' && event.amount === 1));
  assert.deepEqual(forecast.first.concat(forecast.next).map(row => row.qi), battle.history.slice(0,12).map(row => row.qi));
  assert.equal(forecast.next[2].type, 'qi');
  assert.equal(forecast.next[2].amount, 2);
  assert.deepEqual(finish(replayBattle(battle)).history, battle.history);
});

const saveRoundTrip = campaign => {
  const loaded = JSON.parse(JSON.stringify(campaign));
  restoreGrowth(loaded);
  restoreJourney(loaded);
  restoreFrontier(loaded);
  return loaded;
};

function fieldPlan(campaign, board, spiritSlot, bond, mode, echo, field, imprint) {
  assert.equal(boardError(board, campaign), '');
  campaign.board = board;
  campaign.spiritSlot = spiritSlot;
  campaign.tactic = 'flank';
  assert.ok(tuneJourney(campaign, 'bond', bond));
  assert.ok(tuneJourney(campaign, 'mode', mode));
  assert.ok(tuneJourney(campaign, 'echo', { kind:echo[0], slot:echo[1] }));
  if (field) assert.ok(tuneJourney(campaign, 'field', { kind:field[0], slot:field[1] }));
  if (imprint) assert.ok(tuneJourney(campaign, 'imprint', { item:imprint[0], slot:imprint[1] }));
}

function liveWin(campaign, id) {
  assert.ok(canBattle(campaign,id), id);
  const battle = finish(startBattle(id,campaign));
  assert.equal(battle.phase,'win', id + ' at ' + age(campaign) + ' with foe hp ' + battle.foe.hp);
  const result = settleBattle(campaign,battle);
  assert.ok(result);
  assert.equal(settleBattle(campaign,battle),'');
  return battle;
}

test('both choices in each new volume support the complete journey, rematches and a save round trip', () => {
  for (const route of ['river','ridge']) {
    let campaign = firstEnding();
    const oldEnding = structuredClone(campaign.conclusion);
    assert.ok(continueJourney(campaign));
    assert.ok(walkJourney(campaign, 'river'));
    assert.ok(applyJourneyPreset(campaign,'swarm'));
    campaign.tactic = 'flank';
    for (const id of ['steles','pass','hollowSky','lantern']) {
      if (id === 'hollowSky') assert.ok(walkJourney(campaign,'river'));
      liveWin(campaign,id);
    }
    campaign = saveRoundTrip(campaign);
    assert.equal(journeyStep(campaign).title,'灯下归来');
    assert.ok(continueBeyond(campaign));
    assert.equal(continueBeyond(campaign),false);
    assert.ok(walkJourney(campaign,route));
    assert.equal(journeyStep(campaign).rift,'marsh');
    assert.ok(joinSect(campaign,'fen'));
    const ferryFavor = campaign.favor;
    assert.ok(takeCommission(campaign,'survey'));
    assert.ok(enterRift(campaign,'marsh'));
    assert.ok(chooseRiftNode(campaign,'loot'));
    assert.ok(chooseRiftNode(campaign,route === 'river' ? 'rest' : 'omen'));
    assert.match(leaveRift(campaign),/苇井水纹/);
    assert.match(claimCommission(campaign),/门功 \+3/);
    assert.ok(learnLineage(campaign));
    assert.equal(campaign.favor,ferryFavor);
    const original = campaign.board;
    campaign.board = Array(8).fill(null);
    const failure = finish(startBattle('weave',campaign));
    assert.notEqual(failure.phase,'win');
    const before = campaign.months;
    settleBattle(campaign,failure);
    assert.equal(campaign.months,before + 3);
    campaign.board = original;
    fieldPlan(campaign,['hive',null,null,'mirror',null,'drum','tide',null],2,'tide','ward',['guard',3]);
    liveWin(campaign,'weave');
    campaign = saveRoundTrip(campaign);
    assert.equal(campaign.journey.rank,'spirit');
    fieldPlan(campaign,[null,'hive','mirror',null,'tide','stone',null,null],0,'mirror','breath',['guard',2],['breath',5]);
    const fieldBattle = liveWin(campaign,'tideGate');
    assert.deepEqual(fieldBattle.events.filter(event => event.power === 'field').map(event => event.turn),[6,7,8]);
    assert.ok(walkJourney(campaign,route));
    assert.ok(enterRift(campaign,'stars'));
    for (const node of ['loot','rest','loot','boss']) assert.ok(chooseRiftNode(campaign,node));
    campaign = saveRoundTrip(campaign);
    assert.equal(riftEncounter(campaign),'starsLord');
    fieldPlan(campaign,['hive',null,'stone',null,null,null,'tide','drum'],3,'stone','breath',['strike',3],['ward',1]);
    assert.ok(liveWin(campaign,'starsLord').events.some(event => event.type === 'terrain'));
    fieldPlan(campaign,['stone',null,'drum','hive',null,null,null,'moon'],0,'stone','breath',['guard',1],['ward',5]);
    liveWin(campaign,'seamGate');
    campaign = saveRoundTrip(campaign);
    assert.equal(campaign.journey.rank,'void');
    fieldPlan(campaign,['cloak','stone',null,null,null,'hive',null,'mirror'],1,'mirror','breath',['guard',2],['breath',1],['cloak',7]);
    const last = liveWin(campaign,'lastFerry');
    assert.equal(last.events.filter(event => event.power === 'imprint' && event.amount).length,1);
    assert.deepEqual(finish(replayBattle(last)).events,last.events);
    assert.ok(age(campaign) > 370);
    assert.deepEqual(campaign.conclusion,oldEnding);
    assert.ok(canBattle(campaign,'lanternTide'));
    fieldPlan(campaign,['stone',null,'hive',null,null,'cloak',null,'drum'],2,'drum','breath',['strike',6],['breath',5],['cloak',7]);
    liveWin(campaign,'finalSky');
    const best = structuredClone(campaign.frontier.best.finalSky);
    const stones = campaign.stones;
    liveWin(campaign,'finalSky');
    assert.equal(campaign.stones,stones + 1);
    assert.deepEqual(campaign.frontier.best.finalSky,best);
  }
});

test('all three sects accept the same path, reward two distinct contracts and retain paid records after switching', () => {
  const signatures = new Set();
  for (const id of Object.keys(SECTS)) {
    const campaign = newFrontierTrial();
    const { favor, path } = campaign;
    assert.ok(joinSect(campaign,id));
    assert.equal(sectRank(campaign.frontier.houses[id]),'记名');
    assert.equal(entryFee(campaign,'marsh'),id === 'fen' ? 0 : 2);
    assert.ok(takeCommission(campaign,'survey'));
    assert.ok(enterRift(campaign,'marsh'));
    assert.ok(chooseRiftNode(campaign,'loot'));
    assert.ok(chooseRiftNode(campaign,'rest'));
    assert.equal(riftVault(campaign.frontier.run).risk,0);
    assert.ok(leaveRift(campaign));
    assert.ok(claimCommission(campaign));
    assert.equal(claimCommission(campaign),'');
    assert.equal(takeCommission(campaign,'survey'),false);
    assert.ok(learnLineage(campaign));
    const battle = runBattle('lastFerry',campaign);
    const event = battle.events.find(entry => entry.power === 'lineage');
    assert.ok(event);
    signatures.add(event.text.split(' ')[0]);
    assert.ok(takeCommission(campaign,'duel'));
    assert.ok(enterRift(campaign,'marsh'));
    assert.ok(chooseRiftNode(campaign,'duel'));
    assert.ok(liveWin(campaign,'marshGuard'));
    assert.ok(leaveRift(campaign));
    assert.ok(claimCommission(campaign));
    assert.equal(sectRank(campaign.frontier.houses[id]),'内门');
    assert.equal(activeLineage(campaign).deep,true);
    const other = Object.keys(SECTS).find(candidate => candidate !== id);
    const balance = campaign.stones;
    assert.ok(joinSect(campaign,other));
    assert.equal(campaign.stones,balance - 4);
    assert.equal(activeLineage(campaign),null);
    assert.ok(joinSect(campaign,id));
    assert.equal(campaign.stones,balance - 8);
    assert.equal(activeLineage(campaign).deep,true);
    assert.equal(campaign.path,path);
    assert.equal(campaign.favor,favor);
  }
  assert.equal(signatures.size,3);
});

test('expedition choices survive serialization across 32 seeds per region and the next run uses a fresh seed', () => {
  for (const kind of Object.keys(RIFTS)) {
    const variation = new Set();
    for (let i=0;i<32;i++) {
      const campaign = newFrontierTrial();
      campaign.growth.seed = 'rift-check-' + i;
      assert.ok(enterRift(campaign,kind));
      const first = campaign.frontier.run.seed;
      const map = riftMap(campaign.frontier.run);
      variation.add(JSON.stringify(map));
      assert.ok(chooseRiftNode(campaign,'loot'));
      const outcome = riftVault(campaign.frontier.run);
      const loaded = structuredClone(campaign);
      restoreFrontier(loaded);
      assert.deepEqual(riftOptions(loaded),riftOptions(campaign));
      assert.deepEqual(riftVault(loaded.frontier.run),outcome);
      assert.ok(chooseRiftNode(loaded,i % 2 ? 'rest':'omen'));
      const stakes = riftVault(loaded.frontier.run);
      assert.ok(stakes.stones > 0);
      assert.ok(i % 2 ? stakes.risk < outcome.risk : stakes.risk > outcome.risk);
      const balance = loaded.stones;
      assert.ok(leaveRift(loaded));
      assert.equal(loaded.stones,balance + stakes.stones);
      assert.equal(leaveRift(loaded),'');
      assert.ok(enterRift(loaded,kind));
      assert.notEqual(loaded.frontier.run.seed,first);
    }
    assert.ok(variation.size >= 22);
  }
});

test('failure loses the unsettled bag, copied replays pay nothing, and a boss grants its first bonus only once', () => {
  const campaign = newFrontierTrial();
  const plan = campaign.board;
  assert.ok(enterRift(campaign,'marsh'));
  assert.ok(chooseRiftNode(campaign,'loot'));
  assert.ok(chooseRiftNode(campaign,'omen'));
  assert.ok(chooseRiftNode(campaign,'duel'));
  campaign.board = Array(8).fill(null);
  const before = campaign.stones;
  const lost = finish(startBattle('marshGuard',campaign));
  assert.notEqual(lost.phase,'win');
  assert.match(settleBattle(campaign,lost),/宝囊散落/);
  assert.equal(campaign.stones,before);
  assert.equal(campaign.frontier.run,null);
  assert.equal(campaign.frontier.marshSeal,false);
  campaign.board = plan;
  let stale;
  for (const first of [true,false]) {
    assert.ok(enterRift(campaign,'marsh'));
    for (const node of ['loot','rest','loot','boss']) assert.ok(chooseRiftNode(campaign,node));
    if (stale) assert.equal(settleBattle(campaign,{ ...stale, settled:false }),'');
    const expected = campaign.stones + riftVault(campaign.frontier.run).stones + (first ? 10 : 5);
    const battle = liveWin(campaign,'marshLord');
    assert.equal(campaign.stones,expected);
    assert.equal(campaign.frontier.marshSeal,true);
    assert.equal(campaign.frontier.cleared.marsh,true);
    assert.equal(settleBattle(campaign,finish(replayBattle(battle))),'');
    stale = battle;
  }
});

test('imprint and clone spend the same qi pool, preserve simultaneous results and never record a recursive cast', () => {
  const campaign = newFrontierTrial();
  campaign.board = ['twig','vine','tide',null,null,null,null,null];
  campaign.spiritSlot = null;
  fieldPlan(campaign,campaign.board,null,null,'breath',['guard',2],null,['twig',2]);
  let battle = startBattle('lastFerry',campaign);
  for (let i=0;i<3;i++) stepBattle(battle);
  const cast = battle.events.filter(event => event.power === 'imprint');
  assert.deepEqual(cast.map(event => Boolean(event.missed)),[false,true]);
  assert.equal(battle.events.some(event => event.power === 'echo' && event.missed),true);
  fieldPlan(campaign,['twig',null,null,null,null,null,null,null],null,null,'breath',['guard',2],['breath',0],['twig',2]);
  battle = startBattle('lastFerry',campaign);
  battle.foe.board = [null,null,'seam',null,null,null,null,null];
  battle.foe.units = [];
  stepBattle(battle);
  stepBattle(battle);
  battle.you.hp = 1;
  battle.foe.hp = 1;
  stepBattle(battle);
  assert.equal(battle.phase,'draw');
  assert.equal(battle.reason,'double');
  assert.equal(battle.events.filter(event => event.type === 'cast' && event.item === 'twig').length,1);
  assert.equal(battle.events.filter(event => event.power === 'imprint' && event.amount).length,1);
  const second = runBattle('lastFerry',campaign);
  assert.equal(second.events.filter(event => event.power === 'imprint' && event.timing === 'mark').length,1);
  const after = finish(replayBattle(second));
  assert.deepEqual(after.events,second.events);
});

test('a failed opening domain does not charge later, and one-beat realm wards expire independently of mirror', () => {
  const campaign = newFrontierTrial();
  fieldPlan(campaign,['twig','vine',null,null,null,null,null,null],null,null,'breath',['strike',0],['ward',1],['twig',3]);
  const missed = runBattle('lastFerry',campaign).events.filter(event => event.power === 'field');
  assert.equal(missed.length,1);
  assert.ok(missed[0].missed);
  fieldPlan(campaign,['mirror',null,null,null,null,null,null,null],null,null,'breath',['guard',7],['ward',0],['mirror',1]);
  const live = startBattle('lastFerry',campaign);
  for (let i=0;i<4;i++) stepBattle(live);
  assert.equal(live.you.pulseWard,0);
  assert.deepEqual(live.events.filter(event => event.power === 'field').map(event => event.turn),[1,2,3]);
});

test('inner disciples alternate repeatable patrols and can spend the earned balance after reload', () => {
  const campaign = newFrontierTrial();
  assert.ok(joinSect(campaign,'ridge'));
  assert.ok(takeCommission(campaign,'survey'));
  assert.ok(enterRift(campaign,'marsh'));
  assert.ok(chooseRiftNode(campaign,'loot'));
  assert.ok(chooseRiftNode(campaign,'rest'));
  leaveRift(campaign);
  claimCommission(campaign);
  assert.ok(learnLineage(campaign));
  assert.equal(patrolTarget(campaign),null);
  assert.ok(takeCommission(campaign,'duel'));
  assert.ok(enterRift(campaign,'marsh'));
  assert.ok(chooseRiftNode(campaign,'duel'));
  liveWin(campaign,'marshGuard');
  leaveRift(campaign);
  claimCommission(campaign);
  assert.equal(patrolTarget(campaign),'marsh');
  assert.ok(takeCommission(campaign,'patrol'));
  assert.ok(enterRift(campaign,'marsh'));
  for (const id of ['loot','rest','loot','boss']) assert.ok(chooseRiftNode(campaign,id));
  liveWin(campaign,'marshLord');
  assert.match(claimCommission(campaign),/值守完成/);
  assert.equal(claimCommission(campaign),'');
  assert.equal(patrolTarget(campaign),'stars');
  const powder = campaign.growth.sand;
  const house = campaign.frontier.houses.ridge;
  assert.ok(exchangeSectSand(campaign));
  assert.equal(campaign.growth.sand,powder + 1);
  const record = structuredClone(campaign);
  restoreFrontier(record);
  assert.deepEqual(record.frontier.houses.ridge,house);
});

function completedSky(campaign, id, practice = false) {
  const battle = startBattle(id, campaign, practice);
  while (battle.phase === 'playing') stepBattle(battle);
  return battle;
}

test('union links the current paying relic before imprint, spends once, and replaces independent echo', () => {
  const campaign = newSkyTrial('union');
  campaign.board = ['twig', null, 'vine', null, null, 'mirror', null, null];
  campaign.spiritSlot = 1;
  Object.assign(campaign.journey, { bond:null, field:null, echo:{ kind:'guard', slot:2 },
    imprint:{ item:'twig', slot:2 }, union:{ kind:'join', slot:2 } });
  const battle = completedSky(campaign, 'joinedCrossing');
  const events = battle.events.filter(event => event.side === 'you' && event.turn === 3);
  assert.deepEqual(events.filter(event => event.type === 'realm').map(event => [event.power, event.amount, Boolean(event.missed)]),
    [['union', 48, false], ['imprint', undefined, true]]);
  assert.equal(events.filter(event => event.type === 'cast').length, 1);
  assert.equal(battle.history[2].qi, 0);
  assert.deepEqual(predict(campaign, 'joinedCrossing').first[2].powers.filter(event => event.side === 'you' && event.type === 'realm'),
    events.filter(event => event.type === 'realm'));
  tuneJourney(campaign, 'union', null);
  assert.ok(completedSky(campaign, 'joinedCrossing').events.some(event => event.power === 'echo' && !event.missed));
});

test('two-slot relics combine on settlement and missing qi or a missing cast give distinct reports', () => {
  const campaign = newSkyTrial('union');
  campaign.board = [null, 'stone', null, null, null, 'vine', 'mirror', null];
  campaign.spiritSlot = null;
  Object.assign(campaign.journey, { bond:null, echo:null, field:null, imprint:null, union:{ kind:'join', slot:2 } });
  const combined = completedSky(campaign, 'joinedCrossing').events.find(event => event.power === 'union');
  assert.deepEqual([combined.item, combined.turn, combined.timing, combined.amount], ['stone', 3, 'ward', 42]);
  campaign.journey.union.slot = 1;
  assert.match(completedSky(campaign, 'joinedCrossing').events.find(event => event.power === 'union').text, /本格无成功/);
  campaign.board = ['vine', null, null, null, 'mirror', null, null, null];
  campaign.journey.union.slot = 0;
  assert.match(completedSky(campaign, 'joinedCrossing').events.find(event => event.power === 'union').text, /须余 1 气/);
});

test('Grand Dao power charges only on a real cast or breath and can fire in a human rematch', () => {
  const campaign = newSkyTrial('grand');
  campaign.board = ['stone', null, null, null, 'mirror', null, 'vine', null];
  campaign.spiritSlot = null;
  Object.assign(campaign.journey, { bond:null, field:null, echo:null, imprint:null, union:null,
    mandate:{ kind:'ward', slot:2 } });
  const weak = completedSky(campaign, 'rival');
  assert.ok(weak.events.some(event => event.power === 'mandate' && event.dao === 2 && event.missed));
  campaign.journey.mandate.slot = 4;
  const charged = completedSky(campaign, 'rival');
  const filled = charged.events.find(event => event.power === 'mandate');
  assert.deepEqual([filled.dao, filled.amount, filled.timing, filled.turn], [4, 60, 'ward', 5]);
  campaign.journey.mandate.kind = 'strike';
  const strike = completedSky(campaign, 'rival');
  assert.ok(strike.events.some(row => row.effect === 'mandate' && row.amount === 64 && row.target === 'body'));
  assert.equal(strike.history[4].qi, charged.history[4].qi);
});

test('a failed lightning formation retains the ordeal and the rebuilt formation settles only once', () => {
  const campaign = newSkyTrial('ordeal');
  const original = campaign.stones;
  campaign.board.fill(null);
  Object.assign(campaign.journey, { field:null, union:null, mandate:null, echo:null, imprint:null });
  const loss = completedSky(campaign, 'cloudBolt');
  assert.deepEqual([loss.phase, loss.reason, loss.objective.protected], ['loss', 'lightning', 0]);
  assert.match(settleBattle(campaign, loss), /当前关已保留/);
  assert.equal(campaign.sky.leg, 0);
  assert.equal(campaign.stones, original);
  assert.ok(applySkyPreset(campaign, 'cloudBolt'));
  const victory = completedSky(campaign, 'cloudBolt');
  const parallel = completedSky(campaign, 'cloudBolt');
  assert.deepEqual([victory.phase, victory.objective.protected], ['win', 2]);
  assert.match(settleBattle(campaign, victory), /下一劫/);
  assert.equal(settleBattle(campaign, victory), '');
  assert.equal(settleBattle(campaign, parallel), '');
  assert.equal(campaign.battleCount.cloudBolt, 2);
  assert.equal(campaign.sky.leg, 1);
  assert.equal(canBattle(campaign, 'cloudBolt', true), true);
  assert.equal(canBattle(campaign, 'cloudBolt'), false);
});

test('intermission and an active ordeal restore progression, legal aid and deterministic playback', () => {
  const campaign = newSkyTrial('ordeal');
  campaign.conclusion = { title:'Archived ending', foundation:true };
  assert.deepEqual(tribulationAids(campaign), ['breath', 'ward']);
  assert.equal(chooseTribulationAid(campaign, 'rift'), false);
  applySkyPreset(campaign, 'cloudBolt');
  settleBattle(campaign, completedSky(campaign, 'cloudBolt'));
  campaign.frontier.cleared.stars = true;
  assert.equal(chooseTribulationAid(campaign, 'rift'), true);
  const loaded = JSON.parse(JSON.stringify(campaign));
  restoreJourney(loaded);
  restoreFrontier(loaded);
  assert.deepEqual(loaded.sky, campaign.sky);
  assert.equal(journeyStep(loaded).sky, 'ordeal');
  assert.equal(canBattle(loaded, 'hollowWind'), true);
  assert.ok(applySkyPreset(loaded, 'hollowWind'));
  const partial = startBattle('hollowWind', loaded);
  stepBattle(partial);
  stepBattle(partial);
  const resumed = JSON.parse(JSON.stringify(partial));
  while (resumed.phase === 'playing') stepBattle(resumed);
  const replayed = replayBattle(resumed);
  while (replayed.phase === 'playing') stepBattle(replayed);
  assert.ok(resumed.events.some(event => event.power === 'ordeal' && event.amount > 0));
  assert.ok(resumed.events.some(event => event.text.includes('秘境印护体')));
  assert.equal(JSON.stringify(replayed.events), JSON.stringify(resumed.events));
  assert.equal(settleBattle(loaded, replayed), '');
  settleBattle(loaded, resumed);
  assert.equal(loaded.sky.leg, 2);
});

test('defeating the shadow early does not bypass lamp protection', () => {
  const campaign = newSkyTrial('ordeal');
  campaign.sky.leg = 2;
  campaign.board = ['vine', null, null, null, null, null, null, null];
  Object.assign(campaign.journey, { bond:null, union:null, imprint:null, field:null, echo:null, mandate:null });
  const battle = startBattle('oldFlame', campaign);
  battle.foe.hp = 1;
  while (battle.phase === 'playing') stepBattle(battle);
  assert.deepEqual([battle.foe.hp, battle.phase, battle.reason, battle.objective.lamp], [0, 'loss', 'lamp-out', 0]);
  applySkyPreset(campaign, 'oldFlame');
  const saved = completedSky(campaign, 'oldFlame');
  assert.deepEqual([saved.phase, saved.turn, saved.objective.lamp], ['win', 8, 2]);
});

test('both ascension roads retain heritage, unlock distinct trials, and pay first wins only once', () => {
  const campaign = newSkyTrial('ascent');
  for (const [road, heritage, effect] of [['lamp','seed','回照'], ['blade','oar','开霁']]) {
    const { arena, trial } = ASCENT_ROADS[road];
    assert.ok(planAscent(campaign, road, heritage));
    assert.ok(canBattle(campaign, arena));
    assert.equal(canBattle(campaign, trial), false);
    applySkyPreset(campaign, arena, 'swarm', true);
    const crossing = completedSky(campaign, arena);
    assert.equal(crossing.phase, 'win');
    assert.ok(crossing.events.some(event => event.power === 'heritage' && event.text.startsWith(heritage === 'seed' ? '苇灯种' : '桨痕')));
    if (road === 'blade') {
      const closed = crossing.events.find(event => event.type === 'hit' && event.effect === 'bee' && event.turn === 1);
      assert.equal(closed.amount, 1);
    }
    settleBattle(campaign, crossing);
    assert.equal(campaign.sky.lineages[road].heritage, heritage);
    assert.ok(canBattle(campaign, trial));
    applySkyPreset(campaign, trial, 'swarm', true);
    const challenge = completedSky(campaign, trial);
    assert.equal(challenge.phase, 'win');
    assert.ok(challenge.events.some(event => event.power === 'heritage' && event.text.startsWith(effect)));
    const balance = campaign.stones;
    settleBattle(campaign, challenge);
    const record = structuredClone(campaign.sky.best[trial]);
    assert.deepEqual([record.turn, record.hp, record.heritage], [challenge.turn, challenge.you.hp, heritage]);
    settleBattle(campaign, completedSky(campaign, trial));
    assert.equal(campaign.stones, balance + 8);
    assert.deepEqual(campaign.sky.best[trial], record);
  }
  assert.deepEqual(Object.keys(campaign.sky.lineages), ['lamp', 'blade']);
  assert.ok(campaign.timeline.some(row => row.text.includes('许照水')));
});

test('formerly finished and unfinished Void profiles migrate without replacing their ending or board', () => {
  const template = newSkyTrial('union');
  template.conclusion = { title:'The human chronicle', foundation:true };
  delete template.sky;
  delete template.journey.skyward;
  delete template.done.joinSelf;
  const archivalBoard = structuredClone(template.board);
  const unfinished = structuredClone(template);
  delete unfinished.done.lastFerry;
  restoreJourney(unfinished);
  assert.equal(unfinished.journey.rank, 'void');
  assert.equal(continueSkyward(unfinished), false);
  assert.equal(journeyStep(unfinished).arena, 'lastFerry');
  restoreJourney(template);
  assert.equal(journeyStep(template).complete, true);
  assert.ok(canBattle(template, 'finalSky'));
  assert.ok(continueSkyward(template));
  assert.equal(continueSkyward(template), false);
  assert.equal(journeyStep(template).route, 'union');
  assert.deepEqual(template.board, archivalBoard);
  assert.equal(template.conclusion.title, 'The human chronicle');
});

test('all five editable school recommendations can demonstrate both new powers without advanced gear', () => {
  for (const school of Object.keys(JOURNEY_PRESETS)) {
    for (const [chapter, id, power] of [['union','joinedCrossing','union'], ['grand','vowWatch','mandate']]) {
      const campaign = newSkyTrial(chapter);
      campaign.nurture.hive = 0;
      assert.ok(applySkyPreset(campaign, id, school, true));
      const battle = completedSky(campaign, id);
      assert.equal(battle.phase, 'win', school + ' / ' + id);
      assert.ok(battle.events.some(event => event.power === power && !event.missed));
    }
  }
});

test('independently initialized temporary chapters have distinct campaigns and proper action availability', () => {
  const trialA = newSkyTrial('ordeal');
  const trialB = newSkyTrial('ascent');
  const reference = structuredClone(trialB);
  const state = { player:'player', campaign:trialA, battle:null };
  const action = { type:'sky-aid', id:'ward' };
  assert.equal(validateAction(state,'player', action), true);
  assert.equal(validateAction(state,'player', { type:'sky-ascent', road:'lamp', heritage:'seed' }), false);
  applyAction(state, 'player', action);
  assert.equal(trialA.sky.aid, 'ward');
  assert.equal(beginTribulation(trialA), false);
  assert.deepEqual(trialB, reference);
  assert.deepEqual(TRIBULATIONS.filter(id => canBattle(trialA, id)), ['cloudBolt']);
});

function treasureFormation(board, relics, pet = null) {
  const campaign = newTreasureTrial();
  campaign.board = board;
  for (const id of board.filter(Boolean)) campaign.inventory[id] = 1;
  campaign.treasure.owned = Object.fromEntries([...new Set([...relics, 'stoneClock', 'porcelain', 'swordKnot'])].map(id => [id, 'exchange']));
  campaign.treasure.equipped = [relics[0] ?? null,relics[1] ?? null];
  if (pet) {
    campaign.treasure.pets[pet] = 0;
    campaign.treasure.active = pet;
    if (pet === 'fox') campaign.treasure.boxes.welcome = 0;
  }
  return campaign;
}

test('four slots and previous Foundation archives qualify for one gift with a fixed pending reveal', () => {
  const campaign = newCampaign('one-gift');
  restoreTreasure(campaign);
  assert.equal(campaign.treasure, undefined);
  advanceOpening(campaign, 'lesson');
  advanceOpening(campaign, 'guard');
  restoreTreasure(campaign);
  assert.equal(campaign.treasure.boxes.welcome, 1);
  const old = firstEnding();
  delete old.treasure;
  restoreTreasure(old);
  assert.equal(old.treasure.boxes.welcome, 1);
  assert.equal(openCache(old, 'welcome'), true);
  assert.equal(openCache(old, 'welcome'), false);
  assert.equal(old.treasure.boxes.welcome, 0);
  const original = structuredClone(old.treasure.offer);
  const reloaded = JSON.parse(JSON.stringify(old));
  restoreTreasure(reloaded);
  assert.deepEqual(reloaded.treasure.offer, original);
  assert.equal(claimCache(reloaded, 1000, 'swordKnot'), '');
  assert.match(claimCache(reloaded, original.serial, 'swordKnot'), /白狐已同行/);
  assert.equal(claimCache(reloaded, original.serial, 'swordKnot'), '');
  assert.equal(reloaded.treasure.dust, CACHES.welcome.dust);
  assert.equal(reloaded.treasure.active, 'fox');
  restoreTreasure(reloaded);
  assert.equal(reloaded.treasure.boxes.welcome, 0);
  assert.equal(reloaded.treasure.offer, null);
  assert.equal(openCache(reloaded, 'welcome'), false);
});

test('two independently played cache tiers guarantee a fresh option and respect rarity pity', () => {
  const campaign = newTreasureTrial();
  for (const tier of ['reed','sky']) {
    campaign.treasure.boxes[tier] = 7;
    campaign.treasure.pity[tier] = CACHES[tier].pity - 1;
    for (let i = 0; i < 7; i++) {
      const { owned } = campaign.treasure;
      assert.equal(openCache(campaign, tier), true);
      const { offer } = campaign.treasure;
      assert.equal(new Set(offer.relics).size, 3);
      const rare = offer.relics.some(id => TREASURES[id].tier === 'rare');
      if (i === 0) assert.equal(rare, true);
      if (Object.keys(owned).length < 12) assert.ok(offer.relics.some(id => !owned[id]));
      const id = offer.relics.find(id => !owned[id]) ?? offer.relics[0];
      assert.ok(claimCache(campaign, offer.serial, id));
    }
  }
  assert.equal(Object.keys(campaign.treasure.owned).length, 12);
  const balance = campaign.treasure.dust;
  campaign.treasure.boxes.reed++;
  assert.ok(openCache(campaign, 'reed'));
  const { offer } = campaign.treasure;
  const id = offer.relics[0];
  assert.match(claimCache(campaign, offer.serial, id), /重复/);
  assert.equal(campaign.treasure.dust - balance, CACHES.reed.dust + (TREASURES[id].tier === 'rare' ? 4 : 2));
});

test('targeted exchange, bonds and equipment slots preserve ownership and cap spend', () => {
  const campaign = newTreasureTrial();
  const state = campaign.treasure;
  state.dust = 33;
  assert.ok(exchangeTreasure(campaign, 'swordKnot'));
  assert.equal(exchangeTreasure(campaign, 'swordKnot'), false);
  assert.ok(exchangeTreasure(campaign, 'pawPact'));
  assert.ok(exchangeTreasure(campaign, 'honeyPot'));
  assert.equal(treasureSlots(campaign), 1);
  assert.equal(equipTreasure(campaign, 1, 'swordKnot'), false);
  campaign.board.length = 8;
  assert.equal(treasureSlots(campaign), 2);
  assert.ok(equipTreasure(campaign, 0, 'swordKnot'));
  assert.ok(equipTreasure(campaign, 1, 'swordKnot'));
  assert.deepEqual(state.equipped, [null, 'swordKnot']);
  assert.ok(equipTreasure(campaign, 0, 'pawPact'));
  assert.equal(equipPet(campaign, 'deer'), false);
  assert.ok(befriendPet(campaign, 'deer'));
  assert.ok(equipPet(campaign, 'deer'));
  assert.ok(trainPet(campaign, 'deer'));
  assert.ok(trainPet(campaign, 'deer'));
  assert.equal(trainPet(campaign, 'deer'), false);
  assert.equal(state.pets.deer, 2);
  assert.equal(state.dust, 6);
  assert.deepEqual(restoreBattleTreasure({relics:['fake','pawPact','pawPact','swordKnot','porcelain'],pet:'deer',rank:999}),
    {relics:['pawPact','swordKnot'],pet:'deer',rank:0});
});

test('all twelve trinkets perform distinct, bounded actions on real battle turns', () => {
  const encounters = {
    swordKnot: { board:[null,'vine',null,'mirror'], timing:'strike' },
    swordShard: { board:[null,null,'mirror','vine'], timing:'strike' },
    swarmBell: { board:['hive','bell',null,'vine',null,null,null,null], timing:'strike' },
    honeyPot: { board:['hive',null,'drum','mirror'], timing:'qi' },
    stonePlate: { board:['stone',null,null,'vine',null,null,null,null], timing:'ward' },
    stoneClock: { board:['stone',null,null,'vine',null,null,null,null], timing:'qi' },
    inkTwin: { board:['paper',null,null,'vine'], timing:'strike' },
    paperCurtain: { board:['paper',null,'vine',null], timing:'ward' },
    thunderNeedle: { board:['coil',null,'bolt',null], timing:'ward' },
    thunderGourd: { board:['coil',null,null,null], timing:'heal' },
    porcelain: { board:[null,null,null,null], timing:'heal', hp:45 },
    pawPact: { board:[null,'vine',null,'mirror'], timing:'pact', pet:'fox' },
  };
  assert.deepEqual(Object.keys(encounters), Object.keys(TREASURES));
  for (const [id, { board,timing,hp,pet }] of Object.entries(encounters)) {
    const campaign = treasureFormation(board, [id], pet);
      const battle = startBattle('treasureDuel',campaign,true);
    if (hp) battle.you.hp = hp;
    while (battle.phase === 'playing') stepBattle(battle);
    const triggered = battle.events.filter(event => event.treasureId === id);
    assert.equal(triggered.filter(event => event.timing === timing).length, 1, id);
    if (id === 'pawPact') assert.ok(triggered.some(event => event.timing === 'ward' && event.turn === triggered[0].turn + 1));
    assert.ok(battle.you.qi >= 0 && battle.you.qi <= 4, id);
  }
});

test('four pets act once, gear changes a paired reaction, and a lower-rank battle can be replayed', () => {
  const fox = treasureFormation([null,'vine',null,'mirror'], ['swordKnot'], 'fox');
  const match = completedSky(fox, 'treasureDuel', true);
  const plain = completedSky({ ...fox, treasure:null }, 'treasureDuel', true);
  const lone = treasureFormation([null,'vine',null,'mirror'], [], 'fox');
  const withFoxOnly = completedSky(lone, 'treasureDuel', true);
  const bite = row => row.events.filter(event => event.treasureId === 'fox');
  assert.deepEqual([bite(match)[0].amount, bite(withFoxOnly)[0].amount], [22,14]);
  assert.equal(bite(match).length, 1);
  assert.notEqual(plain.phase, match.phase);
  const replay = replayBattle(match);
  while (replay.phase === 'playing') stepBattle(replay);
  assert.deepEqual(replay.events, match.events);
  assert.equal(settleBattle(fox, replay), '');
  const turtle = treasureFormation(['stone',null,null,'vine',null,null,null,null], [], 'turtle');
  const guard = completedSky(turtle, 'treasureDuel', true);
  assert.deepEqual(guard.events.filter(row => row.treasureId === 'turtle').map(row => [row.turn,row.amount]), [[3,30]]);
  const hawk = treasureFormation(['pin',null,'hive','bell',null,null,null,null], ['swarmBell'], 'hawk');
  // A marked breath funds both the hive and recall after the pin provides one line.
  hawk.spiritSlot = 1;
  const returning = completedSky(hawk, 'treasureDuel', true);
  const wing = returning.events.filter(row => row.treasureId === 'hawk');
  assert.equal(wing.length, 1);
  assert.equal(wing[0].amount, 26);
  assert.match(wing[0].text, /未耗雷纹/);
  const stag = treasureFormation([null,null,null,null], [], 'deer');
  const healing = completedSky(stag, 'treasureDuel', true).events.filter(row => row.treasureId === 'deer');
  assert.equal(healing.length, 1);
  assert.equal(healing[0].timing, 'heal');
  assert.deepEqual(Object.keys(PETS), ['fox','turtle','hawk','deer']);
});

test('trinkets never affect empty old battle records or isolated collections', () => {
  const original = newTreasureTrial();
  const save = JSON.stringify(original);
  const rehearsal = newTreasureTrial();
  assert.ok(openCache(rehearsal, 'welcome'));
  claimCache(rehearsal, 1, 'swordKnot');
  equipTreasure(rehearsal, 0, 'swordKnot');
  assert.equal(JSON.stringify(original), save);
  const old = completedSky(original, 'treasureDuel', true);
  assert.ok(old.rules < 9);
  const replay = replayBattle(old);
  while (replay.phase === 'playing') stepBattle(replay);
  assert.deepEqual(replay.events, old.events);
});

test('the treasure rehearsal presents the actual sword, pendant and fox contacts in order', () => {
  const campaign = newTreasureTrial();
  assert.ok(openCache(campaign, 'welcome'));
  claimCache(campaign, 1, 'swordKnot');
  equipTreasure(campaign, 0, 'swordKnot');
  const battle = runBattle('treasureDuel', campaign);
  const rows = battle.events.filter(event => event.turn === 2);
  const start = structuredClone(rows);
  const score = scoreBeat(rows);
  assert.deepEqual(score.strikes.map(strike => [strike.hits[0].effect, strike.assist?.treasureId, strike.amount]), [
    ['sword', undefined, 30], ['trinket', 'swordKnot', 16], ['pet', 'fox', 22],
  ]);
  assert.deepEqual(score.strikes.map(strike => healthAt(score, 'foe', 96, 28, strike.at).hp), [66, 50, 28]);
  assert.deepEqual(score.cues.filter(cue => cue.kind === 'contact').map(cue => cue.at), score.strikes.map(strike => strike.at));
  const fox = score.strikes.at(-1);
  assert.equal(contactPhase(fox, fox.at - .01, true), 0);
  assert.equal(contactPhase(fox, fox.at + .038), CONTACT);
  assert.deepEqual(rows, start);
  assert.equal(battle.phase, 'win');
  assert.equal(battle.turn, 6);
  assert.equal(runBattle('treasureDuel', newTreasureTrial()).phase, 'draw');
});

test('a ward and break attach to their incoming strike without duplicating damage or counting overkill', () => {
  const hit = (side, target, lost, from) => ({ type:'hit', effect:from ? 'bee' : 'sword', side, target, amount:30, lost, from });
  const score = scoreBeat([
    { type:'shield', side:'you' },
    { type:'block', side:'you', amount:30, full:true },
    hit('foe', 'body', 0),
    hit('you', 92, 10, 67),
    hit('you', 92, 7, 68),
    { type:'block', side:'you', amount:12 },
    { type:'shatter', side:'you' },
    { ...hit('foe', 'body', 3), defeated:true },
    hit('foe', 'body', 0),
  ]);
  assert.deepEqual(score.strikes.map(strike => [strike.side, strike.amount, strike.wards.map(row => row.type)]), [
    ['foe', 0, ['block']], ['you', 17, []], ['foe', 3, ['block', 'shatter']],
  ]);
  assert.deepEqual(score.strikes[1].hits.map(row => row.from), [67, 68]);
  assert.equal(score.strikes.at(-1).lethal, true);
  assert.equal(healthAt(score, 'you', 3, 0, score.strikes[1].at).hp, 3);
  assert.equal(healthAt(score, 'you', 3, 0, score.strikes[2].at).hp, 0);
  assert.equal(healthAt(score, 'foe', 50, 50, score.strikes[2].at).hp, 50);
});

function schoolFormation(preset, board = SCHOOL_PRESETS[preset].board) {
  const formation = newSchoolTrial();
  const chosen = SCHOOL_PRESETS[preset];
  formation.path = chosen.path ?? preset;
  formation.growth.study.poison.branch = chosen.branch ?? null;
  formation.board = [...board];
  return formation;
}

test('six school formations are editable, and two one-slot contrasts reverse the outcome', () => {
  const cases = [
    ['schoolMoss', 'hold', ['win', 4, 12, 0]],
    ['schoolMoss', 'holdLate', ['loss', 4, 0, 88]],
    ['schoolWash', 'burst', ['win', 3, 66, 0]],
    ['schoolWash', 'burstLate', ['loss', 15, 0, 9]],
    ['schoolWash', 'hold', ['win', 10, 20, 0]],
    ['schoolMoss', 'recoil', ['win', 8, 28, 0]],
    ['schoolMoss', 'recoilWash', ['win', 12, 28, 0]],
  ];
  for (const [id, preset, expected] of cases) {
    const campaign = schoolFormation(preset);
    const result = runBattle(id, campaign);
    assert.deepEqual([result.phase, result.turn, result.you.hp, result.foe.hp], expected, preset);
    assert.equal(boardError(campaign.board, campaign), '');
  }
  for (const school of ['sword', 'swarm', 'stone', 'talisman', 'thunder']) {
    assert.equal(runBattle('schoolWash', schoolFormation(school)).phase, 'win', school);
  }
});

test('ordinary poison ticks are internal, capped at four layers, and lethal only after two lead beats', () => {
  const battle = startBattle('schoolMoss', schoolFormation('hold'), true);
  for (let turn = 1; turn <= 4; turn++) {
    stepBattle(battle);
    if (turn === 1) assert.equal(battle.foe.poison.layers, 3);
    if (turn === 2) assert.equal(battle.foe.poison.due, 4);
    if (turn < 4) assert.equal(battle.phase, 'playing');
  }
  const hits = battle.events.filter(event => event.type === 'hit' && event.side === 'you' && event.effect.startsWith('poison'));
  assert.deepEqual(hits.map(event => [event.turn, event.effect, event.lost]), [[3, 'poisonTick', 12], [4, 'poisonBloom', 88]]);
  assert.equal(battle.foe.poison, undefined);
  assert.ok(battle.history[1].after.foe.poison.due);
  assert.equal(battle.history[1].after.you.shieldUntil, 3);
  assert.ok(battle.events.some(event => event.type === 'block' && event.side === 'you' && event.turn === 3 && event.amount === 12));
});

test('cleanse removes an existing countdown before ignition but cannot stop fresh poison applied later that beat', () => {
  const early = runBattle('schoolWash', schoolFormation('burst'));
  const late = runBattle('schoolWash', schoolFormation('burstLate'));
  assert.equal(early.events.find(event => event.type === 'poisonBurst').layers, 4);
  assert.ok(!early.events.some(event => event.type === 'poisonBloom'));
  assert.ok(late.events.some(event => event.type === 'cleanse' && event.side === 'foe' && event.turn === 4 && event.removed === 4));
  assert.ok(late.events.some(event => event.type === 'poisonEmpty' && event.turn === 4));
  const fresh = schoolFormation('hold', [null, null, null, 'venom', null, null]);
  const battle = startBattle('schoolWash', fresh);
  for (let i = 0; i < 4; i++) stepBattle(battle);
  assert.equal(battle.foe.poison.layers, 3);
  assert.equal(battle.history[3].after.foe.shield, 8);
  assert.equal(battle.events.find(event => event.type === 'cleanse' && event.turn === 4).removed, 0);
});

test('rebound needs a real heavy body block in the planned slot and has an actual damage contact', () => {
  const ready = runBattle('schoolMoss', schoolFormation('recoil'));
  const early = runBattle('schoolMoss', schoolFormation('recoil', ['stone', null, 'brace', null, 'vine', null]));
  const used = ready.events.find(event => event.type === 'recoil');
  assert.deepEqual([used.turn, used.amount], [4, 32]);
  assert.ok(ready.events.some(event => event.type === 'block' && event.turn === 4 && event.amount === 18));
  assert.ok(!early.events.some(event => event.type === 'recoil' && event.turn <= 4));
  assert.ok(runBattle('schoolMoss', schoolFormation('recoilWash')).events.some(event => event.type === 'cleanse' && event.side === 'you' && event.removed === 2));
  const contacts = scoreBeat(ready.events.filter(event => event.turn === 4), true).strikes;
  const contact = contacts.find(strike => strike.hits[0]?.effect === 'recoil');
  assert.ok(contact.at > contacts.find(strike => strike.wards.length).at);
  assert.equal(contact.amount, 32);
});

test('single poison clock expires and simultaneous fatal internal ticks draw', () => {
  const formation = schoolFormation('hold', [null, null, null, null, null, null]);
  const battle = startBattle('schoolWash', formation);
  battle.foe.board.fill(null);
  battle.you.poison = { layers: 1, until: 3, due: null, marked: 0, slot: 0 };
  battle.you.shield = 20;
  battle.you.shieldUntil = 9;
  for (let turn = 1; turn <= 4; turn++) stepBattle(battle);
  assert.equal(battle.you.hp, 81);
  assert.equal(battle.you.shield, 20);
  assert.equal(battle.you.poison, undefined);
  for (const team of [battle.you, battle.foe]) {
    team.poison = { layers: 4, until: 9, due: 5, marked: 3, slot: 0 };
  }
  stepBattle(battle);
  assert.deepEqual([battle.phase, battle.reason], ['draw', 'double']);
});

test('boss venom is capped and cannot bypass a phase threshold or a protected goal', () => {
  const formation = schoolFormation('hold', [null, null, null, null, null, 'venom']);
  for (const [id, hp, expected] of [['furnace', 80, 68], ['toad', 30, 1], ['cloudBolt', 30, 1], ['openGate', 30, 21]]) {
    const battle = startBattle(id, formation);
    battle.foe.hp = hp;
    battle.foe.board.fill(null);
    battle.foe.poison = { layers: 4, until: 5, due: 1, marked: 0, slot: 0 };
    stepBattle(battle);
    assert.equal(battle.foe.hp, expected, id);
    assert.equal(battle.phase, 'playing', id);
    if (id === 'furnace') assert.equal(battle.foe.enraged, true);
  }
});

test('the poisoned preview, mid-fight JSON restore and original replay retain the same timed contacts', () => {
  for (const [id, loadout] of [['schoolWash', 'burstLate'], ['schoolMoss', 'recoilWash']]) {
    const formation = schoolFormation(loadout);
    const original = runBattle(id, formation);
    const preview = predict(formation, id);
    assert.equal(preview.first.length + preview.next.length, Math.min(12, original.turn));
    assert.ok(preview.tactics.every(event => original.events.some(row => JSON.stringify(row) === JSON.stringify(event))));
    const partial = startBattle(id, formation);
    for (let turn = 1; turn <= 3; turn++) stepBattle(partial);
    for (const battle of [JSON.parse(JSON.stringify(partial)), replayBattle(original)]) {
      finish(battle);
      assert.deepEqual(battle.events, original.events);
      assert.deepEqual(battle.history, original.history);
    }
    for (const row of original.history) {
      const score = scoreBeat(original.events.filter(event => event.turn === row.turn), true);
      assert.ok(score.cues.every((cue, i) => !i || cue.at >= score.cues[i - 1].at));
      assert.ok(score.cues.every(cue => cue.at * 880 / 4 < 220));
      const after = original.history[row.turn]?.hpBefore ?? original.you.hp;
      assert.equal(healthAt(score, 'you', row.hpBefore, after, 1).hp, after);
    }
  }
});

test('poison lesson is claimed once in four-slot and completed chronicles, with switchable branches', () => {
  const fresh = newCampaign('poison');
  assert.equal(claimPoisonKit(fresh), false);
  advanceOpening(fresh, 'lesson');
  advanceOpening(fresh, 'guard');
  makeChoice(fresh, 'essence', 'gift');
  for (let campaign of [fresh, firstEnding()]) {
    assert.ok(claimPoisonKit(campaign));
    assert.equal(claimPoisonKit(campaign), false);
    assert.equal(pathStudy(campaign, 'poison').points, 2);
    assert.ok(POISON_RELICS.every(id => campaign.inventory[id]));
    assert.ok(canBattle(campaign, 'moss'));
    assert.equal(canBattle(campaign, 'schoolMoss'), false);
    assert.ok(selectStudy(campaign, 'poison'));
    campaign = restoreGrowth(JSON.parse(JSON.stringify(campaign)));
    campaign.growth.ready = true;
    campaign.growth.study.poison.points = 8;
    for (const branch of ['linger', 'ignite']) assert.ok(selectStudy(campaign, 'poison', branch));
    assert.equal(pathStudy(campaign, 'poison').branch, 'ignite');
    assert.ok(previewRefine(campaign, 'venom'));
    assert.ok(previewRefine(campaign, 'brace'));
    assert.equal(claimPoisonKit(campaign), false);
  }
});
