/* ===================== 4. STORAGE (fails loudly) ===================== */
let storeOK=true, inFrame=false, prunedNote=false;
function save(){
  try{
    if($('aIn'))S.input=$('aIn').value;
    if($('denom'))S.denom=$('denom').value;
    if($('existing'))S.existing=existingCount();
    if($('expected'))S.expected=$('expected').value.trim();
    if($('purgeDays'))S.retention=intOr($('purgeDays').value,90);
    if(S.logs.length>MAXLOGS){S.logs=S.logs.slice(0,MAXLOGS);prunedNote=true;}
    localStorage.setItem(KEY,JSON.stringify(S));
    if(!storeOK){storeOK=true;banners();}
  }catch(e){ if(storeOK){storeOK=false;banners();} }
}
function load(){
  try{
    let raw=localStorage.getItem(KEY);
    if(!raw){for(const k of OLDKEYS){raw=localStorage.getItem(k);if(raw)break;}}
    Object.assign(S,JSON.parse(raw||'{}'));
  }catch(e){}
}
function probeStorage(){
  try{localStorage.setItem('crbc_probe','1');localStorage.removeItem('crbc_probe');storeOK=true;}
  catch(e){storeOK=false;}
  try{inFrame=(window.self!==window.top);}catch(e){inFrame=true;}
}
function banners(){
  const box=$('banners');if(!box)return;
  let h='';
  if(inFrame){
    h+='<div class="banner warn"><span class="bi">'+ic('alert')+'</span><div>'+
       t('This file is open inside a preview pane (SharePoint / Teams / Outlook). Printing and saving will not work here. Download the file and open it directly in Edge or Chrome.',
         'Ce fichier est ouvert dans un volet d’aperçu (SharePoint / Teams / Outlook). L’impression et la sauvegarde ne fonctionneront pas ici. Téléchargez le fichier et ouvrez-le directement dans Edge ou Chrome.')+
       '</div></div>';
  }
  if(!storeOK){
    h+='<div class="banner danger"><span class="bi">'+ic('alert')+'</span><div>'+
       t('<b>Not saving.</b> This browser is refusing to store data, so nothing you do here is being retained — closing the tab will lose it. Export a backup now.',
         '<b>Sauvegarde impossible.</b> Ce navigateur refuse d’enregistrer les données : rien n’est conservé et la fermeture de l’onglet effacera tout. Exportez une copie maintenant.')+
       '<div style="margin-top:10px"><button type="button" class="btn sm" id="bnExport">'+ic('down')+t('Export JSON backup','Exporter une copie JSON')+'</button></div></div></div>';
  }
  if(prunedNote){
    h+='<div class="banner warn"><span class="bi">'+ic('alert')+'</span><div>'+
       t('Log history reached its '+MAXLOGS+'-session cap and the oldest entries were removed. Export regularly if you need a longer record.',
         'L’historique a atteint la limite de '+MAXLOGS+' sessions et les plus anciennes ont été supprimées. Exportez régulièrement si un historique plus long est requis.')+
       '</div></div>';
  }
  box.innerHTML=h;
  const be=$('bnExport');if(be)be.onclick=exportJson;
}

