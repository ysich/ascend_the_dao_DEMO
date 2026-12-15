import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  applyAction, isGameOver, newCampaign, playerTurnOutcomes, referenceRoute, replayBattle,
  runSelfTests, setup, startBattle, stepBattle, validateAction, viewFor,
} from '../logic.js';

for (const [name, result] of Object.entries(runSelfTests())) {
  test(name, () => assert.ok(result.pass, result.detail));
}

const playerId = 'player-1';

test('the reference campaign reaches Foundation and the ending at age seventy-six', () => {
  let state = setup(null, [playerId]);
  for (const { action } of referenceRoute()) {
    if (validateAction(state, playerId, action)) state = applyAction(state, playerId, action);
  }
  assert.deepEqual(isGameOver(state), { over: true, winners: [playerId] });
  const view = viewFor(state);
  assert.equal(view.age, 76);
  assert.equal(view.foundation, true);
  assert.equal(view.phase, 'ending');
});

test('a fresh campaign waits for the player at age sixteen', () => {
  const state = setup(null, [playerId]);
  assert.equal(validateAction(state, playerId, { type: 'beat' }), false);
  assert.deepEqual(isGameOver(state), { over: false, winners: [] });
  assert.equal(viewFor(state).age, 16);
});

const outcomes = battle => playerTurnOutcomes(battle).map(({ type, slot, item }) => [type, slot, item]);

test('current outcomes follow the beat in the opening fight and replay', () => {
  const battle = startBattle('lesson', newCampaign());
  assert.deepEqual(outcomes(battle), []);
  const firstThree = [[['cast', 0, 'vine']], [['qi', 1, null]], [['cast', 2, 'mirror']]];
  for (const expected of firstThree) assert.deepEqual(outcomes(stepBattle(battle)), expected);
  assert.equal(battle.events.some(event => event.turn === 3 && event.side === 'foe' && event.item === 'reeds'), true);
  while (battle.turn < 7) stepBattle(battle);
  assert.deepEqual(outcomes(battle), [['qi', 6, null]]);
  assert.equal(playerTurnOutcomes(battle)[0].amount, 1);
  stepBattle(battle);
  assert.equal(playerTurnOutcomes(battle)[0].amount, 0);

  const replay = replayBattle(battle);
  assert.deepEqual(outcomes(replay), []);
  for (const expected of firstThree) assert.deepEqual(outcomes(stepBattle(replay)), expected);
  for (const event of replay.events) delete event.slot;
  assert.deepEqual(outcomes(replay), [['cast', 2, 'mirror']]);
});

test('insufficient qi and no active target leave the slot uncast', () => {
  const campaign = newCampaign();
  campaign.board = ['vine', 'mirror', 'drum', null, null, null, null, null];
  const battle = startBattle('lesson', campaign);
  stepBattle(battle);
  assert.deepEqual(outcomes(stepBattle(battle)), [['dry', 1, 'mirror']]);
  assert.equal(playerTurnOutcomes(battle)[0].missing, 1);
  assert.deepEqual(outcomes(stepBattle(battle)), [['empty', 2, 'drum']]);
  assert.equal(playerTurnOutcomes(battle)[0].reason, 'no-target');
});

test('automatic recall highlights its own slot alongside the scheduled cast', () => {
  const campaign = newCampaign();
  campaign.foundation = true;
  campaign.response = 'recall';
  campaign.board = ['hive', null, null, 'mirror', 'bell', null, null, null];
  const battle = startBattle('crane', campaign);
  while (battle.turn < 4) stepBattle(battle);
  assert.deepEqual(outcomes(battle), [['cast', 4, 'bell'], ['cast', 3, 'mirror']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['skip', 4, 'bell']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['qi', 5, null]]);
  assert.equal(battle.events.some(event => event.turn === 6 && event.type === 'return'), true);
});

test('a wrapped relic charges before casting and a used talisman recovers qi', () => {
  const campaign = newCampaign();
  campaign.board = [null, 'thunder', null, null, null, null, null, 'stone'];
  const battle = startBattle('kiln', campaign);
  assert.deepEqual(outcomes(stepBattle(battle)), [['empty', 0, 'stone']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['cast', 1, 'thunder']]);
  while (battle.turn < 8) stepBattle(battle);
  assert.deepEqual(outcomes(battle), [['charge', 7, 'stone']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['cast', 0, 'stone']]);
  assert.deepEqual(outcomes(stepBattle(battle)), [['qi', 1, 'thunder']]);
});
