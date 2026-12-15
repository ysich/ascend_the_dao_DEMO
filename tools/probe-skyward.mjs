import assert from 'node:assert/strict';
import {
  applySkyPreset, boardCells, boardError, ITEMS, newSkyTrial, PATHS, planAscent, runBattle, TRIBULATIONS,
} from '../logic.js';

const signatures = {
  sword:['twig', 'vine', 'tide', 'moon'],
  swarm:['hive', 'drum', 'incense', 'bell'],
  stone:['stone', 'flag'],
  talisman:['paper', 'ink'],
  thunder:['coil', 'bolt', 'pin'],
};
const effective = {
  sword:event => event.type === 'hit' && event.sword,
  swarm:event => event.type === 'hit' && ['bee','split'].includes(event.effect),
  stone:event => event.type === 'hit' && (event.effect === 'stone' || event.item === 'flag'),
  talisman:event => event.type === 'hit' && event.item === 'paper',
  thunder:event => event.type === 'hit' && ['bolt','pin'].includes(event.item),
};
const trials = ['joinedCrossing', 'vowWatch', ...TRIBULATIONS, 'openGate', 'immortalBlade'];
let seed = 3605309;
function choose(items) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return items[(seed >>> 8) % items.length];
}

for (const [path, label] of Object.entries(PATHS)) {
  for (const id of trials) {
    const chapter = id === 'joinedCrossing' ? 'union' : id === 'vowWatch' ? 'grand' : TRIBULATIONS.includes(id) ? 'ordeal' : 'ascent';
    const campaign = newSkyTrial(chapter);
    campaign.nurture.hive = 0;
    if (chapter === 'ordeal') {
      campaign.sky.leg = TRIBULATIONS.indexOf(id);
      campaign.sky.aid = 'ward';
    }
    if (chapter === 'ascent') {
      planAscent(campaign, 'blade', 'oar');
      campaign.sky.lineages.blade = { heritage:'oar', age:680 };
    }
    applySkyPreset(campaign, id, path, true);
    const template = structuredClone(campaign);
    let winner = null;
    let tested = 0;
    for (let index = 0; index < 2600; index++) {
      const candidate = structuredClone(template);
      if (index > 0) {
        const required = choose(signatures[path]);
        const pool = [...new Set([required, ...template.board.filter(Boolean), 'mirror', 'cloak', 'lamp', 'hive', 'vine', ...signatures[path]])];
        const slots = [0,1,2,3,4,5,6,7];
        const board = Array(8).fill(null);
        board[choose(slots)] = required;
        for (const n of [1,2,3]) {
          const item = n === 1 ? choose(['mirror', 'cloak']) : choose(pool);
          if (!board.includes(item)) board[choose(slots.filter(slot => !board[slot]))] = item;
        }
        candidate.board = board;
        if (boardError(board, candidate)) continue;
        candidate.spiritSlot = choose(slots);
        candidate.journey.bond = choose(board.filter(Boolean));
        const possible = boardCells(board).flatMap((cell, slot) => cell && !cell.charge ? [slot] : []);
        candidate.journey.union = { kind:'join', slot:choose(possible) };
        candidate.journey.field = { kind:choose(['ward', 'breath']), slot:choose([0,1,2,3,4,5]) };
        candidate.journey.mandate = { kind:choose(['ward','strike']), slot:choose([2,3,4,5,6,7]) };
      }
      tested++;
      const battle = runBattle(id, candidate);
      const executed = battle.events.find(row => row.type === 'cast' && row.side === 'you' && signatures[path].includes(row.item));
      if (battle.phase === 'win' && executed && battle.events.some(row => row.side === 'you' && row.lost > 0 && effective[path](row))) {
        winner = { turns:battle.turn, hp:battle.you.hp, used:ITEMS[executed.item].name,
          board:candidate.board.map(item => ITEMS[item]?.name ?? '—').join(' / '), mark:candidate.spiritSlot + 1 };
        break;
      }
    }
    console.log(label, id, JSON.stringify({ tested, winner }));
    assert.ok(winner, path + ' has no demonstrated formation for ' + id);
  }
}
