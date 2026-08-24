/* ===================== 8. RENDER — assist output ===================== */
function chipNum(val,kind,sub){return '<span class="chipnum'+(kind?' '+kind:'')+'"><span class="n">'+esc(val)+'</span>'+(sub?'<span class="t">'+esc(sub)+'</span>':'')+'</span>';}
function itemChip(it){
  if(it.type==='whole')return chipNum(it.val,'',t('full stack','pile pleine'));
  return chipNum(it.take,'brk',t('of the '+it.from,'de la '+it.from));
}
function bundleNarrative(b){
  const wholes=b.items.filter(x=>x.type==='whole');
  const peels=b.items.filter(x=>x.type==='peel');
  let parts=[];
  if(wholes.length)parts.push(t('add ','ajouter ')+wholes.map(w=>'<b>'+esc(w.val)+'</b>').join(', '));
  peels.forEach(p=>{
    if(p.opened)parts.push(t('open the <b>'+esc(p.from)+'</b> pile and take <b>'+esc(p.take)+'</b>','entamer la pile de <b>'+esc(p.from)+'</b> et prendre <b>'+esc(p.take)+'</b>'));
    else parts.push(t('take <b>'+esc(p.take)+'</b> from the open pile','prendre <b>'+esc(p.take)+'</b> de la pile ouverte'));
  });
  let s=parts.join(' • ');
  const last=peels[peels.length-1];
  if(last){ s+= last.pileAfter>0 ? ' → '+t('<b>'+esc(last.pileAfter)+'</b> left in the open pile','<b>'+esc(last.pileAfter)+'</b> restant dans la pile ouverte')
                                 : ' → '+t('open pile used up','pile ouverte épuisée'); }
  else if(b.exact) s+=' → '+t('closes exactly, nothing opened','se ferme exactement, rien d’entamé');
  return s;
}
function renderReadback(p){
  const box=$('readback');if(!box)return;
  let h='';
  if(p.stacks.length){
    const tot=p.stacks.reduce((a,b)=>a+b,0);
    h+='<div class="rbhead">'+t(num(p.stacks.length)+' stack(s) read · '+num(tot)+' bills','Lecture de '+num(p.stacks.length)+' pile(s) · '+num(tot)+' billets')+'</div>';
    h+='<div class="chips">'+p.stacks.map(v=>'<span class="stackchip">'+esc(v)+'</span>').join('')+'</div>';
  }
  if(p.rejects.length){
    h+='<div class="rejects"><div>'+ic('alert')+' '+t(num(p.rejects.length)+' entr'+(p.rejects.length===1?'y':'ies')+' ignored — not counted in any total below:',
        num(p.rejects.length)+' entrée(s) ignorée(s) — non comptée(s) dans les totaux ci-dessous :')+'</div><ul>';
    p.rejects.slice(0,12).forEach(r=>{h+='<li><span class="rt">'+esc(r.tok)+'</span>'+esc(rejectWhy(r.why))+'</li>';});
    if(p.rejects.length>12)h+='<li>'+t('…and '+num(p.rejects.length-12)+' more','…et '+num(p.rejects.length-12)+' de plus')+'</li>';
    h+='</ul></div>';
  }
  box.innerHTML=h;
}
function renderBalance(totBills,r,ex){
  const exp=expectedCount();
  const bv=billVal();
  if(exp===null){
    const check=(r.bundleCount+ex)*100+r.remSum;
    return '<div class="balance none"><div class="baltitle"><span class="bic">'+ic('minus')+'</span>'+
      t('Balance not checked','Concordance non vérifiée')+'</div>'+
      '<div class="balnote">'+t('Enter the expected bill count above to verify this denomination against the day’s records. Without it, nothing below has been checked against an independent figure.',
        'Saisir le nombre de billets attendu ci-dessus pour vérifier cette dénomination par rapport aux registres de la journée. Sans cela, rien ci-dessous n’a été comparé à un chiffre indépendant.')+
      '<br><span style="opacity:.8">'+t('Engine self-test','Autotest du moteur')+': '+num(r.bundleCount+ex)+' × 100 + '+num(r.remSum)+' = '+num(check)+
      (check===totBills?t(' OK',' OK'):t(' MISMATCH',' NON CONCORDANT'))+'</span></div></div>';
  }
  const diff=totBills-exp;
  const cls=diff===0?'ok':'out';
  const title=diff===0?t('Balanced','Équilibré'):t('Out of balance','Écart détecté');
  let h='<div class="balance '+cls+'"><div class="baltitle"><span class="bic">'+ic(diff===0?'check':'alert')+'</span>'+title+'</div><div class="balrow">'+
    '<div><small>'+t('Expected','Attendu')+'</small><b>'+num(exp)+'</b></div>'+
    '<div><small>'+t('Counted','Compté')+'</small><b>'+num(totBills)+'</b></div>'+
    '<div><small>'+t('Difference','Écart')+'</small><b>'+(diff>0?'+':'')+num(diff)+'</b></div></div>';
  if(diff!==0){
    const a=Math.abs(diff);
    let note=t((diff<0?'Short ':'Over by ')+num(a)+' bill(s) — '+money(a*bv)+'.',
               (diff<0?'Manque ':'Excédent de ')+num(a)+' billet(s) — '+money(a*bv)+'.');
    const hints=[];
    if(a%100===0)hints.push(t(a/100+' full bundle(s)','soit '+(a/100)+' liasse(s) complète(s)'));
    if(a<=100)hints.push(t('could be a single mis-keyed stack','pourrait être une seule pile mal saisie'));
    if(hints.length)note+=' ('+hints.join(' · ')+')';
    h+='<div class="balnote">'+esc(note)+'</div>';
  }else{
    h+='<div class="balnote">'+t('Counted total matches the expected figure for '+denomName(S.denom)+'.',
        'Le total compté correspond au chiffre attendu pour '+denomName(S.denom)+'.')+'</div>';
  }
  return h+'</div>';
}

let LAST=null, srTimer=null;
function render(){
  const inEl=$('aIn'),outEl=$('out');if(!inEl||!outEl)return{r:null};
  const p=parseInput(inEl.value);
  renderReadback(p);
  const r=solve(p.stacks);
  const ex=existingCount();
  const totBills=r.total+ex*100;
  const totBundles=r.bundleCount+ex;
  const exp=expectedCount();
  LAST={r,ex,totBills,totBundles,exp,rejects:p.rejects.length,stacks:p.stacks.slice()};

  const bv=billVal();
  const en=$('existingNote');if(en)en.textContent=ex>0?t('= '+num(ex*100)+' bills','= '+num(ex*100)+' billets'):'';
  const xn=$('expectedNote');
  if(xn)xn.textContent=exp===null?t('leave blank to skip','laisser vide pour ignorer'):'= '+money(exp*bv);

  let h='<div class="sum">'+
    '<div><small>'+t('Total bills','Total billets')+'</small><b>'+num(totBills)+'</b></div>'+
    '<div><small>'+t('Value','Valeur')+'</small><b>'+money(totBills*bv)+'</b></div>'+
    '<div><small>'+t('Bundles','Liasses')+'</small><b>'+num(totBundles)+'</b></div>'+
    '<div><small>'+t('Stacks opened','Piles entamées')+'</small><b>'+num(r.breaks)+'</b></div>'+
    '<div><small>'+t('Remainder','Reste')+'</small><b>'+num(r.remSum)+'</b></div></div>';

  h+=renderBalance(totBills,r,ex);

  if(ex>0){
    h+='<div class="premade"><span class="pm-ic">'+ic('check')+'</span><div>'+
       t('<b>'+num(ex)+'</b> full bundle(s) already made are included in the totals ('+num(ex*100)+' bills). Only the bundles below need to be built.',
         '<b>'+num(ex)+'</b> liasse(s) complète(s) déjà faites sont incluses dans les totaux ('+num(ex*100)+' billets). Seules les liasses ci-dessous restent à faire.')+'</div></div>';
  }
  h+='<p class="muted">'+t('Whole-stack 100s are made first with nothing opened. Then the biggest stack is opened and spread across bundles — topped with whole stacks and peeled a little at a time — until it is used up, before the next stack is opened.',
       'Les 100 faits de piles entières ne demandent aucune ouverture. Ensuite la plus grosse pile est entamée et répartie sur plusieurs liasses — complétée par des piles entières et prélevée peu à peu — jusqu’à épuisement, avant d’entamer la pile suivante.')+'</p>';

  if(r.clean.length){
    h+='<h3>'+t('Clean bundles — nothing opened','Liasses complètes — sans ouverture')+' <span class="count">'+r.clean.length+'</span></h3>';
    r.clean.forEach((b,i)=>{
      h+='<div class="bundle clean"><div class="bhead"><span class="bnum">'+t('Bundle','Liasse')+' '+(i+1)+'</span>'+
         '<span class="pill clean">'+ic('check')+t('no cut','sans coupe')+'</span></div>';
      h+='<div class="combo">'+b.map(s=>chipNum(s.val,'',t('full stack','pile pleine'))).join('<span class="plus">+</span>')+'<span class="plus">=</span><span class="eq ok">100</span></div></div>';
    });
  }
  if(r.chain.length){
    h+='<h3>'+t('Spread the open pile — top to bottom','Répartir la pile ouverte — de haut en bas')+' <span class="count">'+r.chain.length+'</span></h3>';
    r.chain.forEach((b,i)=>{
      const nStr=t('Bundle','Liasse')+' '+(r.clean.length+i+1);
      const peels=b.items.filter(x=>x.type==='peel');
      const opened=peels.some(p2=>p2.opened);
      const last=peels[peels.length-1];
      const pill=b.exact?'<span class="pill clean">'+ic('check')+t('no cut','sans coupe')+'</span>'
                :opened?'<span class="pill chainb">'+t('open a stack','entame une pile')+'</span>'
                       :'<span class="pill chainb">'+t('from open pile','de la pile ouverte')+'</span>';
      h+='<div class="bundle chainb"><div class="bhead"><span class="bnum">'+nStr+'</span>'+pill+'</div>';
      h+='<div class="combo">'+b.items.map(itemChip).join('<span class="plus">+</span>')+'<span class="plus">=</span><span class="eq ok">100</span></div>';
      h+='<div class="say">'+bundleNarrative(b)+'</div>';
      if(last&&last.pileAfter>0)h+='<div class="keepflow">'+ic('arrow')+t('the ','le ')+'<b style="margin:0 3px">'+esc(last.pileAfter)+'</b>'+t(' open pile continues to the next bundle',' de pile ouverte continue à la prochaine liasse')+'</div>';
      h+='</div>';
    });
  }
  if(r.remainder.length){
    h+='<div class="bundle rem"><div class="bhead"><span class="bnum">'+t('Remainder','Reste')+'</span><span class="pill rem">'+t('loose bills','billets en vrac')+'</span></div>';
    h+='<div class="combo">'+r.remainder.map(x=>chipNum(x.val,x.type==='pile'?'carry':'',x.type==='pile'?t('open pile','pile ouverte'):t('full stack','pile pleine'))).join('<span class="plus">+</span>')+'<span class="plus">=</span><span class="eq warn">'+num(r.remSum)+'</span></div></div>';
  }
  outEl.innerHTML=h;

  clearTimeout(srTimer);
  srTimer=setTimeout(()=>{
    const sr=$('srSummary');if(!sr)return;
    let msg=t(num(totBills)+' bills, '+num(totBundles)+' bundles, '+num(r.remSum)+' loose, '+num(r.breaks)+' stacks opened.',
              num(totBills)+' billets, '+num(totBundles)+' liasses, '+num(r.remSum)+' en vrac, '+num(r.breaks)+' piles entamées.');
    if(p.rejects.length)msg=t(num(p.rejects.length)+' entries ignored. ','')+msg;
    if(exp!==null)msg+=' '+(totBills===exp?t('Balanced.','Équilibré.'):t('Out of balance by '+num(totBills-exp)+'.','Écart de '+num(totBills-exp)+'.'));
    sr.textContent=msg;
  },700);

  cards();pips();save();
  return LAST;
}

