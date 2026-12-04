(()=>{
 // Extra decorative bouquets, placed diagonally opposite the template's own flowers.
 // Each drifts with the same motion as the template's flowers (xfFloat in extra-florals.css).
 const SPRAY='/images/themes/minimalism-dark-red/flower2-decoration.webp';
 const PEONY='/images/themes/minimalism-dark-red/peony-bouquet.png';
 const sectionWithHeading=re=>{
  const h=[...document.querySelectorAll('h2,h3')].find(e=>re.test(e.textContent.replace(/\s+/g,' ').toLocaleUpperCase('vi')));
  return h?.closest('section');
 };
 const add=(host,key,src,delay)=>{
  if(!host||host.querySelector(`.xf--${key}`))return;
  const wrap=document.createElement('span');wrap.className=`xf xf--${key}`;wrap.setAttribute('aria-hidden','true');
  const drift=document.createElement('span');drift.className='xf__drift';drift.style.animationDelay=delay;
  const img=document.createElement('img');img.src=src;img.alt='';img.decoding='async';img.loading='lazy';
  drift.append(img);wrap.append(drift);host.append(wrap);
 };
 const update=()=>{
  add(document.querySelector('.wedding-map .wm-panel'),'map',PEONY,'.4s');
  add(sectionWithHeading(/THÔNG TIN TIỆC CƯỚI/),'banquet',SPRAY,'1.1s');
  add(sectionWithHeading(/THÔNG TIN LỄ CƯỚI/),'ceremony',PEONY,'.7s');
 };
 new MutationObserver(update).observe(document.documentElement,{childList:true,subtree:true});
 update();
})();
