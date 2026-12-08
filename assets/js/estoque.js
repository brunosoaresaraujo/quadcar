/* ==========================================================
   QuadCar — Estoque: cards, filtros e detalhe do veículo
   Dados em assets/js/estoque-data.js
   Dica: abra o site com ?exemplos no final do endereço para
   ver a grade e os filtros com vários carros de exemplo.
   ========================================================== */
(() => {
  'use strict';

  /* cabeçalho ganha fundo ao rolar */
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    /* menu móvel */
    const toggle = header.querySelector('.nav-toggle');
    const setMenu = (open) => {
      header.classList.toggle('menu-open', open);
      document.documentElement.classList.toggle('is-locked', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    toggle.addEventListener('click', () => setMenu(!header.classList.contains('menu-open')));
    header.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

    /* link ativo conforme a seção na tela */
    const links = [...header.querySelectorAll('.nav__list a')];
    const targets = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);
    if ('IntersectionObserver' in window) {
      const spy = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
      }), { rootMargin: '-45% 0px -50% 0px' });
      targets.forEach((t) => spy.observe(t));
    }
  }

  /* botões de WhatsApp e blocos que aparecem ao rolar (qualquer seção) */
  const _num = String((window.QUADCAR_CONTATO || {}).whatsapp || '').replace(/\D/g, '');
  document.querySelectorAll('[data-wa]').forEach((a) => {
    if (!_num) return;                       // sem número: o botão rola até #contato
    a.href = `https://wa.me/${_num}?text=${encodeURIComponent(a.dataset.msg || '')}`;
    a.target = '_blank';
    a.rel = 'noopener';
  });
  const _rv = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const o = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('is-in'); o.unobserve(e.target); }
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    _rv.forEach((el) => o.observe(el));
  } else { _rv.forEach((el) => el.classList.add('is-in')); }

  const section = document.getElementById('estoque');
  if (!section) return;

  const grid = document.getElementById('grid');
  const toolbar = document.getElementById('toolbar');
  const chipsEl = document.getElementById('chips-marca');
  const inputQ = document.getElementById('f-busca');
  const selCambio = document.getElementById('f-cambio');
  const selComb = document.getElementById('f-comb');
  const selOrdem = document.getElementById('f-ordem');
  const countEl = document.getElementById('count');
  const clearBtn = document.getElementById('clear');
  const emptyEl = document.getElementById('empty');
  const emptyClear = document.getElementById('empty-clear');

  const dlg = document.getElementById('vm');
  const stage = document.getElementById('vm-stage');
  const thumbs = document.getElementById('vm-thumbs');
  const counter = document.getElementById('vm-counter');
  const navPrev = dlg.querySelector('.vm__nav--prev');
  const navNext = dlg.querySelector('.vm__nav--next');

  const CONTATO = window.QUADCAR_CONTATO || {};
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- dados ---------- */

  const params = new URLSearchParams(location.search);
  let cars = (window.QUADCAR_ESTOQUE || []).slice();
  if (params.has('exemplos')) cars = cars.concat(makeExamples(cars));

  /* ---------- utilidades ---------- */

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  const has = (v) => v !== null && v !== undefined && v !== '';
  const fmtKm = (n) => `${Number(n).toLocaleString('pt-BR')} km`;
  const nome = (c) => `${c.marca} ${c.modelo}`.trim();
  const byId = (id) => cars.find((c) => c.id === id);
  const img = (base, w) => `${base}-${w}.webp`;
  const srcset = (base) => `${img(base, 800)} 800w, ${img(base, 1600)} 1600w`;

  const ICON = {
    search: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    photo: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="m21 16-5-5-8 8"/></svg>',
    wa: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.5A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.2 8.2 0 0 1-4.2-1.15l-.3-.18-3.1.9.92-3.03-.2-.31a8.2 8.2 0 1 1 6.88 3.77Zm4.5-6.14c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.13-.56.12-.17.25-.64.8-.78.96-.14.17-.29.19-.54.06a6.7 6.7 0 0 1-3.3-2.88c-.25-.43.25-.4.72-1.33.08-.17.04-.31-.02-.43-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.43h-.48a.93.93 0 0 0-.67.31c-.23.25-.88.86-.88 2.1s.9 2.43 1.03 2.6c.12.17 1.78 2.72 4.3 3.82 1.6.69 2.23.75 3.03.63.49-.07 1.46-.6 1.67-1.17.2-.58.2-1.07.14-1.17-.06-.1-.23-.17-.48-.29Z"/></svg>'
  };

  const waLink = (c) => {
    const num = String(CONTATO.whatsapp || '').replace(/\D/g, '');
    if (!num) return '#contato';
    const msg = c
      ? `Olá! Tenho interesse no ${nome(c)}${has(c.ano) ? ' ' + c.ano : ''} que vi no site da QuadCar.`
      : 'Olá! Vim pelo site da QuadCar e gostaria de ajuda para encontrar um carro.';
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  };

  /* ---------- filtros ---------- */

  const state = { q: '', marca: '', cambio: '', comb: '', ordem: 'padrao' };

  const hasFilters = () => !!(state.q || state.marca || state.cambio || state.comb);

  const nullsLast = (get, dir) => (a, b) => {
    const x = get(a), y = get(b);
    if (!has(x) && !has(y)) return 0;
    if (!has(x)) return 1;
    if (!has(y)) return -1;
    return (x - y) * dir;
  };

  const sorters = {
    padrao: (a, b) => (b.destaque ? 1 : 0) - (a.destaque ? 1 : 0),
    'menor-preco': nullsLast((c) => c.preco, 1),
    'maior-preco': nullsLast((c) => c.preco, -1),
    'menor-km': nullsLast((c) => c.km, 1),
    'mais-novo': nullsLast((c) => c.ano, -1)
  };

  const filtered = () => {
    const q = norm(state.q).split(/\s+/).filter(Boolean);
    const list = cars.filter((c) => {
      if (state.marca && c.marca !== state.marca) return false;
      if (state.cambio && c.cambio !== state.cambio) return false;
      if (state.comb && c.combustivel !== state.comb) return false;
      if (q.length) {
        const hay = norm([c.marca, c.modelo, c.versao, c.ano, c.cor, c.cambio, c.combustivel].join(' '));
        if (!q.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    // sort estável: mantém a ordem original dentro de empates
    return list
      .map((c, i) => [c, i])
      .sort((a, b) => sorters[state.ordem](a[0], b[0]) || a[1] - b[1])
      .map((p) => p[0]);
  };

  /* ---------- card ---------- */

  const photos = (c) => (c.fotos && c.fotos.length ? c.fotos : []);

  const cardHTML = (c, i) => {
    const f = photos(c);
    const specs = [has(c.ano) && c.ano, has(c.km) && fmtKm(c.km), c.cambio, c.combustivel].filter(Boolean);
    if (specs.length < 3 && c.cor) specs.push(c.cor);

    const slides = f.map((base, n) => `
        <img src="${img(base, 800)}" srcset="${srcset(base)}"
             sizes="(min-width: 1100px) 400px, (min-width: 700px) 50vw, 100vw"
             width="800" height="600" loading="lazy" decoding="async"
             alt="${esc(nome(c))}, foto ${n + 1} de ${f.length}">`).join('');

    const multi = f.length > 1;
    const price = has(c.preco)
      ? `<p class="price"><small>Por</small><strong>${brl.format(c.preco)}</strong></p>`
      : `<p class="price price--ask"><small>Valor</small><strong>Consulte</strong></p>`;

    return `
    <li style="--i:${i}">
      <article class="card" data-id="${esc(c.id)}">
        <div class="card__media">
          <div class="card__track">${slides}</div>
          ${c.exemplo ? '<span class="badge badge--ghost">Exemplo</span>' : c.destaque ? '<span class="badge">Destaque</span>' : ''}
          ${multi ? `<span class="card__count">${ICON.photo}<span data-cur>1</span>/${f.length}</span>
          <div class="dots" aria-hidden="true">${f.map((_, n) => `<i${n === 0 ? ' class="is-active"' : ''}></i>`).join('')}</div>
          <button class="arrow arrow--prev" type="button" aria-label="Foto anterior" tabindex="-1">${ICON.left}</button>
          <button class="arrow arrow--next" type="button" aria-label="Próxima foto" tabindex="-1">${ICON.right}</button>` : ''}
        </div>
        <div class="card__body">
          <div>
            <h3 class="card__name"><button type="button" data-open aria-label="Ver detalhes: ${esc(nome(c))}">${esc(nome(c))}</button></h3>
            ${c.versao ? `<p class="card__version">${esc(c.versao)}</p>` : ''}
          </div>
          ${specs.length ? `<ul class="specs">${specs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
          <div class="card__foot">
            ${price}
            <span class="card__cta">Ver detalhes ${ICON.arrow}</span>
          </div>
        </div>
      </article>
    </li>`;
  };

  const ctaCardHTML = (i) => `
    <li style="--i:${i}">
      <article class="card card--cta">
        <h3>Não encontrou o carro ideal?</h3>
        <p>Conte o que você procura e a gente ajuda você a encontrar.</p>
        <a class="btn btn--primary" href="${waLink(null)}">
          <span class="btn__label">${ICON.wa} Falar com a gente</span>
        </a>
      </article>
    </li>`;

  /* ---------- revelar ao rolar ---------- */

  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 })
    : null;

  const reveal = () => {
    grid.querySelectorAll(':scope > li').forEach((li) => {
      if (io) io.observe(li); else li.classList.add('is-in');
    });
  };

  /* ---------- render ---------- */

  const render = () => {
    const list = filtered();

    grid.innerHTML = list.map(cardHTML).join('') + (list.length ? ctaCardHTML(list.length) : '');
    grid.hidden = list.length === 0;
    emptyEl.hidden = list.length !== 0;

    const total = cars.length;
    countEl.innerHTML = hasFilters()
      ? `Mostrando <strong>${list.length}</strong> de ${total} ${total === 1 ? 'veículo' : 'veículos'}`
      : `<strong>${total}</strong> ${total === 1 ? 'veículo disponível' : 'veículos disponíveis'}`;
    clearBtn.hidden = !hasFilters();

    chipsEl.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.marca || '') === state.marca)));
    reveal();
  };

  /* ---------- montar a barra de filtros ---------- */

  const uniq = (key) => [...new Set(cars.map((c) => c[key]).filter(Boolean))];

  const fillSelect = (sel, key) => {
    const vals = uniq(key);
    const field = sel.closest('.field');
    if (vals.length < 2) { field.hidden = true; return; }
    vals.forEach((v) => sel.insertAdjacentHTML('beforeend', `<option value="${esc(v)}">${esc(v)}</option>`));
  };

  const buildToolbar = () => {
    if (cars.length < 2) { toolbar.hidden = true; return; }

    const marcas = uniq('marca');
    if (marcas.length > 1) {
      chipsEl.innerHTML =
        `<button class="chip" type="button" data-marca="" aria-pressed="true">Todos <small>${cars.length}</small></button>` +
        marcas.map((m) => `<button class="chip" type="button" data-marca="${esc(m)}" aria-pressed="false">${esc(m)} <small>${cars.filter((c) => c.marca === m).length}</small></button>`).join('');
    } else {
      chipsEl.hidden = true;
    }
    fillSelect(selCambio, 'cambio');
    fillSelect(selComb, 'combustivel');
  };

  const resetFilters = () => {
    state.q = state.marca = state.cambio = state.comb = '';
    inputQ.value = '';
    selCambio.value = '';
    selComb.value = '';
    render();
  };

  /* ---------- eventos da lista ---------- */

  let timer;
  inputQ.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { state.q = inputQ.value.trim(); render(); }, 160);
  });
  selCambio.addEventListener('change', () => { state.cambio = selCambio.value; render(); });
  selComb.addEventListener('change', () => { state.comb = selComb.value; render(); });
  selOrdem.addEventListener('change', () => { state.ordem = selOrdem.value; render(); });
  chipsEl.addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    state.marca = b.dataset.marca || '';
    render();
  });
  clearBtn.addEventListener('click', resetFilters);
  emptyClear.addEventListener('click', resetFilters);

  /* ---- carrossel dentro do card: pontos, contador e setas ---- */

  const slideIndex = (track) => Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));

  const syncCard = (track) => {
    const media = track.closest('.card__media');
    const i = slideIndex(track);
    const cur = media.querySelector('[data-cur]');
    if (cur) cur.textContent = i + 1;
    media.querySelectorAll('.dots i').forEach((d, n) => d.classList.toggle('is-active', n === i));
  };

  let rafCard = 0;
  grid.addEventListener('scroll', (e) => {
    const t = e.target;
    if (!t.classList || !t.classList.contains('card__track')) return;
    cancelAnimationFrame(rafCard);
    rafCard = requestAnimationFrame(() => syncCard(t));
  }, true);

  grid.addEventListener('click', (e) => {
    const arrow = e.target.closest('.arrow');
    if (arrow) {
      e.stopPropagation();
      const track = arrow.closest('.card__media').querySelector('.card__track');
      const n = track.children.length;
      const next = (slideIndex(track) + (arrow.classList.contains('arrow--next') ? 1 : -1) + n) % n;
      track.scrollTo({ left: next * track.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
      return;
    }
    if (e.target.closest('a')) return;
    const card = e.target.closest('.card[data-id]');
    if (!card) return;
    const track = card.querySelector('.card__track');
    openDetail(card.dataset.id, track ? slideIndex(track) : 0, card.querySelector('[data-open]'));
  });

  /* ==========================================================
     Detalhe do veículo
     ========================================================== */

  let opener = null;
  let currentCar = null;

  const specRows = (c) => [
    ['Ano', has(c.ano) && c.ano],
    ['Quilometragem', has(c.km) && fmtKm(c.km)],
    ['Câmbio', c.cambio],
    ['Combustível', c.combustivel],
    ['Cor', c.cor]
  ].filter(([, v]) => v);

  const fill = (c) => {
    const f = photos(c);
    document.getElementById('vm-title').textContent = nome(c);

    const ver = document.getElementById('vm-version');
    ver.textContent = c.versao || '';
    ver.hidden = !c.versao;

    document.getElementById('vm-price').innerHTML = has(c.preco)
      ? `<small>Por</small><strong>${brl.format(c.preco)}</strong>`
      : `<small>Valor</small><strong>Consulte</strong>`;
    document.getElementById('vm-price').classList.toggle('vm__price--ask', !has(c.preco));

    const rows = specRows(c);
    const specsEl = document.getElementById('vm-specs');
    specsEl.innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
    specsEl.hidden = rows.length === 0;

    document.getElementById('vm-desc').textContent = c.descricao || '';

    stage.innerHTML = f.map((base, n) => `
      <img src="${img(base, 1600)}" srcset="${srcset(base)}" sizes="(min-width: 861px) 700px, 100vw"
           width="1600" height="1200" decoding="async" ${n === 0 ? '' : 'loading="lazy"'}
           alt="${esc(nome(c))}, foto ${n + 1} de ${f.length}">`).join('');

    thumbs.innerHTML = f.map((base, n) => `
      <button class="vm__thumb" type="button" data-i="${n}" aria-label="Ver foto ${n + 1}" aria-current="${n === 0}">
        <img src="${img(base, 800)}" alt="" width="800" height="600" loading="lazy" decoding="async">
      </button>`).join('');
    thumbs.hidden = f.length < 2;
    navPrev.hidden = navNext.hidden = f.length < 2;
    counter.hidden = f.length < 2;

    const wa = document.getElementById('vm-wa');
    wa.href = waLink(c);
    const real = wa.getAttribute('href') !== '#contato';
    wa.target = real ? '_blank' : '';
    wa.rel = real ? 'noopener' : '';
  };

  const stageIndex = () => Math.round(stage.scrollLeft / Math.max(stage.clientWidth, 1));

  const syncStage = () => {
    const n = stage.children.length;
    const i = Math.min(stageIndex(), Math.max(n - 1, 0));
    counter.textContent = `${i + 1} / ${n}`;
    navPrev.disabled = i === 0;
    navNext.disabled = i >= n - 1;
    let active = null;
    thumbs.querySelectorAll('.vm__thumb').forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-current', String(on));
      if (on) active = t;
    });
    if (active && thumbs.scrollWidth > thumbs.clientWidth) {
      thumbs.scrollTo({ left: active.offsetLeft - (thumbs.clientWidth - active.offsetWidth) / 2, behavior: 'smooth' });
    }
  };

  const goStage = (i, smooth = true) => {
    const n = stage.children.length;
    i = Math.max(0, Math.min(i, n - 1));
    stage.scrollTo({ left: i * stage.clientWidth, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
  };

  let rafStage = 0;
  stage.addEventListener('scroll', () => {
    cancelAnimationFrame(rafStage);
    rafStage = requestAnimationFrame(syncStage);
  });
  navPrev.addEventListener('click', () => goStage(stageIndex() - 1));
  navNext.addEventListener('click', () => goStage(stageIndex() + 1));
  thumbs.addEventListener('click', (e) => {
    const t = e.target.closest('.vm__thumb');
    if (t) goStage(Number(t.dataset.i));
  });

  /* ---- abrir / fechar (com botão voltar do navegador) ---- */

  const openDetail = (id, startIndex = 0, from = null, { push = true } = {}) => {
    const c = byId(id);
    if (!c) return;
    currentCar = c;
    opener = from || document.activeElement;
    fill(c);

    if (!dlg.open) dlg.showModal();
    document.documentElement.classList.add('is-locked');
    dlg.querySelector('.vm__panel').scrollTop = 0;
    stage.scrollLeft = startIndex * stage.clientWidth;
    syncStage();

    if (push && !(history.state && history.state.vm)) {
      history.pushState({ vm: id }, '', `#carro-${id}`);
    }
  };

  const closeDetail = () => {
    if (history.state && history.state.vm) history.back();
    else dlg.close();
  };

  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('is-locked');
    if (history.state && history.state.vm) history.back();
    else if (location.hash.startsWith('#carro-')) history.replaceState(null, '', location.pathname + location.search);
    if (opener && document.contains(opener)) { try { opener.focus({ preventScroll: true }); } catch (e) { /* ok */ } }
    currentCar = null;
  });

  dlg.addEventListener('click', (e) => {
    if (e.target === dlg) { closeDetail(); return; }            // clique no fundo escuro
    if (e.target.closest('[data-close]')) { closeDetail(); return; }
    const a = e.target.closest('a[href^="#"]');                 // link interno: fecha e rola
    if (a) dlg.close();
  });

  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { goStage(stageIndex() + 1); }
    if (e.key === 'ArrowLeft') { goStage(stageIndex() - 1); }
  });

  window.addEventListener('popstate', () => {
    const st = history.state;
    if (dlg.open && !(st && st.vm)) dlg.close();
    else if (!dlg.open && st && st.vm) openDetail(st.vm, 0, null, { push: false });
  });

  /* ---------- início ---------- */

  buildToolbar();
  render();

  const m = location.hash.match(/^#carro-(.+)$/);
  if (m && byId(decodeURIComponent(m[1]))) openDetail(decodeURIComponent(m[1]), 0, null, { push: false });

  /* ==========================================================
     Carros de exemplo (só aparecem com ?exemplos no endereço)
     ========================================================== */
  function makeExamples(base) {
    const ref = (base[0] && base[0].fotos) || [];
    if (!ref.length) return [];
    const rot = (n) => ref.slice(n % ref.length).concat(ref.slice(0, n % ref.length));
    const model = [
      ['Marca A', 'Sedan 2.0', 'Versão topo', 2021, 38000, 'Automático', 'Flex', 'Prata', 94900, true],
      ['Marca B', 'Hatch 1.0', 'Versão de entrada', 2019, 61000, 'Manual', 'Flex', 'Vermelho', 52900, false],
      ['Marca A', 'SUV 1.5', 'Turbo', 2022, 22000, 'Automático', 'Gasolina', 'Preto', 129900, false],
      ['Marca C', 'Sedan 1.6', 'Completo', 2018, 74000, 'Manual', 'Flex', 'Branco', 61900, false],
      ['Marca B', 'Picape 2.8', 'Diesel 4x4', 2020, 88000, 'Automático', 'Diesel', 'Cinza', 189900, false],
      ['Marca C', 'Hatch 1.4', 'Esportivo', 2023, 12000, 'Automático', 'Flex', 'Azul', 98900, false],
      ['Marca A', 'Compacto 1.0', 'Econômico', 2017, 69000, 'Manual', 'Flex', 'Branco', 44900, false]
    ];
    return model.map(([marca, modelo, versao, ano, km, cambio, combustivel, cor, preco, destaque], n) => ({
      id: `exemplo-${n + 1}`, exemplo: true, marca, modelo, versao, ano, km, cambio, combustivel, cor, preco, destaque,
      descricao: 'Veículo de exemplo, só para visualizar o layout do estoque.',
      fotos: rot(n)
    }));
  }
})();
