import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createBrowserJourney, firstVolume, copyReplay, importArchive } from './browser-journey.mjs';
import { port, sequel } from './play-frontier.mjs';

const [target, evidence, mode = 'full', archives = evidence] = process.argv.slice(2);
const { open, browser, issues } = await createBrowserJourney(target, evidence);
await mkdir(archives, { recursive:true });

const stored = async game => JSON.parse(await game.save()).campaign;
const unfold = async (game, selector) => game.page.$eval(selector, details => { details.open = true; });
const waitForContact = game => game.page.waitForFunction(() => {
  const cue = document.querySelector('.cue[data-contact]');
  return cue && cue.textContent === cue.dataset.contact;
});
const pauseAt = async (game, beat) => {
  await game.page.waitForFunction(turn => window.__omGame.getState().beat === turn, { timeout:18000 }, beat);
  await game.click('pause');
  assert.equal((await game.state()).paused, true);
};

async function verifyCopiedReplay(game, rules) {
  const before = await game.state();
  const original = await game.save();
  const copied = await copyReplay(game);
  assert.equal(copied.battle.rules, rules);
  await game.click('menu');
  await game.click('paste-replay');
  await game.page.$eval('#replay-text', (node, record) => { node.value = JSON.stringify(record); }, copied);
  await game.click('play-pasted');
  await game.click('speed', 4);
  await game.phase(before.phase);
  const after = await game.state();
  const result = state => [state.beat, state.playerHp, state.enemyHp, state.objective];
  assert.deepEqual(result(after), result(before));
  await game.click('return');
  assert.equal(await game.save(), original);
  console.log('Copied replay preserved rule version and result:', rules, JSON.stringify(result(after)));
}

const duel = async (game, id, { photograph, expected = 'win' } = {}) => {
  await game.click('sky-prep', id);
  await game.click('sky-recommend');
  if (photograph) await game.shot(photograph, true);
  await game.fight(expected);
  console.log(id, JSON.stringify(await game.state().then(({phase,beat,playerHp,objective}) => ({ phase,beat,playerHp,objective }))));
};

async function chapters(game, road = 'river') {
  const { click, state, text, shot } = game;
  assert.equal((await state()).realm, 'void');
  await click('tab', 'home', '#dock ');
  await click('void-ending');
  await click('close', null, '#modal ');
  await click('sky-continue', null, '#dock ');
  await click('journey-road', road);
  await duel(game, 'joinSelf');
  assert.equal((await state()).realm, 'union');
  await shot('10-合体突破');
  await click('return');
  await duel(game, 'joinedCrossing', { photograph:'11-合体布阵' });
  await unfold(game, '.growth-recap:last-of-type');
  assert.match(await text('#side'), /合体·.+耗 1 气/);
  const rule = JSON.parse(await game.save()).battle.events.find(event => event.power === 'union' && !event.missed);
  await click('replay-moment', rule.turn, '.growth-recap:last-of-type ');
  await waitForContact(game);
  await shot('12-合体人影归一');
  await game.phase('paused');
  await click('return');
  await click('return');
  await click('journey-road', road);
  await duel(game, 'grandVow');
  assert.equal((await state()).realm, 'grand');
  await shot('13-大乘突破');
  await click('return');
  await duel(game, 'vowWatch', { photograph:'14-大乘布阵' });
  await unfold(game, '.growth-recap:last-of-type');
  assert.match(await text('#side'), /道力 [34].+开锋/);
  await click('return');
  await click('sky-begin');
  await game.fit();
}

async function ordeals(game, { refresh = false, fail = false, touch = false } = {}) {
  const { click, state, text, shot, page, fit, fight } = game;
  assert.equal((await state()).sky.leg, 0);
  await shot(touch ? '手机-01-三劫入口' : '15-三劫入口', true);
  await click('sky-prep', 'cloudBolt');
  if (fail) {
    await click('preset', 'clear', '#dock ');
    if (await page.$('[data-action="sky-timing"][data-id="mandate-off"]')) await click('sky-timing', 'mandate-off');
    await fight('loss');
    assert.match(await text('#side'), /没有挡足 24/);
    await shot('16-天雷失败复盘', true);
    await click('retry', 'same');
  }
  await click('sky-recommend');
  if (touch) {
    await click('sky-timing', 'ward');
    await click('slot', 6);
    await fit();
    await shot('手机-02-天雷布阵', true);
  }
  await click('start');
  await pauseAt(game, 3);
  const pausedAt = (await state()).beat;
  await page.waitForFunction(() => document.querySelector('[data-action="pause"]').textContent === '继续');
  assert.equal((await state()).beat, pausedAt);
  await click('speed', 4);
  await click('pause');
  await game.phase('win');
  assert.equal((await state()).objective.protected, 2);
  await unfold(game, '.growth-recap:last-of-type');
  const lightningBeat = 3;
  await click('replay-moment', lightningBeat, '.growth-recap:last-of-type ');
  await waitForContact(game);
  await shot(touch ? '手机-03-天雷回放' : '17-天雷实战');
  await game.phase('paused');
  await click('return');
  await click(touch ? 'frontier-back' : 'return');
  assert.equal((await state()).sky.leg, 1);
  await click('sky-aid', 'ward');
  if (refresh) {
    const before = await game.save();
    await page.reload();
    await click('continue');
    assert.deepEqual(JSON.parse(await game.save()), JSON.parse(before));
    assert.equal((await state()).sky.aid, 'ward');
    console.log('Intermission reload restored leg and next aid.');
  }
  await duel(game, 'hollowWind', { photograph:touch ? undefined : '18-偃息风布阵' });
  await unfold(game, '.growth-recap:last-of-type');
  assert.match(await text('#side'), /偃息风抽走/);
  await shot(touch ? '手机-04-偃息风' : '19-偃息风结算', true);
  await click(touch ? 'frontier-back' : 'return');
  await click('sky-aid', 'breath');
  await duel(game, 'oldFlame', { photograph:touch ? undefined : '20-迷途灯布阵' });
  assert.ok((await state()).objective.lamp >= 1);
  await shot(touch ? '手机-05-迷途灯' : '21-迷途灯结算', true);
  if (!touch) await verifyCopiedReplay(game, 8);
  await click(touch ? 'frontier-back' : 'return');
  assert.equal((await state()).sky.leg, 3);
  await fit();
}

async function ascend(game, { second = true, touch = false } = {}) {
  const { click, state, text, shot, fit, fight } = game;
  await click('sky-path', 'lamp');
  await click('sky-heritage', 'seed');
  await click('sky-ascent');
  await click('sky-recommend');
  await fit();
  await fight('win');
  assert.equal((await state()).sky.lineages.lamp.heritage, 'seed');
  await shot(touch ? '手机-06-携灯飞升' : '22-携灯飞升');
  await click('sky-ending', 'lamp');
  assert.match(await text('#modal'), /苇种.+云水/);
  await shot(touch ? '手机-07-飞升结局' : '23-飞升结局');
  await click('sky-scene', 'lamp', '#modal ');
  await fit();
  assert.match(await text('#stage-ui'), /年谱回看/);
  await click('sky-scene-close');
  await click(touch ? 'frontier-back' : 'return');
  await duel(game, 'immortalLamp');
  await unfold(game, '.growth-recap:last-of-type');
  assert.match(await text('#side'), /回照护体/);
  await shot(touch ? '手机-08-仙界首战' : '24-仙界归照', true);
  const first = (await state()).sky.best.immortalLamp;
  const balance = (await stored(game))?.stones;
  await click(touch ? 'frontier-back' : 'return');
  await duel(game, 'immortalLamp');
  assert.equal((await stored(game))?.stones, balance);
  assert.deepEqual((await state()).sky.best.immortalLamp, first);
  await click(touch ? 'frontier-back' : 'return');
  if (!second) return;
  await unfold(game, '.sky-route-details');
  await click('sky-path', 'blade');
  await click('sky-heritage', 'oar');
  await click('sky-ascent');
  await click('sky-recommend');
  await fight('win');
  assert.equal((await state()).sky.lineages.blade.heritage, 'oar');
  await shot('25-开门飞升');
  await click('sky-ending', 'blade');
  assert.match(await text('#modal'), /第四道划痕/);
  await click('close', null, '#modal ');
  await click(touch ? 'frontier-back' : 'return');
  await duel(game, 'immortalBlade');
  await unfold(game, '.growth-recap:last-of-type');
  assert.match(await text('#side'), /开霁破云/);
  await shot('26-仙界开霁', true);
  await click(touch ? 'frontier-back' : 'return');
  assert.equal(Object.keys((await state()).sky.lineages).length, 2);
  console.log('Both routes and records retained; repeat fights paid no duplicate reward.');
}

async function replayPrevious(game) {
  await importArchive(game, '炼虚未完年谱.json', archives);
  assert.equal((await game.state()).realm, 'void');
  assert.equal((await game.state()).view, 'prep');
  await game.fight('win');
  await verifyCopiedReplay(game, 7);
  await game.click('return');
  assert.match(await game.text('#side'), /继续修行 · 松津合影/);
  await game.click('sky-continue');
  assert.match(await game.text('#side'), /旧桨还有另一面/);
  await game.shot('旧版未完档接上卷六', true);
}

async function quick(game) {
  const { click, fit, state, save, shot } = game;
  const original = await save();
  await click('frontier-trial');
  await click('frontier-enter');
  await fit();
  await shot('手机-00-后续试玩入口', true);
  for (const [chapter, encounter] of [['union','joinedCrossing'], ['grand','vowWatch']]) {
    await click('sky-demo', chapter);
    assert.equal((await state()).encounter, encounter);
    await unfold(game, '.sky-schools');
    await click('preset', 'thunder');
    await click('sky-recommend');
    await fit();
    await shot('手机-预演-' + chapter, true);
    await game.fight('win');
    await click('frontier-back');
    await click('tab', 'lab');
  }
  await click('sky-demo', 'ordeal');
  await ordeals(game, { touch:true });
  await click('tab', 'lab');
  await click('sky-demo', 'ascent');
  await ascend(game, { second:false, touch:true });
  await click('return', null, '#dock ');
  assert.equal(await save(), original);
  assert.equal((await state()).trial, false);
  console.log('The four touch demos preserved the original archive byte for byte.');
}

try {
  if (mode === 'archive') {
    const game = await open(target);
    await firstVolume(game, { capture:true, archiveDir:archives });
    await port(game);
    await sequel(game, {
      atVoid:() => game.writeSave(join(archives, '炼虚未完年谱.json')),
      atVoidWin:() => game.writeSave(join(archives, '炼虚结局战报年谱.json')),
    });
    await game.writeSave(join(archives, '炼虚终局年谱.json'));
    console.log('Actual previous-release browser profiles captured before and after the Void ending.');
  } else if (mode === 'touch') {
    const game = await open(target, true);
    await importArchive(game, '炼虚终局年谱.json', archives);
    await game.page.reload();
    await quick(game);
    await replayPrevious(game);
  } else {
    const game = await open(target);
    if (mode === 'full') {
      await firstVolume(game);
      await port(game);
      await sequel(game, { tryLoss:true });
    } else {
      await importArchive(game, '炼虚终局年谱.json', archives);
      assert.match(await game.text('#side'), /继续修行 · 松津合影/);
    }
    await chapters(game, mode === 'full' ? 'river' : 'ridge');
    await ordeals(game, { refresh:true, fail:true });
    await ascend(game);
    await game.writeSave(join(evidence, '已飞升年谱.json'));
    await game.page.reload();
    await game.click('continue');
    assert.equal(Object.keys((await game.state()).sky.lineages).length, 2);
    await game.click('tab', 'home', '#dock ');
    assert.match(await game.text('#dock'), /留灯试约/);
    await game.click('tab', 'sect', '#dock ');
    await game.click('tab', 'rift', '#dock ');
    assert.match(await game.text('#dock'), /悬星墟/);
  }
  assert.deepEqual(issues, []);
} catch (error) {
  if (issues.length) console.error('Browser diagnostics', issues);
  throw error;
} finally {
  await browser.close();
}
