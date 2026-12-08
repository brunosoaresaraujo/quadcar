/* ==========================================================
   QuadCar — hero com slider de vídeos
   ========================================================== */
(() => {
  'use strict';

  const root = document.documentElement;
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const slides = [...hero.querySelectorAll('.slide')];
  const videos = slides.map((s) => s.querySelector('video'));
  const segs = [...hero.querySelectorAll('.seg')];
  const fills = segs.map((s) => s.querySelector('.seg__fill'));
  const numEl = hero.querySelector('[data-current]');
  const sweep = hero.querySelector('.hero__sweep');
  const btnPrev = hero.querySelector('[data-prev]');
  const btnNext = hero.querySelector('[data-next]');
  const btnToggle = hero.querySelector('[data-toggle]');

  // A troca começa antes do fim do vídeo, para o crossfade terminar
  // exatamente quando o vídeo acabaria (assim o reinício nunca aparece).
  const FADE_MS = 1300;              // mesmo valor de --slide-fade no CSS
  const LEAD_MS = FADE_MS + 350;     // folga de segurança
  const FALLBACK_MS = 8500;          // enquanto a duração do vídeo é desconhecida
  const MIN_MS = 4000;
  const MAX_MS = 14000;

  // vídeo leve por padrão; HD só em tela grande, sem "economia de dados" e com boa conexão
  const conn = navigator.connection || {};
  const wantHD = window.innerWidth > 900 &&
    !conn.saveData &&
    !/(^|-)(2g|3g)$/.test(conn.effectiveType || '');

  const load = (i) => {
    const v = videos[i];
    if (!v || v.getAttribute('src')) return;
    v.src = (wantHD && v.dataset.srcHd) ? v.dataset.srcHd : v.dataset.src;
    v.load();
  };

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  let current = 0;
  let elapsed = 0;
  let duration = MIN_MS;
  let paused = reduceMotion;   // quem prefere menos movimento começa pausado
  let lastTs = 0;
  let leaveTimer = null;

  /* ---------- helpers ---------- */

  const pad = (n) => String(n + 1).padStart(2, '0');

  const slideDuration = (i) => {
    const d = videos[i].duration;
    if (!Number.isFinite(d) || d <= 0) return FALLBACK_MS;
    return Math.min(MAX_MS, Math.max(MIN_MS, d * 1000 - LEAD_MS));
  };

  const play = (v) => {
    const p = v.play();
    if (p && typeof p.catch === 'function') p.catch(() => { /* autoplay bloqueado: fica o poster */ });
  };

  const setProgress = () => {
    fills.forEach((f, i) => {
      const p = i === current ? Math.min(elapsed / duration, 1) : 0;
      f.style.setProperty('--p', p.toFixed(4));
      segs[i].classList.toggle('is-active', i === current);
    });
  };

  const warm = (i) => {
    load(i);
    if (videos[i]) videos[i].preload = 'auto';
  };

  /* ---------- troca de slide ---------- */

  const goTo = (next, { instant = false } = {}) => {
    next = (next + slides.length) % slides.length;
    if (next === current && !instant) return;

    const prev = current;
    current = next;
    elapsed = 0;

    clearTimeout(leaveTimer);

    slides[prev].classList.remove('is-active');
    slides[current].classList.add('is-active');

    // reinicia o vídeo que entra
    load(current);
    const vin = videos[current];
    try { vin.currentTime = 0; } catch (e) { /* ainda sem metadados */ }
    if (!paused) play(vin);

    // pausa o que saiu depois do crossfade (economiza CPU)
    leaveTimer = setTimeout(() => {
      videos.forEach((v, i) => { if (i !== current) v.pause(); });
    }, 1500);

    duration = slideDuration(current);
    warm((current + 1) % slides.length);

    // contador
    if (numEl) {
      numEl.textContent = pad(current);
      numEl.classList.remove('is-changing');
      void numEl.offsetWidth;            // reinicia a animação
      numEl.classList.add('is-changing');
    }

    // faixa de luz
    if (sweep && !instant && !reduceMotion) {
      sweep.classList.remove('is-running');
      void sweep.offsetWidth;
      sweep.classList.add('is-running');
    }

    setProgress();
  };

  const next = () => goTo(current + 1);
  const prev = () => goTo(current - 1);

  /* ---------- timer (requestAnimationFrame) ---------- */

  const tick = (ts) => {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(ts - lastTs, 100);   // evita pulo ao voltar de outra aba
    lastTs = ts;

    if (!paused && !document.hidden) {
      elapsed += dt;
      if (elapsed >= duration) next();
      else setProgress();
    }
    requestAnimationFrame(tick);
  };

  /* ---------- pausar / continuar ---------- */

  const setPaused = (value) => {
    paused = value;
    hero.classList.toggle('is-paused', paused);
    btnToggle.setAttribute('aria-label', paused ? 'Reproduzir vídeos' : 'Pausar vídeos');
    if (paused) videos[current].pause();
    else play(videos[current]);
  };

  /* ---------- eventos ---------- */

  segs.forEach((seg, i) => seg.addEventListener('click', () => goTo(i)));
  btnNext.addEventListener('click', next);
  btnPrev.addEventListener('click', prev);
  btnToggle.addEventListener('click', () => setPaused(!paused));

  document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) videos[current].pause();
    else if (!paused) play(videos[current]);
  });

  // metadados chegando atualizam a duração do slide atual
  videos.forEach((v, i) => {
    v.addEventListener('loadedmetadata', () => {
      if (i === current) duration = slideDuration(i);
    });
  });

  /* ---------- paralaxe sutil com o mouse ---------- */

  if (finePointer && !reduceMotion) {
    let tx = 0, ty = 0, cx = 0, cy = 0, running = false;

    const loop = () => {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      hero.style.setProperty('--mx', cx.toFixed(4));
      hero.style.setProperty('--my', cy.toFixed(4));
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(loop);
      else running = false;
    };

    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1;
      ty = (e.clientY - r.top) / r.height * 2 - 1;
      if (!running) { running = true; requestAnimationFrame(loop); }
    });

    hero.addEventListener('pointerleave', () => {
      tx = 0; ty = 0;
      if (!running) { running = true; requestAnimationFrame(loop); }
    });

    /* botões "magnéticos" */
    hero.querySelectorAll('.btn--primary, .btn--outline').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.28;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- início ---------- */

  let started = false;
  const start = () => {
    if (started) return;
    started = true;

    duration = slideDuration(0);
    warm(1);
    root.classList.add('is-ready');
    hero.classList.toggle('is-paused', paused);
    if (paused) btnToggle.setAttribute('aria-label', 'Reproduzir vídeos');
    else play(videos[0]);

    setProgress();
    requestAnimationFrame(tick);
  };

  // espera o primeiro vídeo ter quadros para começar a animação (com limite de tempo)
  load(0);
  if (videos[0].readyState >= 3) start();
  else {
    videos[0].addEventListener('canplay', start, { once: true });
    setTimeout(start, 1500);
  }
})();
