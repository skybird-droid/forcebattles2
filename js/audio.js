// Sound and music from Star Wars Galactic Battlegrounds. Loaded after stage.js.
// Only listens: it never changes game state and never uses the game's random numbers.
const SND = {raw:{}, buf:{}, mod:new Set(), voice:null, lastTalk:0, atk:null, sel:null, track:null, el:null, mood:'', order:[],
  vol:Object.assign({music:.45, fx:.7, voice:.9}, (() => { try { return JSON.parse(localStorage.getItem('fb2-audio')) || {} } catch (e) { return {} } })())};
function fbSoundPack(p){ Object.assign(SND.raw, p) }
function fbModSounds(l){ l.forEach(i => SND.mod.add(i)) }
const sndRnd = l => l[Math.floor(Math.random() * l.length)];
const sndQuiet = () => UX.mute || UX.silent;
function sndBuffer(id){
  if (SND.buf[id]) return SND.buf[id];
  const s = SND.raw[id], a = ac(); if (!s || !a) return null;
  const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return SND.buf[id] = a.decodeAudioData(u.buffer).catch(() => null);
}
// plays one numbered sound; returns a handle with stop()
function sndPlay(id, vol, rate, delay){
  const h = {dead:false, stop(){ h.dead = true; if (h.end) h.end() }}; if (id == null || vol <= 0) return h;
  if (SND.mod.has(id)) {
    const go = () => { if (h.dead) return; const e = new Audio(`sounds/mod/${id}.wav`); e.volume = Math.min(1, vol); e.preservesPitch = false; e.playbackRate = rate || 1; h.end = () => e.pause(); e.play().catch(() => {}) };
    delay ? setTimeout(go, delay * 1000) : go(); return h;
  }
  const a = ac(), p = sndBuffer(id); if (!a || !p) return h; if (a.state == 'suspended') a.resume(); const at = a.currentTime + (delay || 0);
  p.then(b => {
    if (!b || h.dead) return; const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = vol; s.connect(g); g.connect(a.destination); s.start(Math.max(at, a.currentTime));
    h.end = () => { try { g.gain.setTargetAtTime(0, a.currentTime, .03); s.stop(a.currentTime + .15) } catch (e) {} };
  });
  return h;
}
const sndFx = (id, vol = 1, rate, delay) => sndQuiet() ? null : sndPlay(Array.isArray(id) ? sndRnd(id) : id, vol * SND.vol.fx, rate, delay);
const sndMod = k => (MOD_FX[k] || []).filter(i => SND.mod.has(i));

// ---- voices ----
function sndLines(name, kind){
  const v = VOICE_FOR[name]; if (!v) return [];
  const m = v[1] == null ? [] : VOICE_SETS[v[1]][kind].filter(i => SND.mod.has(i));
  return m.length ? m : VOICE_SETS[v[0]][kind];
}
function sndSay(d, kind, delay){
  if (sndQuiet() || !d) return; const l = sndLines(d.n, kind); if (!l.length) return;
  const now = Date.now(); if (kind == 1 && now - SND.lastTalk < 2600) return; if (kind != 2) SND.lastTalk = now;
  let id = sndRnd(l); if (l.length > 1 && id === d._line) id = sndRnd(l.filter(i => i !== id)); d._line = id;
  if (kind != 2 && SND.voice) SND.voice.stop();
  const h = sndPlay(id, SND.vol.voice * (kind == 2 ? .8 : 1), 1, delay); if (kind != 2) SND.voice = h;
}

// ---- fighting ----
function sndSwing(kind, v){
  const n = v ? v.d.n : '', r = .92 + Math.random() * .18;
  if (!kind && v && (v.d.k.includes('blast') || v.d.k.includes('pistol'))) kind = 'bolt';
  if (kind == 'bolt') return sndFx(n == 'Canderous Ordo' ? 8336 : [5327, 8347], .75, r);
  if (kind == 'light') return sndFx(8327, .9);
  if (kind == 'force') return sndFx(sndMod('push').length ? sndMod('push') : 8762, 1, r);
  if (kind == 'whip' || n.startsWith('Lumiya')) return sndFx(sndMod('whip').length ? sndMod('whip') : 8766, .9, r * 1.15);
  if (kind == 'throw' && sndMod('throw').length) return sndFx(sndMod('throw'), .9);
  const m = n == 'Kylo Ren' && sndMod('kylo').length ? sndMod('kylo') : sndMod('saber');
  sndFx(m.length ? m : Math.random() < .3 ? 8765 : 8766, .9, r);
}
globalThis.uxSound = function(n){
  if (sndQuiet()) return;
  if (n == 'dmg') sndFx([8932, 10086, 10087], .55, .95 + Math.random() * .15);
  else if (n == 'block') sndFx(8931, .4, 1.25 + Math.random() * .2);
  else if (n == 'stun') sndFx(8934, .5, 1.1);
  else if (n == 'heal') sndFx(8318, .7);
  else if (n == 'turn') sndFx(50322, .5);
  else if (n == 'win' || n == 'lose') { const f = () => sndMusic(n == 'win' ? 'victory' : 'defeat'); typeof stIdle == 'function' ? stIdle(f) : f() }
  // 'dead' is the character's own cry, played from stStart
};
ST.sound = globalThis.uxSound;
globalThis.stSwing = kind => sndSwing(kind, SND.atk);
{
  const start0 = globalThis.stStart;
  globalThis.stStart = function(e){
    if (e.t == 'atk') SND.atk = e.v;
    start0(e); if (sndQuiet()) return;
    if (e.t == 'atk' && Math.random() < .45) sndSay(e.v.d, 1);
    else if (e.t == 'cast') { if (Math.random() < .5) sndSay(e.v.d, 1); if (LIGHTNING.has(e.key) || e.to) setTimeout(() => sndSwing(LIGHTNING.has(e.key) ? 'light' : 'force', e.v), 180); else sndFx(8765, .6) }
    else if (e.t == 'move' && Math.random() < .35) sndSay(e.v.d, 1);
    else if (e.t == 'dead') sndSay(e.v.d, 2);
  };
  // picking a character makes them answer
  const render0 = globalThis.render;
  globalThis.render = function(...a){
    const r = render0.apply(this, a), s = G && G.sel || null;
    if (s && s !== SND.sel && G.win == null && mine()) sndSay(s.d, 0);
    SND.sel = s; sndMood(); return r;
  };
}

// ---- music ----
const MUSIC = {menu:['menu-1', 'menu-2'], battle:['battle-1', 'battle-2', 'battle-3', 'battle-4'], victory:['victory'], defeat:['defeat']};
function sndMood(){
  const m = G ? (G.win == null ? 'battle' : '') : 'menu'; if (m && m != SND.mood && !(m == 'menu' && (SND.mood == 'victory' || SND.mood == 'defeat') && SND.el && !SND.el.ended && Date.now() - SND.since < 4000)) sndMusic(m);
}
function sndMusic(mood){ SND.mood = mood; SND.since = Date.now(); const l = MUSIC[mood].slice(); if (mood == 'battle') l.sort(() => Math.random() - .5); SND.order = l; sndNext() }
function sndNext(){
  const old = SND.el; if (old) { let v = old.volume; const t = setInterval(() => { v -= .04; if (v <= 0) { clearInterval(t); old.pause(); old.removeAttribute('src') } else old.volume = v }, 50) }
  const t = SND.order.shift(); if (!t) { SND.el = null; return } if (SND.mood == 'menu' || SND.mood == 'battle') SND.order.push(t);
  const e = SND.el = new Audio(`music/${t}.mp3`); SND.track = t; e.volume = sndMusicVol(); e.onended = () => { if (SND.el === e) { SND.el = null; sndNext() } }; sndWake();
}
const sndMusicVol = () => UX.mute ? 0 : Math.min(1, SND.vol.music * (SND.mood == 'battle' ? .75 : 1));
function sndWake(){ const e = SND.el; if (!e) return; if (UX.mute || SND.vol.music <= 0) e.pause(); else if (e.paused) e.play().catch(() => {}) }   // browsers only allow music after the first click
['pointerdown', 'keydown'].forEach(t => document.addEventListener(t, sndWake, true));
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (SND.el) SND.el.pause() } else sndWake() });
function sndSet(k, v){ SND.vol[k] = +v; try { localStorage.setItem('fb2-audio', JSON.stringify(SND.vol)) } catch (e) {} if (SND.el) SND.el.volume = sndMusicVol(); sndWake() }
function sndTest(k){ if (k == 'fx') sndSwing(); else if (k == 'voice') { const n = sndRnd(Object.keys(VOICE_FOR)); sndSay({n}, 0) } }
function sndPanel(){
  const row = (k, t) => `<label class="snd-row"><span>${t}</span><input type="range" min="0" max="1" step="0.05" value="${SND.vol[k]}" oninput="sndSet('${k}',this.value)" onchange="sndTest('${k}')"></label>`;
  return `${row('music', 'Music')}${row('fx', 'Effects')}${row('voice', 'Voices')}<button class="rts-btn small" onclick="uxMute();render()"><b>${UX.mute ? 'Turn sound on' : 'Mute everything'}</b></button>`;
}
{
  const mute0 = globalThis.uxMute, bar0 = globalThis.uxBar;
  globalThis.uxMute = function(){ mute0(); if (SND.el) SND.el.volume = sndMusicVol(); if (UX.mute && SND.voice) SND.voice.stop(); sndWake() };
  globalThis.uxBar = function(){
    bar0(); const b = document.getElementById('uxbar'); if (!b) return; const on = SND.vol.music > 0;
    b.insertAdjacentHTML('beforeend', `<button class="ux-btn" onclick="sndSet('music',SND.vol.music>0?0:.45);uxBar()" aria-label="${on ? 'Turn music off' : 'Turn music on'}" title="${on ? 'Music is on' : 'Music is off'}"><span class="snd-note${on ? '' : ' off'}">♫</span></button>`);
  };
}
// buttons click the way they do in Galactic Battlegrounds
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button,[role=button],summary'); if (b && !b.disabled && !b.classList.contains('c') && !b.closest('.board')) sndFx(50300, .5) }, true);
