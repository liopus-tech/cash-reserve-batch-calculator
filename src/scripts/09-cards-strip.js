/* ===================== 9. HERO CARDS + DENOMINATION STRIP ===================== */
function cards(){
  const R=reserve();
  const inProg=LAST?LAST.totBills*billVal():0;
  $('vRes').textContent=money(R.value);
  $('vResBills').textContent=num(R.bills);
  $('vResBundles').textContent=num(R.bundles);
  $('sRes').textContent=inProg>0?t('+ '+money(inProg)+' in progress (not yet locked)','+ '+money(inProg)+' en cours (non verrouillé)'):
    (R.count?t(num(R.count)+' denomination(s) locked',num(R.count)+' dénomination(s) verrouillée(s)'):t('Nothing locked yet','Rien de verrouillé'));
  $('sResBills').textContent=R.count?t('across '+num(R.count)+' denomination(s)','sur '+num(R.count)+' dénomination(s)'):'';
  $('sResBundles').textContent=R.rem?t('+ '+num(R.rem)+' loose','+ '+num(R.rem)+' en vrac'):'';

  const card=$('cardBal'),v=$('vBal'),s=$('sBal');
  card.className='card';v.className='value sm';
  if(!R.checked){
    v.innerHTML='—';
    s.textContent=t('No expected counts entered','Aucun nombre attendu saisi');
  }else if(R.out===0){
    card.className='card ok';v.className='value sm good';
    v.innerHTML=ic('check')+esc(t('Balanced','Équilibré'));
    s.textContent=t(num(R.checked)+' of '+num(R.count)+' checked',num(R.checked)+' sur '+num(R.count)+' vérifiée(s)');
  }else{
    card.className='card out';v.className='value sm bad';
    v.innerHTML=ic('alert')+esc(t(num(R.out)+' out',num(R.out)+' écart(s)'));
    s.textContent=t(num(R.checked)+' of '+num(R.count)+' checked',num(R.checked)+' sur '+num(R.count)+' vérifiée(s)');
  }
}
/* Denomination progress strip — at a glance: what is done, what balances,
   what is left. Clicking a pip switches to that denomination. */
function pips(){
  const box=$('pips');if(!box)return;
  const recs=S.records||[];
  let done=0,h='';
  B.forEach(b=>{
    const rec=recs.find(r=>r.denom===b[0]);
    let cls='pip';
    if(rec){done++;cls+=(rec.expected!=null&&rec.expected!==rec.total)?' out':' done';}
    if(b[0]===S.denom)cls+=' active';
    const full=S.lang==='fr'?b[2]:b[1];
    h+='<button type="button" class="'+cls+'" data-denom="'+esc(b[0])+'" title="'+esc(full)+'" aria-label="'+esc(full)+'">'+
       '<span class="dot" aria-hidden="true"></span>'+esc(denomShort(b[0]))+'</button>';
  });
  box.innerHTML=h;
  Array.from(box.querySelectorAll('.pip')).forEach(el=>{
    el.onclick=()=>{const c=el.getAttribute('data-denom');$('denom').value=c;S.denom=c;render();save();};
  });
  const pct=B.length?Math.round(done/B.length*100):0;
  const bar=$('stripBar');if(bar)bar.style.width=pct+'%';
  const cnt=$('stripCount');if(cnt)cnt.textContent=done+' / '+B.length;
}

