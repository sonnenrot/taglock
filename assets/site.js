// PIC Industries – small helpers, no tracking.
(function () {
  // When the site is opened by double-click (file://), folder links like "taglock/"
  // would show a file listing. Point them at index.html instead.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (/^(\.\.?\/|[a-z0-9-]+\/)([a-z0-9-]+\/)*(#.*)?$/i.test(h) || h === './' || h === '../') {
        a.setAttribute('href', h.replace(/\/(#.*)?$/, '/index.html$1'));
      }
    });
  }

  // Glass tilt + moving highlight
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  var still = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
  document.querySelectorAll('.tilt').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100) + '%');
      el.style.setProperty('--my', (y * 100) + '%');
      if (fine && !still) {
        var max = el.dataset.tilt ? +el.dataset.tilt : 4;
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - y) * max) + 'deg) rotateY(' + ((x - 0.5) * max) + 'deg)';
      }
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });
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

// Text motion: headline lines rise in, eyebrows "decode", headings and leads
// fade up as they scroll into view. Off for people who prefer reduced motion.
(function () {
  if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;
  var root = document.documentElement;
  root.classList.add('tm');

  // 1. Hero headline: split at <br> into lines that rise in one after another.
  var h1 = document.querySelector('main h1');
  if (h1) {
    var parts = h1.innerHTML.split(/<br\s*\/?>/i);
    h1.innerHTML = parts.map(function (p, i) {
      return '<span class="ln" style="--d:' + (0.12 + i * 0.13) + 's"><span class="ln-i">' + p.trim() + '</span></span>';
    }).join('');
    h1.classList.add('split');
    var heroBits = h1.parentNode.querySelectorAll(':scope > .chip, :scope > .eyebrow, :scope > .lead, :scope > p.muted, :scope > .btns, :scope > .badges, :scope > .meta');
    var t = 0.12 + parts.length * 0.13;
    heroBits.forEach(function (el) {
      if (el.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING) { el.style.setProperty('--d', '0s'); }
      else { t += 0.08; el.style.setProperty('--d', t.toFixed(2) + 's'); }
      el.classList.add('rv', 'rv-hero');
    });
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      h1.classList.add('in');
      heroBits.forEach(function (el) { el.classList.add('in'); });
    }); });
  }

  // 2. Eyebrows decode from random characters into their text.
  var glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>+*#';
  function decode(el) {
    var final = el.textContent, len = final.length, start = null, dur = 520 + len * 18;
    el.style.minWidth = el.getBoundingClientRect().width + 'px';
    el.setAttribute('aria-label', final);
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur), out = '';
      for (var i = 0; i < len; i++) {
        var c = final[i];
        if (c === ' ' || p * 1.25 > (i + 1) / len) out += c;
        else out += glyphs[(Math.random() * glyphs.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame);
      else { el.textContent = final; el.style.minWidth = ''; el.removeAttribute('aria-label'); }
    }
    requestAnimationFrame(frame);
  }

  // 3. Scroll reveal for section headings, leads and eyebrows.
  var items = [];
  document.querySelectorAll('main section h2, main section .eyebrow, main section .lead, main section h2 + p.muted').forEach(function (el) {
    if (el.closest('.hero, .hero-studio') || el.classList.contains('rv')) return;
    el.classList.add('rv');
    items.push(el);
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      // stagger siblings inside the same block
      var sib = 0, p = el.previousElementSibling;
      while (p) { if (p.classList.contains('rv') && !p.classList.contains('in')) sib++; p = p.previousElementSibling; }
      el.style.setProperty('--d', (sib * 0.08) + 's');
      el.classList.add('in');
      if (el.classList.contains('eyebrow')) decode(el);
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
  items.forEach(function (el) { io.observe(el); });
  document.querySelectorAll('.hero .eyebrow').forEach(function (el) { setTimeout(function () { decode(el); }, 150); });
})();
