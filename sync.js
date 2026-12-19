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
  // relatório de bug: vai para a coleção "relatorios" (só o criador do planner consegue ler)
  window.PLANNER_enviarBug = async r => {
    const doc = { tipo: r.tipo === "melhoria" ? "melhoria" : "bug", nome: String(r.nome || "").slice(0, 40), texto: String(r.texto || "").slice(0, 1000), foto: r.foto || null,
      modo: String(r.modo || "").slice(0, 20), info: String(r.info || "").slice(0, 300),
      uid: auth.currentUser ? auth.currentUser.uid : null, em: F.serverTimestamp(), resolvido: false };
    await F.addDoc(F.collection(db, "relatorios"), doc);
  };
  const prov = new A.GoogleAuthProvider();
  prov.setCustomParameters({ prompt: "select_account" });

  let unsub = null, ref = null, timer = null, pend = null, busy = false;

  const btn = (txt, cls, fn) => { const b = document.createElement("button"); b.className = "btn " + (cls || ""); b.textContent = txt; b.onclick = fn; return b; };
  function showOut() {
    if (window.PLANNER_onUser) window.PLANNER_onUser(null, entrar, null);
  }
  function showIn(u) {
    if (window.PLANNER_onUser) window.PLANNER_onUser({ name: u.displayName || u.email || "", photo: u.photoURL || "" }, entrar, async () => { await flushAgora(); return A.signOut(auth); });
  }
  async function entrar() {
    try { await A.signInWithPopup(auth, prov); }
    catch (e) {
      if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) return A.signInWithRedirect(auth, prov);
      if (e && e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") P.status("Não foi possível entrar: " + (e.code || "erro desconhecido"), true);
    }
  }

  // envia para a nuvem: junta as mudanças e grava no máximo a cada 30 segundos (economiza a cota do Firestore).
  // Cada marcação fica salva na hora neste aparelho; a nuvem recebe a versão mais nova a cada 30 s,
  // quando a pessoa sai do planner ou troca de aba, e antes de sair da conta.
  const ESPERA = 30000;
  let ultimo = null; // última versão gravada na nuvem (sem o carimbo de hora)
  async function flush() {
    clearTimeout(timer); timer = null;
    if (!ref || busy || !pend) return;
    const d = pend; pend = null;
    const k = JSON.stringify(semUpd(d));
    if (k === ultimo) return; // nada mudou desde a última gravação: não grava de novo
    busy = true; P.status("Sincronizando…");
    try { await F.setDoc(ref, { dados: d, upd: d.upd || Date.now() }); ultimo = k; P.status("Salvo na sua conta Google"); }
    catch (e) { P.status("Sem conexão: salvo neste aparelho, sincroniza quando voltar.", true); pend = pend || d; }
    busy = false; if (pend && !timer) timer = setTimeout(flush, ESPERA);
  }
  const push = d => { pend = d; if (!timer) timer = setTimeout(flush, ESPERA); };
  // grava já o que estiver pendente (esperando uma gravação em andamento terminar)
  async function flushAgora() { for (let i = 0; busy && i < 50; i++) await new Promise(r => setTimeout(r, 100)); await flush(); }
  // em vez de ficar escutando a nuvem o tempo todo, busca os dados quando a pessoa volta ao planner
  async function buscar() {
    if (!ref || busy) return;
    try {
      const s = await F.getDoc(ref), r = s.exists() ? s.data() : null;
      if (r && r.dados && (r.upd || 0) > (P.get().upd || 0)) {
        if (pend) { P.set(juntar(P.get(), r.dados)); push(P.get()); }
        else { P.set(r.dados); ultimo = JSON.stringify(semUpd(r.dados)); }
        P.status("Atualizado de outro aparelho");
      }
    } catch (e) {}
  }
  let saiu = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { saiu = Date.now(); flush(); }
    else if (saiu && Date.now() - saiu > ESPERA) { saiu = 0; buscar(); }
  });
  addEventListener("pagehide", () => { flush(); });
  addEventListener("online", () => { flush(); });


  // ---- junção de dados de dois aparelhos ----
  const semUpd = d => { const c = JSON.parse(JSON.stringify(d || {})); delete c.upd; return c; };
  const rank = v => (v === 1 ? 2 : v === 2 ? 1 : 0); // feito > metade > vazio
  // de cada dia, fica o registro com a maior quantidade
  function juntarDias(la, lb) {
    la = la || {}; lb = lb || {}; const out = {};
    for (const d of new Set([...Object.keys(la), ...Object.keys(lb)])) {
      const x = Array.isArray(la[d]) ? la[d] : [], y = Array.isArray(lb[d]) ? lb[d] : [];
      const sx = x.reduce((s, v) => s + v, 0), sy = y.reduce((s, v) => s + v, 0);
      out[d] = (sy > sx ? y : x).slice();
    }
    return out;
  }
  function juntar(a, b) {
    a = a || {}; b = b || {};
    const out = { start: b.start || a.start || null, weeks: {}, books: [], upd: Math.max(+a.upd || 0, +b.upd || 0, Date.now()),
      perfil: b.perfil || a.perfil || null, metas: b.metas || a.metas || null,
      visto: [a.visto, b.visto].filter(Boolean).sort().pop() || null,
      seed: b.seed || a.seed || null,
      atr: Object.assign({}, a.atr || {}, b.atr || {}),
      rev: (a.rev || b.rev) ? [...new Set([...(a.rev || []), ...(b.rev || [])])] : null,
      habs: (a.habs || b.habs) ? {
        tem: [...new Set(["clareira", ...((a.habs && a.habs.tem) || []), ...((b.habs && b.habs.tem) || [])])],
        resg: Object.assign({}, (a.habs && a.habs.resg) || {}, (b.habs && b.habs.resg) || {}),
        mem: (b.habs && b.habs.mem) || (a.habs && a.habs.mem) || undefined } : null };
    if (a.start && b.start && a.start !== b.start) out.start = a.start < b.start ? a.start : b.start;
    const wa = a.weeks || {}, wb = b.weeks || {};
    for (const w of new Set([...Object.keys(wa), ...Object.keys(wb)])) {
      const A = wa[w] || {}, B = wb[w] || {}, R = {};
      for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) {
        if (k === "wl") {
          R.wl = juntarDias(A.wl, B.wl);
        } else if (k === "fl") {
          const fa = A.fl || {}, fb = B.fl || {}, fl = {};
          for (const id of new Set([...Object.keys(fa), ...Object.keys(fb)])) fl[id] = juntarDias(fa[id], fb[id]);
          R.fl = fl;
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

  // apagar a conta: confirma a conta Google, para a sincronização e apaga tudo do servidor
  window.PLANNER_apagarConta = async () => {
    const u = auth.currentUser;
    if (!u) throw { code: "sem-conta" };
    await A.reauthenticateWithPopup(u, prov); // o Google exige um login recente para apagar
    if (unsub) { unsub(); unsub = null; }
    clearTimeout(timer); pend = null; P.hook = null;
    try { // relatórios de bug enviados por esta conta
      const q = await F.getDocs(F.query(F.collection(db, "relatorios"), F.where("uid", "==", u.uid)));
      await Promise.all(q.docs.map(d => F.deleteDoc(d.ref)));
    } catch (e) {}
    await F.deleteDoc(F.doc(db, "usuarios", u.uid));
    ref = null;
    await A.deleteUser(u);
  };

  A.getRedirectResult(auth).catch(() => {});
  A.onAuthStateChanged(auth, async u => {
    if (unsub) { unsub(); unsub = null; }
    P.hook = null; ref = null; ultimo = null; clearTimeout(timer); timer = null; pend = null;
    if (!u) { showOut(); P.status("Salvo neste navegador · entre com Google para sincronizar"); return; }
    showIn(u);
    ref = F.doc(db, "usuarios", u.uid);
    P.status("Conectando à sua conta…");
    try {
      const snap = await F.getDoc(ref);
      const local = P.get();
      const remoto = snap.exists() ? snap.data() : null;
      if (remoto && remoto.dados) {
        ultimo = JSON.stringify(semUpd(remoto.dados));
        // junta o que está neste aparelho com o que está na conta: nenhuma marcação se perde
        try { localStorage.setItem("planner-rotina-antes-de-sincronizar", JSON.stringify(local)); } catch (e) {}
        const junto = juntar(local, remoto.dados);
        P.set(junto);
        if (JSON.stringify(semUpd(junto)) !== JSON.stringify(semUpd(remoto.dados))) push(P.get());
      } else push(local); // nada na conta ainda: sobe o que está neste aparelho
      P.hook = push;
      if (pend) await flush(); // a primeira junção sobe na hora
      else P.status("Salvo na sua conta Google");
    } catch (e) {
      P.status("Não consegui acessar seus dados na nuvem (" + (e.code || "erro") + "). Confira as regras do Firestore no README.", true);
    }
  });
}
