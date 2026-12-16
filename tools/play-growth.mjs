import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const [source, evidence] = process.argv.slice(2);
if (!source || !evidence) throw new Error('Pass a URL or an offline HTML file and an evidence directory.');
const online = /^https?:/.test(source);
const url = online ? source : pathToFileURL(resolve(source)).href;
const key = 'shanzhong-yijiazi-chronicle-v1';
await mkdir(evidence, { recursive: true });
const executablePath = process.env.SHANZHONG_BROWSER || '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge';
const browser = await puppeteer.launch({ executablePath, headless:true, args:['--no-first-run','--disable-background-networking','--disable-sync'] });
const issues = [];

function controls(page, touch = false) {
  const target = (action, id) => 'button[data-action="' + action + '"]' + (id == null ? '' : '[data-id="' + id + '"]');
  return {
    click: async (action,id) => {
      const selector = target(action,id) + ':not([hidden]):not(:disabled)';
      await page.waitForSelector(selector, { visible:true, timeout:6000 });
      if (touch) {
        await page.$eval(selector, element => element.scrollIntoView({ block:'center', behavior:'instant' }));
        await page.tap(selector);
      } else await page.click(selector);
    },
    missing: async (action,id) => assert.equal(await page.$(target(action,id)), null),
    state: () => page.evaluate(() => window.__omGame.getState()),
    save: () => page.evaluate(key => localStorage.getItem(key), key),
    phase: name => page.waitForFunction(name => window.__omGame?.getState().phase === name, { timeout:14000 }, name),
    shot: (name, fullPage = false) => page.screenshot({ path:join(evidence, name + '.png'), fullPage }),
  };
}

async function setup(page, mobile = false) {
  page.on('pageerror', error => issues.push(error.message));
  page.on('console', message => { if (message.type() === 'error') issues.push(message.text()); });
  page.on('requestfailed', request => issues.push(request.url() + ' ' + request.failure()?.errorText));
  await page.setViewport(mobile ? { width:390, height:844, isMobile:true, hasTouch:true, deviceScaleFactor:1 } :
    { width:1440, height:900, deviceScaleFactor:1 });
  if (mobile) await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  if (!online) await page.setOfflineMode(true);
  await page.goto(url);
}

async function sees(page, selector, text) {
  await page.waitForFunction((selector, text) => [...document.querySelectorAll(selector)]
    .some(element => element.textContent.includes(text)), { timeout:6000 }, selector, text);
}

async function fit(page) {
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.ok(await page.evaluate(() => {
    const modal = document.querySelector('dialog[open]');
    return !modal || modal.scrollWidth <= modal.clientWidth + 1;
  }));
}

try {
  const page = await browser.newPage();
  await setup(page);
  const desk = controls(page);
  await desk.shot('01-雁回渡');
  await desk.click('new');
  const firstSeed = JSON.parse(await desk.save()).campaign.growth.seed;
  await desk.missing('growth-open');
  await desk.click('prep', 'lesson');
  assert.equal(await page.$$eval('.slot', elements => elements.length), 2);
  await desk.shot('02-两格首战');
  await desk.click('formation-skip');
  await desk.click('start');
  await desk.click('speed', '4');
  await desk.phase('win');
  await desk.click('opening-next');
  assert.equal(await page.$$eval('.slot', elements => elements.length), 3);
  await desk.click('formation-skip');
  await desk.click('start');
  await desk.click('speed', '4');
  await desk.phase('win');
  await page.click('#side .formation-details > summary');
  const replayBeat = page.locator('button[data-action="replay-moment"][data-id="3"]');
  await replayBeat.click();
  await page.waitForFunction(() => document.querySelector('.battle-caption .cue')?.textContent.includes('完美格挡'), { timeout:6000 });
  await desk.shot('03-渡口第三息-新版');
  await desk.click('return');
  await desk.click('opening-next');
  await desk.missing('encounter-open');
  await desk.click('choice','essence.drink');
  await desk.click('encounter-open');
  await sees(page, '#modal button', '青藤剑');
  await desk.shot('04-奇遇-渡头磨剑石');
  const options = await page.$$eval('#modal .choice-list .option', rows => rows.map(row => row.textContent));
  await page.reload();
  await desk.click('continue');
  await desk.click('encounter-open');
  assert.deepEqual(await page.$$eval('#modal .choice-list .option', rows => rows.map(row => row.textContent)), options);
  await desk.click('encounter-choice', 'first.blade');
  await desk.missing('encounter-open');
  await desk.click('prep','toad');
  await desk.click('formation-skip');
  await desk.click('formation-free');
  await page.click('#side .formation-details > summary');
  await desk.click('preset','sword');
  await desk.click('relic','vine');
  await sees(page, '#dock .trait-list', '听空');
  await desk.click('growth-open','relic');
  await sees(page,'#modal','良品');
  await desk.shot('05-器囊-词条与升品比较');
  await desk.click('close');
  await desk.click('start');
  await desk.click('speed','4');
  await desk.phase('win');
  await sees(page, '.growth-recap', '听空');
  await sees(page, '.result-notice', '剑修心得 +2');
  await desk.shot('06-守苗-词条生效');
  const beforeReplay = await desk.save();
  await desk.click('replay-moment','4');
  await sees(page, '.feed .growth-effect', '听空');
  await desk.shot('07-重看第四息-听空');
  await desk.click('return');
  assert.equal(await desk.save(), beforeReplay);
  await desk.click('return');
  await desk.click('tab','home');
  await desk.click('growth-open');
  await desk.click('growth-tab','study');
  await desk.click('study-branch','sword.edge');
  await sees(page, '#modal .study-branch[aria-pressed="true"]', '踏虚');
  await desk.shot('08-流派-剑修分支');
  await desk.click('close');
  await desk.click('tab','routes');
  for (let turn = 0; turn < 10 && !(await page.$('button[data-action="encounter-open"]')); turn++) {
    await desk.click('travel', 'river');
  }
  await desk.click('encounter-open');
  const followup = await page.$eval('#dialog-title', title => title.textContent);
  assert.notEqual(followup, '渡头磨剑石');
  await page.click('#modal [data-action="encounter-choice"][data-id$=".leave"]');
  await desk.click('tab','home');
  await desk.click('growth-open');
  await desk.click('growth-tab','relic');
  await desk.click('growth-relic','vine');
  await desk.click('refine','vine.rank');
  await sees(page, '#modal .quality', '上品');
  await desk.shot('09-器囊-上品双铭');
  await desk.click('close');
  const grown = JSON.parse(await desk.save()).campaign;
  assert.equal(grown.growth.gear.vine.affixes.length, 2);
  assert.equal(grown.growth.study.sword.branch, 'edge');
  await desk.click('practice-prep','toad');
  await desk.click('preset','clear');
  await desk.click('relic','hive');
  await desk.click('slot','0');
  await desk.click('relic','vine');
  await desk.click('slot','2');
  await desk.click('relic','twig');
  await desk.click('slot','4');
  await desk.click('spirit');
  await desk.click('slot','1');
  await desk.click('start');
  await desk.click('speed','4');
  await desk.phase('win');
  await sees(page,'.growth-recap','踏虚');
  await desk.shot('10-推演-踏虚生效');
  await desk.click('return');
  const beforeWalk = await desk.save();
  await desk.click('growth-walk');
  await sees(page,'.stage-meta','不写入年谱');
  await desk.click('encounter-open');
  await desk.click('encounter-choice','first.bees');
  await desk.click('growth-open');
  await desk.click('growth-tab','study');
  await desk.click('study-branch','swarm.returning');
  await desk.click('study-branch','stone.bulwark');
  await desk.click('close');
  await desk.click('growth-exit');
  assert.equal(await desk.save(), beforeWalk);
  await page.close();

  const phone = await browser.newPage();
  await setup(phone, true);
  const phoneSeed = JSON.parse(await phone.evaluate(key => localStorage.getItem(key), key))?.campaign.growth.seed;
  const mobile = controls(phone, true);
  await mobile.click('mute');
  await phone.tap('.opening-extras summary');
  await mobile.click('growth-walk');
  await mobile.click('encounter-open');
  await fit(phone);
  await mobile.shot('11-手机-奇遇');
  await mobile.click('encounter-choice','first.bees');
  await phone.waitForSelector('#modal[open]', { hidden:true });
  await mobile.click('growth-open');
  await phone.waitForSelector('#modal[open]', { visible:true });
  await mobile.click('growth-tab','study');
  await mobile.click('study-branch','swarm.returning');
  await sees(phone,'.study-branch[aria-pressed="true"]','候风');
  await fit(phone);
  await mobile.shot('12-手机-流派');
  await mobile.click('growth-tab','relic');
  await mobile.click('growth-relic','hive');
  await sees(phone,'#modal .trait-list','厚翅');
  await fit(phone);
  await mobile.shot('13-手机-器囊');
  await mobile.click('close');
  await phone.waitForSelector('#modal[open]', { hidden:true });
  await mobile.click('growth-exit');
  assert.equal(JSON.parse(await mobile.save())?.campaign.growth.seed, phoneSeed);
  if (!phoneSeed) {
    await mobile.click('new');
    await mobile.click('menu');
    await mobile.click('new-prompt');
  } else await mobile.click('new-prompt');
  await mobile.click('new');
  assert.notEqual(JSON.parse(await mobile.save()).campaign.growth.seed, firstSeed);
  assert.deepEqual(issues, []);
  console.log(JSON.stringify({ source:url, desktop:'1440×900', phone:'390×844 touch/reduced-motion', effect:'听空 +7, 踏虚 +6',
    chronicle:'reload retains options and exact save after replay and independent experience', issues }, null, 2));
} finally {
  await browser.close();
}
