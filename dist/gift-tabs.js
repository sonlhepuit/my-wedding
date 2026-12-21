(()=>{
 // Gift dialog: show one QR at a time (groom / bride tabs) so a phone camera
 // never picks up the other person's code. Works on top of the compiled React
 // dialog using data attributes only, so React re-renders are not disturbed.
 const QR_IMG='img[alt^="QR -"]';

 const legacyCopy=text=>new Promise((resolve,reject)=>{
   const area=document.createElement('textarea');area.value=text;area.setAttribute('readonly','');
   area.style.cssText='position:fixed;opacity:0;top:0;left:0';document.body.append(area);area.select();
   try{document.execCommand('copy')?resolve():reject();}catch(e){reject(e);}finally{area.remove();}
 });
 // Clipboard API first; older in-app browsers (Zalo, Messenger) fall back to execCommand.
 const copyText=text=>navigator.clipboard&&window.isSecureContext
  ?navigator.clipboard.writeText(text).catch(()=>legacyCopy(text))
  :legacyCopy(text);

 const enhance=box=>{
  if(box.dataset.giftEnhanced)return;
  const cards=[...box.querySelectorAll(QR_IMG)].map(img=>img.closest('.flex-col'));
  if(cards.length<2||!cards[0])return;
  const grid=cards[0].parentElement;
  if(!grid||cards.some(c=>c.parentElement!==grid))return;
  box.dataset.giftEnhanced='1';box.dataset.giftActive='0';
  grid.dataset.giftGrid='';

  const tabs=document.createElement('div');
  tabs.className='gift-tabs';tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Chọn người nhận quà');
  const buttons=cards.map((card,i)=>{
   card.dataset.giftCard=String(i);card.setAttribute('role','tabpanel');
   const title=(card.querySelector('h3')?.textContent||'').split(' - ');
   const role=title[0]||(i?'Cô Dâu':'Chú Rể'),name=title.slice(1).join(' - ');
   const tab=document.createElement('button');
   tab.type='button';tab.className='gift-tab';tab.setAttribute('role','tab');
   tab.innerHTML='<span class="gift-tab__role"></span><span class="gift-tab__name"></span>';
   tab.querySelector('.gift-tab__role').textContent=role;tab.querySelector('.gift-tab__name').textContent=name;
   tab.addEventListener('click',()=>select(i,true));
   tabs.append(tab);

   const number=card.querySelector('p.font-mono')?.textContent.trim();
   if(number&&!card.querySelector('.gift-copy')){
    const copy=document.createElement('button');
    copy.type='button';copy.className='gift-copy';
    copy.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg><span>Sao chép STK</span>';
    copy.addEventListener('click',()=>{
     const label=copy.querySelector('span');
     copyText(number.replace(/\s+/g,'')).then(()=>{label.textContent='Đã chép';copy.classList.add('is-done');})
      .catch(()=>{label.textContent=number;})
      .finally(()=>setTimeout(()=>{label.textContent='Sao chép STK';copy.classList.remove('is-done');},1800));
    });
    card.append(copy);
   }
   return tab;
  });

  const hint=document.createElement('p');
  hint.className='gift-hint';hint.textContent='Mở ứng dụng ngân hàng và quét mã bên dưới';
  grid.before(tabs,hint);

  const select=(i,focus)=>{
   box.dataset.giftActive=String(i);
   buttons.forEach((b,j)=>{b.setAttribute('aria-selected',String(i===j));b.tabIndex=i===j?0:-1;});
   cards.forEach((c,j)=>c.setAttribute('aria-hidden',String(i!==j)));
   if(focus)buttons[i].focus({preventScroll:true});
  };
  tabs.addEventListener('keydown',e=>{
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
   e.preventDefault();select((Number(box.dataset.giftActive)+1)%cards.length,true);
  });
  // Horizontal swipe on the QR area switches person on phones.
  let startX=null,startY=null;
  grid.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;},{passive:true});
  grid.addEventListener('touchend',e=>{
   if(startX===null)return;
   const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;startX=null;
   if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)select(dx<0?1:0,false);
  },{passive:true});
  select(window.WeddingGuestHome==='bride'?1:0,false);
 };

 // Only touch an opened dialog: by then React has hydrated the server-rendered markup.
 const scan=()=>{for(const img of document.querySelectorAll('dialog[open] '+QR_IMG)){const box=img.closest('.modal-box');if(box)enhance(box);}};
 const boot=()=>{scan();new MutationObserver(scan).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
