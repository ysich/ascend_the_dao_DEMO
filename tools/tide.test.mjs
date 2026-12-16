import test from 'node:test';
import assert from 'node:assert/strict';
import { newCampaign, replayBattle, runBattle, startBattle, settleBattle, settleTide, stepBattle, tideFormation,
  postponeTide, restoreTide, tideArena, tideBattle, tideMemory, tideMilestone, tideOffer, visitTide } from '../logic.js';

function sixSlots() {
  const campaign = newCampaign();
  campaign.done.toad = true;
  campaign.board = ['hive', null, null, 'drum', null, null];
  return campaign;
}

function record(campaign, id, phase, layout = id) {
  tideBattle(campaign,{id,phase,settled:true,turn:4,limit:12,you:{board:[layout],hp:90,maxHp:100}});
}

function bout(id, step, ally, board) {
  return runBattle(tideArena({id,step,ally}),tideFormation({id,step,ally,board}));
}

test('ignored invitations rotate with real actions, and postponed invitations remain optional', () => {
  const campaign = sixSlots();
  assert.equal(tideOffer(campaign).id,'first');
  record(campaign,'crane','win','hive');
  record(campaign,'rival','win','hive');
  record(campaign,'kiln','win','hive');
  assert.equal(tideOffer(campaign).id,'switch');
  postponeTide(campaign,'switch');
  assert.equal(tideOffer(campaign),null);
  assert.notEqual(tideOffer(campaign,true).id,'switch');
  record(campaign,'crane','win','hive');
  assert.equal(tideOffer(campaign),null);
  record(campaign,'rival','win','hive');
  assert.notEqual(tideOffer(campaign).id,'switch');
  const offers = new Set();
  for (let i = 0; i < 9; i++) {
    record(campaign,'rival','win','hive');
    offers.add(tideOffer(campaign).id);
  }
  assert.ok(offers.size >= 3);
});

test('different easy wins preview a high point, repeat setbacks recall aid, and preview cannot move either', () => {
  const campaign = sixSlots();
  for (const id of ['crane','rival','kiln']) record(campaign,id,'win');
  assert.equal(tideOffer(campaign).id,'surge');
  for (const id of ['kiln','rival']) record(campaign,id,'loss');
  assert.equal(tideOffer(campaign).id,'shelter');
  const before = JSON.stringify(campaign);
  tideBattle(campaign,{practice:true,settled:true,id:'kiln',phase:'loss'});
  tideBattle(campaign,{practice:false,settled:false,id:'kiln',phase:'loss'});
  assert.equal(JSON.stringify(campaign),before);
  for (let i = 0; i < 8; i++) record(campaign,'rival','loss');
  assert.equal(tideOffer(campaign).id,'shelter');
  tideMilestone(campaign,'year-56');
  const count = campaign.tide.beats;
  tideMilestone(campaign,'year-56');
  assert.equal(campaign.tide.beats,count);
});

test('the loaned toolkits flip a missed timed response and allow a plain victory', () => {
  const bad = bout('first','cross','frost',[null,'twig','frost','mirror','vine',null]);
  const good = bout('first','cross','frost');
  assert.equal(bad.phase,'loss');
  assert.equal(good.phase,'win');
  assert.equal(good.turn,3);
  assert.ok(good.events.some(event => event.power === 'tide' && event.turn === 3));
  const fire = bout('first','cross','ember');
  assert.equal(fire.phase,'win');
  assert.ok(fire.events.some(event => event.type === 'burnMark' && event.turn === 2));
  const free = bout('first','cross','ember',[null,null,null,'venom','twig','vine']);
  assert.equal(free.phase,'win');
  assert.ok(!free.events.some(event => event.power === 'tide'));
  for (const id of ['first','switch','surge','shelter','return']) for (const step of ['cross','second']) {
    for (const ally of ['frost','ember']) {
      const result = bout(id,step,ally);
      assert.equal(result.phase,'win',JSON.stringify({id,step,ally,result:result.reason}));
      assert.ok(result.events.some(event => event.power === 'tide'));
    }
  }
});

test('copy and reload preserve companion effects, and only the actual second result credits the yearbook', () => {
  const campaign = sixSlots();
  const tide = restoreTide(campaign);
  visitTide(campaign,'first');
  tide.run.step = 'cross';
  tide.run.ally = 'ember';
  const first = startBattle(tideArena(tide.run),tideFormation(tide.run));
  while (first.phase === 'playing') stepBattle(first);
  assert.equal(settleBattle(campaign,first),'');
  assert.match(settleTide(campaign,tide,first),/登舟/);
  assert.equal(tide.run.step,'rest');
  assert.equal(tide.run.linked,true);
  tide.run.step = 'second';
  const ledger = restoreTide(JSON.parse(JSON.stringify(campaign)));
  assert.equal(ledger.run.linked,true);
  const real = startBattle(tideArena(tide.run),tideFormation(tide.run));
  while (real.phase === 'playing') stepBattle(real);
  const copy = replayBattle(real);
  while (copy.phase === 'playing') stepBattle(copy);
  assert.deepEqual(copy.events,real.events);
  assert.equal(settleTide(campaign,tide,copy),'');
  const original = {coins:campaign.stones, board:campaign.board.slice(), months:campaign.months};
  assert.match(settleTide(campaign,tide,real),/卷焰灯/);
  assert.equal(settleTide(campaign,tide,real),'');
  assert.equal(tide.completed,1);
  assert.equal(campaign.stones,original.coins + 3);
  assert.equal(campaign.inventory.ember,1);
  assert.deepEqual(campaign.board,original.board);
  assert.equal(campaign.months,original.months);
  campaign.sky = {lineages:{lamp:{}}};
  assert.match(tideMemory(campaign),/陆蒲从天水/);
});

test('a returning ascended save can reach varied legs and existing ownership skips discovery', () => {
  const campaign = sixSlots();
  campaign.foundation = true;
  campaign.sky = {lineages:{gate:{}}};
  campaign.treasure = {owned:{'sword-ribbon':true}};
  campaign.party = {last:{version:1}};
  campaign.inventory.frost = 1;
  campaign.frontier = {sect:'fen'};
  const seen = new Set();
  for (let i = 0; i < 12; i++) {
    const next = tideOffer(campaign,true);
    assert.equal(next.discovery,false);
    seen.add(next.id);
    visitTide(campaign,next.id);
    campaign.tide.run = null;
    campaign.tide.completed++;
    tideMilestone(campaign,'test-' + i);
  }
  assert.ok(seen.has('return'));
  assert.ok(seen.size >= 4);
  assert.equal(tideArena({id:'return',step:'cross'}),'tideBeacon');
  assert.equal(tideArena({id:'surge',step:'cross'}),'tideWeir');
});


test('after discovery, repeatedly deferred late outings still rotate all four offers', () => {
  const campaign = sixSlots();
  campaign.foundation = true;
  campaign.sky = {lineages:{lamp:{}}};
  campaign.treasure = {owned:{ribbon:true}};
  campaign.party = {last:{}};
  campaign.inventory.frost = 1;
  campaign.frontier = {sect:'fen'};
  const tide = restoreTide(campaign);
  tide.completed = 1;
  tide.offered = ['first','treasure','party','switch','elements','surge','sect','shelter','return'];
  const seen = new Set();
  for (let i = 0; i < 12; i++) {
    seen.add(tideOffer(campaign).id);
    postponeTide(campaign,tideOffer(campaign).id);
    tideMilestone(campaign,'rotation-first-' + i);
    tideMilestone(campaign,'rotation-second-' + i);
  }
  assert.equal(seen.size,4);
});
