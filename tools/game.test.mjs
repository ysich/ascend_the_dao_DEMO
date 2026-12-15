import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  advanceOpening, advanceTime, applyAction, arrange, attune, battleMoment, battleReview, battleSlot, battleSummary, boardError, breakthrough, castCost, expandBoard, canBattle, exchangeMedicine,
  addRelic, age, conclude, encounterNow, pathStudy, pendingChoice, previewRefine, refineRelic, relicGrowth, resolveEncounter, restoreGrowth, selectStudy, travel,
  isGameOver, makeChoice, newCampaign, newTrial, playerTurnOutcomes, predict, presetsFor, referenceRoute, replayBattle,
  reviewBattle, runBattle, runSelfTests, settleBattle, setup, startBattle, stepBattle, validateAction, viewFor,
  applyJourneyPreset, continueJourney, ITEMS, JOURNEY_PRESETS, journeyStep, learnNewPath, NEW_RELICS, newJourneyTrial,
  restoreBattleRealm, restoreJourney, tuneJourney, walkJourney,
} from '../logic.js';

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
