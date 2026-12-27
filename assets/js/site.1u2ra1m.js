/* Bethany Korean UMC · site.js (의존성 없음) */
(function () {
  'use strict';
  var BK = window.BK || { lang: 'ko', t: {} };
  var T = BK.t || {};
  var doc = document, root = doc.documentElement;
  var $ = function (s, el) { return (el || doc).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 200); };
  var nyFmt = function (o) { try { return new Intl.DateTimeFormat(o.locale, Object.assign({ timeZone: 'America/New_York' }, o.opts)).format(new Date()); } catch (e) { return null; } };
  var nyDate = function () { return nyFmt({ locale: 'en-CA', opts: { year: 'numeric', month: '2-digit', day: '2-digit' } }); };
  var nyDay = function () { return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(nyFmt({ locale: 'en-US', opts: { weekday: 'short' } })); };

  /* ---------- 뒤로 단추 ----------
     메뉴, 사진 크게 보기, 쇼츠를 연 채 휴대폰 '뒤로'를 누르면 화면을 나가지 않고 그 창만 닫힙니다.
     열 때 기록을 한 칸 넣고, 단추나 Esc 로 닫으면 그 칸을 되돌립니다 */
  var ovClose = null;
  function ovOpen(close) {
    try { history.pushState({ ov: 1 }, '', location.href); ovClose = close; } catch (e) { ovClose = null; }
  }
  function ovDone() {
    if (!ovClose) return;
    ovClose = null;
    history.back();
  }
  window.addEventListener('popstate', function () {
    var c = ovClose;
    if (c) { ovClose = null; c(true); }
  });

  /* ---------- header ---------- */
  var header = $('[data-header]');
  var noticeBar = $('[data-notice]');
  if (noticeBar) {
    var setNoticeH = function () { document.documentElement.style.setProperty('--notice-h', noticeBar.offsetHeight + 'px'); };
    setNoticeH();
    window.addEventListener('resize', setNoticeH);
  }
  if (header && header.classList.contains('is-overlay')) {
    var bar = $('[data-notice]');
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      if (bar) header.style.top = Math.max(0, bar.offsetHeight - window.scrollY) + 'px';
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
  }
  // 현재 메뉴 표시(서버가 못 정한 경우)
  if (!$('.nav a[aria-current]')) {
    var p = location.pathname;
    $$('.nav a').forEach(function (a) {
      var h = a.getAttribute('href');
      if (h && h.length > 4 && p.indexOf(h) === 0) a.setAttribute('aria-current', 'page');
    });
  }

  /* ---------- mobile menu ---------- */
  var menu = $('#mnav'), openBtn = $('[data-menu-open]');
  function closeMenu(byBack) {
    if (!menu || menu.hidden) return;
    if (byBack !== true) ovDone();
    menu.hidden = true;
    root.classList.remove('menu-open');
    openBtn && openBtn.setAttribute('aria-expanded', 'false');
    openBtn && openBtn.focus();
  }
  function openMenu() {
    menu.hidden = false;
    root.classList.add('menu-open');
    openBtn.setAttribute('aria-expanded', 'true');
    var first = $('a, button', menu);
    first && first.focus();
    ovOpen(closeMenu);
  }
  if (menu && openBtn) {
    menu.tabIndex = -1; // 빈 곳을 눌러도 초점이 메뉴 안에 남아 Esc 가 먹게
    openBtn.addEventListener('click', openMenu);
    $$('[data-menu-close]', menu).forEach(function (b) { b.addEventListener('click', closeMenu); });
    menu.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeMenu(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('a[href], button:not([disabled])', menu).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && (doc.activeElement === f[0] || doc.activeElement === menu)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080) closeMenu(); });
    // 메뉴에서 고른 화면은 메뉴가 넣어 둔 기록 자리에 들어갑니다(뒤로 한 번에 원래 화면으로)
    menu.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || !ovClose || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.origin !== location.origin) return;
      e.preventDefault();
      // 같은 화면의 #자리(예: 예배 화면에서 '주일예배'): 메뉴를 닫고 그 자리로. 메뉴가 넣은 기록 자리를 #주소로 바꿔 뒤로 한 번에 원래대로
      if (a.hash && a.pathname === location.pathname && a.search === location.search) { ovClose = null; closeMenu(true); }
      location.replace(a.href);
    });
    // 뒤로 와서 되살아난 화면(bfcache)에 메뉴가 열린 채 남지 않게
    window.addEventListener('pageshow', function (e) { if (e.persisted && !menu.hidden) { ovClose = null; closeMenu(true); } });
  }

  /* ---------- text size ---------- */
  var tsBtns = $$('[data-textsize]');
  function syncTs() {
    var on = root.classList.contains('text-lg');
    tsBtns.forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
  }
  tsBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var on = root.classList.toggle('text-lg');
      try { localStorage.setItem('bk-text', on ? 'lg' : ''); } catch (e) {}
      syncTs();
    });
  });
  syncTs();

  /* ---------- hero video ---------- */
  var hv = $('[data-hero-video]'), hb = $('[data-hero-toggle]');
  if (hv) {
    var c = navigator.connection || {};
    // 데이터 절약을 켰거나 정말 느린 연결이면 영상을 미리 받지 않고, 첫 사진과 재생 단추를 보여 줍니다.
    // 크롬(카카오톡 안의 화면 포함)은 막 켰을 때 잰 속도가 아니라 정해 둔 값(유선 1.45, LTE 1.7Mbps)을 알려 줍니다.
    // 그 값만 믿으면 빠른 LTE에서도 영상이 안 나오므로, 낮게 나오면 이 화면이 방금 받은 사진(40KB 이상)의 속도로 다시 봅니다
    var g23 = /(^|-)2g|3g/.test(c.effectiveType || '');
    var slowNet = function () {
      if (!g23 && !(c.downlink > 0 && c.downlink < 2)) return false;
      var got = 0;
      try {
        performance.getEntriesByType('resource').forEach(function (r) {
          if (r.transferSize > 40000) got = Math.max(got, r.transferSize * 8 / Math.max(1, r.responseEnd - r.responseStart));
        });
      } catch (e) {}
      return got ? got < 1500 : g23; // kbps. 이미 받아 둔 화면이라 잴 것이 없으면 2G·3G 추정만 따름
    };
    var hold = null, paused = false;
    var setBtn = function () {
      if (!hb) return;
      hb.setAttribute('aria-pressed', paused ? 'true' : 'false');
      hb.setAttribute('aria-label', paused ? T.resume : T.pause);
      hb.innerHTML = paused
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
    };
    var portrait = window.matchMedia('(max-width: 760px) and (orientation: portrait)');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var visible = true, ready = false, resumeAt = 0, version = 0;
    function playHero() {
      if (paused || !visible || doc.hidden || reduceMotion.matches || !hv.getAttribute('src')) return;
      var p = hv.play();
      // 자동 재생을 막는 기기(아이폰 저전력 모드 등): 첫 사진 위에 재생 단추를 보여 줌
      if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError' && hv.paused) { paused = true; setBtn(); if (hb) hb.hidden = false; } });
    }
    function selectHero() {
      if (reduceMotion.matches) {
        hv.pause(); hv.classList.remove('is-playing');
        if (hb) hb.hidden = true;
        return;
      }
      if (hold === null) { hold = !!c.saveData || slowNet(); if (hold) paused = true; }
      setBtn();
      if (hb && (ready || hold)) hb.hidden = false;
      if (hold) return; // 재생 단추를 누르면 그때 받습니다
      var source = portrait.matches ? hv.dataset.srcMobile : hv.dataset.srcDesktop;
      if (source === hv.getAttribute('src')) {
        if (ready) hv.classList.add('is-playing');
        playHero(); return;
      }
      var ticket = ++version;
      if (ready) resumeAt = hv.currentTime;
      ready = false; hv.pause(); hv.classList.remove('is-playing');
      hv.onloadedmetadata = function () {
        if (ticket !== version) return;
        if (resumeAt > 0 && hv.duration) hv.currentTime = resumeAt % hv.duration;
      };
      hv.onloadeddata = function () {
        if (ticket !== version) return;
        ready = true;
        if (!reduceMotion.matches) hv.classList.add('is-playing');
        if (hb) hb.hidden = reduceMotion.matches;
        playHero();
      };
      hv.onerror = function () { if (ticket === version && hb) hb.hidden = true; }; // 못 받으면 첫 사진만
      hv.preload = 'auto'; hv.src = source;
      // 아이폰은 재생을 불러야 영상을 받기 시작합니다(preload 를 '정보만'으로 낮춤). 첫 장면을 기다리면 영영 시작되지 않으므로 바로 부름
      playHero();
    }
    if (doc.readyState === 'complete') selectHero();
    else window.addEventListener('load', function () { selectHero(); }, { once: true });
    [portrait, reduceMotion].forEach(function (mq) {
      if (mq.addEventListener) mq.addEventListener('change', selectHero);
      else mq.addListener(selectHero);
    });
    if (hb) hb.addEventListener('click', function () {
      paused = !paused;
      if (paused) hv.pause();
      else if (hold) { hold = false; selectHero(); } // 미뤄 둔 영상을 이제 받아서 틂
      else playHero();
      setBtn();
    });
    doc.addEventListener('visibilitychange', function () {
      if (doc.hidden) hv.pause(); else playHero();
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        visible = en[0].isIntersecting;
        if (visible) playHero(); else hv.pause();
      }).observe(hv);
    }
  }

  /* ---------- YouTube facade ---------- */
  function playYt(a, start) {
    var id = a.dataset.yt;
    var f = doc.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1' + (start ? '&start=' + start : '');
    f.title = a.getAttribute('aria-label') || 'YouTube';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    var d = doc.createElement('div');
    d.className = a.className + ' is-playing';
    d.dataset.ytPlaying = id;
    d.appendChild(f);
    a.replaceWith(d);
    f.focus();
  }
  doc.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest('a[data-yt]');
    if (a) { e.preventDefault(); playYt(a, a.dataset.start); return; }
    var s = e.target.closest('[data-seek]');
    if (s) {
      var box = $('[data-player]');
      if (!box) return;
      e.preventDefault();
      var sec = s.dataset.seek;
      var fr = $('iframe', box), link = $('a[data-yt]', box);
      if (fr) fr.src = fr.src.replace(/([?&])start=\d+/, '$1').replace(/&$/, '') + '&start=' + sec;
      else if (link) playYt(link, sec);
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  /* ---------- week strip: 오늘 ---------- */
  var week = $('[data-week]');
  var dayIdx = nyDay();
  if (week && dayIdx >= 0) {
    var el = $('[data-day="' + dayIdx + '"]', week);
    if (el) {
      el.classList.add('is-today');
      week.classList.add('has-today'); // 휴대폰에서는 오늘과 주일만 요약(CSS)
      el.setAttribute('aria-current', 'date');
      var badge = $('[data-today-badge]', el);
      if (badge) badge.hidden = false;
      if (week.scrollWidth > week.clientWidth + 4) week.scrollLeft = Math.max(0, el.offsetLeft - week.offsetLeft - 8);
    }
  }

  /* ---------- 지난 일정 숨기기 ---------- */
  var today = nyDate();
  if (today) $$('[data-events]').forEach(function (ul) {
    var max = Number(ul.dataset.limit) || 99, n = 0, none = ul.nextElementSibling;
    $$('li[data-end]', ul).forEach(function (li) { var on = li.dataset.end >= today && n < max; li.hidden = !on; if (on) n++; });
    ul.hidden = !n;
    if (none && none.hasAttribute('data-events-none')) none.hidden = n > 0;
  });

  /* ---------- 이번 주일 카드: 주보의 주일이 지났으면 '지난 주일'로 바꾸고 다음 주일을 알림 ---------- */
  $$('[data-sunday]').forEach(function (card) {
    if (!today || card.dataset.sunday >= today) return;
    var p = today.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2])), add = (7 - d.getUTCDay()) % 7;
    d.setUTCDate(d.getUTCDate() + add);
    var iso = d.toISOString().slice(0, 10), when = new Intl.DateTimeFormat(BK.lang === 'ko' ? 'ko-KR' : 'en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' }).format(d);
    var ev = $('[data-events] li[data-date="' + iso + '"]'), what = card.dataset.services;
    if (ev) { var mt = $('.ev-meta', ev); what = $('.ev-title', ev).textContent + (mt ? ' · ' + mt.textContent : ''); }
    var head = (add ? card.dataset.next : card.dataset.now) + (BK.lang === 'ko' ? ' ' : ', ') + when;
    var gap = (Date.parse(today) - Date.parse(card.dataset.sunday)) / 864e5; // 한 주가 넘으면 '지난 주일'이 아니라 '최근 주보'
    var lab = $('[data-sunday-label]', card), nx = $('[data-sunday-next]', card), sec = card.closest('section'), eb = sec && $('.section-head .eyebrow', sec);
    if (lab) lab.textContent = gap > 7 && card.dataset.old ? card.dataset.old : card.dataset.past;
    if (eb) eb.textContent = head;
    if (nx) { nx.innerHTML = '<strong>' + esc(head) + '</strong> ' + esc(what); nx.hidden = false; }
  });

  /* ---------- seasons ---------- */
  $$('[data-seasons]').forEach(function (box) {
    var btns = $$('[data-season-btn]', box), imgs = $$('[data-season]', box);
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var i = b.dataset.seasonBtn;
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        imgs.forEach(function (im) {
          var on = im.dataset.season === i;
          im.classList.toggle('is-on', on);
          if (on) im.removeAttribute('aria-hidden'); else im.setAttribute('aria-hidden', 'true');
        });
      });
    });
  });

  /* ---------- 가로 넘기기 ---------- */
  $$('[data-scroller]').forEach(function (sc) {
    var wrap = sc.parentNode;
    $$('[data-scroll]', wrap).forEach(function (b) {
      b.addEventListener('click', function () { sc.scrollBy({ left: Number(b.dataset.scroll) * sc.clientWidth * 0.85, behavior: 'smooth' }); });
    });
  });

  /* ---------- 3D 길안내 ---------- */
  $$('[data-way3d]').forEach(function (box) {
    var btn = $('[data-way3d-open]', box);
    if (!btn) return;
    btn.addEventListener('click', function () {
      var f = doc.createElement('iframe');
      f.src = box.dataset.src;
      f.title = btn.textContent.trim();
      f.allow = 'fullscreen; xr-spatial-tracking';
      f.allowFullscreen = true;
      var hdr = $('[data-header]'), sn = $('[data-subnav]');
      var top = (hdr ? hdr.offsetHeight : 0) + (sn ? sn.offsetHeight : 0) + 8;
      box.style.setProperty('--way-top', top + 'px');
      box.innerHTML = '';
      box.appendChild(f);
      box.classList.add('is-open');
      // 3D가 화면에 있는 동안 아래 탭 막대를 내려 화면을 넓게
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (en) { doc.body.classList.toggle('hide-tabbar', en.intersectionRatio > 0.3); });
        }, { threshold: [0, 0.3, 0.6] }).observe(box);
      }
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      // html 의 scroll-padding 과 겹치지 않게 직접 계산해서 머리글·안내 막대 바로 아래로
      window.scrollTo({ top: box.getBoundingClientRect().top + window.pageYOffset - top, behavior: reduce ? 'auto' : 'smooth' });
      f.focus({ preventScroll: true });
    });
  });
  // 3D 안에서 '안으로 들어가 보기'를 누르면 교회 유튜브 360° 영상을 새 탭으로
  window.addEventListener('message', function (e) {
    if (e.origin !== location.origin) return;
    var d = e.data;
    if (!d || d.type !== 'way:inside' || typeof d.url !== 'string') return;
    if (!/^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//.test(d.url)) return;
    window.open(d.url, '_blank', 'noopener');
  });

  /* ---------- 이 페이지 안내(subnav) 현재 위치 ---------- */
  var sub = $('[data-subnav]');
  if (sub && 'IntersectionObserver' in window) {
    var links = $$('a[href^="#"]', sub);
    var map = {};
    links.forEach(function (a) { var t = doc.getElementById(a.getAttribute('href').slice(1)); if (t) map[t.id] = a; });
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        var a = map[x.target.id];
        if (a) {
          a.setAttribute('aria-current', 'true');
          var ul = a.closest('ul');
          if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = a.offsetLeft - 16;
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { io.observe(doc.getElementById(id)); });
  }

  /* ---------- lightbox ---------- */
  var lbLinks = $$('a[data-lb]');
  if (lbLinks.length) {
    var lb = doc.createElement('div');
    lb.className = 'lightbox';
    lb.hidden = true;
    lb.tabIndex = -1; // 사진을 눌러도 화살표·Esc 가 먹게
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', T.photo || 'Photo');
    lb.innerHTML = '<img alt=""><button type="button" class="lb-close" aria-label="' + esc(T.close) + '">&times;</button>' +
      '<button type="button" class="lb-prev" aria-label="' + esc(T.prev) + '">&#8249;</button>' +
      '<button type="button" class="lb-next" aria-label="' + esc(T.next) + '">&#8250;</button><p class="lb-count" aria-live="polite"></p>';
    doc.body.appendChild(lb);
    var lbImg = $('img', lb), lbCount = $('.lb-count', lb), cur = 0, lastFocus = null;
    var show = function (i) {
      cur = (i + lbLinks.length) % lbLinks.length;
      var a = lbLinks[cur], th = $('img', a);
      lbImg.src = a.getAttribute('href');
      lbImg.alt = th ? th.alt : '';
      lbCount.textContent = (cur + 1) + ' / ' + lbLinks.length;
    };
    var open = function (i) { lastFocus = doc.activeElement; show(i); lb.hidden = false; root.classList.add('menu-open'); $('.lb-close', lb).focus(); ovOpen(close); };
    var close = function (byBack) { if (lb.hidden) return; lb.hidden = true; root.classList.remove('menu-open'); lbImg.removeAttribute('src'); lastFocus && lastFocus.focus({ preventScroll: true }); if (byBack !== true) ovDone(); };
    lbLinks.forEach(function (a, i) { a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); open(i); }); });
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', function () { show(cur - 1); });
    $('.lb-next', lb).addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'ArrowRight') show(cur + 1);
      else if (e.key === 'Tab') {
        var f = $$('button', lb), i = f.indexOf(doc.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    var tx0 = null;
    lb.addEventListener('touchstart', function (e) { tx0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (tx0 == null) return;
      var dx = e.changedTouches[0].clientX - tx0;
      if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1));
      tx0 = null;
    });
  }

  /* ---------- 목록: 거르기, 찾기, 더 보기 ---------- */
  var ko = BK.lang === 'ko';
  function ytBox(v, title) {
    var label = (T.play || 'Play') + ': ' + title + (v.len ? ' (' + v.len + ')' : '');
    return '<a class="yt yt--sm" href="https://www.youtube.com/watch?v=' + esc(v.id) + '" data-yt="' + esc(v.id) + '" aria-label="' + esc(label) + '">' +
      '<img src="https://i.ytimg.com/vi/' + esc(v.id) + '/mqdefault.jpg" alt="" loading="lazy" decoding="async" width="320" height="180">' +
      '<span class="yt__play" aria-hidden="true"></span>' + (v.len ? '<span class="yt__len">' + esc(v.len) + '</span>' : '') + '</a>';
  }
  var tlang = function (v) { var l = v.titleLang || 'ko'; return l !== BK.lang ? ' lang="' + l + '"' : ''; };
  var R = {
    sermons: function (v) {
      var tl = v.titleLang && v.titleLang !== BK.lang ? ' lang="' + v.titleLang + '"' : '';
      return '<article class="scard">' + ytBox(v, v.dtitle) + '<h3 class="scard__title"' + tl + '>' + (v.url ? '<a href="' + esc(v.url) + '">' + esc(v.dtitle) + '</a>' : esc(v.dtitle)) + '</h3><p class="scard__meta">' + esc(v.meta) + '</p></article>';
    },
    videos: function (v) {
      // v.url: 옛 게시판 글(여러 편, 글). 여러 편이면 그림을 눌러도 글로 들어갑니다
      var many = v.url && v.n > 1 ? (ko ? '영상 ' + v.n + '편' : v.n + ' videos') : '';
      var box = many ? '<a class="yt yt--sm" href="' + esc(v.url) + '" tabindex="-1" aria-hidden="true"><img src="https://i.ytimg.com/vi/' + esc(v.yt) + '/mqdefault.jpg" alt="" loading="lazy" decoding="async" width="320" height="180"><span class="yt__play"></span><span class="yt__len">' + many + '</span></a>' : ytBox({ id: v.yt || v.id, len: v.len }, v.title);
      var title = v.url ? '<a href="' + esc(v.url) + '">' + esc(v.title) + (many ? '<span class="visually-hidden" lang="' + BK.lang + '"> (' + many + ')</span>' : '') + '</a>' : esc(v.title);
      return '<article class="scard">' + box + '<h3 class="scard__title"' + tlang(v) + '>' + title + '</h3><p class="scard__meta">' + esc(v.meta) + '</p></article>';
    },
    news: function (v) {
      return '<li><a href="' + esc(v.url) + '"><time datetime="' + esc(v.date) + '">' + esc(v.date.replace(/-/g, '.')) + '</time><span class="nlist__title"' + tlang(v) + '>' + esc(v.title) + '</span><span class="tag">' + esc(v.catLabel) + '</span></a></li>';
    },
    shorts: function (v) {
      return '<article class="short"><a class="short__thumb" href="https://www.youtube.com/shorts/' + esc(v.id) + '" data-short="' + esc(v.id) + '" aria-label="' + esc((T.play || 'Play') + ': ' + v.title) + '">' +
        '<picture><source type="image/webp" srcset="https://i.ytimg.com/vi_webp/' + esc(v.id) + '/sddefault.webp"><img src="https://i.ytimg.com/vi/' + esc(v.id) + '/sddefault.jpg" alt="" loading="lazy" decoding="async" fetchpriority="low" width="270" height="480"></picture><span class="short__play" aria-hidden="true"></span></a>' +
        '<h3 class="short__title"' + (ko ? '' : ' lang="ko"') + '>' + esc(v.title) + '</h3></article>';
    },
    albums: function (v) {
      return '<a class="acard" href="' + esc(v.url) + '"><span class="acard__img"><img src="' + esc(v.cover) + '" alt="" loading="lazy" decoding="async" width="560" height="420"><span class="acard__n">' + v.n + '<span class="visually-hidden"> ' + (ko ? '장' : 'photos') + '</span></span></span><span class="acard__title"' + tlang(v) + '>' + esc(v.title) + '</span><span class="acard__meta">' + esc(v.meta) + '</span></a>';
    },
  };
  var norm = function (s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); };
  /* 찾기: 띄어 쓴 낱말이 모두 들어 있는 글을 찾습니다(순서는 상관없음).
     "2024 야외예배", "12월 24일"의 연도·월·일은 글 날짜에서도 찾고, "마태복음 5장", "시편 23편"은 본문 표기(5:, 23:)와 맞춥니다 */
  var MON = 'january february march april may june july august september october november december'.split(' ');
  var SAME = [['성탄절', '성탄', '크리스마스', 'christmas'], ['부활절', '부활주일', '부활', 'easter'], ['추수감사절', '추수감사주일', '추수감사', 'thanksgiving'], ['여름성경학교', 'vbs'], ['세례식', '세례', 'baptism'], ['성찬식', '성찬', 'communion']];
  function hay(v) {
    if (v._h) return v._h;
    var meta = String(v.meta || '').split(' · '), d = /^(\d{4})[-.](\d\d)[-.](\d\d)$/.exec(v.date || '') || /^(\d{4})[-.](\d\d)[-.](\d\d)$/.exec(meta[0]) || [];
    if (/^\d{4}\.\d\d\.\d\d$/.test(meta[0])) meta.shift();
    v._h = { t: norm([v.dtitle || '', v.title || '', meta.join(' · '), v.catLabel || '', v.k || ''].join('\u0001')), y: d[1] || v.year || '', m: Number(d[2]) || 0, d: Number(d[3]) || 0 };
    return v._h;
  }
  function finder(q) {
    var ws = String(q || '').toLowerCase().replace(/[‘’`]/g, "'")
      .replace(/((?:19|20)\d\d)\s*[.\/-]\s*(\d{1,2})(?!\d)(?:\s*[.\/-]\s*(\d{1,2}))?/g, function (_, y, m, d) { return ' ' + y + '년 ' + Number(m) + '월 ' + (d ? Number(d) + '일 ' : ''); })
      .replace(/(\d)(월|년)\s*(?=\d)/g, '$1$2 ')
      .replace(/[,!?"“”()·|\/\u0001]+/g, ' ').split(/\s+/).filter(Boolean).slice(0, 8);
    var tests = ws.map(function (w) {
      var m, r, n;
      if ((m = /^((?:19|20)\d\d)년?$/.exec(w))) return function (h) { return h.y === m[1] || h.t.indexOf(m[1]) >= 0; };
      if ((m = /^(\d{1,2})(월|일)$/.exec(w))) { n = Number(m[1]); r = new RegExp('(^|\\D)0?' + n + m[2]); return function (h) { return (m[2] === '월' ? h.m : h.d) === n || r.test(h.t); }; }
      if ((m = /^(\d{1,3})(장|편)$/.exec(w))) { r = new RegExp('(^|\\D)' + Number(m[1]) + '[장편:]'); return function (h) { return r.test(h.t); }; }
      if (/^\d{1,3}$/.test(w)) { r = new RegExp('(^|\\D)' + w + '(\\D|$)'); return function (h) { return r.test(h.t); }; }
      n = -1; MON.forEach(function (x, i) { if (w === x || w === x.slice(0, 3)) n = i + 1; });
      if (n > 0) return function (h) { return h.m === n || h.t.indexOf(w) >= 0; };
      var alt = [w]; SAME.forEach(function (g) { if (g.indexOf(w) >= 0) alt = g; });
      return function (h) { return alt.some(function (a) { return h.t.indexOf(a) >= 0; }); };
    });
    return function (v) { var h = hay(v); return tests.every(function (f) { return f(h); }); };
  }
  $$('[data-list]').forEach(function (box) {
    var kind = box.dataset.list, src = box.dataset.src, size = Number(box.dataset.page) || 12;
    var items = $('[data-items]', box), more = $('[data-more]', box), empty = $('[data-empty]', box), count = $('[data-count]', box);
    var def = { cat: box.dataset.defaultCat || '', kind: '', year: '', q: '' };
    var st = { cat: def.cat, kind: '', year: '', q: '', pick: false, shown: items.children.length };
    var catNow = function () { return st.q && !st.pick && def.cat ? '' : st.cat; };
    var data = null, loading = null;
    var load = function () {
      if (!loading) loading = fetch(src).then(function (r) { return r.json(); }).then(function (d) { data = d; return d; });
      return loading;
    };
    var match = function (v) {
      var c = catNow();
      if (c && v.cat !== c) return false;
      if (st.kind && v.kind !== st.kind) return false;
      if (st.year && v.year !== st.year) return false;
      return true;
    };
    var render = function (reset) {
      var fq = st.q ? finder(st.q) : null;
      var list = data.filter(function (v) { return match(v) && (!fq || fq(v)); });
      if (reset) { items.innerHTML = ''; st.shown = 0; }
      var next = list.slice(st.shown, st.shown + size);
      items.insertAdjacentHTML('beforeend', next.map(R[kind]).join(''));
      st.shown += next.length;
      if (more) more.hidden = st.shown >= list.length;
      if (empty) empty.hidden = list.length > 0;
      var filtered = catNow() !== def.cat || st.kind || st.year || st.q;
      if (count) count.textContent = filtered ? (ko ? '결과 ' + list.length + '개' : list.length + ' results') : '';
    };
    var syncUrl = function () {
      var sp = new URLSearchParams(location.search);
      ['cat', 'kind', 'year', 'q'].forEach(function (k) {
        var on = k === 'cat' ? st.pick && (st.cat !== def.cat || (st.q && def.cat)) : st[k] !== def[k];
        if (on) sp.set(k, st[k]); else sp.delete(k);
      });
      var qs = sp.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
    };
    var syncUi = function () {
      $$('button[data-filter]', box).forEach(function (b) { b.setAttribute('aria-pressed', ((b.dataset.filter === 'cat' ? catNow() : st[b.dataset.filter]) || '') === b.dataset.value ? 'true' : 'false'); });
      var sel = $('select[data-filter]', box); if (sel) sel.value = st.year;
      var inp = $('[data-search]', box); if (inp && inp.value !== st.q) inp.value = st.q;
    };
    var apply = function () { syncUi(); syncUrl(); load().then(function () { render(true); }); };
    $$('button[data-filter]', box).forEach(function (b) {
      b.addEventListener('click', function () { if (b.dataset.filter === 'cat') st.pick = true; st[b.dataset.filter] = b.dataset.value; apply(); });
    });
    var sel = $('select[data-filter]', box);
    if (sel) sel.addEventListener('change', function () { st.year = sel.value; apply(); });
    var inp = $('[data-search]', box), tm;
    if (inp) inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { st.q = inp.value.trim(); apply(); }, 220); });
    if (more) more.addEventListener('click', function () { more.disabled = true; load().then(function () { render(false); more.disabled = false; }); });
    // 주소의 ?cat= ?kind= ?year= ?q= 로 시작
    var sp = new URLSearchParams(location.search), changed = false;
    ['cat', 'kind', 'year', 'q'].forEach(function (k) { var v = sp.get(k); if (v == null) return; if (k === 'cat') st.pick = true; if (v !== st[k]) { st[k] = v; changed = true; } });
    if (changed) apply();
    // 옛 게시판 링크에서 온 영상 하나(?v=유튜브 id): 목록 위에 크게 보여 줍니다
    var vid = kind === 'videos' && sp.get('v');
    if (vid && /^[\w-]{11}$/.test(vid)) load().then(function (d) {
      var v = d.filter(function (x) { return x.id === vid || x.yt === vid; })[0];
      if (!v) return;
      var el = doc.createElement('div');
      el.style.cssText = 'max-width:760px;margin-bottom:40px';
      el.innerHTML = R.videos(v).replace('yt yt--sm', 'yt').replace('mqdefault', 'hqdefault');
      box.insertBefore(el, box.firstChild);
    });
  });

  /* ---------- 통합 검색(정적 미리보기용) ---------- */
  var sp0 = $('[data-search-page]');
  if (sp0) {
    var srcs = JSON.parse(sp0.dataset.src), linksTo = JSON.parse(sp0.dataset.links);
    var statusEl = $('[data-search-status]'), resEl = $('[data-search-results]'), inp0 = $('[data-search-input]');
    var q0 = new URLSearchParams(location.search).get('q') || '';
    if (inp0) inp0.value = q0;
    var groups = [
      ['sermons', ko ? '설교' : 'Sermons', 'slist'], ['videos', ko ? '찬양·영상' : 'Music & videos', 'slist'], ['shorts', ko ? '쇼츠' : 'Shorts', 'shgrid'],
      ['news', ko ? '소식' : 'News', 'nlist'], ['albums', ko ? '사진' : 'Photos', 'albums'],
    ];
    var runSearch = function (q) {
      q = q.trim();
      if (!q) { statusEl.textContent = ko ? '찾을 낱말을 넣어 주세요.' : 'Type a word to search.'; resEl.innerHTML = ''; return; }
      statusEl.textContent = T.loading || '…';
      var nq = norm(q), fq = finder(q);
      Promise.all(groups.map(function (g) { return fetch(srcs[g[0]]).then(function (r) { return r.json(); }).catch(function () { return []; }); })).then(function (all) {
        var total = 0, out = '';
        all.forEach(function (list, i) {
          var g = groups[i];
          var hit = list.filter(fq);
          // 적은 말이 제목에 그대로 든 글을 먼저
          var top = function (v) { return norm(v.dtitle || v.title).indexOf(nq) >= 0; };
          hit = hit.filter(top).concat(hit.filter(function (v) { return !top(v); }));
          total += hit.length;
          if (!hit.length) return;
          var tag = g[2] === 'nlist' ? 'ul' : 'div';
          out += '<section class="sgroup"><div class="sgroup__head"><h2>' + esc(g[1]) + '<span>' + hit.length + '</span></h2>' +
            (hit.length > 12 ? '<a class="more" href="' + esc(linksTo[g[0]]) + '?q=' + encodeURIComponent(q) + '">' + esc(T.more) + '</a>' : '') + '</div>' +
            '<' + tag + ' class="' + g[2] + '">' + hit.slice(0, 12).map(R[g[0]]).join('') + '</' + tag + '></section>';
        });
        resEl.innerHTML = out;
        statusEl.textContent = total ? (ko ? '“' + q + '” 검색 결과 ' + total + '개' : total + ' results for “' + q + '”') : (T.empty || '');
      });
    };
    runSearch(q0);
  }

  /* ---------- 알림(복사했습니다 등) ---------- */
  var toastEl = null, toastTm = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = doc.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      doc.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTm);
    toastTm = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2800);
  }
  function copyText(s) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(s);
    return new Promise(function (ok, no) {
      var ta = doc.createElement('textarea');
      ta.value = s;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      doc.body.appendChild(ta);
      ta.select();
      try { if (doc.execCommand('copy')) ok(); else no(); } catch (e) { no(e); }
      ta.remove();
    });
  }
  var copied = function (u) { copyText(u).then(function () { toast(T.copied || 'Copied'); }, function () { toast(T.copyFail || ''); }); };

  /* ---------- 공유: 휴대폰은 기기 공유 창(카카오톡·문자), 컴퓨터는 링크 복사·페이스북·이메일 ---------- */
  var coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;
  var pageUrl = function () { var l = $('link[rel="canonical"]'); return (l && l.href) || location.href.split('#')[0]; };
  var popEl = null, popFor = null;
  function popClose(back) {
    if (!popEl) return;
    popEl.remove();
    popEl = null;
    if (popFor) { popFor.setAttribute('aria-expanded', 'false'); if (back) popFor.focus(); }
    popFor = null;
  }
  function popOpen(btn, d) {
    popClose();
    var u = encodeURIComponent(d.url), t = encodeURIComponent(d.title);
    popEl = doc.createElement('div');
    popEl.className = 'share-pop';
    popEl.setAttribute('role', 'menu');
    popEl.innerHTML = '<button type="button" role="menuitem" data-act="copy">' + esc(T.copyLink || 'Copy link') + '</button>' +
      '<a role="menuitem" href="https://www.facebook.com/sharer/sharer.php?u=' + u + '" target="_blank" rel="noopener">' + esc(T.shareFb || 'Facebook') + '</a>' +
      '<a role="menuitem" href="mailto:?subject=' + t + '&amp;body=' + t + '%0A' + u + '">' + esc(T.shareMail || 'Email') + '</a>';
    doc.body.appendChild(popEl);
    var r = btn.getBoundingClientRect(), w = popEl.offsetWidth;
    var left = Math.min(Math.max(8, r.right - w), root.clientWidth - w - 8);
    popEl.style.left = (left + window.scrollX) + 'px';
    popEl.style.top = (r.bottom + window.scrollY + 8) + 'px';
    popFor = btn;
    btn.setAttribute('aria-expanded', 'true');
    popEl.addEventListener('click', function (e) {
      if (e.target.closest('[data-act="copy"]')) { copied(d.url); popClose(true); }
      else if (e.target.closest('a')) popClose();
    });
    popEl.addEventListener('keydown', function (e) {
      var items = $$('[role="menuitem"]', popEl), i = items.indexOf(doc.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); popClose(true); }
      else if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); items[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); items[items.length - 1].focus(); }
      else if (e.key === 'Tab') popClose(true); // 단추로 돌아간 뒤 브라우저가 단추 다음(Shift 는 앞) 요소로 옮김
    });
    $('[role="menuitem"]', popEl).focus();
  }
  doc.addEventListener('click', function (e) {
    if (popEl && !e.target.closest('.share-pop') && !e.target.closest('[data-share]')) popClose();
    var b = e.target.closest('[data-share]');
    if (!b) return;
    e.preventDefault();
    var d = { title: b.dataset.shareTitle || doc.title, url: b.dataset.shareUrl || pageUrl() };
    if (navigator.share && coarse) { navigator.share({ title: d.title, url: d.url }).catch(function () {}); return; }
    if (b.closest('.sviewer')) { copied(d.url); return; }
    if (popFor === b) { popClose(true); return; }
    popOpen(b, d);
  });
  var popW = root.clientWidth;
  window.addEventListener('resize', function () { if (root.clientWidth !== popW) { popW = root.clientWidth; popClose(); } });
  // 컴퓨터처럼 팝업을 여는 곳에서는 단추가 메뉴를 연다고 알려 줌(휴대폰은 기기 공유 창)
  if (!(navigator.share && coarse)) $$('[data-share]').forEach(function (b) { if (!b.closest('.sviewer')) { b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false'); } });

  /* ---------- 쇼츠 보기: 세로 영상, 위아래(휴대폰은 밀기)로 다음 쇼츠 ---------- */
  var sv = null, svList = [], svIdx = 0, svBack = null, svScope = null;
  var svOnShorts = !!$('[data-list="shorts"]');
  function svItems(scope) {
    return $$('a[data-short]', scope).map(function (a) {
      var card = a.closest('.short'), t = card && $('.short__title', card);
      return { id: a.dataset.short, title: t ? t.textContent.trim() : '' };
    });
  }
  function svMoreBtn() {
    var box = svScope && svScope.closest('[data-list]'), m = box && $('[data-more]', box);
    return m && !m.hidden ? m : null;
  }
  function svBuild() {
    sv = doc.createElement('div');
    sv.className = 'sviewer';
    sv.hidden = true;
    sv.tabIndex = -1;
    sv.setAttribute('role', 'dialog');
    sv.setAttribute('aria-modal', 'true');
    sv.setAttribute('aria-label', T.shorts || 'Shorts');
    sv.innerHTML = '<div class="sviewer__stage"><div class="sviewer__frame"></div>' +
      '<div class="sviewer__nav"><button type="button" class="sviewer__btn" data-sv="prev" aria-label="' + esc(T.prevShort) + '"><span class="chev chev--up" aria-hidden="true"></span></button>' +
      '<button type="button" class="sviewer__btn" data-sv="next" aria-label="' + esc(T.nextShort) + '"><span class="chev chev--down" aria-hidden="true"></span></button></div>' +
      '<div class="sviewer__bar"><p class="sviewer__title" lang="ko"></p><div class="sviewer__acts">' +
      '<a class="sviewer__act" data-sv="yt" target="_blank" rel="noopener">' + esc(T.openYt) + '</a>' +
      '<button type="button" class="sviewer__act" data-share>' + esc(T.share) + '</button></div></div>' +
      '<p class="visually-hidden" aria-live="polite" aria-atomic="true" data-sv-say></p></div>' +
      '<button type="button" class="sviewer__close" data-sv="close" aria-label="' + esc(T.close) + '">&times;</button>';
    doc.body.appendChild(sv);
    sv.addEventListener('click', function (e) {
      if (e.target === sv) { svClose(); return; }
      var b = e.target.closest('[data-sv]');
      if (!b) return;
      if (b.dataset.sv === 'close') svClose();
      else if (b.dataset.sv === 'prev') svGo(-1);
      else if (b.dataset.sv === 'next') svGo(1);
    });
    sv.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); svClose(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); svGo(1); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); svGo(-1); }
      else if (e.key === 'Tab') {
        var f = $$('button:not(:disabled), a[href]', sv), i = f.indexOf(doc.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    var y0 = null, x0 = null;
    sv.addEventListener('touchstart', function (e) { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; }, { passive: true });
    sv.addEventListener('touchend', function (e) {
      if (y0 == null) return;
      var dy = e.changedTouches[0].clientY - y0, dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx)) svGo(dy < 0 ? 1 : -1);
      else if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) svGo(dx < 0 ? 1 : -1);
      y0 = x0 = null;
    });
    var wheelAt = 0;
    sv.addEventListener('wheel', function (e) {
      if (Math.abs(e.deltaY) < 30) return;
      var now = Date.now();
      if (now - wheelAt < 700) return;
      wheelAt = now;
      svGo(e.deltaY > 0 ? 1 : -1);
    }, { passive: true });
  }
  function svShow(i) {
    svIdx = Math.max(0, Math.min(i, svList.length - 1));
    var it = svList[svIdx], yt = 'https://www.youtube.com/shorts/' + it.id;
    $('.sviewer__frame', sv).innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(it.id) + '?autoplay=1&amp;playsinline=1&amp;rel=0" title="' + esc(it.title || 'YouTube Shorts') + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    $('.sviewer__title', sv).textContent = it.title;
    $('[data-sv-say]', sv).textContent = it.title + ' (' + (svIdx + 1) + '/' + svList.length + ')';
    $('[data-sv="yt"]', sv).href = yt;
    var sb = $('[data-share]', sv);
    sb.dataset.shareUrl = yt;
    sb.dataset.shareTitle = it.title;
    $('[data-sv="prev"]', sv).disabled = svIdx === 0;
    $('[data-sv="next"]', sv).disabled = svIdx >= svList.length - 1 && !svMoreBtn();
    if (svOnShorts) {
      var sp = new URLSearchParams(location.search);
      sp.set('v', it.id);
      history.replaceState(null, '', location.pathname + '?' + sp.toString());
    }
  }
  function svGo(step) {
    var n = svIdx + step;
    if (n < 0) return;
    if (n >= svList.length) {
      var m = svMoreBtn();
      if (!m) return;
      m.click();
      var tries = 0;
      (function wait() {
        var l = svItems(svScope);
        if (l.length > svList.length || tries++ > 20) { svList = l; if (n < svList.length) svShow(n); }
        else setTimeout(wait, 150);
      })();
      return;
    }
    svShow(n);
  }
  // direct: 공유한 링크(?v=)로 바로 들어온 때. 뒤로 누르면 왔던 곳(카카오톡 등)으로 돌아가야 하므로 기록을 넣지 않습니다
  function svOpen(list, i, scope, direct) {
    if (!list.length || i < 0) return;
    if (!sv) svBuild();
    svList = list;
    svScope = scope || null;
    svBack = doc.activeElement;
    if (!direct) ovOpen(svClose);
    svShow(i);
    sv.hidden = false;
    root.classList.add('menu-open');
    $('[data-sv="close"]', sv).focus();
  }
  function svClose(byBack) {
    if (!sv || sv.hidden) return;
    var pushed = ovClose === svClose;
    sv.hidden = true;
    $('.sviewer__frame', sv).innerHTML = '';
    root.classList.remove('menu-open');
    if (pushed) ovDone(); // 주소의 ?v= 도 함께 돌아갑니다
    else if (svOnShorts && byBack !== true) {
      var sp = new URLSearchParams(location.search);
      sp.delete('v');
      var qs = sp.toString();
      history.replaceState(null, '', location.pathname + (qs ? '?' + qs : ''));
    }
    if (svBack && svBack.focus) svBack.focus({ preventScroll: true });
  }
  doc.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var a = e.target.closest('a[data-short]');
    if (!a) return;
    e.preventDefault();
    var scope = a.closest('[data-items], [data-shorts], .sgroup') || doc.body;
    svOpen(svItems(scope), $$('a[data-short]', scope).indexOf(a), scope);
  });
  // /shorts/?v=유튜브id 로 들어오면 그 쇼츠를 바로 엽니다(공유한 링크)
  if (svOnShorts) {
    var v0 = new URLSearchParams(location.search).get('v');
    if (v0 && /^[\w-]{11}$/.test(v0)) {
      var box0 = $('[data-list="shorts"]'), items0 = $('[data-items]', box0);
      var hit0 = $('a[data-short="' + v0 + '"]', items0);
      if (hit0) svOpen(svItems(items0), $$('a[data-short]', items0).indexOf(hit0), items0, true);
      else fetch(box0.dataset.src).then(function (r) { return r.json(); }).then(function (d) {
        var i = -1;
        d.forEach(function (x, k) { if (i < 0 && x.id === v0) i = k; });
        if (i >= 0) svOpen(d.map(function (x) { return { id: x.id, title: x.title }; }), i, null, true);
      }).catch(function () {});
    }
  }

  /* ---------- 지금 실시간 예배 중(메릴랜드 시각, facts 의 실시간 예배 시간) ---------- */
  var LW = BK.live || [], LD = BK.liveOn || [], liveEls = $$('[data-live]');
  var forceLive = /[?&]live=1(&|$)/.test(location.search);
  function nyMin() {
    var s = nyFmt({ locale: 'en-GB', opts: { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } });
    if (!s) return -1;
    var p = s.split(':');
    return Number(p[0]) * 60 + Number(p[1]);
  }
  function liveCheck() {
    var d = nyDay(), m = nyMin(), day = nyDate();
    var on = forceLive || LW.some(function (w) { return w[0] === d && m >= w[1] && m < w[2]; }) || LD.some(function (w) { return w[0] === day && m >= w[1] && m < w[2]; });
    liveEls.forEach(function (a) {
      a.classList.toggle('is-live', on);
      var lab = $('[data-live-label]', a);
      if (!lab) {
        var sr = $('[data-live-sr]', a);
        if (on && !sr) { sr = doc.createElement('span'); sr.className = 'visually-hidden'; sr.setAttribute('data-live-sr', ''); sr.textContent = ', ' + (T.liveNow || 'Live'); a.appendChild(sr); }
        else if (!on && sr) sr.remove();
        return;
      }
      if (lab.dataset.label == null) lab.dataset.label = lab.textContent;
      lab.textContent = on ? (T.liveNow || 'Live') : lab.dataset.label;
    });
  }
  if ((LW.length || LD.length || forceLive) && liveEls.length) { liveCheck(); setInterval(liveCheck, 60000); }
})();
