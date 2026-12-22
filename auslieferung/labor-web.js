// Gemeinsam für die öffentlichen Seiten der Auslieferung (Übersicht und Testlink). Enthält keine Inhalte des Labors:
// Teile, Varianten, Code und Bilder liegen verschlüsselt unter v/<fassung>/ und werden erst hier im Browser entschlüsselt.
// Verfahren wie tools/krypto.js: PBKDF2-SHA256 → AES-256-GCM, Datei = IV (12 Byte) | Geheimtext mit Prüfsumme.
const LABOR = (() => {
  const BASIS = new URL('.', document.currentScript.src).href;
  const enc = new TextEncoder();
  const b64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const u64 = a => btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  let aktuell;
  async function holeAktuell() {
    if (!aktuell) aktuell = await (await fetch(BASIS + 'aktuell.json?t=' + Date.now(), { cache: 'no-store' })).json();
    return aktuell;
  }

  async function ausPasswort(passwort) {
    const a = await holeAktuell();
    const basis = await crypto.subtle.importKey('raw', enc.encode(passwort), 'PBKDF2', false, ['deriveBits']);
    return u64(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(a.salz), iterations: a.runden }, basis, 256));
  }

  async function datei(fassung, rel, k) {
    const r = await fetch(`${BASIS}v/${fassung}/${rel}`);
    if (!r.ok) throw Object.assign(new Error('Datei fehlt: ' + rel), { fehlt: true });
    const d = new Uint8Array(await r.arrayBuffer());
    const key = await crypto.subtle.importKey('raw', b64(k), 'AES-GCM', false, ['decrypt']);
    try { return await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, key, d.slice(12)); }
    catch { throw Object.assign(new Error('Schlüssel passt nicht'), { schluessel: true }); }
  }

  const index = async (fassung, k) => JSON.parse(new TextDecoder().decode(await datei(fassung, 'index.enc', k)));
  // Bilder heissen nach einem Hash aus Schlüssel und Name (wie tools/krypto.js bildname)
  const hex = a => [...new Uint8Array(a)].map(x => x.toString(16).padStart(2, '0')).join('');
  const bildname = async (k, name) => hex(await crypto.subtle.digest('SHA-256', enc.encode(k + '|' + name))).slice(0, 24);
  const bild = async (fassung, name, k) => URL.createObjectURL(new Blob([await datei(fassung, `bilder/${await bildname(k, name)}.enc`, k)], { type: 'image/jpeg' }));

  // Kachel einer Variante; Fassungen vor dem 22.12.2026 haben nur Bildschirmfotos
  const kachel = (fassung, teil, variante, k) => bild(fassung, `${teil}__${variante}__kachel`, k).catch(e => { if (e.fehlt) return bild(fassung, `${teil}__${variante}__1440`, k); throw e; });

  // Schlüssel für diese Sitzung merken (nur auf dieser Website, bis der Tab geschlossen wird)
  const gemerkt = {
    holen() { try { return sessionStorage.getItem('hp-labor-k'); } catch { return null; } },
    setzen(k) { try { sessionStorage.setItem('hp-labor-k', k); } catch { /* ohne Speicher */ } },
    weg() { try { sessionStorage.removeItem('hp-labor-k'); } catch { /* ohne Speicher */ } },
  };
  const gueltig = k => /^[\w-]{43}$/.test(k || '');

  // Lesezeichen: läuft nur auf hochparterre.ch, nimmt Fassung (v) und Schlüssel (k) aus der Adresse und entfernt sie sofort,
  // fragt sonst nach dem Passwort (einmal je Tab), entschlüsselt labor.js und startet es.
  const LADER = "(async()=>{const B='" + BASIS + "',L=location,H=L.hostname;" +
    "if(!/(^|\\.)hochparterre\\.ch$/.test(H)||/^dx\\./.test(H))return alert('Das Layout-Labor läuft nur auf hochparterre.ch.');" +
    "if(window['hp-labor'])return window['hp-labor'].destroy();" +
    "const t=L.hash.slice(1).split('&'),g=x=>(t.find(y=>y.startsWith(x+'='))||'').slice(2),r=t.filter(y=>y&&!/^[kv]=/.test(y)).join('&');" +
    "history.replaceState(null,'',L.pathname+L.search+(r?'#'+r:''));" +
    "const S=crypto.subtle,E=new TextEncoder(),b=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))," +
    "u=a=>btoa(String.fromCharCode(...new Uint8Array(a))).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'');" +
    "let a,d;try{a=await(await fetch(B+'aktuell.json?t='+Date.now(),{cache:'no-store'})).json();" +
    "const v=/^[0-9a-f]{7}$/.test(g('v'))?g('v'):a.fassung,q=await fetch(B+'v/'+v+'/labor.enc');" +
    "if(!q.ok)return alert('Layout-Labor: Fassung '+v+' nicht gefunden.');d=new Uint8Array(await q.arrayBuffer())}" +
    "catch(e){return alert('Layout-Labor konnte nicht geladen werden.')}" +
    "let k=/^[\\w-]{43}$/.test(g('k'))?g('k'):sessionStorage.getItem('hp-labor-k');" +
    "for(let i=0;i<3;i++){if(!k){const p=prompt('Passwort für das Layout-Labor');if(!p)return;" +
    "k=u(await S.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:E.encode(a.salz),iterations:a.runden},await S.importKey('raw',E.encode(p),'PBKDF2',!1,['deriveBits']),256))}" +
    "try{const c=new TextDecoder().decode(await S.decrypt({name:'AES-GCM',iv:d.slice(0,12)},await S.importKey('raw',b(k),'AES-GCM',!1,['decrypt']),d.slice(12)));" +
    "sessionStorage.setItem('hp-labor-k',k);window['hp-labor-zugang']={k};const s=document.createElement('script');s.textContent=c;document.head.appendChild(s);s.remove();return}" +
    "catch(e){k=null;sessionStorage.removeItem('hp-labor-k');alert('Passwort oder Schlüssel stimmt nicht.')}}})()";

  // kleine Hilfe für die Seiten
  const el = (tag, attrs = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [n, v] of Object.entries(attrs)) if (v != null) e.setAttribute(n, v);
    e.append(...kids.filter(x => x != null));
    return e;
  };
  const STATUS = { entwurf: 'Entwurf', diskussion: 'zur Diskussion', bestellt: 'bestellt', umgesetzt: 'umgesetzt', verworfen: 'verworfen' };
  const datum = s => (s || '').split('-').reverse().join('.');

  return { BASIS, holeAktuell, ausPasswort, index, kachel, gemerkt, gueltig, LADER, el, STATUS, datum };
})();
