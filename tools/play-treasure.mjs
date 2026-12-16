import assert from 'node:assert/strict';
import { createBrowserJourney, copyReplay, importArchive } from './browser-journey.mjs';

const [target, evidence, mode = 'desktop', archives = evidence] = process.argv.slice(2);
const { open, browser, issues } = await createBrowserJourney(target,evidence);
const prefix = mode === 'touch' ? '手机-' : '';
const tick = (page, time) => page.evaluate(ms => new Promise(resolve => setTimeout(resolve, ms)), time);
const finishShow = game => game.page.waitForSelector('#modal [data-action="cache-claim"]', { visible:true });

async function openGift(game, { watch = false } = {}) {
  await game.click('cache-open', 'welcome', '#side ');
  if (watch) {
    await tick(game.page, 440);
    await game.shot(prefix + '01-金扣与符纹');
    await tick(game.page, 300);
    await game.shot(prefix + '02-启盖飞宝');
  }
  const skip = await game.page.$('#modal [data-action="cache-skip"]');
  if (skip && !watch) await game.click('cache-skip', null, '#modal ');
  await finishShow(game);
  await game.fit();
  await game.shot(prefix + '03-三选一');
  const offer = (await game.state()).treasure.offer;
  assert.equal(offer.relics.length, 3);
  assert.equal((await game.state()).treasure.boxes.welcome, 0);
  return offer;
}

async function takeKnot(game, offer) {
  await game.click('cache-claim', offer.serial + '.swordKnot', '#modal ');
  await game.click('cache-fit', 'swordKnot', '#modal ');
  let state = (await game.state()).treasure;
  assert.equal(state.active, 'fox');
  assert.equal(state.equipped[0], 'swordKnot');
  assert.equal(state.dust, 1);
  await game.click('cache-replay', null, '#dock ');
  const skip = await game.page.$('#modal [data-action="cache-skip"]');
  if (skip) await game.click('cache-skip', null, '#modal ');
  assert.equal(await game.page.$('#modal [data-action="cache-claim"]'), null);
  await game.click('close', null, '#modal ');
  assert.deepEqual((await game.state()).treasure, state);
}

async function withAndWithout(game) {
  await game.click('treasure-fight');
  const board = (await game.state()).board;
  const comparison = await game.text('#side');
  assert.match(comparison, /原周天 · 平/);
  assert.match(comparison, /带宝具与灵宠 · 胜/);
  await game.shot(prefix + '04-同阵对照', true);
  await game.click('start');
  await game.page.waitForFunction(() => window.__omGame.getState().beat === 2 &&
    document.querySelector('.cue')?.textContent?.includes('逐灯'));
  await game.shot(prefix + '05-白狐跃斩');
  await game.click('speed', 4);
  await game.phase('win');
  const loaded = await game.state();
  await game.page.$eval('.treasure-recap', node => { node.open = true; });
  assert.match(await game.text('.treasure-recap'), /藏锋剑穗 · 直击 16/);
  assert.match(await game.text('.treasure-recap'), /逐灯 · 直击 22/);
  await game.shot(prefix + '06-白狐共斗实战', true);
  const replay = await copyReplay(game);
  assert.equal(replay.battle.rules, 9);
  assert.deepEqual(replay.battle.treasure, {relics:['swordKnot'],pet:'fox',rank:0,sets:true});
  await game.click('treasure-back');
  await game.click('treasure-kit');
  await game.click('treasure-equip','0.none','#modal ');
  await game.click('treasure-pane','pets','#modal ');
  await game.click('pet-equip','fox','#modal ');
  await game.click('close',null,'#modal ');
  await game.click('treasure-fight');
  assert.deepEqual((await game.state()).board, board);
  await game.fight('draw');
  const bare = await game.state();
  assert.ok(loaded.enemyHp < bare.enemyHp);
  console.log('Same formation:', JSON.stringify({ board, withTreasure:[loaded.phase,loaded.beat,loaded.enemyHp], bare:[bare.phase,bare.beat,bare.enemyHp] }));
  await game.click('treasure-back');
}

async function isolated(game) {
  if (mode === 'touch') {
    await importArchive(game, '炼虚终局年谱.json', archives);
    await game.page.reload();
  }
  const initial = await game.save();
  await game.click('treasure-trial');
  const offer = await openGift(game, { watch:mode !== 'touch' });
  await takeKnot(game, offer);
  await withAndWithout(game);
  await game.click('return', null, '#side ');
  assert.equal(await game.save(), initial);
  assert.equal((await game.state()).trial, false);
}

async function persisted(game) {
  await importArchive(game, '炼虚终局年谱.json', archives);
  const c = (await game.state()).treasure;
  assert.equal(c.boxes.welcome, 1);
  await game.click('tab','treasure','#dock ');
  const offer = await openGift(game);
  await game.page.reload();
  await game.click('continue');
  assert.deepEqual((await game.state()).treasure.offer, offer);
  assert.equal((await game.state()).treasure.boxes.welcome, 0);
  await game.click('cache-resume',null,'#side ');
  const skip = await game.page.$('#modal [data-action="cache-skip"]');
  if (skip) await game.click('cache-skip', null, '#modal ');
  await finishShow(game);
  await takeKnot(game, offer);
  await game.click('tab','rift','#dock ');
  for (let attempt = 0; attempt < 2; attempt++) {
    await game.click('rift-start','marsh');
    await game.click('rift-node','loot');
    await game.click('rift-node','rest');
    await game.click('rift-leave');
  }
  await game.click('tab','treasure','#dock ');
  assert.equal((await game.state()).treasure.boxes.reed, 2);
  for (let count = 0; count < 2; count++) {
    await game.click('cache-open','reed','#dock ');
    const skipReed = await game.page.$('#modal [data-action="cache-skip"]');
    if (skipReed) await game.click('cache-skip', null, '#modal ');
    await finishShow(game);
    const reel = (await game.state()).treasure.offer;
    const owned = (await game.state()).treasure.owned;
    const chosen = reel.relics.find(id => !owned[id]) ?? reel.relics[0];
    await game.click('cache-claim',reel.serial + '.' + chosen,'#modal ');
    await game.click('close',null,'#modal ');
  }
  const evolved = (await game.state()).treasure;
  assert.ok(evolved.dust >= 5);
  await game.click('treasure-kit');
  await game.click('treasure-pane','pets','#modal ');
  await game.click('pet-befriend','turtle','#modal ');
  await game.click('pet-equip','turtle','#modal ');
  await game.shot('07-四宠图鉴与结契', true);
  await game.click('close',null,'#modal ');
  assert.equal((await game.state()).treasure.active,'turtle');
  console.log('Old archive redeemed one gift; refresh kept the same offer; two return routes earned two chests and unlocked a turtle.');
}

try {
  const game = await open(target, mode === 'touch');
  if (mode === 'opening') {
    await game.click('new');
    await game.click('prep','lesson');
    await game.click('formation-skip');
    await game.fight('win');
    await game.click('opening-next');
    await game.click('formation-skip');
    await game.fight('win');
    await game.click('opening-next');
    assert.equal((await game.state()).board.length, 4);
    assert.equal((await game.state()).treasure.boxes.welcome, 1);
    await game.click('tab','treasure','#dock ');
    assert.match(await game.text('#side'),/渡口的一只箱/);
    await game.shot('四格后赠匣');
  } else if (mode === 'old') await persisted(game);
  else await isolated(game);
  assert.deepEqual(issues, []);
} catch (error) {
  if (issues.length) console.error('Browser diagnostics', issues);
  throw error;
} finally {
  await browser.close();
}
