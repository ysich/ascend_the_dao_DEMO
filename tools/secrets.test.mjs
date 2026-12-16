import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceTime, encounterNow, equipKeepsake, keepsakeIds, newGrowthWalk, newSecretTrial, replayBattle,
  resolveSecret, restoreBattleTreasure, restoreSecrets, restoreTreasure, runBattle, secretEvent, secretHint, settleBattle,
  startBattle, stepBattle, travel,
} from '../logic.js';

const paths = {snail:'free', snailShoal:'backflow', snailKiln:'channel', salt:'mirror', saltWake:'trace',
  saltVerdict:'open', bridgePeg:'rope', bridgeStep:'second', bridgeRest:'replace'};

function progress(campaign, act, choices, limit = 100) {
  const history = [];
  for (let index = 0; index < limit; index++) {
    const event = secretEvent(campaign);
    if (event) {
      const choice = choices[event.id] ?? event.choices.find(option => option.affordable)?.id;
      if (choice && resolveSecret(campaign,event.id,choice)) history.push(event.id);
    }
    act(campaign);
  }
  return history;
}

test('real travel and retreats diversify discovery while the old stone remains available', () => {
  const orders = new Set();
  const starts = new Set();
  for (let seed = 0; seed < 512; seed++) {
    const c = newGrowthWalk('early-' + seed);
    c.months = 0;
    c.done.toad = true;
    const visits = progress(c,world => travel(world,'river'),paths,36);
    assert.ok(visits.length >= 8,JSON.stringify(visits));
    assert.equal(new Set(visits).size,visits.length);
    assert.equal(encounterNow(c).id,'first');
    assert.ok(keepsakeIds(c).length >= 1);
    orders.add(visits.join('/'));
    starts.add(visits[0]);
  }
  assert.ok(orders.size >= 15,String(orders.size));
  assert.ok(starts.size >= 2,String(starts.size));
  for (const [id,act] of [
    ['hills',world => travel(world,'hills')],
    ['retreat',world => advanceTime(world,12)],
    ['battle',world => {
      const battle = startBattle('kiln',world);
      while (battle.phase === 'playing') stepBattle(battle);
      settleBattle(world,battle);
    }],
  ]) {
    const c = newGrowthWalk(id);
    c.months = id === 'battle' ? 120 : 0;
    c.done.toad = true;
    assert.ok(progress(c,act,paths,36).length >= 8);
    assert.ok(keepsakeIds(c).length >= 1);
  }
});

test('stable invitations, deferred encounters and upstream records survive save restoration', () => {
  let c = newSecretTrial();
  const first = secretEvent(c).id;
  assert.equal(resolveSecret(c,'snail','missing'),null);
  assert.equal(resolveSecret(c,'snail','defer').note.includes('记号'),true);
  for (let reload = 0; reload < 7; reload++) {
    c = JSON.parse(JSON.stringify(c));
    restoreSecrets(c);
    assert.equal(secretEvent(c),null);
  }
  assert.match(secretHint(c),/再走几程/);
  const visits = progress(c,world => travel(world,'hills'),paths,18);
  assert.ok(visits.includes(first));
  const malformed = newSecretTrial();
  malformed.secrets = {pending:'snailShoal',records:{snailKiln:{choice:'channel'}},equipped:'snailLamp'};
  restoreSecrets(malformed);
  assert.equal(malformed.secrets.equipped,null);
  assert.deepEqual(keepsakeIds(malformed),[]);
  assert.equal(secretEvent(malformed),null);
});

test('contradictory clues require a revisit, and the public kitchen can share a lamp later', () => {
  let c = newSecretTrial();
  const choices = {...paths,snailShoal:'downstream',snailKiln:'recheck'};
  progress(c,world => {
    if (world.secrets.holds.snailShoal) {
      choices.snailShoal = 'backflow';
      choices.snailKiln = 'public';
    }
    advanceTime(world,12);
  },choices,35);
  assert.equal(c.secrets.records.snailShoal.choice,'backflow');
  assert.equal(c.secrets.records.snailKiln.choice,'public');
  assert.equal(c.secrets.records.snailGift.choice,'gift');
  assert.deepEqual(keepsakeIds(c).filter(id => id === 'snailLamp'),['snailLamp']);
  assert.equal(resolveSecret(c,'snailGift','gift'),null);
  c = JSON.parse(JSON.stringify(c));
  restoreSecrets(c);
  assert.equal(equipKeepsake(c,'snailLamp'),true);
  assert.equal(equipKeepsake(c,'unowned'),false);
});

test('earned keepsakes preserve existing treasure and the same array of battle events on replay', () => {
  const c = newGrowthWalk('keepsake-battle');
  c.done.toad = true;
  progress(c,world => travel(world,'hills'),paths,70);
  assert.deepEqual(new Set(keepsakeIds(c)),new Set(['snailLamp','iceLedger','bridgeCrab']));
  restoreTreasure(c);
  c.treasure.owned.swordKnot = 'welcome';
  c.treasure.equipped[0] = 'swordKnot';
  const cases = [
    ['snailLamp', [null,null,'venom','ember'], 'treasureDuel', 'poison'],
    ['iceLedger', [null,'frost','vine',null], 'treasureDuel', 'drain'],
    ['bridgeCrab', ['twig',null,null,null,null,'brace',null,null], 'rival', 'ward'],
  ];
  c.inventory.brace = 1;
  c.foundation = true;
  for (const [id,board,arena,timing] of cases) {
    equipKeepsake(c,id);
    c.board = board;
    const withGear = runBattle(arena,c);
    const replay = replayBattle(withGear);
    replay.treasure = restoreBattleTreasure(JSON.parse(JSON.stringify(replay.treasure)));
    while (replay.phase === 'playing') stepBattle(replay);
    assert.deepEqual(replay.events,withGear.events,id);
    assert.equal(withGear.events.filter(row => row.treasureId === id && row.timing === timing).length,1,id);
    assert.deepEqual(withGear.treasure.relics,['swordKnot']);
    equipKeepsake(c,null);
    assert.ok(runBattle(arena,c).events.every(row => row.treasureId !== id));
  }
});

test('the four-slot trial changes a defeat into a win with the same board and opponent', () => {
  const c = newSecretTrial();
  progress(c,world => advanceTime(world,24),paths,40);
  const bare = runBattle('treasureDuel',c);
  equipKeepsake(c,'snailLamp');
  const armed = runBattle('treasureDuel',c);
  assert.deepEqual([bare.phase,bare.turn,bare.foe.hp],['loss',12,8]);
  assert.deepEqual([armed.phase,armed.turn,armed.you.hp],['win',11,18]);
});

function reachTrialEvent(campaign, id) {
  for (let visit = 0; visit < 5; visit++) {
    const pending = secretEvent(campaign)?.id;
    if (pending === id) return;
    if (pending) {
      assert.equal(pending,'richMud');
      assert.ok(resolveSecret(campaign,pending,'drain'));
    } else if (campaign.secrets.records.snailShoal) travel(campaign,'river');
    else advanceTime(campaign,3);
  }
  assert.equal(secretEvent(campaign)?.id,id);
}

test('the trial keeps the snail trail available after repeated deferrals and wrong guesses', () => {
  const c = newSecretTrial();
  resolveSecret(c,'snail','defer');
  reachTrialEvent(c,'snail');
  resolveSecret(c,'snail','free');
  const startingMonth = c.months;
  for (let visit = 0; visit < 80; visit++) {
    reachTrialEvent(c,'snailShoal');
    resolveSecret(c,'snailShoal','defer');
  }
  assert.ok(c.months > startingMonth);
  assert.ok(c.months < 48);
  for (let guess = 0; guess < 2; guess++) {
    reachTrialEvent(c,'snailShoal');
    resolveSecret(c,'snailShoal','downstream');
    reachTrialEvent(c,'snailKiln');
    assert.ok(!secretEvent(c).choices.some(choice => choice.id === 'channel'));
    resolveSecret(c,'snailKiln','recheck');
  }
  reachTrialEvent(c,'snailShoal');
  resolveSecret(c,'snailShoal','backflow');
  reachTrialEvent(c,'snailKiln');
  resolveSecret(c,'snailKiln','channel');
  assert.deepEqual(keepsakeIds(c),['snailLamp']);
  assert.equal(c.conclusion,null);
  assert.ok(c.secrets.steps > 200);

  const formal = newGrowthWalk('late-ferry');
  formal.months = 719;
  advanceTime(formal,96);
  assert.equal(formal.months,720);
});

test('the trial still lets the kitchen keep its lamp at the landing', () => {
  const c = newSecretTrial();
  resolveSecret(c,'snail','keep');
  reachTrialEvent(c,'snailShoal');
  resolveSecret(c,'snailShoal','downstream');
  reachTrialEvent(c,'snailKiln');
  resolveSecret(c,'snailKiln','public');
  reachTrialEvent(c,'snailGift');
  resolveSecret(c,'snailGift','defer');
  reachTrialEvent(c,'snailGift');
  resolveSecret(c,'snailGift','lampstand');
  assert.deepEqual(keepsakeIds(c),[]);
  assert.equal(secretEvent(c),null);
  assert.equal(c.secrets.records.snailGift.choice,'lampstand');
});
