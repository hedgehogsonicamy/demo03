/*==============================================
  共通挙動（バニラJS）
==============================================*/

(function () {
  'use strict';

  /* ---------- SP ドロワー（.sp-menu-btn → is-open でトグル） ---------- */
  var menuBtn = document.querySelector('.sp-menu-btn');
  var drawer = document.querySelector('.sp-navi-drawer');

  function setMenu(open) {
    if (!menuBtn || !drawer) return;
    [menuBtn, drawer, document.documentElement].forEach(function (el) {
      el.classList.toggle('is-open', open);
    });
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    drawer.setAttribute('aria-hidden', String(!open));
    drawer.inert = !open;
  }

  if (menuBtn && drawer) {
    setMenu(false);
    menuBtn.addEventListener('click', function () {
      setMenu(!menuBtn.classList.contains('is-open'));
    });
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.classList.contains('is-open')) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1080 && menuBtn.classList.contains('is-open')) setMenu(false);
    });
  }

  /* ---------- メインビジュアル（6秒ごとにフェード） ---------- */
  var hero = document.querySelector('.hero');
  if (hero) {
    var slides = hero.querySelectorAll('.hero-slide');
    var dots = hero.querySelectorAll('.hero-dots button');
    var prev = hero.querySelector('.hero-prev');
    var next = hero.querySelector('.hero-next');
    var pause = hero.querySelector('.hero-pause');
    var current = 0;
    var timer = null;
    var INTERVAL = 6000;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var playing = !reduceMotion;

    var show = function (index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, i) {
        var active = i === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach(function (dot, i) {
        if (i === current) {
          dot.setAttribute('aria-current', 'true');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    };

    var stop = function () {
      clearInterval(timer);
      timer = null;
    };

    var start = function () {
      stop();
      if (playing) {
        timer = setInterval(function () { show(current + 1); }, INTERVAL);
      }
    };

    var updatePause = function () {
      pause.textContent = playing ? '一時停止' : '再生';
      pause.setAttribute('aria-label', playing ? 'スライドショーを一時停止' : 'スライドショーを再生');
    };

    prev.addEventListener('click', function () { show(current - 1); start(); });
    next.addEventListener('click', function () { show(current + 1); start(); });
    dots.forEach(function (dot, i) {
      dot.addEventListener('click', function () { show(i); start(); });
    });
    pause.addEventListener('click', function () {
      playing = !playing;
      updatePause();
      start();
    });

    // タブが非表示の間は止める
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); } else { start(); }
    });

    show(0);
    updatePause();
    start();
  }

  /* ---------- お問い合わせフォーム ---------- */
  var form = document.querySelector('.js-contact-form');
  if (form) {
    var select = form.querySelector('.form-select');
    if (select) {
      var syncSelect = function () { select.classList.toggle('is-selected', select.value !== ''); };
      select.addEventListener('change', syncSelect);
      syncSelect();
    }

    // 送信先（action）が未設定の間は送信せず、入力チェックのみ行う
    form.addEventListener('submit', function (e) {
      if (!form.getAttribute('action')) {
        e.preventDefault();
        if (form.reportValidity()) {
          window.alert('送信先が未設定のため、送信は行われません。（デモ）');
        }
      }
    });
  }
})();
