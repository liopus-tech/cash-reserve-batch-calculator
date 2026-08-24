/* ===================== 5. STRICT PARSER ===================== */
/* Returns {stacks:[1..100], rejects:[{tok,why}]}. Nothing is dropped silently. */
function parseInput(raw){
  const stacks=[],rejects=[];
  if(!raw)return{stacks,rejects};
  const toks=String(raw).replace(/[,;\r\n\t]+/g,' ').trim().split(/\s+/).filter(x=>x.length);
  for(const tok of toks){
    if(!/^\d+$/.test(tok)){rejects.push({tok,why:'nan'});continue;}
    if(tok.length>3){rejects.push({tok,why:'over'});continue;}
    const n=parseInt(tok,10);
    if(n>STRAP){rejects.push({tok,why:'over'});continue;}
    if(n<1){rejects.push({tok,why:'zero'});continue;}
    stacks.push(n);
  }
  return{stacks,rejects};
}
function rejectWhy(w){
  if(w==='nan')return t('not a number','n’est pas un nombre');
  if(w==='over')return t('over 100 — a strap holds at most 100 bills','plus de 100 — une liasse contient au plus 100 billets');
  return t('must be 1 to 100 — check for a stray digit','doit être de 1 à 100 — vérifier un chiffre en trop');
}
/* Auto-space is a TYPING aid: pairs digit runs but recognises 100, and leaves
   any token containing a non-digit intact so the parser can flag it. */
function formatAuto(raw){
  const trailing=/\s$/.test(raw);
  const toks=String(raw).split(/\s+/).filter(x=>x.length);
  const out=[];
  for(const tok of toks){
    if(!/^\d+$/.test(tok)){out.push(tok);continue;}
    let i=0;
    while(i<tok.length){
      if(tok.substr(i,3)==='100'){out.push('100');i+=3;}
      else{out.push(tok.substr(i,2));i+=2;}
    }
  }
  return out.join(' ')+(trailing?' ':'');
}
function existingCount(){return Math.max(0,intOr(($('existing')&&$('existing').value),0)||0);}
function expectedCount(){
  const el=$('expected');const v=el?el.value.trim():'';
  if(v==='')return null;
  if(!/^\d+$/.test(v.replace(/[\s,]/g,'')))return null;
  const n=parseInt(v.replace(/[\s,]/g,''),10);
  return Number.isFinite(n)&&n>=0?n:null;
}

