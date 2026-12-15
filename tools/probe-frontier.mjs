import assert from 'node:assert/strict';
import {
  IMPRINTS, ITEMS, PATHS, applyJourneyPreset, boardError, chooseRiftNode, enterRift, newFrontierTrial, runBattle,
} from '../logic.js';

let seed = 83193;
function pick(array) {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return array[(seed >>> 8) % array.length];
}

const core = { sword:['vine','tide'], swarm:['hive','drum'], stone:['stone','flag'], talisman:['paper','ink'], thunder:['coil','bolt'] };
const stages = { weave:'nascent', tideGate:'spirit', starsLord:'spirit', lastFerry:'void', finalSky:'void' };
const slots = Array.from({ length:8 }, (_, index) => index);
const attempts = Number(process.argv[2] ?? 6200);
assert.ok(Number.isInteger(attempts) && attempts > 0);

for (const path of Object.keys(PATHS)) {
  for (const [id, rank] of Object.entries(stages)) {
    const campaign = newFrontierTrial();
    applyJourneyPreset(campaign,path,true);
    campaign.journey.rank = rank;
    if (id === 'starsLord') {
      enterRift(campaign,'stars');
      for (const node of ['loot','rest','loot','boss']) chooseRiftNode(campaign,node);
    }
    const inventory = Object.keys(campaign.inventory).filter(item => !ITEMS[item].single && (path === 'swarm' || ITEMS[item].kind !== 'swarm'));
    let best = null;
    let legal = 0;
    let wins = 0;
    for (let i=0;i<attempts;i++) {
      const board = Array(8).fill(null);
      const items = new Set(i % 4 === 0 ? core[path].slice(0,1) : core[path]);
      while (items.size < 4) items.add(pick(inventory.filter(item => !items.has(item))));
      for (const item of items) {
        const free = slots.filter(slot => !board[slot] && (ITEMS[item].span !== 2 || !board[(slot+1)%8]));
        if (free.length) board[pick(free)] = item;
      }
      if (boardError(board,campaign)) continue;
      legal++;
      campaign.board = board;
      campaign.spiritSlot = pick(slots);
      const realm = campaign.journey;
      realm.bond = pick([...items]);
      realm.mode = pick(['breath','ward']);
      realm.echo = { slot:pick(slots), kind:pick(['guard','strike']) };
      if (rank !== 'nascent') realm.field = { slot:pick(slots.slice(0,6)), kind:pick(['breath','ward']) };
      if (rank === 'void') {
        const source = board.filter((item,index) => IMPRINTS[item] && index + (ITEMS[item].span ?? 1) < 8);
        realm.imprint = source.length ? { item:pick(source), slot:7 } : null;
      }
      const battle = runBattle(id,campaign);
      const coreCast = battle.events.some(event => event.type === 'cast' && event.side === 'you' && core[path].includes(event.item));
      if (battle.phase !== 'win' || !coreCast) continue;
      wins++;
      const imprint = battle.events.some(event => event.power === 'imprint' && event.amount);
      const field = battle.events.filter(event => event.power === 'field' && event.amount).length;
      const score = battle.you.hp + (imprint ? 110 : 0) + field * 3 - battle.turn;
      if (!best || score > best.score) best = { score, turn:battle.turn, hp:battle.you.hp, imprint, board,
        spiritSlot:campaign.spiritSlot, realm:structuredClone(realm) };
    }
    console.log(JSON.stringify({ path, arena:id, attempts, legal, wins, best }));
    assert.ok(best, path + ' must have a winning plan for ' + id);
  }
}
