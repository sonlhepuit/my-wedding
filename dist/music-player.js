(()=>{
 const boot=()=>{
  if(window.weddingMusicPlayer)return;
  const audio=document.getElementById('wedding-background-audio')||new Audio('/music/mashup-le-duong-mot-doi.mp3');
  audio.id='wedding-background-audio';audio.hidden=true;audio.loop=true;audio.autoplay=true;audio.preload='auto';audio.volume=.65;
  window.weddingMusicPlayer=audio;
  const button=document.createElement('button');button.id='wedding-music-toggle';button.type='button';button.className='music-toggle';
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.2a4.1 4.1 0 1 0 2 3.5V7h4V3z"/></svg>';
  const label=()=>{const playing=!audio.paused;button.classList.toggle('is-playing',playing);button.setAttribute('aria-pressed',String(playing));button.setAttribute('aria-label',playing?'Tắt nhạc nền Lễ Đường x Một Đời':'Bật nhạc nền Lễ Đường x Một Đời');button.title=playing?'Tắt nhạc · Lễ Đường x Một Đời':'Bật nhạc · Lễ Đường x Một Đời';};
  const muteOthers=()=>{for(const other of document.querySelectorAll('audio'))if(other!==audio){other.pause();other.autoplay=false;}};
  const mount=()=>{if(!audio.isConnected)document.body.append(audio);if(!button.isConnected)document.body.append(button);muteOthers();};
  new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('play',e=>{if(e.target instanceof HTMLAudioElement&&e.target!==audio)e.target.pause();},true);
  audio.addEventListener('play',label);audio.addEventListener('pause',label);audio.addEventListener('error',()=>{label();button.title='Không tải được nhạc. Bấm để thử lại.';});
  let userPaused=false;
  const resume=()=>{if(!userPaused&&audio.paused)play();};
  const play=()=>{
   if(audio.error){audio.load();}
   return audio.play().then(label).catch(()=>{label();button.title=audio.error?'Không tải được MP3 — bấm để thử lại':'Trình duyệt chặn tự phát — bấm để nghe Lễ Đường x Một Đời';});
  };
  button.addEventListener('click',e=>{e.stopPropagation();if(audio.paused){userPaused=false;play();}else{userPaused=true;audio.pause();}});
  // Request audible autoplay. Browsers may require a user gesture.
  const onGesture=e=>{if(!userPaused&&audio.paused&&!button.contains(e.target))play();};
  document.addEventListener('pointerdown',onGesture,{passive:true});document.addEventListener('touchend',onGesture,{passive:true});document.addEventListener('click',onGesture);document.addEventListener('keydown',onGesture);
  window.addEventListener('pageshow',resume);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resume();});
  mount();label();play();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
