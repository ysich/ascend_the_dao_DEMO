import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBrowserJourney, firstVolume, copyReplay, importArchive } from './browser-journey.mjs';

export async function port(game) {
  const { click, fight, select, text } = game;
  await click('journey-continue');
  await click('journey-road','river');
  await click('prep','steles');
  await click('preset','late-swarm');
  await select('tactic','flank');
  for (const id of ['steles','pass','hollowSky','lantern']) {
    if (id !== 'steles') {
      if (id === 'hollowSky') await click('journey-road','river');
      await click('prep',id);
    }
    await fight('win');
    await click('return');
  }
  assert.match(await text('#side'),/灯下归来/);
}

async function formation(game, board, mark, bond, mode, echo, field, imprint) {
  const { click, select, state } = game;
  await click('preset','clear');
  for (const [slot,item] of board.entries()) {
    if (!item) continue;
    await click('relic',item);
    await click('slot',slot);
  }
  assert.deepEqual((await state()).board, board);
  if ((await state()).spiritSlot !== mark) {
    await click('spirit');
    await click('slot',mark);
  }
  await select('realm-bond',bond);
  await select('realm-mode',mode);
  await select('realm-echo',echo[0]);
  await select('realm-slot',echo[1]);
  if (field) {
    await select('realm-field',field[0]);
    await select('realm-field-slot',field[1]);
  }
  if (imprint) {
    await select('realm-imprint',imprint[0]);
    await select('realm-imprint-slot',imprint[1]);
  }
}

async function chooseSect(game, id) {
  await game.click('tab','sect','#dock ');
  await game.click('sect-preview',id);
  await game.click('sect-join',id);
  if (await game.page.$('#modal[open]')) await game.click('sect-join',id,'#modal ');
}

async function verifyCopy(game, expectedPower) {
  const before = await game.state();
  const original = await game.save();
  const copied = await copyReplay(game);
  assert.equal(copied.battle.rules,7);
  assert.ok(copied.battle.realm[expectedPower]);
  await game.click('menu');
  await game.click('paste-replay');
  await game.page.$eval('#replay-text', (node, text) => { node.value = text; }, JSON.stringify(copied));
  await game.click('play-pasted');
  await game.click('speed',4);
  await game.phase(before.phase);
  const after = await game.state();
  assert.deepEqual([after.beat,after.playerHp,after.enemyHp],[before.beat,before.playerHp,before.enemyHp]);
  await game.click('return');
  assert.equal(await game.save(), original);
}

export async function sequel(game, { lateBranch = 'river', tryLoss = false, atVoid, atVoidWin } = {}) {
  const { click, fight, text, state, shot, fit, page, save } = game;
  const current = JSON.parse(await save()).campaign;
  if (!current.inventory.tide) {
    await click('tab','shop');
    await click('buy','tide');
    await click('tab','story');
  }
  await click('beyond');
  await click('journey-road',lateBranch);
  await chooseSect(game,'fen');
  await click('commission','survey');
  await shot('01-拂苇坞',true);
  await click('tab','rift','#dock ');
  await click('rift-start','marsh');
  await click('rift-node','loot');
  const checkpoint = (await state()).rift;
  await page.reload();
  await click('continue');
  assert.deepEqual((await state()).rift,checkpoint);
  await click('rift-node','rest');
  await shot('02-苇井路线',true);
  await click('rift-leave');
  assert.match(await text('#dock'),/取回苇井水纹/);
  await click('tab','sect','#dock ');
  await click('sect-claim','survey');
  await click('sect-learn');
  assert.match(await text('#dock'),/传承已习得/);
  await click('tab','story','#dock ');
  await click('prep','weave');
  if (tryLoss) {
    await click('preset','clear');
    assert.notEqual((await fight()).phase,'win');
    await click('retry','same');
  }
  await formation(game,['hive',null,null,'mirror',null,'drum','tide',null],2,'tide','ward',['guard',3]);
  await fight('win');
  assert.equal((await state()).realm,'spirit');
  await shot('03-化神突破');
  await click('return');
  await click('prep','tideGate');
  await formation(game,[null,'hive','mirror',null,'tide','stone',null,null],0,'mirror','breath',['guard',2],['breath',5]);
  await page.click('.realm-tools details summary');
  assert.match(await text('.realm-tools .power-forecast'),/回灵域/);
  assert.match(await text('.realm-tools .power-forecast'),/拂苇·苇息/);
  await fit();
  await shot('04-化神领域预演',true);
  await fight('win');
  await click('return');
  await click('journey-road',lateBranch);
  await click('tab','rift','#dock ');
  await click('rift-start','stars');
  for (const node of ['loot','rest','loot','boss']) await click('rift-node',node);
  await formation(game,['hive',null,'stone',null,null,null,'tide','drum'],3,'stone','breath',['strike',3],['ward',1]);
  if (tryLoss) {
    // Play one legal but deliberately empty boss attempt and restart with a fresh seed.
    await click('preset','clear');
    assert.notEqual((await fight()).phase,'win');
    await click('return');
    assert.match(await text('#dock'),/宝囊散落/);
    await click('rift-start','stars');
    for (const node of ['loot','rest','loot','boss']) await click('rift-node',node);
    await formation(game,['hive',null,'stone',null,null,null,'tide','drum'],3,'stone','breath',['strike',3],['ward',1]);
  }
  await fight('win');
  assert.match(await text('#side'),/取回星鼋甲印/);
  await shot('05-星鼋首胜');
  await click('return');
  await click('tab','story','#dock ');
  await click('prep','seamGate');
  await formation(game,['stone',null,'drum','hive',null,null,null,'moon'],0,'stone','breath',['guard',1],['ward',5]);
  await fight('win');
  assert.equal((await state()).realm,'void');
  await shot('06-炼虚突破');
  await click('return');
  await click('prep','lastFerry');
  await formation(game,['cloak','stone',null,null,null,'hive',null,'mirror'],1,'mirror','breath',['guard',2],['breath',1],['cloak',7]);
  await page.click('.realm-tools details summary');
  assert.match(await text('.realm-tools .power-forecast'),/听雨蓑耗 2 气回响/);
  await fit();
  await shot('07-炼虚回响预演',true);
  await atVoid?.(game);
  await fight('win');
  await page.click('.growth-recap:last-of-type summary');
  assert.match(await text('#side'),/听雨蓑耗 2 气回响/);
  await shot('08-炼虚终局复盘',true);
  await atVoidWin?.(game);
  await verifyCopy(game, 'imprint');
  await click('return');
  await click('prep','finalSky');
  await formation(game,['stone',null,'hive',null,null,'cloak',null,'drum'],2,'drum','breath',['strike',6],['breath',5],['cloak',7]);
  await fight('win');
  await click('return');
  assert.match(await text('#side'),/最快/);
  console.log('Complete late route',lateBranch,(await state()).age,'years; Sect inheritance, saved fork, both promotions, after-promotion trials, exact exported replay and ranked rematch.');
}

async function touch(open, target, evidence, archives) {
  const game = await open(target, true);
  const { click, fit, text, state, shot, save, page, fight, select } = game;
  if (archives !== evidence) {
    await importArchive(game,'archive-port.json',archives);
    await page.reload();
  }
  const initial = await save();
  await click('frontier-trial');
  await click('frontier-enter');
  await chooseSect(game,'ridge');
  await click('sect-trial-credit');
  await click('sect-claim','survey');
  await click('sect-learn');
  await fit();
  await shot('手机-负岫传承',true);
  await click('tab','rift','#dock ');
  await click('rift-start','marsh');
  await click('rift-node','loot');
  await click('rift-node','omen');
  await fit();
  await shot('手机-苇井分岔',true);
  await click('rift-leave');
  for (const first of [true,false]) {
    await click('rift-start','marsh');
    for (const node of ['loot','rest','loot','boss']) await click('rift-node',node);
    await fight('win');
    assert.match(await text('#side'),first ? /首领首胜/ : /首领再胜/);
    if (first) await shot('手机-井蛟首胜');
    await click('frontier-back');
  }
  await click('rift-start','stars');
  await click('rift-node','duel');
  await fit();
  assert.match(await text('#side'),/星壳/);
  await click('frontier-back');
  await click('rift-leave');
  await click('tab','lab','#dock ');
  await click('frontier-demo','spirit');
  await page.$eval('.realm-tools summary', node => node.click());
  assert.match(await text('.realm-tools .power-forecast'),/护域/);
  await fit();
  await shot('手机-化神领域',true);
  await click('start');
  await click('speed',4);
  await page.waitForFunction(() => window.__omGame.getState().beat >= 3);
  await click('pause');
  assert.equal((await state()).paused,true);
  await click('pause');
  await game.phase('win');
  await click('frontier-back');
  await click('frontier-demo','void');
  await select('realm-imprint-slot',6);
  await select('realm-imprint-slot',7);
  await page.$eval('.realm-tools summary', node => node.click());
  assert.match(await text('.realm-tools .power-forecast'),/鸣钧簪耗 2 气回响/);
  await fit();
  await shot('手机-炼虚留影',true);
  await fight('win');
  assert.equal((await state()).realm,'void');
  await click('frontier-back');
  await click('return',null,'#dock ');
  assert.equal(await save(),initial);
  await page.reload();
  assert.equal(await save(),initial);
  await game.close();
  console.log('390×844 touch with reduced motion: both rifts and two River Well boss wins, sect inheritance, both realm previews and wins, pause/resume, unchanged main save.');
}

async function main() {
  const [target, evidence, mode = 'full', archives = evidence] = process.argv.slice(2);
  const { open, browser, issues } = await createBrowserJourney(target, evidence);
  await mkdir(archives, { recursive:true });
  try {
    if (mode === 'archive') {
      const game = await open(target);
      await firstVolume(game, { capture:true, archiveDir:archives });
      await port(game);
      await game.writeSave(join(archives,'archive-port.json'));
      const phase = await game.state();
      assert.equal(phase.realm,'nascent');
      console.log('Actual previous-release browser saves at age 46 and Nascent landing, plus battle rules 5 report.', phase.age);
    } else if (mode === 'touch') {
      await touch(open, target, evidence, archives);
    } else if (mode === 'archive-smoke') {
      const game = await open(target, true);
      await importArchive(game,'archive-unfinished.json',archives);
      assert.equal((await game.state()).age,46);
      await game.click('tab','home','#dock ');
      await game.click('exchange','favor');
      await game.click('foundation');
      await chooseSect(game,'star');
      await game.click('commission','survey');
      await game.click('tab','rift','#dock ');
      await game.click('rift-start','marsh');
      await game.click('rift-node','loot');
      await game.click('rift-node','rest');
      await game.click('rift-leave');
      await game.click('tab','sect','#dock ');
      await game.click('sect-claim','survey');
      await game.click('sect-learn');
      await game.click('tab','home','#dock ');
      await game.click('growth-open');
      await game.click('growth-tab','relic');
      await game.fit();
      await game.click('close',null,'#modal ');
      await importArchive(game,'archive-rule5-result.json',archives);
      assert.equal((await copyReplay(game)).battle.rules,5);
      await game.click('replay','same');
      await game.click('speed',4);
      await game.phase('win');
      await game.click('return');
      await importArchive(game,'archive-port.json',archives);
      assert.match(await game.text('#side'),/灯下归来/);
      await game.click('tab','home','#dock ');
      await game.click('port-ending');
      await game.click('close',null,'#modal ');
      await game.click('beyond',null,'#dock ');
      await game.click('journey-road','ridge');
      await game.page.reload();
      await game.click('continue');
      assert.match(await game.text('#side'),/先下九曲苇井/);
      await game.shot('手机-上版归港接续',true);
      console.log('Imported real previous-release unfinished, port and rules 5 battle saves; cultivation, sect, rift and ridge branch reached through browser controls.');
    } else {
      const game = await open(target);
      await game.shot('00-首页');
      if (mode === 'release') await importArchive(game,'archive-port.json',archives);
      else { await firstVolume(game); await port(game); }
      await sequel(game,{tryLoss:mode === 'full'});
    }
    assert.deepEqual(issues,[]);
  } finally {
    await browser.close();
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
