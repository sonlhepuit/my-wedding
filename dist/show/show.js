/* Runs the photo show: title page, clock, music, captions and controls. */
(()=>{'use strict';
const Film=window.WeddingShowFilm,Stage=window.WeddingShowStage,$=id=>document.getElementById(id);
const root=document.documentElement,params=new URLSearchParams(location.search);
const motion=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(hover: none)').matches;
const ui={start:$('start'),startText:$('start-text'),bar:$('bar'),play:$('play'),music:$('music'),full:$('full'),scenes:$('scenes'),note:$('note'),noteSmall:$('note-small'),noteBig:$('note-big'),back:$('back'),exit:$('exit'),live:$('live')};
const small=touch||(navigator.deviceMemory&&navigator.deviceMemory<=4)||Math.max(screen.width,screen.height)<1000;

let stage=Stage.createStage($('stage'),{flat:params.has('flat')}),state='loading',time=0,quality=1,last=0,slow=0,frames=0,drawnScene=-1;
const look={x:0,y:0},aim={x:0,y:0};

/* ---------- way back to the guest's own invitation ---------- */
{
 let home=new URL(ui.back.href);
 try{const from=new URL(document.referrer);if(from.origin===location.origin&&!/\/show\/?$/.test(from.pathname))home=from;}catch{}
 home.searchParams.set('open','1');home.hash='anh-cuoi';for(const link of [ui.back,ui.exit])link.href=home.href;
}

/* ---------- music: the film follows the song, so cuts land on the beat ---------- */
const song=new Audio($('stage').parentElement.dataset.song);song.preload='auto';song.volume=.8;
let wantMusic=true,shift=0;
const songOn=()=>!song.paused&&!song.ended&&song.readyState>2;
/** Tie the film to the song at the nearest bar; the clock then drifts there a little at a time, so nothing jumps. */
const gap=()=>song.currentTime-Film.SONG_LEAD-shift-time;
function tie(){if(Math.abs(gap())>.06)shift+=Math.round(gap()/Film.BAR)*Film.BAR;}
function playSong(){if(!wantMusic)return;song.play().then(()=>{if(state!=='playing')song.pause();else tie();musicLabel();}).catch(()=>musicLabel());}
function musicLabel(){const on=wantMusic&&!song.paused;ui.music.setAttribute('aria-pressed',String(on));ui.music.setAttribute('aria-label',on?'Tắt nhạc':'Bật nhạc');ui.music.title=on?'Tắt nhạc (M)':'Bật nhạc (M)';}
song.addEventListener('ended',()=>{song.currentTime=0;playSong();});song.addEventListener('pause',musicLabel);song.addEventListener('play',musicLabel);

/* ---------- clock and drawing ---------- */
function resize(){
 const w=innerWidth,h=innerHeight;if(!w||!h)return;
 const limit=(stage.kind==='webgl'?(small?1.3e6:3.7e6):1.0e6)*quality,ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(limit/(w*h)));
 stage.resize(Math.round(w*ratio),Math.round(h*ratio));dirty=true;
}
let dirty=true,resizing=0;
function tick(now){
 requestAnimationFrame(tick);const dt=Math.min(.1,(now-last)/1000||0);last=now;if(state==='loading'||document.hidden||lost)return;
 if(state==='playing'){
  time+=dt;
  if(songOn()){if(Math.abs(gap())>Film.BAR*.6)tie();time+=Math.max(-.15*dt,Math.min(.15*dt,gap()));}
  if(time>=Film.LENGTH*4){time-=Film.LENGTH*2;shift+=Film.LENGTH*2;}
 }
 look.x+=(aim.x-look.x)*Math.min(1,dt*3);look.y+=(aim.y-look.y)*Math.min(1,dt*3);
 const calm=motion.matches,shown=state==='title'?0:Math.max(0,time);
 // A paused show on the plain canvas has nothing left to move.
 if(stage.kind==='canvas'&&state!=='playing'&&!dirty)return;dirty=false;
 const frame=Film.frameAt(shown,innerWidth/innerHeight,{still:calm});
 stage.draw(frame,{time:now/1000,look,calm});words(frame,shown);
 if(state==='playing'&&dt>0){frames++;slow+=dt;if(frames===90){const mean=slow/frames;if(mean>.024&&quality>.35){quality*=.7;resize();}frames=0;slow=0;}}
}
/** Captions sit on the wall: they follow the camera like everything else in the picture. */
function words(frame,shown){
 const {scene,local,tall}=frame,note=state==='title'?null:scene.note,on=note&&Film.wordsAt(scene,local).rise>.6&&local<scene.length-Film.FADE*.5;
 ui.note.classList.toggle('is-on',!!on);
 if(note){
  if(ui.note.dataset.scene!==scene.id){ui.note.dataset.scene=scene.id;ui.noteSmall.textContent=note.text[0];ui.noteBig.textContent=note.text[1];}
  const [u,v,align='center']=tall?note.tall:note.wide,c=frame.b.cam,x=(u-c.x)/c.w+.5,y=(v-c.y)/c.h+.5;ui.note.dataset.align=align;
  ui.note.style.transform=`translate(${(x*innerWidth).toFixed(1)}px,${(y*innerHeight).toFixed(1)}px)`;
 }
 const closing=state!=='title'&&scene.id==='thanks'&&local>Film.BAR*2.3&&local<scene.length-.5;root.classList.toggle('show-thanks',closing);
 if(frame.index!==drawnScene){drawnScene=frame.index;[...ui.scenes.children].forEach((b,i)=>{b.classList.toggle('is-past',i<frame.index);b.classList.toggle('is-now',i===frame.index);if(i===frame.index)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');});}
 ui.scenes.children[frame.index]?.style.setProperty('--p',state==='title'?0:Math.min(1,local/scene.length));
}

/* ---------- controls ---------- */
function setState(next){
 state=next;dirty=true;root.dataset.state=next;const playing=next==='playing';
 ui.play.setAttribute('aria-label',playing?'Tạm dừng':'Phát tiếp');ui.play.title=playing?'Tạm dừng (phím cách)':'Phát tiếp (phím cách)';ui.play.classList.toggle('is-paused',!playing);
 if(playing){awake();playSong();}else{song.pause();lock?.release?.().catch(()=>{});lock=null;}
 wake();
}
function begin(){
 if(state!=='title')return;time=-Math.min(.9,Film.SONG_LEAD);try{song.currentTime=0;}catch{}shift=0;setState('playing');
 if(!touch&&innerWidth>=900&&!document.fullscreenElement&&!params.has('auto'))document.documentElement.requestFullscreen?.().catch(()=>{});
 ui.play.focus({preventScroll:true});ui.live.textContent='Đang trình chiếu ảnh cưới';
}
let jumping=0;
function jump(index){
 if(state==='loading')return;if(state==='title'){begin();return;}
 clearTimeout(jumping);root.classList.add('is-jumping');
 jumping=setTimeout(()=>{const n=Film.SCENES.length,scene=Film.SCENES[((index%n)+n)%n];time=scene.start+Film.FADE;tie();dirty=true;root.classList.remove('is-jumping');},260);
 wake();
}
const step=by=>jump(Film.sceneAt(Math.max(0,time))+by);
const toggle=()=>{if(state==='title')begin();else if(state==='playing')setState('paused');else if(state==='paused')setState('playing');};
function toggleMusic(){wantMusic=song.paused;if(wantMusic){if(state==='playing')playSong();}else song.pause();musicLabel();wake();}
function toggleFull(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});}
let hide=0;
function wake(){root.classList.add('is-awake');clearTimeout(hide);hide=setTimeout(()=>{if(state==='playing'&&!ui.bar.matches(':focus-within:has(:focus-visible)'))root.classList.remove('is-awake');},2800);}

Film.SCENES.forEach((scene,i)=>{const b=document.createElement('button');b.type='button';b.style.flexGrow=scene.bars;b.setAttribute('aria-label',`Cảnh ${i+1} trên ${Film.SCENES.length}`);b.addEventListener('click',()=>jump(i));ui.scenes.append(b);});
ui.start.addEventListener('click',()=>{if(state==='title')begin();else if(state==='failed')load();});
ui.play.addEventListener('click',toggle);$('prev').addEventListener('click',()=>step(-1));$('next').addEventListener('click',()=>step(1));ui.music.addEventListener('click',toggleMusic);ui.full.addEventListener('click',toggleFull);
if(!document.fullscreenEnabled)ui.full.hidden=true;
document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;ui.full.setAttribute('aria-pressed',String(on));ui.full.setAttribute('aria-label',on?'Thu nhỏ':'Toàn màn hình');});
// Keyboard and presentation remotes (they send Page Up / Page Down).
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;const onButton=e.target.closest?.('button,a');
 const run={ArrowRight:()=>step(1),PageDown:()=>step(1),ArrowLeft:()=>step(-1),PageUp:()=>step(-1),f:toggleFull,F:toggleFull,m:toggleMusic,M:toggleMusic}[e.key]||((e.key===' '&&!onButton)||(e.key==='Enter'&&!onButton)?toggle:null);
 if(run){e.preventDefault();run();}wake();
});
// Mouse: the picture turns slightly with the pointer. Touch: swipe to change scene, tap to show the controls.
const surface=document.querySelector('.stage');let press=null;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){aim.x=e.clientX/innerWidth*2-1;aim.y=e.clientY/innerHeight*2-1;wake();}else if(press){aim.x=Math.max(-1,Math.min(1,(e.clientX-press.x)/innerWidth*2));}},{passive:true});
surface.addEventListener('pointerdown',e=>{press={x:e.clientX,y:e.clientY,awake:root.classList.contains('is-awake')};});
addEventListener('pointerup',e=>{
 if(!press)return;const dx=e.clientX-press.x,dy=e.clientY-press.y,was=press.awake;press=null;if(e.pointerType!=='mouse')aim.x=0;
 if(state==='title'||state==='loading')return;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){if(e.pointerType!=='mouse')step(dx<0?1:-1);}
 else if(Math.hypot(dx,dy)<10){if(e.pointerType==='mouse')toggle();else if(was&&state==='playing')root.classList.remove('is-awake');else wake();}
});
addEventListener('pointercancel',()=>{press=null;aim.x=0;});

/* ---------- long running on a big screen ---------- */
let lock=null;async function awake(){try{if(!lock||lock.released)lock=await navigator.wakeLock?.request('screen');}catch{}}
let resume=false;document.addEventListener('visibilitychange',()=>{
 if(document.hidden){resume=state==='playing';if(resume)song.pause();}
 else{last=performance.now();dirty=true;if(resume){resume=false;awake();playSong();}}
});
addEventListener('resize',()=>{clearTimeout(resizing);resizing=setTimeout(resize,120);});
let lost=false,pictures=null;
function watch(){const c=$('stage');c.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;});c.addEventListener('webglcontextrestored',async()=>{stage=Stage.createStage(c);resize();await stage.setPictures(pictures);lost=false;dirty=true;});}

/* ---------- start ---------- */
async function load(){
 state='loading';root.dataset.state='loading';ui.start.disabled=true;ui.startText.textContent='Đang chuẩn bị ảnh…';
 try{
  await Promise.all([document.fonts.load(`500 100px ${Stage.SERIF}`,'Hồng Sơn & Lan Anh Trăm Năm Thành Hôn'),Stage.loadPictures(small,p=>{ui.startText.textContent=`Đang chuẩn bị ảnh ${Math.round(p*100)}%`;}).then(p=>{pictures=p;})]);
  resize();await stage.setPictures(pictures);
 }catch(error){console.warn('Trình diễn ảnh',error);state='failed';root.dataset.state='failed';ui.start.disabled=false;ui.startText.textContent='Chưa tải được ảnh, bấm để thử lại';return;}
 ui.start.disabled=false;ui.startText.textContent='Bắt đầu trình chiếu';watch();setState('title');requestAnimationFrame(()=>root.classList.add('is-ready'));
 if(params.has('auto'))begin();
}
musicLabel();requestAnimationFrame(tick);load();
// For checking single moments: /show/?at=30 opens the film there, paused.
if(params.has('at'))(async()=>{while(state==='loading')await new Promise(r=>setTimeout(r,60));if(state!=='title')return;wantMusic=false;time=Number(params.get('at'))||0;setState('paused');root.dataset.at='ready';})();
})();
