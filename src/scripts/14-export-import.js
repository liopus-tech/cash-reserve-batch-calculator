/* ===================== 14. EXPORT / IMPORT ===================== */
function download(name,mime,text){
  try{
    const blob=new Blob([text],{type:mime});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;a.download=name;a.style.display='none';
    document.body.appendChild(a);a.click();
    setTimeout(()=>{URL.revokeObjectURL(url);a.remove();},400);
  }catch(e){
    window.alert(t('Download failed. If this file is open in a preview pane, download it and open it directly.',
                   'Échec du téléchargement. Si ce fichier est ouvert dans un volet d’aperçu, téléchargez-le et ouvrez-le directement.'));
  }
}
function stamp(){const d=new Date();const p=n=>String(n).padStart(2,'0');
  return d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes());}
/* CSV-injection guard: a leading =,+,-,@ is neutralised so Excel treats it as text */
function csvCell(v){
  let s=(v==null?'':String(v));
  if(/^[=+\-@\t\r]/.test(s))s="'"+s;
  if(/[",\r\n;]/.test(s))s='"'+s.replace(/"/g,'""')+'"';
  return s;
}
function recRows(rec,when,session){
  const bv=(rec.billVal!=null)?rec.billVal:valOf(rec.denom);
  const val=rec.value!=null?rec.value:(rec.total||0)*bv;
  const diff=rec.expected==null?'':((rec.total||0)-rec.expected);
  const status=rec.expected==null?t('not checked','non vérifié'):(diff===0?t('balanced','équilibré'):t('OUT','ÉCART'));
  return[when,session,denomName(rec.denom),bv,rec.stacks||rec.input||'',rec.total||0,val,
         rec.bundles||0,rec.rem||0,rec.breaks==null?'':rec.breaks,
         rec.expected==null?'':rec.expected,diff,status];
}
function exportCsv(){
  const head=[t('Logged','Consigné'),t('Session','Session'),t('Denomination','Dénomination'),t('Bill value','Valeur du billet'),
    t('Stacks entered','Piles saisies'),t('Total bills','Total billets'),t('Value','Valeur'),t('Bundles','Liasses'),
    t('Remainder','Reste'),t('Stacks opened','Piles entamées'),t('Expected','Attendu'),t('Difference','Écart'),t('Status','Statut')];
  const rows=[head];
  (S.records||[]).forEach(r=>rows.push(recRows(r,t('current (not yet logged)','en cours (non consigné)'),'')));
  (S.logs||[]).forEach((l,i)=>{
    const when=dateLabel(l.ts)+' '+timeLabel(l.ts);
    (l.records||[]).forEach(r=>rows.push(recRows(r,when,String(i+1))));
  });
  if(rows.length===1){window.alert(t('Nothing to export yet.','Rien à exporter pour l’instant.'));return;}
  const csv='\uFEFF'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n';
  download('CRBC-'+stamp()+'.csv','text/csv;charset=utf-8',csv);
}
function exportJson(){
  const payload={app:'CRBC',version:VERSION,build:BUILD,exported:new Date().toISOString(),
    records:S.records||[],logs:S.logs||[]};
  download('CRBC-backup-'+stamp()+'.json','application/json',JSON.stringify(payload,null,2));
}
/* Imported files are untrusted: every field is coerced, and the denomination
   code is checked against the known list before anything is rendered. */
function sanRecord(r){
  if(!r||typeof r!=='object')return null;
  const denom=B.some(b=>b[0]===r.denom)?r.denom:null;
  if(!denom)return null;
  const out={
    ts:typeof r.ts==='string'?r.ts:new Date().toISOString(),
    denom,billVal:valOf(denom),
    input:typeof r.input==='string'?r.input.slice(0,4000):'',
    stacks:typeof r.stacks==='string'?r.stacks.slice(0,4000):'',
    existing:Math.max(0,intOr(r.existing,0)||0),
    total:Math.max(0,intOr(r.total,0)||0),
    bundles:Math.max(0,intOr(r.bundles,0)||0),
    rem:Math.max(0,intOr(r.rem,0)||0),
    breaks:r.breaks==null?null:Math.max(0,intOr(r.breaks,0)||0),
    expected:r.expected==null?null:Math.max(0,intOr(r.expected,0)||0),
    rejects:Math.max(0,intOr(r.rejects,0)||0)
  };
  out.value=out.total*out.billVal;
  return out;
}
function importJson(text){
  let d;
  try{d=JSON.parse(text);}catch(e){window.alert(t('That file is not valid JSON.','Ce fichier n’est pas un JSON valide.'));return;}
  if(!d||typeof d!=='object'||(!Array.isArray(d.records)&&!Array.isArray(d.logs))){
    window.alert(t('That does not look like a CRBC backup.','Ce fichier ne semble pas être une copie CRBC.'));return;}
  const recs=(Array.isArray(d.records)?d.records:[]).map(sanRecord).filter(Boolean);
  const logs=(Array.isArray(d.logs)?d.logs:[]).map(l=>{
    if(!l||typeof l!=='object')return null;
    const rr=(Array.isArray(l.records)?l.records:[]).map(sanRecord).filter(Boolean);
    return{ts:typeof l.ts==='string'?l.ts:new Date().toISOString(),records:rr};
  }).filter(Boolean).slice(0,MAXLOGS);
  const ok=window.confirm(t('Restore '+recs.length+' locked row(s) and '+logs.length+' logged session(s)?\n\nThis REPLACES what is currently stored. You can undo immediately afterwards.',
    'Restaurer '+recs.length+' ligne(s) verrouillée(s) et '+logs.length+' session(s) consignée(s) ?\n\nCela REMPLACE les données actuelles. Vous pourrez annuler immédiatement après.'));
  if(!ok)return;
  const snap=snapshot();
  S.records=recs;S.logs=logs;
  locks();renderLogs();render();save();
  pushUndo(t('Backup restored.','Copie restaurée.'),snap);
}

