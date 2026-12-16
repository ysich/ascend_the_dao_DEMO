import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

export async function createBrowserJourney(target, evidence) {
  const executablePath = process.env.SHANZHONG_BROWSER;
  if (!target || !evidence || !executablePath) {
    throw new Error('Pass the game URL or HTML, an evidence directory, and optionally the old HTML. Set SHANZHONG_BROWSER.');
  }
  const browser = await puppeteer.launch({
    executablePath,
    headless:true, args:['--no-first-run', '--disable-background-networking', '--disable-sync'],
  });
  await mkdir(evidence, { recursive:true });

  const sel = (action, id) => 'button[data-action="' + action + '"]' + (id == null ? '' : '[data-id="' + id + '"]');
  const urlFor = source => /^(?:https?|file):/.test(source) ? source : pathToFileURL(resolve(source)).href;
  const issues = [];
  const key = 'shanzhong-yijiazi-chronicle-v1';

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
      const folded = await page.$('details:is(.opening-extras,.world-side-activities,.formation-details):not([open]):has(' + selector + ') > summary');
      if (folded) await folded.click();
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
      await page.waitForFunction(selector => {
        const speed = document.querySelector(selector);
        if (speed) { speed.click(); return true; }
        return Boolean(document.querySelector('.battle-end'));
      },{timeout:5500},sel('speed',4));
      if (expected) await phase(expected);
      else await page.waitForSelector('.battle-end', {visible:true,timeout:18000});
      return state();
    }
    return {page, close:() => context.close(), state, save, writeSave: async path => writeFile(path, await save()), click, text, phase, shot, fit, select, fight};
  }

  return { open, browser, issues };
}

export async function firstVolume(game, { mortal = false, capture = false, archiveDir } = {}) {
  const {click, fight, save, state, phase} = game;
  const retreat = async () => { await click('retreat','next'); await click('advance'); };
  const retreatTen = async () => { await click('tab','home'); await click('retreat','120'); await click('advance'); };
  await click('new');
  if (await game.page.$('#game[data-guided]')) {
    await click('menu');
    await click('toggle-guidance');
  }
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
  if (capture) await writeFile(join(archiveDir,'archive-rule5-result.json'), await save());
  await click('return');
  await retreat();
  await click('choice','market.bid');
  await retreat();
  await click('choice','kiln.share');
  await retreat();
  if (capture) await writeFile(join(archiveDir,'archive-unfinished.json'), await save());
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

export async function copyReplay(game) {
  const {page, click} = game;
  await page.click('#dock details > summary');
  await click('copy-replay');
  const text = await page.$eval('#replay-text', node => node.value);
  await click('close',null,'#modal ');
  return JSON.parse(text);
}

export async function importArchive(game, name, evidence) {
  const key = 'shanzhong-yijiazi-chronicle-v1';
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
