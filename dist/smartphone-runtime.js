(()=>{'use strict';
const albums=new WeakSet(),readyImages=new WeakSet();
function prepareAlbum(section){
 if(albums.has(section))return;albums.add(section);
 const images=[...section.querySelectorAll('img[alt^="Wedding photo"]')];if(!images.length)return;
 let near=false;
 function prioritize(){if(!near)return;const active=Math.max(0,images.findIndex(img=>Number(img.parentElement.style.zIndex)===100));
  images.forEach((img,i)=>{const distance=Math.min((i-active+images.length)%images.length,(active-i+images.length)%images.length);img.fetchPriority=distance===0?'high':distance===1?'auto':'low';if(distance<=1)img.loading='eager';
   if(readyImages.has(img))return;readyImages.add(img);img.classList.add('wedding-album-image');
   const reveal=()=>{const done=()=>img.classList.add('is-decoded');if(img.decode)img.decode().then(done,done);else done();};
   if(img.complete)reveal();else{img.addEventListener('load',reveal,{once:true});img.addEventListener('error',()=>img.classList.add('is-decoded'),{once:true});}
  });
 }
 if('IntersectionObserver' in window){const proximity=new IntersectionObserver(entries=>{near=entries.some(e=>e.isIntersecting);prioritize();},{rootMargin:'400px'});proximity.observe(section);}else{near=true;prioritize();}
 const changes=new MutationObserver(prioritize);for(const img of images)changes.observe(img.parentElement,{attributes:true,attributeFilter:['style']});
}
const observed=new WeakSet(),motion=matchMedia('(prefers-reduced-motion: reduce)');
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries)entry.target.classList.toggle('wedding-motion-paused',!entry.isIntersecting);},{rootMargin:'160px'}):null;
function scan(){for(const button of document.querySelectorAll('button[aria-label="Next photo"]')){const section=button.closest('section')||button.parentElement.parentElement;prepareAlbum(section);}for(const section of document.querySelectorAll('section'))if(!observed.has(section)){observed.add(section);observer?.observe(section);}for(const image of document.querySelectorAll('img:not([data-mobile-ready])')){image.dataset.mobileReady='1';image.decoding='async';if(!image.closest('.cover-stage')&&image.getBoundingClientRect().top>innerHeight*1.5){image.loading='lazy';image.fetchPriority='low';}}}
let pending=false;const schedule=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;scan();});};
function visibility(){document.documentElement.classList.toggle('wedding-motion-hidden',document.hidden);document.documentElement.classList.toggle('wedding-reduced-motion',motion.matches);}
document.addEventListener('visibilitychange',visibility);motion.addEventListener('change',visibility);
function boot(){scan();visibility();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
