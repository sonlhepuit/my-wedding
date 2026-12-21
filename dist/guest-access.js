/* Temporary UI gate only. Replace with server authentication when an API is available. */
(function(){
'use strict';
function createSession(storage){
 const key='wedding.admin.session.v1';let authenticated=false;
 try{authenticated=storage.getItem(key)==='1';}catch{}
 return {isAuthenticated:()=>authenticated,login(username,password){
  if(username.trim()!=='admin'||password!=='lananh')return false;
  authenticated=true;try{storage.setItem(key,'1');}catch{}return true;
 },logout(){authenticated=false;try{storage.removeItem(key);}catch{}}};
}
if(typeof module!=='undefined'&&module.exports){module.exports={createSession};return;}
let storage;try{storage=window.sessionStorage;}catch{}
const session=createSession(storage);window.WeddingAdmin={isAuthenticated:session.isAuthenticated};
const form=document.getElementById('admin-login'),gate=document.getElementById('login-screen'),workspace=document.getElementById('guest-workspace');
if(!form||!gate||!workspace)return;
const username=document.getElementById('admin-username'),password=document.getElementById('admin-password'),error=document.getElementById('login-error');
function showWorkspace(){
 const unlocked=session.isAuthenticated();gate.hidden=unlocked;gate.inert=unlocked;workspace.hidden=!unlocked;workspace.inert=!unlocked;const loading=document.getElementById('auth-loading');if(loading)loading.hidden=true;
 if(unlocked)window.dispatchEvent(new Event('wedding-admin-login'));
}
form.addEventListener('submit',event=>{
 event.preventDefault();
 if(!session.login(username.value,password.value)){
  error.textContent='Tài khoản hoặc mật khẩu chưa đúng.';password.setAttribute('aria-invalid','true');password.focus();password.select();return;
 }
 password.value='';password.removeAttribute('aria-invalid');error.textContent='';showWorkspace();document.getElementById('admin-logout').focus();
});
document.getElementById('admin-logout').addEventListener('click',()=>{
 session.logout();document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());password.value='';error.textContent='';password.removeAttribute('aria-invalid');showWorkspace();username.focus();
});
document.getElementById('admin-login-fields').disabled=false;showWorkspace();
})();
