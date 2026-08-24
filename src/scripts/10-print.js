/* ===================== 10. PRINT SHEET (§4.5 measured fit) ===================== */
function psBundleLine(b,label){
  const parts=[];
  b.items.forEach(it=>{
    if(it.type==='whole')parts.push(''+esc(it.val));
    else parts.push('<span class="cut">'+esc(it.take)+'&nbsp;'+t('of','de')+'&nbsp;'+esc(it.from)+'</span>');
  });
  const peels=b.items.filter(x=>x.type==='peel');
  const last=peels[peels.length-1];
  let keep='';
  if(last&&last.pileAfter>0)keep=' <span class="keep">→ '+t('pile','pile')+' '+esc(last.pileAfter)+'</span>';
  return '<div class="ps-b'+(b.exact?' clean':'')+'"><span class="bn">'+esc(label)+'</span> '+
    parts.join('<span class="op">+</span><wbr>')+' <span class="op">=</span><span class="eq">100</span>'+keep+'</div>';
}
function heuristicScale(r,ex,exp,rejects,rowsPerCol){
  let chromeRows=9;
  if(ex>0)chromeRows+=1;
  if(rejects)chromeRows+=1;
  if(exp!==null)chromeRows+=2;
  if(r.remainder.length)chromeRows+=2;
  let scale=29/(chromeRows+rowsPerCol);
  return Math.round(Math.max(0.7,Math.min(2.2,scale))*100)/100;
}
/* A bundle line must never be clipped: a truncated count on an audit sheet is
   worse than small print. Non-breaking runs like "9 of 96" can overflow a
   narrow column, so any candidate layout that does is rejected outright. */
function psOverflows(sheet){
  const els=sheet.querySelectorAll('.ps-b');
  for(let i=0;i<els.length;i++){if(els[i].scrollWidth>els[i].clientWidth+1)return true;}
  return false;
}
function mmToPx(){const p=$('psProbe');if(!p)return 0;const w=p.getBoundingClientRect().width;return w>0?w/100:0;}
/* Binary-search the master scale so the sheet genuinely fills one page.
   Falls back to the 2.7/2.8 row-count estimate where there is no layout
   engine (e.g. under a headless test runner). */
function fitPrintSheet(fallback,fallbackCols,blocks){
  const sheet=$('printSheet');
  const px=mmToPx();
  if(!(px>0)){ /* no layout engine — fall back to the 2.7/2.8 estimate */
    sheet.style.setProperty('--ps',fallback);
    sheet.style.setProperty('--pscols',fallbackCols);
    return fallback;
  }
  const maxH=PAGE_H_MM*px*PAGE_FILL;
  const prevStyle=sheet.getAttribute('style')||'';
  sheet.style.display='block';
  sheet.style.position='absolute';
  sheet.style.left='-99999px';
  sheet.style.top='0';
  sheet.style.width=(PAGE_W_MM*px)+'px';
  /* Search over BOTH column count and scale. More columns means shorter but
     narrower rows, which wrap more and claw the height back — measuring
     rather than guessing lets that trade-off settle itself. */
  const maxCols=Math.max(1,Math.min(3,blocks||1));
  let bestScale=0,bestCols=fallbackCols;
  for(let c=1;c<=maxCols;c++){
    sheet.style.setProperty('--pscols',c);
    let lo=0.60,hi=2.40,best=0;
    for(let i=0;i<14;i++){
      const mid=(lo+hi)/2;
      sheet.style.setProperty('--ps',mid);
      const h=sheet.getBoundingClientRect().height;
      if(!(h>0)){best=0;break;}
      if(h<=maxH&&!psOverflows(sheet)){best=mid;lo=mid;}else{hi=mid;}
    }
    if(best>bestScale){bestScale=best;bestCols=c;}
  }
  sheet.setAttribute('style',prevStyle);
  if(!(bestScale>0)){
    sheet.style.setProperty('--ps',fallback);
    sheet.style.setProperty('--pscols',fallbackCols);
    return fallback;
  }
  /* floor, never round: the search guarantees `bestScale` fits, and rounding
     UP would silently break the constraint that was just solved for. */
  const out=Math.floor(bestScale*100)/100;
  sheet.style.setProperty('--ps',out);
  sheet.style.setProperty('--pscols',bestCols);
  return out;
}
function buildPrintSheet(){
  const data=LAST||render();
  const {r,ex,totBills,totBundles,exp}=data;
  const now=new Date();
  const loc=S.lang==='fr'?'fr-CA':'en-CA';
  const dateStr=now.toLocaleDateString(loc,{year:'numeric',month:'short',day:'numeric'});
  const timeStr=now.toLocaleTimeString(loc,{hour:'numeric',minute:'2-digit'});
  const bv=billVal();

  let h='<div class="ps-head"><div><h1>'+t('Cash Reserve — Bundle Sheet','Réserve — Feuille de liasses')+'</h1>'+
        '<div class="ps-denom">'+esc(denomName(S.denom))+'</div></div>'+
        '<div class="ps-meta">'+esc(dateStr)+' · '+esc(timeStr)+'<br>'+t('Value','Valeur')+': '+money(totBills*bv)+'</div></div>';
  h+='<div class="ps-stats">'+
     '<div><div class="k">'+t('Total bills','Total billets')+'</div><div class="v">'+num(totBills)+'</div></div>'+
     '<div><div class="k">'+t('Full bundles','Liasses')+'</div><div class="v">'+num(totBundles)+'</div></div>'+
     '<div><div class="k">'+t('Stacks opened','Piles entamées')+'</div><div class="v">'+num(r.breaks)+'</div></div>'+
     '<div><div class="k">'+t('Remainder','Reste')+'</div><div class="v">'+num(r.remSum)+'</div></div></div>';
  if(ex>0)h+='<p class="ps-note">'+t('Includes '+num(ex)+' pre-made full bundle(s) ('+num(ex*100)+' bills). Only the bundles below need to be built.','Comprend '+num(ex)+' liasse(s) déjà faite(s) ('+num(ex*100)+' billets). Seules les liasses ci-dessous restent à faire.')+'</p>';
  if(data.rejects)h+='<p class="ps-note">'+t('⚠ '+num(data.rejects)+' entr'+(data.rejects===1?'y was':'ies were')+' rejected on entry and are NOT included.','⚠ '+num(data.rejects)+' entrée(s) rejetée(s) à la saisie et NON incluse(s).')+'</p>';

  const gridBlocks=r.clean.length+r.chain.length;
  const cols=gridBlocks>24?3:(gridBlocks>9?2:1);
  const rowsPerCol=Math.ceil(gridBlocks/cols);

  if(r.clean.length){
    h+='<div class="ps-sectitle">'+t('Clean bundles (nothing opened)','Liasses complètes (sans ouverture)')+' — '+r.clean.length+'</div><div class="ps-grid">';
    r.clean.forEach((b,i)=>{h+=psBundleLine({items:b.map(s=>({type:'whole',val:s.val}))},t('B','L')+(i+1));});
    h+='</div>';
  }
  if(r.chain.length){
    h+='<div class="ps-sectitle">'+t('Spread the open pile','Répartir la pile ouverte')+' — '+r.chain.length+'</div><div class="ps-grid">';
    r.chain.forEach((b,i)=>{h+=psBundleLine(b,t('B','L')+(r.clean.length+i+1));});
    h+='</div>';
  }
  if(r.remainder.length){
    const remParts=r.remainder.map(x=>x.type==='pile'?('<span class="lo">'+esc(x.val)+'</span>'):(''+esc(x.val))).join('<span class="op">+</span><wbr>');
    h+='<div class="ps-sectitle">'+t('Remainder (loose bills)','Reste (billets en vrac)')+'</div>'+
       '<div class="ps-b rem"><span class="bn">'+t('Remainder','Reste')+'</span> '+remParts+' <span class="op">=</span><span class="eq">'+num(r.remSum)+'</span></div>';
  }
  if(exp!==null){
    const diff=totBills-exp;
    h+='<div class="ps-bal'+(diff===0?'':' out')+'">'+
       '<span><span class="bk">'+t('Expected','Attendu')+'</span>'+num(exp)+'</span>'+
       '<span><span class="bk">'+t('Counted','Compté')+'</span>'+num(totBills)+'</span>'+
       '<span><span class="bk">'+t('Difference','Écart')+'</span>'+(diff>0?'+':'')+num(diff)+'</span>'+
       '<span>'+(diff===0?t('✓ BALANCED','✓ ÉQUILIBRÉ'):t('✗ OUT — '+money(Math.abs(diff)*bv),'✗ ÉCART — '+money(Math.abs(diff)*bv)))+'</span></div>';
  }else{
    h+='<div class="ps-bal" style="border-color:#999;color:#555">'+t('Balance not checked — no expected count was entered.','Concordance non vérifiée — aucun nombre attendu saisi.')+'</div>';
  }
  const check=totBundles*100+r.remSum;
  h+='<div class="ps-check">'+t('Engine self-test','Autotest du moteur')+': '+num(totBundles)+' × 100 + '+num(r.remSum)+' = '+num(check)+' '+(check===totBills?'✓':'⚠')+'</div>';
  h+='<div class="ps-foot"><span>'+t('Counted by','Compté par')+': <span class="sig"></span></span><span>'+t('Verified by','Vérifié par')+': <span class="sig"></span></span></div>';
  h+='<div class="ps-build">CRBC '+VERSION+' · build '+BUILD+'</div>';

  $('printSheet').innerHTML=h;
  fitPrintSheet(heuristicScale(r,ex,exp,data.rejects,rowsPerCol),cols,gridBlocks);
}
function doPrint(){buildPrintSheet();window.print();}

