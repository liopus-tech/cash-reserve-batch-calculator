/* ===================== 11. UNDO ===================== */
let UNDO=null,undoTimer=null;
function snapshot(){
  return{records:clone(S.records||[]),logs:clone(S.logs||[]),
    input:$('aIn')?$('aIn').value:'',existing:$('existing')?$('existing').value:'0',
    expected:$('expected')?$('expected').value:'',denom:$('denom')?$('denom').value:S.denom};
}
function pushUndo(label,snap){
  UNDO={label,snap};
  const box=$('toast');
  box.innerHTML='<span>'+esc(label)+'</span>'+
    '<button type="button" class="tbtn" id="undoBtn">'+ic('undo')+esc(t('Undo','Annuler'))+'</button>'+
    '<button type="button" class="tclose" id="toastX" aria-label="'+esc(t('Dismiss','Fermer'))+'">'+ic('x')+'</button>';
  $('undoBtn').onclick=applyUndo;
  $('toastX').onclick=hideToast;
  box.classList.add('show');
  clearTimeout(undoTimer);
  undoTimer=setTimeout(hideToast,10000);
}
function hideToast(){$('toast').classList.remove('show');UNDO=null;clearTimeout(undoTimer);}
function applyUndo(){
  if(!UNDO)return;
  const s=UNDO.snap;
  S.records=clone(s.records);S.logs=clone(s.logs);
  if($('aIn'))$('aIn').value=s.input;
  if($('existing'))$('existing').value=s.existing;
  if($('expected'))$('expected').value=s.expected;
  if($('denom')&&B.some(b=>b[0]===s.denom)){$('denom').value=s.denom;S.denom=s.denom;}
  hideToast();locks();renderLogs();render();save();
}

