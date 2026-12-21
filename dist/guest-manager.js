(()=>{'use strict';
const common=typeof module!=='undefined'&&module.exports?require('./invitation-guests.js'):window.WeddingGuests;
const {guestName,inviteURL,guestURL,csvCell}=common;
const LIMIT=5000,SIDES=['Nhà trai','Nhà gái'];
const key=name=>name.normalize('NFC').toLocaleLowerCase('vi');
const uid=()=>globalThis.crypto?.randomUUID?.()||'g-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
function normalizeDocument(input,fallback){
 const doc=Array.isArray(input)?{version:1,guests:input}:input;
 if(!doc||doc.version!==1||!Array.isArray(doc.guests)||doc.guests.length>LIMIT)throw Error('JSON phải có version: 1 và guests là danh sách tối đa 5.000 người.');
 const url=new URL(doc.invitationUrl||fallback);inviteURL(url.href,'Quý khách');url.searchParams.delete('to');url.searchParams.delete('guest');url.searchParams.delete('open');url.hash='';
 const ids=new Set(),names=new Set(),guests=[];
 for(const value of doc.guests){const source=typeof value==='string'?{name:value}:value;if(!source||typeof source.name!=='string'||!source.name.trim())throw Error('Mỗi khách cần có tên hợp lệ.');const name=guestName(source.name),identity=key(name);if(names.has(identity))continue;names.add(identity);let id=typeof source.id==='string'&&/^[\w-]{1,80}$/.test(source.id)?source.id:uid();if(ids.has(id))throw Error('ID bị trùng trong JSON. Giữ một ID duy nhất cho mỗi khách.');ids.add(id);const row={id,name,sent:source.sent===true};if(source.needsReview===true)row.needsReview=true;for(const field of ['fullName','group','side'])if(typeof source[field]==='string'&&source[field].trim())row[field]=guestName(source[field]);if(row.side&&!SIDES.includes(row.side))delete row.side;if(Number.isInteger(source.sourceIndex)&&source.sourceIndex>0)row.sourceIndex=source.sourceIndex;if(typeof source.createdAt==='string'&&!Number.isNaN(Date.parse(source.createdAt)))row.createdAt=new Date(source.createdAt).toISOString();guests.push(row);}
 return {version:1,invitationUrl:url.href,guests};
}
function mergeGuests(existing,incoming){const guests=existing.map(g=>({...g}));for(const guest of incoming){const sameId=guests.find(g=>g.id===guest.id);if(sameId){Object.assign(sameId,{...guest,sent:sameId.sent});if(!guest.needsReview)delete sameId.needsReview;sameId.sent=sameId.sent||guest.sent;continue;}const sameName=guests.find(g=>key(g.name)===key(guest.name));if(sameName){sameName.sent=sameName.sent||guest.sent;continue;}guests.push({...guest});}if(guests.length>LIMIT)throw Error('Danh sách tối đa 5.000 người.');return guests;}
const fold=value=>value.toLocaleLowerCase('vi').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
// options: side/group = 'all' | 'none' | value; sort = 'newest' | 'oldest' | 'name' (omitted: keep the given order).
function selectGuests(guests,query,filter,page,size,options={}){
 const q=fold(query.trim()),{side='all',group='all',sort}=options;
 const match=(value,wanted)=>wanted==='all'||(wanted==='none'?!value:value===wanted);
 let rows=guests.filter(g=>fold(g.name).includes(q)&&(filter==='sent'?g.sent:filter==='unsent'?!g.sent:true)&&match(g.side,side)&&match(g.group,group));
 if(sort==='newest'||sort==='oldest'){const direction=sort==='newest'?-1:1;rows=rows.map((g,i)=>[g,i]).sort(([a,i],[b,j])=>String(a.createdAt||'').localeCompare(String(b.createdAt||''))*direction||i-j).map(([g])=>g);}
 else if(sort==='name')rows=[...rows].sort((a,b)=>a.name.localeCompare(b.name,'vi'));
 const pages=Math.max(1,Math.ceil(rows.length/size));page=Math.max(1,Math.min(page,pages));return {rows:rows.slice((page-1)*size,page*size),page,pages,total:rows.length};
}
function serializeState(state){return JSON.stringify({version:1,invitationUrl:state.invitationUrl,guests:state.guests},null,2)+'\n';}
if(typeof module!=='undefined'&&module.exports){module.exports={normalizeDocument,mergeGuests,selectGuests,serializeState};return;}

// Browser manager: every change is saved to MongoDB through /api/admin, one guest at a time.
const $=id=>document.getElementById(id);if(!$('guest-rows'))return;
const status=$('guest-status'),saveStatus=$('save-status'),tbody=$('guest-rows'),search=$('guest-search'),filter=$('guest-filter'),sideFilter=$('side-filter'),groupFilter=$('group-filter'),sort=$('guest-sort'),size=$('page-size'),editor=$('guest-editor'),editForm=$('edit-form');
let state={version:1,invitationUrl:location.origin+'/',guests:[]},page=1,ready=false,undo=null,editing=null,pending=0,highlight=null;
const announce=message=>{status.textContent=message;};
const api=(action,options)=>window.WeddingAdmin.request(action,options);
const json=(method,body)=>({method,body:JSON.stringify(body)});
window.weddingCloudUnsaved=()=>pending>0;
window.addEventListener('beforeunload',event=>{if(pending){event.preventDefault();event.returnValue='';}});
function setSaving(text,mode){$('save-status-text').textContent=text;saveStatus.title=text;saveStatus.dataset.state=mode;}
window.addEventListener('offline',()=>setSaving('Mất kết nối mạng','error'));
window.addEventListener('online',()=>{if(ready)setSaving('Đã kết nối','saved');});
async function persist(work){pending++;setSaving('Đang lưu…','saving');try{const result=await work();setSaving('Đã lưu','saved');return result;}catch(error){setSaving('Chưa lưu được','error');throw error;}finally{pending--;}}
const flash=id=>{highlight=id;setTimeout(()=>{if(highlight===id)highlight=null;},2500);};
const replaceGuest=guest=>{state.guests=state.guests.map(g=>g.id===guest.id?guest:g);};
const groups=()=>[...new Set(state.guests.map(g=>g.group).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'vi'));
function option(value,label){const o=document.createElement('option');o.value=value;o.textContent=label;return o;}
function refreshFilters(){
 const count=test=>state.guests.filter(test).length,chosenSide=sideFilter.value,chosenGroup=groupFilter.value;
 sideFilter.replaceChildren(option('all','Tất cả ('+state.guests.length+')'),...SIDES.map(s=>option(s,s+' ('+count(g=>g.side===s)+')')));
 const noSide=count(g=>!g.side);if(noSide)sideFilter.append(option('none','Chưa chọn bên ('+noSide+')'));
 const list=groups();groupFilter.replaceChildren(option('all','Tất cả nhóm'),...list.map(name=>option(name,name+' ('+count(g=>g.group===name)+')')));
 const noGroup=count(g=>!g.group);if(noGroup)groupFilter.append(option('none','Chưa có nhóm ('+noGroup+')'));
 $('group-options').replaceChildren(...list.map(name=>option(name,'')));
 for(const [select,value] of [[sideFilter,chosenSide],[groupFilter,chosenGroup]])select.value=[...select.options].some(o=>o.value===value)?value:'all';
}
function button(label,action,cls=''){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',action);return b;}
function render(){
 refreshFilters();
 const filtered=search.value.trim()||filter.value!=='all'||sideFilter.value!=='all'||groupFilter.value!=='all';
 const view=selectGuests(state.guests,search.value,filter.value,page,Number(size.value),{side:sideFilter.value,group:groupFilter.value,sort:sort.value});page=view.page;tbody.replaceChildren();
 $('total-count').textContent=String(state.guests.length);$('sent-count').textContent=String(state.guests.filter(g=>g.sent).length);$('unsent-count').textContent=String(state.guests.filter(g=>!g.sent).length);
 $('visible-count').textContent=`${view.total} khách${filtered?' phù hợp':''}`;$('clear-filters').hidden=!filtered;
 $('page-label').textContent=`Trang ${page} / ${view.pages}`;$('page-prev').disabled=page===1;$('page-next').disabled=page===view.pages;
 for(const [index,g] of view.rows.entries()){
  const tr=document.createElement('tr'),number=document.createElement('td'),name=document.createElement('td'),sent=document.createElement('td'),actions=document.createElement('td');
  if(g.id===highlight)tr.className='just-saved';
  number.textContent=String((page-1)*Number(size.value)+index+1);number.className='guest-index';name.className='guest-name';
  const editName=button(g.name,()=>openEditor(g),'guest-name-button');editName.setAttribute('aria-label','Sửa thông tin '+g.name);name.append(editName);
  const details=[g.group].filter(Boolean);
  if(details.length||g.side){const meta=document.createElement('small');meta.className='guest-meta';if(g.side){const side=document.createElement('span');side.className='side-tag';side.dataset.side=g.side==='Nhà gái'?'bride':'groom';side.textContent=g.side;meta.append(side);}if(details.length)meta.append(document.createTextNode(details.join(' · ')));name.append(meta);}
  const label=document.createElement('label'),checkbox=document.createElement('input'),sentText=document.createElement('span');checkbox.type='checkbox';checkbox.checked=g.sent;checkbox.setAttribute('aria-label','Đã gửi thiệp cho '+g.name);checkbox.addEventListener('change',()=>toggleSent(g,checkbox.checked));sentText.textContent=g.sent?'Đã gửi':'Chưa gửi';label.className='sent-toggle';label.append(checkbox,sentText);sent.append(label);sent.className='guest-sent';
  actions.className='guest-actions';const copy=button('Lời mời',()=>openMessage(g),'copy-button');copy.setAttribute('aria-label','Lời mời của '+g.name);
  const preview=document.createElement('a');preview.href=guestURL(state.invitationUrl,g.id);preview.target='_blank';preview.rel='noopener';preview.textContent='↗';preview.className='preview-button';preview.setAttribute('aria-label','Xem thiệp của '+g.name);
  const remove=button('×',()=>removeGuest(g),'remove-button');remove.setAttribute('aria-label','Xóa '+g.name);actions.append(copy,preview,remove);
  tr.append(number,name,sent,actions);tbody.append(tr);
 }
 $('empty-list').hidden=view.total>0;$('empty-list').textContent=state.guests.length?'Không tìm thấy khách phù hợp.':'Chưa có khách. Bấm “＋ Thêm khách” hoặc nhập file JSON để bắt đầu.';
 $('export-json').disabled=!ready;$('export-csv').disabled=!state.guests.length;$('undo-delete').hidden=!undo;
}
async function toggleSent(g,sent){const before=g.sent;replaceGuest({...g,sent});render();try{const {guest}=await persist(()=>api('guest&id='+encodeURIComponent(g.id),json('PATCH',{sent})));replaceGuest(guest);render();announce((sent?'Đã đánh dấu gửi thiệp cho ':'Đã bỏ đánh dấu gửi cho ')+g.name+'.');}catch(error){replaceGuest({...g,sent:before});render();announce(error.message);}}
async function copyLink(g,b){const originalLabel=b.textContent;const url=guestURL(state.invitationUrl,g.id);try{await navigator.clipboard.writeText(url);b.textContent='Đã chép';announce('Đã sao chép link của '+g.name);setTimeout(()=>{if(b.isConnected)b.textContent=originalLabel;},1500);}catch{$('copy-url').value=url;$('copy-dialog').showModal();$('copy-url').select();}}
// Copy drafts only; sending and marking as sent remain explicit actions.
let messageGuests=[];
function openMessage(guest){
 messageGuests=guest?[guest]:selectGuests(state.guests,search.value,filter.value,1,LIMIT,{side:sideFilter.value,group:groupFilter.value,sort:sort.value}).rows;
 if(!messageGuests.length){announce('Không có khách phù hợp để tạo lời mời.');return;}
 $('message-title').textContent=guest?'Lời mời gửi khách':'Lời mời theo bộ lọc';
 $('message-description').textContent=guest?guest.name:`${messageGuests.length} khách phù hợp · gồm tất cả các trang. Mỗi khách có lời mời và link riêng.`;
 $('message-content').value=window.WeddingMessages.groupMessages(state.invitationUrl,messageGuests);
 $('message-copy-link').hidden=!guest;$('message-download').hidden=Boolean(guest);$('message-status').textContent='';$('message-dialog').showModal();
}
$('group-messages').addEventListener('click',()=>openMessage());
$('message-copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('message-content').value);$('message-status').textContent='Đã sao chép. Dán vào Messenger/Zalo để gửi; trạng thái gửi chưa thay đổi.';}catch{$('message-content').focus();$('message-content').select();$('message-status').textContent='Hãy sao chép nội dung đã chọn.';}});
$('message-copy-link').addEventListener('click',()=>{if(messageGuests[0])copyLink(messageGuests[0],$('message-copy-link'));});
$('message-download').addEventListener('click',()=>download($('message-content').value,'text/plain;charset=utf-8','loi-moi-khach.txt'));
// Deleting asks first; the confirmed guest can still be restored with undo.
let removing=null;
function removeGuest(g){removing=g;$('confirm-name').textContent=g.name;$('confirm-delete').showModal();$('confirm-cancel').focus();}
$('confirm-delete').addEventListener('close',()=>{removing=null;});
$('confirm-remove').addEventListener('click',()=>{const g=removing;$('confirm-delete').close();if(g)deleteGuest(g);});
async function deleteGuest(g){try{await persist(()=>api('guest&id='+encodeURIComponent(g.id),{method:'DELETE'}));state.guests=state.guests.filter(x=>x.id!==g.id);undo={...g};render();announce('Đã xóa '+g.name+'. Có thể hoàn tác.');}catch(error){announce(error.message);}}
$('undo-delete').addEventListener('click',async()=>{if(!undo)return;const g=undo;try{const {guest}=await persist(()=>api('guest',json('POST',{id:g.id,name:g.name,fullName:g.fullName||'',group:g.group||'',side:g.side||'',sent:g.sent,createdAt:g.createdAt})));undo=null;state.guests.push(guest);flash(guest.id);render();announce('Đã khôi phục '+guest.name+' với link cũ.');}catch(error){announce(error.message);}});

// Add / edit dialog
const fields={name:$('edit-name'),group:$('edit-group'),side:$('edit-side')};
function openEditor(g=null){
 editing=g?g.id:null;$('editor-title').textContent=g?'Sửa thông tin khách':'Thêm khách mời';$('save-guest').textContent=g?'Lưu thay đổi':'Thêm khách';$('save-next').hidden=Boolean(g);
 fields.name.value=g?.name||'';fields.group.value=g?g.group||'':groupFilter.value!=='all'&&groupFilter.value!=='none'?groupFilter.value:'';fields.side.value=g?g.side||'':SIDES.includes(sideFilter.value)?sideFilter.value:'';
 $('edit-error').textContent='';delete $('edit-error').dataset.tone;$('editor-fields').disabled=false;editor.showModal();fields.name.focus();
}
$('add-guest').addEventListener('click',()=>{if(ready)openEditor();});
editForm.addEventListener('submit',async event=>{
 event.preventDefault();const keepOpen=event.submitter?.value==='next';
 try{
  if(!fields.name.value.trim())throw Error('Nhập tên hiển thị trên thiệp.');
  const name=guestName(fields.name.value);if(state.guests.some(g=>g.id!==editing&&key(g.name)===key(name)))throw Error('Tên này đã có trong danh sách. Thêm chi tiết để phân biệt, ví dụ “cùng gia đình” hoặc tên cơ quan.');
  const body={name,group:fields.group.value.trim()?guestName(fields.group.value):'',side:fields.side.value};
  $('editor-fields').disabled=true;$('edit-error').textContent='Đang lưu…';$('edit-error').dataset.tone='ok';
  if(editing){const {guest}=await persist(()=>api('guest&id='+encodeURIComponent(editing),json('PATCH',body)));replaceGuest(guest);flash(guest.id);render();editor.close();announce('Đã lưu thông tin '+guest.name+'. Link giữ nguyên.');return;}
  const {guest}=await persist(()=>api('guest',json('POST',body)));state.guests.push(guest);flash(guest.id);undo=null;page=1;search.value='';
  if(sort.value!=='newest')sort.value='newest';render();announce('Đã thêm '+guest.name+'.');
  if(keepOpen){fields.name.value='';$('edit-error').textContent='Đã thêm '+guest.name+'. Nhập khách tiếp theo.';$('edit-error').dataset.tone='ok';$('editor-fields').disabled=false;fields.name.focus();}else editor.close();
 }catch(error){$('edit-error').textContent=error.message;delete $('edit-error').dataset.tone;$('editor-fields').disabled=false;}
});
editor.addEventListener('close',()=>{editing=null;});
for(const b of document.querySelectorAll('[data-close-dialog]'))b.addEventListener('click',()=>b.closest('dialog').close());

// Filters, sort and paging
for(const el of [filter,sideFilter,groupFilter,sort,size])el.addEventListener('change',()=>{page=1;render();});
search.addEventListener('input',()=>{page=1;render();});
$('clear-filters').addEventListener('click',()=>{search.value='';filter.value='all';sideFilter.value='all';groupFilter.value='all';page=1;render();search.focus();});
$('page-prev').addEventListener('click',()=>{page--;render();});$('page-next').addEventListener('click',()=>{page++;render();});

// Backup and import
function download(content,type,filename){const url=URL.createObjectURL(new Blob([content],{type}));const a=document.createElement('a');a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);}
$('export-json').addEventListener('click',()=>download(serializeState(state),'application/json;charset=utf-8','guests.json'));
$('export-csv').addEventListener('click',()=>{const ordered=selectGuests(state.guests,'','all',1,LIMIT,{sort:'oldest'}).rows;const rows=[['Tên trên thiệp','Nhóm','Bên','Đã gửi','Link thiệp'],...ordered.map(g=>[g.name,g.group||'',g.side||'',g.sent?'Có':'Chưa',guestURL(state.invitationUrl,g.id)])];download('﻿'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv;charset=utf-8','danh-sach-khach-moi.csv');});
$('import-json').addEventListener('click',()=>$('json-file').click());
$('json-file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>3*1024*1024)throw Error('File JSON tối đa 3 MB.');const doc=normalizeDocument(JSON.parse((await file.text()).replace(/^﻿/,'')),state.invitationUrl);const result=await persist(()=>api('import',json('POST',doc)));undo=null;await load();announce(`Đã nhập ${file.name}: thêm ${result.added}, cập nhật ${result.updated}, bỏ qua ${result.skipped} tên trùng.`);}catch(error){announce('Không nhập được JSON: '+error.message);}finally{e.target.value='';}});

async function load(){const doc=await api('guests');state={version:1,invitationUrl:doc.invitationUrl||location.origin+'/',guests:doc.guests};render();}
async function init(){ready=false;$('loading-controls').disabled=true;try{await load();ready=true;$('loading-controls').disabled=false;setSaving('Đã kết nối','saved');render();window.dispatchEvent(new CustomEvent('wedding-admin-ready',{detail:{ok:true}}));}catch(error){setSaving('Chưa đọc được danh sách','error');announce(error.message);window.dispatchEvent(new CustomEvent('wedding-admin-ready',{detail:{ok:false,message:error.message}}));}}
window.addEventListener('wedding-admin-login',init);
if(window.WeddingAdmin?.isAuthenticated())init();
})();
