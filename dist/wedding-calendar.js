(()=>{'use strict';
const days={
22:{date:'22/01/2027',weekday:'Thứ Sáu',title:'Lễ ăn hỏi',place:'Tư gia nhà gái',events:[{time:'13:30',label:'Lễ ăn hỏi'}]},
23:{date:'23/01/2027',weekday:'Thứ Bảy',title:'Tiệc cưới & Lễ thành hôn',place:'Tư gia nhà trai',events:[{time:'10:00',label:'Đón khách'},{time:'10:30',label:'Khai tiệc'},{time:'14:15',label:'Lễ thành hôn'}]}
};
const weddingDay=day=>days[day]||null;
if(typeof module!=='undefined'&&module.exports){module.exports={weddingDay};return;}
let sequence=0;
function enhance(grid){
 const hearts=[...grid.querySelectorAll('.wedding-date-heart')];if(hearts.length!==2||grid.dataset.weddingCalendarReady)return;
 const ordered=hearts.map(heart=>({heart,day:Number(heart.textContent.trim())}));if(!ordered.every(({day})=>weddingDay(day)))return;
 grid.dataset.weddingCalendarReady='1';grid.classList.add('wedding-calendar-days');
 const panel=document.createElement('div');panel.className='wedding-day-details';panel.id='wedding-day-details-'+(++sequence);panel.setAttribute('role','status');panel.setAttribute('aria-live','polite');panel.setAttribute('aria-atomic','true');
 const eyebrow=document.createElement('p');eyebrow.className='wedding-day-eyebrow';
 const title=document.createElement('p');title.className='wedding-day-title';
 const location=document.createElement('p');location.className='wedding-day-location';
 const events=document.createElement('div');events.className='wedding-day-events';
 panel.append(eyebrow,title,location,events);grid.after(panel);
 function select(day){const info=weddingDay(day);if(!info)return;
  for(const entry of ordered)entry.heart.setAttribute('aria-pressed',String(entry.day===day));
  panel.dataset.day=String(day);eyebrow.textContent=info.weekday+' · '+info.date;title.textContent=info.title;location.textContent=info.place;
  events.replaceChildren(...info.events.map(event=>{const item=document.createElement('p'),time=document.createElement('strong'),label=document.createElement('span');time.textContent=event.time;label.textContent=event.label;item.append(time,label);return item;}));
 }
 eyebrow.textContent='HAI NGÀY, MỘT LỜI HẸN';title.textContent='Chạm vào trái tim 22 hoặc 23';location.textContent='để xem lịch trình và địa điểm';
 for(const {heart,day} of ordered){heart.dataset.weddingDay=String(day);heart.setAttribute('role','button');heart.tabIndex=0;heart.setAttribute('aria-pressed','false');heart.setAttribute('aria-controls',panel.id);heart.setAttribute('aria-label',`${day} tháng 1 năm 2027 — xem ${weddingDay(day).title.toLocaleLowerCase('vi')}`);heart.addEventListener('click',()=>select(day));heart.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select(day);}});}
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.classList.add('wedding-heart-connection');svg.setAttribute('aria-hidden','true');svg.innerHTML='<path class="heart-thread" fill="none"/><path class="heart-thread-shine" fill="none"/>';
 grid.prepend(svg);
 function position(){if(!grid.isConnected)return;const parent=grid.getBoundingClientRect(),a=ordered.find(e=>e.day===22).heart.getBoundingClientRect(),b=ordered.find(e=>e.day===23).heart.getBoundingClientRect();const x1=a.left+a.width/2-parent.left+9,x2=b.left+b.width/2-parent.left-9,y=a.top+a.height/2-parent.top+5;svg.setAttribute('viewBox',`0 0 ${parent.width} ${parent.height}`);for(const path of svg.children)path.setAttribute('d',`M${x1},${y} Q${(x1+x2)/2},${y+15} ${x2},${y}`);}
 position();if('ResizeObserver' in window)new ResizeObserver(position).observe(grid);
}
function scan(){for(const heart of document.querySelectorAll('.wedding-date-heart')){const grid=heart.parentElement?.parentElement;if(grid)enhance(grid);}}
function boot(){scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
