// Verbindung zu Firebase: Login, Firestore (offline-fähig), Gemini. Die App kennt nur die Funktionen hier.
import { initializeApp } from './vendor/firebase-app.js';
import { getAuth, onAuthStateChanged, getRedirectResult, signInWithPopup, signInWithRedirect, signOut, GoogleAuthProvider } from './vendor/firebase-auth.js';
import { initializeFirestore, getFirestore, persistentLocalCache, persistentMultipleTabManager, collection, doc, onSnapshot, setDoc, deleteDoc, getDoc } from './vendor/firebase-firestore.js';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from './vendor/firebase-app-check.js';
import { getAI, getGenerativeModel, GoogleAIBackend } from './vendor/firebase-ai.js';
import { FIREBASE, RECAPTCHA_KEY, MODELLE, GENAU } from './config.js';

const app = initializeApp(FIREBASE);
if (RECAPTCHA_KEY) try { initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_KEY), isTokenAutoRefreshEnabled: true }); } catch (e) { console.error(e); }
const auth = getAuth(app);
let db;
try { db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }); } catch { db = getFirestore(app); }
const ref = (c, id) => doc(db, 'familie', 'main', c, id);
let on, stop = [];

export function start(handlers) {
  on = handlers;
  getRedirectResult(auth).catch(e => on.error(e));
  onAuthStateChanged(auth, u => {
    stop.forEach(f => f()); stop = [];
    on.user(u ? { mail: u.email, name: u.displayName } : null);
    if (u) stop = ['ferien', 'personen', 'ausgaben', 'zahlungen'].map(c => onSnapshot(collection(db, 'familie', 'main', c), { includeMetadataChanges: true },
      s => on.data(c, Object.fromEntries(s.docs.map(d => [d.id, d.data()])), s.metadata), e => on.error(e)));
  });
}
export async function login() {
  const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
  try { await signInWithPopup(auth, p); } catch (e) {
    if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment'].includes(e.code)) return signInWithRedirect(auth, p);
    if (!['auth/popup-closed-by-user', 'auth/cancelled-popup-request'].includes(e.code)) throw e;
  }
}
export const logout = () => signOut(auth);
// Nicht auf den Server warten: offline wird lokal gespeichert und später abgeglichen.
export const put = (c, id, o) => { setDoc(ref(c, id), o).catch(e => on.error(e)); };
export const del = (c, id) => { deleteDoc(ref(c, id)).catch(e => on.error(e)); };
export const putFoto = (id, d) => d ? put('fotos', id, { d }) : del('fotos', id);
export const getFoto = async id => { const s = await getDoc(ref('fotos', id)); return s.exists() ? s.data().d : null; };
let zuletzt = '';
export const modell = () => zuletzt;
export async function ask(prompt, dataUrl, genau) {
  const liste = genau ? GENAU : MODELLE;
  if (!RECAPTCHA_KEY) throw Object.assign(new Error('App Check fehlt'), { grund: 'App Check nicht eingerichtet' });
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  const warten = ms => new Promise(r => setTimeout(r, ms)), log = [];
  let limit = 0, gesperrt = 0;
  for (let runde = 0; runde < 2; runde++) {
    let kurz = false; // Minutenlimit oder Überlastung: nach einer Pause nochmals
    for (const model of liste) try {
      const r = await getGenerativeModel(ai, { model, generationConfig: { responseMimeType: 'application/json' } }, { timeout: model.includes('lite') ? 40000 : 90000 })
        .generateContent([{ text: prompt }, { inlineData: { mimeType: 'image/jpeg', data: dataUrl.split(',')[1] } }]);
      const t = r.response.text();
      JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)); // unvollständige Antwort: nächstes Modell
      zuletzt = model; return t;
    } catch (e) {
      const s = e?.customErrorData?.status, m = String(e?.message || e);
      console.error(model, e); log.push(`${model}: ${s || ''} ${m.replace(/https?:\S+/g, '').slice(0, 130)}`);
      if (s === 429) { limit++; if (!/per ?day/i.test(m)) kurz = true; }
      else if (s >= 500) kurz = true;
      else if (s === 401 || s === 403 || /app-?check/i.test(String(e?.code) + m)) gesperrt++;
    }
    if (!kurz || runde || genau) break;
    await warten(35000);
  }
  throw Object.assign(new Error('Scan fehlgeschlagen'), { detail: log.slice(-liste.length).join(' | '), grund: gesperrt ? 'KI-Zugriff abgelehnt (App Check)' : limit ? 'Gratis-Limit erreicht, später' : '' });
}
