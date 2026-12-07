(()=>{
 // Timeline icons by meaning: the template assigned camera/cake/cook images by row order.
 // Each row gets data-tl-icon from its label; timeline-icons.css shows the matching illustrated icon.
 const RULES=[[/XUẤT PHÁT|ĐÓN DÂU/,'depart'],[/XUẤT GIÁ/,'bride'],[/THÀNH HÔN/,'rings'],[/KHAI TIỆC/,'feast'],[/ĐÓN KHÁCH/,'welcome']];
 const update=()=>{
  const h=[...document.querySelectorAll('h2,h3')].find(e=>/LỊCH TRÌNH NGÀY/.test(e.textContent.toLocaleUpperCase('vi')));
  const section=h?.closest('section'); if(!section)return;
  section.dataset.timeline='';
  for(const li of section.querySelectorAll('li')){
   const label=(li.lastElementChild?.textContent||'').toLocaleUpperCase('vi');
   const icon=RULES.find(([re])=>re.test(label))?.[1];
   if(icon&&li.dataset.tlIcon!==icon)li.dataset.tlIcon=icon;
  }
 };
 new MutationObserver(update).observe(document.documentElement,{childList:true,subtree:true});
 update();
})();
