(()=>{
  if(window.gLiteURL)return;
 const $=s=>document.getElementById(s);
 const notice=$('nowebgl'),tour=$('pagesTour');
 function update(){
  if(notice.hidden||!tour.hidden)return;
  $('liteView').src='epoch-mayak-1955.jpg';
  tour.hidden=false;
  for(const item of $('allMap').children)if(item!==tour)item.inert=true;
  $('returnAtlas').textContent='← На главную'
 }
 $('anapaArchive').onclick=()=>{$('archiveA').click();$('returnAtlas').focus()};
 $('returnAtlas').addEventListener('click',()=>{if(!tour.hidden)$('anapaArchive').focus()});
 new MutationObserver(update).observe(notice,{attributes:true,attributeFilter:['hidden']});
 update()
})();
