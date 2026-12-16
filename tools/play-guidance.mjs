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
const action = (name,id) => '[data-action="' + name + '"]' + (id == null ? '' : '[data-id="' + id + '"]');
const measure = (game,name,id) => game.page.$eval(action(name,id),node => Math.round(node.getBoundingClientRect().bottom + scrollY));
async function main(game,name,id) {
  const bottom = await measure(game,name,id);
  assert.ok(bottom <= game.page.viewport().height, name + ' ends at ' + bottom + 'px');
  console.log(game.page.viewport().width + 'px',name,id ?? '',bottom);
  await game.click(name,id);
}
const stored = async game => JSON.parse(await game.save());
const soloFinish = async (game,outcome = 'win') => {
  if ((await game.state()).phase !== outcome) await game.page.locator(action('speed',4)).click();
  await game.phase(outcome);
};
const partyFinish = async (game,outcome = 'win') => { await game.click('party-speed',4); await game.phase(outcome); };
const board = async game => (await game.state()).board;
const warn = game => game.text('#formation-warning');

async function dragSlot(game, from, to) {
  const source = await game.page.$(action('slot',from));
  const target = await game.page.$(action('slot',to));
  const [origin, destination] = await Promise.all([source.boundingBox(), target.boundingBox()]);
  const x = origin.x + origin.width / 2;
  const y = origin.y + origin.height / 2;
  await game.page.mouse.move(x,y);
  await game.page.mouse.down();
  await game.page.mouse.move(destination.x + destination.width / 2, destination.y + destination.height / 2, {steps:16});
  await game.page.mouse.up();
}

async function shapeGarden(game, hiveSlot) {
  await main(game,'formation-clear');
  assert.deepEqual(await board(game),[null,null,null,null]);
  await main(game,'relic','hive');
  assert.equal(await game.page.$eval(':focus', node => node.dataset.id),'1');
  await main(game,'slot',3);
  assert.match(await warn(game),/赶不上第三息/);
  assert.deepEqual(await board(game),[null,null,null,null]);
  await main(game,'slot',hiveSlot);
  await main(game,'relic','drum');
  assert.equal(await game.page.$eval(':focus', node => node.dataset.id),'3');
  await main(game,'slot',0);
  assert.match(await warn(game),/等活蜂/);
  if (hiveSlot === 1) {
    await main(game,'slot',2);
    assert.match(await warn(game),/第七息花鼓差 1 气/);
  }
  await main(game,'slot',3);
  await main(game,'slot',hiveSlot);
  await main(game,'slot',hiveSlot === 1 ? 2 : 1);
  await game.fit();
}

async function solo(width, height, essence, late) {
  const game = await env.open(target,true);
  try {
    const capture = name => game.shot(width + '-' + essence + '-' + name);
    await viewport(game,width,height);
    await game.fit();
    await capture('01-首页');
    await main(game,'new');
    await main(game,'prep','lesson');
    assert.deepEqual(await board(game),[null,null]);
    await capture('02-两格试剑');
    const blank = await game.save();
    await main(game,'start');
    assert.match(await warn(game),/点器囊/);
    await main(game,'slot',0);
    assert.match(await warn(game),/青竹剑/);
    await main(game,'relic','twig');
    await main(game,'relic','twig');
    await main(game,'slot',1);
    assert.match(await warn(game),/第一格/);
    assert.equal(await game.save(),blank);
    await capture('02b-错误落位恢复');
    await main(game,'slot',0);
    assert.deepEqual(await board(game),['twig',null]);
    await game.page.reload();
    await main(game,'continue');
    assert.deepEqual(await board(game),['twig',null]);
    await main(game,'start');
    await soloFinish(game);
    assert.match(await game.text('#side h2'),/学会一剑一息/);
    await capture('03-两格首胜');
    await main(game,'opening-next');
    await capture('04-第三格摆镜');
    await main(game,'relic','twig');
    assert.match(await warn(game),/护身镜/);
    await main(game,'relic','mirror');
    await main(game,'slot',1);
    assert.match(await warn(game),/提前一息也能挡/);
    await capture('04b-第二格留空');
    await main(game,'slot',2);
    await main(game,'start');
    await soloFinish(game);
    assert.match(await game.text('#side h2'),/镜光挡下竹哨/);
    assert.match(await game.text('#side .verse'),/21 点伤害/);
    await capture('05-镜挡竹哨');
    await main(game,'opening-next');
    await capture('06-四格选灵髓');
    for (const choice of ['drink','feed','gift']) {
      assert.ok(await measure(game,'choice','essence.' + choice) <= height,'Spirit choice outside first viewport: ' + choice);
    }
    await main(game,'choice','essence.' + essence);
    await main(game,'prep','toad');
    assert.deepEqual(await board(game),['twig',null,'mirror',null]);
    await capture('06b-清盘整理');
    await game.click('return');
    await main(game,'prep','toad');
    await shapeGarden(game, width === 320 ? 2 : 1);
    await capture('07-蜂鼓守苗');
    await main(game,'start');
    await soloFinish(game);
    const harvested = await stored(game);
    assert.equal(harvested.battle.crop,2);
    assert.equal(harvested.campaign.board.length,6);
    assert.equal(harvested.campaign.guideAuto,true);
    assert.equal(harvested.campaign.months,0);
    await capture('08-两株与开六格');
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

async function formationPractice() {
  const game = await env.open(target);
  try {
    await game.click('new');
    const chronicle = await game.save();
    await game.click('menu');
    await game.click('formation-trial');
    assert.equal((await game.state()).trial,true);
    assert.deepEqual(await board(game),[null,null]);
    await game.page.keyboard.press('Enter');
    await game.page.keyboard.press('Enter');
    assert.deepEqual(await board(game),['twig',null]);
    await game.shot('桌面-键盘落剑');
    await game.click('return');
    assert.equal((await game.state()).phase,'world');
    assert.equal(await game.save(),chronicle);

    await game.page.goto(entry('formation'));
    await game.click('formation-skip');
    assert.deepEqual(await board(game),['twig',null]);
    assert.equal((await game.state()).phase,'prep');
    await game.shot('桌面-推荐阵待开阵');
    await game.page.reload();
    assert.deepEqual(await board(game),[null,null]);
    // A native HTML drag moves the selected relic directly into its real slot.
    await game.page.evaluate(() => {
      const sword = document.querySelector('[data-action="relic"][data-id="twig"]');
      const dataTransfer = new DataTransfer();
      sword.dispatchEvent(new DragEvent('dragstart', { bubbles:true, dataTransfer }));
      const wrong = document.querySelector('[data-action="slot"][data-id="1"]');
      wrong.dispatchEvent(new DragEvent('drop', { bubbles:true, dataTransfer }));
    });
    assert.deepEqual(await board(game),[null,null]);
    assert.match(await warn(game),/第一格/);
    await game.page.evaluate(() => {
      const sword = document.querySelector('[data-action="relic"][data-id="twig"]');
      const dataTransfer = new DataTransfer();
      sword.dispatchEvent(new DragEvent('dragstart', { bubbles:true, dataTransfer }));
      const first = document.querySelector('[data-action="slot"][data-id="0"]');
      first.dispatchEvent(new DragEvent('drop', { bubbles:true, dataTransfer }));
    });
    assert.deepEqual(await board(game),['twig',null]);
    await game.click('start');
    await game.click('pause');
    const paused = await game.state();
    assert.equal(paused.phase,'paused');
    await game.click('pause');
    await soloFinish(game);
    await game.click('replay','same');
    await soloFinish(game);
    await game.click('return');
    await game.click('opening-next');
    await game.click('relic','mirror');
    await game.click('slot',2);
    await game.fight('win');
    await game.click('opening-next');
    await shapeGarden(game, 1);
    assert.deepEqual(await board(game),[null,null,'hive','drum']);
    await dragSlot(game,2,0);
    assert.deepEqual(await board(game),[null,null,'hive','drum']);
    assert.match(await warn(game),/第一格先留空/);
    await dragSlot(game,2,1);
    assert.deepEqual(await board(game),[null,'hive',null,'drum']);
    await game.shot('桌面-拖动蜂房换位');
    await game.fight('win');
    assert.match(await game.text('#side .verse'),/守住 2 株/);
    await game.shot('桌面-独立练习完成');
    assert.equal(await game.save(),chronicle);
    await game.click('return');
    assert.equal(await game.save(),chronicle);
    assert.equal((await game.state()).phase,'ready');
    await game.click('continue');
    assert.equal((await game.state()).phase,'world');
    assert.deepEqual((await stored(game)).campaign.board,JSON.parse(chronicle).campaign.board);
  } finally { await game.close(); }
}

async function skipPractice() {
  const game = await env.open(target,true);
  try {
    await viewport(game,320,640);
    await main(game,'new');
    await main(game,'prep','lesson');
    await main(game,'formation-skip');
    assert.equal((await stored(game)).campaign.months,0);
    assert.equal((await game.state()).phase,'prep');
    assert.deepEqual(await board(game),['twig',null]);
    await game.page.reload();
    await main(game,'continue');
    await main(game,'start');
    await game.page.reload();
    await main(game,'continue');
    await game.phase('paused');
    await game.click('pause');
    await soloFinish(game);
    await main(game,'opening-next');
    assert.deepEqual(await board(game),['twig',null,null]);
    const chronicle = await game.save();
    await game.page.goto(entry('formation'));
    for (const id of ['lesson','guard','toad']) {
      await main(game,'formation-skip');
      assert.equal((await game.state()).phase,'prep');
      if (id === 'toad') {
        await main(game,'formation-free');
        await game.click('preset','clear');
        await game.fight('loss');
        assert.match(await game.text('#side .verse'),/最后一株被吞/);
        assert.match(await game.text('#side .lesson-advance'),/重新练这一段.*退出练习/);
        await main(game,'formation-restart',id);
        await main(game,'formation-skip');
      }
      await main(game,'start');
      await soloFinish(game);
      if (id === 'toad') {
        assert.equal(await measure(game,'return') <= 640,true);
        await game.shot('320-独立课三段跳过仍可战斗');
        await game.click('formation-restart',id);
        assert.deepEqual(await board(game),['twig',null,'mirror',null]);
        await game.click('return');
      } else await main(game,'opening-next');
    }
    assert.equal(await game.save(),chronicle);
  } finally { await game.close(); }
}

async function shortKeyboard() {
  const game = await env.open(target);
  try {
    await game.page.setViewport({width:320,height:568,deviceScaleFactor:1});
    await game.click('new');
    await game.click('prep','lesson');
    for (const id of ['lesson','guard']) {
      assert.equal((await game.state()).encounter,id);
      await game.click('formation-skip');
      await game.fight('win');
      await game.click('opening-next');
    }
    await game.click('choice','essence.feed');
    await game.click('prep','toad');
    await game.click('formation-clear');
    await game.page.keyboard.press('Enter');
    await game.page.keyboard.press('Enter');
    await game.page.keyboard.press('Enter');
    await game.page.keyboard.press('Enter');
    const focused = await game.page.$eval(':focus', node => {
      const rect = node.getBoundingClientRect();
      return { action:node.dataset.action, visible:rect.top >= 0 && rect.bottom <= innerHeight };
    });
    assert.deepEqual(focused,{ action:'start', visible:true });
    await game.page.keyboard.press('Enter');
    await game.phase('playing');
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
    await old.click('preset','clear');
    await old.fight('loss');
    await old.shot('旧-320-满血守苗失败');
    const original = await old.save();
    const months = JSON.parse(original).campaign.months;
    await game.page.evaluate((key,data) => localStorage.setItem(key,data),key,original);
    await viewport(game,320,640);
    await game.page.reload();
    await game.click('continue');
    assert.equal((await stored(game)).campaign.months,months);
    await game.shot('新-320-旧档守苗补救');
    await main(game,'guided-formation');
    assert.equal((await game.state()).phase,'prep');
    await main(game,'start');
    await soloFinish(game);
    const live = await stored(game);
    assert.equal(live.battle.crop,2);
    assert.equal(live.campaign.months,months);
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
    solo(390,844,'gift',false),
    formationPractice(),
    skipPractice(),
    shortKeyboard(),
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
