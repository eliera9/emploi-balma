/* Couche de données : Supabase, avec la même interface que la base Claude (doc/collection/onSnapshot) */
(() => {
  const URL = 'https://aoafqsipzymeehcswzto.supabase.co';
  const KEY = 'sb_publishable_aLrH54IP-QcApvBF6jEfcw_Rb3x9GgH';
  const sb = window.supabase.createClient(URL, KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
  const cache = new Map(); // path -> data
  const listeners = new Set();
  let loaded = false, channel = null;
  const clone = v => JSON.parse(JSON.stringify(v));
  const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (a, b) => { const o = { ...(a || {}) }; for (const [k, v] of Object.entries(b)) o[k] = isObj(v) && isObj(o[k]) ? merge(o[k], v) : v; return o; };
  const emit = () => listeners.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  /* Copie locale pour lire sans réseau (sur cet appareil seulement, effacée à la déconnexion) */
  const CK = 'emploi-cache-v1';
  let fromCache = null, saveT = null;
  const saveCache = () => { try { localStorage.setItem(CK, JSON.stringify({ t: new Date().toISOString(), rows: [...cache.entries()] })); } catch (e) {} };
  const saveSoon = () => { clearTimeout(saveT); saveT = setTimeout(saveCache, 1500); };
  const readCache = () => { try { const c = JSON.parse(localStorage.getItem(CK) || 'null'); return c && Array.isArray(c.rows) ? c : null; } catch (e) { return null; } };

  async function loadAll() {
    const rows = []; let from = 0;
    for (;;) {
      const { data, error } = await sb.from('emploi_docs').select('path,data').range(from, from + 999);
      if (error) throw error;
      rows.push(...data); if (data.length < 1000) break; from += 1000;
    }
    // ne prévenir l'appli que si quelque chose a vraiment changé
    let changed = !loaded || rows.length !== cache.size;
    if (!changed) for (const r of rows) { const old = cache.get(r.path); if (old === undefined || JSON.stringify(old) !== JSON.stringify(r.data)) { changed = true; break; } }
    const wasCache = fromCache; fromCache = null;
    if (!changed) { saveSoon(); if (wasCache) emit(); return false; }
    cache.clear(); rows.forEach(r => cache.set(r.path, r.data)); loaded = true; emit(); saveCache(); return true;
  }
  function subscribe() {
    if (channel) return;
    channel = sb.channel('emploi').on('postgres_changes', { event: '*', schema: 'public', table: 'emploi_docs' }, p => {
      if (p.eventType === 'DELETE') cache.delete(p.old.path); else cache.set(p.new.path, p.new.data);
      emit(); saveSoon();
    }).subscribe();
    // filet de sécurité : relecture toutes les 60 s quand la page est visible
    setInterval(() => { if (document.visibilityState === 'visible') loadAll().catch(() => {}); }, 60000);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') loadAll().catch(() => {}); });
  }
  const snap = path => { const d = cache.get(path); return { id: path.split('/').pop(), exists: d !== undefined, data: () => d && clone(d), metadata: { fromCache: !loaded } }; };
  async function put(path, data) {
    const col = path.split('/')[0];
    const { error } = await sb.from('emploi_docs').upsert({ path, col, data }, { onConflict: 'path' });
    if (error) throw { code: 'invalid_argument', message: error.message };
    cache.set(path, clone(data)); emit(); saveSoon();
  }
  const doc = path => ({
    id: path.split('/').pop(), path,
    get: async () => snap(path),
    set: d => put(path, d),
    update: async d => {
      let base = cache.get(path);
      if (base === undefined) { const { data, error } = await sb.from('emploi_docs').select('data').eq('path', path).maybeSingle(); if (error) throw error; if (!data) throw { code: 'not_found' }; base = data.data; }
      return put(path, merge(base, d));
    },
    delete: async () => { const { error } = await sb.from('emploi_docs').delete().eq('path', path); if (error) throw error; cache.delete(path); emit(); saveSoon(); },
    onSnapshot: (next) => { const f = () => loaded && next(snap(path)); listeners.add(f); f(); return () => listeners.delete(f); }
  });
  const collection = c => ({
    path: c,
    doc: id => doc(c + '/' + (id || (Date.now().toString(36) + Math.random().toString(36).slice(2, 8)))),
    add: async d => { const r = doc(c + '/' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)); await r.set(d); return r; },
    onSnapshot: (next) => {
      const f = () => { if (!loaded) return; const docs = [...cache.keys()].filter(k => k.startsWith(c + '/') && k.split('/').length === 2).map(snap); next({ docs, size: docs.length, empty: !docs.length, metadata: { fromCache: false }, docChanges: () => [] }); };
      listeners.add(f); f(); return () => listeners.delete(f);
    }
  });
  window.STORE = {
    sb, db: { doc, collection }, loadAll, subscribe, isLoaded: () => loaded,
    hasCache: () => !!readCache(),
    loadCached: () => { const c = readCache(); if (!c) return null; if (!loaded) { cache.clear(); c.rows.forEach(([k, v]) => cache.set(k, v)); loaded = true; emit(); } fromCache = c.t; return c.t; },
    cachedAt: () => fromCache,
    session: async () => (await sb.auth.getSession()).data.session,
    signIn: (email, password) => sb.auth.signInWithPassword({ email, password }),
    reset: email => sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }),
    setPassword: password => sb.auth.updateUser({ password }),
    signOut: () => { try { localStorage.removeItem(CK); } catch (e) {} return sb.auth.signOut(); },
    onAuth: f => sb.auth.onAuthStateChange((ev, s) => f(ev, s)),
  };
})();
