(function(root){
'use strict';
const weddingDates=['2027-01-22','2027-01-23'];
// TEMPORARY review range: fireworks every day from today until the wedding. Set to null before going live.
const testRange=['2026-12-04','2027-01-21'];
const vnDate=now=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
function isWeddingDay(now,dates=weddingDates){
 return dates.includes(vnDate(now));
}
function inRange(now,range){
 if(!range)return false;
 const date=vnDate(now);
 return date>=range[0]&&date<=range[1];
}
function fireworkProfile(width,{lowPower=false,elapsed=0}={}){
 const base=width<600?{radius:180,shells:3,particles:112,limit:720,interval:1500}:{radius:Math.min(380,width*.3),shells:5,particles:170,limit:1600,interval:1250};
 const profile=lowPower?{...base,shells:2,particles:64,limit:360,interval:2100,fps:30}:{...base,fps:60};
 const calm=Math.max(0,Math.min(1,(elapsed-6000)/10000));
 return {...profile,shells:Math.round(profile.shells+(1-profile.shells)*calm),particles:Math.round(profile.particles*(1-.45*calm)),interval:Math.round(profile.interval+(5000-profile.interval)*calm)};
}
if(typeof module==='object'&&module.exports){module.exports={isWeddingDay,inRange,fireworkProfile};return;}
const isActiveDay=()=>{const now=new Date();return isWeddingDay(now)||inRange(now,testRange);};
const boot=()=>{
 if(document.getElementById('wedding-fireworks'))return;
 const canvas=document.createElement('canvas');canvas.id='wedding-fireworks';canvas.setAttribute('aria-hidden','true');document.body.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx){canvas.remove();return;}
 const button=document.createElement('button');button.id='wedding-celebration-toggle';button.type='button';button.className='celebration-toggle';document.body.append(button);
 const remount=()=>{if(!canvas.isConnected)document.body.append(canvas);if(!button.isConnected)document.body.append(button);};new MutationObserver(remount).observe(document.body,{childList:true});
 const motion=matchMedia('(prefers-reduced-motion: reduce)');let enabled=false,manual=null,previewUntil=0,frame=0,last=0,next=0,width=0,height=0,particles=[],rockets=[];
 const palettes=[['#ffd36c','#fff5c5','#e89539'],['#f99fbb','#fff1e3','#e35b82'],['#ffd978','#fff7dc','#ecb347'],['#c76485','#ffc7d8','#ffe5a7']];
 const lowPower=Boolean(navigator.connection?.saveData||(navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4));
 let celebrationStart=performance.now();
 const sprites=new Map();let volley=0,queue=[],flashes=[],profile=fireworkProfile(innerWidth,{lowPower});
 const resize=()=>{width=innerWidth;height=innerHeight;profile=fireworkProfile(width,{lowPower});const ratio=Math.min(devicePixelRatio||1,lowPower?1:1.5);canvas.width=width*ratio;canvas.height=height*ratio;ctx.setTransform(ratio,0,0,ratio,0,0);};
 function glow(color){
  if(sprites.has(color))return sprites.get(color);
  const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d');
  const gradient=g.createRadialGradient(16,16,0,16,16,16);gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.12,color);gradient.addColorStop(.38,color+'99');gradient.addColorStop(1,color+'00');g.fillStyle=gradient;g.fillRect(0,0,32,32);sprites.set(color,c);return c;
 }
 function particle(x,y,vx,vy,color,life,size,willow){
  if(particles.length>=profile.limit)return;
  particles.push({x,y,vx,vy,color,life,age:0,size,willow,trail:[x,y,x,y,x,y]});
 }
 function burst(x,y,kind,palette){
  const radius=profile.radius*(.85+Math.random()*.3),count=profile.particles;
  flashes.push({x,y,r:radius,age:0});
  for(let i=0;i<count;i++){
   const angle=i/count*Math.PI*2;
   const band=i%3===0?.52:1;
   let vx=Math.cos(angle),vy=Math.sin(angle),speed=radius*(.95+Math.random()*.25)*band;
   if(kind===2){vx=16*Math.pow(Math.sin(angle),3)/17;vy=-(13*Math.cos(angle)-5*Math.cos(2*angle)-2*Math.cos(3*angle)-Math.cos(4*angle))/17;speed*=1.15;}
   if(kind===1){speed*=.92;}
   particle(x,y,vx*speed,vy*speed,palette[i%palette.length],kind===1?3.2+Math.random()*.6:2.2+Math.random()*.8,1.3+Math.random()*1.2,kind===1);
  }
  // Dense glitter at the centre complements the two outer rings.
  for(let i=0;i<count*.3;i++){const angle=Math.random()*Math.PI*2,speed=Math.random()*radius*.6;particle(x,y,Math.cos(angle)*speed,Math.sin(angle)*speed,palette[0],1.5+Math.random(),.8+Math.random(),false);}
 }
 function salvo(time){
  const count=profile.shells,kind=volley%4;volley++;
  for(let i=0;i<count;i++){
   const spread=(i+.5)/count;
   queue.push({at:time+i*145,x:width*(.1+.8*spread),target:height*(.16+Math.random()*.28),kind:kind===3?(i%3):kind,palette:palettes[(volley+i)%palettes.length]});
  }
 }
 function draw(time){
  frame=0;if(!enabled||document.hidden)return;
  if(time-last<1000/profile.fps-1){frame=requestAnimationFrame(draw);return;}
  const dt=Math.min((time-last)/1000||.016,.045);last=time;ctx.clearRect(0,0,width,height);
  // The 3D film ends on fireworks of its own; hold ours back so its greeting stays readable.
  if(time>next&&!document.documentElement.hasAttribute('data-wedding-finale')){profile=fireworkProfile(width,{lowPower,elapsed:time-celebrationStart});salvo(time);next=time+profile.interval;}
  while(queue.length&&queue[0].at<=time){const q=queue.shift();rockets.push({...q,y:height+12,startX:width*.5,age:0,trail:[]});}
  for(const r of rockets){
   r.age+=dt;r.y-=height*1.1*dt;r.trail.push(r.x,r.y);if(r.trail.length>22)r.trail.splice(0,2);
   ctx.globalAlpha=.8;ctx.strokeStyle=r.palette[0];ctx.lineWidth=1.8;ctx.beginPath();for(let i=0;i<r.trail.length;i+=2)i?ctx.lineTo(r.trail[i],r.trail[i+1]):ctx.moveTo(r.trail[i],r.trail[i+1]);ctx.stroke();
   ctx.drawImage(glow(r.palette[0]),r.x-7,r.y-7,14,14);
   if(r.y<=r.target){burst(r.x,r.y,r.kind,r.palette);r.done=true;}
  }
  rockets=rockets.filter(r=>!r.done);
  for(const f of flashes){f.age+=dt;const alpha=Math.max(0,1-f.age/.45);ctx.globalAlpha=alpha*.18;ctx.drawImage(glow('#ffd978'),f.x-f.r*.5,f.y-f.r*.5,f.r,f.r);}
  flashes=flashes.filter(f=>f.age<.45);
  for(const p of particles){
   p.age+=dt;const fade=Math.max(0,1-p.age/p.life);
   p.trail.push(p.x,p.y);if(p.trail.length>(p.willow?18:10))p.trail.splice(0,2);
   p.vx*=Math.pow(p.willow?.988:.98,dt*60);p.vy*=Math.pow(.991,dt*60);p.vy+=(p.willow?38:27)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
   ctx.globalAlpha=fade;ctx.strokeStyle=p.color;ctx.lineWidth=p.size*(.4+fade*.6);ctx.beginPath();
   for(let i=0;i<p.trail.length;i+=2)i?ctx.lineTo(p.trail[i],p.trail[i+1]):ctx.moveTo(p.trail[i],p.trail[i+1]);ctx.lineTo(p.x,p.y);ctx.stroke();
   const size=p.size*(p.willow?5:7);ctx.globalAlpha=fade*.85;ctx.drawImage(glow(p.color),p.x-size/2,p.y-size/2,size,size);
  }
  particles=particles.filter(p=>p.age<p.life);ctx.globalAlpha=1;
  if(previewUntil&&Date.now()>=previewUntil){previewUntil=0;manual=null;sync();return;}
  frame=requestAnimationFrame(draw);
 }
 function sync(){
  enabled=!motion.matches&&(manual===null?isActiveDay():manual);
  // Icon-only round button; the label stays available to screen readers and as a tooltip.
  if(!button.querySelector('svg'))button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><g class="fw-burst" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.8v3.4M12 17.8v3.4M2.8 12h3.4M17.8 12h3.4M5.5 5.5l2.4 2.4M16.1 16.1l2.4 2.4M5.5 18.5l2.4-2.4M16.1 7.9l2.4-2.4"/></g><circle cx="12" cy="12" r="2.3" fill="currentColor"/><path class="fw-slash" d="M4.5 19.5l15-15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  const label=enabled?'Tắt pháo hoa':'Xem pháo hoa';
  button.setAttribute('aria-label',label);button.setAttribute('aria-pressed',String(enabled));button.classList.toggle('is-on',enabled);
  button.title=motion.matches?'Bật chuyển động trong cài đặt thiết bị để xem pháo hoa':(enabled?'Tắt pháo hoa':(isActiveDay()?'Bật lại pháo hoa':'Xem thử pháo hoa trong 20 giây'));
  if(frame){cancelAnimationFrame(frame);frame=0;}
  if(enabled&&!document.hidden){last=performance.now();next=0;frame=requestAnimationFrame(draw);}else{ctx.clearRect(0,0,width,height);particles=[];rockets=[];queue=[];flashes=[];}
 }
 button.addEventListener('click',()=>{if(motion.matches)return;manual=!enabled;if(manual)celebrationStart=performance.now();previewUntil=manual&&!isActiveDay()?Date.now()+20000:0;sync();});
 document.addEventListener('click',event=>{if(event.target.closest?.('.cover-stage .cover-content a')){celebrationStart=performance.now();next=0;}},true);
 document.addEventListener('visibilitychange',sync);motion.addEventListener('change',sync);window.addEventListener('resize',resize,{passive:true});resize();sync();
 setInterval(()=>{if(!previewUntil)sync();},30000);
};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(typeof window!=='undefined'?window:globalThis);
