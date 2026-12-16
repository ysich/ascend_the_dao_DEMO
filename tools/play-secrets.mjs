import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createBrowserJourney } from './browser-journey.mjs';

const [target, evidence, ...oldSaves] = process.argv.slice(2);
const url = new URL(/^(https?|file):/.test(target) ? target : pathToFileURL(resolve(target)));
const trial = new URL(url);
trial.searchParams.set('trial','secret');
const session = await createBrowserJourney(url.href,evidence);
const key = 'shanzhong-yijiazi-chronicle-v1';
const report = [];

async function choose(journey,id) {
  await journey.click('secret-open');
  await journey.click('secret-choice',id);
}

async function reachTrialEvent(journey,id) {
  for (let step = 0; step < 6; step++) {
    const pending = (await journey.state()).secret;
    if (pending === id) return;
    if (pending) {
      assert.equal(pending,'richMud');
      await choose(journey,'richMud.drain');
    } else await journey.click('secret-walk');
  }
  assert.equal((await journey.state()).secret,id);
}

try {
  for (const mobile of [true,false]) {
    const journey = await session.open(trial.href,mobile);
    const suffix = mobile ? '窄屏' : '桌面';
    const start = performance.now();
    assert.equal(await journey.save(),null);
    assert.equal((await journey.state()).secret,'snail');
    await journey.shot('01-奇缘入口-' + suffix);
    await journey.click('secret-open');
    await journey.fit();
    await journey.shot('02-浅滩选择-' + suffix);
    await journey.click('close',null,'#modal ');
    await journey.click('secret-open');
    await journey.click('secret-choice','snail.free');
    assert.match(await journey.text('#side .meridian-cue'),/背水/);
    assert.match(await journey.text('[data-secret-response]'),/拆苇绳放螺/);
    assert.equal((await journey.state()).age,18);
    await journey.click('secret-walk','retreat');
    assert.equal((await journey.state()).age,19);
    assert.equal(await journey.page.$('[data-secret-response]'),null);
    await choose(journey,'snailShoal.backflow');
    await reachTrialEvent(journey,'snailKiln');
    await choose(journey,'snailKiln.channel');
    assert.match(await journey.text('#dialog-title'),/奇珍入囊/);
    await journey.fit();
    await journey.shot('03-归涂螺灯-' + suffix);
    await journey.click('keepsake-equip','snailLamp');
    await journey.click('secret-fight');
    const comparison = await journey.text('[data-keepsake-comparison]');
    assert.match(comparison,/第 7 息.*补一层毒/);
    assert.match(comparison,/未佩带 · 败 · 12 息/);
    assert.match(comparison,/佩带 · 胜 · 11 息/);
    await journey.fit();
    await journey.shot('04-同阵对照-' + suffix,true);
    const result = await journey.fight('win');
    assert.equal(result.beat,11);
    assert.equal(result.playerHp,18);
    await journey.click('replay','same');
    await journey.click('speed','4');
    await journey.phase('win');
    assert.equal((await journey.state()).beat,11);
    if (mobile) {
      await journey.click('return');
      await journey.click('secret-back');
      await journey.click('return');
    } else {
      await journey.click('menu',null,'.header-actions ');
      await journey.click('secret-exit',null,'#modal ');
    }
    assert.equal(await journey.save(),null);
    assert.equal((await journey.state()).view,'title');
    report.push({device:suffix, seconds:Math.round((performance.now()-start)/1000), comparison,result});
    await journey.close();
  }
  for (const mobile of [true,false]) {
    const journey = await session.open(trial.href,mobile);
    const deferred = mobile ? 'snail' : 'snailShoal';
    if (!mobile) {
      await choose(journey,'snail.keep');
      await reachTrialEvent(journey,'snailShoal');
    }
    await choose(journey,deferred + '.defer');
    const response = await journey.text('[data-secret-response]');
    assert.match(response,/留了个记号/);
    if (mobile) {
      await new Promise(resolve => setTimeout(resolve,4100));
      assert.equal(await journey.text('[data-secret-response]'),response);
      await journey.shot('06-留记号回应-窄屏');
    }
    await reachTrialEvent(journey,deferred);
    if (mobile) await choose(journey,'snail.free');
    const guesses = mobile ? 1 : 2;
    for (let guess = 0; guess < guesses; guess++) {
      await reachTrialEvent(journey,'snailShoal');
      await choose(journey,'snailShoal.downstream');
      await reachTrialEvent(journey,'snailKiln');
      await choose(journey,'snailKiln.recheck');
      assert.match(await journey.text('[data-secret-response]'),/再|下次/);
    }
    await reachTrialEvent(journey,'snailShoal');
    await choose(journey,'snailShoal.backflow');
    await reachTrialEvent(journey,'snailKiln');
    if (mobile) {
      await choose(journey,'snailKiln.public');
      await reachTrialEvent(journey,'snailGift');
      await choose(journey,'snailGift.defer');
      await reachTrialEvent(journey,'snailGift');
      await choose(journey,'snailGift.gift');
    } else await choose(journey,'snailKiln.channel');
    await journey.click('keepsake-equip','snailLamp');
    assert.equal((await journey.state()).keepsake,'snailLamp');
    assert.ok((await journey.state()).age < 20);
    await journey.click('secret-fight');
    assert.match(await journey.text('[data-keepsake-comparison]'),/佩带 · 胜 · 11 息/);
    await journey.click('menu',null,'.header-actions ');
    await journey.click('secret-restart',null,'#modal ');
    assert.equal((await journey.state()).secret,'snail');
    assert.equal((await journey.state()).keepsake,null);
    assert.equal(await journey.save(),null);
    if (!mobile) {
      await choose(journey,'snail.free');
      await reachTrialEvent(journey,'snailShoal');
      await choose(journey,'snailShoal.downstream');
      await reachTrialEvent(journey,'snailKiln');
      await choose(journey,'snailKiln.public');
      await reachTrialEvent(journey,'snailGift');
      await choose(journey,'snailGift.lampstand');
      assert.match(await journey.text('[data-secret-response]'),/夜渡/);
      assert.equal(await journey.page.$('[data-action="secret-walk"]'),null);
      await journey.shot('07-粥棚挂灯-桌面');
    }
    report.push({deferred,wrongGuesses:guesses,snailLamp:true,restart:true});
    await journey.close();
  }
  for (const path of oldSaves) {
    const old = await readFile(path,'utf8');
    const source = JSON.parse(old);
    const journey = await session.open(url.href);
    const visit = async () => {
      await journey.page.evaluate((key,value) => localStorage.setItem(key,value),key,old);
      await journey.page.reload();
      await journey.click('continue');
    };
    await visit();
    assert.equal(JSON.parse(await journey.save()).campaign.growth.pending,source.campaign.growth.pending);
    await journey.click('tab','routes');
    for (let step = 0; !(await journey.state()).secret && step < 4; step++) await journey.click('travel','river');
    const discovered = (await journey.state()).secret;
    assert.ok(discovered);
    const before = JSON.parse(await journey.save()).campaign;
    await journey.page.reload();
    await journey.click('continue');
    assert.equal((await journey.state()).secret,discovered);
    await journey.click('secret-open');
    await journey.fit();
    await journey.shot('05-旧谱续遇-' + (await journey.state()).age);
    await journey.click('close',null,'#modal ');
    const restored = JSON.parse(await journey.save()).campaign;
    assert.equal(restored.growth.pending,source.campaign.growth.pending);
    assert.deepEqual(restored.secrets,before.secrets);
    if (source.campaign.tide?.run?.shelved) assert.deepEqual(restored.tide.run,source.campaign.tide.run);
    report.push({old:source.campaign.months, discovered, legacyPending:restored.growth.pending,
      tidePaused:Boolean(restored.tide?.run?.shelved)});
    if (discovered === 'snail') {
      await journey.click('secret-open');
      await journey.click('secret-choice','snail.free');
      await journey.click('tab','home');
      await journey.click('retreat','120');
      await journey.click('advance');
      const routes = {snailShoal:'backflow',snailKiln:'channel',richMud:'drain',paperRain:'wet',bellFog:'answer',salt:'mirror'};
      await journey.click('tab','routes');
      for (let step = 0; !(await journey.state()).keepsake && step < 20; step++) {
        const pending = (await journey.state()).secret;
        if (!pending) { await journey.click('travel','river'); continue; }
        await journey.click('secret-open');
        await journey.click('secret-choice',pending + '.' + (routes[pending] ?? 'defer'));
        if (pending === 'snailKiln') await journey.click('keepsake-equip','snailLamp');
      }
      assert.equal((await journey.state()).keepsake,'snailLamp');
      await journey.page.reload();
      await journey.click('continue');
      assert.equal((await journey.state()).keepsake,'snailLamp');
      const saved = await journey.save();
      const live = JSON.parse(saved).campaign;
      assert.equal(live.growth.pending,source.campaign.growth.pending);
      assert.equal(live.secrets.records.snailKiln.reward,'snailLamp');
      assert.equal(live.timeline.filter(row => row.text.includes('结得奇珍「归涂螺灯」')).length,1);
      await journey.page.goto(trial.href);
      assert.equal((await journey.state()).keepsake,null);
      assert.equal(await journey.save(),saved);
      report.push({naturallyEarned:'snailLamp',age:16 + Math.floor(live.months / 12), reload:true, trialKeepsSave:true});
    }
    await journey.close();
  }
  assert.deepEqual(session.issues,[]);
  await writeFile(join(evidence,'浏览器实战.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify(report,null,2));
} finally {
  await session.browser.close();
}
