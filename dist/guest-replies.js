(()=>{'use strict';
// "Tham dự" and "Lời chúc" tabs of the guest manager: what guests sent from the invitation.
const $=id=>document.getElementById(id);if(!$('rsvp-panel'))return;
const {csvCell}=window.WeddingGuests,request=(...args)=>window.WeddingAdmin.request(...args);
const fold=value=>value.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');
const nameOf=row=>row.name||'Ẩn danh',sourceOf=row=>row.invited?'Link mời':row.name?'Tự nhập tên':'Trang chủ';
const timeText=value=>new Date(value).toLocaleString('vi-VN',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Asia/Ho_Chi_Minh'});
const make=(tag,className,text)=>{const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;};
const cell=(row,className,...content)=>{const td=make('td',className);td.append(...content);row.append(td);return td;};
const sender=row=>{const source=make('small','reply-source',sourceOf(row));source.dataset.invited=String(row.invited);return [make('strong','',nameOf(row)),source];};
function removeButton(label,what,action){const b=make('button','remove-button','×');b.type='button';b.setAttribute('aria-label',label);b.addEventListener('click',()=>{removing=action;$('reply-confirm-title').textContent=what.title;$('reply-confirm-text').textContent=what.text;$('reply-confirm').showModal();$('reply-confirm-cancel').focus();});return b;}
function saveCSV(rows,filename){const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
let removing=null;
$('reply-confirm').addEventListener('close',()=>{removing=null;});
$('reply-confirm-remove').addEventListener('click',()=>{const action=removing;$('reply-confirm').close();action?.();});
// One list = one tab: load, search, delete. `view` supplies the rows and their cells.
function list(prefix,view){
 let loaded=false;const status=$(prefix+'-status'),empty=$(prefix+'-empty'),reload=$(prefix+'-reload');
 function render(){const all=view.rows(),query=fold($(prefix+'-search').value.trim()),rows=all.filter(r=>fold(view.text(r)).includes(query));
  $(prefix+'-total').textContent=loaded?String(view.badge()):'';$(prefix+'-export').disabled=!loaded||!view.csv().slice(1).length;view.summary?.();
  $(prefix+'-rows').replaceChildren(...rows.map(r=>{const tr=document.createElement('tr');view.cells(tr,r);return tr;}));
  empty.hidden=rows.length>0;empty.textContent=!loaded?'Đang tải…':query||view.filtered?.()?'Không có dòng nào phù hợp.':view.empty;}
 async function load(announce){reload.disabled=true;try{view.receive(await request(view.action));loaded=true;status.textContent=announce?'Đã cập nhật.':'';}catch(error){status.textContent=error.message;}finally{reload.disabled=false;render();if(!loaded)empty.textContent='Chưa tải được. Bấm “Tải lại” để thử lại.';}}
 $(prefix+'-search').addEventListener('input',render);reload.addEventListener('click',()=>load(true));$(prefix+'-export').addEventListener('click',()=>saveCSV(view.csv(),view.file));
 const remove=async(action,done,message)=>{try{await request(action,{method:'DELETE'});await done();status.textContent=message;render();}catch(error){status.textContent=error.message;}};
 render();return {load,render,remove};
}

let wishes=[];
const wishList=list('wish',{action:'wishes',file:'loi-chuc.csv',empty:'Chưa có lời chúc nào.',receive:doc=>{wishes=doc.wishes;},rows:()=>wishes,badge:()=>wishes.length,text:w=>nameOf(w)+' '+w.message,
 csv:()=>[['Người gửi','Nguồn','Lời chúc','Thời gian'],...wishes.map(w=>[nameOf(w),sourceOf(w),w.message,timeText(w.createdAt)])],
 cells(tr,w){cell(tr,'reply-name',...sender(w));cell(tr,'reply-main wish-message',w.message);cell(tr,'reply-time',timeText(w.createdAt));
  cell(tr,'reply-actions',removeButton('Xóa lời chúc của '+nameOf(w),{title:'Xóa lời chúc?',text:'Lời chúc của '+nameOf(w)+' sẽ bị xóa hẳn, không khôi phục được.'},()=>wishList.remove('wish&id='+encodeURIComponent(w.id),()=>{wishes=wishes.filter(x=>x!==w);},'Đã xóa lời chúc của '+nameOf(w)+'.')));}});

let rsvps=[],waiting=[];const answer=$('rsvp-filter');
const people=side=>rsvps.reduce((sum,r)=>sum+(r.attending&&(side===undefined||r.side===side)?r.people:0),0);
const answerText=r=>r.waiting?(r.sent?'Chưa trả lời':'Chưa gửi thiệp'):r.attending?'Đến · '+r.people+' người':'Không đến';
const rsvpList=list('rsvp',{action:'rsvps',file:'xac-nhan-tham-du.csv',empty:'Chưa có khách nào xác nhận.',receive(doc){rsvps=doc.rsvps;waiting=doc.waiting.map(g=>({...g,waiting:true,invited:true}));},
 rows:()=>answer.value==='waiting'?waiting:answer.value==='yes'?rsvps.filter(r=>r.attending):answer.value==='no'?rsvps.filter(r=>!r.attending):rsvps,
 filtered:()=>answer.value!=='all',badge:()=>rsvps.length,text:r=>nameOf(r)+' '+r.side,
 summary(){
  $('rsvp-people').textContent=String(people());$('rsvp-groom').textContent=String(people('Nhà trai'));$('rsvp-bride').textContent=String(people('Nhà gái'));
  const unknown=people('');$('rsvp-unknown').textContent=String(unknown);$('rsvp-unknown-line').hidden=!unknown;
  $('rsvp-no').textContent=String(rsvps.filter(r=>!r.attending).length);$('rsvp-waiting').textContent=String(waiting.length);},
 csv:()=>[['Khách','Nguồn','Trả lời','Số người','Dự tiệc bên','Thời gian'],...rsvps.map(r=>[nameOf(r),sourceOf(r),r.attending?'Đến':'Không đến',r.people,r.side,timeText(r.updatedAt)])],
 cells(tr,r){
  cell(tr,'reply-name',...sender(r));
  const badge=make('span','answer-tag',answerText(r));badge.dataset.answer=r.waiting?'waiting':r.attending?'yes':'no';const main=cell(tr,'reply-main',badge);
  if(r.side){const side=make('span','side-tag',r.side);side.dataset.side=r.side==='Nhà gái'?'bride':'groom';main.append(side);}
  cell(tr,'reply-time',r.waiting?'':timeText(r.updatedAt));const actions=cell(tr,'reply-actions');
  if(!r.waiting)actions.append(removeButton('Xóa xác nhận của '+nameOf(r),{title:'Xóa xác nhận?',text:'Xác nhận của '+nameOf(r)+' sẽ bị xóa và không còn tính vào số người. Không khôi phục được.'},()=>rsvpList.remove('rsvp&id='+encodeURIComponent(r.id),()=>rsvpList.load(),'Đã xóa xác nhận của '+nameOf(r)+'.')));
 }});
answer.addEventListener('change',rsvpList.render);

const tabs=[$('tab-guests'),$('tab-rsvps'),$('tab-wishes')],panels=[[$('loading-controls'),document.querySelector('#guest-workspace .message-line')],[$('rsvp-panel')],[$('wishes-panel')]],loads=[null,rsvpList.load,wishList.load];
function show(index){tabs.forEach((tab,i)=>{tab.setAttribute('aria-selected',String(i===index));tab.tabIndex=i===index?0:-1;for(const el of panels[i])el.hidden=i!==index;});loads[index]?.();}
tabs.forEach((tab,i)=>{tab.addEventListener('click',()=>show(i));tab.addEventListener('keydown',event=>{const step=event.key==='ArrowRight'?1:event.key==='ArrowLeft'?-1:0;if(step){const next=(i+step+tabs.length)%tabs.length;show(next);tabs[next].focus();}});});
const start=()=>{rsvpList.load();wishList.load();};
window.addEventListener('wedding-admin-login',start);if(window.WeddingAdmin?.isAuthenticated())start();
})();
