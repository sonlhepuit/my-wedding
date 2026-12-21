(()=>{'use strict';
const observed=new WeakSet(),motion=matchMedia('(prefers-reduced-motion: reduce)');
const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{for(const entry of entries)entry.target.classList.toggle('wedding-motion-paused',!entry.isIntersecting);},{rootMargin:'160px'}):null;
function scan(){for(const section of document.querySelectorAll('section'))if(!observed.has(section)){observed.add(section);observer?.observe(section);}for(const image of document.querySelectorAll('img:not([data-mobile-ready])')){image.dataset.mobileReady='1';image.decoding='async';if(!image.closest('.cover-stage')&&image.getBoundingClientRect().top>innerHeight*1.5){image.loading='lazy';image.fetchPriority='low';}}}
let pending=false;const schedule=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;scan();});};
function visibility(){document.documentElement.classList.toggle('wedding-motion-hidden',document.hidden);document.documentElement.classList.toggle('wedding-reduced-motion',motion.matches);}
document.addEventListener('visibilitychange',visibility);motion.addEventListener('change',visibility);
function boot(){scan();visibility();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
