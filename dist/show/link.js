/* The invitation's doorway to the photo show: one button under the album. */
(()=>{'use strict';
 const back=location.hash==='#anh-cuoi';let returned=false;
 function album(){const next=document.querySelector('[data-invitation="open"] button[aria-label="Next photo"]');return next?.closest('.flex-col.items-center')||null;}
 function add(){
  const section=album();if(!section)return;
  if(!section.querySelector('.show-link')){
   const link=document.createElement('a');link.className='show-link';link.href='/show/';
   link.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6L19 12z"/></svg><span>Xem trình diễn ảnh cưới</span>';
   section.append(link);
  }
  // Guests coming back from the show land on the album they left.
  if(back&&!returned){returned=true;const go=()=>section.scrollIntoView({block:'center',behavior:'instant'});let moved=false;for(const e of ['wheel','touchstart','keydown'])addEventListener(e,()=>{moved=true;},{once:true,passive:true});
   requestAnimationFrame(go);for(const wait of [350,1100])setTimeout(()=>{if(!moved)go();},wait);}
 }
 new MutationObserver(add).observe(document.documentElement,{childList:true,subtree:true});add();
})();
