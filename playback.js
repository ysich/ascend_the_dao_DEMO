// The resolver still runs a whole beat. This score only presents its existing events.
export const CONTACT = .38;
export const otherSide = side => side === 'you' ? 'foe' : 'you';
export const clamp = value => Math.max(0, Math.min(1, value));
export const damage = event => event.lost ?? event.amount ?? 0;
export const heavyweight = event => event.defeated || event.amount >= 38 ||
  ['hammer', 'quake', 'skyBolt'].includes(event.effect);

const swarm = hit => ['bee', 'split'].includes(hit?.effect);
const healing = event => event.timing === 'heal' || event.metric === 'heal';
const wardResult = event => event.type === 'block' || event.type === 'shatter';

export function scoreBeat(events) {
  const contacts = [];
  const support = [];
  const assists = [];
  let wards = [];
  const append = contact => contacts.push({ wards: [], hits: [], ...contact });
  for (const event of events) {
    if (event.type === 'realm' && event.timing === 'strike' && !event.missed) {
      assists.push(event);
    } else if (wardResult(event)) {
      wards.push(event);
    } else if (event.type === 'hit') {
      const defender = otherSide(event.side);
      const absorbed = wards.filter(row => event.target === 'body' && row.side === defender);
      wards = wards.filter(row => !absorbed.includes(row));
      const assistIndex = assists.findIndex(row => row.side === event.side && row.power === event.effect);
      const assist = assistIndex < 0 ? undefined : assists.splice(assistIndex, 1)[0];
      if (damage(event) <= 0 && !absorbed.length) continue;
      const previous = contacts.at(-1);
      if (swarm(event) && swarm(previous?.hits[0]) && !absorbed.length && !previous.wards.length &&
          previous.hits[0].side === event.side && previous.hits[0].target === event.target) {
        previous.hits.push(event);
      } else {
        append({ hits: [event], wards: absorbed, assist });
      }
    } else if (event.type === 'crop' || event.type === 'pressure' || healing(event)) {
      append({ event });
    } else {
      if (event.type === 'phase' && wards.length) {
        append({ wards });
        wards = [];
      }
      support.push(event);
    }
  }
  if (wards.length) append({ wards });

  const spacing = Math.min(.205, .44 / Math.max(1, contacts.length - 1));
  const first = contacts.length > 1 ? .295 : CONTACT;
  const strikes = contacts.map((contact, index) => {
    const hit = contact.hits[0];
    const at = first + spacing * index;
    const lethal = contact.hits.some(row => row.defeated);
    const side = hit?.side ?? contact.event?.side ?? (contact.wards[0] && otherSide(contact.wards[0].side));
    const windup = hit?.effect === 'pet' ? .25 : hit?.from != null ? .16 : .215;
    return {
      ...contact, index, side, at, start: Math.max(.02, at - windup),
      lethal, heavy: lethal || contact.event?.type === 'crop' || (hit && damage(hit) > 0 && heavyweight(hit)),
      amount: contact.hits.reduce((sum, row) => sum + damage(row), 0),
    };
  });
  const cues = support.length ? [{ at: .12, kind: 'support', events: support }] : [];
  for (const strike of strikes) {
    if (strike.hits.length || strike.event?.type === 'crop') {
      cues.push({ at: strike.start + .055, kind: 'windup', strike });
    }
    cues.push({ at: strike.at, kind: 'contact', strike });
  }
  cues.sort((a, b) => a.at - b.at);
  return { strikes, support, cues };
}

export function contactPhase(strike, progress, reduced = false) {
  if (progress < strike.start) return 0;
  if (progress < strike.at) return reduced ? 0 : CONTACT * (progress - strike.start) / (strike.at - strike.start);
  if (reduced) return progress - strike.at < .2 ? .42 : 1;
  // Hold only this contact pose. The beat timer never waits for an individual strike.
  const hold = strike.heavy || strike.hits[0]?.effect === 'pet' ? .058 : 0;
  return Math.min(1, CONTACT + (1 - CONTACT) * Math.max(0, progress - strike.at - hold) / .24);
}

export function healthAt(score, side, before, after, progress) {
  if (progress >= 1) return { hp: after, trail: after };
  let hp = before;
  let trail = before;
  for (const strike of score.strikes) {
    if (progress < strike.at) break;
    const hit = strike.hits[0];
    const event = strike.event;
    if (hit?.target === 'body' && otherSide(hit.side) === side) {
      hp = Math.max(0, hp - strike.amount);
      const ease = clamp((progress - strike.at - .025) / .23);
      trail = Math.max(hp, trail - strike.amount * (1 - (1 - ease) ** 2));
    } else if (event?.side === side && healing(event)) {
      hp += event.amount;
      trail += event.amount;
    }
  }
  const last = score.strikes.at(-1)?.at ?? CONTACT;
  if (progress >= Math.max(last, .77) && hp !== after) return { hp: after, trail: Math.max(trail, after) };
  return { hp, trail };
}
