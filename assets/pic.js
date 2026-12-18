// PIC Industries – scroll interactions. No tracking, no libraries.
document.documentElement.classList.add('js');
(function () {
  var root = document.documentElement;
  var still = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Opened by double-click (file://): point folder links at index.html.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^(\.\.?\/|[a-z0-9-]+\/)([a-z0-9-]+\/)*(#.*)?$/i.test(h) || h === './' || h === '../') a.setAttribute('href', h.replace(/\/(#.*)?$/, '/index.html$1'));
    });
  }

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(c1, c2, t) {
    var a = parseInt(c1.slice(1), 16), b = parseInt(c2.slice(1), 16);
    var r = Math.round(lerp(a >> 16, b >> 16, t)), g = Math.round(lerp(a >> 8 & 255, b >> 8 & 255, t)), bl = Math.round(lerp(a & 255, b & 255, t));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
  }

  // Reveal on scroll
  var rv = document.querySelectorAll('.rv, .step');
  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // Statement: words light up as it scrolls in
  var lits = [].slice.call(document.querySelectorAll('[data-lit]')).map(function (el) {
    el.setAttribute('aria-label', el.textContent);
    el.innerHTML = el.textContent.trim().split(/\s+/).map(function (w) { return '<span aria-hidden="true">' + w + '</span>'; }).join(' ');
    var ws = [].slice.call(el.children);
    if (still) ws.forEach(function (w) { w.classList.add('lit'); });
    return { el: el, ws: ws };
  });

  // Device tilt follows the pointer
  document.querySelectorAll('[data-tilt-area]').forEach(function (area) {
    var rig = area.querySelector('.rig'); if (!rig || still) return;
    area.addEventListener('pointermove', function (e) {
      var r = area.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      rig.style.setProperty('--ry', (-12 + x * 18) + 'deg'); rig.style.setProperty('--rx', (5 - y * 10) + 'deg');
    });
    area.addEventListener('pointerleave', function () { rig.style.removeProperty('--ry'); rig.style.removeProperty('--rx'); });
  });

  // Home: pinned two-app story
  var story = document.querySelector('.story');
  var stage = story && story.querySelector('.stage');
  var chs = story ? story.querySelectorAll('.chapter') : [];
  var shots = stage ? stage.querySelectorAll('.phone img') : [];
  var rows = stage ? stage.querySelectorAll('.row') : [];

  // Scrolly sections: the beat nearest the middle drives the media
  var scrollies = [].slice.call(document.querySelectorAll('.scrolly')).map(function (s) {
    return { s: s, beats: [].slice.call(s.querySelectorAll('.beat')), imgs: s.querySelectorAll('.media img[data-i]'), mock: s.querySelector('[data-state]') };
  });

  function frame() {
    req = 0;
    var y = scrollY, vh = innerHeight, max = Math.max(1, document.documentElement.scrollHeight - vh);
    root.style.setProperty('--p', (y / max).toFixed(4));

    if (story) {
      var r = story.getBoundingClientRect(), t = clamp(-r.top / (r.height - vh));
      var ch = t < .5 ? 0 : 1;
      chs.forEach(function (c, i) { c.classList.toggle('on', i === ch); c.style.setProperty('--cp', i === 0 ? clamp(t / .5) : clamp((t - .5) / .5)); });
      var k = still ? (ch ? 1 : 0) : clamp((t - .38) / .24);
      stage.style.setProperty('--px', (-k * 420).toFixed(1)); stage.style.setProperty('--pr', (-k * 14).toFixed(2)); stage.style.setProperty('--po', (1 - k).toFixed(3));
      stage.style.setProperty('--mx', ((1 - k) * 520).toFixed(1)); stage.style.setProperty('--mr', ((1 - k) * -18).toFixed(2)); stage.style.setProperty('--mo', k.toFixed(3));
      var s = t < .13 ? 0 : t < .26 ? 1 : 2;
      shots.forEach(function (im, i) { im.classList.toggle('off', i !== s); });
      var rr = Math.floor(clamp((t - .62) / .3) * 5);
      rows.forEach(function (el, i) { el.classList.toggle('hl', i < rr); });
      stage.style.setProperty('--os', rr >= 4 ? 1.04 : .96);
      root.style.setProperty('--glow', mix('#7B5CFF', '#4C6BFF', k));
      root.style.setProperty('--gy', (28 + t * 22) + '%');
    }

    scrollies.forEach(function (o) {
      var best = 0, bd = 1e9;
      o.beats.forEach(function (b, i) { var br = b.getBoundingClientRect(), d = Math.abs(br.top + br.height / 2 - vh / 2); if (d < bd) { bd = d; best = i; } });
      o.beats.forEach(function (b, i) { b.classList.toggle('on', i === best); });
      var mi = +(o.beats[best].dataset.i || best);
      o.imgs.forEach(function (im) { im.classList.toggle('off', +im.dataset.i !== mi); });
      if (o.mock) o.mock.dataset.state = mi;
    });

    lits.forEach(function (o) {
      if (still) return;
      var br = o.el.getBoundingClientRect(), lt = clamp((vh * .92 - br.top) / (vh * .55));
      o.ws.forEach(function (w, i) { w.classList.toggle('lit', i / o.ws.length < lt); });
    });
  }
  var req = 0;
  function on() { if (!req) req = requestAnimationFrame(frame); }
  addEventListener('scroll', on, { passive: true });
  addEventListener('resize', on);
  frame();
})();

// Pip, the PIC peach, strolls through the navigation bar every now and then.
// Each visit he does something different: waves, jumps, dances, naps or says hi. Click him!
(function () {
  if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var bar = document.querySelector('.nav-inner');
  if (!bar) return;
  var pip = document.createElement('div');
  pip.className = 'pip';
  pip.setAttribute('aria-hidden', 'true');
  pip.innerHTML =
    '<div class="pip-say"></div><div class="pip-fx"></div>' +
    '<svg viewBox="0 0 30 34"><defs><radialGradient id="pipg" cx="35%" cy="30%" r="80%">' +
    '<stop offset="0" stop-color="#ffd2b0"/><stop offset=".5" stop-color="#ff8a5c"/><stop offset="1" stop-color="#e5405a"/></radialGradient>' +
    '<linearGradient id="pipl" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1fa37a"/><stop offset="1" stop-color="#8be6b0"/></linearGradient></defs>' +
    '<rect class="leg leg-l" x="10" y="24.5" width="3" height="8" rx="1.5" fill="#b8423a"/>' +
    '<rect class="leg leg-r" x="17" y="24.5" width="3" height="8" rx="1.5" fill="#b8423a"/>' +
    '<g class="bd">' +
    '<rect class="arm arm-l" x="1.6" y="15.5" width="2.6" height="7" rx="1.3" fill="#d4513f"/>' +
    '<rect class="arm arm-r" x="25.8" y="15.5" width="2.6" height="7" rx="1.3" fill="#d4513f"/>' +
    '<g transform="translate(-1.5 -4.3) scale(.33)">' +
    '<path fill="url(#pipg)" d="M50 30C41 21.5 12 25 12 54 12 77 29 92 50 92 71 92 88 77 88 54 88 25 59 21.5 50 30Z"/>' +
    '<path d="M50 30C44 46 44 70 52 92" fill="none" stroke="#b8423a" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path fill="url(#pipl)" d="M54.5 29.5C55.5 15 64 10 77 9.5 76 23 68 29.5 54.5 29.5Z"/>' +
    '<ellipse cx="32" cy="44" rx="9" ry="6" transform="rotate(-35 32 44)" fill="#fff" opacity=".45"/></g>' +
    '<g class="eye"><ellipse cx="11.5" cy="15.5" rx="2.1" ry="2.5" fill="#fff"/><circle class="pupil" cx="11.5" cy="15.9" r="1.2" fill="#1d1d1f"/></g>' +
    '<g class="eye"><ellipse cx="18.5" cy="15.5" rx="2.1" ry="2.5" fill="#fff"/><circle class="pupil" cx="18.5" cy="15.9" r="1.2" fill="#1d1d1f"/></g>' +
    '<ellipse cx="8.6" cy="19.6" rx="1.8" ry="1.1" fill="#ff5f7a" opacity=".45"/><ellipse cx="21.6" cy="19.6" rx="1.8" ry="1.1" fill="#ff5f7a" opacity=".45"/>' +
    '<path class="mouth" d="M13.3 19.6q1.7 1.5 3.4 0" fill="none" stroke="#7a2430" stroke-width="1" stroke-linecap="round"/></g></svg>';
  bar.appendChild(pip);
  var say = pip.querySelector('.pip-say'), fx = pip.querySelector('.pip-fx');
  var pupils = pip.querySelectorAll('.pupil');
  var lines = ['Hi! I’m Pip 👋', 'Stay focused ✨', 'Tap your tag!', 'Made in Vienna', 'Psst… new app soon', 'No tracking. Promise.', 'Splitting bills? Belego!'];
  var acts = ['wave', 'jump', 'dance', 'nap', 'look'];
  var busy = false;

  function look(dx, dy) {
    pupils.forEach(function (c) { c.setAttribute('transform', 'translate(' + dx.toFixed(2) + ' ' + dy.toFixed(2) + ')'); });
  }
  function bubble(text, ms) {
    say.textContent = text; pip.classList.add('talk');
    setTimeout(function () { pip.classList.remove('talk'); }, ms || 2200);
  }
  function burst(chars) {
    fx.innerHTML = '';
    for (var i = 0; i < 6; i++) {
      var sp = document.createElement('span');
      sp.textContent = chars[i % chars.length];
      sp.style.setProperty('--dx', (Math.cos(i / 6 * 6.283) * 22).toFixed(0) + 'px');
      sp.style.setProperty('--dy', (-8 - Math.abs(Math.sin(i / 6 * 6.283)) * 14).toFixed(0) + 'px');
      fx.appendChild(sp);
    }
    pip.classList.remove('fx'); void pip.offsetWidth; pip.classList.add('fx');
  }
  function act(name) {
    pip.classList.remove('wave', 'jump', 'dance', 'nap');
    void pip.offsetWidth;
    if (name === 'look') { pip.classList.add('idle'); look(0, 0.7); bubble(lines[Math.floor(Math.random() * lines.length)]); return 2600; }
    pip.classList.add(name);
    if (name === 'wave') { bubble(Math.random() < .5 ? 'Hi there! 👋' : lines[Math.floor(Math.random() * lines.length)]); return 2600; }
    if (name === 'jump') { burst(['✦', '✧', '✨']); return 1600; }
    if (name === 'dance') { burst(['♪', '♫']); return 2400; }
    if (name === 'nap') { return 3400; }
    return 1500;
  }
  // Click Pip for a little reaction
  pip.addEventListener('click', function () {
    if (!pip.classList.contains('on')) return;
    pip.classList.remove('jump'); void pip.offsetWidth; pip.classList.add('jump');
    burst(['✦', '✧', '✨']);
    bubble(['Hehe!', 'That tickles!', 'Hey! 🍑', lines[Math.floor(Math.random() * lines.length)]][Math.floor(Math.random() * 4)], 1800);
  });
  document.addEventListener('pointermove', function (e) {
    if (!pip.classList.contains('idle') || pip.classList.contains('nap')) return;
    var r = pip.getBoundingClientRect();
    var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 3), d = Math.max(1, Math.hypot(dx, dy));
    look(dx / d * 0.8, dy / d * 0.8);
  });

  // Pip only walks in the free space between the logo and the menu, never behind text.
  function lane() {
    var r = bar.getBoundingClientRect();
    var brand = bar.querySelector('.brand'), links = bar.querySelector('.nav-links');
    var from = (brand ? brand.getBoundingClientRect().right - r.left : 0) + 14;
    var to = (links ? links.getBoundingClientRect().left - r.left : r.width) - 44;
    return [from, to];
  }
  function stroll() {
    var l = lane();
    if (busy || document.hidden || l[1] - l[0] < 160) { schedule(); return; }
    busy = true;
    var dir = Math.random() < 0.55 ? 1 : -1;
    var speed = Math.random() < 0.25 ? 0.11 : 0.05;           // sometimes he hurries
    var x = dir > 0 ? l[0] : l[1], end = dir > 0 ? l[1] : l[0];
    var stopAt = l[0] + (l[1] - l[0]) * (0.35 + Math.random() * 0.3), stopped = false, last = null, pauseUntil = 0, fading = false;
    pip.classList.toggle('run', speed > 0.08);
    look(dir * 0.8, 0.2);
    pip.style.transform = 'translateX(' + x + 'px)';
    pip.classList.add('walking', 'on');
    function frame(t) {
      if (last === null) last = t;
      var dt = Math.min(50, t - last); last = t;
      if (t < pauseUntil) { requestAnimationFrame(frame); return; }
      if (pauseUntil && !pip.classList.contains('walking')) {
        pip.classList.remove('idle', 'wave', 'jump', 'dance', 'nap'); pip.classList.add('walking'); look(dir * 0.8, 0.2);
      }
      x += dir * dt * speed;
      if (!stopped && (dir > 0 ? x >= stopAt : x <= stopAt)) {
        stopped = true; pip.classList.remove('walking', 'run'); pip.classList.add('idle');
        pauseUntil = t + act(acts[Math.floor(Math.random() * acts.length)]);
      }
      if (!fading && Math.abs(end - x) < 25) { fading = true; pip.classList.remove('on'); }
      pip.style.transform = 'translateX(' + x + 'px)';
      if (dir > 0 ? x < end : x > end) requestAnimationFrame(frame);
      else { pip.classList.remove('walking', 'idle', 'run'); busy = false; schedule(); }
    }
    requestAnimationFrame(frame);
  }
  function schedule(first) { setTimeout(stroll, first ? 2500 : 22000 + Math.random() * 18000); }
  schedule(true);
  // Hovering the logo calls Pip over (at most every few seconds)
  var brand = bar.querySelector('.brand');
  if (brand) brand.addEventListener('pointerenter', function () { if (!busy) stroll(); });
})();

