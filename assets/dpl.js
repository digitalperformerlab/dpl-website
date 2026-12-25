/* Digital Performer Lab — menu, tracking, conversion events */
(function () {
  'use strict';

  /* ---- mobile menu ---- */
  var burger = document.getElementById('burger'),
      nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---- Meta Pixel + GA4: load only when a real ID is set ---- */
  var hasPixel = typeof DPL_META_PIXEL_ID === 'string' &&
                 DPL_META_PIXEL_ID && DPL_META_PIXEL_ID.indexOf('PASTE_') === -1;
  var hasGa4 = typeof DPL_GA4_ID === 'string' && DPL_GA4_ID && DPL_GA4_ID.charAt(0) === 'G';

  if (hasPixel) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', DPL_META_PIXEL_ID);
    fbq('track', 'PageView');
  }

  if (hasGa4) {
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + DPL_GA4_ID;
    document.head.appendChild(g);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', DPL_GA4_ID);
  }

  /* ---- system tabs ---- */
  var tabs = document.querySelector('.tabs');
  if (tabs) {
    var btns = tabs.querySelectorAll('.tablist button');
    var panels = tabs.querySelectorAll('.tabpanel');
    var show = function (i) {
      btns.forEach(function (b, n) { b.setAttribute('aria-selected', n === i ? 'true' : 'false'); });
      panels.forEach(function (p, n) { p.hidden = n !== i; });
    };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { show(i); });
      b.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
        if (n < 0 || n >= btns.length) return;
        e.preventDefault(); btns[n].focus(); show(n);
      });
    });
    show(0);
  }

  /* ---- counters count up once, when they come into view ---- */
  var nums = document.querySelectorAll('[data-count]');
  if (nums.length && 'IntersectionObserver' in window &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var run = function (el) {
      var target = parseFloat(el.dataset.count),
          pre = el.dataset.pre || '', post = el.dataset.post || '',
          dec = (el.dataset.dec | 0), t0 = null, dur = 1100;
      var tick = function (t) {
        if (!t0) t0 = t;
        var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
        var v = target * e;
        el.textContent = pre + (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN')) + post;
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    nums.forEach(function (n) { io.observe(n); });
  }

  /* ---- client reel: arrows + swap poster for video when the file exists ---- */
  var track = document.getElementById('reelTrack');
  if (track) {
    document.querySelectorAll('.reel-nav button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var card = track.querySelector('.reel-card');
        var step = card ? card.getBoundingClientRect().width + 18 : 280;
        track.scrollBy({ left: step * Number(btn.dataset.dir), behavior: 'smooth' });
      });
    });
    var sync = function () {
      var max = track.scrollWidth - track.clientWidth - 2;
      document.querySelectorAll('.reel-nav button').forEach(function (b) {
        b.disabled = Number(b.dataset.dir) < 0 ? track.scrollLeft <= 2 : track.scrollLeft >= max;
      });
    };
    track.addEventListener('scroll', sync); window.addEventListener('resize', sync); sync();

    track.querySelectorAll('.reel-port video').forEach(function (v) {
      v.addEventListener('loadedmetadata', function () { v.parentElement.classList.add('has-video'); });
      v.addEventListener('play', function () {
        var name = v.closest('.reel-card').querySelector('b').textContent;
        if (window.fbq) fbq('track', 'ViewContent', { content_name: 'Client video: ' + name });
        if (window.gtag) gtag('event', 'client_video_play', { client: name });
      });
    });
  }

  /* ---- conversion events on every WhatsApp and call link ---- */
  document.addEventListener('click', function (e) {
    var el = e.target;
    while (el && el.nodeType === 1 && el.tagName !== 'A') el = el.parentNode;
    if (!el || el.tagName !== 'A' || !el.href) return;
    var label = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'link';
    var where = document.location.pathname;
    if (el.href.indexOf('wa.me') > -1) {
      if (window.fbq) fbq('track', 'Lead', { content_name: 'WhatsApp: ' + label, content_category: where });
      if (window.gtag) gtag('event', 'whatsapp_click', { link_text: label, page_path: where });
    } else if (el.href.indexOf('tel:') === 0) {
      if (window.fbq) fbq('track', 'Contact', { content_name: 'Call: ' + label, content_category: where });
      if (window.gtag) gtag('event', 'call_click', { link_text: label, page_path: where });
    }
  }, true);
})();
