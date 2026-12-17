/* Opening effect for "Mở thiệp": a light burst with gold sparks and petals from the button,
   then a warm veil that covers the switch from the cover to the invitation and fades away. */
(()=>{'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
document.addEventListener('click',event=>{
 const link=event.target.closest?.('.cover-stage .cover-content a');
 if(!link||reduced.matches||document.querySelector('.open-burst'))return;
 const box=link.getBoundingClientRect(),layer=document.createElement('div');
 layer.className='open-burst';layer.setAttribute('aria-hidden','true');
 layer.style.setProperty('--x',box.left+box.width/2+'px');layer.style.setProperty('--y',box.top+box.height/2+'px');
 layer.innerHTML='<span class="ob-veil"></span><span class="ob-glow"></span><span class="ob-ring"></span><span class="ob-ring ob-ring-late"></span>';
 const reach=Math.max(innerWidth,innerHeight);
 for(let i=0;i<36;i++){
  const piece=document.createElement('i'),angle=Math.random()*Math.PI*2,distance=reach*(.18+Math.random()*.42);
  piece.className=i%3===0?'ob-petal':'ob-spark';
  piece.style.setProperty('--dx',(Math.cos(angle)*distance).toFixed(0)+'px');
  piece.style.setProperty('--dy',(Math.sin(angle)*distance-reach*.08).toFixed(0)+'px');
  piece.style.setProperty('--s',(.55+Math.random()*.9).toFixed(2));
  piece.style.setProperty('--r',Math.round(180+Math.random()*360)+'deg');
  piece.style.animationDelay=Math.round(Math.random()*220)+'ms';
  layer.append(piece);
 }
 document.body.append(layer);
 setTimeout(()=>layer.remove(),2800);
},true);
})();
