/* ===================== 18. INIT ===================== */
function init(){
  probeStorage();
  load();
  if(!Array.isArray(S.records))S.records=[];
  if(!Array.isArray(S.logs))S.logs=[];
  if(!S.activeTab)S.activeTab='assist';
  if(S.autoSpace===undefined)S.autoSpace=true;
  if(S.existing===undefined)S.existing=0;
  if(S.expected===undefined)S.expected='';
  if(!S.retention)S.retention=90;
  /* 2.9: the old layout setting is retired; a narrow saved layout maps to
     compact density, everything else to comfortable. */
  if(S.density!=='compact'&&S.density!=='comfortable')S.density=(S.layout==='mobile')?'compact':'comfortable';
  delete S.layout;
  if(!B.some(b=>b[0]===S.denom))S.denom='POLY5';

  B.forEach(b=>{const o=document.createElement('option');o.value=b[0];o.textContent=S.lang==='fr'?b[2]:b[1];$('denom').appendChild(o);});
  $('denom').value=S.denom;
  $('aIn').value=S.input||'';
  $('existing').value=S.existing||0;
  $('expected').value=S.expected||'';
  $('purgeDays').value=String(S.retention);

  $('start').onclick=()=>{render();$('aIn').focus();};
  $('lock').onclick=lock;
  $('clear').onclick=()=>{
    if(!$('aIn').value && existingCount()===0 && expectedCount()===null)return;
    const snap=snapshot();
    $('aIn').value='';$('out').innerHTML='';$('readback').innerHTML='';
    $('existing').value='0';S.existing=0;$('expected').value='';S.expected='';
    render();save();
    pushUndo(t('Assist cleared.','Assistant effacé.'),snap);
  };
  $('print').onclick=doPrint;
  $('closeSession').onclick=closeSessionAndLog;
  $('expCsv').onclick=exportCsv;
  $('expJson').onclick=exportJson;
  $('impBtn').onclick=()=>$('impFile').click();
  $('impFile').onchange=e=>{
    const f=e.target.files&&e.target.files[0];if(!f)return;
    const rd=new FileReader();
    rd.onload=()=>{importJson(String(rd.result||''));e.target.value='';};
    rd.onerror=()=>{window.alert(t('Could not read that file.','Impossible de lire ce fichier.'));e.target.value='';};
    rd.readAsText(f);
  };
  $('purge').onclick=purgeLogs;
  $('purgeDays').onchange=()=>{S.retention=intOr($('purgeDays').value,90);save();};

  $('assistTab').onclick=()=>showTab('assist');
  $('logsTab').onclick=()=>{renderLogs();showTab('logs');};
  const tabs=[$('assistTab'),$('logsTab')];
  tabs.forEach(btn=>btn.onkeydown=e=>{
    const i=tabs.indexOf(e.currentTarget);let j=-1;
    if(e.key==='ArrowRight'||e.key==='ArrowDown')j=(i+1)%tabs.length;
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp')j=(i-1+tabs.length)%tabs.length;
    else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;
    if(j<0)return;e.preventDefault();tabs[j].focus();tabs[j].click();
  });

  $('dComfort').onclick=()=>{S.density='comfortable';view();save();};
  $('dCompact').onclick=()=>{S.density='compact';view();save();};
  $('theme').onclick=()=>{S.theme=S.theme==='dark'?'light':'dark';view();save();};
  $('help').onclick=openShortcuts;
  $('lang').onclick=()=>{
    S.lang=S.lang==='en'?'fr':'en';
    Array.from($('denom').options).forEach((o,i)=>o.textContent=S.lang==='fr'?B[i][2]:B[i][1]);
    view();render();locks();renderLogs();save();
  };
  $('autoSpace').onclick=()=>{
    S.autoSpace=!S.autoSpace;
    $('autoSpace').classList.toggle('on',S.autoSpace);
    $('autoSpace').setAttribute('aria-checked',S.autoSpace?'true':'false');
    save();
  };
  $('aIn').oninput=onInput;
  $('existing').oninput=()=>{S.existing=existingCount();render();save();};
  $('expected').oninput=()=>{S.expected=$('expected').value.trim();render();save();};
  $('denom').onchange=()=>{S.denom=$('denom').value;render();save();};

  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){ if(modalOpen()){e.preventDefault();closeShortcuts();return;} if(UNDO)hideToast(); return; }
    if(modalOpen())return;
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!$('assist').classList.contains('hidden')){e.preventDefault();lock();return;}
    if(e.altKey&&(e.key==='ArrowUp'||e.key==='ArrowDown')){e.preventDefault();stepDenom(e.key==='ArrowUp'?-1:1);return;}
    if(e.key==='?'&&e.target===document.body){e.preventDefault();openShortcuts();}
  });

  window.onbeforeprint=buildPrintSheet;
  locks();renderLogs();view();render();
}
