/* ===================== 15. INPUT ===================== */
function onInput(e){
  const it=e&&e.inputType?String(e.inputType):'';
  const pasted=(it.indexOf('insertFromPaste')>=0||it.indexOf('insertFromDrop')>=0);
  if(S.autoSpace&&!pasted){
    const el=$('aIn');const atEnd=(el.selectionStart===el.value.length);
    const f=formatAuto(el.value);
    if(f!==el.value){el.value=f;if(atEnd){el.selectionStart=el.selectionEnd=el.value.length;}}
  }
  render();save();
}
function stepDenom(dir){
  const i=B.findIndex(b=>b[0]===S.denom);
  const j=(i+dir+B.length)%B.length;
  S.denom=B[j][0];$('denom').value=S.denom;render();save();
}

