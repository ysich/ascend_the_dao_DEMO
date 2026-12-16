import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';

const [artifact, evidence] = process.argv.slice(2);
if (!artifact || !evidence) throw new Error('Pass the standalone HTML and a screenshot directory.');
const executablePath = process.env.SHANZHONG_BROWSER || (process.platform === 'darwin'
  ? '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge' : undefined);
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
  const phase = async name => {
    try {
      await page.waitForFunction(expected => window.__omGame.getState().phase === expected, { timeout: 14000 }, name);
    } catch (error) {
      throw new Error('Expected ' + name + ', received ' + JSON.stringify(await state()) + ' with page errors ' + issues.join(', '), { cause: error });
    }
  };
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

  const guide = '#battle-guide[open]';
  const stepText = () => page.$eval(guide + ' .guide-step', node => node.textContent);
  const snapshot = () => page.evaluate(() => localStorage.getItem('shanzhong-yijiazi-chronicle-v1'));
  const capture = name => page.screenshot({ path: join(evidence, name) });
  const slots = length => page.waitForFunction(expected => document.querySelectorAll('.wheel .slot').length === expected, {}, length);

  // Record the game canvas and synthesized sound in the regular browser playback.
  const prepareRecording = () => page.evaluate(() => {
    const canvas = document.querySelector('canvas');
    if (!window.MediaRecorder || !canvas.captureStream) return false;
    const connect = AudioNode.prototype.connect;
    const video = canvas.captureStream(30);
    const track = video.getVideoTracks()[0];
    const chunks = [];
    window.activeGameAudio = { contacts: 0 };
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (...args) {
      window.activeGameAudio.contacts++;
      return start.apply(this, args);
    };
    AudioNode.prototype.connect = function (destination, ...args) {
      if (destination === this.context.destination) {
        if (!window.activeGameAudio.destination) window.activeGameAudio.destination = this.context.createMediaStreamDestination();
        connect.call(this, window.activeGameAudio.destination);
      }
      return connect.call(this, destination, ...args);
    };
    window.recordBattle = () => {
      const audio = window.activeGameAudio.destination?.stream.getAudioTracks()[0];
      const recorder = new MediaRecorder(new MediaStream(audio ? [track, audio] : [track]), {
        mimeType: 'video/webm', videoBitsPerSecond: 4_000_000,
      });
      recorder.ondataavailable = event => chunks.push(event.data);
      recorder.start(500);
      window.finishRecording = () => new Promise(resolve => {
        recorder.onstop = () => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(chunks, { type: 'video/webm' }));
        };
        recorder.stop();
        track.stop();
      });
    };
    return true;
  });

  await click('new');
  await click('menu');
  await click('toggle-guidance');
  await year(16);
  await click('prep','lesson');
  await slots(2);
  assert.equal(await page.$(guide), null);
  await layout(page, 'Desktop two-slot formation');
  await capture('01-两格开局.png');
  const openingSave = await snapshot();
  await page.click('#side ' + selector('guide'));
  assert.equal((await page.$$(guide + ' [data-action="guide-beat"]')).length, 2);
  assert.match(await stepText(), /2 → 1.*青竹剑.*24/s);
  await click('guide-close');
  assert.equal(await snapshot(), openingSave);
  await click('preset','breathe');
  assert.deepEqual((await state()).board, [null, 'twig']);
  await page.reload();
  const recordingEnabled = await prepareRecording();
  await click('continue');
  await slots(2);
  assert.deepEqual((await state()).board, [null, 'twig']);
  await click('preset','trial');
  await click('start');
  if (recordingEnabled) await page.evaluate(() => window.recordBattle());
  await battleTurn(1);
  await page.waitForFunction(() => {
    const bar = document.querySelector('.health.enemy .gauge');
    const visible = parseFloat(bar?.style.getPropertyValue('--hp-now'));
    const trail = parseFloat(bar?.style.getPropertyValue('--hp-trail'));
    return visible < trail;
  });
  await capture('02-青竹剑命中.png');
  await click('pause');
  const held = (await state()).beat;
  await wait(450);
  assert.equal((await state()).beat, held);
  await click('pause');
  await phase('win');
  const recorded = await page.evaluate(() => window.finishRecording?.());
  if (recordingEnabled) assert.ok(await page.evaluate(() => window.activeGameAudio.contacts > 4 && window.activeGameAudio.destination.stream.getAudioTracks().length === 1));
  if (recorded) {
    const video = Buffer.from(recorded, 'base64');
    assert.ok(video.length > 10_000, 'The recording must contain captured media');
    await writeFile(join(evidence, '渡口首战.webm'), video);
  }
  await click('opening-next');
  await slots(3);
  assert.match(await text(), /第三格开启/);
  await capture('03-第三格与护身镜.png');

  await page.click('#side ' + selector('guide'));
  assert.match(await stepText(), /镜光挡住.*21/s);
  await click('guide-variant','early');
  assert.match(await stepText(), /竹哨打掉 21/);
  await click('guide-close');
  await click('preset','early');
  await launchFast();
  await phase('win');
  assert.equal((await state()).playerHp, 65);
  await click('retry','same');
  await click('preset','guard');
  await launchFast();
  await phase('win');
  assert.equal((await state()).playerHp, 86);
  await click('opening-next');
  assert.equal((await state()).board.length, 4);
  await click('choice','essence.feed');
  await click('prep','toad');
  await slots(4);
  await click('preset','swarm');
  await launchFast();
  await phase('win');
  assert.equal((await state()).board.length, 6);
  await click('return');
  await click('tab','routes');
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

  await click('tab','routes');
  await click('prep','kiln');
  await slots(6);
  assert.ok(await page.$(selector('spirit')));
  await click('preset','clear');
  await click('relic','twig');
  await click('slot',0);
  await click('relic','vine');
  await click('slot',1);
  await click('spirit');
  await click('slot',3);
  const slotText = index => page.$eval(selector('slot',index), node => node.textContent);
  assert.match(await slotText(1), /耗2 · 差1气/);
  assert.match(await slotText(3), /回2/);
  await capture('09-刻在空格-第二息缺气.png');

  await click('spirit');
  await click('slot',1);
  assert.equal((await state()).spiritSlot, 1);
  assert.equal(await page.$$('.slot.spirit-slot').then(nodes => nodes.length), 1);
  assert.match(await slotText(1), /耗1 · 余0/);
  assert.match(await slotText(3), /回1/);
  assert.match(await page.$eval('.spirit-tools', node => node.textContent), /青藤剑 2 → 1 气/);
  await capture('10-移印到青藤剑-第二息可出手.png');
  await click('spirit-clear');
  assert.match(await slotText(1), /耗2 · 差1气/);
  await click('spirit');
  await click('slot',0);
  assert.match(await page.$eval('.spirit-tools', node => node.textContent), /青竹剑已是最低 1 气/);
  await click('spirit');
  await click('slot',1);
  await page.reload();
  await click('continue');
  assert.equal((await state()).spiritSlot, 1);
  assert.match(await slotText(1), /耗1 · 余0/);
  await click('start');
  await battleTurn(2);
  assert.match(await page.$eval('.battle-cue', node => node.textContent), /青藤剑.*耗1（减1）/);
  await capture('11-第二息青藤剑实际只耗一气.png');
  await click('speed',4);
  await phase('win');
  await click('return');

  await click('prep','crane');
  await slots(6);
  await click('spirit-clear');
  await click('preset','swarm');
  await click('relic','thunder');
  await click('slot',5);
  assert.match(await page.$eval(selector('slot',5), node => node.textContent), /差1气/);
  await click('spirit');
  await click('slot',3);
  assert.equal((await state()).spiritSlot, 3);
  assert.match(await page.$eval(selector('slot',5), node => node.textContent), /耗1 · 余0/);
  await capture('04-六格聚灵印.png');
  await click('spirit-clear');
  await click('slot',5);
  await click('remove');
  await click('slot',2);
  await click('slot',5);
  await launchFast();
  await phase('loss');
  assert.match(await text(), /吹散/);
  await click('retry','same');
  await click('slot',5);
  await click('slot',2);
  await click('spirit');
  await click('slot',3);
  await click('relic','thunder');
  await click('slot',5);
  await launchFast();
  await phase('win');
  assert.equal((await state()).medicine,'鹤妖谷亲采');
  await page.reload();
  await click('continue');
  await phase('win');
  await click('return');
  await click('foundation');
  assert.equal((await state()).board.length, 8);
  await click('prep','rival');
  await slots(8);

  // The campaign reached the rematch with the swarm. The stone preset is available
  // even for players who never spent a stone on the travelling merchant's relics.
  await click('preset','counter');
  assert.equal((await state()).board[7], 'vine');
  await click('spirit');
  await click('slot',7);
  await capture('05-八格潮前再约.png');
  await launchFast();
  await phase('win');
  const beforeReplay = await snapshot();
  await page.click('#dock summary');
  const originalDiscount = await page.$eval('.analysis-log', node => node.textContent);
  assert.match(originalDiscount, /青藤剑发动，消耗1气（聚灵印减1）/);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText(text) { window.copiedReplay = text; return Promise.resolve(); },
    } });
  });
  await click('copy-replay');
  const copied = await page.evaluate(() => window.copiedReplay);
  assert.match(copied, /shanzhong-replay-v1/);
  assert.equal(JSON.parse(copied).battle.rules, 4);
  assert.equal(JSON.parse(copied).battle.you.spiritSlot, 7);
  await click('menu');
  await click('paste-replay');
  await page.locator('#replay-text').fill(copied);
  await click('play-pasted');
  await click('speed',4);
  await phase('win');
  await page.click('#dock summary');
  assert.equal(await page.$eval('.analysis-log', node => node.textContent), originalDiscount);
  assert.equal(await snapshot(), beforeReplay);
  await click('return');
  await phase('win');
  await click('return');
  await advance();
  await year(56);
  await click('choice','boat.repair');
  await year(66);
  await advance();
  await year(76);
  await click('conclude');
  await phase('ending');
  assert.match(await text(),/旧山门内.*阿汀/s);
  console.log('Desktop: 2→3→4→6→8, guard contrast, root mark, crane retry, copied replay and full campaign passed.');

  const mobile = await browser.newPage();
  await mobile.setViewport({width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1});
  await mobile.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await pageAudit(mobile);
  await mobile.goto(url);
  await layout(mobile,'390×844 touch title');
  const original = await mobile.evaluate(() => localStorage.getItem('shanzhong-yijiazi-chronicle-v1'));
  await mobile.tap('.opening-extras summary');
  await mobile.tap(selector('opening-trial'));
  await mobile.tap(selector('preset','breathe'));
  await mobile.tap(selector('mute'));
  assert.match(await mobile.$eval('#audio-label', node => node.textContent), /静音/);
  await layout(mobile,'390×844 touch opening');
  await mobile.screenshot({path:join(evidence,'06-手机两格.png')});
  await mobile.tap(selector('start'));
  await mobile.tap(selector('speed',4));
  await mobile.waitForSelector('.battle-end');
  await mobile.tap(selector('opening-next'));
  assert.equal((await mobile.$$('.slot')).length, 3);
  await mobile.tap(selector('slot',2));
  await mobile.tap(selector('slot',1));
  assert.equal(await mobile.evaluate(() => window.__omGame.getState().board[1]), 'mirror');
  await mobile.screenshot({path:join(evidence,'07-手机第三格.png')});
  await mobile.tap(selector('return'));
  assert.equal(await mobile.evaluate(() => localStorage.getItem('shanzhong-yijiazi-chronicle-v1')), original);

  const legacy = JSON.parse(beforeReplay);
  delete legacy.campaign.progression;
  delete legacy.campaign.spiritSlot;
  legacy.campaign.board = ['vine', null, 'mirror', null, 'hive', null, null, null];
  legacy.view = 'world';
  legacy.battle = null;
  const savePath = join(profile, 'legacy.json');
  await writeFile(savePath, JSON.stringify(legacy));
  await mobile.tap(selector('menu'));
  const file = await mobile.$('#save-import');
  await file.uploadFile(savePath);
  await mobile.waitForFunction(() => window.__omGame.getState().view === 'world');
  assert.deepEqual(await mobile.evaluate(() => window.__omGame.getState().board), legacy.campaign.board);
  const imported = JSON.parse(await mobile.evaluate(() => localStorage.getItem('shanzhong-yijiazi-chronicle-v1')));
  assert.deepEqual(imported.campaign, JSON.parse(await readFile(savePath, 'utf8')).campaign);
  assert.deepEqual(network, [], 'Standalone game requested external network access');
  assert.deepEqual(issues, [], 'Unexpected browser console or request errors');
  console.log('Phone: reduced motion, mute, touch positioning, independent practice and eight-slot legacy import passed.');
} finally {
  await browser?.close();
  await rm(profile,{recursive:true,force:true});
}
