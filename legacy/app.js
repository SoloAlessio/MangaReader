/* =========================================================
   YOMI · 読み — App Logic
   ========================================================= */

// ---------- DATA ----------
const MANGA = [
  {
    id: 'vagabond', title: 'Vagabond', jp: 'バガボンド',
    author: 'Takehiko Inoue', year: 2008, status: 'In pausa',
    chapters: 327, rating: 9.2, genres: ['Seinen', 'Storico', 'Action', 'Filosofico'],
    art: 'vagabond', stamp: '朱',
    syn: "L'epica vita di Miyamoto Musashi, il leggendario spadaccino del Giappone feudale, raccontata con i pennelli di un maestro. Una meditazione sul cammino dell'uomo, sulla violenza e sulla pace, dipinta come fosse sumi-e.",
    progress: 0.78, currentChap: 142, lastRead: 'Ieri',
    inLibrary: true, mirror: 'mangaworld.mx'
  },
  {
    id: 'berserk', title: 'Berserk', jp: 'ベルセルク',
    author: 'Kentaro Miura', year: 1989, status: 'In corso',
    chapters: 376, rating: 9.5, genres: ['Seinen', 'Dark Fantasy', 'Horror'],
    art: 'berserk', stamp: '闇',
    syn: "Gatsu, il guerriero nero, attraversa un mondo di demoni e tradimenti alla ricerca del suo destino. Un'opera monumentale che ha definito il dark fantasy moderno, capace di mescolare brutalità e tenerezza.",
    progress: 0.92, currentChap: 367, lastRead: '2 giorni fa',
    inLibrary: true, mirror: 'mangaworld.mx'
  },
  {
    id: 'onepiece', title: 'One Piece', jp: 'ワンピース',
    author: 'Eiichiro Oda', year: 1997, status: 'In corso',
    chapters: 1110, rating: 9.1, genres: ['Shōnen', 'Avventura', 'Fantasy'],
    art: 'onepiece', stamp: '海',
    syn: "Monkey D. Rufy salpa per diventare il Re dei Pirati. Un'avventura senza fine attraverso mari, isole impossibili e ciurme indimenticabili. La saga più letta al mondo.",
    progress: 0.45, currentChap: 498, lastRead: 'Una settimana fa',
    inLibrary: true, mirror: 'mw-mirror.eu'
  },
  {
    id: 'monster', title: 'Monster', jp: 'モンスター',
    author: 'Naoki Urasawa', year: 1994, status: 'Completato',
    chapters: 162, rating: 9.0, genres: ['Seinen', 'Thriller', 'Mystery', 'Psicologico'],
    art: 'monster', stamp: '謎',
    syn: "Il dottor Tenma salva la vita di un bambino. Anni dopo, scopre di aver liberato un mostro. Un thriller psicologico da brividi che attraversa l'Europa post-Muro.",
    progress: 1.0, currentChap: 162, lastRead: 'Completato',
    inLibrary: true, mirror: 'mangaworld.mx'
  },
  {
    id: 'pluto', title: 'Pluto', jp: 'プルートウ',
    author: 'Naoki Urasawa', year: 2003, status: 'Completato',
    chapters: 65, rating: 8.9, genres: ['Seinen', 'Sci-Fi', 'Mystery'],
    art: 'pluto', stamp: '機',
    syn: "Una rilettura magistrale di Astro Boy. Il detective robot Gesicht indaga su una serie di omicidi che minacciano i sette robot più potenti del mondo.",
    progress: 0.0, currentChap: 0, lastRead: 'Mai',
    inLibrary: false, mirror: 'mangaworld.mx'
  },
  {
    id: '20th', title: '20th Century Boys', jp: '20世紀少年',
    author: 'Naoki Urasawa', year: 1999, status: 'Completato',
    chapters: 249, rating: 9.0, genres: ['Seinen', 'Mystery', 'Sci-Fi', 'Drammatico'],
    art: '20th', stamp: '友',
    syn: "Un gruppo di amici scopre che la profezia che hanno scritto da bambini si sta avverando. Un mistero che attraversa decenni e generazioni.",
    progress: 0.0, currentChap: 0, lastRead: 'Mai',
    inLibrary: false, mirror: 'mw.moe'
  },
  {
    id: 'chainsaw', title: 'Chainsaw Man', jp: 'チェンソーマン',
    author: 'Tatsuki Fujimoto', year: 2018, status: 'In corso',
    chapters: 168, rating: 8.8, genres: ['Shōnen', 'Action', 'Horror', 'Comedy'],
    art: 'chainsaw', stamp: '血',
    syn: "Denji, ragazzo povero, fonde la sua anima con quella del suo cane-demone Pochita per diventare Chainsaw Man. Caotico, sanguinoso, sorprendentemente tenero.",
    progress: 0.30, currentChap: 50, lastRead: '3 giorni fa',
    inLibrary: true, mirror: 'mangaworld.mx'
  },
  {
    id: 'jjk', title: 'Jujutsu Kaisen', jp: '呪術廻戦',
    author: 'Gege Akutami', year: 2018, status: 'Completato',
    chapters: 271, rating: 8.7, genres: ['Shōnen', 'Action', 'Soprannaturale'],
    art: 'jjk', stamp: '呪',
    syn: "Yuji Itadori ingerisce un dito di Sukuna, un'antica maledizione, e diventa il vaso del Re delle Maledizioni. Combattimenti coreografati con maestria.",
    progress: 0.0, currentChap: 0, lastRead: 'Mai',
    inLibrary: false, mirror: 'mangaworld.mx'
  },
  {
    id: 'kaiju', title: 'Kaiju No.8', jp: '怪獣8号',
    author: 'Naoya Matsumoto', year: 2020, status: 'In corso',
    chapters: 124, rating: 8.4, genres: ['Shōnen', 'Action', 'Sci-Fi'],
    art: 'kaiju', stamp: '怪',
    syn: "Kafka Hibino, addetto alle pulizie dei kaiju, si trasforma egli stesso in un kaiju. Ora deve infiltrarsi nelle Forze di Difesa per realizzare il suo sogno.",
    progress: 0.0, currentChap: 0, lastRead: 'Mai',
    inLibrary: false, mirror: 'mw-mirror.eu'
  },
  {
    id: 'bluelock', title: 'Blue Lock', jp: 'ブルーロック',
    author: 'Muneyuki Kaneshiro', year: 2018, status: 'In corso',
    chapters: 285, rating: 8.5, genres: ['Shōnen', 'Sport', 'Psicologico'],
    art: 'bluelock', stamp: '蹴',
    syn: "300 attaccanti chiusi in una struttura per produrre il miglior bomber del mondo. Una visione spietata e originale del calcio.",
    progress: 0.18, currentChap: 51, lastRead: 'Una settimana fa',
    inLibrary: true, mirror: 'mangaworld.mx'
  },
  {
    id: 'dandadan', title: 'Dandadan', jp: 'ダンダダン',
    author: 'Yukinobu Tatsu', year: 2021, status: 'In corso',
    chapters: 178, rating: 8.6, genres: ['Shōnen', 'Soprannaturale', 'Comedy', 'Action'],
    art: 'dandadan', stamp: '霊',
    syn: "Una appassionata di occulto e uno scettico di alieni discutono. Spoiler: hanno entrambi ragione. Frenetico, romantico, assurdo.",
    progress: 0.0, currentChap: 0, lastRead: 'Mai',
    inLibrary: false, mirror: 'mangaworld.mx'
  },
  {
    id: 'solo', title: 'Solo Leveling', jp: '俺だけレベルアップな件',
    author: 'Chugong', year: 2018, status: 'Completato',
    chapters: 201, rating: 8.8, genres: ['Manhwa', 'Action', 'Fantasy'],
    art: 'solo', stamp: '影',
    syn: "Sung Jinwoo, il cacciatore più debole del mondo, diventa l'unico in grado di salire di livello. Una scalata vertiginosa al potere assoluto.",
    progress: 0.62, currentChap: 124, lastRead: '4 giorni fa',
    inLibrary: true, mirror: 'mw.moe'
  },
  {
    id: 'kingdom', title: 'Kingdom', jp: 'キングダム',
    author: 'Yasuhisa Hara', year: 2006, status: 'In corso',
    chapters: 812, rating: 9.0, genres: ['Seinen', 'Storico', 'Action', 'Guerra'],
    art: 'kingdom', stamp: '王',
    syn: "La Cina degli Stati Combattenti. Lo schiavo Shin sogna di diventare il più grande generale della storia. Strategia militare e fratellanza epica.",
    progress: 0.0, currentChap: 0, lastRead: 'Mai',
    inLibrary: false, mirror: 'mangaworld.mx'
  },
  {
    id: 'frieren', title: 'Sōsō no Frieren', jp: '葬送のフリーレン',
    author: 'Kanehito Yamada', year: 2020, status: 'In corso',
    chapters: 138, rating: 9.1, genres: ['Shōnen', 'Fantasy', 'Slice of Life', 'Avventura'],
    art: 'frieren', stamp: '時',
    syn: "Frieren è un'elfa-maga. Ha sconfitto il Re Demone con i suoi compagni umani, ma loro sono già morti. Ora ricomincia il viaggio per capirli, finalmente.",
    progress: 0.85, currentChap: 117, lastRead: 'Oggi',
    inLibrary: true, mirror: 'mangaworld.mx'
  },
];

const PROXY_DOMAINS = ['mangaworld.mx', 'mw-mirror.eu', 'mw.moe', 'mangaworld.fans', 'mw-italia.net'];

// ---------- STATE ----------
const state = {
  currentView: 'home',
  currentManga: null,
  currentPage: 0,
  totalPages: 24,
  zoom: 1,
  focusMode: false,
  searchOpen: false,
  searchFocus: 0,
  searchQuery: '',
  history: ['home'],
  historyIdx: 0,
  adsBlocked: 12847,
};

// ---------- HELPERS ----------
const $  = (s, p=document) => p.querySelector(s);
const $$ = (s, p=document) => Array.from(p.querySelectorAll(s));

function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstChild;
}

function toast(msg, jp = '') {
  const t = $('#toast');
  t.innerHTML = `${jp ? `<span class="toast-jp">${jp}</span>` : ''}<span>${msg}</span>`;
  t.classList.add('show');
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove('show'), 2400);
}

// ---------- RENDER: COVER ----------
function coverHTML(m) {
  return `<div class="cover-art" data-art="${m.art}"></div>`;
}

// ---------- RENDER: HOME ----------
function renderHome() {
  // Continue reading
  const continuing = MANGA.filter(m => m.progress > 0 && m.progress < 1).sort((a,b) => b.progress - a.progress).slice(0, 4);
  $('#continueGrid').innerHTML = continuing.map((m, i) => `
    <div class="continue-card" data-manga="${m.id}" style="animation-delay: ${0.05 * i}s">
      <div class="cc-cover">${coverHTML(m)}</div>
      <div class="cc-info">
        <div>
          <div class="cc-meta">${m.lastRead}</div>
          <div class="cc-title">${m.title}</div>
          <div class="cc-chap">Cap. ${m.currentChap} di ${m.chapters} · ${m.author}</div>
        </div>
        <div>
          <div class="cc-progress">
            <div class="cc-bar"><span style="width:${Math.round(m.progress*100)}%"></span></div>
            <span class="cc-pct">${Math.round(m.progress*100)}%</span>
          </div>
          <div class="cc-resume">
            Continua <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  // Trending
  const trending = MANGA.slice(0, 5);
  $('#trendingGrid').innerHTML = trending.map((m, i) => `
    <div class="trend-card" data-manga="${m.id}" style="animation-delay: ${0.07 * i}s">
      <div class="trend-cover">
        <div class="trend-rank">${i + 1}</div>
        ${coverHTML(m)}
      </div>
      <div class="trend-info">
        <div class="trend-title">${m.title}</div>
        <div class="trend-meta">
          <span class="trend-rating">★ ${m.rating}</span>
          <span class="dot"></span>
          <span>${m.genres[0]}</span>
        </div>
      </div>
    </div>
  `).join('');

  // New releases
  const newOnes = [
    { m: MANGA.find(x=>x.id==='frieren'),  chap: 138, when: '2 ore fa', tag: 'Nuovo capitolo' },
    { m: MANGA.find(x=>x.id==='onepiece'), chap: 1110, when: '5 ore fa', tag: 'Nuovo capitolo' },
    { m: MANGA.find(x=>x.id==='dandadan'), chap: 178, when: '8 ore fa', tag: 'Nuovo capitolo' },
    { m: MANGA.find(x=>x.id==='kingdom'),  chap: 812, when: 'Ieri', tag: 'Nuovo capitolo' },
    { m: MANGA.find(x=>x.id==='kaiju'),    chap: 124, when: 'Ieri', tag: 'Nuovo capitolo' },
    { m: MANGA.find(x=>x.id==='bluelock'), chap: 285, when: '2 giorni fa', tag: 'Nuovo capitolo' },
  ];
  $('#newList').innerHTML = newOnes.map((n, i) => `
    <div class="new-item" data-manga="${n.m.id}" style="animation-delay: ${0.05 * i}s">
      <div class="new-cover">${coverHTML(n.m)}</div>
      <div class="new-info">
        <div class="new-tag">${n.tag}</div>
        <div class="new-title">${n.m.title}</div>
        <div class="new-chap">Cap. ${n.chap}</div>
      </div>
      <div class="new-time">${n.when}</div>
    </div>
  `).join('');
}

// ---------- RENDER: LIBRARY ----------
function renderLibrary() {
  const lib = MANGA.filter(m => m.inLibrary);
  $('#libCount').textContent = lib.length;
  $('#libraryGrid').innerHTML = lib.map((m, i) => `
    <div class="lib-card" data-manga="${m.id}" style="animation: fade-up 0.5s ${0.05 * i}s cubic-bezier(0.22, 1, 0.36, 1) backwards">
      <div class="lib-cover">
        ${coverHTML(m)}
        <div class="lib-cover-status">${m.progress >= 1 ? 'Letto' : m.progress > 0 ? `${Math.round(m.progress*100)}%` : 'Da iniziare'}</div>
        ${m.progress > 0 ? `<div class="lib-cover-progress"><span style="width:${m.progress*100}%"></span></div>` : ''}
      </div>
      <div class="lib-title">${m.title}</div>
      <div class="lib-meta">${m.author} · ${m.chapters} cap.</div>
    </div>
  `).join('');
}

// ---------- RENDER: DETAIL ----------
function renderDetail(id) {
  const m = MANGA.find(x => x.id === id);
  if (!m) return;
  state.currentManga = m;

  // Update tab title and address bar
  $('#tabTitle').textContent = `${m.title} · Yomi`;
  $('#addrPath').textContent = `/manga/${m.id}`;
  $('#addrDomain').textContent = m.mirror;

  // Hero
  $('#detailHero').innerHTML = `
    <div class="dh-cover-wrap">
      <div class="dh-cover">${coverHTML(m)}</div>
      <div class="dh-cover-stamp">${m.stamp}</div>
    </div>
    <div class="dh-info">
      <div class="dh-eyebrow">
        <span class="kana">${m.genres[0].toUpperCase()}</span>
        <span>·</span>
        <span>${m.year}</span>
        <span>·</span>
        <span>${m.status}</span>
      </div>
      <div class="dh-jp">${m.jp}</div>
      <h1 class="dh-title">${m.title}</h1>
      <div class="dh-author">di <strong>${m.author}</strong></div>
      <div class="dh-stats">
        <div class="dh-stat"><span class="dh-stat-num rating">★ ${m.rating}</span><span class="dh-stat-lbl">Voto</span></div>
        <div class="dh-stat-sep"></div>
        <div class="dh-stat"><span class="dh-stat-num">${m.chapters}</span><span class="dh-stat-lbl">Capitoli</span></div>
        <div class="dh-stat-sep"></div>
        <div class="dh-stat"><span class="dh-stat-num">${m.progress > 0 ? Math.round(m.progress*100)+'%' : '—'}</span><span class="dh-stat-lbl">Letto</span></div>
        <div class="dh-stat-sep"></div>
        <div class="dh-stat"><span class="dh-stat-num">${m.year}</span><span class="dh-stat-lbl">Anno</span></div>
      </div>
      <div class="dh-actions">
        <button class="dh-btn dh-btn-primary" data-action="read" data-chap="${m.currentChap || 1}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          ${m.progress > 0 ? `Continua dal Cap. ${m.currentChap}` : 'Inizia a leggere'}
        </button>
        <button class="dh-btn dh-btn-add ${m.inLibrary ? 'in-library' : ''}" id="libToggle">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            ${m.inLibrary
              ? '<path d="M5 12l5 5L20 7"/>'
              : '<path d="M12 5v14"/><path d="M5 12h14"/>'}
          </svg>
          ${m.inLibrary ? 'Nella libreria' : 'Aggiungi alla libreria'}
        </button>
        <button class="dh-icon-btn" title="Condividi">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>
        </button>
        <button class="dh-icon-btn" title="Scarica">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/></svg>
        </button>
      </div>
    </div>
  `;

  // Synopsis
  $('#synText').textContent = m.syn;

  // Info grid
  $('#infoGrid').innerHTML = `
    <div class="info-item"><span class="info-key">Autore</span><span class="info-val">${m.author}</span></div>
    <div class="info-item"><span class="info-key">Pubblicato</span><span class="info-val">${m.year}</span></div>
    <div class="info-item"><span class="info-key">Stato</span><span class="info-val dot-status ${m.status === 'Completato' ? 'status-end' : ''}">${m.status}</span></div>
    <div class="info-item"><span class="info-key">Capitoli</span><span class="info-val">${m.chapters}</span></div>
    <div class="info-item"><span class="info-key">Sorgente</span><span class="info-val" style="font-family:var(--mono);font-size:13px">${m.mirror}</span></div>
    <div class="info-item"><span class="info-key">Lingua</span><span class="info-val">Italiano</span></div>
  `;

  // Tags
  $('#tagRow').innerHTML = m.genres.map(g => `<span class="tag">${g}</span>`).join('');

  // Chapters
  $('#chapTitle').textContent = `${m.chapters} capitoli disponibili`;
  const chapHTML = [];
  const totalToShow = Math.min(m.chapters, 60);
  for (let i = m.chapters; i > m.chapters - totalToShow; i--) {
    const isCurrent = i === m.currentChap;
    const isRead = m.currentChap && i < m.currentChap;
    const daysAgo = m.chapters - i;
    const dateLabel = daysAgo === 0 ? 'Oggi' : daysAgo < 7 ? `${daysAgo}g fa` : daysAgo < 30 ? `${Math.floor(daysAgo/7)}set fa` : `${Math.floor(daysAgo/30)}m fa`;
    chapHTML.push(`
      <div class="chap-row ${isCurrent ? 'current' : ''} ${isRead ? 'read' : ''}" data-action="read" data-chap="${i}">
        <div class="chap-num">#${String(i).padStart(3, '0')}</div>
        <div>
          <div class="chap-name">${chapterName(m, i)}</div>
        </div>
        <div class="chap-date">${dateLabel}</div>
        <div class="chap-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
        </div>
      </div>
    `);
  }
  $('#chapList').innerHTML = chapHTML.join('');
}

const CHAP_NAMES = [
  'Il vento del Kyūshū', 'Sotto il pruno fiorito', 'L\'ombra del maestro', 'Sentiero di pietre',
  'Acqua che non torna', 'La spada vuota', 'Tre passi nella nebbia', 'Il canto del corvo',
  'Foglia rossa', 'L\'arrivo della pioggia', 'Quando il vento tace', 'La montagna scrive',
  'Promesse di carta', 'Cielo di carbone', 'Lo specchio incrinato', 'Il fuoco lento',
  'Lacrime di neve', 'Il maestro senza nome', 'Tre giorni di silenzio', 'L\'ultima lezione'
];
function chapterName(m, n) {
  return `Capitolo ${n} — ${CHAP_NAMES[n % CHAP_NAMES.length]}`;
}

// ---------- VIEW NAVIGATION ----------
function showView(name) {
  $$('.view').forEach(v => v.classList.remove('view-active'));
  const v = $(`.view[data-view="${name}"]`);
  if (v) v.classList.add('view-active');
  state.currentView = name;

  $$('.side-link').forEach(l => l.classList.toggle('side-active', l.dataset.view === name));

  // Address bar updates per view
  if (name === 'home')     { $('#addrPath').textContent = '/'; $('#tabTitle').textContent = 'Yomi · Catalogo'; }
  if (name === 'library')  { $('#addrPath').textContent = '/library'; $('#tabTitle').textContent = 'La mia libreria · Yomi'; renderLibrary(); }
  if (name === 'trending') { $('#addrPath').textContent = '/trending'; $('#tabTitle').textContent = 'Tendenze · Yomi'; }

  $('#mainView').scrollTo({ top: 0, behavior: 'smooth' });
}

// ---------- READER ----------
const reader = $('#reader');
function openReader(mangaId, chapter) {
  const m = MANGA.find(x => x.id === mangaId);
  if (!m) return;
  state.currentManga = m;
  state.currentPage = 0;
  state.totalPages = 18 + Math.floor(Math.random() * 10);
  state.zoom = 1;

  $('#readerTitle').textContent = m.title;
  $('#readerChap').textContent = `Cap. ${chapter} — ${chapterName(m, chapter).split(' — ')[1]}`;
  $('#pageTotal').textContent = state.totalPages;

  buildPages(m);
  buildPagesStrip();
  goToPage(0, false);

  reader.classList.add('open');
  reader.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeReader() {
  reader.classList.remove('open', 'focus');
  reader.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function buildPages(m) {
  const deck = $('#pageDeck');
  deck.innerHTML = '';
  for (let i = 0; i < state.totalPages; i++) {
    deck.appendChild(makePage(m, i));
  }
}

function makePage(m, idx) {
  const layouts = [
    // 2x2 grid
    `<div class="mp-frame" style="grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr;">
       <div class="mp-panel ${variant(idx,0)}"><span class="mp-bubble" style="top:14%;left:10%;">${kana(idx,0)}</span></div>
       <div class="mp-panel ${variant(idx,1)}"><span class="mp-action" style="top:30%;left:20%; --rot:-12deg">${effect(idx)}</span></div>
       <div class="mp-panel ${variant(idx,2)}" style="grid-column: span 2;"><span class="mp-bubble" style="bottom:18%;right:10%;">${kana(idx,1)}</span></div>
     </div>`,
    // hero panel + small below
    `<div class="mp-frame" style="grid-template-columns: 1fr 1fr; grid-template-rows: 2fr 1fr;">
       <div class="mp-panel ${variant(idx,0)}" style="grid-column: span 2;"><span class="mp-action" style="top:20%;left:25%; --rot:-6deg">${effect(idx)}</span></div>
       <div class="mp-panel ${variant(idx,1)}"><span class="mp-bubble" style="top:30%;left:15%;">${kana(idx,0)}</span></div>
       <div class="mp-panel ${variant(idx,2)}"><span class="mp-bubble" style="top:30%;right:10%;">${kana(idx,1)}</span></div>
     </div>`,
    // diagonal split
    `<div class="mp-frame" style="grid-template-columns: 1fr 1fr 1fr; grid-template-rows: 1fr 1fr 1fr;">
       <div class="mp-panel ${variant(idx,0)}" style="grid-row: span 2; grid-column: span 2;"><span class="mp-action" style="top:35%;left:30%; --rot:8deg">${effect(idx)}</span></div>
       <div class="mp-panel ${variant(idx,1)}"></div>
       <div class="mp-panel ${variant(idx,2)}"></div>
       <div class="mp-panel ${variant(idx,0)}" style="grid-column: span 3;"><span class="mp-bubble" style="bottom:20%;left:30%;">${kana(idx,2)}</span></div>
     </div>`,
    // single full panel (climactic)
    `<div class="mp-frame" style="grid-template-columns: 1fr; grid-template-rows: 1fr;">
       <div class="mp-panel ${variant(idx,0)}">
         <span class="mp-action" style="top:30%;left:30%; --rot:-10deg; font-size:42px;">${effect(idx)}</span>
         <span class="mp-bubble" style="bottom:18%;left:30%;">${kana(idx,0)}</span>
       </div>
     </div>`,
    // 3 stripes
    `<div class="mp-frame" style="grid-template-columns: 1fr; grid-template-rows: 1fr 1fr 1fr;">
       <div class="mp-panel ${variant(idx,0)}"><span class="mp-bubble" style="top:30%;left:8%;">${kana(idx,0)}</span></div>
       <div class="mp-panel ${variant(idx,1)}"><span class="mp-action" style="top:30%;left:35%; --rot:5deg">${effect(idx)}</span></div>
       <div class="mp-panel ${variant(idx,2)}"><span class="mp-bubble" style="bottom:30%;right:8%;">${kana(idx,1)}</span></div>
     </div>`,
  ];
  const layout = layouts[idx % layouts.length];

  const page = el(`<div class="manga-page" data-page="${idx}">
    ${layout}
    <div class="mp-page-number">— ${String(idx + 1).padStart(2, '0')} / ${state.totalPages} —</div>
  </div>`);
  return page;
}

function variant(p, n) {
  const opts = ['', 'bright', 'dark', 'warm', 'cool', 'indigo'];
  return opts[(p * 3 + n * 7) % opts.length];
}

const KANA_LINES = [
  'なに...！', 'まさか', '行こう', 'まだだ！', 'お前か', 'これは...', '…', 'たすけて',
  'やめろ', 'うわぁ！', 'よし', '分かった', 'いや...', 'ふふ', '…来い', '逃げろ！'
];
function kana(p, n) { return KANA_LINES[(p * 5 + n * 3) % KANA_LINES.length]; }

const EFFECTS = ['ドン！', 'ガシャン', 'バキ', 'ザッ', 'シャア', 'ドカン！', 'スッ', 'カチャ', 'ヒュッ', 'ゴゴゴ'];
function effect(p) { return EFFECTS[p % EFFECTS.length]; }

function goToPage(idx, animate = true) {
  if (idx < 0 || idx >= state.totalPages) return;
  const prev = state.currentPage;
  const dir = idx > prev ? 'next' : 'prev';
  const pages = $$('.manga-page');

  if (animate && pages[prev]) {
    pages[prev].classList.add(`outgoing-${dir}`);
    pages[prev].classList.remove('active');
    setTimeout(() => pages[prev].classList.remove(`outgoing-${dir}`), 600);
  } else {
    pages.forEach(p => p.classList.remove('active', 'outgoing-prev', 'outgoing-next'));
  }

  state.currentPage = idx;
  pages[idx].classList.add('active');

  $('#pageCurrent').textContent = idx + 1;
  $('#rpFill').style.width = `${((idx + 1) / state.totalPages) * 100}%`;

  $$('.thumb-page').forEach((t, i) => {
    t.classList.toggle('active', i === idx);
    t.classList.toggle('read', i < idx);
  });
  // scroll active thumb into view
  const t = $$('.thumb-page')[idx];
  if (t) t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
}

function buildPagesStrip() {
  const strip = $('#pagesStrip');
  strip.innerHTML = '';
  for (let i = 0; i < state.totalPages; i++) {
    const t = el(`<div class="thumb-page" data-thumb="${i}">${i + 1}</div>`);
    t.addEventListener('click', () => goToPage(i));
    strip.appendChild(t);
  }
}

// ---------- ZOOM / FOCUS / FULLSCREEN ----------
function setZoom(delta) {
  state.zoom = Math.max(0.6, Math.min(2, state.zoom + delta));
  $('#pageDeck').style.setProperty('--zoom', state.zoom);
  $('#zoomReadout').textContent = `${Math.round(state.zoom * 100)}%`;
}
function toggleFocus() {
  state.focusMode = !state.focusMode;
  reader.classList.toggle('focus', state.focusMode);
  $('#focusToggle').classList.toggle('active', state.focusMode);
}
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

// ---------- SEARCH ----------
function openSearch() {
  state.searchOpen = true;
  $('#searchOverlay').classList.add('open');
  $('#searchOverlay').setAttribute('aria-hidden', 'false');
  setTimeout(() => $('#searchInput').focus(), 100);
  renderSearch('');
}
function closeSearch() {
  state.searchOpen = false;
  $('#searchOverlay').classList.remove('open');
  $('#searchOverlay').setAttribute('aria-hidden', 'true');
  $('#searchInput').value = '';
}
function renderSearch(q) {
  state.searchQuery = q;
  state.searchFocus = 0;
  const ql = q.toLowerCase().trim();
  const results = ql
    ? MANGA.filter(m =>
        m.title.toLowerCase().includes(ql) ||
        m.jp.includes(q) ||
        m.author.toLowerCase().includes(ql) ||
        m.genres.some(g => g.toLowerCase().includes(ql))
      ).slice(0, 8)
    : MANGA.slice(0, 6);

  if (!results.length) {
    $('#searchResults').innerHTML = `
      <div class="search-empty">
        <span class="em-jp">無</span>
        Nessun risultato per "${q}"
      </div>`;
    return;
  }

  $('#searchResults').innerHTML = results.map((m, i) => `
    <div class="search-row ${i === 0 ? 'focused' : ''}" data-manga="${m.id}" data-idx="${i}">
      <div class="search-thumb">${coverHTML(m)}</div>
      <div class="search-info">
        <div class="search-title">${m.title}</div>
        <div class="search-meta">${m.jp} · ${m.author} · ${m.genres[0]}</div>
      </div>
      <div class="search-arrow">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
      </div>
    </div>
  `).join('');
}
function moveSearchFocus(delta) {
  const rows = $$('.search-row');
  if (!rows.length) return;
  state.searchFocus = (state.searchFocus + delta + rows.length) % rows.length;
  rows.forEach((r, i) => r.classList.toggle('focused', i === state.searchFocus));
  rows[state.searchFocus]?.scrollIntoView({ block: 'nearest' });
}
function activateSearchResult() {
  const focused = $('.search-row.focused');
  if (focused) {
    closeSearch();
    showView('detail');
    renderDetail(focused.dataset.manga);
  }
}

// ---------- LIBRARY TOGGLE ----------
function toggleLibrary() {
  if (!state.currentManga) return;
  state.currentManga.inLibrary = !state.currentManga.inLibrary;
  const btn = $('#libToggle');
  if (state.currentManga.inLibrary) {
    btn.classList.add('in-library');
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5L20 7"/></svg>Nella libreria`;
    toast(`"${state.currentManga.title}" aggiunto alla libreria`, '本棚');
  } else {
    btn.classList.remove('in-library');
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>Aggiungi alla libreria`;
    toast(`"${state.currentManga.title}" rimosso dalla libreria`);
  }
  $('#libCount').textContent = MANGA.filter(m => m.inLibrary).length;
}

// ---------- AD BLOCKER ANIMATION ----------
function animateAdBlocker() {
  setInterval(() => {
    state.adsBlocked += Math.floor(Math.random() * 3);
    $('#totalBlocked').textContent = state.adsBlocked.toLocaleString('it-IT');
    if (Math.random() > 0.7) {
      const c = parseInt($('#adCount').textContent, 10) + 1;
      $('#adCount').textContent = c;
    }
  }, 2400);
}

// ---------- DOMAIN ROTATION (visual hint) ----------
function rotateDomainHint() {
  // every ~25s briefly highlight domain pulse to suggest mirror was checked
  setInterval(() => {
    const pulse = $('.domain-pulse');
    pulse.style.animation = 'none';
    pulse.offsetHeight;
    pulse.style.animation = 'dot-glow 2s infinite';
  }, 25000);
}

// ---------- EVENTS ----------
function bindEvents() {
  // sidebar nav
  $$('.side-link').forEach(l => l.addEventListener('click', e => {
    e.preventDefault();
    if (l.dataset.view) showView(l.dataset.view);
  }));

  // global delegated clicks for cards
  document.addEventListener('click', e => {
    const card = e.target.closest('[data-manga]');
    if (card && !e.target.closest('[data-action]')) {
      const id = card.dataset.manga;
      if (id) {
        showView('detail');
        renderDetail(id);
      }
    }

    const action = e.target.closest('[data-action]');
    if (action) {
      const a = action.dataset.action;
      if (a === 'continue') {
        const m = MANGA.find(x => x.id === 'vagabond');
        showView('detail');
        renderDetail('vagabond');
        setTimeout(() => openReader('vagabond', m.currentChap), 300);
      }
      if (a === 'back') {
        showView('home');
      }
      if (a === 'read') {
        const chap = parseInt(action.dataset.chap, 10) || 1;
        if (state.currentManga) openReader(state.currentManga.id, chap);
      }
    }
  });

  // hero covers — click goes to detail
  $$('.hero-cover').forEach(c => c.addEventListener('click', () => {
    const id = c.dataset.manga;
    showView('detail');
    renderDetail(id);
  }));

  // library toggle
  document.addEventListener('click', e => {
    if (e.target.closest('#libToggle')) toggleLibrary();
  });

  // search
  $('#searchTrigger').addEventListener('click', openSearch);
  $('#searchInput').addEventListener('input', e => renderSearch(e.target.value));
  $('#searchOverlay').addEventListener('click', e => {
    if (e.target === $('#searchOverlay')) closeSearch();
    const row = e.target.closest('.search-row');
    if (row) {
      closeSearch();
      showView('detail');
      renderDetail(row.dataset.manga);
    }
  });

  // search keyboard
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      state.searchOpen ? closeSearch() : openSearch();
    }
    if (state.searchOpen) {
      if (e.key === 'Escape') closeSearch();
      if (e.key === 'ArrowDown') { e.preventDefault(); moveSearchFocus(1); }
      if (e.key === 'ArrowUp')   { e.preventDefault(); moveSearchFocus(-1); }
      if (e.key === 'Enter')     { e.preventDefault(); activateSearchResult(); }
    }

    // reader keyboard
    if (reader.classList.contains('open')) {
      if (e.key === 'Escape') closeReader();
      if (e.key === 'ArrowLeft' || e.key === ' ')  goToPage(state.currentPage + 1);
      if (e.key === 'ArrowRight' || e.key === 'Backspace') goToPage(state.currentPage - 1);
      if (e.key === 'f' || e.key === 'F') toggleFocus();
      if (e.key === '+' || e.key === '=') setZoom(0.1);
      if (e.key === '-') setZoom(-0.1);
    }
  });

  // reader controls
  $('#readerClose').addEventListener('click', closeReader);
  $('#pageNext').addEventListener('click', () => goToPage(state.currentPage + 1));
  $('#pagePrev').addEventListener('click', () => goToPage(state.currentPage - 1));
  $('#zoomIn').addEventListener('click', () => setZoom(0.1));
  $('#zoomOut').addEventListener('click', () => setZoom(-0.1));
  $('#focusToggle').addEventListener('click', toggleFocus);
  $('#fullscreenToggle').addEventListener('click', toggleFullscreen);

  // browser nav buttons
  $('#navRefresh').addEventListener('click', () => {
    const btn = $('#navRefresh');
    btn.classList.add('spinning');
    setTimeout(() => btn.classList.remove('spinning'), 600);
    toast('Aggiornato dal mirror corrente', '更新');
  });
  $('#navBack').addEventListener('click', () => {
    if (state.currentView === 'detail') showView('home');
  });
  $('#navForward').addEventListener('click', () => {});

  // wheel zoom in reader
  $('#readerStage').addEventListener('wheel', e => {
    if (e.metaKey || e.ctrlKey) {
      e.preventDefault();
      setZoom(e.deltaY > 0 ? -0.1 : 0.1);
    }
  }, { passive: false });

  // tab close (just visual demo)
  $$('.tab-close').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    toast('Scheda chiusa');
  }));

  // shelf "more" buttons (visual demo)
  $$('.shelf-more').forEach(b => b.addEventListener('click', () => {
    showView('library');
  }));

  // genre cards (visual demo)
  $$('.genre-card').forEach(g => g.addEventListener('click', () => {
    toast('Filtro genere applicato', '絞');
  }));
}

// ---------- INIT ----------
function init() {
  renderHome();
  renderLibrary();
  bindEvents();
  animateAdBlocker();
  rotateDomainHint();

  // staggered card animations on first load
  setTimeout(() => {
    $$('[data-stagger] .continue-card, [data-stagger] .trend-card, [data-stagger] .new-item, [data-stagger] .genre-card').forEach((c, i) => {
      c.style.animationDelay = `${0.05 * (i % 6) + 0.2}s`;
    });
  }, 50);
}

init();
