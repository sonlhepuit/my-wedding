/* Vercel-only server authentication. GitHub Pages keeps its separate static build. */
(()=>{'use strict';
const $=id=>document.getElementById(id),form=$('admin-login'),gate=$('login-screen'),workspace=$('guest-workspace'),error=$('login-error'),fields=$('admin-login-fields');
let authenticated=false;
function display(){gate.hidden=authenticated;gate.inert=authenticated;workspace.hidden=!authenticated;workspace.inert=!authenticated;}
async function request(action,options={}){
 let response;try{response=await fetch('/api/admin?action='+action,{...options,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',...options.headers}});}catch{throw Error('Mất kết nối. Kiểm tra mạng và thử lại.');}
 const data=await response.json().catch(()=>({error:'API chưa sẵn sàng. Kiểm tra cấu hình Vercel.'}));
 if(!response.ok){if(response.status===401&&action!=='login'){authenticated=false;display();error.textContent='Phiên đã hết hạn. Vui lòng đăng nhập lại.';}const failure=Error(data.error||'Không thực hiện được yêu cầu.');failure.status=response.status;throw failure;}return data;
}
window.WeddingAdmin={isAuthenticated:()=>authenticated,request};
// Account menu: avatar button opens a small panel with the signed-in account and logout.
const menuButton=$('account-button'),panel=$('account-panel');
function showAccount(info){$('account-name').textContent=info?.username||'admin';const end=info?.expiresAt?new Date(info.expiresAt):null;$('account-session').textContent=end&&!Number.isNaN(end.getTime())?'Phiên đăng nhập đến '+end.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+' · '+end.toLocaleDateString('vi-VN'):'';}
function toggleMenu(open){panel.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));if(open)$('admin-logout').focus();}
menuButton.addEventListener('click',event=>{event.stopPropagation();toggleMenu(panel.hidden);});
document.addEventListener('click',event=>{if(!panel.hidden&&!panel.contains(event.target))toggleMenu(false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){toggleMenu(false);menuButton.focus();}});
form.addEventListener('submit',async event=>{event.preventDefault();fields.disabled=true;error.textContent='Đang đăng nhập…';try{showAccount(await request('login',{method:'POST',body:JSON.stringify({username:$('admin-username').value,password:$('admin-password').value})}));$('admin-password').value='';error.textContent='';authenticated=true;display();window.dispatchEvent(new Event('wedding-admin-login'));}catch(failure){error.textContent=failure.message;}finally{fields.disabled=false;}});
$('admin-logout').addEventListener('click',async()=>{if(window.weddingCloudUnsaved?.()){alert('Danh sách chưa lưu xong. Hãy chờ lưu thành công hoặc tải JSON để giữ bản đang sửa trước khi đăng xuất.');return;}try{await request('logout',{method:'POST',body:'{}'});location.reload();}catch(failure){alert(failure.message);}});
display();request('session').then(info=>{showAccount(info);authenticated=true;display();window.dispatchEvent(new Event('wedding-admin-login'));}).catch(failure=>{if(failure.status!==401)error.textContent=failure.message;}).finally(()=>{fields.disabled=false;});
})();
