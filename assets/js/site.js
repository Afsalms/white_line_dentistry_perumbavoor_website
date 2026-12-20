{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '918086000302';
  const params = new URLSearchParams(location.search);

  /* ---------- header ---------- */
  const hdr = $('#hdr');
  const onScroll = () => hdr.classList.toggle('is-scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, {passive: true}); onScroll();

  const navLinks = $$('.nav > a[href^="#"]');
  if (navLinks.length) {
    const navIO = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    }), {rootMargin: '-45% 0px -50% 0px'});
    navLinks.forEach(a => { const el = document.getElementById(a.getAttribute('href').slice(1)); if (el) navIO.observe(el); });
  }

  /* treatments dropdown: click toggles on touch */
  $$('.dd > button').forEach(b => b.addEventListener('click', () => {
    const dd = b.parentElement, open = !dd.classList.contains('open');
    dd.classList.toggle('open', open); b.setAttribute('aria-expanded', open);
  }));
  document.addEventListener('click', e => $$('.dd.open').forEach(dd => { if (!dd.contains(e.target)) { dd.classList.remove('open'); $('button', dd).setAttribute('aria-expanded', false); } }));

  /* mobile menu */
  const burger = $('#burger');
  const setMenu = open => {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#mnav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- reveal ---------- */
  const revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); revealIO.unobserve(e.target); }
  }), {threshold: .1, rootMargin: '0px 0px -30px 0px'});
  $$('.rv').forEach(el => revealIO.observe(el));

  /* ---------- counters ---------- */
  const countIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count; let n = 0;
    const step = () => { n++; el.textContent = n; if (n < to) setTimeout(step, reduce ? 0 : 90); };
    step(); countIO.unobserve(el);
  }), {threshold: .6});
  $$('[data-count]').forEach(el => countIO.observe(el));

  /* ---------- hero doctor slider ---------- */
  const slider = $('#slider');
  if (slider) {
    const slides = $$('.slide', slider), thumbs = $$('.thumbs button', slider), tag = $('#tag'), count = $('#slideNo');
    const DUR = 4000; let i = 0, timer;
    slider.style.setProperty('--dur', DUR + 'ms');
    const go = (n, user) => {
      const prev = i; i = (n + slides.length) % slides.length;
      if (prev !== i) { slides[prev].classList.remove('on'); slides[prev].classList.add('out'); setTimeout(() => slides[prev].classList.remove('out'), 900); }
      slides[i].classList.add('on');
      thumbs.forEach((t, k) => { t.setAttribute('aria-current', k === i); const c = $('circle', t); if (c) { c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; } });
      const s = slides[i].dataset;
      tag.classList.add('swap');
      setTimeout(() => {
        $('b', tag).textContent = s.name; $('small', tag).textContent = s.meta; tag.href = s.href;
        tag.setAttribute('aria-label', `View profile of ${s.name}`);
        tag.classList.remove('swap');
      }, 300);
      if (count) count.textContent = i + 1;
      if (user) restart();
    };
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(i + 1), DUR); };
    thumbs.forEach((t, k) => t.addEventListener('click', () => go(k, true)));
    slider.addEventListener('mouseenter', () => { clearInterval(timer); slider.classList.add('paused'); });
    slider.addEventListener('mouseleave', () => { slider.classList.remove('paused'); restart(); });
    let sx = 0;
    slider.addEventListener('touchstart', e => sx = e.touches[0].clientX, {passive: true});
    slider.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1), true); });
    document.addEventListener('visibilitychange', () => document.hidden ? clearInterval(timer) : restart());
    go(0); restart();
  }

  /* ---------- doctors carousel ---------- */
  $$('.car').forEach(car => {
    const track = $('.track', car), cards = $$('.dcard', track), dots = $('.dots', car);
    const perView = () => Math.max(1, Math.round(track.clientWidth / (cards[0].getBoundingClientRect().width + 16)));
    const pages = () => Math.max(1, Math.ceil(cards.length / perView()));
    const drawDots = () => {
      dots.innerHTML = Array.from({length: pages()}, (_, k) => `<button aria-label="Go to page ${k + 1}"></button>`).join('');
      $$('button', dots).forEach((b, k) => b.addEventListener('click', () => track.scrollTo({left: k * track.clientWidth, behavior: 'smooth'})));
      mark();
    };
    const mark = () => {
      const k = Math.round(track.scrollLeft / track.clientWidth);
      $$('button', dots).forEach((b, j) => b.setAttribute('aria-current', j === Math.min(k, pages() - 1)));
    };
    const by = dir => {
      const max = track.scrollWidth - track.clientWidth - 4;
      if (dir > 0 && track.scrollLeft >= max) track.scrollTo({left: 0, behavior: 'smooth'});
      else if (dir < 0 && track.scrollLeft <= 4) track.scrollTo({left: max, behavior: 'smooth'});
      else track.scrollBy({left: dir * track.clientWidth, behavior: 'smooth'});
    };
    $('.car__prev', car).addEventListener('click', () => by(-1));
    $('.car__next', car).addEventListener('click', () => by(1));
    track.addEventListener('scroll', () => requestAnimationFrame(mark), {passive: true});
    track.addEventListener('keydown', e => { if (e.key === 'ArrowRight') by(1); if (e.key === 'ArrowLeft') by(-1); });
    addEventListener('resize', drawDots);
    drawDots();
    let auto;
    const play = () => { clearInterval(auto); if (!reduce) auto = setInterval(() => by(1), 5000); };
    car.addEventListener('mouseenter', () => clearInterval(auto));
    car.addEventListener('mouseleave', play);
    car.addEventListener('focusin', () => clearInterval(auto));
    const carIO = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? play() : clearInterval(auto)));
    carIO.observe(car);
  });

  /* ---------- doctors list filter ---------- */
  const fchips = $$('.fchip');
  fchips.forEach(c => c.addEventListener('click', () => {
    fchips.forEach(x => x.setAttribute('aria-pressed', x === c));
    $$('.dlist .dcard').forEach(d => d.hidden = !(c.dataset.filter === 'all' || d.dataset.group === c.dataset.filter));
  }));

  /* ---------- modals ---------- */
  let lastFocus;
  const openModal = m => { lastFocus = document.activeElement; m.classList.add('on'); document.body.style.overflow = 'hidden'; const f = $('.modal__x', m); if (f) f.focus(); };
  const closeModal = m => {
    m.classList.remove('on'); document.body.style.overflow = '';
    const fr = $('iframe', m); if (fr && m.classList.contains('modal--vid')) fr.src = 'about:blank';
    if (lastFocus) lastFocus.focus();
  };
  $$('.modal').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('.modal__x')) closeModal(m); });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.modal.on').forEach(closeModal); setMenu(false); } });

  /* video */
  const vid = $('#vidModal');
  $$('[data-video]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    $('iframe', vid).src = `https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1&rel=0`;
    openModal(vid);
  }));

  /* ---------- booking (opens WhatsApp) ---------- */
  const bkModal = $('#bkModal');
  const fill = (form, d = {}) => {
    if (d.treat) { const s = form.elements.treatment; if ([...s.options].some(o => o.value === d.treat)) s.value = d.treat; }
    if (d.doc) { const s = form.elements.doctor; if ([...s.options].some(o => o.value === d.doc)) s.value = d.doc; }
  };
  $$('[data-book]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault();
    const form = $('form', bkModal);
    fill(form, {treat: b.dataset.treat, doc: b.dataset.doc});
    openModal(bkModal);
    setTimeout(() => form.elements.name.focus(), 350);
  }));

  const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  const minDate = today.toISOString().slice(0, 10);
  const fmtDate = v => { if (!v) return ''; const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-IN', {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'}); };

  $$('.bkform').forEach(form => {
    form.elements.date.min = minDate;
    fill(form, {treat: params.get('treatment'), doc: params.get('doctor')});
    const check = (name, ok) => { const f = form.elements[name].closest('.f'); f.classList.toggle('bad', !ok); return ok; };
    form.elements.phone.addEventListener('input', e => { e.target.value = e.target.value.replace(/[^\d ]/g, '').slice(0, 12); });
    ['name', 'phone'].forEach(n => {
      form.elements[n].addEventListener('blur', () => { if (form.elements[n].value) validate(n); });
      form.elements[n].addEventListener('input', () => { if (form.elements[n].closest('.f').classList.contains('bad')) validate(n); });
    });
    const validate = only => {
      const v = n => form.elements[n].value.trim();
      const r = {
        name: () => check('name', v('name').length >= 2),
        phone: () => check('phone', /^\d{10}$/.test(v('phone').replace(/\s/g, '')))
      };
      if (only) return r[only]();
      return [r.name(), r.phone()].every(Boolean);
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate()) { const bad = $('.f.bad input', form); if (bad) bad.focus(); return; }
      const el = form.elements, docOpt = el.doctor.selectedOptions[0];
      const lines = [
        'Hello Whiteline Dentistry, I would like to book an appointment.',
        '',
        `*Name:* ${el.name.value.trim()}`,
        `*Phone:* +91 ${el.phone.value.replace(/\s/g, '')}`,
        `*Treatment:* ${el.treatment.value || 'Not sure yet'}`,
        `*Preferred doctor:* ${el.doctor.value ? docOpt.textContent.split(' (')[0] : 'No preference'}`
      ];
      if (el.date.value) lines.push(`*Preferred date:* ${fmtDate(el.date.value)}`);
      const t = $('input[name="time"]:checked', form); if (t) lines.push(`*Preferred time:* ${t.value}`);
      if (el.message.value.trim()) lines.push(`*Message:* ${el.message.value.trim()}`);
      const url = `https://wa.me/${WA}?text=${encodeURIComponent(lines.join('\n'))}`;
      const w = window.open(url, '_blank', 'noopener');
      if (!w) location.href = url;
      $('.ok', form).classList.add('on');
    });
  });

  /* ---------- gallery lightbox ---------- */
  const lb = $('#lbModal'), gal = $$('#gal button');
  if (lb && gal.length) {
    let gi = 0;
    const show = k => { gi = (k + gal.length) % gal.length; const im = $('img', gal[gi]); $('img', lb).src = gal[gi].dataset.full || im.currentSrc || im.src; $('img', lb).alt = im.alt; $('figcaption', lb).textContent = $('figcaption', gal[gi]).textContent; };
    gal.forEach((b, k) => b.addEventListener('click', () => { show(k); openModal(lb); }));
    $('.lb__prev', lb).addEventListener('click', e => { e.stopPropagation(); show(gi - 1); });
    $('.lb__next', lb).addEventListener('click', e => { e.stopPropagation(); show(gi + 1); });
    addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'ArrowLeft') show(gi - 1); if (e.key === 'ArrowRight') show(gi + 1); });
  }

  /* service cards: tap to open details (touch), keyboard Enter */
  const svcs = $$('.svc');
  svcs.forEach(c => {
    c.addEventListener('click', e => {
      if (e.target.closest('a,button')) return;
      const open = !c.classList.contains('open');
      svcs.forEach(x => x.classList.remove('open'));
      c.classList.toggle('open', open);
    });
    c.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === c) c.click(); });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.svc')) svcs.forEach(x => x.classList.remove('open')); });
  const flash = () => { const t = location.hash && document.getElementById(location.hash.slice(1)); if (t && t.classList.contains('svc')) { t.classList.add('flash', 'open'); setTimeout(() => t.classList.remove('flash'), 1800); } };
  addEventListener('hashchange', flash); flash();

  /* FAQ: one open at a time */
  const dts = $$('.faq details');
  dts.forEach(d => d.addEventListener('toggle', () => { if (d.open) dts.forEach(x => { if (x !== d) x.open = false; }); }));

  const yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
}
