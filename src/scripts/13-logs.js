/* ===================== 13. LOGS ===================== */
function dateKey(ts){const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function dateLabel(ts){return new Date(ts).toLocaleDateString(S.lang==='fr'?'fr-CA':'en-CA',{year:'numeric',month:'long',day:'numeric'});}
function timeLabel(ts){return new Date(ts).toLocaleTimeString(S.lang==='fr'?'fr-CA':'en-CA',{hour:'numeric',minute:'2-digit'});}
function renderLogs(){
  const box=$('logsList');if(!box)return;if(!Array.isArray(S.logs))S.logs=[];
  const pn=$('purgeNote');
  if(pn)pn.textContent=S.logs.length?t(num(S.logs.length)+' session(s) stored',num(S.logs.length)+' session(s) conservée(s)'):'';
  if(!S.logs.length){box.innerHTML='<div class="empty">'+esc(t('No logged sessions yet.','Aucune session consignée.'))+'</div>';return;}
  const groups={};S.logs.forEach(l=>{(groups[dateKey(l.ts)]=groups[dateKey(l.ts)]||[]).push(l);});
  const keys=Object.keys(groups).sort((a,b)=>b.localeCompare(a));let h='';
  keys.forEach((k,ki)=>{
    const entries=groups[k].slice().sort((a,b)=>String(b.ts).localeCompare(String(a.ts)));
    h+='<details class="logdate" '+(ki===0?'open':'')+'><summary class="logsummary">'+esc(dateLabel(entries[0].ts))+
       '<span class="sessionmeta">'+entries.length+' '+esc(t('session(s)','session(s)'))+'</span></summary><div class="logbody">';
    entries.forEach((entry,si)=>{
      const recs=Array.isArray(entry.records)?entry.records:[];
      let sv=0,sb=0,sout=0,schk=0;
      recs.forEach(rc=>{const bv=(rc.billVal!=null)?rc.billVal:valOf(rc.denom);sv+=rc.value!=null?rc.value:(rc.total||0)*bv;sb+=rc.total||0;
        if(rc.expected!=null){schk++;if(rc.expected!==rc.total)sout++;}});
      h+='<div class="session"><div class="sessionhead"><span class="tag ok">'+esc(t('Session','Session'))+' '+(si+1)+'</span>'+
         '<span class="sessionmeta">'+esc(timeLabel(entry.ts))+' · '+num(sb)+' '+esc(t('bills','billets'))+' · '+money(sv)+
         (schk?(sout?' · <span style="color:var(--bad)">'+num(sout)+' '+esc(t('out','écart(s)'))+'</span>':' · '+esc(t('balanced','équilibré'))):'')+'</span></div>';
      if(recs.length){
        h+='<div class="scroll"><table><thead><tr><th scope="col">'+esc(t('Denomination','Dénomination'))+'</th><th scope="col">'+esc(t('Bills','Billets'))+'</th><th scope="col">'+esc(t('Value','Valeur'))+'</th><th scope="col">'+esc(t('Bundles','Liasses'))+'</th><th scope="col">'+esc(t('Remainder','Reste'))+'</th><th scope="col">'+esc(t('Balance','Concordance'))+'</th></tr></thead><tbody>';
        recs.forEach(rec=>{
          const bv=(rec.billVal!=null)?rec.billVal:valOf(rec.denom);
          const val=rec.value!=null?rec.value:(rec.total||0)*bv;
          h+='<tr><td>'+esc(denomName(rec.denom))+'</td><td>'+num(rec.total)+'</td><td>'+money(val)+'</td><td>'+num(rec.bundles)+'</td><td>'+num(rec.rem)+'</td><td>'+balTag(rec)+'</td></tr>';
        });
        h+='</tbody></table></div>';
      }else h+='<div class="empty">'+esc(t('No locked answers in this session.','Aucune réponse verrouillée.'))+'</div>';
      h+='</div>';
    });
    h+='</div></details>';
  });
  box.innerHTML=h;
}
function closeSessionAndLog(){
  if(!Array.isArray(S.records)||!S.records.length)return;
  if(!Array.isArray(S.logs))S.logs=[];
  const snap=snapshot();
  S.logs.unshift({ts:new Date().toISOString(),records:clone(S.records)});
  S.records=[];$('aIn').value='';$('out').innerHTML='';$('readback').innerHTML='';
  $('existing').value='0';S.existing=0;$('expected').value='';S.expected='';
  locks();render();renderLogs();showTab('logs');save();
  pushUndo(t('Session closed and logged.','Session fermée et consignée.'),snap);
}
function purgeLogs(){
  const days=intOr($('purgeDays').value,90);
  const cutoff=Date.now()-days*86400000;
  const keep=(S.logs||[]).filter(l=>new Date(l.ts).getTime()>=cutoff);
  const removed=(S.logs||[]).length-keep.length;
  if(!removed){pushUndo(t('Nothing older than '+days+' days.','Rien de plus ancien que '+days+' jours.'),snapshot());return;}
  const snap=snapshot();
  S.logs=keep;renderLogs();save();
  pushUndo(t('Purged '+removed+' session(s) older than '+days+' days.','Purge de '+removed+' session(s) de plus de '+days+' jours.'),snap);
}

