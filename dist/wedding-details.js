(()=>{'use strict';
// Where each family holds its party, and the two-day schedule. Both parties share the same day and times.
const SIDES={
 groom:{label:'Tư gia nhà trai',address:'Xóm 5, Xã Hải Hậu, Tỉnh Nam Định'},
 bride:{label:'Tư gia nhà gái',address:'Thôn Việt Hồng, Xã Hải Hậu, Tỉnh Nam Định'}
};
const FIRST_DAY=[['13:20','Nhà trai xuất phát','depart'],['13:30','Lễ ăn hỏi tại nhà gái','betrothal']];
const side=window.WeddingSide||null;
const make=(tag,name,text)=>{const e=document.createElement(tag);if(name)e.className=name;if(text)e.textContent=text;return e;};
// Personal links show their own family's party; everyone else sees both.
function venue(){
 const party=document.querySelector('[data-landing-screenshot-id="invite-reception"]');if(!party||party.querySelector('.wd-venue'))return;
 const countdown=[...party.children].find(e=>/đếm\s*ngược/i.test(e.textContent));if(!countdown)return;
 const box=make('div','wd-venue'),shown=side?[side]:['groom','bride'];box.dataset.count=shown.length;
 for(const key of shown){const place=make('div','wd-place');place.append(make('p','wd-place-label',(side?'Tại ':'')+SIDES[key].label),make('p','wd-place-address',SIDES[key].address.split(', ').map(part=>part.replaceAll(' ','\u00a0')).join(', ')));box.append(place);}
 countdown.before(box);
}
// The template writes the groom's address into the calendar link.
function calendarLink(){
 if(side!=='bride')return;
 for(const link of document.querySelectorAll('a[href*="calendar/render"]')){
  if(link.dataset.wdSide)continue;link.dataset.wdSide=side;
  const url=new URL(link.href),old=url.searchParams.get('location'),place=SIDES.bride.label+', '+SIDES.bride.address;
  url.searchParams.set('details',(url.searchParams.get('details')||'').replace(old,place));url.searchParams.set('location',place);link.href=url.href;
 }
}
function schedule(){
 const list=document.querySelector('[data-timeline] ol');if(!list||list.querySelector('.wd-day'))return;
 const rows=[...list.querySelectorAll('li')];if(rows.length<2)return;
 const day=text=>{const li=make('li','wd-day',text);return li;};
 // The first and last rows already have the right half of the connecting line.
 const added=FIRST_DAY.map(([time,label,icon],i)=>{const li=(i?rows.at(-1):rows[0]).cloneNode(true);li.dataset.tlIcon=icon;li.firstElementChild.textContent=time;li.lastElementChild.textContent=label;return li;});
 list.prepend(day('Thứ Sáu · 22/01/2027'),...added,day('Thứ Bảy · 23/01/2027'));
}
// Two captions fall outside the template's themed sections and miss its serif face.
function captions(){for(const e of document.querySelectorAll('span:not([data-wd-serif])'))if(!e.childElementCount&&/^(Nhấn để mở|Hồng Sơn ♡ Lan Anh)$/.test(e.textContent.trim()))e.dataset.wdSerif='';}
function update(){venue();calendarLink();schedule();captions();}
let queued=false;const later=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;update();});};
function boot(){update();new MutationObserver(later).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
