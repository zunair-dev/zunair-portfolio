(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- toast ---------- */
  const toastEl = $('.toast');
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  };

  /* ---------- Dubai clock + year ---------- */
  const clock = $('[data-clock]');
  const tick = () => {
    clock.textContent = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit'
    }).format(new Date());
  };
  tick(); setInterval(tick, 15000);
  $('[data-year]').textContent = new Date().getFullYear();

  /* ---------- theme ---------- */
  const isDark = () => doc.dataset.theme
    ? doc.dataset.theme === 'dark'
    : matchMedia('(prefers-color-scheme: dark)').matches;
  const toggleTheme = () => {
    const next = isDark() ? 'light' : 'dark';
    doc.dataset.theme = next;
    localStorage.setItem('theme', next);
    toast(next === 'dark' ? 'Lights off' : 'Lights on');
  };
  $('[data-theme-toggle]').addEventListener('click', toggleTheme);

  /* ---------- sticky bar + active nav ---------- */
  const bar = $('.bar');
  addEventListener('scroll', () => bar.classList.toggle('scrolled', scrollY > 8), { passive: true });
  const navLinks = $$('.bar nav a');
  const navObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach((s) => navObs.observe(s));

  /* ---------- reveal on scroll ---------- */
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); revObs.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el) => revObs.observe(el));

  /* ---------- count up ---------- */
  const countObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countObs.unobserve(e.target);
      const end = +e.target.dataset.count;
      if (reduced) return;
      const t0 = performance.now(), dur = 1200;
      const step = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        e.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      e.target.textContent = '0';
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => countObs.observe(el));

  /* ---------- copy email ---------- */
  const copyEmail = async () => {
    const email = 'zunair.dev@gmail.com';
    try {
      await navigator.clipboard.writeText(email);
      toast('Email copied — talk soon');
      const lbl = $('[data-copy-label]');
      lbl.textContent = 'Copied ✓';
      setTimeout(() => (lbl.textContent = 'Click to copy'), 2000);
    } catch {
      location.href = 'mailto:' + email;
    }
  };
  $('[data-copy]').addEventListener('click', copyEmail);

  /* ---------- confetti (easter egg) ---------- */
  const confetti = () => {
    if (reduced) return;
    const colors = ['#d9541e', '#ff7a3d', '#2f7d4f', '#141511', '#e8c547'];
    for (let i = 0; i < 80; i++) {
      const s = document.createElement('span');
      s.className = 'spark';
      s.style.left = innerWidth / 2 + 'px';
      s.style.top = innerHeight / 2 + 'px';
      s.style.background = colors[i % colors.length];
      const a = Math.random() * Math.PI * 2, d = 160 + Math.random() * 360;
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d + 120 + 'px');
      s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      document.body.appendChild(s);
      setTimeout(() => s.remove(), 1500);
    }
  };

  /* ---------- command palette ---------- */
  const go = (id) => () => $(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const open = (url) => () => window.open(url, '_blank', 'noopener');
  const commands = [
    { label: 'Go to selected work', hint: 'navigate', keys: 'work projects portfolio', run: go('#work') },
    { label: 'Go to experience', hint: 'navigate', keys: 'experience resume cv career jobs', run: go('#experience') },
    { label: 'Go to how I work', hint: 'navigate', keys: 'approach principles stack skills', run: go('#approach') },
    { label: 'Go to contact', hint: 'navigate', keys: 'contact', run: go('#contact') },
    { label: 'Copy email address', hint: 'action', keys: 'email copy mail', run: copyEmail },
    { label: 'Write an email', hint: 'action', keys: 'email mail write', run: () => (location.href = 'mailto:zunair.dev@gmail.com') },
    { label: 'Toggle dark / light', hint: 'action', keys: 'theme dark light mode', run: toggleTheme },
    { label: 'Open LinkedIn', hint: 'link', keys: 'linkedin social', run: open('https://www.linkedin.com/in/zunairze/') },
    { label: 'Open GitHub', hint: 'link', keys: 'github code social', run: open('https://github.com/zunair-dev') },
    { label: 'Message on WhatsApp', hint: 'link', keys: 'whatsapp chat message phone', run: open('https://api.whatsapp.com/send/?phone=923044885908&text=Hi%20Zunair%2C%20I%27m%20reaching%20out%20from%20zunair.dev') },
    { label: 'Hire Zunair', hint: '✦', keys: 'hire job offer recruit work with', run: () => { confetti(); toast('Excellent taste. Opening email…'); setTimeout(() => (location.href = 'mailto:zunair.dev@gmail.com?subject=Let%27s%20build%20something'), 1100); } },
  ];

  const pal = $('.palette');
  const input = $('input', pal);
  const list = $('.palette-list', pal);
  let shown = [], sel = 0, lastFocus = null;

  const render = () => {
    const q = input.value.trim().toLowerCase();
    shown = commands.filter((c) => !q || (c.label + ' ' + c.keys).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length
      ? shown.map((c, i) => `<li role="option" data-i="${i}" aria-selected="${i === sel}"><span>${c.label}</span><small>${c.hint}</small></li>`).join('')
      : '<li class="empty">No match — try “email” or “hire”.</li>';
  };
  const openPal = () => {
    lastFocus = document.activeElement;
    pal.hidden = false; input.value = ''; sel = 0; render();
    requestAnimationFrame(() => input.focus());
  };
  const closePal = () => { pal.hidden = true; lastFocus && lastFocus.focus && lastFocus.focus(); };
  const runSel = (i = sel) => { const c = shown[i]; if (!c) return; closePal(); c.run(); };

  $$('[data-open-palette]').forEach((b) => b.addEventListener('click', openPal));
  input.addEventListener('input', () => { sel = 0; render(); });
  list.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) runSel(+li.dataset.i); });
  list.addEventListener('mousemove', (e) => {
    const li = e.target.closest('li[data-i]');
    if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; render(); }
  });
  pal.addEventListener('click', (e) => { if (e.target === pal) closePal(); });

  addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement !== input;
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && pal.hidden && !typing)) {
      e.preventDefault(); pal.hidden ? openPal() : closePal(); return;
    }
    if (pal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closePal(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
  });

  /* ---------- hello, fellow dev ---------- */
  console.log('%cHey, you opened the console. %cWe should probably talk → zunair.dev@gmail.com',
    'font: 600 14px system-ui; color: #d9541e', 'font: 14px system-ui');
})();
