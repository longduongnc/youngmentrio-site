// Young Mentrio: full-screen menu, tracker pill, section entrances, mentor slider,
// desktop section paging, tap-to-open mentor cards.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var sections = Array.prototype.slice.call(document.querySelectorAll('main > section[data-label]'));

  /* ---------- Stagger index (--i) and word splitting, read by the CSS entrances ---------- */
  document.querySelectorAll('[data-stagger]').forEach(function (parent) {
    Array.prototype.forEach.call(parent.children, function (child, i) { child.style.setProperty('--i', i); });
  });
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach(function (w, i) {
      var span = document.createElement('span');
      span.className = 'w';
      span.style.setProperty('--i', i);
      span.textContent = w;
      el.appendChild(span);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  });

  /* ---------- Full-screen menu ---------- */
  var menu = document.getElementById('menu');
  var menuOpener = null;
  function focusables() { return menu.querySelectorAll('a[href], button'); }
  function openMenu(opener) {
    menuOpener = opener || null;
    menu.classList.add('open');
    root.classList.add('menu-open');
    document.querySelectorAll('[aria-controls="menu"]').forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
    setTimeout(function () { menu.querySelector('.ov-close').focus(); }, 30);
  }
  function closeMenu(returnFocus) {
    menu.classList.remove('open');
    root.classList.remove('menu-open');
    document.querySelectorAll('[aria-controls="menu"]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (returnFocus !== false && menuOpener) menuOpener.focus();
  }
  menu.querySelector('.ov-close').addEventListener('click', function () { closeMenu(); });
  menu.addEventListener('click', function (e) { if (e.target.closest('.ov-nav a')) closeMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (!menu.classList.contains('open')) return;
    if (e.key === 'Escape') { closeMenu(); return; }
    if (e.key === 'Tab') {                      // keep focus inside the open menu
      var f = focusables(), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  var headerMenuBtn = document.querySelector('.menu-btn');
  if (headerMenuBtn) headerMenuBtn.addEventListener('click', function () { openMenu(headerMenuBtn); });

  /* ---------- Tracker: replaces the header once you leave the first screen ---------- */
  var tracker = document.createElement('nav');
  tracker.className = 'tracker';
  tracker.setAttribute('aria-label', 'Vị trí trên trang');
  tracker.innerHTML =
    '<a class="tr-home" href="#dau-trang" aria-label="Về đầu trang"><img src="img/logo/young-mentor-icon.svg" alt="" width="24" height="24"></a>' +
    '<span class="tr-name" aria-hidden="true"></span>' +
    '<ol class="tr-steps"></ol>' +
    '<button class="tr-menu" aria-label="Mở menu" aria-expanded="false" aria-controls="menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg></button>';
  var steps = tracker.querySelector('.tr-steps');
  var nameBox = tracker.querySelector('.tr-name');
  sections.forEach(function (s) {
    var li = document.createElement('li');
    var a = document.createElement('a');
    a.href = '#' + s.id;
    a.setAttribute('aria-label', s.dataset.label);
    var tip = document.createElement('span');
    tip.setAttribute('aria-hidden', 'true');
    tip.textContent = s.dataset.label;
    a.appendChild(tip);
    li.appendChild(a);
    steps.appendChild(li);
  });
  document.body.appendChild(tracker);
  var trMenu = tracker.querySelector('.tr-menu');
  trMenu.addEventListener('click', function () { openMenu(trMenu); });
  var stepLinks = steps.querySelectorAll('a');
  var current = -1;
  function setCurrent(i) {
    if (i === current || i < 0) return;
    current = i;
    stepLinks.forEach(function (a, k) {
      a.classList.toggle('on', k === i);
      a.classList.toggle('done', k < i);
      if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    var span = document.createElement('span');
    span.textContent = sections[i].dataset.label;
    nameBox.textContent = '';
    nameBox.appendChild(span);
  }
  setCurrent(0);
  var footer = document.querySelector('.site-footer');
  function onScroll() {
    tracker.classList.toggle('show', window.scrollY > window.innerHeight * 0.45);
    tracker.classList.toggle('away', !!footer && footer.getBoundingClientRect().top < window.innerHeight * 0.6);   // step aside over the footer
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setCurrent(sections.indexOf(e.target)); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { spy.observe(s); });
  }

  /* ---------- Section entrances ---------- */
  function countUp(el) {
    el.querySelectorAll('[data-count]').forEach(function (n) {
      var to = Number(n.dataset.count);
      if (reduce) { n.textContent = to; return; }
      var start = null, dur = 1200;
      n.textContent = '0';
      function step(t) {
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / dur);
        n.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }
  var revealEls = document.querySelectorAll('.reveal');
  function reveal(el) {
    el.classList.add('in');
    if (el.classList.contains('founder')) countUp(el);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { reveal(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -15% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(reveal);
  }

  /* ---------- Statement: questions drift with the mouse, the fields band slides with the scroll ---------- */
  var statement = document.querySelector('.statement');
  if (statement && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var mRaf = 0, mx = 0, my = 0;
    statement.addEventListener('mousemove', function (e) {
      var r = statement.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (!mRaf) mRaf = requestAnimationFrame(function () {
        mRaf = 0;
        statement.style.setProperty('--mx', mx.toFixed(3));
        statement.style.setProperty('--my', my.toFixed(3));
      });
    });
    statement.addEventListener('mouseleave', function () {
      statement.style.setProperty('--mx', 0);
      statement.style.setProperty('--my', 0);
    });
  }
  var fieldTracks = document.querySelectorAll('.fields-track');
  if (fieldTracks.length && !reduce) {
    var fRaf = 0;
    var moveFields = function () {
      fRaf = 0;
      fieldTracks.forEach(function (t) {
        var r = t.closest('section').getBoundingClientRect();
        if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
        t.style.setProperty('--shift', (r.top * 0.45 - 120).toFixed(1) + 'px');
      });
    };
    window.addEventListener('scroll', function () { if (!fRaf) fRaf = requestAnimationFrame(moveFields); }, { passive: true });
    moveFields();
  }

  /* ---------- Mô hình: hovering a party in the list or the diagram highlights it in both ---------- */
  var model = document.querySelector('.model');
  if (model) {
    var parts = model.querySelectorAll('[data-node]');
    var activate = function (key) {
      if (key) model.dataset.active = key; else delete model.dataset.active;
      parts.forEach(function (p) { p.classList.toggle('on', p.dataset.node === key); });
    };
    parts.forEach(function (p) {
      p.addEventListener('mouseenter', function () { activate(p.dataset.node); });
      p.addEventListener('mouseleave', function () { activate(null); });
    });
  }

  /* ---------- Mentor slider ---------- */
  var track = document.getElementById('mentor-track');
  var navBtns = document.querySelectorAll('.gal-btn');
  var bar = document.querySelector('.gal-progress i');
  var cards = track ? Array.prototype.slice.call(track.children) : [];
  cards.forEach(function (c, i) { c.style.setProperty('--c', i % 4); });   // photos unveil one after the next
  function trackStart() { return track.scrollLeft <= 2; }
  function trackEnd() { return track.scrollLeft >= track.scrollWidth - track.clientWidth - 2; }
  function pageWidth() {
    var cs = getComputedStyle(track);
    var gap = parseFloat(cs.columnGap) || 0;
    var unit = cards[0].offsetWidth + gap;
    var visible = track.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + gap;
    return Math.max(1, Math.floor(visible / unit)) * unit;
  }
  function pageTrack(dir) { track.scrollBy({ left: dir * pageWidth(), behavior: reduce ? 'auto' : 'smooth' }); }
  function syncTrack() {
    if (!track) return;
    var max = track.scrollWidth - track.clientWidth;
    var shown = max > 0 ? (track.scrollLeft + track.clientWidth) / track.scrollWidth : 1;
    if (bar) bar.style.setProperty('--p', Math.min(1, shown).toFixed(3));
    navBtns.forEach(function (b) { b.disabled = Number(b.dataset.dir) < 0 ? trackStart() : trackEnd(); });
  }
  if (track) {
    navBtns.forEach(function (b) { b.addEventListener('click', function () { pageTrack(Number(b.dataset.dir)); }); });
    track.addEventListener('scroll', syncTrack, { passive: true });
    window.addEventListener('resize', syncTrack);
    syncTrack();
  }

  // Touch screens have no hover: tap a card to show what that mentor covers
  if (window.matchMedia('(hover: none)').matches) {
    cards.forEach(function (m) { m.addEventListener('click', function () { m.classList.toggle('open'); }); });
  }

  /* ---------- Desktop section paging ----------
     One wheel/trackpad gesture glides to the next or previous section and stops there.
     In the mentor section, gestures first slide the mentors, then move on.
     Keyboard, links and touch scrolling are left to the browser. */
  var pagingMQ = window.matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
  var locked = false, waitForPause = false, lastWheel = 0, unlockTimer = null;
  function syncPaging() { root.classList.toggle('paged', pagingMQ.matches); }
  syncPaging();
  if (pagingMQ.addEventListener) pagingMQ.addEventListener('change', syncPaging);
  function topOf(el) { return Math.round(el.getBoundingClientRect().top + window.scrollY); }
  function release() { locked = false; waitForPause = true; clearTimeout(unlockTimer); window.removeEventListener('scrollend', release); }
  function hold(ms) { locked = true; clearTimeout(unlockTimer); unlockTimer = setTimeout(release, ms); }
  function glideTo(y) {
    var max = root.scrollHeight - window.innerHeight;
    y = Math.max(0, Math.min(max, y));
    if (Math.abs(y - window.scrollY) < 2) return;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    hold(1100);
    if ('onscrollend' in window) window.addEventListener('scrollend', release);
  }
  window.addEventListener('wheel', function (e) {
    if (!pagingMQ.matches || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX) || menu.classList.contains('open')) return;
    var now = Date.now(), gap = now - lastWheel;
    lastWheel = now;
    if (locked) { e.preventDefault(); return; }
    if (waitForPause) {                                   // swallow trackpad inertia from the last gesture
      if (gap < 160) { e.preventDefault(); return; }
      waitForPause = false;
    }
    var y = window.scrollY, view = window.innerHeight, dir = e.deltaY > 0 ? 1 : -1;
    var stops = Array.prototype.slice.call(document.querySelectorAll('main > section'));
    var tops = stops.map(topOf), i = 0;
    tops[0] = 0;                                          // the first stop includes the header above the hero
    while (i < tops.length - 1 && tops[i + 1] <= y + 2) i++;
    var top = tops[i], bottom = top + stops[i].offsetHeight;
    var tall = stops[i].offsetHeight > view + 24;

    if (track && stops[i].id === 'mentor' && Math.abs(y - top) < 3) {   // slide the mentors first
      if ((dir > 0 && !trackEnd()) || (dir < 0 && !trackStart())) { e.preventDefault(); pageTrack(dir); hold(750); return; }
    }
    if (dir > 0) {
      if (tall && bottom > y + view + 2) return;          // more of this section below: scroll normally
      e.preventDefault();
      glideTo(i + 1 < tops.length ? tops[i + 1] : root.scrollHeight);
    } else {
      if (tall && y > top + 2) return;                    // inside a tall section: scroll normally
      e.preventDefault();
      if (y > top + 2) glideTo(top);
      else if (i > 0) glideTo(stops[i - 1].offsetHeight > view + 24 ? top - view : tops[i - 1]);
    }
  }, { passive: false });
})();
