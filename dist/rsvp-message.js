(()=>{
 // RSVP: the template form posted to the original site's API (blocked by CSP).
 // Instead, save the answer for the couple's manager page. If saving fails (or on the static copy,
 // which has no server), the guest can still send the same answer by SMS or Zalo.
 const PHONE='0398473263';
 const ZALO_URL='https://zalo.me/'+PHONE;

 const HAS_SERVER=!location.hostname.endsWith('.github.io'),MAX_PEOPLE=30;
 const invited=window.WeddingInvite||null;

 const messageFor=({name,attending,people,side})=>attending
  ?`Xác nhận tham dự: ${name} sẽ đến dự lễ cưới Hồng Sơn & Lan Anh (thứ 7, 23/01/2027), ${people} người${side?', dự tiệc '+side.toLowerCase():''}. Chúc hai bạn trăm năm hạnh phúc!`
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

 // The panel takes the form's place inside the dialog; "Sửa lại" brings the form back.
 const swapIn=(form,panel)=>{
  form.parentElement.querySelector('.rsvp-send')?.remove();
  panel.querySelector('.rsvp-send__back').addEventListener('click',()=>{panel.remove();delete form.dataset.rsvpHidden;});
  form.dataset.rsvpHidden='';form.after(panel);
  // On short phones the dialog keeps the form's scroll offset; bring the title back into view.
  for(let el=panel.parentElement;el&&el!==document.body;el=el.parentElement){
   if(el.scrollHeight>el.clientHeight&&/(auto|scroll)/.test(getComputedStyle(el).overflowY))el.scrollTop=0;
  }
 };

 const showSaved=(form,reply)=>{
  const panel=document.createElement('div');panel.className='rsvp-send rsvp-saved';panel.tabIndex=-1;
  panel.innerHTML='<span class="rsvp-saved__mark" aria-hidden="true">♥</span><p class="rsvp-saved__title"></p><p class="rsvp-saved__text"></p><button type="button" class="rsvp-send__back">Sửa lại</button>';
  panel.querySelector('.rsvp-saved__title').textContent='Cảm ơn '+reply.name+'!';
  panel.querySelector('.rsvp-saved__text').textContent=reply.attending?`Đã ghi nhận ${reply.people} người${reply.side?' dự tiệc '+reply.side.toLowerCase():''}. Hẹn gặp bạn ở lễ cưới!`:'Đã ghi nhận bạn không đến được. Hẹn gặp bạn dịp khác nhé!';
  swapIn(form,panel);panel.focus({preventScroll:true});
 };

 const showPanel=(form,reply,failed)=>{
  const text=messageFor(reply),attending=reply.attending;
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
  panel.querySelector('.rsvp-send__lead').textContent=failed?'Hệ thống chưa lưu được. Bạn gửi giúp tin nhắn này tới chú rể nhé:':attending?'Cảm ơn bạn! Gửi lời xác nhận tới chú rể:':'Cảm ơn bạn đã báo! Gửi lời nhắn tới chú rể:';
  panel.querySelector('.rsvp-send__preview').textContent=text;
  panel.querySelector('.rsvp-send__btn--sms').href=smsHref(text);
  const zalo=panel.querySelector('.rsvp-send__btn--zalo');zalo.href=ZALO_URL;
  const note=panel.querySelector('.rsvp-send__note');
  zalo.addEventListener('click',()=>{if(copyNow(text))note.textContent='Đã chép nội dung ✓ Mở Zalo, dán vào khung chat và gửi.';});
  swapIn(form,panel);
  panel.querySelector('.rsvp-send__btn--sms').focus({preventScroll:true});
 };

 const option=(value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;return o;};
 const field=(className,label,options)=>{const wrap=document.createElement('label'),title=document.createElement('span'),select=document.createElement('select');wrap.className='rsvp-field '+className;title.textContent=label;select.append(...options);wrap.append(title,select);return wrap;};
 // Head count (and, without a personal link, which family's party) for guests who are coming.
 const addDetails=form=>{
  if(form.querySelector('.rsvp-details'))return;
  const details=document.createElement('div'),error=document.createElement('p');details.className='rsvp-details';
  details.append(field('rsvp-people','Có bao nhiêu người đến? (tính cả bạn)',[option('','Chọn số người'),...Array.from({length:MAX_PEOPLE},(_,i)=>option(String(i+1),(i+1)+' người'))]));
  if(!invited?.id)details.append(field('rsvp-side','Bạn dự tiệc nhà nào?',[option('','Chọn nhà trai hoặc nhà gái'),option('Nhà trai','Nhà trai'),option('Nhà gái','Nhà gái')]));
  details.hidden=form.querySelector('input[name="attending"]:checked')?.value!=='yes';
  error.className='rsvp-error';error.setAttribute('role','alert');
  form.querySelector('button[type="submit"]').before(details,error);
  form.addEventListener('change',e=>{error.textContent='';if(e.target.name==='attending')details.hidden=e.target.value!=='yes';});
 };
 // Personal links already know the guest: fill the template's name field and show the name instead.
 const useInvitedName=form=>{
  const input=form.querySelector('input[type="text"]');if(!input)return;
  if(input.value!==invited.name){Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,invited.name);input.dispatchEvent(new Event('input',{bubbles:true}));}
  const wrap=input.parentElement;if(wrap.hasAttribute('data-rsvp-known'))return;
  wrap.setAttribute('data-rsvp-known','');
  const line=document.createElement('p'),name=document.createElement('strong');line.className='rsvp-guest';name.textContent=invited.name;line.append('Khách mời: ',name);wrap.before(line);
 };
 // The template opens its own guest stepper (preset to 1) and message box; ours replace them.
 const hideTemplateExtras=form=>{
  for(const control of form.querySelectorAll('textarea,button[type="button"]')){
   let block=control;while(block.parentElement!==form)block=block.parentElement;
   if(!block.querySelector('input'))block.setAttribute('data-rsvp-unused','');
  }
 };
 const enhance=()=>{for(const choice of document.querySelectorAll('form input[name="attending"][value="yes"]')){const form=choice.closest('form');addDetails(form);hideTemplateExtras(form);if(invited)useInvitedName(form);}};
 const watch=()=>{enhance();new MutationObserver(enhance).observe(document.body,{childList:true,subtree:true});};
 if(document.body)watch();else document.addEventListener('DOMContentLoaded',watch,{once:true});

 // Without a personal link, a random key kept in this browser lets a second answer replace the first.
 let fallbackKey;
 const replyKey=()=>{
  const fresh=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
  try{let key=localStorage.getItem('wedding.rsvp.key');if(!/^[\w-]{16,64}$/.test(key||'')){key=fresh();localStorage.setItem('wedding.rsvp.key',key);}return key;}catch{return fallbackKey=fallbackKey||fresh();}
 };
 const send=async form=>{
  const error=form.querySelector('.rsvp-error'),button=form.querySelector('button[type="submit"]'),fail=(message,control)=>{error.textContent=message;control?.focus();};
  const name=(form.querySelector('input[type="text"]')?.value||'').trim(),choice=form.querySelector('input[name="attending"]:checked');
  if(!name||!choice||button.disabled)return;
  const reply={name,attending:choice.value==='yes',people:0,side:''};
  if(reply.attending){
   const people=form.querySelector('.rsvp-people select'),side=form.querySelector('.rsvp-side select');
   if(!people.value)return fail('Bạn chọn số người đến giúp nhé.',people);
   if(side&&!side.value)return fail('Bạn chọn dự tiệc nhà trai hay nhà gái nhé.',side);
   reply.people=Number(people.value);reply.side=side?.value||'';
  }
  if(!HAS_SERVER)return showPanel(form,reply,false);
  const body={attending:reply.attending};if(reply.attending){body.people=reply.people;if(!invited?.id)body.side=reply.side;}
  if(invited?.id)body.invite=invited.id;else{body.name=name;body.key=replyKey();}
  button.disabled=true;error.dataset.tone='busy';error.textContent='Đang lưu…';
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  let response,message;try{response=await fetch('/api/rsvp',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal});if(response.status===400)message=(await response.json()).error;}catch{}
  clearTimeout(timer);button.disabled=false;delete error.dataset.tone;error.textContent='';
  if(response?.ok)showSaved(form,reply);else if(message)fail(message);else showPanel(form,reply,true);
 };

 // Capture phase on window runs before React's root listener, so the original POST never fires.
 window.addEventListener('submit',e=>{
  if(!isRsvpForm(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();
  send(e.target);
 },true);
})();
