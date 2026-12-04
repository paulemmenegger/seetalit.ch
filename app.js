'use strict';
/* SeetalIT Endversion: Intro, Einblenden, Handschrift, Walzen in der Überschrift, Glas-Ordner, Ortsprüfung und untere Knopfleiste.
   Ohne Bibliotheken, ohne externe Requests. Reine Logik wird in test.mjs geprüft. */

/* Ortsnamen vergleichbar machen: Gross/Klein, Umlaute (ö/oe/o), «LU» am Ende egal. */
function norm(s) {
  return String(s || '').toLowerCase().trim()
    .replace(/[\s,]+(kanton luzern|luzern|lu)\.?$/, '')
    .replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u')
    .replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u')
    .replace(/[^a-z]/g, '');
}
if (typeof module !== 'undefined') module.exports = { norm: norm };

if (typeof document !== 'undefined') (function () {
  var root = document.documentElement;
  var map = document.querySelector('.map');
  var show = function (el) { el.classList.add('is-in'); };
  var motion = root.classList.contains('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var timeout = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  window.seetalReady = true;

  /* «Fertig»-Signal: erst wenn das Intro die Seite freigibt, beginnen die Eingangseffekte */
  var isReady = false, readyCbs = [];
  function whenReady(fn) { if (isReady) fn(); else readyCbs.push(fn); }
  function ready() {
    if (isReady) return;
    isReady = true;
    root.classList.add('ready');
    readyCbs.splice(0).forEach(function (f) { try { f(); } catch (e) { /* ein Effekt darf die Seite nie blockieren */ } });
  }

  /* ---------- Überschrift: «Technik» und «KI» als Walzen wie am Spielautomaten, im Loop ----------
     Der sichtbare Teil ist für Screenreader versteckt, das echte Wort steht daneben unsichtbar (.sr). */
  var h1 = $('.intro h1');
  var scr = [];
  if (motion && h1) {
    [].slice.call(h1.childNodes).forEach(function (n) {
      if (n.nodeType !== 3 || !/\b(Technik|KI)\b/.test(n.textContent)) return;
      var frag = document.createDocumentFragment();
      n.textContent.split(/\b(Technik|KI)\b/).forEach(function (tok, i) {
        if (!tok) return;
        if (i % 2 === 0) { frag.appendChild(document.createTextNode(tok)); return; }
        var s = document.createElement('span'); s.className = 'scr';
        var v = document.createElement('span'); v.className = 'scr-vis'; v.setAttribute('aria-hidden', 'true'); v.textContent = tok;
        var r = document.createElement('span'); r.className = 'sr'; r.textContent = tok;
        s.appendChild(v); s.appendChild(r); frag.appendChild(s);
        scr.push(v);
      });
      h1.replaceChild(frag, n);
    });
  }

  /* «Technik» und «KI»: jeder Buchstabe ist eine Walze wie am Spielautomaten, rollt los und rastet nacheinander ein */
  function stepsTo(ch, n) {
    var up = ch >= 'A' && ch <= 'Z', lo = ch >= 'a' && ch <= 'z';
    if (!up && !lo) return [ch];
    var base = up ? 65 : 97, c = ch.charCodeAt(0) - base, out = [];
    for (var j = n; j >= 0; j--) out.push(String.fromCharCode(base + ((c - j + 26) % 26)));
    return out;
  }
  function reel(v, base, done) {
    var final = v.textContent, last = 0;
    v.textContent = '';
    v.classList.add('reel');
    var cells = final.split('').map(function (ch) {
      var cell = document.createElement('span'); cell.className = 'cell';
      var ph = document.createElement('span'); ph.className = 'ph'; ph.textContent = ch;   /* hält Platz und Grundlinie wie der fertige Text */
      var col = document.createElement('span'); col.className = 'col';
      cell.appendChild(ph); cell.appendChild(col); v.appendChild(cell);
      return { cell: cell, col: col, ch: ch };
    });
    cells.forEach(function (c, i) {
      var h = c.cell.getBoundingClientRect().height, seq = stepsTo(c.ch, 5), n = seq.length - 1;
      seq.forEach(function (t) {
        var s = document.createElement('span'); s.textContent = t; s.style.height = h + 'px'; c.col.appendChild(s);
      });
      var dur = 620 + i * 80, delay = base + i * 55;
      last = Math.max(last, delay + dur);
      var a = c.col.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(' + (-n * h) + 'px)' }],
        { duration: dur, delay: delay, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' });
      a.onfinish = function () {
        c.cell.animate([{ transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      };
    });
    setTimeout(function () { burst(v); }, last + 30);
    setTimeout(function () { v.textContent = final; v.classList.remove('reel'); done(); }, last + 520);
  }
  /* Marker-Streifen fährt unter das Wort, dazu eine Handvoll Pixel wie beim Aufprall im Intro */
  function burst(v) {
    var host = v.parentNode;   /* kein Marker mehr unter dem Wort, nur die Pixel */
    for (var i = 0; i < 12; i++) {
      var p = document.createElement('i'); p.className = 'px'; p.setAttribute('aria-hidden', 'true');
      host.appendChild(p);
      var ang = Math.random() * Math.PI * 2, d = 0.9 + Math.random() * 1.1;
      p.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + (Math.cos(ang) * d).toFixed(2) + 'em),calc(-50% + ' + (Math.sin(ang) * d * 0.8).toFixed(2) + 'em)) scale(.2)', opacity: 0 }],
        { duration: 650 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).onfinish = function () { this.effect.target.remove(); };
    }
  }
  function hallo() { var g = $('.greet'); if (g) g.classList.add('go'); }
  function runScramble() {
    var left = scr.length;
    if (!left) { hallo(); return; }
    var fired = false;
    function one() { if (--left <= 0 && !fired) { fired = true; setTimeout(hallo, 350); } }
    scr.forEach(function (v, i) { reel(v, 650 + i * 330, one); });
    setTimeout(function () { if (!fired) { fired = true; hallo(); } }, 5000);   /* Sicherheitsnetz */
    /* Danach rollen die Walzen alle paar Sekunden wieder, aber nur, wenn die Überschrift im Bild ist und der Tab offen */
    var h1el = scr[0].closest('h1'), inView = true, busy = false;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }).observe(h1el);
    function again() {
      if (busy || !inView || document.hidden) return;
      busy = true;
      var n = scr.length;
      scr.forEach(function (v, i) { reel(v, i * 330, function () { if (--n <= 0) busy = false; }); });
    }
    setTimeout(function () { setInterval(again, 4500); }, 4000);
  }

  /* ---------- Intro: Logo knallt rein, Zoom ins grüne IT-Kästchen, Vorhang. Einmal pro Besuch (sessionStorage). ---------- */
  function runBoot() {
    var boot = $('#boot'), skipBtn = $('#boot-skip');
    var stage = $('#boot-stage'), logo = $('#boot-logo'), word = $('.boot-word', boot), letters = $$('.boot-word span', boot);
    var it = $('#boot-it'), itT = $('span', it), fill = $('#boot-fill'), ring = $('#boot-ring'), ring2 = $('#boot-ring2');
    var bitsBox = $('#boot-bits'), barsBox = $('#boot-bars');
    var shell = $$('a.skip, header.bar, main, footer.footer, nav.dock');
    var anims = [], timers = [], over = false;
    shell.forEach(function (e) { e.inert = true; });

    var A = function (el, kf, o) { var a = el.animate(kf, Object.assign({ fill: 'forwards' }, o)); anims.push(a); return a; };
    var T = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
    function end() {
      if (over) return;
      over = true;
      timers.forEach(clearTimeout);
      anims.forEach(function (a) { try { a.cancel(); } catch (e) { /* egal */ } });
      root.classList.remove('boot-on');
      shell.forEach(function (e) { e.inert = false; });
      var main0 = document.getElementById('inhalt');
      if (main0 && (!document.activeElement || document.activeElement === document.body || document.activeElement.id === 'boot-skip')) { try { main0.focus({ preventScroll: true }); } catch (e) { /* egal */ } }
      try { sessionStorage.setItem('seetal-boot', '1'); } catch (e) { /* egal */ }
      ready();
    }
    function skip() {
      if (over) return;
      timers.forEach(clearTimeout); timers = [];
      ready();
      A(boot, [{ opacity: 1 }, { opacity: 0 }], { duration: 280, easing: 'ease-out' });
      timers.push(setTimeout(end, 300));
    }
    boot.addEventListener('pointerdown', skip);
    skipBtn.addEventListener('click', skip);
    document.addEventListener('keydown', function (e) { if (!over && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); skip(); } });
    window.addEventListener('error', function () { end(); });
    timers.push(setTimeout(end, 9000)); // Sicherheitsnetz: nach 9 s ist das Intro in jedem Fall weg

    function go() {
      if (over) return;
      var vw = innerWidth, vh = innerHeight, unit = Math.min(vw, vh);
      var lr = logo.getBoundingClientRect();
      var bw = it.offsetWidth, bh = it.offsetHeight;
      var lx = it.offsetLeft + bw / 2, ly = it.offsetTop + bh / 2;
      var cx = lr.left + lx, cy = lr.top + ly;
      var s = Math.round(bh * 1.7);
      [ring, ring2].forEach(function (r) { r.style.left = cx + 'px'; r.style.top = cy + 'px'; r.style.setProperty('--s', s + 'px'); });

      /* Auftritt: Buchstaben rutschen hoch, das Kästchen schlägt schräg ein */
      letters.forEach(function (l, i) {
        A(l, [{ opacity: 0, transform: 'translateY(.7em)' }, { opacity: 1, transform: 'none' }], { duration: 460, delay: 380 + i * 48, easing: 'cubic-bezier(.2,.8,.2,1)' });
      });
      A(it, [
        { opacity: 0, transform: 'rotate(-30deg) scale(5)', easing: 'cubic-bezier(.55,0,1,.45)' },
        { opacity: 1, transform: 'rotate(-5deg) scale(.9)', offset: .7, easing: 'cubic-bezier(.2,.8,.3,1)' },
        { opacity: 1, transform: 'rotate(-6deg) scale(1)' }
      ], { duration: 560, delay: 300 });

      /* Aufprall bei ca. 690 ms: Wackeln, zwei Schockwellen, Pixel-Funken */
      T(function () {
        A(stage, [{ translate: '0 0' }, { translate: '-9px 4px' }, { translate: '8px -5px' }, { translate: '-5px -3px' }, { translate: '3px 3px' }, { translate: '0 0' }], { duration: 340, easing: 'ease-out' });
        var big = (Math.hypot(vw, vh) / s) * 1.1;
        A(ring, [{ opacity: .9, transform: 'scale(.4)' }, { opacity: 0, transform: 'scale(' + big.toFixed(2) + ')' }], { duration: 950, easing: 'cubic-bezier(.15,.7,.25,1)' });
        A(ring2, [{ opacity: .8, transform: 'scale(.3)' }, { opacity: 0, transform: 'scale(' + (big * .7).toFixed(2) + ')' }], { duration: 800, delay: 90, easing: 'cubic-bezier(.15,.7,.25,1)' });
        var cols = ['#3E6B38', '#A7C9A0', '#2F5530', '#C4DDBE'];
        for (var i = 0; i < 18; i++) {
          var b = document.createElement('i');
          b.className = 'boot-bit';
          b.style.left = cx + 'px'; b.style.top = cy + 'px';
          b.style.setProperty('--z', (6 + Math.random() * 9).toFixed(1) + 'px');
          b.style.setProperty('--c', cols[i % 4]);
          bitsBox.appendChild(b);
          var ang = (i / 18) * Math.PI * 2 + Math.random() * .5, dist = unit * (.2 + Math.random() * .3);
          A(b, [
            { opacity: 1, transform: 'translate(0,0) rotate(0deg) scale(1)' },
            { opacity: 0, transform: 'translate(' + (Math.cos(ang) * dist).toFixed(0) + 'px,' + (Math.sin(ang) * dist).toFixed(0) + 'px) rotate(' + (Math.random() * 540 - 270).toFixed(0) + 'deg) scale(.4)' }
          ], { duration: 700 + Math.random() * 300, easing: 'cubic-bezier(.1,.7,.3,1)' });
        }
      }, 300 + 560 * .7);

      /* Zoom ins grüne Kästchen: es wächst, schiebt sich in die Mitte, und das Grün flutet den Bildschirm */
      T(function () {
        var S = Math.min(9, (unit * .62) / bh);
        logo.style.transformOrigin = lx + 'px ' + ly + 'px';
        A(logo, [{ transform: 'none' }, { transform: 'translate(' + (vw / 2 - cx) + 'px,' + (vh / 2 - cy) + 'px) scale(' + S.toFixed(2) + ')' }], { duration: 900, easing: 'cubic-bezier(.7,0,.2,1)' });
        A(word, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: 'ease-in' });
        A(itT, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, delay: 620 });
        var R = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 30;
        A(fill, [{ clipPath: 'circle(0px at ' + cx + 'px ' + cy + 'px)' }, { clipPath: 'circle(' + R.toFixed(0) + 'px at ' + cx + 'px ' + cy + 'px)' }], { duration: 820, delay: 120, easing: 'cubic-bezier(.65,0,.2,1)' });
      }, 2150);

      /* Auf dem grünen Bild schreibt sich der Satz von Hand */

      /* Vorhang: sieben grüne Streifen fahren von der Mitte nach aussen nach oben weg */
      T(function () {
        skipBtn.style.visibility = 'hidden';
        boot.style.background = 'transparent';
        stage.style.visibility = fill.style.visibility = bitsBox.style.visibility = 'hidden';
        barsBox.style.opacity = 1;
        A(barsBox, [{ transform: 'translateY(0)' }, { transform: 'translateY(-112%)' }], { duration: 850, easing: 'cubic-bezier(.76,0,.2,1)' });
        T(ready, 150);
        T(end, 910);
      }, 3500);
    }

    var f = document.fonts && document.fonts.load
      ? Promise.race([Promise.all([document.fonts.load('800 1em "Nunito Sans"'), document.fonts.load('600 1em Caveat')]), timeout(900)])
      : Promise.resolve();
    f.then(go, go);
  }

  /* ---------- Visitenkarte begleitet weiter ----------
     Die Ordner brauchen am Computer die ganze Breite, darum bleibt die Karte oben stehen und läuft mit dem Seitenanfang weg.
     Neben dem Brief liegt eine zweite, gleiche Karte, die dort wieder mitläuft (CSS sticky). Sie blendet erst ein,
     wenn die erste ganz unter der Kopfzeile verschwunden ist. Für Screenreader und Tastatur zählt nur die erste. */
  function initCardFollow() {
    var card = $('.page > .card'), page = $('.page'), bar = $('header.bar');
    if (!card || !page || !window.matchMedia) return;
    var mq = matchMedia('(min-width:960px) and (min-height:540px)');
    var twin = card.cloneNode(true);
    twin.classList.add('card-2');
    twin.classList.remove('rv', 'is-in');
    twin.setAttribute('aria-hidden', 'true');
    twin.removeAttribute('aria-label');
    $$('a, button', twin).forEach(function (el) { el.tabIndex = -1; });
    $$('img', twin).forEach(function (el) { el.alt = ''; });
    page.appendChild(twin);
    var raf = 0;
    function update() {
      raf = 0;
      if (!mq.matches) return;
      var edge = bar ? bar.getBoundingClientRect().bottom : 0;
      var o = Math.max(0, Math.min(1, (edge - card.getBoundingClientRect().bottom) / 80));
      twin.style.opacity = o;
      twin.style.visibility = o > 0 ? 'visible' : 'hidden';
    }
    function ask() { if (!raf) raf = requestAnimationFrame(update); }
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    update();
  }

  /* ---------- Wobei ich dir helfe: drei Glas-Ordner ----------
     Nachbau von «Glass Folder Cards» (21st.dev) ohne React. Hinten ein ruhiger Farbverlauf, davor die Karten,
     vorne eine Milchglas-Klappe. Antippen öffnet den Ordner, eine Karte antippen zeigt sie gross. */
  function initFolders() {
    var box = $('[data-folders]');
    if (!box) return;
    var gfs = $$('.gf', box), dlg = $('#gf-dialog');
    box.classList.add('gf-on');
    var STACK = 36, LIFT = 96;
    var state = gfs.map(function (g, gi) {
      var n = +g.getAttribute('data-n'), files = $('.gf-files', g), hit = $('.gf-hit', g), title = $('.gf-title', g).textContent;
      g.style.setProperty('--gf-n', n);
      files.inert = true;
      return { g: g, n: n, files: files, hit: hit, title: title, stage: $('.gf-stage', g), open: false, head: 24, timer: 0, gi: gi };
    });
    function openHead(s) { return (s.n - 1) * STACK + LIFT - 96 + 22; }
    function layout(s) {
      var k = s.g.clientWidth / 340;
      s.k = k;
      s.stage.style.transform = 'translateY(' + (s.head * k).toFixed(2) + 'px) scale(' + k.toFixed(4) + ')';
      s.g.style.height = ((272 + s.head) * k).toFixed(2) + 'px';
    }
    /* Platz oben ändern, ohne dass der Ordner springt: wir merken uns, wo er war, und scrollen den Unterschied weg */
    function setHead(s, head) {
      var before = s.g.getBoundingClientRect().bottom;
      s.head = head;
      state.forEach(layout);
      var diff = s.g.getBoundingClientRect().bottom - before;
      if (diff) { try { window.scrollBy({ top: diff, left: 0, behavior: 'instant' }); } catch (e) { window.scrollBy(0, diff); } }
    }
    function setOpen(s, on) {
      if (s.open === on) return;
      s.open = on;
      clearTimeout(s.timer);
      s.hit.setAttribute('aria-expanded', on ? 'true' : 'false');
      s.hit.setAttribute('aria-label', 'Ordner ' + s.title + (on ? ' schliessen, ' : ' öffnen, ') + s.n + ' Karten');
      s.files.inert = !on;
      if (on) {
        state.forEach(function (o) { if (o !== s) setOpen(o, false); });
        setHead(s, openHead(s));
        s.g.setAttribute('data-open', '');
        /* Ragen die Karten oben aus dem Bild, rollt die Seite sanft nach, damit alle Titel lesbar sind */
        var top = s.g.getBoundingClientRect().top, bar = $('header.bar'), off = (bar ? bar.offsetHeight : 0) + 16;
        if (top < off) { try { window.scrollBy({ top: top - off, left: 0, behavior: motion ? 'smooth' : 'instant' }); } catch (e) { window.scrollBy(0, top - off); } }
      } else {
        s.g.removeAttribute('data-open');
        s.timer = setTimeout(function () { setHead(s, 24); }, motion ? 650 + s.n * 35 : 0);
      }
    }
    state.forEach(function (s) {
      layout(s);
      s.hit.addEventListener('click', function () { setOpen(s, !s.open); });
      $$('.gf-sheet', s.g).forEach(function (sh) { sh.addEventListener('click', function () { showCard(s, sh); }); });
      /* Licht und Neigung folgen der Maus, nur am Computer */
      s.g.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse' || !motion) return;
        var r = s.g.getBoundingClientRect();
        s.g.style.setProperty('--gf-px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        s.g.style.setProperty('--gf-py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
      s.g.addEventListener('pointerleave', function () { s.g.style.setProperty('--gf-px', 0); s.g.style.setProperty('--gf-py', 0); });
    });
    if ('ResizeObserver' in window) new ResizeObserver(function () { state.forEach(layout); }).observe(box);
    else addEventListener('resize', function () { state.forEach(layout); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || (dlg && dlg.open)) return;
      state.forEach(function (s) { if (s.open) { setOpen(s, false); s.hit.focus(); } });
    });
    document.addEventListener('pointerdown', function (e) {
      if (dlg && dlg.open) return;
      state.forEach(function (s) { if (s.open && !s.g.contains(e.target)) setOpen(s, false); });
    });

    /* Auftritt nacheinander, sobald die Ordner ins Bild kommen */
    function enter() {
      state.forEach(function (s) {
        if (motion) setTimeout(function () { s.g.setAttribute('data-entered', ''); }, s.gi * 140); else s.g.setAttribute('data-entered', '');
      });
    }
    if (!('IntersectionObserver' in window)) enter();
    else { var fio = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { fio.disconnect(); enter(); } }, { threshold: .2, rootMargin: '0px 0px 200px 0px' }); fio.observe(box); }

    /* Eine Karte gross: sie fliegt aus dem Fächer in die Mitte */
    var src = null;
    function fly(from, to, back, done) {
      var card = $('.gf-d-card', dlg);
      if (!motion || !from) { done && done(); return; }
      var a = from.getBoundingClientRect(), b = card.getBoundingClientRect();
      var kf = [{ transform: 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + (a.width / b.width) + ',' + (a.height / b.height) + ')', opacity: .6 }, { transform: 'none', opacity: 1 }];
      if (back) kf.reverse();
      var an = card.animate(kf, { duration: back ? 320 : 460, easing: back ? 'cubic-bezier(.4,0,.8,.4)' : 'cubic-bezier(.2,.8,.2,1)' });
      an.onfinish = function () { done && done(); };
    }
    function showCard(s, sh) {
      if (!dlg || !dlg.showModal) return;
      src = sh;
      $('#gf-d-folder').textContent = s.title;
      $('#gf-d-name').textContent = $('.gf-name', sh).textContent;
      $('#gf-d-text').textContent = $('.gf-text', sh).textContent;
      dlg.showModal();
      fly(sh, dlg, false);
    }
    function closeCard() {
      if (!dlg.open) return;
      var s0 = src;
      fly(s0, dlg, true, function () { dlg.close(); if (s0) s0.focus({ preventScroll: true }); });
    }
    if (dlg) {
      $('#gf-d-close').addEventListener('click', closeCard);
      dlg.addEventListener('cancel', function (e) { e.preventDefault(); closeCard(); });
      dlg.addEventListener('click', function (e) { if (e.target === dlg) closeCard(); });
    }
  }

  /* 1. Einblenden: nur wenn index.html die Klasse .js gesetzt hat. Startet nach dem Intro (oder sofort, wenn es keines gibt). */
  function startReveal() {
    var intro = document.querySelector('.intro');
    var startIntro = function () { if (intro) show(intro); };
    startIntro();
    runScramble();

    var items = [].slice.call(document.querySelectorAll('.rv, .note, .sign'));
    if (map) items.push(map);

    if (!('IntersectionObserver' in window)) {
      items.forEach(show);
    } else {
      var io = new IntersectionObserver(function (entries) {
        var n = 0; // was gleichzeitig erscheint, kommt nacheinander
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.style.setProperty('--d', (n++ * 90) + 'ms');
          show(e.target);
          io.unobserve(e.target);
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
      items.forEach(function (el) { io.observe(el); });

      // Sicherheitsnetz: nach 1.5 s alles zeigen, was schon im Fenster oder darüber liegt
      setTimeout(function () {
        startIntro();
        items.forEach(function (el) {
          if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < innerHeight) { show(el); io.unobserve(el); }
        });
      }, 1500);
    }
  }
  initFolders();
  initCardFollow();
  whenReady(function () { if (motion) startReveal(); });
  if (!motion) ready();
  else if (root.classList.contains('boot-on')) runBoot();
  // ohne Intro: erst mit geladener Handschrift-Schrift, aber höchstens 700 ms warten
  else Promise.race([document.fonts && document.fonts.ready, timeout(700)]).then(ready, ready);

  /* Am Handy: untere Knopfleiste ausblenden, solange Karten- oder Kontakt-Knöpfe sichtbar sind (keine doppelten Knöpfe) */
  var dock = document.querySelector('.dock');
  var twins = [].slice.call(document.querySelectorAll('.card-btns, .cta, .contact-main'));
  if (dock && twins.length && 'IntersectionObserver' in window) {
    var seen = new Set();
    var dockIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); });
      dock.classList.toggle('away', seen.size > 0);
    });
    twins.forEach(function (t) { dockIO.observe(t); });
  }

  /* 2. «Komme ich zu dir?»: alles lokal, nichts wird gesendet */
  var box = document.querySelector('.check');
  var input = document.getElementById('ort');
  var out = document.getElementById('antwort');
  var btn = document.getElementById('ort-btn');
  if (box && input && out && btn && map) {
    box.hidden = false;
    var places = {};
    [].forEach.call(map.querySelectorAll('.m-place'), function (g) { places[norm(g.getAttribute('data-name'))] = g; });
    /* Alle Orte der Vorschlagsliste liegen im Umkreis, auch die ohne Punkt auf der Karte (z.B. Urswil) */
    var names = {};
    [].forEach.call(document.querySelectorAll('#orte option'), function (o) { names[norm(o.value)] = o.value; });

    var mark = function (hit) {
      Object.keys(places).forEach(function (k) { places[k].classList.toggle('hit', places[k] === hit); });
      map.classList.toggle('picking', !!hit);
    };
    var say = function (cls, text, call) {
      out.className = 'answer' + (cls ? ' ' + cls : '');
      out.textContent = text;
      if (call) {
        var a = document.createElement('a');
        a.href = 'tel:+41775303022';
        a.textContent = '077 530 30 22';
        out.appendChild(document.createTextNode(' '));
        out.appendChild(a);
      }
    };
    var check = function (final) {
      var key = norm(input.value);
      var g = places[key];
      if (names[key]) {
        mark(g); if (g) show(map);
        say('yes', 'Ja, ' + names[key] + ' liegt im Umkreis von 10 km. Die Anfahrt ist inklusive. Ruf an für einen Termin:', true);
        return;
      }
      mark(null);
      if (final && key) say('no', 'Dieses Dorf steht nicht auf meiner Liste. Ruf kurz an, dann sage ich dir, ob die Anfahrt inklusive ist:', true);
      else if (final) say('no', 'Gib zuerst dein Dorf ein, zum Beispiel Ballwil.');
      else say('', '');
    };
    input.addEventListener('input', function () { check(false); });
    input.addEventListener('change', function () { check(true); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(true); } });
    btn.addEventListener('click', function () { check(true); });
  }
})();
