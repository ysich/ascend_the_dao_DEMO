import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import puppeteer from 'puppeteer-core';
import { newCampaign } from '../logic.js';

const [input, evidence] = process.argv.slice(2);
const executablePath = process.env.SHANZHONG_BROWSER;
if (!input || !evidence || !executablePath) throw new Error('Pass an HTML path or site URL and an evidence directory, with SHANZHONG_BROWSER set.');
await mkdir(evidence, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'shanzhong-trials-'));
const offline = !/^https?:/.test(input);
const url = offline ? pathToFileURL(resolve(input)).href : input;
const key = 'shanzhong-yijiazi-chronicle-v1';
const issues = [];
let browser;

function selector(action, id) {
  return '[data-action="' + action + '"]:not([hidden])' + (id ? '[data-id="' + id + '"]' : '');
}

function controls(page, touch = false) {
  return {
    async click(action, id) {
      const target = selector(action, id);
      await page.waitForSelector(target, { visible: true, timeout: 5000 });
      if (touch) await page.tap(target);
      else await page.click(target);
    },
    state: () => page.evaluate(() => window.__omGame.getState()),
    phase: phase => page.waitForFunction(expected => window.__omGame.getState().phase === expected, { timeout: 30000 }, phase),
    beat: beat => page.waitForFunction(expected => window.__omGame.getState().beat >= expected, { timeout: 22000 }, beat),
    save: () => page.evaluate(saveKey => localStorage.getItem(saveKey), key),
    shot: filename => page.screenshot({ path: join(evidence, filename) }),
  };
}

async function audit(page) {
  page.on('pageerror', error => issues.push(error.message));
  page.on('console', message => { if (message.type() === 'error') issues.push(message.text()); });
  if (!offline) return;
  await page.setRequestInterception(true);
  page.on('request', request => {
    if (/^https?:/.test(request.url())) {
      issues.push('External request in offline build: ' + request.url());
      void request.abort();
    } else void request.continue();
  });
}

async function openResultLog(page) {
  await page.click('#dock summary');
  return page.$eval('.analysis-log', el => el.textContent);
}

async function inspectLayout(page, label) {
  const width = await page.evaluate(() => ({ viewport: innerWidth, scroll: document.documentElement.scrollWidth }));
  assert.ok(width.scroll <= width.viewport, label + ' has horizontal overflow');
}

try {
  browser = await puppeteer.launch({
    executablePath, headless: true, userDataDir: profile,
    args: ['--no-first-run', '--disable-background-networking', '--disable-sync', '--window-size=1490,980'],
    defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 1 },
  });
  const page = await browser.newPage();
  await audit(page);
  await page.goto(url);
  const desktop = controls(page);
  await desktop.phase('ready');
  assert.equal(await desktop.save(), null);
  await page.click('.opening-extras summary');
  await desktop.click('trial');
  assert.equal((await desktop.state()).encounter, 'reedscreen');
  assert.match(await page.$eval('#side', node => node.textContent), /芦卫挡住普通攻击/);
  assert.match(await page.$eval('#side', node => node.textContent), /回风分群/);

  // Play a deliberately mistimed opening, then move the bell back and repeat.
  await desktop.click('slot', '2');
  await desktop.click('slot', '5');
  await desktop.click('start');
  await desktop.click('speed', '4');
  await page.waitForSelector('.battle-end');
  assert.notEqual((await desktop.state()).phase, 'win');
  assert.match(await page.$eval('#side .verse', el => el.textContent), /被吹散/);
  await desktop.click('retry', 'same');
  await desktop.click('slot', '5');
  await desktop.click('slot', '2');
  await desktop.click('start');
  await desktop.click('speed', '4');
  await desktop.beat(3);
  await desktop.click('speed', '1');
  await desktop.beat(5);
  await page.waitForSelector('.battle-links strong');
  await wait(465);
  await desktop.click('pause');
  assert.equal((await desktop.state()).paused, true);
  assert.equal((await desktop.state()).beat, 5);
  assert.equal(await page.$eval('.battle-links strong', el => el.textContent), '回风分群');
  assert.deepEqual(await page.$$eval('.beat.linked .beat-title', nodes => nodes.map(node => node.textContent)), ['归巢铃', '花鼓']);
  await inspectLayout(page, 'Desktop fight');
  await desktop.shot('01-芦关双阵-回风分群.png');
  await wait(450);
  assert.equal((await desktop.state()).beat, 5);
  await desktop.click('speed', '4');
  assert.equal((await desktop.state()).paused, true);
  await desktop.click('pause');
  await desktop.phase('win');
  const won = await desktop.state();
  const log = await openResultLog(page);
  assert.match(log, /牵开芦卫/);
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await desktop.click('replay', 'same');
  assert.equal((await desktop.state()).phase, 'playing');
  await desktop.phase('win');
  assert.deepEqual(await desktop.state(), won);
  assert.equal(await openResultLog(page), log);
  assert.equal(await desktop.save(), null, 'Opening the trials from the title keeps a fresh chronicle empty');

  await desktop.click('trial-foe', 'furnace');
  assert.equal((await desktop.state()).board[0], 'hive', 'Changing opponent preserves the formation for comparison');
  await desktop.click('start');
  await desktop.click('speed', '4');
  await desktop.phase('loss');
  await desktop.click('retry', 'same');
  await desktop.click('preset', 'stone');
  await desktop.click('start');
  await desktop.click('speed', '4');
  await desktop.beat(4);
  await desktop.click('speed', '1');
  await desktop.beat(5);
  assert.match(await page.$eval('.battle-intent', el => el.textContent), /翻潮重槌.*下息发动/);
  await desktop.beat(6);
  await page.waitForSelector('.battle-links strong');
  await wait(480);
  await desktop.click('pause');
  assert.equal((await desktop.state()).beat, 6);
  assert.equal(await page.$eval('.battle-links strong', el => el.textContent), '引势震地');
  assert.deepEqual(await page.$$eval('.beat.linked .beat-title', nodes => nodes.map(node => node.textContent)), ['石傀', '蓄雷阵旗']);
  assert.match(await page.$eval('.battle-intent', el => el.textContent), /蓄力已打断/);
  await desktop.shot('02-玄炉镇潮-引势震地.png');
  await desktop.click('speed', '4');
  await desktop.click('pause');
  await desktop.phase('win');
  assert.equal((await desktop.state()).playerHp, 90);
  assert.match(await openResultLog(page), /炉甲崩裂/);
  await desktop.click('return');
  await desktop.phase('ready');
  assert.equal(await desktop.save(), null);
  console.log('Desktop: failed formation, swap, wind shelter, linked slots, pause, speeds, exact replay and isolated rival switch passed.');

  const mobile = await browser.newPage();
  await audit(mobile);
  await mobile.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  await mobile.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const existing = newCampaign();
  delete existing.progression;
  delete existing.growth;
  existing.board = ['vine', null, 'mirror', null, 'hive', null, null, null];
  existing.months = 360;
  existing.stones = 37;
  existing.favor = 7;
  existing.choice.essence = 'feed';
  existing.done.lesson = true;
  existing.inventory = { vine: 1, mirror: 1, hive: 1, bell: 1, drum: 1 };
  existing.nurture.hive = 30;
  existing.timeline.push({ age: 46, month: 0, text: '旧存档 · 花开' });
  const oldSave = JSON.stringify({ campaign: existing, view: 'world', tab: 'routes', encounter: 'crane', battle: null, practice: false, resultReward: '' });
  const writeSave = await mobile.evaluateOnNewDocument((saveKey, save) => localStorage.setItem(saveKey, save), key, oldSave);
  await mobile.goto(url);
  await mobile.removeScriptToEvaluateOnNewDocument(writeSave.identifier);
  const phone = controls(mobile, true);
  await phone.click('continue');
  const before = await phone.save();
  const { growth, ...migrated } = JSON.parse(before).campaign;
  assert.deepEqual(migrated, existing);
  assert.equal(growth.pending, 'first');
  await phone.click('trial');
  await phone.click('trial-foe', 'furnace');
  await phone.click('preset', 'stone');
  await inspectLayout(mobile, 'Mobile formation');
  await phone.click('start');
  await phone.click('speed', '4');
  await phone.beat(4);
  await phone.click('speed', '1');
  await phone.beat(6);
  await mobile.waitForSelector('.battle-links strong');
  await phone.click('pause');
  await inspectLayout(mobile, 'Mobile reduced-motion fight');
  const beat = (await phone.state()).beat;
  assert.equal(beat, 6);
  await phone.shot('03-触屏-玄炉镇潮.png');
  await wait(450);
  assert.equal((await phone.state()).beat, beat);
  await phone.click('speed', '4');
  await phone.click('pause');
  await phone.phase('win');
  await phone.click('return');
  await phone.phase('world');
  assert.equal((await phone.state()).age, 46);
  assert.equal(await phone.save(), before, 'Entering and leaving a completed trial must preserve every saved byte');
  assert.ok(await mobile.$('[data-action="tab"][data-id="routes"][aria-pressed="true"]'));
  await mobile.reload();
  await phone.click('continue');
  assert.deepEqual(JSON.parse(await phone.save()).campaign, { ...existing, growth });
  console.log('390×844 touch: reduced motion, pause, second boss win, prior tab and byte-for-byte old save retained after reload.');

  assert.deepEqual(issues, []);
  console.log('No browser errors or offline network requests.');
} finally {
  await browser?.close();
  await rm(profile, { recursive: true, force: true });
}
