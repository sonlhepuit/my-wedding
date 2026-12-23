(()=>{'use strict';
function guestName(value){const name=String(value||'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/gu,' ').trim();if([...name].length>120)throw Error('Tên khách tối đa 120 ký tự.');return name||'Quý khách';}
function inviteURL(base,name){const url=new URL(base);if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw Error('Nhập địa chỉ thiệp hợp lệ bắt đầu bằng https:// hoặc http://.');url.searchParams.delete('open');url.searchParams.delete('guest');url.searchParams.set('to',guestName(name));url.hash='';return url.href;}
function guestURL(base,id){if(typeof id!=='string'||! /^[\w-]{1,80}$/.test(id))throw Error('ID khách không hợp lệ.');const url=new URL(inviteURL(base,'Quý khách'));url.searchParams.delete('to');url.pathname=url.pathname.replace(/\/$/,'')+'/invite/'+encodeURIComponent(id)+'/';url.search='';return url.href;}
function preferredHome(side){return side==='Nhà gái'?'bride':'groom';}
function recipientById(doc,id){const row=doc?.version===1&&Array.isArray(doc.guests)?doc.guests.find(g=>g.id===id):null;return row?guestName(row.name):null;}
function guestList(text){const lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length>2000)throw Error('Mỗi lần tạo tối đa 2.000 tên.');return [...new Set(lines.map(guestName))];}
function csvCell(text){let value=String(text);if(/^[=+\-@\t\r]/.test(value))value="'"+value;return '"'+value.replaceAll('"','""')+'"';}
if(typeof module!=='undefined'&&module.exports){module.exports={guestName,inviteURL,guestURL,recipientById,guestList,csvCell,preferredHome};return;}
window.WeddingGuestHome=preferredHome(document.querySelector('meta[name="wedding-side"]')?.content);
// The guest's own family, or null when the page does not know it.
window.WeddingSide=document.querySelector('meta[name="wedding-side"]')?window.WeddingGuestHome:null;
window.WeddingGuests={guestName,inviteURL,guestURL,recipientById,guestList,csvCell,preferredHome};
const incomingURL=new URL(location.href),requestedId=incomingURL.searchParams.get('guest')||incomingURL.pathname.match(/\/invite\/([\w-]+)\/?$/)?.[1];
const dataURL=new URL('./guests.json',document.currentScript?.src||location.href);
let recipient;try{recipient=requestedId?'Đang tải lời mời…':guestName(incomingURL.searchParams.get('to'));}catch{recipient='Quý khách';}
if(requestedId){fetch(dataURL,{cache:'no-cache'}).then(response=>{if(!response.ok)throw Error('Chưa đọc được danh sách');return response.json();}).then(doc=>{recipient=recipientById(doc,requestedId)||'Quý khách';refreshRecipient();}).catch(()=>{recipient='Quý khách';refreshRecipient();});}
// Links that carry a guest's name never ask for it again. Personal links also have the guest's ID;
// the earlier ?to=<name> links only have the name (id is null). The plain home page has neither.
const invitedName=document.querySelector('meta[name="wedding-recipient"]')?.content,invitedId=incomingURL.pathname.match(/\/invite\/([\w-]+)\/?$/)?.[1];
let linkName='';try{const to=incomingURL.searchParams.get('to');if(to?.trim())linkName=guestName(to);}catch{}
window.WeddingInvite=invitedName&&invitedId?{id:invitedId,name:guestName(invitedName)}:linkName?{id:null,name:linkName}:null;
function refreshRecipient(){document.querySelectorAll('.cover-guest-name').forEach(el=>{el.textContent=recipient;});personalize();}
function personalize(){const title=document.querySelector('.cover-content h1');if(!title||title.parentElement.querySelector('.cover-guest'))return;const block=document.createElement('div');block.className='cover-guest';const name=document.createElement('p');name.className='cover-guest-name';name.textContent=recipient;const phrase=document.createElement('p');phrase.className='cover-guest-phrase';phrase.textContent='tới dự tiệc mừng lễ thành hôn';block.append(name,phrase);title.before(block);title.parentElement.classList.add('cover-personalized');}
function boot(){personalize();new MutationObserver(personalize).observe(document.body,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
