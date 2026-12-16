import assert from 'node:assert/strict';
import { basename, dirname } from 'node:path';
import { copyReplay, createBrowserJourney, importArchive } from './browser-journey.mjs';

const [url, evidence, archive] = process.argv.slice(2);
const { open, browser, issues } = await createBrowserJourney(url, evidence);
const key = 'shanzhong-yijiazi-chronicle-v1';
const verdict = state => [state.phase, state.beat, state.playerHp, state.enemyHp];

async function duel(game, expected) {
  const prep = await game.state();
  assert.equal(await game.page.$eval('[data-tactic-forecast]',node => node.open),false);
  await game.page.click('[data-tactic-forecast] summary');
  const forecast = await game.text('[data-tactic-forecast] p');
  assert.match(forecast, new RegExp(expected[1] + ' 息 · ' + (expected[0] === 'win' ? '胜' : '败')));
  assert.deepEqual(verdict(await game.fight(expected[0])), expected);
  console.log(prep.encounter, JSON.stringify({ board: prep.board, measured: expected, forecast }));
}

try {
  const game = await open(url);
  await game.click('school-trial');
  await game.click('school-foe', 'schoolEmber');
  await game.click('preset','emberLate');
  await duel(game, ['loss', 10, 0, 14]);
  await game.shot('01-晚一息洗掉毒层', true);
  await game.click('retry', 'same');
  await game.click('slot', 2);
  await game.click('slot', 1);
  await duel(game, ['win', 5, 20, 0]);
  assert.match(await game.text('.attempt-comparison'), /10息败.*五息胜/);
  await game.shot('02-早一息点燃火毒', true);
  await game.click('school-foe', 'schoolFrost');
  await game.click('preset','frostEarly');
  await duel(game, ['loss', 12, 0, 10]);
  await game.shot('03-针早一格错过重击', true);
  await game.click('retry', 'same');
  await game.click('slot', 0);
  await game.click('slot', 1);
  await duel(game, ['win', 8, 34, 0]);
  await game.shot('04-霜封断招接剑', true);
  await game.click('retry', 'same');
  await game.click('preset','frostBolt');
  await duel(game, ['win', 6, 34, 0]);
  const record = await copyReplay(game);
  assert.equal(record.battle.rules, 11);
  assert.equal(record.battle.playerStartQi, 4);
  await game.click('return');
  await game.click('menu');
  await game.click('paste-replay', null, '#modal ');
  await game.page.$eval('#replay-text', (node, payload) => { node.value = payload; }, JSON.stringify(record));
  await game.click('play-pasted', null, '#modal ');
  await game.click('speed', 4);
  await game.phase('win');
  assert.deepEqual(verdict(await game.state()), ['win', 6, 34, 0]);
  await game.click('return');
  assert.equal(await game.save(), null);
  await game.close();

  const touch = await open(url, true);
  await touch.page.setViewport({ width:320, height:680, deviceScaleFactor:1, isMobile:true, hasTouch:true });
  await touch.click('new');
  await touch.click('prep','lesson');
  assert.equal((await touch.state()).board.length, 2);
  assert.equal(await touch.page.$('[data-action="element-kit"]'), null);
  await touch.click('formation-skip');
  await touch.fight('win');
  await touch.click('opening-next');
  await touch.click('formation-skip');
  await touch.fight('win');
  await touch.click('opening-next');
  await touch.click('choice','essence.gift');
  assert.equal((await touch.state()).board.length, 4);
  await touch.fit();
  await touch.shot('05-320四格新档领取', true);
  await touch.click('poison-kit');
  await touch.click('element-kit');
  const unlocked = JSON.parse(await touch.save());
  assert.equal(unlocked.campaign.inventory.venom, 1);
  assert.equal(unlocked.campaign.inventory.ember, 1);
  assert.equal(unlocked.campaign.inventory.frost, 1);
  assert.equal(await touch.page.$('[data-action="element-kit"]'), null);
  await touch.click('school-trial');
  await touch.click('school-foe','schoolEmber');
  await touch.click('school-foe','schoolFrost');
  await touch.click('start');
  await touch.page.waitForFunction(() => window.__omGame.getState().beat === 3);
  await touch.click('pause');
  await touch.fit();
  await touch.shot('06-320霜封暂停减弱动态');
  assert.equal((await touch.state()).beat, 3);
  await touch.click('mute');
  assert.match(await touch.text('#audio-label'), /静音/);
  await touch.click('pause');
  await touch.click('speed', 4);
  await touch.phase('win');
  await touch.click('return');
  assert.deepEqual(JSON.parse(await touch.save()), unlocked);
  await touch.click('prep', 'moss');
  await touch.click('preset','icePoison');
  await touch.click('start');
  await touch.page.waitForFunction(() => window.__omGame.getState().beat === 3);
  const interrupted = JSON.parse(await touch.save());
  assert.ok(interrupted.battle.foe.frost);
  await touch.page.reload();
  await touch.click('continue');
  await touch.phase('paused');
  assert.equal((await touch.state()).beat, 3);
  await touch.click('pause');
  await touch.click('speed', 4);
  await touch.phase('win');
  assert.deepEqual(verdict(await touch.state()), ['win', 4, 26, 0]);
  await touch.shot('07-320正式冰毒刷新续战', true);

  if (/^https?:/.test(url)) {
    const direct = new URL(url);
    for (const [mode, encounter] of [['ember','schoolEmber'], ['frost','schoolFrost']]) {
      direct.searchParams.set('trial', mode);
      await touch.page.goto(direct.href);
      assert.equal((await touch.state()).encounter, encounter);
      assert.equal((await touch.state()).phase, 'prep');
      const before = await touch.save();
      await touch.page.reload();
      assert.equal((await touch.state()).encounter, encounter);
      await touch.click('return');
      assert.equal((await touch.state()).phase, 'ready');
      assert.equal(await touch.save(), before);
      await touch.fit();
    }
    direct.searchParams.set('trial','unknown');
    await touch.page.goto(direct.href);
    assert.equal((await touch.state()).phase, 'ready');
  }
  await touch.close();

  for (const width of [320, 390, 430]) {
    const narrow = await open(url, true);
    await narrow.page.setViewport({ width, height:680, deviceScaleFactor:1, isMobile:true, hasTouch:true });
    await narrow.click('school-trial');
    await narrow.click('school-foe', 'schoolEmber');
    await narrow.click('preset', 'frostToEmber');
    await narrow.click('start');
    await narrow.page.waitForFunction(() => window.__omGame.getState().beat === 5 &&
      document.querySelector('[data-combat-status="foe"]')?.textContent.includes('火毒余'));
    await narrow.click('pause');
    await narrow.fit();
    assert.equal((await narrow.state()).beat, 5);
    assert.match(await narrow.text('[data-combat-status="foe"]'), /毒1\/4.*火毒余3息.*抗冻至8息/);
    const height = await narrow.page.$eval('.health.enemy', node => node.getBoundingClientRect().height);
    assert.ok(height < 96, 'Combat status height at ' + width + 'px: ' + height);
    console.log('Combat status at ' + width + 'px: ' + height + 'px');
    await narrow.shot('09-' + width + '冰火毒同场');
    await narrow.close();
  }

  if (archive) {
    const old = await open(url, true);
    await importArchive(old, basename(archive), dirname(archive));
    await old.click('tab','home');
    if (await old.page.$('[data-action="poison-kit"]')) await old.click('poison-kit');
    const original = JSON.parse(await old.save()).campaign;
    assert.ok(Object.keys(original.sky.lineages).length > 0);
    await old.click('element-kit');
    const updated = JSON.parse(await old.save()).campaign;
    assert.deepEqual(updated.sky.lineages, original.sky.lineages);
    assert.deepEqual(updated.conclusion, original.conclusion);
    assert.equal(updated.inventory.venom, original.inventory.venom);
    assert.equal(updated.inventory.ember, 1);
    assert.equal(updated.inventory.frost, 1);
    await old.page.reload();
    assert.equal(await old.page.evaluate(key => JSON.parse(localStorage.getItem(key)).campaign.growth.elementKit, key), true);
    await old.click('continue');
    await old.click('tab','home');
    assert.equal(await old.page.$('[data-action="element-kit"]'), null);
    await old.shot('08-飞升旧档领取仅一次', true);
    await old.close();
  }
  assert.deepEqual(issues, []);
  console.log('Browser checks passed for both manual comparisons, lightning replay, trial isolation, 320px reduced motion, mute and pause, in-progress restore, and old save upgrade.');
} finally {
  await browser.close();
}
