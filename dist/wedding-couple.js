// The bride and the groom of the film: two figures sculpted after the couple, with soft skin, combed hair,
// woven cloth and satin. Their shapes come from wedding-couple.json; nothing in it is a photograph.
// Lengths inside a figure are millimetres: feet at 0, facing +z, the person's left is +x.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const random=(seed=1)=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const BONES=['hips','spine','chest','neck','head','armR','foreR','handR','fingersR','armL','foreL','handL','fingersL','thighR','shinR','thighL','shinL'],PARENT={spine:'hips',chest:'spine',neck:'chest',head:'neck',armR:'chest',foreR:'armR',handR:'foreR',fingersR:'handR',armL:'chest',foreL:'armL',handL:'foreL',fingersL:'handL',thighR:'hips',shinR:'thighR',thighL:'hips',shinL:'thighL'};

// --- Surfaces -------------------------------------------------------------------------------------
const HEAD_VS=`#include <common>
attribute vec4 boneIndex;attribute vec4 boneWeight;uniform mat4 bones[${BONES.length}];mat4 follow(){return bones[int(boneIndex.x+.5)]*boneWeight.x+bones[int(boneIndex.y+.5)]*boneWeight.y+bones[int(boneIndex.z+.5)]*boneWeight.z+bones[int(boneIndex.w+.5)]*boneWeight.w;}`;
// Attach a surface to the bones; `at` and `turn` say where position and normal come from before the bones move them.
const rig=(s,bones,{at='position',turn='normal',extra='',by='follow()'}={})=>{s.uniforms.bones={value:bones};s.vertexShader=s.vertexShader.replace('#include <common>',HEAD_VS+extra).replace('#include <beginnormal_vertex>',`mat4 bone=${by};vec3 objectNormal=normalize(mat3(bone)*(${turn}));`).replace('#include <begin_vertex>',`vec3 transformed=(bone*vec4(${at},1.)).xyz;`);};
// 1 where a surface looks down, 0 where it looks up.
// How bright the sky is, against a clear day.
const SKY=`
#if NUM_HEMI_LIGHTS > 0
float sky=hemisphereLights[0].skyColor.r/1.8;
#else
float sky=1.;
#endif
`;
const DOWN='float down=.5-.5*dot(geometryNormal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz));';
export function clothMaterial(THREE,bones,{satin=false}={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide});m.customProgramCacheKey=()=>'cloth'+Boolean(bones)+satin;m.onBeforeCompile=s=>{if(bones)rig(s,bones,{extra:'\nattribute float gloss;varying float vGloss;varying vec3 vRest;'});else s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float gloss;attribute vec3 rest;varying float vGloss;varying vec3 vRest;');s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vGloss=gloss;vRest=${bones?'position':'rest'};\n#include <project_vertex>`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vGloss;varying vec3 vRest;
float grain(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.)),b=a+113.;vec4 h=fract(sin(a)*43758.5453),g=fract(sin(b)*43758.5453);vec4 z=mix(h,g,f.z);return mix(mix(z.x,z.y,f.x),mix(z.z,z.w,f.x),f.y);}`)
  .replace('#include <color_fragment>',`#include <color_fragment>
  {float w=length(fwidth(vRest)),fine=1.-smoothstep(.5,1.6,w);float fibre=(grain(vRest*vec3(1.5,.55,1.5))+grain(vRest*vec3(.55,1.5,.55)+31.))-1.,soft=grain(vRest*.03)*.6+grain(vRest*.09)*.4;diffuseColor.rgb*=(1.+fibre*.34*fine*(1.-vGloss))*(.9+soft*.2);}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {vec3 q=vRest*vec3(.021,.013,.021);float e=.35,h=grain(q);vec3 g=vec3(grain(q+vec3(e,0.,0.))-h,grain(q+vec3(0.,e,0.))-h,grain(q+vec3(0.,0.,e))-h);normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*${satin?'.10':'.42'}*(1.-vGloss));}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.95,.4,vGloss);')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float nv=saturate(dot(geometryNormal,geometryViewDir)),rim=pow(1.-nv,2.6);${DOWN}reflectedLight.indirectSpecular*=0.;reflectedLight.directSpecular*=mix(.18,1.1,vGloss);reflectedLight.indirectDiffuse*=${satin?'mix(vec3(1.28,1.29,1.35),vec3(1.74,1.42,1.8),down)*(1.+rim*.18)':'(1.+rim*1.1)'};
  #if NUM_DIR_LIGHTS > 0
  for(int i=0;i<NUM_DIR_LIGHTS;i++){float d=dot(geometryNormal,directionalLights[i].direction),w=max(0.,(d+.45)/1.45);reflectedLight.directDiffuse+=max(0.,w*w-max(0.,d))*directionalLights[i].color*diffuseColor.rgb*RECIPROCAL_PI*${satin?'.75':'.6'};${satin?'vec3 H=normalize(directionalLights[i].direction+geometryViewDir);reflectedLight.directSpecular+=directionalLights[i].color*(pow(saturate(dot(geometryNormal,H)),14.)*.10+pow(saturate(dot(geometryNormal,H)),60.)*.07);':''}}
  #endif
  }`);};return m;}
// A forearm turns with its hand little by little from the elbow to the wrist: `twist` holds its axis and angle, `elbow` where it starts and 1/length. Bones 6 and 10 are the forearms, 7, 8, 11 and 12 the hands.
const LIMB=`
uniform vec4 twist[2];uniform vec4 elbow[2];
mat4 spin(vec3 o,vec3 k,float t){float c=cos(t),s=sin(t),q=1.-c;mat3 r=mat3(c+k.x*k.x*q,k.x*k.y*q+k.z*s,k.x*k.z*q-k.y*s,k.x*k.y*q-k.z*s,c+k.y*k.y*q,k.y*k.z*q+k.x*s,k.x*k.z*q+k.y*s,k.y*k.z*q-k.x*s,c+k.z*k.z*q);return mat4(vec4(r[0],0.),vec4(r[1],0.),vec4(r[2],0.),vec4(o-r*o,1.));}
mat4 limb(vec3 p){vec4 t=p.x<0.?twist[0]:twist[1],e=p.x<0.?elbow[0]:elbow[1];if(abs(t.w)<.001)return follow();float a=smoothstep(.1,.96,dot(p-e.xyz,t.xyz)*e.w);mat4 fore=spin(e.xyz,t.xyz,t.w*a),hand=spin(e.xyz,t.xyz,t.w*(a-1.)),sum=mat4(0.);
 for(int i=0;i<4;i++){float w=boneWeight[i];int b=int(boneIndex[i]+.5);mat4 m=bones[b];if(b==6||b==10)m=m*fore;else if(b==7||b==8||b==11||b==12)m=m*hand;sum+=m*w;}return sum;}`;
// Skin: light goes a little way in and comes out red, two soft highlights lie on top, and close by it has pores. `gloss` is 0 for skin, 1 for wet lips.
function skinMaterial(THREE,bones,map,shut={value:0},arms=null){const m=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.52});m.userData.shut=shut;m.onBeforeCompile=s=>{s.uniforms.shut=shut;if(arms)Object.assign(s.uniforms,arms);rig(s,bones,{at:'mix(position,shutP,shut)',turn:'mix(normal,shutN,shut)',by:arms?'limb(position)':'follow()',extra:(arms?LIMB:'')+'\nattribute vec3 shutP;attribute vec3 shutN;attribute float gloss;uniform float shut;varying float vGloss;varying vec3 vRest;'});s.vertexShader=s.vertexShader.replace('#include <project_vertex>','vGloss=gloss;vRest=position;\n#include <project_vertex>');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying float vGloss;varying vec3 vRest;
float pore(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.)),b=a+113.;vec4 h=fract(sin(a)*43758.5453),g=fract(sin(b)*43758.5453);vec4 z=mix(h,g,f.z);return mix(mix(z.x,z.y,f.x),mix(z.z,z.w,f.x),f.y);}`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  {float near=1.-smoothstep(.16,.62,length(fwidth(vRest)));if(near>0.){vec3 q=vRest*2.1;float e=.5,h=pore(q);vec3 g=vec3(pore(q+vec3(e,0.,0.))-h,pore(q+vec3(0.,e,0.))-h,pore(q+vec3(0.,0.,e))-h);normal=normalize(normal-(viewMatrix*vec4(g,0.)).xyz*.055*near*(1.-.7*vGloss));}}`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.56,.24,vGloss);')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  #if NUM_DIR_LIGHTS > 0
  for(int i=0;i<NUM_DIR_LIGHTS;i++){float d=dot(geometryNormal,directionalLights[i].direction),w=max(0.,(d+.6)/1.6);reflectedLight.directDiffuse+=max(0.,w*w*1.05-max(0.,d))*directionalLights[i].color*diffuseColor.rgb*vec3(1.,.64,.52)*RECIPROCAL_PI;}
  #endif
  float rim=pow(1.-saturate(dot(geometryNormal,geometryViewDir)),3.);${DOWN}reflectedLight.indirectDiffuse*=mix(vec3(1.06,1.,1.03),vec3(1.44,1.04,1.26),down)*(1.+rim*.5);${SKY}reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.95,.94)*.17*sky*smoothstep(-.1,1.,dot(geometryNormal,geometryViewDir));reflectedLight.directDiffuse*=vec3(1.,.985,1.05);reflectedLight.directSpecular*=mix(.42*smoothstep(-.02,.1,vGloss),.55,vGloss);reflectedLight.indirectSpecular*=.35;
  {vec3 L=normalize(normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)*.85+vec3(-.32,0.,.62)),H=normalize(L+geometryViewDir);float a=saturate(dot(geometryNormal,H)),low=1.-smoothstep(.0,.9,down);reflectedLight.directSpecular+=sky*low*smoothstep(.015,.2,diffuseColor.r)*vec3(1.,.97,.94)*mix((pow(a,14.)*.055+pow(a,60.)*.028)*smoothstep(-.02,.1,vGloss),pow(a,30.)*.07+pow(a,260.)*1.3*pow(pore(vRest*vec3(.55,.42,.5)+3.7),2.2),vGloss);}`);};return m;}
function hairMaterial(THREE,bones,map,{colour,tip,shine,gloss=1}){const m=new THREE.MeshStandardMaterial({color:'#fff',roughness:.62,side:THREE.DoubleSide,map});m.alphaTest=.42;m.alphaToCoverage=true;Object.assign(m,{blending:5,blendSrc:201,blendDst:200,blendSrcAlpha:200,blendDstAlpha:201});/* soft edges without ever making the picture see-through */m.onBeforeCompile=s=>{Object.assign(s.uniforms,{hue:{value:new THREE.Color(colour)},hueTip:{value:new THREE.Color(tip)},shine:{value:new THREE.Color(shine)},gloss:{value:gloss}});
  rig(s,bones,{extra:'\nattribute vec3 along;attribute float tone;varying vec3 vAlong;varying float vTone;'});s.vertexShader=s.vertexShader.replace('#include <project_vertex>','vAlong=normalize(normalMatrix*(mat3(bone)*along));vTone=tone;\n#include <project_vertex>');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vAlong;varying float vTone;uniform vec3 hue,hueTip,shine;uniform float gloss;').replace('#include <map_fragment>','vec4 strand=texture2D(map,vMapUv);float cover=strand.g;diffuseColor.rgb=mix(hue,hueTip,smoothstep(.55,0.,vMapUv.y))*(.55+strand.r*1.25)*vTone;{vec2 px=dFdx(vMapUv)*1024.,py=dFdy(vMapUv)*1024.;float lod=max(0.,.5*log2(max(dot(px,px),dot(py,py))));diffuseColor.a=clamp(cover*(1.05+lod*.3),0.,1.);}')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {vec3 T=normalize(vAlong);float jitter=(strand.b-.5)*.3+(strand.r-.55)*.2;vec3 T1=normalize(T+geometryNormal*(.06+jitter)),T2=normalize(T+geometryNormal*(-.16+jitter));vec3 sum=vec3(0.);
  #if NUM_DIR_LIGHTS > 0
  for(int i=0;i<NUM_DIR_LIGHTS;i++){vec3 L=directionalLights[i].direction,H=normalize(L+geometryViewDir);float a=dot(T1,H),b=dot(T2,H),f=smoothstep(-.35,.45,dot(geometryNormal,L));sum+=directionalLights[i].color*f*(pow(max(0.,1.-a*a),26.)*.15*shine+pow(max(0.,1.-b*b),7.)*.4*hueTip+pow(max(0.,1.-b*b),2.5)*.16*hueTip);}
  #endif
  vec3 H0=normalize(normalize((viewMatrix*vec4(0.,1.,.15,0.)).xyz)+geometryViewDir);float c=dot(T1,H0);${SKY}reflectedLight.indirectDiffuse+=diffuseColor.rgb*.3*sky*smoothstep(-.1,1.,dot(geometryNormal,geometryViewDir));sum+=pow(max(0.,1.-c*c),22.)*.12*sky*shine;reflectedLight.directSpecular*=.12;reflectedLight.indirectSpecular*=0.;reflectedLight.directSpecular+=sum*gloss*vTone*(.45+strand.r*.9);}`);};return m;}
// Eyes: the iris lies behind clear, wet glass, and a window is mirrored in it wherever one looks from.
function eyeMaterial(THREE,bones,map){const m=new THREE.MeshStandardMaterial({map,vertexColors:true,roughness:.16});m.onBeforeCompile=s=>{rig(s,bones,{extra:'\nvarying vec3 vLook;'});s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{mat3 turn=normalMatrix*mat3(bone);vec3 V=normalize(-mvPosition.xyz);vLook=vec3(dot(V,normalize(turn*vec3(1.,0.,0.))),dot(V,normalize(turn*vec3(0.,1.,0.))),dot(V,normalize(turn*vec3(0.,0.,1.))));}');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vLook;').replace('#include <map_fragment>',`{vec2 c=vMapUv-.5;float d=length(c)*40.,lens=1.-smoothstep(4.6,7.4,d);vec2 deep=clamp(vLook.xy/max(.4,vLook.z),-1.,1.)*1.5/40.;diffuseColor*=texture2D(map,vMapUv-deep*lens);}`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {${SKY}vec3 R=reflect(-geometryViewDir,geometryNormal),up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float w=smoothstep(.982,.9945,dot(R,normalize(up*.36+vec3(.24,0.,.9)))),low=smoothstep(.93,1.,dot(R,normalize(up*-.3+vec3(-.3,0.,.9))));reflectedLight.directSpecular*=.3;reflectedLight.directSpecular+=(w*1.7+low*.025+.012*smoothstep(-.1,.9,dot(R,up)))*(.3+.7*sky)*vColor.r;}`);};return m;}
function gemMaterial(THREE,bones){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.55});m.onBeforeCompile=s=>{rig(s,bones);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float nv=saturate(dot(geometryNormal,geometryViewDir));${SKY}reflectedLight.indirectSpecular+=diffuseColor.rgb*sky*(.35+.9*pow(saturate(dot(reflect(-geometryViewDir,geometryNormal),normalize(vec3(-.3,.8,.5)))),6.));}`);};return m;}
// Petals and leaves glow a little when light falls through them; the ribbon is sheer with firm edges.
const glow=(s,k)=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {${DOWN}reflectedLight.indirectDiffuse*=mix(vec3(1.24,1.25,1.3),vec3(1.95,1.62,2.),down);reflectedLight.indirectSpecular*=0.;reflectedLight.directSpecular*=.35;
  #if NUM_DIR_LIGHTS > 0
  for(int i=0;i<NUM_DIR_LIGHTS;i++){float d=dot(geometryNormal,directionalLights[i].direction);reflectedLight.directDiffuse+=max(0.,(d+.6)/1.6-max(0.,d))*directionalLights[i].color*diffuseColor.rgb*RECIPROCAL_PI*${k};}
  #endif
  }`);};
export function petalMaterial(THREE){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,side:THREE.DoubleSide});m.onBeforeCompile=s=>glow(s,'.7');return m;}
export function sheerMaterial(THREE){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,side:THREE.DoubleSide,transparent:true,depthWrite:false});m.onBeforeCompile=s=>glow(s,'.9');return m;}

// --- Pictures drawn on the spot: loose hairs and eyes ----------------------------------------------
function paintHair(canvas,size=1024){const g=canvas.getContext('2d'),R=random(9),w=size/4,u=size/1024;canvas.width=canvas.height=size;g.fillStyle='rgb(140,0,128)';g.fillRect(0,0,size,size);g.lineCap='butt';
 [[230,.47,.3,5.2],[120,.46,.42,3.6],[62,.45,.5,2.8],[26,.43,.55,2.2]].forEach(([n,half,ragged,thick],s)=>{g.save();g.beginPath();g.rect(s*w+1,0,w-2,size);g.clip();const tufts=Array.from({length:6},(_,i)=>((i+.5)/6*2-1)*.8+(R()-.5)*.16);
  for(let i=0;i<n;i++){const k=s?R()*2-1:clamp((R()+R()-1)*1.25,-1,1),tuft=tufts.reduce((a,b)=>Math.abs(b-k)<Math.abs(a-k)?b:a),top=R()*[.05,.13,.2,.2][s],end=1-R()**1.5*ragged-Math.abs(k)**3*.16,pull=.35+R()*.45,wave=(R()-.5)*.03,l=Math.round(clamp(150+Math.sin(k*17)*26+(R()-.5)*130,55,250)),lw=thick*(.55+R()*.75)*u,b=Math.round(R()*255),x=t=>(s+.5+(mix(k,tuft*.86,pull*t**1.8)*half)+Math.sin(t*4+i)*wave*t)*w;
   for(let p=0;p<20;p++){const a=mix(top,end,p/20),c=mix(top,end,(p+1.1)/20);g.strokeStyle=`rgb(${l},255,${b})`;g.lineWidth=Math.max(.6*u,lw*Math.min(1,(p+1)/2)*(1-.85*(p/20)**2.4));g.beginPath();g.moveTo(x(a),a*size);g.lineTo(x(c),c*size);g.stroke();}}g.restore();});return canvas;}
function paintEye(kind,size,canvas){const g=canvas.getContext('2d');canvas.width=canvas.height=size;const k=size/40,R=random(11),c=size/2,girl=kind==='bride',r=(girl?6.2:5.8)*k,round=(x,y,q,stops)=>{const w=g.createRadialGradient(x,y,0,x,y,q);for(const [a,b] of stops)w.addColorStop(a,b);g.fillStyle=w;g.beginPath();g.arc(x,y,q,0,7);g.fill();};
 g.fillStyle='#c9988c';g.fillRect(0,0,size,size);round(c,c,20*k,[[0,'#ebe0e1'],[.42,'#e2d3d3'],[.62,'#d6b8b3'],[1,'#c09084']]);
 // a few fine veins towards the corners
 g.lineCap='round';for(let n=0;n<26;n++){const s=n%2?1:-1,a=(R()-.5)*.9;let x=c+s*(14+R()*4)*k,y=c+Math.sin(a)*9*k;g.strokeStyle='#b8605a';g.globalAlpha=.10+.10*R();g.lineWidth=k*(.08+.1*R());g.beginPath();g.moveTo(x,y);for(let i=0;i<4;i++){x-=s*(1+R())*k;y+=(R()-.5)*1.1*k;g.lineTo(x,y);}g.stroke();}g.globalAlpha=1;
 // iris: dark brown, lighter below, soft towards the white
 const [rim,deep,mid,warm]=girl?['#24120e','#3a1e16','#552f22','#86512f']:['#1e110d','#301a12','#48291c','#6f422a'];round(c,c,r*1.08,[[0,mid],[.5,mid],[.74,deep],[.86,rim],[.93,rim+'b0'],[1,rim+'00']]);
 for(let n=0;n<260;n++){const t=R()*6.283,a=(.34+.1*R())*r,b=(.55+.36*R())*r,low=.5+.5*Math.sin(t);g.strokeStyle=R()<.62?warm:rim;g.globalAlpha=(R()<.62?.10+.26*low:.22);g.lineWidth=k*(.05+.1*R());g.beginPath();g.moveTo(c+Math.cos(t)*a,c+Math.sin(t)*a);g.quadraticCurveTo(c+Math.cos(t+.03)*(a+b)/2,c+Math.sin(t+.03)*(a+b)/2,c+Math.cos(t+(R()-.5)*.08)*b,c+Math.sin(t+(R()-.5)*.08)*b);g.stroke();}g.globalAlpha=1;
 round(c,c+r*.5,r*.52,[[0,warm+'66'],[1,warm+'00']]);round(c,c,r*.47,[[0,'#050303'],[.8,'#070404'],[1,'#07040400']]);
 // shade of the upper lid and its lashes
 const sh=g.createLinearGradient(0,c-7*k,0,c+1.5*k);sh.addColorStop(0,'rgba(30,15,12,.86)');sh.addColorStop(.42,'rgba(30,15,12,.46)');sh.addColorStop(1,'rgba(30,15,12,0)');g.fillStyle=sh;g.fillRect(0,0,size,c+1.5*k);return canvas;}

// --- Hair: ribbons along the combed locks -----------------------------------------------------------
function meshCards(cards,{hold=()=>[0,0]}={}){const position=[],normal=[],along=[],uv=[],tone=[],index=[],list=[...cards].sort((a,b)=>a.order-b.order);
 for(const c of list){const n=c.P.length,base=position.length/3;for(let i=0;i<n;i++){const t=i/(n-1),T=norm(add(c.P[Math.min(n-1,i+1)],c.P[Math.max(0,i-1)],-1));let N=norm(add(c.N[i],T,-dot(c.N[i],T))),S=cross(T,N);const cs=Math.cos(c.roll),sn=Math.sin(c.roll),N2=add(N.map(v=>v*cs),S,sn),S2=add(S.map(v=>v*cs),N,-sn),w=c.w*.5*(t<.3?mix(c.start,1,ease(0,.3,t)):mix(1,c.taper,ease(.55,1,t)));
   for(const k of [-1,0,1]){position.push(...add(add(c.P[i],S2,k*w),N2,k?-w*.2:w*.08));normal.push(...norm(add(N2.map(v=>v*(k?.86:1)),S2,k*.5)));along.push(...T);uv.push((c.strip+.5+k*.47)/4,1-t);tone.push(c.tone*mix(.62,1,ease(0,.3,t)));}
   if(i<n-1){const a=base+i*3;index.push(a,a+3,a+1,a+1,a+3,a+4,a+1,a+4,a+2,a+2,a+4,a+5);}}}
 return {position,normal,along,uv,tone,index,count:position.length/3,triangles:index.length/3,locks:list.length};}

// --- Bones and arms ---------------------------------------------------------------------------------

function createFigure(THREE,data){const {joints,kind}=data,v3=THREE.Vector3,group=new THREE.Group(),body=new THREE.Group(),bones=BONES.map(()=>new THREE.Matrix4()),vowBones=BONES.map(()=>new THREE.Matrix4()),loose={value:0},J=Object.fromEntries(Object.entries(joints).map(([k,p])=>[k,new v3(...p)]));body.scale.setScalar(data.scale);group.add(body);
 // knuckles sit in front of the wrists, along the forearms
 for(const s of ['R','L']){const d=J['hand'+s].clone().sub(J['fore'+s]).normalize();J['fingers'+s]=J['hand'+s].clone().addScaledVector(d,86*data.hand);}
 const root=new THREE.Object3D(),node={};for(const n of BONES){const o=node[n]=new THREE.Object3D(),p=data.parent?.[n]??PARENT[n];o.position.copy(J[n]);if(p){o.position.sub(J[p]);node[p].add(o);}else root.add(o);}
 const attr=(g,name,a,k)=>g.setAttribute(name,new THREE.Float32BufferAttribute(a,k)),build=(m,list,mat)=>{const g=new THREE.BufferGeometry();for(const [n,a,k] of list)if(a)attr(g,n,a,k);g.setIndex(m.index);const o=new THREE.Mesh(g,mat);g.boundingSphere=new THREE.Sphere(new v3(0,900,0),1500);body.add(o);return o;};
 const shut={value:0},limbs={twist:{value:new Float32Array(8)},elbow:{value:new Float32Array(8)}},{skin,eyes,hair,cloth,gems}=data;const follow=m=>[['boneIndex',m.bone,4],['boneWeight',m.weight,4]];
 build(skin,[['position',skin.position,3],['normal',skin.normal,3],['uv',skin.uv,2],['color',skin.colour,3],['shutP',skin.shutP,3],['shutN',skin.shutN,3],['gloss',skin.gloss,1],...follow(skin)],skinMaterial(THREE,bones,data.face,shut,limbs));
 build(eyes,[['position',eyes.position,3],['normal',eyes.normal,3],['uv',eyes.uv,2],['color',eyes.colour,3],...follow(eyes)],eyeMaterial(THREE,bones,data.iris));
 build(hair,[['position',hair.position,3],['normal',hair.normal,3],['along',hair.along,3],['uv',hair.uv,2],['tone',hair.tone,1],...follow(hair)],hairMaterial(THREE,bones,data.strands,data.hue));
 build(cloth,[['position',cloth.position,3],['normal',cloth.normal,3],['color',cloth.colour,3],['gloss',cloth.gloss,1],...follow(cloth)],clothMaterial(THREE,bones,{satin:kind==='bride'}));
 if(gems)build(gems,[['position',gems.position,3],['normal',gems.normal,3],['color',gems.colour,3],...follow(gems)],gemMaterial(THREE,bones));
 const vows=data.vows?build(data.vows,[['position',data.vows.position,3],['normal',data.vows.normal,3],['color',data.vows.colour,3],...follow(data.vows)],gemMaterial(THREE,vowBones)):null;if(vows)vows.visible=false;
 // --- arms: from the shoulder to wherever the wrist has to be ---
 const Q=root.quaternion.constructor,basis=(a,b)=>{const c=new v3().crossVectors(a,b);return new THREE.Matrix4().makeBasis(a,b,c);},arms={};
 for(const s of ['R','L']){const x=s==='L'?1:-1,u=J['fore'+s].clone().sub(J['arm'+s]),f=J['hand'+s].clone().sub(J['fore'+s]),A=u.length(),F=f.length();u.normalize();f.normalize();const h=new v3().crossVectors(u,new v3(0,0,1)).normalize(),hf=h.clone().addScaledVector(f,-h.dot(f)).normalize(),palm=new v3(-x,0,0);palm.addScaledVector(f,-palm.dot(f)).normalize();arms[s]={x,A,F,ub:basis(u,h).invert(),fb:basis(f,hf).invert(),hb:basis(f,palm).invert(),S:J['arm'+s].clone().sub(J.chest),f};limbs.twist.value.set([f.x,f.y,f.z,0],x>0?4:0);limbs.elbow.value.set([...joints['fore'+s],1/F],x>0?4:0);}
 const way=new v3(),pole=new v3(),el=new v3(),hinge=new v3(),up=new v3(),fo=new v3(),m=new THREE.Matrix4(),q1=new Q(),q2=new Q(),q3=new Q(),pn=new v3();
 // wrist and elbow direction in the chest's own frame (relative to the chest joint); palm and fingers directions optional
 function reach(s,wrist,out,palm,point,bend=0){const a=arms[s];way.copy(wrist).sub(a.S);const d=Math.min((a.A+a.F)*.998,Math.max(way.length(),60)),c=(a.A*a.A+d*d-a.F*a.F)/(2*d),r=Math.sqrt(Math.max(0,a.A*a.A-c*c));way.normalize();pole.copy(out).addScaledVector(way,-out.dot(way)).normalize();el.copy(way).multiplyScalar(c).addScaledVector(pole,r);up.copy(el).normalize();fo.copy(way).multiplyScalar(d).sub(el).normalize();hinge.crossVectors(pole,way).normalize();
  q1.setFromRotationMatrix(m.copy(basis(up,hinge)).multiply(a.ub));const hh=hinge.clone().addScaledVector(fo,-hinge.dot(fo)).normalize();q2.setFromRotationMatrix(m.copy(basis(fo,hh)).multiply(a.fb));node['arm'+s].quaternion.copy(q1);node['fore'+s].quaternion.copy(q1).invert().multiply(q2);
  if(palm){const dir=(point||fo).clone().normalize();pn.copy(palm).addScaledVector(dir,-palm.dot(dir)).normalize();q3.setFromRotationMatrix(m.copy(basis(dir,pn)).multiply(a.hb));const h=node['hand'+s].quaternion.copy(q2).invert().multiply(q3);let t=2*Math.atan2(h.x*a.f.x+h.y*a.f.y+h.z*a.f.z,h.w);if(t>Math.PI)t-=2*Math.PI;else if(t<-Math.PI)t+=2*Math.PI;limbs.twist.value[a.x>0?7:3]=t;}else{node['hand'+s].quaternion.identity();limbs.twist.value[a.x>0?7:3]=0;}
  node['fingers'+s].rotation.set(0,0,0);if(bend){/* fingers close towards the palm */const f=J['hand'+s].clone().sub(J['fore'+s]).normalize(),p=new v3(-a.x,0,0);p.addScaledVector(f,-p.dot(f)).normalize();const axis=new v3().crossVectors(f,p).normalize();node['fingers'+s].quaternion.setFromAxisAngle(axis,bend);}}
 function settle(){root.updateMatrixWorld(true);BONES.forEach((n,i)=>{bones[i].copy(node[n].matrixWorld).multiply(m.makeTranslation(-J[n].x,-J[n].y,-J[n].z));});
  // the wedding ring may still be on its way along the finger
  for(const s of ['R','L']){const i=BONES.indexOf('fingers'+s),h=J['fingers'+s].clone().sub(J['hand'+s]).normalize().multiplyScalar(loose.value);vowBones[i].copy(bones[i]).multiply(m.makeTranslation(h.x,h.y,h.z));}}
 const api={vows,loose,group,node,J,arms,reach,settle,shut,data,body,root};settle();return api;}

// --- Movement ---------------------------------------------------------------------------------------
// How the two of them move in the film. Every pose is worked out from the state alone, so the film can jump anywhere.
// Lengths are millimetres in the person's own frame: feet at 0, facing +z, the person's left is +x.

const read=(table,at)=>{let i=0;while(i<table.length-2&&table[i+1][0]<at)i++;const [a,b]=[table[i],table[i+1]],k=clamp((at-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],k));};
// Wrists while the arms are lifted in front, from hanging down to above the head.
const LIFT={groom:[[0,226,886,20],[.35,152,985,190],[.65,78,1105,300],[1,72,1225,372],[1.3,70,1395,410],[1.65,66,1600,380]],bride:[[0,246,1003,112],[.35,170,1050,250],[.65,74,1120,325],[1,66,1232,372],[1.3,64,1375,395],[1.65,60,1540,365]]};
const LIPS={groom:[0,1551,104],bride:[0,1536,100]};
function createPerson(THREE,data){const f=createFigure(THREE,data),his=data.kind==='groom',{node,J,group}=f,V=(...a)=>new THREE.Vector3(...a),v3=(a)=>V(...a),chest=J.chest,own=1/data.scale;
 const blend=(a,b,k)=>k<=0?a:k>=1?b:{w:a.w.map((v,i)=>mix(v,b.w[i],k)),e:a.e.map((v,i)=>mix(v,b.e[i],k)),p:a.p.map((v,i)=>mix(v,b.p[i],k)),f:a.f.map((v,i)=>mix(v,b.f[i],k)),b:mix(a.b,b.b,k)};
 const state={palm:{L:V(),R:V()},point:{L:V(),R:V()}},m4=new THREE.Matrix4(),tmp=V();
 // A place in front of the person, seen from the chest that has bent and turned by now.
 const back=new THREE.Matrix4(),carried=v=>{tmp.set(...v).applyMatrix4(back);return [tmp.x+chest.x,tmp.y+chest.y,tmp.z+chest.z];};
 // One arm: w wrist, e where the elbow points, p palm, f fingers, b how far the fingers close.
 function arm(side,q){const w=v3(q.w).sub(chest),p=v3(q.p),d=v3(q.f);f.reach(side,w,v3(q.e),p,d,q.b);state.palm[side].copy(p).normalize();state.point[side].copy(d).normalize();}
 function lifted(side,x,raise){const u=clamp(raise/.65),w=read(LIFT[data.kind],raise);w[0]*=x;const a=his?{w,e:[x*.5,0,-1],p:[-x,0,-.25],f:[-x*.04,-1,.1],b:.22}:{w,e:[x*.9,0,-1],p:[-x,-.2,-.1],f:[x*.35,-1,.25],b:.12},b={w,e:[x*.8,-.95,-.3],p:[-x*.93,.28,-.22],f:[-x*.2,.22,1],b:.62};return blend(a,b,u);}
 function pose({time=0,walking=false,raise=0,bow=0,drink=0,kiss=0,hold=null,clasp=null,ring=null,gap=0,yaw=0,nod=0,still=false,sit=0,vow=0,solo=0,stride=1}={}){if(f.vows){f.vows.visible=vow>0;f.loose.value=(1-clamp(vow))*78;}const walk=walking&&!still&&!sit,phase=time*.007,step=walk?Math.sin(phase)*stride:0,idle=still?0:Math.sin(time*.0011+(his?0:1.7)),breath=still?0:Math.sin(time*.0019+(his?.4:2)),up=clamp(raise);clasp=clasp?.k>.01?clasp:null;
  f.root.position.set(0,walk?(his?-15:-9)+Math.abs(Math.cos(phase))*(his?20:12):his?0:kiss*27,0);/* on tiptoe for the kiss */
  node.hips.rotation.set(0,-step*.05,step*.012);node.spine.rotation.set(bow*.6,step*.03,-step*.01);node.chest.rotation.set(bow*.3+breath*.006,step*.045,0);
  if(his){for(const [s,k] of [['L',1],['R',-1]]){const q=-k*step;node['thigh'+s].rotation.set(sit?-1.5:q*.29,0,sit?k*.1:0);node['shin'+s].rotation.set(sit?1.45:Math.max(0,q+.2*Math.abs(step))*.42,0,0);}}
  else{/* four panels of the skirt: left, right, front, back */const w=Math.abs(step);node.thighL.rotation.set(0,0,step*.03+w*.012);node.thighR.rotation.set(0,0,step*.03-w*.012);node.shinL.rotation.set(-w*.05+kiss*.16+(ring?.05:0),0,0);node.shinR.rotation.set(w*.02,0,0);
   for(const n of ['thighL','thighR','shinL','shinR'])node[n].scale.set(1,1,1);if(sit){/* gathered between the seat and the door; the car itself has the part over her lap */for(const n of ['thighL','thighR','shinL','shinR'])node[n].scale.set(.55,.8,.5);}}
  f.root.updateMatrixWorld(true);back.copy(node.chest.matrixWorld).invert();if(hold)hold=carried(hold);if(clasp){const [cx,cy,cz]=carried([clasp.x,clasp.y,clasp.z]);clasp={x:cx,y:cy,z:cz,k:clasp.k};}
  const bowed=bow*.12;node.neck.rotation.set(bowed+nod*.35-drink*.06+kiss*(his?.34:.16),yaw*.4*(1-kiss),kiss*.08);
  node.head.rotation.set((his?-.035:.01)+nod*.65+bowed-drink*.17+kiss*(his?-.14:-.42)+idle*.012*(1-kiss)+(ring?.2*ring.in:0),yaw*.6*(1-kiss)+idle*.02*(1-kiss),kiss*(his?.2:.14)+idle*.016*(1-kiss));
  for(const [side,x] of [['L',1],['R',-1]]){const right=side==='R';let q=lifted(side,x,right?raise:raise*(1-drink*.55)*(1-solo));
   if(up<.5&&!sit){const s=x*step*(1-up*2);q.w[2]+=s*(his?95:26)+(his?0:0);q.w[1]+=Math.abs(s)*(his?16:4);}
   if(sit)q=his?{w:[x*96,985,330],e:[x*.9,-.5,-.6],p:[0,-1,.1],f:[-x*.25,-.12,1],b:.3}:q;
   if(right&&drink)q=blend(q,{w:[-80,LIPS[data.kind][1]-104,LIPS[data.kind][2]+84],e:[-.75,-.9,-.05],p:[.9,-.1,-.45],f:[.5,.25,.82],b:.72},drink);
   if(hold&&(!his||!right||hold[2]>300)){const [hx,hy,hz]=hold,offer=his&&right?ease(300,400,hz):1,g=his&&right?{w:[hx-40,hy-26,hz-84],e:[-.7,-.8,-.6],p:[.95,.05,.3],f:[.3,.12,.95],b:1.05}:his?{w:[hx+34,hy-6,hz-84],e:[.7,-.5,-.8],p:[-.95,.05,.3],f:[-.3,.12,.95],b:1.05}:right?{w:[hx-60,hy-10,hz-9],e:[-1,-.5,-.3],p:[.35,0,-1],f:[.9,-.3,.2],b:1}:{w:[hx+58,hy+22,hz-29],e:[1,-.45,-.3],p:[-.35,-.1,-1],f:[-.95,.12,.12],b:1};const far=Math.hypot(g.w[0]-J['arm'+side].x,g.w[1]-J['arm'+side].y,g.w[2]-J['arm'+side].z);if(!(clasp?.k>.5)||(clasp.x>0)!==(x>0))q=blend(q,g,offer*(1-ease(560,740,far)));}
   if(clasp&&(clasp.x>0)===(x>0)){/* hand in hand while walking side by side */const c=clasp;q=blend(q,{w:[c.x-x*12,c.y+92,c.z-22],e:[x*.55,-.2,-1],p:his?[x*.25,0,1]:[x*.3,0,-1],f:[x*.1,-1,.22],b:.85},c.k);}
   if(kiss)q=blend(q,his?{w:[x*150,1108,gap-70],e:[x*1,-.55,.1],p:[-x*.75,.05,-.5],f:[-x*.45,-.05,.9],b:.35}:{w:[x*96,1318,gap-262],e:[x*.75,-1,.1],p:[0,.12,1],f:[-x*.12,1,.12],b:.1},kiss);
   if(ring)q=blend(q,ringArm(ring,side,x,gap),ring.in);
   arm(side,q);}
  f.shut.value=kiss>.02?ease(.35,.75,kiss):!still&&(time+(his?0:1300))%3900<130?1-Math.abs(((time+(his?0:1300))%3900)/65-1)**2:0;
  f.settle();}
 // Exchanging rings. The hand nearer the guests is held out; the giver supports it from below with the same-side hand and slides the ring on with the other.
 const near=his?1:-1;/* his left and her right are on the guests' side when they face each other */
 function ringArm(r,side,x,gap){const mine=x===near,H=his?1092:1092/.953,half=gap/2;if(r.role==='receive')return mine?{w:[near*54,H,half-142],e:[near*.75,-.9,-.35],p:[0,-1,.08],f:[-near*.05,-.05,1],b:.02}:his?{w:[x*150,1010,185],e:[x*.8,-.4,-.8],p:[-x*.8,-.4,-.4],f:[-x*.3,-.5,.8],b:.35}:{w:[x*196,1052,215],e:[x*.9,-.2,-.8],p:[-x*.3,-.95,0],f:[-x*.35,-.4,.85],b:.2};
  if(mine)return {w:[near*60,H-50,half-92],e:[near*.8,-.8,-.4],p:[0,1,.06],f:[-near*.12,.08,1],b:.18};
  const z=half+mix(-34,58,r.slide)-r.away*60;return {w:[near*44-near*70-near*r.away*30,H+46+r.away*24,z-96],e:[-near*.85,-.55,-.45],p:[near*.45,-.85,-.15],f:[near*.42,-.34,.84],b:.8};}
 // Where a small thing held in the right hand is, in world coordinates.
 function grip(out,forward=92,into=40){node.handR.getWorldPosition(tmp);const c=node.chest.getWorldQuaternion(new node.chest.quaternion.constructor());out.copy(state.point.R).multiplyScalar(forward).addScaledVector(state.palm.R,into).applyQuaternion(c).add(tmp);return f.body.localToWorld(out);}
 const comb=V(0,his?1700:1690,his?-50:-52);function crown(out){m4.copy(node.head.matrixWorld);out.copy(comb).sub(J.head).applyMatrix4(m4);return f.body.localToWorld(out);}
 Object.assign(group.userData,{pose,grip,crown,unit:data.scale});Object.assign(f,{pose,grip,crown,own});pose({still:true});return f;}

// --- Loading ----------------------------------------------------------------------------------------
// Numbers are stored as differences to the value before, low bytes first, then high bytes.
const bytes=text=>{const s=atob(text),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return a;};
const wide=text=>{const b=bytes(text),n=b.length/2,a=new Uint16Array(n);let p=0;for(let i=0;i<n;i++){const e=b[i]|b[n+i]<<8;p=(p+((e>>>1)^-(e&1)))&65535;a[i]=p;}return a;},slim=text=>{const a=bytes(text);let p=0;for(let i=0;i<a.length;i++)a[i]=p=(p+a[i])&255;return a;};
const weave=(lists,f)=>{const k=lists.length,n=lists[0].length,a=new Float32Array(n*k);for(let j=0;j<k;j++){const l=lists[j];for(let i=0;i<n;i++)a[i*k+j]=f(l[i],j);}return a;};
const places=p=>weave(p.p.map(wide),(v,j)=>p.lo[j]+v*p.by);
const directions=pair=>{const [u,v]=pair.map(slim),a=new Float32Array(u.length*3);for(let i=0;i<u.length;i++){let x=u[i]/127.5-1,y=v[i]/127.5-1;const z=1-Math.abs(x)-Math.abs(y);if(z<0)[x,y]=[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)];const l=Math.hypot(x,y,z)||1;a[i*3]=x/l;a[i*3+1]=y/l;a[i*3+2]=z/l;}return a;};
function unpack(p){const m={position:places(p),normal:directions(p.m),index:Array.from(wide(p.i))};if(p.u)m.uv=weave(p.u.map(wide),v=>v/65535);if(p.c)m.colour=weave(p.c.map(slim),v=>(v/255)**2*1.6);if(p.g)m.gloss=weave([slim(p.g)],v=>v/255);if(p.o)m.tone=weave([slim(p.o)],v=>v/100);if(p.a)m.along=directions(p.a);
 if(p.b){m.bone=weave(p.b.map(slim),v=>v);m.weight=weave(p.w.map(slim),v=>v/255);}
 // Closed eyes: only the points that move are stored.
 if(p.s){const ids=wide(p.s.i),D=p.s.d.map(wide),N=directions(p.s.m);m.shutP=m.position.slice();m.shutN=m.normal.slice();ids.forEach((id,i)=>{for(let j=0;j<3;j++){m.shutP[id*3+j]+=(D[j][i]<<16>>16)/500;m.shutN[id*3+j]=N[i*3+j];}});}
 return m;}
function locks(p,every){const P=places(p),N=directions(p.m),[len,w,strip,roll,tone,taper,start]=[p.l,p.w,p.st,p.ro,p.to,p.ta,p.be].map(slim),cards=[];let at=0;for(let k=0;k<p.k;k++){const n=len[k],take=(A,i)=>[A[i*3],A[i*3+1],A[i*3+2]];if(k%every===0){const c={P:[],N:[],w:w[k]/4*(every>1?1.45:1),strip:strip[k],roll:roll[k]/50-2,tone:tone[k]/100,taper:taper[k]/100,start:start[k]/100,order:k};for(let i=0;i<n;i++){c.P.push(take(P,at+i));c.N.push(take(N,at+i));}cards.push(c);}at+=n;}return cards;}
// Hair and cap in one surface; a long fall follows the shoulders, the rest follows the head.
function dress(p,every){const a=meshCards(locks(p.hair,every)),b=unpack(p.parts.cap),out={index:[...a.index]},n=a.position.length/3;for(const i of b.index)out.index.push(i+n);for(const k of ['position','normal','along','uv','tone']){const v=new Float32Array(a[k].length+b[k].length);v.set(a[k]);v.set(b[k],a[k].length);out[k]=v;}const count=out.position.length/3,head=BONES.indexOf('head'),chest=BONES.indexOf('chest');out.bone=new Float32Array(count*4);out.weight=new Float32Array(count*4);for(let i=0;i<count;i++){const c=p.hang?ease(p.hang[0],p.hang[1],out.position[i*3+1]):0;out.bone[i*4]=head;out.bone[i*4+1]=chest;out.weight[i*4]=1-c;out.weight[i*4+1]=c;}return out;}
const file=name=>new URL(`./${name}?v=procession-14`,import.meta.url);
async function picture(name){const response=await fetch(file(name));if(!response.ok)throw Error('Figure unavailable');return createImageBitmap(await response.blob());}
// Starts the downloads at once; the figures themselves are put together when the film asks for them.
export function loadCouple(THREE,{phone=false,pause=()=>{}}={}){
 const shapes=fetch(file('wedding-couple.json')).then(response=>{if(!response.ok)throw Error('Figures unavailable');return response.json();}),faces={groom:picture('wedding-groom-face.webp'),bride:picture('wedding-bride-face.webp')};let strands=null;
 for(const p of [shapes,...Object.values(faces)])p.catch(()=>{});
 const texture=(image,colour=true)=>{const size=phone?Math.min(1024,image.width):image.width,canvas=image.getContext?image:Object.assign(document.createElement('canvas'),{width:size,height:size});if(canvas!==image)canvas.getContext('2d').drawImage(image,0,0,size,size);const t=new THREE.CanvasTexture(canvas);if(colour)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=phone?4:8;return t;};
 return {async person(kind){const [all,face]=await Promise.all([shapes,faces[kind]]),p=all[kind];await pause();strands??=texture(paintHair(document.createElement('canvas'),1024),false);
   const {parts}=p,data={kind,scale:p.scale,hand:p.hand,joints:p.joints,parent:p.parent,hue:p.hue,skin:unpack(parts.skin),eyes:unpack(parts.eyes)};await pause();data.cloth=unpack(parts.cloth);data.gems=parts.gems&&unpack(parts.gems);data.vows=parts.vows&&unpack(parts.vows);await pause();data.hair=dress(p,phone&&kind==='bride'?2:1);await pause();
   data.face=texture(face);data.iris=texture(paintEye(kind,phone?256:512,document.createElement('canvas')));data.strands=strands;return createPerson(THREE,data);}};}
