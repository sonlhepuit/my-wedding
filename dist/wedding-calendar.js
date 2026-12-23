(()=>{'use strict';
const days={
22:{date:'22/01/2027',weekday:'Thứ Sáu',title:'Lễ ăn hỏi',place:'Tư gia nhà gái',events:[{time:'13:30',label:'Lễ ăn hỏi'}]},
23:{date:'23/01/2027',weekday:'Thứ Bảy',title:'Tiệc cưới & Lễ thành hôn',place:'Tư gia nhà trai',events:[{time:'10:00',label:'Đón khách'},{time:'10:30',label:'Khai tiệc'},{time:'14:15',label:'Lễ thành hôn'}]}
};
// Both families hold their party at the same time on the 23rd; the ceremony is at the groom's.
const parties={
bride:{title:'Tiệc cưới & Lễ xuất giá',place:'Tư gia nhà gái',events:[{time:'10:00',label:'Đón khách'},{time:'10:30',label:'Khai tiệc'},{time:'14:00',label:'Cô dâu xuất giá'}]},
both:{place:'Tiệc tại tư gia hai nhà'}
};
const weddingDay=(day,side='groom')=>days[day]?Number(day)===23?{...days[23],...parties[side]}:days[day]:null;
if(typeof module!=='undefined'&&module.exports){module.exports={weddingDay};return;}
const side=window.WeddingSide||'both';let sequence=0;
function enhance(grid){
 const hearts=[...grid.querySelectorAll('.wedding-date-heart')];if(hearts.length!==2||grid.dataset.weddingCalendarReady)return;
 const ordered=hearts.map(heart=>({heart,day:Number(heart.textContent.trim())}));if(!ordered.every(({day})=>weddingDay(day)))return;
 grid.dataset.weddingCalendarReady='1';grid.classList.add('wedding-calendar-days');
 const panel=document.createElement('div');panel.className='wedding-day-details';panel.id='wedding-day-details-'+(++sequence);panel.setAttribute('role','status');panel.setAttribute('aria-live','polite');panel.setAttribute('aria-atomic','true');
 const eyebrow=document.createElement('p');eyebrow.className='wedding-day-eyebrow';
 const title=document.createElement('p');title.className='wedding-day-title';
 const location=document.createElement('p');location.className='wedding-day-location';
 const events=document.createElement('div');events.className='wedding-day-events';
 const slots=Array.from({length:3},()=>{const item=document.createElement('p'),time=document.createElement('strong'),label=document.createElement('span');item.append(time,label);events.append(item);return {item,time,label};});
 const heading=document.createElement('div');heading.className='wedding-day-heading';heading.append(eyebrow,title,location);panel.append(heading,events);panel.hidden=true;grid.after(panel);
 function select(day){const info=weddingDay(day,side);if(!info||panel.dataset.day===String(day))return;
  for(const entry of ordered)entry.heart.setAttribute('aria-pressed',String(entry.day===day));
  panel.hidden=false;panel.dataset.day=String(day);eyebrow.textContent=info.weekday+' · '+info.date;title.textContent=info.title;location.textContent=info.place;
  slots.forEach(({item,time,label},index)=>{const event=info.events[index];item.setAttribute('aria-hidden',String(!event));time.textContent=event?.time||'';label.textContent=event?.label||'';});
 }
 for(const {heart,day} of ordered){heart.dataset.weddingDay=String(day);heart.setAttribute('role','button');heart.tabIndex=0;heart.setAttribute('aria-pressed','false');heart.setAttribute('aria-controls',panel.id);heart.setAttribute('aria-label',`${day} tháng 1 năm 2027 — xem ${weddingDay(day,side).title.toLocaleLowerCase('vi')}`);heart.addEventListener('click',()=>select(day));heart.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select(day);}});}

}
function scan(){for(const heart of document.querySelectorAll('.wedding-date-heart')){const grid=heart.parentElement?.parentElement;if(grid)enhance(grid);}}
function boot(){scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
