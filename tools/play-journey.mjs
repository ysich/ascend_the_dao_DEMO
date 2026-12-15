import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const [target, evidence, baseline] = process.argv.slice(2);
const executablePath = process.env.SHANZHONG_BROWSER;
if (!target || !evidence || !executablePath) {
  throw new Error('Pass the game URL or HTML, an evidence directory, and optionally the old HTML. Set SHANZHONG_BROWSER.');
}
const browser = await puppeteer.launch({
  executablePath,
  headless:true, args:['--no-first-run', '--disable-background-networking', '--disable-sync'],
});
await mkdir(evidence, { recursive:true });

const key = 'shanzhong-yijiazi-chronicle-v1';
const sel = (action, id) => 'button[data-action="' + action + '"]' + (id == null ? '' : '[data-id="' + id + '"]');
const urlFor = source => /^https?:/.test(source) ? source : pathToFileURL(resolve(source)).href;
const issues = [];

async function open(source, mobile = false) {
  const context = await browser.createBrowserContext();
  const page = await context.newPage();
  const url = urlFor(source);
  page.on('pageerror', error => issues.push(error.message));
  page.on('console', message => { if (message.type() === 'error') issues.push(message.text()); });
  page.on('requestfailed', request => issues.push(request.failure()?.errorText + ' ' + request.url()));
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'clipboard', { value:{ writeText:() => Promise.reject(new Error('Use visible copy fallback')) } });
  });
  await page.setViewport(mobile ? {width:390,height:844,deviceScaleFactor:1,isMobile:true,hasTouch:true} :
    {width:1440,height:900,deviceScaleFactor:1});
  if (mobile) await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  if (url.startsWith('file:')) {
    await page.setOfflineMode(true);
    page.on('request', request => { if (/^https?:/.test(request.url())) issues.push('External fetch: ' + request.url()); });
  }
  await page.goto(url);
  const state = () => page.evaluate(() => window.__omGame.getState());
  const save = () => page.evaluate(key => localStorage.getItem(key), key);
  const click = async (action, id, scope = '') => {
    const selector = scope + sel(action,id) + ':not(:disabled):not([hidden])';
    await page.waitForSelector(selector, {visible:true,timeout:5500});
    if (mobile) {
      await page.$eval(selector, node => node.scrollIntoView({block:'center',behavior:'instant'}));
      await page.tap(selector);
    } else await page.click(selector);
  };
  const text = selector => page.$eval(selector, node => node.textContent);
  const phase = async name => {
    try {
      await page.waitForFunction(value => window.__omGame?.getState().phase === value, {timeout:18000}, name);
    } catch (error) {
      throw new Error('Expected ' + name + ', actual ' + JSON.stringify(await state()), {cause:error});
    }
  };
  const shot = async (name, fullPage = false) => {
    await page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}));
    await page.screenshot({path:join(evidence,name + '.png'), fullPage});
  };
  const fit = async () => {
    const geometry = await page.evaluate(() => ({
      width:innerWidth, document:document.documentElement.scrollWidth,
      dialog:[...document.querySelectorAll('dialog[open]')].map(node => node.scrollWidth - node.clientWidth),
    }));
    assert.ok(geometry.document <= geometry.width + 1, JSON.stringify(geometry));
    assert.ok(geometry.dialog.every(value => value <= 1), JSON.stringify(geometry));
  };
  const select = (setting, value) => page.select('select[data-setting="' + setting + '"]', String(value));
  async function fight(expected) {
    await click('start');
    await click('speed',4);
    if (expected) await phase(expected);
    else await page.waitForSelector('.battle-end', {visible:true,timeout:18000});
    return state();
  }
  return {page, close:() => context.close(), state, save, click, text, phase, shot, fit, select, fight};
}

async function firstVolume(game, { mortal = false, capture = false } = {}) {
  const {click, fight, save, state, phase} = game;
  const retreat = async () => { await click('retreat','next'); await click('advance'); };
  const retreatTen = async () => { await click('tab','home'); await click('retreat','120'); await click('advance'); };
  await click('new');
  await click('prep','lesson');
  assert.equal((await state()).board.length, 2);
  await fight('win');
  await click('opening-next');
  await click('preset','guard');
  await fight('win');
  await click('opening-next');
  await click('choice','essence.feed');
  await click('encounter-open');
  await click('encounter-choice','first.blade');
  await click('prep','toad');
  await click('preset','swarm');
  await fight('win');
  if (capture) await writeFile(join(evidence,'archive-rule5-result.json'), await save());
  await click('return');
  await retreat();
  await click('choice','market.bid');
  await retreat();
  await click('choice','kiln.share');
  await retreat();
  if (capture) await writeFile(join(evidence,'archive-unfinished.json'), await save());
  if (!mortal) {
    await click('tab','home');
    await click('exchange','favor');
    await click('foundation');
    assert.ok((await state()).foundation);
    await click('prep','rival');
    await click('preset','counter');
    await click('spirit');
    await click('slot',7);
    await fight('win');
    await click('return');
  }
  await (mortal ? retreatTen() : retreat());
  await click('choice','boat.repair');
  await (mortal ? retreatTen() : retreat());
  await click('conclude');
  await phase('ending');
  assert.equal((await state()).age, 76);
}

async function copyReplay(game) {
  const {page, click} = game;
  await page.click('#dock details > summary');
  await click('copy-replay');
  const text = await page.$eval('#replay-text', node => node.value);
  await click('close',null,'#modal ');
  return JSON.parse(text);
}

async function importArchive(game, name) {
  const archive = JSON.parse(await readFile(join(evidence,name), 'utf8'));
  await game.click('menu');
  const input = await game.page.$('#save-import');
  await input.uploadFile(join(evidence,name));
  await game.page.waitForFunction((key, archive) => {
    const live = JSON.parse(localStorage.getItem(key));
    return live?.campaign.months === archive.campaign.months && live?.campaign.growth.seed === archive.campaign.growth.seed &&
      live.view === archive.view && !document.querySelector('#modal').open;
  }, {}, key, archive);
}

try {
  const old = baseline ? await open(baseline) : null;
  const oldFixtures = old && (async () => {
    await firstVolume(old, {capture:true});
    await writeFile(join(evidence,'archive-ending.json'), await old.save());
    await old.close();
    const mortal = await open(baseline);
    try {
      await firstVolume(mortal,{mortal:true});
      await writeFile(join(evidence,'archive-mortal.json'), await mortal.save());
    } finally { await mortal.close(); }
  })();
  const game = await open(target);
  await game.shot('01-首页');
  await firstVolume(game);
  await game.shot('02-甲子潮');
  await game.click('journey-continue');
  await game.click('journey-road','river');
  assert.equal((await game.state()).age,100);
  await game.click('prep','steles');
  await game.click('preset','clear');
  assert.equal((await game.fight()).phase,'loss');
  assert.equal((await game.state()).realm,'foundation');
  await game.click('retry','same');
  await game.click('preset','late-swarm');
  await game.select('tactic','flank');
  await game.fit();
  await game.shot('03-结丹布阵');
  await game.fight('win');
  assert.equal((await game.state()).realm,'gold');
  await game.shot('04-金丹初成');
  await game.click('return');
  await game.click('prep','pass');
  await game.select('realm-bond','hive');
  await game.select('realm-mode','ward');
  await game.page.click('.realm-tools summary');
  assert.match(await game.text('.realm-tools'),/本命·蜂房护体 \+14/);
  await game.page.reload();
  await game.click('continue');
  assert.equal(await game.page.$eval('[data-setting="realm-mode"]', node => node.value),'ward');
  await game.click('start');
  await game.click('speed',4);
  await game.page.waitForFunction(() => window.__omGame.getState().beat >= 7);
  await game.click('pause');
  assert.ok((await game.state()).paused);
  await game.shot('05-金丹石桥斗法');
  await game.page.reload();
  await game.click('continue');
  assert.ok((await game.state()).paused);
  await game.click('speed',4);
  await game.click('pause');
  await game.phase('win');
  assert.match(await game.text('#side'),/能器|还山圭|拓印/);
  await game.click('return');
  await game.click('journey-road','river');
  await game.click('prep','hollowSky');
  await game.fight('win');
  assert.equal((await game.state()).realm,'nascent');
  await game.shot('06-元婴出窍');
  await game.click('return');
  await game.click('prep','lantern');
  await game.select('realm-echo','strike');
  await game.select('realm-slot',3);
  await game.page.click('.realm-tools summary');
  assert.match(await game.text('.realm-tools .power-forecast'),/分身耗 1 气/);
  await game.click('start');
  await game.click('speed',4);
  await game.page.waitForFunction(() => window.__omGame.getState().beat >= 4);
  await game.click('pause');
  assert.match(await game.text('#side'),/分身耗 1 气/);
  await game.shot('07-元婴分身斗法');
  await game.click('pause');
  await game.phase('win');
  const beforeReplay = await game.save();
  const first = await game.state();
  const record = await copyReplay(game);
  assert.deepEqual(record.battle.realm.echo, {slot:3,kind:'strike'});
  await game.click('menu');
  await game.click('paste-replay');
  await game.page.type('#replay-text', JSON.stringify(record));
  await game.click('play-pasted');
  await game.click('speed',4);
  await game.phase('win');
  const repeated = await game.state();
  assert.deepEqual([first.beat,first.playerHp,first.enemyHp], [repeated.beat,repeated.playerHp,repeated.enemyHp]);
  await game.click('return');
  assert.equal(await game.save(),beforeReplay);
  await game.click('return');
  assert.match(await game.text('#side'),/灯下归来/);
  await game.click('prep','lanternTide');
  await game.fight('win');
  assert.match(await game.text('#side'),/首胜/);
  console.log('Desktop new chronicle: two slots to Foundation, both breakthroughs, failure/retry, refresh, manual rebinding, exact copied replay, finale and tide rematch.');

  const mobile = await open(target,true);
  const mobileOriginal = await mobile.save();
  await mobile.click('journey-trial');
  await mobile.fit();
  await mobile.click('journey-demo','gold','#modal ');
  await mobile.fit();
  await mobile.shot('08-手机金丹布阵',true);
  await mobile.click('preset','thunder');
  await mobile.select('relic-filter','thunder');
  assert.match(await mobile.text('.relic-row'),/藏电螺.*劈云锥/s);
  await mobile.fight('win');
  await mobile.click('journey-demo','nascent');
  await mobile.click('preset','thunder');
  await mobile.click('slot',3);
  await mobile.click('slot',4);
  assert.equal((await mobile.state()).board[4],'bolt');
  await mobile.click('preset','thunder');
  await mobile.select('realm-slot',4);
  await mobile.fit();
  await mobile.shot('09-手机元婴布阵',true);
  await mobile.fight('win');
  await mobile.shot('10-手机元婴战后',true);
  await mobile.click('return');
  assert.equal(await mobile.save(),mobileOriginal);
  await mobile.page.reload();
  assert.equal(await mobile.save(),mobileOriginal);
  console.log('390×844 touch and reduced motion: title, realm switch, filter, formation moves, first-round clone, victory and byte-for-byte save isolation.');

  if (oldFixtures) {
    await oldFixtures;
    await importArchive(mobile,'archive-ending.json');
    assert.match(await mobile.text('#side'),/旧山门内/);
    await mobile.click('tab','home');
    await mobile.click('journey-continue',null,'#dock ');
    assert.match(await mobile.text('#side'),/半篇丹诀/);
    await mobile.click('journey-road','ridge');
    assert.equal((await mobile.state()).age,112);
    await mobile.page.reload();
    await mobile.click('continue');
    await mobile.click('prep','steles');
    await mobile.click('preset','late-swarm');
    await mobile.select('tactic','flank');
    await mobile.fight('win');
    await importArchive(mobile,'archive-unfinished.json');
    assert.equal((await mobile.state()).age,46);
    await mobile.click('tab','home');
    await mobile.click('exchange','favor');
    await mobile.click('foundation');
    assert.ok((await mobile.state()).foundation);
    await importArchive(mobile,'archive-rule5-result.json');
    assert.match(await mobile.text('#side'),/守住药苗/);
    const rule5 = await copyReplay(mobile);
    assert.equal(rule5.battle.rules,5);
    await mobile.click('replay');
    await mobile.click('speed',4);
    await mobile.phase('win');
    await mobile.click('return');
    await importArchive(mobile,'archive-mortal.json');
    assert.match(await mobile.text('#side'),/灯信过江/);
    await mobile.click('journey-continue',null,'#side ');
    await mobile.click('exchange','debt');
    await mobile.click('foundation');
    assert.ok((await mobile.state()).foundation);
    console.log('Archived baseline browser saves: old Foundation ending, unfinished year 46, old rule 5 report/replay, mortal ending with free recovery.');
  }
  assert.deepEqual(issues, []);
} finally {
  await browser.close();
}
