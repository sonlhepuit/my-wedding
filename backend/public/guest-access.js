/* Vercel-only server authentication. GitHub Pages keeps its separate static build. */
(()=>{'use strict';
const $=id=>document.getElementById(id),form=$('admin-login'),gate=$('login-screen'),workspace=$('guest-workspace'),error=$('login-error'),fields=$('admin-login-fields');
let authenticated=false,phase='checking';
const loading=$('auth-loading'),retry=$('auth-retry');
function display(){
 const showLogin=phase==='login',showWorkspace=phase==='ready';
 gate.hidden=!showLogin;gate.inert=!showLogin;workspace.hidden=!showWorkspace;workspace.inert=!showWorkspace;
 loading.hidden=showLogin||showWorkspace;loading.setAttribute('aria-busy',String(phase==='checking'||phase==='opening'));
 loading.setAttribute('data-state',phase);retry.hidden=phase!=='error';
}
function showLoading(message){phase='opening';$('auth-loading-message').textContent=message||'Đang chuẩn bị danh sách khách mời…';display();}
function showFailure(message){phase='error';$('auth-loading-message').textContent=message;display();}
window.addEventListener('wedding-admin-ready',event=>{if(!authenticated)return;if(event.detail?.ok){phase='ready';display();}else showFailure(event.detail?.message||'Chưa tải được danh sách. Vui lòng thử lại.');});
async function request(action,options={}){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
 let response;try{response=await fetch('/api/admin?action='+action,{...options,signal:controller.signal,credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json',...options.headers}});}catch{throw Error('Chưa kết nối được. Kiểm tra mạng và thử lại.');}finally{clearTimeout(timeout);}
 const data=await response.json().catch(()=>({error:'API chưa sẵn sàng. Kiểm tra cấu hình Vercel.'}));
 if(!response.ok){if(response.status===401&&action!=='login'){authenticated=false;phase='login';display();fields.disabled=false;if(action!=='session')error.textContent='Phiên đã hết hạn. Vui lòng đăng nhập lại.';}const failure=Error(data.error||'Không thực hiện được yêu cầu.');failure.status=response.status;throw failure;}return data;
}
window.WeddingAdmin={isAuthenticated:()=>authenticated,request};
// Account menu: avatar button opens a small panel with the signed-in account and logout.
const menuButton=$('account-button'),panel=$('account-panel');
function showAccount(info){$('account-name').textContent=info?.username||'admin';const end=info?.expiresAt?new Date(info.expiresAt):null;$('account-session').textContent=end&&!Number.isNaN(end.getTime())?'Phiên đăng nhập đến '+end.toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+' · '+end.toLocaleDateString('vi-VN'):'';}
function toggleMenu(open){panel.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));if(open)$('admin-logout').focus();}
menuButton.addEventListener('click',event=>{event.stopPropagation();toggleMenu(panel.hidden);});
document.addEventListener('click',event=>{if(!panel.hidden&&!panel.contains(event.target))toggleMenu(false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!panel.hidden){toggleMenu(false);menuButton.focus();}});
form.addEventListener('submit',async event=>{event.preventDefault();fields.disabled=true;error.textContent='Đang đăng nhập…';try{showAccount(await request('login',{method:'POST',body:JSON.stringify({username:$('admin-username').value,password:$('admin-password').value})}));$('admin-password').value='';error.textContent='';authenticated=true;showLoading();window.dispatchEvent(new Event('wedding-admin-login'));}catch(failure){error.textContent=failure.message;}finally{fields.disabled=false;}});
$('admin-logout').addEventListener('click',async()=>{if(window.weddingCloudUnsaved?.()){alert('Danh sách chưa lưu xong. Hãy chờ lưu thành công hoặc tải JSON để giữ bản đang sửa trước khi đăng xuất.');return;}try{await request('logout',{method:'POST',body:'{}'});location.reload();}catch(failure){alert(failure.message);}});
async function checkSession(){
 phase='checking';fields.disabled=true;error.textContent='';$('auth-loading-message').textContent='Đang kiểm tra phiên đăng nhập…';display();
 try{const info=await request('session');showAccount(info);authenticated=true;showLoading();window.dispatchEvent(new Event('wedding-admin-login'));}
 catch(failure){if(failure.status===401){phase='login';display();}else showFailure(failure.message);}
 finally{fields.disabled=false;}
}
retry.addEventListener('click',checkSession);checkSession();
})();
