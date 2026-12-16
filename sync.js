// Sincronização pela conta Google (Firebase Authentication + Cloud Firestore).
// Só liga se config-firebase.js tiver a configuração do seu projeto.
const cfg = window.FIREBASE_CONFIG;
const P = window.PLANNER;
const box = document.getElementById("acct");

if (cfg && P && box) {
  const V = "13.2.0";
  const [{ initializeApp }, A, F] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
  ]);
  const app = initializeApp(cfg);
  const auth = A.getAuth(app);
  const db = F.getFirestore(app);
  const prov = new A.GoogleAuthProvider();
  prov.setCustomParameters({ prompt: "select_account" });

  let unsub = null, ref = null, timer = null, pend = null, busy = false;

  const btn = (txt, cls, fn) => { const b = document.createElement("button"); b.className = "btn " + (cls || ""); b.textContent = txt; b.onclick = fn; return b; };
  function showOut() {
    box.hidden = false; box.replaceChildren(btn("Entrar com Google", "g", entrar));
  }
  function showIn(u) {
    box.hidden = false;
    const nome = document.createElement("span");
    nome.textContent = u.displayName || u.email || "Conectado";
    const kids = [];
    if (u.photoURL && /^https:\/\//.test(u.photoURL)) { const im = document.createElement("img"); im.src = u.photoURL; im.alt = ""; im.referrerPolicy = "no-referrer"; kids.push(im); }
    kids.push(nome, btn("Sair", "", () => A.signOut(auth)));
    box.replaceChildren(...kids);
  }
  async function entrar() {
    try { await A.signInWithPopup(auth, prov); }
    catch (e) {
      if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) return A.signInWithRedirect(auth, prov);
      if (e && e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") P.status("Não foi possível entrar: " + (e.code || "erro desconhecido"), true);
    }
  }

  // envia para a nuvem (com fila: uma escrita por vez)
  async function flush() {
    if (!ref || busy || !pend) return;
    const d = pend; pend = null; busy = true;
    P.status("Sincronizando…");
    try { await F.setDoc(ref, { dados: d, upd: d.upd || Date.now() }); P.status("Salvo na sua conta Google"); }
    catch (e) { P.status("Sem conexão: salvo neste aparelho, sincroniza quando voltar.", true); pend = pend || d; }
    busy = false; if (pend) setTimeout(flush, 1500);
  }
  const push = d => { pend = d; clearTimeout(timer); timer = setTimeout(flush, 800); };


  // ---- junção de dados de dois aparelhos ----
  const semUpd = d => { const c = JSON.parse(JSON.stringify(d || {})); delete c.upd; return c; };
  const rank = v => (v === 1 ? 2 : v === 2 ? 1 : 0); // feito > metade > vazio
  function juntar(a, b) {
    a = a || {}; b = b || {};
    const out = { start: b.start || a.start || null, weeks: {}, books: [], upd: Math.max(+a.upd || 0, +b.upd || 0, Date.now()) };
    if (a.start && b.start && a.start !== b.start) out.start = a.start < b.start ? a.start : b.start;
    const wa = a.weeks || {}, wb = b.weeks || {};
    for (const w of new Set([...Object.keys(wa), ...Object.keys(wb)])) {
      const A = wa[w] || {}, B = wb[w] || {}, R = {};
      for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
        if (k === "wl") {
          const la = A.wl || {}, lb = B.wl || {}, wl = {};
          for (const d of new Set([...Object.keys(la), ...Object.keys(lb)])) {
            const x = Array.isArray(la[d]) ? la[d] : [], y = Array.isArray(lb[d]) ? lb[d] : [];
            const sx = x.reduce((s, v) => s + v, 0), sy = y.reduce((s, v) => s + v, 0);
            wl[d] = (sy > sx ? y : x).slice();
          }
          R.wl = wl;
        } else if (Array.isArray(A[k]) || Array.isArray(B[k])) {
          const x = A[k] || [], y = B[k] || [];
          R[k] = Array.from({ length: 7 }, (_, i) => (rank(y[i]) > rank(x[i]) ? y[i] : x[i]) || 0);
        }
      }
      out.weeks[w] = R;
    }
    const livros = new Map();
    for (const l of [...(a.books || []), ...(b.books || [])]) {
      if (!l || typeof l.t !== "string") continue;
      const key = l.t.trim().toLowerCase(), cur = livros.get(key);
      livros.set(key, { t: l.t, done: !!(l.done || (cur && cur.done)) });
    }
    out.books = [...livros.values()];
    return out;
  }

  A.getRedirectResult(auth).catch(() => {});
  A.onAuthStateChanged(auth, async u => {
    if (unsub) { unsub(); unsub = null; }
    P.hook = null; ref = null;
    if (!u) { showOut(); P.status("Salvo neste navegador · entre com Google para sincronizar"); return; }
    showIn(u);
    ref = F.doc(db, "usuarios", u.uid);
    P.status("Conectando à sua conta…");
    try {
      const snap = await F.getDoc(ref);
      const local = P.get();
      const remoto = snap.exists() ? snap.data() : null;
      if (remoto && remoto.dados) {
        // junta o que está neste aparelho com o que está na conta: nenhuma marcação se perde
        try { localStorage.setItem("planner-rotina-antes-de-sincronizar", JSON.stringify(local)); } catch (e) {}
        const junto = juntar(local, remoto.dados);
        P.set(junto);
        if (JSON.stringify(semUpd(junto)) !== JSON.stringify(semUpd(remoto.dados))) push(P.get());
      } else push(local); // nada na conta ainda: sobe o que está neste aparelho
      P.hook = push;
      unsub = F.onSnapshot(ref, s => {
        if (!s.exists() || s.metadata.hasPendingWrites) return;
        const r = s.data();
        if (r && r.dados && (r.upd || 0) > (P.get().upd || 0)) { P.set(r.dados); P.status("Atualizado de outro aparelho"); }
      });
      if (!pend) P.status("Salvo na sua conta Google");
    } catch (e) {
      P.status("Não consegui acessar seus dados na nuvem (" + (e.code || "erro") + "). Confira as regras do Firestore no README.", true);
    }
  });
}
