import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createBrowserJourney } from './browser-journey.mjs';

const [target, evidence, oldTarget] = process.argv.slice(2);
const env = await createBrowserJourney(target,evidence);
const key = 'shanzhong-yijiazi-chronicle-v1';
const entry = (mode, formation) => {
  const url = /^https?:/.test(target) ? new URL(target) : pathToFileURL(resolve(target));
  url.searchParams.set('trial',mode);
  if (formation) url.searchParams.set('formation',formation);
  return url.href;
};
const viewport = (game,width,height) => game.page.setViewport({width,height,deviceScaleFactor:1,isMobile:true,hasTouch:true});
const action = (name,id) => '[data-action="' + name + '"]' + (id ? '[data-id="' + id + '"]' : '');
const measure = (game,name,id) => game.page.$eval(action(name,id),node => Math.round(node.getBoundingClientRect().bottom + scrollY));
async function main(game,name,id) {
  const bottom = await measure(game,name,id);
  assert.ok(bottom <= game.page.viewport().height, name + ' ends at ' + bottom + 'px');
  console.log(game.page.viewport().width + 'px',name,id ?? '',bottom);
  await game.click(name,id);
}
const stored = async game => JSON.parse(await game.save());
const soloFinish = async (game,outcome = 'win') => { await game.click('speed',4); await game.phase(outcome); };
const partyFinish = async (game,outcome = 'win') => { await game.click('party-speed',4); await game.phase(outcome); };

async function solo(width, height, essence, late) {
  const game = await env.open(target,true);
  try {
    await viewport(game,width,height);
    await game.fit();
    await game.shot(width + '-01-首页');
    await main(game,'new');
    await main(game,'prep','lesson');
    assert.deepEqual((await game.state()).board,['twig',null]);
    await game.shot(width + '-02-两格试剑');
    await main(game,'start');
    await soloFinish(game);
    assert.match(await game.text('#side h2'),/学会一剑一息/);
    await game.shot(width + '-03-两格首胜');
    await main(game,'opening-next');
    await game.shot(width + '-04-第三格摆镜');
    await main(game,'guided-formation');
    await main(game,'start');
    await soloFinish(game);
    assert.match(await game.text('#side h2'),/镜光挡下竹哨/);
    await game.shot(width + '-05-镜挡竹哨');
    await main(game,'opening-next');
    await game.shot(width + '-06-四格选灵髓');
    for (const choice of ['drink','feed','gift']) {
      assert.ok(await measure(game,'choice','essence.' + choice) <= height,'Spirit choice outside first viewport: ' + choice);
    }
    await main(game,'choice','essence.' + essence);
    await main(game,'prep','toad');
    assert.deepEqual((await game.state()).board,[null,'hive',null,'drum']);
    await game.click('return');
    await main(game,'prep','toad');
    if (width === 390) {
      await game.click('slot',1);
      await game.click('slot',0);
      await game.click('return');
      await main(game,'prep','toad');
      assert.deepEqual((await game.state()).board,['hive',null,null,'drum']);
      await main(game,'guided-formation');
    }
    await game.shot(width + '-07-蜂鼓守苗');
    await main(game,'start');
    await soloFinish(game);
    const harvested = await stored(game);
    assert.equal(harvested.battle.crop,2);
    assert.equal(harvested.campaign.board.length,6);
    await game.shot(width + '-08-两株与开六格');
    await main(game,'return');
    if (!late) {
      await game.click('party-campaign');
      await main(game,'party-start');
      await partyFinish(game);
      const ferry = await stored(game);
      assert.equal(ferry.campaign.party.wins.ferry,true);
      assert.equal(ferry.campaign.inventory.brace,1);
      await game.click('party-replay');
      await partyFinish(game);
      assert.equal((await stored(game)).campaign.favor,ferry.campaign.favor);
      return;
    }
    const retreat = async () => { await main(game,'retreat','next'); await game.click('advance'); };
    await retreat();
    await game.click('choice','market.bid');
    await retreat();
    await game.click('choice','kiln.share');
    await main(game,'prep','kiln');
    await main(game,'start');
    await soloFinish(game);
    await game.shot(width + '-09-废窑胜');
    await main(game,'return');
    await retreat();
    await main(game,'prep','crane');
    await main(game,'start');
    await soloFinish(game);
    await game.shot(width + '-10-鹤妖得芝');
    assert.equal((await stored(game)).campaign.medicine,'鹤妖谷亲采');
    await main(game,'return');
    await main(game,'foundation');
    await main(game,'prep','rival');
    await main(game,'start');
    await soloFinish(game);
    await game.shot(width + '-11-八格潮前再约');
  } finally { await game.close(); }
}

async function party(width,height) {
  const game = await env.open(target,true);
  try {
    await viewport(game,width,height);
    const old = await game.save();
    if (width === 320) await main(game,'party-learn');
    else await game.page.goto(entry('learn'));
    await game.fit();
    assert.deepEqual((await game.state()).party.units.map(unit=>unit.id),['hero','alu','reed','bell']);
    await game.shot(width + '-结伴01-两人点名');
    await main(game,'party-start');
    await partyFinish(game);
    await game.shot(width + '-结伴02-初渡首胜');
    await main(game,'party-arena-next','bank');
    assert.deepEqual((await game.state()).party.units.map(unit=>unit.id),['hero','xu','ward','medic']);
    assert.equal((await game.state()).party.plan.focus,'medic');
    await game.shot(width + '-结伴03-换许照水');
    await main(game,'party-start');
    await partyFinish(game);
    await game.shot(width + '-结伴04-加开第二席');
    await main(game,'party-arena-next','kiln');
    assert.deepEqual((await game.state()).party.units.map(unit=>unit.id),['hero','xu','he','forge','spark','ward']);
    await game.shot(width + '-结伴05-三人点名');
    await main(game,'party-start');
    await partyFinish(game);
    await game.shot(width + '-结伴06-三人首胜');
    assert.equal(await game.save(),old);
  } finally { await game.close(); }
}

async function oldChronicle() {
  const old = await env.open(oldTarget,true);
  const game = await env.open(target,true);
  try {
    await viewport(old,320,640);
    await old.click('new');
    await old.click('prep','lesson');
    await old.fight('win');
    await old.shot('旧-320-两格战后');
    console.log('Old primary', 'lesson result', await measure(old,'opening-next'));
    await old.click('opening-next');
    await old.fight('win');
    await old.shot('旧-320-照镜战后');
    await old.click('opening-next');
    await old.shot('旧-320-灵髓');
    await old.click('choice','essence.drink');
    await old.click('prep','toad');
    console.log('Old primary', 'seedling prep', await measure(old,'start'));
    await old.shot('旧-320-守苗预备');
    await old.fight('loss');
    await old.shot('旧-320-满血守苗失败');
    const original = await old.save();
    await game.page.evaluate((key,data) => localStorage.setItem(key,data),key,original);
    await viewport(game,320,640);
    await game.page.reload();
    await game.click('continue');
    assert.equal((await stored(game)).campaign.months,3);
    await game.shot('新-320-旧档守苗补救');
    await main(game,'guided-formation');
    assert.equal((await game.state()).phase,'prep');
    await main(game,'start');
    await soloFinish(game);
    const live = await stored(game);
    assert.equal(live.battle.crop,2);
    assert.equal(live.campaign.months,3);
    assert.equal(live.campaign.battleCount.toad,2);
    assert.equal(live.campaign.done.toad,true);
    assert.deepEqual(live.campaign.choice,JSON.parse(original).campaign.choice);
    await game.page.goto(entry('learn'));
    assert.deepEqual((await stored(game)).campaign,live.campaign);
  } finally { await old.close(); await game.close(); }
}

async function oldLetter(formation,outcome) {
  const game = await env.open(target,true);
  try {
    await viewport(game,320,640);
    await game.page.goto(entry('party',formation));
    const plan = (await game.state()).party.plan;
    const [arena,kit,mode,focus,mates] = formation.split('.');
    assert.deepEqual([plan.arena,plan.kit,plan.mode,plan.focus,plan.mates.join('-')],[arena,kit,mode,focus,mates]);
    await main(game,'party-start');
    await partyFinish(game,outcome);
    await game.shot('原战帖-' + arena + '-' + focus + '-' + mates + '-' + outcome);
    assert.equal(await game.save(),null);
  } finally { await game.close(); }
}

try {
  const results = await Promise.allSettled([
    solo(320,640,'drink',true),
    solo(390,844,'feed',false),
    party(320,640),
    party(390,844),
    ...(oldTarget ? [oldChronicle()] : []),
  ]);
  const failures = results.filter(result=>result.status === 'rejected').map(result=>result.reason);
  if (failures.length) throw new AggregateError(failures,'Browser journeys failed');
  await Promise.all([
    oldLetter('kiln.tide.still.forge.alu-xu.arena.fixed','loss'),
    oldLetter('kiln.tide.still.spark.alu-xu.arena.fixed','win'),
    oldLetter('reeds.tide.still.needle.alu-xu.arena.fixed','loss'),
    oldLetter('reeds.tide.still.needle.alu-lu.arena.fixed','win'),
  ]);
  assert.deepEqual(env.issues,[]);
  console.log('Guided journeys, touch controls and save checks passed.');
} finally { await env.browser.close(); }
