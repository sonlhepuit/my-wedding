/* Plays the photo show: one film in two framings (wide screens, upright phones), with the song inside it. */
(()=>{'use strict';
const BAR=60/136*4,root=document.documentElement,$=id=>document.getElementById(id),params=new URLSearchParams(location.search),touch=matchMedia('(hover: none)').matches;
// Where each picture begins, in bars of the song. The film is made by the scripts in private/man-led.
const SCENES=[['Cổng hoa',0],['Hồng Sơn & Lan Anh',6.2],['Hành lang ký ức',9.6],['Cô dâu',12.7],['Chú rể',15.2],['Bên nhau',19.1],['Ánh nhìn',22.1],['Nụ hôn',26.5]].map(([name,bar])=>({name,start:bar*BAR}));
const film=$('film'),ui={start:$('start'),startText:$('start-text'),bar:$('bar'),play:$('play'),music:$('music'),full:$('full'),scenes:$('scenes'),back:$('back'),exit:$('exit'),live:$('live')};
let state='loading',tall=null;

/* ---------- way back to the guest's own invitation ---------- */
{
 let home=new URL(ui.back.href);
 try{const from=new URL(document.referrer);if(from.origin===location.origin&&!/\/show\/?$/.test(from.pathname))home=from;}catch{}
 home.searchParams.set('open','1');home.hash='anh-cuoi';for(const link of [ui.back,ui.exit])link.href=home.href;
}

/* ---------- picture ---------- */
function frame(){
 const aspect=innerWidth/innerHeight,upright=aspect<.85,shape=upright?1/2:16/9;
 // Everything that matters stands in the middle, so the film fills every ordinary screen. Only very long LED strips show it whole.
 root.classList.toggle('is-boxed',Math.max(aspect/shape,shape/aspect)>2.2);
 if(upright===tall)return;tall=upright;const at=film.currentTime,playing=state==='playing';
 film.poster=film.dataset[upright?'tallPoster':'widePoster'];film.src=film.dataset[upright?'tall':'wide'];
 if(at>0)film.addEventListener('loadedmetadata',()=>{film.currentTime=at;if(playing)film.play().catch(()=>setState('paused'));},{once:true});
}
function clock(){
 requestAnimationFrame(clock);if(state!=='playing'&&state!=='paused')return;
 const t=film.currentTime,now=SCENES.findLastIndex?SCENES.findLastIndex(s=>t>=s.start-.02):SCENES.reduce((k,s,i)=>t>=s.start-.02?i:k,0),end=SCENES[now+1]?.start??(film.duration||t+1);
 [...ui.scenes.children].forEach((b,i)=>{b.classList.toggle('is-past',i<now);b.classList.toggle('is-now',i===now);if(i===now){b.setAttribute('aria-current','true');b.style.setProperty('--p',Math.min(1,(t-SCENES[now].start)/(end-SCENES[now].start)));}else b.removeAttribute('aria-current');});
}

/* ---------- controls ---------- */
function setState(next){
 state=next;root.dataset.state=next;const playing=next==='playing';
 ui.play.setAttribute('aria-label',playing?'Tạm dừng':'Phát tiếp');ui.play.title=playing?'Tạm dừng (phím cách)':'Phát tiếp (phím cách)';ui.play.classList.toggle('is-paused',!playing);
 if(playing)awake();else{lock?.release?.().catch(()=>{});lock=null;}
 wake();
}
async function play(){
 try{await film.play();setState('playing');}
 catch(error){
  if(error.name==='NotAllowedError'&&!film.muted){film.muted=true;musicLabel();return play();}   // playback software without sound permission
  if(error.name==='AbortError')return;
  console.warn('Trình diễn ảnh',error);setState('failed');ui.startText.textContent='Chưa tải được phim, bấm để thử lại';
 }
}
function begin(){
 if(state==='failed')film.load();ui.startText.textContent='Đang mở…';film.currentTime=0;play().then(()=>{ui.startText.textContent=state==='failed'?ui.startText.textContent:'Xem ảnh cưới';});
 if(!touch&&innerWidth>=900&&!document.fullscreenElement&&!params.has('auto'))root.requestFullscreen?.().catch(()=>{});
 ui.play.focus({preventScroll:true});ui.live.textContent='Đang trình chiếu ảnh cưới';
}
function jump(i){if(state!=='playing'&&state!=='paused')return begin();const n=SCENES.length;film.currentTime=SCENES[((i%n)+n)%n].start;wake();}
const step=by=>{const t=film.currentTime;let now=0;SCENES.forEach((s,i)=>{if(t>=s.start-.02)now=i;});jump(by<0&&t-SCENES[now].start>2.5?now:now+by);};
const toggle=()=>{if(state==='playing'){film.pause();setState('paused');}else if(state==='paused')play();else begin();};
function musicLabel(){const on=!film.muted;ui.music.setAttribute('aria-pressed',String(on));ui.music.setAttribute('aria-label',on?'Tắt nhạc':'Bật nhạc');ui.music.title=on?'Tắt nhạc (M)':'Bật nhạc (M)';}
function toggleMusic(){film.muted=!film.muted;musicLabel();wake();}
function toggleFull(){if(document.fullscreenElement)document.exitFullscreen();else root.requestFullscreen?.().catch(()=>{});}
let hide=0;function wake(){root.classList.add('is-awake');clearTimeout(hide);hide=setTimeout(()=>{if(state!=='playing'||ui.bar.matches(':has(:focus-visible)'))return;if(!touch&&ui.bar.matches(':hover'))return wake();root.classList.remove('is-awake');},2600);}
SCENES.forEach((scene,i)=>{const b=document.createElement('button');b.type='button';b.style.flexGrow=(SCENES[i+1]?.start??30*BAR)-scene.start;b.setAttribute('aria-label',scene.name);b.title=scene.name;b.addEventListener('click',()=>jump(i));ui.scenes.append(b);});
ui.start.addEventListener('click',begin);ui.play.addEventListener('click',toggle);$('prev').addEventListener('click',()=>step(-1));$('next').addEventListener('click',()=>step(1));ui.music.addEventListener('click',toggleMusic);ui.full.addEventListener('click',toggleFull);
if(!document.fullscreenEnabled)ui.full.hidden=true;
document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;ui.full.setAttribute('aria-pressed',String(on));ui.full.setAttribute('aria-label',on?'Thu nhỏ':'Toàn màn hình');});
// Keyboard and presentation remotes (they send Page Up / Page Down).
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;const onButton=e.target.closest?.('button,a');
 const run={ArrowRight:()=>step(1),PageDown:()=>step(1),ArrowLeft:()=>step(-1),PageUp:()=>step(-1),f:toggleFull,F:toggleFull,m:toggleMusic,M:toggleMusic}[e.key]||((e.key===' '||e.key==='Enter')&&!onButton?toggle:null);
 if(run){e.preventDefault();run();}wake();
});
// Mouse: click pauses. Touch: swipe to change picture, tap to show the controls.
const surface=document.querySelector('.stage');let press=null;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')wake();},{passive:true});
surface.addEventListener('pointerdown',e=>{press={x:e.clientX,y:e.clientY,awake:root.classList.contains('is-awake')};});
addEventListener('pointerup',e=>{
 if(!press)return;const dx=e.clientX-press.x,dy=e.clientY-press.y,was=press.awake;press=null;if(state!=='playing'&&state!=='paused')return;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){if(e.pointerType!=='mouse')step(dx<0?1:-1);}
 else if(Math.hypot(dx,dy)<10){if(e.pointerType==='mouse')toggle();else if(was&&state==='playing')root.classList.remove('is-awake');else wake();}
});
addEventListener('pointercancel',()=>{press=null;});

/* ---------- long running on a big screen ---------- */
let lock=null;async function awake(){try{if(!lock||lock.released)lock=await navigator.wakeLock?.request('screen');}catch{}}
let resume=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){resume=state==='playing';if(resume)film.pause();}else if(resume){resume=false;play();}});
let resizing=0;addEventListener('resize',()=>{clearTimeout(resizing);resizing=setTimeout(frame,150);});

film.volume=.9;musicLabel();frame();setState('title');requestAnimationFrame(clock);
if(params.has('auto'))begin();
})();
