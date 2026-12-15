import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const [artifact, evidence] = process.argv.slice(2);
if (!artifact || !evidence) throw new Error('Pass the standalone HTML and a screenshot directory.');
const executablePath = process.env.SHANZHONG_BROWSER;
if (!executablePath) throw new Error('Set SHANZHONG_BROWSER to a Chromium browser executable.');
await mkdir(evidence, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'shanzhong-edge-'));
const launch = {
  executablePath, headless: process.env.SHANZHONG_HEADLESS !== '0', userDataDir: profile, timeout: 20000,
  args: ['--no-first-run','--disable-background-networking','--disable-sync','--window-size=1490,980','--force-device-scale-factor=1'],
  defaultViewport: { width:1440,height:900,deviceScaleFactor:1 },
};
const url = pathToFileURL(resolve(artifact)).href;
const issues = [];
const network = [];
const wait = duration => new Promise(resolve => setTimeout(resolve,duration));

async function pageAudit(page) {
  page.on('pageerror', error => issues.push(error.message));
  page.on('console', message => { if (message.type() === 'error') issues.push(message.text()); });
  page.on('requestfailed', req => issues.push(req.failure()?.errorText + ': ' + req.url()));
  await page.setRequestInterception(true);
  page.on('request', req => {
    if (/^https?:/.test(req.url())) {
      network.push(req.url());
      void req.abort();
    } else void req.continue();
  });
}

async function layout(page, label) {
  const geometry = await page.evaluate(() => {
    const game = document.querySelector('#game').getBoundingClientRect();
    const stage = document.querySelector('#stage').getBoundingClientRect();
    return { width:innerWidth, content:document.documentElement.scrollWidth, game:game.width, stage:stage.width, canvas:document.querySelector('canvas').width };
  });
  assert.ok(geometry.content <= geometry.width, label + ' overflows horizontally');
  assert.ok(geometry.stage > 290 && geometry.canvas === 1200, label + ' must show the battlefield');
  console.log(label, geometry);
}

let browser;
try {
  browser = await puppeteer.launch(launch);
  const page = await browser.newPage();
  await pageAudit(page);
  await page.goto(url);
  await page.waitForFunction(() => window.__omGame?.getState().phase === 'ready');
  await layout(page,'Desktop title');
  await page.screenshot({path:join(evidence,'01-雁回渡.png')});
  const selector = (action,id) => '[data-action="' + action + '"]' + (id == null ? '' : '[data-id="' + id + '"]');
  const click = async (action,id) => {
    const select = selector(action,id) + ':not([hidden])';
    await page.waitForSelector(select+':not(:disabled)',{timeout:4000,visible:true});
    await page.click(select);
  };
  const state = () => page.evaluate(() => window.__omGame.getState());
  const phase = name => page.waitForFunction(expected=>window.__omGame.getState().phase===expected,{timeout:26000},name);
  const battleTurn = turn => page.waitForFunction(number=>window.__omGame.getState().beat>=number,{timeout:20000},turn);
  const text = () => page.$eval('#side', node=>node.textContent);
  const year = async expected => {
    assert.equal((await state()).age,expected);
    console.log('Reached age',expected);
  };
  const advance = async () => {
    await click('retreat','next');
    await click('advance');
  };
  async function launchFast() {
    await click('start');
    await click('speed',4);
  }

  await click('new');
  await year(16);
  await click('prep','lesson');
  const guide = '#battle-guide[open]';
  const stepText = () => page.$eval(guide + ' .guide-step', node => node.textContent);
  const snapshot = () => page.evaluate(() => localStorage.getItem('shanzhong-yijiazi-chronicle-v1'));
  const initialSave = await snapshot();
  await page.waitForSelector(guide);
  assert.match(await stepText(), /青藤剑.*灵气\s*2 → 0/s);
  await page.click(guide + ' .guide-title button');
  await page.waitForSelector(guide, {hidden:true});
  assert.equal(await snapshot(), initialSave);
  await page.reload();
  await click('continue');
  assert.equal((await state()).view, 'prep');
  assert.equal(await page.$(guide), null, 'Skipping the guide must persist on reload');

  await click('slot',2);
  await page.click('#side ' + selector('guide'));
  await click('guide-beat',1);
  assert.match(await stepText(), /0 → 1.*回 1 气/s);
  await click('guide-beat',2);
  assert.match(await stepText(), /1 → 0.*竹哨.*挡下 21/s);
  await page.screenshot({path:join(evidence,'05-斗法入门桌面.png')});
  await click('guide-variant','early');
  assert.match(await stepText(), /0 → 1.*竹哨.*掉 21/s);
  await click('guide-beat',1);
  assert.match(await stepText(), /0 → 0.*护身镜跳过/s);
  await click('guide-beat',7);
  assert.match(await stepText(), /第八格.*八息走完/s);
  await page.keyboard.press('Escape');
  await page.waitForSelector(guide, {hidden:true});
  assert.equal(await snapshot(), initialSave, 'The guide must never modify the current save');
  assert.equal(await page.$eval(selector('slot',2), node => node.getAttribute('aria-pressed')), 'true');
  assert.equal(await page.evaluate(() => document.activeElement?.dataset.action), 'guide');

  await click('menu');
  await page.click('#modal ' + selector('guide'));
  await page.waitForSelector(guide);
  await page.click(guide + ' .guide-title button');
  assert.ok(await page.$('#modal[open]'), 'Closing the guide should return to the open help menu');
  await click('close');
  await layout(page,'Desktop formation');
  await launchFast();
  await battleTurn(2);
  await click('pause');
  const held = (await state()).beat;
  await wait(680);
  assert.equal((await state()).beat,held);
  await click('pause');
  await phase('win');
  assert.match(await text(),/竹哨/);
  await click('return');
  await click('choice','essence.feed');
  await click('travel','river');
  await click('tab','story');
  await advance();
  await year(26);
  await click('choice','market.bid');
  await advance();
  await year(36);
  await click('choice','kiln.share');
  await advance();
  await year(46);
  assert.equal((await state()).nurture,30);

  await click('prep','crane');
  await click('preset','swarm');
  assert.equal((await state()).board[4],'bell');
  await click('start');
  await click('speed',1);
  await battleTurn(4);
  await wait(155);
  await page.screenshot({path:join(evidence,'02-第四息鹤妖罡风.png')});
  await click('speed',4);
  await phase('loss');
  assert.equal((await state()).beat,8);
  assert.equal((await state()).enemyHp,45);
  assert.match(await text(),/吹散/);
  await click('retry','same');
  await click('slot',4);
  await click('slot',2);
  assert.equal((await state()).board[2],'bell');
  await page.screenshot({path:join(evidence,'03-第三息归巢布阵.png')});
  await launchFast();
  await phase('win');
  assert.equal((await state()).beat,7);
  assert.equal((await state()).medicine,'鹤妖谷亲采');
  assert.match(await text(),/返场/);
  console.log('Crane: late bell lost on beat 8 with 45 HP left, early bell won on beat 7.');

  await page.reload();
  await page.waitForSelector(selector('continue'));
  await click('continue');
  await phase('win');
  await click('return');
  await click('foundation');
  assert.equal((await state()).foundation,true);
  await click('tab','shop');
  await click('buy','tide');
  await click('prep','rival');
  assert.match(await text(),/封铃符/);
  await click('preset','sword');
  await click('relic','mirror');
  await click('slot',5);
  assert.equal((await state()).board[5],'mirror');
  await click('slot',5);
  await click('remove');
  assert.equal((await state()).board[5],null);
  await click('relic','mirror');
  await click('slot',5);
  await launchFast();
  await phase('win');
  console.log('Foundation rematch won at beat', (await state()).beat);

  await click('return');
  await advance();
  await year(56);
  await click('choice','boat.repair');
  await year(66);
  await advance();
  await year(76);
  await click('conclude');
  await phase('ending');
  assert.match(await text(),/旧山门内/);
  assert.match(await text(),/阿汀/);
  await click('new-prompt');
  await click('new');
  await year(16);
  assert.equal((await state()).foundation,false);

  const mobile = await browser.newPage();
  await mobile.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await pageAudit(mobile);
  await mobile.goto(url);
  await layout(mobile,'390×844 touch title');
  await mobile.tap(selector('continue'));
  await mobile.tap(selector('prep','lesson'));
  await layout(mobile,'390×844 touch formation');
  await mobile.tap('#side ' + selector('guide'));
  await mobile.tap(selector('guide-beat',2));
  assert.match(await mobile.$eval(guide + ' .guide-step', node => node.textContent), /竹哨.*挡下 21/s);
  assert.ok(await mobile.$eval(guide, node => node.scrollWidth <= node.clientWidth));
  await mobile.screenshot({path:join(evidence,'06-斗法入门触屏.png')});
  await mobile.tap(guide + ' .guide-topics details:last-child summary');
  assert.ok(await mobile.$(guide + ' .guide-topics details:last-child[open]'));
  await mobile.tap(guide + ' .actions-row button');
  await mobile.tap(selector('slot',2));
  await mobile.tap(selector('slot',3));
  assert.equal(await mobile.evaluate(()=>window.__omGame.getState().board[3]),'mirror');
  const narrow = await browser.newPage();
  await narrow.setViewport({width:1280,height:720,deviceScaleFactor:1});
  await pageAudit(narrow);
  await narrow.goto(url);
  await layout(narrow,'1280×720 title');
  await narrow.click(selector('continue'));
  await layout(narrow,'1280×720 active game');
  await page.bringToFront();
  await click('prep','lesson');
  await launchFast();
  await phase('win');
  await click('return');
  await click('choice','essence.drink');
  await click('travel','convoy');
  await click('tab','shop');
  await click('buy','stone');
  await click('buy','lamp');
  await click('tab','routes');
  await click('prep','toad');
  await click('preset','clear');
  const item = await page.waitForSelector(selector('relic','stone'));
  const destination = await page.waitForSelector(selector('slot',0));
  await item.scrollIntoView();
  const from = await item.boundingBox();
  const to = await destination.boundingBox();
  assert.ok(to.y >= 0 && from.y + from.height < 900, 'Both drag endpoints must be visible');
  await page.setDragInterception(true);
  await page.mouse.dragAndDrop({x:from.x+from.width/2,y:from.y+from.height/2},{x:to.x+to.width/2,y:to.y+to.height/2},{delay:90});
  await page.setDragInterception(false);
  assert.equal((await state()).board[0],'stone');
  await click('preset','stone');
  await launchFast();
  await phase('win');
  assert.match(await text(),/药苗仍在/);
  await click('replay','same');
  await phase('win');
  assert.match(await text(),/推演记录/);
  console.log('Convoy and stone route passed, with native drag placement and a cost-free replay.');
  assert.deepEqual(network,[], 'Standalone game requested external network access');
  assert.deepEqual(issues,[], 'Unexpected browser console or request errors');
  console.log('No page errors or blocked external requests. Passed new game, pause, speed, crane loss/retry/win, save/reload, Foundation, rematch, ending, restart and touch placement.');
} finally {
  await browser?.close();
  await rm(profile,{recursive:true,force:true});
}
