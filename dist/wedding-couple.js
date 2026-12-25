// The bride and the groom of the film: two figures sculpted after the couple, with soft skin, combed hair,
// woven cloth and satin. Their shapes come from wedding-couple.json; nothing in it is a photograph.
// Lengths inside a figure are millimetres: feet at 0, facing +z, the person's left is +x.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const random=(seed=1)=>()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const BONES=['hips','spine','chest','neck','head','armR','foreR','handR','middleR','armL','foreL','handL','middleL','thighR','shinR','thighL','shinL','indexR','ringR','littleR','thumbR','indexL','ringL','littleL','thumbL'],PARENT={spine:'hips',chest:'spine',neck:'chest',head:'neck',armR:'chest',foreR:'armR',handR:'foreR',armL:'chest',foreL:'armL',handL:'foreL',thighR:'hips',shinR:'thighR',thighL:'hips',shinL:'thighL'};
// The knuckles and the root of the thumb in the hand's own frame: along the fingers, towards the thumb, out of the back. A wedding ring sits on the ring finger.
const KNUCKLES={index:[85,27,1],middle:[90,8.5,2.4],ring:[86,-10,1.4],little:[76,-27.5,-1.6],thumb:[24,30,-9]},SEATS=[[0,99.8,-1.3,.148],[.3,116,-3.8,.22],[.52,128,-8.6,.4455],[.72,139,-15.5,.66],[1,152,-31,.86]];for(const n in KNUCKLES)for(const s of ['R','L'])PARENT[n+s]='hand'+s;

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
// Her skirt when she sits down or gathers it: a tube that bends at the hips and at the knees and lies flat over her lap. `lapWay` is its middle every 50 mm from the waist to the hem (forward, height) with its direction, `lapWide` how much narrower it is there: across, in front, behind.
const LAP=`
uniform float seated;uniform vec4 lapWay[24];uniform vec4 lapWide[24];
vec3 drape(vec3 p){if(seated<=0.||p.y>1139.)return p;float s=clamp((1149.-p.y)/50.,0.,22.999);int i=int(s);vec4 w=mix(lapWay[i],lapWay[i+1],s-float(i)),q=mix(lapWide[i],lapWide[i+1],s-float(i));vec2 d=normalize(w.zw);float z=p.z+2.;z*=z>0.?q.y:q.z;return vec3(p.x*q.x,w.y+d.x*z,w.x+d.y*z);}
vec3 drapeTurn(vec3 p,vec3 n){if(seated<=0.||p.y>1139.)return n;vec3 a=normalize(abs(n.y)<.9?vec3(-n.z,0.,n.x):vec3(0.,n.z,-n.y)),b=cross(n,a),o=drape(p);return normalize(cross(drape(p+a*4.)-o,drape(p+b*4.)-o));}`;
export function clothMaterial(THREE,bones,{satin=false,lap=null}={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide});m.customProgramCacheKey=()=>'cloth'+Boolean(bones)+satin+Boolean(lap);m.onBeforeCompile=s=>{if(lap)Object.assign(s.uniforms,lap);if(bones)rig(s,bones,{...(lap?{at:'drape(position)',turn:'drapeTurn(position,normal)'}:{}),extra:(lap?LAP:'')+'\nattribute float gloss;varying float vGloss;varying vec3 vRest;'});else s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float gloss;attribute vec3 rest;varying float vGloss;varying vec3 vRest;');s.vertexShader=s.vertexShader.replace('#include <project_vertex>',`vGloss=gloss;vRest=${bones?'position':'rest'};\n#include <project_vertex>`);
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
// A forearm turns with its hand little by little from the elbow to the wrist: `twist` holds its axis and angle, `elbow` where it starts and 1/length. Bones 6 and 10 are the forearms, 7, 8, 11, 12 and those after 16 the hands.
const LIMB=`
uniform vec4 twist[2];uniform vec4 elbow[2];
mat4 spin(vec3 o,vec3 k,float t){float c=cos(t),s=sin(t),q=1.-c;mat3 r=mat3(c+k.x*k.x*q,k.x*k.y*q+k.z*s,k.x*k.z*q-k.y*s,k.x*k.y*q-k.z*s,c+k.y*k.y*q,k.y*k.z*q+k.x*s,k.x*k.z*q+k.y*s,k.y*k.z*q-k.x*s,c+k.z*k.z*q);return mat4(vec4(r[0],0.),vec4(r[1],0.),vec4(r[2],0.),vec4(o-r*o,1.));}
mat4 limb(vec3 p){vec4 t=p.x<0.?twist[0]:twist[1],e=p.x<0.?elbow[0]:elbow[1];if(abs(t.w)<.001)return follow();float a=smoothstep(.1,.96,dot(p-e.xyz,t.xyz)*e.w);mat4 fore=spin(e.xyz,t.xyz,t.w*a),hand=spin(e.xyz,t.xyz,t.w*(a-1.)),sum=mat4(0.);
 for(int i=0;i<4;i++){float w=boneWeight[i];int b=int(boneIndex[i]+.5);mat4 m=bones[b];if(b==6||b==10)m=m*fore;else if(b==7||b==8||b==11||b==12||b>16)m=m*hand;sum+=m*w;}return sum;}`;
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
function createFigure(THREE,data){const {joints,kind}=data,v3=THREE.Vector3,group=new THREE.Group(),body=new THREE.Group(),bones=BONES.map(()=>new THREE.Matrix4()),J=Object.fromEntries(Object.entries(joints).map(([k,p])=>[k,new v3(...p)]));body.scale.setScalar(data.scale);group.add(body);
 // The hands at rest: d along the fingers, v towards the thumb, w out of the back.
 const palms={};for(const s of ['R','L']){const x=s==='L'?1:-1,d=J['hand'+s].clone().sub(J['fore'+s]).normalize(),w=new v3(x,0,0);w.addScaledVector(d,-w.dot(d)).normalize();const close=new v3().crossVectors(w,d),v=close.clone().multiplyScalar(-x),way=([a,b,c])=>new v3().addScaledVector(d,a).addScaledVector(v,b).addScaledVector(w,c),at=p=>way(p).multiplyScalar(data.hand).add(J['hand'+s]),open=way([68,30,-17]).normalize(),shut=way([60,12,-46]).normalize();for(const n in KNUCKLES)J[n+s]=at(KNUCKLES[n]);palms[s]={close,way,at,turn:new v3().crossVectors(open,shut).normalize(),far:Math.acos(open.dot(shut))};}
 const root=new THREE.Object3D(),node={};for(const n of BONES){const o=node[n]=new THREE.Object3D(),p=data.parent?.[n]??PARENT[n];o.position.copy(J[n]);if(p){o.position.sub(J[p]);node[p].add(o);}else root.add(o);}
 const attr=(g,name,a,k)=>g.setAttribute(name,new THREE.Float32BufferAttribute(a,k)),build=(m,list,mat)=>{const g=new THREE.BufferGeometry();for(const [n,a,k] of list)if(a)attr(g,n,a,k);g.setIndex(m.index);const o=new THREE.Mesh(g,mat);g.boundingSphere=new THREE.Sphere(new v3(0,900,0),1500);body.add(o);return o;};
 const lap=kind==='bride'?{seated:{value:0},lapWay:{value:new Float32Array(96)},lapWide:{value:new Float32Array(96)}}:null,shut={value:0},limbs={twist:{value:new Float32Array(8)},elbow:{value:new Float32Array(8)}},{skin,eyes,hair,cloth,gems}=data;const follow=m=>[['boneIndex',m.bone,4],['boneWeight',m.weight,4]];
 build(skin,[['position',skin.position,3],['normal',skin.normal,3],['uv',skin.uv,2],['color',skin.colour,3],['shutP',skin.shutP,3],['shutN',skin.shutN,3],['gloss',skin.gloss,1],...follow(skin)],skinMaterial(THREE,bones,data.face,shut,limbs));
 build(eyes,[['position',eyes.position,3],['normal',eyes.normal,3],['uv',eyes.uv,2],['color',eyes.colour,3],...follow(eyes)],eyeMaterial(THREE,bones,data.iris));
 build(hair,[['position',hair.position,3],['normal',hair.normal,3],['along',hair.along,3],['uv',hair.uv,2],['tone',hair.tone,1],...follow(hair)],hairMaterial(THREE,bones,data.strands,data.hue));
 build(cloth,[['position',cloth.position,3],['normal',cloth.normal,3],['color',cloth.colour,3],['gloss',cloth.gloss,1],...follow(cloth)],clothMaterial(THREE,bones,{satin:kind==='bride',lap}));
 if(gems)build(gems,[['position',gems.position,3],['normal',gems.normal,3],['color',gems.colour,3],...follow(gems)],gemMaterial(THREE,bones));
 // --- arms: from the shoulder to wherever the wrist has to be ---
 const Q=root.quaternion.constructor,basis=(a,b)=>{const c=new v3().crossVectors(a,b);return new THREE.Matrix4().makeBasis(a,b,c);},arms={};
 for(const s of ['R','L']){const x=s==='L'?1:-1,u=J['fore'+s].clone().sub(J['arm'+s]),f=J['hand'+s].clone().sub(J['fore'+s]),A=u.length(),F=f.length();u.normalize();f.normalize();const h=new v3().crossVectors(u,new v3(0,0,1)).normalize(),hf=h.clone().addScaledVector(f,-h.dot(f)).normalize(),palm=new v3(-x,0,0);palm.addScaledVector(f,-palm.dot(f)).normalize();arms[s]={x,A,F,ub:basis(u,h).invert(),fb:basis(f,hf).invert(),hb:basis(f,palm).invert(),S:J['arm'+s].clone().sub(J.chest),f};limbs.twist.value.set([f.x,f.y,f.z,0],x>0?4:0);limbs.elbow.value.set([...joints['fore'+s],1/F],x>0?4:0);}
 const way=new v3(),pole=new v3(),el=new v3(),hinge=new v3(),up=new v3(),fo=new v3(),m=new THREE.Matrix4(),q1=new Q(),q2=new Q(),q3=new Q(),pn=new v3();
 // wrist and elbow direction in the chest's own frame (relative to the chest joint); palm and fingers directions optional. The fingers close by `bend` (each may differ), the thumb comes across by `thumb` (0 to 1).
 function reach(s,wrist,out,palm,point,bend=0,thumb=0,each=null){const a=arms[s];way.copy(wrist).sub(a.S);const d=Math.min((a.A+a.F)*.998,Math.max(way.length(),60)),c=(a.A*a.A+d*d-a.F*a.F)/(2*d),r=Math.sqrt(Math.max(0,a.A*a.A-c*c));way.normalize();pole.copy(out).addScaledVector(way,-out.dot(way)).normalize();el.copy(way).multiplyScalar(c).addScaledVector(pole,r);up.copy(el).normalize();fo.copy(way).multiplyScalar(d).sub(el).normalize();hinge.crossVectors(pole,way).normalize();
  q1.setFromRotationMatrix(m.copy(basis(up,hinge)).multiply(a.ub));const hh=hinge.clone().addScaledVector(fo,-hinge.dot(fo)).normalize();q2.setFromRotationMatrix(m.copy(basis(fo,hh)).multiply(a.fb));node['arm'+s].quaternion.copy(q1);node['fore'+s].quaternion.copy(q1).invert().multiply(q2);
  if(palm){const dir=(point||fo).clone().normalize();pn.copy(palm).addScaledVector(dir,-palm.dot(dir)).normalize();q3.setFromRotationMatrix(m.copy(basis(dir,pn)).multiply(a.hb));const h=node['hand'+s].quaternion.copy(q2).invert().multiply(q3);let t=2*Math.atan2(h.x*a.f.x+h.y*a.f.y+h.z*a.f.z,h.w);if(t>Math.PI)t-=2*Math.PI;else if(t<-Math.PI)t+=2*Math.PI;limbs.twist.value[a.x>0?7:3]=t;}else{node['hand'+s].quaternion.identity();limbs.twist.value[a.x>0?7:3]=0;}
  const h=palms[s];['index','middle','ring','little'].forEach((n,i)=>node[n+s].quaternion.setFromAxisAngle(h.close,bend+(each?each[i]:0)));node['thumb'+s].quaternion.setFromAxisAngle(h.turn,h.far*thumb);}
 function settle(){root.updateMatrixWorld(true);BONES.forEach((n,i)=>{bones[i].copy(node[n].matrixWorld).multiply(m.makeTranslation(-J[n].x,-J[n].y,-J[n].z));});}
 // The place of a wedding ring in the body's frame, from its seat (0) along the curve of the finger to its tip (1): y out of the back of the finger, z towards the tip.
 function seat(s,out,far=0){const h=palms[s];let i=0;while(i<SEATS.length-2&&SEATS[i+1][0]<far)i++;const [a,b]=[SEATS[i],SEATS[i+1]],k=(far-a[0])/(b[0]-a[0]),[u,w,slope]=[1,2,3].map(j=>mix(a[j],b[j],k)),tip=h.way([Math.cos(slope),0,-Math.sin(slope)]),back=h.way([Math.sin(slope),0,Math.cos(slope)]);return out.makeBasis(new v3().crossVectors(back,tip),back,tip).setPosition(h.at([u,-10,w])).premultiply(bones[BONES.indexOf('ring'+s)]);}
 const api={seat,lap,group,node,J,arms,reach,settle,shut,data,body,root};settle();return api;}

// --- Movement ---------------------------------------------------------------------------------------
// How the two of them move in the film. Every pose is worked out from the state alone, so the film can jump anywhere; only `follow` remembers the frame before.
// Lengths are millimetres in the person's own frame: feet at 0, facing +z, the person's left is +x.
const read=(table,at)=>{let i=0;while(i<table.length-2&&table[i+1][0]<at)i++;const [a,b]=[table[i],table[i+1]],k=clamp((at-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>mix(v,b[j+1],k));};
// Wrists while the arms are lifted in front, from hanging down to above the head.
const LIFT={groom:[[0,254,879,24],[.35,156,985,190],[.65,78,1105,300],[1,72,1225,372],[1.3,70,1395,410],[1.65,66,1600,380]],bride:[[0,246,1003,112],[.35,170,1050,250],[.65,74,1120,325],[1,66,1232,372],[1.3,64,1375,395],[1.65,60,1540,365]]};
// Her skirt seated against standing, from the waist down: across, in front (on top of her lap), behind.
const SEATED=[[0,1,1,1],[60,1,1,1],[127,.93,.735,.8],[209,.86,.38,.51],[300,.84,.305,.295],[450,.8,.255,.215],[600,.735,.22,.187],[700,.7,.24,.19],[850,.67,.27,.21],[1000,.665,.3,.225],[1149,.66,.32,.24]];
const LIPS={groom:[0,1551,104],bride:[0,1536,100]};
// --- Hands ------------------------------------------------------------------------------------------
// A pose of one arm: w wrist, e where the elbow points, p palm, f fingers, b how far the fingers close, t how far the thumb comes across, s what each finger adds to b.
const NONE=[0,0,0,0],blend=(a,b,k)=>k<=0?a:k>=1?b:{w:a.w.map((v,i)=>mix(v,b.w[i],k)),e:a.e.map((v,i)=>mix(v,b.e[i],k)),p:a.p.map((v,i)=>mix(v,b.p[i],k)),f:a.f.map((v,i)=>mix(v,b.f[i],k)),b:mix(a.b,b.b,k),t:mix(a.t??.2,b.t??.2,k),s:(a.s||NONE).map((v,i)=>mix(v,(b.s||NONE)[i],k))};
// The axes of a posed hand (x is 1 for a left, -1 for a right one): along the fingers, towards the thumb, out of the back.
const axes=(x,q)=>{const d=norm(q.f),w=norm(add(q.p.map(v=>-v),d,dot(q.p,d)));return [d,x>0?cross(d,w):cross(w,d),w];};
const shift=(p,A,o,k)=>A.reduce((r,a,i)=>add(r,a,o[i]*k),p);
// Where thumb and forefinger meet, in the hand's own frame.
function meeting(b,t){const c=Math.cos(b),s=Math.sin(b),o=norm([68,30,-17]),z=norm([60,12,-46]),a=Math.acos(dot(o,z)),q=o.map((v,i)=>(v*Math.sin((1-t)*a)+z[i]*Math.sin(t*a))/Math.sin(a)*76.2);return [(85+65.6*c-17.2*s+24+q[0])/2,(24.8+30+q[1])/2,(1-65.6*s-17.2*c-9+q[2])/2];}
// A hand whose thumb and forefinger hold the point c.
const pinch=(x,size,c,q)=>({...q,w:shift(c,axes(x,q),meeting(q.b+(q.s||NONE)[0],q.t),-size)});
// Poses strung on a time line; a pose may be a function of the moment, and a third entry lifts the way there into an arc.
function along(t,keys){let i=0;while(i<keys.length-2&&keys[i+1][0]<=t)i++;const [a,b]=[keys[i],keys[i+1]],k=ease(a[0],b[0],t),of=q=>typeof q==='function'?q():q,q=blend(of(a[1]),of(b[1]),k);if(!b[2]||k<=0||k>=1)return q;const h=Math.sin(Math.PI*k);return {...q,w:add(q.w,b[2],h)};}
const flip=q=>({...q,w:[-q.w[0],q.w[1],q.w[2]],e:[-q.e[0],q.e[1],q.e[2]],p:[-q.p[0],q.p[1],q.p[2]],f:[-q.f[0],q.f[1],q.f[2]]});
// A hand held out for the ring: the ring finger a little higher than the others. His right hand on its way, and above the open box.
const OFFER={groom:{w:[88,1086,292],e:[.8,-.75,-.4],p:[-.1,-1,-.1],f:[-.16,-.06,1],b:.04,t:.1,s:[.2,.26,-.2,.3]},bride:{w:[-50,1180,262],e:[-.75,-.9,-.35],p:[0,-1,.08],f:[.06,-.08,1],b:.02,t:.1,s:[.2,.26,-.2,.3]}};
const READY={w:[-64,1138,214],e:[-.85,-.65,-.35],p:[.45,-.85,-.2],f:[.55,-.25,.8],b:.5,t:.35},HOVER={w:[-48,1226,250],e:[-1,-.15,-.25],p:[-.05,-.6,-.8],f:[.42,-.72,.55],b:.8,t:.45};
// How far each looks down at the hands: [time, share]; in between they look at each other.
const gaze=K=>({groom:[[K.start,0],[K.start+500,.8],[K.shown-300,.9],[K.open[1],.55],[K.open[1]+500,.12],[K.hers.pick-700,.3],[K.hers.pick,.9],[K.hers.on,.9],[K.hers.away+100,.25],[K.pass[1],.55],[K.his.pick,.6],[K.his.tip,.85],[K.his.on,.85],[K.his.away,.12],[K.shut[0],.5],[K.tucked,.55],[K.end,0]],
 bride:[[K.start+500,0],[K.pocket,.35],[K.shown,.5],[K.open[0],.8],[K.open[1]+300,.85],[K.hers.pick-500,.25],[K.hers.pick,.7],[K.hers.on,.9],[K.hers.away+200,.15],[K.pass[1],.5],[K.his.pick,.95],[K.his.on,.9],[K.his.away+200,.1],[K.end,0]]});
function createPerson(THREE,data){const f=createFigure(THREE,data),his=data.kind==='groom',{node,J,group}=f,V=(...a)=>new THREE.Vector3(...a),v3=(a)=>V(...a),chest=J.chest,own=1/data.scale;
 const state={palm:{L:V(),R:V()},point:{L:V(),R:V()}},m4=new THREE.Matrix4(),tmp=V();
 // A place in front of the person, seen from the chest that has bent and turned by now.
 const back=new THREE.Matrix4(),carried=v=>{tmp.set(...v).applyMatrix4(back);return [tmp.x+chest.x,tmp.y+chest.y,tmp.z+chest.z];};
 function arm(side,q){const w=v3(q.w).sub(chest),p=v3(q.p),d=v3(q.f);f.reach(side,w,v3(q.e),p,d,q.b,q.t,q.s);state.palm[side].copy(p).normalize();state.point[side].copy(d).normalize();}
 // His arms when they hang: from the shoulder and the elbow like a real arm, the hand clear of the trousers. `swing` is 1 in front and -1 behind, the forearm follows a little `late`, the hand trails its `speed`.
 function hanging(side,x,go,swing,late,speed){const S=J['arm'+side],{A,F}=f.arms[side],lean=.245-.025*go,turn=mix(-.15,.02,go)+.25*swing,bend=mix(.45,.47,go)+.17*late,k=turn+bend,inn=.035-.13*Math.max(0,swing),h=k*.66+.1*(1-go)-.17*speed,
   u=[x*Math.sin(lean),-Math.cos(lean)*Math.cos(turn),Math.cos(lean)*Math.sin(turn)],v=[x*Math.sin(inn),-Math.cos(inn)*Math.cos(k),Math.cos(inn)*Math.sin(k)],r=u.map((q,i)=>q*A+v[i]*F),way=norm(r);
   return {w:[S.x+r[0],S.y+r[1],S.z+r[2]],e:norm(add(u,way,-dot(u,way))),p:[-x*.9,0,-.45-.1*swing],f:[-x*.02,-Math.cos(h),Math.sin(h)],b:.34,t:.3,s:[-.1,0,.06,.12]};}
 // From one frame to the next a hand may be told to be somewhere else: the bouquet is put aside, two hands meet. It then sets off from where it was and is there after a third of a second. A jump in time carries nothing over.
 const trace={},UNITS=[1,1,1,...Array(9).fill(200),...Array(6).fill(120)],flat=q=>[...q.w,...norm(q.e),...norm(q.p),...norm(q.f),q.b,q.t??.2,...(q.s||NONE)].map((v,i)=>v*UNITS[i]);let before=0;
 function follow(side,q,dt){const now=flat(q),old=trace[side],me=trace[side]={now,off:now.map(()=>0),speed:now.map(()=>0)};if(!old||!(dt>=0&&dt<150))return q;
  const jump=Math.hypot(...now.map((v,i)=>v-old.now[i]))>Math.max(30,dt*3),w=.013,e=Math.exp(-w*dt);let any=false;
  now.forEach((v,i)=>{const o=old.off[i]+(jump?old.now[i]-v:0),c=old.speed[i]+w*o;me.off[i]=(o+c*dt)*e;me.speed[i]=(old.speed[i]-w*c*dt)*e;any||=Math.abs(me.off[i])>.2;});if(!any)return q;
  const o=now.map((v,i)=>(v+me.off[i])/UNITS[i]);return {w:o.slice(0,3),e:o.slice(3,6),p:o.slice(6,9),f:o.slice(9,12),b:o[12],t:o[13],s:o.slice(14)};}
 function lifted(side,x,raise){const u=clamp(raise/.65),w=read(LIFT[data.kind],raise);w[0]*=x;const a=his?{w,e:[x*.5,0,-1],p:[-x*.9,0,-.45],f:[-x*.02,-1,.28],b:.34,t:.3}:{w,e:[x*.9,0,-1],p:[-x,-.2,-.1],f:[x*.35,-1,.25],b:.12},b={w,e:[x*.8,-.95,-.3],p:[-x*.93,.28,-.22],f:[-x*.2,.22,1],b:.62};return blend(a,b,u);}
 // How her skirt falls: thighs and shins as angles from straight down, `tilt` of the hips, how far she is seated, how closely she gathers it.
 function skirt(thigh,shin,tilt,sit,gather){const {seated,lapWay,lapWide}=f.lap;seated.value=sit>.001||gather>.001?1:0;if(!seated.value)return;const turn=s=>(mix(thigh,shin,ease(570,730,s))+tilt)*ease(110,300,s);let z=-2,y=1149;for(let i=0;i<24;i++){const s=i*50,a=turn(s),m=turn(s+25),g=1-.32*gather*ease(60,520,s),k=read(SEATED,s);lapWay.value.set([z,y,Math.sin(a),Math.cos(a)],i*4);lapWide.value.set([...k.map(v=>mix(1,v,sit)*g),0],i*4);z+=Math.sin(m)*50;y-=Math.cos(m)*50;}}
 // A hand that touches something: `at` is the place under the base of the fingers, in the person's own frame.
 const touching=q=>{const d=norm(q.f),n=norm(add(q.p,d,-dot(q.p,d)));return inChest({e:[0,-1,-.4],b:.5,t:.3,...q,p:n,f:d,w:add(add(q.at,d,-86*size),n,-20*size)});};
 function pose({time=0,walking=false,raise=0,bow=0,drink=0,kiss=0,hold=null,clasp=null,ring=null,gap=0,yaw=0,nod=0,still=false,sit=0,settled=0,lift=0,gather=0,touch=null,solo=0,stride=1,gait=1}={}){const go=walking&&!still&&!sit?gait:0,phase=time*.007,pace=stride*go,step=Math.sin(phase)*pace,idle=still?0:Math.sin(time*.0011+(his?0:1.7)),breath=still?0:Math.sin(time*.0019+(his?.4:2)),up=clamp(raise);clasp=clasp?.k>.01?clasp:null;const vow=ring?exchange(ring):null,dt=time-before;before=time;
  f.root.position.set(0,go*((his?-15:-9)+Math.abs(Math.cos(phase))*(his?20:12))+(his?0:kiss*27),0);/* on tiptoe for the kiss */
  const thigh=sit*(1.5+.2*settled+.3*lift),shin=sit*(.1+.5*settled+.4*lift),tilt=sit*(bow*.4-settled*.2);node.hips.rotation.set(tilt,-step*.05,step*.012);node.spine.rotation.set(bow*.6,step*.035,-step*.01);node.chest.rotation.set(bow*.3+breath*.006,step*(his?.06:.045),0);
  if(his){for(const [s,k] of [['L',1],['R',-1]]){/* the leg that comes forward bends at the knee and clears the floor */const q=-k*step,on=Math.max(0,k*Math.cos(phase))*pace,up=Math.max(0,Math.cos(phase+(k>0?.5:.5+Math.PI)))**1.5*pace;node['thigh'+s].rotation.set(q*.29-on*.1-thigh-tilt,0,sit*k*.1);node['shin'+s].rotation.set(.03*go+up*.62+thigh-shin,0,0);}}
  else{/* four panels of the skirt: left, right, front, back */const w=Math.abs(step);node.thighL.rotation.set(0,0,step*.03+w*.012);node.thighR.rotation.set(0,0,step*.03-w*.012);node.shinL.rotation.set(-w*.05+kiss*.16+(vow?.05*vow.in:0),0,0);node.shinR.rotation.set(w*.02,0,0);skirt(thigh,shin,tilt,sit,gather);}
  f.root.updateMatrixWorld(true);back.copy(node.chest.matrixWorld).invert();if(hold)hold=carried(hold);if(clasp){const [cx,cy,cz]=carried([clasp.x,clasp.y,clasp.z]);clasp={x:cx,y:cy,z:cz,k:clasp.k};}
  const bowed=bow*.12;node.neck.rotation.set(bowed+nod*.35-drink*.06+kiss*(his?.34:.16)+(vow?vow.look*.14:0),yaw*.4*(1-kiss),kiss*.08);
  node.head.rotation.set((his?-.035:.01)+nod*.65+bowed-drink*.17+kiss*(his?-.14:-.42)+idle*.012*(1-kiss)+(vow?vow.look*.3:0),yaw*.6*(1-kiss)+idle*.02*(1-kiss),kiss*(his?.2:.14)+idle*.016*(1-kiss));
  for(const [side,x] of [['L',1],['R',-1]]){const right=side==='R',high=right?raise:raise*(1-drink*.55)*(1-solo);let q=lifted(side,x,high);/* arms swing against the legs */
   if(his&&sit<1&&high<.55)q=blend(hanging(side,x,go,-x*step,-x*Math.sin(phase-.6)*pace,-x*Math.cos(phase)*pace),q,ease(0,.55,high));else if(!his&&up<.5&&sit<1){const s=-x*step*(1-up*2);q.w[2]+=s*26;q.w[1]+=Math.abs(s)*4;}
   if(sit)q=blend(q,his?inChest({w:[x*112,1046+settled*24,286],e:[x*.9,-.5,-.6],p:[0,-1,.1],f:[-x*.25,-.12,1],b:.3}):inChest({w:[x*88,1078+settled*20,196],e:[x*.9,-.5,-.6],p:[-x*.35,-1,.1],f:[-x*.75,-.1,.7],b:.35}),ease(.25,.9,sit));
   if(right&&drink)q=blend(q,{w:[-80,LIPS[data.kind][1]-104,LIPS[data.kind][2]+84],e:[-.75,-.9,-.05],p:[.9,-.1,-.45],f:[.5,.25,.82],b:.72},drink);
   if(hold&&(!his||!right||hold[2]>300)){const [hx,hy,hz]=hold,offer=his&&right?ease(300,400,hz):1,g=his&&right?{w:[hx-40,hy-26,hz-84],e:[-.7,-.8,-.6],p:[.95,.05,.3],f:[.3,.12,.95],b:1.05}:his?{w:[hx+34,hy-6,hz-84],e:[.7,-.5,-.8],p:[-.95,.05,.3],f:[-.3,.12,.95],b:1.05}:right?{w:[hx-60,hy-10,hz-9],e:[-1,-.5,-.3],p:[.35,0,-1],f:[.9,-.3,.2],b:1}:{w:[hx+58,hy+22,hz-29],e:[1,-.45,-.3],p:[-.35,-.1,-1],f:[-.95,.12,.12],b:1};const far=Math.hypot(g.w[0]-J['arm'+side].x,g.w[1]-J['arm'+side].y,g.w[2]-J['arm'+side].z);if(!(clasp?.k>.5)||(clasp.x>0)!==(x>0))q=blend(q,g,offer*(1-ease(560,740,far)));}
   if(clasp&&(clasp.x>0)===(x>0)){/* hand in hand while walking side by side */const c=clasp;q=blend(q,{w:[c.x-x*12,c.y+92,c.z-22],e:[x*.55,-.2,-1],p:his?[x*.25,0,1]:[x*.3,0,-1],f:[x*.1,-1,.22],b:.85},c.k);}
   if(kiss)q=blend(q,his?{w:[x*150,1108,gap-70],e:[x*1,-.55,.1],p:[-x*.75,.05,-.5],f:[-x*.45,-.05,.9],b:.35}:{w:[x*96,1318,gap-262],e:[x*.75,-1,.1],p:[0,.12,1],f:[-x*.12,1,.12],b:.1},kiss);
   if(touch?.[side])q=blend(q,touching(touch[side]),touch[side].k);
   q=follow(side,q,dt);if(vow)q=blend(q,inChest(vow[side]),vow.k[side]);
   arm(side,q);}
  f.shut.value=kiss>.02?ease(.35,.75,kiss):!still&&(time+(his?0:1300))%3900<130?1-Math.abs(((time+(his?0:1300))%3900)/65-1)**2:0;
  f.settle();}
 // Exchanging rings. The box leads and the hands go with it; a ring leads the fingers that hold it. Places are millimetres in the person's own frame, facing the other one.
 const size=data.hand,free=(q,c,from)=>({...q,w:add(q.w,add(c,from,-1))}),yawed=(c,a)=>new THREE.Matrix4().makeRotationY(a).setPosition(...c);
 // The hands bend with the chest, so tell the arm where the place is now.
 const inChest=q=>{const turn=v=>{tmp.set(...v).transformDirection(back);return [tmp.x,tmp.y,tmp.z];};return {...q,w:carried(q.w),e:turn(q.e),p:turn(q.p),f:turn(q.f)};};
 const frame=(x,q)=>{const [d,v,w]=axes(x,q);return new THREE.Matrix4().makeBasis(V(...d),V(...v),V(...w)).setPosition(...q.w);},at=(m,...p)=>{tmp.set(...p).applyMatrix4(m);return [tmp.x,tmp.y,tmp.z];};
 // The ring on its way: out of the box, over to the finger tip, then along the finger. `slot` and `finger` are places in the giver's frame.
 function travel(t,r,slot,finger){const m=new THREE.Matrix4(),far=1-ease(r.tip,r.on,t);if(t>=r.tip)return finger(far,m);finger(1,m);const a=V().setFromMatrixPosition(slot),b=V().setFromMatrixPosition(m),k=ease(r.pick,r.tip,t),go=ease(r.pick+130,r.tip,t),q=new node.chest.quaternion.constructor().setFromRotationMatrix(slot).slerp(new node.chest.quaternion.constructor().setFromRotationMatrix(m),go);a.lerp(b,go);a.y+=44*Math.sin(Math.PI*Math.min(1,k*1.08))**.8*(k<.926?1:0);return m.makeRotationFromQuaternion(q).setPosition(a);}
 const PALM={w:[132,1080,184],f:[-.38,.02,.925],p:[0,1,0],e:[.8,-.7,-.45],b:.36,t:0,s:[0,0,.06,.12]},OPEN=[84,2,-17],LEAN=.42;/* the box on his open left hand, turned a little to the guests */
 const BOX=shift(PALM.w,axes(1,PALM),OPEN,size),HANDED=[-88,1132,378],SLOT={bride:[10.5,27.4,0],groom:[-11.5,27.4,0]};
 // Into the hip pocket the hand goes from the outside, along the curve of the jacket; the elbow points away.
 const POCKET={w:[186,1119,53],f:[-.65,-.75,-.05],p:[-.44,.43,-.79],e:[.85,-.1,-.6],b:.42,t:.1},ABOVE={...POCKET,w:[246,1186,62],b:.2,t:.2},DRAWN={...POCKET,w:[238,1168,98],f:[-.6,-.7,.25],p:[-.62,.28,-.72]},RISE={w:[262,1010,150],f:[-.2,-.42,.88],p:[-.95,.1,-.2],e:[.65,-.1,-.75],b:.32,t:.25},TURNING={w:[196,1118,166],f:[-.5,-.2,.84],p:[-.78,.5,-.35],e:[.9,-.4,-.6],b:.38,t:.02};
 function exchange({t,plan:K,finger,slot}){const mid=(K.pass[0]+K.pass[1])/2;
  if(his){// The box: in his left hand until halfway through the passing, then in his right.
   const over=ease(...K.pass,t),c=BOX.map((v,i)=>mix(v,HANDED[i],over)+(i===1?10*Math.sin(Math.PI*over):0)),yaw=mix(LEAN,.3,over),open=ease(...K.open,t)*(1-ease(...K.shut,t)),box=yawed(c,yaw),palm=free(PALM,c,BOX),other={...free(flip(PALM),c,[-BOX[0],BOX[1],BOX[2]]),f:[.2,.03,.98]};
   {const [d,v,w]=axes(-1,other);other.w=shift(c,[d,v,w],OPEN,-size);}
   // The front edge of the lid while it turns about its hinge.
   const edge=(m,x)=>{const a=open*1.88,y=16*Math.cos(a)+58*Math.sin(a),z=58*Math.cos(a)-16*Math.sin(a);return at(m,x,30+y,-28.5+z);};
   const nest=m=>({bride:m.clone().multiply(yawed(SLOT.bride,Math.PI)),groom:m.clone().multiply(yawed(SLOT.groom,0))});if(finger&&t<mid)f.carry=travel(Math.min(t,K.hers.on),K.hers,nest(box).bride,(k,m)=>finger('R',k,m));
   const held=()=>{const c=at(f.carry,0,0,0),k=ease(K.hers.pick,K.hers.tip,t);return pinch(-1,size,[c[0],c[1]+7*(1-k),c[2]],{f:[mix(.38,.1,k),mix(-.66,-.2,k),mix(.65,.97,k)],p:[mix(-.05,.12,k),mix(-.62,-.97,k),mix(-.78,-.2,k)],e:[-1,mix(.3,-.55,k),mix(-.1,-.4,k)],b:1.14,t:.55,s:[0,-.12,-.2,-.26]});};
   const lid=x=>()=>pinch(x,size,edge(box,-x*-6),{f:[-x*.76,-.5,mix(.4,.05,open)],p:[x*.12,mix(-.72,-.86,open),mix(-.68,-.35,open)],e:[x*.9,-.5,-.35],b:.98,t:.6,s:[0,-.08,-.14,-.2]});
   const push=()=>{const a=open*1.88,y=28*Math.cos(a)+30*Math.sin(a),z=30*Math.cos(a)-28*Math.sin(a),q={f:[-.95,-.06+.1*open,.32*(1-open)],p:[0,-Math.cos(a),Math.sin(a)],e:[.8,-.75,-.35],b:.14,t:.15};return {...q,w:shift(at(box,0,30+y,-28.5+z),axes(1,q),[138,2,17],-size)};};
   const L=along(t,[[K.start,RISE],[K.start+240,RISE],[K.pocket-230,ABOVE],[K.pocket,POCKET],[K.pocket+130,POCKET],[K.pocket+480,DRAWN],[K.pocket+820,TURNING],[K.shown,()=>palm],[mid+60,()=>palm],[K.pass[1]+250,OFFER.groom,[26,-34,0]],[K.his.on+230,OFFER.groom],[K.shut[0],push,[46,20,-26]],[K.shut[1],push],[K.shut[1]+90,push],[K.shut[1]+520,{...OFFER.groom,w:[150,1060,230]}]]);
   const R=along(t,[[K.pocket,READY],[K.shown-250,READY],[K.open[0],lid(-1),[-10,24,0]],[K.open[1],lid(-1)],[K.open[1]+520,HOVER],[K.hers.pick-620,HOVER],[K.hers.pick,held],[K.hers.on,held],[K.hers.away-120,()=>{const q=held();return {...q,w:add(q.w,[-34,40,-64]),b:.7,t:.3};}],[mid-120,()=>other,[-46,-20,-30]],[K.shut[1]+80,()=>other],[K.shut[1]+350,flip(TURNING)],[K.shut[1]+600,flip(DRAWN)],[K.tucked,flip(POCKET)],[K.tucked+230,flip(ABOVE)],[K.end,flip(RISE)]]);
   // Coming out of one pocket and going into the other, the box turns with the hand that holds it.
   const loose=t<K.shown?frame(1,L).multiply(frame(1,palm).invert()).multiply(box):t>K.shut[1]+80?frame(-1,R).multiply(frame(-1,other).invert()).multiply(box):box;
   f.box={at:loose,open:open*1.88,slots:nest(loose)};
   return {in:1,look:read(gaze(K).groom,t),L,R,k:{L:ease(K.start,K.start+420,t)*(1-ease(K.shut[1]+60,K.shut[1]+760,t)),R:ease(K.pocket+150,K.shown-200,t)*(1-ease(K.tucked+200,K.end+80,t))}};}
  // She holds out her right hand; then her left takes his ring from the box he offers and slides it on, while her right supports his hand.
  if(finger&&slot&&t>=K.pass[1])f.carry=travel(Math.min(t,K.his.on),K.his,slot,(k,m)=>finger('L',k,m));
  const held=()=>{const c=at(f.carry,0,0,0),k=ease(K.his.pick,K.his.tip,t);return pinch(1,size,[c[0],c[1]+7*(1-k),c[2]],{f:[mix(-.3,-.1,k),mix(-.8,-.2,k),mix(.52,.97,k)],p:[mix(.05,-.12,k),mix(-.5,-.97,k),mix(-.86,-.2,k)],e:[.9,-.5,-.4],b:1.14,t:.45,s:[0,-.12,-.2,-.26]});};
  const WAIT={w:[196,1052,215],e:[.9,-.2,-.8],p:[-.3,-.95,0],f:[-.35,-.4,.85],b:.2},NEAR={w:[92,1255,330],e:[.9,-.45,-.4],p:[.1,-.62,-.78],f:[-.35,-.7,.6],b:.8,t:.4};
  const L=along(t,[[K.ready[0],WAIT],[K.pass[1]-200,WAIT],[K.his.pick-520,NEAR,[0,30,20]],[K.his.pick,held],[K.his.on,held],[K.his.away,()=>{const q=held();return {...q,w:add(q.w,[30,34,-60]),b:.6,t:.25};}],[K.shut[1]+200,WAIT]]);
  const under=()=>{const c=at(finger('L',.1,new THREE.Matrix4()),0,0,0);return {w:[c[0]-14,c[1]-54,c[2]-78],e:[-.8,-.8,-.4],p:[0,1,.06],f:[.1,.1,1],b:.16,t:.1};};
  const R=along(t,[[K.ready[0],flip(WAIT)],[K.ready[1],OFFER.bride,[0,20,0]],[K.hers.away,OFFER.bride],[K.hers.away+900,flip(WAIT)],[K.his.tip-900,flip(WAIT)],[K.his.tip-150,under],[K.his.away,under],[K.shut[1]+200,flip(WAIT)]]);
  /* her left hand rests until he offers the box */const out=1-ease(K.shut[1],K.end,t),k=ease(K.ready[0]-500,K.ready[0]+100,t)*out;return {in:k,look:read(gaze(K).bride,t),L,R,k:{L:ease(K.pass[1]-420,K.pass[1]+60,t)*out,R:k}};}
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
const file=name=>new URL(`./${name}?v=procession-17`,import.meta.url);
async function picture(name){const response=await fetch(file(name));if(!response.ok)throw Error('Figure unavailable');return createImageBitmap(await response.blob());}
// Starts the downloads at once; the figures themselves are put together when the film asks for them.
export function loadCouple(THREE,{phone=false,pause=()=>{}}={}){
 const shapes=fetch(file('wedding-couple.json')).then(response=>{if(!response.ok)throw Error('Figures unavailable');return response.json();}),faces={groom:picture('wedding-groom-face.webp'),bride:picture('wedding-bride-face.webp')};let strands=null;
 for(const p of [shapes,...Object.values(faces)])p.catch(()=>{});
 const texture=(image,colour=true)=>{const size=phone?Math.min(1024,image.width):image.width,canvas=image.getContext?image:Object.assign(document.createElement('canvas'),{width:size,height:size});if(canvas!==image)canvas.getContext('2d').drawImage(image,0,0,size,size);const t=new THREE.CanvasTexture(canvas);if(colour)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=phone?4:8;return t;};
 return {async person(kind){const [all,face]=await Promise.all([shapes,faces[kind]]),p=all[kind];await pause();strands??=texture(paintHair(document.createElement('canvas'),1024),false);
   const {parts}=p,data={kind,scale:p.scale,hand:p.hand,joints:p.joints,parent:p.parent,hue:p.hue,skin:unpack(parts.skin),eyes:unpack(parts.eyes)};await pause();data.cloth=unpack(parts.cloth);data.gems=parts.gems&&unpack(parts.gems);await pause();data.hair=dress(p,phone&&kind==='bride'?2:1);await pause();
   data.face=texture(face);data.iris=texture(paintEye(kind,phone?256:512,document.createElement('canvas')));data.strands=strands;return createPerson(THREE,data);}};}
