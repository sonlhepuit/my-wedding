// The invitation uses no cookies. Remove the visitor number that earlier versions of this page left on the device.
(()=>{
 const old=/^(chungdoi|cd)[_-]/;
 for(const name of document.cookie.split('; ').map(cookie=>cookie.split('=')[0]))if(old.test(name))document.cookie=name+'=; Max-Age=0; path=/';
 try{for(const key of Object.keys(localStorage))if(old.test(key))localStorage.removeItem(key);}catch{}
})();
// Our own cover details: the paired dates, the monogram seal and the flowers beside the schedule.
(()=>{
const update=()=>{
 const title=document.querySelector('h1');
 if(title){
  title.classList.add('cover-names');
  const content=title.parentElement,shell=content.parentElement,frame=shell.parentElement;
  content.classList.add('cover-content');shell.classList.add('cover-card');frame.classList.add('cover-frame');
  const date=Array.from(content.querySelectorAll('span[dir="auto"]')).find(e=>/^(22–23|23) tháng 1, 2027$/.test(e.textContent));
  if(date&&!content.querySelector('.cover-date-display')){
   date.parentElement.classList.add('cover-original-date');
   const dates=document.createElement('div');dates.className='cover-date-display';dates.setAttribute('aria-label','Thứ Sáu 22 và thứ Bảy 23 tháng 1 năm 2027');
   dates.innerHTML='<div class="cover-date-pair"><div><span>THỨ SÁU</span><strong>22</strong></div><i>✦</i><div><span>THỨ BẢY</span><strong>23</strong></div></div><p>THÁNG 01 · 2027</p>';
   date.parentElement.before(dates);
  }
  const seal=frame.querySelector(':scope>div.absolute.rounded-full');
  if(seal&&!seal.classList.contains('cover-monogram')){seal.classList.add('cover-monogram');seal.innerHTML='<span aria-hidden="true">S<span>&</span>A</span>';}

  shell.closest('div.fixed.inset-0')?.classList.add('cover-stage');
  for(const image of shell.querySelectorAll('img[src*="flower2-decoration"]'))image.parentElement.classList.add('cover-florals');
 }

 if(document.title!=="Hồng Sơn ♡ Lan Anh")document.title="Hồng Sơn ♡ Lan Anh";
 if(document.querySelector('h1'))for(const span of document.querySelectorAll('span[dir="auto"]'))if(span.textContent==='23 tháng 1, 2027')span.textContent='22–23 tháng 1, 2027';


 const timeline=Array.from(document.querySelectorAll('h2')).find(e=>e.textContent.replace(/\s+/g,' ').toLocaleUpperCase('vi').includes('LỊCH TRÌNH NGÀY'));
 const timelineSection=timeline?.closest('section');
 if(timelineSection&&!timelineSection.querySelector('.timeline-left-floral')){
  const floral=document.createElement('img');floral.className='timeline-left-floral';floral.src='/images/themes/minimalism-dark-red/peony-bouquet.png';floral.alt='';floral.setAttribute('aria-hidden','true');timelineSection.append(floral);
 }

};
new MutationObserver(update).observe(document.documentElement,{childList:true,subtree:true});

update();
})();
