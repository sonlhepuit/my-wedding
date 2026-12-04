(()=>{
 // RSVP: the template form posted to the original site's API (blocked by CSP).
 // Instead, build a confirmation message and let the guest send it by SMS or Zalo.
 const PHONE='0398473263';
 const ZALO_URL='https://zalo.me/'+PHONE;

 const messageFor=(name,attending)=>attending
  ?`Xác nhận tham dự: ${name} sẽ đến dự lễ cưới Hồng Sơn & Lan Anh (thứ 7, 23/01/2027). Chúc hai bạn trăm năm hạnh phúc!`
  :`Xác nhận tham dự: ${name} rất tiếc không thể đến dự lễ cưới Hồng Sơn & Lan Anh (23/01/2027). Chúc hai bạn trăm năm hạnh phúc!`;
 // "?&body=" is accepted by both iOS Messages and Android SMS apps.
 const smsHref=text=>`sms:${PHONE}?&body=${encodeURIComponent(text)}`;

 const legacyCopy=text=>{
  const area=document.createElement('textarea');area.value=text;area.setAttribute('readonly','');
  area.style.cssText='position:fixed;opacity:0;top:0;left:0;font-size:16px';document.body.append(area);
  area.select();area.setSelectionRange(0,text.length);
  let ok=false;try{ok=document.execCommand('copy');}catch{}area.remove();return ok;
 };
 // Must start inside the tap itself: iOS Safari drops clipboard and navigation rights after an await.
 const copyNow=text=>{
  if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(text).catch(()=>legacyCopy(text));return true;}
  return legacyCopy(text);
 };

 const isRsvpForm=form=>form instanceof HTMLFormElement&&!!form.querySelector('input[name="attending"]');

 const showPanel=form=>{
  const name=(form.querySelector('input[type="text"]')?.value||'').trim();
  const choice=form.querySelector('input[name="attending"]:checked');
  if(!name||!choice)return;
  const attending=choice.value==='yes';
  const text=messageFor(name,attending);
  form.parentElement.querySelector('.rsvp-send')?.remove();

  const panel=document.createElement('div');
  panel.className='rsvp-send';
  panel.innerHTML=`
   <p class="rsvp-send__lead"></p>
   <blockquote class="rsvp-send__preview"></blockquote>
   <a class="rsvp-send__btn rsvp-send__btn--sms">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>
    <span>Gửi tin nhắn SMS</span>
   </a>
   <a class="rsvp-send__btn rsvp-send__btn--zalo" target="_blank" rel="noopener">
    <span class="rsvp-send__zalo-mark" aria-hidden="true">Zalo</span>
    <span>Gửi qua Zalo</span>
   </a>
   <p class="rsvp-send__note" aria-live="polite">Với Zalo, nội dung được chép sẵn: chỉ cần dán và gửi.</p>
   <button type="button" class="rsvp-send__back">← Sửa lại</button>`;
  panel.querySelector('.rsvp-send__lead').textContent=attending?'Cảm ơn bạn! Gửi lời xác nhận tới chú rể:':'Cảm ơn bạn đã báo! Gửi lời nhắn tới chú rể:';
  panel.querySelector('.rsvp-send__preview').textContent=text;
  panel.querySelector('.rsvp-send__btn--sms').href=smsHref(text);
  const zalo=panel.querySelector('.rsvp-send__btn--zalo');zalo.href=ZALO_URL;
  const note=panel.querySelector('.rsvp-send__note');
  zalo.addEventListener('click',()=>{if(copyNow(text))note.textContent='Đã chép nội dung ✓ Mở Zalo, dán vào khung chat và gửi.';});
  panel.querySelector('.rsvp-send__back').addEventListener('click',()=>{panel.remove();delete form.dataset.rsvpHidden;});

  form.dataset.rsvpHidden='';
  form.after(panel);
  // On short phones the dialog keeps the form's scroll offset; bring the title back into view.
  for(let el=panel.parentElement;el&&el!==document.body;el=el.parentElement){
   if(el.scrollHeight>el.clientHeight&&/(auto|scroll)/.test(getComputedStyle(el).overflowY))el.scrollTop=0;
  }
  panel.querySelector('.rsvp-send__btn--sms').focus({preventScroll:true});
 };

 // Capture phase on window runs before React's root listener, so the original POST never fires.
 window.addEventListener('submit',e=>{
  if(!isRsvpForm(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();
  showPanel(e.target);
 },true);
})();
