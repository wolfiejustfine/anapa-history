(()=>{
 const $=s=>document.getElementById(s);
 const notice=$('nowebgl'),tour=$('pagesTour'),movie=$('seaPreview');
 function update(){
  if(notice.hidden||!tour.hidden)return;
  movie.src='anapa-surf.mp4';
  tour.hidden=false;
  for(const item of $('allMap').children)if(item!==tour)item.inert=true;
  $('returnAtlas').textContent='← К морской прогулке'
 }
 $('anapaArchive').onclick=()=>{movie.pause();$('archiveA').click();$('returnAtlas').focus()};
 $('returnAtlas').addEventListener('click',()=>{if(!tour.hidden)$('anapaArchive').focus()});
 movie.addEventListener('keydown',e=>e.stopPropagation());
 new MutationObserver(update).observe(notice,{attributes:true,attributeFilter:['hidden']});
 update()
})();
