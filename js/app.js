{
/* ============ Utilitaires ============ */
const $ = (s, r = document) => r.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ic = (n, cls = '') => (ICONS[n] || ICONS['file-text'] || '').replace('<svg', `<svg aria-hidden="true" ${cls ? `data-x="${cls}"` : ''}`);
const safeUrl = u => (typeof u === 'string' && (/^https:\/\//.test(u) || u.startsWith('/_blob/'))) ? u : '';
const MOIS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const MOISL = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const toDate = s => { if (!s) return null; const d = new Date(String(s).replace(' ', 'T')); return isNaN(d) ? null : d; };
const fmtD = s => { const d = toDate(s); return d ? `${d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}` : (s || ''); };
const fmtDL = d => `${d.getDate()} ${MOISL[d.getMonth()]} ${d.getFullYear()}`;
const fmtH = s => { const d = toDate(s); return d && /[ T]\d/.test(String(s)) ? `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}` : ''; };
const today = () => { const d = new Date(); d.setHours(0,0,0,0); return d; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const daysFrom = s => { const d = toDate(s); if (!d) return null; d.setHours(0,0,0,0); return Math.round((today() - d) / 864e5); };
const daysTo = s => { const d = toDate(s); if (!d) return null; const x = new Date(d); x.setHours(0,0,0,0); return Math.round((x - today()) / 864e5); };
const addWorkDays = (d, n) => { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() % 6) n--; } return x; };
const initials = s => (String(s || '?').replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('') || '?').toUpperCase();
const nowIso = () => new Date().toISOString();
const uid = p => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const plural = (n, s, p) => `${n} ${n > 1 ? (p || s + 's') : s}`;
const norm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
const isEmail = v => /^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$/.test(String(v || '').trim());
const firstEmail = (...vals) => { for (const v of vals) { const m = String(v || '').match(/[^\s<>(),;:]+@[^\s<>(),;:]+\.[a-z]{2,}/i); if (m) return m[0]; } return ''; };
const phoneOf = v => { const m = String(v || '').match(/(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}/); return m ? m[0] : ''; };
const driveIdOf = u => { const m = String(u || '').match(/\/d\/([A-Za-z0-9_-]{10,})/) || String(u || '').match(/[?&]id=([A-Za-z0-9_-]{10,})/); return m ? m[1] : ''; };
const gmailCompose = (to, su, body) => `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to || '')}&su=${encodeURIComponent(su || '')}&body=${encodeURIComponent(body || '')}`;
/* Jours fériés en France métropolitaine */
function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1; return new Date(y, mo - 1, da); }
function isHoliday(d) {
  const md = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].includes(md)) return true;
  const e = easter(d.getFullYear()); return [1, 39, 50].some(n => { const x = new Date(e); x.setDate(e.getDate() + n); return x.toDateString() === d.toDateString(); });
}
const isWorkday = d => d.getDay() % 6 !== 0 && !isHoliday(d);
const sentences = v => (Array.isArray(v) ? v : String(v || '').split(/(?<=[.!?])\s+(?=[A-ZÀÂÉÈÊÎÔÛÇ])/)).map(x => String(x).trim()).filter(Boolean);

/* ============ Référentiels ============ */
const STAGES = {
  a_consulter: ['À consulter', 'poudre'], compatible: ['Compatible', 'sage'], piste: ['Piste à explorer', 'poudre'],
  surveillee: ['Surveillée', 'neutral'], envoyee: ['Candidature envoyée', 'rose'], etude: ['Candidature en étude', 'rose'],
  reponse_positive: ['Réponse positive', 'sage'], entretien: ['Entretien confirmé', 'sage'], embauchee: ['Embauchée', 'sage'],
  refus: ['Refus', 'neutral'], ecartee: ['Écartée', 'neutral'], archivee: ['Archivée', 'neutral']
};
const OFFER_FILTERS = [['pistes','À examiner'],['nouvelles','Nouvelles'],['compatible','Compatibles'],['a_consulter','À consulter'],['surveillee','Surveillées'],['postulees','Postulées'],['ecartee','Écartées'],['toutes','Toutes']];
const CAND = {
  envoyee: ['Envoyée', 'rose'], en_attente: ['En attente de réponse', 'rose'], en_cours: ['Candidature en étude', 'poudre'],
  entretien: ['Entretien', 'sage'], reponse_positive: ['Réponse positive', 'sage'], embauchee: ['Embauchée', 'sage'],
  refusee: ['Refusée', 'neutral'], abandonnee: ['Abandonnée', 'neutral'], sans_reponse: ['Sans réponse', 'sand']
};
const CAND_COLS = [['en_attente','En attente'],['en_cours','En étude'],['entretien','Entretien'],['reponse_positive','Réponse positive'],['embauchee','Embauchée'],['refusee','Refus']];
const PAGES = {
  accueil: 'Tableau de bord', opportunites: 'Opportunités', candidatures: 'Candidatures', relances: 'Relances', entretiens: 'Entretiens',
  documents: 'Documents', employeurs: 'Employeurs', metiers: 'Métiers', bilans: 'Bilans', reglage: 'Réglage', aide: 'Comment ça marche ?'
};
const PAGE_ICON = { accueil:'calendar-days', opportunites:'compass', candidatures:'briefcase-business', relances:'bell-ring', entretiens:'messages-square', documents:'folder-open', employeurs:'map-pin', metiers:'book-open', bilans:'activity', reglage:'settings', aide:'circle-question-mark' };
const SCORE_PARTS = [['competences','Compétences',25],['salaire','Salaire et contrat',25],['proximite','Proximité',20],['aspirations','Aspirations',15],['accessibilite','Accessibilité',10],['fraicheur','Fraîcheur',5]];
const SIGN = () => (S.cfg.profil && S.cfg.profil.signature) || '';
const SOURCE_LABEL = { Claude: 'Trouvée par Claude', ChatGPT: 'Trouvée par ChatGPT', Eli: 'Ajoutée par toi' };

/* ============ État ============ */
const S = {
  db: null, ready: false, offline: false,
  offres: [], vues: [], candidatures: [], relances: [], entretiens: [], employeurs: [], reponses: [], journal: [], bilans: [],
  cfg: { etat: {}, profil: {}, documents: {}, reglages: {}, metiers: {} },
  ui: { offerTab: 'offres', offerFilter: 'pistes', offerSort: 'score', q: '', candFilter: 'actives', candView: 'cartes', relTab: 'a_decider', reglage: null, menu: false },
};
const page = () => { const h = location.hash.slice(1); return PAGES[h] ? h : 'accueil'; };
const go = h => { if (location.hash.slice(1) !== h) location.hash = h; else render(); window.scrollTo(0, 0); };

/* ============ Écritures ============ */
const normUrl = v => { let u = String(v || '').trim(); if (!u) return ''; if (/^www\./i.test(u)) u = 'https://' + u; u = u.replace(/^http:\/\//i, 'https://'); return /^https:\/\/[^\s.]+\.[^\s]+$/i.test(u) ? u : ''; };
async function save(path, data) {
  if (!S.db) { toast('Connexion à tes données impossible pour le moment.'); return false; }
  try { await S.db.doc(path).set(data); return true; }
  catch (e) { toast(navigator.onLine === false ? 'Hors connexion : rien n’est enregistré. Réessaie quand le réseau revient.' : e.code === 'quota_exceeded' ? 'Espace de stockage plein.' : 'Enregistrement impossible. Réessaie.'); return false; }
}
async function patch(path, data) {
  if (!S.db) { toast('Connexion à tes données impossible pour le moment.'); return false; }
  try { await S.db.doc(path).update(data); return true; }
  catch (e) {
    if (e && e.code === 'not_found') { try { await S.db.doc(path).set(data); return true; } catch (e2) {} }
    toast(navigator.onLine === false ? 'Hors connexion : rien n’est enregistré. Réessaie quand le réseau revient.' : 'Enregistrement impossible. Vérifie ta connexion et réessaie.'); return false;
  }
}
const withHist = (doc, ev, note) => [...(doc.historique || []), { date: nowIso(), ev, note: note || '', par: 'Eli' }];
async function logJ(texte, type = 'action') { if (S.db) try { await S.db.collection('journal').add({ date: nowIso(), par: 'Eli', type, texte }); } catch (e) {} }

function toast(msg, action) {
  document.querySelectorAll('.x-toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'x-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  if (action) { const b = document.createElement('button'); b.type = 'button'; b.className = 'x-toast-btn'; b.textContent = action.label; b.onclick = () => { t.remove(); action.fn(); }; t.appendChild(b); }
  document.body.appendChild(t); setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 350); }, action ? 6000 : 3200);
}

/* ============ Fenêtres ============ */
function modal(html, onMount) {
  closeModal();
  const d = document.createElement('dialog'); d.className = 'x-modal'; d.id = 'x-modal';
  d.innerHTML = `<div class="x-sheet" role="document">${html}</div>`;
  document.body.appendChild(d); d.tabIndex = -1;
  d.addEventListener('click', e => { if (e.target === d) closeModal(); });
  d.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
  d.showModal(); d.focus(); onMount && onMount(d); return d;
}
function closeModal() { const d = $('#x-modal'); if (d) { d.close(); d.remove(); } }

/* ============ Calculs ============ */
const offerStatus = o => o.statut && STAGES[o.statut] ? o.statut : (o.decision === 'compatible' ? 'compatible' : o.decision === 'a_surveiller' ? 'surveillee' : 'a_consulter');
const isApplied = o => ['envoyee','etude','reponse_positive','entretien','embauchee','refus'].includes(offerStatus(o));
const isActiveOffer = o => !['ecartee','archivee'].includes(offerStatus(o)) && o.etat !== 'cloturee';
const scoreOf = o => (o.score && typeof o.score.total === 'number') ? Math.round(o.score.total) : null;
const isNew = o => !o.vue && !isApplied(o);
const hasDocs = o => o.docs && (o.docs.cvUrl || o.docs.lettreUrl || o.docs.cvDrive || o.docs.cvId);
function relGroup(r) {
  if (['faite','annulee','suspendue','inutile'].includes(r.statut)) return 'faites';
  const dt = daysTo(r.echeance);
  if (r.statut === 'a_verifier' || dt === null || dt <= 0) return 'a_decider';
  return 'a_venir';
}
const candStatus = c => CAND[c.statut] ? c.statut : 'en_attente';
const isClosedCand = c => ['refusee','abandonnee','embauchee'].includes(candStatus(c));
const isTraining = e => !!e && (e.type === 'entrainement' || e.id === 'ENTRAINEMENT');
const realEnts = () => S.entretiens.filter(e => !isTraining(e));
const nextEntretiens = () => realEnts().filter(e => { const t = daysTo(e.date); return t === null || t >= 0; }).sort((a, b) => String(a.date).localeCompare(String(b.date)));
function weekStart(d = new Date()) { const x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
function candThisWeek() { const ws = weekStart(); return S.candidatures.filter(c => { const d = toDate(c.dateEnvoi); return d && d >= ws; }).length; }
const empKey = name => norm(String(name || '').split(/[–—(]| - /)[0]);
const sameEmp = (a, b) => { const x = empKey(a), y = empKey(b); return !!x && !!y && (x === y || x.startsWith(y + ' ') || y.startsWith(x + ' ')); };
function findEmployer(name, id) { return (id && S.employeurs.find(e => e.id === id)) || (name ? S.employeurs.find(e => sameEmp(e.nom, name)) : null) || null; }
function candsForEmployer(name, id) { return S.candidatures.filter(c => (id && c.employeurId === id) || sameEmp(c.entreprise, name)); }
function offersForEmployer(name, id) { return S.offres.filter(o => (id && o.employeurId === id) || sameEmp(o.employeur, name)); }
function badge(key, map) { const [l, c] = map[key] || ['—', 'neutral']; return `<span class="b-badge ${c}">${esc(l)}</span>`; }
function facts(o) {
  const f = [];
  if (o.contrat) f.push(['briefcase-business', o.contrat]);
  const hor = o.horaires || o.joursHoraires || '';
  if (hor) f.push(['clock3', hor]);
  if (o.heures && !/\d\s*h\s*(\/|par)\s*sem/i.test(hor)) f.push(['calendar-clock', o.heures + ' h/sem.']);
  if (o.salaire) f.push(['wallet', o.salaire]);
  return f.length ? `<span class="job-facts"><span class="job-fact-line">${f.slice(0, 4).map(([i, t]) => `<span class="job-fact">${ic(i)}<span class="job-fact-t">${esc(t)}</span></span>`).join('')}</span></span>` : '';
}

/* ============ Coquille ============ */
function shell() {
  const p = page(), nOff = S.offres.filter(o => o.type !== 'spontanee' && isActiveOffer(o) && !isApplied(o)).length, nCand = S.candidatures.filter(c => !isClosedCand(c)).length;
  const nav = (k, count) => `<button class="b-nav-item ${p === k ? 'active' : ''}" data-go="${k}" ${p === k ? 'aria-current="page"' : ''}>${ic(PAGE_ICON[k])}<span>${PAGES[k]}</span>${count ? `<span class="b-nav-count">${count}</span>` : ''}</button>`;
  const dock = [['accueil','Accueil','calendar-days'],['opportunites','Opportunités','compass'],['candidatures','Candidatures','briefcase-business'],['relances','Relances','bell-ring'],['documents','Documents','folder-open']];
  return `<div class="b-app">
  <aside class="b-sidebar ${S.ui.menu ? 'is-open' : ''}" aria-label="Navigation principale">
    <button class="b-brand" data-go="accueil"><img src="img/menu.webp" alt="" width="46" height="43"><span><span class="b-brand-kicker">Objectif</span><strong>Recherche d’emploi</strong></span></button>
    <div class="b-sidebar-heading">Mon espace</div>
    <nav>${nav('accueil')}${nav('opportunites', nOff)}${nav('candidatures', nCand)}${nav('relances')}${nav('entretiens')}</nav>
    <div class="b-sidebar-heading resources">Mes ressources</div>
    <nav>${nav('documents')}${nav('employeurs')}${nav('metiers')}${nav('bilans')}</nav>
    <div class="b-sidebar-bottom job-menu-end"><p>« Je cherche un poste où je me vois rester. »</p>
      <button type="button" class="b-nav-item ${p === 'reglage' ? 'active' : ''}" data-go="reglage">${ic('settings')}Réglage</button>
      <button type="button" class="b-nav-item ${p === 'aide' ? 'active' : ''}" data-go="aide">${ic('circle-question-mark')}Comment ça marche ?</button></div>
  </aside>
  ${S.ui.menu ? '<button class="b-nav-scrim" data-act="menu" aria-label="Fermer le menu"></button>' : ''}
  <div class="b-workspace">
    <header class="b-topbar"><div class="b-topbar-left"><button class="b-icon-btn b-mobile-menu" data-act="menu" aria-expanded="${S.ui.menu}" aria-label="Ouvrir le menu">${ic('menu')}</button>
      <nav class="b-breadcrumb site-path" aria-label="Fil d’Ariane">${p === 'accueil' ? `<strong aria-current="page">Tableau de bord</strong>` : `<button type="button" data-go="accueil">Tableau de bord</button>${ic('chevron-right')}<strong aria-current="page">${PAGES[p]}</strong>`}</nav></div>
      <div class="b-topbar-right"><button class="b-icon-btn" data-act="search" title="Rechercher partout" aria-label="Rechercher partout">${ic('search')}</button><button class="b-icon-btn" data-act="refresh" title="Recharger mes données" aria-label="Recharger mes données">${ic('refresh-cw')}</button><div class="x-avatar-wrap"><button type="button" class="b-avatar x-avatar-btn" data-act="avatar" aria-haspopup="menu" aria-expanded="${!!S.ui.avatar}" aria-label="Mon compte">E</button>${S.ui.avatar ? `<div class="x-avatar-menu" role="menu"><button type="button" role="menuitem" data-go="reglage">${ic('settings')}Réglage</button><button type="button" role="menuitem" data-act="logout">${ic('x')}Me déconnecter</button></div>` : ''}</div></div></header>
    <main id="balma-main" class="b-main" tabindex="-1">${!S.ready ? `<div class="x-loading">Chargement de ton suivi…</div>` : S.offline && !STORE.isLoaded() ? `<div class="b-empty x-offline"><span class="b-empty-icon">${ic('refresh-cw')}</span><h3>Tes données n’ont pas pu être chargées</h3><p>Vérifie ta connexion internet, puis réessaie. Rien n’est perdu : tout est enregistré en ligne.</p><button type="button" class="b-button b-button-primary" data-act="refresh">Réessayer</button></div>` : (VIEWS[p] || VIEWS.accueil)()}</main>
  </div>
  <nav class="b-bottom-nav job-dock" aria-label="Accès rapides">${dock.map(([k, l, i]) => { const n = dockCount(k); return `<button type="button" data-go="${k}" ${k === 'opportunites' ? 'data-otab="offres" data-ofilter="pistes"' : ''} class="${p === k ? 'active' : ''}" ${p === k ? 'aria-current="page"' : ''}${n ? ` aria-label="${l}, ${n} à voir"` : ''}><span class="job-dock-icon">${ic(i)}${n ? `<span class="x-dock-badge" aria-hidden="true">${n > 9 ? '9+' : n}</span>` : ''}</span><span>${l}</span></button>`; }).join('')}</nav>
</div>`;
}
function dockCount(k) {
  if (!S.ready) return 0;
  if (k === 'opportunites') return S.offres.filter(o => isActiveOffer(o) && isNew(o)).length;
  if (k === 'relances') return S.relances.filter(r => relGroup(r) === 'a_decider').length;
  return 0;
}
function globalSearch() {
  modal(`<h2>Rechercher partout</h2><label class="b-search">${ic('search')}<input id="gs-q" placeholder="Un employeur, un poste, une commune…" autocomplete="off" aria-label="Rechercher partout"></label><div id="gs-r" class="x-gs" aria-live="polite"><p class="x-empty-small">Offres, candidatures et employeurs.</p></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button></div>`, m => {
    const inp = $('#gs-q', m), out = $('#gs-r', m);
    m.querySelector('[data-x]').onclick = closeModal;
    const draw = () => {
      const q = norm(inp.value); if (q.length < 2) { out.innerHTML = '<p class="x-empty-small">Écris au moins deux lettres.</p>'; return; }
      const hit = t => norm(t).includes(q);
      const G = [['Offres', S.offres.filter(o => hit(`${o.poste} ${o.employeur} ${o.commune}`)).slice(0, 8).map(o => [`data-gso="${esc(o.id)}"`, o.poste, `${o.employeur}${o.commune ? ' · ' + o.commune : ''} · ${STAGES[offerStatus(o)][0]}`])],
        ['Candidatures', S.candidatures.filter(c => hit(`${c.poste} ${c.entreprise} ${c.lieu}`)).slice(0, 8).map(c => [`data-gsc="${esc(c.id)}"`, c.poste, `${c.entreprise} · ${CAND[candStatus(c)][0]}${c.dateEnvoi ? ' · ' + fmtD(c.dateEnvoi) : ''}`])],
        ['Employeurs', S.employeurs.filter(e => hit(`${e.nom} ${e.commune} ${e.secteur}`)).slice(0, 8).map(e => [`data-gse="${esc(e.id)}"`, e.nom, [e.secteur, e.commune].filter(Boolean).join(' · ')])]];
      const html = G.filter(g => g[1].length).map(([t, l]) => `<h3 class="x-gs-h">${t}</h3>${l.map(([a, x, y]) => `<button type="button" class="x-gs-it" ${a}><strong>${esc(x)}</strong><small>${esc(y)}</small></button>`).join('')}`).join('');
      out.innerHTML = html || '<p class="x-empty-small">Rien ne correspond.</p>';
    };
    inp.addEventListener('input', draw); setTimeout(() => inp.focus(), 50);
    m.addEventListener('click', e => { const b = e.target.closest('.x-gs-it'); if (!b) return; closeModal(); if (b.dataset.gso) openOffer(b.dataset.gso); else if (b.dataset.gsc) openCand(b.dataset.gsc); else if (b.dataset.gse) openEmployer(b.dataset.gse); });
  });
}
/* --- Quoi de neuf (une fois par mise à jour, sur cet appareil) --- */
const NEWS_KEY = 'nouveautes-2026-12-07b';
function showNews() {
  let seen = ''; try { seen = localStorage.getItem('nouveautes') || ''; } catch (e) {}
  if (seen === NEWS_KEY || document.querySelector('#x-modal')) return;
  try { localStorage.setItem('nouveautes', NEWS_KEY); } catch (e) {}
  modal(`<h2>Quoi de neuf</h2><p>Ta fiche d’offre a maintenant tes notes, le salaire net, le trajet et la zone formulaire. Bilans montre ce qui marche, et Documents garde tes réponses, tes pièces et ton parcours.</p>
  <details class="er-source-data x-frm-box"><summary>Tout le détail</summary><ul class="x-bul x-news">${['Tableau de bord : entonnoir de tes candidatures, alerte quand les offres manquent, rappel des candidatures prêtes.', 'Opportunités : ajout par simple lien, « à négocier » sur la carte, tri par trajet, glisser une carte à gauche ou à droite sur téléphone.', 'Candidatures : motif de refus, échanges notés, documents envoyés, dernière nouvelle, nouveaux tris.', 'Relances : rangées par semaine, relance suivante, issue d’un appel, 2e relance prévue.', 'Entretiens : entraînement, agenda, heure de départ, mails de confirmation et de remerciement.', 'Employeurs : surveillance visible, filtres, carte, candidature spontanée.', 'Métiers : résultats par famille, priorité prise en compte, fiche à la demande.', 'Réglage : mon profil, mes sources, pause datée. Recherche partout avec la loupe. Lecture sans réseau.'].map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>
  <div class="x-sheet-foot"><button class="b-button b-button-primary" data-x>J’ai compris</button></div>`, m => { m.querySelector('[data-x]').onclick = closeModal; });
}
/* --- Partage d'une annonce vers l'appli (Android : menu Partager ; iPhone : raccourci) --- */
function readShare() {
  try {
    const sp = new URLSearchParams(location.search); if (!['partage', 'lien', 'texte', 'titre'].some(k => sp.has(k))) return;
    const txt = [sp.get('lien'), sp.get('texte'), sp.get('url'), sp.get('text')].filter(Boolean).join(' '), m = txt.match(/https?:\/\/[^\s"'<>]+/);
    sessionStorage.setItem('partage', JSON.stringify({ url: m ? m[0] : '', titre: (sp.get('titre') || sp.get('title') || '').slice(0, 140) }));
    history.replaceState(null, '', location.pathname + location.hash);
  } catch (e) {}
}
readShare();
function takeShare() {
  let p = null; try { p = JSON.parse(sessionStorage.getItem('partage') || 'null'); sessionStorage.removeItem('partage'); } catch (e) {}
  if (!p || (!p.url && !p.titre)) return false;
  addOffer({ url: p.url, poste: p.titre.replace(/\s*[|–-]\s*(HelloWork|Indeed|LinkedIn|France Travail|Welcome to the Jungle).*$/i, '').trim() }); return true;
}
function heading(eyebrow, title, desc, aside = '') {
  return `<div class="b-page-heading"><div><p class="b-eyebrow">${esc(eyebrow)}</p><h1>${title}</h1>${desc ? `<p class="b-page-description">${esc(desc)}</p>` : ''}</div>${aside ? `<div class="b-heading-aside">${aside}</div>` : ''}</div>`;
}
let lastScroll = 0;
/* Saisie en cours : on ne redessine pas sous les doigts d'Eli */
const SEARCH_IDS = ['q-offres', 'q-cand', 'q-emp', 'q-docs'];
const isTyping = () => { const a = document.activeElement; return !!(a && a.closest && a.closest('#root') && a.matches('textarea, input:not([type=checkbox]):not([type=radio]):not([type=file])') && !SEARCH_IDS.includes(a.id)); };
function render() {
  const root = $('#root');
  const keepFocus = document.activeElement && document.activeElement.id;
  const caret = document.activeElement && document.activeElement.selectionStart;
  // garder les volets ouverts et le texte non enregistré
  const keyOf = (d, i) => d.dataset.k || 'i' + i;
  const opened = new Set([...root.querySelectorAll('details')].map((d, i) => d.open ? keyOf(d, i) : null).filter(Boolean));
  const drafts = {}; root.querySelectorAll('textarea[id], input[id]:not([type=checkbox]):not([type=file])').forEach(el => { if (!SEARCH_IDS.includes(el.id) && el.value !== el.defaultValue) drafts[el.id] = el.value; });
  const samePage = root.dataset.page === page();
  root.innerHTML = shell(); root.dataset.page = page();
  if (samePage) {
    root.querySelectorAll('details').forEach((d, i) => { if (opened.has(keyOf(d, i))) d.open = true; });
    Object.entries(drafts).forEach(([id, v]) => { const el = document.getElementById(id); if (el) el.value = v; });
  }
  if (keepFocus) { const el = document.getElementById(keepFocus); if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch (e) {} } }
  if (S.offline) { const m = $('#balma-main'), t = STORE.cachedAt(); m && m.insertAdjacentHTML('afterbegin', `<div class="b-context-note x-offline-note">${ic('pause')}<span>${t ? `Hors connexion : tu lis tes données du ${esc(fmtD(t).replace(/ \d{4}$/, ''))} à ${esc(fmtH(t))}. Les modifications reviennent avec le réseau.` : 'Tes données ne répondent pas encore. L’affichage peut être incomplet.'}</span></div>`); }
  afterRender.forEach(f => f()); afterRender.length = 0;
}
const afterRender = [];

/* ============ ACCUEIL ============ */
function vAccueil() {
  const et = S.cfg.etat || {}, rg = S.cfg.reglages || {};
  const objectif = Number(rg.objectifSemaine) || 10, fait = candThisWeek();
  const pistes = S.offres.filter(o => isActiveOffer(o) && !isApplied(o)), pistesO = pistes.filter(o => o.type !== 'spontanee');
  const relDue = S.relances.filter(r => relGroup(r) === 'a_decider');
  const ents = nextEntretiens();
  const top = [...pistes].sort((a, b) => (scoreOf(b) ?? -1) - (scoreOf(a) ?? -1) || String(b.ajouteeLe).localeCompare(String(a.ajouteeLe))).slice(0, 3);
  const reps = [...S.reponses].filter(r => !r.vu).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  // À faire aujourd'hui
  const todo = [];
  if (relDue.length) todo.push({ go: 'relances', t: plural(relDue.length, 'relance à décider', 'relances à décider'), s: relDue.slice(0, 3).map(r => r.employeur).join(', ') + (relDue.length > 3 ? '…' : '') });
  if (reps.length) todo.push({ act: 'allReplies', t: plural(reps.length, 'réponse non lue', 'réponses non lues'), s: reps.slice(0, 3).map(r => r.employeur || r.de).join(', ') + (reps.length > 3 ? '…' : '') });
  pistes.filter(o => { const t = daysTo(o.cloture); return t !== null && t >= 0 && t <= 5; }).forEach(o => { const t = daysTo(o.cloture); todo.push({ offer: o.id, t: t === 0 ? 'Ferme aujourd’hui' : `Ferme dans ${plural(t, 'jour')}`, s: `${o.poste} · ${o.employeur}` }); });
  realEnts().filter(e => { const t = daysTo(e.date); return t !== null && t < 0 && ['Proposé', 'Confirmé', undefined, ''].includes(e.statut); }).forEach(e => todo.push({ go: 'entretiens', t: 'Comment s’est passé ton entretien ?', s: `${e.employeur} · ${fmtD(e.date)}` }));
  pistes.filter(o => hasDocs(o) && (daysFrom((o.docs || {}).faitLe || o.ficheComplete || o.ajouteeLe) ?? 0) >= 3).sort((a, b) => String((a.docs || {}).faitLe || a.ajouteeLe).localeCompare(String((b.docs || {}).faitLe || b.ajouteeLe))).slice(0, 3).forEach(o => { const n = daysFrom((o.docs || {}).faitLe || o.ficheComplete || o.ajouteeLe); todo.push({ offer: o.id, t: `CV et lettre prêts depuis ${plural(n, 'jour')}`, s: `${o.poste} · ${o.employeur}` }); });
  const n30 = S.candidatures.filter(isSans30).length;
  if (n30) todo.push({ act: 'voir30', t: plural(n30, 'candidature sans réponse depuis 30 jours', 'candidatures sans réponse depuis 30 jours'), s: 'Les classer en « Sans réponse » ?' });
  const nNew = pistesO.filter(o => !o.vue).length, nSpN = pistes.filter(o => o.type === 'spontanee' && !o.vue).length;
  if (nNew) todo.push({ go: 'opportunites', otab: 'offres', ofilter: 'nouvelles', t: plural(nNew, 'nouvelle offre à regarder', 'nouvelles offres à regarder'), s: '' });
  if (nSpN) todo.push({ go: 'opportunites', otab: 'spontanees', ofilter: 'toutes', t: plural(nSpN, 'nouvelle candidature spontanée proposée', 'nouvelles candidatures spontanées proposées'), s: '' });
  // voyant de passage manqué
  const last = toDate(et.derniereRecherche || et.dernierPassage), now = new Date();
  const late = last && isWorkday(now) && now.getHours() >= 10 && now.getHours() < 20 && (now - last) / 36e5 > 6;
  // rendez-vous réels
  const rdv = [], seen = new Set();
  const addRdv = r => { const k = r.t + r.s + String(r.d).slice(0, 10); if (!seen.has(k)) { seen.add(k); rdv.push(r); } };
  ents.forEach(e => addRdv({ d: e.date, t: 'Entretien', s: `${e.employeur} · ${e.poste}`, go: 'entretiens', why: e.decision === 'À décider' || e.statut === 'Proposé' ? 'À confirmer' : '' }));
  S.relances.filter(r => relGroup(r) !== 'faites' && r.echeance && daysTo(r.echeance) !== null && daysTo(r.echeance) >= 0 && daysTo(r.echeance) <= 7).forEach(r => addRdv({ d: r.echeance, t: 'Relance', s: `${r.employeur}${r.poste ? ' · ' + r.poste : ''}`, go: 'relances', why: isEmail((r.mail || {}).to) ? 'Mail préparé' : '' }));
  rdv.sort((a, b) => (a.t === 'Entretien' ? 0 : 1) - (b.t === 'Entretien' ? 0 : 1) || String(a.d).localeCompare(String(b.d)));
  // progression 6 semaines
  const weeks = []; const w0 = weekStart();
  for (let i = 5; i >= 0; i--) { const a = new Date(w0); a.setDate(a.getDate() - 7 * i); const b = new Date(a); b.setDate(b.getDate() + 7); weeks.push([a, b]); }
  const cnt = weeks.map(([a, b]) => [S.candidatures.filter(c => { const d = toDate(c.dateEnvoi); return d && d >= a && d < b; }).length, S.reponses.filter(r => { const d = toDate(r.date); return d && d >= a && d < b && REAL_REPLY.includes(r.type) && !r.spam; }).length]);
  const mx = Math.max(1, ...cnt.flat());
  const prochain = nextPassage();
  const hm = s => s ? `${fmtD(s).replace(/ \d{4}$/, '')} à ${fmtH(String(s).replace('T', ' '))}` : '';
  const B = {};
  B.head = `${heading('L’essentiel, au même endroit', 'Bonjour Eli<span class="b-heading-dot">,</span>', 'Un regard sur tes candidatures, tes priorités et la suite de ta recherche.', `<span class="b-today">${ic('calendar-days')}${fmtDL(new Date())}</span>`)}
  ${late ? `<div class="b-context-note x-late">${ic('pause')}<span>Le dernier passage de Claude date du ${esc(hm(et.derniereRecherche || et.dernierPassage))}. Un passage a peut-être sauté.</span></div>` : ''}${(S.cfg.reglages || {}).pause ? `<div class="b-context-note">${ic('pause')}<span>Recherche en pause${(S.cfg.reglages || {}).pauseJusqua ? ` jusqu’au ${esc(fmtD((S.cfg.reglages || {}).pauseJusqua))}` : ''}. Tu la relances dans Réglage.</span></div>` : ''}`;
  B.todo = `<section class="b-panel x-panel x-todo" aria-labelledby="t-todo"><div class="b-section-heading"><h2 id="t-todo">À faire aujourd’hui</h2><span class="b-soft-symbol">${ic('list-checks')}</span></div>
    ${todo.length ? todo.slice(0, 7).map(x => `<button type="button" class="x-todo-row" ${x.offer ? `data-offer="${esc(x.offer)}"` : x.act ? `data-act="${x.act}"` : `data-go="${x.go}"${x.otab ? ` data-otab="${x.otab}" data-ofilter="${x.ofilter}"` : ''}`}><strong>${esc(x.t)}</strong>${x.s ? `<span>${esc(x.s)}</span>` : ''}${ic('chevron-right')}</button>`).join('') : '<p class="x-empty-small">Rien d’urgent aujourd’hui.</p>'}
  </section>${pistes.length < 5 ? lowOffers(pistes.length) : ''}`;
  B.mot = et.mot ? `<p class="x-mot">${esc(et.mot)}</p>` : '';
  B.hero = `<section class="b-dashboard-hero job-banner" aria-label="Objectif Recherche d’emploi"><span>Objectif Recherche d’emploi</span><h2>Un nouveau chapitre à construire.</h2>
    <div class="x-goal"><small>Objectif de la semaine · ${fait} / ${objectif} candidature${objectif > 1 ? 's' : ''}</small><div class="x-goal-bar"><i style="transform:scaleX(${Math.min(1, fait / objectif)})"></i></div></div>
    <img alt="" src="img/bandeau.webp"><button type="button" data-go="opportunites" data-otab="offres" data-ofilter="pistes">Consulter les offres repérées</button></section>`;
  B.stats = `<section class="b-stat-grid" aria-label="Indicateurs de ton suivi">
    ${stat('rose', 'briefcase-business', S.candidatures.filter(c => !isClosedCand(c)).length, 'Mes candidatures', 'Les démarches que je suis', 'candidatures')}
    ${stat('blush', 'compass', pistes.length, 'Mes pistes', pistes.length - pistesO.length ? `${plural(pistesO.length, 'offre')} et ${plural(pistes.length - pistesO.length, 'spontanée')}` : 'Les offres à examiner', 'opportunites')}
    ${stat('dusty', 'calendar-clock', relDue.length, 'Mes relances', 'À décider aujourd’hui ou en retard', 'relances')}
    ${stat('lilac', 'messages-square', ents.length, 'Mes entretiens', 'Les rendez-vous de mon suivi', 'entretiens')}
  </section>`;
  B.rdv = `<section class="b-panel x-panel"><div class="b-section-heading"><h2>Mes rendez-vous</h2><span class="b-soft-symbol">${ic('calendar-clock')}</span></div>
    ${rdv.length ? rdv.slice(0, 6).map(r => `<button type="button" class="x-rdv" data-go="${r.go}"><time>${esc(fmtD(r.d).replace(/ \d{4}$/, ''))}${fmtH(r.d) ? `<small>${fmtH(r.d)}</small>` : ''}</time><span><strong>${esc(r.t)}</strong><span>${esc(r.s)}${r.why ? ' · ' + esc(r.why) : ''}</span></span></button>`).join('') : `<p class="x-empty-small">Aucun rendez-vous dans les prochains jours.</p>`}
  </section>`;
  B.reps = `<section class="b-panel x-panel"><div class="b-section-heading"><h2>Réponses à mes candidatures</h2><span class="job-offer-count">${reps.length} non lue${reps.length > 1 ? 's' : ''}</span></div>
    <p class="b-page-description">${et.gmailVerifie ? `Gmail vérifié le ${esc(hm(et.gmailVerifie))}` : 'Je vérifie tes mails à chaque passage.'}</p>
    ${reps.slice(0, 3).map(replyRow).join('') || `<p class="x-empty-small">Aucune nouvelle réponse.</p>`}
    ${reps.length > 3 ? `<div class="x-more"><button class="b-text-button" data-act="allReplies">Voir les ${reps.length}</button></div>` : ''}
  </section>`;
  B.latest = `<section class="b-panel b-latest-opportunities x-panel" aria-labelledby="t-latest"><div class="b-section-heading"><div><p class="b-mini-label">Les résultats de ta recherche</p><h2 id="t-latest">Les offres repérées pour toi</h2></div><div class="job-offer-tools"><span class="job-offer-count">${pistes.length} à explorer</span></div></div>
    <ul class="b-latest-list">${top.map(latestItem).join('') || '<li class="x-empty-small">Les prochaines offres arrivent au prochain passage.</li>'}</ul>
    <div class="b-panel-footer b-latest-actions"><button type="button" class="job-all-offers" data-go="opportunites" data-otab="offres" data-ofilter="pistes">${pistesO.length ? `Voir les ${plural(pistesO.length, 'offre')}` : 'Ouvrir les opportunités'}</button></div></section>`;
  B.funnel = funnelPanel();
  B.prog = `<section class="b-panel x-panel"><div class="b-section-heading"><h2>Ma progression</h2><span class="b-soft-symbol">${ic('activity')}</span></div>
    <div class="x-chart" role="img" aria-label="Candidatures et réponses des six dernières semaines">${cnt.map(([c, r]) => `<div><i class="c" style="height:${c / mx * 100}%" title="${c} candidatures"><b>${c || ''}</b></i><i class="r" style="height:${r / mx * 100}%" title="${r} réponses"><b>${r || ''}</b></i></div>`).join('')}</div>
    <div class="x-chart-labels">${weeks.map(([a]) => `<span>${a.getDate()} ${MOIS[a.getMonth()]}</span>`).join('')}</div>
    <div class="x-legend"><span><i style="background:#e0cfc8"></i>Candidatures</span><span><i style="background:var(--rose)"></i>Réponses d’un recruteur</span></div></section>`;
  B.passage = `<p class="x-passage">${et.derniereRecherche ? `Dernière recherche : ${esc(hm(et.derniereRecherche))}` : ''}${et.dernierPassage ? `${et.derniereRecherche ? ' · ' : ''}Dernier suivi : ${esc(hm(et.dernierPassage))}` : ''}${prochain ? ` · Prochaine recherche : ${prochain}` : ''}</p>`;
  const order = isPhone() ? ['head', 'todo', 'mot', 'rdv', 'reps', 'latest', 'funnel', 'hero', 'stats', 'prog', 'passage'] : ['head', 'todo', 'mot', 'hero', 'stats', 'funnel', 'rdv', 'reps', 'latest', 'prog', 'passage'];
  return order.map(k => B[k] || '').join('\n');
}
const isPhone = () => window.matchMedia('(max-width: 760px)').matches;
try { window.matchMedia('(max-width: 760px)').addEventListener('change', () => { if (S.ready && page() === 'accueil' && !document.querySelector('#x-modal')) render(); }); } catch (e) {}
function lowOffers(n) {
  return `<div class="x-low" role="note"><strong>${n ? `Plus que ${plural(n, 'offre')} à examiner` : 'Plus aucune offre à examiner'}</strong><span>Pour en recevoir davantage :</span><div class="x-low-acts"><button type="button" class="x-btn" data-go="opportunites" data-otab="vues" data-ofilter="toutes">${ic('arrow-up-right')}Repêcher une annonce</button><button type="button" class="x-btn" data-go="employeurs" data-efilter="proposes">${ic('bookmark')}Surveiller un employeur</button><a class="x-btn" href="https://claude.ai/artifact/YWZLH5pjaSeL87scp3Mfre" target="_blank" rel="noopener">${ic('bell-ring')}Créer une alerte</a></div></div>`;
}
function funnelPanel() {
  const sent = S.candidatures.filter(c => candStatus(c) !== 'abandonnee'); if (!sent.length) return '';
  const n = sent.length, rep = sent.filter(hasRealReply).length, adv = sent.filter(c => ADVANCED.includes(candStatus(c))).length;
  const ent = sent.filter(c => ['entretien', 'reponse_positive', 'embauchee'].includes(candStatus(c))).length, ref = sent.filter(c => candStatus(c) === 'refusee').length;
  const rows = [['Envoyées', n, 'c'], ['Réponse d’un recruteur', rep, 'r'], ['En étude ou plus loin', adv, 'a'], ['Entretiens', ent, 'e'], ['Refus', ref, 'x']];
  return `<section class="b-panel x-panel x-funnel" aria-labelledby="t-funnel"><div class="b-section-heading"><h2 id="t-funnel">Mes candidatures en un coup d’œil</h2><span class="b-soft-symbol">${ic('activity')}</span></div>
    ${rows.map(([l, v, k]) => `<div class="x-fun-row"><span>${l}</span><span class="x-fun-track"><i class="${k}" style="width:${Math.max(v ? 2 : 0, v / n * 100)}%"></i></span><b>${v}</b></div>`).join('')}
    <p class="b-page-description">${ent ? `${Math.round(ent / n * 100)} % de tes candidatures mènent à un entretien.` : `Aucun entretien pour l’instant sur ${plural(n, 'candidature')}.`} Le détail par canal et par famille est dans Bilans.</p>
    <div class="x-more"><button class="b-text-button" data-go="bilans">Voir ce qui marche</button></div></section>`;
}
function nextPassage() {
  if ((S.cfg.reglages || {}).pause) return 'en pause';
  const h = [9, 13, 18], n = new Date();
  for (let i = 0; i < 12; i++) { const d = new Date(n); d.setDate(n.getDate() + i); if (!isWorkday(d)) continue; for (const x of h) { const t = new Date(d); t.setHours(x, 0, 0, 0); if (t > n) return `${i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : fmtD(t)} à ${x} h`; } }
  return '';
}
function stat(tone, icon, val, label, detail, to) {
  return `<button class="b-stat" data-go="${to}"${to === 'opportunites' ? ' data-otab="offres" data-ofilter="pistes"' : ''}><span class="b-stat-icon ${tone}">${ic(icon)}</span><span class="b-stat-heading"><span class="b-stat-value">${val}</span><span class="b-stat-label">${label}</span></span><span class="b-stat-detail">${detail}${ic('chevron-right')}</span></button>`;
}
function replyRow(r) {
  return `<div class="x-reply"><strong>${esc(r.employeur || r.de || 'Recruteur')}</strong>${r.resume ? `<span>${esc(r.resume)}</span>` : `<span>${esc(r.sujet || '')}</span>`}<small>${esc(fmtD(r.date))}${fmtH(r.date) ? ' à ' + fmtH(r.date) : ''}</small>
  <div class="x-links">${r.threadId ? `<a class="x-link" href="https://mail.google.com/mail/u/0/#all/${encodeURIComponent(r.threadId)}" target="_blank" rel="noopener">Lire dans Gmail</a>` : ''}${r.candidature ? `<button class="x-link" data-cand="${esc(r.candidature)}">Candidature</button>` : ''}${r.vu ? '<span class="x-read">Lue</span>' : `<button class="x-link" data-seen="${esc(r.id)}">J’ai lu</button>`}</div></div>`;
}
function latestItem(o) {
  const st = offerStatus(o), sc = scoreOf(o);
  return `<li><button type="button" data-offer="${esc(o.id)}" aria-label="Ouvrir la fiche de ${esc(o.poste)} · ${esc(o.employeur)}"><span class="b-latest-text"><strong>${esc(o.poste)}</strong><span>${esc(o.employeur)}${o.commune ? ' · ' + esc(o.commune) : ''}</span><span class="x-latest-meta"><span class="job-offer-status">${esc(STAGES[st][0])}</span>${sc !== null ? `<span class="x-score">${sc}<small>/100</small></span>` : ''}${isNew(o) ? '<span class="x-tag new">Nouveau</span>' : ''}</span>${facts(o)}${o.manquant ? `<small><span class="job-check-label">À vérifier</span> : ${esc(o.manquant)}</small>` : ''}</span><span class="job-open-icon">${ic('chevron-right')}</span></button></li>`;
}

/* ============ OPPORTUNITÉS ============ */
function offerMatches(o) {
  const f = S.ui.offerFilter, st = offerStatus(o);
  if (S.ui.offerTab === 'spontanees' ? o.type !== 'spontanee' : o.type === 'spontanee') return false;
  if (S.ui.q && !norm(`${o.poste} ${o.employeur} ${o.commune} ${o.famille}`).includes(norm(S.ui.q))) return false;
  if (f === 'toutes') return st !== 'archivee';
  if (f === 'nouvelles') return isActiveOffer(o) && isNew(o);
  if (f === 'pistes') return isActiveOffer(o) && !isApplied(o);
  if (f === 'postulees') return isApplied(o);
  if (f === 'ecartee') return st === 'ecartee' || st === 'archivee' || o.etat === 'cloturee';
  return st === f && isActiveOffer(o);
}
function sortOffers(list) {
  const k = S.ui.offerSort;
  return [...list].sort((a, b) => k === 'score' ? (scoreOf(b) ?? -1) - (scoreOf(a) ?? -1) || String(b.ajouteeLe).localeCompare(String(a.ajouteeLe))
    : k === 'date' ? String(b.ajouteeLe || '').localeCompare(String(a.ajouteeLe || ''))
    : k === 'cloture' ? String(a.cloture || '9999').localeCompare(String(b.cloture || '9999'))
    : k === 'trajet' ? (minutesOf(a.accessibilite || a.trajet) ?? 9999) - (minutesOf(b.accessibilite || b.trajet) ?? 9999) || (scoreOf(b) ?? -1) - (scoreOf(a) ?? -1)
    : String(a.commune || '').localeCompare(String(b.commune || ''), 'fr'));
}
function vOpportunites() {
  if (S.ui.offerTab === 'surveiller') return opportunitiesHead() + vWatch();
  if (S.ui.offerTab === 'vues') return opportunitiesHead() + vVues();
  const spont = S.ui.offerTab === 'spontanees';
  const base = S.offres.filter(o => spont ? o.type === 'spontanee' : o.type !== 'spontanee');
  const counts = Object.fromEntries(OFFER_FILTERS.map(([k]) => { const save = S.ui.offerFilter; S.ui.offerFilter = k; const q = S.ui.q; S.ui.q = ''; const n = S.offres.filter(offerMatches).length; S.ui.offerFilter = save; S.ui.q = q; return [k, n]; }));
  const list = sortOffers(S.offres.filter(offerMatches));
  const board = S.ui.offerView === 'colonnes';
  const act = base.filter(o => isActiveOffer(o) && !isApplied(o));
  const kpis = `<div class="x-kpis x-kpis-line"><div class="x-kpi"><b>${act.length}</b><span>${spont ? 'pistes à examiner' : 'à examiner'}</span></div><div class="x-kpi"><b>${act.filter(isNew).length}</b><span>nouvelles</span></div><div class="x-kpi"><b>${act.filter(hasDocs).length}</b><span>CV et lettre prêts</span></div><div class="x-kpi"><b>${base.filter(isApplied).length}</b><span>postulées</span></div></div>`;
  const sortSel = `<label class="b-filter x-sort">${ic('list-filter')}<select id="sort-offres" aria-label="Trier"><option value="score" ${S.ui.offerSort === 'score' ? 'selected' : ''}>Meilleur score</option><option value="date" ${S.ui.offerSort === 'date' ? 'selected' : ''}>Plus récentes</option><option value="cloture" ${S.ui.offerSort === 'cloture' ? 'selected' : ''}>Clôture proche</option><option value="trajet" ${S.ui.offerSort === 'trajet' ? 'selected' : ''}>Trajet le plus court</option><option value="commune" ${S.ui.offerSort === 'commune' ? 'selected' : ''}>Commune</option></select>${ic('chevron-down')}</label>`;
  const OCOLS = [['a_consulter', 'À consulter', o => ['a_consulter', 'piste'].includes(offerStatus(o))], ['compatible', 'Compatibles', o => offerStatus(o) === 'compatible'], ['surveillee', 'Surveillées', o => offerStatus(o) === 'surveillee'], ['envoyee', 'Postulées', o => ['envoyee', 'etude'].includes(offerStatus(o))], ['entretien', 'Entretien et réponses', o => ['reponse_positive', 'entretien', 'embauchee'].includes(offerStatus(o))], ['ecartee', 'Écartées', o => ['ecartee', 'refus'].includes(offerStatus(o))]];
  const q = norm(S.ui.q || ''), qok = o => !q || norm(`${o.poste} ${o.employeur} ${o.commune} ${o.famille}`).includes(q);
  const empty = S.ui.offerFilter === 'nouvelles' ? ['Rien de nouveau depuis ta dernière visite', 'Les offres déjà ouvertes sont dans « À examiner ».'] : S.ui.offerFilter === 'pistes' && !spont ? ['Aucune offre à examiner', 'Les prochaines arrivent à la prochaine recherche (' + nextPassage() + ').'] : spont ? ['Les pistes spontanées arrivent bientôt', 'Je te propose des employeurs à contacter au passage de 9 h.'] : ['Rien dans ce filtre', 'Change de pastille pour voir les autres offres.'];
  return `${opportunitiesHead()}${kpis}
  <div class="b-toolbar"><label class="b-search">${ic('search')}<input id="q-offres" placeholder="Rechercher un poste, un employeur…" value="${esc(S.ui.q)}"></label>
    ${sortSel}
    <button class="b-button b-button-secondary" data-act="addOffer">${ic('pencil-line')}Ajouter</button>
    <div class="b-layout-switch"><button class="${board ? '' : 'selected'}" data-oview="cartes" aria-label="Vue en liste">${ic('list')}</button><button class="${board ? 'selected' : ''}" data-oview="colonnes" aria-label="Vue en grille par étape">${ic('layout-grid')}</button></div></div>
  ${board ? `<div class="x-board">${OCOLS.map(([k, l, fn]) => { const items = sortOffers(base.filter(o => o.etat !== 'cloturee' && offerStatus(o) !== 'archivee' && fn(o) && qok(o))); return `<div class="x-col" data-ocol="${k}"><h3>${l}<span>${items.length}</span></h3>${items.map(o => offerCard(o, true)).join('') || '<p class="x-empty-small">Rien ici</p>'}</div>`; }).join('')}</div>`
  : `<div class="x-chips" role="group" aria-label="Filtrer">${OFFER_FILTERS.filter(([k]) => !(spont && ['nouvelles', 'compatible'].includes(k))).map(([k, l]) => `<button class="x-chip ${S.ui.offerFilter === k ? 'on' : ''}" data-ofilter="${k}">${spont && k === 'postulees' ? 'Envoyées' : l}<b>${counts[k]}</b></button>`).join('')}</div>
  <div class="b-results-line"><span>${plural(list.length, spont ? 'piste spontanée' : 'opportunité', spont ? 'pistes spontanées' : 'opportunités')}</span></div>
  ${list.length ? `<div class="x-cards">${list.map(o => offerCardSwipe(o)).join('')}</div>` : `<div class="b-empty"><span class="b-empty-icon">${ic('compass')}</span><h3>${empty[0]}</h3><p>${empty[1]}</p></div>`}`}`;
}
function opportunitiesHead() {
  const nSp = S.offres.filter(o => o.type === 'spontanee' && isActiveOffer(o) && !isApplied(o)).length, nV = S.vues.filter(v => !v.repechee).length;
  const tab = (k, l, n) => `<button class="${S.ui.offerTab === k ? 'active' : ''}" data-otab="${k}">${l}${n ? ` <span class="x-tabn">${n}</span>` : ''}</button>`;
  return `${heading('Des pistes qui te ressemblent', 'Opportunités', 'Examine les offres, retrouve leurs conditions et choisis celles que tu veux approfondir.')}
  <div class="b-tabs b-opportunity-tabs x-tabs-scroll" role="group">${tab('offres', 'Offres')}${tab('spontanees', 'Spontanées', nSp)}${tab('vues', 'Vues et écartées', nV)}${tab('surveiller', 'À surveiller')}</div>`;
}
function offerCard(o, compact) {
  const st = offerStatus(o), sc = scoreOf(o), dc = daysTo(o.cloture), applied = isApplied(o), spont = o.type === 'spontanee';
  const tags = [];
  if (isNew(o)) tags.push(['new', 'Nouveau']);
  if (hasDocs(o)) tags.push(['ready', 'CV et lettre prêts']);
  if (o.lienAVerifier) tags.push(['move', 'Lien à vérifier']);
  if (o.bouge) tags.push(['move', o.bouge]);
  if (dc !== null && dc >= 0 && dc <= 5) tags.push(['move', dc === 0 ? 'Ferme aujourd’hui' : `Ferme dans ${dc} j`]);
  const canApply = !applied && !['ecartee', 'archivee', 'refus'].includes(st) && o.etat !== 'cloturee';
  if (canApply) negoTags(o).slice(0, compact ? 1 : 3).forEach(t => tags.push(['nego', t]));
  if (!compact && o.trouvePar) tags.push([o.trouvePar === 'Claude' ? 'src-claude' : '', `${o.trouvePar}${o.site ? ' · ' + o.site : ''}`]);
  const tr = minutesOf(o.accessibilite || o.trajet); if (!compact && tr !== null && S.ui.offerSort === 'trajet') tags.push(['', `Trajet ${tr} min`]);
  return `<article class="x-card x-ocard" data-offer="${esc(o.id)}" ${compact ? 'draggable="true"' : ''} tabindex="0" aria-label="${esc(o.poste)} chez ${esc(o.employeur)}"><span class="x-card-top"><span><strong>${esc(o.poste)}</strong><span class="x-sub" style="display:block">${esc(o.employeur)}${o.commune ? ' · ' + esc(o.commune) : ''}</span></span>${sc !== null ? `<span class="x-score">${sc}<small>/100</small></span>` : ''}</span>
  ${compact ? '' : facts(o)}<span class="x-tags">${tags.map(([c, t]) => `<span class="x-tag ${c}">${esc(t)}</span>`).join('')}</span>
  <span class="x-card-foot">${badge(st, STAGES)}<span class="x-wait">${o.ajouteeLe ? 'Repérée le ' + esc(fmtD(o.ajouteeLe)) : ''}</span></span>
  ${st === 'ecartee' && o.motifEcart ? `<span class="x-wait">Écartée : ${esc(o.motifEcart)}</span>` : ''}
  <span class="x-card-actions">${canApply ? `<button type="button" class="x-btn primary" data-oapply="${esc(o.id)}">${ic('send')}${spont ? 'Envoyer ma candidature' : 'Postuler'}</button>` : applied ? `<span class="x-tag ready">${ic('check')} ${spont ? 'Envoyée' : 'Postulée'}</span>` : ''}<button type="button" class="x-btn" data-offer="${esc(o.id)}">${ic('file-text')}Voir la fiche</button></span></article>`;
}
function offerCardSwipe(o) {
  const st = offerStatus(o), ok = !isApplied(o) && !['ecartee', 'archivee', 'refus'].includes(st) && o.etat !== 'cloturee';
  if (!ok) return offerCard(o);
  return `<div class="x-swipe" data-swipe="${esc(o.id)}"><div class="x-swipe-bg" aria-hidden="true"><span class="r">${ic('bookmark')}${st === 'surveillee' ? 'Ne plus surveiller' : 'Surveiller'}</span><span class="l">${ic('x')}Écarter</span></div>${offerCard(o)}</div>`;
}
const NEGO = [[/salaire/i, 'Salaire à négocier'], [/heure|horaire|temps de travail/i, 'Horaires à voir'], [/dipl/i, 'Diplôme à discuter'], [/exp[ée]rience/i, 'Expérience à discuter'], [/anglais|langue/i, 'Anglais demandé'], [/logiciel/i, 'Logiciel à apprendre'], [/samedi|week-?end/i, 'Samedi à voir']];
function negoTags(o) {
  const out = [];
  (Array.isArray(o.criteres) ? o.criteres : []).filter(c => c && c.etat === 'verifier' && !(/salaire/i.test(String(c.nom || '')) && (!String(o.salaire || '').trim() || /non (publi|commun|pr[ée]cis)|inconnu|pas publi/i.test(String(c.detail || ''))))).forEach(c => { const m = NEGO.find(([re]) => re.test(String(c.nom || ''))); if (m && !out.includes(m[1])) out.push(m[1]); });
  if (!out.includes('Salaire à négocier') && /sous ton minimum/i.test(netHint(o.salaire))) out.unshift('Salaire à négocier');
  return out;
}
function minutesOf(txt) {
  const s = String(txt || ''); if (!s) return null;
  const vals = [];
  s.replace(/(\d+)\s*h\s*(\d{1,2})?(?!\s*\/)(?![\d])/gi, (m, h, mn) => { if (!/h\s*\/|heures?\b/i.test(m)) vals.push(+h * 60 + (+mn || 0)); return m; });
  s.replace(/(\d+)\s*(?:à\s*\d+\s*)?min/gi, (m, a) => { vals.push(+a); return m; });
  const v = vals.filter(n => n > 0 && n < 300); return v.length ? Math.min(...v) : null;
}
function vWatch() {
  const w = S.employeurs.filter(e => e.surveille);
  return `<p class="b-page-description" style="margin:6px 0 14px">Je regarde leur page recrutement à chaque recherche et je te préviens dès qu’ils publient.</p>
  ${propBanner()}
  ${w.length ? `<div class="x-cards">${w.map(empCard).join('')}</div>` : `<div class="b-empty"><span class="b-empty-icon">${ic('bookmark')}</span><h3>Aucune entreprise surveillée</h3><p>Dans Employeurs, appuie sur « Surveiller » pour en ajouter.</p></div>`}
  <div class="x-more"><button class="b-button b-button-secondary" data-go="employeurs">Ouvrir le répertoire</button></div>`;
}
function vVues() {
  const q = norm(S.ui.q || '');
  const list = [...S.vues].filter(v => !q || norm(`${v.poste} ${v.employeur} ${v.commune} ${v.motif}`).includes(q)).sort((a, b) => String(b.vueLe || '').localeCompare(String(a.vueLe || '')));
  return `<p class="b-page-description" style="margin:6px 0 14px">Les annonces que j’ai vues mais écartées, avec la raison. Si l’une t’intéresse quand même, repêche-la : elle passe dans tes offres et je prépare sa fiche au suivi suivant.</p>
  <div class="b-toolbar"><label class="b-search">${ic('search')}<input id="q-offres" placeholder="Rechercher un poste, un motif…" value="${esc(S.ui.q)}"></label></div>
  ${list.length ? `<div class="x-cards">${list.map(v => `<div class="x-card" style="cursor:default"><span class="x-card-top"><span><strong>${esc(v.poste)}</strong><span class="x-sub" style="display:block">${esc(v.employeur || '')}${v.commune ? ' · ' + esc(v.commune) : ''}</span></span></span>
    <span class="x-tags"><span class="x-tag move">${esc(v.motif || 'Écartée')}</span>${v.site ? `<span class="x-tag">${esc(v.site)}</span>` : ''}${v.repechee ? '<span class="x-tag ready">Repêchée</span>' : ''}</span>
    <span class="x-wait">${v.vueLe ? 'Vue le ' + esc(fmtD(v.vueLe)) : ''}</span>
    <span class="x-card-actions">${safeUrl(v.url) ? `<a class="x-btn" href="${esc(v.url)}" target="_blank" rel="noopener">${ic('external-link')}Voir l’annonce</a>` : ''}${v.repechee ? '' : `<button type="button" class="x-btn primary" data-repecher="${esc(v.id)}">${ic('arrow-up-right')}Repêcher</button>`}</span></div>`).join('')}</div>`
  : `<div class="b-empty"><span class="b-empty-icon">${ic('eye')}</span><h3>Rien d’écarté pour l’instant</h3><p>Les annonces écartées à la recherche s’afficheront ici avec leur motif.</p></div>`}`;
}
async function repecher(id) {
  const v = S.vues.find(x => x.id === id); if (!v) return;
  const oid = 'OPP-REP-' + id.replace(/^OPP-/, '').slice(0, 60);
  if (await save('offres/' + oid, { poste: v.poste, employeur: v.employeur || '', commune: v.commune || '', url: v.url || '', site: v.site || '', source: v.source || v.site || '', statut: 'a_consulter', trouvePar: 'Eli', ajouteeLe: iso(new Date()), vue: true, aVerifier: true, manquant: 'Repêchée : écartée pour « ' + (v.motif || '') + ' »', historique: [{ date: nowIso(), ev: 'Offre repêchée par toi', note: v.motif || '', par: 'Eli' }] })) {
    await patch('vues/' + id, { repechee: true });
    toast('Repêchée : je prépare sa fiche au prochain suivi');
  }
}

/* --- Fiche offre (reprise du modèle d'Eli) --- */
function openOffer(id) {
  const o = S.offres.find(x => x.id === id); if (!o) return toast('Cette offre n’existe plus dans ton suivi.');
  if (!o.vue) patch('offres/' + o.id, { vue: true, nouveau: false });
  renderSheet(o, null);
}
function linkedOffer(c) {
  return S.offres.find(o => o.id === c.offreId) || S.offres.find(o => norm(o.employeur) === norm(c.entreprise) && norm(o.poste) === norm(c.poste)) || null;
}
function histDate(d) {
  if (!d) return '';
  const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/) || String(d).match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (!m) return String(d);
  const [y, mo, da] = m[1].length === 4 ? [+m[1], +m[2], +m[3]] : [+m[3], +m[2], +m[1]];
  return `${da} ${MOIS[mo - 1]}${y !== new Date().getFullYear() ? ' ' + y : ''}`;
}
const MOTIFS = ['Salaire', 'Trajet', 'Missions', 'Contrat', 'Horaires', 'Autre'];
function renderSheet(o0, c) {
  const isCand = !!c, offre = isCand ? linkedOffer(c) : o0;
  const o = isCand ? { ...(offre || {}), id: offre ? offre.id : '', poste: c.poste || (offre || {}).poste, employeur: c.entreprise || (offre || {}).employeur, commune: c.lieu || (offre || {}).commune, contrat: c.contrat || (offre || {}).contrat, salaire: c.salaire || (offre || {}).salaire, url: safeUrl(c.url) ? c.url : (offre || {}).url, email: (offre || {}).email || (/@/.test(c.contact || '') ? c.contact : ''), contact: (offre || {}).contact || (!/@/.test(c.contact || '') ? c.contact : ''), source: (offre || {}).source || c.via, ajouteeLe: c.dateEnvoi || (offre || {}).ajouteeLe, notes: c.mesNotes || '', analyse: [c.notes, c.suivi].filter(Boolean).join('\n\n') || (offre || {}).analyse, ...Object.fromEntries(['missions', 'horaires', 'heures', 'teletravail', 'profilDemande', 'avantages', 'famille', 'reference', 'sourcesLiens', 'publiee', 'cloture', 'lien', 'actions', 'questions', 'accessibilite', 'employeurId'].filter(k => c[k] !== undefined && c[k] !== '' && c[k] !== null).map(k => [k, c[k]])), ...(c.contactRecruteur ? { contact: c.contactRecruteur } : {}), ...(c.emailRecruteur ? { email: c.emailRecruteur } : {}) } : o0;
  const st = offerStatus(o), applied = isApplied(o), sc = scoreOf(o);
  const cst = isCand ? candStatus(c) : null;
  const rels = isCand ? S.relances.filter(r => r.candidature === c.id) : [];
  const others = candsForEmployer(o.employeur, o.employeurId).filter(x => !isCand || x.id !== c.id);
  const missions = Array.isArray(o.missions) ? o.missions : String(o.missions || '').split(/\s*;\s*|\n|\.\s+(?=[A-ZÉÈÀ])|,\s+(?![^()]*\))(?=[^\d])/).map(x => x.trim().replace(/\.$/, '')).filter(Boolean).map(x => x.charAt(0).toUpperCase() + x.slice(1));
  const actions = o.actions || (o.manquant ? [{ t: o.manquant, done: false }] : []);
  const hist = isCand ? [...(c.historique || [])] : [...(o.historique || [])]; if (!hist.length) hist.push(isCand ? { date: c.dateEnvoi, ev: 'Candidature envoyée', note: c.via || '' } : { date: o.ajouteeLe, ev: 'Offre repérée' });
  const docs = o.docs || {};
  const formShown = (Array.isArray(o.formulaire) ? o.formulaire : []).map(f => ({ ...(f || {}) })); // réponses affichées (mises à jour après une modification)
  // champs : on montre ce qui est connu, on regroupe ce qui manque
  const hor = (() => { const t = [o.horaires || o.joursHoraires, o.heures && !/\d\s*h\s*(\/|par)\s*sem/i.test(o.horaires || o.joursHoraires || '') ? o.heures + ' h/sem.' : ''].filter(Boolean).join(' · '); if (!t) return ''; const parts = t.split(/\s*[,;·]\s*(?![^()]*\))/).map(x => x.trim()).filter(Boolean); return parts.length > 1 ? `<ul class="x-dots">${parts.map(x => `<li>${esc(x.charAt(0).toUpperCase() + x.slice(1))}</li>`).join('')}</ul>` : esc(t); })();
  const dates = (() => { const d = daysTo(o.cloture); const parts = []; if (o.publiee) parts.push('Publiée le ' + fmtD(o.publiee)); if (o.cloture) parts.push('Clôture le ' + fmtD(o.cloture) + (d === null ? '' : d < 0 ? ' (date passée)' : d === 0 ? ' (aujourd’hui)' : ` (dans ${d} j)`)); return parts.join('\n'); })();
  const refHtml = (() => { const links = (Array.isArray(o.sourcesLiens) ? o.sourcesLiens : []).filter(l => safeUrl(l.url)); if (!links.length && safeUrl(o.url)) links.push({ nom: o.site || '', url: o.url }); const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'Lien'; } }; const txt = [o.reference ? 'Réf. ' + o.reference : '', o.source].filter(Boolean).join(' · '); return (txt ? `<span class="x-ref-txt">${esc(txt)}</span>` : '') + (links.length ? `<span class="x-ref-links">${links.map(l => `<a class="x-btn" href="${esc(l.url)}" target="_blank" rel="noopener">${ic('external-link')}${esc(l.nom || host(l.url))}</a>`).join('')}</span>` : ''); })();
  const F = [
    ['briefcase-business', 'Contrat', o.contrat ? esc(o.contrat) : ''], ['wallet', 'Salaire', o.salaire ? esc(o.salaire) + netHint(o.salaire) : ''], ['clock3', 'Horaires', hor, 'er-horaires'],
    ['route', 'Accessibilité', o.accessibilite ? esc(o.accessibilite) : ''], ['house', 'Télétravail', o.teletravail ? esc(o.teletravail) : ''], ['calendar-days', 'Dates', dates ? `<span class="x-pre">${esc(dates)}</span>` : ''],
    ['graduation-cap', 'Profil demandé', o.profilDemande ? esc(o.profilDemande) : ''], ['gift', 'Avantages', o.avantages ? esc(o.avantages) : ''], ['shapes', 'Famille de métier', o.famille ? esc(o.famille) : ''],
    ['user-round', 'Contact recruteur', o.contact || o.email ? esc([o.contact, o.email].filter(Boolean).join(' · ')) + contactBtns(o) : ''], ['hash', 'Référence et source', refHtml, 'er-ref']];
  const ASK = ['Contrat', 'Salaire', 'Horaires', 'Télétravail', 'Profil demandé', 'Avantages', 'Contact recruteur'];
  const missing = F.filter(f => !f[2] && ASK.includes(f[1])).map(f => f[1].toLowerCase());
  const lien = sentences(o.lien);
  const fixedActions = !isCand && !applied ? (st === 'ecartee' ? `<button type="button" class="b-button b-button-primary" data-choice="a_consulter">Remettre dans mes pistes</button>` : `<button type="button" class="b-button b-button-primary" data-apply>${o.type === 'spontanee' ? 'Envoyer ma candidature' : 'Postuler'}</button><button type="button" class="x-btn" data-choice="${st === 'surveillee' ? 'a_consulter' : 'surveillee'}">${ic('bookmark')}${st === 'surveillee' ? 'Ne plus surveiller' : 'Surveiller'}</button><button type="button" class="x-btn" data-ecarter>${ic('x')}Écarter</button>`) : '';
  const html = `<div class="er-device"><div class="er-window" data-palette="rose"><div class="er-dialog b-detail">
  <header class="b-detail-header"><div><div class="x-path-line"><nav class="site-path"><button type="button" data-close>${isCand ? 'Candidatures' : 'Opportunités'}</button>${ic('chevron-right')}<span>Fiche</span></nav>
    <details class="b-employer-history"><summary><span>${esc(o.employeur)}</span>${ic('chevron-down')}</summary><section><h3>Mes autres candidatures chez cet employeur</h3>${others.length ? `<ul>${others.map(x => `<li>${esc([x.poste, fmtD(x.dateEnvoi), CAND[candStatus(x)][0]].filter(Boolean).join(' · '))}</li>`).join('')}</ul>` : '<p>Aucune autre candidature enregistrée pour cette entreprise.</p>'}</section></details></div>
    <h2 id="balma-detail-title">${esc(o.poste)}</h2>
    <div class="b-detail-heading-meta">${isCand ? badge(cst, CAND) : badge(st, STAGES)}<span class="er-place-date">${o.commune ? `<span class="er-meta-pair">${ic('map-pin')}${esc(o.commune)}</span>` : ''}<span class="er-meta-pair">${ic('calendar-days')}${esc(fmtD(o.ajouteeLe || o.publiee))}</span></span></div></div>
    <button type="button" class="b-icon-btn" data-close aria-label="Fermer">${ic('x')}</button></header>
  <div class="b-detail-body"><section class="b-detail-main">
    <div class="er-facts"><h3>Les informations du suivi</h3><dl class="b-detail-fields">
      ${missions.length ? `<div class="er-missions"><dt>${ic('list-checks')}Missions</dt><dd><ul>${missions.map(m => `<li>${esc(m)}</li>`).join('')}</ul></dd></div>` : ''}
      ${F.filter(f => f[2]).map(([i, l, v, cls]) => `<div${cls ? ` class="${cls}"` : ''}><dt>${ic(i)}${l}</dt><dd>${v}</dd></div>`).join('')}
      ${missing.length ? `<div class="x-ask"><dt>${ic('messages-square')}À demander</dt><dd>${esc(missing.join(', ').replace(/^./, x => x.toUpperCase()))}</dd></div>` : ''}
      ${o.analyse || o.note ? `<div class="er-extra-notes"><dt>${ic('notebook-pen')}Note en plus</dt><dd>${esc(o.note || o.analyse)}</dd></div>` : ''}
    </dl></div>
    ${sc !== null ? `<div class="x-scorebox"><div class="x-scorehead"><b>${sc}</b><span>/100 · ${sc >= 90 ? 'Exceptionnelle' : sc >= 80 ? 'Excellente' : sc >= 65 ? 'Bonne' : sc >= 50 ? 'Secondaire' : 'Faible'}</span></div>
      <div class="x-bars">${SCORE_PARTS.map(([k, l, max]) => { const v = Number((o.score || {})[k]); return isNaN(v) ? '' : `<div class="x-bar"><span>${l}</span><span class="x-track"><i style="width:${Math.min(100, v / max * 100)}%"></i></span><span>${v}/${max}</span></div>`; }).join('')}</div></div>` : ''}
    ${(o.criteres || []).length ? `<div class="er-facts" style="margin-top:16px"><h3>Mes critères</h3><ul class="x-crit">${o.criteres.map(cr => `<li><span class="${esc(cr.etat)}">${ic(cr.etat === 'ok' ? 'list-checks' : cr.etat === 'bloquant' ? 'x' : 'eye')}</span><span><strong>${esc(cr.nom)}</strong>${cr.detail ? `<small>${esc(cr.detail)}</small>` : ''}</span></li>`).join('')}</ul></div>` : ''}
    <div class="b-detail-links"><h3>Documents et liens</h3>
      ${safeUrl(o.url) ? `<a class="x-linkcard" href="${esc(o.url)}" target="_blank" rel="noopener noreferrer"><span class="x-lc-ic">${ic('external-link')}</span><span class="x-lc-tx"><b>Voir l’annonce${o.lienAVerifier ? ' (lien à vérifier)' : ''}</b><small>${esc((() => { try { return new URL(o.url).hostname.replace(/^www\./, ''); } catch (e) { return 'Site de l’offre'; } })())}</small></span>${ic('chevron-right')}</a>` : ''}
      ${trajetCard(o)}
      ${isCand && (c.docsEnvoyes || []).length ? `<p class="x-sent-line">${ic('check')}<span>Envoyé avec la candidature : ${esc(sentLabel(c.docsEnvoyes))}</span></p>` : ''}
      ${!isCand || hasDoc(o, 'cv') ? docLine(o, 'cv', 'file-pen-line', 'CV adapté') : ''}
      ${!isCand || hasDoc(o, 'ats') ? docLine(o, 'ats', 'file-text', 'CV version ATS (sites de recrutement)') : ''}
      ${!isCand || hasDoc(o, 'lettre') ? docLine(o, 'lettre', 'file-text', 'Lettre de motivation adaptée') : ''}
      ${o.mail && o.mail.corps ? `<div class="er-doc">${ic('messages-square')}<span>Message d’accompagnement<small>${esc(o.mail.objet || '')}</small></span></div><div class="x-docrow"><button class="x-btn" data-copy="mail">${ic('file-text')}Copier le message</button></div>` : ''}
      ${o.id ? formZone(o, formShown) : ''}
      ${safeUrl(docs.dossierDrive) ? `<a class="x-linkcard" href="${esc(docs.dossierDrive)}" target="_blank" rel="noopener"><span class="x-lc-ic">${ic('folder-open')}</span><span class="x-lc-tx"><b>Dossier de la candidature</b><small>Google Drive · ${['cv', 'ats', 'lettre'].filter(k => hasDoc(o, k)).map(k => ({ cv: 'CV', ats: 'CV ATS', lettre: 'lettre' })[k]).join(', ').replace(/, ([^,]*)$/, ' et $1') || 'tes documents'}</small></span>${ic('chevron-right')}</a>` : ''}
      <div id="x-doc-preview"></div>
    </div>
  </section>
  <aside class="b-detail-aside">
    ${isCand ? `<section class="b-choice-editor x-status-zone"><h3>Statut de ma candidature</h3>
      <p class="x-status-now">${badge(cst, CAND)}${(hist[hist.length - 1] || {}).date ? `<small>Depuis le ${esc(fmtD(hist[hist.length - 1].date))}</small>` : ''}</p>
      <p class="x-status-help">${ic('refresh-cw')}Je le mets à jour automatiquement quand un mail du recruteur arrive. Tu peux aussi le changer ici.</p>
      <label for="c-st">Nouveau statut</label><select id="c-st">${Object.entries(CAND).map(([k, [l]]) => `<option value="${k}" ${k === cst ? 'selected' : ''}>${l}</option>`).join('')}</select>
      ${motifGroups(c, cst)}
      <label for="c-date">Date</label><input id="c-date" type="date" value="${iso(new Date())}">
      <label for="c-com">Commentaire</label><input id="c-com" placeholder="Appel de la RH, entretien proposé le 12/12">
      <button type="button" class="b-button b-button-primary" data-cst style="width:100%;margin-top:12px">Mettre à jour le statut</button>
      ${exchZone()}
      <button type="button" class="x-del-link" data-cdel>Supprimer la candidature</button></section>
    <section class="b-choice-editor x-cand-mails"><h3>Mails</h3>${(c.gmailThreads || []).length ? c.gmailThreads.map(t => `<a class="x-linkcard" href="https://mail.google.com/mail/u/0/#all/${encodeURIComponent(t.id)}" target="_blank" rel="noopener"><span class="x-lc-ic">${ic('messages-square')}</span><span class="x-lc-tx"><b>${esc(t.sujet || 'Échange')}</b><small>${esc([t.de, fmtD(t.date)].filter(Boolean).join(' · '))}</small></span>${ic('chevron-right')}</a>`).join('') : '<p class="x-empty-small">Aucun mail relié pour l’instant.</p>'}
      ${rels.length ? `<h4 class="x-mini-title">Relances</h4>${rels.map(r => `<p class="x-rel-line">${esc(fmtD(r.echeance || r.dateEnvoi))} · ${esc({ a_decider: 'À décider', a_venir: 'À venir', faites: 'Faite' }[relGroup(r)])}</p>`).join('')}` : ''}</section>`
    : applied ? `<section class="b-choice-editor"><h3>Mon choix</h3><p>${badge(st, STAGES)}</p>${(() => { const cc = S.candidatures.find(x => x.offreId === o.id) || S.candidatures.find(x => linkedOffer(x) === o); return cc ? `<button type="button" class="b-button b-button-secondary" data-opencand="${esc(cc.id)}" style="width:100%;margin-top:8px">Voir ma candidature</button>` : ''; })()}</section>`
    : `<section class="b-choice-editor x-choice"><h3>Mon choix</h3>${st === 'ecartee' ? `<p class="x-status-now">${badge(st, STAGES)}${o.motifEcart ? `<small>${esc(o.motifEcart)}</small>` : ''}</p>` : ''}<div class="er-actions x-choice-btns">${fixedActions}</div></section>`}
    ${lien.length || actions.length || (o.questions || []).length ? `<section class="er-next"><h3>Prochaine étape</h3>
      ${lien.length ? `<section class="er-rubric"><h4>${ic('compass')}Lien avec moi</h4><ul class="x-bul">${lien.map(l => `<li>${esc(l)}</li>`).join('')}</ul></section>` : ''}
      ${actions.length ? `<section class="er-rubric x-actions"><h4>${ic('list-checks')}Actions à faire<small>${actions.filter(a => a.done).length} sur ${actions.length} faite${actions.filter(a => a.done).length > 1 ? 's' : ''}</small></h4><div class="x-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${actions.length}" aria-valuenow="${actions.filter(a => a.done).length}"><i style="width:${Math.round(actions.filter(a => a.done).length / actions.length * 100)}%"></i></div>${actions.map((a, i) => `<label class="x-task"><input type="checkbox" data-task="${i}" ${a.done ? 'checked' : ''}><span class="x-box" aria-hidden="true">${ic('check')}</span><span class="x-task-t">${esc(a.t)}</span></label>`).join('')}</section>` : ''}
      ${(o.questions || []).length ? `<section class="er-rubric"><h4>${ic('messages-square')}Les questions à poser</h4><ul class="x-qs">${o.questions.map(q => `<li><span>?</span>${esc(q)}</li>`).join('')}</ul></section>` : ''}
    </section>` : ''}
    ${isCand || o.id ? notesZone(o.notes) : ''}
    <section class="b-note-editor er-history"><div class="er-history-title"><h3>Historique</h3></div><ul class="er-log">${histItems(hist)}</ul></section>
  </aside></div>
  ${fixedActions ? `<div class="x-sticky-actions">${fixedActions}</div>` : ''}
</div></div></div>`;
  closeModal();
  const d = document.createElement('dialog'); d.className = 'b-dialog er-live-modal'; d.id = 'x-modal'; d.innerHTML = html;
  document.body.appendChild(d); d.tabIndex = -1; d.showModal(); d.focus();
  if (isCand && window.matchMedia('(max-width: 1000px)').matches) { const z = d.querySelector('.x-status-zone'), m = d.querySelector('.b-detail-main'); if (z && m) m.prepend(z); }
  d.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
  d.addEventListener('input', e => { if (e.target.matches && e.target.matches('.x-frm-ta')) growTa(e.target); if (e.target.id === 'x-exch-t') $('.x-exch-msg', d).innerHTML = ''; });
  d.addEventListener('change', e => {
    if (e.target.id === 'c-st') return showMotifs(d, e.target.value);
    if (e.target.id === 'x-notes') return notesSave(d, isCand ? 'candidatures/' + c.id : 'offres/' + o.id, isCand ? 'mesNotes' : 'notes');
  });
  d.addEventListener('click', async e => {
    const t = e.target.closest('button, input[type=checkbox]'); if (!t) { if (e.target === d) closeModal(); return; }
    if (t.hasAttribute('data-close')) return closeModal();
    if (t.hasAttribute('data-notesave')) return notesSave(d, isCand ? 'candidatures/' + c.id : 'offres/' + o.id, isCand ? 'mesNotes' : 'notes');
    if (t.dataset.motif) { t.closest('.x-chips').querySelectorAll('[data-motif]').forEach(x => x.classList.toggle('on', x === t && !x.classList.contains('on'))); return; }
    if (t.hasAttribute('data-exch')) { const f = $('.x-exch-form', d); f.hidden = !f.hidden; if (!f.hidden) $('#x-exch-t', d).focus(); return; }
    if (t.dataset.exchtype) { t.closest('.x-chips').querySelectorAll('[data-exchtype]').forEach(x => x.classList.toggle('on', x === t)); return; }
    if (t.hasAttribute('data-exchcancel')) { $('.x-exch-form', d).hidden = true; $('#x-exch-t', d).value = ''; return; }
    if (t.hasAttribute('data-exchsave')) return exchSave(d, c, t);
    if (t.dataset.opencand) { closeModal(); return openCand(t.dataset.opencand); }
    if (t.hasAttribute('data-cdel')) { t.textContent = 'Confirmer la suppression'; t.removeAttribute('data-cdel'); t.setAttribute('data-cdel2', ''); return; }
    if (t.hasAttribute('data-cdel2')) { try { await S.db.doc('candidatures/' + c.id).delete(); for (const r of rels.filter(r => relGroup(r) !== 'faites')) await patch('relances/' + r.id, { statut: 'annulee', motif: 'Candidature supprimée' }); if (offre && isApplied(offre)) await patch('offres/' + offre.id, { statut: 'a_consulter', candidature: '', historique: withHist(offre, 'Candidature supprimée, offre remise dans mes pistes') }); toast('Candidature supprimée'); closeModal(); } catch (er) { toast('Suppression impossible'); } return; }
    if (t.hasAttribute('data-cst')) { const v = $('#c-st', d).value, dte = $('#c-date', d).value, com = $('#c-com', d).value, motif = pickedMotif(d, v), cur = S.candidatures.find(x => x.id === c.id) || c; const h = [...((cur.historique || []).length ? cur.historique : hist), { date: dte || nowIso(), ev: CAND[v][0], note: com || motif, par: 'Eli' }]; if (await patch('candidatures/' + c.id, { statut: v, historique: h, aSynchroniser: true, ...(motif ? { [v === 'refusee' ? 'motifRefus' : 'motifAbandon']: motif } : {}) })) { toast('Statut mis à jour'); await closeRelances(c.id, v); if (offre) { const map = { en_cours: 'etude', entretien: 'entretien', reponse_positive: 'reponse_positive', embauchee: 'embauchee', refusee: 'refus' }; map[v] && patch('offres/' + offre.id, { statut: map[v], historique: withHist(offre, STAGES[map[v]][0], com) }); } closeModal(); } return; }
    if (t.hasAttribute('data-apply')) return startApply(o);
    if (t.hasAttribute('data-ecarter')) return ecarterOffre(o);
    if (t.dataset.choice) { const v = t.dataset.choice; const ok = await patch('offres/' + o.id, { statut: v, ...(v === 'a_consulter' ? { motifEcart: '' } : {}), historique: withHist(o, v === 'a_consulter' ? (st === 'ecartee' ? 'Remise dans mes pistes' : 'Ne plus surveiller') : STAGES[v][0]) }); if (ok) { toast(v === 'surveillee' ? 'Offre surveillée' : st === 'ecartee' ? 'Remise dans tes pistes' : 'Surveillance retirée'); closeModal(); } return; }
    if (t.dataset.task !== undefined) { const tgt = isCand && (c.actions || !o.id) ? 'candidatures/' + c.id : o.id ? 'offres/' + o.id : ''; if (!tgt) return; actions[+t.dataset.task] = { ...actions[+t.dataset.task], done: t.checked }; const rb = t.closest('.er-rubric'), nd = actions.filter(x => x.done).length, sm = rb.querySelector('h4 small'), pb = rb.querySelector('.x-prog'); if (sm) sm.textContent = `${nd} sur ${actions.length} faite${nd > 1 ? 's' : ''}`; if (pb) { pb.setAttribute('aria-valuenow', nd); pb.firstElementChild.style.width = Math.round(nd / actions.length * 100) + '%'; } patch(tgt, { actions: actions.map(x => ({ ...x })) }); return; }
    if (t.dataset.preview) return previewDoc(o, t.dataset.preview, d);
    if (t.dataset.dl) return downloadDoc(o, t.dataset.dl);
    if (t.dataset.copy) { const txt = t.dataset.copy === 'mail' ? `${o.mail.objet ? 'Objet : ' + o.mail.objet + '\n\n' : ''}${o.mail.corps}` : t.dataset.copy === 'lettre' ? String(o.lettreTexte || '') : String((formShown[+t.dataset.copy.split('-')[1]] || {}).r ?? ''); return copyText(txt); }
    if (t.dataset.formedit !== undefined) return formEdit(d, formShown, +t.dataset.formedit);
    if (t.dataset.formcancel !== undefined) return formView(d, formShown, +t.dataset.formcancel);
    if (t.dataset.formsave !== undefined) return formSave(o, d, formShown, +t.dataset.formsave, t);
    if (t.hasAttribute('data-formsend')) return formSend(o, d, t, !isCand);
    { const mn = t.closest('details.x-menu'); if (mn) mn.open = false; }
    if (t.hasAttribute('data-edit-letter')) return editLetter(o);
    if (t.dataset.redo) return redoDoc(o, t.dataset.redo);
  });
}
function ecarterOffre(o) {
  modal(`<h2>Écarter cette offre</h2><p class="b-page-description">${esc(o.poste)} · ${esc(o.employeur)}</p>
  <label>Pourquoi ?</label><div class="x-chips">${MOTIFS.map(m => `<button type="button" class="x-chip" data-motif="${m}">${m}</button>`).join('')}</div>
  <label for="ec-t">En quelques mots (facultatif)</label><input id="ec-t" placeholder="39 h et salaire trop bas">
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Écarter</button></div>`, m => {
    let motif = '';
    m.addEventListener('click', e => { const b = e.target.closest('[data-motif]'); if (b) { motif = b.dataset.motif; m.querySelectorAll('[data-motif]').forEach(x => x.classList.toggle('on', x === b)); } });
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => { const txt = [motif, $('#ec-t', m).value.trim()].filter(Boolean).join(' : '); if (await patch('offres/' + o.id, { statut: 'ecartee', motifEcart: txt, historique: withHist(o, 'Écartée', txt) })) { closeModal(); toast('Offre écartée', { label: 'Annuler', fn: () => patch('offres/' + o.id, { statut: o.statut || 'a_consulter', motifEcart: o.motifEcart || '', historique: o.historique || [] }) }); } };
  });
}
async function copyText(t) { try { await navigator.clipboard.writeText(t); toast('Copié'); } catch (e) { modal(`<h2>Copier</h2><p>Sélectionne le texte puis copie-le.</p><textarea readonly>${esc(t)}</textarea><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button></div>`, m => m.querySelector('[data-x]').onclick = closeModal); } }
const histItems = hist => [...hist].reverse().map((h, i) => `<li class="eli-slot" data-open="${i === 0}"><span class="eli-marker"></span><span class="er-event"><span class="er-event-name">${esc(h.ev)}</span><small>${esc(histDate(h.date))}${h.note ? ' · ' + esc(h.note) : h.par && h.par !== 'Eli' ? ' · ' + esc(h.par) : ''}</small></span></li>`).join('');

/* --- Formulaire de candidature : réponses prêtes, questions envoyées à Claude --- */
const FORM_PASSAGE = 'Réponses au prochain passage (9 h 30, 13 h 30 ou 18 h 30)';
const freshOffer = o => S.offres.find(x => x.id === o.id) || o;
const formPending = o => (Array.isArray(o.demandes) ? o.demandes : []).filter(x => x && x.kind === 'formulaire' && x.traitee !== true);
const growTa = ta => { ta.style.height = 'auto'; ta.style.height = (ta.scrollHeight + 2) + 'px'; };
function formItem(f, i, edit) {
  const r = String(f.r ?? '');
  const q = `<strong class="x-frm-q" id="x-frm-q${i}">${esc(f.q)}</strong>`;
  if (edit) return `<div class="x-frm-it" data-fi="${i}">${q}<textarea class="x-frm-ta" id="x-frm-e${i}" aria-labelledby="x-frm-q${i}">${esc(r)}</textarea>
    <div class="x-docrow"><button type="button" class="x-btn primary" data-formsave="${i}">Enregistrer</button><button type="button" class="x-btn" data-formcancel="${i}">Annuler</button></div></div>`;
  return `<div class="x-frm-it" data-fi="${i}">${q}${r.trim() ? `<p class="x-frm-r">${esc(r)}</p>` : '<p class="x-frm-r x-frm-vide">Réponse à compléter</p>'}
    <div class="x-docrow">${r.trim() ? `<button type="button" class="x-btn" data-copy="form-${i}">Copier</button>` : ''}<button type="button" class="x-btn" data-formedit="${i}">Modifier</button></div></div>`;
}
function formPendHtml(o) {
  const p = formPending(o); if (!p.length) return '';
  return `<h4 class="x-mini-title">Questions envoyées, en attente</h4>
    <ul class="x-frm-pl">${p.map(x => `<li><span>${esc(String(x.req || '').replace(/^Formulaire\s*:\s*/i, ''))}</span><small>Envoyées le ${esc(fmtD(x.date))}${fmtH(x.date) ? ' à ' + fmtH(x.date) : ''}</small></li>`).join('')}</ul>
    <p class="x-status-help">${ic('refresh-cw')}${FORM_PASSAGE}</p>`;
}
function formZone(o, shown) {
  return `<div class="x-frm">
      <details class="er-source-data x-frm-box" data-k="form"${shown.length ? ' open' : ''}><summary>Réponses prêtes pour le formulaire</summary>
        <div class="x-frm-list">${shown.length ? shown.map((f, i) => formItem(f, i)).join('') : '<p class="x-frm-none">Pas encore de réponse pour cette offre. Colle les questions du site juste en dessous.</p>'}</div></details>
      <label class="x-frm-lab" for="x-frm-ask">Colle ici les questions du site</label>
      <textarea class="x-frm-ta" id="x-frm-ask" placeholder="Exemple : Pourquoi souhaitez-vous rejoindre notre structure ?"></textarea>
      <div class="x-docrow"><button type="button" class="x-btn primary" data-formsend>Envoyer à Claude</button></div>
      <div class="x-frm-msg" role="status"></div>
      <div class="x-frm-pend" aria-live="polite">${formPendHtml(o)}</div>
    </div>`;
}
function formView(d, shown, i) {
  const it = d.querySelector(`.x-frm-it[data-fi="${i}"]`); if (!it || !shown[i]) return;
  it.outerHTML = formItem(shown[i], i);
  const b = d.querySelector(`[data-formedit="${i}"]`); if (b) b.focus();
}
function formEdit(d, shown, i) {
  const it = d.querySelector(`.x-frm-it[data-fi="${i}"]`); if (!it || !shown[i]) return;
  it.outerHTML = formItem(shown[i], i, true);
  const ta = d.querySelector('#x-frm-e' + i); growTa(ta); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
}
async function formSave(o, d, shown, i, btn) {
  const ta = d.querySelector('#x-frm-e' + i); if (!ta || !shown[i]) return;
  const v = ta.value.trim();
  if (v === String(shown[i].r ?? '').trim()) return formView(d, shown, i);
  // on repart de la fiche à jour : une réponse ajoutée ou modifiée entre-temps n'est pas perdue
  const list = (Array.isArray(freshOffer(o).formulaire) ? freshOffer(o).formulaire : []).map(f => ({ ...(f || {}) }));
  let k = list[i] && list[i].q === shown[i].q ? i : list.findIndex(f => f.q === shown[i].q);
  if (k < 0) { list.push({ q: shown[i].q, r: v }); } else list[k] = { ...list[k], r: v };
  btn.disabled = true;
  const ok = await patch('offres/' + o.id, { formulaire: list, formulaireModifie: true });
  btn.disabled = false;
  if (!ok) return;
  shown[i] = { ...shown[i], r: v };
  formView(d, shown, i); toast('Réponse enregistrée');
}
async function formSend(o, d, btn, showHist) {
  const ta = $('#x-frm-ask', d), msg = $('.x-frm-msg', d), txt = ta.value.trim();
  if (!txt) { msg.innerHTML = '<p class="x-err">Colle d’abord les questions du site.</p>'; ta.focus(); return; }
  msg.innerHTML = ''; btn.disabled = true;
  const cur = freshOffer(o);
  const demandes = [...(Array.isArray(cur.demandes) ? cur.demandes : []), { kind: 'formulaire', req: 'Formulaire : ' + txt, date: nowIso() }];
  const historique = withHist(cur, 'Questions de formulaire envoyées');
  const ok = await patch('offres/' + o.id, { demandes, historique });
  btn.disabled = false;
  if (!ok) return;
  ta.value = ''; ta.style.height = '';
  $('.x-frm-pend', d).innerHTML = formPendHtml({ demandes });
  if (showHist) { const log = $('.er-log', d); if (log) log.innerHTML = histItems(historique); }
  toast('Questions envoyées à Claude');
}

/* --- Fiche : salaire net, trajet, contact, notes, motifs, échanges --- */
const fmtE = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const parseEuros = s => (String(s).match(/\d[\d\s.  ]*(?:,\d+)?/g) || []).map(x => parseFloat(x.replace(/[\s.  ](?=\d{3}\b)/g, '').replace(/\s/g, '').replace(',', '.'))).filter(n => n > 0);
function netHint(sal) {
  const s = String(sal || ''); if (!/brut/i.test(s) || /\bnet\b/i.test(s)) return '';
  const unit = /\b(an|annuel|annuelle)\b|\/\s*an\b|par an|k\s*€/i.test(s) ? 'an' : /€\s*\/\s*h\b|\/\s*heure|horaire|de l.heure|par heure/i.test(s) ? 'h' : 'mois';
  let v = parseEuros(s); if (/k\s*€/i.test(s)) v = v.map(n => n < 1000 ? n * 1000 : n);
  const [lo, hi] = { mois: [900, 8000], an: [10000, 100000], h: [9, 60] }[unit];
  v = v.filter(n => n >= lo && n <= hi).slice(0, 2); if (!v.length) return '';
  const nets = [...new Set(v.map(n => Math.round((unit === 'an' ? n / 12 : unit === 'h' ? n * 151.67 : n) * 0.78 / 10) * 10))].sort((a, b) => a - b);
  const min = Number(((S.cfg.profil || {}).regles || {}).salaireMin) || 1900;
  return `<span class="x-net">Environ ${nets.map(fmtE).join(' à ')} € net par mois${unit === 'h' ? ' à 35 h' : ''}${nets[nets.length - 1] < min ? `<b>Sous ton minimum de ${fmtE(min)} € net : à négocier</b>` : ''}</span>`;
}
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function trajetUrl(dest) {
  const from = profilVals().adresse || 'Balma, France';
  return isApple() ? `https://maps.apple.com/?saddr=${encodeURIComponent(from)}&daddr=${encodeURIComponent(dest)}&dirflg=r` : `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(from)}&destination=${encodeURIComponent(dest)}&travelmode=transit`;
}
function trajetCard(o) {
  if (!o.commune && !o.adresse) return '';
  const dest = [o.adresse || o.employeur, o.commune].filter(Boolean).join(', ');
  return `<a class="x-linkcard" href="${esc(trajetUrl(dest))}" target="_blank" rel="noopener"><span class="x-lc-ic">${ic('route')}</span><span class="x-lc-tx"><b>Voir le trajet depuis Balma</b><small>En transports · ${isApple() ? 'Plans' : 'Google Maps'}</small></span>${ic('chevron-right')}</a>`;
}
function contactBtns(o) {
  const tel = phoneOf(o.contact) || phoneOf(o.telephone), mail = firstEmail(o.email, o.contact);
  if (!tel && !mail) return '';
  return `<span class="x-contact-btns">${tel ? `<a class="x-btn" href="tel:${esc(tel.replace(/[\s.-]/g, ''))}">${ic('messages-square')}Appeler</a>` : ''}${mail ? `<a class="x-btn" href="${esc(gmailCompose(mail, o.poste ? 'Candidature – ' + o.poste : '', ''))}" target="_blank" rel="noopener">${ic('arrow-up-right')}Écrire</a>` : ''}</span>`;
}
const SENT_LABEL = { cv: 'CV', ats: 'CV version ATS', lettre: 'lettre' };
const sentLabel = list => list.map(k => SENT_LABEL[k] || k).join(', ').replace(/, ([^,]*)$/, ' et $1').replace(/^./, x => x.toUpperCase());
function sentBox(o) {
  return `<fieldset class="x-sent-docs"><legend>J’ai envoyé</legend>${[['cv', hasDoc(o, 'cv') ? 'CV adapté' : 'Mon CV'], ['ats', 'CV version ATS'], ['lettre', hasDoc(o, 'lettre') ? 'Lettre adaptée' : 'Lettre de motivation']].map(([k, l]) => `<label class="x-check"><input type="checkbox" name="sent" value="${k}" ${k !== 'ats' && hasDoc(o, k) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>`;
}
const sentOf = m => [...m.querySelectorAll('[name=sent]:checked')].map(x => x.value);
function notesZone(val) {
  return `<section class="b-choice-editor x-mynotes"><h3>Mes notes</h3><textarea id="x-notes" class="x-frm-ta" aria-label="Mes notes" placeholder="Appelée le 3/12, rappeler lundi">${esc(val || '')}</textarea><div class="x-docrow"><button type="button" class="x-btn" data-notesave>Enregistrer</button><span class="x-notes-st" role="status"></span></div></section>`;
}
async function notesSave(d, path, field) {
  const ta = $('#x-notes', d), st = $('.x-notes-st', d); if (!ta) return;
  if (ta.value === ta.defaultValue) { st.textContent = 'Déjà enregistré'; setTimeout(() => { st.textContent = ''; }, 2000); return; }
  if (await patch(path, { [field]: ta.value.trim() })) { ta.defaultValue = ta.value; st.textContent = 'Enregistré'; setTimeout(() => { st.textContent = ''; }, 2500); }
}
const MOTIFS_FIN = { refusee: ['Poste pourvu', 'Profil', 'Expérience', 'Salaire', 'Sans motif donné'], abandonnee: ['Plus intéressée', 'Trajet', 'Salaire', 'Horaires', 'Autre'] };
function motifGroups(c, cst) {
  return Object.entries(MOTIFS_FIN).map(([k, list]) => { const cur = k === 'refusee' ? c.motifRefus : c.motifAbandon; return `<div class="x-motifs" data-for="${k}" ${cst === k ? '' : 'hidden'}><span class="x-motifs-l">${k === 'refusee' ? 'Pourquoi ce refus ?' : 'Pourquoi l’abandonner ?'}</span><div class="x-chips">${list.map(m => `<button type="button" class="x-chip ${cur === m ? 'on' : ''}" data-motif="${esc(m)}" aria-pressed="${cur === m}">${esc(m)}</button>`).join('')}</div></div>`; }).join('');
}
function showMotifs(d, v) { d.querySelectorAll('.x-motifs').forEach(g => { g.hidden = g.dataset.for !== v; }); }
function pickedMotif(d, v) { const g = d.querySelector(`.x-motifs[data-for="${v}"]`); const b = g && g.querySelector('[data-motif].on'); return b ? b.dataset.motif : ''; }
function askMotif(c, v) {
  modal(`<h2>${v === 'refusee' ? 'Pourquoi ce refus ?' : 'Pourquoi l’abandonner ?'}</h2><p class="b-page-description">${esc(c.poste)} · ${esc(c.entreprise)}</p>
  <div class="x-chips">${MOTIFS_FIN[v].map(m => `<button type="button" class="x-chip" data-m="${esc(m)}">${esc(m)}</button>`).join('')}</div>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Passer</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; if (await patch('candidatures/' + c.id, { [v === 'refusee' ? 'motifRefus' : 'motifAbandon']: b.dataset.m })) { toast('Motif noté'); closeModal(); } });
  });
}
const EXCH = [['Appel', 'Appel'], ['Mail', 'Mail'], ['Sur place', 'Passage sur place']];
function exchZone() {
  return `<button type="button" class="b-button b-button-secondary" data-exch style="width:100%;margin-top:8px">Noter un échange</button>
  <div class="x-exch-form" hidden><div class="x-chips" role="group" aria-label="Type d’échange">${EXCH.map(([k], i) => `<button type="button" class="x-chip ${i === 0 ? 'on' : ''}" data-exchtype="${k}">${k}</button>`).join('')}</div>
    <label for="x-exch-t">Ce qui s’est dit</label><input id="x-exch-t" placeholder="La RH a bien reçu mon dossier, réponse avant le 15">
    <label for="x-exch-d">Date</label><input id="x-exch-d" type="date" value="${iso(new Date())}" max="${iso(new Date())}">
    <div class="x-docrow" style="margin-top:10px"><button type="button" class="x-btn primary" data-exchsave>Enregistrer l’échange</button><button type="button" class="x-btn" data-exchcancel>Annuler</button></div><div class="x-exch-msg"></div></div>`;
}
async function exchSave(d, c, btn) {
  const type = (($('[data-exchtype].on', d) || {}).dataset || {}).exchtype || 'Appel', txt = $('#x-exch-t', d).value.trim(), dte = $('#x-exch-d', d).value || iso(new Date());
  if (!txt) { $('.x-exch-msg', d).innerHTML = '<p class="x-err">Écris en quelques mots ce qui s’est dit.</p>'; $('#x-exch-t', d).focus(); return; }
  const cur = S.candidatures.find(x => x.id === c.id) || c, ev = (EXCH.find(x => x[0] === type) || EXCH[0])[1];
  const historique = [...(cur.historique || []), { date: dte, ev, note: txt, par: 'Eli' }];
  btn.disabled = true; const ok = await patch('candidatures/' + c.id, { historique }); btn.disabled = false;
  if (!ok) return;
  $('#x-exch-t', d).value = ''; $('.x-exch-msg', d).innerHTML = ''; $('.x-exch-form', d).hidden = true;
  const log = $('.er-log', d); if (log) log.innerHTML = histItems(historique);
  toast('Échange noté dans l’historique');
}
const REP_LABEL = { accuse: 'Accusé de réception', refus: 'Refus', demande: 'Demande du recruteur', entretien: 'Entretien proposé', test: 'Test à passer', contact: 'Contact du recruteur', autre: 'Mail reçu' };
function lastNews(c) {
  const ev = [];
  (c.historique || []).forEach(h => { if (h && h.date && h.ev && !/^Candidature envoyée/i.test(h.ev)) ev.push({ d: h.date, t: h.ev }); });
  S.reponses.filter(r => r.candidature === c.id && !r.spam && r.date).forEach(r => ev.push({ d: r.date, t: REP_LABEL[r.type] || 'Mail reçu' }));
  return ev.filter(x => toDate(x.d)).sort((a, b) => toDate(b.d) - toDate(a.d))[0] || null;
}
const DOC_NOMS = { cv: 'CV_Elisa_Sounard.pdf', ats: 'CV_Elisa_Sounard_ATS.pdf', lettre: 'Lettre_de_motivation_Elisa_Sounard.pdf' };
const driveId = (o, kind) => { const d = o.docs || {}; const id = (d[kind + 'Id'] || driveIdOf(d[kind + 'Drive']) || '').trim(); return /^[A-Za-z0-9_-]{10,}$/.test(id) ? id : ''; };
const hasDoc = (o, kind) => { const d = o.docs || {}; return !!(safeUrl(d[kind + 'Url']) || driveId(o, kind)); };
const docName = (o, kind) => (o.docs || {})[kind + 'Nom'] || DOC_NOMS[kind];
function docLine(o, kind, icon, label) {
  const ok = hasDoc(o, kind);
  if (!ok && kind === 'ats') return '';
  const items = [];
  if (kind === 'lettre') items.push(`<button type="button" class="x-menu-it" data-edit-letter>${ic('pencil-line')}<span>Retoucher le texte<small>Tu corriges toi-même</small></span></button>`);
  items.push(`<button type="button" class="x-menu-it" data-redo="${kind}">${ic('refresh-cw')}<span>Demander à Claude de refaire<small>Avec ta consigne</small></span></button>`);
  return `<div class="er-doc x-docline">${ic(icon)}<span>${esc(label)}<small>${ok ? esc(docName(o, kind)) : 'Je le prépare au prochain suivi'}</small></span>${ok ? `<button type="button" class="x-eye" data-preview="${kind}" aria-label="Aperçu de ${esc(label)}">${ic('eye')}</button>` : ''}</div>
      <div class="x-docrow">${ok ? `<button class="x-btn primary" data-dl="${kind}">${ic('download')}Télécharger</button>` : ''}${kind === 'lettre' && o.lettreTexte ? `<button type="button" class="x-btn" data-copy="lettre">${ic('file-text')}Copier la lettre</button>` : ''}<details class="x-menu"><summary class="x-btn">${ic('pencil-line')}Modifier${ic('chevron-down')}</summary><div class="x-menu-pop">${items.join('')}</div></details></div>${kind === 'lettre' && o.lettreTexte ? `<details class="er-source-data x-frm-box x-lettre"><summary>Lire le texte de la lettre</summary><p class="x-frm-r">${esc(o.lettreTexte)}</p></details>` : ''}`;
}
function previewDoc(o, kind, d) {
  const box = $('#x-doc-preview', d); if (!box) return;
  const id = driveId(o, kind), u = id ? `https://drive.google.com/file/d/${id}/preview` : safeUrl((o.docs || {})[kind + 'Url']); if (!u) return;
  box.innerHTML = `<iframe class="x-preview" src="${esc(u)}" title="Aperçu du document"></iframe><p style="font-size:.8rem;color:var(--muted-foreground)">Si l’aperçu reste vide, utilise Télécharger.</p>`;
  box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
function downloadDoc(o, kind) {
  const id = driveId(o, kind), u = id ? `https://drive.google.com/uc?export=download&id=${id}` : safeUrl((o.docs || {})[kind + 'Url']);
  if (!u) return;
  const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.download = docName(o, kind); document.body.appendChild(a); a.click(); a.remove();
}
function editLetter(o) {
  const txt = o.lettreTexte || '';
  modal(`<h2>Ma lettre</h2><p class="b-page-description">${esc(o.poste)} · ${esc(o.employeur)}</p>
  ${txt ? '' : '<p class="x-err">Le texte de cette lettre n’est pas encore enregistré ici. Je l’ajoute au prochain suivi. Tu peux aussi l’écrire ou le coller.</p>'}
  <label for="lt">Texte de la lettre</label><textarea id="lt" class="x-letter">${esc(txt)}</textarea>
  <p style="font-size:.82rem;color:var(--muted-foreground)">Quand tu enregistres, je refais le PDF à ton image au prochain suivi.</p>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Enregistrer</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => { const v = $('#lt', m).value.trim(); if (await patch('offres/' + o.id, { lettreTexte: v, lettreModifiee: true, historique: withHist(o, 'Lettre retouchée') })) { toast('Lettre enregistrée'); closeModal(); } };
  });
}
function redoDoc(o, kind) {
  modal(`<h2>${{ cv: 'Refaire le CV', ats: 'Refaire le CV version ATS', lettre: 'Refaire la lettre' }[kind]}</h2><p class="b-page-description">Dis-moi ce que tu veux changer. Je le refais au prochain suivi.</p>
  <label>Le ton</label><div class="x-chips">${['Plus courte','Plus chaleureuse','Plus formelle','Plus concrète'].map(t => `<button class="x-chip" data-tone="${t}">${t}</button>`).join('')}</div>
  <label for="rq">Ta demande</label><textarea id="rq" placeholder="Mets davantage en avant mon expérience d’organisation administrative."></textarea>
  <div id="rd-out"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button><button class="b-button b-button-primary" data-ok>Demander</button></div>`, m => {
    const tones = new Set();
    m.addEventListener('click', e => { const b = e.target.closest('[data-tone]'); if (b) { b.classList.toggle('on'); tones.has(b.dataset.tone) ? tones.delete(b.dataset.tone) : tones.add(b.dataset.tone); } });
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const req = [[...tones].join(', '), $('#rq', m).value.trim()].filter(Boolean).join(' : ');
      if (!req.trim()) { $('#rd-out', m).innerHTML = '<p class="x-err">Choisis un ton ou écris ta demande.</p>'; return; }
      if (await patch('offres/' + o.id, { demandes: [...(o.demandes || []), { kind, req, date: nowIso() }], historique: withHist(o, kind === 'cv' ? 'CV à refaire' : 'Lettre à refaire', req.slice(0, 80)) })) { toast('C’est noté, je m’en occupe au prochain suivi'); closeModal(); }
    };
  });
}

/* --- Postuler --- */
const viaOf = o => { const s = String(o.site || o.source || '').trim(); return !s || /employeur|entreprise/i.test(s) ? "Site de l'entreprise" : s; };
function startApply(o) {
  const email = firstEmail((o.mail || {}).to, o.email);
  if (email) return applyByMail(o, email);
  const u = safeUrl(o.url), via = viaOf(o);
  modal(`<h2>${o.type === 'spontanee' ? 'Envoyer ma candidature' : 'Postuler'}</h2><p class="b-page-description">${esc(o.poste)} · ${esc(o.employeur)}</p>
  ${!u && o.type === 'spontanee' ? '<p>Je n’ai pas encore d’adresse de candidature pour cet employeur. Je la cherche au prochain suivi : tu pourras alors l’envoyer d’ici. Si tu l’as déposée autrement (sur place, par courrier), indique la date.</p>' : `<p>Cette offre se dépose sur ${esc(via === "Site de l'entreprise" ? 'le site de l’employeur' : via)}. Ouvre l’annonce, joins ton CV et ta lettre, puis reviens confirmer.</p>`}
  <div class="x-docrow">${u ? `<a class="x-btn primary" href="${esc(u)}" target="_blank" rel="noopener">${ic('external-link')}Ouvrir l’annonce</a>` : o.type === 'spontanee' ? '' : '<span class="x-err">Lien de l’annonce introuvable : je le cherche au prochain suivi.</span>'}
  ${['cv', 'ats', 'lettre'].filter(k => hasDoc(o, k)).map(k => `<button class="x-btn" data-dl="${k}">${ic('download')}${k === 'cv' ? 'Mon CV' : k === 'ats' ? 'CV ATS' : 'Ma lettre'}</button>`).join('')}${o.mail && o.mail.corps ? `<button class="x-btn" data-copy>${ic('file-text')}Copier le message</button>` : ''}</div>
  ${(o.formulaire || []).length ? `<p style="font-size:.85rem;color:var(--muted-foreground)">Les réponses prêtes pour le formulaire sont dans la fiche.</p>` : ''}
  ${sentBox(o)}
  <label for="ap-d">${o.type === 'spontanee' ? 'Envoyée le' : 'J’ai postulé le'}</label><input id="ap-d" type="date" value="${iso(new Date())}" max="${iso(new Date())}">
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Plus tard</button><button class="b-button b-button-primary" data-done>${o.type === 'spontanee' ? 'Je l’ai envoyée' : 'J’ai postulé'}</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => downloadDoc(o, b.dataset.dl));
    const cp = m.querySelector('[data-copy]'); cp && (cp.onclick = () => copyText(o.mail.corps));
    m.querySelector('[data-done]').onclick = async () => { if (await recordApplication(o, via, null, $('#ap-d', m).value, sentOf(m))) { closeModal(); toast('Candidature enregistrée : relance prévue dans 7 jours ouvrés'); } };
  });
}
function applyByMail(o, email) {
  const m0 = o.mail || {};
  const objet = m0.objet || `Candidature – ${o.poste}`;
  const corps = m0.corps || `Madame, Monsieur,\n\nJe vous adresse ma candidature pour le poste ${dePoste(lowFirst(String(o.poste || '').replace(/\s*\(?\b[HF]\s?\/\s?[HF]\)?/g, '').trim()))}. Vous trouverez ci-joint mon CV et ma lettre de motivation.\n\nJe reste disponible pour un échange à votre convenance.\n\nBien cordialement,\n${SIGN()}`;
  const draft = safeUrl(m0.draftUrl);
  modal(`<h2>Aperçu avant envoi</h2><p class="b-page-description">${esc(o.poste)} · ${esc(o.employeur)}</p>
  <label>À</label><p style="margin:0">${esc(email)}</p><label>Objet</label><p style="margin:0">${esc(objet)}</p>
  <label>Message</label><div class="x-prose" style="font-size:.92rem;background:#fff;border:1px solid var(--line);border-radius:9px;padding:10px">${esc(corps)}</div>
  <label>Pièces jointes</label><div class="x-attach">${draft ? `<span>${esc(docName(o, 'cv'))}</span><span>${esc(docName(o, 'lettre'))}</span>` : '<span class="x-err">Le brouillon avec pièces jointes arrive au prochain suivi. En attendant, le mail s’ouvre sans pièce jointe : ajoute ton CV et ta lettre avant d’envoyer.</span>'}</div>
  <div class="x-docrow" style="margin-top:14px">${draft ? `<a class="x-btn primary" href="${esc(draft)}" target="_blank" rel="noopener">${ic('arrow-up-right')}Ouvrir le brouillon dans Gmail</a>` : `<a class="x-btn primary" href="${esc(gmailCompose(email, objet, corps))}" target="_blank" rel="noopener">${ic('arrow-up-right')}Écrire le mail dans Gmail</a>`}${['cv', 'lettre'].filter(k => hasDoc(o, k)).map(k => `<button class="x-btn" data-dl="${k}">${ic('download')}${k === 'cv' ? 'CV' : 'Lettre'}</button>`).join('')}</div>
  <p style="font-size:.85rem;color:var(--muted-foreground)">Le mail part depuis Gmail quand tu appuies sur Envoyer. Reviens ensuite confirmer ici.</p>
  ${sentBox(o)}
  <label for="ap-d">Envoyé le</label><input id="ap-d" type="date" value="${iso(new Date())}" max="${iso(new Date())}">
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Plus tard</button><button class="b-button b-button-primary" data-done>J’ai envoyé</button></div>`, m => {
    m.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => downloadDoc(o, b.dataset.dl));
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-done]').onclick = async () => { if (await recordApplication(o, 'Mail direct', { to: email, threadId: m0.threadId || '', objet }, $('#ap-d', m).value, sentOf(m))) { closeModal(); toast('Candidature enregistrée : relance prévue dans 7 jours ouvrés'); } };
  });
}
async function recordApplication(o, via, mailInfo, dateStr, sent = []) {
  const cid = 'CAN-' + o.id.slice(0, 60);
  const d = toDate(dateStr) || new Date();
  const exists = S.candidatures.find(x => x.id === cid || x.offreId === o.id);
  const cand = { entreprise: o.employeur, poste: o.poste, dateEnvoi: iso(d), statut: 'en_attente', via, lieu: o.commune || '', contrat: o.contrat || '', salaire: o.salaire || '', url: o.url || '', contact: mailInfo ? mailInfo.to : '', offreId: o.id, employeurId: o.employeurId || '', famille: o.famille || '', gmailThreads: mailInfo && mailInfo.threadId ? [{ id: mailInfo.threadId, sujet: mailInfo.objet, date: nowIso() }] : [], historique: [{ date: iso(d), ev: 'Candidature envoyée', note: via, par: 'Eli' }], docsEnvoyes: sent, aSynchroniser: true };
  const ok = exists ? await patch('candidatures/' + exists.id, { dateEnvoi: cand.dateEnvoi, via, offreId: o.id, docsEnvoyes: sent, historique: [...(exists.historique || []), cand.historique[0]] }) : await save('candidatures/' + cid, cand);
  if (!ok) return false;
  const candId = exists ? exists.id : cid;
  await patch('offres/' + o.id, { statut: 'envoyee', candidature: candId, historique: withHist(o, 'Candidature envoyée', via) });
  if (!S.relances.some(r => r.candidature === candId)) await save('relances/REL-' + candId, { candidature: candId, employeur: o.employeur, poste: o.poste, dateEnvoi: iso(d), echeance: iso(addWorkDays(d, 7)), statut: 'a_venir', canal: mailInfo ? 'Gmail' : 'plateforme', contact: mailInfo ? '' : via, lienPlateforme: mailInfo ? '' : (o.url || ''), mail: mailInfo ? { to: mailInfo.to } : {}, threadId: mailInfo ? mailInfo.threadId || '' : '', numero: 1 });
  logJ(`Candidature envoyée : ${o.poste} · ${o.employeur} (${via})`);
  return true;
}

/* ============ CANDIDATURES ============ */
const CAND_FILTERS = [['actives','En cours'],['en_attente','En attente'],['en_cours','En étude'],['entretien','Entretien'],['sans30','Sans réponse +30 j'],['refusee','Refus'],['closes','Clôturées'],['toutes','Toutes']];
const isSans30 = c => ['en_attente','envoyee'].includes(candStatus(c)) && (daysFrom(c.dateEnvoi) ?? 0) > 30;
const REAL_REPLY = ['refus','demande','entretien','test','contact'];
const hasRealReply = c => ['entretien','reponse_positive','embauchee','refusee'].includes(candStatus(c)) || S.reponses.some(r => r.candidature === c.id && REAL_REPLY.includes(r.type) && !r.spam);
function candMatch(c, f) {
  const s = candStatus(c);
  if (S.ui.q && !norm(`${c.poste} ${c.entreprise} ${c.lieu}`).includes(norm(S.ui.q))) return false;
  if (f === 'toutes') return true;
  if (f === 'actives') return !isClosedCand(c) && s !== 'sans_reponse';
  if (f === 'en_attente') return ['en_attente','envoyee'].includes(s);
  if (f === 'sans30') return isSans30(c);
  if (f === 'closes') return isClosedCand(c) || s === 'sans_reponse';
  return s === f;
}
const OPEN_STATES = ['en_attente', 'envoyee', 'en_cours'];
async function closeRelances(cid, v) {
  if (OPEN_STATES.includes(v)) return;
  const fin = { refusee: 'Plus utile : réponse négative reçue', entretien: 'Plus utile : entretien obtenu', reponse_positive: 'Plus utile : réponse positive', embauchee: 'Plus utile : embauchée', abandonnee: 'Candidature abandonnée', sans_reponse: 'Candidature classée sans réponse' }[v] || 'Plus utile';
  for (const r of S.relances.filter(r => r.candidature === cid && relGroup(r) !== 'faites')) await patch('relances/' + r.id, { statut: 'inutile', motifFin: fin });
}
async function classer30() {
  const list = S.candidatures.filter(isSans30); if (!list.length) return;
  const rels = S.relances.filter(r => list.some(c => c.id === r.candidature) && relGroup(r) !== 'faites');
  const prev = list.map(c => ({ id: c.id, statut: c.statut || 'en_attente', historique: c.historique || [] })), prevR = rels.map(r => ({ id: r.id, statut: r.statut || 'a_venir' }));
  for (const c of list) await patch('candidatures/' + c.id, { statut: 'sans_reponse', historique: [...(c.historique || []), { date: nowIso(), ev: 'Sans réponse après 30 jours', par: 'Eli' }], aSynchroniser: true });
  for (const r of rels) await patch('relances/' + r.id, { statut: 'inutile', motifFin: 'Candidature classée sans réponse' });
  toast(`${plural(list.length, 'candidature classée', 'candidatures classées')} en « Sans réponse »`, { label: 'Annuler', fn: async () => { for (const c of prev) await patch('candidatures/' + c.id, { statut: c.statut, historique: c.historique }); for (const r of prevR) await patch('relances/' + r.id, { statut: r.statut }); toast('C’est annulé'); } });
}
function vCandidatures() {
  const all = S.candidatures, f = S.ui.candFilter;
  const sentList = all.filter(c => candStatus(c) !== 'abandonnee'), sent = sentList.length, answered = sentList.filter(hasRealReply).length;
  const rate = sent ? Math.round(answered / sent * 100) : 0;
  const n30 = all.filter(isSans30).length;
  const byDate = (a, b) => String(b.dateEnvoi || '').localeCompare(String(a.dateEnvoi || ''));
  const waiting = c => ['en_attente', 'envoyee'].includes(candStatus(c)) && !hasRealReply(c);
  const cs = S.ui.candSort || 'date';
  const list = all.filter(c => candMatch(c, f)).sort(cs === 'sansrep' ? (a, b) => (waiting(b) - waiting(a)) || (waiting(a) ? String(a.dateEnvoi || '9999').localeCompare(String(b.dateEnvoi || '9999')) : byDate(a, b)) : cs === 'employeur' ? (a, b) => String(a.entreprise || '').localeCompare(String(b.entreprise || ''), 'fr', { sensitivity: 'base' }) || byDate(a, b) : byDate);
  const board = S.ui.candView === 'colonnes';
  return `${heading('Chaque démarche a sa place', 'Candidatures', 'Retrouve ton historique, les éléments vérifiés et tes notes pour chaque candidature.')}
  <div class="x-kpis x-kpis-line"><div class="x-kpi"><b>${sent}</b><span>candidatures</span></div><div class="x-kpi"><b>${all.filter(c => ['en_attente','envoyee'].includes(candStatus(c))).length}</b><span>en attente</span></div><div class="x-kpi"><b>${all.filter(c => candStatus(c) === 'entretien').length}</b><span>entretiens</span></div><div class="x-kpi" title="${answered} réponses d’un recruteur (refus compris) sur ${sent} candidatures. Les accusés de réception automatiques ne comptent pas."><b>${rate} %</b><span>taux de réponse</span></div></div>
  <div class="b-toolbar"><label class="b-search">${ic('search')}<input id="q-cand" placeholder="Rechercher un poste, un employeur…" value="${esc(S.ui.q)}"></label>
    ${board ? '' : `<label class="b-filter x-sort x-sort-cand">${ic('list-filter')}<select id="sort-cand" aria-label="Trier les candidatures"><option value="date" ${cs === 'date' ? 'selected' : ''}>Plus récentes</option><option value="sansrep" ${cs === 'sansrep' ? 'selected' : ''}>Plus anciennes sans réponse</option><option value="employeur" ${cs === 'employeur' ? 'selected' : ''}>Employeur, de A à Z</option></select>${ic('chevron-down')}</label>`}
    <button class="b-button b-button-secondary" data-act="addCand">${ic('pencil-line')}Ajouter</button>
    <div class="b-layout-switch"><button class="${board ? '' : 'selected'}" data-cview="cartes" aria-label="Vue en cartes">${ic('list')}</button><button class="${board ? 'selected' : ''}" data-cview="colonnes" aria-label="Vue en colonnes">${ic('layout-grid')}</button></div></div>
  ${board ? `<div class="x-board">${CAND_COLS.map(([k, l]) => { const items = all.filter(c => candStatus(c) === k || (k === 'en_attente' && candStatus(c) === 'envoyee')); return `<div class="x-col" data-col="${k}"><h3>${l}<span>${items.length}</span></h3>${items.sort((a, b) => String(b.dateEnvoi || '').localeCompare(String(a.dateEnvoi || ''))).map(c => candCard(c, true)).join('')}</div>`; }).join('')}</div>`
  : `<div class="x-chips">${CAND_FILTERS.map(([k, l]) => `<button class="x-chip ${f === k ? 'on' : ''}" data-cfilter="${k}">${l}<b>${all.filter(c => candMatch(c, k)).length}</b></button>`).join('')}</div>
     ${f === 'sans30' && n30 ? `<div class="x-prop-banner"><span><strong>${plural(n30, 'candidature', 'candidatures')} sans réponse depuis plus de 30 jours</strong><span class="x-sub" style="display:block">Tu peux les classer en « Sans réponse » : elles restent dans « Clôturées » et « Toutes », et je ne prépare plus de relance pour elles.</span></span><button class="b-button b-button-primary" data-act="classer30">Les classer</button></div>` : ''}
     <div class="b-results-line"><span>${plural(list.length, 'candidature')}</span></div><div class="x-cards">${list.map(c => candCard(c)).join('') || '<p class="x-empty-small">Rien dans ce filtre.</p>'}</div>`}`;
}
function relTag(r) {
  const dt = daysTo(r.echeance);
  if (dt === null) return '<span class="x-tag">Relance à dater</span>';
  if (dt < 0) return `<span class="x-tag late">Relance en retard (${-dt} j)</span>`;
  if (dt === 0) return '<span class="x-tag late">Relance aujourd’hui</span>';
  return `<span class="x-tag move">Relance ${esc(fmtD(r.echeance).replace(/ \d{4}$/, ''))}</span>`;
}
function candCard(c, drag) {
  const s = candStatus(c), w = daysFrom(c.dateEnvoi);
  const rel = S.relances.filter(r => r.candidature === c.id && relGroup(r) !== 'faites').sort((a, b) => String(a.echeance || '').localeCompare(String(b.echeance || '')))[0];
  const nm = (c.gmailThreads || []).length, ln = lastNews(c), lnOk = ln && (!toDate(c.dateEnvoi) || toDate(ln.d) >= toDate(c.dateEnvoi));
  return `<button type="button" class="x-card" data-cand="${esc(c.id)}" ${drag ? 'draggable="true"' : ''}><span class="x-card-top"><span><strong>${esc(c.poste)}</strong><span class="x-sub" style="display:block">${esc(c.entreprise)}${c.lieu ? ' · ' + esc(c.lieu) : ''}</span></span></span>
  <span class="x-tags">${c.via ? `<span class="x-tag">${esc(c.via)}</span>` : ''}${nm ? `<span class="x-tag ready">${ic('messages-square')}${nm} mail${nm > 1 ? 's' : ''}</span>` : ''}${rel && !isClosedCand(c) ? relTag(rel) : ''}${lnOk ? `<span class="x-tag news">${esc(String(ln.t).length > 42 ? String(ln.t).slice(0, 40) + '…' : ln.t)} le ${esc(fmtD(ln.d).replace(/ \d{4}$/, ''))}</span>` : ''}</span>
  <span class="x-card-foot">${badge(s, CAND)}<span class="x-wait">${c.dateEnvoi ? `Envoyée le ${esc(fmtD(c.dateEnvoi).replace(/ \d{4}$/, ''))}${w !== null && w > 0 ? ` · il y a ${w} j` : ''}` : 'Date d’envoi inconnue'}</span></span></button>`;
}
function openCand(id) {
  const c = S.candidatures.find(x => x.id === id); if (!c) return toast('Cette candidature n’existe plus dans ton suivi.');
  renderSheet(null, c);
}

/* ============ RELANCES ============ */
const CANAL_LABEL = { Gmail: 'Par mail', plateforme: 'Par la plateforme', telephone: 'Par téléphone' };
function vRelances() {
  const g = { a_decider: [], a_venir: [], faites: [] };
  S.relances.forEach(r => g[relGroup(r)].push(r));
  g.a_decider.sort((a, b) => String(a.echeance || '').localeCompare(String(b.echeance || '')));
  g.a_venir.sort((a, b) => String(a.echeance).localeCompare(String(b.echeance)));
  g.faites.sort((a, b) => String(b.dateEnvoi || b.echeance || '').localeCompare(String(a.dateEnvoi || a.echeance || '')));
  const t = S.ui.relTab;
  return `${heading('Le bon moment pour revenir', 'Relances', 'Je prépare chaque relance. Tu décides si elle part.')}
  <div class="b-tabs b-opportunity-tabs x-tabs-scroll" role="group">${[['a_decider','À décider'],['a_venir','À venir'],['faites','Faites et annulées']].map(([k, l]) => `<button class="${t === k ? 'active' : ''}" data-rtab="${k}">${l} (${g[k].length})</button>`).join('')}</div>
  <div class="x-cards" style="margin-top:14px">${(t === 'a_venir' ? weekGroups(g[t]) : g[t].map(relCard).join('')) || `<p class="x-empty-small">Rien ici pour l’instant.</p>`}</div>`;
}
function relCard(r) {
  const c = S.candidatures.find(x => x.id === r.candidature) || {};
  const dt = daysTo(r.echeance), grp = relGroup(r), m = r.mail || {};
  const fin = r.motifFin || { faite: 'Faite', annulee: 'Annulée', suspendue: 'Suspendue', inutile: 'Plus utile (réponse reçue)' }[r.statut] || 'Faite';
  return `<div class="x-card" style="cursor:default"><span class="x-card-top"><span><strong>${esc(r.poste || c.poste || '')}</strong><span class="x-sub" style="display:block">${esc(r.employeur || c.entreprise || '')}</span></span></span>
  <span class="x-wait">${c.dateEnvoi ? `Candidature du ${esc(fmtD(c.dateEnvoi))}${c.via ? ' · ' + esc(c.via) : ''}` : ''}</span>
  <span class="x-tags">${grp === 'faites' ? `<span class="x-tag">${fin}</span>` : r.echeance ? `<span class="x-tag ${dt <= 0 ? 'late' : ''}">${dt < 0 ? `Échéance passée de ${-dt} j` : dt === 0 ? 'Aujourd’hui' : 'Le ' + esc(fmtD(r.echeance))}</span>` : '<span class="x-tag">Date à fixer</span>'}${r.canal && CANAL_LABEL[r.canal] && grp !== 'faites' ? `<span class="x-tag">${CANAL_LABEL[r.canal]}</span>` : ''}${isEmail(m.to) && m.corps ? '<span class="x-tag ready">Mail préparé</span>' : m.corps ? '<span class="x-tag ready">Message préparé</span>' : ''}${r.numero > 1 ? `<span class="x-tag">Relance n° ${r.numero}</span>` : ''}</span>
  ${r.motif && grp !== 'faites' ? `<span class="x-wait">${esc(r.motif)}</span>` : ''}
  ${grp !== 'faites' ? `<div class="x-actions"><button class="x-btn primary" data-rsend="${esc(r.id)}">${ic('messages-square')}Voir et relancer</button><button class="x-btn" data-rlater="${esc(r.id)}">Reporter</button><button class="x-btn" data-rno="${esc(r.id)}">Ne pas relancer</button>${c.id ? `<button class="x-btn" data-cand="${esc(c.id)}">Candidature</button>` : ''}${r.echeance ? `<button class="x-btn" data-rics="${esc(r.id)}">${ic('calendar-days')}Agenda</button>` : ''}</div>` : ''}</div>`;
}
function weekGroups(list) {
  const ws = weekStart(), a = new Date(ws), b = new Date(ws); a.setDate(a.getDate() + 7); b.setDate(b.getDate() + 14);
  const G = [['Cette semaine', []], ['Semaine prochaine', []], ['Plus tard', []]];
  list.forEach(r => { const d = toDate(r.echeance); G[!d || d < a ? 0 : d < b ? 1 : 2][1].push(r); });
  return G.filter(x => x[1].length).map(([l, xs]) => `<h3 class="x-week-h">${l}<span>${xs.length}</span></h3>${xs.map(relCard).join('')}`).join('');
}
function relOrder(grp) {
  const l = S.relances.filter(x => relGroup(x) === grp);
  l.sort(grp === 'faites' ? (a, b) => String(b.dateEnvoi || b.echeance || '').localeCompare(String(a.dateEnvoi || a.echeance || '')) : (a, b) => String(a.echeance || '').localeCompare(String(b.echeance || '')));
  return l.map(x => x.id);
}
async function relanceSuite(r, c) {
  const d0 = toDate(c.dateEnvoi || r.dateEnvoi) || new Date(), sans = new Date(d0); sans.setDate(sans.getDate() + 31);
  const fin = `Sans nouvelle le ${fmtD(iso(sans))}, je te proposerai de la classer « Sans réponse ».`;
  if ((r.numero || 1) >= 2 || !r.candidature) return `Relance faite. ${fin}`;
  const exists = S.relances.find(x => x.candidature === r.candidature && (x.numero || 1) === 2);
  let d2 = addWorkDays(d0, 15); const min = addWorkDays(new Date(), 5); if (d2 < min) d2 = min;
  if (!exists) await save(`relances/REL-${r.candidature}-2`, { candidature: r.candidature, employeur: r.employeur || c.entreprise || '', poste: r.poste || c.poste || '', dateEnvoi: c.dateEnvoi || r.dateEnvoi || '', echeance: iso(d2), statut: 'a_venir', canal: r.canal || '', contact: r.contact || '', lienPlateforme: r.lienPlateforme || '', telephone: r.telephone || '', mail: { to: (r.mail || {}).to || '' }, numero: 2 });
  return `Relance faite. 2e relance prévue le ${fmtD(exists && exists.echeance ? exists.echeance : iso(d2))}. ${fin}`;
}
function callBlock() {
  return `<div class="x-call"><span class="x-motifs-l">Après l’appel</span><div class="x-chips"><button type="button" class="x-chip" data-call="none">Pas de réponse</button><button type="button" class="x-chip" data-call="later">Rappeler le…</button><button type="button" class="x-chip" data-call="ok">Réponse obtenue</button></div>
  <div class="x-call-later" hidden><label for="r-call-d">Rappeler le</label><input id="r-call-d" type="date" value="${iso(addWorkDays(new Date(), 2))}" min="${iso(new Date())}"><button type="button" class="x-btn primary" data-callok="later" style="margin-top:8px">Valider</button></div>
  <div class="x-call-ok" hidden><label for="r-call-t">Ce qui s’est dit</label><textarea id="r-call-t" rows="3" placeholder="Le poste est toujours ouvert, réponse en fin de semaine"></textarea><button type="button" class="x-btn primary" data-callok="ok" style="margin-top:8px">Valider</button></div></div>`;
}
async function callOutcome(r, c, kind, m) {
  const cand = c.id ? (S.candidatures.find(x => x.id === c.id) || c) : null, msg = $('#r-msg', m);
  let rel, ev = 'Appel', note = '', done;
  if (kind === 'none') { const d = addWorkDays(new Date(), 2); rel = { statut: 'a_venir', echeance: iso(d), tentatives: (r.tentatives || 0) + 1 }; ev = 'Appel sans réponse'; done = `Noté. Je te repropose l’appel le ${fmtD(iso(d))}.`; }
  else if (kind === 'later') { const v = $('#r-call-d', m).value; if (!v) { msg.innerHTML = '<p class="x-err">Choisis la date du rappel.</p>'; return; } rel = { statut: 'a_venir', echeance: v }; note = 'Rappeler le ' + fmtD(v); done = `Noté : rappel le ${fmtD(v)}.`; }
  else { const t = $('#r-call-t', m).value.trim(); if (!t) { msg.innerHTML = '<p class="x-err">Écris en quelques mots ce qui s’est dit.</p>'; $('#r-call-t', m).focus(); return; } rel = { statut: 'faite', dateEnvoi: iso(new Date()) }; note = t; done = 'Noté. Change le statut de la candidature si la réponse le demande.'; }
  if (!(await patch('relances/' + r.id, rel))) return;
  if (cand) await patch('candidatures/' + cand.id, { historique: [...(cand.historique || []), { date: nowIso(), ev, note, par: 'Eli' }] });
  m.querySelectorAll('.x-call-later,.x-call-ok').forEach(x => { x.hidden = true; });
  msg.innerHTML = `<p class="x-ok">${esc(done)}${kind === 'ok' && cand ? ` <button type="button" class="x-link" data-opencand2="${esc(cand.id)}">Ouvrir la candidature</button>` : ''}</p>`;
}
const lowFirst = t => /^[A-ZÀ-Ý][a-zà-ÿ]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t;
const dePoste = t => (/^[aeiouyàâéèêëîïôöûüh]/i.test(t) ? 'd’' : 'de ') + t;
function relanceBody(ton, r, c, o) {
  const poste = lowFirst(String(r.poste || c.poste || 'ce poste').replace(/\s*\(?\b[HF]\s?\/\s?[HF]\)?/g, '').replace(/\s*,\s*$/, '').trim()), date = c.dateEnvoi && toDate(c.dateEnvoi) ? toDate(c.dateEnvoi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '', ref = o.reference || c.reference ? ` (réf. ${o.reference || c.reference})` : '';
  const quand = date ? `, envoyée le ${date}` : '';
  if (ton === 'Court') return `Bonjour,\n\nJe reviens vers vous au sujet de ma candidature au poste ${dePoste(poste)}${ref}${quand}. Le poste m’intéresse toujours : pouvez-vous me dire où en est le recrutement ?\n\nMerci d’avance,\n${SIGN()}`;
  if (ton === 'Formel') return `Madame, Monsieur,\n\n${date ? `Le ${date}, je vous ai transmis` : 'Je vous ai transmis'} ma candidature au poste ${dePoste(poste)}${ref}. Je souhaiterais savoir si elle a pu être étudiée. Je reste à votre disposition pour un entretien et pour tout document complémentaire.\n\nJe vous prie d’agréer, Madame, Monsieur, mes salutations distinguées.\n\n${SIGN()}`;
  return `Bonjour,\n\nJe vous ai envoyé ma candidature au poste ${dePoste(poste)}${ref}${quand}, et je me permets de prendre des nouvelles. Ce poste me motive toujours autant, et je serais contente d’en parler avec vous, au téléphone ou lors d’un rendez-vous, quand cela vous arrange.\n\nBelle journée,\n${SIGN()}`;
}
function openRelance(id) {
  const r = S.relances.find(x => x.id === id); if (!r) return;
  const c = S.candidatures.find(x => x.id === r.candidature) || {};
  const o = linkedOffer(c) || {};
  const m0 = r.mail || {};
  const to = firstEmail(m0.to, isEmail(r.contact) ? r.contact : '', c.emailRecruteur, c.contact);
  const def = relanceBody(r.ton || 'Chaleureux', r, c, o);
  const obj0 = m0.objet || `Suivi de ma candidature – ${r.poste || c.poste || ''}`, body0 = m0.corps || def;
  const tel = r.telephone || phoneOf(r.contact) || phoneOf(r.texteTelephone);
  const plat = safeUrl(r.lienPlateforme) || safeUrl(c.url) || safeUrl(o.url);
  const canal = r.canal === 'Gmail' || (!r.canal && to) ? 'Gmail' : r.canal || (to ? 'Gmail' : 'plateforme');
  const info = canal === 'Gmail' ? '' : `<div class="b-context-note x-canal">${ic(canal === 'telephone' ? 'messages-square' : 'external-link')}<span><strong>${CANAL_LABEL[canal] || 'Sans adresse mail'}</strong>${r.contact && !isEmail(r.contact) ? `<br>${esc(r.contact)}` : ''}${r.motif ? `<br><small>${esc(r.motif)}</small>` : ''}</span></div>`;
  const order = relOrder(relGroup(r)), idx = order.indexOf(id), nextId = idx >= 0 ? order[idx + 1] : null;
  modal(`<h2>Relance</h2><p class="b-page-description">${esc(r.poste || c.poste || '')} · ${esc(r.employeur || c.entreprise || '')}${order.length > 1 && idx >= 0 ? ` · <span class="x-rel-pos">${idx + 1} sur ${order.length}</span>` : ''}</p>
  ${info}
  ${r.texteTelephone || (canal === 'telephone') ? `<label>À dire au téléphone</label>${r.texteTelephone ? `<div class="x-prose x-say">${esc(r.texteTelephone)}</div>` : `<p class="x-empty-small">${tel ? 'Présente-toi, rappelle le poste et la date d’envoi, puis demande où en est le recrutement.' : 'Je cherche le numéro et je prépare le texte au prochain suivi.'}</p>`}<div class="x-docrow">${tel ? `<a class="x-btn primary" href="tel:${esc(tel.replace(/[\s.-]/g, ''))}">${ic('messages-square')}Appeler le ${esc(tel)}</a>` : ''}${r.texteTelephone ? `<button class="x-btn" data-copytel>${ic('file-text')}Copier le texte</button>` : ''}</div>` : ''}
  ${canal === 'telephone' || tel ? callBlock() : ''}
  <label>Le ton</label><div class="x-chips">${['Court','Chaleureux','Formel'].map(t => `<button class="x-chip ${r.ton === t ? 'on' : ''}" data-ton="${t}">${t}</button>`).join('')}</div>
  <label for="r-to">À${canal === 'Gmail' ? '' : ' (si tu as une adresse)'}</label><input id="r-to" type="email" value="${esc(to)}" autocapitalize="none" placeholder="adresse@employeur.fr">
  <label for="r-obj">Objet</label><input id="r-obj" value="${esc(obj0)}">
  <label for="r-body">Message</label><textarea id="r-body" rows="9">${esc(body0)}</textarea>
  <div id="r-msg"></div>
  <div class="x-sheet-foot x-sheet-foot-wrap"><button class="b-button b-button-secondary" data-x>Fermer</button>${nextId ? `<button class="b-button b-button-secondary" data-next>Relance suivante${ic('chevron-right')}</button>` : ''}<button class="b-button b-button-secondary" data-copymsg>Copier le message</button><button class="b-button b-button-secondary" data-mark>Déjà relancée</button>${canal === 'Gmail' ? `<button class="b-button b-button-primary" data-send>${ic('arrow-up-right')}Ouvrir dans Gmail</button>` : `<button class="b-button b-button-secondary" data-send>${ic('arrow-up-right')}Écrire un mail</button>${plat ? `<a class="b-button b-button-primary" href="${esc(plat)}" target="_blank" rel="noopener">${ic('external-link')}Ouvrir la plateforme</a>` : ''}`}</div>`, m => {
    m.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-next')) return openRelance(nextId);
      if (b.dataset.opencand2) { closeModal(); return openCand(b.dataset.opencand2); }
      if (b.dataset.call) { m.querySelectorAll('[data-call]').forEach(x => x.classList.toggle('on', x === b)); $('#r-msg', m).innerHTML = ''; if (b.dataset.call === 'none') return callOutcome(r, c, 'none', m); $('.x-call-later', m).hidden = b.dataset.call !== 'later'; $('.x-call-ok', m).hidden = b.dataset.call !== 'ok'; return; }
      if (b.dataset.callok) return callOutcome(r, c, b.dataset.callok, m);
      if (b.dataset.ton) {
        const ton = b.dataset.ton, ta = $('#r-body', m), before = ta.value, txt = relanceBody(ton, r, c, o);
        m.querySelectorAll('[data-ton]').forEach(x => x.classList.toggle('on', x === b));
        ta.value = txt;
        const { draftId, draftUrl, ...rest } = r.mail || {};
        patch('relances/' + r.id, { ton, mail: { ...rest, corps: txt, ton, draftId: '', draftUrl: '', ...(draftId ? { ancienBrouillon: draftId } : {}) } });
        $('#r-msg', m).innerHTML = `<p class="x-ok">Message réécrit sur un ton ${ton.toLowerCase()}. Tu peux encore le modifier. <button type="button" class="x-link" data-undoton>Revenir au texte d’avant</button></p>`;
        m._beforeTon = before;
        return;
      }
      if (b.hasAttribute('data-undoton')) { $('#r-body', m).value = m._beforeTon || body0; $('#r-msg', m).innerHTML = ''; return; }
      if (b.hasAttribute('data-x')) return closeModal();
      if (b.hasAttribute('data-copymsg')) return copyText($('#r-body', m).value);
      if (b.hasAttribute('data-copytel')) return copyText(r.texteTelephone || '');
      if (b.hasAttribute('data-mark')) { if (b.disabled) return; b.disabled = true; if (await patch('relances/' + r.id, { statut: 'faite', dateEnvoi: iso(new Date()) })) { const txt = await relanceSuite(r, c); $('#r-msg', m).innerHTML = `<p class="x-ok">${esc(txt)}</p>`; toast('Relance notée comme faite'); } else b.disabled = false; return; }
      if (b.hasAttribute('data-send')) {
        const msg = $('#r-msg', m), to2 = $('#r-to', m).value.trim(), obj = $('#r-obj', m).value, body = $('#r-body', m).value;
        if (!isEmail(to2)) { msg.innerHTML = `<p class="x-err">Il n’y a pas d’adresse mail pour cette relance. ${plat ? 'Relance depuis la plateforme (bouton « Ouvrir la plateforme ») avec « Copier le message », ' : 'Utilise « Copier le message », '}ou écris une adresse dans le champ « À ».</p>`; return; }
        const changed = to2 !== to || obj !== obj0 || body !== body0;
        const href = safeUrl(m0.draftUrl) && !changed ? m0.draftUrl : gmailCompose(to2, obj, body);
        window.open(href, '_blank', 'noopener');
        msg.innerHTML = `<p class="x-ok">${safeUrl(m0.draftUrl) && changed ? 'Tu as modifié le message : il s’ouvre dans un nouveau mail Gmail avec ton texte (le brouillon préparé garde l’ancienne version, tu peux le supprimer). ' : ''}Envoie-le depuis Gmail, puis appuie sur « Déjà relancée ».</p>`;
        const { draftId: dI, draftUrl: dU, ...m1 } = m0;
        patch('relances/' + r.id, { mail: changed ? { ...m1, to: to2, objet: obj, corps: body, draftId: '', draftUrl: '', ...(dI ? { ancienBrouillon: dI } : {}) } : { ...m0, to: to2, objet: obj, corps: body } });
      }
    });
  });
}
function laterRelance(id) {
  const r = S.relances.find(x => x.id === id); if (!r) return;
  modal(`<h2>Reporter la relance</h2><label for="rl">Nouvelle date</label><input id="rl" type="date" value="${iso(addWorkDays(new Date(), 3))}"><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Reporter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => { if (await patch('relances/' + id, { echeance: $('#rl', m).value, statut: 'a_venir' })) { toast('Relance reportée'); closeModal(); } };
  });
}

/* ============ ENTRETIENS ============ */
function vEntretiens() {
  const list = realEnts().sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const isPast = e => ['Passé', 'Annulé'].includes(e.statut) || (daysTo(e.date) !== null && daysTo(e.date) < -7);
  const up = list.filter(e => !isPast(e)), past = list.filter(isPast).reverse();
  return `${heading('Préparer la rencontre', 'Entretiens', 'Les rendez-vous, les échanges à préparer et les informations utiles avant un entretien.')}
  ${up.length ? up.map(entCard).join('') : `<div class="b-empty"><span class="b-empty-icon">${ic('messages-square')}</span><h3>${past.length ? 'Aucun entretien à venir' : 'Aucun entretien pour le moment'}</h3><p>Dès qu’un recruteur te propose un rendez-vous, je prépare tout ici. En attendant, entraîne-toi juste en dessous.</p></div>`}
  ${trainingPanel()}
  ${past.length ? `<details class="x-fam x-past" data-k="ent-past"><summary><strong>Passés et annulés</strong><small style="color:var(--muted-foreground)">${past.length}</small>${ic('chevron-down')}</summary><div class="x-past-list">${past.map(entCard).join('')}</div></details>` : ''}
  <div class="x-more"><button class="b-button b-button-secondary" data-act="addEnt">${ic('pencil-line')}Ajouter un entretien</button></div>`;
}
function entOffer(e) {
  const c = S.candidatures.find(x => x.id === e.candidature) || S.candidatures.find(x => norm(x.entreprise).includes(norm(e.employeur).slice(0, 12)) && (!e.poste || norm(x.poste) === norm(e.poste)));
  return (c && linkedOffer(c)) || S.offres.find(o => norm(o.employeur) === norm(e.employeur) && (!e.poste || norm(o.poste) === norm(e.poste))) || S.offres.find(o => norm(o.employeur) === norm(e.employeur)) || {};
}
function entQuestions(e) {
  const o = entOffer(e), poste = String(e.poste || o.poste || 'ce poste').replace(/\s*\(?\b[HF]\s?\/\s?[HF]\)?/g, '').replace(/\s*[—–-]\s*\d{4}-\d+.*$/, '').replace(/\s*\(r[ée]f[^)]*\)/i, '').trim(), emp = e.employeur || 'cette structure';
  const ms = (Array.isArray(o.missions) ? o.missions : String(o.missions || '').split(/\n|;|•/)).map(x => String(x).trim().replace(/[.;]+$/, '')).filter(x => x.length > 8).slice(0, 3);
  const low = lowFirst;
  return ['Pouvez-vous vous présenter en quelques mots ?', 'Que savez-vous de notre structure, et pourquoi avoir postulé chez nous ?', `Qu’est-ce qui vous attire dans le poste ${dePoste(low(poste))} ?`,
    ...ms.map(x => `Le poste demande de « ${low(x)} ». Avez-vous déjà fait quelque chose de proche ? Comment vous y prendriez-vous ?`),
    'Racontez une situation où un client ou un usager était mécontent. Qu’avez-vous fait ?', 'Pourquoi quitter votre poste actuel ?', 'Quelles sont vos disponibilités ?'];
}
function nextSuivi() {
  const n = new Date();
  for (let i = 0; i < 12; i++) { const d = new Date(n); d.setDate(n.getDate() + i); if (!isWorkday(d)) continue; for (const x of [9, 13, 18]) { const t = new Date(d); t.setHours(x, 30, 0, 0); if (t > n) return `${i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : fmtD(t)} à ${x} h 30`; } }
  return 'au prochain suivi';
}
function selfCheck(ans) {
  const words = ans.split(/\s+/).filter(Boolean).length, mins = Math.max(1, Math.round(words / 130));
  const ex = /(par exemple|un jour|une fois|quand |lorsque|chez (dpi|o.?tacos|mcdo|mcdonald)|à castres|à mazamet)/i.test(ans);
  const res = /\d|résultat|du coup|au final|finalement|ce qui a permis|j.ai obtenu|ça a|a gardé|a pu|résolu|réglé|corrigé|remercié|satisfait|content/i.test(ans);
  const moi = /\b(j.ai|je |j.étais|j.organis|j.ai pris)/i.test(ans);
  const it = [[ex, 'un exemple tiré de ton parcours'], [moi, 'ce que tu as fait, toi'], [res, 'le résultat (un chiffre, une suite)'], [words >= 40 && words <= 260, words < 40 ? 'réponse courte : développe un peu (30 secondes à l’oral au moins)' : words > 260 ? `environ ${mins} min à l’oral : resserre un peu` : `environ ${mins} min à l’oral`]];
  return `<ul class="x-selfcheck">${it.map(([ok, t]) => `<li class="${ok ? 'ok' : 'ko'}">${ok ? '✓' : '○'} ${esc(t)}</li>`).join('')}</ul>`;
}
const DEFAULT_CHECK = ['Confirmer ma présence au recruteur', 'Relire l’offre et mes deux exemples', 'Préparer pièce d’identité, CV imprimé et carnet', 'Vérifier le trajet et l’heure de départ', 'Choisir ma tenue la veille'];
function entCard(e) {
  const t = daysTo(e.date), checks = e.checklist || DEFAULT_CHECK.map(x => ({ t: x, done: false }));
  const qs = (e.questions && e.questions.length) ? e.questions : entQuestions(e);
  const past = t !== null && t < 0, open = ['Proposé', 'Confirmé', undefined, ''].includes(e.statut);
  const tel = phoneOf(e.contact);
  return `<section class="b-panel x-panel x-ent" data-ent="${esc(e.id)}"><div class="b-section-heading"><div><p class="b-mini-label">${esc(e.modalite || 'Entretien')}</p><h2>${esc(e.employeur)}</h2><p class="b-page-description" style="margin:2px 0 0">${esc(e.poste || '')}</p></div>
  ${t !== null ? `<span class="x-countdown">${t > 0 ? `Dans <b>${t}</b> jour${t > 1 ? 's' : ''}` : t === 0 ? '<b>Aujourd’hui</b>' : 'Passé'}</span>` : ''}</div>
  ${past && open ? `<div class="x-ent-after"><strong>Comment s’est passé cet entretien ?</strong><div class="x-actions"><button class="x-btn primary" data-eset="${esc(e.id)}" data-v="Passé">Il a eu lieu</button><button class="x-btn" data-eset="${esc(e.id)}" data-v="Reporté">Reporté</button><button class="x-btn" data-eset="${esc(e.id)}" data-v="Annulé">Annulé</button></div><small>Note ton ressenti plus bas, il servira pour la suite.</small></div>` : ''}
  <dl class="b-detail-fields" style="margin-top:6px">
    <div><dt>${ic('calendar-days')}Date</dt><dd>${esc(fmtD(e.date))}${fmtH(e.date) ? ' à ' + fmtH(e.date) : ''}${e.statut ? ' · ' + esc(e.statut) : ''}</dd></div>
    ${e.lieu ? `<div><dt>${ic('map-pin')}Lieu</dt><dd>${esc(e.lieu)}</dd></div>` : ''}
    ${e.trajet ? `<div><dt>${ic('route')}Accès</dt><dd>${esc(e.trajet)}</dd></div>` : ''}
    ${e.interlocuteur ? `<div><dt>${ic('messages-square')}Interlocuteurs</dt><dd>${esc(e.interlocuteur)}</dd></div>` : ''}
    ${e.contact ? `<div><dt>${ic('user-round')}Contact</dt><dd>${esc(e.contact)}${tel ? ` <a class="x-link" href="tel:${esc(tel.replace(/[\s.-]/g, ''))}">Appeler</a>` : ''}</dd></div>` : ''}
    ${e.deroule ? `<div><dt>${ic('clock3')}Déroulé</dt><dd>${esc(e.deroule)}</dd></div>` : ''}
    ${e.etapes ? `<div><dt>${ic('list-checks')}Étapes</dt><dd>${esc(e.etapes)}</dd></div>` : ''}
    ${e.vigilance ? `<div><dt>${ic('eye')}À prévoir</dt><dd>${esc(e.vigilance)}</dd></div>` : ''}
  </dl>
  ${entExtras(e)}
  <div class="x-ent-body">
  <h3 class="x-ent-h">Avant le jour J</h3>
  ${checks.map((c, i) => `<label class="x-check"><input type="checkbox" data-echeck="${i}" ${c.done ? 'checked' : ''}><span>${esc(c.t)}</span></label>`).join('')}
  ${e.prepa ? `<details class="ip-chapter" data-k="prepa-${esc(e.id)}" style="margin-top:14px"><summary>Ma préparation${ic('chevron-down')}</summary><div class="ip-content x-prose">${esc(e.prepa)}</div></details>` : ''}
  <details class="ip-chapter" data-k="rev-${esc(e.id)}" style="margin-top:8px"><summary>Mode révision${ic('chevron-down')}</summary><div class="ip-content">
    <p>Une question à la fois. Réponds comme à l’oral (tu peux dicter avec le micro du clavier), puis garde ta réponse : tu as tout de suite un premier repère, et mon retour détaillé arrive au suivi de ${nextSuivi()}.</p>
    ${(() => { const fb = S.ui.revFb && S.ui.revFb.id === e.id ? S.ui.revFb : null, ri = fb && fb.i < qs.length ? fb.i : 0; return `<div class="x-qa" data-rev data-i="${ri}"><small>${ri + 1} sur ${qs.length}</small><h4>${esc(qs[ri])}</h4><textarea id="rev-${esc(e.id)}" rows="4" placeholder="Ma réponse…">${fb ? esc(fb.ans) : ''}</textarea><div class="x-actions"><button class="x-btn primary" data-rfb>Garder ma réponse</button><button class="x-btn" data-rnext>Question suivante</button></div><div class="x-fb">${fb ? fb.html : ''}</div></div>`; })()}
    ${(e.revisions || []).filter(x => x.retour).map(x => `<div class="x-feedback"><strong>${esc(x.q)}</strong><p>${esc(x.retour)}</p></div>`).join('')}
  </div></details>
  <label for="deb-${esc(e.id)}" class="x-ent-label">Mon ressenti après l’entretien</label><textarea id="deb-${esc(e.id)}" class="x-letter x-ent-ta">${esc(e.ressenti || '')}</textarea>
  <div class="x-actions"><button class="x-btn" data-esave="${esc(e.id)}">Enregistrer</button><select class="x-btn" data-estat="${esc(e.id)}" aria-label="Statut de l’entretien">${['Proposé','Confirmé','Reporté','Passé','Annulé'].map(s => `<option ${e.statut === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
  </div>
  <script type="application/json" data-qs>${JSON.stringify(qs).replace(/</g, '\\u003c')}</script></section>`;
}

function trainingQs() {
  const qs = ['Pouvez-vous vous présenter en quelques mots ?', 'Pourquoi souhaitez-vous changer de poste ?', 'Racontez une situation où un client ou un usager était mécontent. Qu’avez-vous fait ?'];
  const cands = S.candidatures.filter(c => !isClosedCand(c) && candStatus(c) !== 'sans_reponse').sort((a, b) => String(b.dateEnvoi || '').localeCompare(String(a.dateEnvoi || '')));
  for (const c of cands) {
    const o = linkedOffer(c) || {}, ms = (Array.isArray(o.missions) ? o.missions : String(o.missions || '').split(/\n|;|•/)).map(x => String(x).trim().replace(/[.;]+$/, '')).filter(x => x.length > 8);
    if (!ms.length) continue;
    const poste = String(c.poste || o.poste || '').replace(/\s*\(?\b[HF]\s?\/\s?[HF]\)?/g, '').trim();
    qs.push(`Pour le poste ${dePoste(lowFirst(poste))} chez ${c.entreprise || o.employeur}, il faut « ${lowFirst(ms[0])} ». Avez-vous déjà fait quelque chose de proche ?`);
    if (qs.length >= 10) break;
  }
  qs.push('Quelles sont vos disponibilités ?');
  return qs;
}
function trainingPanel() {
  const e = S.entretiens.find(isTraining) || { id: 'ENTRAINEMENT' }, qs = trainingQs();
  const fb = S.ui.revFb && S.ui.revFb.id === 'ENTRAINEMENT' ? S.ui.revFb : null, ri = fb && fb.i < qs.length ? fb.i : 0;
  const done = (e.revisions || []).filter(x => x.retour), waiting = (e.revisions || []).filter(x => !x.retour).length;
  return `<section class="b-panel x-panel x-ent x-train" data-ent="ENTRAINEMENT"><div class="b-section-heading"><div><p class="b-mini-label">Sans attendre un entretien</p><h2>S’entraîner</h2></div></div>
  <div class="x-ent-body"><p class="b-page-description" style="margin:0 0 10px">Des questions tirées des offres où tu as postulé. Réponds comme à l’oral (tu peux dicter avec le micro du clavier), puis garde ta réponse : premier repère tout de suite, mon retour détaillé au suivi de ${nextSuivi()}.</p>
  <div class="x-qa" data-rev data-i="${ri}"><small>${ri + 1} sur ${qs.length}</small><h4>${esc(qs[ri])}</h4><textarea id="rev-ENTRAINEMENT" rows="4" placeholder="Ma réponse…">${fb ? esc(fb.ans) : ''}</textarea><div class="x-actions"><button class="x-btn primary" data-rfb>Garder ma réponse</button><button class="x-btn" data-rnext>Question suivante</button></div><div class="x-fb">${fb ? fb.html : ''}</div></div>
  ${waiting ? `<p class="x-ent-note">${plural(waiting, 'réponse attend', 'réponses attendent')} mon retour.</p>` : ''}
  ${done.length ? `<details class="ip-chapter" data-k="train-fb" style="margin-top:10px"><summary>Mes retours (${done.length})${ic('chevron-down')}</summary><div class="ip-content">${done.slice(-10).reverse().map(x => `<div class="x-feedback"><strong>${esc(x.q)}</strong><p>${esc(x.retour)}</p></div>`).join('')}</div></details>` : ''}
  </div><script type="application/json" data-qs>${JSON.stringify(qs).replace(/</g, '\\u003c')}</script></section>`;
}
const hhmm = d => `${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`;
function entExtras(e) {
  const t = daysTo(e.date), d = toDate(e.date), timed = /[ T]\d/.test(String(e.date || ''));
  const visio = /visio|teams|zoom|meet|t[ée]l[ée]phon/i.test(`${e.lieu || ''} ${e.modalite || ''}`), mins = minutesOf(e.trajet);
  let out = '';
  if (d && timed && !visio && (t === null || t >= 0)) { const arr = new Date(+d - 10 * 60000); out += mins ? `<p class="x-depart">${ic('clock3')}<span>Pars vers <b>${hhmm(new Date(+arr - mins * 60000))}</b> pour arriver à ${hhmm(arr)}, 10 minutes avant (${mins} min de trajet).</span></p>` : `<p class="x-depart">${ic('clock3')}<span>Vise une arrivée vers <b>${hhmm(arr)}</b>, 10 minutes avant. Le trajet te donne l’heure de départ.</span></p>`; }
  const btns = [];
  if (!visio && (e.lieu || e.employeur)) btns.push(`<a class="x-btn" href="${esc(trajetUrl(e.lieu || e.employeur))}" target="_blank" rel="noopener">${ic('route')}Voir le trajet</a>`);
  if (d && (t === null || t >= 0)) btns.push(`<button type="button" class="x-btn" data-eics="${esc(e.id)}">${ic('calendar-days')}Ajouter à mon agenda</button>`);
  const conf = safeUrl((e.mailConfirmation || {}).draftUrl), merci = safeUrl((e.mailMerci || {}).draftUrl);
  if (conf && e.statut !== 'Passé' && (t === null || t >= 0)) btns.push(`<a class="x-btn" href="${esc(conf)}" target="_blank" rel="noopener">${ic('arrow-up-right')}Mail de confirmation</a>`);
  if (merci) btns.push(`<a class="x-btn" href="${esc(merci)}" target="_blank" rel="noopener">${ic('arrow-up-right')}Mail de remerciement</a>`);
  if (btns.length) out += `<div class="x-actions x-ent-acts">${btns.join('')}</div>`;
  if (!conf && e.statut === 'Proposé' && (t === null || t >= 0)) out += `<p class="x-ent-note">Mail de confirmation : je le prépare en brouillon au prochain suivi.</p>`;
  if (!merci && t !== null && t <= 0 && t >= -2 && !['Annulé', 'Reporté'].includes(e.statut)) out += `<p class="x-ent-note">Mail de remerciement : je le prépare en brouillon au suivi qui suit l’entretien.</p>`;
  return out;
}
/* --- Agenda (.ics) --- */
const icsEsc = v => String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');
const icsDate = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
const icsDay = d => iso(d).replace(/-/g, '');
function downloadIcs(name, lines) {
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Objectif emploi Balma//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', ...lines, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  window.__lastIcs = ics;
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const slug = v => norm(v).replace(/ /g, '-').slice(0, 40);
function entIcs(e) {
  const d = toDate(e.date); if (!d) return;
  const L = [`UID:ent-${e.id}@emploi-balma`, `DTSTAMP:${icsDate(new Date())}`];
  if (/[ T]\d/.test(String(e.date))) L.push(`DTSTART:${icsDate(d)}`, `DTEND:${icsDate(new Date(+d + 3600000))}`); else { const n = new Date(d); n.setDate(n.getDate() + 1); L.push(`DTSTART;VALUE=DATE:${icsDay(d)}`, `DTEND;VALUE=DATE:${icsDay(n)}`); }
  L.push(`SUMMARY:${icsEsc('Entretien · ' + (e.employeur || ''))}`);
  if (e.lieu) L.push(`LOCATION:${icsEsc(e.lieu)}`);
  L.push(`DESCRIPTION:${icsEsc([e.poste, e.interlocuteur && 'Avec ' + e.interlocuteur, e.contact && 'Contact : ' + e.contact].filter(Boolean).join('\n'))}`);
  L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Entretien demain', 'TRIGGER:-P1D', 'END:VALARM', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Entretien dans 2 heures', 'TRIGGER:-PT2H', 'END:VALARM');
  downloadIcs(`entretien-${slug(e.employeur) || 'rdv'}.ics`, L);
}
function relIcs(r) {
  const d = toDate(r.echeance); if (!d) return; const n = new Date(d); n.setDate(n.getDate() + 1);
  downloadIcs(`relance-${slug(r.employeur) || 'relance'}.ics`, [`UID:rel-${r.id}@emploi-balma`, `DTSTAMP:${icsDate(new Date())}`, `DTSTART;VALUE=DATE:${icsDay(d)}`, `DTEND;VALUE=DATE:${icsDay(n)}`, `SUMMARY:${icsEsc('Relance · ' + (r.employeur || ''))}`, `DESCRIPTION:${icsEsc((r.poste || '') + '\nÀ faire depuis l’appli Objectif emploi')}`]);
}

/* ============ DOCUMENTS ============ */
function vDocuments() {
  const cfg = S.cfg.documents || {}, fams = (S.cfg.metiers || {}).familles || [];
  const famOn = name => { const f = fams.find(x => norm(x.nom) === norm(name)); return !f || (f.metiers || []).some(m => m.actif !== false); };
  const famAll = cfg.cvReference || [], fam = famAll.filter(f => famOn(f.famille)), hidden = famAll.length - fam.length;
  const withDocs = S.offres.filter(o => hasDocs(o)), q = norm(S.ui.q || ''), ds = S.ui.docSort || 'date';
  const parOffre = withDocs.filter(o => !q || norm(`${o.employeur} ${o.poste} ${o.commune}`).includes(q)).sort(ds === 'employeur' ? (x, y) => String(x.employeur || '').localeCompare(String(y.employeur || ''), 'fr', { sensitivity: 'base' }) : (x, y) => String((y.docs || {}).faitLe || y.ajouteeLe || '').localeCompare(String((x.docs || {}).faitLe || x.ajouteeLe || '')));
  const lib = answerLibrary(), tab = S.ui.docTab || 'familles';
  const tabs = [['familles', 'Par famille de métier'], ['offres', `Par candidature (${withDocs.length})`], ['reponses', `Mes réponses (${lib.length})`], ['pieces', 'Mes pièces'], ['parcours', 'Mon parcours']];
  const refBtns = f => [['visuel', 'CV visuel'], ['ats', 'CV ATS'], ['lettre', 'Lettre']].map(([k, l]) => { const id = driveIdOf(f[k] || f[k + 'Url']); return id ? `<a class="x-btn" href="https://drive.google.com/uc?export=download&id=${esc(id)}" target="_blank" rel="noopener">${ic('download')}${l}</a><button type="button" class="x-eye" data-drivepreview="${esc(id)}" aria-label="Aperçu ${l}">${ic('eye')}</button>` : ''; }).join('');
  let body = '';
  if (tab === 'familles') body = `<div class="x-docs" style="margin-top:14px">${fam.map(f => `<div class="x-doc"><h3>${esc(f.famille)}</h3><div class="x-docrow">${refBtns(f) || '<span class="x-empty-small">Pas encore de modèle pour cette famille.</span>'}</div></div>`).join('') || '<p class="x-empty-small">Tes CV et lettres de référence apparaîtront ici.</p>'}</div>
    ${hidden ? `<p class="x-empty-small">${hidden > 1 ? `${hidden} familles désactivées sont masquées` : '1 famille désactivée est masquée'}. Réactive-la dans Métiers pour revoir ses modèles.</p>` : ''}
    ${(cfg.dossiers || []).length ? `<div class="b-panel x-panel"><div class="b-section-heading"><h2>Dans ton Drive</h2></div><div class="x-drive-links">${cfg.dossiers.map(d => safeUrl(d.url) ? `<a class="x-linkcard" href="${esc(d.url)}" target="_blank" rel="noopener"><span class="x-lc-ic">${ic('folder-open')}</span><span class="x-lc-tx"><b>${esc(d.nom)}</b><small>Google Drive</small></span>${ic('chevron-right')}</a>` : '').join('')}</div></div>` : ''}`;
  else if (tab === 'offres') body = `<div class="b-toolbar"><label class="b-search">${ic('search')}<input id="q-docs" placeholder="Rechercher un employeur, un poste…" value="${esc(S.ui.q)}"></label><label class="b-filter x-sort x-sort-cand">${ic('list-filter')}<select id="sort-docs" aria-label="Trier les documents"><option value="date" ${ds === 'date' ? 'selected' : ''}>Plus récents</option><option value="employeur" ${ds === 'employeur' ? 'selected' : ''}>Employeur, de A à Z</option></select>${ic('chevron-down')}</label></div>
    <div class="x-docs">${parOffre.map(o => `<div class="x-doc"><h3>${esc(o.employeur)}</h3><p>${esc(o.poste)}${(o.docs || {}).faitLe ? ` · ${esc(fmtD(o.docs.faitLe))}` : ''}</p><div class="x-docrow">${['cv', 'ats', 'lettre'].filter(k => hasDoc(o, k)).map(k => `<a class="x-btn" href="https://drive.google.com/uc?export=download&id=${esc(driveId(o, k))}" target="_blank" rel="noopener">${ic('download')}${{ cv: 'CV', ats: 'CV ATS', lettre: 'Lettre' }[k]}</a><button type="button" class="x-eye" data-drivepreview="${esc(driveId(o, k))}" aria-label="Aperçu">${ic('eye')}</button>`).join('')}${safeUrl((o.docs || {}).dossierDrive) ? `<a class="x-btn" href="${esc(o.docs.dossierDrive)}" target="_blank" rel="noopener">${ic('folder-open')}Dossier</a>` : ''}<button class="x-btn" data-offer="${esc(o.id)}">Fiche</button></div></div>`).join('') || `<p class="x-empty-small">${q ? 'Rien ne correspond à ta recherche.' : 'Les CV et lettres adaptés apparaîtront ici.'}</p>`}</div>`;
  else if (tab === 'reponses') body = `<p class="b-page-description" style="margin:14px 0 10px">Tes réponses de formulaire déjà relues, tirées des offres où tu as modifié au moins une réponse. Je m’en sers aussi comme base pour les prochains formulaires.</p>
    <div class="x-docs">${lib.map((x, i) => `<div class="x-doc x-lib"><h3>${esc(x.q)}</h3><p class="x-frm-r">${esc(x.r)}</p><div class="x-docrow"><button type="button" class="x-btn primary" data-copylib="${i}">${ic('file-text')}Copier</button><button type="button" class="x-btn" data-offer="${esc(x.o.id)}">Voir l’offre</button></div><small class="x-lib-src">Tirée de : ${esc(x.o.poste)} · ${esc(x.o.employeur)}</small></div>`).join('') || '<p class="x-empty-small">Quand tu modifies une réponse dans la zone formulaire d’une fiche, elle arrive ici.</p>'}</div>`;
  else if (tab === 'pieces') { const pieces = Array.isArray(cfg.pieces) ? cfg.pieces : []; body = `<p class="b-page-description" style="margin:14px 0 10px">Les liens Drive des pièces qu’un recruteur peut demander : diplôme, attestations d’employeur, permis… Les fichiers restent dans ton Drive.</p>
    <div class="x-docs">${pieces.map((x, i) => `<div class="x-doc"><h3>${esc(x.nom)}</h3><div class="x-docrow">${safeUrl(x.url) ? `<a class="x-btn primary" href="${esc(x.url)}" target="_blank" rel="noopener">${ic('external-link')}Ouvrir</a>` : ''}<button type="button" class="x-btn" data-pdel="${i}">${ic('x')}Retirer</button></div></div>`).join('') || '<p class="x-empty-small">Aucune pièce pour l’instant.</p>'}</div>
    <div class="x-more"><button class="b-button b-button-secondary" data-act="addPiece">${ic('pencil-line')}Ajouter une pièce</button></div>`; }
  else body = vParcours();
  return `${heading('Tes mots, tes expériences', 'Documents', 'Tes CV, lettres, réponses, pièces et ton parcours, réunis au même endroit.')}
  <div class="b-tabs b-opportunity-tabs x-tabs-scroll" role="group">${tabs.map(([k, l]) => `<button class="${tab === k ? 'active' : ''}" data-dtab="${k}">${l}</button>`).join('')}</div>
  ${body}
  ${['familles', 'offres'].includes(tab) ? `<div class="b-context-note b-spaced">${ic('file-text')}<span>Ces modèles servent de base. Le CV et la lettre de chaque candidature sont adaptés au poste avant l’envoi.</span></div>` : ''}`;
}
function answerLibrary() {
  const seen = new Set(), out = [];
  S.offres.filter(o => o.formulaireModifie && Array.isArray(o.formulaire)).sort((x, y) => String(y.ajouteeLe || '').localeCompare(String(x.ajouteeLe || ''))).forEach(o => o.formulaire.forEach(f => {
    if (!f || !String(f.r || '').trim()) return;
    const q = String(f.q || '').replace(/\s*\([^)]*\)\s*$/, '').trim(), k = norm(q);
    if (!k || seen.has(k)) return; seen.add(k); out.push({ q, r: String(f.r), o });
  }));
  return out;
}
function addPiece() {
  modal(`<h2>Ajouter une pièce</h2><p class="b-page-description">Le fichier reste dans ton Drive : je garde seulement son lien.</p>
  <label for="pc-n">Nom</label><input id="pc-n" placeholder="Diplôme du bac"><label for="pc-u">Lien Drive</label><input id="pc-u" type="url" inputmode="url" autocapitalize="none" placeholder="https://drive.google.com/…">
  <div id="pc-err"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Ajouter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const n = $('#pc-n', m).value.trim(), u = normUrl($('#pc-u', m).value);
      if (!n) { $('#pc-err', m).innerHTML = '<p class="x-err">Donne un nom à cette pièce.</p>'; return; }
      if (!u) { $('#pc-err', m).innerHTML = '<p class="x-err">Colle un lien qui commence par https://.</p>'; return; }
      const pieces = [...((S.cfg.documents || {}).pieces || []), { nom: n, url: u }];
      if (await patch('config/documents', { pieces })) { toast('Pièce ajoutée'); closeModal(); }
    };
  });
}
async function delPiece(i) {
  const before = [...((S.cfg.documents || {}).pieces || [])], x = before[i]; if (!x) return;
  if (await patch('config/documents', { pieces: before.filter((_, k) => k !== i) })) toast(`${x.nom} retirée`, { label: 'Annuler', fn: () => patch('config/documents', { pieces: before }) });
}
function vParcours() {
  const P = (S.cfg.profil || {}).parcours || {}, postes = Array.isArray(P.postes) ? P.postes : [];
  return `<p class="b-page-description" style="margin:14px 0 10px">C’est ce dont je me sers pour écrire tes CV, tes lettres et tes réponses de formulaire. Si quelque chose est faux ou manque, corrige-le : je l’utilise dès le suivi suivant.</p>
  <div class="x-docs">${postes.map(x => `<div class="x-doc"><h3>${esc(x.poste || '')}</h3><p>${esc([x.employeur, x.lieu].filter(Boolean).join(', '))}${x.periode ? ' · ' + esc(x.periode) : ''}</p>${x.missions ? `<p class="x-parc-m">${esc(x.missions)}</p>` : ''}</div>`).join('') || '<p class="x-empty-small">Ton parcours n’est pas encore enregistré ici.</p>'}
  ${P.formation ? `<div class="x-doc"><h3>Formation</h3><p class="x-parc-m">${esc(P.formation)}</p></div>` : ''}
  ${P.langues ? `<div class="x-doc"><h3>Langues</h3><p class="x-parc-m">${esc(P.langues)}</p></div>` : ''}</div>
  ${P.maj ? `<p class="x-empty-small">Mis à jour le ${esc(fmtD(P.maj))}.</p>` : ''}
  <div class="x-more"><button class="b-button b-button-primary" data-act="editParcours">${ic('pencil-line')}Corriger mon parcours</button></div>`;
}
function editParcours() {
  const P = structuredClone((S.cfg.profil || {}).parcours || {}), postes = Array.isArray(P.postes) && P.postes.length ? P.postes : [{}];
  const block = (x, i) => `<fieldset class="x-parc-f"><legend>Poste ${i + 1}</legend><label>Poste</label><input data-f="poste" value="${esc(x.poste || '')}"><label>Employeur</label><input data-f="employeur" value="${esc(x.employeur || '')}"><label>Lieu</label><input data-f="lieu" value="${esc(x.lieu || '')}"><label>Période</label><input data-f="periode" value="${esc(x.periode || '')}" placeholder="Depuis mars 2024"><label>Missions</label><textarea data-f="missions" rows="3">${esc(x.missions || '')}</textarea><button type="button" class="x-del-link" data-prm>Retirer ce poste</button></fieldset>`;
  modal(`<h2>Mon parcours</h2><p class="b-page-description">Je m’en sers pour tes CV, tes lettres et tes formulaires.</p><div id="pp">${postes.map(block).join('')}</div>
  <button type="button" class="b-button b-button-secondary" data-padd style="margin-top:10px">Ajouter un poste</button>
  <label for="pf">Formation</label><textarea id="pf" rows="3">${esc(P.formation || '')}</textarea><label for="pl">Langues</label><input id="pl" value="${esc(P.langues || '')}">
  <div id="p-err"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Enregistrer</button></div>`, m => {
    m.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-x')) return closeModal();
      if (b.hasAttribute('data-padd')) { $('#pp', m).insertAdjacentHTML('beforeend', block({}, m.querySelectorAll('.x-parc-f').length)); m.querySelector('.x-parc-f:last-child [data-f=poste]').focus(); return; }
      if (b.hasAttribute('data-prm')) { b.closest('.x-parc-f').remove(); m.querySelectorAll('.x-parc-f legend').forEach((l, i) => { l.textContent = 'Poste ' + (i + 1); }); return; }
      if (b.hasAttribute('data-ok')) {
        const list = [...m.querySelectorAll('.x-parc-f')].map(f => Object.fromEntries([...f.querySelectorAll('[data-f]')].map(i => [i.dataset.f, i.value.trim()]))).filter(x => x.poste || x.employeur);
        if (!list.length) { $('#p-err', m).innerHTML = '<p class="x-err">Garde au moins un poste.</p>'; return; }
        if (await patch('config/profil', { parcours: { postes: list, formation: $('#pf', m).value.trim(), langues: $('#pl', m).value.trim(), maj: iso(new Date()) } })) { toast('Parcours enregistré : je m’en sers dès le prochain suivi'); logJ('Parcours mis à jour', 'action'); closeModal(); }
      }
    });
  });
}
function drivePreview(id) {
  modal(`<h2>Aperçu</h2><iframe class="x-preview" src="https://drive.google.com/file/d/${esc(id)}/preview" title="Aperçu du document"></iframe><p style="font-size:.8rem;color:var(--muted-foreground)">Si l’aperçu reste vide, connecte-toi à ton compte Google ou utilise Télécharger.</p><div class="x-sheet-foot"><a class="b-button b-button-secondary" href="https://drive.google.com/uc?export=download&id=${esc(id)}" target="_blank" rel="noopener">Télécharger</a><button class="b-button b-button-primary" data-x>Fermer</button></div>`, m => m.querySelector('[data-x]').onclick = closeModal);
}

/* ============ EMPLOYEURS ============ */
const isProp = e => e.propose && !e.surveille && !e.refuse && !e.eviter;
function propBanner() {
  const n = S.employeurs.filter(isProp).length;
  return n ? `<div class="x-prop-banner"><span><strong>${plural(n, 'employeur proposé', 'employeurs proposés')}</strong><span class="x-sub" style="display:block">Des employeurs qui recrutent souvent sur tes métiers, avec leur page d’offres. Coche ceux que tu veux que je surveille.</span></span><button class="b-button b-button-primary" data-go="employeurs" data-efilter="proposes">Voir la liste</button></div>` : '';
}
function vEmployeurs() {
  const f = S.ui.empFilter || 'tous', nP = S.employeurs.filter(isProp).length;
  const keep = e => f === 'tous' ? !e.eviter && !isProp(e) : f === 'surveilles' ? e.surveille : f === 'proposes' ? isProp(e) : e.eviter;
  const fs = S.ui.empSect || '', fc = S.ui.empCom || '', secs = [...new Set(S.employeurs.map(e => sectGroup(e.secteur)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr')), coms = [...new Set(S.employeurs.map(e => String(e.commune || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
  const list = S.employeurs.filter(e => keep(e) && (!fs || sectGroup(e.secteur) === fs) && (!fc || String(e.commune || '').trim() === fc) && (!S.ui.q || norm(`${e.nom} ${e.commune} ${e.secteur}`).includes(norm(S.ui.q))))
    .sort((a, b) => String(a.nom).localeCompare(String(b.nom), 'fr'));
  const chips = [['tous','Tous'],['surveilles','Surveillés'], ...(nP || f === 'proposes' ? [['proposes', `Proposés${nP ? ' · ' + nP : ''}`]] : []), ['eviter','À éviter']];
  return `${heading('Ceux qui recrutent près de toi', 'Employeurs', 'Le répertoire de tes employeurs : ce que tu as envoyé, ce qu’ils publient, ce que tu en penses.')}
  <div class="b-toolbar"><label class="b-search">${ic('search')}<input id="q-emp" placeholder="Rechercher un employeur, une commune…" value="${esc(S.ui.q)}"></label><button class="b-button b-button-secondary" data-act="addEmp">${ic('pencil-line')}Ajouter</button><div class="b-layout-switch"><button class="${S.ui.empView === 'carte' ? '' : 'selected'}" data-eview="liste" aria-label="Vue en liste">${ic('list')}</button><button class="${S.ui.empView === 'carte' ? 'selected' : ''}" data-eview="carte" aria-label="Vue sur la carte">${ic('map-pin')}</button></div></div>
  <div class="x-emp-filters"><label class="b-filter x-sort">${ic('list-filter')}<select id="f-sect" aria-label="Secteur"><option value="">Tous les secteurs</option>${secs.map(x => `<option ${x === fs ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>${ic('chevron-down')}</label><label class="b-filter x-sort">${ic('map-pin')}<select id="f-com" aria-label="Commune"><option value="">Toutes les communes</option>${coms.map(x => `<option ${x === fc ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select>${ic('chevron-down')}</label></div>
  <div class="x-chips">${chips.map(([k, l]) => `<button class="x-chip ${f === k ? 'on' : ''}" data-efilter="${k}">${l}</button>`).join('')}</div>
  ${f === 'proposes' ? `<p class="b-page-description" style="margin:6px 0 12px">Je regarde la page d’offres des employeurs surveillés à chaque recherche, quelques-uns par passage. Ceux que tu refuses disparaissent de cette liste.</p>` : f !== 'proposes' && nP ? propBanner() : ''}
  <div class="b-results-line"><span>${plural(list.length, 'employeur')}${fs || fc ? ` · <button class="b-text-button" data-efclear>Retirer les filtres</button>` : ''}</span></div>
  ${S.ui.empView === 'carte' ? empMap(list) : `<div class="x-cards">${list.map(f === 'proposes' ? propCard : empCard).join('') || (f === 'proposes' ? '<p class="x-empty-small">Tu as fait le tri dans toute la liste.</p>' : '<p class="x-empty-small">Aucun employeur ne correspond.</p>')}</div>`}`;
}
function propCard(e) {
  return `<article class="x-card" style="cursor:default"><span class="x-card-top"><span><strong>${esc(e.nom)}</strong><span class="x-sub" style="display:block">${esc([e.secteur, e.commune].filter(Boolean).join(' · '))}</span></span></span>
  ${e.raisonProposition ? `<p class="x-prop-why">${esc(e.raisonProposition)}</p>` : ''}
  <span class="x-tags">${e.pageRecrutement && !e.aCompleter ? `<span class="x-tag ready">${ic('check')} Page d’offres trouvée</span>` : `<span class="x-tag">${e.pageRecrutement ? 'Page d’offres à vérifier' : 'Page d’offres à trouver'}</span>`}${isEmail(e.contact) ? '<span class="x-tag">Adresse de candidature</span>' : ''}</span>
  <span class="x-card-actions"><button type="button" class="x-btn primary" data-psurv="${esc(e.id)}">${ic('bookmark')}Surveiller</button><button type="button" class="x-btn" data-pnon="${esc(e.id)}">${ic('x')}Non merci</button><button type="button" class="x-btn" data-emp="${esc(e.id)}">${ic('file-text')}Voir la fiche</button></span></article>`;
}
function empCard(e) {
  const n = candsForEmployer(e.nom, e.id).length, offers = offersForEmployer(e.nom, e.id).filter(isActiveOffer).length;
  return `<button type="button" class="x-card" data-emp="${esc(e.id)}"><span class="x-card-top"><span><strong>${esc(e.nom)}</strong><span class="x-sub" style="display:block">${esc([e.secteur, e.commune].filter(Boolean).join(' · ') || 'Fiche à compléter au prochain suivi')}</span></span></span>
  <span class="x-tags">${n ? `<span class="x-tag">${plural(n, 'candidature')}</span>` : ''}${offers ? `<span class="x-tag ready">${plural(offers, 'offre en cours', 'offres en cours')}</span>` : ''}${e.surveille ? '<span class="x-tag src-claude">Surveillé</span>' : ''}${e.eviter ? '<span class="x-tag move">À éviter</span>' : ''}</span>${e.surveille ? `<span class="x-wait">${esc(watchLine(e))}</span>` : ''}</button>`;
}
const BALMA = [43.6106, 1.4994];
function loadLeaflet() {
  if (window.L && window.L.map) return Promise.resolve(window.L);
  if (loadLeaflet.p) return loadLeaflet.p;
  loadLeaflet.p = new Promise((res, rej) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'vendor/leaflet/leaflet.css'; document.head.appendChild(css);
    const js = document.createElement('script'); js.src = 'vendor/leaflet/leaflet.js'; js.onload = () => res(window.L); js.onerror = () => { loadLeaflet.p = null; rej(new Error('leaflet')); }; document.head.appendChild(js);
  });
  return loadLeaflet.p;
}
const geoCache = (() => { try { return JSON.parse(localStorage.getItem('geo-cache') || '{}'); } catch (e) { return {}; } })();
async function geocode(q, commune) {
  const k = (commune ? 'c:' : 'a:') + norm(q); if (!norm(q)) return null; if (geoCache[k] !== undefined) return geoCache[k];
  try {
    const r = await fetch(`https://api-adresse.data.gouv.fr/search/?limit=1&lat=43.6&lon=1.45${commune ? '&type=municipality' : ''}&q=${encodeURIComponent(q)}`); if (!r.ok) return null;
    const f = ((await r.json()).features || [])[0], v = f ? [f.geometry.coordinates[1], f.geometry.coordinates[0]] : null;
    geoCache[k] = v; try { localStorage.setItem('geo-cache', JSON.stringify(geoCache)); } catch (e) {} return v;
  } catch (e) { return null; }
}
function empMap(list) {
  afterRender.push(() => drawMap(list));
  return `<div class="x-map-wrap"><div id="x-map" class="x-map" role="region" aria-label="Carte des employeurs"><p class="x-empty-small" style="padding:16px">Chargement de la carte…</p></div>
  <div class="x-map-leg"><span><i class="s"></i>Surveillé</span><span><i class="c"></i>Déjà une candidature</span><span><i class="o"></i>Autre</span><span><i class="z"></i>Repère 30 min</span></div>
  <p class="x-map-note">Le cercle est un repère approximatif : environ 30 minutes de trajet depuis Balma, soit 12 km à vol d’oiseau. Le temps réel dépend de l’heure et du transport. Un employeur sans adresse est placé au centre de sa commune.</p></div>`;
}
async function drawMap(list) {
  const box = $('#x-map'); if (!box) return;
  let L; try { L = await loadLeaflet(); } catch (e) { box.innerHTML = '<p class="x-empty-small" style="padding:16px">La carte ne se charge pas pour le moment (connexion ?). Réessaie plus tard.</p>'; return; }
  if (!document.body.contains(box)) return;
  box.innerHTML = '';
  const map = L.map(box, { scrollWheelZoom: false }).setView(BALMA, 11);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap' }).addTo(map);
  L.circle(BALMA, { radius: 12000, color: '#9a5864', weight: 1, fillOpacity: 0.06, dashArray: '4 4' }).addTo(map);
  L.circleMarker(BALMA, { radius: 6, color: '#423a36', fillColor: '#423a36', fillOpacity: 1 }).addTo(map).bindTooltip('Balma');
  let placed = 0, missing = 0;
  for (const e of list) {
    const adr = String(e.adresse || '').trim(), q = adr ? `${adr} ${e.commune || ''}` : String(e.commune || '').trim();
    if (!q) { missing++; continue; }
    const pos = await geocode(q, !adr); if (!document.body.contains(box)) return; if (!pos) { missing++; continue; }
    const h = [...String(e.id)].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7), j = adr ? [0, 0] : [((h % 1000) / 1000 - 0.5) * 0.012, (((h >> 10) % 1000) / 1000 - 0.5) * 0.016];
    const kind = e.surveille ? 's' : candsForEmployer(e.nom, e.id).length ? 'c' : 'o';
    const mk = L.circleMarker([pos[0] + j[0], pos[1] + j[1]], { radius: 7, color: '#fff', weight: 1.5, fillColor: { s: '#9a5864', c: '#537360', o: '#a8918f' }[kind], fillOpacity: 0.95 }).addTo(map);
    const div = document.createElement('div'); div.className = 'x-map-pop'; div.innerHTML = `<strong>${esc(e.nom)}</strong><small>${esc([e.secteur, e.commune].filter(Boolean).join(' · '))}</small>`;
    const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'x-btn'; bt.textContent = 'Voir la fiche'; bt.onclick = () => openEmployer(e.id); div.appendChild(bt);
    mk.bindPopup(div); placed++;
  }
  box.dataset.placed = placed;
  if (missing) { const n = document.createElement('p'); n.className = 'x-map-note'; n.textContent = `${plural(missing, 'employeur')} sans commune connue ${missing > 1 ? 'ne sont' : 'n’est'} pas sur la carte.`; box.parentNode.appendChild(n); }
}
const sectGroup = v => String(v || '').replace(/\s*\(.*$/, '').trim();
function lastOfferDate(e) {
  const ds = [...offersForEmployer(e.nom, e.id).map(o => o.ajouteeLe), ...S.vues.filter(v => sameEmp(v.employeur, e.nom)).map(v => v.vueLe)].filter(Boolean).sort();
  return ds.length ? ds[ds.length - 1] : '';
}
function watchLine(e) { const lo = lastOfferDate(e); return `${e.derniereVisite ? 'Page d’offres vue le ' + fmtD(e.derniereVisite) : 'Page d’offres pas encore visitée'} · ${lo ? 'dernière offre repérée le ' + fmtD(lo) : 'aucune offre repérée pour l’instant'}`; }
function spontFrom(e) {
  const deja = S.offres.find(o => o.type === 'spontanee' && isActiveOffer(o) && !isApplied(o) && sameEmp(o.employeur, e.nom));
  modal(`<h2>Candidature spontanée</h2><p class="b-page-description">${esc(e.nom)}${e.commune ? ' · ' + esc(e.commune) : ''}</p>
  ${deja ? `<p class="x-err">Une candidature spontanée est déjà en préparation chez cet employeur : ${esc(deja.poste)}.</p>` : ''}
  <p>Je cherche le bon contact et je prépare CV, lettre et mail au prochain suivi. Tu décides ensuite de l’envoyer.</p>
  <label for="sp-p">Pour quel poste ?</label><input id="sp-p" placeholder="Agent administratif ou d’accueil">
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Préparer</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const p = $('#sp-p', m).value.trim() || 'Poste administratif ou d’accueil';
      if (await save('offres/' + uid('OPP-SPONT-ELI'), { poste: 'Candidature spontanée – ' + p, employeur: e.nom, employeurId: e.id, commune: e.commune || '', type: 'spontanee', statut: 'a_consulter', trouvePar: 'Eli', ajouteeLe: iso(new Date()), vue: true, aVerifier: true, url: safeUrl(e.pageRecrutement) || safeUrl(e.site) || '', historique: [{ date: nowIso(), ev: 'Candidature spontanée demandée par toi', note: p, par: 'Eli' }] })) { closeModal(); toast('C’est noté : je la prépare au prochain suivi'); }
    };
  });
}
function openEmployer(id) {
  const e = S.employeurs.find(x => x.id === id); if (!e) return toast('Cet employeur n’existe plus dans ton répertoire.');
  const cands = candsForEmployer(e.nom, e.id), offers = offersForEmployer(e.nom, e.id);
  const rows = [...(isProp(e) && e.raisonProposition ? [['Pourquoi je te le propose', e.raisonProposition]] : []), ...(e.surveille ? [['Surveillance', watchLine(e)]] : []), ['Activité', e.activite], ['Taille', e.taille], ['Avis', e.avis], ['Site', e.site], ['Page recrutement', e.pageRecrutement], ['Contact vérifié', e.contact], ['Trajet', e.trajet]].filter(x => x[1]);
  modal(`<h2>${esc(e.nom)}</h2><p class="b-page-description">${esc([e.secteur, e.commune].filter(Boolean).join(' · '))}</p>
  <dl class="b-detail-fields">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${['Site', 'Page recrutement'].includes(k) && safeUrl(v) ? `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v.replace(/^https:\/\/(www\.)?/, ''))}</a>` : esc(v)}</dd></div>`).join('') || '<p class="x-empty-small">Je complète cette fiche au prochain suivi.</p>'}</dl>
  <h3 class="x-sub-h">Mes candidatures</h3>${cands.map(c => `<button class="x-link" style="display:block;margin:6px 0" data-cand2="${esc(c.id)}">${esc([c.poste, fmtD(c.dateEnvoi), CAND[candStatus(c)][0]].filter(Boolean).join(' · '))}</button>`).join('') || '<p class="x-empty-small">Aucune.</p>'}
  <h3 class="x-sub-h">Offres repérées</h3>${offers.map(o => `<button class="x-link" style="display:block;margin:6px 0" data-offer3="${esc(o.id)}">${esc(o.poste)} · ${esc(STAGES[offerStatus(o)][0])}</button>`).join('') || '<p class="x-empty-small">Aucune.</p>'}
  <button type="button" class="b-button b-button-secondary" data-spont style="width:100%;margin-top:14px">${ic('send')}Préparer une candidature spontanée</button>
  <label for="e-notes">Mes notes</label><textarea id="e-notes" rows="3">${esc(e.notes || '')}</textarea>
  <div class="x-sheet-foot x-sheet-foot-wrap"><button class="b-button b-button-secondary" data-tog="surveille">${e.surveille ? 'Ne plus surveiller' : 'Surveiller'}</button><button class="b-button b-button-secondary" data-tog="eviter">${e.eviter ? 'Ne plus éviter' : 'À éviter'}</button><button class="b-button b-button-primary" data-save>Enregistrer</button></div>`, m => {
    m.addEventListener('click', async ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-spont')) return spontFrom(e);
      if (b.dataset.tog) { if (await patch('employeurs/' + e.id, { [b.dataset.tog]: !e[b.dataset.tog], ...(b.dataset.tog === 'surveille' && !e.surveille ? { aCompleter: true } : {}) })) { toast('Enregistré'); closeModal(); } }
      if (b.hasAttribute('data-save')) { if (await patch('employeurs/' + e.id, { notes: $('#e-notes', m).value })) { toast('Enregistré'); closeModal(); } }
      if (b.dataset.cand2) { closeModal(); openCand(b.dataset.cand2); }
      if (b.dataset.offer3) { closeModal(); openOffer(b.dataset.offer3); }
    });
  });
}

/* ============ MÉTIERS ============ */
function vMetiers() {
  const fams = (S.cfg.metiers || {}).familles || [];
  const sugg = ((S.cfg.metiers || {}).suggestions || []).filter(s => !s.decision);
  const stats = jobStats;
  return `${heading('Ce que je cherche pour toi', 'Métiers', 'Active les métiers que je recherche, classe les familles et ouvre la fiche de chaque métier.')}
  ${sugg.length ? `<section class="b-panel x-panel" style="margin-top:0"><div class="b-section-heading"><h2>Mes suggestions</h2></div>${sugg.map((s, i) => `<div class="x-reply"><strong>${esc(s.label)}</strong><span>${esc(s.famille || '')}${s.pourquoi ? ' · ' + esc(s.pourquoi) : ''}</span><div class="x-links"><button class="x-link" data-sugg="${i}" data-ok="1">L’ajouter</button><button class="x-link" data-sugg="${i}" data-ok="0">Non merci</button></div></div>`).join('')}</section>` : ''}
  <div class="b-context-note" style="margin-top:14px">${ic('sliders-horizontal')}<span>Les familles en priorité 1 sont cherchées en premier et gagnent quelques points de score. Celles en priorité 3 passent en dernier.</span></div>
  <div class="b-toolbar" style="margin-top:14px"><button class="b-button b-button-secondary" data-act="addJob">${ic('pencil-line')}Ajouter un métier</button></div>
  ${fams.map((f, fi) => { const on = (f.metiers || []).filter(m => m.actif !== false).length, act = (f.metiers || []).filter(m => m.actif !== false), sans = act.filter(m => !jobStats(m.label)[0]), garde = act.length - sans.length; return `<details class="x-fam" data-k="fam-${fi}"><summary><strong>${esc(f.nom)}</strong><span class="x-prio">Priorité ${f.priorite || 2}</span><small style="color:var(--muted-foreground)">${on}/${(f.metiers || []).length}</small>${ic('chevron-down')}<span class="x-fam-res">${esc(famResults(f.nom))}</span></summary>
    <div class="x-jobs"><div class="x-job" style="background:#fbf6f3"><span></span><span>Priorité de la famille</span><select class="x-btn" data-fprio="${fi}">${[1, 2, 3].map(p => `<option ${Number(f.priorite || 2) === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
    ${sans.length && garde ? `<div class="x-job x-keep"><span></span><span>${plural(sans.length, 'métier actif n’a', 'métiers actifs n’ont')} jamais donné d’offre<small style="display:block">${plural(garde, 'métier garde', 'métiers gardent')} des offres</small></span><button class="x-link" data-fkeep="${fi}">Les désactiver</button></div>` : sans.length && !garde && act.length ? `<div class="x-job x-keep"><span></span><span><small>Aucun métier de cette famille n’a encore donné d’offre : je n’en désactive aucun.</small></span><span></span></div>` : ''}
    ${(f.metiers || []).map((m, mi) => { const [no, nc] = stats(m.label); return `<div class="x-job"><label class="x-switch"><input type="checkbox" data-job="${fi}.${mi}" ${m.actif !== false ? 'checked' : ''} aria-label="Rechercher ${esc(m.label)}"><i></i></label><span>${esc(m.label)}${m.ajoute ? ' <span class="x-tag new">ajouté</span>' : ''}<small style="display:block">${no ? plural(no, 'offre') : 'Aucune offre'}${nc ? ' · ' + plural(nc, 'candidature') : ''}</small></span><button class="x-link" data-jobfiche="${fi}.${mi}">Fiche</button></div>`; }).join('')}</div></details>`; }).join('')}`;
}
function chooseFamily(c, s) {
  modal(`<h2>Où ranger « ${esc(s.label)} » ?</h2><p class="b-page-description">Je n’ai pas trouvé de famille qui porte exactement le nom « ${esc(s.famille || '')} ». Choisis celle qui convient.</p>
  <div class="x-chips">${c.familles.map((f, i) => `<button type="button" class="x-chip" data-fam="${i}">${esc(f.nom)}</button>`).join('')}${s.famille ? `<button type="button" class="x-chip" data-fam="new">+ Nouvelle famille « ${esc(s.famille)} »</button>` : ''}</div>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button></div>`, m => {
    m.addEventListener('click', async ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-x')) return closeModal();
      if (b.dataset.fam === undefined) return;
      let f; if (b.dataset.fam === 'new') { f = { nom: s.famille, metiers: [] }; c.familles.push(f); } else f = c.familles[+b.dataset.fam];
      s.decision = 'oui'; f.metiers.push({ label: s.label, actif: true, ajoute: true });
      closeModal(); await saveMetiers(c);
    });
  });
}
async function saveMetiers(m) { if (await save('config/metiers', m)) toast('Métiers enregistrés'); }
function openJobFiche(fi, mi) {
  const M = S.cfg.metiers, m = M.familles[fi].metiers[mi], f = m.fiche || {};
  modal(`<h2>${esc(m.label)}</h2><p class="b-page-description">${esc(M.familles[fi].nom)}</p>
  ${f.missions || f.salaire || f.lien ? `<dl class="b-detail-fields">${[['Missions', Array.isArray(f.missions) ? f.missions.join('\n') : f.missions], ['Salaire du coin', f.salaire], ['Ce qui colle à ton parcours', f.lien], ['À développer', f.ecarts], ['Employeurs qui recrutent', f.employeurs]].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd class="x-prose">${esc(v)}</dd></div>`).join('')}</dl>` : m.ficheDemandee ? `<p class="x-ok">Demandée le ${esc(fmtD(m.ficheDemandee))} : je la rédige au prochain suivi (${nextSuivi()}).</p>` : `<p class="x-empty-small">Pas encore de fiche pour ce métier.</p><button type="button" class="b-button b-button-secondary" data-ask style="width:100%">Rédiger cette fiche au prochain suivi</button>`}
  <label for="jf-n">Mes notes sur ce métier</label><textarea id="jf-n" rows="4">${esc(f.notesEli || '')}</textarea>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button><button class="b-button b-button-primary" data-ok>Enregistrer</button></div>`, md => {
    md.querySelector('[data-x]').onclick = closeModal;
    const ask = md.querySelector('[data-ask]'); if (ask) ask.onclick = async () => { const c = structuredClone(S.cfg.metiers); c.familles[fi].metiers[mi].ficheDemandee = iso(new Date()); if (await save('config/metiers', c)) { toast('C’est noté : je rédige la fiche au prochain suivi'); closeModal(); } };
    md.querySelector('[data-ok]').onclick = async () => { const c = structuredClone(S.cfg.metiers); c.familles[fi].metiers[mi].fiche = { ...f, notesEli: $('#jf-n', md).value }; await saveMetiers(c); closeModal(); };
  });
}

function jobStats(label) {
  const l = norm(String(label || '').split(/ — | - /)[0]); if (!l) return [0, 0];
  return [S.offres.filter(o => norm(o.poste).includes(l)).length + S.vues.filter(v => norm(v.poste).includes(l)).length, S.candidatures.filter(c => norm(c.poste).includes(l)).length];
}
function famResults(nom) {
  const k = norm(nom), list = S.candidatures.filter(c => candStatus(c) !== 'abandonnee' && norm(c.famille || (linkedOffer(c) || {}).famille) === k);
  if (!list.length) return 'Aucune candidature pour l’instant';
  const ref = list.filter(c => candStatus(c) === 'refusee').length, adv = list.filter(c => ADVANCED.includes(candStatus(c))).length;
  return `${plural(list.length, 'candidature')} · ${plural(ref, 'refus', 'refus')} · ${adv} en étude ou plus`;
}
async function keepJobs(fi) {
  const before = structuredClone(S.cfg.metiers), c = structuredClone(S.cfg.metiers), f = c.familles[fi]; if (!f) return;
  let n = 0; (f.metiers || []).forEach(m => { if (m.actif !== false && !jobStats(m.label)[0]) { m.actif = false; n++; } });
  if (!n) return;
  if (await save('config/metiers', c)) toast(`${plural(n, 'métier désactivé', 'métiers désactivés')} dans ${f.nom}`, { label: 'Annuler', fn: () => save('config/metiers', before) });
}

/* ============ BILANS ============ */
const viaGroup = v => { const s = String(v || '').trim(); if (!s || /^(\?|non précisé|autre)$/i.test(s)) return 'Non précisé'; if (/^site/i.test(s) && /(entreprise|employeur|workday|eduservices)/i.test(s)) return 'Site de l’employeur'; if (/^mail/i.test(s)) return 'Mail direct'; if (/int[ée]rim/i.test(s)) return 'Agence d’intérim'; return s; };
const ADVANCED = ['en_cours', 'entretien', 'reponse_positive', 'embauchee'];
function worksGroups(list, keyFn) {
  const m = new Map();
  list.forEach(c => { const k = keyFn(c), g = m.get(k) || { k, n: 0, adv: 0, ref: 0, rep: 0 }, st = candStatus(c); g.n++; if (ADVANCED.includes(st)) g.adv++; else if (st === 'refusee') g.ref++; if (hasRealReply(c)) g.rep++; m.set(k, g); });
  const rows = [...m.values()].sort((a, b) => b.n - a.n), big = rows.filter(r => r.n >= 3 && r.k !== 'Non précisé'), small = rows.filter(r => !big.includes(r));
  if (small.length) big.push(small.reduce((a, r) => ({ k: 'Autres', n: a.n + r.n, adv: a.adv + r.adv, ref: a.ref + r.ref, rep: a.rep + r.rep }), { k: 'Autres', n: 0, adv: 0, ref: 0, rep: 0 }));
  return big;
}
function worksRows(groups) {
  const max = Math.max(1, ...groups.map(g => g.n));
  return groups.map(g => `<div class="x-works-row"><div class="x-works-h"><strong>${esc(g.k)}</strong><span>${plural(g.n, 'envoyée')} · ${Math.round(g.rep / g.n * 100)} % de réponses</span></div>
    <div class="x-works-bar" style="width:${Math.max(8, g.n / max * 100)}%" role="img" aria-label="${esc(g.k)} : ${g.adv} en étude ou plus, ${g.ref} refus, ${g.n - g.adv - g.ref} sans suite"><i class="a" style="width:${g.adv / g.n * 100}%"></i><i class="r" style="width:${g.ref / g.n * 100}%"></i></div>
    <small>${g.adv} en étude ou plus · ${plural(g.ref, 'refus', 'refus')} · ${g.n - g.adv - g.ref} sans suite</small></div>`).join('');
}
function vWorks() {
  const sent = S.candidatures.filter(c => candStatus(c) !== 'abandonnee');
  if (sent.length < 5) return '';
  const famOf = c => c.famille || (linkedOffer(c) || {}).famille || 'Non classée';
  const delays = sent.map(c => { const d0 = toDate(c.dateEnvoi); if (!d0) return null; const r = S.reponses.filter(x => x.candidature === c.id && REAL_REPLY.includes(x.type) && !x.spam && toDate(x.date)).map(x => toDate(x.date)).sort((a, b) => a - b)[0]; return r ? Math.max(0, Math.round((r - d0) / 864e5)) : null; }).filter(x => x !== null);
  const moy = delays.length ? Math.round(delays.reduce((a, b) => a + b, 0) / delays.length) : null;
  const motifs = {}; sent.forEach(c => { if (candStatus(c) === 'refusee' && c.motifRefus) motifs[c.motifRefus] = (motifs[c.motifRefus] || 0) + 1; });
  const nRef = sent.filter(c => candStatus(c) === 'refusee').length, nMot = Object.values(motifs).reduce((a, b) => a + b, 0);
  return `<section class="b-panel x-panel x-works" style="margin-top:0"><div class="b-section-heading"><div><p class="b-mini-label">Sur tes ${plural(sent.length, 'candidature envoyée', 'candidatures envoyées')}</p><h2>Ce qui marche</h2></div></div>
    <div class="x-legend"><span><i style="background:var(--sage)"></i>En étude ou plus</span><span><i style="background:var(--rose)"></i>Refus</span><span><i style="background:#e8dcd6"></i>Sans suite</span></div>
    <h3 class="x-works-t">Par canal</h3>${worksRows(worksGroups(sent, c => viaGroup(c.via)))}
    <h3 class="x-works-t">Par famille de métier</h3>${worksRows(worksGroups(sent, famOf))}
    <p class="b-page-description">${moy !== null ? `Délai moyen avant une vraie réponse : ${plural(moy, 'jour')} (sur ${plural(delays.length, 'réponse')}).` : 'Pas encore assez de réponses pour calculer un délai.'} Les accusés de réception automatiques ne comptent pas comme réponse.</p>
    ${nRef ? `<p class="b-page-description">${nMot ? `Motifs de refus notés : ${Object.entries(motifs).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${esc(k)} ${v}`).join(' · ')}.` : 'Aucun motif de refus noté pour l’instant.'}${nRef - nMot > 0 ? ` ${plural(nRef - nMot, 'refus')} sans motif : tu peux le choisir dans la candidature.` : ''}</p>` : ''}
  </section>`;
}
function vBilans() {
  const b = [...S.bilans].sort((x, y) => String(y.semaine || y.id).localeCompare(String(x.semaine || x.id)));
  const jf = S.ui.jf || 'tout', j = [...S.journal].filter(e => jf === 'tout' || (jf === 'eli' ? e.par === 'Eli' : e.par !== 'Eli' && (jf === 'suivi' ? ['suivi', 'passage', 'fiches', 'rattrapage', 'reprise'].includes(e.type) : e.type === jf))).sort((x, y) => (toDate(y.date) || 0) - (toDate(x.date) || 0)).slice(0, 150);
  const cur = b[0];
  const TYPE = { recherche: 'Recherche', suivi: 'Suivi', passage: 'Passage', action: 'Toi', fiches: 'Fiches', rattrapage: 'Rattrapage', reprise: 'Reprise' };
  const works = vWorks();
  return `${heading('Garder le fil', 'Bilans', 'Ce qui marche, le bilan du vendredi, puis le détail de chaque passage.')}
  ${works}
  ${cur ? `<section class="b-panel x-panel"${works ? '' : ' style="margin-top:0"'}><div class="b-section-heading"><div><p class="b-mini-label">${esc(cur.titre || 'Bilan de la semaine')}</p><h2>${esc(cur.periode || '')}</h2></div></div>
    ${cur.chiffres ? `<div class="x-kpis">${Object.entries(cur.chiffres).map(([k, v]) => { const p = (cur.precedents || {})[k]; const tr = p === undefined ? '' : Number(v) > Number(p) ? ` <small class="x-trend up">▲ ${p}</small>` : Number(v) < Number(p) ? ` <small class="x-trend down">▼ ${p}</small>` : ` <small class="x-trend">= ${p}</small>`; return `<div class="x-kpi"><b>${esc(v)}${tr}</b><span>${esc(k)}</span></div>`; }).join('')}</div>` : ''}<div class="x-prose">${esc(cur.texte || '')}</div></section>` : `<div class="b-empty"><span class="b-empty-icon">${ic('activity')}</span><h3>Premier bilan vendredi</h3><p>Chaque vendredi à 18 h 30, je fais le point sur ta semaine.</p></div>`}
  ${b.length > 1 ? `<details class="x-fam" data-k="bilans-prec"><summary><strong>Bilans précédents</strong>${ic('chevron-down')}</summary><div style="padding:0 16px 14px">${b.slice(1).map(x => `<h3 style="font-family:var(--serif);font-weight:400">${esc(x.periode || x.id)}</h3><div class="x-prose" style="font-size:.92rem">${esc(x.texte || '')}</div>`).join('')}</div></details>` : ''}
  ${exportPanel()}
  <section class="b-panel x-panel x-journal"><div class="b-section-heading"><h2>Journal des passages</h2></div>
    <div class="x-chips" role="group" aria-label="Filtrer le journal">${[['tout', 'Tout'], ['eli', 'Toi'], ['recherche', 'Recherche'], ['suivi', 'Suivi']].map(([k, l]) => `<button class="x-chip ${jf === k ? 'on' : ''}" data-jf="${k}">${l}</button>`).join('')}</div>
    ${journalDays(j, TYPE) || '<p class="x-empty-small">Rien pour l’instant.</p>'}</section>`;
}

function journalDays(j, TYPE) {
  const today = iso(new Date()), y = new Date(); y.setDate(y.getDate() - 1); const hier = iso(y);
  const days = []; j.forEach(e => { const d = toDate(e.date), k = d ? iso(d) : '?'; let g = days[days.length - 1]; if (!g || g.k !== k) { g = { k, list: [] }; days.push(g); } g.list.push(e); });
  const li = e => { const d = toDate(e.date); return `<li><time>${d ? hhmm(d).replace(' h ', ':') : ''}</time><span><strong style="font-weight:700">${esc(e.par === 'Eli' ? 'Toi' : (TYPE[e.type] ? `${e.par || 'Claude'} · ${TYPE[e.type]}` : e.par || ''))}</strong> · ${esc(e.texte || '')}</span></li>`; };
  return days.map((g, i) => { const label = g.k === today ? 'Aujourd’hui' : g.k === hier ? 'Hier' : g.k === '?' ? 'Sans date' : fmtD(g.k); const list = `<ul class="x-log">${g.list.map(li).join('')}</ul>`; return i === 0 && (g.k === today || days.length === 1) ? `<h3 class="x-jday-h">${label}</h3>${list}` : `<details class="x-jday" data-k="jd-${g.k}"><summary>${label}<small>${g.list.length}</small>${ic('chevron-down')}</summary>${list}</details>`; }).join('');
}
const monthLabel = mo => { const [y, m] = mo.split('-').map(Number); return `${MOISL[m - 1]} ${y}`; };
const expMonths = () => [...new Set(S.candidatures.map(c => String(c.dateEnvoi || '').slice(0, 7)).filter(x => /^\d{4}-\d{2}$/.test(x)))].sort().reverse();
function exportPanel() {
  const months = expMonths(); if (!months.length) return '';
  const cur = months.includes(S.ui.expMonth) ? S.ui.expMonth : months[0], n = S.candidatures.filter(c => String(c.dateEnvoi || '').startsWith(cur)).length;
  return `<section class="b-panel x-panel x-export"><div class="b-section-heading"><div><p class="b-mini-label">Si France Travail ou un conseiller te la demande</p><h2>Mes démarches du mois</h2></div></div>
    <div class="x-exp-row"><label class="b-filter x-sort">${ic('calendar-days')}<select id="exp-month" aria-label="Mois">${months.map(mo => `<option value="${mo}" ${mo === cur ? 'selected' : ''}>${monthLabel(mo)}</option>`).join('')}</select>${ic('chevron-down')}</label><span class="x-exp-n">${plural(n, 'candidature')}</span></div>
    <div class="x-actions x-exp-acts"><button type="button" class="x-btn primary" data-exp="pdf">${ic('printer')}PDF</button><button type="button" class="x-btn" data-exp="csv">${ic('file-spreadsheet')}Tableur</button></div></section>`;
}
function exportRows(mo) { return S.candidatures.filter(c => String(c.dateEnvoi || '').startsWith(mo)).sort((x, y) => String(x.dateEnvoi).localeCompare(String(y.dateEnvoi))).map(c => [fmtD(c.dateEnvoi), c.entreprise || '', c.poste || '', c.lieu || (linkedOffer(c) || {}).commune || '', viaGroup(c.via), CAND[candStatus(c)][0]]); }
function exportMonth(kind) {
  const months = expMonths(), mo = months.includes(S.ui.expMonth) ? S.ui.expMonth : months[0]; if (!mo) return;
  const rows = exportRows(mo), head = ['Date d’envoi', 'Employeur', 'Poste', 'Lieu', 'Canal', 'Statut'], name = `Demarches_${mo}_Elisa_Sounard`;
  if (kind === 'csv') {
    const csv = '\ufeff' + [head, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    window.__lastCsv = csv;
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a'); a.href = url; a.download = name + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); return;
  }
  const pr0 = S.cfg.profil || {}, nom = pr0.nom || String(pr0.signature || '').split('\n')[0].trim() || 'Mes démarches', box = document.createElement('div'); box.id = 'x-print';
  box.innerHTML = `<button type="button" class="x-print-close">Fermer l’aperçu</button><h1>Démarches de recherche d’emploi</h1><p>${esc(nom)} · ${esc(monthLabel(mo))} · ${plural(rows.length, 'candidature')}</p><div class="x-print-scroll"><table><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="x-print-foot">Édité le ${esc(fmtDL(new Date()))}</p>`;
  { const old = document.getElementById('x-print'); if (old) old.remove(); } const sy = window.scrollY; document.body.appendChild(box); document.body.classList.add('x-printing'); window.scrollTo(0, 0);
  const prev = document.title; document.title = name;
  const done = () => { document.body.classList.remove('x-printing'); box.remove(); document.title = prev; window.scrollTo(0, sy); window.removeEventListener('afterprint', done); };
  box.querySelector('.x-print-close').onclick = done; window.addEventListener('afterprint', done);
  setTimeout(() => { try { window.print(); } catch (er) {} }, 80);
}

/* ============ RÉGLAGE ============ */
const CONTRATS = [['cdi', 'CDI seulement'], ['cdi_cdd12', 'CDI ou CDD de 12 mois et plus'], ['cdi_cdd6', 'CDI ou CDD de 6 mois et plus'], ['tous', 'CDI, CDD de 3 mois et plus, intérim long']];
function vReglage() {
  const r = S.cfg.reglages || {}, sub = S.ui.reglage, R = (S.cfg.profil || {}).regles || {};
  const back = `<button class="b-text-button x-back" data-rsub="">${ic('chevron-right')}Réglage</button>`;
  if (sub === 'criteres') return `${back}${heading('Ma recherche', 'Critères de recherche', 'Claude les applique dès la recherche suivante.')}
  <form id="f-regles" class="x-set x-form">
    <div class="x-setrow"><span><strong>Trajet maximal</strong><small>Porte-à-porte depuis Balma, aux heures de pointe, en voiture ou en Tisséo.</small></span><span class="x-inl"><input type="number" name="trajetMax" required min="10" max="90" inputmode="numeric" value="${esc(R.trajetMax ?? 30)}"> min</span></div>
    <div class="x-setrow"><span><strong>Salaire net fixe minimum</strong><small>Par mois, pour 32 à 35 h.</small></span><span class="x-inl"><input type="number" name="salaireMin" required min="0" step="50" inputmode="numeric" value="${esc(R.salaireMin ?? 1900)}"> €</span></div>
    <div class="x-setrow"><span><strong>En dessous de ce salaire</strong></span><select name="salaireMode"><option value="negocier" ${R.salaireMode !== 'bloquant' ? 'selected' : ''}>Garder l’offre, à négocier</option><option value="bloquant" ${R.salaireMode === 'bloquant' ? 'selected' : ''}>Écarter l’offre</option></select></div>
    <div class="x-setrow"><span><strong>Contrats</strong></span><select name="contrats">${CONTRATS.map(([k, l]) => `<option value="${k}" ${(R.contrats || 'cdi_cdd12') === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="x-setrow"><span><strong>Durée hebdomadaire minimale</strong></span><span class="x-inl"><input type="number" name="heuresMin" required min="10" max="39" inputmode="numeric" value="${esc(R.heuresMin ?? 32)}"> h</span></div>
    <div class="x-setrow"><span><strong>Facturation, devis, SAGE</strong><small>Comptabilité et paie restent exclues.</small></span><select name="facturation"><option value="petite_partie" ${R.facturation !== 'exclue' ? 'selected' : ''}>Acceptés si petite partie du poste</option><option value="exclue" ${R.facturation === 'exclue' ? 'selected' : ''}>Toujours écartés</option></select></div>
    <label for="rg-mots">Mots-clés cherchés à chaque recherche (un par ligne)</label><textarea id="rg-mots" name="motsCles" rows="8">${esc((R.motsCles || []).join('\n'))}</textarea>
    <label for="rg-jours">Jours et horaires</label><textarea id="rg-jours" name="jours" rows="3">${esc(R.jours || '')}</textarea>
    <label for="rg-excl">Missions exclues</label><textarea id="rg-excl" name="exclusions" rows="4">${esc(R.exclusions || '')}</textarea>
    <label for="rg-dipl">Diplôme</label><textarea id="rg-dipl" name="diplome" rows="2">${esc(R.diplome || '')}</textarea>
    <div class="x-sheet-foot"><button type="submit" class="b-button b-button-primary">Enregistrer mes critères</button></div>
  </form>${R.majLe ? `<p class="b-page-description">Dernière mise à jour le ${esc(fmtD(R.majLe))}.</p>` : ''}`;
  if (sub === 'horaires') return `${back}${heading('Mon suivi', 'Horaires des recherches', 'Du lundi au vendredi, hors jours fériés.')}<div class="x-set">${[['8 h, 12 h, 17 h', 'ChatGPT', 'Plateformes et agences, dépôt dans son classeur'], ['9 h, 13 h, 18 h', 'Claude · Recherche', 'Alertes e-mail, classeur de ChatGPT, sites d’emploi, employeurs surveillés, tri et liens'], ['9 h 30, 13 h 30, 18 h 30', 'Claude · Suivi', 'Fiches, CV et lettres, Gmail, relances, employeurs'], ['Vendredi 18 h 30', 'Claude', 'Bilan de la semaine']].map(([h, w, d]) => `<div class="x-setrow"><span><strong style="font-weight:700">${h}</strong><small>${d}</small></span><span>${w}</span></div>`).join('')}</div>`;
  if (sub === 'profil') return `${back}${heading('Ma recherche', 'Mon profil', 'Repris dans tes lettres, tes mails, tes formulaires et pour le calcul des trajets.')}${profilForm()}`;
  if (sub === 'sources') return `${back}${heading('Mon suivi', 'Mes sources', 'Ce que chaque passage a pu lire, et ce qui est en panne.')}${sourcesView()}`;
  if (sub === 'archives') { const a = S.candidatures.filter(c => isClosedCand(c) || candStatus(c) === 'sans_reponse').sort((x, y) => String(y.dateEnvoi || '').localeCompare(String(x.dateEnvoi || ''))); return `${back}${heading('Mon suivi', 'Archives des candidatures', '')}<div class="x-cards">${a.map(c => candCard(c)).join('') || '<p class="x-empty-small">Aucune archive.</p>'}</div>`; }
  const n = r.notifs || {};
  return `${heading('Mes réglages', 'Réglage', '')}<div class="settings-home">
  <section class="settings-group"><h2>Ma recherche</h2><div class="settings-rows">
    <button data-rsub="criteres"><span class="settings-icon tone-criteres">${ic('sliders-horizontal')}</span><span>Critères de recherche<small>Trajet ${esc(R.trajetMax ?? 30)} min · ${esc(R.salaireMin ?? 1900)} € net · ${esc((CONTRATS.find(x => x[0] === (R.contrats || 'cdi_cdd12')) || [])[1] || '')}</small></span>${ic('chevron-right')}</button>
    <button data-rsub="profil"><span class="settings-icon tone-criteres">${ic('user-round')}</span><span>Mon profil<small>Coordonnées, signature, disponibilité</small></span>${ic('chevron-right')}</button>
    <button data-go="metiers"><span class="settings-icon tone-metiers">${ic('briefcase-business')}</span><span>Métiers recherchés</span>${ic('chevron-right')}</button>
    <button data-go="employeurs"><span class="settings-icon tone-catalogues">${ic('book-open')}</span><span>Employeurs surveillés et à éviter</span>${ic('chevron-right')}</button></div></section>
  <section class="settings-group"><h2>Mon rythme</h2><div class="x-set">
    <div class="x-setrow"><span><strong style="font-weight:700">Mettre la recherche en pause</strong><small>Plus de passages ni de notifications jusqu’à la reprise.</small></span><label class="x-switch"><input type="checkbox" data-set="pause" ${r.pause ? 'checked' : ''} aria-label="Pause"><i></i></label></div>
    <div class="x-setrow"><span><strong style="font-weight:700">Pause jusqu’au</strong><small>${r.pause && r.pauseJusqua ? `Reprise automatique le ${esc(fmtD(addDays(r.pauseJusqua, 1)))}.` : 'Choisis une date : la recherche se met en pause et reprend toute seule le lendemain.'}</small></span><input type="date" data-setd="pauseJusqua" value="${esc(r.pause ? r.pauseJusqua || '' : '')}" min="${iso(new Date())}" aria-label="Pause jusqu’au"></div>
    <div class="x-setrow"><span><strong style="font-weight:700">Objectif de la semaine</strong><small>Candidatures envoyées</small></span><input type="number" min="1" max="50" inputmode="numeric" data-setn="objectifSemaine" value="${esc(r.objectifSemaine || 10)}"></div>
    <div class="x-setrow"><span><strong style="font-weight:700">Offres proposées par jour</strong><small>Au maximum, les meilleures d’abord</small></span><input type="number" min="1" max="60" inputmode="numeric" data-setn="maxOffresJour" value="${esc(r.maxOffresJour || 15)}"></div></div></section>
  <section class="settings-group"><h2>Mes notifications</h2><div class="x-set">
    ${[['offres','Nouvelles offres compatibles'],['reponses','Réponses des recruteurs'],['relances','Relances à décider'],['entretiens','Entretiens et rappels']].map(([k, l]) => `<div class="x-setrow"><span>${l}</span><label class="x-switch"><input type="checkbox" data-notif="${k}" ${n[k] !== false ? 'checked' : ''} aria-label="${l}"><i></i></label></div>`).join('')}</div></section>
  <section class="settings-group"><h2>Mon suivi</h2><div class="settings-rows">
    <button data-rsub="horaires"><span class="settings-icon tone-horaires">${ic('clock3')}</span><span>Horaires des recherches<small>Les passages prévus</small></span>${ic('chevron-right')}</button>
    <button data-rsub="sources"><span class="settings-icon tone-source">${ic('activity')}</span><span>Mes sources<small>${esc(sourcesSummary())}</small></span>${ic('chevron-right')}</button>
    <button data-rsub="archives"><span class="settings-icon tone-archives">${ic('archive')}</span><span>Archives des candidatures<small>Refus, abandons, sans réponse et embauches</small></span>${ic('chevron-right')}</button>
    <a href="https://docs.google.com/spreadsheets/d/1Gl9NF5ZxL-DY7cKzdkPEfa5dSV463BOUNROniFU0qIc/edit" target="_blank" rel="noopener noreferrer"><span class="settings-icon tone-source">${ic('file-spreadsheet')}</span><span>Classeur de ChatGPT<small>Ses offres, dans Google Sheets</small></span>${ic('arrow-up-right')}</a>
    <button data-act="logout"><span class="settings-icon tone-archives">${ic('x')}</span><span>Me déconnecter</span>${ic('chevron-right')}</button></div></section></div>`;
}
const addDays = (d, n) => { const x = toDate(d) || new Date(); x.setDate(x.getDate() + n); return iso(x); };
function profilVals() {
  const P = S.cfg.profil || {}, co = typeof P.coordonnees === 'string' ? P.coordonnees : '';
  return { tel: P.tel || phoneOf(co) || phoneOf(P.signature), email: P.email || firstEmail(co), adresse: P.adresse || (co.split('\n')[0] || '').trim(), signature: P.signature || '', dispo: P.disponibilite || { mode: 'preavis' } };
}
function profilForm() {
  const v = profilVals();
  return `<form id="f-profil" class="x-set x-form">
    <label for="pr-tel">Téléphone</label><input id="pr-tel" name="tel" type="tel" inputmode="tel" value="${esc(v.tel)}">
    <label for="pr-mail">Adresse mail</label><input id="pr-mail" name="email" type="email" autocapitalize="none" value="${esc(v.email)}">
    <label for="pr-adr">Adresse de départ des trajets</label><input id="pr-adr" name="adresse" value="${esc(v.adresse)}" placeholder="Balma (31130)">
    <label for="pr-sig">Signature des mails</label><textarea id="pr-sig" name="signature" rows="3">${esc(v.signature)}</textarea>
    <label for="pr-dm">Disponibilité</label><select id="pr-dm" name="dispoMode"><option value="preavis" ${v.dispo.mode !== 'date' ? 'selected' : ''}>Après un préavis d’un mois</option><option value="date" ${v.dispo.mode === 'date' ? 'selected' : ''}>À partir d’une date</option></select>
    <div id="pr-dd-w" ${v.dispo.mode === 'date' ? '' : 'hidden'}><label for="pr-dd">Disponible à partir du</label><input id="pr-dd" name="dispoDate" type="date" value="${esc(v.dispo.date || '')}"></div>
    <div id="pr-err"></div><div class="x-sheet-foot"><button type="submit" class="b-button b-button-primary">Enregistrer mon profil</button></div></form>
    ${(S.cfg.profil || {}).profilMaj ? `<p class="b-page-description">Dernière mise à jour le ${esc(fmtD(S.cfg.profil.profilMaj))}.</p>` : ''}`;
}
async function saveProfil(form) {
  const fd = new FormData(form), g = k => String(fd.get(k) || '').trim(), err = $('#pr-err');
  const tel = g('tel'), email = g('email'), adresse = g('adresse'), mode = g('dispoMode'), date = g('dispoDate');
  if (email && !isEmail(email)) { err.innerHTML = '<p class="x-err">Cette adresse mail n’est pas complète.</p>'; return; }
  if (mode === 'date' && !date) { err.innerHTML = '<p class="x-err">Choisis la date de disponibilité.</p>'; return; }
  err.innerHTML = '';
  const coordonnees = [adresse, tel, email].filter(Boolean).join('\n');
  if (await patch('config/profil', { tel, email, adresse, signature: g('signature'), disponibilite: mode === 'date' ? { mode, date } : { mode: 'preavis' }, coordonnees, profilMaj: iso(new Date()) })) { toast('Profil enregistré : je m’en sers dès le prochain suivi'); logJ('Profil mis à jour', 'action'); }
}
const SOURCES = [['alertes', 'Alertes e-mail'], ['indeed', 'Indeed'], ['hellowork', 'HelloWork'], ['francetravail', 'France Travail'], ['emploiterritorial', 'Emploi Territorial'], ['chatgpt', 'Classeur de ChatGPT'], ['firecrawl', 'Firecrawl'], ['gmail', 'Gmail']];
function srcState(x) { if (!x) return 'inconnu'; const ok = toDate(x.ok), ko = toDate(x.panne); return ko && (!ok || ko > ok) ? 'panne' : ok ? 'ok' : 'inconnu'; }
function sourcesSummary() { const src = (S.cfg.etat || {}).sources || {}, n = SOURCES.filter(([k]) => srcState(src[k]) === 'panne').length; return Object.keys(src).length ? (n ? `${plural(n, 'source en panne', 'sources en panne')}` : 'Tout marche') : 'Rempli au prochain passage'; }
function sourcesView() {
  const src = (S.cfg.etat || {}).sources || {};
  const hm = d => d ? `${fmtD(d).replace(/ \d{4}$/, '')}${fmtH(String(d).replace('T', ' ')) ? ' à ' + fmtH(String(d).replace('T', ' ')) : ''}` : '';
  return `<div class="x-set">${SOURCES.map(([k, l]) => { const x = src[k], st = srcState(x); return `<div class="x-setrow x-src"><span><strong style="font-weight:700">${l}</strong><small>${st === 'panne' ? `En panne depuis le ${esc(hm(x.panne))}${x.detail ? ' : ' + esc(x.detail) : ''}${x.ok ? ` · dernier passage réussi le ${esc(hm(x.ok))}` : ''}` : st === 'ok' ? `Dernier passage réussi le ${esc(hm(x.ok))}${x.panne ? ` · dernière panne le ${esc(hm(x.panne))}` : ''}` : 'Pas encore d’information : le prochain passage la remplit.'}</small></span><span class="x-src-st ${st}">${st === 'panne' ? 'En panne' : st === 'ok' ? 'Marche' : '·'}</span></div>`; }).join('')}</div>
  <p class="b-page-description" style="margin-top:12px">Chaque passage de la recherche (9 h, 13 h, 18 h) et du suivi (9 h 30, 13 h 30, 18 h 30) met cette page à jour.</p>`;
}
async function saveRegles(form) {
  const fd = new FormData(form), g = k => String(fd.get(k) || '').trim();
  const R0 = (S.cfg.profil || {}).regles || {};
  const R = { ...R0, trajetMax: Number(g('trajetMax')) || 30, salaireMin: Number(g('salaireMin')) || 0, salaireMode: g('salaireMode'), contrats: g('contrats'), heuresMin: Number(g('heuresMin')) || 32, facturation: g('facturation'), motsCles: g('motsCles').split('\n').map(x => x.trim()).filter(Boolean), jours: g('jours'), exclusions: g('exclusions'), diplome: g('diplome'), majLe: iso(new Date()) };
  const criteres = [
    { nom: 'Trajet maximal (min)', valeur: String(R.trajetMax), detail: 'Porte-à-porte depuis Balma, aux heures de pointe, en voiture ou en Tisséo. Toulouse comprise.' },
    { nom: 'Salaire net fixe (€ / mois)', valeur: String(R.salaireMin), detail: R.salaireMode === 'bloquant' ? 'En dessous : écartée.' : 'En dessous : à négocier (l’offre reste dans les pistes).' },
    { nom: 'Contrats', valeur: (CONTRATS.find(x => x[0] === R.contrats) || [])[1] || R.contrats, detail: '' },
    { nom: 'Durée hebdomadaire minimale (h)', valeur: String(R.heuresMin), detail: '35 h prioritaires.' },
    { nom: 'Facturation, devis, SAGE', valeur: R.facturation === 'exclue' ? 'Toujours écartés' : 'Acceptés si petite partie du poste', detail: 'Comptabilité et paie restent exclues.' }];
  if (await patch('config/profil', { regles: R, criteres })) { toast('Critères enregistrés : Claude les applique à la prochaine recherche'); logJ('Critères de recherche modifiés', 'action'); }
}

/* ============ AIDE ============ */
function vAide() {
  const qa = [['Où retrouver les offres repérées pour moi ?', 'Dans Opportunités. Claude cherche à 9 h, 13 h et 18 h en semaine : il lit tes alertes e-mail des sites d’emploi, le classeur de ChatGPT, les sites d’emploi et les employeurs que tu surveilles. Il garde les offres qui respectent tes critères ; les autres vont dans « Vues et écartées », avec la raison, et tu peux les repêcher.'],
    ['Comment changer mes critères ?', 'Réglage, puis Critères de recherche : trajet, salaire, contrats, mots-clés, exclusions. Claude les applique dès la recherche suivante.'],
    ['Que fait le bouton Postuler ?', 'Si l’offre donne une adresse mail : le mail est prêt dans tes brouillons Gmail avec ton CV et ta lettre. Tu vois l’aperçu, tu ouvres le brouillon et tu appuies sur Envoyer dans Gmail. Sinon, l’annonce s’ouvre pour que tu postules sur le site. Dans les deux cas, tu reviens confirmer avec la date d’envoi.'],
    ['Comment changer le statut d’une candidature ?', 'Ouvre la candidature, choisis le nouveau statut, ajoute une date et un commentaire. L’historique garde tout. Sur ordinateur, en vue colonnes, tu peux aussi glisser une carte d’une colonne à l’autre, pour les candidatures comme pour les offres (vers « Écartées », je te demande la raison ; vers « Postulées », je t’ouvre l’envoi).'],
    ['Qui envoie les relances ?', 'Je les prépare et je te les propose le jour venu. S’il y a une adresse, le mail est prêt dans Gmail. Sinon, la relance indique la plateforme à utiliser ou le numéro à appeler, avec le message à copier. Tu choisis : relancer, reporter ou ne pas relancer.'],
    ['Comment refaire une lettre ?', 'Dans la fiche de l’offre : Retoucher pour corriger toi-même, Refaire pour me demander une nouvelle version (plus courte, plus chaleureuse…). Je la refais au suivi suivant.'],
    ['Que sont les employeurs proposés ?', 'Dans Employeurs, filtre « Proposés » : des employeurs du coin qui recrutent souvent sur tes métiers, avec leur page d’offres. « Surveiller » : je regarde leur page à chaque recherche, quelques-uns par passage. « Non merci » : ils disparaissent de la liste.'],
    ['Que veut dire « Sans réponse » ?', 'Une candidature sans nouvelle depuis plus de 30 jours. Le tableau de bord te le signale, et « Les classer » les range en « Sans réponse » : elles restent dans « Clôturées » et je ne prépare plus de relance. Tu peux annuler juste après.'],
    ['À quoi sert le mode révision ?', 'Dans Entretiens : une question à la fois, tirée du poste. Tu réponds comme à l’oral, tu gardes ta réponse et tu as tout de suite un premier repère. Mon retour détaillé arrive au suivi suivant.'],
    ['Comment préparer les réponses d’un formulaire ?', 'Dans la fiche de l’offre, rubrique « Réponses prêtes pour le formulaire » : colle les questions du site et appuie sur « Envoyer à Claude ». Les réponses arrivent au passage suivant (9 h 30, 13 h 30 ou 18 h 30). « Copier » copie la réponse seule ; « Modifier » te laisse la retoucher, et je ne la remplace plus ensuite. Tes réponses retouchées se retrouvent dans Documents, « Mes réponses ».'],
    ['Que veut dire le score sur 100 ?', 'Il dit à quel point l’offre te correspond : compétences (25 points), salaire et contrat (25), proximité (20), aspirations (15), accessibilité (10) et fraîcheur de l’annonce (5). Les familles de métier en priorité 1 gagnent quelques points. Un score bas n’écarte rien : c’est un ordre de lecture.'],
    ['Un passage a sauté, que faire ?', 'Le tableau de bord te prévient quand le dernier passage date de plus de 6 heures en journée. Rien n’est perdu : le passage suivant reprend tout. Si le message reste plus d’une demi-journée, regarde Réglage, « Mes sources », puis écris-moi pour que je relance la recherche.'],
    ['Comment ajouter une annonce depuis le bouton Partager ?', 'Sur la tablette Android : installe l’appli sur l’écran d’accueil depuis Chrome, puis dans HelloWork, Indeed ou le navigateur, touche Partager et choisis « Emploi Balma » : l’ajout s’ouvre avec le lien. Sur l’iPhone : dans l’app Raccourcis, crée un raccourci « Emploi Balma » affiché dans la feuille de partage, qui reçoit des URL, avec les actions « Encoder en URL » (l’entrée du raccourci), puis « URL » : https://eliera9.github.io/emploi-balma/?partage=1&lien= suivi du texte encodé, puis « Ouvrir les URL ». Il s’ouvre dans Safari : connecte-toi une fois dans Safari.'],
    ['Mes données sont-elles privées ?', 'Oui. Le site est public, mais tes données ne s’affichent qu’une fois connectée avec ton compte. Personne d’autre ne peut les lire.']];
  return `${heading('Un mode d’emploi court', 'Comment ça marche ?', '')}<div class="x-set">${qa.map(([q, a], i) => `<details class="x-setrow" data-k="aide-${i}" style="display:block"><summary style="cursor:pointer;font-weight:700">${q}</summary><p class="x-prose" style="margin:8px 0 0">${a}</p></details>`).join('')}</div>`;
}

const VIEWS = { accueil: vAccueil, opportunites: vOpportunites, candidatures: vCandidatures, relances: vRelances, entretiens: vEntretiens, documents: vDocuments, employeurs: vEmployeurs, metiers: vMetiers, bilans: vBilans, reglage: vReglage, aide: vAide };

/* ============ Formulaires d'ajout ============ */
function addOffer(pre = {}) {
  modal(`<h2>Ajouter une offre</h2><p class="b-page-description">Colle le lien de l’annonce : je remplis le reste et je prépare CV et lettre au prochain suivi.</p>
  <label for="n-u">Lien de l’annonce</label><input id="n-u" type="url" inputmode="url" autocapitalize="none" placeholder="https://" value="${esc(pre.url || '')}">
  <p class="x-hint">Poste, employeur et commune sont facultatifs si tu donnes le lien.</p>
  <label for="n-p">Poste</label><input id="n-p" value="${esc(pre.poste || '')}"><label for="n-e">Employeur</label><input id="n-e"><label for="n-c">Commune</label><input id="n-c">
  <label for="n-m">Adresse mail du recruteur (si elle existe)</label><input id="n-m" type="email" autocapitalize="none">
  <div id="n-err"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Ajouter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const p = $('#n-p', m).value.trim(), e = $('#n-e', m).value.trim(), raw = $('#n-u', m).value.trim();
      const url0 = normUrl(raw); if (raw && !url0) { $('#n-err', m).innerHTML = '<p class="x-err">Ce lien ne ressemble pas à une adresse web (il doit commencer par https://).</p>'; return; }
      if (!url0 && (!p || !e)) { $('#n-err', m).innerHTML = '<p class="x-err">Colle le lien de l’annonce, ou indique au moins le poste et l’employeur.</p>'; return; }
      const dup = url0 && [...S.offres, ...S.candidatures, ...S.vues].find(x => x.url && x.url.replace(/[?#].*$/, '').replace(/\/$/, '') === url0.replace(/[?#].*$/, '').replace(/\/$/, ''));
      if (dup) { $('#n-err', m).innerHTML = `<p class="x-err">Cette annonce est déjà dans ton suivi : ${esc(dup.poste || '')}${dup.employeur || dup.entreprise ? ' · ' + esc(dup.employeur || dup.entreprise) : ''}.</p>`; return; }
      const em0 = $('#n-m', m).value.trim(); if (em0 && !isEmail(em0)) { $('#n-err', m).innerHTML = '<p class="x-err">Cette adresse mail n’est pas complète.</p>'; return; }
      const host = (() => { try { return new URL(url0).hostname.replace(/^www\./, ''); } catch (er) { return ''; } })();
      const id = uid('OPP-ELI');
      if (await save('offres/' + id, { poste: p || 'Annonce à compléter', employeur: e || host || 'Employeur à trouver', commune: $('#n-c', m).value.trim(), url: url0, email: em0, type: 'offre', statut: 'a_consulter', trouvePar: 'Eli', ajouteeLe: iso(new Date()), vue: true, aVerifier: true, ...(!p || !e ? { ajoutParLien: true } : {}), historique: [{ date: nowIso(), ev: 'Offre ajoutée par toi', par: 'Eli' }] })) { toast(!p || !e ? 'Offre ajoutée : je complète la fiche au prochain suivi' : 'Offre ajoutée'); closeModal(); }
    };
  });
}
function addCand() {
  modal(`<h2>Ajouter une candidature</h2><label for="k-p">Poste</label><input id="k-p"><label for="k-e">Employeur</label><input id="k-e"><label for="k-l">Commune</label><input id="k-l">
  <label for="k-d">Envoyée le</label><input id="k-d" type="date" value="${iso(new Date())}" max="${iso(new Date())}"><label for="k-v">Par</label><select id="k-v">${['Mail direct',"Site de l'entreprise",'Indeed','HelloWork','France Travail','LinkedIn','Agence d’intérim','Autre'].map(v => `<option>${v}</option>`).join('')}</select>
  <div id="k-err"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Ajouter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const p = $('#k-p', m).value.trim(), e = $('#k-e', m).value.trim();
      if (!p || !e) { $('#k-err', m).innerHTML = '<p class="x-err">Indique le poste et l’employeur.</p>'; return; }
      const dte = $('#k-d', m).value || iso(new Date()), via = $('#k-v', m).value, cid = uid('CAN-ELI');
      if (await save('candidatures/' + cid, { poste: p, entreprise: e, lieu: $('#k-l', m).value.trim(), dateEnvoi: dte, via, statut: 'en_attente', historique: [{ date: dte, ev: 'Candidature envoyée', note: via + ' (ajoutée par toi)', par: 'Eli' }], aSynchroniser: true })) {
        const d0 = toDate(dte) || new Date(); await save('relances/REL-' + cid, { candidature: cid, employeur: e, poste: p, dateEnvoi: dte, echeance: iso(addWorkDays(d0, 7)), statut: 'a_venir', canal: via === 'Mail direct' ? 'Gmail' : 'plateforme', contact: via === 'Mail direct' ? '' : via, mail: {}, numero: 1 });
        toast('Candidature ajoutée : relance prévue dans 7 jours ouvrés'); closeModal(); }
    };
  });
}
function addEnt() {
  modal(`<h2>Ajouter un entretien</h2><label for="t-e">Employeur</label><input id="t-e"><label for="t-p">Poste</label><input id="t-p"><label for="t-d">Date et heure</label><input id="t-d" type="datetime-local"><label for="t-l">Lieu ou lien visio</label><input id="t-l">
  <div id="t-err"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Ajouter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const e = $('#t-e', m).value.trim(), d = $('#t-d', m).value;
      if (!e || !d) { $('#t-err', m).innerHTML = '<p class="x-err">Indique l’employeur et la date.</p>'; return; }
      const poste = $('#t-p', m).value.trim(), cand = S.candidatures.filter(c => !isClosedCand(c) && sameEmp(c.entreprise, e) && (!poste || norm(c.poste).includes(norm(poste).slice(0, 10)))).sort((a, b) => String(b.dateEnvoi || '').localeCompare(String(a.dateEnvoi || '')))[0];
      if (await save('entretiens/' + uid('ENT-ELI'), { employeur: e, poste: poste || (cand ? cand.poste : ''), date: d.replace('T', ' '), lieu: $('#t-l', m).value.trim(), statut: 'Confirmé', aPreparer: true, ...(cand ? { candidature: cand.id } : {}) })) {
        if (cand && candStatus(cand) !== 'entretien') { await patch('candidatures/' + cand.id, { statut: 'entretien', historique: [...(cand.historique || []), { date: nowIso(), ev: 'Entretien', note: fmtD(d.replace('T', ' ')), par: 'Eli' }], aSynchroniser: true }); await closeRelances(cand.id, 'entretien'); }
        toast(cand ? 'Entretien ajouté et relié à ta candidature. Je prépare la fiche.' : 'Entretien ajouté. Je prépare la fiche.'); closeModal(); }
    };
  });
}
function addEmp() {
  modal(`<h2>Ajouter un employeur</h2><label for="m-n">Nom</label><input id="m-n"><label for="m-c">Commune</label><input id="m-c"><label for="m-s">Site</label><input id="m-s" type="url" placeholder="https://">
  <label class="x-check" style="margin-top:12px"><input type="checkbox" id="m-w" checked><span>Surveiller ses offres</span></label>
  <div id="m-err"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Ajouter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const n = $('#m-n', m).value.trim(); if (!n) { $('#m-err', m).innerHTML = '<p class="x-err">Indique le nom.</p>'; return; }
      if (S.employeurs.some(x => sameEmp(x.nom, n))) { $('#m-err', m).innerHTML = '<p class="x-err">Cet employeur est déjà dans ton répertoire.</p>'; return; }
      if (await save('employeurs/' + uid('EMP-ELI'), { nom: n, commune: $('#m-c', m).value.trim(), site: normUrl($('#m-s', m).value), surveille: $('#m-w', m).checked, aCompleter: true })) { toast('Employeur ajouté'); closeModal(); }
    };
  });
}
function addJob() {
  const fams = (S.cfg.metiers || {}).familles || [];
  modal(`<h2>Ajouter un métier</h2><label for="j-l">Intitulé</label><input id="j-l" placeholder="Assistante de gestion locative"><label for="j-f">Famille</label><select id="j-f">${fams.map((f, i) => `<option value="${i}">${esc(f.nom)}</option>`).join('')}</select><div id="j-err"></div>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Ajouter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => { const l = $('#j-l', m).value.trim(); if (!l) { $('#j-l', m).focus(); $('#j-l', m).setAttribute('aria-invalid', 'true'); $('#j-err', m).innerHTML = '<p class="x-err">Écris l’intitulé du métier.</p>'; return; } const c = structuredClone(S.cfg.metiers); c.familles[+$('#j-f', m).value].metiers.push({ label: l, actif: true, ajoute: true }); await saveMetiers(c); closeModal(); };
  });
}
function allReplies() {
  const reps = [...S.reponses].sort((a, b) => (a.vu ? 1 : 0) - (b.vu ? 1 : 0) || String(b.date).localeCompare(String(a.date)));
  modal(`<h2>Réponses à mes candidatures</h2><p class="b-page-description">${plural(reps.filter(r => !r.vu).length, 'non lue', 'non lues')} sur ${reps.length}</p>${reps.map(replyRow).join('') || '<p class="x-empty-small">Aucune réponse pour l’instant.</p>'}<div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.addEventListener('click', e => { const b = e.target.closest('[data-seen],[data-cand]'); if (!b) return; if (b.dataset.seen) { patch('reponses/' + b.dataset.seen, { vu: true }); b.closest('.x-reply').remove(); } else { closeModal(); openCand(b.dataset.cand); } });
  });
}

/* ============ Événements ============ */
document.addEventListener('click', async e => {
  if (S.ui.avatar && !e.target.closest('.x-avatar-wrap')) { S.ui.avatar = false; render(); }
  if (e.target.closest('#x-modal')) return;
  const t = e.target.closest('[data-rics],[data-eics],[data-copylib],[data-pdel],[data-jf],[data-exp],[data-fkeep],[data-eview],[data-efclear],[data-go],[data-act],[data-oapply],[data-oview],[data-offer],[data-cand],[data-emp],[data-seen],[data-otab],[data-ofilter],[data-cfilter],[data-cview],[data-rtab],[data-rsend],[data-rlater],[data-rno],[data-dtab],[data-efilter],[data-rsub],[data-jobfiche],[data-sugg],[data-esave],[data-rfb],[data-rnext],[data-repecher],[data-drivepreview],[data-eset],[data-psurv],[data-pnon]');
  if (!t) return;
  const d = t.dataset;
  if (d.go !== undefined) { S.ui.menu = false; S.ui.avatar = false; S.ui.q = ''; if (d.go === 'reglage') S.ui.reglage = null; if (d.efilter) S.ui.empFilter = d.efilter; if (d.otab) { S.ui.offerTab = d.otab; S.ui.offerFilter = d.ofilter || 'nouvelles'; S.ui.offerView = 'cartes'; } return go(d.go); }
  if (d.act === 'menu') { S.ui.menu = !S.ui.menu; return render(); }
  if (d.act === 'avatar') { S.ui.avatar = !S.ui.avatar; return render(); }
  if (d.act === 'refresh') { t.classList.add('x-spin'); try { await STORE.loadAll(); S.offline = false; render(); toast('Données rechargées'); } catch (er) { toast('Rechargement impossible pour le moment. Vérifie ta connexion.'); } t.classList.remove('x-spin'); return; }
  if (d.act === 'addOffer') return addOffer();
  if (d.act === 'search') return globalSearch();
  if (d.act === 'addPiece') return addPiece();
  if (d.act === 'editParcours') return editParcours();
  if (d.rics) { const r = S.relances.find(x => x.id === d.rics); if (r) relIcs(r); return; }
  if (d.eics) { const en = S.entretiens.find(x => x.id === d.eics); if (en) entIcs(en); return; }
  if (d.copylib !== undefined) { const x = answerLibrary()[+d.copylib]; if (x) copyText(x.r); return; }
  if (d.pdel !== undefined) return delPiece(+d.pdel);
  if (d.jf) { S.ui.jf = d.jf; return render(); }
  if (d.exp) return exportMonth(d.exp);
  if (d.fkeep !== undefined) return keepJobs(+d.fkeep);
  if (d.eview) { S.ui.empView = d.eview; return render(); }
  if (d.efclear !== undefined) { S.ui.empSect = ''; S.ui.empCom = ''; return render(); }
  if (d.act === 'addCand') return addCand();
  if (d.act === 'voir30') { S.ui.candFilter = 'sans30'; S.ui.q = ''; return go('candidatures'); }
  if (d.act === 'classer30') return classer30();
  if (d.act === 'addEnt') return addEnt();
  if (d.act === 'addEmp') return addEmp();
  if (d.act === 'addJob') return addJob();
  if (d.act === 'allReplies') return allReplies();
  if (d.act === 'logout') { S.ui.avatar = false; return STORE.signOut(); }
  if (d.oapply) { const o = S.offres.find(x => x.id === d.oapply); if (o) startApply(o); return; }
  if (d.oview) { S.ui.offerView = d.oview; try { localStorage.setItem('offerView', d.oview); } catch (er) {} return render(); }
  if (d.repecher) return repecher(d.repecher);
  if (d.drivepreview) return drivePreview(d.drivepreview);
  if (d.offer) return openOffer(d.offer);
  if (d.cand) return openCand(d.cand);
  if (d.emp) return openEmployer(d.emp);
  if (d.seen) { patch('reponses/' + d.seen, { vu: true }); return; }
  if (d.otab) { S.ui.offerTab = d.otab; S.ui.offerFilter = d.otab === 'spontanees' ? 'pistes' : 'pistes'; return render(); }
  if (d.ofilter) { S.ui.offerFilter = d.ofilter; return render(); }
  if (d.cfilter) { S.ui.candFilter = d.cfilter; return render(); }
  if (d.cview) { S.ui.candView = d.cview; try { localStorage.setItem('candView', d.cview); } catch (er) {} return render(); }
  if (d.rtab) { S.ui.relTab = d.rtab; return render(); }
  if (d.rsend) return openRelance(d.rsend);
  if (d.rlater) return laterRelance(d.rlater);
  if (d.rno) { const r = S.relances.find(x => x.id === d.rno); if (r && await patch('relances/' + r.id, { statut: 'annulee' })) toast('Pas de relance pour celle-ci', { label: 'Annuler', fn: () => patch('relances/' + r.id, { statut: r.statut || 'a_venir' }) }); return; }
  if (d.dtab) { S.ui.docTab = d.dtab; return render(); }
  if (d.efilter && !d.go) { S.ui.empFilter = d.efilter; return render(); }
  if (d.psurv) { const e = S.employeurs.find(x => x.id === d.psurv); if (e && await patch('employeurs/' + e.id, { surveille: true, aCompleter: !!e.aCompleter || !e.pageRecrutement })) toast(`${e.nom} : je surveille`, { label: 'Annuler', fn: () => patch('employeurs/' + e.id, { surveille: false }) }); return; }
  if (d.pnon) { const e = S.employeurs.find(x => x.id === d.pnon); if (e && await patch('employeurs/' + e.id, { refuse: true })) toast(`${e.nom} retiré de la liste`, { label: 'Annuler', fn: () => patch('employeurs/' + e.id, { refuse: false }) }); return; }
  if (d.rsub !== undefined) { S.ui.reglage = d.rsub || null; render(); window.scrollTo(0, 0); return; }
  if (d.jobfiche) { const [a, b] = d.jobfiche.split('.').map(Number); return openJobFiche(a, b); }
  if (d.sugg !== undefined) { const c = structuredClone(S.cfg.metiers); const all = c.suggestions || []; const open = all.filter(s => !s.decision); const s = open[+d.sugg]; if (!s) return; if (d.ok !== '1') { s.decision = 'non'; return saveMetiers(c); } const f = c.familles.find(x => norm(x.nom) === norm(s.famille)); if (f) { s.decision = 'oui'; f.metiers.push({ label: s.label, actif: true, ajoute: true }); return saveMetiers(c); } return chooseFamily(c, s); }
  if (d.esave) { const ta = document.getElementById('deb-' + d.esave); if (await patch('entretiens/' + d.esave, { ressenti: ta.value })) { ta.defaultValue = ta.value; toast('Enregistré'); } return; }
  if (d.eset) { const ent = S.entretiens.find(x => x.id === d.eset); if (ent && await patch('entretiens/' + ent.id, { statut: d.v })) toast('Entretien noté : ' + d.v.toLowerCase()); return; }
  if (d.rfb !== undefined || d.rnext !== undefined) {
    const box = t.closest('[data-rev]'), sec = t.closest('[data-ent]'), qs = JSON.parse(sec.querySelector('[data-qs]').textContent), i = +box.dataset.i;
    if (d.rnext !== undefined) { S.ui.revFb = null; const n = (i + 1) % qs.length; box.dataset.i = n; box.querySelector('small').textContent = `${n + 1} sur ${qs.length}`; box.querySelector('h4').textContent = qs[n]; box.querySelector('textarea').value = ''; box.querySelector('.x-fb').innerHTML = ''; return; }
    const ta = box.querySelector('textarea'), ans = ta.value.trim(), fb = box.querySelector('.x-fb');
    if (!ans) { fb.innerHTML = '<p class="x-err">Écris ou dicte ta réponse d’abord.</p>'; return; }
    const ent0 = S.entretiens.find(x => x.id === sec.dataset.ent) || { id: sec.dataset.ent }; const rv = [...(ent0.revisions || []), { q: qs[i], reponse: ans, date: nowIso() }];
    const html = `<div class="x-feedback"><strong>Réponse gardée.</strong> Premier repère :${selfCheck(ans)}<small>Mon retour détaillé arrive au suivi de ${nextSuivi()}, ici même.</small></div>`;
    S.ui.revFb = { id: ent0.id, i, ans, html };
    if (await patch('entretiens/' + ent0.id, { revisions: rv, ...(ent0.id === 'ENTRAINEMENT' ? { type: 'entrainement', employeur: 'Entraînement' } : {}) })) { ta.defaultValue = ta.value; const box2 = document.querySelector(`[data-ent="${CSS.escape(ent0.id)}"] [data-rev] .x-fb`); (box2 || fb).innerHTML = html; } else S.ui.revFb = null;
  }
});
document.addEventListener('submit', e => { if (e.target.id === 'f-regles') { e.preventDefault(); saveRegles(e.target); } if (e.target.id === 'f-profil') { e.preventDefault(); saveProfil(e.target); } });
document.addEventListener('input', e => {
  const id = e.target.id;
  if (SEARCH_IDS.includes(id)) { S.ui.q = e.target.value; clearTimeout(S._qt); S._qt = setTimeout(render, 180); }
});
document.addEventListener('focusout', () => { setTimeout(() => { if (S._dirty && !isTyping() && !document.querySelector('#x-modal')) { S._dirty = false; render(); } }, 60); });
document.addEventListener('change', async e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'sort-offres') { S.ui.offerSort = t.value; return render(); }
  if (t.id === 'sort-cand') { S.ui.candSort = t.value; return render(); }
  if (d.job) { const [a, b] = d.job.split('.').map(Number); const c = structuredClone(S.cfg.metiers); c.familles[a].metiers[b].actif = t.checked; return saveMetiers(c); }
  if (d.fprio) { const c = structuredClone(S.cfg.metiers); c.familles[+d.fprio].priorite = +t.value; return saveMetiers(c); }
  if (d.set) { return save('config/reglages', { ...(S.cfg.reglages || {}), [d.set]: t.checked, ...(d.set === 'pause' && !t.checked ? { pauseJusqua: '' } : {}) }).then(ok => ok && toast(t.checked ? 'Recherche en pause' : 'Recherche relancée')); }
  if (d.setd) { const v = t.value; t.blur(); return save('config/reglages', { ...(S.cfg.reglages || {}), pause: !!v, pauseJusqua: v }).then(ok => ok && toast(v ? `Recherche en pause jusqu’au ${fmtD(v)}` : 'Recherche relancée')); }
  if (t.id === 'f-sect') { S.ui.empSect = t.value; return render(); }
  if (t.id === 'f-com') { S.ui.empCom = t.value; return render(); }
  if (t.id === 'sort-docs') { S.ui.docSort = t.value; return render(); }
  if (t.id === 'exp-month') { S.ui.expMonth = t.value; return render(); }
  if (t.id === 'pr-dm') { const w = $('#pr-dd-w'); if (w) w.hidden = t.value !== 'date'; return; }
  if (d.setn) { const v = Math.max(1, Math.min(60, parseInt(t.value) || 1)); return save('config/reglages', { ...(S.cfg.reglages || {}), [d.setn]: v }).then(ok => ok && toast('Enregistré')); }
  if (d.notif) { return save('config/reglages', { ...(S.cfg.reglages || {}), notifs: { ...((S.cfg.reglages || {}).notifs || {}), [d.notif]: t.checked } }).then(ok => ok && toast('Notifications mises à jour')); }
  if (d.echeck !== undefined) { const sec = t.closest('[data-ent]'), ent = S.entretiens.find(x => x.id === sec.dataset.ent); const list = (ent.checklist || DEFAULT_CHECK.map(x => ({ t: x, done: false }))).map((c, i) => i === +d.echeck ? { ...c, done: t.checked } : c); return patch('entretiens/' + ent.id, { checklist: list }); }
  if (d.estat) { if (await patch('entretiens/' + d.estat, { statut: t.value })) toast('Statut de l’entretien mis à jour'); }
});
/* Glisser une carte d'offre au doigt : à gauche écarter (motif demandé), à droite surveiller.
   Pendant le geste la carte suit le doigt 1 pour 1 ; au relâchement elle revient vite en place. */
(() => {
  let sw = null, suppress = false;
  const back = (card, fast) => { card.style.transition = `transform ${fast ? 160 : 240}ms cubic-bezier(.23,1,.32,1)`; card.style.transform = ''; const w = card.closest('.x-swipe'); if (w) { w.dataset.dir = ''; w.classList.remove('arm'); } setTimeout(() => { card.style.transition = ''; }, 260); };
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || sw) return;
    const w = e.target.closest('.x-swipe'); if (!w || e.target.closest('#x-modal')) return;
    sw = { w, card: w.querySelector('.x-ocard'), id: w.dataset.swipe, x0: e.clientX, y0: e.clientY, dx: 0, mode: null, pid: e.pointerId, pts: [[e.timeStamp, e.clientX]] };
  }, { passive: true });
  document.addEventListener('pointermove', e => {
    if (!sw || e.pointerId !== sw.pid || !sw.card) return;
    const dx = e.clientX - sw.x0, dy = e.clientY - sw.y0;
    if (!sw.mode) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; sw.mode = Math.abs(dx) > Math.abs(dy) * 1.2 ? 'h' : 'v'; if (sw.mode === 'h') { try { sw.card.setPointerCapture(e.pointerId); } catch (er) {} sw.card.style.transition = 'none'; } }
    if (sw.mode !== 'h') return;
    const max = sw.w.clientWidth * 0.55, d = Math.abs(dx) > max ? Math.sign(dx) * (max + (Math.abs(dx) - max) * 0.2) : dx;
    sw.dx = dx; sw.card.style.transform = `translate3d(${d}px,0,0)`;
    sw.w.dataset.dir = dx > 0 ? 'r' : dx < 0 ? 'l' : ''; sw.w.classList.toggle('arm', Math.abs(dx) >= 90);
    sw.pts.push([e.timeStamp, e.clientX]); if (sw.pts.length > 5) sw.pts.shift();
  });
  const end = async e => {
    if (!sw || e.pointerId !== sw.pid) return; const s0 = sw; sw = null;
    if (s0.mode !== 'h') return;
    suppress = true; setTimeout(() => { suppress = false; }, 350);
    const [t0, x0] = s0.pts[0], [t1, x1] = s0.pts[s0.pts.length - 1], v = (x1 - x0) / Math.max(1, t1 - t0);
    const go = e.type === 'pointercancel' ? '' : s0.dx <= -90 || (v < -0.45 && s0.dx < -30) ? 'l' : s0.dx >= 90 || (v > 0.45 && s0.dx > 30) ? 'r' : '';
    back(s0.card, !go);
    if (!go) return;
    const o = S.offres.find(x => x.id === s0.id); if (!o) return;
    if (go === 'l') return ecarterOffre(o);
    const st = offerStatus(o), v2 = st === 'surveillee' ? 'a_consulter' : 'surveillee';
    if (await patch('offres/' + o.id, { statut: v2, historique: withHist(o, v2 === 'surveillee' ? 'Surveillée' : 'Ne plus surveiller') })) toast(v2 === 'surveillee' ? 'Offre surveillée' : 'Surveillance retirée', { label: 'Annuler', fn: () => patch('offres/' + o.id, { statut: o.statut || st, historique: o.historique || [] }) });
  };
  document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  document.addEventListener('click', e => { if (suppress && e.target.closest('.x-swipe')) { e.stopPropagation(); e.preventDefault(); } }, true);
})();
/* Glisser-déposer en vue colonnes (candidatures, à la souris) */
let dragId = null;
let dragOffer = null;
document.addEventListener('dragstart', e => { const c = e.target.closest('[data-cand][draggable]'); if (c) { dragId = c.dataset.cand; e.dataTransfer.effectAllowed = 'move'; return; } const o = e.target.closest('[data-offer][draggable]'); if (o) { dragOffer = o.dataset.offer; e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragend', () => { dragOffer = null; document.querySelectorAll('.x-col.drop').forEach(x => x.classList.remove('drop')); });
document.addEventListener('dragover', e => { const col = e.target.closest('[data-ocol]'); if (col && dragOffer) { e.preventDefault(); document.querySelectorAll('.x-col.drop').forEach(x => x !== col && x.classList.remove('drop')); col.classList.add('drop'); } });
document.addEventListener('drop', async e => {
  const col = e.target.closest('[data-ocol]'); if (!col || !dragOffer) return; e.preventDefault(); col.classList.remove('drop');
  const o = S.offres.find(x => x.id === dragOffer); dragOffer = null; if (!o) return;
  const v = col.dataset.ocol, st = offerStatus(o);
  if (st === v || (v === 'a_consulter' && st === 'piste')) return;
  if (isApplied(o)) return toast('Offre déjà postulée : change son statut depuis Candidatures.');
  if (v === 'ecartee') return ecarterOffre(o);
  if (v === 'envoyee') return startApply(o);
  if (v === 'entretien') return toast('Un entretien se note depuis la candidature, une fois que tu as postulé.');
  const ev = v === 'surveillee' ? 'Surveillée' : v === 'compatible' ? 'Passée en compatible' : st === 'ecartee' ? 'Remise dans mes pistes' : 'Remise à consulter';
  if (await patch('offres/' + o.id, { statut: v, ...(st === 'ecartee' ? { motifEcart: '' } : {}), historique: withHist(o, ev) })) toast(ev, { label: 'Annuler', fn: () => patch('offres/' + o.id, { statut: o.statut || st, ...(o.motifEcart ? { motifEcart: o.motifEcart } : {}), historique: o.historique || [] }) });
});
document.addEventListener('dragover', e => { const col = e.target.closest('[data-col]'); if (col && dragId) { e.preventDefault(); document.querySelectorAll('.x-col.drop').forEach(x => x !== col && x.classList.remove('drop')); col.classList.add('drop'); } });
document.addEventListener('drop', async e => { const col = e.target.closest('[data-col]'); if (!col || !dragId) return; e.preventDefault(); col.classList.remove('drop'); const c = S.candidatures.find(x => x.id === dragId); dragId = null; if (!c || candStatus(c) === col.dataset.col) return; const v = col.dataset.col; if (await patch('candidatures/' + c.id, { statut: v, historique: [...(c.historique || []), { date: nowIso(), ev: CAND[v][0], par: 'Eli' }], aSynchroniser: true })) { toast('Statut mis à jour'); closeRelances(c.id, v); if (MOTIFS_FIN[v]) askMotif(c, v); } });
window.addEventListener('hashchange', () => { S.ui.menu = false; S.ui.avatar = false; render(); window.scrollTo(0, 0); });

/* ============ Démarrage ============ */
try { S.ui.candView = localStorage.getItem('candView') || 'cartes'; S.ui.offerView = localStorage.getItem('offerView') || 'cartes'; } catch (e) {}
function loginView(msg, mode) {
  $('#root').innerHTML = `<div class="x-login"><img src="pwa/icon-192.png" alt="" width="84" height="84"><p class="b-eyebrow">Objectif</p><h1>Recherche d’emploi</h1>
  ${mode === 'nouveau' ? `<p class="b-page-description">Choisis ton nouveau mot de passe.</p><form id="f-pw"><label for="pw1">Nouveau mot de passe</label><span class="x-pw"><input id="pw1" type="password" autocomplete="new-password" minlength="6" required><button type="button" class="x-pw-eye" data-pweye="pw1" aria-label="Afficher le mot de passe" aria-pressed="false">Afficher</button></span><small class="x-hint">6 caractères minimum.</small><button class="b-button b-button-primary" type="submit">Enregistrer</button></form>`
  : `<p class="b-page-description">Connecte-toi avec le même compte que pour Entre nous.</p><form id="f-login"><label for="em">Adresse mail</label><input id="em" type="email" autocomplete="email" autocapitalize="none" required><label for="pw">Mot de passe</label><span class="x-pw"><input id="pw" type="password" autocomplete="current-password" required><button type="button" class="x-pw-eye" data-pweye="pw" aria-label="Afficher le mot de passe" aria-pressed="false">Afficher</button></span><button class="b-button b-button-primary" type="submit">Me connecter</button></form><button class="b-text-button" id="forgot">Mot de passe oublié</button>`}
  <p class="x-login-msg" role="status">${esc(msg || '')}</p></div>`;
  const fl = $('#f-login'); fl && fl.addEventListener('submit', async e => { e.preventDefault(); $('.x-login-msg').textContent = 'Connexion…'; const { error } = await STORE.signIn($('#em').value.trim(), $('#pw').value); if (error) loginView('Adresse ou mot de passe incorrect.'); });
  const fg = $('#forgot'); fg && fg.addEventListener('click', async () => { const em = $('#em').value.trim(); if (!isEmail(em)) { $('.x-login-msg').textContent = 'Indique d’abord ton adresse mail, puis appuie de nouveau sur « Mot de passe oublié ».'; $('#em').focus(); return; } await STORE.reset(em); loginView('Je t’ai envoyé un mail pour choisir un nouveau mot de passe. Ouvre le lien depuis ce téléphone.'); });
  document.querySelectorAll('[data-pweye]').forEach(bt => bt.onclick = () => { const i = document.getElementById(bt.dataset.pweye), show = i.type === 'password'; i.type = show ? 'text' : 'password'; bt.textContent = show ? 'Masquer' : 'Afficher'; bt.setAttribute('aria-pressed', String(show)); bt.setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe'); });
  const fp = $('#f-pw'); fp && fp.addEventListener('submit', async e => { e.preventDefault(); const { error } = await STORE.setPassword($('#pw1').value); if (error) loginView('Ce mot de passe ne convient pas (6 caractères minimum).', 'nouveau'); else { history.replaceState(null, '', location.pathname); start(); } });
}
let started = false;
async function start() {
  if (started) return; started = true;
  S.db = STORE.db;
  render();
  try { await STORE.loadAll(); } catch (e) { S.offline = true; STORE.loadCached(); }
  STORE.subscribe();
  const cols = ['offres', 'vues', 'candidatures', 'relances', 'entretiens', 'employeurs', 'reponses', 'journal', 'bilans'];
  let t; const sched = () => { clearTimeout(t); t = setTimeout(() => { S.ready = true; if (!document.querySelector('#x-modal') && !isTyping()) render(); else S._dirty = true; }, 40); };
  cols.forEach(c => S.db.collection(c).onSnapshot(snap => { S.offline = !!STORE.cachedAt(); S[c] = snap.docs.map(d => ({ id: d.id, ...d.data() })); sched(); }));
  ['etat', 'profil', 'documents', 'reglages', 'metiers'].forEach(k => S.db.doc('config/' + k).onSnapshot(sn => { S.cfg[k] = sn.exists ? sn.data() : {}; sched(); }));
  S.ready = true; render();
  setTimeout(() => {
    const rg = S.cfg.reglages || {}; if (rg.pause && rg.pauseJusqua && rg.pauseJusqua < iso(new Date()) && !S.offline) save('config/reglages', { ...rg, pause: false, pauseJusqua: '' });
    if (!takeShare()) showNews();
  }, 400);
}
window.addEventListener('online', async () => { if (!started) return; try { await STORE.loadAll(); S.offline = false; if (!document.querySelector('#x-modal') && !isTyping()) render(); else S._dirty = true; } catch (e) {} });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
STORE.onAuth((ev, session) => {
  if (ev === 'PASSWORD_RECOVERY') return loginView('', 'nouveau');
  if (session && !started) start();
  if (ev === 'SIGNED_OUT') { started = false; loginView('Tu es déconnectée.'); }
});
STORE.session().then(s => { if (/type=recovery/.test(location.hash)) return; s || (navigator.onLine === false && STORE.hasCache()) ? start() : loginView(); }).catch(() => { navigator.onLine === false && STORE.hasCache() ? start() : loginView(); });
/* Rafraîchir après fermeture d'une fenêtre si des données ont changé */
new MutationObserver(() => { if (S._dirty && !document.querySelector('#x-modal') && !isTyping()) { S._dirty = false; render(); } }).observe(document.body, { childList: true });
}
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('article.x-ocard')) { e.preventDefault(); openOffer(e.target.dataset.offer); } });
document.addEventListener('click', e => { document.querySelectorAll('details.x-menu[open]').forEach(m => { if (!m.contains(e.target)) m.open = false; }); });
