/* Caliber Gaming website: shared behaviour for every page. No external requests. */
(function () {
  'use strict';

  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (localStorage.getItem('cg-reduce-motion') === '1') reduceMotion = true;
  } catch (e) { /* storage can be unavailable */ }

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- Old one-page anchors now live on their own pages ---------- */
  var path = location.pathname.replace(/index\.html$/, '');
  if (path === '/' && location.hash) {
    var moved = { '#install': '/download/#install', '#get': '/download/', '#centres': '/centres/', '#what': '/players/' };
    if (moved[location.hash]) { location.replace(moved[location.hash]); return; }
  }

  /* ---------- Reduce motion toggle (footer) ---------- */
  function applyMotion() {
    document.body.classList.toggle('reduce-motion', reduceMotion);
    var btn = $('#motion-toggle');
    if (btn) {
      btn.setAttribute('aria-pressed', String(reduceMotion));
      var label = $('#motion-label');
      if (label) label.textContent = reduceMotion ? 'ON' : 'OFF';
    }
  }
  var motionBtn = $('#motion-toggle');
  if (motionBtn) {
    motionBtn.addEventListener('click', function () {
      reduceMotion = !reduceMotion;
      try { localStorage.setItem('cg-reduce-motion', reduceMotion ? '1' : '0'); } catch (e) {}
      applyMotion();
      revealAll();
    });
  }

  /* ---------- Mobile drawer ---------- */
  var openBtn = $('#menu-open-btn');
  var closeBtn = $('#menu-close-btn');
  var drawer = $('#mobile-drawer');
  var backdrop = $('#mobile-backdrop');

  function drawerFocusables() {
    return $all('a[href], button:not([disabled])', drawer);
  }
  function openMenu() {
    drawer.classList.add('open');
    backdrop.classList.add('open');
    drawer.removeAttribute('inert');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function closeMenu(returnFocus) {
    drawer.classList.remove('open');
    backdrop.classList.remove('open');
    drawer.setAttribute('inert', '');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    if (returnFocus !== false) openBtn.focus();
  }
  if (openBtn && drawer) {
    drawer.setAttribute('inert', '');
    openBtn.addEventListener('click', openMenu);
    closeBtn.addEventListener('click', function () { closeMenu(); });
    backdrop.addEventListener('click', function () { closeMenu(); });
    document.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('open')) return;
      if (e.key === 'Escape') { closeMenu(); return; }
      if (e.key === 'Tab') {
        var f = drawerFocusables();
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900 && drawer.classList.contains('open')) closeMenu(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  function revealAll() { $all('.reveal').forEach(function (el) { el.classList.add('in-view'); }); }
  function observeReveals() {
    var els = $all('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) { revealAll(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in-view'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------- FAQ accordions ---------- */
  $all('.faq-trigger').forEach(function (trigger, i) {
    var item = trigger.closest('.faq-item');
    var panel = $('.faq-panel', item);
    if (panel) {
      if (!panel.id) panel.id = 'faq-panel-' + i;
      trigger.setAttribute('aria-controls', panel.id);
    }
    trigger.addEventListener('click', function () {
      var isOpen = item.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });

  /* ---------- Home hero: phone preview per game (mirrors the real app) ---------- */
  var GAME_MODES = {
    dota2: {
      name: 'DOTA 2', accent: '#FF8551', glow: 'rgba(255, 133, 81, 0.16)',
      badge: 'SYNC ON', label: 'NEXT: WISDOM RUNE', clockSec: 47, loop: 420,
      sub: 'Live clock from your linked PC game',
      cue: 'Wisdom in 20 seconds', cueAt: 20,
      strats: ['Seven-minute wisdom heist', 'Minute-15 Tormentor', 'River rune lock']
    },
    cs2: {
      name: 'CS2', accent: '#FFC145', glow: 'rgba(255, 193, 69, 0.16)',
      badge: 'SYNC ON', label: 'BOMB PLANTED', clockSec: 40, loop: 40,
      sub: 'Live from your linked PC game',
      cue: 'Bomb 10 seconds', cueAt: 10,
      strats: ['Five-stack Glock train', 'Full smoke wall', 'Deagle & stack']
    },
    bgmi: {
      name: 'BGMI', accent: '#F7D046', glow: 'rgba(247, 208, 70, 0.15)',
      badge: 'LOBBY TIMER', label: 'NEXT MATCH', clockSec: 180, loop: 180,
      sub: 'Tap-to-start break timer',
      cue: 'Next match in 10', cueAt: 10,
      strats: ['Pochinki street fight', 'Georgopol containers', 'Rozhok & School']
    },
    valorant: {
      name: 'VALORANT', accent: '#FF5A7A', glow: 'rgba(255, 90, 122, 0.16)',
      badge: 'LOBBY TIMER', label: 'NEXT QUEUE', clockSec: 120, loop: 120,
      sub: 'Tap-to-start break timer',
      cue: 'Next queue in 10', cueAt: 10,
      strats: ['Five-man mid crunch', 'Marshal / Sheriff discipline', 'Three-second site flood']
    },
    lol: {
      name: 'LEAGUE OF LEGENDS', accent: '#B387FF', glow: 'rgba(179, 135, 255, 0.17)',
      badge: 'LOBBY TIMER', label: 'NEXT QUEUE', clockSec: 120, loop: 120,
      sub: 'Tap-to-start break timer',
      cue: 'Next queue in 10', cueAt: 10,
      strats: ['Off-role roulette', 'Melee only', 'Same letter squad']
    },
    eafc: {
      name: 'EA FC', accent: '#3DDC84', glow: 'rgba(61, 220, 132, 0.15)',
      badge: 'LOBBY TIMER', label: 'NEXT FIXTURE', clockSec: 120, loop: 120,
      sub: 'Tap-to-start break timer',
      cue: 'Next fixture in 10', cueAt: 10,
      strats: ['Under-80 OVR XI', 'No sprint in first half', 'Defenders cannot shoot']
    }
  };

  var hero = { game: 'dota2', sec: 47, strat: 0, bingo: [0, 4] };

  function fmt(sec) {
    var s = Math.max(0, Math.floor(sec));
    return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function setText(id, t) { var el = document.getElementById(id); if (el) el.textContent = t; }

  function selectGame(key) {
    var g = GAME_MODES[key];
    if (!g) return;
    hero.game = key; hero.sec = g.clockSec; hero.strat = 0;
    document.documentElement.style.setProperty('--game-accent', g.accent);
    document.documentElement.style.setProperty('--game-glow', g.glow);
    setText('hud-game-tag', g.name);
    setText('hud-badge', g.badge);
    setText('hud-clock', fmt(hero.sec));
    setText('hud-obj-title', g.label);
    setText('hud-obj-mode', g.sub);
    setText('hud-voice-text', 'Says: “' + g.cue + '”');
    setText('hud-strat-text', g.strats[0]);
    $all('.game-chip').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-game') === key));
      btn.classList.toggle('active', btn.getAttribute('data-game') === key);
    });
  }

  function renderBingo() {
    var grid = document.getElementById('hud-bingo-grid');
    if (!grid) return;
    var lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    var win = lines.filter(function (l) { return l.every(function (i) { return hero.bingo.indexOf(i) >= 0; }); })[0] || [];
    grid.innerHTML = '';
    for (var i = 0; i < 9; i++) {
      var b = document.createElement('button');
      var on = hero.bingo.indexOf(i) >= 0;
      b.type = 'button';
      b.className = 'bingo-cell' + (on ? ' on' : '') + (win.indexOf(i) >= 0 ? ' win' : '');
      b.setAttribute('aria-label', 'Bingo square ' + (i + 1));
      b.setAttribute('aria-pressed', String(on));
      b.dataset.cell = String(i);
      grid.appendChild(b);
    }
    setText('hud-bingo-status', win.length ? 'BINGO!' : hero.bingo.length + '/9');
  }

  if (document.getElementById('hud-clock')) {
    $all('.game-chip').forEach(function (btn) {
      btn.addEventListener('click', function () { selectGame(btn.getAttribute('data-game')); });
    });
    var spinBtn = document.getElementById('hud-spin');
    if (spinBtn) spinBtn.addEventListener('click', function () {
      var g = GAME_MODES[hero.game];
      hero.strat = (hero.strat + 1) % g.strats.length;
      setText('hud-strat-text', g.strats[hero.strat]);
    });
    var codeBtn = document.getElementById('hud-newcode');
    if (codeBtn) codeBtn.addEventListener('click', function () {
      $all('#room-digits .room-digit').forEach(function (d, idx) {
        d.classList.add('flip');
        setTimeout(function () { d.textContent = String(Math.floor(Math.random() * 10)); d.classList.remove('flip'); }, 120 + idx * 45);
      });
    });
    var grid = document.getElementById('hud-bingo-grid');
    grid.addEventListener('click', function (e) {
      var cell = e.target.closest('.bingo-cell');
      if (!cell) return;
      var i = Number(cell.dataset.cell);
      var pos = hero.bingo.indexOf(i);
      if (pos >= 0) hero.bingo.splice(pos, 1); else hero.bingo.push(i);
      renderBingo();
      var again = grid.querySelector('[data-cell="' + i + '"]');
      if (again) again.focus();
    });
    selectGame('dota2');
    renderBingo();
    setInterval(function () {
      if (reduceMotion || document.hidden) return;
      var g = GAME_MODES[hero.game];
      hero.sec = hero.sec > 1 ? hero.sec - 1 : g.loop;
      setText('hud-clock', fmt(hero.sec));
    }, 1000);
  }

  /* ---------- Players page: phase filter ---------- */
  $all('.phase-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      var phase = tab.getAttribute('data-phase');
      $all('.phase-tab').forEach(function (t) {
        var me = t === tab;
        t.classList.toggle('active', me);
        t.setAttribute('aria-pressed', String(me));
      });
      $all('.player-phase-block').forEach(function (sec) {
        sec.hidden = !(phase === 'all' || sec.getAttribute('data-phase-section') === phase);
      });
    });
  });

  /* ---------- Players page: reflex warm-up ---------- */
  var pad = document.getElementById('reflex-pad');
  if (pad) {
    var state = 'idle', t = null, start = 0, best = null;
    pad.addEventListener('click', function () {
      if (state === 'idle') {
        state = 'waiting';
        pad.className = 'reflex-pad waiting';
        setText('reflex-title', 'Wait for teal…');
        setText('reflex-sub', 'Hold steady');
        t = setTimeout(function () {
          state = 'ready'; start = performance.now();
          pad.className = 'reflex-pad ready';
          setText('reflex-title', 'TAP NOW!');
          setText('reflex-sub', 'Go!');
        }, 1100 + Math.random() * 1800);
      } else if (state === 'waiting') {
        clearTimeout(t); state = 'idle'; pad.className = 'reflex-pad';
        setText('reflex-title', 'Too early, tap to retry');
        setText('reflex-sub', 'Wait for the teal flash first');
      } else {
        var ms = Math.round(performance.now() - start);
        state = 'idle'; pad.className = 'reflex-pad';
        setText('reflex-title', ms + ' ms');
        setText('reflex-sub', 'Tap again to beat your time');
        if (best === null || ms < best) { best = ms; setText('reflex-best', 'Best: ' + best + ' ms'); }
      }
    });
  }

  /* ---------- Tournaments page: screenshot reading walkthrough ---------- */
  var scanBtn = document.getElementById('btn-sim-scan');
  if (scanBtn) {
    scanBtn.addEventListener('click', function () {
      var box = document.getElementById('scan-box');
      var readOut = document.getElementById('scan-read-out');
      var pubOut = document.getElementById('scan-pub-out');
      scanBtn.disabled = true;
      box.classList.remove('scanning'); void box.offsetWidth; box.classList.add('scanning');
      readOut.textContent = 'Reading placement and kills…';
      pubOut.textContent = 'Waiting for the read…';
      setTimeout(function () {
        readOut.innerHTML = 'Placement: #2<br>Kills: 7<br>Read from screenshot';
        pubOut.innerHTML = '<strong style="color:var(--teal-bright);">Needs your review</strong><br>Approve the match, then finalise standings and publish.';
        scanBtn.disabled = false;
      }, reduceMotion ? 50 : 1200);
    });
  }

  /* ---------- Centres page: Apex counter board ---------- */
  var seatsEl = document.getElementById('apex-seats');
  if (seatsEl) {
    var seats = [
      { id: 'PC-01', open: true }, { id: 'PC-02', open: false }, { id: 'PC-03', open: true }, { id: 'PC-04', open: true },
      { id: 'PC-05', open: false }, { id: 'PC-06', open: true }, { id: 'CONSOLE-1', open: false }, { id: 'CONSOLE-2', open: true }
    ];
    var bookings = [
      { label: 'Squad booking · 4 PCs · 20:00', status: 'Pending' },
      { label: 'Duo booking · Console · 21:00', status: 'Arrived' }
    ];
    var bookEl = document.getElementById('apex-bookings');
    var render = function () {
      seatsEl.innerHTML = '';
      seats.forEach(function (s, idx) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'seat-btn ' + (s.open ? 'open' : 'busy');
        b.innerHTML = '<strong>' + s.id + '</strong><br>' + (s.open ? 'Open' : 'In use');
        b.setAttribute('aria-pressed', String(!s.open));
        b.addEventListener('click', function () { seats[idx].open = !seats[idx].open; render(); seatsEl.children[idx].focus(); });
        seatsEl.appendChild(b);
      });
      bookEl.innerHTML = '';
      bookings.forEach(function (bk, idx) {
        var row = document.createElement('div');
        row.className = 'booking-row';
        row.innerHTML = '<div><strong>' + bk.label + '</strong><div style="font-size:11.5px;color:var(--muted);">Status: <span style="color:var(--teal-bright);">' + bk.status + '</span></div></div>';
        var actions = document.createElement('div');
        actions.style.cssText = 'display:flex;gap:6px;';
        ['Arrived', 'No-show'].forEach(function (st) {
          var a = document.createElement('button');
          a.type = 'button'; a.className = 'mini-action-btn'; a.textContent = st;
          a.addEventListener('click', function () { bookings[idx].status = st; render(); });
          actions.appendChild(a);
        });
        row.appendChild(actions);
        bookEl.appendChild(row);
      });
    };
    render();
  }

  applyMotion();
  observeReveals();
})();
