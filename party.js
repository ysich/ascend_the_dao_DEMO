// Deterministic party encounters. A turn is one circuit beat, with a queue of individual moves.
export const PARTY_VERSION = 1;
export const COMPANIONS = {
  alu: { name:'阿芦', role:'舟盾', skin:'boat', hp:91, move:'撑篙护队', rhythm:'逢单息护队', tip:'替被点名的道友接下一击。护住队友便回赠主角一气。' },
  xu: { name:'许照水', role:'快剑', skin:'steel', hp:78, move:'听潮剑', rhythm:'每息出剑', tip:'追主角点名；吃雷印，能碎霜壳。' },
  lu: { name:'陆蒲', role:'洗露', skin:'herb', hp:72, move:'洗露回春', rhythm:'逢双息回春', tip:'找最需要救治的道友，洗去毒火并回血；间息投药砂。' },
  he: { name:'贺听雷', role:'追雷', skin:'storm', hp:76, move:'鸣钧雷', rhythm:'二息一雷', tip:'落雷留下雷印，下一道剑增伤；打进霜壳便替主角聚气。' },
  mo: { name:'墨映雪', role:'霜针', skin:'snow', hp:70, move:'横江霜', rhythm:'隔两息下霜', tip:'封住下一次攻招，留壳给飞剑或雷；会先灭火毒。' },
  wen: { name:'温照灯', role:'火毒', skin:'flame', hp:80, move:'引瘴点灯', rhythm:'先铺毒，再点灯', tip:'挑毒最多的敌人点火；主角先铺毒，灯可提前引燃。' },
};
export const PARTY_RIVALS = {
  reed: { name:'芦衣客', role:'切弱', skin:'raider', hp:47, move:'掠苇刀' },
  bell: { name:'药谷蟾童', role:'毒针', skin:'marsh', hp:49, move:'点绛针' },
  ward: { name:'抱钟卫', role:'分担', skin:'iron', hp:89, move:'铁钟护契' },
  medic: { name:'采露师', role:'回春', skin:'medic', hp:53, move:'回露咒' },
  forge: { name:'镇窑师', role:'重槌', skin:'iron', hp:112, move:'裂岸槌' },
  spark: { name:'引电徒', role:'导雷', skin:'spark', hp:67, move:'引电签' },
  veil: { name:'吹灯客', role:'毒火', skin:'veil', hp:89, move:'青焰' },
  needle: { name:'穿芦人', role:'夺隙', skin:'needle', hp:78, move:'追命针' },
  master: { name:'照影使', role:'换相', skin:'boss', hp:143, move:'照影斩' },
  mirror: { name:'执镜卫', role:'回护', skin:'iron', hp:75, move:'叠镜' },
  anchor: { name:'守灯人', role:'助阵', skin:'flame', hp:59, move:'灯潮' },
};
export const PARTY_ARENAS = {
  ferry: { name:'雁回初渡', units:['reed','bell'], note:'芦衣客专找伤重的人。点名蟾童，少挨一轮毒。', hint:'回露埠的采露师会回血。可请许照水，试试雷印接剑后先打法师。', scene:'ferry' },
  bank: { name:'回露埠', units:['ward','medic'], note:'采露师隔息抬血。抱钟卫会分担，雷和毒可以穿过拦截。', hint:'若总打不掉回春，先点采露师；若你总先倒，换个护队的道友。', scene:'ferry' },
  kiln: { name:'余烬窑', units:['forge','spark','ward'], note:'引电徒先定危者；镇窑师第三息抡槌。引电徒倒下，槌会弱一截。', hint:'雷徒和重槌分开处理。霜能截槌，舟盾能替濒危队友接下。', scene:'trial' },
  marsh: { name:'洗雾汀', units:['veil','needle','medic'], note:'吹灯客先下毒再点火。采露师补血，穿芦人优先收走伤者。', hint:'试陆蒲双息洗毒，或让霜针在灯亮前截招。', scene:'valley' },
  gate: { name:'照影关', units:['master','mirror','anchor'], note:'照影使半血换相，优先重斩主角。灯火与护镜在场时会为他添力。', hint:'正面换相扛不住，就先剪掉守灯人，再留霜或护队接重斩。', scene:'trial' },
  reeds: { name:'寒潮回阵', units:['needle','anchor','spark'], note:'引电徒在时，来雷转为敌盾，还会反震出招的人。寒潮滋长火毒。', hint:'先用毒火绕开反雷，或用别的手段点杀引电徒，再上雷剑。', scene:'ferry' },
};
export const PARTY_MODES = {
  still: { name:'常阵', text:'按各阵原有招式交手。' },
  dusk: { name:'暮潮', text:'第三息起，每三息潮水会卷走双方血最少的人 9 血，护体能挡。' },
  bells: { name:'双鸣', text:'敌方第一排每逢第四息抢先出手。' },
  reserve: { name:'新客', text:'初次赢得照影关的道友休席。换人再看同一阵。' },
};
export const PARTY_KITS = {
  sword: { name:'雷印接剑', board:['thunder','twig','mirror','vine'] },
  winter: { name:'凝霜截招', board:['mirror','frost','vine',null] },
  fire: { name:'青瘴点火', board:['venom','ember','mirror',null] },
  tide: { name:'照镜渡水', board:['mirror','twig',null,'vine'] },
};
export const PARTY_RELICS = {
  twig:['剑',1,'sword',20], vine:['藤',2,'sword',30], tide:['潮',2,'sword',31], moon:['月',2,'sword',32],
  thunder:['雷',1,'thunder',23], pin:['簪',1,'thunder',18], bolt:['锥',2,'thunder',31], flag:['旗',3,'thunder',38],
  frost:['霜',1,'frost',8], venom:['瘴',1,'poison',4], thorn:['钗',1,'poison',12],
  ember:['焰',2,'ember',17], fuse:['绛',2,'ember',24], incense:['香',1,'poison',4],
  mirror:['镜',1,'guard',18], cloak:['蓑',1,'guard',21], brace:['盾',1,'guard',24],
  jade:['圭',1,'guard',17], stone:['傀',2,'guard',34], cleanse:['露',1,'heal',16],
  lamp:['盏',1,'qi',3], coil:['螺',1,'qi',3], paper:['符',1,'sigil',23], ink:['砚',1,'sigil',20],
  hive:['蜂',2,'bee',22], drum:['鼓',1,'bee',14], bell:['铃',1,'guard',15], seal:['封',1,'frost',5],
};
const keys = Object.keys;
const has = (record, key) => Object.hasOwn(record, key);
const between = (n, a, b) => Math.max(a, Math.min(b, n));
const unique = entries => [...new Set(entries)];
const china = ['一','二','三','四','五','六','七','八','九','十','十一','十二'];
const blankPlan = () => ({ arena:'ferry', mode:'still', mates:['alu','xu'], focus:'bell', kit:'tide', board:null });
const oldEnough = current => current.board.length >= 4 &&
  Boolean(current.choice.essence || current.foundation || current.conclusion || current.journey);
export const partyAvailable = oldEnough;

export function partyRoutes(record, trial = false) {
  if (trial) return keys(PARTY_ARENAS);
  const won = record.wins;
  return ['ferry', ...(won.ferry ? ['bank'] : []), ...(won.bank ? ['kiln','marsh'] : []),
    ...(won.kiln || won.marsh ? ['gate'] : []), ...(won.gate ? ['reeds'] : [])];
}

export function partyRoster(record, trial = false, mode = 'still') {
  const available = trial ? keys(COMPANIONS) : ['alu', ...(record.wins.ferry ? ['xu','lu'] : []),
    ...(record.wins.bank ? ['he'] : []), ...(record.wins.kiln ? ['mo'] : []), ...(record.wins.marsh ? ['wen'] : [])];
  const rested = record.gateMates.length ? record.gateMates : ['alu','xu'];
  return mode === 'reserve' ? available.filter(id => !rested.includes(id)) : available;
}

export function restoreParty(current) {
  if (!partyAvailable(current)) return null;
  const old = current.party;
  const wins = Object.fromEntries(keys(PARTY_ARENAS).filter(id => old?.wins?.[id] === true).map(id => [id,true]));
  const clears = Object.fromEntries(keys(PARTY_ARENAS).map(id => [id, keys(PARTY_MODES).filter(mode => Array.isArray(old?.clears?.[id]) && old.clears[id].includes(mode))]));
  const gateMates = Array.isArray(old?.gateMates) ? unique(old.gateMates.filter(id => has(COMPANIONS,id))).slice(0,2) : [];
  const fork = ['kiln','marsh'].includes(old?.fork) && wins[old.fork] ? old.fork : wins.kiln ? 'kiln' : wins.marsh ? 'marsh' : null;
  const bond = Array.isArray(old?.bond) ? unique(old.bond.filter(id => has(COMPANIONS,id))) : [];
  const record = { wins, clears, gateMates, bond, fork, wishes:Array.isArray(old?.wishes) ? unique(old.wishes.filter(id=>has(COMPANIONS,id))) : [], plan:blankPlan(), active:null };
  if (old?.guidance === false) record.guidance = false;
  record.plan = tidyPartyPlan(old?.plan, record, current);
  for (const key of ['active','last']) {
    const saved = old?.[key];
    if (saved?.version !== PARTY_VERSION || !Number.isInteger(saved.cursor) || saved.cursor < 0 || saved.cursor > 100) continue;
    const plan = tidyPartyPlan(saved.plan, record, current);
    record[key] = { version:PARTY_VERSION, plan, snapshot:partySnapshot(saved.snapshot,plan,current), cursor:saved.cursor };
  }
  current.party = record;
  return record;
}

export const newPartyTrial = () => ({
  record:{ wins:{}, clears:{}, gateMates:[], bond:[], wishes:[], fork:null },
  plan:{ ...blankPlan(), arena:'kiln', focus:'spark', kit:'tide' },
});

const FIRST_PARTY_PLANS = {
  ferry: { kit:'sword', focus:'bell', mates:['alu'], cue:'点名蟾童先止毒，阿芦会替你挡刀。' },
  bank: { kit:'sword', focus:'medic', mates:['xu'], cue:'带许照水先打采露师，让她来不及替人回血。' },
  kiln: { kit:'sword', focus:'spark', mates:['xu','he'], cue:'点名引电徒，贺听雷与许照水接力，先拆重槌的帮手。' },
  marsh: { kit:'sword', focus:'needle', mates:['alu','lu'], cue:'先打穿芦人，阿芦护队，陆蒲洗去毒火。' },
};

export function firstPartyPlan(arena, record, current) {
  const setup = FIRST_PARTY_PLANS[arena];
  if (!setup || !partyRoutes(record).includes(arena)) return null;
  const { cue, ...plan } = setup;
  return { cue, plan:tidyPartyPlan({ ...plan, arena }, record, current) };
}
export const partyEnemies = plan => plan.custom ?? PARTY_ARENAS[plan.arena].units;
export const partySize = (record, plan, trial) => trial ? partyEnemies(plan).length : record.wins.bank && !['ferry','bank'].includes(plan.arena) ? 3 : 2;

export function tidyPartyPlan(input, record, current = null, trial = false) {
  const plan = { ...blankPlan(), ...(input ?? {}) };
  const routes = partyRoutes(record,trial);
  if (!routes.includes(plan.arena)) plan.arena = routes[0];
  if (!has(PARTY_MODES,plan.mode) || !(record.wins.gate || trial) || ['ferry','bank'].includes(plan.arena)) plan.mode = 'still';
  const roster = partyRoster(record, trial, plan.mode);
  const requested = Array.isArray(plan.mates) ? plan.mates.filter(id => roster.includes(id)) : [];
  plan.mates = unique([...requested, ...roster]).slice(0,2);
  const custom = trial && Array.isArray(plan.custom) ? unique(plan.custom.filter(id=>has(PARTY_RIVALS,id))).slice(0,3) : [];
  plan.custom = custom.length >= 2 ? custom : null;
  const units = partyEnemies(plan);
  if (!units.includes(plan.focus)) plan.focus = units[0];
  if (!has(PARTY_KITS,plan.kit) && plan.kit !== 'own') plan.kit = 'tide';
  const available = id => id === null || has(PARTY_RELICS,id) && (trial || current?.inventory[id] > 0);
  if (Array.isArray(plan.board) && plan.board.length === (trial ? 4 : current?.board.length)) {
    const equipped = {};
    plan.board = plan.board.map(id=>{
      if (!id || !available(id)) return null;
      const copies = equipped[id] = (equipped[id] ?? 0)+1;
      return trial || copies <= current.inventory[id] ? id : null;
    });
  } else plan.board = null;
  return { arena:plan.arena, mode:plan.mode, mates:plan.mates, focus:plan.focus, kit:plan.kit, board:plan.board, custom:plan.custom };
}

export function partyBoard(plan, current) {
  if (plan.kit !== 'own') return PARTY_KITS[plan.kit].board;
  return plan.board ?? current?.board ?? PARTY_KITS.sword.board;
}

export function partySnapshot(snapshot, plan, current) {
  const source = snapshot?.board;
  const board = Array.isArray(source) && [4,6,8].includes(source.length) && source.every(id=>id === null || has(PARTY_RELICS,id)) ?
    source : partyBoard(plan,current);
  return {
    board:board.map(id => has(PARTY_RELICS,id) ? id : null),
    extraQi: snapshot ? Number(snapshot.extraQi === 1) : Number(Number.isInteger(current?.spiritSlot)),
    edge: snapshot ? (has(PARTY_RELICS,snapshot.edge) && board.includes(snapshot.edge) ? snapshot.edge : null) :
      board.find(id => current?.growth?.gear?.[id]?.rank >= 1) ?? null,
  };
}

const hero = { name:'你', role:'周天', skin:'hero', hp:108 };
const living = units => units.filter(unit => unit.hp > 0);
const weakest = units => living(units).sort((a,b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
const healthiest = units => living(units).sort((a,b) => b.hp / b.maxHp - a.hp / a.maxHp)[0];
const wounded = units => living(units).sort((a,b) => (b.maxHp-b.hp) - (a.maxHp-a.hp))[0];
const body = (id, entry, team) => ({
  id, ...entry, team, maxHp:entry.hp, ward:0, wardUntil:0, intercept:0, poison:0, poisonUntil:0, burn:0,
  frozen:false, frostGuard:0, shell:0, mark:0,
});

export function startParty(plan, count, snapshot) {
  const enemy = partyEnemies(plan);
  return {
    plan, snapshot, turn:1, cursor:0, phase:'playing', events:[], queue:[], qi:2+snapshot.extraQi, slot:-1,
    units:[body('hero',hero,'ally'), ...plan.mates.slice(0,count-1).map(id => body(id,COMPANIONS[id],'ally')),
      ...enemy.map(id => body(id,PARTY_RIVALS[id],'foe'))],
  };
}

const move = (actor, target, type, name, amount = 0, extra = {}) => ({
  actor:actor.id, target:target.id, type, name, amount, ...extra,
});
const lightMoves = { alu:'回篙',lu:'投药砂',he:'拨雷尺',mo:'拂雪剑', bell:'横竹刀',ward:'推钟',medic:'掷露砂',
  forge:'炉钳',master:'掠影',mirror:'擦镜刃' };
const charge = { reed:15, bell:11, ward:15, medic:11, forge:15, spark:17, veil:13, needle:21, master:20, mirror:18, anchor:13 };
const frame = fight => ({
  allies:fight.units.filter(unit=>unit.team === 'ally'),
  foes:fight.units.filter(unit=>unit.team === 'foe'),
});

function intent(fight, actor) {
  const { allies, foes } = frame(fight);
  const turn = fight.turn;
  const heroNow = allies[0];
  const friend = actor.team === 'ally' ? allies : foes;
  const hostile = actor.team === 'ally' ? foes : allies;
  const soft = weakest(hostile);
  if (!soft) return null;
  const focus = actor.team === 'ally' ? hostile.find(unit=>unit.id === fight.plan.focus && unit.hp > 0) ?? soft : soft;
  const fore = healthiest(hostile);
  const hurt = wounded(friend);
  const action = (target, type, name, amount, extra) => move(actor,target,type,name,amount,extra);
  const cut = (target = focus, amount = 15) => action(target,'sword',lightMoves[actor.id] ?? actor.move,amount);
  switch (actor.id) {
    case 'hero': {
      const slot = (turn - 1) % fight.snapshot.board.length;
      const id = fight.snapshot.board[slot];
      if (!id || fight.qi < PARTY_RELICS[id][1]) return action(actor,'qi',id ? '灵气不足 · 调息' : '吐纳',1,{slot});
      const [, cost, type, power] = PARTY_RELICS[id];
      const target = ['guard','qi'].includes(type) ? actor : type === 'heal' ? hurt : focus;
      return action(target,type,'周天 · ' + PARTY_RELICS[id][0],power + (fight.snapshot.edge === id ? 3 : 0),{slot,cost});
    }
    case 'alu': return turn % 2 === 1 ? action(actor,'guard',actor.move,27,{cover:true}) : cut(focus,12);
    case 'xu': return cut(focus,turn % 3 === 0 ? 27 : 18);
    case 'lu': {
      const poisoned = living(friend).find(unit=>unit.burn) ?? living(friend).find(unit=>unit.poison);
      return turn % 2 === 0 && (poisoned || hurt.hp < hurt.maxHp) ? action(poisoned ?? hurt,'heal',actor.move,27) : action(focus,'sigil','投药砂',12);
    }
    case 'he': return turn % 2 === 0 ? action(focus,'thunder',actor.move,31) : cut(focus,12);
    case 'mo': {
      const target = turn % 3 === 2 ? living(hostile).find(unit=>['forge','master','veil','medic'].includes(unit.id) && unit.frostGuard < turn) ?? focus : focus;
      return turn % 3 === 2 ? action(target,'frost',actor.move,10) : cut(focus,13);
    }
    case 'wen': {
      const target = living(hostile).sort((a,b)=>b.poison-a.poison)[0];
      return target.poison >= 2 ? action(target,'ember',actor.move,20) : action(focus,'poison','铺瘴',10);
    }
    case 'reed': return cut(soft,charge.reed + (turn >= 3 ? 3 : 0));
    case 'bell': return turn % 2 === 0 ? action(soft,'poison',actor.move,charge.bell) : cut(fore,10);
    case 'ward': return turn % 2 === 1 && living(friend).length > 1 ?
      action(actor,'guard',actor.move,19,{cover:true}) : cut(fore,charge.ward);
    case 'medic': return turn % 2 === 0 && (hurt.hp < hurt.maxHp || hurt.poison || hurt.burn) ?
      action(hurt,'heal',actor.move,21) : cut(soft,charge.medic);
    case 'forge': {
      const powered = friend.some(unit => unit.id === 'spark' && unit.hp > 0);
      return turn % 3 === 0 ? action(soft,'hammer',powered ? actor.move : '断电重槌',powered ? 51 : 28) : cut(fore,charge.forge);
    }
    case 'spark': return action(turn % 2 === 0 ? soft : fore,'thunder',actor.move,charge.spark);
    case 'veil': {
      const poisoned = living(hostile).find(unit=>unit.poison >= 2);
      return turn % 2 === 0 && poisoned ? action(poisoned,'ember',actor.move,24) : action(soft,'poison','落雾',charge.veil);
    }
    case 'needle': return cut(soft,charge.needle + (soft.hp * 2 < soft.maxHp ? 10 : 0));
    case 'master': {
      const linked = friend.some(unit=>unit.id === 'anchor' && unit.hp > 0);
      if (actor.hp * 2 <= actor.maxHp) return action(turn % 2 === 0 && heroNow.hp > 0 ? heroNow : fore,'hammer','换相 · 断舟',linked ? 43 : 28);
      return turn % 3 === 0 ? action(soft,'thunder','照水雷',linked ? 34 : 23) : cut(fore,charge.master);
    }
    case 'mirror': return turn % 3 !== 0 && living(friend).length > 1 ?
      action(actor,'guard',actor.move,16,{cover:true}) : cut(soft,charge.mirror);
    case 'anchor': return action(soft,turn % 2 === 0 ? 'ember' : 'poison',actor.move,charge.anchor);
    default: return null;
  }
}

export function partyIntents(fight) {
  return fight.units.filter(unit=>unit.team === 'foe' && unit.hp > 0).map(unit=>{
    const next = intent(fight,unit);
    return { ...next, frozen:Boolean(unit.frozen) && !['guard','heal'].includes(next?.type) };
  });
}

function harm(fight, event, actor, victim, type, amount, redirect = true) {
  const turn = fight.turn;
  const guards = fight.units.filter(unit => unit.team === victim.team && unit.hp > 0 && unit.id !== victim.id && unit.intercept >= turn);
  if (redirect && ['sword','hammer','bee','sigil'].includes(type) && guards.length) {
    const guard = guards[0];
    guard.intercept = 0;
    event.notes.push(guard.name + '护住' + victim.name);
    event.cover = victim.id;
    victim = guard;
    amount = Math.max(0, amount - 6);
    if (guard.id === 'alu' && fight.units[0].hp) fight.qi = Math.min(4,fight.qi + 1);
  }
  if (type === 'sword' && victim.mark >= turn) {
    victim.mark = 0;
    amount += 12;
    event.notes.push('剑追雷印');
    event.markedBy = victim.markedBy;
  }
  if (['sword','thunder','ember'].includes(type) && victim.shell >= turn) {
    victim.shell = 0;
    if (type === 'sword') amount += 12;
    if (type === 'thunder' && actor.team === 'ally') fight.qi = Math.min(4,fight.qi+1);
    event.notes.push(type === 'ember' ? '火融霜壳' : type === 'thunder' ? '雷破霜壳' : '碎霜追击');
  }
  if (fight.plan.arena === 'reeds' && !fight.plan.custom && type === 'thunder' && actor.team === 'ally' &&
      fight.units.some(unit=>unit.id === 'spark' && unit.hp > 0)) {
    victim.ward = Math.max(victim.ward,20);
    victim.wardUntil = turn+1;
    event.notes.push('引电徒 · 凝盾反雷');
    harm(fight,event,victim,actor,'recoil',20,false);
    amount = Math.ceil(amount/2);
  }
  const blocked = Math.min(victim.ward, amount);
  victim.ward -= blocked;
  const lost = Math.min(victim.hp, amount - blocked);
  victim.hp -= lost;
  event.impacts.push({ target:victim.id, lost, blocked, fell:!victim.hp });
  if (!victim.hp) event.notes.push(victim.name + '倒地');
  if (!lost || !victim.hp) return;
  if (type === 'thunder') { victim.mark = turn + 2; victim.markedBy = actor.id; }
  if (type === 'poison') {
    victim.poison = Math.min(4,victim.poison+2);
    victim.poisonUntil = turn+4;
  }
  if (type === 'ember' && victim.poison >= 2) {
    victim.poison -= 2;
    victim.burn = turn+3;
    event.notes.push('引燃火毒');
  }
  if (type === 'frost') {
    if (victim.burn) { victim.burn = 0; event.notes.push('凝霜熄火'); }
    else if (victim.frostGuard < turn) {
      victim.frozen = actor.id;
      victim.frostGuard = turn+3;
      victim.shell = turn+2;
      event.notes.push(victim.name + '中霜');
    }
  }
}

function execute(fight, action, actor, target) {
  const event = { ...action, turn:fight.turn, impacts:[], notes:[] };
  const { type, amount, slot, cost } = action;
  if (slot != null) fight.slot = slot;
  if (cost) fight.qi -= cost;
  if (actor.frozen && !['guard','heal','qi'].includes(type)) {
    event.frozeBy = actor.frozen;
    actor.frozen = false;
    event.type = 'frostStop';
    event.target = actor.id;
    event.name = '霜封 · ' + action.name;
    event.notes.push(actor.name + '未能出手');
  } else if (type === 'qi') {
    const added = Math.min(4-fight.qi, amount);
    fight.qi += added;
    event.notes.push('回' + added + '气');
  } else if (type === 'guard') {
    actor.ward = Math.max(actor.ward,amount);
    actor.wardUntil = fight.turn+1;
    if (action.cover) actor.intercept = fight.turn+1;
    event.notes.push(action.cover ? '替队友接一击' : '护体 ' + amount);
  } else if (type === 'heal') {
    const healed = Math.min(amount,target.maxHp-target.hp);
    if (target.poison || target.burn) event.notes.push('洗去毒火');
    target.poison = target.burn = 0;
    target.hp += healed;
    event.impacts.push({ target:target.id, healed });
  } else {
    harm(fight,event,actor,target,type,amount);
  }
  return event;
}

function expire(fight) {
  for (const unit of fight.units) {
    if (unit.wardUntil < fight.turn) unit.ward = 0;
    if (unit.poisonUntil < fight.turn) unit.poison = 0;
    if (unit.burn < fight.turn) unit.burn = 0;
    if (unit.frostGuard < fight.turn) unit.frozen = false;
  }
}

function order(fight) {
  const { allies, foes } = frame(fight);
  const rush = fight.plan.mode === 'bells' && fight.turn % 4 === 0 ? living(foes)[0] : null;
  const seats = allies.flatMap((unit,index)=>[unit.id,foes[index]?.id]).filter(Boolean);
  return rush ? [rush.id,...seats.filter(id=>id !== rush.id)] : seats;
}

function passTime(fight) {
  const tides = fight.plan.mode === 'dusk' && fight.turn % 3 === 0 ?
    new Set(Object.values(frame(fight)).map(units=>weakest(units)?.id)) : new Set();
  const event = { name:tides.size ? '暮潮 · 卷岸' : '毒火发作', type:'pulse', turn:fight.turn, impacts:[], notes:[] };
  for (const unit of living(fight.units)) {
    const cold = fight.plan.arena === 'reeds' && !fight.plan.custom && unit.team === 'foe';
    const poison = unit.poison * (cold ? 4 : 2);
    const burn = unit.burn && unit.burn < fight.turn+3 ? (cold ? 16 : 8) : 0;
    if (poison || burn || tides.has(unit.id)) {
      harm(fight,event,unit,unit,'pulse',poison+burn+(tides.has(unit.id) ? 9 : 0),false);
    }
  }
  return event.impacts.length ? event : null;
}

function judge(fight, limit = false) {
  const { allies, foes } = frame(fight);
  if (!living(foes).length && living(allies).length) fight.phase = 'win';
  else if (limit || !living(allies).length) fight.phase = 'loss';
}

export function stepParty(fight) {
  while (fight.phase === 'playing') {
    if (!fight.queue.length) {
      expire(fight);
      if (fight.turn % 3 === 0 && fight.units[0].hp) fight.qi = Math.min(4,fight.qi+1);
      fight.queue = [...order(fight), 'pulse'];
    }
    const id = fight.queue.shift();
    let event;
    if (id === 'pulse') {
      event = passTime(fight);
      judge(fight, fight.turn >= 12);
      if (fight.phase === 'playing') fight.turn++;
      else if (!event) event = { type:'limit', name:'十二息终 · 收阵', turn:fight.turn, impacts:[], notes:['敌阵尚未散去'] };
    } else {
      const actor = fight.units.find(unit=>unit.id === id);
      if (actor.hp <= 0) continue;
      const action = intent(fight,actor);
      if (!action) continue;
      event = execute(fight,action,actor,fight.units.find(unit=>unit.id === action.target));
      judge(fight);
    }
    if (event) {
      fight.cursor++;
      fight.events.push(event);
      return event;
    }
  }
  return null;
}

export function replayParty(fight, cursor = 0) {
  const replay = startParty(fight.plan,partyCount(fight),fight.snapshot);
  while (replay.phase === 'playing' && replay.cursor < cursor) stepParty(replay);
  return replay;
}

export const partyCount = fight => fight.units.filter(unit=>unit.team === 'ally').length;

export function partyEventText(event, fight) {
  const name = id => fight.units.find(unit=>unit.id === id)?.name;
  const lead = event.actor ? name(event.actor) + ' · ' + event.name : event.name;
  const effects = event.impacts.map(hit=>name(hit.target) +
    (hit.healed != null ? ' +' + hit.healed : (hit.blocked ? ' 挡' + hit.blocked : '') + (hit.lost ? ' −' + hit.lost : '')));
  return [lead,...effects,...event.notes].join(' · ');
}

export function partyRecap(fight) {
  const falls = fight.events.filter(event=>event.impacts.some(hit=>hit.fell));
  const lead = falls[0];
  const big = fight.events.findLast(event=>event.type === 'frostStop' || event.cover || event.notes.some(note=>['引燃火毒','剑追雷印','洗去毒火'].includes(note)));
  const rows = unique([lead,big,falls.at(-1)].filter(Boolean)).sort((a,b)=>fight.events.indexOf(a)-fight.events.indexOf(b));
  return rows.map(event=>'第' + china[event.turn-1] + '息 · ' + partyEventText(event,fight));
}

const rewards = {
  ferry:['brace','阿芦撑住舟头，把回澜盾推给你。'],
  bank:['thunder','采露师留下一张引雷符；贺听雷在埠口等你。'],
  kiln:['frost','墨映雪赠凝霜针，愿随你赴照影关。'],
  marsh:['ember','温照灯赠卷焰灯，愿随你赴照影关。'],
  gate:['pin','照影关印中藏一枚鸣钧簪。暮潮、双鸣与新客阵已开。'],
  reeds:['cloak','寒潮退后，众人找回一件听雨蓑。'],
};

export function claimPartyWin(record, fight) {
  if (fight.phase !== 'win') return null;
  const { arena, mode } = fight.plan;
  const first = !record.wins[arena];
  record.wins[arena] = true;
  const variants = record.clears[arena] ??= [];
  const variant = !variants.includes(mode);
  if (variant) variants.push(mode);
  if (!record.fork && ['kiln','marsh'].includes(arena)) record.fork = arena;
  if (arena === 'gate' && first) record.gateMates = fight.units.slice(1,partyCount(fight)).map(unit=>unit.id);
  const newBonds = fight.units.slice(1,partyCount(fight)).filter(unit=>!record.bond.includes(unit.id));
  record.bond.push(...newBonds.map(unit=>unit.id));
  return { relic:first ? rewards[arena][0] : null, favor:(first ? 1 : 0)+newBonds.length,
    text:first ? rewards[arena][1] : newBonds.length ? newBonds.map(unit=>unit.name).join('、') + '已记入舟契，添宗门贡献。' :
      variant && mode !== 'still' ? '新阵法已记入战簿。' : '' };
}

export const PARTY_WISHES = {
  alu:['护下一击','阿芦把篙横在舟头。「潮来多急，也要一起回来。」'],
  xu:['飞剑追上雷印','许照水收剑听潮。「这回，剑比我先听懂了。」'],
  lu:['亲手洗去毒火','陆蒲把洗净的盏递还。「药和人，少一样都难渡。」'],
  he:['雷印引来飞剑','贺听雷听见剑鸣，第一次把手从雷鼓上放开。'],
  mo:['霜针封住攻招','墨映雪指向静住的江面。「这一息，借给你们。」'],
  wen:['点燃两层毒','温照灯掩了灯芯，舟上却亮起六个倒影。'],
};

export function recordPartyWishes(record,fight) {
  const events = fight.events;
  const earned = {
    alu:events.some(row=>row.cover && row.impacts.some(hit=>hit.target === 'alu')),
    xu:events.some(row=>row.actor === 'xu' && row.notes.includes('剑追雷印')),
    lu:events.some(row=>row.actor === 'lu' && row.notes.includes('洗去毒火')),
    he:events.some(row=>row.markedBy === 'he'),
    mo:events.some(row=>row.frozeBy === 'mo'),
    wen:events.some(row=>row.actor === 'wen' && row.notes.includes('引燃火毒')),
  };
  const fresh = keys(earned).filter(id=>earned[id] && !record.wishes.includes(id));
  record.wishes.push(...fresh);
  return fresh;
}
