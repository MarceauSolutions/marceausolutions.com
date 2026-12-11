/*
 * Marceau Solutions: site motion.
 *  1. Scroll reveal: cards and section headers fade up as they enter the screen.
 *  2. Hero embers: slow gold sparks behind the hero (any <canvas class="hero-embers">).
 *  3. Inquiry demo: loops the "new inquiry lands on your phone" example in the hero.
 * Everything is skipped for visitors who ask their device for reduced motion.
 */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Scroll reveal
  var targets = document.querySelectorAll(
    '.section-header, .tower-card, .work-feature, .work-card, .feature-card, .why-card, ' +
    '.inline-cta, .lead-capture, .stat-item, .package-card, .pricing-card, .module-card, .faq-item'
  );
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return; // already on screen: never hide it
      el.classList.add('reveal');
      el.style.transitionDelay = ((i % 3) * 90) + 'ms';
      io.observe(el);
    });
  }

  // 2. Hero embers
  if (!reduce) {
    document.querySelectorAll('canvas.hero-embers').forEach(function (cv) {
      var ctx = cv.getContext('2d');
      if (!ctx) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var W, H, sparks = [];
      function size() {
        W = cv.clientWidth; H = cv.clientHeight;
        cv.width = W * dpr; cv.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var n = Math.round(Math.min(70, W / 18));
        sparks = [];
        for (var i = 0; i < n; i++) sparks.push(spawn(true));
      }
      function spawn(anywhere) {
        return {
          x: Math.random() * W,
          y: anywhere ? Math.random() * H : H + 10,
          r: 0.6 + Math.random() * 1.8,
          vy: 0.15 + Math.random() * 0.45,
          drift: (Math.random() - 0.5) * 0.25,
          a: 0.15 + Math.random() * 0.5,
          ph: Math.random() * 6.28
        };
      }
      var running = false, raf = 0;
      function tick(t) {
        if (!running) return;
        {
          ctx.clearRect(0, 0, W, H);
          for (var i = 0; i < sparks.length; i++) {
            var s = sparks[i];
            s.y -= s.vy; s.x += s.drift + Math.sin(t / 1400 + s.ph) * 0.15;
            if (s.y < -10) sparks[i] = s = spawn(false);
            var fade = Math.min(1, s.y / (H * 0.35));
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, 6.283);
            ctx.fillStyle = 'rgba(201,150,60,' + (s.a * fade).toFixed(3) + ')';
            ctx.shadowColor = 'rgba(201,150,60,0.8)';
            ctx.shadowBlur = 6;
            ctx.fill();
          }
        }
        raf = requestAnimationFrame(tick);
      }
      size();
      window.addEventListener('resize', size);
      // Draw only while the hero is on screen; stop the loop entirely otherwise.
      var emberWatch = new IntersectionObserver(function (e) {
        var on = e[0].isIntersecting;
        if (on && !running) { running = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(tick); }
        else if (!on) { running = false; cancelAnimationFrame(raf); }
      });
      emberWatch.observe(cv);
    });
  }

  // 3. Inquiry demo
  var demo = document.querySelector('.inquiry-demo');
  if (demo) {
    var steps = demo.querySelectorAll('[data-step]');
    var show = function (n) { steps.forEach(function (s) { s.classList.toggle('on', +s.dataset.step <= n); }); };
    if (reduce) { show(99); return; }
    document.documentElement.classList.add('js-motion'); // cards hide only once the script runs
    var n = 0;
    show(0);
    setInterval(function () { n = (n + 1) % 5; show(n); }, 1800);
  }
})();
