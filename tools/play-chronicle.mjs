import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createBrowserJourney } from './browser-journey.mjs';

const [target,evidence,baseline] = process.argv.slice(2);
const session = await createBrowserJourney(target,evidence);
const key = 'shanzhong-yijiazi-chronicle-v1';
const report = {};
const trial = name => new URL('?trial=' + name,target).href;
const saved = async game => JSON.parse(await game.save()).campaign;
const button = (action,id) => `button[data-action="${action}"]${id === undefined ? '' : `[data-id="${id}"]`}`;

async function tap(game, action, id) {
  const selector = button(action,id);
  const node = await game.page.waitForSelector(selector,{ visible:true,timeout:6500 });
  await node.evaluate(el => el.scrollIntoView({block:'center',behavior:'instant'}));
  const point = await node.evaluate(el => {
    const { left,top,width,height } = el.getBoundingClientRect();
    const x = Math.round(left + width / 2);
    const y = Math.round(top + height / 2);
    return { x,y,width,height,reachable:el.contains(document.elementFromPoint(x,y)) };
  });
  assert.ok(point.reachable && point.height >= 43, JSON.stringify({ action,id,...point }));
  await game.page.touchscreen.tap(point.x,point.y);
}

async function fight(game, expected) {
  await tap(game,'start');
  await tap(game,'speed','4');
  await game.phase(expected);
  return game.state();
}

async function finishOpen(game) {
  await tap(game,'new');
  await tap(game,'prep','lesson');
  await tap(game,'relic','twig');
  await tap(game,'slot','0');
  await fight(game,'win');
  await tap(game,'opening-next');
  await tap(game,'relic','mirror');
  await tap(game,'slot','2');
  await fight(game,'win');
  await tap(game,'opening-next');
}

async function install(game, data) {
  await game.page.evaluate((key,save) => localStorage.setItem(key,JSON.stringify(save)),key,data);
  await game.page.reload();
  await game.click('continue');
}

try {
  if (baseline) {
    const before = await session.open(baseline,true);
    await before.shot('before-390-title');
    await before.click('new');
    await before.click('prep','lesson');
    await before.shot('before-390-prep');
    await before.close();
  }
  for (const [width,height] of [[320,568],[360,640],[390,844],[430,932],[740,390]]) {
    const game = await session.open(target,true);
    await game.page.setViewport({ width,height,deviceScaleFactor:1,isMobile:true,hasTouch:true,isLandscape:width > height });
    await game.fit();
    await game.shot('after-' + width + '-title');
    await tap(game,'new');
    await tap(game,'prep','lesson');
    await game.fit();
    await game.shot('after-' + width + '-prep');
    await game.close();
  }

  const main = await session.open(target,true);
  await finishOpen(main);
  await tap(main,'choice','essence.drink');
  await tap(main,'prep','toad');
  await tap(main,'formation-clear');
  await tap(main,'relic','hive');
  await tap(main,'slot','1');
  await tap(main,'relic','drum');
  await tap(main,'slot','3');
  await main.fit();
  await main.shot('390-four-slot');
  await fight(main,'win');
  await tap(main,'return');
  await main.click('menu');
  await main.click('toggle-guidance');
  const pre = await saved(main);
  assert.equal(pre.growth.pending,'first');
  assert.equal(pre.growth.ready,false);
  await tap(main,'retreat','48');
  await tap(main,'advance');
  assert.equal((await saved(main)).growth.study.sword.points,4);
  await tap(main,'growth-open','study');
  await tap(main,'study-branch','sword.edge');
  await main.fit();
  await main.shot('390-school-branch');
  await main.click('close',null,'#modal ');
  const retreat = async () => { await tap(main,'retreat','next'); await tap(main,'advance'); };
  await retreat();
  await tap(main,'choice','market.talisman');
  await retreat();
  await tap(main,'choice','kiln.share');
  assert.equal((await saved(main)).growth.study.sword.points,8);
  await retreat();
  const atCrane = JSON.parse(await main.save());
  atCrane.campaign.growth.study.sword.branch = null;
  atCrane.campaign.board = ['twig',null,'vine',null,null,null];
  report.newSword = { points:(await saved(main)).growth.study.sword.points, age:(await main.state()).age,
    pending:(await saved(main)).growth.pending };
  await main.close();

  const crane = await session.open(target,true);
  await install(crane,atCrane);
  await tap(crane,'prep','crane');
  const rotated = await crane.state();
  await crane.page.setViewport({width:740,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true,isLandscape:true});
  assert.deepEqual((await crane.state()).board,rotated.board);
  await crane.fit();
  await crane.shot('landscape-six-slot');
  await crane.page.setViewport({width:390,height:670,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await crane.fit();
  const loss = await fight(crane,'loss');
  await tap(crane,'retry-one');
  await crane.shot('390-one-slot');
  await tap(crane,'retry-apply','4.thunder');
  const win = await fight(crane,'win');
  assert.equal(win.board[4],'thunder');
  assert.ok(win.beat < loss.beat);
  assert.match(await crane.text('.attempt-comparison'),/第5格.*引雷符/);
  await crane.shot('390-crane-comparison',true);
  report.crane = [loss,win].map(row => ({ beat:row.beat,hp:row.playerHp,enemy:row.enemyHp,phase:row.phase }));
  await crane.close();

  const secret = await session.open(trial('secret'),true);
  const choose = async id => { await tap(secret,'secret-open'); await tap(secret,'secret-choice',id); };
  await choose('snail.free');
  await tap(secret,'secret-walk','retreat');
  await choose('snailShoal.backflow');
  await tap(secret,'secret-walk','river');
  await choose('snailKiln.channel');
  await tap(secret,'keepsake-equip','snailLamp');
  await tap(secret,'secret-fight');
  assert.equal(await secret.page.$eval('[data-keepsake-comparison]', node => node.open),false);
  const early = await fight(secret,'win');
  await tap(secret,'relay-entry');
  for (const [gear,slot] of [['venom','0'],['ember','3'],['frost','5']]) {
    await tap(secret,'bag-jump');
    await tap(secret,'relic',gear);
    await tap(secret,'slot',slot);
  }
  await secret.shot('390-relay-hand-formed');
  const relay = await fight(secret,'win');
  assert.match(await secret.text('[data-relay-result]'),/第六息灯芯亮起/);
  await secret.shot('390-relay-finished',true);
  await tap(secret,'retry','same');
  await tap(secret,'slot','5');
  await tap(secret,'remove');
  const passive = await fight(secret,'win');
  assert.match(await secret.text('[data-relay-result]'),/还没主动接毒/);
  assert.equal(await secret.save(),null);
  report.relay = [early,relay,passive].map(row => [row.beat,row.playerHp,row.enemyHp]);
  await secret.close();

  const chest = await session.open(target,true);
  await chest.page.click('.opening-extras > summary');
  await tap(chest,'treasure-trial');
  await tap(chest,'cache-open','welcome');
  await chest.fit();
  await chest.shot('390-cache');
  await chest.page.click('.cache-gallery details > summary');
  await chest.page.setViewport({width:740,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true,isLandscape:true});
  await chest.fit();
  assert.equal(await chest.page.$eval('.cache-gallery details',node => node.open),true);
  await chest.shot('landscape-cache');
  await chest.page.setViewport({width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const choice = await chest.page.$eval('.cache-gallery [data-action="cache-claim"]',node => node.dataset.id);
  await tap(chest,'cache-claim',choice);
  await tap(chest,'cache-fit',choice.split('.')[1]);
  assert.equal(await chest.save(),null);
  await chest.close();

  const party = await session.open(trial('party'),true);
  await party.fit();
  await party.shot('390-party-three');
  const seats = await party.page.$eval('.party-field',node => node.dataset.count);
  assert.equal(seats,'3');
  await tap(party,'party-start');
  await tap(party,'party-pause');
  const paused = await party.state();
  await party.page.setViewport({width:740,height:390,deviceScaleFactor:1,isMobile:true,hasTouch:true,isLandscape:true});
  assert.equal((await party.state()).party.cursor,paused.party.cursor);
  assert.equal((await party.state()).paused,true);
  await party.fit();
  await party.shot('landscape-party-paused');
  await tap(party,'party-speed','4');
  await tap(party,'party-pause');
  await party.phase('win');
  await party.close();

  const nascent = await session.open(target,true);
  await nascent.page.click('.opening-extras > summary');
  await tap(nascent,'journey-trial');
  await tap(nascent,'journey-demo','nascent');
  await nascent.fit();
  assert.equal((await nascent.state()).board.length,8);
  assert.ok(await nascent.page.$('.prep-quick [data-setting="realm-slot"]'));
  await nascent.page.select('.prep-quick [data-setting="realm-slot"]','1');
  assert.match(await nascent.text('[data-echo-budget]'),/第二息正身后余/);
  await nascent.shot('390-eight-echo',true);
  assert.equal(await nascent.page.$$('button[data-action="start"]').then(buttons => buttons.length),1);
  assert.match(await nascent.text('button[data-action="start"]'),/开始推演/);
  await tap(nascent,'start');
  await tap(nascent,'pause');
  const before = await nascent.state();
  await nascent.page.setViewport({width:390,height:568,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  assert.equal((await nascent.state()).beat,before.beat);
  await nascent.fit();
  await nascent.close();

  const desktop = await session.open(target);
  await desktop.fit();
  await desktop.shot('1440-title');
  await desktop.click('new');
  await desktop.click('prep','lesson');
  await desktop.click('relic','twig');
  await desktop.click('slot','0');
  await desktop.fight('win');
  await desktop.close();
  assert.deepEqual(session.issues,[]);
  await writeFile(join(evidence,'chronicle-results.json'),JSON.stringify(report,null,2));
} finally {
  await session.browser.close();
}
