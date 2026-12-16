#!/usr/bin/env python3
"""Build the Vercel cloud manager without changing the GitHub Pages export."""
import os, shutil, re
from pathlib import Path
from importlib.util import spec_from_file_location, module_from_spec
ROOT=Path(__file__).resolve().parents[1]
spec=spec_from_file_location('pages',ROOT/'scripts/build-pages.py');pages=module_from_spec(spec);spec.loader.exec_module(pages)
site=(os.environ.get('SITE_URL') or 'https://'+os.environ.get('VERCEL_PROJECT_PRODUCTION_URL',os.environ.get('VERCEL_URL','localhost:4186'))).rstrip('/')
out=ROOT/'_site'
pages.build('',out,site)
# Public recipients are rendered one at a time by the API; do not publish the full list here.
(out/'guests.json').unlink(missing_ok=True);shutil.rmtree(out/'invite',ignore_errors=True)
shutil.copy2(ROOT/'backend/public/guest-access.js',out/'guest-access.js')
def replace_once(text,old,new):
    if text.count(old)!=1: raise ValueError('Cloud manager integration no longer matches source: '+old[:70])
    return text.replace(old,new,1)
s=(out/'guest-manager.js').read_text()
start=s.index('function save(){');end=s.index('\nfunction button(',start)
s=s[:start]+'''let revision=0,queue=Promise.resolve(),pending=0,broken=false;
window.weddingCloudUnsaved=()=>pending>0||broken;
window.addEventListener('beforeunload',event=>{if(window.weddingCloudUnsaved()){event.preventDefault();event.returnValue='';}});
async function flushCloud(){await queue;if(broken)throw Error('Danh sách chưa lưu lên server. Tải JSON để giữ bản đang sửa và tải lại trang trước khi gửi link.');}
function save(){if(broken){announce('Chưa lưu được lên server. Tải JSON để giữ bản đang sửa rồi tải lại trang.');return false;}const snapshot=JSON.parse(serializeState(state));pending++;saveStatus.textContent='Đang lưu lên MongoDB…';saveStatus.dataset.state='saving';
 queue=queue.then(async()=>{if(broken){pending--;return;}try{const saved=await window.WeddingAdmin.request('guests',{method:'PUT',body:JSON.stringify({...snapshot,revision})});revision=saved.revision;published=new Map(saved.guests.map(g=>[g.id,g.name]));}catch(error){broken=true;saveStatus.dataset.state='error';saveStatus.textContent='Chưa lưu · hãy tải JSON';announce(error.message);}finally{pending--;if(!pending&&!broken){saveStatus.textContent='Đã lưu lên MongoDB';saveStatus.dataset.state='saved';render();}}});return true;}
''' + s[end:]
# Never copy a link before its recipient has been persisted.
start=s.index('async function copyLink(');end=s.index('\nfunction removeGuest(',start)
s=s[:start]+'''async function copyLink(g,b){try{await flushCloud();}catch(error){announce(error.message);return;}const url=guestURL(state.invitationUrl,g.id);try{await navigator.clipboard.writeText(url);b.textContent='Đã chép';announce('Đã sao chép link của '+g.name);setTimeout(()=>{if(b.isConnected)b.textContent='Sao chép';},1500);}catch{$('copy-url').value=url;$('copy-dialog').showModal();$('copy-url').select();}}
''' +s[end:]
s=s.replace("published.get(g.id)===g.name?'Đã có trên web':published.has(g.id)?'Tên mới chưa deploy':'Chưa deploy JSON'","published.get(g.id)===g.name?'Đã đồng bộ':'Chờ lưu lên server'")
s=s.replace('Tải JSON và deploy để cập nhật lời mời trên web.','Thay đổi đang được lưu lên server.')
start=s.index('async function init(){');end=s.index('\nlet started=false;',start)
s=s[:start]+'''async function init(){ready=false;$('loading-controls').disabled=true;try{await queue;const doc=await window.WeddingAdmin.request('guests');state=normalizeDocument(doc,location.origin+'/');revision=doc.revision;state.invitationUrl=location.origin+'/';published=new Map(state.guests.map(g=>[g.id,g.name]));broken=false;pending=0;base.value=state.invitationUrl;base.readOnly=true;ready=true;$('loading-controls').disabled=false;saveStatus.textContent='Đã kết nối MongoDB';saveStatus.dataset.state='saved';render();}catch(error){saveStatus.textContent='Chưa đọc được danh sách';saveStatus.dataset.state='error';announce(error.message);}}
''' + s[end:]
s=replace_once(s,'let started=false;function startManager(){if(started)return;started=true;init();}','function startManager(){init();}')
(out/'guest-manager.js').write_text(s)
s=(out/'guest-links.html').read_text().replace('20261216-compact','20261216-cloud')
s=s.replace('Tự lưu bản nháp trên máy','Lưu trực tiếp trên MongoDB')
s=s.replace('Link thiệp dùng chung','Địa chỉ thiệp trên Vercel')
s=re.sub(r'<footer>.*?</footer>','<footer><p>Danh sách được lưu trực tiếp lên MongoDB. Thêm khách và sửa tên không cần deploy lại. Link giữ nguyên ID.</p><p>Tải JSON để sao lưu. Nếu có bản nháp cũ trên GitHub Pages, tải JSON ở trang cũ rồi nhập tại đây để gộp danh sách.</p><p>Nếu báo xung đột giữa các tab, tải JSON bản đang sửa trước khi tải lại trang. Link GitHub đã gửi vẫn dùng dữ liệu cũ; hãy dùng link Vercel cho khách mới hoặc thông tin mới.</p></footer>',s,flags=re.S)
(out/'guest-links.html').write_text(s)
s=(out/'invitation-guests.js').read_text()
s=replace_once(s,"if(requestedId){fetch(dataURL,", "const serverRecipient=document.querySelector('meta[name=\"wedding-recipient\"]')?.content;if(serverRecipient)recipient=guestName(serverRecipient);\nif(requestedId&&!serverRecipient){fetch(dataURL,")
(out/'invitation-guests.js').write_text(s)
print('Vercel cloud build ready; GitHub Pages source unchanged.')
