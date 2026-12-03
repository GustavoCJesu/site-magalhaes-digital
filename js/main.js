/* Magalhães Digital — interações da landing page */
(() => {
  'use strict';

  const WHATSAPP = '5535998741561';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------- Header: estado ao rolar + menu mobile ---------- */
  const header = document.querySelector('.site-header');
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.getElementById('menu');

  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  };
  toggle.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Link ativo no menu ---------- */
  const navLinks = [...nav.querySelectorAll('a[href^="#"]:not(.btn)')];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach((s) => navObserver.observe(s));

  /* ---------- Contadores ---------- */
  const fmt = (value, decimals) =>
    value.toLocaleString('pt-BR', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

  const countUp = (el) => {
    if (el.dataset.done) return;
    el.dataset.done = '1';
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) { el.textContent = fmt(target, decimals); return; }
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased, decimals);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Revelar ao rolar ---------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      entry.target.querySelectorAll('[data-count]').forEach(countUp);
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  // escalona itens irmãos em grids
  document.querySelectorAll('.services, .benefits, .team, .steps, .mvv').forEach((group) => {
    [...group.children].forEach((child, i) => child.style.setProperty('--d', `${(i % 4) * 0.08}s`));
  });
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  // contadores fora de .reveal (cases trocados por abas)
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { countUp(entry.target); countObserver.unobserve(entry.target); }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.case [data-count], .hero-visual [data-count]').forEach((el) => countObserver.observe(el));

  /* ---------- Brilho que segue o mouse nos cards de serviço ---------- */
  document.querySelectorAll('.service').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Abas dos cases ---------- */
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const selectTab = (tab, focus) => {
    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !selected;
      if (selected) panel.querySelectorAll('[data-count]').forEach((el) => { delete el.dataset.done; countUp(el); });
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', (e) => {
      const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      selectTab(tabs[(i + dir + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- Visor da Magalhães Films ---------- */
  const video = document.querySelector('.vf-frame video');
  const tc = document.querySelector('.vf-tc');
  if (video) {
    let raf = 0;
    const pad = (n) => String(n).padStart(2, '0');
    const startedAt = performance.now();
    const drawTc = (now) => {
      const t = (now - startedAt) / 1000;
      const frames = Math.floor((t % 1) * 24);
      const s = Math.floor(t) % 60, m = Math.floor(t / 60) % 60, h = Math.floor(t / 3600);
      tc.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(frames)}`;
      raf = requestAnimationFrame(drawTc);
    };
    const vfObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!reduceMotion) {
          video.preload = 'auto';
          video.play().catch(() => {});
          raf = requestAnimationFrame(drawTc);
        }
      } else {
        video.pause();
        cancelAnimationFrame(raf);
      }
    }, { threshold: 0.35 });
    vfObserver.observe(video);
  }

  /* ---------- Formulário → WhatsApp ---------- */
  const form = document.getElementById('lead-form');
  if (form) {
    const error = form.querySelector('.form-error');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const nome = (data.get('nome') || '').toString().trim();
      const nomeInput = form.elements.nome;
      if (!nome) {
        error.hidden = false;
        nomeInput.setAttribute('aria-invalid', 'true');
        nomeInput.focus();
        return;
      }
      error.hidden = true;
      nomeInput.removeAttribute('aria-invalid');

      const empresa = (data.get('empresa') || '').toString().trim();
      const servicos = data.getAll('servico');
      const mensagem = (data.get('mensagem') || '').toString().trim();

      const linhas = [`Olá, Magalhães Digital! Meu nome é ${nome}${empresa ? `, da ${empresa}` : ''}.`];
      if (servicos.length) linhas.push(`Tenho interesse em: ${servicos.join(', ')}.`);
      if (mensagem) linhas.push(mensagem);
      linhas.push('Vim pelo site e gostaria de um diagnóstico.');

      window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(linhas.join('\n'))}`, '_blank', 'noopener');
    });
  }

  /* ---------- Ano no rodapé ---------- */
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = new Date().getFullYear();

  /* ---------- Rede de conexões no hero (eco do símbolo da marca) ---------- */
  const canvas = document.querySelector('.hero-network');
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, nodes = [], running = false, rafId = 0;
    const mouse = { x: -9999, y: -9999 };
    const LINK = 150;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, (w * h) / 16000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.8 + 0.8,
      }));
    };

    const step = () => {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < -20) n.x = w + 20; else if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20; else if (n.y > h + 20) n.y = -20;
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK * LINK) {
            const alpha = (1 - Math.sqrt(d2) / LINK) * 0.28;
            ctx.strokeStyle = `rgba(108,200,255,${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const mdx = a.x - mouse.x, mdy = a.y - mouse.y;
        const md = Math.sqrt(mdx * mdx + mdy * mdy);
        const near = md < 180;
        if (near) {
          ctx.strokeStyle = `rgba(0,163,196,${(1 - md / 180) * 0.55})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.beginPath();
        ctx.arc(a.x, a.y, near ? a.r + 1 : a.r, 0, Math.PI * 2);
        ctx.fillStyle = near ? 'rgba(160,225,255,.95)' : 'rgba(108,200,255,.6)';
        ctx.fill();
      }
      if (running) rafId = requestAnimationFrame(step);
    };

    const hero = canvas.parentElement;
    hero.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

    new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      cancelAnimationFrame(rafId);
      if (running) rafId = requestAnimationFrame(step);
    }).observe(canvas);

    let resizeTimer;
    window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 150); });
    resize();
  }
})();
