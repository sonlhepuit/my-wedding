(()=>{
 // Background music: starts when the guest opens the invitation (not on the closed cover),
 // then plays the tracks one after another and loops back to the first.
 const TRACKS=[{src:'/music/mashup-le-duong-mot-doi.mp3',title:'Lễ Đường x Một Đời'},{src:'/music/mot-doi.mp3',title:'Một Đời'}];
 const boot=()=>{
  if(window.weddingMusicPlayer)return;
  const audio=document.getElementById('wedding-background-audio')||new Audio();
  audio.id='wedding-background-audio';audio.hidden=true;audio.loop=false;audio.autoplay=false;audio.removeAttribute('autoplay');audio.preload='none';audio.volume=.65;
  // Paths are rewritten for the GitHub Pages sub-path at build time, like the <audio> src.
  let track=0;const trackURL=i=>TRACKS[i].src;
  if(!audio.getAttribute('src'))audio.src=trackURL(0);
  window.weddingMusicPlayer=audio;
  const button=document.createElement('button');button.id='wedding-music-toggle';button.type='button';button.className='music-toggle';
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.2a4.1 4.1 0 1 0 2 3.5V7h4V3z"/></svg>';
  const label=()=>{const playing=!audio.paused,title=TRACKS[track].title;button.classList.toggle('is-playing',playing);button.setAttribute('aria-pressed',String(playing));button.setAttribute('aria-label',(playing?'Tắt nhạc nền ':'Bật nhạc nền ')+title);button.title=(playing?'Tắt nhạc · ':'Bật nhạc · ')+title;};
  const muteOthers=()=>{for(const other of document.querySelectorAll('audio'))if(other!==audio){other.pause();other.autoplay=false;}};
  const mount=()=>{if(!audio.isConnected)document.body.append(audio);if(!button.isConnected)document.body.append(button);muteOthers();};
  new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
  document.addEventListener('play',e=>{if(e.target instanceof HTMLAudioElement&&e.target!==audio)e.target.pause();},true);
  audio.addEventListener('play',label);audio.addEventListener('pause',label);audio.addEventListener('error',()=>{label();button.title='Không tải được nhạc. Bấm để thử lại.';});
  // Playlist: next track when one ends, back to the first after the last.
  audio.addEventListener('ended',()=>{track=(track+1)%TRACKS.length;audio.src=trackURL(track);play();});
  let userPaused=false,opened=!document.querySelector('.cover-stage');
  const play=()=>{
   if(audio.error){audio.load();}
   return audio.play().then(label).catch(()=>{label();button.title=audio.error?'Không tải được MP3 — bấm để thử lại':'Trình duyệt chặn tự phát — bấm để nghe '+TRACKS[track].title;});
  };
  const resume=()=>{if(opened&&!userPaused&&audio.paused)play();};
  button.addEventListener('click',e=>{e.stopPropagation();if(audio.paused){userPaused=false;opened=true;play();}else{userPaused=true;audio.pause();}});
  // "Mở thiệp" is the first tap that may start the music (it also counts as the user gesture browsers require).
  document.addEventListener('click',e=>{if(e.target.closest?.('.cover-stage .cover-content a')){opened=true;resume();}},true);
  // After opening, any tap retries if the browser blocked playback.
  const onGesture=e=>{if(opened&&!button.contains(e.target))resume();};
  document.addEventListener('pointerdown',onGesture,{passive:true});document.addEventListener('touchend',onGesture,{passive:true});document.addEventListener('click',onGesture);document.addEventListener('keydown',onGesture);
  window.addEventListener('pageshow',resume);
  let pausedForVisibility=false;document.addEventListener('visibilitychange',()=>{if(document.hidden){pausedForVisibility=!audio.paused;if(pausedForVisibility)audio.pause();}else if(pausedForVisibility){pausedForVisibility=false;resume();}});
  mount();label();resume();
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
