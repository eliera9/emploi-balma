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

/* ============ Référentiels ============ */
const STAGES = {
  a_consulter: ['À consulter', 'poudre'], compatible: ['Compatible', 'sage'], piste: ['Piste à explorer', 'poudre'],
  surveillee: ['Surveillée', 'neutral'], envoyee: ['Candidature envoyée', 'rose'], etude: ['Candidature en étude', 'rose'],
  reponse_positive: ['Réponse positive', 'sage'], entretien: ['Entretien confirmé', 'sage'], embauchee: ['Embauchée', 'sage'],
  refus: ['Refus', 'neutral'], ecartee: ['Écartée', 'neutral'], archivee: ['Archivée', 'neutral']
};
const OFFER_FILTERS = [['nouvelles','Nouvelles'],['compatible','Compatibles'],['a_consulter','À consulter'],['surveillee','Surveillées'],['postulees','Postulées'],['ecartee','Écartées'],['toutes','Toutes']];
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
  db: null, mcp: null, sample: null, dl: null, ready: false, offline: false,
  offres: [], candidatures: [], relances: [], entretiens: [], employeurs: [], reponses: [], journal: [], bilans: [],
  cfg: { etat: {}, profil: {}, documents: {}, reglages: {}, metiers: {} },
  ui: { offerTab: 'offres', offerFilter: 'nouvelles', offerSort: 'score', q: '', candFilter: 'toutes', candView: 'cartes', relTab: 'a_decider', reglage: null, menu: false },
};
const page = () => { const h = location.hash.slice(1); return PAGES[h] ? h : 'accueil'; };
const go = h => { if (location.hash.slice(1) !== h) location.hash = h; else render(); window.scrollTo(0, 0); };

/* ============ Écritures ============ */
async function save(path, data) {
  if (!S.db) { toast('Connexion à tes données impossible pour le moment.'); return false; }
  try { await S.db.doc(path).set(data); return true; }
  catch (e) { toast(e.code === 'quota_exceeded' ? 'Espace de stockage plein.' : 'Enregistrement impossible. Réessaie.'); return false; }
}
async function patch(path, data) {
  if (!S.db) { toast('Connexion à tes données impossible pour le moment.'); return false; }
  try { await S.db.doc(path).update(data); return true; }
  catch (e) { try { await S.db.doc(path).set(data); return true; } catch (e2) { toast('Enregistrement impossible. Réessaie.'); return false; } }
}
const withHist = (doc, ev, note) => [...(doc.historique || []), { date: nowIso(), ev, note: note || '', par: 'Eli' }];
async function logJ(texte, type = 'action') { if (S.db) try { await S.db.collection('journal').add({ date: nowIso(), par: 'Eli', type, texte }); } catch (e) {} }

function toast(msg) {
  document.querySelectorAll('.x-toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'x-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 350); }, 3200);
}

/* ============ Fenêtres ============ */
function modal(html, onMount) {
  closeModal();
  const d = document.createElement('dialog'); d.className = 'x-modal'; d.id = 'x-modal';
  d.innerHTML = `<div class="x-sheet" role="document">${html}</div>`;
  document.body.appendChild(d);
  d.addEventListener('click', e => { if (e.target === d) closeModal(); });
  d.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
  d.showModal(); onMount && onMount(d); return d;
}
function closeModal() { const d = $('#x-modal'); if (d) { d.close(); d.remove(); } }

/* ============ Calculs ============ */
const offerStatus = o => o.statut && STAGES[o.statut] ? o.statut : (o.decision === 'compatible' ? 'compatible' : o.decision === 'a_surveiller' ? 'surveillee' : 'a_consulter');
const isApplied = o => ['envoyee','etude','reponse_positive','entretien','embauchee','refus'].includes(offerStatus(o));
const isActiveOffer = o => !['ecartee','archivee'].includes(offerStatus(o)) && o.etat !== 'cloturee';
const scoreOf = o => (o.score && typeof o.score.total === 'number') ? Math.round(o.score.total) : null;
const isNew = o => o.nouveau === true || (daysFrom(o.ajouteeLe) !== null && daysFrom(o.ajouteeLe) <= 1 && !isApplied(o));
const hasDocs = o => o.docs && (o.docs.cvUrl || o.docs.lettreUrl || o.docs.cvDrive || o.docs.cvId);
function relGroup(r) {
  if (['faite','annulee','suspendue'].includes(r.statut)) return 'faites';
  const dt = daysTo(r.echeance);
  if (r.statut === 'a_verifier' || dt === null || dt <= 0) return 'a_decider';
  return 'a_venir';
}
const candStatus = c => CAND[c.statut] ? c.statut : 'en_attente';
const isClosedCand = c => ['refusee','abandonnee','embauchee'].includes(candStatus(c));
const nextEntretiens = () => S.entretiens.filter(e => { const t = daysTo(e.date); return t === null || t >= 0; }).sort((a, b) => String(a.date).localeCompare(String(b.date)));
function weekStart(d = new Date()) { const x = new Date(d); x.setHours(0,0,0,0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
function candThisWeek() { const ws = weekStart(); return S.candidatures.filter(c => { const d = toDate(c.dateEnvoi); return d && d >= ws; }).length; }
function findEmployer(name) { const n = String(name || '').toLowerCase().slice(0, 18); return n ? S.employeurs.find(e => String(e.nom || '').toLowerCase().includes(n) || n.includes(String(e.nom || '').toLowerCase().slice(0, 14))) : null; }
function candsForEmployer(name) { const n = String(name || '').toLowerCase().split(/[–—\-(]/)[0].trim().slice(0, 16); return n ? S.candidatures.filter(c => String(c.entreprise || '').toLowerCase().includes(n)) : []; }
function badge(key, map) { const [l, c] = map[key] || ['—', 'neutral']; return `<span class="b-badge ${c}">${esc(l)}</span>`; }
function facts(o) {
  const f = [];
  if (o.contrat) f.push(['briefcase-business', o.contrat]);
  if (o.joursHoraires || o.horaires) f.push(['clock3', o.horaires || o.joursHoraires]);
  if (o.heures) f.push(['calendar-clock', o.heures + ' h/sem.']);
  if (o.salaire) f.push(['wallet', o.salaire]);
  return f.length ? `<span class="job-facts"><span class="job-fact-line">${f.slice(0, 4).map(([i, t]) => `<span class="job-fact">${ic(i)}${esc(String(t).slice(0, 48))}</span>`).join('')}</span></span>` : '';
}

/* ============ Coquille ============ */
function shell() {
  const p = page(), nOff = S.offres.filter(o => isActiveOffer(o) && !isApplied(o)).length, nCand = S.candidatures.filter(c => !isClosedCand(c)).length;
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
      <div class="b-topbar-right"><button class="b-icon-btn" data-act="refresh" title="Actualiser" aria-label="Actualiser">${ic('refresh-cw')}</button><span class="b-avatar" aria-label="Eli">E</span></div></header>
    <main id="balma-main" class="b-main" tabindex="-1">${S.ready ? (VIEWS[p] || VIEWS.accueil)() : `<div class="x-loading">Chargement de ton suivi…</div>`}</main>
  </div>
  <nav class="b-bottom-nav job-dock" aria-label="Accès rapides">${dock.map(([k, l, i]) => `<button type="button" data-go="${k}" class="${p === k ? 'active' : ''}" ${p === k ? 'aria-current="page"' : ''}><span class="job-dock-icon">${ic(i)}</span><span>${l}</span></button>`).join('')}</nav>
</div>`;
}
function heading(eyebrow, title, desc, aside = '') {
  return `<div class="b-page-heading"><div><p class="b-eyebrow">${esc(eyebrow)}</p><h1>${title}</h1>${desc ? `<p class="b-page-description">${esc(desc)}</p>` : ''}</div>${aside ? `<div class="b-heading-aside">${aside}</div>` : ''}</div>`;
}
let lastScroll = 0;
function render() {
  const keepFocus = document.activeElement && document.activeElement.id;
  const caret = document.activeElement && document.activeElement.selectionStart;
  $('#root').innerHTML = shell();
  if (keepFocus) { const el = document.getElementById(keepFocus); if (el) { el.focus(); try { el.setSelectionRange(caret, caret); } catch (e) {} } }
  if (S.offline) { const m = $('#balma-main'); m && m.insertAdjacentHTML('afterbegin', `<div class="b-context-note">${ic('pause')}<span>Tes données ne répondent pas encore. L’affichage peut être incomplet.</span></div>`); }
  afterRender.forEach(f => f()); afterRender.length = 0;
}
const afterRender = [];

/* ============ ACCUEIL ============ */
function vAccueil() {
  const et = S.cfg.etat || {}, rg = S.cfg.reglages || {};
  const objectif = Number(rg.objectifSemaine) || 10, fait = candThisWeek();
  const pistes = S.offres.filter(o => isActiveOffer(o) && !isApplied(o));
  const relDue = S.relances.filter(r => relGroup(r) === 'a_decider');
  const ents = nextEntretiens();
  const top = [...pistes].sort((a, b) => (scoreOf(b) ?? -1) - (scoreOf(a) ?? -1) || String(b.ajouteeLe).localeCompare(String(a.ajouteeLe))).slice(0, 3);
  const reps = [...S.reponses].filter(r => !r.vu).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  // rendez-vous réels
  const rdv = [];
  ents.forEach(e => rdv.push({ d: e.date, t: 'Entretien', s: `${e.employeur} · ${e.poste}`, go: 'entretiens', why: e.decision === 'À décider' || e.statut === 'Proposé' ? 'À confirmer' : '' }));
  pistes.filter(o => { const t = daysTo(o.cloture); return t !== null && t >= 0 && t <= 5; }).forEach(o => rdv.push({ d: o.cloture, t: 'Clôture d’offre', s: `${o.employeur} · ${o.poste}`, offer: o.id, why: hasDocs(o) ? 'CV et lettre prêts' : '' }));
  S.relances.filter(r => relGroup(r) !== 'faites' && r.echeance && daysTo(r.echeance) !== null && daysTo(r.echeance) >= 0 && daysTo(r.echeance) <= 7).forEach(r => rdv.push({ d: r.echeance, t: 'Relance', s: `${r.employeur} · ${r.poste || ''}`, go: 'relances', why: r.mail ? 'Mail préparé' : '' }));
  rdv.sort((a, b) => (a.t === 'Entretien' ? 0 : 1) - (b.t === 'Entretien' ? 0 : 1) || String(a.d).localeCompare(String(b.d)));
  // progression 6 semaines
  const weeks = []; const w0 = weekStart();
  for (let i = 5; i >= 0; i--) { const a = new Date(w0); a.setDate(a.getDate() - 7 * i); const b = new Date(a); b.setDate(b.getDate() + 7); weeks.push([a, b]); }
  const cnt = weeks.map(([a, b]) => [S.candidatures.filter(c => { const d = toDate(c.dateEnvoi); return d && d >= a && d < b; }).length, S.reponses.filter(r => { const d = toDate(r.date); return d && d >= a && d < b; }).length]);
  const mx = Math.max(1, ...cnt.flat());
  const prochain = nextPassage();
  return `${heading('L’essentiel, au même endroit', 'Bonjour Eli<span class="b-heading-dot">,</span>', 'Un regard sur tes candidatures, tes priorités et la suite de ta recherche.', `<span class="b-today">${ic('calendar-days')}${fmtDL(new Date())}</span>`)}
  ${!S.offres.length && !S.candidatures.length && S.db ? importCard() : ''}
  ${et.mot ? `<p class="x-mot">${esc(et.mot)}</p>` : ''}
  <section class="b-dashboard-hero job-banner" aria-label="Objectif Recherche d’emploi"><span>Objectif Recherche d’emploi</span><h2>Un nouveau chapitre à construire.</h2>
    <div class="x-goal"><small>Objectif de la semaine · ${fait} / ${objectif} candidature${objectif > 1 ? 's' : ''}</small><div class="x-goal-bar"><i style="transform:scaleX(${Math.min(1, fait / objectif)})"></i></div></div>
    <img alt="" src="img/bandeau.webp"><button type="button" data-go="opportunites">Consulter les offres repérées</button></section>
  <section class="b-stat-grid" aria-label="Indicateurs de ton suivi">
    ${stat('rose', 'briefcase-business', S.candidatures.filter(c => !isClosedCand(c)).length, 'Mes candidatures', 'Les démarches que je suis', 'candidatures')}
    ${stat('blush', 'compass', pistes.length, 'Mes pistes', 'Les offres à examiner', 'opportunites')}
    ${stat('dusty', 'calendar-clock', relDue.length, 'Mes relances', 'À décider aujourd’hui ou en retard', 'relances')}
    ${stat('lilac', 'messages-square', ents.length, 'Mes entretiens', 'Les rendez-vous de mon suivi', 'entretiens')}
  </section>
  <section class="b-panel x-panel"><div class="b-section-heading"><h2>Mes rendez-vous</h2><span class="b-soft-symbol">${ic('calendar-clock')}</span></div>
    ${rdv.length ? rdv.slice(0, 6).map(r => `<button type="button" class="x-rdv" style="width:calc(100% - 44px);text-align:left;background:none;border:0;border-top:1px solid var(--line);font:inherit;color:inherit;cursor:pointer" ${r.offer ? `data-offer="${esc(r.offer)}"` : `data-go="${r.go}"`}><time>${esc(fmtD(r.d).replace(/ \d{4}$/, ''))}${fmtH(r.d) ? `<small>${fmtH(r.d)}</small>` : ''}</time><span style="color:inherit"><strong>${esc(r.t)}</strong><span>${esc(r.s)}${r.why ? ' · ' + esc(r.why) : ''}</span></span></button>`).join('') : `<p class="x-empty-small">Aucun rendez-vous dans les prochains jours.</p>`}
  </section>
  <section class="b-panel x-panel"><div class="b-section-heading"><h2>Réponses à mes candidatures</h2><span class="job-offer-count">${reps.length} à consulter</span></div>
    <p class="b-page-description">${et.gmailVerifie ? `Dernière vérification Gmail le ${esc(fmtDL(toDate(et.gmailVerifie)))} à ${esc(fmtH(et.gmailVerifie.replace('T', ' ')))}` : 'Je vérifie tes mails à chaque passage.'}</p>
    ${reps.slice(0, 3).map(replyRow).join('') || `<p class="x-empty-small">Aucune nouvelle réponse.</p>`}
    ${reps.length > 3 ? `<div class="x-more"><button class="b-text-button" data-act="allReplies">Voir les ${reps.length}</button></div>` : ''}
  </section>
  <section class="b-panel b-latest-opportunities x-panel" aria-labelledby="t-latest"><div class="b-section-heading"><div><p class="b-mini-label">Les résultats de ta recherche</p><h2 id="t-latest">Les offres repérées pour toi</h2></div><div class="job-offer-tools"><span class="job-offer-count">${pistes.length} à explorer</span></div></div>
    <ul class="b-latest-list">${top.map(latestItem).join('') || '<li class="x-empty-small">Les prochaines offres arrivent au prochain passage.</li>'}</ul>
    <div class="b-panel-footer b-latest-actions"><button type="button" class="job-all-offers" data-go="opportunites">Voir les ${pistes.length} offres</button></div></section>
  <section class="b-panel x-panel"><div class="b-section-heading"><h2>Ma progression</h2><span class="b-soft-symbol">${ic('activity')}</span></div>
    <div class="x-chart" role="img" aria-label="Candidatures et réponses des six dernières semaines">${cnt.map(([c, r]) => `<div><i class="c" style="height:${c / mx * 100}%" title="${c} candidatures"></i><i class="r" style="height:${r / mx * 100}%" title="${r} réponses"></i></div>`).join('')}</div>
    <div class="x-chart-labels">${weeks.map(([a]) => `<span>${a.getDate()} ${MOIS[a.getMonth()]}</span>`).join('')}</div>
    <div class="x-legend"><span><i style="background:#e0cfc8"></i>Candidatures</span><span><i style="background:var(--rose)"></i>Réponses</span></div></section>
  <p class="x-passage">${et.dernierPassage ? `Dernier passage : ${esc(fmtD(et.dernierPassage))} à ${esc(fmtH(String(et.dernierPassage).replace('T', ' ')))}` : ''}${prochain ? ` · Prochain : ${prochain}` : ''}</p>`;
}
function nextPassage() {
  if ((S.cfg.reglages || {}).pause) return 'en pause';
  const h = [9, 13, 18], n = new Date();
  for (let i = 0; i < 8; i++) { const d = new Date(n); d.setDate(n.getDate() + i); if (d.getDay() % 6 === 0) continue; for (const x of h) { const t = new Date(d); t.setHours(x, 0, 0, 0); if (t > n) return `${i === 0 ? 'aujourd’hui' : i === 1 ? 'demain' : fmtD(t)} à ${x} h`; } }
  return '';
}
function stat(tone, icon, val, label, detail, to) {
  return `<button class="b-stat" data-go="${to}"><span class="b-stat-icon ${tone}">${ic(icon)}</span><span class="b-stat-heading"><span class="b-stat-value">${val}</span><span class="b-stat-label">${label}</span></span><span class="b-stat-detail">${detail}${ic('chevron-right')}</span></button>`;
}
function replyRow(r) {
  return `<div class="x-reply"><strong>${esc(r.employeur || r.de || 'Recruteur')}</strong><span>${esc(r.poste || '')}</span><span>${esc(r.sujet || '')} · ${esc(fmtD(r.date))}${fmtH(r.date) ? ' à ' + fmtH(r.date) : ''}</span>${r.resume ? `<span>${esc(r.resume)}</span>` : ''}
  <div class="x-links">${r.threadId ? `<a class="x-link" href="https://mail.google.com/mail/u/0/#all/${encodeURIComponent(r.threadId)}" target="_blank" rel="noopener">Lire dans Gmail</a>` : ''}${r.candidature ? `<button class="x-link" data-cand="${esc(r.candidature)}">Voir la candidature</button>` : ''}<button class="x-link" data-seen="${esc(r.id)}">Marquer comme vu</button></div></div>`;
}
function latestItem(o) {
  const st = offerStatus(o);
  return `<li><button type="button" data-offer="${esc(o.id)}" aria-label="Ouvrir la fiche de ${esc(o.poste)} · ${esc(o.employeur)}"><span class="b-latest-text"><strong>${esc(o.poste)}</strong><span>${esc(o.employeur)}${o.commune ? ' - ' + esc(o.commune) : ''}</span>${facts(o)}${o.manquant ? `<small><span class="job-check-label">À vérifier</span> : ${esc(o.manquant)}</small>` : ''}</span><span class="job-offer-action"><span class="job-offer-status">${esc(STAGES[st][0])}</span>${scoreOf(o) !== null ? `<span class="x-score">${scoreOf(o)}<small>/100</small></span>` : ''}<span class="job-open-icon">${ic('file-text')}</span></span></button></li>`;
}

/* ============ OPPORTUNITÉS ============ */
function offerMatches(o) {
  const f = S.ui.offerFilter, st = offerStatus(o);
  if (S.ui.offerTab === 'spontanees' ? o.type !== 'spontanee' : o.type === 'spontanee') return false;
  if (S.ui.q && !`${o.poste} ${o.employeur} ${o.commune} ${o.famille}`.toLowerCase().includes(S.ui.q.toLowerCase())) return false;
  if (f === 'toutes') return st !== 'archivee';
  if (f === 'nouvelles') return isActiveOffer(o) && !isApplied(o) && (isNew(o) || !o.vue);
  if (f === 'postulees') return isApplied(o);
  if (f === 'ecartee') return st === 'ecartee' || st === 'archivee' || o.etat === 'cloturee';
  return st === f && isActiveOffer(o);
}
function sortOffers(list) {
  const k = S.ui.offerSort;
  return [...list].sort((a, b) => k === 'score' ? (scoreOf(b) ?? -1) - (scoreOf(a) ?? -1) || String(b.ajouteeLe).localeCompare(String(a.ajouteeLe))
    : k === 'date' ? String(b.ajouteeLe || '').localeCompare(String(a.ajouteeLe || ''))
    : k === 'cloture' ? String(a.cloture || '9999').localeCompare(String(b.cloture || '9999'))
    : String(a.commune || '').localeCompare(String(b.commune || ''), 'fr'));
}
function vOpportunites() {
  if (S.ui.offerTab === 'surveiller') return opportunitiesHead() + vWatch();
  const base = S.offres.filter(o => S.ui.offerTab === 'spontanees' ? o.type === 'spontanee' : o.type !== 'spontanee');
  const counts = Object.fromEntries(OFFER_FILTERS.map(([k]) => { const save = S.ui.offerFilter; S.ui.offerFilter = k; const q = S.ui.q; S.ui.q = ''; const n = S.offres.filter(offerMatches).length; S.ui.offerFilter = save; S.ui.q = q; return [k, n]; }));
  if (S.ui.offerFilter === 'nouvelles' && !counts.nouvelles && base.length) S.ui.offerFilter = counts.compatible ? 'compatible' : 'a_consulter';
  const list = sortOffers(S.offres.filter(offerMatches));
  const board = S.ui.offerView === 'colonnes';
  const act = base.filter(o => isActiveOffer(o) && !isApplied(o));
  const kpis = `<div class="x-kpis"><div class="x-kpi"><b>${act.length}</b><span>${S.ui.offerTab === 'spontanees' ? 'pistes à examiner' : 'offres à examiner'}</span></div><div class="x-kpi"><b>${act.filter(o => isNew(o) || !o.vue).length}</b><span>nouvelles</span></div><div class="x-kpi"><b>${act.filter(hasDocs).length}</b><span>CV et lettre prêts</span></div><div class="x-kpi"><b>${base.filter(isApplied).length}</b><span>postulées</span></div></div>`;
  const sortSel = `<label class="b-filter x-sort">${ic('list-filter')}<select id="sort-offres" aria-label="Trier"><option value="score" ${S.ui.offerSort === 'score' ? 'selected' : ''}>Meilleur score</option><option value="date" ${S.ui.offerSort === 'date' ? 'selected' : ''}>Plus récentes</option><option value="cloture" ${S.ui.offerSort === 'cloture' ? 'selected' : ''}>Clôture proche</option><option value="commune" ${S.ui.offerSort === 'commune' ? 'selected' : ''}>Commune</option></select>${ic('chevron-down')}</label>`;
  const OCOLS = [['a_consulter', 'À consulter', o => ['a_consulter', 'piste'].includes(offerStatus(o))], ['compatible', 'Compatibles', o => offerStatus(o) === 'compatible'], ['surveillee', 'Surveillées', o => offerStatus(o) === 'surveillee'], ['envoyee', 'Postulées', o => ['envoyee', 'etude'].includes(offerStatus(o))], ['entretien', 'Entretien et réponses', o => ['reponse_positive', 'entretien', 'embauchee'].includes(offerStatus(o))], ['ecartee', 'Écartées', o => ['ecartee', 'refus'].includes(offerStatus(o))]];
  const q = (S.ui.q || '').toLowerCase(), qok = o => !q || `${o.poste} ${o.employeur} ${o.commune} ${o.famille}`.toLowerCase().includes(q);
  return `${opportunitiesHead()}${kpis}
  <div class="b-toolbar"><label class="b-search">${ic('search')}<input id="q-offres" placeholder="Rechercher un poste, un employeur…" value="${esc(S.ui.q)}"></label>
    ${sortSel}
    <button class="b-button b-button-secondary" data-act="addOffer">${ic('pencil-line')}Ajouter</button>
    <div class="b-layout-switch"><button class="${board ? '' : 'selected'}" data-oview="cartes" aria-label="Vue en liste">${ic('list')}</button><button class="${board ? 'selected' : ''}" data-oview="colonnes" aria-label="Vue en grille par étape">${ic('layout-grid')}</button></div></div>
  ${board ? `<div class="x-board">${OCOLS.map(([k, l, fn]) => { const items = sortOffers(base.filter(o => o.etat !== 'cloturee' && offerStatus(o) !== 'archivee' && fn(o) && qok(o))); return `<div class="x-col" data-ocol="${k}"><h3>${l}<span>${items.length}</span></h3>${items.map(o => offerCard(o, true)).join('') || '<p class="x-empty-small">Rien ici</p>'}</div>`; }).join('')}</div>`
  : `<div class="x-chips" role="group" aria-label="Filtrer">${OFFER_FILTERS.map(([k, l]) => `<button class="x-chip ${S.ui.offerFilter === k ? 'on' : ''}" data-ofilter="${k}">${l}<b>${counts[k]}</b></button>`).join('')}</div>
  <div class="b-results-line"><span>${plural(list.length, S.ui.offerTab === 'spontanees' ? 'piste spontanée' : 'opportunité', S.ui.offerTab === 'spontanees' ? 'pistes spontanées' : 'opportunités')}</span></div>
  ${list.length ? `<div class="x-cards">${list.map(o => offerCard(o)).join('')}</div>` : `<div class="b-empty"><span class="b-empty-icon">${ic('compass')}</span><h3>${S.ui.offerTab === 'spontanees' ? 'Les pistes spontanées arrivent bientôt' : 'Rien dans ce filtre'}</h3><p>${S.ui.offerTab === 'spontanees' ? 'Je te propose des employeurs à contacter à chaque passage.' : 'Change de pastille pour voir les autres offres.'}</p></div>`}`}`;
}
function opportunitiesHead() {
  return `${heading('Des pistes qui te ressemblent', 'Opportunités', 'Examine les offres, retrouve leurs conditions et choisis celles que tu veux approfondir.')}
  <div class="b-tabs b-opportunity-tabs" role="group"><button class="${S.ui.offerTab === 'offres' ? 'active' : ''}" data-otab="offres">Offres repérées</button><button class="${S.ui.offerTab === 'spontanees' ? 'active' : ''}" data-otab="spontanees">Candidatures spontanées</button><button class="${S.ui.offerTab === 'surveiller' ? 'active' : ''}" data-otab="surveiller">Entreprises à surveiller</button></div>`;
}
function offerCard(o, compact) {
  const st = offerStatus(o), sc = scoreOf(o), dc = daysTo(o.cloture), applied = isApplied(o);
  const tags = [];
  if (isNew(o)) tags.push(['new', 'Nouveau']);
  if (hasDocs(o)) tags.push(['ready', 'CV et lettre prêts']);
  if (o.bouge) tags.push(['move', o.bouge]);
  if (dc !== null && dc >= 0 && dc <= 5) tags.push(['move', dc === 0 ? 'Ferme aujourd’hui' : `Ferme dans ${dc} j`]);
  if (!compact && o.trouvePar) tags.push([o.trouvePar === 'Claude' ? 'src-claude' : '', `${o.trouvePar}${o.site ? ' · ' + o.site : ''}`]);
  const canApply = !applied && !['ecartee', 'archivee', 'refus'].includes(st) && o.etat !== 'cloturee';
  return `<article class="x-card x-ocard" data-offer="${esc(o.id)}" tabindex="0" aria-label="${esc(o.poste)} chez ${esc(o.employeur)}"><span class="x-card-top"><span><strong>${esc(o.poste)}</strong><span class="x-sub" style="display:block">${esc(o.employeur)}${o.commune ? ' · ' + esc(o.commune) : ''}</span></span>${sc !== null ? `<span class="x-score">${sc}<small>/100</small></span>` : ''}</span>
  ${compact ? '' : facts(o)}<span class="x-tags">${tags.map(([c, t]) => `<span class="x-tag ${c}">${esc(t)}</span>`).join('')}</span>
  <span class="x-card-foot">${badge(st, STAGES)}<span class="x-wait">${o.ajouteeLe ? 'Repérée le ' + esc(fmtD(o.ajouteeLe)) : ''}</span></span>
  <span class="x-card-actions">${canApply ? `<button type="button" class="x-btn primary" data-oapply="${esc(o.id)}">${ic('send')}Postuler</button>` : applied ? `<span class="x-tag ready">${ic('check')} Postulée</span>` : ''}<button type="button" class="x-btn" data-offer="${esc(o.id)}">${ic('file-text')}Voir la fiche</button></span></article>`;
}
function vWatch() {
  const w = S.employeurs.filter(e => e.surveille);
  return `<p class="b-page-description" style="margin:6px 0 14px">Je regarde leur site à chaque passage et je te préviens dès qu’ils publient.</p>
  ${w.length ? `<div class="x-cards">${w.map(empCard).join('')}</div>` : `<div class="b-empty"><span class="b-empty-icon">${ic('bookmark')}</span><h3>Aucune entreprise surveillée</h3><p>Dans Employeurs, appuie sur « Surveiller » pour en ajouter.</p></div>`}
  <div class="x-more"><button class="b-button b-button-secondary" data-go="employeurs">Ouvrir le répertoire</button></div>`;
}

/* --- Fiche offre (reprise du modèle d'Eli) --- */
function openOffer(id) {
  const o = S.offres.find(x => x.id === id); if (!o) return;
  if (!o.vue) patch('offres/' + o.id, { vue: true });
  renderSheet(o, null);
}
function linkedOffer(c) {
  const norm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  return S.offres.find(o => o.id === c.offreId) || S.offres.find(o => norm(o.employeur) === norm(c.entreprise) && norm(o.poste) === norm(c.poste)) || null;
}
function histDate(d) {
  if (!d) return '';
  const m = String(d).match(/^(\d{4})-(\d{2})-(\d{2})/) || String(d).match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (!m) return String(d);
  const [y, mo, da] = m[1].length === 4 ? [+m[1], +m[2], +m[3]] : [+m[3], +m[2], +m[1]];
  const mois = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'][mo - 1];
  return `${da} ${mois}${y !== new Date().getFullYear() ? ' ' + y : ''}`;
}
function renderSheet(o0, c) {
  const isCand = !!c, offre = isCand ? linkedOffer(c) : o0;
  const o = isCand ? { ...(offre || {}), id: offre ? offre.id : '', poste: c.poste || (offre || {}).poste, employeur: c.entreprise || (offre || {}).employeur, commune: c.lieu || (offre || {}).commune, contrat: c.contrat || (offre || {}).contrat, salaire: c.salaire || (offre || {}).salaire, url: safeUrl(c.url) ? c.url : (offre || {}).url, email: (offre || {}).email || (/@/.test(c.contact || '') ? c.contact : ''), contact: (offre || {}).contact || (!/@/.test(c.contact || '') ? c.contact : ''), source: (offre || {}).source || c.via, ajouteeLe: c.dateEnvoi || (offre || {}).ajouteeLe, notes: c.mesNotes || '', analyse: [c.notes, c.suivi].filter(Boolean).join('\n\n') || (offre || {}).analyse } : o0;
  const st = offerStatus(o), applied = isApplied(o), sc = scoreOf(o);
  const cst = isCand ? candStatus(c) : null;
  const rels = isCand ? S.relances.filter(r => r.candidature === c.id) : [];
  const emp = findEmployer(o.employeur), others = candsForEmployer(o.employeur);
  const missions = Array.isArray(o.missions) ? o.missions : String(o.missions || '').split(/\s*;\s*|\n|\.\s+(?=[A-ZÉÈÀ])|,\s+(?![^()]*\))(?=[^\d])/).map(x => x.trim().replace(/\.$/, '')).filter(Boolean).map(x => x.charAt(0).toUpperCase() + x.slice(1));
  const actions = o.actions || (o.manquant ? [{ t: o.manquant, done: false }] : []);
  const hist = isCand ? [...(c.historique || [{ date: c.dateEnvoi, ev: 'Candidature envoyée', note: c.via }])] : [...(o.historique || [])]; if (!hist.length) hist.push({ date: o.ajouteeLe, ev: 'Offre repérée' });
  const docs = o.docs || {};
  const html = `<div class="er-device"><div class="er-window" data-palette="rose"><div class="er-dialog b-detail">
  <header class="b-detail-header"><div><div class="x-path-line"><nav class="site-path"><button type="button" data-close>${isCand ? 'Candidatures' : 'Opportunités'}</button>${ic('chevron-right')}<span>Fiche</span>${ic('chevron-right')}</nav>
    <details class="b-employer-history"><summary><span>${esc(o.employeur)}</span>${ic('chevron-down')}</summary><section><h3>Mes candidatures chez cet employeur</h3>${others.length ? `<ul>${others.map(c => `<li>${esc(c.poste)} · ${esc(fmtD(c.dateEnvoi))} · ${esc(CAND[candStatus(c)][0])}</li>`).join('')}</ul>` : '<p>Aucune candidature enregistrée pour cette entreprise.</p>'}</section></details></div>
    <h2 id="balma-detail-title">${esc(o.poste)}</h2>
    <div class="b-detail-heading-meta">${isCand ? badge(cst, CAND) : badge(st, STAGES)}<span class="er-place-date">${o.commune ? `<span class="er-meta-pair">${ic('map-pin')}${esc(o.commune)}</span>` : ''}<span class="er-meta-pair">${ic('calendar-days')}${esc(fmtD(o.ajouteeLe || o.publiee))}</span></span></div></div>
    <button type="button" class="b-icon-btn" data-close aria-label="Fermer">${ic('x')}</button></header>
  <div class="b-detail-body"><section class="b-detail-main">
    <div class="er-facts"><h3>Les informations du suivi</h3><dl class="b-detail-fields">
      ${missions.length ? `<div class="er-missions"><dt>${ic('list-checks')}Missions</dt><dd><ul>${missions.slice(0, 8).map(m => `<li>${esc(m)}</li>`).join('')}</ul></dd></div>` : ''}
      <div><dt>${ic('briefcase-business')}Contrat</dt><dd>${esc(o.contrat || 'Non précisé')}</dd></div>
      <div><dt>${ic('wallet')}Salaire</dt><dd>${esc(o.salaire || 'Non publié')}</dd></div>
      <div class="er-horaires"><dt>${ic('clock3')}Horaires</dt><dd>${(() => { const t = [o.horaires || o.joursHoraires, o.heures && !/\d\s*h\s*(\/|par)\s*sem/i.test(o.horaires || o.joursHoraires || '') ? o.heures + ' h/sem.' : ''].filter(Boolean).join(' · ') || 'Non précisés'; const parts = t === 'Non précisés' ? [] : t.split(/\s*[,;·]\s*(?![^()]*\))/).map(x => x.trim()).filter(Boolean); return parts.length > 1 ? `<ul class="x-dots">${parts.map(x => `<li>${esc(x.charAt(0).toUpperCase() + x.slice(1))}</li>`).join('')}</ul>` : esc(t); })()}</dd></div>
      <div><dt>${ic('route')}Accessibilité</dt><dd>${esc(o.accessibilite || 'Non évaluée')}</dd></div>
      <div><dt>${ic('house')}Télétravail</dt><dd>${esc(o.teletravail || 'Non précisé')}</dd></div>
      <div><dt>${ic('calendar-days')}Dates</dt><dd class="x-pre">${esc((() => { const d = daysTo(o.cloture); const parts = []; if (o.publiee) parts.push('Publiée le ' + fmtD(o.publiee)); if (o.cloture) parts.push('Clôture le ' + fmtD(o.cloture) + (d !== null && d >= 0 ? (d === 0 ? ' (aujourd’hui)' : ` (dans ${d} j)`) : '')); return parts.join('\n') || 'Non précisées'; })())}</dd></div>
      <div><dt>${ic('graduation-cap')}Profil demandé</dt><dd>${esc(o.profilDemande || 'Non précisé')}</dd></div>
      <div><dt>${ic('gift')}Avantages</dt><dd>${esc(o.avantages || 'Non précisés')}</dd></div>
      <div><dt>${ic('shapes')}Famille de métier</dt><dd>${esc(o.famille || 'Non classée')}</dd></div>
      <div><dt>${ic('user-round')}Contact recruteur</dt><dd>${o.contact || o.email ? esc([o.contact, o.email].filter(Boolean).join(' · ')) : 'Non publié'}</dd></div>
      <div class="er-ref"><dt>${ic('hash')}Référence et source</dt><dd>${(() => { const links = (Array.isArray(o.sourcesLiens) ? o.sourcesLiens : []).filter(l => safeUrl(l.url)); if (!links.length && safeUrl(o.url)) links.push({ nom: o.site || '', url: o.url }); const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'Lien'; } }; const txt = [o.reference ? 'Réf. ' + o.reference : '', o.source].filter(Boolean).join(' · '); return (txt ? `<span class="x-ref-txt">${esc(txt)}</span>` : '') + (links.length ? `<span class="x-ref-links">${links.map(l => `<a class="x-btn" href="${esc(l.url)}" target="_blank" rel="noopener">${ic('external-link')}${esc(l.nom || host(l.url))}</a>`).join('')}</span>` : (txt ? '' : 'Non précisées')); })()}</dd></div>
      ${o.analyse || o.note ? `<div class="er-extra-notes"><dt>${ic('notebook-pen')}Note en plus</dt><dd>${esc(o.note || o.analyse)}</dd></div>` : ''}
    </dl></div>
    ${sc !== null ? `<div class="x-scorebox"><div class="x-scorehead"><b>${sc}</b><span>/100 · ${sc >= 90 ? 'Exceptionnelle' : sc >= 80 ? 'Excellente' : sc >= 65 ? 'Bonne' : sc >= 50 ? 'Secondaire' : 'Faible'}</span></div>
      <div class="x-bars">${SCORE_PARTS.map(([k, l, max]) => { const v = Number((o.score || {})[k]); return isNaN(v) ? '' : `<div class="x-bar"><span>${l}</span><span class="x-track"><i style="width:${Math.min(100, v / max * 100)}%"></i></span><span>${v}/${max}</span></div>`; }).join('')}</div></div>` : ''}
    ${(o.criteres || []).length ? `<div class="er-facts" style="margin-top:16px"><h3>Mes critères</h3><ul class="x-crit">${o.criteres.map(c => `<li><span class="${esc(c.etat)}">${ic(c.etat === 'ok' ? 'list-checks' : c.etat === 'bloquant' ? 'x' : 'eye')}</span><span><strong>${esc(c.nom)}</strong>${c.detail ? `<small>${esc(c.detail)}</small>` : ''}</span></li>`).join('')}</ul></div>` : ''}
    <div class="b-detail-links"><h3>Documents et liens</h3>${o.source ? `<p class="er-source">${esc(o.source)}</p>` : ''}
      ${safeUrl(o.url) ? `<a class="x-linkcard" href="${esc(o.url)}" target="_blank" rel="noopener noreferrer"><span class="x-lc-ic">${ic('external-link')}</span><span class="x-lc-tx"><b>Voir l’annonce</b><small>${esc((() => { try { return new URL(o.url).hostname.replace(/^www\./, ''); } catch (e) { return 'Site de l’offre'; } })())}</small></span>${ic('chevron-right')}</a>` : ''}
      ${!isCand || hasDoc(o, 'cv') ? docLine(o, 'cv', 'file-pen-line', 'CV adapté') : ''}
      ${!isCand || hasDoc(o, 'ats') ? docLine(o, 'ats', 'file-text', 'CV version ATS (sites de recrutement)') : ''}
      ${!isCand || hasDoc(o, 'lettre') ? docLine(o, 'lettre', 'file-text', 'Lettre de motivation adaptée') : ''}
      ${o.mail && o.mail.corps ? `<div class="er-doc">${ic('messages-square')}<span>Message d’accompagnement<small>${esc(o.mail.objet || '')}</small></span></div><div class="x-docrow"><button class="x-btn" data-copy="mail">${ic('file-text')}Copier le message</button></div>` : ''}
      ${(o.formulaire || []).length ? `<details class="er-source-data"><summary>Réponses prêtes pour le formulaire</summary>${o.formulaire.map((f, i) => `<div style="margin:10px 0"><strong style="display:block;font-size:.9rem">${esc(f.q)}</strong><p style="margin:4px 0 6px;white-space:pre-wrap">${esc(f.r)}</p><button class="x-btn" data-copy="form-${i}">Copier</button></div>`).join('')}</details>` : ''}
      ${safeUrl(docs.dossierDrive) ? `<a class="x-linkcard" href="${esc(docs.dossierDrive)}" target="_blank" rel="noopener"><span class="x-lc-ic">${ic('folder-open')}</span><span class="x-lc-tx"><b>Dossier de la candidature</b><small>Google Drive · ${['cv', 'ats', 'lettre'].filter(k => hasDoc(o, k)).map(k => ({ cv: 'CV', ats: 'CV ATS', lettre: 'lettre' })[k]).join(', ').replace(/, ([^,]*)$/, ' et $1') || 'tes documents'}</small></span>${ic('chevron-right')}</a>` : ''}
      <div id="x-doc-preview"></div>
    </div>
    ${emp || others.length ? `<div class="x-employer"><h4>${esc(o.employeur)}</h4>${emp ? `${emp.activite ? `<p>${esc(emp.activite)}</p>` : ''}${emp.taille ? `<p>Taille : ${esc(emp.taille)}</p>` : ''}${emp.avis ? `<p>Avis : ${esc(emp.avis)}</p>` : ''}` : ''}<p>${others.length ? `${plural(others.length, 'candidature')} chez cet employeur` : 'Première candidature chez cet employeur'}</p>${emp ? `<button class="x-link" data-emp="${esc(emp.id)}">Ouvrir la fiche employeur</button>` : ''}</div>` : ''}
  </section>
  <aside class="b-detail-aside">
    ${isCand ? `<section class="b-choice-editor x-status-zone"><h3>Statut de ma candidature</h3>
      <p class="x-status-now">${badge(cst, CAND)}<small>Depuis le ${esc(fmtD((hist[hist.length - 1] || {}).date))}</small></p>
      <p class="x-status-help">${ic('refresh-cw')}Je le mets à jour automatiquement quand un mail du recruteur arrive. Tu peux aussi le changer ici.</p>
      <label for="c-st">Nouveau statut</label><select id="c-st">${Object.entries(CAND).map(([k, [l]]) => `<option value="${k}" ${k === cst ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <label for="c-date">Date</label><input id="c-date" type="date" value="${iso(new Date())}">
      <label for="c-com">Commentaire</label><input id="c-com" placeholder="Appel de la RH, entretien proposé le 12/12">
      <button type="button" class="b-button b-button-primary" data-cst style="width:100%;margin-top:12px">Mettre à jour le statut</button></section>
    <section class="b-choice-editor x-cand-mails"><h3>Mails</h3>${(c.gmailThreads || []).length ? c.gmailThreads.map(t => `<a class="x-linkcard" href="https://mail.google.com/mail/u/0/#all/${encodeURIComponent(t.id)}" target="_blank" rel="noopener"><span class="x-lc-ic">${ic('messages-square')}</span><span class="x-lc-tx"><b>${esc(t.sujet || 'Échange')}</b><small>${esc([t.de, fmtD(t.date)].filter(Boolean).join(' · '))}</small></span>${ic('chevron-right')}</a>`).join('') : '<p class="x-empty-small">Aucun mail relié pour l’instant.</p>'}
      ${rels.length ? `<h4 class="x-mini-title">Relances</h4>${rels.map(r => `<p class="x-rel-line">${esc(fmtD(r.echeance || r.dateEnvoi))} · ${esc({ a_decider: 'À décider', a_venir: 'À venir', faites: 'Faite' }[relGroup(r)])}</p>`).join('')}` : ''}</section>`
    : applied ? `<section class="b-choice-editor"><h3>Mon choix</h3><p>${badge(st, STAGES)}</p>${(() => { const cc = S.candidatures.find(x => x.offreId === o.id) || S.candidatures.find(x => linkedOffer(x) === o); return cc ? `<button type="button" class="b-button b-button-secondary" data-opencand="${esc(cc.id)}" style="width:100%;margin-top:8px">Voir ma candidature</button>` : ''; })()}</section>`
    : `<section class="b-choice-editor"><h3>Mon choix</h3><div class="er-actions"><button type="button" class="b-button b-button-primary" data-apply style="width:100%">Postuler</button>
      <div class="x-choice2"><button type="button" class="x-btn" data-choice="surveillee">${ic('bookmark')}Surveiller</button><button type="button" class="x-btn" data-choice="ecartee">${ic('x')}Écarter</button></div></div></section>`}
    ${(o.lien || []).length || actions.length || (o.questions || []).length ? `<section class="er-next"><h3>Prochaine étape</h3>
      ${(o.lien || []).length ? `<section class="er-rubric"><h4>${ic('compass')}Lien avec moi</h4><ul class="x-bul">${(Array.isArray(o.lien) ? o.lien : [o.lien]).map(l => `<li>${esc(l)}</li>`).join('')}</ul></section>` : ''}
      ${actions.length ? `<section class="er-rubric x-actions"><h4>${ic('list-checks')}Actions à faire<small>${actions.filter(a => a.done).length} sur ${actions.length} faite${actions.filter(a => a.done).length > 1 ? 's' : ''}</small></h4><div class="x-prog" role="progressbar" aria-valuemin="0" aria-valuemax="${actions.length}" aria-valuenow="${actions.filter(a => a.done).length}"><i style="width:${Math.round(actions.filter(a => a.done).length / actions.length * 100)}%"></i></div>${actions.map((a, i) => `<label class="x-task"><input type="checkbox" data-task="${i}" ${a.done ? 'checked' : ''}><span class="x-box" aria-hidden="true">${ic('check')}</span><span class="x-task-t">${esc(a.t)}</span></label>`).join('')}</section>` : ''}
      ${(o.questions || []).length ? `<section class="er-rubric"><h4>${ic('messages-square')}Les questions à poser</h4><ul class="x-qs">${o.questions.map(q => `<li><span>?</span>${esc(q)}</li>`).join('')}</ul></section>` : ''}
    </section>` : ''}
    <section class="b-note-editor er-history"><div class="er-history-title"><h3>Historique</h3></div><ul class="er-log">${[...hist].reverse().map((h, i) => `<li class="eli-slot" data-open="${i === 0}"><span class="eli-marker"></span><span class="er-event"><span class="er-event-name">${esc(h.ev)}</span><small>${esc(histDate(h.date))}${h.note ? ' · ' + esc(h.note) : h.par && h.par !== 'Eli' ? ' · ' + esc(h.par) : ''}</small></span></li>`).join('')}</ul></section>
    <details class="er-personal" ${o.notes ? 'open' : ''}><summary>Mes notes personnelles</summary><section class="b-note-editor"><textarea id="o-note" placeholder="Une question, un détail important, ton ressenti…" rows="5" maxlength="10000">${esc(o.notes || '')}</textarea><button class="b-button b-button-secondary b-full" data-save-note>${ic('notebook-pen')}Enregistrer ma note</button></section></details>
  </aside></div>
  <footer class="b-detail-footer">${isCand ? `<button type="button" class="b-button b-button-small b-button-secondary" data-cdel>Supprimer la candidature</button>` : ''}<button type="button" class="b-button b-button-small b-button-secondary" data-close>Fermer</button></footer></div></div></div>`;
  closeModal();
  const d = document.createElement('dialog'); d.className = 'b-dialog er-live-modal'; d.id = 'x-modal'; d.innerHTML = html;
  document.body.appendChild(d); d.showModal();
  d.addEventListener('cancel', e => { e.preventDefault(); closeModal(); });
  d.addEventListener('click', async e => {
    const t = e.target.closest('button, input[type=checkbox]'); if (!t) { if (e.target === d) closeModal(); return; }
    if (t.hasAttribute('data-close')) return closeModal();
    if (t.dataset.opencand) { closeModal(); return openCand(t.dataset.opencand); }
    if (t.hasAttribute('data-cdel')) { t.textContent = 'Confirmer la suppression'; t.removeAttribute('data-cdel'); t.setAttribute('data-cdel2', ''); return; }
    if (t.hasAttribute('data-cdel2')) { try { await S.db.doc('candidatures/' + c.id).delete(); toast('Candidature supprimée'); closeModal(); } catch (er) { toast('Suppression impossible'); } return; }
    if (t.hasAttribute('data-cst')) { const v = $('#c-st', d).value, dte = $('#c-date', d).value, com = $('#c-com', d).value; const h = [...hist, { date: dte || nowIso(), ev: CAND[v][0], note: com, par: 'Eli' }]; if (await patch('candidatures/' + c.id, { statut: v, historique: h, aSynchroniser: true })) { toast('Statut mis à jour'); if (offre) { const map = { en_cours: 'etude', entretien: 'entretien', reponse_positive: 'reponse_positive', embauchee: 'embauchee', refusee: 'refus' }; map[v] && patch('offres/' + offre.id, { statut: map[v], historique: withHist(offre, STAGES[map[v]][0], com) }); } closeModal(); } return; }
    if (t.hasAttribute('data-apply')) return startApply(o);
    if (t.dataset.choice) { const ok = await patch('offres/' + o.id, { statut: t.dataset.choice, historique: withHist(o, STAGES[t.dataset.choice][0]) }); if (ok) { toast(t.dataset.choice === 'ecartee' ? 'Offre écartée' : 'Offre surveillée'); closeModal(); } return; }
    if (t.dataset.task !== undefined) { if (!o.id) return; actions[+t.dataset.task] = { ...actions[+t.dataset.task], done: t.checked }; const rb = t.closest('.er-rubric'), nd = actions.filter(x => x.done).length, sm = rb.querySelector('h4 small'), pb = rb.querySelector('.x-prog'); if (sm) sm.textContent = `${nd} sur ${actions.length} faite${nd > 1 ? 's' : ''}`; if (pb) { pb.setAttribute('aria-valuenow', nd); pb.firstElementChild.style.width = Math.round(nd / actions.length * 100) + '%'; } patch('offres/' + o.id, { actions: actions.map(x => ({ ...x })) }); return; }
    if (t.hasAttribute('data-save-note')) { if (await (isCand ? patch('candidatures/' + c.id, { mesNotes: $('#o-note', d).value }) : patch('offres/' + o.id, { notes: $('#o-note', d).value }))) toast('Note enregistrée'); return; }
    if (t.dataset.preview) return previewDoc(o, t.dataset.preview, d);
    if (t.dataset.dl) return downloadDoc(o, t.dataset.dl);
    if (t.dataset.copy) { const txt = t.dataset.copy === 'mail' ? `${o.mail.objet ? 'Objet : ' + o.mail.objet + '\n\n' : ''}${o.mail.corps}` : o.formulaire[+t.dataset.copy.split('-')[1]].r; return copyText(txt); }
    { const mn = t.closest('details.x-menu'); if (mn) mn.open = false; }
    if (t.hasAttribute('data-edit-letter')) return editLetter(o);
    if (t.dataset.redo) return redoDoc(o, t.dataset.redo);
    if (t.dataset.emp) { closeModal(); return openEmployer(t.dataset.emp); }
  });
}
async function copyText(t) { try { await navigator.clipboard.writeText(t); toast('Copié'); } catch (e) { modal(`<h2>Copier</h2><p>Sélectionne le texte puis copie-le.</p><textarea readonly>${esc(t)}</textarea><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button></div>`, m => m.querySelector('[data-x]').onclick = closeModal); } }
const DOC_NOMS = { cv: 'CV.pdf', ats: 'CV_ATS.pdf', lettre: 'Lettre_de_motivation.pdf' };
const driveId = (o, kind) => { const id = ((o.docs || {})[kind + 'Id'] || '').trim(); return /^[A-Za-z0-9_-]{10,}$/.test(id) ? id : ''; };
const hasDoc = (o, kind) => { const d = o.docs || {}; return !!(d[kind + 'Fichier'] || safeUrl(d[kind + 'Url']) || driveId(o, kind)); };
function docLine(o, kind, icon, label) {
  const d = o.docs || {}; const ok = hasDoc(o, kind);
  if (!ok && kind === 'ats') return '';
  const items = [];
  if (kind === 'lettre') items.push(`<button type="button" class="x-menu-it" data-edit-letter>${ic('pencil-line')}<span>Retoucher le texte<small>Tu corriges toi-même</small></span></button>`);
  items.push(`<button type="button" class="x-menu-it" data-redo="${kind}">${ic('refresh-cw')}<span>Demander à Claude de refaire<small>Avec ta consigne</small></span></button>`);
  return `<div class="er-doc x-docline">${ic(icon)}<span>${esc(label)}<small>${ok ? esc(d[kind + 'Nom'] || DOC_NOMS[kind]) : 'Je le prépare au prochain passage'}</small></span>${ok ? `<button type="button" class="x-eye" data-preview="${kind}" aria-label="Aperçu de ${esc(label)}">${ic('eye')}</button>` : ''}</div>
      <div class="x-docrow">${ok ? `<button class="x-btn primary" data-dl="${kind}">${ic('download')}Télécharger</button>` : ''}<details class="x-menu"><summary class="x-btn">${ic('pencil-line')}Modifier${ic('chevron-down')}</summary><div class="x-menu-pop">${items.join('')}</div></details></div>`;
}
async function docUrl(o, kind) {
  const docs = o.docs || {}; if (docs[kind + 'Fichier']) { try { const f = await STORE.fichier(docs[kind + 'Fichier']); return URL.createObjectURL(f.blob); } catch (e) { return ''; } }
  return safeUrl(docs[kind + 'Url']);
}
async function previewDoc(o, kind, d) {
  const box = $('#x-doc-preview', d); if (!box) return;
  const id = driveId(o, kind); const u = id ? `https://drive.google.com/file/d/${id}/preview` : await docUrl(o, kind); if (!u) return;
  box.innerHTML = `<iframe class="x-preview" src="${esc(u)}" title="Aperçu du document"></iframe><p style="font-size:.8rem;color:var(--muted-foreground)">Si l’aperçu reste vide, utilise Télécharger.</p>`;
}
async function downloadDoc(o, kind) {
  const name = (o.docs || {})[kind + 'Nom'] || DOC_NOMS[kind] || 'document.pdf';
  const id = driveId(o, kind);
  if (id) { const a = document.createElement('a'); a.href = `https://drive.google.com/uc?export=download&id=${id}`; a.target = '_blank'; a.rel = 'noopener'; a.download = name; document.body.appendChild(a); a.click(); a.remove(); return; }
  const u = await docUrl(o, kind); if (!u) { const dv = safeUrl((o.docs || {})[kind + 'Drive']); if (dv) window.open(dv, '_blank', 'noopener'); return; }
  try { const blob = await (await fetch(u)).blob(); if (S.dl) { await S.dl.save({ filename: name, data: blob }); return; } } catch (e) {}
  const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
}
function editLetter(o) {
  const txt = o.lettreTexte || '';
  modal(`<h2>Ma lettre</h2><p class="b-page-description">${esc(o.poste)} · ${esc(o.employeur)}</p>
  ${txt ? '' : '<p class="x-err">Le texte de cette lettre n’est pas encore enregistré ici. Je l’ajoute au prochain passage. Tu peux aussi l’écrire ou le coller.</p>'}
  <label for="lt">Texte de la lettre</label><textarea id="lt" class="x-letter">${esc(txt)}</textarea>
  <p style="font-size:.82rem;color:var(--muted-foreground)">Quand tu enregistres, je refais le PDF à ton image au prochain passage.</p>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Enregistrer</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => { const v = $('#lt', m).value.trim(); if (await patch('offres/' + o.id, { lettreTexte: v, lettreModifiee: true, historique: withHist(o, 'Lettre retouchée') })) { toast('Lettre enregistrée'); closeModal(); } };
  });
}
function redoDoc(o, kind) {
  modal(`<h2>${{ cv: 'Refaire le CV', ats: 'Refaire le CV version ATS', lettre: 'Refaire la lettre' }[kind]}</h2><p class="b-page-description">Dis-moi ce que tu veux changer. ${kind === 'lettre' && S.sample ? 'Je réécris la lettre tout de suite.' : 'Je le refais au prochain passage.'}</p>
  <label>Le ton</label><div class="x-chips">${['Plus courte','Plus chaleureuse','Plus formelle','Plus concrète'].map(t => `<button class="x-chip" data-tone="${t}">${t}</button>`).join('')}</div>
  <label for="rq">Ta demande</label><textarea id="rq" placeholder="Mets davantage en avant mon expérience d’organisation administrative."></textarea>
  <div id="rd-out"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button><button class="b-button b-button-primary" data-ok>${kind === 'lettre' && S.sample ? 'Réécrire' : 'Demander'}</button></div>`, m => {
    const tones = new Set();
    m.addEventListener('click', e => { const b = e.target.closest('[data-tone]'); if (b) { b.classList.toggle('on'); tones.has(b.dataset.tone) ? tones.delete(b.dataset.tone) : tones.add(b.dataset.tone); } });
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const req = [...tones].join(', ') + ($('#rq', m).value ? ' — ' + $('#rq', m).value : '');
      if (!req.trim()) { $('#rd-out', m).innerHTML = '<p class="x-err">Choisis un ton ou écris ta demande.</p>'; return; }
      if (kind === 'lettre' && S.sample) {
        const out = $('#rd-out', m); out.innerHTML = '<p class="x-ok">Je réécris…</p>';
        try {
          const prompt = '';
          const r = await S.sample(prompt, { modelTier: 'default', cache: false, onText: ({ text }) => { out.innerHTML = `<textarea class="x-letter" id="newl">${esc(text)}</textarea>`; } });
          out.innerHTML = `<textarea class="x-letter" id="newl">${esc(r.text)}</textarea>`;
          const b = m.querySelector('[data-ok]'); b.textContent = 'Garder cette version';
          b.onclick = async () => { if (await patch('offres/' + o.id, { lettreTexte: $('#newl', m).value, lettreModifiee: true, historique: withHist(o, 'Lettre réécrite', req.slice(0, 80)) })) { toast('Nouvelle lettre enregistrée'); closeModal(); } };
        } catch (e) { out.innerHTML = `<p class="x-err">${e.code === 'rate_limited' ? 'Trop de demandes d’un coup. Réessaie dans une minute.' : 'Réécriture impossible pour le moment. Je la refais au prochain passage.'}</p>`; patch('offres/' + o.id, { demandes: [...(o.demandes || []), { kind, req, date: nowIso() }] }); }
        return;
      }
      if (await patch('offres/' + o.id, { demandes: [...(o.demandes || []), { kind, req, date: nowIso() }], historique: withHist(o, kind === 'cv' ? 'CV à refaire' : 'Lettre à refaire', req.slice(0, 80)) })) { toast('C’est noté, je m’en occupe au prochain passage'); closeModal(); }
    };
  });
}

/* --- Postuler --- */
function startApply(o) {
  const email = (o.mail && o.mail.to) || o.email;
  if (email) return applyByMail(o, email);
  const u = safeUrl(o.url);
  modal(`<h2>Postuler</h2><p class="b-page-description">${esc(o.poste)} · ${esc(o.employeur)}</p>
  <p>Cette offre se dépose sur le site de l’employeur. Ouvre l’annonce, joins ton CV et ta lettre, puis reviens confirmer.</p>
  <div class="x-docrow">${u ? `<a class="x-btn primary" href="${esc(u)}" target="_blank" rel="noopener">${ic('external-link')}Ouvrir l’annonce</a>` : '<span class="x-err">Lien de l’annonce introuvable.</span>'}
  ${['cv', 'ats', 'lettre'].filter(k => hasDoc(o, k) || safeUrl((o.docs || {})[k + 'Drive'])).map(k => `<button class="x-btn" data-dl="${k}">${ic('download')}${k === 'cv' ? 'Mon CV' : k === 'ats' ? 'CV ATS' : 'Ma lettre'}</button>`).join('')}${o.mail && o.mail.corps ? `<button class="x-btn" data-copy>${ic('file-text')}Copier le message</button>` : ''}</div>
  ${(o.formulaire || []).length ? `<p style="font-size:.85rem;color:var(--muted-foreground)">Les réponses prêtes pour le formulaire sont dans la fiche.</p>` : ''}
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Plus tard</button><button class="b-button b-button-primary" data-done>J’ai postulé</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => downloadDoc(o, b.dataset.dl));
    const cp = m.querySelector('[data-copy]'); cp && (cp.onclick = () => copyText(o.mail.corps));
    m.querySelector('[data-done]').onclick = async () => { await recordApplication(o, 'Site de l’entreprise', null); closeModal(); toast('Candidature enregistrée'); };
  });
}
function applyByMail(o, email) {
  const m0 = o.mail || {}, docs = o.docs || {};
  const objet = m0.objet || `Candidature – ${o.poste}`;
  const corps = m0.corps || `Madame, Monsieur,\n\nJe vous adresse ma candidature pour le poste de ${o.poste}. Vous trouverez ci-joint mon CV et ma lettre de motivation.\n\nJe reste disponible pour un échange à votre convenance.\n\nBien cordialement,
${SIGN()}`;
  const draft = safeUrl(m0.draftUrl);
  const mailto = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;
  modal(`<h2>Aperçu avant envoi</h2><p class="b-page-description">${esc(o.poste)} · ${esc(o.employeur)}</p>
  <label>À</label><p style="margin:0">${esc(email)}</p><label>Objet</label><p style="margin:0">${esc(objet)}</p>
  <label>Message</label><div class="x-prose" style="font-size:.92rem;background:#fff;border:1px solid var(--line);border-radius:9px;padding:10px">${esc(corps)}</div>
  <label>Pièces jointes</label><div class="x-attach">${draft ? '<span>CV.pdf</span><span>Lettre_de_motivation.pdf</span>' : '<span class="x-err">Le brouillon avec pièces jointes arrive au prochain passage. En attendant, le mail s’ouvre sans pièce jointe : ajoute ton CV et ta lettre depuis Drive.</span>'}</div>
  <div class="x-docrow" style="margin-top:14px">${draft ? `<a class="x-btn primary" href="${esc(draft)}" target="_blank" rel="noopener">${ic('arrow-up-right')}Ouvrir le brouillon dans Gmail</a>` : `<a class="x-btn primary" href="${esc(mailto)}">${ic('arrow-up-right')}Écrire le mail</a>`}${['cv', 'lettre'].filter(k => hasDoc(o, k)).map(k => `<button class="x-btn" data-dl="${k}">${ic('download')}${k === 'cv' ? 'CV' : 'Lettre'}</button>`).join('')}</div>
  <p style="font-size:.8rem;color:var(--muted-foreground)">Pense à joindre le CV et la lettre au mail avant d’envoyer.</p>
  <p style="font-size:.85rem;color:var(--muted-foreground)">Le mail part depuis Gmail quand tu appuies sur Envoyer. Reviens ensuite confirmer ici.</p>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Plus tard</button><button class="b-button b-button-primary" data-done>J’ai envoyé</button></div>`, m => {
    m.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => downloadDoc(o, b.dataset.dl));
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-done]').onclick = async () => { await recordApplication(o, 'Mail direct', { to: email, threadId: m0.threadId || '', objet }); closeModal(); toast('Candidature enregistrée'); };
  });
}
function mcpErr(err) {
  const c = err && err.code;
  if (c === 'needs_reauth') return 'Gmail doit être reconnecté (Réglages de Claude → Connecteurs). Rien n’est parti.';
  if (c === 'server_not_connected' || c === 'not_granted' || c === 'capability_disabled') return 'Gmail n’est pas relié à l’appli sur cet appareil. Ouvre l’appli depuis Claude. Rien n’est parti.';
  if (c === 'approval_required' || c === 'not_in_manifest' || c === 'consent_required') return 'L’envoi attend ton autorisation pour Gmail. Réessaie et choisis Autoriser.';
  if (c === 'size') return 'Les pièces jointes sont trop lourdes pour un envoi depuis l’appli. Utilise le brouillon Gmail.';
  if (c === 'server_unavailable' || c === 'upstream_error') return 'Gmail n’a pas répondu. Vérifie dans tes messages envoyés avant de réessayer.';
  return 'L’envoi n’a pas abouti. Rien n’est parti. Réessaie dans un instant.';
}
function b64(blob) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); }); }
async function letterPdf(o) {
  try {
    if (!window.jspdf) await new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
    doc.setFont('times', 'normal'); doc.setFontSize(22); doc.setTextColor(73, 67, 66); doc.text(String((S.cfg.profil || {}).nom || ''), 18, 22);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(120, 110, 105); doc.text(String((S.cfg.profil || {}).coordonnees || '').split('\n'), 192, 15, { align: 'right' });
    doc.setDrawColor(164, 113, 123); doc.line(18, 28, 192, 28);
    doc.setFontSize(10); doc.text(`Balma, le ${fmtDL(new Date())}`, 192, 40, { align: 'right' });
    doc.setFont('times', 'normal'); doc.setFontSize(12.5); doc.setTextColor(164, 113, 123); doc.text(`Objet : candidature au poste de ${o.poste}`, 18, 52, { maxWidth: 174 });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10.8); doc.setTextColor(73, 67, 66);
    doc.text(doc.splitTextToSize(o.lettreTexte, 174), 18, 64, { lineHeightFactor: 1.4 });
    return doc.output('blob');
  } catch (e) { return null; }
}
async function recordApplication(o, via, mailInfo) {
  const cid = 'CAN-' + o.id.slice(0, 40);
  const d = new Date();
  const ok = await save('candidatures/' + cid, { entreprise: o.employeur, poste: o.poste, dateEnvoi: iso(d), statut: 'en_attente', via, lieu: o.commune || '', contrat: o.contrat || '', salaire: o.salaire || '', url: o.url || '', contact: mailInfo ? mailInfo.to : '', offreId: o.id, famille: o.famille || '', gmailThreads: mailInfo && mailInfo.threadId ? [{ id: mailInfo.threadId, sujet: mailInfo.objet, date: nowIso() }] : [], historique: [{ date: nowIso(), ev: 'Candidature envoyée', note: via, par: 'Eli' }], aSynchroniser: true });
  if (!ok) return;
  await patch('offres/' + o.id, { statut: 'envoyee', candidature: cid, historique: withHist(o, 'Candidature envoyée', via) });
  await save('relances/REL-' + cid.slice(4), { candidature: cid, employeur: o.employeur, poste: o.poste, echeance: iso(addWorkDays(d, 7)), statut: 'a_venir', canal: mailInfo ? 'Gmail' : '', contact: mailInfo ? mailInfo.to : '', threadId: mailInfo ? mailInfo.threadId || '' : '', numero: 1 });
  logJ(`Candidature envoyée : ${o.poste} · ${o.employeur} (${via})`);
}

/* ============ CANDIDATURES ============ */
const CAND_FILTERS = [['toutes','Toutes'],['en_attente','En attente'],['en_cours','En étude'],['entretien','Entretien'],['refusee','Refus'],['sans30','Sans réponse +30 j'],['closes','Clôturées']];
function candMatch(c, f) {
  const s = candStatus(c);
  if (S.ui.q && !`${c.poste} ${c.entreprise} ${c.lieu}`.toLowerCase().includes(S.ui.q.toLowerCase())) return false;
  if (f === 'toutes') return !['abandonnee'].includes(s);
  if (f === 'sans30') return ['en_attente','envoyee','sans_reponse'].includes(s) && (daysFrom(c.dateEnvoi) ?? 0) > 30;
  if (f === 'closes') return isClosedCand(c);
  return s === f;
}
function vCandidatures() {
  const all = S.candidatures, f = S.ui.candFilter;
  const sent = all.length, answered = all.filter(c => !['en_attente','envoyee','sans_reponse'].includes(candStatus(c)) || (c.gmailThreads || []).length > 1).length;
  const rate = sent ? Math.round(answered / sent * 100) : 0;
  const list = all.filter(c => candMatch(c, f)).sort((a, b) => String(b.dateEnvoi || '').localeCompare(String(a.dateEnvoi || '')));
  const board = S.ui.candView === 'colonnes';
  return `${heading('Chaque démarche a sa place', 'Candidatures', 'Retrouve ton historique, les éléments vérifiés et tes notes pour chaque candidature.')}
  <div class="x-kpis"><div class="x-kpi"><b>${sent}</b><span>candidatures</span></div><div class="x-kpi"><b>${all.filter(c => ['en_attente','envoyee'].includes(candStatus(c))).length}</b><span>en attente</span></div><div class="x-kpi"><b>${all.filter(c => candStatus(c) === 'entretien').length}</b><span>entretiens</span></div><div class="x-kpi"><b>${rate} %</b><span>taux de réponse</span></div></div>
  <div class="b-toolbar"><label class="b-search">${ic('search')}<input id="q-cand" placeholder="Rechercher un poste, un employeur…" value="${esc(S.ui.q)}"></label>
    <button class="b-button b-button-secondary" data-act="addCand">${ic('pencil-line')}Ajouter</button>
    <div class="b-layout-switch"><button class="${board ? '' : 'selected'}" data-cview="cartes" aria-label="Vue en cartes">${ic('list')}</button><button class="${board ? 'selected' : ''}" data-cview="colonnes" aria-label="Vue en colonnes">${ic('layout-grid')}</button></div></div>
  ${board ? `<div class="x-board">${CAND_COLS.map(([k, l]) => { const items = all.filter(c => candStatus(c) === k || (k === 'en_attente' && candStatus(c) === 'envoyee') || (k === 'refusee' && ['sans_reponse'].includes(candStatus(c)) && false)); return `<div class="x-col" data-col="${k}"><h3>${l}<span>${items.length}</span></h3>${items.sort((a, b) => String(b.dateEnvoi || '').localeCompare(String(a.dateEnvoi || ''))).map(c => candCard(c, true)).join('')}</div>`; }).join('')}</div>`
  : `<div class="x-chips">${CAND_FILTERS.map(([k, l]) => `<button class="x-chip ${f === k ? 'on' : ''}" data-cfilter="${k}">${l}<b>${all.filter(c => candMatch(c, k)).length}</b></button>`).join('')}</div>
     <div class="b-results-line"><span>${plural(list.length, 'candidature')}</span></div><div class="x-cards">${list.map(c => candCard(c)).join('')}</div>`}`;
}
function candCard(c, drag) {
  const s = candStatus(c), w = daysFrom(c.dateEnvoi);
  const rel = S.relances.find(r => r.candidature === c.id && relGroup(r) !== 'faites');
  return `<button type="button" class="x-card" data-cand="${esc(c.id)}" ${drag ? 'draggable="true"' : ''}><span class="x-card-top"><span><strong>${esc(c.poste)}</strong><span class="x-sub" style="display:block">${esc(c.entreprise)}${c.lieu ? ' · ' + esc(c.lieu) : ''}</span></span><span class="b-company-avatar">${esc(initials(c.entreprise))}</span></span>
  <span class="x-tags">${c.via ? `<span class="x-tag">${esc(c.via)}</span>` : ''}${(c.gmailThreads || []).length ? `<span class="x-tag ready">${ic('messages-square')} ${c.gmailThreads.length} mail${c.gmailThreads.length > 1 ? 's' : ''}</span>` : ''}${rel ? `<span class="x-tag move">Relance ${esc(fmtD(rel.echeance).replace(/ \d{4}$/, ''))}</span>` : ''}</span>
  <span class="x-card-foot">${badge(s, CAND)}<span class="x-wait">${c.dateEnvoi ? `Envoyée le ${esc(fmtD(c.dateEnvoi).replace(/ \d{4}$/, ''))}${w !== null && w > 0 ? ` · il y a ${w} j` : ''}` : ''}</span></span></button>`;
}
function openCand(id) {
  const c = S.candidatures.find(x => x.id === id); if (!c) return;
  renderSheet(null, c);
}
async function showThread(tid, box, c) {
  if (!S.mcp) { box.innerHTML = '<p class="x-err">Gmail n’est pas relié sur cet appareil. Utilise « Ouvrir dans Gmail ».</p>'; return; }
  box.innerHTML = '<p class="x-ok">Chargement du fil…</p>';
  try {
    const r = await S.mcp.callTool('Gmail', 'get_thread', { threadId: tid, messageFormat: 'PLAIN_TEXT' });
    const p = r.payload || r, msgs = p.messages || [];
    box.innerHTML = msgs.map(mm => `<div class="x-qa"><strong>${esc(mm.sender || '')}</strong><p style="font-size:.8rem;color:var(--muted-foreground);margin:2px 0 8px">${esc(mm.date || '')}</p><div class="x-prose" style="font-size:.92rem">${esc(String(mm.plaintextBody || mm.snippet || '').slice(0, 3000))}</div></div>`).join('') +
      `<label for="rep">Répondre</label><textarea id="rep" rows="6" placeholder="Bonjour, merci pour votre retour…"></textarea><div class="x-sheet-foot"><button class="b-button b-button-primary" data-reply>Aperçu puis envoyer</button></div>`;
    box.querySelector('[data-reply]').onclick = async ev => {
      const txt = $('#rep', box).value.trim(); if (!txt) return;
      const bt = ev.currentTarget;
      if (!bt.dataset.confirm) { bt.dataset.confirm = '1'; bt.textContent = 'Confirmer l’envoi'; return; }
      bt.disabled = true;
      try { const last = msgs[msgs.length - 1] || {}; const to = (last.sender || '').match(/[^<\s]+@[^>\s]+/); await S.mcp.callTool('Gmail', 'send_message', { to: to ? [to[0]] : [], subject: 'Re: ' + (msgs[0] && msgs[0].subject || ''), body: txt, replyThreadId: tid }); toast('Réponse envoyée'); patch('candidatures/' + c.id, { historique: [...(c.historique || []), { date: nowIso(), ev: 'Réponse envoyée', par: 'Eli' }] }); }
      catch (e) { bt.disabled = false; toast('Envoi impossible. Rien n’est parti.'); }
    };
  } catch (e) { box.innerHTML = '<p class="x-err">Lecture du fil impossible pour le moment.</p>'; }
}
async function linkMail(c, box) {
  if (!S.mcp) { box.innerHTML = '<p class="x-err">Gmail n’est pas relié sur cet appareil.</p>'; return; }
  box.innerHTML = '<p class="x-ok">Recherche dans Gmail…</p>';
  try {
    const q = `"${String(c.entreprise).split(/[–—(]/)[0].trim()}" newer_than:120d`;
    const r = await S.mcp.callTool('Gmail', 'search_threads', { query: q, pageSize: 8, view: 'THREAD_VIEW_SUMMARY' });
    const th = ((r.payload || r).threads) || [];
    box.innerHTML = th.length ? th.map(t => { const mm = (t.messages || [])[0] || {}; return `<div class="x-reply"><strong>${esc(mm.subject || '(sans objet)')}</strong><span>${esc(mm.sender || '')} · ${esc(mm.date || '')}</span><div class="x-links"><button class="x-link" data-pick="${esc(t.id)}" data-subj="${esc(mm.subject || '')}" data-from="${esc(mm.sender || '')}">Relier à cette candidature</button></div></div>`; }).join('') : '<p class="x-empty-small">Aucun mail trouvé pour cet employeur.</p>';
    box.onclick = async e => { const b = e.target.closest('[data-pick]'); if (!b) return; const list = [...(c.gmailThreads || []), { id: b.dataset.pick, sujet: b.dataset.subj, de: b.dataset.from, date: nowIso() }]; if (await patch('candidatures/' + c.id, { gmailThreads: list })) { toast('Mail relié'); closeModal(); } };
  } catch (e) { box.innerHTML = '<p class="x-err">Recherche impossible pour le moment.</p>'; }
}

/* ============ RELANCES ============ */
function vRelances() {
  const g = { a_decider: [], a_venir: [], faites: [] };
  S.relances.forEach(r => g[relGroup(r)].push(r));
  g.a_decider.sort((a, b) => String(a.echeance || '').localeCompare(String(b.echeance || '')));
  g.a_venir.sort((a, b) => String(a.echeance).localeCompare(String(b.echeance)));
  g.faites.sort((a, b) => String(b.dateEnvoi || b.echeance || '').localeCompare(String(a.dateEnvoi || a.echeance || '')));
  const t = S.ui.relTab;
  return `${heading('Le bon moment pour revenir', 'Relances', 'Je prépare chaque relance. Tu décides si elle part.')}
  <div class="b-tabs b-opportunity-tabs" role="group">${[['a_decider','À décider'],['a_venir','À venir'],['faites','Faites']].map(([k, l]) => `<button class="${t === k ? 'active' : ''}" data-rtab="${k}">${l} (${g[k].length})</button>`).join('')}</div>
  <div class="x-cards" style="margin-top:14px">${g[t].map(relCard).join('') || `<p class="x-empty-small">Rien ici pour l’instant.</p>`}</div>`;
}
function relCard(r) {
  const c = S.candidatures.find(x => x.id === r.candidature) || {};
  const dt = daysTo(r.echeance), grp = relGroup(r);
  return `<div class="x-card" style="cursor:default"><span class="x-card-top"><span><strong>${esc(r.poste || c.poste || '')}</strong><span class="x-sub" style="display:block">${esc(r.employeur || c.entreprise || '')}</span></span></span>
  <span class="x-wait">${c.dateEnvoi ? `Candidature du ${esc(fmtD(c.dateEnvoi))}${c.via ? ' · ' + esc(c.via) : ''}` : ''}</span>
  <span class="x-tags">${r.echeance ? `<span class="x-tag ${grp === 'a_decider' ? 'move' : ''}">${grp === 'faites' ? 'Faite' : dt < 0 ? `Échéance passée de ${-dt} j` : dt === 0 ? 'Aujourd’hui' : 'Le ' + esc(fmtD(r.echeance))}</span>` : '<span class="x-tag">Date à fixer</span>'}${r.mail ? '<span class="x-tag ready">Mail préparé</span>' : ''}${r.numero > 1 ? `<span class="x-tag">Relance n° ${r.numero}</span>` : ''}</span>
  ${r.motif && grp !== 'faites' ? `<span class="x-wait">${esc(r.motif)}</span>` : ''}
  ${grp !== 'faites' ? `<div class="x-actions"><button class="x-btn primary" data-rsend="${esc(r.id)}">${ic('messages-square')}Voir et envoyer</button><button class="x-btn" data-rlater="${esc(r.id)}">Reporter</button><button class="x-btn" data-rno="${esc(r.id)}">Ne pas relancer</button>${c.id ? `<button class="x-btn" data-cand="${esc(c.id)}">Candidature</button>` : ''}</div>` : ''}</div>`;
}
function openRelance(id) {
  const r = S.relances.find(x => x.id === id); if (!r) return;
  const c = S.candidatures.find(x => x.id === r.candidature) || {};
  const m0 = r.mail || {};
  const to = m0.to || r.contact || (String(c.contact || '').match(/[^\s<]+@[^\s>]+/) || [''])[0];
  const def = `Bonjour,\n\nJe me permets de revenir vers vous au sujet de ma candidature au poste de ${r.poste || c.poste}, envoyée le ${fmtD(c.dateEnvoi)}. Ce poste m’intéresse toujours beaucoup et je reste disponible pour un échange.\n\nBien cordialement,
${SIGN()}`;
  modal(`<h2>Relance</h2><p class="b-page-description">${esc(r.poste || c.poste || '')} · ${esc(r.employeur || c.entreprise || '')}</p>
  <label>Le ton</label><div class="x-chips">${['Court','Chaleureux','Formel'].map(t => `<button class="x-chip ${r.ton === t ? 'on' : ''}" data-ton="${t}">${t}</button>`).join('')}</div>
  <label for="r-to">À</label><input id="r-to" type="email" value="${esc(to)}" autocapitalize="none">
  <label for="r-obj">Objet</label><input id="r-obj" value="${esc(m0.objet || `Suivi de ma candidature – ${r.poste || c.poste || ''}`)}">
  <label for="r-body">Message</label><textarea id="r-body" rows="9">${esc(m0.corps || def)}</textarea>
  <div id="r-msg"></div>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button><button class="b-button b-button-secondary" data-mark>Déjà relancée</button><button class="b-button b-button-primary" data-send>${ic('arrow-up-right')}Ouvrir dans Gmail</button></div>`, m => {
    m.addEventListener('click', async e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ton) {
        m.querySelectorAll('[data-ton]').forEach(x => x.classList.toggle('on', x === b));
        patch('relances/' + r.id, { ton: b.dataset.ton });
        $('#r-msg', m).innerHTML = '<p class="x-ok">C’est noté : je réécris ce mail sur ce ton au prochain passage.</p>';
        return;
      }
      if (b.hasAttribute('data-x')) return closeModal();
      if (b.hasAttribute('data-mark')) { if (await patch('relances/' + r.id, { statut: 'faite', dateEnvoi: iso(new Date()) })) { toast('Relance notée comme faite'); closeModal(); } return; }
      if (b.hasAttribute('data-send')) {
        const msg = $('#r-msg', m), to2 = $('#r-to', m).value.trim();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to2)) { msg.innerHTML = '<p class="x-err">Il me faut une adresse mail valide.</p>'; return; }
        const href = safeUrl(m0.draftUrl) || `mailto:${encodeURIComponent(to2)}?subject=${encodeURIComponent($('#r-obj', m).value)}&body=${encodeURIComponent($('#r-body', m).value)}`;
        window.open(href, '_blank', 'noopener');
        msg.innerHTML = '<p class="x-ok">Envoie le mail depuis Gmail, puis appuie sur « Déjà relancée ».</p>';
        patch('relances/' + r.id, { mail: { ...m0, to: to2, objet: $('#r-obj', m).value, corps: $('#r-body', m).value } });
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
  const list = [...S.entretiens].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  return `${heading('Préparer la rencontre', 'Entretiens', 'Les rendez-vous, les échanges à préparer et les informations utiles avant un entretien.')}
  ${list.length ? list.map(entCard).join('') : `<div class="b-empty"><span class="b-empty-icon">${ic('messages-square')}</span><h3>Aucun entretien pour le moment</h3><p>Dès qu’un recruteur te propose un rendez-vous, je prépare tout ici.</p></div>`}
  <div class="x-more"><button class="b-button b-button-secondary" data-act="addEnt">${ic('pencil-line')}Ajouter un entretien</button></div>`;
}
const DEFAULT_CHECK = ['Confirmer ma présence au recruteur', 'Relire l’offre et mes deux exemples', 'Préparer pièce d’identité, CV imprimé et carnet', 'Vérifier le trajet et l’heure de départ', 'Choisir ma tenue la veille'];
function entCard(e) {
  const t = daysTo(e.date), checks = e.checklist || DEFAULT_CHECK.map(x => ({ t: x, done: false }));
  const qs = e.questions || [
    'Pouvez-vous vous présenter en quelques mots ?', 'Pourquoi ce poste vous intéresse-t-il ?', 'Racontez une situation où un usager ou un client était mécontent.',
    'Comment organisez-vous votre journée quand tout arrive en même temps ?', 'Pourquoi quitter votre poste actuel ?', 'Quelles sont vos disponibilités ?'];
  return `<section class="b-panel x-panel" data-ent="${esc(e.id)}"><div class="b-section-heading"><div><p class="b-mini-label">${esc(e.modalite || 'Entretien')}</p><h2>${esc(e.employeur)}</h2><p class="b-page-description" style="margin:2px 0 0">${esc(e.poste || '')}</p></div>
  ${t !== null ? `<span class="x-countdown">${t > 0 ? `Dans <b>${t}</b> jour${t > 1 ? 's' : ''}` : t === 0 ? '<b>Aujourd’hui</b>' : 'Passé'}</span>` : ''}</div>
  <dl class="b-detail-fields" style="margin-top:6px">
    <div><dt>${ic('calendar-days')}Date</dt><dd>${esc(fmtD(e.date))}${fmtH(e.date) ? ' à ' + fmtH(e.date) : ''}${e.statut ? ' · ' + esc(e.statut) : ''}</dd></div>
    ${e.lieu ? `<div><dt>${ic('map-pin')}Lieu</dt><dd>${esc(e.lieu)}</dd></div>` : ''}
    ${e.trajet ? `<div><dt>${ic('route')}Accès</dt><dd>${esc(e.trajet)}</dd></div>` : ''}
    ${e.interlocuteur ? `<div><dt>${ic('messages-square')}Interlocuteurs</dt><dd>${esc(e.interlocuteur)}</dd></div>` : ''}
    ${e.deroule ? `<div><dt>${ic('clock3')}Déroulé</dt><dd>${esc(e.deroule)}</dd></div>` : ''}
    ${e.vigilance ? `<div><dt>${ic('eye')}À prévoir</dt><dd>${esc(e.vigilance)}</dd></div>` : ''}
  </dl>
  <h3 style="font-family:var(--serif);font-weight:400;margin:18px 0 4px">Avant le jour J</h3>
  ${checks.map((c, i) => `<label class="x-check"><input type="checkbox" data-echeck="${i}" ${c.done ? 'checked' : ''}><span>${esc(c.t)}</span></label>`).join('')}
  ${e.prepa ? `<details class="ip-chapter" style="margin-top:14px"><summary>Ma préparation${ic('chevron-down')}</summary><div class="ip-content x-prose">${esc(e.prepa)}</div></details>` : ''}
  <details class="ip-chapter" style="margin-top:8px"><summary>Mode révision${ic('chevron-down')}</summary><div class="ip-content">
    <p>Une question à la fois. Réponds comme à l’oral (tu peux dicter avec le micro du clavier), puis demande mon retour.</p>
    <div class="x-qa" data-rev data-i="0"><small>1 sur ${qs.length}</small><h4>${esc(qs[0])}</h4><textarea rows="4" placeholder="Ma réponse…"></textarea><div class="x-actions"><button class="x-btn primary" data-rfb>Mon retour</button><button class="x-btn" data-rnext>Question suivante</button></div><div class="x-fb"></div></div>
  </div></details>
  <label for="deb-${esc(e.id)}" style="display:block;margin-top:14px;font-size:.85rem;color:var(--muted-foreground)">Mon ressenti après l’entretien</label><textarea id="deb-${esc(e.id)}" class="x-letter" style="min-height:90px">${esc(e.ressenti || '')}</textarea>
  <div class="x-actions"><button class="x-btn" data-esave="${esc(e.id)}">Enregistrer</button><select class="x-btn" data-estat="${esc(e.id)}">${['Proposé','Confirmé','Reporté','Passé','Annulé'].map(s => `<option ${e.statut === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
  <script type="application/json" data-qs>${JSON.stringify(qs).replace(/</g, '\\u003c')}</script></section>`;
}

/* ============ DOCUMENTS ============ */
function vDocuments() {
  const cfg = S.cfg.documents || {}, fam = cfg.cvReference || [];
  const parOffre = S.offres.filter(o => hasDocs(o)).sort((a, b) => String(b.ajouteeLe).localeCompare(String(a.ajouteeLe)));
  const tab = S.ui.docTab || 'familles';
  return `${heading('Tes mots, tes expériences', 'Documents', 'Tes CV, lettres et documents de référence, réunis par famille professionnelle.')}
  <div class="b-tabs b-opportunity-tabs" role="group"><button class="${tab === 'familles' ? 'active' : ''}" data-dtab="familles">Par famille de métier</button><button class="${tab === 'offres' ? 'active' : ''}" data-dtab="offres">Par candidature (${parOffre.length})</button></div>
  ${tab === 'familles' ? `<div class="x-docs" style="margin-top:14px">${fam.map(f => `<div class="x-doc"><h3>${esc(f.famille)}</h3><p>CV Visuel, CV ATS${f.lettre ? ' et lettre de base' : ''}</p><div class="x-docrow">
      ${docBtn(f.visuelUrl, f.visuel, 'CV Visuel', 'CV.pdf')}${docBtn(f.atsUrl, f.ats, 'CV ATS', 'CV_ATS.pdf')}${f.lettre ? docBtn(f.lettreUrl, f.lettre, 'Lettre', 'Lettre.pdf') : ''}</div></div>`).join('')}</div>
    ${(cfg.dossiers || []).length ? `<div class="b-panel x-panel"><div class="b-section-heading"><h2>Dans ton Drive</h2></div>${cfg.dossiers.map(d => safeUrl(d.url) ? `<a class="b-source-link" href="${esc(d.url)}" target="_blank" rel="noopener" style="display:flex;margin:8px 0">${ic('folder-open')}${esc(d.nom)}</a>` : '').join('')}</div>` : ''}`
  : `<div class="x-docs" style="margin-top:14px">${parOffre.map(o => { const d = o.docs || {}; return `<div class="x-doc"><h3>${esc(o.employeur)}</h3><p>${esc(o.poste)}</p><div class="x-docrow">${dlBtn(d.cvId, d.cvUrl, d.cvDrive, 'CV')}${dlBtn(d.atsId, '', '', 'CV ATS')}${dlBtn(d.lettreId, d.lettreUrl, d.lettreDrive, 'Lettre')}${safeUrl(d.dossierDrive) ? `<a class="x-btn" href="${esc(d.dossierDrive)}" target="_blank" rel="noopener">${ic('folder-open')}Dossier</a>` : ''}<button class="x-btn" data-offer="${esc(o.id)}">Fiche</button></div></div>`; }).join('') || '<p class="x-empty-small">Les CV et lettres adaptés apparaîtront ici.</p>'}</div>`}
  <div class="b-context-note b-spaced">${ic('file-text')}<span>Ces modèles servent de base. Le CV et la lettre de chaque candidature sont adaptés au poste avant l’envoi.</span></div>`;
}
function dlBtn(id, url, drive, label) {
  if (id && /^[A-Za-z0-9_-]{10,}$/.test(id)) return `<a class="x-btn" href="https://drive.google.com/uc?export=download&id=${esc(id)}" target="_blank" rel="noopener">${ic('download')}${esc(label)}</a>`;
  return docBtn(url, drive, label);
}
function docBtn(url, drive, label, name) {
  const u = safeUrl(url), dv = safeUrl(drive);
  if (u) return `<a class="x-btn" href="${esc(u)}" target="_blank" rel="noopener" data-dlname="${esc(name || label + '.pdf')}">${ic('download')}${esc(label)}</a>`;
  if (dv) return `<a class="x-btn" href="${esc(dv)}" target="_blank" rel="noopener">${ic('external-link')}${esc(label)}</a>`;
  return '';
}

/* ============ EMPLOYEURS ============ */
function vEmployeurs() {
  const f = S.ui.empFilter || 'tous';
  const list = S.employeurs.filter(e => (f === 'tous' ? !e.eviter : f === 'surveilles' ? e.surveille : e.eviter) && (!S.ui.q || `${e.nom} ${e.commune} ${e.secteur}`.toLowerCase().includes(S.ui.q.toLowerCase())))
    .sort((a, b) => String(a.nom).localeCompare(String(b.nom), 'fr'));
  return `${heading('Ceux qui recrutent près de toi', 'Employeurs', 'Le répertoire de tes employeurs : ce que tu as envoyé, ce qu’ils publient, ce que tu en penses.')}
  <div class="b-toolbar"><label class="b-search">${ic('search')}<input id="q-emp" placeholder="Rechercher un employeur, une commune…" value="${esc(S.ui.q)}"></label><button class="b-button b-button-secondary" data-act="addEmp">${ic('pencil-line')}Ajouter</button></div>
  <div class="x-chips">${[['tous','Tous'],['surveilles','À surveiller'],['eviter','À éviter']].map(([k, l]) => `<button class="x-chip ${f === k ? 'on' : ''}" data-efilter="${k}">${l}</button>`).join('')}</div>
  <div class="b-results-line"><span>${plural(list.length, 'employeur')}</span></div><div class="x-cards">${list.map(empCard).join('')}</div>`;
}
function empCard(e) {
  const n = candsForEmployer(e.nom).length, offers = S.offres.filter(o => isActiveOffer(o) && String(o.employeur || '').toLowerCase().includes(String(e.nom || '').toLowerCase().slice(0, 12))).length;
  return `<button type="button" class="x-card" data-emp="${esc(e.id)}"><span class="x-card-top"><span><strong>${esc(e.nom)}</strong><span class="x-sub" style="display:block">${esc([e.secteur, e.commune].filter(Boolean).join(' · '))}</span></span><span class="b-company-avatar">${esc(initials(e.nom))}</span></span>
  <span class="x-tags">${n ? `<span class="x-tag">${plural(n, 'candidature')}</span>` : ''}${offers ? `<span class="x-tag ready">${plural(offers, 'offre en cours', 'offres en cours')}</span>` : ''}${e.surveille ? '<span class="x-tag src-claude">Surveillé</span>' : ''}${e.eviter ? '<span class="x-tag move">À éviter</span>' : ''}</span></button>`;
}
function openEmployer(id) {
  const e = S.employeurs.find(x => x.id === id); if (!e) return;
  const cands = candsForEmployer(e.nom), offers = S.offres.filter(o => String(o.employeur || '').toLowerCase().includes(String(e.nom || '').toLowerCase().slice(0, 12)));
  modal(`<h2>${esc(e.nom)}</h2><p class="b-page-description">${esc([e.secteur, e.commune].filter(Boolean).join(' · '))}</p>
  <dl class="b-detail-fields">${[['Activité', e.activite], ['Taille', e.taille], ['Avis', e.avis], ['Site', e.site], ['Contact vérifié', e.contact], ['Trajet', e.trajet]].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd>${k === 'Site' && safeUrl(v) ? `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v)}</a>` : esc(v)}</dd></div>`).join('') || '<p class="x-empty-small">Je complète cette fiche au prochain passage.</p>'}</dl>
  <h3 style="font-family:var(--serif);font-weight:400;margin:18px 0 6px">Mes candidatures</h3>${cands.map(c => `<button class="x-link" style="display:block;margin:6px 0" data-cand2="${esc(c.id)}">${esc(c.poste)} · ${esc(fmtD(c.dateEnvoi))} · ${esc(CAND[candStatus(c)][0])}</button>`).join('') || '<p class="x-empty-small">Aucune.</p>'}
  <h3 style="font-family:var(--serif);font-weight:400;margin:18px 0 6px">Offres repérées</h3>${offers.map(o => `<button class="x-link" style="display:block;margin:6px 0" data-offer3="${esc(o.id)}">${esc(o.poste)} · ${esc(STAGES[offerStatus(o)][0])}</button>`).join('') || '<p class="x-empty-small">Aucune.</p>'}
  <label for="e-notes">Mes notes</label><textarea id="e-notes" rows="3">${esc(e.notes || '')}</textarea>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-tog="surveille">${e.surveille ? 'Ne plus surveiller' : 'Surveiller'}</button><button class="b-button b-button-secondary" data-tog="eviter">${e.eviter ? 'Ne plus éviter' : 'À éviter'}</button><button class="b-button b-button-primary" data-save>Enregistrer</button></div>`, m => {
    m.addEventListener('click', async ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.tog) { if (await patch('employeurs/' + e.id, { [b.dataset.tog]: !e[b.dataset.tog] })) { toast('Enregistré'); closeModal(); } }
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
  const stats = label => { const l = label.toLowerCase().slice(0, 14); return [S.offres.filter(o => String(o.poste || '').toLowerCase().includes(l)).length, S.candidatures.filter(c => String(c.poste || '').toLowerCase().includes(l)).length]; };
  return `${heading('Ce que je cherche pour toi', 'Métiers', 'Active les métiers que je recherche, classe les familles et ouvre la fiche de chaque métier.')}
  ${sugg.length ? `<section class="b-panel x-panel" style="margin-top:0"><div class="b-section-heading"><h2>Mes suggestions</h2></div>${sugg.map((s, i) => `<div class="x-reply"><strong>${esc(s.label)}</strong><span>${esc(s.famille || '')}${s.pourquoi ? ' · ' + esc(s.pourquoi) : ''}</span><div class="x-links"><button class="x-link" data-sugg="${i}" data-ok="1">L’ajouter</button><button class="x-link" data-sugg="${i}" data-ok="0">Non merci</button></div></div>`).join('')}</section>` : ''}
  <div class="b-toolbar" style="margin-top:14px"><button class="b-button b-button-secondary" data-act="addJob">${ic('pencil-line')}Ajouter un métier</button></div>
  ${fams.map((f, fi) => { const on = (f.metiers || []).filter(m => m.actif !== false).length; return `<details class="x-fam"><summary><strong>${esc(f.nom)}</strong><span class="x-prio">Priorité ${f.priorite || 2}</span><small style="color:var(--muted-foreground)">${on}/${(f.metiers || []).length}</small>${ic('chevron-down')}</summary>
    <div class="x-jobs"><div class="x-job" style="background:#fbf6f3"><span></span><span>Priorité de la famille</span><select class="x-btn" data-fprio="${fi}">${[1, 2, 3].map(p => `<option ${Number(f.priorite || 2) === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
    ${(f.metiers || []).map((m, mi) => { const [no, nc] = stats(m.label); return `<div class="x-job"><label class="x-switch"><input type="checkbox" data-job="${fi}.${mi}" ${m.actif !== false ? 'checked' : ''} aria-label="Rechercher ${esc(m.label)}"><i></i></label><span>${esc(m.label)}${m.ajoute ? ' <span class="x-tag new">ajouté</span>' : ''}<small style="display:block">${no ? plural(no, 'offre') : 'Aucune offre'}${nc ? ' · ' + plural(nc, 'candidature') : ''}</small></span><button class="x-link" data-jobfiche="${fi}.${mi}">Fiche</button></div>`; }).join('')}</div></details>`; }).join('')}`;
}
async function saveMetiers(m) { if (await save('config/metiers', m)) toast('Métiers enregistrés'); }
function openJobFiche(fi, mi) {
  const M = S.cfg.metiers, m = M.familles[fi].metiers[mi], f = m.fiche || {};
  modal(`<h2>${esc(m.label)}</h2><p class="b-page-description">${esc(M.familles[fi].nom)}</p>
  ${f.missions || f.salaire || f.lien ? `<dl class="b-detail-fields">${[['Missions', f.missions], ['Salaire du coin', f.salaire], ['Ce qui colle à ton parcours', f.lien], ['À développer', f.ecarts], ['Employeurs qui recrutent', f.employeurs]].filter(x => x[1]).map(([k, v]) => `<div><dt>${k}</dt><dd class="x-prose">${esc(v)}</dd></div>`).join('')}</dl>` : '<p class="x-empty-small">Je rédige cette fiche au prochain passage.</p>'}
  <label for="jf-n">Mes notes sur ce métier</label><textarea id="jf-n" rows="4">${esc(f.notesEli || '')}</textarea>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button><button class="b-button b-button-primary" data-ok>Enregistrer</button></div>`, md => {
    md.querySelector('[data-x]').onclick = closeModal;
    md.querySelector('[data-ok]').onclick = async () => { const c = structuredClone(M); c.familles[fi].metiers[mi].fiche = { ...f, notesEli: $('#jf-n', md).value }; await saveMetiers(c); closeModal(); };
  });
}

/* ============ BILANS ============ */
function vBilans() {
  const b = [...S.bilans].sort((x, y) => String(y.semaine || y.id).localeCompare(String(x.semaine || y.id)));
  const j = [...S.journal].sort((x, y) => String(y.date).localeCompare(String(x.date))).slice(0, 80);
  const cur = b[0];
  return `${heading('Garder le fil', 'Bilans', 'Le bilan du vendredi, puis le détail de chaque passage.')}
  ${cur ? `<section class="b-panel x-panel" style="margin-top:0"><div class="b-section-heading"><div><p class="b-mini-label">${esc(cur.titre || 'Bilan de la semaine')}</p><h2>${esc(cur.periode || '')}</h2></div></div>
    ${cur.chiffres ? `<div class="x-kpis">${Object.entries(cur.chiffres).map(([k, v]) => `<div class="x-kpi"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('')}</div>` : ''}<div class="x-prose">${esc(cur.texte || '')}</div></section>` : `<div class="b-empty"><span class="b-empty-icon">${ic('activity')}</span><h3>Premier bilan vendredi</h3><p>Chaque vendredi à 18 h, je fais le point sur ta semaine.</p></div>`}
  ${b.length > 1 ? `<details class="x-fam"><summary><strong>Bilans précédents</strong>${ic('chevron-down')}</summary><div style="padding:0 16px 14px">${b.slice(1).map(x => `<h3 style="font-family:var(--serif);font-weight:400">${esc(x.periode || x.id)}</h3><div class="x-prose" style="font-size:.92rem">${esc(x.texte || '')}</div>`).join('')}</div></details>` : ''}
  <section class="b-panel x-panel"><div class="b-section-heading"><h2>Journal des passages</h2></div><ul class="x-log">${j.map(e => `<li><time>${esc(fmtD(e.date).replace(/ \d{4}$/, ''))}${fmtH(String(e.date).replace('T', ' ')) ? '<br>' + fmtH(String(e.date).replace('T', ' ')) : ''}</time><span><strong style="font-weight:700">${esc(e.par || '')}</strong> · ${esc(e.texte || '')}</span></li>`).join('') || '<li><span>Rien pour l’instant.</span></li>'}</ul></section>`;
}

/* ============ RÉGLAGE ============ */
function vReglage() {
  const r = S.cfg.reglages || {}, sub = S.ui.reglage;
  if (sub === 'criteres') { const c = (S.cfg.profil || {}).criteres || []; return `<button class="b-text-button x-back" data-rsub="">${ic('chevron-right')}Réglage</button><h1 class="b-page-heading" style="display:block"><span style="font-family:var(--serif);font-weight:400">Critères de recherche</span></h1><div class="x-set">${c.map(x => `<div class="x-setrow"><span><strong style="font-weight:700">${esc(x.nom)}</strong><small>${esc(x.detail || '')}</small></span><span style="text-align:right">${esc(x.valeur)}</span></div>`).join('')}</div><p class="b-page-description">Pour changer un critère, dis-le moi dans la conversation : je mets à jour la règle et la recherche.</p>`; }
  if (sub === 'horaires') return `<button class="b-text-button x-back" data-rsub="">${ic('chevron-right')}Réglage</button><h1 style="font-family:var(--serif);font-weight:400">Horaires des recherches</h1><div class="x-set">${[['8 h, 12 h, 17 h', 'ChatGPT', 'Plateformes et agences, dépôt dans le classeur'], ['9 h, 13 h, 18 h', 'Claude', 'Récupération, recherche chez les employeurs, tri, CV et lettres, Gmail, mise à jour'], ['Vendredi 18 h', 'Claude', 'Bilan de la semaine']].map(([h, w, d]) => `<div class="x-setrow"><span><strong style="font-weight:700">${h}</strong><small>${d}</small></span><span>${w}</span></div>`).join('')}</div><p class="b-page-description">Du lundi au vendredi, hors jours fériés.</p>`;
  if (sub === 'archives') { const a = S.candidatures.filter(isClosedCand); return `<button class="b-text-button x-back" data-rsub="">${ic('chevron-right')}Réglage</button><h1 style="font-family:var(--serif);font-weight:400">Archives des candidatures</h1><div class="x-cards">${a.map(c => candCard(c)).join('') || '<p class="x-empty-small">Aucune archive.</p>'}</div>`; }
  const n = r.notifs || {};
  return `<div class="settings-home"><h1 class="sr-only">Réglage</h1>
  <section class="settings-group"><h2>Ma recherche</h2><div class="settings-rows">
    <button data-go="metiers"><span class="settings-icon tone-metiers">${ic('briefcase-business')}</span><span>Métiers recherchés</span>${ic('chevron-right')}</button>
    <button data-rsub="criteres"><span class="settings-icon tone-criteres">${ic('sliders-horizontal')}</span><span>Critères de recherche</span>${ic('chevron-right')}</button>
    <button data-go="employeurs"><span class="settings-icon tone-catalogues">${ic('book-open')}</span><span>Employeurs suivis et à éviter</span>${ic('chevron-right')}</button></div></section>
  <section class="settings-group"><h2>Mon rythme</h2><div class="x-set">
    <div class="x-setrow"><span><strong style="font-weight:700">Mettre la recherche en pause</strong><small>Plus de passages ni de notifications jusqu’à la reprise.</small></span><label class="x-switch"><input type="checkbox" data-set="pause" ${r.pause ? 'checked' : ''} aria-label="Pause"><i></i></label></div>
    <div class="x-setrow"><span><strong style="font-weight:700">Objectif de la semaine</strong><small>Candidatures envoyées</small></span><input type="number" min="1" max="50" inputmode="numeric" data-setn="objectifSemaine" value="${esc(r.objectifSemaine || 10)}"></div>
    <div class="x-setrow"><span><strong style="font-weight:700">Offres proposées par jour</strong><small>Au maximum, les meilleures d’abord</small></span><input type="number" min="1" max="60" inputmode="numeric" data-setn="maxOffresJour" value="${esc(r.maxOffresJour || 15)}"></div></div></section>
  <section class="settings-group"><h2>Mes notifications</h2><div class="x-set">
    ${[['offres','Nouvelles offres compatibles'],['reponses','Réponses des recruteurs'],['relances','Relances à décider'],['entretiens','Entretiens et rappels']].map(([k, l]) => `<div class="x-setrow"><span>${l}</span><label class="x-switch"><input type="checkbox" data-notif="${k}" ${n[k] !== false ? 'checked' : ''} aria-label="${l}"><i></i></label></div>`).join('')}</div></section>
  <section class="settings-group"><h2>Mon suivi</h2><div class="settings-rows">
    <button data-rsub="horaires"><span class="settings-icon tone-horaires">${ic('clock3')}</span><span>Horaires des recherches<small>Les passages prévus</small></span>${ic('chevron-right')}</button>
    <button data-rsub="archives"><span class="settings-icon tone-archives">${ic('archive')}</span><span>Archives des candidatures<small>Refus, retraits et dossiers clôturés</small></span>${ic('chevron-right')}</button>
    <a href="https://docs.google.com/spreadsheets/d/1Gl9NF5ZxL-DY7cKzdkPEfa5dSV463BOUNROniFU0qIc/edit" target="_blank" rel="noopener noreferrer"><span class="settings-icon tone-source">${ic('file-spreadsheet')}</span><span>Tableau de suivi<small>Ouvrir dans Google Sheets</small></span>${ic('arrow-up-right')}</a>
    <button data-act="logout"><span class="settings-icon tone-archives">${ic('x')}</span><span>Me déconnecter</span>${ic('chevron-right')}</button></div></section></div>`;
}

/* ============ AIDE ============ */
function vAide() {
  const qa = [['Où retrouver les offres repérées pour moi ?', 'Dans Opportunités. Les nouvelles arrivent après mes passages de 9 h, 13 h et 18 h, en semaine. ChatGPT cherche avant moi sur les plateformes et chez les agences ; je récupère ses offres, je cherche chez les employeurs, je vérifie et je trie.'],
    ['Que fait le bouton Postuler ?', 'Si l’offre donne une adresse mail : je prépare le mail avec ton CV et ta lettre dans tes brouillons Gmail. Tu vois l’aperçu, tu ouvres le brouillon et tu appuies sur Envoyer dans Gmail. Sinon, l’annonce s’ouvre pour que tu postules sur le site. Dans les deux cas, tu reviens confirmer avec « J’ai envoyé » ou « J’ai postulé ».'],
    ['Comment changer le statut d’une candidature ?', 'Ouvre la candidature, choisis le nouveau statut, ajoute une date et un commentaire. L’historique garde tout. Sur ordi et tablette, tu peux aussi glisser la carte d’une colonne à l’autre.'],
    ['Qui envoie les relances ?', 'Je les prépare et je te les propose le jour venu. Tu choisis : envoyer, reporter ou ne pas relancer.'],
    ['Comment refaire une lettre ?', 'Dans la fiche de l’offre : Retoucher pour corriger toi-même, Refaire pour me demander une nouvelle version (plus courte, plus chaleureuse…). Je la refais à mon passage suivant.'],
    ['Mes données sont-elles privées ?', 'Oui. Le site est public, mais tes données ne s’affichent qu’une fois connectée avec ton compte. Personne d’autre ne peut les lire.']];
  return `${heading('Un mode d’emploi court', 'Comment ça marche ?', '')}<div class="x-set">${qa.map(([q, a]) => `<details class="x-setrow" style="display:block"><summary style="cursor:pointer;font-weight:700">${q}</summary><p class="x-prose" style="margin:8px 0 0">${a}</p></details>`).join('')}</div>`;
}


/* ============ Reprise des données (une seule fois) ============ */

function importCard() {
  return `<section class="b-panel x-panel" style="margin-top:0;margin-bottom:22px"><div class="b-section-heading"><div><p class="b-mini-label">Première ouverture</p><h2>Reprendre ton suivi</h2></div></div>
  <p class="b-page-description">Je récupère tes 70 candidatures, tes 18 offres avec leurs CV et lettres, tes relances, ton entretien CAF, tes employeurs et tes 240 métiers. Ça prend environ une minute.</p>
  <div class="x-actions" style="margin-bottom:20px"><label class="b-button b-button-primary" style="cursor:pointer">Choisir le fichier de reprise<input type="file" id="imp-file" accept=".json,application/json" hidden></label><span id="imp-prog" class="x-wait"></span></div></section>`;
}
async function runImport(file) {
  const prog = $('#imp-prog');
  try {
    const data = JSON.parse(await file.text());
    await STORE.importRows(data, (n, t) => { if (prog) prog.textContent = `${n} / ${t}`; });
    toast('Ton suivi est repris'); logJ('Reprise des données du classeur', 'reprise');
  } catch (e) { if (prog) prog.textContent = 'La reprise n’a pas marché. Vérifie que c’est bien le fichier reprise-emploi.json, puis réessaie.'; }
}

const VIEWS = { accueil: vAccueil, opportunites: vOpportunites, candidatures: vCandidatures, relances: vRelances, entretiens: vEntretiens, documents: vDocuments, employeurs: vEmployeurs, metiers: vMetiers, bilans: vBilans, reglage: vReglage, aide: vAide };

/* ============ Formulaires d'ajout ============ */
function addOffer() {
  modal(`<h2>Ajouter une offre</h2><p class="b-page-description">Je la vérifie et je prépare CV et lettre au prochain passage.</p>
  <label for="n-p">Poste</label><input id="n-p"><label for="n-e">Employeur</label><input id="n-e"><label for="n-c">Commune</label><input id="n-c">
  <label for="n-u">Lien de l’annonce</label><input id="n-u" type="url" inputmode="url" placeholder="https://"><label for="n-m">Adresse mail du recruteur (si elle existe)</label><input id="n-m" type="email" autocapitalize="none">
  <div id="n-err"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Ajouter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const p = $('#n-p', m).value.trim(), e = $('#n-e', m).value.trim();
      if (!p || !e) { $('#n-err', m).innerHTML = '<p class="x-err">Indique au moins le poste et l’employeur.</p>'; return; }
      const id = uid('OPP-ELI');
      if (await save('offres/' + id, { poste: p, employeur: e, commune: $('#n-c', m).value.trim(), url: $('#n-u', m).value.trim(), email: $('#n-m', m).value.trim(), statut: 'a_consulter', trouvePar: 'Eli', ajouteeLe: iso(new Date()), aVerifier: true, historique: [{ date: nowIso(), ev: 'Offre ajoutée par toi' }] })) { toast('Offre ajoutée'); closeModal(); }
    };
  });
}
function addCand() {
  modal(`<h2>Ajouter une candidature</h2><label for="k-p">Poste</label><input id="k-p"><label for="k-e">Employeur</label><input id="k-e"><label for="k-l">Commune</label><input id="k-l">
  <label for="k-d">Envoyée le</label><input id="k-d" type="date" value="${iso(new Date())}"><label for="k-v">Par</label><select id="k-v">${['Mail direct','Site de l’entreprise','Indeed','HelloWork','France Travail','LinkedIn','Agence d’intérim','Autre'].map(v => `<option>${v}</option>`).join('')}</select>
  <div id="k-err"></div><div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Ajouter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => {
      const p = $('#k-p', m).value.trim(), e = $('#k-e', m).value.trim();
      if (!p || !e) { $('#k-err', m).innerHTML = '<p class="x-err">Indique le poste et l’employeur.</p>'; return; }
      if (await save('candidatures/' + uid('CAN-ELI'), { poste: p, entreprise: e, lieu: $('#k-l', m).value.trim(), dateEnvoi: $('#k-d', m).value, via: $('#k-v', m).value, statut: 'en_attente', historique: [{ date: nowIso(), ev: 'Candidature ajoutée par toi' }], aSynchroniser: true })) { toast('Candidature ajoutée'); closeModal(); }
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
      if (await save('entretiens/' + uid('ENT-ELI'), { employeur: e, poste: $('#t-p', m).value.trim(), date: d.replace('T', ' '), lieu: $('#t-l', m).value.trim(), statut: 'Confirmé', aPreparer: true })) { toast('Entretien ajouté. Je prépare la fiche.'); closeModal(); }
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
      if (await save('employeurs/' + uid('EMP-ELI'), { nom: n, commune: $('#m-c', m).value.trim(), site: $('#m-s', m).value.trim(), surveille: $('#m-w', m).checked, aCompleter: true })) { toast('Employeur ajouté'); closeModal(); }
    };
  });
}
function addJob() {
  const fams = (S.cfg.metiers || {}).familles || [];
  modal(`<h2>Ajouter un métier</h2><label for="j-l">Intitulé</label><input id="j-l" placeholder="Assistante de gestion locative"><label for="j-f">Famille</label><select id="j-f">${fams.map((f, i) => `<option value="${i}">${esc(f.nom)}</option>`).join('')}</select>
  <div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Annuler</button><button class="b-button b-button-primary" data-ok>Ajouter</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.querySelector('[data-ok]').onclick = async () => { const l = $('#j-l', m).value.trim(); if (!l) return; const c = structuredClone(S.cfg.metiers); c.familles[+$('#j-f', m).value].metiers.push({ label: l, actif: true, ajoute: true }); await saveMetiers(c); closeModal(); };
  });
}
function allReplies() {
  const reps = [...S.reponses].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  modal(`<h2>Réponses à mes candidatures</h2>${reps.map(replyRow).join('')}<div class="x-sheet-foot"><button class="b-button b-button-secondary" data-x>Fermer</button></div>`, m => {
    m.querySelector('[data-x]').onclick = closeModal;
    m.addEventListener('click', e => { const b = e.target.closest('[data-seen],[data-cand]'); if (!b) return; if (b.dataset.seen) { patch('reponses/' + b.dataset.seen, { vu: true }); b.closest('.x-reply').remove(); } else { closeModal(); openCand(b.dataset.cand); } });
  });
}

/* ============ Événements ============ */
document.addEventListener('click', async e => {
  if (e.target.closest('#x-modal')) return;
  const t = e.target.closest('[data-go],[data-act],[data-oapply],[data-oview],[data-offer],[data-cand],[data-emp],[data-seen],[data-otab],[data-ofilter],[data-cfilter],[data-cview],[data-rtab],[data-rsend],[data-rlater],[data-rno],[data-dtab],[data-efilter],[data-rsub],[data-jobfiche],[data-sugg],[data-esave],[data-rfb],[data-rnext]');
  if (!t) return;
  const d = t.dataset;
  if (d.go !== undefined) { S.ui.menu = false; S.ui.q = ''; if (d.go === 'reglage') S.ui.reglage = null; return go(d.go); }
  if (d.act === 'menu') { S.ui.menu = !S.ui.menu; return render(); }
  if (d.act === 'refresh') { toast('Affichage à jour'); return render(); }
  if (d.act === 'addOffer') return addOffer();
  if (d.act === 'addCand') return addCand();
  if (d.act === 'addEnt') return addEnt();
  if (d.act === 'addEmp') return addEmp();
  if (d.act === 'addJob') return addJob();
  if (d.act === 'allReplies') return allReplies();
  if (d.act === 'logout') return STORE.signOut();
  if (d.oapply) { const o = S.offres.find(x => x.id === d.oapply); if (o) startApply(o); return; }
  if (d.oview) { S.ui.offerView = d.oview; try { localStorage.setItem('offerView', d.oview); } catch (er) {} return render(); }
  if (d.offer) return openOffer(d.offer);
  if (d.cand) return openCand(d.cand);
  if (d.emp) return openEmployer(d.emp);
  if (d.seen) { patch('reponses/' + d.seen, { vu: true }); return; }
  if (d.otab) { S.ui.offerTab = d.otab; S.ui.offerFilter = d.otab === 'spontanees' ? 'toutes' : 'nouvelles'; return render(); }
  if (d.ofilter) { S.ui.offerFilter = d.ofilter; return render(); }
  if (d.cfilter) { S.ui.candFilter = d.cfilter; return render(); }
  if (d.cview) { S.ui.candView = d.cview; try { localStorage.setItem('candView', d.cview); } catch (er) {} return render(); }
  if (d.rtab) { S.ui.relTab = d.rtab; return render(); }
  if (d.rsend) return openRelance(d.rsend);
  if (d.rlater) return laterRelance(d.rlater);
  if (d.rno) { if (await patch('relances/' + d.rno, { statut: 'annulee' })) toast('Pas de relance pour celle-ci'); return; }
  if (d.dtab) { S.ui.docTab = d.dtab; return render(); }
  if (d.efilter) { S.ui.empFilter = d.efilter; return render(); }
  if (d.rsub !== undefined) { S.ui.reglage = d.rsub || null; return render(); }
  if (d.jobfiche) { const [a, b] = d.jobfiche.split('.').map(Number); return openJobFiche(a, b); }
  if (d.sugg !== undefined) { const c = structuredClone(S.cfg.metiers); const all = c.suggestions || []; const open = all.filter(s => !s.decision); const s = open[+d.sugg]; s.decision = d.ok === '1' ? 'oui' : 'non'; if (d.ok === '1') { const f = c.familles.find(x => x.nom === s.famille) || c.familles[0]; f.metiers.push({ label: s.label, actif: true, ajoute: true }); } return saveMetiers(c); }
  if (d.esave) { const ta = document.getElementById('deb-' + d.esave); if (await patch('entretiens/' + d.esave, { ressenti: ta.value })) toast('Enregistré'); return; }
  if (d.rfb !== undefined || d.rnext !== undefined) {
    const box = t.closest('[data-rev]'), sec = t.closest('[data-ent]'), qs = JSON.parse(sec.querySelector('[data-qs]').textContent), i = +box.dataset.i;
    if (d.rnext !== undefined) { const n = (i + 1) % qs.length; box.dataset.i = n; box.querySelector('small').textContent = `${n + 1} sur ${qs.length}`; box.querySelector('h4').textContent = qs[n]; box.querySelector('textarea').value = ''; box.querySelector('.x-fb').innerHTML = ''; return; }
    const ans = box.querySelector('textarea').value.trim(), fb = box.querySelector('.x-fb');
    if (!ans) { fb.innerHTML = '<p class="x-err">Écris ou dicte ta réponse d’abord.</p>'; return; }
    if (!S.sample) { const ent0 = S.entretiens.find(x => x.id === sec.dataset.ent) || {}; const rv = [...(ent0.revisions || []), { q: qs[i], reponse: ans, date: nowIso() }]; if (await patch('entretiens/' + ent0.id, { revisions: rv })) fb.innerHTML = '<div class="x-feedback">Réponse gardée. Je te fais un retour détaillé au prochain passage, ici même.</div>'; return; }
    const ent = S.entretiens.find(x => x.id === sec.dataset.ent) || {};
    fb.innerHTML = '<div class="x-feedback">Je lis ta réponse…</div>';
    try { throw new Error('indisponible'); }
    catch (er) { fb.innerHTML = '<p class="x-err">Retour indisponible pour le moment.</p>'; }
  }
});
document.addEventListener('input', e => {
  const id = e.target.id;
  if (id === 'q-offres' || id === 'q-cand' || id === 'q-emp') { S.ui.q = e.target.value; clearTimeout(S._qt); S._qt = setTimeout(render, 180); }
});
document.addEventListener('change', async e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'imp-file' && t.files[0]) return runImport(t.files[0]);
  if (t.id === 'sort-offres') { S.ui.offerSort = t.value; return render(); }
  if (d.job) { const [a, b] = d.job.split('.').map(Number); const c = structuredClone(S.cfg.metiers); c.familles[a].metiers[b].actif = t.checked; return saveMetiers(c); }
  if (d.fprio) { const c = structuredClone(S.cfg.metiers); c.familles[+d.fprio].priorite = +t.value; return saveMetiers(c); }
  if (d.set) { return save('config/reglages', { ...(S.cfg.reglages || {}), [d.set]: t.checked }).then(ok => ok && toast(t.checked ? 'Recherche en pause' : 'Recherche relancée')); }
  if (d.setn) { const v = Math.max(1, Math.min(60, parseInt(t.value) || 1)); return save('config/reglages', { ...(S.cfg.reglages || {}), [d.setn]: v }).then(ok => ok && toast('Enregistré')); }
  if (d.notif) { return save('config/reglages', { ...(S.cfg.reglages || {}), notifs: { ...((S.cfg.reglages || {}).notifs || {}), [d.notif]: t.checked } }).then(ok => ok && toast('Notifications mises à jour')); }
  if (d.echeck !== undefined) { const sec = t.closest('[data-ent]'), ent = S.entretiens.find(x => x.id === sec.dataset.ent); const list = (ent.checklist || DEFAULT_CHECK.map(x => ({ t: x, done: false }))).map((c, i) => i === +d.echeck ? { ...c, done: t.checked } : c); return patch('entretiens/' + ent.id, { checklist: list }); }
  if (d.estat) { if (await patch('entretiens/' + d.estat, { statut: t.value })) toast('Statut de l’entretien mis à jour'); }
});
/* Glisser-déposer en vue colonnes */
let dragId = null;
document.addEventListener('dragstart', e => { const c = e.target.closest('[data-cand][draggable]'); if (c) { dragId = c.dataset.cand; e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', e => { const col = e.target.closest('[data-col]'); if (col && dragId) { e.preventDefault(); document.querySelectorAll('.x-col.drop').forEach(x => x !== col && x.classList.remove('drop')); col.classList.add('drop'); } });
document.addEventListener('drop', async e => { const col = e.target.closest('[data-col]'); if (!col || !dragId) return; e.preventDefault(); col.classList.remove('drop'); const c = S.candidatures.find(x => x.id === dragId); dragId = null; if (!c || candStatus(c) === col.dataset.col) return; const v = col.dataset.col; if (await patch('candidatures/' + c.id, { statut: v, historique: [...(c.historique || []), { date: nowIso(), ev: CAND[v][0], par: 'Eli' }], aSynchroniser: true })) toast('Statut mis à jour'); });
window.addEventListener('hashchange', () => { S.ui.menu = false; render(); window.scrollTo(0, 0); });

/* ============ Démarrage ============ */
try { S.ui.candView = localStorage.getItem('candView') || 'cartes'; S.ui.offerView = localStorage.getItem('offerView') || 'cartes'; } catch (e) {}
function loginView(msg, mode) {
  $('#root').innerHTML = `<div class="x-login"><img src="pwa/icon-192.png" alt="" width="84" height="84"><p class="b-eyebrow">Objectif</p><h1>Recherche d’emploi</h1>
  ${mode === 'nouveau' ? `<p class="b-page-description">Choisis ton nouveau mot de passe.</p><form id="f-pw"><label for="pw1">Nouveau mot de passe</label><input id="pw1" type="password" autocomplete="new-password" minlength="6" required><button class="b-button b-button-primary" type="submit">Enregistrer</button></form>`
  : `<p class="b-page-description">Connecte-toi avec le même compte que pour Entre nous.</p><form id="f-login"><label for="em">Adresse mail</label><input id="em" type="email" autocomplete="email" autocapitalize="none" required><label for="pw">Mot de passe</label><input id="pw" type="password" autocomplete="current-password" required><button class="b-button b-button-primary" type="submit">Me connecter</button></form><button class="b-text-button" id="forgot">Mot de passe oublié</button>`}
  <p class="x-login-msg" role="status">${esc(msg || '')}</p></div>`;
  const fl = $('#f-login'); fl && fl.addEventListener('submit', async e => { e.preventDefault(); $('.x-login-msg').textContent = 'Connexion…'; const { error } = await STORE.signIn($('#em').value.trim(), $('#pw').value); if (error) loginView('Adresse ou mot de passe incorrect.'); });
  const fg = $('#forgot'); fg && fg.addEventListener('click', async () => { const em = $('#em').value.trim(); if (!em) return; await STORE.reset(em); loginView('Je t’ai envoyé un mail pour choisir un nouveau mot de passe. Ouvre le lien depuis ce téléphone.'); });
  const fp = $('#f-pw'); fp && fp.addEventListener('submit', async e => { e.preventDefault(); const { error } = await STORE.setPassword($('#pw1').value); if (error) loginView('Ce mot de passe ne convient pas (6 caractères minimum).', 'nouveau'); else { history.replaceState(null, '', location.pathname); start(); } });
}
let started = false;
async function start() {
  if (started) return; started = true;
  S.db = STORE.db; S.mcp = null; S.sample = null; S.dl = null;
  render();
  try { await STORE.loadAll(); } catch (e) { S.offline = true; }
  STORE.subscribe();
  const cols = ['offres', 'candidatures', 'relances', 'entretiens', 'employeurs', 'reponses', 'journal', 'bilans'];
  let t; const sched = () => { clearTimeout(t); t = setTimeout(() => { S.ready = true; if (!document.querySelector('#x-modal')) render(); else S._dirty = true; }, 40); };
  cols.forEach(c => S.db.collection(c).onSnapshot(snap => { S[c] = snap.docs.map(d => ({ id: d.id, ...d.data() })); sched(); }));
  ['etat', 'profil', 'documents', 'reglages', 'metiers'].forEach(k => S.db.doc('config/' + k).onSnapshot(sn => { S.cfg[k] = sn.exists ? sn.data() : {}; sched(); }));
  S.ready = true; render();
}
STORE.onAuth((ev, session) => {
  if (ev === 'PASSWORD_RECOVERY') return loginView('', 'nouveau');
  if (session && !started) start();
  if (ev === 'SIGNED_OUT') { started = false; loginView('Tu es déconnectée.'); }
});
STORE.session().then(s => { if (/type=recovery/.test(location.hash)) return; s ? start() : loginView(); });
/* Rafraîchir après fermeture d'une fenêtre si des données ont changé */
new MutationObserver(() => { if (S._dirty && !document.querySelector('#x-modal')) { S._dirty = false; render(); } }).observe(document.body, { childList: true });
}
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('article.x-ocard')) { e.preventDefault(); openOffer(e.target.dataset.offer); } });
document.addEventListener('click', e => { document.querySelectorAll('details.x-menu[open]').forEach(m => { if (!m.contains(e.target)) m.open = false; }); });
