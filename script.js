/* ==========================================================================
   ROBIN HOOD ARMY — Interactions
   Hero carousel · Scroll reveals · Navbar shrink · Mobile menu · Parallax
   ========================================================================== */

(function(){
  'use strict';

  // ───────── Mobile nav toggle ─────────
  const toggle = document.querySelector('.nav-toggle');
  const links  = document.querySelector('.nav-links');
  if (toggle && links){
    toggle.addEventListener('click', () => links.classList.toggle('open'));
    links.addEventListener('click', e => {
      if (e.target.tagName === 'A') links.classList.remove('open');
    });
  }

  // ───────── Navbar shrink on scroll ─────────
  const nav = document.querySelector('nav');
  if (nav){
    const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 30);
    onScroll();
    window.addEventListener('scroll', onScroll, {passive:true});
  }

  // ───────── Hero auto-carousel ─────────
  const slides = document.querySelectorAll('.carousel-slide');
  const dots   = document.querySelectorAll('.carousel-dot');
  if (slides.length){
    let idx = 0, timer = null;
    const go = (n) => {
      idx = (n + slides.length) % slides.length;
      slides.forEach((s,i) => s.classList.toggle('active', i === idx));
      dots.forEach((d,i) => d.classList.toggle('active', i === idx));
    };
    const start = () => { stop(); timer = setInterval(()=>go(idx+1), 5500); };
    const stop  = () => { if (timer) clearInterval(timer); };
    dots.forEach((d,i)=> d.addEventListener('click', ()=>{ go(i); start(); }));
    document.querySelector('.carousel-arrow.prev')?.addEventListener('click', ()=>{ go(idx-1); start(); });
    document.querySelector('.carousel-arrow.next')?.addEventListener('click', ()=>{ go(idx+1); start(); });
    const heroEl = document.querySelector('.home-hero');
    if (heroEl){
      heroEl.addEventListener('mouseenter', stop);
      heroEl.addEventListener('mouseleave', start);
    }
    go(0); start();
  }

  // ───────── Scroll reveal (IntersectionObserver) ─────────
  const revealables = document.querySelectorAll(
    'section > *, .help-card, .value-card, .pillar-card, .why-card, .opp-card, ' +
    '.step-card, .testimonial-card, .milestone-item, .story-box, .overview-card, ' +
    '.contribute-card, .hub-card, .tl-item, .stat-box, .stat-showcase-item, .impact-item, ' +
    '.team-stat-item, .mission-item'
  );
  revealables.forEach((el,i) => {
    el.classList.add('reveal');
    if (i % 3 === 1) el.classList.add('delay-1');
    else if (i % 3 === 2) el.classList.add('delay-2');
  });
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e => {
      if (e.isIntersecting){
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, {threshold:.14, rootMargin:'0px 0px -50px 0px'});
  revealables.forEach(el => io.observe(el));

  // ───────── Parallax hero (subtle) ─────────
  const carousel = document.querySelector('.carousel');
  if (carousel){
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight){
        carousel.style.transform = `translateY(${y * 0.35}px)`;
        const inner = document.querySelector('.hero-inner');
        if (inner) inner.style.transform = `translateY(${y * 0.18}px)`;
        const inner2 = document.querySelector('.hero-scroll');
        if (inner2) inner2.style.opacity = Math.max(0, 1 - y/300);
      }
    }, {passive:true});
  }

  // ───────── Count-up for stat numbers ─────────
  const counters = document.querySelectorAll('.stat-number, .stat-value, .stat-showcase-number');
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const animate = (el) => {
    const raw = (el.textContent || '').trim();
    const m = raw.match(/([+~]?)([\d,]+)([A-Za-z%+]*)/);
    if (!m) return;
    const prefix = m[1] || '';
    const target = parseInt(m[2].replace(/,/g,''),10);
    const suffix = m[3] || '';
    if (isNaN(target)) return;
    const dur = 1600, start = performance.now();
    const tick = (now) => {
      const p = Math.min(1,(now-start)/dur);
      const val = Math.floor(target * easeOut(p));
      el.textContent = `${prefix}${val.toLocaleString()}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const co = new IntersectionObserver((entries)=>{
    entries.forEach(e => { if (e.isIntersecting){ animate(e.target); co.unobserve(e.target); }});
  }, {threshold:.5});
  counters.forEach(c => co.observe(c));

  // ───────── Image loaded class for fade-in ─────────
  document.querySelectorAll('img').forEach(img => {
    if (img.complete) img.classList.add('loaded');
    else img.addEventListener('load', ()=> img.classList.add('loaded'));
  });

})();
