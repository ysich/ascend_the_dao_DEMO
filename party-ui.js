import {
  COMPANIONS, PARTY_ARENAS, PARTY_KITS, PARTY_MODES, PARTY_RELICS, PARTY_RIVALS, PARTY_VERSION, PARTY_WISHES,
  claimPartyWin, firstPartyPlan, newPartyTrial, partyBoard, partyCount, partyEnemies, partyEventText, partyIntents,
  partyRecap, partyRoster, partyRoutes, partySize, partySnapshot, recordPartyWishes, replayParty,
  startParty, stepParty, tidyPartyPlan,
} from './party.js?v=tide-1';
import { paintPartyActor, paintPartyContact } from './art.js?v=chronicle-1';

const openingText = '阿芦把篙横过船头。「药谷这一路，两个人能替彼此看住背后。」';
const rhythms = Object.entries(COMPANIONS);
const seats = ['前席','后席'];
const soundEffect = { thunder:'lightning', poison:'thorn', pulse:'poisonTick' };
const viewOf = fight => fight.units.map(unit=>({ ...unit }));
const special = event => event.impacts.some(hit=>hit.fell) || ['hammer','heal','frostStop','pulse'].includes(event.type);
const pick = (_control,id,text,current,disabled = false) => '<option value="' + id + '"' +
  (current === id ? ' selected' : '') + (disabled ? ' disabled' : '') + '>' + text + '</option>';

export function createPartyUI({ stage, side, dock, button, sound, announce, persist, reward, leave, finished }) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let record, current, trial, lesson, draft, fight, before, event, rewardText, wishes, contact, speed, paused, replaying, replayFrom;
  let phase = 'prep';
  let formerTime = 0;
  let elapsed = 0;
  let openDetails = [];
  let lastChanged;

  const free = () => trial && !lesson;
  const tutor = (arena = draft.arena) => !free() && record.guidance !== false && firstPartyPlan(arena,record,current);
  const preview = () => startParty(draft,partySize(record,draft,free()),partySnapshot(null,draft,current));
  const group = name => fight.units.filter(unit=>unit.team === name);
  const scenario = () => PARTY_ARENAS[draft.arena];
  const write = () => { if (!trial) persist(); };
  const who = id => fight.units.find(unit=>unit.id === id)?.name ?? '';
  const main = (action,label,options) => button('party-' + action,label,options);
  const planUpdate = next => {
    draft = tidyPartyPlan(next,record,current,free());
    record.plan = draft;
    write();
    render();
  };
  const deep = { board:'周天细调', custom:'自选敌阵', lore:'战簿与心愿', targets:'同队换点名 · 查看回露对照' };
  const detail = (id,body) => '<details class="party-detail" data-party-details="' + id + '"' +
    (openDetails.includes(id) ? ' open' : '') + '><summary>' + deep[id] + '</summary>' + body + '</details>';

  function enter(campaign, data, url = null, learn = false) {
    current = campaign;
    trial = !data;
    lesson = trial && learn;
    const independent = trial ? newPartyTrial() : null;
    record = data ?? independent.record;
    const shared = url?.get('formation')?.split('.');
    const selected = free() && [7,8].includes(shared?.length) ? {
      ...independent.plan, arena:shared[0], kit:shared[1], mode:shared[2], focus:shared[3],
      mates:shared[4].split('-'), custom:shared[5] === 'pool' ? shared[6].split('-') : null, board:shared[7]?.split('-').map(id=>id === '0' ? null : id),
    } : free() ? independent.plan : record.plan;
    draft = tidyPartyPlan(selected,record,current,free());
    const untouched = !record.active && !record.last && !record.wins.ferry && draft.arena === 'ferry' &&
      draft.mode === 'still' && draft.kit === 'tide' && draft.focus === 'bell' && draft.mates[0] === 'alu';
    if (lesson || untouched && tutor()) draft = tutor().plan;
    if (!record.active) record.plan = draft;
    phase = 'prep';
    paused = false;
    speed = 1;
    event = null;
    formerTime = 0;
    openDetails = [];
    rewardText = '';
    wishes = [];
    replaying = false;
    replayFrom = null;
    if (!trial && record.active) {
      const active = record.active;
      draft = active.plan;
      fight = startParty(draft,partySize(record,draft,false),active.snapshot);
      fight = replayParty(fight,active.cursor);
      phase = 'playing';
      paused = true;
      if (fight.phase !== 'playing') settle();
    }
    render();
  }

  function stageMarkup() {
    const selected = phase === 'prep';
    const state = selected ? preview() : fight;
    const count = partyCount(state);
    const slot = (unit, index) => {
      const canPick = selected && unit.team === 'foe';
      const tag = canPick ? 'button' : 'div';
      return '<' + tag + (canPick ? ' type="button" data-action="party-focus" data-id="' + unit.id + '"' : '') +
        ' class="party-unit" data-team="' + unit.team + '" data-unit="' + unit.id + '" data-seat="' + index + '"' +
        (canPick ? ' aria-pressed="' + (draft.focus === unit.id) + '" aria-label="点名 ' + unit.name + '"' : '') +
        '><span class="party-figure"><canvas width="336" height="190" aria-hidden="true"></canvas></span>' +
        '<span class="party-unit-info"><span class="party-name"><b>' + unit.name + '</b><small>' + unit.role + '</small></span>' +
        '<span class="party-gauge" aria-hidden="true"><i></i></span><span class="party-hp"></span><span class="party-status"></span></span></' + tag + '>';
    };
    const enemies = state.units.slice(count);
    stage.innerHTML = '<div class="party-stage" data-party-phase="' + phase + '">' +
      '<header><div><span class="section-type">' + (lesson ? '结伴入门 · 不写入年谱' : trial ? '自由试阵 · 不写入年谱' : '雁回渡 · 同舟契') +
      '</span><h1>' + (draft.custom ? '自选敌阵' : scenario().name) + '</h1></div><span class="party-clock">' + count + ' 对 ' + count + '</span></header>' +
      '<div class="party-field" data-count="' + count + '"><div class="party-team-title">同舟</div><div class="party-team-title foe">敌阵</div>' +
      state.units.slice(0,count).map((unit,index)=>slot(unit,index)+slot(enemies[index],index)).join('') +
      '<canvas class="party-fx" aria-hidden="true"></canvas></div><div class="party-line"></div></div>';
  }

  function recapHint() {
    if (draft.custom) return '回看第一位倒地的人。改点名或换一席，再用同一敌阵验证。';
    if (fight.phase === 'loss' && draft.arena === 'bank') {
      if (draft.focus !== 'medic') return '先点采露师。让她少出一次回露，比先拆抱钟卫更容易减员。';
      if (!draft.mates.slice(0,partyCount(fight)-1).includes('xu')) return '护盾能保人，抢不过回春。换许照水上席，每息追击采露师。';
      return '试雷印接剑。第一息留雷印，第二息用剑追上，抢在回露前击倒采露师。';
    }
    return scenario().hint;
  }

  function drawPanel() {
    if (phase === 'playing') {
      side.innerHTML = '<div class="section-type">结伴斗法</div><h2>' + (replaying ? '原阵回放' : '水上交锋') +
        '</h2><div class="party-buttons" aria-label="播放控制">' + main('pause',paused ? '继续' : '暂停',{kind:'primary',pressed:paused}) +
        [1,2,4].map(rate=>main('speed',rate+'×',{id:rate,kind:'tag-button',pressed:rate===speed})).join('') +
        '</div><div class="party-danger"><b>敌方动向</b><ul class="party-intents"></ul></div>';
      return;
    }
    if (phase === 'result') {
      const recap = partyRecap(fight);
      const count = group('ally').filter(unit=>unit.hp > 0).length;
      const next = nextRoute();
      const enemies = group('foe').filter(unit=>unit.hp > 0);
      const loss = fight.phase !== 'loss' ? '' : count === 0 ? '同舟诸位皆已倒地。' :
        '十二息已尽 · ' + enemies.map(unit=>unit.name + '余' + unit.hp + '血').join('、') + '。';
      const help = !replaying && tutor();
      const bank = fight.plan.arena === 'bank';
      const healed = bank ? fight.events.filter(row => row.actor === 'medic' && row.type === 'heal' && row.impacts.some(hit => hit.healed > 0)).length : 0;
      const forward = !help ? '' : fight.phase === 'loss' ?
        main('recommend','按推荐调整',{kind:'primary',arrow:true}) :
        next === 'bank' ? main('arena-next','换许照水去回露埠',{id:'bank',kind:'primary',arrow:true}) :
        next === 'fork' ? main('arena-next','添一席去余烬窑',{id:'kiln',kind:'primary',arrow:true}) +
          main('arena-next','去洗雾汀',{id:'marsh',kind:'quiet'}) :
        lesson ? main('exit','带着这套打法回渡口',{kind:'primary',arrow:true}) :
        next ? main('arena-next','去' + PARTY_ARENAS[next].name,{id:next,kind:'primary',arrow:true}) : '';
      side.innerHTML = '<div class="section-type">战后 · ' + count + '/' + partyCount(fight) + ' 人仍在阵</div><h2>' + (fight.phase === 'win' ? '同舟过阵' : '此阵未过') +
        '</h2>' + (help ? '<p class="party-next">' + (recap[0] || recapHint()) + '</p><div class="party-buttons">' + forward + '</div>' : '') +
        (loss ? '<p class="party-outcome">' + loss + '</p>' : '') + (rewardText ? '<p class="party-earned">' + rewardText + '</p>' : '') +
        (bank ? '<p class="party-note">回露埠 · 采露师本场有效治疗 ' + healed + ' 次。' +
          (healed ? '可以保留同队，试试阻止回露。' : '她没能抬起任何队友的气血。') + '</p>' : '') +
        (wishes.length ? '<div class="party-earned">' + wishes.map(id=>'<p>同舟心愿 · ' + PARTY_WISHES[id][1] + '</p>').join('') +
          (record.wishes.length === rhythms.length ? '<p>第六枚印记落下，船头又亮了一盏灯。阿芦说，那一盏给还没上船的人。</p>' : '') + '</div>' : '') +
        '<ol class="party-recap">' + (help ? recap.slice(1) : recap).map(row=>'<li>' + row + '</li>').join('') + '</ol><p class="party-next">' + recapHint() + '</p>' +
        '<div class="party-buttons">' + main('edit','改阵',{kind:forward ? 'quiet' : 'primary'}) + main('replay','原阵回放') +
        (!help && next && next !== 'fork' ? main('arena-next','去' + PARTY_ARENAS[next].name,{id:next,kind:'tag-button'}) : '') + '</div>' +
        (!help && next === 'fork' ? '<div class="party-fork"><h3>靠岸歇息</h3><p>领了回露埠的酬谢，第二席已开。两条水路都能回来再走。</p>' +
          main('arena-next','余烬窑 · 截重槌，识墨映雪',{id:'kiln'}) +
          main('arena-next','洗雾汀 · 解毒火，识温照灯',{id:'marsh'}) + '</div>' : '');
      return;
    }
    const count = partySize(record,draft,free());
    const arenas = partyRoutes(record,free());
    const roster = partyRoster(record,free(),draft.mode);
    const modes = (free() || record.wins.gate) && !['ferry','bank'].includes(draft.arena);
    const help = tutor();
    const prepared = help && draft.mode === 'still' && draft.focus === help.plan.focus && draft.kit === help.plan.kit &&
      draft.mates.slice(0,count-1).every((id,i)=>id === help.plan.mates[i]);
    const settings = (arenas.length > 1 ? '<label>敌阵<select data-party-setting="arena">' +
        arenas.map(id=>pick('arena',id,PARTY_ARENAS[id].name,draft.arena)).join('') + '</select></label>' : '') +
      '<p class="party-note">' + (draft.custom ? '自选阵：点名首个目标，倒地后转攻最弱者。' : scenario().note) + '</p>' +
      (modes ? '<label>阵规<select data-party-setting="mode">' + Object.keys(PARTY_MODES).map(id=>pick('mode',id,PARTY_MODES[id].name,draft.mode)).join('') +
        '</select></label>' + (draft.mode === 'still' ? '' : '<p class="party-note">' + PARTY_MODES[draft.mode].text + '</p>') : '') +
      (roster.length > 1 ? '<div class="party-mates">' + draft.mates.slice(0,count-1).map((id,i)=>'<label>' + seats[i] +
        '<select data-party-setting="mate-' + i + '">' + roster.map(key=>pick('mate',key,COMPANIONS[key].name + ' · ' + COMPANIONS[key].role,id)).join('') +
        '</select></label>').join('') + '</div>' : '<p class="party-note">' + openingText + '</p>') +
      (arenas.length > 1 ? '<label>周天<select data-party-setting="kit">' + Object.keys(PARTY_KITS).map(id=>pick('kit',id,PARTY_KITS[id].name,draft.kit)).join('') +
        (lesson ? '' : pick('kit','own',trial ? '自摆周天' : '年谱周天',draft.kit)) + '</select></label>' : '');
    const focusComparison = draft.arena === 'bank' && !help ? detail('targets','<ul class="party-recap">' + partyEnemies(draft).map(id => {
      const plan = { ...draft, focus:id };
      const sample = startParty(plan,count,partySnapshot(null,plan,current));
      while (sample.phase === 'playing') stepParty(sample);
      const heals = sample.events.filter(row => row.actor === 'medic' && row.type === 'heal' && row.impacts.some(hit => hit.healed > 0));
      const target = sample.units.find(unit => unit.id === id)?.name ?? id;
      return '<li>' + target + ' · ' + (sample.phase === 'win' ? '胜' : '败') + ' · 第 ' + sample.turn + ' 息 · 回露 ' + heals.length + ' 次' +
        (heals.length ? '，首次在第 ' + heals[0].turn + ' 息' : '') + '</li>';
    }).join('') + '</ul>') : '';
    side.innerHTML = '<div class="party-setup"><div class="party-start">' + main('start','开阵',{kind:'primary',arrow:true}) +
      '<small>' + (help ? count + ' 对 ' + count + ' · 一息是一轮，先打点名的敌人。' :
        '点敌人改目标。十二息内击倒全敌，己方至少留一人。') + '</small></div>' +
      (help ? '<p class="party-note">' + help.cue + '</p>' +
        (prepared ? '' : main('recommend','用推荐阵',{kind:'tag-button'})) +
        '<details class="party-detail party-setup-options" data-party-details="setup"' + (openDetails.includes('setup') ? ' open' : '') +
        '><summary>自己换人、换阵</summary>' + settings + '</details>' : settings) + focusComparison +
      (!trial ? main('guidance',record.guidance === false ? '开启结伴引路' : '切回自由布阵',{kind:'quiet'}) : '') + '</div>';
  }

  function drawDock() {
    const board = (phase === 'prep' ? partyBoard(draft,current) : fight.snapshot.board);
    const wheel = '<div class="party-wheel" aria-label="周天法器">' + board.map((id,index) =>
      '<span data-party-slot="' + index + '" title="' + (PARTY_RELICS[id]?.[0] ?? '吐纳') + '"><small>' + (index+1) +
      '</small>' + (PARTY_RELICS[id]?.[0] ?? '息') + '</span>').join('') + '<small class="party-qi"></small></div>';
    const slots = draft.kit === 'own' && phase === 'prep' ? '<div class="party-edit-board">' + board.map((id,i)=>
      '<label>第' + (i+1) + '格<select data-party-setting="slot-' + i + '">' + pick('slot','', '吐纳',id ?? '') +
      Object.keys(PARTY_RELICS).filter(key=>trial || current.inventory[key] > 0)
        .map(key=>pick('slot',key,PARTY_RELICS[key][0] + ' · ' + PARTY_RELICS[key][1] + '气',id ?? '')).join('') + '</select></label>').join('') + '</div>' : '';
    const custom = draft.custom ? draft.custom : partyEnemies(draft);
    const customControls = '<p>借一支精调阵作底，换敌人即可组帖。加减一席，双方人数随之变动。</p><div class="party-edit-board">' + custom.map((id,i)=>
      '<label>敌席 ' + (i+1) + '<select data-party-setting="foe-' + i + '">' +
        Object.keys(PARTY_RIVALS).map(key=>pick('foe',key,PARTY_RIVALS[key].name,id,custom.includes(key) && key !== id)).join('') + '</select></label>').join('') +
      '</div><div class="party-buttons">' + main('resize',custom.length === 3 ? '改为二对二' : '改为三对三') +
      (draft.custom ? main('reset-foes','用回原阵') : '') + main('copy','复制战帖',{kind:'tag-button'}) + '</div>';
    const ledger = !trial ? '<p>回露埠后开第二席。余烬窑与洗雾汀各有一位道友，先过任一阵即可进照影关。</p>' +
      (record.fork ? '<p>已从' + PARTY_ARENAS[record.fork].name + '靠岸。奖品已入器囊，可以无损换队再练。</p>' : '') +
      (record.wins.gate ? '<p>照影关已过。暮潮、双鸣、新客可换着打；新客会让初过照影关的道友休阵。</p>' : '') +
      '<ul class="party-ledger">' + Object.entries(record.clears).filter(([,modes])=>modes.length).map(([id,modes])=>
        '<li>' + PARTY_ARENAS[id].name + ' · ' + modes.map(mode=>PARTY_MODES[mode].name).join('、') + '</li>').join('') + '</ul>' : '';
    const roster = partyRoster(record,free());
    const last = phase === 'prep' && record.last ?
      '<div class="party-buttons">' + main('last-fight','回放上一阵',{kind:'tag-button'}) + '</div>' : '';
    dock.innerHTML = '<div class="dock-panel party-dock"><div class="party-dock-row">' + wheel +
      main('exit',lesson ? '离开入门' : trial ? '离开试阵' : '回到行程',{kind:'quiet'}) + '</div>' +
      (phase === 'playing' ? '' : detail('board','<p>周天逐格走；空格或缺气时回一气。每三息自然回气，上限四。雷印接剑，霜壳接剑或雷，毒可点成火。</p>' +
        (draft.kit === 'own' && !trial ? '<p>沿用年谱法器与格数；聚灵印多带一气，首件已铭印的法器威力 +3。试摆只改结伴用的盘。</p>' : '') + slots)) +
      (free() && phase === 'prep' ? detail('custom',customControls) : '') +
      (phase === 'playing' ? '' : detail('lore',ledger + last + '<ul class="party-ledger">' + rhythms.filter(([id])=>roster.includes(id)).map(([id,entry])=>
        '<li><b>' + entry.name + ' · ' + entry.rhythm + '</b><span>' + entry.tip + '</span><small>' +
        (record.wishes.includes(id) ? '已记舟契' : '心愿 · ' + PARTY_WISHES[id][0]) + '</small></li>').join('') + '</ul>')) +
      '</div>';
  }

  function render() {
    side.toggleAttribute('data-party-guided', Boolean(tutor()));
    stageMarkup();
    drawPanel();
    drawDock();
    const state = phase === 'prep' ? preview() : fight;
    const caption = phase === 'prep' ?
      '点名 · ' + state.units.find(unit=>unit.id === draft.focus).name :
      phase === 'result' ? (fight.phase === 'win' ? '敌阵已散' : '收阵 · 可换人或换目标再试') :
      paused ? '已暂停 · 原地续战' : '各就各位';
    stage.querySelector('.party-line').textContent = caption;
    refresh(state, viewOf(state), null, 1, 0);
    if (lastChanged) {
      const target = document.querySelector(lastChanged);
      target?.focus({preventScroll:true});
      lastChanged = null;
    }
  }

  function refresh(state, units, action, position, now) {
    const field = stage.querySelector('.party-field');
    if (!field) return;
    const landed = position >= .43;
    const pose = reduce.matches || !action || position >= 1 ? 0 :
      position < .43 ? -.39*Math.sin(Math.PI*position/.43) : .75*Math.sin(Math.PI*(position-.43)/.57);
    for (const unit of units) {
      const node = field.querySelector('[data-unit="' + unit.id + '"]');
      const hit = landed && action?.impacts.find(impact=>impact.target === unit.id);
      const taking = Boolean(hit && position < .92);
      const attacking = unit.id === action?.actor && position < .87;
      node.toggleAttribute('data-down',!unit.hp);
      node.toggleAttribute('data-low',unit.hp > 0 && unit.hp*3 < unit.maxHp);
      node.toggleAttribute('data-acting',attacking);
      node.toggleAttribute('data-hit',taking && hit.lost > 0);
      node.toggleAttribute('data-aid',taking && (hit.healed > 0 || hit.blocked > 0) || attacking && action.type === 'guard');
      node.toggleAttribute('data-focused',unit.id === draft.focus && unit.hp > 0);
      node.querySelector('.party-gauge i').style.width = (unit.hp/unit.maxHp*100) + '%';
      node.querySelector('.party-hp').textContent = unit.hp ? unit.hp + '/' + unit.maxHp : '倒地';
      const statuses = unit.hp ? [unit.ward && '护'+unit.ward, unit.burn && '火毒', unit.poison && !unit.burn && '毒'+unit.poison,
        unit.frozen && '封霜', unit.mark >= state.turn && '雷印'].filter(Boolean) : [];
      node.querySelector('.party-status').textContent = taking ?
        (hit.healed != null ? '+' + hit.healed : [hit.blocked && '挡'+hit.blocked,hit.lost && '−'+hit.lost].filter(Boolean).join(' ')) :
        statuses.slice(0,2).join(' · ');
      paintPartyActor(node.querySelector('canvas'),unit,attacking ? pose : 0,taking && !reduce.matches ? Math.abs(pose)*.52 : 0,
        reduce.matches ? 0 : now/1000,attacking ? action.type : null);
    }
    const fx = field.querySelector('.party-fx');
    if (fx.width !== field.clientWidth) fx.width = field.clientWidth;
    if (fx.height !== field.clientHeight) fx.height = field.clientHeight;
    const ctx = fx.getContext('2d');
    ctx.clearRect(0,0,fx.width,fx.height);
    if (action && position < 1 && !['qi','limit'].includes(action.type)) {
      const base = field.getBoundingClientRect();
      const point = id => {
        const node = field.querySelector('[data-unit="' + id + '"] .party-figure');
        if (!node) return null;
        const box = node.getBoundingClientRect();
        return { x:box.left+box.width/2-base.left,y:box.top+box.height*.47-base.top };
      };
      const targets = landed && action.impacts.length ? action.impacts.map(hit=>hit.target) : [action.target];
      const origin = point(action.actor);
      for (const id of targets) {
        const target = point(id);
        const effect = id === action.actor && action.notes.includes('引电徒 · 凝盾反雷') ? 'thunder' : action.type;
        if (target) paintPartyContact(ctx,origin ?? target,target,effect,position,reduce.matches);
      }
      if (landed && action.cover) {
        const target = point(action.cover);
        if (target) paintPartyContact(ctx,target,target,'guard',position,reduce.matches);
      }
    }
    const slot = landed ? state.slot : (action?.slot ?? state.slot);
    dock.querySelectorAll('[data-party-slot]').forEach(node=>node.toggleAttribute('data-live',Number(node.dataset.partySlot) === slot));
    dock.querySelector('.party-qi').textContent = '气 ' + state.qi + '/4';
  }

  function updateIntent() {
    const intents = side.querySelector('.party-intents');
    if (!intents) return;
    const source = phase === 'playing' && event && !contact ? { ...fight, units:before, turn:event.turn } : fight;
    const rows = partyIntents(source);
    intents.innerHTML = rows.map(row=>'<li><b>' + who(row.actor) + '</b><span>' +
      (row.frozen ? '霜封待发' : row.name + ' → ' + who(row.target)) + '</span></li>').join('');
    stage.querySelector('.party-clock').textContent = '第 ' + (event?.turn ?? fight.turn) + ' 息';
  }

  function nextRoute() {
    if (free() || fight.phase !== 'win') return null;
    if (draft.arena === 'ferry' && !record.wins.bank) return 'bank';
    if (draft.arena === 'bank' && !record.fork) return 'fork';
    if (!lesson && ['kiln','marsh'].includes(draft.arena) && !record.wins.gate) return 'gate';
    if (draft.arena === 'gate' && !record.wins.reeds) return 'reeds';
    return null;
  }

  function anchor() {
    document.querySelector('#game').scrollIntoView({block:'start',behavior:'instant'});
  }

  function play(replay = false) {
    fight = replay ? replayParty(fight) : preview();
    phase = 'playing';
    replaying = replay;
    paused = false;
    formerTime = 0;
    elapsed = 900;
    event = null;
    rewardText = '';
    wishes = [];
    sound.setPaused(false);
    if (!replay && !trial) {
      record.active = { version:PARTY_VERSION, plan:draft, cursor:0, snapshot:fight.snapshot };
      write();
    }
    render();
    updateIntent();
    anchor();
  }

  function settle() {
    phase = 'result';
    if (!replaying) {
      wishes = recordPartyWishes(record,fight);
      if (fight.phase === 'win') {
        const grant = claimPartyWin(record,fight);
        rewardText = trial ? (grant.text ? '试阵战簿已记下首胜。' : '') : reward(grant);
      }
      record.last = { version:PARTY_VERSION, plan:draft, snapshot:fight.snapshot, cursor:fight.cursor };
      if (!trial) record.active = null;
      write();
      finished?.(fight.phase);
    }
    render();
  }

  function setPaused(value) {
    if (phase !== 'playing' || paused === value) return;
    paused = value;
    formerTime = 0;
    sound.setPaused(paused);
    const focus = document.activeElement?.dataset.action === 'party-pause';
    drawPanel();
    updateIntent();
    if (focus) side.querySelector('[data-action="party-pause"]')?.focus({preventScroll:true});
    if (paused) stage.querySelector('.party-line').textContent = '已暂停 · ' + (event ? who(event.actor) + ' ' + event.name : '原地续战');
  }

  function playCue(action, release) {
    const effect = soundEffect[action.type] ?? action.type;
    if (['qi','guard'].includes(action.type)) {
      if (release) sound.cue({ kind:'support',events:[{ type:action.type === 'guard' ? 'shield' : 'qi',amount:1 }] },speed);
      return;
    }
    if (action.type === 'limit') return;
    const strike = { hits:[{effect}], amount:action.impacts.reduce((sum,hit)=>sum+(hit.lost ?? 0),0),
      wards:action.impacts.filter(hit=>hit.blocked).map(()=>({type:'block',text:'护体'})),
      event:action.type === 'heal' ? { timing:'heal' } : { type:action.type },
      lethal:action.impacts.some(hit=>hit.fell), heavy:special(action) };
    sound.cue({ kind:release ? 'contact' : 'windup', strike },speed);
  }

  function tick(now) {
    if (phase !== 'playing' || paused) return;
    elapsed += (formerTime ? Math.min(70,now-formerTime) : 0)*speed;
    formerTime = now;
    const duration = !event ? 520 : special(event) ? 920 : event.type === 'qi' ? 380 : 630;
    if (elapsed >= duration) {
      if (fight.phase !== 'playing') { settle(); return; }
      before = viewOf(fight);
      event = stepParty(fight);
      if (!event) { settle(); return; }
      elapsed = 0;
      contact = false;
      const label = event.actor ? who(event.actor) + ' · ' + event.name +
        (event.target && event.target !== event.actor ? ' → ' + who(event.target) : '') : event.name;
      stage.querySelector('.party-line').textContent = label;
      playCue(event,false);
      updateIntent();
    }
    if (!event) return;
    const progress = elapsed/(special(event) ? 920 : event.type === 'qi' ? 380 : 630);
    if (!contact && progress >= .43) {
      contact = true;
      stage.querySelector('.party-line').textContent = partyEventText(event,fight);
      playCue(event,true);
      if (!replaying && !trial && record.active) {
        record.active.cursor = fight.cursor;
        write();
      }
      updateIntent();
    }
    refresh(fight,contact ? fight.units : before,event,progress,now);
  }

  function change(key,value) {
    if (phase !== 'prep') return;
    lastChanged = '[data-party-setting="' + key + '"]';
    const plan = { ...draft };
    if (key === 'arena') {
      plan.arena = value;
      plan.custom = null;
      plan.focus = value === 'bank' ? 'medic' : value === 'kiln' ? 'spark' : value === 'marsh' ? 'veil' : value === 'gate' ? 'master' : null;
    } else if (key.startsWith('mate-')) {
      const index = Number(key.at(-1));
      plan.mates = draft.mates.slice();
      const found = plan.mates.indexOf(value);
      if (found >= 0) plan.mates[found] = plan.mates[index];
      plan.mates[index] = value;
    } else if (key.startsWith('slot-')) {
      plan.board = partyBoard(draft,current).slice();
      plan.board[Number(key.slice(5))] = value || null;
    } else if (key.startsWith('foe-') && trial && !partyEnemies(draft).includes(value)) {
      plan.custom = partyEnemies(draft).slice();
      plan.custom[Number(key.at(-1))] = value;
    } else if (['mode','kit'].includes(key)) plan[key] = value;
    planUpdate(plan);
  }

  function home() {
    sound.setPaused(false);
    sound.silence();
    leave(trial);
  }

  function command(action,id) {
    openDetails = [...side.querySelectorAll('details[open]'), ...dock.querySelectorAll('details[open]')].map(node=>node.dataset.partyDetails);
    switch (action) {
      case 'start': if (phase === 'prep') play(); break;
      case 'replay': if (phase === 'result') play(true); break;
      case 'last-fight':
        if (phase === 'prep' && record.last) {
          replayFrom = draft;
          draft = record.last.plan;
          fight = startParty(draft,partySize(record,draft,free()),record.last.snapshot);
          play(true);
        }
        break;
      case 'exit': home(); break;
      case 'guidance':
        if (trial || phase !== 'prep') break;
        record.guidance = record.guidance === false;
        write();
        render();
        break;
      case 'recommend': {
        const help = tutor();
        if (!help || !['prep','result'].includes(phase)) break;
        phase = 'prep';
        event = null;
        lastChanged = '[data-action="party-start"]';
        planUpdate(help.plan);
        anchor();
        break;
      }
      case 'pause': setPaused(!paused); break;
      case 'speed':
        speed = [1,2,4].includes(Number(id)) ? Number(id) : 1;
        drawPanel(); updateIntent();
        side.querySelector('[data-id="' + speed + '"]')?.focus({preventScroll:true});
        break;
      case 'focus':
        if (phase === 'prep') {
          lastChanged = '[data-action="party-focus"][data-id="' + id + '"]';
          planUpdate({ ...draft, focus:id });
        }
        break;
      case 'edit':
      case 'arena-next':
        phase = 'prep';
        event = null;
        if (replayFrom) { draft = replayFrom; replayFrom = null; }
        if (id && tutor(id)) planUpdate(tutor(id).plan);
        else if (id) change('arena',id);
        else render();
        anchor();
        break;
      case 'resize': {
        if (!free() || phase !== 'prep') break;
        const enemies = partyEnemies(draft);
        const custom = enemies.length === 3 ? enemies.slice(0,2) : [...enemies,Object.keys(PARTY_RIVALS).find(key=>!enemies.includes(key))];
        planUpdate({ ...draft, custom });
        break;
      }
      case 'reset-foes': if (free()) planUpdate({ ...draft, custom:null }); break;
      case 'copy': {
        if (!free()) break;
        // A copied address is plain text. The game never fetches from the share host.
        const url = new URL(['https:','','ysich.github.io','ascend_the_dao_DEMO',''].join('/'));
        url.searchParams.set('trial','party');
        url.searchParams.set('formation',[draft.arena,draft.kit,draft.mode,draft.focus,
          draft.mates.join('-'),draft.custom ? 'pool' : 'arena',draft.custom?.join('-') ?? 'fixed', ...(draft.kit === 'own' ? [partyBoard(draft,current).map(id=>id ?? '0').join('-')] : [])].join('.'));
        const showLink = () => {
          const field = document.createElement('input');
          field.className = 'party-share-link';
          field.readOnly = true;
          field.value = url.href;
          field.setAttribute('aria-label','战帖链接');
          const open = dock.querySelector('[data-party-details="custom"]');
          if (!open) return;
          open.querySelector('.party-share-link')?.remove();
          open.append(field);
          field.select();
        };
        if (navigator.clipboard) navigator.clipboard.writeText(url.href).then(()=>announce('战帖已复制。'),showLink);
        else showLink();
        break;
      }
    }
  }

  return { enter, render, command, setPaused, change(key,value) {
    openDetails = [...side.querySelectorAll('details[open]'), ...dock.querySelectorAll('details[open]')].map(node=>node.dataset.partyDetails);
    change(key,value);
  }, tick, isPaused:()=>paused, scene:()=>scenario().scene, resumeState:()=>({
    phase:phase === 'playing' && paused ? 'paused' : phase === 'result' ? fight.phase : phase,
    view:phase, pause:paused, speed, trial,
    plan:draft, qi:fight?.qi ?? null,
    turn:phase === 'prep' ? 0 : event?.turn ?? fight.turn,
    cursor:phase === 'prep' ? 0 : fight.cursor,
    units:(phase === 'prep' ? preview() : fight).units.map(({ id,team,hp,maxHp,ward,poison,burn,frozen })=>({id,team,hp,maxHp,ward,poison,burn,frozen})),
  }) };
}
