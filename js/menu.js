// The main menu, built from the original Galactic Battlegrounds menu screen.
// Everything is placed on that screen's 800x600 grid. Hover an object or a line in the list, click to open the mode.
const RTS = {view:'home', hot:null, duel:null, raf:0};
const RTS_OBJ = {bowcaster:[0,355,141,169], guns:[217,356,177,147], sign:[71,84,185,90], satchel:[316,71,100,124], speaker:[152,517,214,74], skiff:[58,196,174,153], helmets:[278,210,138,80]};
const RTS_VIEW = {home:'Main Menu', news:'Updates', live:'Live Games', sound:'Sound and Music'};
const rtsPos = ([x, y, w, h]) => `left:${x / 8}%;top:${y / 6}%;width:${w / 8}%;height:${h / 6}%`;
const RTS_HELP = 'Point at an object or a command to see what it does.';
function rtsMenu(){
  const s = typeof loadSess == 'function' && !NET && loadSess(), fresh = UPDATES.length && !updSeen(), n = PUB.games.length;
  const line = (id, t, go, tag = '') => `<button class="rts-btn" data-rts="${id}" onclick="${go}"><b>${t}</b>${tag}</button>`;
  const back = `<button class="rts-btn small" onclick="rtsView('home')"><b>Back</b></button>`;
  const body = RTS.view == 'news' ? `<div class="rts-scroll">${UPDATES.slice(0, UPD_ALL ? 999 : 3).map(updEntry).join('')}${UPD_ALL ? '' : `<button class="rts-btn small" onclick="updToggle()"><b>All updates (${UPDATES.length})</b></button>`}</div>${back}`
    : RTS.view == 'live' ? `<div class="rts-scroll"><div id="gp-list">${pubListHtml(4)}</div></div><button class="rts-btn small" onclick="rtsGo(0)"><b>Browse public lobbies</b></button>${back}`
    : RTS.view == 'sound' ? `<div class="rts-scroll">${sndPanel()}</div>${back}`
    : `${s ? `<div class="rts-resume"><p>Match in progress: room ${esc(s.code)}, you are the ${s.me ? 'Dark' : 'Light'} Side.</p><button class="rts-btn small" onclick="netResume()"><b>Resume match</b></button><button class="rts-btn small" onclick="clearSess();render()"><b>Abandon</b></button></div>` : ''}
      <nav class="rts-list" aria-label="Game modes">${MENU_MODES.map((m, i) => line(m.id, m.title, `rtsGo(${i})`)).join('')}</nav>
      <nav class="rts-list rts-more" aria-label="More">${line('news', 'Updates', "rtsView('news')", fresh ? '<em>New</em>' : '')}${line('live', 'Live games', "rtsView('live')", `<i id="gp-count">${n}</i>`)}${line('sound', 'Sound and music', "rtsView('sound')")}</nav>`;
  requestAnimationFrame(rtsMount);
  return `<div class="rts"><div class="rts-scene">
      <img class="rts-bg" src="ui/menu.webp" alt=""><canvas class="rts-duel" width="1600" height="1200" aria-hidden="true"></canvas><img class="rts-bg" src="ui/objects.webp" alt="">
      ${MENU_MODES.map((m, i) => `<button class="rts-obj" data-rts="${m.id}" style="${rtsPos(RTS_OBJ[m.obj])};background-image:url(ui/${m.obj}.webp)" onclick="rtsGo(${i})" aria-label="${m.title}" tabindex="-1"></button>`).join('')}
      <button class="rts-obj" data-rts="sound" style="${rtsPos(RTS_OBJ.speaker)};background-image:url(ui/speaker.webp)" onclick="rtsView('sound')" aria-label="Sound and music" tabindex="-1"></button>
      <span class="rts-sign" aria-hidden="true">Holonet</span>
    </div>
    <h1 class="rts-logo"><i>Force</i><i>Battles <span>2</span></i></h1>
    <div class="rts-title" id="rts-title">${RTS_VIEW[RTS.view]}</div>
    <section class="rts-panel rts-${RTS.view}">${body}</section>
    <div class="rts-info" id="rts-info" aria-live="polite">${LOBBY.msg ? `<span class="err">${esc(LOBBY.msg)}</span>` : RTS_HELP}</div>
    <button class="rts-help" data-rts="help" onclick="uxGuide(0)">How to play</button>
  </div>`;
}
const RTS_MORE = {news:'What changed in the latest versions of the game.', live:'See who is waiting for an opponent or already in battle.', sound:'Set how loud the music, effects and voices are.', help:'Learn the rules, dice, abilities and special keywords.'};
function rtsGo(i){ RTS.view = 'home'; LOBBY.msg = ''; new Function(MENU_MODES[i].go)() }
function rtsView(v){ RTS.view = v; if (v == 'news') { try { localStorage.setItem(UPD_KEY, updId(UPDATES[0])) } catch (e) {} } render() }
function rtsHot(id){
  if (id === RTS.hot) return; RTS.hot = id;
  document.querySelectorAll('.rts [data-rts]').forEach(b => b.classList.toggle('hot', b.dataset.rts == id));
  const t = document.getElementById('rts-title'), p = document.getElementById('rts-info'); if (!t || !p) return;
  const m = MENU_MODES.find(m => m.id == id), note = m && (typeof m.note == 'function' ? m.note() : m.note);
  t.textContent = m ? m.title : id == 'help' ? 'How to Play' : RTS_VIEW[id] || RTS_VIEW[RTS.view];
  if (m) p.innerHTML = `${esc(m.desc)}<small>${esc(note)}</small>`; else p.textContent = RTS_MORE[id] || RTS_HELP;
  if (id && typeof sndFx == 'function' && SND.el && !SND.el.paused) sndFx(50338, .35);
}
['pointerover', 'focusin'].forEach(t => document.addEventListener(t, e => { if (!document.querySelector('.rts')) return; const b = e.target.closest && e.target.closest('.rts [data-rts]'); rtsHot(b ? b.dataset.rts : null) }));

// ---- the two fighters in the window ----
const RTS_WIN = [[112,95],[380,95],[398,130],[400,215],[338,285],[338,345],[296,350],[262,445],[126,444],[76,362]];
function rtsFighter(side, x){
  const l = R.filter(r => (r.s == 'D') == !!side && !r.token && SPRITE_FOR[r.n]), d = l[Math.floor(Math.random() * l.length)];
  return {n:d.n, sp:SPRITE_FOR[d.n], side, x, to:side ? 218 : 152, an:'w', t0:0, hits:2 + Math.floor(Math.random() * 3)};
}
function rtsMount(){
  document.body.classList.toggle('rts-on', !!document.querySelector('.rts')); RTS.hot = null;
  if (!document.querySelector('.rts-duel') || RTS.raf || !document.getElementById('fb2-ready')) return;
  if (!RTS.duel) RTS.duel = {f:[rtsFighter(0, 70), rtsFighter(1, 300)], next:0, turn:0};
  RTS.last = performance.now(); RTS.raf = requestAnimationFrame(rtsTick);
}
const rtsSet = (f, an, now) => { f.an = an; f.t0 = now };
function rtsTick(now){
  const cv = document.querySelector('.rts-duel'); if (!cv) { RTS.raf = 0; document.body.classList.remove('rts-on'); return }
  RTS.raf = requestAnimationFrame(rtsTick); if (document.hidden) return;
  const D = RTS.duel, dt = Math.min(.05, (now - RTS.last) / 1000), still = matchMedia('(prefers-reduced-motion:reduce)').matches; RTS.last = now;
  const units = D.f.map(f => FBSPR.need(f.sp[0])), c = cv.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1600, 1200); if (units.some(u => !u)) return;
  if (still) D.f.forEach(f => { f.x = f.to; f.an = 'i' });
  D.f.forEach((f, i) => {
    const m = units[i].meta[f.an] || units[i].meta.i, len = f.an == 'a' ? 750 : f.an == 'd' ? 950 : m[2] * Math.max(.07, m[3]) * 1000;
    if (f.an == 'w') { const s = Math.sign(f.to - f.x), step = 34 * dt; if (Math.abs(f.to - f.x) <= step) { f.x = f.to; rtsSet(f, 'i', now); D.next = now + 700 } else f.x += s * step }
    else if (f.an == 'a' && now - f.t0 > len) { rtsSet(f, 'i', now); const o = D.f[1 - i]; if (--o.hits <= 0) { rtsSet(o, 'd', now); D.next = now + 3200; f.hits = Math.max(1, f.hits) } else D.next = now + 350 + Math.random() * 500 }
    else if (f.an == 'd' && now - f.t0 > 2700) D.f[i] = rtsFighter(f.side, f.side ? 300 : 70);
    f.len = len;
  });
  if (!still && now > D.next && D.f.every(f => f.an == 'i')) { const i = D.turn = 1 - D.turn; rtsSet(D.f[i], 'a', now) }
  c.setTransform(2, 0, 0, 2, 0, 0); c.imageSmoothingEnabled = false; c.beginPath(); RTS_WIN.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.save(); c.clip();
  D.f.slice().sort((a, b) => (a.an == 'd' ? 0 : 1) - (b.an == 'd' ? 0 : 1)).forEach(f => {
    const sp = f.sp[0], u = FBSPR.units[sp]; if (!u || !FBSPR.need(sp)) return; const an = u.meta[f.an] ? f.an : 'i', m = u.meta[an], t = now - f.t0;
    const i = f.an == 'a' || f.an == 'd' ? Math.min(m[2] - 1, Math.floor(t / f.len * m[2])) : Math.floor(t / 1000 / Math.max(f.an == 'w' ? .07 : .14, m[3])) % m[2];
    const k = ((SPRITE_ANGLES[sp] || {})[an] || [0, 1, 2, 3, 4])[2], g = FBSPR.frame(sp, an, k * m[2] + i, f.side, '', f.sp[2]); if (!g) return;
    const z = 1.45 * (SPRITE_SCALE[sp] || 1); c.save(); c.globalAlpha = f.an == 'd' ? Math.max(0, Math.min(1, (2700 - t) / 600)) : 1; c.translate(f.x, 418); c.scale(f.side ? z : -z, z); c.drawImage(g.c, -g.cx, -g.cy); c.restore();
  });
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(70,30,8,.14)'; c.fillRect(0, 0, 800, 600); c.restore();
}
