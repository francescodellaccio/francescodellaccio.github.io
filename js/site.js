(() => {
  const menuPages = new Set([...document.querySelectorAll('#navigation a[data-route]')]
    .map(a => a.dataset.route.split('/')[1]));
  function readAnchor() {
    const hash = location.hash.slice(1);
    const [, section, anchor = ''] = hash.split('/');
    if (hash.startsWith('/') && menuPages.has(section)) {
      const file = section === 'home' ? 'index.html' : section + '.html';
      const path = section === 'home' && location.protocol !== 'file:' ? './' : file;
      location.replace(path + (anchor ? '#' + anchor : ''));
      return null;
    }
    try { return decodeURIComponent(hash); } catch { return ''; }
  }
  let currentAnchor = readAnchor();
  if (currentAnchor === null) return;
  const englishTitle = document.title;
  let retainedLanguage = 'en';
  try { retainedLanguage = localStorage.getItem('fd-language') === 'it' ? 'it' : 'en'; } catch (_) {}
  let revealCurrent = () => {};
  function setupOriginalPage() {
(() => {
  let lang = retainedLanguage;
  const menu = document.getElementById('navigation');
  const toggle = document.getElementById('menu-toggle');
  const search = document.getElementById('pub-search');
  const year = document.getElementById('pub-year');
  const topic = document.getElementById('pub-topic');
  const normalize = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  function filterPapers() {
    if (!search) return;
    const query = normalize(search.value.trim());
    let count = 0;
    document.querySelectorAll('#paper-list .paper').forEach(p => {
      const visible = normalize(p.dataset.search).includes(query) && (year.value === 'all' || p.dataset.year === year.value) && (topic.value === 'all' || p.dataset.topic === topic.value);
      p.hidden = !visible;
      if (visible) count++;
    });
    document.getElementById('result-count').textContent = lang === 'it' ? `${count} ${count === 1 ? 'voce bibliografica' : 'voci bibliografiche'}` : `${count} ${count === 1 ? 'bibliography record' : 'bibliography records'}`;
    if (count === 99) document.getElementById('result-count').textContent += lang === 'it' ? ', incluse 9 versioni preliminari' : ', including 9 preprint versions';
    document.getElementById('no-results').hidden = count !== 0;
  }
  function setLanguage(value) {
    lang = value; retainedLanguage = value;
    document.documentElement.lang = lang;
    const archive = document.getElementById('cv-archive');
    if (archive && archive.dataset.currentLanguage !== lang) {
      const openIds = Array.from(archive.querySelectorAll('details[open][id]'), el => el.id);
      archive.innerHTML = lang === 'it' ? archive.dataset.archiveIt : archive.dataset.archiveEn;
      archive.lang = lang;
      archive.dataset.currentLanguage = lang;
      openIds.forEach(id => { const el = document.getElementById(id); if (el) el.open = true; });
    }
    document.querySelectorAll('[data-href-en][data-href-it]').forEach(el => {
      el.href = lang === 'it' ? el.dataset.hrefIt : el.dataset.hrefEn;
    });
    document.title = lang === 'it' ? document.body.dataset.titleIt : englishTitle;
    document.querySelectorAll('[data-en][data-it]').forEach(el => { el.textContent = el.dataset[lang]; });
    document.querySelectorAll('[data-placeholder-en]').forEach(el => { el.placeholder = lang === 'it' ? el.dataset.placeholderIt : el.dataset.placeholderEn; });
    document.querySelectorAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
    menu.setAttribute('aria-label', lang === 'it' ? 'Navigazione principale' : 'Main navigation');
    const portrait = document.querySelector('.portrait img');
    if (portrait) portrait.alt = lang === 'it' ? 'Ritratto di Francesco Dell’Accio' : 'Portrait of Francesco Dell’Accio';
    try { localStorage.setItem('fd-language', lang); } catch (_) {}
    filterPapers();
    document.getElementById('archive-search')?.dispatchEvent(new Event('input'));
  }
  document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.lang)));
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') !== 'true';
    toggle.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('open', open);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      menu.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.focus();
    }
  });
  if (search) {
    search.addEventListener('input', filterPapers);
    year.addEventListener('change', filterPapers);
    topic.addEventListener('change', filterPapers);
    document.getElementById('reset-filters').addEventListener('click', event => {
      search.value = ''; year.value = 'all'; topic.value = 'all'; filterPapers();
      // A reference jump also clears filters, but must not summon a phone keyboard.
      if (event.isTrusted) search.focus();
    });
  }
  document.getElementById('print-cv')?.addEventListener('click', () => window.print());
  setLanguage(lang);
})();
// Full CV archives: reveal anchored chapters and search nested records.
(() => {
  const root = document.getElementById('cv-archive');
  const search = document.getElementById('archive-search');
  const norm = s => s.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const reveal = revealCurrent = () => {
    let target;
    try { target = document.getElementById(currentAnchor); } catch (_) {}
    if (!target) return;
    for (let el = target; el; el = el.parentElement) if (el.tagName === 'DETAILS') el.open = true;
    if (target.classList.contains('paper')) {
      document.getElementById('reset-filters')?.click();
      const citation = target.querySelector('details');
      if (citation) citation.open = true;
      document.querySelectorAll('.reference-target').forEach(el => el.classList.remove('reference-target'));
      target.classList.add('reference-target');
      target.setAttribute('tabindex', '-1');
    }
    // Scroll only this document: scrollIntoView also moves ancestor frames in Google Sites.
    requestAnimationFrame(() => {
      const inset = parseFloat(getComputedStyle(target).scrollMarginTop) || 100;
      window.scrollTo({top: window.scrollY + target.getBoundingClientRect().top - inset, behavior: 'instant'});
      if (target.classList.contains('paper')) target.focus({preventScroll: true});
    });
  };
  if (currentAnchor) reveal();
  if (!root) return;
  const status = document.getElementById('archive-status');
  function filter() {
    const q = norm(search.value.trim());
    let count=0;
    root.querySelectorAll('.cv-chapter').forEach(chapter => {
      const matches = !q || norm(chapter.textContent).includes(q);
      chapter.hidden=!matches;if(matches)count++;
      if(q && matches) chapter.open=true;
      chapter.querySelectorAll('details').forEach(detail => {
        const matched=!q || norm(detail.textContent).includes(q);
        detail.hidden=!matched;
        if(q && matched)detail.open=true;
      });
      // Filter full records within lists, preserving parent records of matches.
      // Keep the surrounding explanations and complete records together.
    });
    const it=document.documentElement.lang==='it';
    status.textContent=q ? (it?`${count} ${count === 1 ? "capitolo trovato" : "capitoli trovati"}`:`${count} matching chapters`) : '';
  }
  search.addEventListener('input',filter);
  document.getElementById('expand-archive').addEventListener('click',()=>root.querySelectorAll('details:not([hidden])').forEach(d=>d.open=true));
  document.getElementById('close-archive').addEventListener('click',()=>root.querySelectorAll('details').forEach(d=>d.open=false));
})();

  }
  setupOriginalPage();
  function followAnchor() {
    currentAnchor = readAnchor();
    if (currentAnchor === null) return;
    document.getElementById('navigation').classList.remove('open');
    document.getElementById('menu-toggle').setAttribute('aria-expanded','false');
    if (currentAnchor) revealCurrent();
    else window.scrollTo(0,0);
  }
  window.addEventListener('hashchange', followAnchor);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-route]');
    if (link && link.hash && link.href === location.href) {
      event.preventDefault();
      followAnchor();
    }
  });
})();
