import assert from 'node:assert/strict';
import test from 'node:test';
import { grantPartyReward, newCampaign, newSkyTrial } from '../logic.js';
import {
  COMPANIONS, PARTY_ARENAS, PARTY_KITS, PARTY_VERSION, claimPartyWin, firstPartyPlan, newPartyTrial,
  partyRecap, partyRoster, partyRoutes, partySize, partySnapshot, recordPartyWishes,
  replayParty, restoreParty, startParty, stepParty, tidyPartyPlan,
} from '../party.js';

function simulate(record, plan, campaign = null) {
  const trial = !campaign;
  const picked = tidyPartyPlan(plan,record,campaign,trial);
  const fight = startParty(picked,partySize(record,picked,trial),partySnapshot(null,picked,campaign));
  while (fight.phase === 'playing') stepParty(fight);
  return fight;
}
const trial = overrides => {
  const { record, plan } = newPartyTrial();
  return simulate(record,{ ...plan,...overrides });
};

test('guided party plans win through both three-person forks with and without inherited gear', () => {
  for (const boost of [false,true]) {
    const current = newCampaign();
    current.board.push(null,null,null,null);
    current.choice.essence = 'gift';
    if (boost) {
      current.spiritSlot = 0;
      current.growth.gear.thunder = { rank:1 };
    }
    const record = restoreParty(current);
    assert.equal(firstPartyPlan('bank',record,current),null);
    for (const [arena, focus, mates] of [
      ['ferry','bell',['alu']], ['bank','medic',['xu']], ['kiln','spark',['xu','he']], ['marsh','needle',['alu','lu']],
    ]) {
      const { plan } = firstPartyPlan(arena,record,current);
      const fight = simulate(record,plan,current);
      assert.deepEqual([fight.phase,fight.plan.focus],['win',focus]);
      assert.deepEqual(fight.units.filter(unit=>unit.team === 'ally').slice(1).map(unit=>unit.id),mates);
      assert.ok(fight.units.filter(unit=>unit.team === 'ally').every(unit=>unit.hp > 0));
      grantPartyReward(current,claimPartyWin(record,fight));
      assert.equal(grantPartyReward(current,claimPartyWin(record,fight)),'');
    }
  }
});

test('a single focus change and a single companion change both reverse a result', () => {
  const lose = trial({focus:'forge'});
  const win = trial({focus:'spark'});
  assert.equal(lose.phase,'loss');
  assert.equal(win.phase,'win');
  assert.deepEqual(win.units.slice(0,3).map(unit=>unit.hp > 0),[true,true,true]);
  assert.match(partyRecap(win)[0],/引电徒倒地/);
  const reeds = {arena:'reeds', focus:'needle'};
  assert.equal(trial({...reeds,mates:['alu','xu']}).phase,'loss');
  const washed = trial({...reeds,mates:['alu','lu']});
  assert.equal(washed.phase,'win');
  assert.match(washed.events.map(row=>row.notes.join(' ')).join(' '),/洗去毒火/);
  assert.ok(washed.units.slice(0,3).every(unit=>unit.hp > 0));
});

test('party progression opens a choice of two forks and grants rewards exactly once', () => {
  const current = newCampaign();
  assert.equal(restoreParty(current),null);
  current.board.push(null,null);
  current.choice.essence = 'gift';
  let record = restoreParty(current);
  assert.deepEqual(partyRoutes(record),['ferry']);
  assert.deepEqual(partyRoster(record),['alu']);
  const first = simulate(record,record.plan,current);
  assert.equal(first.phase,'win');
  const initial = current.favor;
  assert.match(grantPartyReward(current,claimPartyWin(record,first)),/回澜盾/);
  assert.equal(current.inventory.brace,1);
  assert.ok(current.favor > initial);
  const earned = current.favor;
  const reopened = JSON.parse(JSON.stringify(current));
  record = restoreParty(reopened);
  assert.deepEqual(partyRoutes(record),['ferry','bank']);
  assert.equal(grantPartyReward(reopened,claimPartyWin(record,first)),'');
  assert.equal(reopened.favor,earned);
  const second = simulate(record,{arena:'bank',mates:['xu'],focus:'medic',kit:'sword'},reopened);
  assert.equal(second.phase,'win');
  claimPartyWin(record,second);
  assert.deepEqual(partyRoutes(record),['ferry','bank','kiln','marsh']);
  const third = simulate(record,{arena:'kiln',mates:['alu','xu'],focus:'spark',kit:'tide'},reopened);
  assert.equal(third.units.length,6);
  assert.equal(third.phase,'win');
  claimPartyWin(record,third);
  assert.deepEqual(partyRoutes(record),['ferry','bank','kiln','marsh','gate']);
  assert.ok(partyRoster(record).includes('mo'));
});

test('old late chronicles restore and carry real gear into an exact paused replay', () => {
  const current = newSkyTrial('grand');
  assert.equal(current.party,undefined);
  const record = restoreParty(current);
  const plan = tidyPartyPlan({...record.plan,kit:'own'},record,current);
  const snapshot = partySnapshot(null,plan,current);
  const fight = startParty(plan,2,snapshot);
  for (let i=0;i<5;i++) stepParty(fight);
  record.active = { version:PARTY_VERSION, plan, snapshot, cursor:fight.cursor };
  const revived = restoreParty(JSON.parse(JSON.stringify(current)));
  const restored = replayParty(startParty(revived.active.plan,2,revived.active.snapshot), revived.active.cursor);
  assert.deepEqual(restored,fight);
});

test('custom enemy seats are unique and the simulator always replays the last event', () => {
  const custom = trial({custom:['ward','ward','medic']});
  assert.deepEqual(custom.units.slice(2).map(unit=>unit.id),['ward','medic']);
  for (const arena of Object.keys(PARTY_ARENAS)) {
    for (const kit of Object.keys(PARTY_KITS)) {
      const fight = trial({arena,kit,focus:PARTY_ARENAS[arena].units[0]});
      assert.deepEqual(replayParty(fight,fight.cursor),fight);
    }
  }
});

test('all six signature wishes are earned in play and never duplicated', () => {
  const {record} = newPartyTrial();
  for (const arena of Object.keys(PARTY_ARENAS)) {
    for (const a of Object.keys(COMPANIONS)) {
      for (const b of Object.keys(COMPANIONS).filter(id=>a!==id)) {
        for (const focus of PARTY_ARENAS[arena].units) recordPartyWishes(record,trial({arena,mates:[a,b],focus,kit:'fire'}));
      }
    }
  }
  assert.deepEqual(record.wishes.sort(),Object.keys(COMPANIONS).sort());
});
