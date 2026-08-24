/* ===================== 7. RESERVE ROLL-UP ===================== */
function reserve(){
  let bills=0,value=0,bundles=0,rem=0,checked=0,out=0;
  (S.records||[]).forEach(r=>{
    const bv=(r.billVal!=null)?r.billVal:valOf(r.denom);
    bills+=r.total||0;value+=(r.value!=null?r.value:(r.total||0)*bv);
    bundles+=r.bundles||0;rem+=r.rem||0;
    if(r.expected!=null){checked++;if(r.expected!==r.total)out++;}
  });
  return{bills,value,bundles,rem,checked,out,count:(S.records||[]).length};
}

