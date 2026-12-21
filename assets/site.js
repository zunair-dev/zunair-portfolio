(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = matchMedia('(hover: hover)').matches;
  const sleep = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const EMAIL = 'zunair.dev@gmail.com';

  /* ---------- toast ---------- */
  const toastEl = $('.toast'); let tt;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2200); };

  /* ---------- clock + year ---------- */
  const clock = $('[data-clock]');
  const tick = () => { clock.textContent = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit' }).format(new Date()); };
  tick(); setInterval(tick, 15000);
  $('[data-year]').textContent = new Date().getFullYear();

  /* ---------- theme ---------- */
  const isDark = () => doc.dataset.theme ? doc.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  const toggleTheme = () => {
    const next = isDark() ? 'light' : 'dark';
    doc.dataset.theme = next; localStorage.setItem('theme', next);
    window.dispatchEvent(new CustomEvent('themechange'));
  };
  $('[data-theme-toggle]').addEventListener('click', toggleTheme);

  /* ---------- scroll: progress, nav hide, timeline draw ---------- */
  const prog = $('.progress'), nav = $('.nav'), tl = $('[data-timeline]');
  let lastY = scrollY;
  const onScroll = () => {
    const h = doc.scrollHeight - innerHeight;
    prog.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0);
    const y = scrollY;
    if (y < innerHeight * 0.5) document.querySelectorAll('.nav-links a.active').forEach((l) => l.classList.remove('active'));
    nav.classList.toggle('hide', y > lastY && y > 400 && document.querySelector('.palette').hidden);
    lastY = y;
    if (tl) {
      const r = tl.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      tl.style.setProperty('--draw', p.toFixed(3));
      $$('.t-item', tl).forEach((li) => li.classList.toggle('lit', li.getBoundingClientRect().top < innerHeight * 0.6));
    }
  };

  /* ---------- active nav link ---------- */
  const links = $$('.nav-links a');
  const navObs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) links.forEach((a) => a.classList.toggle('active', a.hash === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['about', 'work', 'demo', 'experience', 'contact'].forEach((id) => { const s = document.getElementById(id); if (s) navObs.observe(s); });

  /* ---------- reveal ---------- */
  const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => ro.observe(el));

  /* ---------- count up ---------- */
  const co = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    const end = +e.target.dataset.count;
    if (reduced) { e.target.textContent = end; return; }
    const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 1300); e.target.textContent = Math.round(end * (1 - (1 - p) ** 3)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.5 });
  $$('[data-count]').forEach((el) => co.observe(el));

  /* ---------- rotating word ---------- */
  const rot = $('[data-rotate]');
  if (rot && !reduced) {
    const words = JSON.parse(rot.dataset.rotate); let wi = 0;
    setInterval(() => {
      rot.classList.add('out');
      setTimeout(() => {
        wi = (wi + 1) % words.length; rot.textContent = words[wi];
        rot.classList.remove('out'); rot.classList.add('pre'); void rot.offsetWidth; rot.classList.remove('pre');
      }, 420);
    }, 2400);
  }

  /* ---------- statement: words light up on scroll ---------- */
  const st = $('[data-words]');
  let words = [];
  if (st) {
    st.innerHTML = st.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(' ');
    words = $$('.w', st);
  }
  const litWords = () => {
    if (!st) return;
    const r = st.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35)));
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  };

  let ticking = false;
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); litWords(); ticking = false; }); } }, { passive: true });
  onScroll(); litWords();

  /* ---------- swinging badge (spring physics) ---------- */
  const badge = $('[data-badge]');
  if (badge) {
    const stage = badge.parentElement;
    let angle = 0, vel = 0, dragging = false, startX = 0, startAngle = 0;
    const setA = () => stage.style.setProperty('--swing', angle.toFixed(2));
    const loop = () => {
      if (!dragging) { vel += -angle * 0.02; vel *= 0.965; angle += vel; }
      setA();
      requestAnimationFrame(loop);
    };
    badge.addEventListener('pointerdown', (e) => { dragging = true; startX = e.clientX; startAngle = angle; badge.setPointerCapture(e.pointerId); });
    badge.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const next = Math.max(-40, Math.min(40, startAngle + (e.clientX - startX) * 0.18));
      vel = next - angle; angle = next;
    });
    const end = () => { dragging = false; };
    badge.addEventListener('pointerup', end); badge.addEventListener('pointercancel', end);
    if (!reduced) {
      new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { vel = 2.2; o.disconnect(); } }, { threshold: 0.5 }).observe(badge);
      requestAnimationFrame(loop);
    }
  }

  /* ---------- 3D tilt on screenshots ---------- */
  if (canHover && !reduced) {
    $$('.tilt').forEach((el) => {
      const flip = el.closest('.flip');
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.classList.add('tilting');
        el.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg) translateZ(20px)`;
      });
      el.addEventListener('pointerleave', () => { el.classList.remove('tilting'); el.style.transform = ''; });
      el.dataset.flip = flip ? '1' : '0';
    });
    $$('.tile').forEach((t) => t.addEventListener('pointermove', (e) => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', e.clientX - r.left + 'px'); t.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
    $$('.btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3 - 2}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  /* ---------- terminal log feed ---------- */
  const term = $('[data-term]');
  if (term) {
    const LINES = [
      ['api', 'Started GET "/api/v1/leads" for 127.0.0.1'],
      ['api', 'Completed 200 OK in 18ms (ActiveRecord: 3.1ms)'],
      ['jobs', '[SolidQueue] Performed LeadScoringJob (41ms)'],
      ['web', '✓ Compiled /dashboard in 612ms'],
      ['jobs', '[SolidQueue] Performed FollowUpEmailJob (12ms)'],
      ['api', 'Started POST "/api/v1/payments/webhook"'],
      ['api', 'Completed 201 Created in 27ms'],
      ['err', 'ERROR Net::ReadTimeout in TelrSyncJob, retrying in 30s'],
      ['web', 'GET /leads 200 in 84ms'],
      ['jobs', '[SolidQueue] Performed TelrSyncJob (220ms)'],
    ];
    let li = 0;
    const push = () => {
      const [svc, msg] = LINES[li++ % LINES.length];
      const d = document.createElement('div');
      d.innerHTML = `<span class="t-svc s-${svc}">${svc === 'err' ? 'jobs' : svc}</span><span class="${svc === 'err' ? 's-err' : ''}">${msg}</span>`;
      term.appendChild(d);
      while (term.children.length > 9) term.firstChild.remove();
    };
    for (let i = 0; i < 6; i++) push();
    if (!reduced) {
      let timer = null;
      new IntersectionObserver((es) => {
        if (es[0].isIntersecting && !timer) timer = setInterval(push, 1100);
        else if (!es[0].isIntersecting && timer) { clearInterval(timer); timer = null; }
      }).observe(term);
    }
  }

  /* ---------- lightbox ---------- */
  const lb = $('.lightbox');
  $$('[data-full]').forEach((b) => b.addEventListener('click', () => { const img = $('img', lb); img.src = b.dataset.full; img.alt = $('img', b).alt; lb.showModal(); }));
  $('.lb-close').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });

  /* ---------- copy email ---------- */
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast('Copied ' + EMAIL); }
    catch { location.href = 'mailto:' + EMAIL; }
  };
  $$('[data-copy]').forEach((b) => b.addEventListener('click', copyEmail));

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
      answer: "5 of 23 deals closing this month look at risk. Together they're about 38% of the month's pipeline.",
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
  const log = $('[data-log]'), promptBtns = $$('[data-task]');
  let runId = 0, current = 0, started = false;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const el = (cls, html) => { const d = document.createElement('div'); d.className = 'msg ' + cls; d.innerHTML = html; log.appendChild(d); return d; };
  async function typeInto(node, text, id) {
    const span = document.createElement('span'), caret = document.createElement('span'); caret.className = 'caret'; node.append(span, caret);
    if (reduced) { span.textContent = text; caret.remove(); return; }
    for (const ch of text) { if (id !== runId) return; span.textContent += ch; await sleep(ch === ' ' ? 8 : 13); }
    caret.remove();
  }
  async function run(i) {
    const id = ++runId; current = i;
    promptBtns.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.task === i)));
    log.innerHTML = '';
    const t = TASKS[i];
    el('user', esc(t.ask)); await sleep(500);
    for (const [fn, args, res] of t.tools) {
      if (id !== runId) return;
      const row = el('tool running', `<span>→</span><span><span class="fn">${fn}</span><span class="args">(${esc(args)})</span></span><span class="ok">running…</span>`);
      await sleep(520 + Math.random() * 320);
      if (id !== runId) return;
      row.classList.remove('running'); $('.ok', row).textContent = '✓ ' + res;
    }
    await sleep(280); if (id !== runId) return;
    const a = el('bot', ''); await typeInto(a, t.answer, id); if (id !== runId) return;
    const ul = document.createElement('ul'); t.bullets.forEach((b) => { const li = document.createElement('li'); li.textContent = b; ul.appendChild(li); }); a.appendChild(ul);
    el('done', `completed in ${(1.8 + Math.random() * 1.4).toFixed(1)}s · ${t.tools.length} tool calls`);
  }
  promptBtns.forEach((b) => b.addEventListener('click', () => run(+b.dataset.task)));
  $('[data-replay]').addEventListener('click', () => run(current));
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting && !started) { started = true; o.disconnect(); run(0); } }, { threshold: 0.35 }).observe($('[data-agent]'));

  /* ---------- confetti ---------- */
  const confetti = () => {
    if (reduced) return;
    const colors = ['#5b4bff', '#9b5cff', '#ff6a3d', '#12b76a', '#f5a524'];
    for (let i = 0; i < 90; i++) {
      const s = document.createElement('span'); s.className = 'spark';
      s.style.left = innerWidth / 2 + 'px'; s.style.top = innerHeight / 2 + 'px'; s.style.background = colors[i % colors.length];
      const ang = Math.random() * Math.PI * 2, d = 160 + Math.random() * 380;
      s.style.setProperty('--dx', Math.cos(ang) * d + 'px'); s.style.setProperty('--dy', Math.sin(ang) * d + 120 + 'px'); s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
      document.body.appendChild(s); setTimeout(() => s.remove(), 1500);
    }
  };
  window.__confetti = confetti;

  /* ---------- command palette ---------- */
  const go = (id) => () => $(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  const open = (u) => () => window.open(u, '_blank', 'noopener');
  const commands = [
    { label: 'About', hint: 'go', keys: 'about bio badge', run: go('#about') },
    { label: 'Selected work', hint: 'go', keys: 'work projects berto happytenant', run: go('#work') },
    { label: 'Run the agent demo', hint: 'go', keys: 'demo agent ai', run: () => { go('#demo')(); run(current); } },
    { label: 'Experience', hint: 'go', keys: 'experience resume cv career', run: go('#experience') },
    { label: 'Toolbox', hint: 'go', keys: 'stack skills tools', run: go('#stack') },
    { label: 'Earlier client work', hint: 'go', keys: 'archive gallery old', run: go('#earlier') },
    { label: 'Contact', hint: 'go', keys: 'contact email', run: go('#contact') },
    { label: 'Copy email address', hint: 'action', keys: 'email copy', run: copyEmail },
    { label: 'Toggle dark / light', hint: 'action', keys: 'theme dark light mode', run: toggleTheme },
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
  const openPal = () => { last = document.activeElement; pal.hidden = false; input.value = ''; sel = 0; render(); if (canHover) requestAnimationFrame(() => input.focus()); };
  const closePal = () => { pal.hidden = true; last && last.focus && last.focus({ preventScroll: true }); };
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

  console.log('%c👋 Reading the source? %cWe should talk → ' + EMAIL, 'font:600 14px system-ui;color:#5b4bff', 'font:14px system-ui');
})();
