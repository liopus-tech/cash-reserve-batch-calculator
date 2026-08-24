/* ===================== 12. LOCKED ROWS ===================== */
function balTag(rec){
  if(rec.expected==null)return '<span class="tag na">'+esc(t('not checked','non vérifié'))+'</span>';
  const d=(rec.total||0)-rec.expected;
  if(d===0)return '<span class="tag ok">'+ic('check')+esc(t('balanced','équilibré'))+'</span>';
  return '<span class="tag out">'+ic('alert')+(d>0?'+':'')+num(d)+'</span>';
}
function locks(){
  const tb=$('locks'),tf=$('locksFoot');if(!tb)return;
  tb.innerHTML='';if(tf)tf.innerHTML='';
  if(!S.records.length){
    tb.innerHTML='<tr><td colspan="7" class="muted" style="cursor:default">'+esc(t('No locked answers yet.','Aucune réponse verrouillée.'))+'</td></tr>';
    cards();pips();return;
  }
  S.records.forEach((rec,idx)=>{
    const bv=(rec.billVal!=null)?rec.billVal:valOf(rec.denom);
    const val=rec.value!=null?rec.value:(rec.total||0)*bv;
    const tr=document.createElement('tr');
    tr.setAttribute('data-row','1');
    tr.tabIndex=0;
    tr.innerHTML='<td>'+esc(denomName(rec.denom))+'</td><td>'+num(rec.total)+'</td><td>'+money(val)+'</td>'+
      '<td>'+num(rec.bundles)+'</td><td>'+num(rec.rem)+'</td><td>'+balTag(rec)+'</td>'+
      '<td><button type="button" class="xbtn" title="'+esc(t('Delete','Supprimer'))+'" aria-label="'+esc(t('Delete ','Supprimer ')+denomName(rec.denom))+'">'+ic('trash')+'</button></td>';
    tr.querySelector('.xbtn').onclick=e=>{
      e.stopPropagation();
      const snap=snapshot();
      S.records.splice(idx,1);
      locks();save();
      pushUndo(t('Deleted '+denomName(rec.denom)+'.','Suppression de '+denomName(rec.denom)+'.'),snap);
    };
    const open=()=>{
      $('denom').value=rec.denom;S.denom=rec.denom;
      $('existing').value=rec.existing||0;S.existing=rec.existing||0;
      $('expected').value=rec.expected==null?'':String(rec.expected);
      $('aIn').value=rec.input||'';render();save();
      $('aIn').focus();
    };
    tr.onclick=open;
    tr.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}};
    tb.appendChild(tr);
  });
  if(tf){
    const R=reserve();
    tf.innerHTML='<tr><td>'+esc(t('Reserve total','Total de la réserve'))+'</td><td>'+num(R.bills)+'</td><td>'+money(R.value)+
      '</td><td>'+num(R.bundles)+'</td><td>'+num(R.rem)+'</td><td>'+
      (R.checked?(R.out===0?'<span class="tag ok">'+ic('check')+esc(t('all balanced','tout équilibré'))+'</span>'
                           :'<span class="tag out">'+ic('alert')+num(R.out)+' '+esc(t('out','écart(s)'))+'</span>')
                :'<span class="tag na">'+esc(t('not checked','non vérifié'))+'</span>')+'</td><td></td></tr>';
  }
  cards();pips();
}
function lock(){
  const input=$('aIn').value.trim();if(!input)return;
  const p=parseInput(input);
  if(!p.stacks.length)return;
  if(p.rejects.length){
    const ok=window.confirm(t(p.rejects.length+' entry/entries were rejected and are NOT counted:\n\n'+
        p.rejects.slice(0,10).map(r=>'  '+r.tok+'  ('+rejectWhy(r.why)+')').join('\n')+
        '\n\nLock this answer anyway?',
        p.rejects.length+' entrée(s) rejetée(s) et NON comptée(s) :\n\n'+
        p.rejects.slice(0,10).map(r=>'  '+r.tok+'  ('+rejectWhy(r.why)+')').join('\n')+
        '\n\nVerrouiller quand même ?'));
    if(!ok)return;
  }
  const x=render();
  S.records.push({
    ts:new Date().toISOString(),
    denom:$('denom').value,billVal:billVal(),
    input,stacks:p.stacks.join(' '),
    existing:x.ex,total:x.totBills,value:x.totBills*billVal(),
    bundles:x.totBundles,rem:x.r.remSum,breaks:x.r.breaks,
    expected:x.exp,rejects:p.rejects.length
  });
  $('aIn').value='';$('out').innerHTML='';$('readback').innerHTML='';
  $('existing').value='0';S.existing=0;
  $('expected').value='';S.expected='';
  locks();render();save();
  $('aIn').focus();
}

