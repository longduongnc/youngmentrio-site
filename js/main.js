// Young Mentrio: sticky header with a bar of sections, full-screen menu, section entrances, the sliding
// fields row, rows with arrow buttons (mentors, news), mentor profile popup, desktop section paging.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var header = document.querySelector('.site-header');
  // No news yet: hide the news section and its menu links (the stylesheet does the same without JavaScript)
  var news = document.getElementById('tin-tuc');
  if (news && !news.querySelector('.news-card')) {
    news.hidden = true;
    document.querySelectorAll('.nav-news').forEach(function (a) { a.hidden = true; });
  }
  var sections = Array.prototype.slice.call(document.querySelectorAll('main > section[data-label]'))
    .filter(function (s) { return !s.hidden; });
  function headerHeight() { return header ? header.offsetHeight : 0; }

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

  /* ---------- Full-screen menu (phones and tablets) ---------- */
  var menu = document.getElementById('menu');
  var menuOpener = null;
  function focusables() { return Array.prototype.filter.call(menu.querySelectorAll('a[href], button'), function (el) { return el.getClientRects().length > 0; }); }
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

  /* ---------- Header: stays on screen; once you scroll it shows a bar with one segment per section
     (passed ones filled, the current one orange) and underlines the menu link of the section you are in ---------- */
  var bar = document.createElement('ol');
  bar.className = 'hdr-steps';
  bar.setAttribute('aria-hidden', 'true');   // a mouse shortcut: the menu links and the full-screen menu cover keyboards and screen readers
  sections.forEach(function (s) {
    var li = document.createElement('li'), a = document.createElement('a'), tip = document.createElement('span');
    a.href = '#' + s.id;
    a.tabIndex = -1;
    tip.textContent = s.dataset.label;
    a.appendChild(tip);
    li.appendChild(a);
    bar.appendChild(li);
  });
  header.appendChild(bar);
  var barLinks = bar.querySelectorAll('a');
  var navLinks = document.querySelectorAll('.nav a[href^="#"]');
  var current = -1;
  function setCurrent(i) {
    if (i === current || i < 0) return;
    current = i;
    barLinks.forEach(function (a, k) {
      a.classList.toggle('on', k === i);
      a.classList.toggle('done', k < i);
    });
    var id = '#' + sections[i].id;
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  setCurrent(0);
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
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

  /* ---------- Statement: the questions drift with the mouse ---------- */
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

  /* ---------- Nguyên tắc: dots in the top-right corner ripple outward like waves on water.
     Drawn only while the section is on screen; one still frame for visitors who turn motion off. ---------- */
  var dots = document.querySelector('canvas.deco-dots');
  if (dots && dots.getContext) {
    var dctx = dots.getContext('2d'), dW = 0, dH = 0, dRaf = 0, dOn = false, dT0 = performance.now();
    var sizeDots = function () {
      var r = Math.min(2, window.devicePixelRatio || 1);
      dW = dots.clientWidth; dH = dots.clientHeight;
      dots.width = Math.round(dW * r); dots.height = Math.round(dH * r);
      dctx.setTransform(r, 0, 0, r, 0, 0);
    };
    var drawDots = function (now) {
      dRaf = 0;
      if (!dW || !dH) return;
      var t = reduce ? 0 : (now - dT0) / 1000, gap = 26;
      dctx.clearRect(0, 0, dW, dH);
      dctx.fillStyle = '#1F4FD8';
      for (var y = gap / 2; y < dH; y += gap) {
        for (var x = gap / 2; x < dW; x += gap) {
          var s = Math.sin(Math.sqrt((dW - x) * (dW - x) + y * y) / 46 - t * 1.5);   // a ripple moving out from the corner
          dctx.globalAlpha = .22 + .17 * (s + 1);
          dctx.beginPath();
          dctx.arc(x, y + s * 3, 1.5 + .7 * (s + 1), 0, 6.2832);
          dctx.fill();
        }
      }
      if (dOn && !reduce) dRaf = requestAnimationFrame(drawDots);
    };
    sizeDots();
    drawDots(performance.now());
    window.addEventListener('resize', function () { sizeDots(); if (!dRaf) drawDots(performance.now()); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        dOn = entries[0].isIntersecting;
        if (dOn && !dRaf && !reduce) dRaf = requestAnimationFrame(drawDots);
        if (!dOn && dRaf) { cancelAnimationFrame(dRaf); dRaf = 0; }
      }).observe(dots);
    }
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

  /* ---------- Rails (the mentors, the news): an arrow moves the row and it stops on a whole item.
     data-step="page" rows move exactly one screenful (the next set of whole cards), others about three
     quarters. An arrow turns off at its end; both hide when everything already fits. ---------- */
  document.querySelectorAll('.rail').forEach(function (rail) {
    var track = rail.querySelector('.rail-track');
    var btns = rail.querySelectorAll('.rail-btn');
    if (!track) return;
    function update() {
      var max = track.scrollWidth - track.clientWidth, x = Math.abs(track.scrollLeft);
      rail.classList.toggle('static', max < 4);
      rail.classList.toggle('at-start', x < 4);
      rail.classList.toggle('at-end', x > max - 4);
      btns.forEach(function (b) {
        var off = Number(b.dataset.dir) < 0 ? x < 4 : x > max - 4;
        b.setAttribute('aria-disabled', off ? 'true' : 'false');   // not "disabled", so keyboard focus stays on the button
      });
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('aria-disabled') === 'true') return;
        var step = rail.dataset.step === 'page'
          ? track.clientWidth + (parseFloat(getComputedStyle(track).columnGap) || 0)
          : Math.max(track.clientWidth * 0.75, 120);
        track.scrollBy({ left: Number(b.dataset.dir) * step, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    var raf = 0;
    track.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }, { passive: true });
    window.addEventListener('resize', update);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
    update();
  });

  /* ---------- Fields row: a copy follows the list, so the slow slide (css/site.css) loops without a jump ---------- */
  var fieldsTrack = document.querySelector('.fields-track');
  if (fieldsTrack && fieldsTrack.children.length) {
    Array.prototype.slice.call(fieldsTrack.children).forEach(function (li) {
      var copy = li.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      fieldsTrack.appendChild(copy);
    });
    fieldsTrack.parentNode.classList.add('loop');
  }

  /* ---------- Mentor profile popup: "Xem hồ sơ" (or a hero portrait) opens the mentor's poster;
     arrows, arrow keys or a swipe move to the next mentor; Esc, the close button or the backdrop close it ---------- */
  var dlg = document.getElementById('ho-so');
  var mores = Array.prototype.slice.call(document.querySelectorAll('.m-more'));
  if (dlg && mores.length && typeof dlg.showModal === 'function') {
    var poster = dlg.querySelector('.md-poster'), count = dlg.querySelector('.md-count'), title = dlg.querySelector('#md-title');
    var people = mores.map(function (b) {
      return { slug: b.dataset.mentor, name: b.closest('.m-card').querySelector('h3').textContent, alt: b.dataset.alt || '' };
    });
    var at = 0, opener = null;
    var srcOf = function (i) { return 'img/mentors/poster/' + people[i].slug + '.webp'; };
    var wrap = function (i) { return (i + people.length) % people.length; };
    var show = function (i, dir) {
      at = wrap(i);
      poster.src = srcOf(at);
      poster.alt = people[at].alt;
      title.textContent = 'Hồ sơ mentor ' + people[at].name;
      count.textContent = (at + 1) + ' / ' + people.length;
      if (dir) {
        poster.style.setProperty('--dir', dir);
        poster.classList.remove('swap');
        void poster.offsetWidth;                 // restart the slide-in
        poster.classList.add('swap');
      }
      [wrap(at + 1), wrap(at - 1)].forEach(function (k) { new Image().src = srcOf(k); });   // have the neighbours ready
    };
    var openMentor = function (slug, from) {
      var i = 0;
      people.forEach(function (p, k) { if (p.slug === slug) i = k; });
      opener = from || null;
      show(i);
      root.classList.add('modal-open');
      dlg.showModal();
    };
    dlg.addEventListener('close', function () {
      root.classList.remove('modal-open');
      if (opener) opener.focus();
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });   // a click on the dimmed backdrop
    dlg.querySelector('.md-close').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.md-prev').addEventListener('click', function () { show(at - 1, -1); });
    dlg.querySelector('.md-next').addEventListener('click', function () { show(at + 1, 1); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(at + 1, 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(at - 1, -1); }
    });
    var sx = null;
    poster.addEventListener('pointerdown', function (e) { sx = e.clientX; });
    poster.addEventListener('pointerup', function (e) {
      if (sx === null) return;
      var dx = e.clientX - sx;
      sx = null;
      if (Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    });
    poster.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // the whole card opens the poster, not only its "Xem hồ sơ" button (which keyboards use)
    mores.forEach(function (b) {
      b.closest('.m-card').addEventListener('click', function () { openMentor(b.dataset.mentor, b); });
    });
    document.querySelectorAll('.col[data-mentor]').forEach(function (a) {
      a.addEventListener('click', function (e) { e.preventDefault(); openMentor(a.dataset.mentor, a); });
    });
  }

  /* ---------- Desktop section paging ----------
     One wheel/trackpad gesture glides to the next or previous section and stops there, just below the header.
     A section taller than the screen scrolls normally until its end. Keyboard, links and touch are left to the browser. */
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
    if (dlg && dlg.open) { e.preventDefault(); return; }        // the page stays put behind the profile popup
    var now = Date.now(), gap = now - lastWheel;
    lastWheel = now;
    if (locked) { e.preventDefault(); return; }
    if (waitForPause) {                                   // swallow trackpad inertia from the last gesture
      if (gap < 160) { e.preventDefault(); return; }
      waitForPause = false;
    }
    var y = window.scrollY, view = window.innerHeight, H = headerHeight(), dir = e.deltaY > 0 ? 1 : -1;
    var tops = sections.map(function (s) { return topOf(s) - H; }), i = 0;   // a section's stop: its top edge just under the header
    tops[0] = 0;
    while (i < tops.length - 1 && tops[i + 1] <= y + 2) i++;
    var s = sections[i], start = tops[i], end = topOf(s) + s.offsetHeight;
    var tall = s.offsetHeight > view - H + 24;

    if (dir > 0) {
      if (tall && end > y + view + 2) return;             // more of this section below: scroll normally
      e.preventDefault();
      glideTo(i + 1 < tops.length ? tops[i + 1] : root.scrollHeight);
    } else {
      if (tall && y > start + 2) return;                  // inside a tall section: scroll normally
      e.preventDefault();
      if (y > start + 2) glideTo(start);
      else if (i > 0) {
        var prev = sections[i - 1];
        glideTo(prev.offsetHeight > view - H + 24 ? topOf(prev) + prev.offsetHeight - view : tops[i - 1]);
      }
    }
  }, { passive: false });
})();
