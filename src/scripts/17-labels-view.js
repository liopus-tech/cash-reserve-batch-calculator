/* ===================== 17. LABELS / VIEW ===================== */
function labels(){
  const dark=S.theme==='dark';
  $('theme').innerHTML=ic(dark?'sun':'moon')+esc(dark?t('Light mode','Mode clair'):t('Dark mode','Mode sombre'));
  $('lang').textContent=S.lang==='fr'?'EN':'FR';
  $('lang').setAttribute('aria-label',S.lang==='fr'?'Switch to English':'Passer en français');
  $('help').innerHTML=ic('help')+esc(t('Shortcuts','Raccourcis'));
  $('dComfort').textContent=t('Comfortable','Confortable');
  $('dCompact').textContent=t('Compact','Compact');
  $('densityGroup').setAttribute('aria-label',t('Density','Densité'));
  $('brandTitle').textContent=t('CRBC '+VERSION+' — Cash Reserve Batch Calculator','CRBC '+VERSION+' — Calculateur de liasses de la réserve');
  $('brandSub').textContent=t('Cash Reserve workflow tool','Outil de flux de la réserve');
  $('byline').textContent=t('CRBC '+VERSION+' — By Liam Perreault','CRBC '+VERSION+' — Par Liam Perreault');
  $('lblRes').textContent=t('Reserve total value','Valeur totale de la réserve');
  $('lblResBills').textContent=t('Reserve bills','Billets de la réserve');
  $('lblResBundles').textContent=t('Reserve bundles','Liasses de la réserve');
  $('lblBal').textContent=t('Balance','Concordance');
  $('stripTitle').textContent=t('Denominations','Dénominations');
  $('start').innerHTML=ic('play')+esc(t('Start Bundle Assist','Démarrer'));
  $('lock').innerHTML=ic('lock')+esc(t('Lock in answer','Verrouiller'));
  $('clear').innerHTML=ic('eraser')+esc(t('Clear Assist','Effacer'));
  $('print').innerHTML=ic('printer')+esc(t('Print 1 page','Imprimer 1 page'));
  $('closeSession').innerHTML=ic('archive')+esc(t('Close Session & Log','Fermer et consigner'));
  $('expCsv').innerHTML=ic('down')+esc(t('Export CSV','Exporter CSV'));
  $('expJson').innerHTML=ic('down')+esc(t('Export JSON (backup)','Exporter JSON (copie)'));
  $('impBtn').innerHTML=ic('up')+esc(t('Import backup','Importer une copie'));
  $('purge').innerHTML=ic('trash')+esc(t('Purge older logs','Purger les anciens journaux'));
  $('assistHeading').textContent=t('Bundle Assist','Assistant liasses');
  $('helpText').innerHTML=t('Enter every physical stack once, then press Start. The assistant makes whole-stack 100s first, then <b>opens the biggest stack and spreads it across bundles until it is used up</b> before opening the next one — the fewest stacks opened, and easiest to handle.','Saisir chaque pile physique une seule fois, puis appuyer sur Démarrer. L’assistant fait d’abord les 100 avec des piles entières, puis <b>entame la plus grosse pile et la répartit sur plusieurs liasses jusqu’à épuisement</b> avant d’entamer la suivante — le moins de piles entamées, et le plus simple à manipuler.');
  $('denomLabel').textContent=t('Denomination','Dénomination');
  $('existingLabel').textContent=t('Full bundles already made','Liasses complètes déjà faites');
  $('expectedLabel').textContent=t('Expected bills (optional)','Billets attendus (facultatif)');
  $('entryLabel').textContent=t('Number entry','Saisie des nombres');
  $('aInLabel').textContent=t('Stack counts','Nombres des piles');
  $('autoSpaceTxt').textContent=t('Auto-space every 2 digits','Espace auto tous les 2 chiffres');
  $('entryHint').innerHTML=t('Tip: with auto-space on, press the spacebar after a single-digit stack (e.g. <b>6</b>) to enter it on its own. A full stack of <b>100</b> can be typed directly.','Astuce : avec l’espace auto, appuyez sur la barre d’espace après une pile à un seul chiffre (ex. <b>6</b>) pour la saisir seule. Une pile complète de <b>100</b> peut être saisie directement.');
  $('lockedHeading').textContent=t('Locked Bundle Assist Answers','Réponses verrouillées');
  $('thDenom').textContent=t('Denomination','Dénomination');$('thBills').textContent=t('Bills','Billets');
  $('thValue').textContent=t('Value','Valeur');$('thBundles').textContent=t('Bundles','Liasses');
  $('thRem').textContent=t('Remainder','Reste');$('thBalance').textContent=t('Balance','Concordance');
  $('thAct').textContent=t('Actions','Actions');
  $('assistTab').textContent=t('Bundle Assist','Assistant liasses');$('logsTab').textContent=t('Logs','Journaux');
  $('logsHeading').textContent=t('Logs','Journaux');
  $('logsHelp').textContent=t('Click a date to view everything logged that day.','Cliquer sur une date pour voir tout ce qui a été consigné cette journée.');
  $('purgeLabel').textContent=t('Retention (days)','Conservation (jours)');
  document.querySelector('.tabbar').setAttribute('aria-label',t('Sections','Sections'));
}
function showTab(name){
  S.activeTab=name;
  const isA=name==='assist';
  $('assist').classList.toggle('hidden',!isA);
  $('logsPanel').classList.toggle('hidden',isA);
  $('assistTab').className='tabbtn '+(isA?'active':'');
  $('logsTab').className='tabbtn '+(isA?'':'active');
  $('assistTab').setAttribute('aria-selected',isA?'true':'false');
  $('logsTab').setAttribute('aria-selected',isA?'false':'true');
  $('assistTab').tabIndex=isA?0:-1;
  $('logsTab').tabIndex=isA?-1:0;
  save();
}
function view(){
  document.body.className=(S.theme==='dark'?'dark':'');
  document.body.setAttribute('data-density',S.density);
  document.documentElement.lang=S.lang;
  $('dComfort').className='segbtn '+(S.density==='comfortable'?'active':'');
  $('dCompact').className='segbtn '+(S.density==='compact'?'active':'');
  $('dComfort').setAttribute('aria-pressed',S.density==='comfortable'?'true':'false');
  $('dCompact').setAttribute('aria-pressed',S.density==='compact'?'true':'false');
  $('autoSpace').classList.toggle('on',S.autoSpace);
  $('autoSpace').setAttribute('aria-checked',S.autoSpace?'true':'false');
  labels();showTab(S.activeTab||'assist');banners();pips();
}

