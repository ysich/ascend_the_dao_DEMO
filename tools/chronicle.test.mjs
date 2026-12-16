import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addRelic, advanceOpening, advanceTime, encounterNow, ferryEra, ferryGift, makeChoice, newCampaign, newRelayLoan, newSecretTrial,
  newTreasureTrial, oneSlotRemedy, pathStudy, relayContact, replayBattle, resolveEncounter, resolveSecret,
  restoreGrowth, restoreSecrets, runBattle, secretArchive, secretEvent, selectStudy, settleBattle, stepBattle,
  travel, treasureRehearsal, visitSecret,
} from '../logic.js';

function newLife(path = 'drink') {
  const campaign = newCampaign('chronicle-review');
  advanceOpening(campaign,'lesson');
  advanceOpening(campaign,'guard');
  makeChoice(campaign,'essence',path);
  return campaign;
}

function guard(campaign) {
  const battle = runBattle('toad',campaign);
  assert.equal(battle.phase,'win');
  settleBattle(campaign,{ ...battle, practice:false });
  return battle;
}

test('both seedling routes grow independently of the stone and pay their own market reward once', () => {
  for (const path of ['sword','swarm']) {
    const campaign = newLife(path === 'sword' ? 'drink' : 'feed');
    campaign.board = path === 'sword' ? ['twig',null,'vine',null] : [null,'hive',null,'drum'];
    const seedlings = guard(campaign);
    assert.equal(seedlings.crop,path === 'sword' ? 1 : 2);
    assert.equal(pathStudy(campaign,path).points,2);
    assert.equal(campaign.growth.pending,'first');
    assert.equal(campaign.growth.ready,false);
    advanceTime(campaign,24);
    assert.equal(pathStudy(campaign,path).points,4);
    assert.ok(selectStudy(campaign,path,path === 'sword' ? 'edge' : 'returning'));
    advanceTime(campaign,96);
    assert.equal(pathStudy(campaign,path).points,8);
    const { stones, favor } = campaign;
    assert.equal(makeChoice(campaign,'market','talisman'),'');
    assert.equal(campaign.stones - stones,path === 'sword' ? 2 : 0);
    assert.equal(campaign.favor - favor,path === 'swarm' ? 2 : 0);
    makeChoice(campaign,'market','talisman');
    assert.equal(campaign.inventory.thunder,1);
  }
});

test('a finishing swarm still qualifies for the remedy if it protected both seedlings', () => {
  const campaign = newLife('feed');
  resolveEncounter(campaign,'first','bees');
  campaign.board = ['hive',null,'drum',null];
  const battle = guard(campaign);
  assert.equal(battle.crop,2);
  assert.equal(campaign.choice.cropService,'nursery');
});

test('late weavers and recipients follow the recorded ferry branch and collect one bell', () => {
  const young = newLife('feed');
  assert.match(encounterNow(young).choices.find(choice => choice.pledge).detail,/交给阿芦/);
  assert.match(resolveEncounter(young,'first','bees'),/阿芦把苇丝系在灯下/);
  assert.match(ferryGift(young).handoff,/阿芦把钥匙交给你/);

  for (const { repair, handoff, answer, accepted, gift } of [
    { repair:true, handoff:/交给阿汀/, answer:/照舟簿/, accepted:/照舟簿把蜂纹铃交给你/, gift:/掌桨人家/ },
    { repair:false, handoff:/空渡桩/, answer:/守灯人/, accepted:/在空渡桩解开油布/, gift:/空渡桩/ },
  ]) {
    const campaign = newLife();
    campaign.months = 86 * 12;
    campaign.journey = { beyond:true };
    campaign.choice.boat = repair ? 'repair' : 'retreat';
    campaign.boatBond = repair ? 2 : 0;
    assert.match(ferryGift(campaign).title,gift);
    assert.match(encounterNow(campaign).choices.find(choice => choice.pledge).detail,handoff);
    assert.match(resolveEncounter(campaign,'first','bees'),repair ? /阿汀将护蜂绳/ : /空渡桩/);
    advanceTime(campaign,35);
    assert.notEqual(encounterNow(campaign)?.id,'echo');
    advanceTime(campaign,1);
    assert.match(encounterNow(campaign).text,answer);
    assert.match(resolveEncounter(campaign,'echo','bell'),accepted);
    assert.equal(campaign.inventory.bell,1);
    restoreGrowth(campaign);
    assert.equal(resolveEncounter(campaign,'echo','bell'),'');
    assert.equal(campaign.inventory.bell,1);
  }
});

test('archived study uses each path’s actual training and leaves an old replay and gift untouched', () => {
  const campaign = newLife();
  delete campaign.growth.studyLedger;
  campaign.months = 720;
  campaign.mastery = { sword:55.5,swarm:2.5 };
  const before = runBattle('crane',campaign);
  const pending = campaign.growth.pending;
  restoreGrowth(campaign);
  assert.equal(pathStudy(campaign,'sword').points,8);
  assert.equal(pathStudy(campaign,'swarm').points,2);
  assert.equal(campaign.growth.trained.swarm,6);
  assert.equal(campaign.growth.pending,pending);
  const replay = replayBattle(before);
  while (replay.phase === 'playing') stepBattle(replay);
  assert.deepEqual(replay.events,before.events);
  const migrated = structuredClone(campaign);
  restoreGrowth(campaign);
  assert.deepEqual(campaign,migrated);
});

test('pending encounters rotate, can be pinned and revisited and their reward cannot be claimed twice', () => {
  const campaign = newLife('feed');
  campaign.board = [null,'hive',null,'drum'];
  guard(campaign);
  for (let i = 0; i < 10 && !secretEvent(campaign); i++) travel(campaign,'river');
  const old = secretEvent(campaign).id;
  resolveSecret(campaign,old,'pin');
  advanceTime(campaign,240);
  travel(campaign,'hills');
  assert.equal(secretEvent(campaign).id,old);
  resolveSecret(campaign,old,'unpin');
  travel(campaign,'hills');
  assert.equal(secretEvent(campaign).id,old);
  travel(campaign,'river');
  assert.notEqual(secretEvent(campaign)?.id,old);
  restoreSecrets(campaign);
  assert.ok(secretArchive(campaign).some(row => row.id === old));
  assert.ok(visitSecret(campaign,old));
  const pick = secretEvent(campaign).choices.find(row => row.affordable).id;
  assert.ok(resolveSecret(campaign,old,pick));
  assert.equal(resolveSecret(campaign,old,pick),null);
  assert.equal(visitSecret(campaign,old),false);
});

test('late ferry scenery retains the repairs and the bell chain pays off on the gale turn', () => {
  const campaign = newLife('feed');
  assert.ok(resolveEncounter(campaign,'first','bees'));
  campaign.board = [null,'hive',null,'drum'];
  guard(campaign);
  advanceTime(campaign,240);
  makeChoice(campaign,'market','talisman');
  makeChoice(campaign,'kiln','share');
  assert.ok(resolveEncounter(campaign,'echo','bell'));
  advanceTime(campaign,120);
  campaign.board = ['hive',null,'bell',null,'drum',null];
  const fight = runBattle('crane',campaign);
  assert.equal(fight.events.find(row => row.type === 'gale').count,0);
  assert.ok(fight.events.some(row => row.turn === 5 && row.type === 'growth' && row.key === 'bell/return'));
  advanceTime(campaign,120);
  const alone = structuredClone(campaign);
  makeChoice(campaign,'boat','repair');
  makeChoice(alone,'boat','retreat');
  advanceTime(campaign,120);
  advanceTime(alone,120);
  assert.equal(ferryEra(campaign).captain,'ating');
  assert.equal(ferryEra(campaign).repaired,true);
  assert.equal(ferryEra(alone).captain,'empty');
});

test('one slot can save the crane attempt without spending the player’s talisman in rehearsal', () => {
  const campaign = newLife();
  campaign.board = ['twig',null,'vine',null,null,null];
  campaign.months = 360;
  addRelic(campaign,'thunder');
  const before = runBattle('crane',campaign);
  assert.deepEqual([before.phase,before.turn,before.foe.hp],['loss',8,12]);
  const remedy = oneSlotRemedy(campaign,'crane');
  assert.deepEqual([remedy.slot,remedy.item,remedy.cost],[4,'thunder',1]);
  assert.equal(campaign.inventory.thunder,1);
  assert.equal(campaign.board[4],null);
  const after = runBattle('crane',{ ...campaign,board:campaign.board.with(remedy.slot,remedy.item) });
  assert.deepEqual([after.phase,after.turn,after.you.hp],['win',7,90]);
});

test('the relay is a sixth-beat contact, with a defensive payoff and a seventh-beat natural alternative', () => {
  const shoal = newSecretTrial();
  resolveSecret(shoal,'snail','free');
  advanceTime(shoal,3);
  resolveSecret(shoal,'snailShoal','backflow');
  travel(shoal,'river');
  resolveSecret(shoal,'snailKiln','channel');
  const loan = newRelayLoan(shoal);
  loan.board = ['venom',null,null,'ember',null,'frost'];
  const active = runBattle('shoalRelay',loan);
  assert.equal(relayContact(active).turn,6);
  const passive = runBattle('shoalRelay',{ ...loan,board:loan.board.with(5,null) });
  assert.equal(active.phase,'win');
  assert.equal(passive.phase,'win');
  assert.equal(passive.events.find(row => row.treasureId === 'snailLamp').turn,7);
  assert.equal(relayContact(passive),undefined);
  assert.ok(active.history[6].hpBefore > passive.history[6].hpBefore);
  assert.equal(loan.secrets.records.snailGift,undefined);
  const missed = runBattle('shoalRelay',{ ...loan,board:loan.board.with(5,null).with(1,'frost') });
  assert.equal(relayContact(missed),undefined);
});

test('treasure trial reads the bag and real qi events without altering the offer or formation', () => {
  const campaign = newTreasureTrial();
  const untouched = structuredClone(campaign);
  assert.deepEqual(treasureRehearsal(campaign,'inkTwin','reed').missing,['paper']);
  assert.deepEqual(campaign,untouched);
  campaign.board = ['hive',null,'drum','vine'];
  const sample = treasureRehearsal(campaign,'honeyPot','reed');
  assert.equal(sample.event.turn,3);
  assert.equal(sample.event.amount,2);
  assert.equal(sample.gain.item,'vine');
  assert.equal(sample.gain.turn,4);
});

test('the fish and curtain set interrupts the kiln in a way neither piece can do alone', () => {
  const campaign = newTreasureTrial();
  campaign.board = ['paper',null,null,null,'vine',null,null,null];
  campaign.inventory.paper = 1;
  campaign.treasure.owned = {inkTwin:'reed',paperCurtain:'reed',honeyPot:'reed'};
  campaign.treasure.equipped = ['inkTwin','paperCurtain'];
  const together = runBattle('kiln',campaign);
  assert.ok(together.events.some(row => row.timing === 'set' && row.turn === 3));
  assert.ok(together.events.some(row => row.side === 'foe' && row.type === 'skip' && row.turn === 4 && row.item === 'cut'));
  const separate = runBattle('kiln',{ ...campaign,treasure:{ ...campaign.treasure,equipped:['inkTwin',null] } });
  assert.ok(separate.events.some(row => row.side === 'foe' && row.type === 'cast' && row.turn === 4 && row.item === 'cut'));
});
