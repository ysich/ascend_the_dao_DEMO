import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFile } from 'node:fs/promises';
import { createBrowserJourney } from './browser-journey.mjs';

const [target, evidence, oldSave] = process.argv.slice(2);
const env = await createBrowserJourney(target,evidence);
const key = 'shanzhong-yijiazi-chronicle-v1';
const direct = /^https?:/.test(target) ? new URL(target) : pathToFileURL(resolve(target));
direct.searchParams.set('trial','tide');
const mobile = (game,width) => game.page.setViewport({width,height:width === 320 ? 640 : 844,isMobile:true,hasTouch:true});
const action = (name,id) => '[data-action="' + name + '"]' + (id == null ? '' : '[data-id="' + id + '"]');
const saved = async game => JSON.parse(await game.save());
const cue = game => game.page.$eval('.tide-peek [data-action="tide-visit"]',node => node.dataset.id);
const bindSave = (game, data) => game.page.evaluate((key, data) => localStorage.setItem(key, data),key,JSON.stringify(data));
const reload = async game => { await game.page.reload(); await game.click('continue'); };
const selectOpen = (game,text) => game.page.evaluate(text => {
  const node = [...document.querySelectorAll('details > summary')].find(summary => summary.textContent.includes(text));
  if (node) node.parentElement.open = true;
},text);
const top = async (game, name, id) => {
  const bounds = await game.page.$eval(action(name,id),node => {
    const rect = node.getBoundingClientRect();
    return {top:Math.round(rect.top + scrollY),bottom:Math.round(rect.bottom + scrollY)};
  });
  assert.ok(bounds.bottom <= game.page.viewport().height,JSON.stringify({name,id,...bounds}));
  console.log(game.page.viewport().width,name,id ?? '',bounds.bottom);
};

async function quick(width, ally) {
  const game = await env.open(direct.href,Boolean(width));
  try {
    if (width) await mobile(game,width);
    await top(game,'tide-ally',ally);
    await game.shot((width ?? '桌面') + '-01-择故人');
    await game.click('tide-ally',ally);
    await top(game,'start');
    await game.fit();
    await game.shot((width ?? '桌面') + '-02-借阵');
    if (ally === 'frost') {
      await game.click('slot',1);
      await game.click('slot',2);
      await game.fight('loss');
      await game.shot((width ?? '桌面') + '-03-时机失手');
      await game.click('tide-retry');
      await game.click('slot',2);
      await game.click('slot',1);
    }
    await game.fight('win');
    assert.match(await game.text('#side .verse'),ally === 'frost' ? /许照水.*追击/ : /陆蒲.*追击/);
    await game.shot((width ?? '桌面') + '-04-故人合招');
    await game.click('tide-rest');
    await top(game,'tide-next');
    await game.shot((width ?? '桌面') + '-05-靠岸');
    await game.click('tide-next');
    if (ally === 'frost') {
      await game.click('slot',3);
      await game.click('slot',5);
      await game.fight('loss');
      assert.match(await game.text('#side .verse'),/还差/);
      await game.shot((width ?? '桌面') + '-06-灯没守住');
      await game.click('tide-retry');
      await game.click('slot',5);
      await game.click('slot',3);
    }
    await game.fight('win');
    await game.shot((width ?? '桌面') + '-07-渡灯重明');
    assert.equal(await game.save(),null);
    await game.page.reload();
    assert.equal((await game.state()).tide.run.step,'pick');
    await game.click('tide-exit');
    await game.phase('ready');
    assert.equal(await game.save(),null);
  } finally { await game.close(); }
}

async function mainJourney() {
  const game = await env.open(target,true);
  try {
    await mobile(game,320);
    await game.click('new');
    await game.click('prep','lesson');
    await game.click('formation-skip');
    await game.fight('win');
    await game.click('opening-next');
    await game.click('formation-skip');
    await game.fight('win');
    await game.click('opening-next');
    await game.click('choice','essence.feed');
    await game.click('prep','toad');
    await game.click('formation-skip');
    await game.fight('win');
    await game.click('return',null,'#side ');
    await top(game,'retreat','next');
    assert.equal(await cue(game),'first');
    await top(game,'tide-visit','first');
    await game.shot('主线-01-护苗后的第一封');
    const initial = (await saved(game)).campaign;
    await game.click('tide-later','first');
    assert.equal((await game.state()).tide.beats,initial.tide.beats);
    await reload(game);
    assert.equal(await game.page.$(action('tide-visit')),null);
    await game.click('tide-find');
    assert.notEqual(await cue(game),'first');
    for (let i = 0; i < 10 && (await cue(game)) !== 'first'; i++) await game.click('tide-swap',await cue(game));
    await game.click('tide-visit','first');
    await game.click('tide-ally','frost');
    await game.click('slot',1);
    await game.click('slot',2);
    const arrangement = (await game.state()).board;
    await reload(game);
    assert.deepEqual((await game.state()).board,arrangement);
    await game.click('tide-reset','loan');
    await game.click('start');
    await reload(game);
    assert.equal((await game.state()).paused,true);
    await game.click('speed',4);
    await game.click('pause');
    await game.phase('win');
    assert.equal((await saved(game)).campaign.tide.run.board,null);
    await selectOpen(game,'回放与战帖');
    await game.click('replay','same');
    await game.click('speed',4);
    await game.phase('win');
    await game.click('return',null,'#side ');
    assert.equal((await saved(game)).campaign.tide.run.board,null);
    await game.click('tide-rest');
    const linked = (await saved(game)).campaign.tide.run;
    assert.equal(linked.linked,true);
    await game.click('tide-exit');
    await reload(game);
    await top(game,'retreat','next');
    await top(game,'tide-resume');
    assert.equal(await game.page.$(action('tide-visit')),null);
    assert.deepEqual((await saved(game)).campaign.tide.run,{...linked,shelved:true});
    await game.shot('主线-02-中途回行程');
    await game.click('tide-resume');
    await game.click('tide-next');
    assert.equal((await game.state()).board[2],'brace');
    assert.equal((await game.state()).board[3],'mirror');
    await game.fight('win');
    const successful = (await saved(game)).campaign;
    assert.equal(successful.stones,initial.stones + 3);
    assert.equal(successful.inventory.frost,1);
    assert.equal(successful.inventory.brace,1);
    assert.equal(successful.tide.completed,1);
    assert.equal(successful.months,initial.months);
    assert.deepEqual(successful.board,initial.board);
    await reload(game);
    await selectOpen(game,'回放与战帖');
    await game.click('copy-replay',null,'.formation-details ');
    const tape = await game.page.$eval('#replay-text',node => node.value);
    assert.equal(JSON.parse(tape).battle.tideJoined,true);
    await game.click('close');
    const actual = await game.save();
    await game.click('replay','same');
    await game.click('speed',4);
    await game.phase('win');
    assert.equal(await game.save(),actual);
    await game.click('return',null,'#side ');
    await game.click('tide-exit');
    assert.equal((await saved(game)).campaign.tide.completed,1);
    await game.click('menu');
    await game.click('paste-replay');
    await game.page.$eval('#replay-text',(field,text) => {field.value = text;},tape);
    await game.click('play-pasted');
    await game.click('speed',4);
    await game.phase('win');
    assert.equal((await saved(game)).campaign.stones,successful.stones);
    await game.click('return',null,'#side ');
    await game.fit();
    await game.shot('主线-03-归还原阵和器物');
  } finally { await game.close(); }
}

async function late() {
  const game = await env.open(target,true);
  try {
    await mobile(game,390);
    const prior = JSON.parse(await readFile(oldSave,'utf8'));
    await bindSave(game,prior);
    await reload(game);
    if ((await game.state()).view === 'result') await game.click('return',null,'#side ');
    assert.ok(Object.keys((await game.state()).sky.lineages).length);
    await game.shot('飞升旧档-01-天水重逢');
    assert.equal(await cue(game),'return');
    await game.click('tide-visit','return');
    await game.click('tide-ally','ember');
    assert.match(await game.text('#resources'),/飞升/);
    await game.fight('win');
    await game.click('tide-rest');
    await game.click('tide-next');
    assert.equal((await game.state()).encounter,'tideMirror');
    await game.fight('win');
    await game.click('tide-exit');

    async function lamp(win = true) {
      await game.click('sky-prep','immortalLamp');
      await game.click(win ? 'sky-recommend' : 'preset',win ? undefined : 'clear');
      const post = await game.fight(win ? 'win' : undefined);
      if (!win) assert.notEqual(post.phase,'win');
      if (win) await top(game,'return');
      await game.click('return',null,'#side ');
    }

    for (let i = 0; i < 3; i++) await lamp();
    assert.equal(await cue(game),'switch');
    await game.click('tide-visit','switch');
    await game.click('tide-ally','frost');
    await game.click('slot',3);
    await game.click('slot',5);
    const board = (await game.state()).board;
    await game.click('tide-exit');
    const suspended = (await saved(game)).campaign.tide.run;
    assert.deepEqual(suspended.board,board);
    const pause = (await game.state()).tide;
    assert.equal(pause.after,pause.beats + 2);
    await lamp();
    assert.equal(await game.page.$(action('tide-visit')),null);
    await lamp();
    const next = await cue(game);
    assert.notEqual(next,'switch');
    await top(game,'sky-prep','immortalLamp');
    assert.equal((await game.page.$$('.tide-peek h3')).length,1);
    assert.equal((await game.page.$$(action('tide-resume'))).length,1);
    await game.shot('飞升旧档-02-两局后新信与续旧约',true);
    await lamp();
    await lamp();
    const stalled = await saved(game);
    const stalledTide = stalled.campaign.tide;
    assert.equal(stalledTide.beats,7);
    assert.equal(stalledTide.after,5);
    assert.deepEqual(stalledTide.run,suspended);
    assert.notEqual(await cue(game),'switch');
    stalledTide.auto = null;
    await bindSave(game,stalled);
    await reload(game);
    assert.notEqual(await cue(game),'switch');
    assert.deepEqual((await saved(game)).campaign.tide.run,suspended);
    await game.shot('飞升旧档-03-停转旧档恢复',true);
    const deferred = await cue(game);
    await game.click('tide-later',deferred);
    await lamp();
    assert.equal(await game.page.$(action('tide-visit')),null);
    await lamp();
    assert.notEqual(await cue(game),deferred);
    assert.deepEqual((await saved(game)).campaign.tide.run,suspended);

    for (let attempt = 0; attempt < 10 && await cue(game) !== 'treasure'; attempt++) {
      await game.click('tide-swap',await cue(game));
    }
    await game.click('tide-visit','treasure');
    await game.click('cache-open','welcome');
    const skip = await game.page.$('#modal ' + action('cache-skip'));
    if (skip) await game.click('cache-skip',null,'#modal ');
    await game.page.waitForSelector('#modal ' + action('cache-claim'),{visible:true});
    const gift = await game.page.$eval('#modal ' + action('cache-claim'),node => node.dataset.id);
    await game.click('cache-claim',gift,'#modal ');
    await game.click('close',null,'#modal ');
    await game.click('tab','story');
    assert.deepEqual((await saved(game)).campaign.tide.run,suspended);

    await lamp(false);
    assert.equal(await game.page.$(action('tide-visit')),null);
    await lamp(false);
    assert.equal(await cue(game),'shelter');
    const beforeConfirm = await game.save();
    await game.click('tide-visit','shelter');
    assert.match(await game.text('#modal'),/许照水.*阵位和进度会清除/);
    await game.fit();
    await game.shot('飞升旧档-04-更换新约须确认');
    await game.click('close',null,'#modal ');
    assert.equal(await game.save(),beforeConfirm);

    await game.click('tide-resume');
    assert.deepEqual((await game.state()).board,board);
    await game.fight('win');
    await game.click('tide-rest');
    await game.click('tide-next');
    assert.equal((await game.state()).encounter,'tideWeir');
    await game.fight('win');
    const complete = (await saved(game)).campaign;
    assert.equal(complete.tide.completed,2);
    await reload(game);
    assert.equal((await saved(game)).campaign.stones,complete.stones);
    await game.click('tide-exit');

    await bindSave(game,JSON.parse(beforeConfirm));
    await reload(game);
    await game.click('tide-visit','shelter');
    await game.click('tide-replace','shelter','#modal ');
    assert.equal((await game.state()).tide.run.id,'shelter');
    assert.equal((await game.state()).tide.run.step,'pick');
    assert.equal((await game.state()).tide.completed,1);
    await game.fit();
  } finally { await game.close(); }
}

try {
  await Promise.all([quick(320,'frost'),quick(390,'ember'),quick(null,'frost')]);
  await mainJourney();
  if (oldSave) await late();
  assert.deepEqual(env.issues,[]);
  console.log('Tide browser journeys passed');
} finally { await env.browser.close(); }
