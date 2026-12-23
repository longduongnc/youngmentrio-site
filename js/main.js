// Young Mentrio: sticky header with a bar of sections, full-screen menu, section entrances, the sliding
// fields row, rows with arrow buttons (mentors, news), mentor profile popup, booking form, desktop section paging.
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
  // The booking form has no address yet (its action is empty): hide the booking section and every link to it
  var bookForm = document.querySelector('.book-form');
  if (bookForm && !bookForm.getAttribute('action')) {
    bookForm.closest('section').hidden = true;
    document.querySelectorAll('.nav-book').forEach(function (a) { a.hidden = true; });
    bookForm = null;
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
    fieldsTrack.style.setProperty('--words', fieldsTrack.children.length);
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
    // "Đặt lịch": close the popup, go to the booking form with this mentor already chosen
    var bookBtn = dlg.querySelector('.md-book');
    var mentorSelect = document.getElementById('bf-mentor');
    if (bookBtn && bookForm && mentorSelect) {
      bookBtn.addEventListener('click', function (e) {
        e.preventDefault();
        mentorSelect.value = people[at].name;
        mentorSelect.dispatchEvent(new Event('change'));   // the sentence's blank resizes to the name
        opener = null;                                   // stay at the form, don't jump back to the card
        dlg.close();
        document.getElementById('dat-lich').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        if (window.matchMedia('(pointer: fine)').matches) {   // keyboards and mice continue in the form; phones don't get a keyboard popping up
          setTimeout(function () {
            var empty = Array.prototype.filter.call(bookForm.querySelectorAll('[required]'), function (f) { return !f.value; })[0] || mentorSelect;
            (document.getElementById(empty.id + '-btn') || empty).focus({ preventScroll: true });   // a list is reached through its button
          }, reduce ? 0 : 700);
        }
      });
    }
  }

  /* ---------- Đặt lịch: the form posts to the Google Apps Script web app named in its action, which emails the
     request and saves it in a Google Sheet. Without JavaScript the browser posts the form itself. ---------- */
  if (bookForm) {
    var started = Date.now();
    var bfBody = bookForm.querySelector('.bf-body'), bfDone = bookForm.querySelector('.bf-done');
    var bfSend = bookForm.querySelector('.bf-send'), bfStatus = bookForm.querySelector('.bf-status');
    var two = function (n) { return (n < 10 ? '0' : '') + n; };
    var now = new Date();
    bookForm.elements.date.min = now.getFullYear() + '-' + two(now.getMonth() + 1) + '-' + two(now.getDate());
    // Each blank in the sentence is as wide as what it shows: the chosen option, the typed name or its placeholder.
    var sentence = bookForm.querySelector('.bf-sentence');
    var meter = document.createElement('span');
    meter.className = 'bf-meter';
    meter.setAttribute('aria-hidden', 'true');
    sentence.appendChild(meter);
    var blanks = Array.prototype.slice.call(sentence.querySelectorAll('.bf-in input:not([type="date"])'));
    var fitBlank = function (el) {
      var shown = el.tagName === 'SELECT' ? (el.options[el.selectedIndex] || {}).text : (el.value || el.placeholder);
      meter.textContent = shown || ' ';
      var w = Math.min(Math.ceil(meter.getBoundingClientRect().width), sentence.clientWidth - 40);   // a very long name stays on screen
      meter.textContent = '';                                   // an empty meter takes no room
      el.style.width = 'calc(' + w + 'px + ' + (el.tagName === 'SELECT' ? '1.1em' : '.2em') + ')';
    };
    // the question box is one line and grows as the student writes
    var topic = bookForm.elements.topic;
    var growTopic = function () {
      topic.style.height = 'auto';
      topic.style.height = topic.scrollHeight + 2 + 'px';
      topic.style.overflowY = topic.scrollHeight > topic.clientHeight + 2 ? 'auto' : 'hidden';
    };
    topic.addEventListener('input', growTopic);
    /* The choices in the sentence. Each native <select> stays in place, hidden: it is what the form sends and what
       works without JavaScript. A button in the sentence stands in for it and opens a list styled like the site
       (mentors with their face and role). Keyboard: arrows, Home/End, Enter or Space to choose, Esc to close,
       letters to jump to a choice. */
    var pickers = [];
    var placeNear = function (panel, anchor) {   // under the choice, or above it when there is more room there; never off screen
      var s = sentence.getBoundingClientRect(), r = anchor.getBoundingClientRect();
      var vw = document.documentElement.clientWidth, w = panel.offsetWidth, h = panel.offsetHeight;
      var below = window.innerHeight - r.bottom, above = r.top - headerHeight();
      var up = below < h + 16 && above > below;
      panel.style.left = (Math.max(12, Math.min(r.left, vw - 12 - w)) - s.left) + 'px';
      panel.style.top = (up ? r.top - s.top - h - 8 : r.bottom - s.top + 8) + 'px';
      panel.classList.toggle('up', up);
    };
    var fold = function (t) { return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase(); };
    Array.prototype.forEach.call(sentence.querySelectorAll('.bf-in select'), function (sel) {
      var wrap = sel.parentNode, labelId = sel.getAttribute('aria-labelledby');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bf-pick';
      btn.id = sel.id + '-btn';
      btn.setAttribute('role', 'combobox');
      btn.setAttribute('aria-haspopup', 'listbox');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', sel.id + '-list');
      btn.setAttribute('aria-labelledby', labelId);
      var list = document.createElement('ul');
      list.id = sel.id + '-list';
      list.className = 'bf-list' + (sel.id === 'bf-mentor' ? ' bf-list-people' : '');
      list.setAttribute('role', 'listbox');
      list.setAttribute('aria-labelledby', labelId);
      list.hidden = true;
      var items = [];
      Array.prototype.forEach.call(sel.options, function (o, k) {
        if (!o.value) return;                                   // "chọn ..." is the prompt, not a choice
        var li = document.createElement('li');
        li.id = sel.id + '-o' + k;
        li.setAttribute('role', 'option');
        li.dataset.index = k;
        li.dataset.key = fold(o.dataset.title || o.text);
        if (o.dataset.face || o.dataset.title) {
          var pic;
          if (o.dataset.face) { pic = document.createElement('img'); pic.src = o.dataset.face; pic.alt = ''; pic.width = 40; pic.height = 40; pic.loading = 'lazy'; }
          else { pic = document.createElement('i'); pic.className = 'bf-opt-q'; pic.textContent = '?'; li.className = 'sep'; }
          var txt = document.createElement('span'), b = document.createElement('b'), note = document.createElement('small');
          txt.className = 'bf-opt-text';
          b.textContent = o.dataset.title || o.text;
          note.textContent = o.dataset.role || o.dataset.note || '';
          txt.appendChild(b);
          if (note.textContent) txt.appendChild(note);
          li.appendChild(pic);
          li.appendChild(txt);
        } else {
          li.textContent = o.text;
        }
        list.appendChild(li);
        items.push(li);
      });
      sel.classList.add('bf-native');
      sel.tabIndex = -1;
      sel.setAttribute('aria-hidden', 'true');
      wrap.insertBefore(btn, sel.nextSibling);
      sentence.appendChild(list);

      var active = -1, typed = '', typedAt = 0;
      var setActive = function (i) {
        if (!items.length) return;
        if (active >= 0) items[active].classList.remove('active');
        active = Math.max(0, Math.min(items.length - 1, i));
        var li = items[active];
        li.classList.add('active');
        btn.setAttribute('aria-activedescendant', li.id);
        if (li.offsetTop < list.scrollTop) list.scrollTop = li.offsetTop - 6;
        else if (li.offsetTop + li.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = li.offsetTop + li.offsetHeight - list.clientHeight + 6;
      };
      var current = function () { for (var i = 0; i < items.length; i++) if (+items[i].dataset.index === sel.selectedIndex) return i; return -1; };
      var sync = function () {
        var o = sel.options[sel.selectedIndex];
        btn.textContent = o ? o.text : '';
        btn.classList.toggle('empty', !(o && o.value));
        if (o && o.value) {
          wrap.classList.remove('bad');
          if (bfStatus.dataset.kind === 'missing') { bfStatus.textContent = ''; bfStatus.classList.remove('err'); delete bfStatus.dataset.kind; }
        }
        items.forEach(function (li) { li.setAttribute('aria-selected', +li.dataset.index === sel.selectedIndex ? 'true' : 'false'); });
      };
      var close = function () {
        if (list.hidden) return;
        list.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        btn.removeAttribute('aria-activedescendant');
        wrap.classList.remove('open');
      };
      var open = function (at, byPointer) {
        pickers.forEach(function (p) { if (p.close !== close) p.close(); });
        list.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        wrap.classList.add('open');
        placeNear(list, btn);
        var cur = current();
        if (byPointer) {   // opened by tap or click: no row lit up until the pointer or a key moves; show the current choice
          if (active >= 0) items[active].classList.remove('active');
          active = -1;
          btn.removeAttribute('aria-activedescendant');
          list.scrollTop = cur >= 0 ? items[cur].offsetTop - 6 : 0;
        } else {
          setActive(at != null ? at : (cur >= 0 ? cur : 0));
        }
      };
      var step = function (d) { setActive(active < 0 ? Math.max(current(), 0) : active + d); };
      var choose = function (i, keepFocus) {
        sel.selectedIndex = +items[i].dataset.index;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        close();
        if (keepFocus !== false) btn.focus();
      };
      var jump = function (ch) {   // typing letters jumps to the first choice that starts with them
        var now = Date.now();
        typed = (now - typedAt > 700 ? '' : typed) + fold(ch);
        typedAt = now;
        var from = typed.length > 1 ? active : active + 1;
        for (var n = 0; n < items.length; n++) {
          var k = (Math.max(from, 0) + n) % items.length;
          if (items[k].dataset.key.indexOf(typed) === 0) return k;
        }
        return -1;
      };
      btn.addEventListener('click', function () { if (list.hidden) open(null, true); else close(); });
      btn.addEventListener('keydown', function (e) {
        var isOpen = !list.hidden, k = e.key;
        if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && k !== ' ') {
          var hit = jump(k);
          if (hit >= 0) { if (isOpen) setActive(hit); else open(hit); }
          e.preventDefault();
          return;
        }
        if (!isOpen) {
          if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter' || k === ' ') { e.preventDefault(); open(); }
          else if (k === 'Home') { e.preventDefault(); open(0); }
          else if (k === 'End') { e.preventDefault(); open(items.length - 1); }
          return;
        }
        if (k === 'ArrowDown') { e.preventDefault(); step(1); }
        else if (k === 'ArrowUp') { e.preventDefault(); step(-1); }
        else if (k === 'Home') { e.preventDefault(); setActive(0); }
        else if (k === 'End') { e.preventDefault(); setActive(items.length - 1); }
        else if (k === 'PageDown') { e.preventDefault(); step(5); }
        else if (k === 'PageUp') { e.preventDefault(); step(-5); }
        else if (k === 'Enter' || k === ' ') { e.preventDefault(); if (active >= 0) choose(active); else close(); }
        else if (k === 'Escape') { e.preventDefault(); close(); }
        else if (k === 'Tab') { if (active >= 0) choose(active, false); else close(); }
      });
      btn.addEventListener('blur', function () { setTimeout(function () { if (!list.contains(document.activeElement)) close(); }, 0); });
      list.addEventListener('mousedown', function (e) { e.preventDefault(); });   // keep focus on the button
      list.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li) choose(items.indexOf(li)); });
      list.addEventListener('mousemove', function (e) { var li = e.target.closest('li'); if (li && items.indexOf(li) !== active) setActive(items.indexOf(li)); });
      sel.addEventListener('change', sync);
      sel.addEventListener('invalid', function (e) { e.preventDefault(); wrap.classList.add('bad'); });
      sync();
      pickers.push({ sel: sel, btn: btn, wrap: wrap, list: list, close: close, sync: sync });
    });
    /* The day. The native date box stays, hidden, for the form; a button in the sentence opens a calendar in the
       site's style. Weeks start on Monday; days before today (or over a year away) can't be picked. Keyboard: arrows
       move a day or a week, Page Up/Down a month, Home/End to the week's start/end, Enter to choose, Esc to close. */
    (function () {
      var input = bookForm.elements.date, wrap = input.parentNode, labelId = input.getAttribute('aria-labelledby');
      var DAYS = ['Chủ nhật', 'thứ Hai', 'thứ Ba', 'thứ Tư', 'thứ Năm', 'thứ Sáu', 'thứ Bảy'];
      var iso = function (d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); };
      var parse = function (s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
      var first = function (d) { return new Date(d.getFullYear(), d.getMonth(), 1); };
      var today = new Date(); today.setHours(0, 0, 0, 0);
      var lastDay = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate());
      var clamp = function (d) { return d < today ? new Date(today) : d > lastDay ? new Date(lastDay) : d; };
      var said = function (d) { var w = DAYS[d.getDay()]; return w.charAt(0).toUpperCase() + w.slice(1) + ', ' + d.getDate() + ' tháng ' + (d.getMonth() + 1) + ' năm ' + d.getFullYear(); };
      var short = function (d) { return DAYS[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1) + (d.getFullYear() !== today.getFullYear() ? '/' + d.getFullYear() : ''); };
      var arrow = function (path) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>'; };

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'bf-pick';
      btn.id = 'bf-date-btn';
      btn.setAttribute('aria-haspopup', 'dialog');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-controls', 'bf-date-cal');
      btn.setAttribute('aria-labelledby', labelId + ' bf-date-btn');
      var cal = document.createElement('div');
      cal.id = 'bf-date-cal';
      cal.className = 'bf-cal';
      cal.setAttribute('role', 'dialog');
      cal.setAttribute('aria-label', 'Chọn ngày muốn gặp');
      cal.hidden = true;
      cal.innerHTML = '<div class="bf-cal-top"><button type="button" class="bf-cal-nav" data-step="-1" aria-label="Tháng trước">' + arrow('M15 5l-7 7 7 7') + '</button>' +
        '<p class="bf-cal-title" aria-live="polite"></p><button type="button" class="bf-cal-nav" data-step="1" aria-label="Tháng sau">' + arrow('M9 5l7 7-7 7') + '</button></div>' +
        '<table class="bf-cal-grid" role="grid"><thead><tr>' +
        [['T2', 'Thứ Hai'], ['T3', 'Thứ Ba'], ['T4', 'Thứ Tư'], ['T5', 'Thứ Năm'], ['T6', 'Thứ Sáu'], ['T7', 'Thứ Bảy'], ['CN', 'Chủ nhật']]
          .map(function (d) { return '<th scope="col"><abbr title="' + d[1] + '">' + d[0] + '</abbr></th>'; }).join('') +
        '</tr></thead><tbody></tbody></table>';
      input.classList.add('bf-native');
      input.tabIndex = -1;
      input.setAttribute('aria-hidden', 'true');
      wrap.classList.add('has-pick');
      wrap.insertBefore(btn, input.nextSibling);
      sentence.appendChild(cal);
      var title = cal.querySelector('.bf-cal-title'), body = cal.querySelector('tbody'), navs = cal.querySelectorAll('.bf-cal-nav');
      var view = first(today), focusDay = today;

      var render = function () {
        title.textContent = 'Tháng ' + (view.getMonth() + 1) + ', ' + view.getFullYear();
        navs[0].disabled = +view <= +first(today);
        navs[1].disabled = +view >= +first(lastDay);
        var chosen = parse(input.value), rows = '';
        var start = new Date(view.getFullYear(), view.getMonth(), 1 - (view.getDay() + 6) % 7);   // the Monday on or before the 1st
        for (var n = 0; n < 42; n++) {                                                         // always six weeks: the calendar keeps its size
          var d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + n);
          var cls = (d.getMonth() !== view.getMonth() ? ' out' : '') + (+d === +today ? ' today' : '') + (chosen && +d === +chosen ? ' on' : '');
          if (n % 7 === 0) rows += '<tr>';
          rows += '<td role="gridcell"' + (chosen && +d === +chosen ? ' aria-selected="true"' : '') + '><button type="button" tabindex="-1" data-iso="' + iso(d) + '"' +
            (cls ? ' class="' + cls.trim() + '"' : '') + (d < today || d > lastDay ? ' aria-disabled="true"' : '') + ' aria-label="' + said(d) + '">' + d.getDate() + '</button></td>';
          if (n % 7 === 6) rows += '</tr>';
        }
        body.innerHTML = rows;
        var f = body.querySelector('[data-iso="' + iso(focusDay) + '"]');
        if (f) f.tabIndex = 0;
      };
      var dayButton = function () { return body.querySelector('[data-iso="' + iso(focusDay) + '"]'); };
      var moveTo = function (d) {
        focusDay = clamp(d);
        if (+first(focusDay) !== +view) view = first(focusDay);
        render();
        dayButton().focus();
      };
      var close = function (refocus) {
        if (cal.hidden) return;
        cal.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        wrap.classList.remove('open');
        if (refocus) btn.focus();
      };
      var open = function () {
        pickers.forEach(function (p) { if (p.sel !== input) p.close(); });
        var chosen = parse(input.value);
        focusDay = clamp(chosen || today);
        view = first(focusDay);
        render();
        cal.hidden = false;
        btn.setAttribute('aria-expanded', 'true');
        wrap.classList.add('open');
        placeNear(cal, btn);
        dayButton().focus({ preventScroll: true });
      };
      var sync = function () {
        var chosen = parse(input.value);
        btn.textContent = chosen ? short(chosen) : 'chọn ngày';
        btn.classList.toggle('empty', !chosen);
        if (chosen) {
          wrap.classList.remove('bad');
          if (bfStatus.dataset.kind === 'missing') { bfStatus.textContent = ''; bfStatus.classList.remove('err'); delete bfStatus.dataset.kind; }
        }
      };
      var choose = function (d) {
        input.value = iso(d);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        close(true);
      };
      btn.addEventListener('click', function () { if (cal.hidden) open(); else close(); });
      btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' && cal.hidden) { e.preventDefault(); open(); } });
      cal.addEventListener('click', function (e) {
        var nav = e.target.closest('.bf-cal-nav'), day = e.target.closest('[data-iso]');
        if (nav && !nav.disabled) {
          var step = +nav.dataset.step;
          view = new Date(view.getFullYear(), view.getMonth() + step, 1);
          focusDay = clamp(new Date(view.getFullYear(), view.getMonth(), Math.min(focusDay.getDate(), new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate())));
          render();
          if (nav.disabled) (dayButton() || navs[step > 0 ? 0 : 1]).focus();   // the button just switched off: keep focus in the calendar
        } else if (day && day.getAttribute('aria-disabled') !== 'true') {
          choose(parse(day.dataset.iso));
        }
      });
      cal.addEventListener('keydown', function (e) {
        var k = e.key;
        if (k === 'Escape') { e.preventDefault(); close(true); return; }
        if (k === 'Tab') {   // stay inside the calendar: previous month, next month, the day
          var stops = [navs[0], navs[1], dayButton()].filter(function (el) { return el && !el.disabled; });
          var at = stops.indexOf(document.activeElement);
          e.preventDefault();
          stops[(at + (e.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
          return;
        }
        if (!e.target.dataset.iso) return;
        var d = parse(e.target.dataset.iso), y = d.getFullYear(), m = d.getMonth(), dd = d.getDate();
        var to = null;
        if (k === 'ArrowLeft') to = new Date(y, m, dd - 1);
        else if (k === 'ArrowRight') to = new Date(y, m, dd + 1);
        else if (k === 'ArrowUp') to = new Date(y, m, dd - 7);
        else if (k === 'ArrowDown') to = new Date(y, m, dd + 7);
        else if (k === 'Home') to = new Date(y, m, dd - (d.getDay() + 6) % 7);
        else if (k === 'End') to = new Date(y, m, dd + (7 - d.getDay()) % 7);
        else if (k === 'PageUp' || k === 'PageDown') {
          var mm = m + (k === 'PageDown' ? 1 : -1) * (e.shiftKey ? 12 : 1);
          to = new Date(y, mm, Math.min(dd, new Date(y, mm + 1, 0).getDate()));
        } else if (k === 'Enter' || k === ' ') {
          e.preventDefault();
          if (e.target.getAttribute('aria-disabled') !== 'true') choose(d);
          return;
        }
        if (to) { e.preventDefault(); moveTo(to); }
      });
      input.addEventListener('change', sync);
      input.addEventListener('invalid', function (e) { e.preventDefault(); wrap.classList.add('bad'); });
      sync();
      pickers.push({ sel: input, btn: btn, wrap: wrap, list: cal, close: function () { close(false); }, sync: sync });
    })();
    document.addEventListener('pointerdown', function (e) {
      pickers.forEach(function (p) { if (!p.list.hidden && !p.list.contains(e.target) && e.target !== p.btn) p.close(); });
    });
    window.addEventListener('resize', function () { pickers.forEach(function (p) { p.close(); }); });
    // A choice left empty: say which, and go to it (before the browser checks the other fields)
    bfSend.addEventListener('click', function (e) {
      var missing = pickers.filter(function (p) { return p.sel.required && !p.sel.value; });
      if (!missing.length) return;
      e.preventDefault();
      missing.forEach(function (p) { p.wrap.classList.add('bad'); });
      bfStatus.textContent = 'Bạn chưa chọn: ' + missing.map(function (p) { return document.getElementById(p.sel.getAttribute('aria-labelledby')).textContent.toLowerCase(); }).join(', ') + '.';
      bfStatus.classList.add('err');
      bfStatus.dataset.kind = 'missing';
      missing[0].btn.focus();
    });
    var fitAll = function () { blanks.forEach(fitBlank); growTopic(); pickers.forEach(function (p) { p.sync(); }); };
    blanks.forEach(function (el) {
      el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', function () { fitBlank(el); });
    });
    fitAll();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
    var fitTimer = null;
    window.addEventListener('resize', function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitAll, 120); });
    bookForm.addEventListener('submit', function (e) {
      e.preventDefault();
      if (bfSend.getAttribute('aria-busy') === 'true') return;
      var data = new URLSearchParams(new FormData(bookForm));
      data.set('via', 'js');
      data.set('elapsed', String(Date.now() - started));   // the script ignores forms sent faster than a person can type
      bfSend.setAttribute('aria-busy', 'true');
      bfSend.textContent = 'Đang gửi…';
      bfStatus.textContent = '';
      bfStatus.classList.remove('err');
      fetch(bookForm.action, { method: 'POST', body: data })
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
        .then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'not sent');
          var mentor = bookForm.elements.mentor.value;
          bookForm.querySelector('.bf-who-line').textContent = mentor && mentor.indexOf('Chưa chắc') !== 0 ? ' với mentor ' + mentor : '';
          ['mentor', 'topic', 'date', 'slot'].forEach(function (n) { bookForm.elements[n].value = ''; });   // keep who they are for another request
          bookForm.elements.format.selectedIndex = 0;
          fitAll();
          bfBody.hidden = true;
          bfDone.hidden = false;
          bfDone.focus();
        })
        .catch(function () {
          bfStatus.textContent = 'Chưa gửi được yêu cầu. Kiểm tra kết nối mạng rồi bấm gửi lại, hoặc nhắn Zalo 0931 175 694.';
          bfStatus.classList.add('err');
        })
        .then(function () {
          bfSend.removeAttribute('aria-busy');
          bfSend.textContent = 'Gửi yêu cầu';
        });
    });
    bookForm.querySelector('.bf-again').addEventListener('click', function () {
      bfDone.hidden = true;
      bfBody.hidden = false;
      started = Date.now();
      document.getElementById('bf-mentor-btn').focus();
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
