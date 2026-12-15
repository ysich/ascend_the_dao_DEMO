import assert from 'node:assert/strict';
import { test } from 'node:test';
import { applyAction, isGameOver, referenceRoute, runSelfTests, setup, validateAction, viewFor } from '../logic.js';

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
