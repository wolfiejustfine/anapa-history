(()=>{
 const $=s=>document.getElementById(s);
 const notice=$('nowebgl'),tour=$('pagesTour'),movie=$('seaPreview');
 const start=$('seaStart');
 if(start){
  start.onclick=()=>{
   start.hidden=true;
   movie.controls=true;
   movie.focus();
   movie.play().catch(()=>{movie.controls=true});
  };
  movie.addEventListener('play',()=>{start.hidden=true;movie.controls=true});
 }
 function update(){
  if(notice.hidden||!tour.hidden)return;
  movie.src='anapa-surf.mp4?v=1892-1991';
  if(start){movie.controls=false;start.hidden=false}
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
