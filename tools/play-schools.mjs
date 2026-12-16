import assert from 'node:assert/strict';
import { basename, dirname } from 'node:path';
import { copyReplay, createBrowserJourney, importArchive } from './browser-journey.mjs';

const [url, evidence, legacyArchive] = process.argv.slice(2);
const { open, browser, issues } = await createBrowserJourney(url, evidence);

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const verdict = state => [state.phase, state.beat, state.playerHp, state.enemyHp];
const caseLog = [];

async function compare(game, foe, preset, expected, selected = false) {
  if (!selected) await game.click('school-foe', foe);
  await game.click('preset', preset);
  const prep = await game.state();
  assert.equal(prep.encounter, foe);
  const prediction = await game.text('[data-tactic-forecast] summary');
  assert.match(prediction, new RegExp(expected[1] + ' 息' + ({win:'胜', loss:'败'}[expected[0]])));
  const result = await game.fight(expected[0]);
  assert.deepEqual(verdict(result), expected);
  caseLog.push({ foe, preset, board: prep.board, result: verdict(result), prediction });
}

try {
  const game = await open(url);
  await game.click('school-trial');
  assert.equal(await game.save(), null);
  assert.equal(await game.page.$$eval('path[d="undefined"]', nodes => nodes.length), 0);
  await compare(game, 'schoolMoss', 'holdLate', ['loss', 4, 0, 88], true);
  await game.click('retry', 'same');
  await game.click('slot', 4);
  await game.click('slot', 3);
  assert.deepEqual(verdict(await game.fight('win')), ['win', 4, 12, 0]);
  assert.match(await game.text('.attempt-comparison'), /四息败.*四息胜/);
  await game.shot('01-只移动护身镜', true);
  await compare(game, 'schoolWash', 'burstLate', ['loss', 15, 0, 9]);
  await game.shot('02-迟一息被净化', true);
  await compare(game, 'schoolWash', 'burst', ['win', 3, 66, 0]);
  await game.shot('03-净化前引爆', true);
  const report = await copyReplay(game);
  assert.equal(report.battle.rules, 10);
  assert.equal(report.battle.playerStartQi, 4);
  await game.click('replay', 'same');
  await game.click('speed', 4);
  await game.phase('win');
  assert.deepEqual(verdict(await game.state()), ['win', 3, 66, 0]);
  await game.click('return');
  await game.click('return');
  assert.equal(await game.save(), null);
  await game.click('menu');
  await game.click('paste-replay', null, '#modal ');
  await game.page.$eval('#replay-text', (node, json) => { node.value = json; }, JSON.stringify(report));
  await game.click('play-pasted', null, '#modal ');
  await game.click('speed', 4);
  await game.phase('win');
  assert.deepEqual(verdict(await game.state()), ['win', 3, 66, 0]);
  await game.click('return');
  assert.equal(await game.save(), null);
  await game.close();

  const touch = await open(url, true);
  await touch.page.setViewport({ width: 320, height: 680, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await touch.click('new');
  await touch.click('prep', 'lesson');
  assert.equal((await touch.state()).board.length, 2);
  assert.equal(await touch.page.$('[data-action="poison-kit"]'), null);
  await touch.click('formation-skip');
  await touch.fight('win');
  await touch.click('opening-next');
  await touch.click('formation-skip');
  await touch.fight('win');
  await touch.click('opening-next');
  await touch.click('choice','essence.gift');
  await touch.fit();
  await touch.shot('04-320四格领取入口', true);
  await touch.click('poison-kit');
  await touch.click('school-trial');
  const chronicle = await touch.save();
  await touch.page.click('[data-tactic-forecast] summary');
  assert.match(await touch.text('[data-tactic-forecast]'), /我方.*敌方/);
  await touch.fit();
  await touch.shot('05-320敌情与预演', true);
  await touch.click('start');
  await touch.page.waitForFunction(() => document.querySelector('[data-combat-status="foe"]')?.textContent.includes('毒 4/4'));
  await touch.click('pause');
  const frame = await touch.state();
  await delay(520);
  assert.equal((await touch.state()).beat, frame.beat);
  assert.match(await touch.text('[data-combat-status="foe"]'), /發作|发作/);
  await touch.fit();
  await touch.shot('06-320层数倒数双方气血', true);
  await touch.click('mute');
  await touch.click('pause');
  await touch.click('speed', 4);
  await touch.phase('win');
  await touch.click('return');
  assert.equal(await touch.save(), chronicle);
  await touch.click('prep','moss');
  await touch.click('preset','hold');
  await touch.click('start');
  await touch.page.waitForFunction(() => window.__omGame.getState().beat === 2);
  await touch.page.reload();
  await touch.click('continue');
  await touch.phase('paused');
  assert.equal((await touch.state()).beat,2);
  await touch.click('pause');
  await touch.click('speed', 4);
  await touch.phase('win');
  assert.equal((await touch.state()).beat, 4);
  await touch.fit();
  await touch.shot('07-320正式斗法重载与结算', true);
  await touch.close();

  if (legacyArchive) {
    const legacy = await open(url, true);
    await legacy.page.setViewport({ width: 320, height: 680, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
    await importArchive(legacy, basename(legacyArchive), dirname(legacyArchive));
    const old = JSON.parse(await legacy.save()).campaign;
    await legacy.click('tab','home');
    await legacy.click('poison-kit');
    const updated = JSON.parse(await legacy.save()).campaign;
    assert.deepEqual(updated.conclusion, old.conclusion);
    assert.deepEqual(updated.sky.lineages, old.sky.lineages);
    assert.equal(updated.growth.study.poison.points,2);
    await legacy.shot('08-320飞升旧档领取', true);
  }
  assert.deepEqual(issues, []);
  console.log(JSON.stringify(caseLog, null, 2));
  console.log('Desktop contact replay, 320px touch, mute, pause, saved restoration and independent trials passed.');
} finally {
  await browser.close();
}
