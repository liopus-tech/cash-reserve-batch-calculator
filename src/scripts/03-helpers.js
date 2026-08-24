/* ===================== 3. HELPERS ===================== */
const ESCMAP={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>ESCMAP[c]);}
function t(en,fr){return S.lang==='fr'?fr:en}
function num(v){return Number(v||0).toLocaleString(S.lang==='fr'?'fr-CA':'en-CA')}
function money(v){return S.lang==='fr'?num(v)+' $':'$'+num(v)}
function clone(v){return JSON.parse(JSON.stringify(v))}
function valOf(code){const d=B.find(x=>x[0]===code);return d?d[3]:0;}
function billVal(){return valOf(S.denom||'POLY5');}
function denomName(code){const d=B.find(x=>x[0]===code);return d?(S.lang==='fr'?d[2]:d[1]):String(code);}
function denomShort(code){const d=B.find(x=>x[0]===code);return d?(S.lang==='fr'?d[3]+' $':'$'+d[3]):String(code);}
function intOr(v,dflt){const n=parseInt(String(v==null?'':v).replace(/[^\d-]/g,''),10);return Number.isFinite(n)?n:dflt;}

