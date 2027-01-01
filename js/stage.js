// Force Battles 2: the isometric battlefield.
// The rules live in js/game.js and are not changed here. This file listens to what the rules do (moves, dice rolls,
// damage, heals, stuns, defeats), queues it up, and acts it out with Galactic Battlegrounds sprites on a canvas that
// sits on top of the normal board. The board's 64 buttons are still there underneath (invisible), so highlights,
// range previews, campaign markers and keyboard play keep working. Nothing here touches the game's random numbers,
// so online matches cannot go out of sync because of it.

const ST = {
  W:1280, H:760, OX:640, OY:206,         // size of the battlefield art, and where the board's top corner sits in it
  cv:null, cx:null, btns:null, g:null, vis:new Map(), q:[], cur:null, fx:[], hover:null, map:null, pick:'auto', idle:[], shown:null,
  rv:0, turn:0, tw:null, zoom:1, zt:1, zf:null, cx0:null, cy0:null, base:null, view:null, corner:null   // camera: see the end of this file
};
const MAPS = [['desert', 'Desert outpost'], ['forest', 'Forest clearing'], ['temple', 'Jedi Temple'], ['ship', 'Star Destroyer'], ['dantooine', 'Dantooine'], ['starforge', 'Star Forge']];
try { ST.pick = localStorage.getItem('fb2-map') || 'auto' } catch (e) {}
const mapOk = m => MAPS.some(q => q[0] == m), mapName = m => (MAPS.find(q => q[0] == m) || ['', 'Random'])[1];
const mapRandom = () => { const L = MAPS.map(m => m[0]).filter(m => m != ST.lastMap); return L[Math.floor(Math.random() * L.length)] };   // never the same one twice in a row

// ---- sprites ----
const FBSPR = {
  units:{}, files:{}, cache:new Map(),
  add(name, meta, z){ this.units[name] = {meta, z, data:null, busy:0} },
  need(name){                                   // returns the sprite once it is ready, and starts loading it if it isn't
    const u = this.units[name];
    if (u) {
      if (u.data) return u;
      if (!u.busy) { u.busy = 1; this.unpack(u) }
      return null;
    }
    const f = SPRITE_FILE[name]; if (!f || this.files[f]) return null;
    this.files[f] = 1;
    const s = document.createElement('script'); s.src = `sprites/units-${String(f).padStart(2, '0')}.js`; document.head.appendChild(s);
    return null;
  },
  async unpack(u){
    try {
      const b = Uint8Array.from(atob(u.z), c => c.charCodeAt(0));
      u.data = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); u.z = null;
    } catch (e) { console.error('Sprite could not be unpacked', e) }
  },
  // one frame as a small canvas. look: '' normal, 'used' greyed out (already acted), 'hit' flash
  frame(name, anim, n, team, look, tint){
    const key = name + anim + n + '|' + team + look + (tint || ''), hit = this.cache.get(key); if (hit) return hit;
    const u = this.units[name], [off, len, , , pal] = u.meta[anim], bytes = u.data.subarray(off, off + len);
    const f = slpDecode(bytes, i => i === n).frames[n]; if (!f) return null;
    const c = document.createElement('canvas'); c.width = Math.max(1, f.w); c.height = Math.max(1, f.h);
    const x = c.getContext('2d'), im = x.createImageData(c.width, c.height), P = PAL[pal], T = PAL[1];
    const o = f.w ? f.px : [], C = tint && SPRITE_RECOLOUR[tint];
    for (let i = 0; i < o.length; i++) {
      const v = o[i], j = i * 4; if (v === SLP_NONE) continue;
      if (v === SLP_SHADOW || (C && C[v] === 0)) { im.data[j + 3] = 95; continue }
      const s = v >= SLP_TEAM ? T : P, k = (v >= SLP_TEAM ? (team ? 32 : 16) + (v - SLP_TEAM) % 8 : v) * 3;
      let r = s[k], g = s[k + 1], b = s[k + 2]; if (C && C[v]) [r, g, b] = C[v];
      if (look == 'used') { const l = (r * .3 + g * .59 + b * .11); r = (l * .65 + r * .35) * .62; g = (l * .65 + g * .35) * .62; b = (l * .65 + b * .35) * .66 }
      else if (look == 'hit') { r = 255; g = g * .4 + 110; b = b * .4 + 100 }
      im.data[j] = r; im.data[j + 1] = g; im.data[j + 2] = b; im.data[j + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    const out = {c, cx:f.cx, cy:f.cy}; this.cache.set(key, out);
    if (this.cache.size > 6000) this.cache.delete(this.cache.keys().next().value);
    return out;
  }
};
const PAL = SPRITE_PAL.map(h => Uint8Array.from(h.match(/../g), v => parseInt(v, 16)));
const spriteName = d => { const m = SPRITE_FOR[d.n]; return (m || SPRITE_FOR[d.s == 'D' ? '*D' : '*L'])[0] };
const spriteTint = d => (SPRITE_FOR[d.n] || [])[2];
const PORT = {};
const portrait = src => { if (!src) return null; if (!PORT[src]) { PORT[src] = new Image(); PORT[src].src = src } return PORT[src].complete && PORT[src].naturalWidth ? PORT[src] : null };

// ---- board geometry ----
const BIG = 1.32;   // how much larger than life the characters are drawn, so they read well on the board
// The camera can look from any of the four corners. ST.rv is the turn in quarter turns (0 = Light Side nearest, 2 = Dark Side nearest).
const camX = (x, y) => { const a = ST.rv * Math.PI / 2; return (x - 3.5) * Math.cos(a) + (y - 3.5) * Math.sin(a) }, camY = (x, y) => { const a = ST.rv * Math.PI / 2; return (y - 3.5) * Math.cos(a) - (x - 3.5) * Math.sin(a) };
const isoX = (x, y) => ST.OX + (camX(x, y) - camY(x, y)) * 48, isoY = (x, y) => ST.OY + (camX(x, y) + camY(x, y) + 8) * 24;       // centre of square x,y
const depth = (x, y) => Math.round((camX(x, y) + camY(x, y)) * 1000) / 1000;                 // bigger = closer to the viewer
const tileAt = (px, py) => {
  const u = (px - ST.OX) / 48, v = (py - ST.OY) / 24, X = (u + v) / 2 - 4, Y = (v - u) / 2 - 4, a = ST.rv * Math.PI / 2;
  const x = Math.floor(X * Math.cos(a) - Y * Math.sin(a) + 4 + 1e-9), y = Math.floor(X * Math.sin(a) + Y * Math.cos(a) + 4 + 1e-9); return x >= 0 && y >= 0 && x < 8 && y < 8 ? [x, y] : null;
};
// facing: 0 south, then clockwise (1 SW, 2 W, 3 NW, 4 N, 5 NE, 6 E, 7 SE), as seen with the camera unturned; seenFace gives it for the current view
const facing = (dx, dy, old) => !dx && !dy ? old : ((Math.round((Math.atan2(dx + dy, dx - dy) * 180 / Math.PI - 90) / 45) % 8) + 8) % 8;
const seenFace = f => ((Math.round(f - 2 * ST.rv) % 8) + 8) % 8;

// ---- listening to the rules ----
const visOf = u => ST.vis.get(u.id);
function stVis(u){
  const v = {id:u.id, u, d:u.d, team:u.team, x:u.x, y:u.y, lx:u.x, ly:u.y, hp:u.hp, bk:u.bk ?? u.d.bk ?? 0, face:u.team ? 1 : 5, anim:'i', t0:performance.now() - Math.random() * 4000,
    dead:!!u.dead, ldead:!!u.dead, gone:u.dead ? 1 : 0, a:u.dead ? 0 : 1, dy:0};
  ST.vis.set(u.id, v); return v;
}
function stReset(){ ST.g = G; ST.vis.clear(); ST.q = []; ST.cur = null; ST.fx = []; ST.shown = null; if (G) { G.u.forEach(stVis); ST.map = stMap(); if (ST.camG !== G) camHome() } }
const stSilent = () => !G || UX.silent;
const push = e => { ST.q.push(e); if (ST.q.length > 400) stFlush() };
// anything that moved, fell, appeared or came back since we last looked
function stSync(){
  if (stSilent()) return; if (ST.g !== G) return stReset();
  G.u.forEach(u => {
    let v = visOf(u); if (!v) { v = stVis(u); if (!u.dead) { v.a = 0; push({t:'appear', v}) } return }
    if (!u.dead && v.ldead) { v.ldead = false; v.lx = u.x; v.ly = u.y; push({t:'appear', v, x:u.x, y:u.y, hp:u.hp}); return }
    if (!u.dead && (u.x != v.lx || u.y != v.ly)) { push({t:'move', v, from:[v.lx, v.ly], to:[u.x, u.y], path:stPath(u, v.lx, v.ly)}); v.lx = u.x; v.ly = u.y }
    if (u.dead && !v.ldead) { v.ldead = true; push({t:'dead', v, ben:G.ben && G.ben[u.team] && u.ep && u.d.k.includes('e_ben')}) }
  });
}
function stPath(u, x0, y0){
  const key = (x, y) => x + y * 8, prev = new Map([[key(x0, y0), null]]); let f = [[x0, y0]];
  for (let n = 0; n < 9 && f.length; n++) {
    const nx = [];
    for (const [x, y] of f) {
      if (x == u.x && y == u.y) { const p = []; let c = [x, y]; while (c) { p.unshift(c); c = prev.get(key(c[0], c[1])) } return p.length <= 7 ? p : [[x0, y0], [u.x, u.y]] }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X > 7 || Y > 7 || prev.has(key(X, Y))) continue;
        const o = occ(X, Y); if (o && o !== u) continue; prev.set(key(X, Y), [x, y]); nx.push([X, Y]);
      }
    }
    f = nx;
  }
  return [[x0, y0], [u.x, u.y]];
}
let castTag = '';
const LIGHTNING = new Set(['a_light', 'e_unl', 'a_dlight', 'e_storm', 'e_surge', 'e_bass', 'a_cbaoth', 'a_ichor']), THROWN = new Set(['a_blade', 'lsab']);
const curAb = () => G && G.sel && G.abKey ? G.abKey : null;
function stCast(target){
  const key = curAb(); if (!key) return; const tag = G.round + '|' + G.sel.id + '|' + key; if (tag == castTag) return; castTag = tag;
  const v = visOf(G.sel); if (v) push({t:'cast', v, key, to:target && target !== G.sel ? visOf(target) : null});
}
(function stHooks(){
  const roll0 = uxRoll, fx0 = uxFx, fin0 = globalThis.finish, sync0 = uxSync, toast0 = uxToast, snd0 = uxSound;
  globalThis.uxRoll = function(a, d, ...r){
    if (stSilent()) return roll0(a, d, ...r);
    stSync(); const key = curAb(); if (key && G.sel === a) castTag = G.round + '|' + a.id + '|' + key;
    const v = visOf(a), w = visOf(d); if (v && w) push({t:'atk', v, w, key:G.sel === a ? key : null, far:dist(a, d) > 1 || a.d.k.includes('blast') || a.d.k.includes('pistol'), dm:r[4]});
    roll0(a, d, ...r);
  };
  globalThis.uxFx = function(type, u, n){
    if (stSilent() || !u) return fx0(type, u, n);
    stSync(); const v = visOf(u); if (!v) return;
    if (type == 'dead') { if (!v.ldead) { v.ldead = true; push({t:'dead', v}) } return }
    if (type != 'block' && !ST.q.some(e => e.t == 'atk' && e.v.u === G.sel)) stCast(u);
    push({t:type, v, n, hp:u.hp, bk:u.bk});
  };
  globalThis.finish = function(...a){ if (!stSilent() && G.sel && !G.sel.dead && curAb()) stCast(null); return fin0.apply(this, a) };
  globalThis.uxSync = function(){ sync0(); stReset() };
  globalThis.uxToast = (m, k) => stIdle(() => toast0(m, k));
  globalThis.uxSound = n => ['win', 'lose', 'turn'].includes(n) ? stIdle(() => snd0(n)) : snd0(n);
  ST.sound = snd0;
  // the computer waits for the animations to finish before it acts again
  globalThis.aiTick = function(){
    if (!aiTurn() || AI.timer) return;
    const go = () => { if (!AI) return; AI.timer = null; if (!aiTurn()) return; if (stBusy()) AI.timer = setTimeout(go, 70); else aiStep() };
    AI.timer = setTimeout(go, Math.min(AI_DELAY, 380));
  };
  const render0 = globalThis.render;
  globalThis.render = function(...a){ const v = render0.apply(this, a); stAfterRender(); return v };
})();
const stBusy = () => !!(ST.cur || ST.q.length);
function stIdle(f){ if (stBusy() && ST.cv && ST.cv.isConnected) ST.idle.push(f); else f() }
// jump straight to the end of whatever is being animated (used when a player clicks ahead)
function stFlush(){
  ST.q.forEach(e => { if (e.t == 'dead') { e.v.dead = true; e.v.gone = 1; e.v.a = 0 } }); if (ST.cur && ST.cur.t == 'dead') ST.cur.v.gone = 1;
  ST.q = []; ST.cur = null; stSettle();
}
function stSettle(){
  if (!G) return;
  G.u.forEach(u => { const v = visOf(u); if (!v) return; v.d = u.d; v.team = u.team; v.hp = u.hp; v.bk = u.bk ?? u.d.bk ?? 0; if (!u.dead) { v.x = v.lx = u.x; v.y = v.ly = u.y; v.dead = false; v.gone = 0; v.a = 1; v.dy = 0 } });
  ST.idle.splice(0).forEach(f => f());
}

// ---- playing the queue ----
function setAnim(v, name, dur){ v.anim = name; v.t0 = performance.now(); v.dur = dur || 0 }
const animLen = (v, name) => { const u = FBSPR.units[spriteName(v.d)], m = u && u.meta[name]; return m ? Math.max(450, Math.min(1150, m[2] * m[3] * 1000)) : 600 };
const mid = v => [isoX(v.x, v.y), isoY(v.x, v.y) - 34];
function float(v, text, col, big){ ST.fx.push({k:'txt', v, x:v.x, y:v.y, text, col, big, t0:performance.now(), dur:1500, n:ST.fx.filter(f => f.k == 'txt' && f.v === v && performance.now() - f.t0 < 1000).length}) }
function shotFor(e){
  const k = e.v.u.d.k, key = e.key;
  if (LIGHTNING.has(key)) return 'light'; if (THROWN.has(key)) return 'throw';
  if (k.includes('longreach')) return 'whip';
  if (key != 'a_dstrike' && (['bryar', 'nite', 'spear', 'blast', 'pistol'].some(q => k.includes(q)) || key == 'a_repeat' || key == 'a_birds')) return 'bolt';
  return 'force';
}
function stStart(e){
  const v = e.v, now = performance.now();
  if (e.t == 'move') { e.seg = 235; e.wait = (e.path.length - 1) * e.seg; if (e.path.length == 2 && Math.max(Math.abs(e.to[0] - e.from[0]), Math.abs(e.to[1] - e.from[1])) > 1) { e.leap = 1; e.wait = 420 } v.x = e.from[0]; v.y = e.from[1]; setAnim(v, 'w') }
  else if (e.t == 'atk') {
    const w = e.w; v.face = facing(w.x - v.x, w.y - v.y, v.face); if (!w.dead) w.face = facing(v.x - w.x, v.y - w.y, w.face);
    const L = animLen(v, 'a'); setAnim(v, 'a', L); e.wait = L * .55;
    if (e.far) { const kind = shotFor(e); ST.fx.push({k:kind, a:v, b:w, t0:now + L * .3, dur:kind == 'light' ? 520 : L * .28, green:e.key == 'a_ichor'}); }
    if (!UX.mute) setTimeout(() => stSwing(e.far && shotFor(e)), L * .3);
  }
  else if (e.t == 'cast') {
    if (e.to) v.face = facing(e.to.x - v.x, e.to.y - v.y, v.face);
    const has = FBSPR.units[spriteName(v.d)], an = has && has.meta.c ? 'c' : 'a', L = Math.min(900, animLen(v, an)); setAnim(v, an, L); e.wait = L * .6;
    ST.fx.push(LIGHTNING.has(e.key) && e.to ? {k:'light', a:v, b:e.to, t0:now + L * .25, dur:520, green:e.key == 'a_ichor'} : e.to ? {k:'force', a:v, b:e.to, t0:now + L * .3, dur:L * .35} : {k:'glow', v, col:'150,215,255', t0:now, dur:700});
  }
  else if (e.t == 'dmg') { v.hp = e.hp; v.bk = e.bk ?? v.bk; v.hitT = now; float(v, '-' + e.n, '#ff5b5b', 1); ST.sound('dmg'); ST.fx.push({k:'spark', v, x:v.x, y:v.y, t0:now, dur:380, seed:Math.random() * 99}); e.wait = 260 }
  else if (e.t == 'heal') { v.hp = e.hp; float(v, '+' + e.n, '#6dffa5', 1); ST.sound('heal'); ST.fx.push({k:'glow', v, col:'110,255,165', t0:now, dur:800}); e.wait = 260 }
  else if (e.t == 'stun') { float(v, 'Stunned', '#ffd95e'); ST.sound('stun'); e.wait = 240 }
  else if (e.t == 'block') { float(v, 'Blocked', '#bfe6ff'); ST.sound('block'); ST.fx.push({k:'spark', v, x:v.x, y:v.y, blue:1, t0:now, dur:320, seed:Math.random() * 99}); e.wait = 240 }
  else if (e.t == 'resist') { v.bk = e.bk ?? v.bk; float(v, 'Resisted', '#d8c7ff'); e.wait = 220 }
  else if (e.t == 'dead') { v.dead = true; v.hp = 0; v.dieT = now; v.ben = e.ben; const L = animLen(v, 'd'); setAnim(v, 'd', L); if (!e.ben) ST.sound('dead'); else ST.fx.push({k:'glow', v, col:'150,215,255', t0:now, dur:1300}); e.wait = Math.min(650, L * .7) }
  else if (e.t == 'appear') { v.dead = false; v.gone = 0; v.ben = 0; v.d = v.u.d; if (e.x != null) { v.x = e.x; v.y = e.y; v.hp = e.hp } v.a = 0; v.inT = now; setAnim(v, 'i'); ST.fx.push({k:'glow', v, col:'150,215,255', t0:now, dur:800}); e.wait = 350 }
  else e.wait = 0;
  e.t0 = now;
}
function stSwing(kind){
  if (UX.mute) return; const a = ac(); if (!a) return;
  if (kind == 'bolt') { tone(1300, 0, .16, 'sawtooth', .07, 240); return }
  if (kind == 'light') { noise(0, .35, .1); tone(90, 0, .4, 'sawtooth', .06, 160); return }
  tone(120, 0, .28, 'sawtooth', .05, 210); tone(180, .02, .26, 'square', .025, 320); noise(.05, .14, .05);
}
function stStep(now){
  for (let guard = 0; guard < 60; guard++) {
    if (!ST.cur) { if (!ST.q.length) break; ST.cur = ST.q.shift(); stStart(ST.cur) }
    const e = ST.cur, t = Math.max(0, now - e.t0);
    if (e.t == 'move') {
      const v = e.v, p = e.leap ? Math.min(1, t / e.wait) : Math.min(e.path.length - 1, t / e.seg), i = Math.min(e.path.length - 2, Math.floor(p)), f = p - i, a = e.path[i], b = e.path[i + 1];
      if (b) { v.x = a[0] + (b[0] - a[0]) * f; v.y = a[1] + (b[1] - a[1]) * f; v.face = facing(b[0] - a[0], b[1] - a[1], v.face); v.dy = e.leap ? -Math.sin(p * Math.PI) * 34 : 0 }
      if (t >= e.wait) { v.x = e.to[0]; v.y = e.to[1]; v.dy = 0; setAnim(v, 'i') }
    }
    if (t < e.wait) break;
    ST.cur = null; if (!ST.q.length) { stSettle(); break }
  }
}

// ---- drawing ----
const ctxView = () => ST.view || {x:0, y:0, w:ST.W, h:ST.H};
function diamond(c, x, y, s = 1){ const h = s / 2; c.beginPath(); [[-h, -h], [h, -h], [h, h], [-h, h]].forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](isoX(x + a, y + b), isoY(x + a, y + b))); c.closePath() }
const MAPIMG = {};
function stDraw(now){
  const c = ST.cx, vw = ctxView(), sc = ST.cv.width / vw.w;
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#05080d'; c.fillRect(0, 0, ST.cv.width, ST.cv.height);
  c.setTransform(sc, 0, 0, sc, -vw.x * sc, -vw.y * sc); c.imageSmoothingEnabled = Math.abs(sc - Math.round(sc)) > .01;
  const m = ST.map || 'desert'; camGround(c, m);
  // grid and highlights
  const pulse = .5 + .5 * Math.sin(now / 260), light = m == 'temple' || m == 'desert' || m == 'dantooine';
  c.lineWidth = 1; c.strokeStyle = m == 'starforge' ? 'rgba(255,96,84,.55)' : m == 'forest' ? 'rgba(12,28,6,.62)' : light ? 'rgba(40,22,8,.42)' : 'rgba(210,235,255,.24)'; c.beginPath();
  for (let i = -.5; i < 8; i++) { c.moveTo(isoX(i, -.5), isoY(i, -.5)); c.lineTo(isoX(i, 7.5), isoY(i, 7.5)); c.moveTo(isoX(-.5, i), isoY(-.5, i)); c.lineTo(isoX(7.5, i), isoY(7.5, i)) }
  c.stroke();
  const quiet = stBusy();
  ST.btns.forEach(b => {
    const x = +b.dataset.x, y = +b.dataset.y, L = b.classList, f = (fill, line, s = .94, w = 1.5) => { diamond(c, x, y, s); if (fill) { c.fillStyle = fill; c.fill() } if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke() } };
    if (L.contains('cp-haz')) { f('rgba(255,90,0,.38)', 'rgba(255,150,40,.95)'); if (!occ(x, y)) emoji(c, '🔥', isoX(x, y), isoY(x, y) + 6, 18) }
    if (L.contains('cp-cap')) { f('rgba(120,225,255,.25)', 'rgba(159,232,255,.9)'); if (!occ(x, y)) emoji(c, '⛓', isoX(x, y), isoY(x, y) + 6, 18) }
    if (!quiet) {
      if (L.contains('m')) f(`rgba(40,235,170,${.2 + pulse * .1})`, 'rgba(120,255,210,.8)');
      if (L.contains('a')) f(`rgba(255,50,70,${.3 + pulse * .22})`, 'rgba(255,130,140,1)', .94, 2);
      if (L.contains('range-target')) f(`rgba(255,200,60,${.25 + pulse * .2})`, 'rgba(255,220,110,1)', .94, 2);
    }
    if (b.matches(':focus-visible')) f(null, '#fff', .9, 2);
  });
  if (ST.hover) { diamond(c, ST.hover[0], ST.hover[1], .94); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.5; c.stroke() }
  if (G.dsAt) emoji(c, '🗡', isoX(...G.dsAt), isoY(...G.dsAt) + 7 + Math.sin(now / 400) * 2, 20);
  const V = [...ST.vis.values()].filter(v => !v.gone).sort((a, b) => depth(a.x, a.y) - depth(b.x, b.y) || isoX(a.x, a.y) - isoX(b.x, b.y) || a.id - b.id);
  V.forEach(v => ring(c, v, now)); V.forEach(v => unit(c, v, now));
  ST.fx = ST.fx.filter(f => now - f.t0 < f.dur);
  ST.fx.forEach(f => { if (now >= f.t0) effect(c, f, (now - f.t0) / f.dur, now) });
  V.forEach(v => plate(c, v));
  ST.fx.forEach(f => { if (f.k == 'txt') floatText(c, f, (now - f.t0) / f.dur) });
}
const TEAMCOL = ['#5cb8ff', '#ff5468'];
const shownTeam = v => sideOf(v.team);                       // colours follow Light and Dark, even in the Dark Side campaign
function emoji(c, s, x, y, n){ c.font = n + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(s, x, y) }
function ring(c, v, now){
  if (v.dead) return; const X = isoX(v.x, v.y), Y = isoY(v.x, v.y), u = v.u, sel = G.sel === u, used = u.used || u.st.stun;
  c.globalAlpha = v.a * (used ? .45 : .95); c.beginPath(); c.ellipse(X, Y, 28, 14, 0, 0, 7); c.fillStyle = shownTeam(v) ? 'rgba(255,60,80,.2)' : 'rgba(60,150,255,.2)'; c.fill(); c.lineWidth = 2; c.strokeStyle = TEAMCOL[shownTeam(v)]; c.stroke();
  if (sel) { const p = 1 + .08 * Math.sin(now / 180); c.globalAlpha = 1; c.beginPath(); c.ellipse(X, Y, 34 * p, 17 * p, 0, 0, 7); c.lineWidth = 2.5; c.strokeStyle = '#ffd25e'; c.stroke() }
  c.globalAlpha = 1;
}
function curFrame(v, s, now){
  let an = s.meta[v.anim] ? v.anim : 'i'; const m = s.meta[an], n = m[2]; let i; const t = now - v.t0;
  if (v.dur && v.anim != 'd') { if (t >= v.dur) { setAnim(v, 'i'); return curFrame(v, s, now) } i = Math.min(n - 1, Math.floor(t / v.dur * n)) }
  else if (v.anim == 'd') i = Math.min(n - 1, Math.floor(t / (v.dur || 900) * n));
  else if (an == 'w') i = Math.floor(t / 1000 / Math.max(.05, Math.min(.09, m[3]))) % n;
  else { if (v.u.st.stun && !v.dead) return ['i', 0]; i = Math.floor(t / 1000 / Math.max(.12, m[3])) % n }
  return [an, i];
}
function unit(c, v, now){
  const X = isoX(v.x, v.y), Y = isoY(v.x, v.y) + v.dy;
  if (v.inT) { v.a = Math.min(1, (now - v.inT) / 350); if (v.a >= 1) v.inT = 0 }
  if (v.dead) { const t = now - v.dieT, hold = v.ben ? 100 : v.u.d.troop ? 1100 : v.u.d.token ? 0 : 2600, fade = 900; v.a = t < hold ? 1 : Math.max(0, 1 - (t - hold) / fade); if (!v.a) { v.gone = 1; return } }
  c.globalAlpha = v.a; v.box = null;
  if (v.d.token && !v.d.troop && !FBSPR.need(spriteName(v.d))) { floatingSaber(c, v, X, Y, now); c.globalAlpha = 1; return }
  const name = spriteName(v.d), s = FBSPR.need(name);
  if (!s) {      // still loading: show the portrait in a circle
    const p = portrait(v.d.img); c.save(); c.beginPath(); c.arc(X, Y - 24, 19, 0, 7); c.fillStyle = '#122033'; c.fill(); c.clip(); if (p) c.drawImage(p, X - 19, Y - 43, 38, 38); c.restore();
    v.box = [X - 19, Y - 43, 38, 45]; c.globalAlpha = 1; return;
  }
  const [an, i] = curFrame(v, s, now), face = seenFace(v.face), flip = face > 4, a0 = flip ? 8 - face : face, fix = (SPRITE_ANGLES[name] || {})[an], ang = fix ? fix[a0] : a0;
  const look = v.hitT && now - v.hitT < 130 ? 'hit' : (v.u.used || v.u.st.stun) && !v.dead && v.anim == 'i' && G.sel !== v.u && !stBusy() ? 'used' : '';
  const f = FBSPR.frame(name, an, ang * s.meta[an][2] + i, shownTeam(v), look, spriteTint(v.d)); if (!f) { c.globalAlpha = 1; return }
  const hov = v.d.token && !v.d.troop, lift = hov ? Math.sin(now / 350 + v.id) * 3 : 0;            // Traya's lightsabers hover
  if (hov) { c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(X, Y, 12 - lift, 5 - lift * .4, 0, 0, 7); c.fill() }
  const big = BIG * (SPRITE_SCALE[name] || 1);
  const jx = v.hitT && now - v.hitT < 220 ? Math.sin(now / 18) * 2.5 : 0;
  c.save(); c.translate(Math.round(X + jx), Math.round(Y + lift)); c.scale(flip ? -big : big, big); c.drawImage(f.c, -f.cx, -f.cy); c.restore();
  if (v.anim != 'a') v.box = [X - 17, Y - 66, 34, 74]; else v.box = [X - 20, Y - 66, 40, 74];
  if (v.u.d.k.includes('proj') || v.u.st.barrier || v.u.st.orb) { c.globalAlpha = .3 + .12 * Math.sin(now / 300); c.beginPath(); c.ellipse(X, Y - 30, 25, 40, 0, 0, 7); c.strokeStyle = v.u.st.orb ? '#ffb45e' : '#9fe0ff'; c.lineWidth = 1.5; c.stroke() }
  if (v.u.st.stun && !v.dead) for (let k = 0; k < 3; k++) { const a = now / 320 + k * 2.09; c.globalAlpha = 1; c.fillStyle = '#ffe27a'; c.font = '9px system-ui'; c.textAlign = 'center'; c.fillText('★', X + Math.cos(a) * 13, Y - 66 + Math.sin(a) * 4) }
  c.globalAlpha = 1;
}
function floatingSaber(c, v, X, Y, now){
  const b = Math.sin(now / 350 + v.id) * 3, a = Math.sin(now / 600 + v.id) * .35 - .5, swing = v.anim == 'a' && now - v.t0 < 600 ? (now - v.t0) / 600 * 6.28 : 0; if (swing === 0 && v.anim == 'a') setAnim(v, 'i');
  c.save(); c.translate(X, Y - 24 + b); c.rotate(a + swing); c.lineCap = 'round';
  c.strokeStyle = 'rgba(190,90,255,.45)'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -28); c.stroke(); c.strokeStyle = '#f6e6ff'; c.lineWidth = 2.5; c.stroke(); c.strokeStyle = '#8d939c'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 10); c.stroke(); c.restore();
  v.box = [X - 14, Y - 52, 28, 56];
}
function outlined(c, s, x, y, col, w = 3){ c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y) }
function plate(c, v){
  if (v.dead || v.a < .5) return; const u = v.u, X = Math.round(isoX(v.x, v.y)), Y = Math.round(isoY(v.x, v.y) + v.dy) - 78, W = 42, r = Math.max(0, Math.min(1, v.hp / v.d.h));
  c.fillStyle = 'rgba(0,0,0,.8)'; c.fillRect(X - W / 2 - 1, Y - 1, W + 2, 6); c.fillStyle = r > .5 ? '#4fdc74' : r > .25 ? '#f2b63c' : '#f0483f'; c.fillRect(X - W / 2, Y, W * r, 4);
  if (v.d.bk && v.bk > 0) { c.fillStyle = 'rgba(0,0,0,.8)'; c.fillRect(X - W / 2 - 1, Y - 5, W + 2, 4); c.fillStyle = '#cfd8e3'; c.fillRect(X - W / 2, Y - 4, W * Math.min(1, v.bk / v.d.bk), 2) }
  c.font = '700 12px "Chakra Petch",system-ui,sans-serif'; c.textAlign = 'center'; outlined(c, String(Math.max(0, v.hp)), X, Y + 7, '#fff');
  const g = ST.marks && ST.marks.get(u.id), ic = (isT(u) ? '🎯' : '') + (dsHolder() === u ? '🗡' : ''); let top = Y - (v.d.bk && v.bk > 0 ? 8 : 4);
  c.font = '700 9px system-ui,sans-serif'; if (g) { if (g[0]) { c.textAlign = 'right'; outlined(c, '▲' + (g[0] > 1 ? g[0] : ''), X - W / 2 - 3, Y + 6, '#6dffa5', 2.5) } if (g[1]) { c.textAlign = 'left'; outlined(c, '▼' + (g[1] > 1 ? g[1] : ''), X + W / 2 + 3, Y + 6, '#ff7b85', 2.5) } }
  if (ic) { emoji(c, ic, X, top - 1, 12); top -= 14 }
  if (G.sel === u || (ST.hover && occ(ST.hover[0], ST.hover[1]) === u)) { c.font = '700 12px "Chakra Petch",system-ui,sans-serif'; c.textAlign = 'center'; outlined(c, u.d.n.replace(/^The [^(]*\((.*)\)$/, '$1').replace(/ \(.*/, ''), X, top - 1, shownTeam(v) ? '#ffb3ba' : '#bfe2ff', 3.5) }
}
function floatText(c, f, p){
  const X = isoX(f.v.x, f.v.y), Y = isoY(f.v.x, f.v.y) - 84 - p * 26 - f.n * 15; c.globalAlpha = p > .7 ? (1 - p) / .3 : 1;
  c.font = `700 ${f.big ? 21 : 14}px "Chakra Petch",system-ui,sans-serif`; c.textAlign = 'center'; outlined(c, f.text, X, Y, f.col, 4); c.globalAlpha = 1;
}
function effect(c, f, p, now){
  c.save(); c.lineCap = 'round';
  if (f.k == 'spark') { const X = isoX(f.x, f.y), Y = isoY(f.x, f.y) - 34; for (let i = 0; i < 9; i++) { const a = f.seed + i * 2.4, r = 5 + p * (15 + (i * 7) % 13); c.globalAlpha = 1 - p; c.strokeStyle = f.blue ? '#c9ecff' : i % 2 ? '#fff0a8' : '#ff8d3c'; c.lineWidth = 2; c.beginPath(); c.moveTo(X + Math.cos(a) * r * .6, Y + Math.sin(a) * r * .5); c.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r * .8); c.stroke() } }
  else if (f.k == 'glow') { const X = isoX(f.v.x, f.v.y), Y = isoY(f.v.x, f.v.y); for (let i = 0; i < 2; i++) { const q = (p + i * .35) % 1; c.globalAlpha = (1 - p) * (1 - q); c.strokeStyle = `rgb(${f.col})`; c.lineWidth = 2.5; c.beginPath(); c.ellipse(X, Y - q * 62, 27, 12, 0, 0, 7); c.stroke() } }
  else if (f.a) {
    const [ax, ay] = mid(f.a), [bx, by] = mid(f.b), d = Math.hypot(bx - ax, by - ay) || 1;
    if (f.k == 'light') for (let k = 0; k < 4; k++) {
      c.beginPath(); c.moveTo(ax, ay); const n = Math.max(4, Math.round(d / 16)); for (let i = 1; i < n; i++) { const t = i / n, j = (Math.random() - .5) * 20; c.lineTo(ax + (bx - ax) * t - (by - ay) / d * j, ay + (by - ay) * t + (bx - ax) / d * j) } c.lineTo(bx + (Math.random() - .5) * 14, by + (Math.random() - .5) * 26);
      c.globalAlpha = (k ? .9 : .4) * (1 - p * .5); c.strokeStyle = k ? (f.green ? '#d6ffd0' : '#eaf6ff') : (f.green ? '#46ff5d' : '#6fa8ff'); c.lineWidth = k ? 1.3 : 6; c.stroke();
    }
    else if (f.k == 'bolt') { const t = p, u = Math.max(0, p - 22 / d); c.strokeStyle = shownTeam(f.a) ? 'rgba(255,60,50,.5)' : 'rgba(70,170,255,.5)'; c.lineWidth = 7; c.beginPath(); c.moveTo(ax + (bx - ax) * u, ay + (by - ay) * u); c.lineTo(ax + (bx - ax) * t, ay + (by - ay) * t); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke() }
    else if (f.k == 'throw') { c.translate(ax + (bx - ax) * p, ay + (by - ay) * p); c.rotate(now / 45); c.strokeStyle = 'rgba(255,50,50,.5)'; c.lineWidth = 7; c.beginPath(); c.moveTo(-15, 0); c.lineTo(15, 0); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.stroke() }
    else if (f.k == 'whip') { c.strokeStyle = 'rgba(255,120,60,.9)'; c.lineWidth = 3; c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo((ax + bx) / 2, (ay + by) / 2 - 34 * (1 - p), ax + (bx - ax) * Math.min(1, p * 1.6), ay + (by - ay) * Math.min(1, p * 1.6)); c.stroke() }
    else if (f.k == 'force') { for (let i = 0; i < 3; i++) { const t = Math.min(1, Math.max(0, p * 1.3 - i * .13)), X = ax + (bx - ax) * t, Y = ay + (by - ay) * t; c.globalAlpha = .55 * (1 - p * .6); c.strokeStyle = shownTeam(f.a) ? '#ffc4c9' : '#cbeaff'; c.lineWidth = 2; c.beginPath(); c.ellipse(X, Y, 7 + i * 4, 13 + i * 5, Math.atan2(by - ay, bx - ax), 0, 7); c.stroke() } }
  }
  c.restore();
}

// ---- wiring it into the page ----
// a new random battlefield for every battle; online, the one the host picked (it travels with the match start in js/net.js)
function stMap(){
  if (NET && NET.start && mapOk(NET.start.map)) ST.lastMap = NET.start.map; else if (ST.mapG !== G) ST.lastMap = mapRandom();
  ST.mapG = G; return ST.lastMap;
}
function stSize(){
  const b = ST.cv.parentNode; if (!b) return; const w = b.clientWidth; if (!w) return;
  ST.base = w < 640 ? {x:236, y:112, w:808, h:506} : {x:172, y:76, w:936, h:562};
  camView(); b.style.aspectRatio = ST.base.w + '/' + ST.base.h;
  const k = Math.max(1, Math.min(3, Math.ceil(w * (devicePixelRatio || 1) / ST.base.w - .05))), W = ST.base.w * k, H = ST.base.h * k;
  if (ST.cv.width != W || ST.cv.height != H) { ST.cv.width = W; ST.cv.height = H }
}
function stPick(e){
  const r = ST.cv.getBoundingClientRect(), v = ctxView(), px = v.x + (e.clientX - r.left) / r.width * v.w, py = v.y + (e.clientY - r.top) / r.height * v.h, t = tileAt(px, py);
  const spot = t && ST.btns[t[0] + t[1] * 8]; if (spot && spot.classList.contains('m')) return t;                  // a square you can move to wins over the character standing in front of it
  const L = [...ST.vis.values()].filter(q => !q.dead && !q.gone && q.box && px >= q.box[0] && px <= q.box[0] + q.box[2] && py >= q.box[1] && py <= q.box[1] + q.box[3]).sort((a, b) => depth(b.x, b.y) - depth(a.x, a.y));
  const own = t && L.find(q => q.u.x == t[0] && q.u.y == t[1]), tg = G.mode == 'tg' && L.find(q => G.tg.includes(q.u)), q = tg || own || (t && occ(t[0], t[1]) ? null : L[0]);
  return q ? [q.u.x, q.u.y] : t;
}
function stAfterRender(){
  const b = document.querySelector('.board'); document.body.classList.toggle('in-battle', !!G); document.title = document.title.replace('Force Battles', 'Force Battles 2').replace('2 2', '2');
  if (!G || !b) { ST.btns = null; ST.hover = null; if (!G) { ST.g = null; ST.q = []; ST.cur = null; ST.idle = [] } return }
  if (!ST.cv) { ST.cv = document.createElement('canvas'); ST.cv.className = 'stage'; ST.cv.setAttribute('aria-hidden', 'true'); ST.cx = ST.cv.getContext('2d') }
  if (ST.g !== G) stReset(); else stSync();
  b.prepend(ST.cv); ST.btns = [...b.querySelectorAll('.c')]; stSize();
  ST.btns.forEach(q => q.removeAttribute('title')); stPlace();
  ST.marks = new Map(live().map(u => { const g = stGroups(u); return [u.id, [g.good.length, g.bad.length]] }));
  camUi(b);
  b.onclick = e => { if (e.target.closest('.cam') || e.target.closest('.c')) return; const t = stPick(e); if (!t) return; if (stBusy()) { if (typeof aiTurn == 'function' && aiTurn()) return; stFlush() } cell(t[0], t[1]) };
  b.onpointermove = e => { if (e.pointerType == 'touch' || ST.tw) return; const t = e.target.closest('.cam') ? null : stPick(e); ST.hover = t; b.style.cursor = t ? 'pointer' : '' };
  b.onpointerleave = () => { ST.hover = null };
  if (!ST.raf) { ST.raf = 1; requestAnimationFrame(stLoop) }
}
function stLoop(){
  if (!G || !ST.cv || !ST.cv.isConnected || !ST.btns) { ST.raf = 0; return }
  const now = performance.now(); try { stStep(now); camStep(now); stDraw(now) } catch (e) { console.error('Battlefield:', e); ST.cur = null }
  requestAnimationFrame(stLoop);
}
addEventListener('resize', () => { if (G && ST.cv && ST.cv.isConnected) stSize() });
// browsers pause animation in background tabs: don't let the computer or the queue wait for a tab nobody is looking at
document.addEventListener('visibilitychange', () => { if (document.hidden && stBusy()) stFlush() });
setInterval(() => { if (document.hidden && stBusy()) stFlush() }, 500);

// ---- the camera ----
// Turning swings the view a quarter turn to the next corner. Zooming goes in three steps. While zoomed in, pushing the mouse into a
// corner of the battlefield (or holding a corner arrow on a touch screen) slides the view that way. It only changes what this
// player sees: nothing is sent to the opponent and the rules never look at it.
const ZOOMS = [1, 1.5, 2], camCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const camSide = () => NET ? NET.me || 0 : typeof aiOn == 'function' && aiOn() ? 1 - AI.side : 0;      // whose characters start at the bottom
function camHome(){ ST.camG = G; ST.turn = ST.rv = camSide() ? 2 : 0; ST.tw = null; ST.zoom = ST.zt = 1; ST.zf = null; ST.cx0 = ST.cy0 = null; ST.corner = null }
function camReset(){ const h = camSide() ? 2 : 0, d = ((h - ST.turn) % 4 + 4) % 4; if (d) camTurn(d == 3 ? -1 : d); camZoom(-9) }
function camTurn(n){
  if (!G || !ST.btns) return; ST.turn += n; ST.hover = null; for (let k = 0; k < 4; k++) mapImg(ST.map, k);
  if (camCalm()) { ST.rv = ST.turn; return stPlace() }
  ST.tw = {from:ST.rv, t0:performance.now(), dur:420 + 160 * (Math.abs(ST.turn - ST.rv) - 1)};
}
function camZoom(n, at){
  if (!G || !ST.base) return; const i = ZOOMS.indexOf(ST.zt), z = ZOOMS[Math.max(0, Math.min(ZOOMS.length - 1, i + n))]; if (z == ST.zt) return false;
  ST.zt = z; ST.zf = at || null; if (camCalm()) ST.zoom = z; camBar(); return true;
}
function camView(){
  const b = ST.base; if (!b) return; const w = b.w / ST.zoom, h = b.h / ST.zoom;
  if (ST.cx0 == null) { ST.cx0 = b.x + b.w / 2; ST.cy0 = b.y + b.h / 2 }
  ST.cx0 = Math.max(b.x + w / 2, Math.min(b.x + b.w - w / 2, ST.cx0)); ST.cy0 = Math.max(b.y + h / 2, Math.min(b.y + b.h - h / 2, ST.cy0));
  ST.view = {x:ST.cx0 - w / 2, y:ST.cy0 - h / 2, w, h};
}
function camStep(now){
  const dt = Math.min(60, now - (ST.camT || now)); ST.camT = now; let moved = false;
  if (ST.tw) {
    const p = Math.min(1, (now - ST.tw.t0) / ST.tw.dur), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2; ST.rv = ST.tw.from + (ST.turn - ST.tw.from) * e; moved = true;
    if (p >= 1) { ST.turn = ST.rv = ((ST.turn % 4) + 4) % 4; ST.tw = null }
  }
  if (ST.zoom != ST.zt) {
    const f = ST.zf, o = ST.view, d = ST.zt - ST.zoom, z = Math.abs(d) < .01 ? ST.zt : ST.zoom + d * Math.min(1, dt / 70); ST.zoom = z; moved = true;
    if (f && o) { const w = ST.base.w / z, h = ST.base.h / z; ST.cx0 = o.x + o.w * f[0] - w * f[0] + w / 2; ST.cy0 = o.y + o.h * f[1] - h * f[1] + h / 2 }      // keep the spot under the mouse still
  }
  if (ST.corner && ST.zt > 1) { const v = dt * .42 / Math.sqrt(ST.zoom); ST.cx0 += ST.corner[0] * v; ST.cy0 += ST.corner[1] * v * .6; moved = true }
  if (moved) { camView(); if (!ST.tw) stPlace() }
}
// put the invisible squares under what is drawn
function stPlace(){
  if (!ST.btns || !ST.view) return; const vw = ST.view;
  ST.btns.forEach(q => { const x = +q.dataset.x, y = +q.dataset.y; q.style.cssText = `left:${(isoX(x, y) - 48 - vw.x) / vw.w * 100}%;top:${(isoY(x, y) - 24 - vw.y) / vw.h * 100}%;width:${96 / vw.w * 100}%;height:${48 / vw.h * 100}%` });
}
function mapImg(m, k){ const f = m + (k ? '-' + k : ''); if (!MAPIMG[f]) { MAPIMG[f] = new Image(); MAPIMG[f].src = `sprites/map-${f}.webp` } return MAPIMG[f].complete && MAPIMG[f].naturalWidth ? MAPIMG[f] : null }
// the painted battlefield for this corner; mid-turn, the two nearest ones swing round with the board and fade into each other
function camGround(c, m){
  const at = Math.floor(ST.rv + 1e-6), f = ST.rv - at, one = (k, a, al) => {
    const im = mapImg(m, ((k % 4) + 4) % 4); if (!im || al <= 0) return; c.save(); c.globalAlpha = al;
    if (Math.abs(a) > 1e-4) { const A = a * Math.PI / 2, C = Math.cos(A), S = Math.sin(A), X = ST.OX, Y = ST.OY + 192; c.translate(X, Y); c.transform(C, -S / 2, S * 2, C, 0, 0); c.translate(-X, -Y) }
    c.drawImage(im, 0, 0); c.restore();
  };
  one(at, f, 1); if (f > 1e-4) one(at + 1, f - 1, Math.max(0, Math.min(1, (f - .25) * 2)));
}
function camUi(b){
  if (!ST.ui) {
    const bar = document.createElement('div'); bar.className = 'cam cam-bar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Camera');
    bar.innerHTML = [['camTurn(-1)', '↶', 'Turn the camera left (Q)'], ['camTurn(1)', '↷', 'Turn the camera right (E)'], ['camZoom(-1)', '−', 'Zoom out (-)'], ['camZoom(1)', '+', 'Zoom in (+)'], ['camReset()', '⌂', 'Back to your side (Home)']].map(([f, t, l]) => `<button onclick="${f}" title="${l}" aria-label="${l}">${t}</button>`).join('');
    ST.ui = [bar, ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => { const q = document.createElement('div'); q.className = `cam cam-corner ${y < 0 ? 't' : 'b'}${x < 0 ? 'l' : 'r'}`; q.dataset.c = x + ',' + y; q.setAttribute('aria-hidden', 'true'); return q })];
  }
  b.append(...ST.ui); camBar();
  b.onwheel = e => { if (e.ctrlKey || !e.deltaY || (e.deltaY < 0 && ST.zt == 1 && scrollY > 4)) return; const now = Date.now(); if (now - (ST.wheelT || 0) < 160) return ST.zt > 1 && e.preventDefault(); const r = ST.cv.getBoundingClientRect(); if (camZoom(e.deltaY < 0 ? 1 : -1, [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height])) ST.wheelT = now; else if (e.deltaY > 0) return; e.preventDefault() };
}
function camBar(){ if (!ST.ui) return; const B = ST.ui[0].children; B[2].disabled = ST.zt == ZOOMS[0]; B[3].disabled = ST.zt == ZOOMS[ZOOMS.length - 1]; if (ST.zt == 1) ST.corner = null; ST.ui.slice(1).forEach(q => q.classList.toggle('on', ST.zt > 1)) }
(function camInput(){
  const find = e => { const q = G && ST.zt > 1 && document.elementFromPoint(e.clientX, e.clientY), c = q && q.closest && q.closest('.cam-corner'); ST.corner = c ? c.dataset.c.split(',').map(Number) : null };
  document.addEventListener('pointermove', e => { if (e.pointerType != 'touch' || ST.corner) find(e) });
  document.addEventListener('pointerdown', e => { if (e.pointerType == 'touch') find(e) });
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, e => { if (e.pointerType == 'touch') ST.corner = null }));
  document.documentElement.addEventListener('pointerleave', () => { ST.corner = null }); addEventListener('blur', () => { ST.corner = null });
  document.addEventListener('keydown', e => {
    if (!G || !ST.btns || e.ctrlKey || e.metaKey || e.altKey || UX.guideOpen || (e.target.closest && e.target.closest('input,select,textarea'))) return;
    const k = e.key.toLowerCase(), f = {q:() => camTurn(-1), e:() => camTurn(1), '+':() => camZoom(1), '=':() => camZoom(1), '-':() => camZoom(-1), home:camReset}[k]; if (f) { e.preventDefault(); f() }
  });
})();
