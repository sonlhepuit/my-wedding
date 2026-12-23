(()=>{'use strict';
// "Gửi lời chúc", placed before the closing line. Wishes go only to the couple's manager page.
// A personal link sends its guest ID and the server looks up the name; other visitors may type one.
if(location.hostname.endsWith('.github.io'))return; // The static copy has no server to receive wishes.
const LIMIT=500,invited=window.WeddingInvite||null;
const SUGGESTIONS=['Chúc hai bạn trăm năm hạnh phúc, đầu bạc răng long!','Chúc cô dâu chú rể mãi yêu thương, luôn nắm tay nhau thật chặt!','Chúc tổ ấm nhỏ luôn đầy ắp tiếng cười, sớm có tin vui nhé!'];
const section=document.createElement('section');section.className='wishes';section.setAttribute('aria-labelledby','wishes-title');
section.innerHTML=`<h2 id="wishes-title">Gửi lời chúc</h2>
<p class="wishes-lead">Đôi lời nhắn gửi tới Hồng Sơn &amp; Lan Anh</p>
<div class="wishes-card">
<form novalidate>
<p class="wishes-from" hidden>Lời chúc từ <strong></strong></p>
<label class="wishes-name"><span>Tên của bạn</span><input name="name" type="text" maxlength="120" autocomplete="name" placeholder="Để trống nếu muốn ẩn danh"></label>
<label class="wishes-trap" aria-hidden="true">Website<input name="website" type="text" tabindex="-1" autocomplete="off"></label>
<label class="wishes-message"><span>Lời chúc</span><textarea name="message" rows="4" maxlength="${LIMIT}" placeholder="Viết lời chúc của bạn…" aria-describedby="wishes-count"></textarea></label>
<p id="wishes-count" class="wishes-count">0/${LIMIT}</p>
<div class="wishes-ideas" role="group" aria-label="Lời chúc gợi ý"></div>
<p class="wishes-error" role="alert"></p>
<button type="submit" class="wishes-send">Gửi lời chúc</button>
<p class="wishes-note">Chỉ cô dâu chú rể đọc được lời chúc này.</p>
</form>
<div class="wishes-thanks" tabindex="-1" hidden><span class="wishes-heart" aria-hidden="true">♥</span><p class="wishes-thanks-title"></p><p>Lời chúc đã tới tay cô dâu chú rể.</p><button type="button" class="wishes-again">Gửi thêm lời chúc</button></div>
</div>`;
const $=selector=>section.querySelector(selector),form=$('form'),nameInput=$('[name=name]'),message=$('textarea'),error=$('.wishes-error'),send=$('.wishes-send'),thanks=$('.wishes-thanks');
if(invited){$('.wishes-from').hidden=false;$('.wishes-from strong').textContent=invited.name;$('.wishes-name').remove();}
else{const to=new URLSearchParams(location.search).get('to');if(to)try{nameInput.value=window.WeddingGuests.guestName(to);}catch{}}
const count=()=>{$('.wishes-count').textContent=message.value.length+'/'+LIMIT;};
message.addEventListener('input',()=>{count();error.textContent='';});
for(const text of SUGGESTIONS){const idea=document.createElement('button');idea.type='button';idea.textContent=text;idea.addEventListener('click',()=>{message.value=text;count();error.textContent='';});$('.wishes-ideas').append(idea);}
form.addEventListener('submit',async event=>{
 event.preventDefault();if(send.disabled)return;
 if(!message.value.trim()){error.textContent='Bạn viết vài lời chúc trước khi gửi nhé.';message.focus();return;}
 const body={message:message.value,website:$('[name=website]').value};if(invited)body.invite=invited.id;else body.name=nameInput.value;
 send.disabled=true;send.textContent='Đang gửi…';error.textContent='';
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
  let response;try{response=await fetch('/api/wish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:controller.signal});}catch{throw Error('Chưa gửi được. Bạn kiểm tra mạng rồi thử lại nhé.');}
  if(!response.ok)throw Error((await response.json().catch(()=>({}))).error||'Chưa gửi được lời chúc. Bạn thử lại sau nhé.');
  const name=invited?.name||nameInput.value.trim();$('.wishes-thanks-title').textContent=name?'Cảm ơn '+name+'!':'Cảm ơn bạn!';
  message.value='';count();form.hidden=true;thanks.hidden=false;thanks.focus({preventScroll:true});
 }catch(failure){error.textContent=failure.message;}
 finally{clearTimeout(timer);send.disabled=false;send.textContent='Gửi lời chúc';}
});
$('.wishes-again').addEventListener('click',()=>{thanks.hidden=true;form.hidden=false;message.focus({preventScroll:true});});
// The invitation is rendered by the template; put the section back whenever its closing line is redrawn.
const closing=()=>[...document.querySelectorAll('.demo-page footer')].find(footer=>footer.textContent.includes('Sự hiện diện của quý'));
function mount(){if(section.isConnected)return;closing()?.before(section);}
new MutationObserver(mount).observe(document.documentElement,{childList:true,subtree:true});mount();
})();
