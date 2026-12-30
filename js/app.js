(function () {
  const DEFAULT_DATA = JSON.parse(JSON.stringify(window.PORTFOLIO_DATA));
  const STORAGE_KEY = 'saidul_clean_multipage_override_v1';
  let DATA = DEFAULT_DATA;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) DATA = JSON.parse(saved);
  } catch (e) {}

  const PAGE = document.body.dataset.page || 'home';
  const NAV = [
    { key: 'home', label: 'Home', href: 'index.html' },
    { key: 'work', label: 'Work', href: 'work.html' },
    { key: 'services', label: 'Services', href: 'services.html' },
    { key: 'about', label: 'About', href: 'about.html' },
    { key: 'contact', label: 'Contact', href: 'contact.html' }
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Theme init
  try {
    if (localStorage.getItem('saidul_theme') === 'light') document.documentElement.classList.add('light');
  } catch (e) {}

  // Shared Header + Footer + Drawer + Editor Shell
  function renderChrome() {
    const p = DATA.profile;
    document.getElementById('siteHeader').innerHTML = `
      <div class="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <a href="index.html" class="font-extrabold tracking-tight text-lg whitespace-nowrap flex items-center gap-2">
          <span class="w-8 h-8 rounded-xl accent-bg flex items-center justify-center font-mono-code text-xs font-bold">&lt;/&gt;</span>
          <span>${esc(p.shortName || p.name)}</span>
        </a>
        <nav class="hidden md:flex items-center gap-6 text-sm font-medium text-muted">
          ${NAV.map(n => `<a href="${n.href}" class="nav-link hover:text-emerald-400 transition ${n.key === PAGE ? 'active font-semibold' : ''}">${n.label}</a>`).join('')}
        </nav>
        <div class="flex items-center gap-2">

          <button id="themeToggleBtn" type="button" aria-label="Toggle theme" class="w-9 h-9 rounded-full surface flex items-center justify-center hover:border-emerald-500/50 transition">
            <i id="themeIcon" data-lucide="${document.documentElement.classList.contains('light') ? 'moon' : 'sun'}" class="w-4 h-4"></i>
          </button>
          <button id="mobileMenuBtn" type="button" aria-label="Open menu" class="md:hidden w-9 h-9 rounded-full surface flex items-center justify-center">
            <i data-lucide="menu" class="w-5 h-5"></i>
          </button>
        </div>
      </div>
    `;

    document.getElementById('siteFooter').innerHTML = `
      <div class="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted">
        <p>&copy; ${new Date().getFullYear()} ${esc(p.name)}</p>
        <div class="flex items-center gap-4">
          <span class="font-mono-code">${esc(DATA.contact.footerNote || '')}</span>
          <button id="openEditorBtn" type="button" class="hover:text-emerald-400 transition underline underline-offset-4">Edit Data</button>
        </div>
      </div>
    `;

    // Inject Mobile Drawer once
    if (!document.getElementById('mobileDrawer')) {
      const d = document.createElement('div');
      d.id = 'mobileDrawer';
      d.setAttribute('aria-hidden', 'true');
      d.className = 'hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm opacity-0 transition-opacity duration-200 flex justify-end';
      d.innerHTML = `
        <div id="mobileDrawerPanel" class="w-[78%] max-w-xs h-full surface flex flex-col justify-between p-6 translate-x-full transition-transform duration-200 shadow-2xl">
          <div>
            <div class="flex items-center justify-between mb-6 pb-4 border-b border-theme">
              <span class="font-extrabold text-base">Menu</span>
              <button id="closeMobileDrawer" type="button" aria-label="Close menu" class="w-8 h-8 rounded-full surface-2 flex items-center justify-center">
                <i data-lucide="x" class="w-4 h-4"></i>
              </button>
            </div>
            <nav class="flex flex-col gap-1.5 text-base font-semibold">
              ${NAV.map(n => `<a href="${n.href}" class="px-3 py-2.5 rounded-xl ${n.key === PAGE ? 'accent-bg' : 'hover:bg-emerald-500/10'}">${n.label}</a>`).join('')}
            </nav>
          </div>
          <div class="pt-4 border-t border-theme space-y-2">
            <button id="openEditorDrawerBtn" type="button" class="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm flex items-center justify-center gap-2">
              <i data-lucide="sliders-horizontal" class="w-4 h-4"></i> Edit Portfolio Data
            </button>
            <p class="text-[11px] text-center text-muted">Swipe right to close</p>
          </div>
        </div>
      `;
      document.body.appendChild(d);
    }

    // Inject Editor Modal once
    if (!document.getElementById('editorModal')) {
      const m = document.createElement('div');
      m.id = 'editorModal';
      m.className = 'hidden fixed inset-0 z-50 bg-black/75 backdrop-blur-sm items-center justify-center p-3 sm:p-5';
      m.innerHTML = `
        <div class="surface rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
          <div class="px-5 py-4 border-b border-theme flex items-center justify-between gap-3">
            <div>
              <h3 class="font-bold text-base flex items-center gap-2"><i data-lucide="file-code-2" class="w-4 h-4 accent-text"></i> Edit Portfolio (Git-Ready)</h3>
              <p class="text-[11px] text-muted">Edit here, preview live, then download <code class="font-mono-code">portfolio-data.js</code> and upload to GitHub.</p>
            </div>
            <button id="closeEditorBtn" type="button" class="w-8 h-8 rounded-full surface-2 flex items-center justify-center"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>
          <div class="p-5 overflow-y-auto space-y-4 flex-1">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block text-xs font-semibold text-muted">Name
                <input id="edName" type="text" class="mt-1 w-full px-3 py-2 rounded-xl surface-2 text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-emerald-500/50" />
              </label>
              <label class="block text-xs font-semibold text-muted">Badge
                <input id="edBadge" type="text" class="mt-1 w-full px-3 py-2 rounded-xl surface-2 text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-emerald-500/50" />
              </label>
            </div>
            <label class="block text-xs font-semibold text-muted">Hero Title
              <input id="edTitle" type="text" class="mt-1 w-full px-3 py-2 rounded-xl surface-2 text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-emerald-500/50" />
            </label>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label class="block text-xs font-semibold text-muted">Email
                <input id="edEmail" type="email" class="mt-1 w-full px-3 py-2 rounded-xl surface-2 text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-emerald-500/50" />
              </label>
              <label class="block text-xs font-semibold text-muted">GitHub URL
                <input id="edGithub" type="url" class="mt-1 w-full px-3 py-2 rounded-xl surface-2 text-sm text-[var(--text)] outline-none focus:ring-2 focus:ring-emerald-500/50" />
              </label>
            </div>
            <label class="block text-xs font-semibold text-muted">Projects Array (JSON — add your GitHub links here later)
              <textarea id="edProjects" rows="7" class="mt-1 w-full px-3 py-2 rounded-xl surface-2 font-mono-code text-[11px] text-[var(--text)] outline-none focus:ring-2 focus:ring-emerald-500/50"></textarea>
            </label>
            <p id="edStatus" class="text-xs font-semibold h-4"></p>
          </div>
          <div class="px-5 py-3.5 border-t border-theme flex flex-wrap items-center justify-between gap-2">
            <button id="resetEditorBtn" type="button" class="px-3.5 py-2 rounded-xl surface-2 text-xs font-semibold">Reset</button>
            <div class="flex flex-wrap gap-2">
              <button id="applyEditorBtn" type="button" class="px-4 py-2 rounded-xl surface-2 border border-emerald-500/40 text-xs font-bold accent-text">Apply Preview</button>
              <button id="downloadDataJsBtn" type="button" class="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5">
                <i data-lucide="download" class="w-3.5 h-3.5"></i> Download portfolio-data.js
              </button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(m);
    }
  }

  let activeCat = 'All';
  function renderPage() {
    const p = DATA.profile;
    if (PAGE === 'home') {
      document.getElementById('heroBadge').textContent = p.badge;
      document.getElementById('heroTitle').textContent = p.heroTitle;
      document.getElementById('heroSubtitle').textContent = p.heroSubtitle;
      document.getElementById('highlightsGrid').innerHTML = (p.highlights || []).map(h => `
        <div class="surface rounded-2xl p-4 sm:p-5">
          <div class="text-2xl sm:text-3xl font-extrabold accent-text">${esc(h.value)}</div>
          <div class="text-xs text-muted mt-1 font-medium">${esc(h.label)}</div>
        </div>
      `).join('');
    }
    if (PAGE === 'work') {
      const projects = DATA.projects || [];
      const filtersEl = document.getElementById('workFilters');
      const container = document.getElementById('workContainer');
      if (!projects.length) {
        filtersEl.innerHTML = '';
        container.innerHTML = `
          <div class="surface rounded-3xl p-8 sm:p-14 text-center max-w-2xl mx-auto">
            <div class="w-14 h-14 rounded-2xl accent-bg mx-auto flex items-center justify-center mb-4">
              <i data-lucide="github" class="w-7 h-7"></i>
            </div>
            <h2 class="text-xl sm:text-2xl font-extrabold mb-2">Projects Coming Soon</h2>
            <p class="text-sm text-muted leading-relaxed mb-6">
              I'm preparing my repositories and live demos to upload on GitHub. Once ready, each project will appear here automatically.
            </p>
            <button id="emptyAddBtn" type="button" class="px-5 py-2.5 rounded-xl surface-2 border border-emerald-500/40 text-xs font-bold accent-text hover:opacity-90 inline-flex items-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i> Add Project Links Later (Editor)
            </button>
          </div>
        `;
        const btn = document.getElementById('emptyAddBtn');
        if (btn) btn.addEventListener('click', openEditor);
      } else {
        const cats = ['All', ...new Set(projects.map(x => x.category || 'Other'))];
        filtersEl.innerHTML = cats.map(c => `
          <button type="button" data-cat="${esc(c)}" class="wf-btn px-3.5 py-1.5 rounded-full text-xs font-semibold ${c === activeCat ? 'bg-emerald-500 text-slate-950' : 'surface text-muted'}">${esc(c)}</button>
        `).join('');
        filtersEl.querySelectorAll('.wf-btn').forEach(b => b.addEventListener('click', () => { activeCat = b.dataset.cat; renderPage(); }));
        const shown = projects.filter(x => activeCat === 'All' || (x.category || 'Other') === activeCat);
        container.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-2 gap-5">` + shown.map(pr => `
          <article class="surface rounded-3xl p-6 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <span class="font-mono-code text-[11px] uppercase tracking-wider accent-text">${esc(pr.category || 'Project')}</span>
                <span class="font-mono-code text-[11px] text-muted">${esc(pr.year || '')}</span>
              </div>
              <h3 class="text-xl font-extrabold mb-2">${esc(pr.title)}</h3>
              <p class="text-sm text-muted leading-relaxed mb-4">${esc(pr.summary)}</p>
              <div class="flex flex-wrap gap-1.5 mb-5">
                ${(pr.stack || []).map(st => `<span class="px-2 py-0.5 rounded-md surface-2 font-mono-code text-[10px] text-muted">${esc(st)}</span>`).join('')}
              </div>
            </div>
            <div class="flex flex-wrap items-center gap-2.5 pt-4 border-t border-theme">
              ${pr.liveUrl ? `<a href="${esc(pr.liveUrl)}" target="_blank" rel="noopener" class="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition">Visit Live Site <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i></a>` : ''}
              ${pr.githubUrl ? `<a href="${esc(pr.githubUrl)}" target="_blank" rel="noopener" class="px-4 py-2 rounded-xl surface-2 hover:border-emerald-500/40 text-xs font-semibold inline-flex items-center gap-1.5 transition"><i data-lucide="github" class="w-3.5 h-3.5"></i> Repository</a>` : ''}
            </div>
          </article>
        `).join('') + `</div>`;
      }
    }
    if (PAGE === 'services') {
      document.getElementById('servicesGrid').innerHTML = (DATA.services || []).map(sv => `
        <div class="surface rounded-3xl p-6">
          <div class="w-11 h-11 rounded-2xl accent-bg flex items-center justify-center mb-4">
            <i data-lucide="${esc(sv.icon || 'code-2')}" class="w-5 h-5"></i>
          </div>
          <h2 class="font-bold text-lg mb-2">${esc(sv.title)}</h2>
          <p class="text-sm text-muted leading-relaxed">${esc(sv.desc)}</p>
        </div>
      `).join('');
    }
    if (PAGE === 'about') {
      document.getElementById('aboutName').textContent = p.name;
      document.getElementById('aboutTitle').textContent = p.aboutTitle;
      document.getElementById('aboutBody').innerHTML = (p.aboutParagraphs || []).map(t => `<p>${esc(t)}</p>`).join('');
      document.getElementById('skillsGrid').innerHTML = (DATA.skills || []).map(sk => `
        <div class="px-3.5 py-2 rounded-xl surface-2 text-xs font-semibold flex items-center gap-2">
          <span>${esc(sk.name)}</span>
          <span class="font-mono-code text-[10px] accent-text">${esc(sk.tag)}</span>
        </div>
      `).join('');
    }
    if (PAGE === 'contact') {
      const c = DATA.contact;
      document.getElementById('contactHeading').textContent = c.heading;
      document.getElementById('contactSub').textContent = c.subheading;
      const btns = [];
      if (c.whatsappNumber) {
        const wa = c.whatsappNumber.replace(/[^0-9]/g, '');
        btns.push(`<a href="https://wa.me/${wa}?text=${encodeURIComponent(c.whatsappMessage || 'Hi!')}" target="_blank" rel="noopener" class="px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-sm inline-flex items-center gap-2"><i data-lucide="message-circle" class="w-4 h-4"></i> WhatsApp</a>`);
      }
      if (c.email) {
        btns.push(`<a href="mailto:${esc(c.email)}" class="px-6 py-3 rounded-xl ${c.whatsappNumber ? 'surface' : 'bg-emerald-500 text-slate-950'} font-bold text-sm inline-flex items-center gap-2"><i data-lucide="mail" class="w-4 h-4"></i> ${esc(c.email)}</a>`);
      }
      if (c.github) {
        btns.push(`<a href="${esc(c.github)}" target="_blank" rel="noopener" class="px-6 py-3 rounded-xl surface font-semibold text-sm inline-flex items-center gap-2"><i data-lucide="github" class="w-4 h-4"></i> GitHub</a>`);
      }
      document.getElementById('contactActions').innerHTML = btns.join('');
    }
    if (window.lucide) lucide.createIcons();
  }

  // Editor Logic
  function openEditor() {
    closeDrawer(true);
    const m = document.getElementById('editorModal');
    document.getElementById('edName').value = DATA.profile.name || '';
    document.getElementById('edBadge').value = DATA.profile.badge || '';
    document.getElementById('edTitle').value = DATA.profile.heroTitle || '';
    document.getElementById('edEmail').value = DATA.contact.email || '';
    document.getElementById('edGithub').value = DATA.contact.github || '';
    document.getElementById('edProjects').value = JSON.stringify(DATA.projects || [], null, 2);
    document.getElementById('edStatus').textContent = '';
    m.classList.remove('hidden'); m.classList.add('flex');
    if (window.lucide) lucide.createIcons();
  }
  function closeEditor() {
    const m = document.getElementById('editorModal');
    m.classList.add('hidden'); m.classList.remove('flex');
  }
  function collectEditor() {
    const next = JSON.parse(JSON.stringify(DATA));
    next.profile.name = document.getElementById('edName').value.trim() || next.profile.name;
    next.profile.badge = document.getElementById('edBadge').value.trim();
    next.profile.heroTitle = document.getElementById('edTitle').value.trim() || next.profile.heroTitle;
    next.contact.email = document.getElementById('edEmail').value.trim();
    next.contact.github = document.getElementById('edGithub').value.trim();
    const pr = JSON.parse(document.getElementById('edProjects').value);
    if (!Array.isArray(pr)) throw new Error('Projects must be a JSON array [...]');
    next.projects = pr;
    return next;
  }

  // Strict Right-Side Drawer
  let savedY = 0, pushedDrawer = false, skipPop = false;
  function lock() { savedY = window.scrollY || 0; document.documentElement.classList.add('drawer-locked'); document.body.classList.add('drawer-locked'); }
  function unlock() { document.documentElement.classList.remove('drawer-locked'); document.body.classList.remove('drawer-locked'); window.scrollTo({ top: savedY, behavior: 'auto' }); }
  function openDrawer() {
    const d = document.getElementById('mobileDrawer'), panel = document.getElementById('mobileDrawerPanel');
    d.classList.remove('hidden'); d.setAttribute('aria-hidden', 'false');
    panel.style.transform = ''; panel.style.transition = ''; d.style.opacity = ''; lock();
    if (!pushedDrawer) { try { history.pushState({ drawer: true }, '', location.href); pushedDrawer = true; } catch (e) {} }
    requestAnimationFrame(() => { d.classList.remove('opacity-0'); panel.classList.remove('translate-x-full'); });
  }
  function closeDrawer(noPop) {
    const d = document.getElementById('mobileDrawer'), panel = document.getElementById('mobileDrawerPanel');
    if (!d || d.classList.contains('hidden')) return;
    const pop = !noPop && pushedDrawer; pushedDrawer = false;
    panel.style.transform = ''; panel.style.transition = ''; d.style.opacity = '';
    d.classList.add('opacity-0'); panel.classList.add('translate-x-full');
    d.setAttribute('aria-hidden', 'true'); unlock();
    setTimeout(() => { if (d.getAttribute('aria-hidden') === 'true') d.classList.add('hidden'); }, 210);
    if (pop) { skipPop = true; try { history.back(); } catch (e) { skipPop = false; } }
  }

  renderChrome();
  renderPage();

  // Wire events
  document.getElementById('themeToggleBtn').addEventListener('click', () => {
    document.documentElement.classList.toggle('light');
    try { localStorage.setItem('saidul_theme', document.documentElement.classList.contains('light') ? 'light' : 'dark'); } catch (e) {}
    document.getElementById('themeIcon').setAttribute('data-lucide', document.documentElement.classList.contains('light') ? 'moon' : 'sun');
    if (window.lucide) lucide.createIcons();
  });
  document.getElementById('openEditorBtn').addEventListener('click', openEditor);
  const oedb = document.getElementById('openEditorDrawerBtn'); if (oedb) oedb.addEventListener('click', openEditor);
  document.getElementById('closeEditorBtn').addEventListener('click', closeEditor);
  document.getElementById('editorModal').addEventListener('click', e => { if (e.target.id === 'editorModal') closeEditor(); });

  document.getElementById('applyEditorBtn').addEventListener('click', () => {
    const st = document.getElementById('edStatus');
    try {
      DATA = collectEditor();
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(DATA)); } catch (e) {}
      renderChrome(); renderPage();
      st.className = 'text-xs font-semibold accent-text h-4'; st.textContent = 'Applied live preview!';
    } catch (e) { st.className = 'text-xs font-semibold text-rose-400 h-4'; st.textContent = e.message; }
  });
  document.getElementById('resetEditorBtn').addEventListener('click', () => {
    DATA = JSON.parse(JSON.stringify(DEFAULT_DATA));
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    renderChrome(); renderPage(); openEditor();
  });
  document.getElementById('downloadDataJsBtn').addEventListener('click', () => {
    const st = document.getElementById('edStatus');
    try {
      DATA = collectEditor();
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(DATA)); } catch (e) {}
      renderChrome(); renderPage();
      const code = `// Updated via Live Editor — upload to js/portfolio-data.js on GitHub\n\nwindow.PORTFOLIO_DATA = ${JSON.stringify(DATA, null, 2)};\n`;
      const blob = new Blob([code], { type: 'application/javascript;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = 'portfolio-data.js';
      document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      st.className = 'text-xs font-semibold accent-text h-4'; st.textContent = 'Downloaded portfolio-data.js!';
    } catch (e) { st.className = 'text-xs font-semibold text-rose-400 h-4'; st.textContent = e.message; }
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', openDrawer);
  document.getElementById('closeMobileDrawer').addEventListener('click', () => closeDrawer(false));
  const dr = document.getElementById('mobileDrawer'), panel = document.getElementById('mobileDrawerPanel');
  dr.addEventListener('click', e => { if (e.target === dr) closeDrawer(false); });
  dr.addEventListener('touchmove', e => { if (!panel.querySelector('nav').contains(e.target)) e.preventDefault(); }, { passive: false });
  let tx = 0, ty = 0, tt = 0, sw = false, lx = 0;
  panel.addEventListener('touchstart', e => { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; tt = Date.now(); lx = 0; sw = false; } }, { passive: true });
  panel.addEventListener('touchmove', e => {
    if (e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - tx, dy = e.touches[0].clientY - ty;
    if (!sw) { if (dx > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) { sw = true; panel.style.transition = 'none'; } else return; }
    lx = Math.max(0, dx); panel.style.transform = `translateX(${lx}px)`; dr.style.opacity = String(Math.max(0.15, 1 - lx / 260)); e.preventDefault();
  }, { passive: false });
  panel.addEventListener('touchend', () => {
    if (!sw) return; sw = false; panel.style.transition = ''; dr.style.opacity = '';
    if (lx > 70 || (lx > 38 && Date.now() - tt < 260)) closeDrawer(false); else panel.style.transform = '';
  }, { passive: true });
  window.addEventListener('popstate', () => {
    if (skipPop) { skipPop = false; return; }
    if (!dr.classList.contains('hidden')) { pushedDrawer = false; closeDrawer(true); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeDrawer(false); closeEditor(); }
  });
})();
