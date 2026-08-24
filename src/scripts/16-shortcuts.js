/* ===================== 16. SHORTCUTS DIALOG (§4.6) ===================== */
let modalPrev=null;
function openShortcuts(){
  modalPrev=document.activeElement;
  const rows=[
    ['Ctrl','Enter',t('Lock in answer','Verrouiller la réponse')],
    ['Alt','↑ / ↓',t('Previous / next denomination','Dénomination précédente / suivante')],
    ['Ctrl','P',t('Print the one-page sheet','Imprimer la feuille')],
    ['←','→',t('Move between tabs','Naviguer entre les onglets')],
    ['Esc','',t('Dismiss the undo bar or this dialog','Fermer la barre d’annulation ou ce dialogue')]
  ].map(r=>'<div class="krow"><span>'+esc(r[2])+'</span><span>'+
     '<kbd>'+esc(r[0])+'</kbd>'+(r[1]?' <kbd>'+esc(r[1])+'</kbd>':'')+'</span></div>').join('');
  $('modalHost').innerHTML='<div class="modalbg" id="mbg"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="mTitle">'+
    '<h3 id="mTitle">'+esc(t('Keyboard shortcuts','Raccourcis clavier'))+'</h3>'+rows+
    '<div style="margin-top:18px;text-align:right"><button type="button" class="btn sm" id="mClose">'+esc(t('Close','Fermer'))+'</button></div></div></div>';
  const close=$('mClose');
  close.onclick=closeShortcuts;
  $('mbg').onclick=e=>{if(e.target.id==='mbg')closeShortcuts();};
  /* single focusable element, so trapping Tab is trivial */
  close.onkeydown=e=>{if(e.key==='Tab')e.preventDefault();};
  close.focus();
}
function closeShortcuts(){
  $('modalHost').innerHTML='';
  /* return focus to whatever opened it; never leave it stranded on <body> */
  const back=(modalPrev&&modalPrev.focus&&modalPrev!==document.body)?modalPrev:$('help');
  if(back&&back.focus)back.focus();
  modalPrev=null;
}
function modalOpen(){return !!$('modalHost').firstChild;}

