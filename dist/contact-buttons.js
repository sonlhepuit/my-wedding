(()=>{
 // Floating contact buttons stacked above the music toggle.
 // Set MESSENGER_URL (e.g. 'https://m.me/your.name') to show the message button.
 const PHONE='0398473263';
 const MESSENGER_URL='';
 const HIDE_KEY='wedding-messenger-hidden';

 const phoneIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1C10.61 21 3 13.39 3 4c0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>';
 const messageIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3C6.9 3 3 6.7 3 11.4c0 2.5 1.1 4.7 2.9 6.2V21l2.8-1.6c1 .3 2.1.4 3.3.4 5.1 0 9-3.7 9-8.4S17.1 3 12 3z"/><path class="contact-fab__bolt" d="M6.8 13.6l3-4.6 2.6 2.1 3.6-2.1-3 4.6-2.6-2.1z"/></svg>';

 const readHidden=()=>{try{return sessionStorage.getItem(HIDE_KEY)==='1';}catch{return false;}};
 const saveHidden=()=>{try{sessionStorage.setItem(HIDE_KEY,'1');}catch{}};

 const boot=()=>{
  if(document.getElementById('wedding-call'))return;
  const nodes=[];

  const call=document.createElement('a');
  call.id='wedding-call';call.className='contact-fab contact-fab--call';call.style.setProperty('--slot','1');
  call.href='tel:'+PHONE;call.setAttribute('aria-label','Gọi '+PHONE);call.title='Gọi '+PHONE;
  call.innerHTML=phoneIcon;
  nodes.push(call);

  // Computers usually cannot place a call (tel: does nothing), so show the number with a copy button there.
  // Phones and tablets (touch, no fine pointer) keep the normal tel: link that opens the dialer.
  const noDialer=()=>window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  const pop=document.createElement('div');
  pop.id='wedding-call-pop';pop.className='call-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Số điện thoại');pop.hidden=true;
  pop.innerHTML='<span class="call-pop__label">Gọi chú rể</span><strong class="call-pop__num"></strong><button type="button" class="call-pop__copy">Sao chép</button>';
  pop.querySelector('.call-pop__num').textContent=PHONE.replace(/(\d{4})(\d{3})(\d{3})/,'$1 $2 $3');
  const copyBtn=pop.querySelector('.call-pop__copy');
  copyBtn.addEventListener('click',e=>{
   e.stopPropagation();
   const done=()=>{copyBtn.textContent='Đã chép ✓';setTimeout(()=>{copyBtn.textContent='Sao chép';},1600);};
   (navigator.clipboard&&window.isSecureContext?navigator.clipboard.writeText(PHONE):Promise.reject()).then(done).catch(()=>{
    const t=document.createElement('textarea');t.value=PHONE;t.style.cssText='position:fixed;opacity:0';document.body.append(t);t.select();
    try{document.execCommand('copy');done();}catch{}t.remove();
   });
  });
  call.addEventListener('click',e=>{
   if(!noDialer())return;
   e.preventDefault();pop.hidden=!pop.hidden;
  });
  document.addEventListener('click',e=>{if(!pop.hidden&&!pop.contains(e.target)&&!call.contains(e.target))pop.hidden=true;});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')pop.hidden=true;});
  nodes.push(pop);

  if(MESSENGER_URL&&!readHidden()){
   const wrap=document.createElement('div');
   wrap.id='wedding-message';wrap.className='contact-fab-wrap';wrap.style.setProperty('--slot','2');
   const link=document.createElement('a');
   link.className='contact-fab contact-fab--message';link.href=MESSENGER_URL;link.target='_blank';link.rel='noopener';
   link.setAttribute('aria-label','Nhắn tin');link.title='Nhắn tin';link.innerHTML=messageIcon;
   const close=document.createElement('button');
   close.type='button';close.className='contact-fab__close';close.setAttribute('aria-label','Ẩn nút nhắn tin');close.textContent='×';
   close.addEventListener('click',e=>{e.stopPropagation();saveHidden();wrap.remove();nodes.splice(nodes.indexOf(wrap),1);});
   wrap.append(link,close);
   nodes.push(wrap);
  }

  const mount=()=>{for(const n of nodes)if(!n.isConnected)document.body.append(n);};
  new MutationObserver(mount).observe(document.body,{childList:true});
  mount();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
