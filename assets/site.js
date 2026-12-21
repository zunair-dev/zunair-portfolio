(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const EMAIL = 'zunair.dev@gmail.com';

  /* toast */
  const toastEl = $('.toast'); let tt;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2200); };

  /* clock + year */
  const clock = $('[data-clock]');
  const tick = () => { clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit' }).format(new Date()); };
  tick(); setInterval(tick, 15000);
  $('[data-year]').textContent = new Date().getFullYear();

  /* cursor spotlight */
  const spot = $('.spotlight');
  if (!reduced) addEventListener('pointermove', (e) => { spot.style.setProperty('--x', e.clientX + 'px'); spot.style.setProperty('--y', e.clientY + 'px'); }, { passive: true });

  /* active section in the side nav */
  const links = $$('.toc a');
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.hash === '#' + e.target.id));
  }), { rootMargin: '-35% 0px -60% 0px' });
  $$('main section[id]').forEach((s) => obs.observe(s));
  addEventListener('scroll', () => {
    if (innerHeight + scrollY >= document.body.scrollHeight - 4) links.forEach((a) => a.classList.toggle('active', a.hash === '#contact'));
  }, { passive: true });

  /* rise in on scroll */
  $$('.block > *, .item').forEach((el) => el.classList.add('rise'));
  const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { threshold: .1 });
  $$('.rise').forEach((el) => ro.observe(el));

  /* count up */
  const co = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting || reduced) return; co.unobserve(e.target);
    const end = +e.target.dataset.count, t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 1100); e.target.textContent = Math.round(end * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('[data-count]').forEach((el) => co.observe(el));

  /* copy email */
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast('Copied ' + EMAIL); }
    catch { location.href = 'mailto:' + EMAIL; }
  };
  $$('[data-copy]').forEach((b) => b.addEventListener('click', copyEmail));

  /* scroll progress */
  const prog = $('.progress');
  const onScroll = () => { const h = document.documentElement.scrollHeight - innerHeight; prog.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* rotating word */
  const rot = $('[data-rotate]');
  if (rot && !reduced) {
    const words = JSON.parse(rot.dataset.rotate); let wi = 0;
    setInterval(() => {
      rot.classList.add('out');
      setTimeout(() => {
        wi = (wi + 1) % words.length; rot.textContent = words[wi];
        rot.classList.remove('out'); rot.classList.add('pre');
        void rot.offsetWidth; rot.classList.remove('pre');
      }, 420);
    }, 2400);
  }

  /* 3D tilt on product screenshots */
  if (!reduced && matchMedia('(hover: hover)').matches) {
    $$('.frame').forEach((f) => {
      f.addEventListener('pointermove', (e) => {
        const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        f.classList.add('tilting');
        f.style.transform = `perspective(1000px) rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg) translateY(-4px)`;
        f.style.setProperty('--gx', x * 100 + '%'); f.style.setProperty('--gy', y * 100 + '%');
      });
      f.addEventListener('pointerleave', () => { f.classList.remove('tilting'); f.style.transform = ''; });
    });

    /* magnetic buttons */
    $$('.btn').forEach((b) => {
      b.classList.add('magnetic');
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* lightbox */
  const lb = $('.lightbox');
  $$('[data-full]').forEach((b) => b.addEventListener('click', () => {
    const img = $('img', lb); img.src = b.dataset.full; img.alt = $('img', b).alt; lb.showModal();
  }));
  $('.lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });

  /* ---------- agent demo ---------- */
  const TASKS = [
    {
      ask: 'Follow up with leads that went quiet',
      tools: [
        ['search_leads', '{ last_touch: "> 7d", stage: "qualified" }', '14 found'],
        ['read_timeline', '{ lead_ids: 14 }', 'context loaded'],
        ['draft_email', '{ tone: "warm", personalise: true }', '14 drafts'],
        ['schedule_tasks', '{ owner: "assigned_rep", due: "tomorrow 10:00" }', 'done'],
      ],
      answer: 'Found 14 qualified leads with no touch in 7+ days. I drafted a personal follow-up for each, based on their last conversation, and queued them for your review.',
      bullets: ['3 mentioned budget timing, so I referenced Q1 in their drafts', '2 asked for a demo, so I added booking links', 'Created call tasks for the reps who own them'],
    },
    {
      ask: 'Which deals are at risk this month?',
      tools: [
        ['query_deals', '{ close_date: "this_month", stage: "!won" }', '23 deals'],
        ['score_risk', '{ signals: ["no_reply", "slipped_date", "champion_left"] }', 'scored'],
        ['summarise', '{ top: 3 }', 'ready'],
      ],
      answer: '5 of 23 deals closing this month look at risk. Together they\'re about 38% of the month\'s pipeline.',
      bullets: ['Two have slipped their close date twice', 'One champion changed jobs last week (found in an email bounce)', 'Suggested next step for each is pinned on the deal'],
    },
    {
      ask: 'Chase overdue rent for Marina Heights',
      tools: [
        ['list_invoices', '{ building: "Marina Heights", status: "overdue" }', '9 invoices'],
        ['check_payments', '{ rails: ["direct_debit", "card", "bank"] }', '2 just cleared'],
        ['send_reminders', '{ channel: ["whatsapp", "email"], lang: "auto" }', '7 sent'],
      ],
      answer: '9 invoices were overdue. 2 had already cleared through Direct Debit, so I marked them paid and reconciled them. The other 7 tenants got a reminder on WhatsApp and email with a payment link.',
      bullets: ['VAT recalculated on 1 partial payment', 'Flagged 1 tenant with 3 missed months for the property manager'],
    },
  ];

  const log = $('[data-log]');
  const promptBtns = $$('[data-task]');
  let runId = 0, current = 0, started = false;

  const el = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; log.appendChild(d); return d; };
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  async function typeInto(node, text, id) {
    const caret = document.createElement('span'); caret.className = 'caret';
    const span = document.createElement('span'); node.append(span, caret);
    if (reduced) { span.textContent = text; caret.remove(); return; }
    for (let i = 0; i < text.length; i++) {
      if (id !== runId) return;
      span.textContent += text[i];
      await sleep(text[i] === ' ' ? 10 : 14);
    }
    caret.remove();
  }

  async function run(i) {
    const id = ++runId; current = i;
    promptBtns.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.task === i)));
    log.innerHTML = '';
    const t = TASKS[i];
    el('user', esc(t.ask));
    await sleep(500);
    for (const [fn, args, res] of t.tools) {
      if (id !== runId) return;
      const row = el('tool running', `<span>→</span><span><span class="fn">${fn}</span><span class="args">(${esc(args)})</span></span><span class="ok">running…</span>`);
      await sleep(550 + Math.random() * 350);
      if (id !== runId) return;
      row.classList.remove('running');
      $('.ok', row).textContent = '✓ ' + res;
    }
    await sleep(300);
    if (id !== runId) return;
    const a = el('bot', '');
    await typeInto(a, t.answer, id);
    if (id !== runId) return;
    const ul = document.createElement('ul');
    t.bullets.forEach((b) => { const li = document.createElement('li'); li.textContent = b; ul.appendChild(li); });
    a.appendChild(ul);
    el('done', `completed in ${(1.8 + Math.random() * 1.4).toFixed(1)}s · ${t.tools.length} tool calls`);
  }

  promptBtns.forEach((b) => b.addEventListener('click', () => run(+b.dataset.task)));
  $('[data-replay]').addEventListener('click', () => run(current));
  new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting && !started) { started = true; o.disconnect(); run(0); }
  }, { threshold: .35 }).observe($('[data-agent]'));

  /* confetti */
  const confetti = () => {
    if (reduced) return;
    const colors = ['#c8ff4d', '#7c5cff', '#ededef', '#4ade80'];
    for (let i = 0; i < 90; i++) {
      const s = document.createElement('span'); s.className = 'spark';
      s.style.left = innerWidth / 2 + 'px'; s.style.top = innerHeight / 2 + 'px';
      s.style.background = colors[i % colors.length];
      const ang = Math.random() * Math.PI * 2, d = 160 + Math.random() * 380;
      s.style.setProperty('--dx', Math.cos(ang) * d + 'px');
      s.style.setProperty('--dy', Math.sin(ang) * d + 120 + 'px');
      s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      document.body.appendChild(s); setTimeout(() => s.remove(), 1500);
    }
  };

  /* ---------- command palette ---------- */
  const go = (id) => () => $(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const open = (u) => () => window.open(u, '_blank', 'noopener');
  const commands = [
    { label: 'About', hint: 'go', keys: 'about bio', run: go('#about') },
    { label: 'Run the agent demo', hint: 'go', keys: 'demo agent ai build', run: () => { go('#demo')(); run(current); } },
    { label: 'Products I lead', hint: 'go', keys: 'products berto happytenant screenshots', run: go('#work') },
    { label: 'Experience', hint: 'go', keys: 'experience resume cv career', run: go('#experience') },
    { label: 'Projects', hint: 'go', keys: 'projects github work', run: go('#projects') },
    { label: 'Contact', hint: 'go', keys: 'contact', run: go('#contact') },
    { label: 'Copy email address', hint: 'action', keys: 'email copy', run: copyEmail },
    { label: 'Open LinkedIn', hint: 'link', keys: 'linkedin', run: open('https://www.linkedin.com/in/zunair-dev/') },
    { label: 'Open GitHub', hint: 'link', keys: 'github code', run: open('https://github.com/zunair-dev') },
    { label: 'Hire Zunair', hint: '✦', keys: 'hire job offer recruit', run: () => { confetti(); toast('Great choice. Opening email…'); setTimeout(() => (location.href = 'mailto:' + EMAIL + '?subject=Let%27s%20build%20something'), 1100); } },
  ];
  const pal = $('.palette'), input = $('input', pal), list = $('.palette-list', pal);
  let shown = [], sel = 0, last = null;
  const render = () => {
    const q = input.value.trim().toLowerCase();
    shown = commands.filter((c) => !q || (c.label + ' ' + c.keys).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    list.innerHTML = shown.length
      ? shown.map((c, i) => `<li role="option" data-i="${i}" aria-selected="${i === sel}"><span>${c.label}</span><small>${c.hint}</small></li>`).join('')
      : '<li class="empty">No match. Try “email” or “hire”.</li>';
  };
  const openPal = () => { last = document.activeElement; pal.hidden = false; input.value = ''; sel = 0; render(); requestAnimationFrame(() => input.focus()); };
  const closePal = () => { pal.hidden = true; last && last.focus && last.focus(); };
  const runSel = (i = sel) => { const c = shown[i]; if (c) { closePal(); c.run(); } };
  $$('[data-open-palette]').forEach((b) => b.addEventListener('click', openPal));
  input.addEventListener('input', () => { sel = 0; render(); });
  list.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) runSel(+li.dataset.i); });
  pal.addEventListener('click', (e) => { if (e.target === pal) closePal(); });
  addEventListener('keydown', (e) => {
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement !== input;
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && pal.hidden && !typing)) { e.preventDefault(); pal.hidden ? openPal() : closePal(); return; }
    if (pal.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); closePal(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
  });

  console.log('%c👋 Reading the source? %cWe should talk → ' + EMAIL, 'font:600 14px system-ui;color:#c8ff4d', 'font:14px system-ui');
})();
