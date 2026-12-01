(function () {
  'use strict';
  var doc = document;
  doc.documentElement.classList.add('js');

  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  /* year */
  var y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* sticky nav */
  var nav = $('#nav');
  var onScroll = function () { nav.classList.toggle('is-stuck', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* mobile menu */
  var toggle = $('#menuToggle');
  var menu = $('#menu');
  var setMenu = function (open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    doc.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', function () { setMenu(!menu.classList.contains('is-open')); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });

  /* reveal on scroll */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Apple Music player */
  var tracks = {
    'my-gospel': { title: 'My Gospel', src: 'https://embed.music.apple.com/us/album/my-gospel/6785277514?i=6785277517' },
    'god-body': { title: 'God Body', src: 'https://embed.music.apple.com/us/album/god-body/1764481397?i=1764481734' },
    'baruch': { title: 'Baruch Atah Adonai', src: 'https://embed.music.apple.com/us/album/baruch-atah-adonai/1826719472?i=1826719480' }
  };
  var frame = $('#playerFrame');
  var player = $('#player');
  var tabs = $$('.player__tabs button');
  var current = 'my-gospel';
  var selectTrack = function (key, scroll) {
    var t = tracks[key];
    if (!t) return;
    if (key !== current) {
      frame.src = t.src;
      frame.title = 'Apple Music player: ' + t.title + ' by Brotha P';
      current = key;
    }
    tabs.forEach(function (b) {
      var on = b.getAttribute('data-play') === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    if (scroll) player.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  $$('[data-play]').forEach(function (b) {
    b.addEventListener('click', function () {
      selectTrack(b.getAttribute('data-play'), !b.closest('.player__tabs'));
    });
  });

  /* videos */
  var heroVideo = $('.hero__video');
  var videos = $$('video[data-video]');
  videos.forEach(function (v) {
    var box = v.parentElement;
    var btn = $('.video__play', box);
    btn.addEventListener('click', function () {
      videos.forEach(function (o) { if (o !== v) o.pause(); });
      box.classList.add('is-playing');
      v.controls = true;
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    });
    v.addEventListener('play', function () {
      videos.forEach(function (o) { if (o !== v) o.pause(); });
      if (heroVideo) heroVideo.pause();
    });
    var resume = function () {
      if (heroVideo && videos.every(function (o) { return o.paused; })) {
        var p = heroVideo.play();
        if (p && p.catch) p.catch(function () {});
      }
    };
    v.addEventListener('pause', resume);
    v.addEventListener('ended', resume);
  });

  /* count-up stats */
  var counters = $$('[data-count]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        co.unobserve(e.target);
        var el = e.target;
        var end = parseInt(el.getAttribute('data-count'), 10);
        var from = end > 1000 ? end - 30 : 0;
        var t0 = null;
        var step = function (ts) {
          if (t0 === null) t0 = ts;
          var k = Math.min(1, (ts - t0) / 1400);
          var eased = 1 - Math.pow(1 - k, 3);
          el.textContent = String(Math.round(from + (end - from) * eased));
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  /* gallery rail + lightbox */
  var rail = $('#rail');
  var items = $$('.rail__item', rail);
  var move = function (dir) { rail.scrollBy({ left: dir * rail.clientWidth * 0.7, behavior: 'smooth' }); };
  $('#galPrev').addEventListener('click', function () { move(-1); });
  $('#galNext').addEventListener('click', function () { move(1); });

  var box = $('#lightbox');
  var boxImg = $('img', box);
  var idx = 0;
  var lastFocus = null;
  var show = function (i) {
    idx = (i + items.length) % items.length;
    var im = $('img', items[idx]);
    boxImg.src = im.getAttribute('src');
    boxImg.alt = im.getAttribute('alt') || '';
  };
  var openBox = function (i) {
    lastFocus = doc.activeElement;
    show(i);
    box.hidden = false;
    doc.body.style.overflow = 'hidden';
    $('.lightbox__close', box).focus();
  };
  var closeBox = function () {
    box.hidden = true;
    doc.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  };
  items.forEach(function (b, i) { b.addEventListener('click', function () { openBox(i); }); });
  $('.lightbox__close', box).addEventListener('click', closeBox);
  $('.lightbox__arrow--prev', box).addEventListener('click', function () { show(idx - 1); });
  $('.lightbox__arrow--next', box).addEventListener('click', function () { show(idx + 1); });
  box.addEventListener('click', function (e) { if (e.target === box) closeBox(); });
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!box.hidden) closeBox();
      else if (menu.classList.contains('is-open')) setMenu(false);
      return;
    }
    if (box.hidden) return;
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();
