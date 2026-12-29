/* Draws one moment of the show. Two painters share the same film: WebGL (depth, focus, sunlight, the veil; see shaders.js)
   and a plain canvas for screens without it. */
(function(root){
'use strict';
const Film=root.WeddingShowFilm,BASE='/show/photos/';
const PHOTOS={garden:{wide:'garden.webp',map:'garden-map.webp'}};
for(const id of ['0834','1006','1019','1088','1134'])PHOTOS[id]={photo:id+'.webp',map:id+'-map.webp',wide:'garden.webp'};
PHOTOS['1527']={photo:'1527.webp',map:'1527-map.webp',wide:'1527-wide.webp'};
// Close-ups and the part of the photo they cover: left, top, width, height.
const CLOSE={'0834':[.10,.20,.80,.32],'1527':[.12,.02,.76,.32],'1088':[.16,.34,.58,.30],'1134':[.14,.18,.72,.28]};
for(const id in CLOSE)PHOTOS[id].close=id+'-close.webp';
const SERIF='ShowSerif';

/* ---------- pictures ---------- */
function shrink(img,limit){
 const k=Math.min(1,limit/Math.max(img.naturalWidth,img.naturalHeight));if(k===1)return img;
 const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(img,0,0,c.width,c.height);return c;
}
function fetchImage(name,tries=3){
 return new Promise((yes,no)=>{const img=new Image();img.decoding='async';
  img.onload=()=>(img.decode?img.decode().catch(()=>{}):Promise.resolve()).then(()=>yes(img));
  img.onerror=()=>{if(tries>1)setTimeout(()=>fetchImage(name,tries-1).then(yes,no),900);else no(new Error(name));};img.src=BASE+name;});
}
async function loadPictures(small,progress){
 const names=[...new Set([...Object.values(PHOTOS).flatMap(p=>Object.values(p)),'light.webp'])],out={};let done=0;
 await Promise.all(names.map(async name=>{
  try{const img=await fetchImage(name),map=name.includes('-map');out[name]=small?shrink(img,map?1024:name.includes('-close')?1400:2048):img;}
  catch(error){if(!name.includes('-close'))throw error;}   // a missing close-up falls back to the whole photo
  progress(++done/names.length);
 }));
 return out;
}

/* ---------- words on the wall ---------- */
/** Lay out a scene's words in photo shares and paint them into a texture-sized canvas. */
function setWords(scene,aspect){
 if(!scene.words)return null;
 const tall=Film.isTall(aspect),spec=tall?scene.words.tall:scene.words.wide,probe=document.createElement('canvas').getContext('2d');
 const font=size=>`500 ${size}px ${SERIF}, "Times New Roman", serif`,at100=text=>{probe.font=font(100);return probe.measureText(text).width/100;};
 // Shrink the words when the screen is too narrow to show them whole at the end of the shot.
 const cam=Film.view(scene,aspect,scene.length),left=cam.x-cam.w*.475,right=cam.x+cam.w*.475;let em=spec.em;
 for(const [text,align,u] of spec.parts){const width=at100(text)*1.5,room=align==='right'?u-left:align==='left'?right-u:2*Math.min(u-left,right-u);em=Math.min(em,room/width);}
 const lead=(spec.lead||1)*em,items=spec.parts.map(([text,align,u,row=0])=>{const small=text==='&',size=em*(small?.62:1),width=at100(text)*size*1.5;return {text,size,x:align==='right'?u-width:align==='left'?u:u-width/2,y:spec.v+row*lead+(small?-em*.05:0),width};});
 // Room around the letters for the shadows they throw.
 const pad=em*.5,x0=Math.min(...items.map(i=>i.x))-pad*1.5,x1=Math.max(...items.map(i=>i.x+i.width))+pad*1.5,y0=Math.min(...items.map(i=>i.y-i.size*.85))-pad,y1=Math.max(...items.map(i=>i.y+i.size*.5))+pad;
 const box=[x0,y0,x1-x0,y1-y0],W=2048,perU=W/box[2],H=Math.min(2048,Math.round(box[3]*perU*1.5)),canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const g=canvas.getContext('2d');g.fillStyle='#fff';g.textBaseline='alphabetic';
 for(const i of items){g.font=font(i.size*1.5*perU);g.fillText(i.text,(i.x-x0)*perU,(i.y-y0+i.size*.27)*perU*1.5);}
 return {canvas,box,em};
}

/** How far the next picture has come in where no veil is drawn: the dissolve happens while the veil would cover the screen. */
const plainMix=frame=>frame.sweep?Film.ease((frame.sweep-.3)/.4):frame.mix;

/* ---------- WebGL ---------- */
class GLStage{
 constructor(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});if(!gl)throw new Error('no webgl2');
  this.canvas=canvas;this.gl=gl;this.kind='webgl';
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const S=root.WeddingShowShaders;this.plate=this.program(S.PLATE,['uPhoto','uClose','uMap','uWide','uWords','uGarden','uLight']);this.paper=this.program(S.PAPER,['uLight']);this.lens=this.program(S.LENS,['uA','uB','uGarden','uBloom']);
  const none=document.createElement('canvas');none.width=none.height=1;this.none=this.texture(none);this.textures={};this.words=new Map();this.films=[];
 }
 program(fragment,samplers){
  const gl=this.gl,shader=(type,text)=>{const x=gl.createShader(type);gl.shaderSource(x,text);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(x));return x;};
  const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,root.WeddingShowShaders.VERTEX));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.bindAttribLocation(program,0,'p');gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program)||'link');
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.useProgram(program);
  const at={},count=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);for(let i=0;i<count;i++){const name=gl.getActiveUniform(program,i).name;at[name]=gl.getUniformLocation(program,name);}
  samplers.forEach((name,i)=>gl.uniform1i(at[name],i));
  return {use:textures=>{gl.useProgram(program);samplers.forEach((name,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,textures[name]||this.none);});return at;}};
 }
 texture(source,mirror=false){
  const gl=this.gl,t=gl.createTexture();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.generateMipmap(gl.TEXTURE_2D);this.smooth(mirror);return t;
 }
 smooth(mirror){const gl=this.gl;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,mirror?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE);}
 async setPictures(pictures){for(const name in pictures){this.textures[name]=this.texture(pictures[name],name==='light.webp');await new Promise(r=>setTimeout(r));}}
 resize(width,height){
  const gl=this.gl;this.canvas.width=width;this.canvas.height=height;
  for(const f of this.films){gl.deleteTexture(f.texture);gl.deleteFramebuffer(f.buffer);}
  // Two frames to draw into: the picture on screen and the one coming in. Their alpha holds the distance, for the lens.
  this.films=[0,1].map(()=>{const texture=gl.createTexture(),buffer=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(width,height)))+1,gl.RGBA8,width,height);this.smooth();
   gl.bindFramebuffer(gl.FRAMEBUFFER,buffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);return {texture,buffer};});
  const aspect=width/height;if(this.aspect!==aspect){this.aspect=aspect;this.prepareWords();}
 }
 prepareWords(){for(const w of this.words.values())this.gl.deleteTexture(w.texture);this.words.clear();for(const scene of Film.SCENES){const w=setWords(scene,this.aspect);if(w)this.words.set(scene.id,{box:w.box,em:w.em,texture:this.texture(w.canvas)});}}
 /** One photo in its garden, into the current viewport. */
 photo(plate,{cam,close,shift=[0,0],sun=1,words=null,rise=0}){
  const gl=this.gl,T=this.textures,files=PHOTOS[plate.photo],near=close&&T[files.close];
  const at=this.plate.use({uPhoto:T[files.photo],uClose:near,uMap:T[files.map],uWide:T[files.wide],uWords:words&&words.texture,uGarden:T['garden-map.webp'],uLight:T['light.webp']});
  gl.uniform4f(at.uCam,cam.x,cam.y,cam.w,cam.h);gl.uniform4f(at.uRect,...(CLOSE[plate.photo]||[0,0,1,1]));gl.uniform4f(at.uBox,...(words?words.box:[9,9,1,1]));
  gl.uniform4f(at.uSet,files.photo?1:0,near?1:0,files.wide==='garden.webp'?1:0,sun);gl.uniform4f(at.uMove,shift[0],shift[1],rise,words?words.em*1.5:1);gl.uniform1f(at.uTime,this.time);gl.drawArrays(gl.TRIANGLES,0,3);
 }
 film(plate,film,{look,calm}){
  const gl=this.gl,W=this.canvas.width,H=this.canvas.height;gl.bindFramebuffer(gl.FRAMEBUFFER,film.buffer);gl.viewport(0,0,W,H);
  if(plate.kind==='page'){
   const seen=plate.panels.map(p=>{const [x,y,w,h]=p.rect;return [x,p.rise?y+h*(1-p.open):y,w,h*p.open];});
   const at=this.paper.use({uLight:this.textures['light.webp']});gl.uniform1f(at.uAspect,this.aspect);gl.uniform1f(at.uTime,this.time);gl.uniform4fv(at['uPrint[0]'],seen.flat());gl.drawArrays(gl.TRIANGLES,0,3);
   gl.enable(gl.SCISSOR_TEST);
   for(const i of [0,2,1]){
    const p=plate.panels[i],[x,y,w,h]=p.rect,v=seen[i];if(p.open<=0)continue;
    const px=k=>Math.round(k*W),py=k=>Math.round(k*H),x0=px(x),x1=px(x+w),y0=py(y),y1=py(y+h),s0=py(v[1]),s1=py(v[1]+v[3]);
    gl.viewport(x0,H-y1,x1-x0,y1-y0);gl.scissor(x0,H-s1,x1-x0,Math.max(0,s1-s0));
    this.photo(p,{cam:{...p.cam,y:p.cam.y+(1-p.open)*p.cam.h*(p.rise?.22:-.22)},close:p.close,shift:[look.x*.006,look.y*.004],sun:p.main?1:.35});
   }
   gl.disable(gl.SCISSOR_TEST);
  }else{
   const words=this.words.get(plate.scene.id),shown=words?Film.wordsAt(plate.scene,plate.local):null,c=plate.cam;
   // the camera slides sideways while it moves in, so near flowers pass in front of the couple
   const p=plate.local/(plate.scene.length+Film.FADE)-.5,reach=calm?0:.055*Math.min(1,c.h*1.15);
   this.photo(plate,{cam:c,close:plate.close,shift:[(p*(plate.scene.bars%2?1:-1)+look.x*.5)*reach,look.y*.25*reach],words,rise:!shown?0:calm?1:shown.rise*shown.fade});
  }
  gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D,film.texture);gl.generateMipmap(gl.TEXTURE_2D);
 }
 draw(frame,{time,look,calm}){
  const gl=this.gl,[A,B]=this.films,same=frame.a===frame.b;this.time=calm?3:time;
  if(!same)this.film(frame.a,A,{look,calm});this.film(frame.b,B,{look,calm});
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,this.canvas.width,this.canvas.height);
  const at=this.lens.use({uA:(same?B:A).texture,uB:B.texture,uGarden:this.textures['garden-map.webp'],uBloom:this.textures['garden.webp']});
  gl.uniform1f(at.uAspect,this.aspect);gl.uniform1f(at.uTime,this.time);gl.uniform1f(at.uMix,same?1:calm?plainMix(frame):frame.mix);gl.uniform1f(at.uHeight,this.canvas.height);gl.uniform1f(at.uCurtain,frame.curtain);gl.uniform1f(at.uSweep,calm?0:frame.sweep);
  gl.uniform1f(at.uTall,frame.tall?1:0);gl.uniform1f(at.uFlood,calm&&frame.sweep?1:frame.flood);gl.uniform1f(at.uSheer,frame.tall?.42:.62);gl.uniform3f(at.uLensA,...frame.a.lens);gl.uniform3f(at.uLensB,...frame.b.lens);gl.uniform4f(at.uNear,...frame.near);gl.uniform1f(at.uTravel,calm?.5:frame.travel);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
}

/* ---------- plain canvas ---------- */
class FlatStage{
 constructor(canvas){this.canvas=canvas;this.g=canvas.getContext('2d',{alpha:false});this.kind='canvas';this.pictures={};this.words=new Map();this.layer=document.createElement('canvas');this.wall=document.createElement('canvas');}
 async setPictures(pictures){
  this.pictures=pictures;this.cut={};
  // The maps' red channel becomes a stencil that keeps lettering off the couple.
  for(const id in PHOTOS){const map=pictures[PHOTOS[id].map];if(!map)continue;const c=document.createElement('canvas'),k=id==='garden'?800:512;c.width=k;c.height=id==='garden'?450:768;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(map,0,0,c.width,c.height);const d=g.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=d.data[i];}g.putImageData(d,0,0);this.cut[id]=c;}
  // Soften the photos' outer edge so they melt into the wider garden.
  this.soft={};for(const id in PHOTOS){const img=pictures[PHOTOS[id].photo];if(!img)continue;const c=document.createElement('canvas'),k=Math.min(1,2048/(img.naturalHeight||img.height));c.width=Math.round((img.naturalWidth||img.width)*k);c.height=Math.round((img.naturalHeight||img.height)*k);const g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);g.globalCompositeOperation='destination-in';
   for(const [x1,y1] of [[c.width,0],[0,c.height]]){const fade=g.createLinearGradient(0,0,x1,y1);for(const [at,a] of [[0,0],[.035,1],[.965,1],[1,0]])fade.addColorStop(at,`rgba(0,0,0,${a})`);g.fillStyle=fade;g.fillRect(0,0,c.width,c.height);}this.soft[id]=c;await new Promise(r=>setTimeout(r));}
 }
 resize(width,height){for(const c of [this.canvas,this.layer,this.wall]){c.width=width;c.height=height;}const aspect=width/height;if(this.aspect!==aspect){this.aspect=aspect;this.words.clear();for(const s of Film.SCENES){const w=setWords(s,aspect);if(w)this.words.set(s.id,w);}}}
 /** Draw an image that covers `box` (photo shares) as the camera sees it inside `area` (pixels). */
 put(g,image,cam,box,area){if(!image)return;const [X,Y,W,H]=area,x=X+(box[0]-cam.x+cam.w/2)/cam.w*W,y=Y+(box[1]-cam.y+cam.h/2)/cam.h*H;g.drawImage(image,x,y,box[2]/cam.w*W,box[3]/cam.h*H);}
 photo(g,plate,c,area){
  const files=PHOTOS[plate.photo],P=this.pictures,wide=[-Film.SIDE,0,1+2*Film.SIDE,1],[ax,ay,W,H]=area;
  g.save();g.beginPath();g.rect(...area);g.clip();g.fillStyle='#e4e3e1';g.fillRect(...area);this.put(g,P[files.wide],c,wide,area);
  // Above and beside the picture the wall carries on from its outermost row.
  const img=P[files.wide],iw=img.naturalWidth||img.width,ih=img.naturalHeight||img.height,X=ax+(wide[0]-c.x+c.w/2)/c.w*W,Y=ay+(c.h/2-c.y)/c.h*H,X2=X+wide[2]/c.w*W,H1=H/c.h;
  if(Y>ay)g.drawImage(img,0,0,iw,2,X,ay,X2-X,Y-ay+1);if(X>ax)g.drawImage(img,0,0,2,ih,ax,Math.max(Y,ay),X-ax+1,H1);if(X2<ax+W)g.drawImage(img,iw-2,0,2,ih,X2-1,Math.max(Y,ay),ax+W-X2+1,H1);
  if(files.photo)this.put(g,this.soft[plate.photo],c,[0,0,1,1],area);if(plate.close)this.put(g,P[files.close],c,CLOSE[plate.photo],area);g.restore();
 }
 plate(g,plate){
  const W=this.canvas.width,H=this.canvas.height,all=[0,0,W,H];
  if(plate.kind==='page'){
   g.fillStyle='#ebeae7';g.fillRect(...all);
   for(const i of [0,2,1]){const p=plate.panels[i],[x,y,w,h]=p.rect;if(p.open<=0)continue;const area=[x*W,(p.rise?y+h*(1-p.open):y)*H,w*W,h*p.open*H].map(Math.round);
    g.save();g.shadowColor='rgba(60,58,54,.34)';g.shadowBlur=H*.035;g.shadowOffsetX=-H*.014;g.shadowOffsetY=H*.018;g.fillStyle='#e4e3e1';g.fillRect(...area);g.restore();
    g.save();g.beginPath();g.rect(...area);g.clip();this.photo(g,p,p.cam,[x*W,y*H,w*W,h*H]);g.restore();}
   return;
  }
  const c=plate.cam;this.photo(g,plate,c,all);
  const words=this.words.get(plate.scene.id);if(!words)return;const shown=Film.wordsAt(plate.scene,plate.local),up=shown.rise*shown.fade;if(up<=.002)return;
  // White letters with their shadow on the wall, minus whoever stands in front.
  const w=this.wall.getContext('2d'),em=words.em/c.h*H;w.globalCompositeOperation='source-over';w.clearRect(0,0,W,H);
  w.save();w.shadowColor='rgba(70,68,64,.62)';w.shadowBlur=em*.055;w.shadowOffsetX=-em*.05*up;w.shadowOffsetY=em*.032*up;this.put(w,words.canvas,c,words.box,all);w.restore();
  w.globalCompositeOperation='destination-out';this.put(w,this.cut[plate.photo],c,plate.photo==='garden'?[-Film.SIDE,0,1+2*Film.SIDE,1]:[0,0,1,1],all);
  g.save();g.globalAlpha*=up;g.drawImage(this.wall,0,0);g.restore();
 }
 draw(frame){
  const g=this.g,W=this.canvas.width,H=this.canvas.height,same=frame.a===frame.b,mix=plainMix(frame);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;this.plate(g,frame.a);
  if(!same&&frame.flood){if(mix>=.5)this.plate(g,frame.b);g.globalAlpha=1-Math.abs(mix*2-1);g.fillStyle='#fffdf9';g.fillRect(0,0,W,H);g.globalAlpha=1;}
  else if(!same&&mix>0){const l=this.layer.getContext('2d');l.globalAlpha=1;this.plate(l,frame.b);g.globalAlpha=mix;g.drawImage(this.layer,0,0);g.globalAlpha=1;}
  const cloth=(x0,x1)=>{   // folds of a sheer curtain
   const n=9,f=g.createLinearGradient(x0,0,x1,0);for(let i=0;i<=n;i++){f.addColorStop(i/n,'rgba(250,248,245,.72)');if(i<n)f.addColorStop((i+.5)/n,'rgba(255,254,251,.93)');}g.fillStyle=f;g.fillRect(x0,0,x1-x0,H);};
  if(frame.curtain<1){const k=1-frame.curtain;cloth(-W*.52*(1-k)-2,W*.5*k+1);cloth(W-W*.5*k-1,W+W*.52*(1-k)+2);}
  if(frame.sweep>0){const x=(1.05-2.2*Film.ease(frame.sweep))*W;cloth(x,x+W*1.1);}
 }
}
function createStage(canvas,{flat=false}={}){
 if(!flat){try{return new GLStage(canvas);}catch(error){console.info('Trình diễn ảnh: dùng bản vẽ đơn giản ('+error.message+')');}}
 // A canvas that has tried WebGL cannot switch, so start with a fresh one.
 const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);return new FlatStage(fresh);
}
root.WeddingShowStage={createStage,loadPictures,SERIF};
})(window);
