// The guests' cars and the 29-seat coaches behind the wedding car, drawn with its tools (wedding-car.js).
// Metres: the road is y = 0, a vehicle faces +z, its own left is +x. Along it, `s` counts metres back from the front bumper.
import {clamp,mix,ease,add,cross,norm,hue,line,C,PAINT,CHROME,GLOSS,MATTE,RUBBER,createShape,createPlate,sheet,put,mirror,net,shapeOf,soften,dense,moulding,block,rod,shellMaterial} from './wedding-car.js?v=procession-17';
import {createCoach} from './wedding-coach.js?v=procession-17';
export const LIT=[.9,0,.85],LENS=[.9,.25,.12],GLASS=[.94,0,0],DARK=hue('#0b0e11'),SKY=hue('#5b6e77');
// Dark panes with a little of the sky in them, more the further they lean back.
export const tint=(p,n)=>{const k=ease(.12,.95,n[1])*.5+ease(.95,1.65,p[1])*.16;return DARK.map((v,i)=>mix(v,SKY[i],k));};

// --- What a vehicle is drawn on ---------------------------------------------------------------------
// `half` is the left half and is mirrored at the end; `whole` holds what is drawn once: emblems, spoilers, bars across.
// Surfaces are cut into regions, from the inside out: a lens first, then the housing round it, the paint last.
export function workshop(spec,detail,rows){
 const {L}=spec,shape=createShape(spec),{long,wall,lid,edge,rim,onSide,onNose,onTail,where}=shape,half=sheet(),whole=sheet(),Z=s=>L/2-s,S=z=>L/2-z;
 // a place on the body and the way out from it: side [s, y], nose and tail [x, y], top [x, s]
 const on={side:(s,y)=>wall(...onSide(Z(s),y)),nose:(x,y)=>wall(...onNose(x,y)),tail:(x,y)=>wall(...onTail(x,y)),top:(x,s)=>lid(x,Z(s))};
 // a drawing that starts and ends on the middle line continues on the other side
 const full=p=>p.some(([x])=>x===0)?[...p,...p.slice().reverse().filter(([x])=>x>0).map(([x,...v])=>[-x,...v])]:p;
 const nose=(p,reach=.7)=>{const f=shapeOf(full(p)),z0=Z(reach);return ([x,y,z])=>z<z0-.25?1:Math.max(f(x,y),z0-z);};
 const tail=(p,reach=.7)=>{const f=shapeOf(full(p)),z0=Z(L-reach);return ([x,y,z])=>z>z0+.25?1:Math.max(f(x,y),z-z0);};
 const flank=p=>{const f=shapeOf(p);return ([x,y,z])=>x<.35?1:f(S(z),y);};
 const columns=[];for(let q=0;q<long-.03;){columns.push(q);const a=Math.min(q,long-q);q+=(a<1.3?(spec.fine||.085):(spec.coarse||.14))/detail;}columns.push(long);
 const surface=(walls,list)=>{const o=net(...walls);let rest=o.T;const cut=f=>{const [a,b]=o.split(rest,f);rest=b;return a;};return {o,cut,get rest(){return rest;},
  paint(f,colour,finish,{lift=0,into=half}={}){const a=f?cut(f):rest;if(!f)rest=[];o.lay(into,a,colour,finish,lift);return a;}};};
 const side=surface([wall,columns,rows]);
 // the top runs from the edge (t = 0) to the middle line (t = 1); at both ends it closes on itself
 const ends=[spec.close||.55,spec.close||.55],zE=Z(ends[0]),qE=where(2,zE,.3,long*.5),zT=Z(L-ends[1]),qT=where(2,zT,long*.5,long-.3),n=rim.length-1,edgeAt=q=>rim[0].map((_,i)=>{const k=q/long*n,a=clamp(Math.floor(k),0,n-1);return mix(rim[a][i],rim[a+1][i],k-a);}),z0=rim[0][2],z1=rim.at(-1)[2];
 const over=(q,t)=>{const e=edgeAt(q),front=q<qE,back=q>qT,zc=front?mix(z0,edgeAt(qE)[2],q/qE):back?mix(edgeAt(qT)[2],z1,(q-qT)/(long-qT)):e[2],x=e[0]*(1-t),z=mix(e[2],zc,t);
  if(!front&&!back){if(t)return lid(x,z);const w=wall(q,2);return {p:w.p,n:norm(add(w.n,lid(x,z).n))};}
  // at the nose and the tail the edge rolls over into the top
  const w=wall(q,2),inside=front?Math.min(z,z0-.07):Math.max(z,z1+.07),flat=lid(Math.min(x,edge(inside)[0]*.85),inside).n,k=mix(.35,1,ease(0,.2,t));return {p:t?lid(x,z).p:w.p,n:norm(w.n.map((v,i)=>mix(v,flat[i],k)))};};
 const top=surface([over,columns,spec.across||(detail>.8?[0,.03,.08,.16,.28,.44,.62,.81,1]:[0,.05,.15,.32,.55,.78,1])]);
 const across=(x,z)=>Math.abs(x)/Math.max(edge(z)[0],.02);
 // a raised line over the body, through points of `on`
 const trace=(place,points,width,high,colour,finish,{into=half,step=.07,...o}={})=>moulding(into,dense(points,step/detail,o.closed).map(([a,b])=>on[place](a,b)),width,high,colour,finish,{across:2,...o});
 const seam=(place,points,o)=>trace(place,points,.008,.0012,C.black,RUBBER,o);
 return {L,detail,shape,half,whole,on,Z,S,edge,wall,lid,nose,tail,flank,side,top,across,trace,seam,
  // both halves in one sheet
  finish(){const all=whole;mirror({...half,index:[...half.index]},all);const b=all.position.length/3;for(const key of ['position','normal','colour','finish'])for(const v of half[key])all[key].push(v);for(const i of half.index)all.index.push(i+b);return all;}};}
// Round holes for the wheels with a dark lining, and closed housings behind them. `bays` are places along the vehicle.
export function wheelBays(k,bays,wheel,arch,depth=.26){const {side,half,S,on}=k;for(const s0 of bays){const hole=side.cut(([x,y,z])=>x<.4?1:Math.hypot(S(z)-s0,y-wheel)-arch),V=side.o.V;
  const ring=side.o.border(hole).filter(([a,b])=>[a,b].every(i=>Math.abs(Math.hypot(S(V[i].p[2])-s0,V[i].p[1]-wheel)-arch)<.02));side.o.hem(half,ring,()=>[-1,0,0],[[0,C.black,RUBBER],[depth,C.black,RUBBER]]);
  const x=on.side(s0,wheel+arch+.03).p[0]-depth+.01,m=18,b=put(half,[x,wheel,k.Z(s0)],[1,0,0],C.black,RUBBER);for(let i=0;i<=m;i++){const a=i/m*Math.PI*2;put(half,[x,Math.max(.2,wheel+Math.cos(a)*(arch+.01)),k.Z(s0)+Math.sin(a)*(arch+.01)],[1,0,0],C.black,RUBBER);if(i)half.index.push(b,b+i,b+i+1);}}}

// --- A guest's car ----------------------------------------------------------------------------------
// From a handful of measures to the outlines the body is built from.
function outline(car){const {L,W,H,wheels:[fs,rs],r,nose,cowl:[cs,cy],top,peak,end:[es,ey],tail:[ts,ty],belt:[b0,b1],foot=.27,crown=1,lean=1,plan}=car,h=W/2;
 const middle=line([[.06,nose],[.18,nose+.04],[.45,mix(nose,cy,.45)],[cs*.72,mix(nose,cy,.8)],[cs-.05,cy-.01],[cs+.1,cy+.055],[mix(cs,top,.5),mix(cy,H,.58)],[mix(cs,top,.8),mix(cy,H,.85)],[top+.12,H-.038],[mix(top,peak,.62),H-.009],[peak,H],[mix(peak,es,.4),mix(H,ey,.16)],[mix(peak,es,.75),mix(H,ey,.55)],[es,ey],[es+.06,ey-.04],[mix(es,ts,.5),mix(ey,ty,.5)],[ts,ty],[L-.05,ty-.03]].map(([s,y])=>[s-L/2,y]));
 const rise=line([[0,.03],[.35,.05],[cs,.062],[mix(cs,top,.45),.085],[top+.05,.07],[peak,.058],[es-.35,.062],[es+.08,.075],[ts,.05],[L,.035]]);
 const inset=line([[0,.06],[.35,.075],[cs-.1,.1],[cs+.12,.125],[mix(cs,top,.55),.19],[top+.1,.235],[peak,.25],[es-.3,.243],[es,.215],[mix(es,ts,.5),.155],[ts,.095],[L,.06]]);
 const waist=line([[0,nose-.09],[.3,nose-.045],[cs*.8,b0-.075],[cs+.45,b0-.035],[L*.6,mix(b0,b1,.5)-.03],[L-.6,b1-.025],[L,b1-.05]]),tuck=line([[0,.016],[.4,.03],[cs,.045],[L-.9,.052],[L-.25,.035],[L,.022]]);
 const low=line([[0,foot+.02],[.45,foot-.02],[fs,foot-.04],[L-1,foot-.04],[L-.3,foot+.02],[L,foot+.07]]);
 const seen=plan||[[0,0],[.3,.006],[.52,.022],[.69,.058],[.8,.118],[.88,.205],[.93,.32],[.958,.48],[.978,.75],[.99,1.1],[.998,1.5],[1,2],[1,L*.5],[1,L-1.9],[.998,L-1.4],[.99,L-1],[.975,L-.65],[.95,L-.4],[.915,L-.24],[.85,L-.125],[.72,L-.055],[.5,L-.016],[.25,L-.004],[0,L]];
 const mid=s=>middle(s-L/2)[0];
 return {L,front:L/2-fs,rear:L/2-rs,wheel:r,arch:r+.055,hollow:.56,ridge:car.ridge??.012,middle,stations:seen.map(([x,s])=>{const e=mid(clamp(s,.06,L-.05))-rise(s)[0]*crown;return [x*h,L/2-s,low(s)[0],Math.min(waist(s)[0],e-.03),tuck(s)[0],e,inset(s)[0]*lean];})};}
const ROWS=[[0,.09,.2,.32,.45,.58,.71,.84,.94,1,1.1,1.26,1.46,1.66,1.82,1.93,2],[0,.14,.32,.52,.74,.92,1,1.2,1.5,1.8,2]];
async function drawCar(car,detail,pause){const k=workshop(outline(car),detail,ROWS[detail>.8?0:1]),{L,half,whole,on,Z,S,side,top,edge,across,trace,seam}=k,{wheels:[fs,rs],r,cowl:[cs],top:ws,end:[es],tail:[ts],belt}=car,colour=hue(car.colour),roof=car.roof?hue(car.roof):colour,arch=r+.055,h=car.W/2;
 Object.assign(k,{car,colour,roof,arch,h});const beltAt=s=>line([[cs,belt[0]],[L*.6,mix(...belt,.5)],[L-.4,belt[1]]])(s)[0],roofLine=s=>edge(Z(s))[1];k.beltAt=beltAt;k.roofLine=roofLine;
 wheelBays(k,[fs,rs],r,arch);await pause();
 car.face?.(k);await pause();car.back?.(k);await pause();
 // plastic round the wheels and along the sills
 {const {colour:plastic='#1d1f22',sill=.36,lip=.05,finish=MATTE}=car.clad||{},near=([x,y,z])=>{const s=S(z);return Math.min(y-(typeof sill==='function'?sill(s):sill),x<.4?1:Math.min(Math.hypot(s-fs,y-r),Math.hypot(s-rs,y-r))-arch-lip);};side.paint(near,hue(plastic),finish,{lift:0});}
 // the glass house: a black frame, panes in it, the pillars left dark
 for(const pane of car.panes?.(k)||[])side.paint(k.flank(pane),tint,GLASS);
 for(const frame of car.frames?.(k)||[])side.paint(k.flank(frame),C.black,GLOSS);
 await pause();if(car.roof)side.paint(([x,y,z])=>{const s=S(z);return x<.35?1:Math.max(roofLine(s)-(car.roofBand||.06)-y,ws-.1-s,s-es-.12);},roof,PAINT);
 car.flanks?.(k);side.paint(null,p=>colour.map(v=>v*mix(.86,1,ease(.25,.6,p[1]))),PAINT);
 await pause();
 // windscreen and rear window lie in the top
 const cowl=x=>Z(cs)-.17*(x/.85)**2,brow=x=>Z(ws)-.07*(x/.7)**2,lip=x=>Z(es+.08)+.05*(x/.7)**2,sill=x=>Z(ts-.06)+.05*(x/.7)**2,rearSide=car.rearSide||.84;
 top.paint(([x,,z])=>Math.max(z-cowl(x)+.03,brow(x)-z+.025,(across(x,z)-.9)*.75),tint,GLASS);top.paint(([x,,z])=>Math.max(z-cowl(x)-.03,brow(x)-z,(across(x,z)-(car.post||.945))*.75),C.black,GLOSS);
 top.paint(([x,,z])=>Math.max(z-lip(x)+.03,sill(x)-z+.03,(across(x,z)-rearSide+.045)*.75),tint,GLASS);top.paint(([x,,z])=>Math.max(z-lip(x),sill(x)-z,(across(x,z)-rearSide)*.75),C.black,GLOSS);
 car.lids?.(k);if(car.roof)top.paint(([x,,z])=>Math.max(z-brow(x),lip(x)-z-.0),roof,PAINT);top.paint(null,colour,PAINT);
 await pause();
 // the line of the bonnet, the doors, their handles, the mirrors
 const doors=car.doors||[cs+.32,mix(fs,rs,.52),rs-.12],floor=.33;seam('side',[[doors[0],floor+.03],[doors[0]-.02,beltAt(doors[0])-.03]]);seam('side',[[doors[1]-.02,floor],[doors[1],beltAt(doors[1])]]);seam('side',[[rs-arch-.09,floor+.02],[rs-arch-.04,r+.2],[doors[2]+.14,r+arch+.02],[doors[2]+.2,beltAt(doors[2])]]);
 seam('top',Array.from({length:7},(_,i)=>[h*.83-.03*(i/6)**2,mix(.32,cs-.02,i/6)]));
 for(const s of [doors[1]-.24,doors[2]-.12]){const {p,n}=on.side(s,beltAt(s)-.11);block(half,add(p,n,.004),[.014,.026,.17],.006,car.handles?hue(car.handles):colour,PAINT);}
 {const s=cs+.4,y=beltAt(s)+.1,{p}=on.side(s,beltAt(s)-.01);rod(half,[add(p,[-.02,.02,0]),[p[0]+.07,y-.03,p[2]+.01]],.018,C.black,GLOSS,5);block(half,[p[0]+.15,y+.02,p[2]+.02],[.21,.135,.1],.045,roof,PAINT,{shape:q=>[q[0],q[1],q[2]*(q[2]>0?1.25-1.2*Math.abs(q[1])/.135:1)]});block(half,[p[0]+.15,y+.02,p[2]-.035],[.17,.1,.012],.005,SKY,GLASS);}
 await pause();
 // spoiler over the rear window, aerial, floor
 {trace('top',[[h*.64,es-.03],[h*.52,es+.005],[h*.3,es+.026],[0,es+.03]],t=>.2*(1-.45*(1-t)**3),t=>.026*(1-.7*(1-t)**4),roof,PAINT,{step:.06});const a=on.top(0,es-.42).p;block(whole,[a[0],a[1]+.025,a[2]],[.03,.06,.13],.012,roof,PAINT,{shape:q=>[q[0],q[1],q[2]-(q[1]+.03)*.6]});}
 block(whole,[0,.27,0],[car.W-.3,.06,L-.7],.02,C.black,RUBBER,{n:2});
 await pause();car.extras?.(k);await pause();return k;}

// --- Wheels -----------------------------------------------------------------------------------------
// Tyre, rim and five double spokes; one shape for all the cars, sized by their own radius (drawn for .37 m).
function drawWheel(detail){const o=sheet(),n=detail>.8?26:18,lathe=(profile,colour,finish)=>{const b=o.position.length/3,m=profile.length;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;profile.forEach(([x,r],j)=>{const p=profile[Math.max(0,j-1)],q=profile[Math.min(m-1,j+1)],dx=q[0]-p[0],dr=q[1]-p[1],l=Math.hypot(dx,dr)||1;put(o,[x,Math.cos(a)*r,Math.sin(a)*r],[-dr/l,Math.cos(a)*dx/l,Math.sin(a)*dx/l],colour,finish);});}for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=b+i*m+j;o.index.push(a,a+m,a+1,a+1,a+m,a+m+1);}};
 lathe([[-.1,.27],[-.12,.33],[-.09,.366],[0,.37],[.09,.366],[.12,.33],[.108,.268]],C.rubber,RUBBER);lathe([[.108,.268],[.112,.258],[.1,.247]],C.chrome,CHROME);lathe([[.1,.247],[-.06,.24]],C.black,RUBBER);
 {const b=put(o,[.03,0,0],[1,0,0],C.black,RUBBER);for(let i=0;i<=16;i++){const a=i/16*Math.PI*2;put(o,[.03,Math.cos(a)*.245,Math.sin(a)*.245],[1,0,0],C.black,RUBBER);if(i)o.index.push(b,b+i,b+i+1);}}
 for(let i=0;i<5;i++)for(const w of [-1,1]){const a=i/5*Math.PI*2,at=t=>{const r=mix(.035,.25,t),g=a+w*(.1+.06*t)*(1-.25*t);return {p:[.075+.026*t*t,Math.cos(g)*r,Math.sin(g)*r],n:[1,0,0]};};moulding(o,[0,.33,.66,1].map(at),t=>mix(.05,.034,t),.012,C.chrome,[.9,.75,0],{across:2});}
 lathe([[.085,.05],[.098,.042],[.1,.001]],C.dark,GLOSS);return o;}

// --- Put together -----------------------------------------------------------------------------------
let shared=null;
export function assemble(THREE,all){const g=new THREE.BufferGeometry(),set=(name,a)=>g.setAttribute(name,new THREE.Float32BufferAttribute(a,3));set('position',all.position);set('normal',all.normal);set('color',all.colour);set('finish',all.finish);g.setIndex(all.index);return g;}
export function common(THREE,phone){return shared??={shell:shellMaterial(THREE),wheel:assemble(THREE,drawWheel(phone?.7:1))};}
export async function createGuestCar(THREE,model,{phone=false,pause=()=>{}}={}){const k=await drawCar(model,phone?.72:1,pause),{shell,wheel}=common(THREE,phone),car=new THREE.Group(),{L,W,wheels:[fs,rs],r}=model;car.name=model.name;
 car.add(new THREE.Mesh(assemble(THREE,k.finish()),shell));
 const wheels=[];for(const s of [fs,rs])for(const x of [1,-1]){const w=new THREE.Group(),m=new THREE.Mesh(wheel,shell);w.position.set(x*(W/2-.125*r/.37-.012),r,L/2-s);w.scale.setScalar(r/.37);w.rotation.y=x<0?Math.PI:0;w.add(m);car.add(w);wheels.push(w);}
 for(const [place,y,width=.5] of [['nose',model.plate[0]],['tail',model.plate[1]]]){const {p,n}=k.on[place](0,y),plate=createPlate(THREE,width);plate.position.set(0,p[1],p[2]+n[2]*.02);plate.rotation.order='YXZ';plate.rotation.set(-Math.asin(clamp(n[1],-.4,.4)),place==='tail'?Math.PI:0,0);car.add(plate);}
 car.userData={wheels,length:L};return car;}


// === The five models of the guests' cars ===
const KIT={clamp,mix,ease,add,cross,norm,hue,line,C,PAINT,CHROME,GLOSS,MATTE,RUBBER,createShape,createPlate,sheet,put,mirror,net,shapeOf,soften,dense,moulding,block,rod,shellMaterial,LIT,LENS,GLASS,DARK,SKY,tint,workshop,wheelBays,assemble,common},MODELS={};
// VF6: the small crossover. A short round nose with a thin light line that dips into a V, the lamps low in the bumper,
// broad grey trim round the wheels and along the sills, narrow shoulders under a falling roof, a dark fin in the rear post.
// The body, all the way round from the middle of the nose, measured from photos of the car:
// [out, back, foot, widest line: height, inset; edge of bonnet or roof: height, inset].
const BODY=[[0,0,.285,.765,.045,.822,.085],[.23,.008,.285,.767,.045,.824,.085],[.42,.042,.283,.772,.047,.83,.088],[.575,.092,.28,.78,.05,.842,.093],[.7,.158,.275,.795,.056,.862,.1],[.8,.255,.268,.82,.068,.892,.112],[.862,.38,.258,.85,.082,.922,.125],[.893,.53,.248,.885,.088,.952,.135],[.906,.74,.24,.94,.094,.995,.145],[.91,.95,.236,1,.104,1.038,.155],[.91,1.13,.235,1.045,.114,1.09,.17],[.91,1.3,.235,1.07,.12,1.172,.198],[.91,1.5,.235,1.08,.122,1.265,.232],[.91,1.7,.235,1.083,.122,1.36,.267],[.91,1.87,.235,1.085,.122,1.43,.294],[.91,2.05,.235,1.087,.122,1.475,.312],[.91,2.3,.235,1.092,.122,1.502,.323],[.91,2.6,.235,1.108,.124,1.5,.33],[.91,2.9,.236,1.135,.136,1.477,.334],[.909,3.15,.238,1.165,.162,1.44,.335],[.907,3.35,.242,1.193,.19,1.398,.328],[.904,3.52,.25,1.205,.198,1.352,.306],[.899,3.66,.26,1.198,.19,1.296,.272],[.889,3.78,.275,1.158,.162,1.225,.224],[.872,3.885,.285,1.12,.13,1.162,.17],[.842,3.975,.295,1.098,.096,1.128,.124],[.795,4.048,.3,1.087,.06,1.117,.085],[.72,4.1,.3,1.082,.034,1.112,.058],[.6,4.135,.3,1.08,.018,1.111,.042],[.45,4.156,.3,1.08,.011,1.11,.035],[.25,4.171,.3,1.08,.008,1.11,.031],[0,4.178,.3,1.08,.008,1.11,.03]];
MODELS.vf6=()=>{
 const L=4.24,PLASTIC='#565b60',GREY=hue(PLASTIC),RED=hue('#c3141f'),GLOW=[.9,0,.4],R=.355,FRONT=.8,REAR=3.53,curve=p=>{const f=line(p);return v=>f(v)[0];};
 // a small flat piece between two lines of a drawing, laid just over the surface that `at` gives
 const strip=(out,at,a,b,colour,finish,lift=.003)=>{const P=[],from=out.position.length/3;a.forEach((p,i)=>{for(const q of [p,b[i]]){const {p:o,n}=at(...q),v=add(o,n,lift);P.push([v,n]);put(out,v,n,colour,finish);}});
  const turn=(i,j,k)=>{const [x,n]=P[i],w=cross(add(P[j][0],x,-1),add(P[k][0],x,-1));if(w[0]*n[0]+w[1]*n[1]+w[2]*n[2]<0)[j,k]=[k,j];out.index.push(from+i,from+j,from+k);};for(let i=2;i<P.length;i+=2){turn(i-2,i-1,i);turn(i,i-1,i+1);}};
 const disc=(out,at,x,y,r,colour,finish,lift,h=r)=>{const g=[0,1,2,3,4,5,6].map(i=>i/6*Math.PI);strip(out,at,g.map(w=>[x-r*Math.cos(w),y+h*Math.sin(w)]),g.map(w=>[x-r*Math.cos(w),y-h*Math.sin(w)]),colour,finish,lift);};
 const foot=curve(BODY.map(([,s,y])=>[s,y])),bar=(x0,x1,y,n=4)=>Array.from({length:n+1},(_,i)=>{const x=mix(x0,x1,i/n);return [x,typeof y==='function'?y(x):y];});
 // the chrome over and under the side windows [back, height], and the blades it ends in [upper line, lower line]
 const ARCH=[[1.36,1.13],[1.52,1.212],[1.7,1.303],[1.85,1.379],[1.98,1.425],[2.14,1.453],[2.4,1.468],[2.78,1.453],[3.08,1.421],[3.26,1.388],[3.41,1.343],[3.54,1.299],[3.63,1.258]],SILL=[[1.36,1.096],[2,1.094],[2.38,1.114],[2.7,1.134],[2.9,1.142],[3.1,1.156],[3.19,1.17],[3.25,1.2],[3.34,1.222]],
  UPPER=[[[2.78,1.458],[3.08,1.427],[3.26,1.394],[3.41,1.349],[3.54,1.304],[3.64,1.26]],[[2.78,1.446],[3.08,1.412],[3.26,1.37],[3.39,1.319],[3.46,1.29],[3.52,1.262]]],LOWER=[[[2.7,1.142],[2.9,1.15],[3.1,1.164],[3.19,1.182],[3.25,1.21],[3.31,1.229],[3.38,1.232]],[[2.7,1.127],[2.9,1.133],[3.1,1.142],[3.2,1.151],[3.27,1.176],[3.325,1.207],[3.365,1.22]]],
  archAt=curve(ARCH),sillAt=curve([[.4,.4],[1.2,.4],[2.3,.505],[2.65,.515],[2.85,.505],[3.04,.445],[3.6,.44]]),under=(s,d)=>[s,archAt(s)-d];
 return {name:'VF6',L,W:1.82,H:1.56,wheels:[FRONT,REAR],r:R,nose:.845,cowl:[1.08,1.085],top:1.91,peak:2.4,end:[3.78,1.425],tail:[4.13,1.14],belt:[1.055,1.08],colour:'#164a41',plate:[.525,.82],doors:[1.24,2.36,3.22],
 // the builder works out the sections itself unless the outline brings its own
 plan:Object.assign([[0,0],[0,L]],{map:()=>BODY.map(([x,s,...v])=>[x,L/2-s,...v])}),
 clad:{colour:PLASTIC,sill:sillAt,lip:.12,finish:MATTE},rearSide:-1,
 panes:()=>[soften([[1.56,1.12],[1.66,1.235],under(1.85,.033),under(2.05,.029),under(2.38,.026),[2.31,1.133]],.02,true,2),soften([[2.46,1.14],under(2.49,.026),under(2.78,.027),[3.06,1.388],[3.16,1.205],[3.08,1.182]],.02,true,2)],
 frames:()=>[[...ARCH,...SILL.slice().reverse()]],
 face:k=>{const {side,nose,trace,colour,half,on,detail}=k,dark=colour.map(v=>v*.42);
  // the lamp: a black unit in a dark hollow; in it a round eye and two bars of light
  side.paint(nose(soften([[.95,.738],[.655,.738],[.588,.652],[.546,.55],[.95,.533]],.02,true,2),.272),C.black,GLOSS);
  side.paint(nose(soften([[.95,.748],[.69,.748],[.597,.728],[.55,.693],[.487,.63],[.447,.593],[.441,.566],[.47,.533],[.63,.413],[.95,.403]],.02,true,2),.274),dark,GLOSS);
  if(detail>.8)side.paint(nose(soften([[.95,.762],[.69,.762],[.592,.742],[.542,.705],[.478,.641],[.436,.602],[.426,.565],[.462,.523],[.625,.401],[.95,.391]],.03,true,2),.287),C.black,GLOSS);
  strip(half,on.nose,bar(.672,.77,.724),bar(.622,.77,.652),hue('#8b949a'),LENS);disc(half,on.nose,.728,.688,.033,C.black,GLOSS,.004);disc(half,on.nose,.728,.688,.025,C.lamp,LIT,.006);
  strip(half,on.nose,bar(.612,.772,.634,5),bar(.602,.772,.615,5),C.lamp,LIT);strip(half,on.nose,bar(.592,.772,.599,5),bar(.583,.772,.58,5),C.lamp,LIT);
  // the mouth, the grey bumper, the black bed of the light line
  side.paint(nose([[0,.455],[.38,.455],[.415,.44],[.458,.39],[.459,.37],[.432,.31],[.41,.298],[0,.293]]),C.black,MATTE);
  side.paint(nose([[0,.52],[.45,.522],[.62,.395],[.8,.385],[.95,.385],[.95,.1],[0,.1]],.8),GREY,MATTE);
  side.paint(nose([[0,.668],[.082,.67],[.185,.772],[.42,.8],[.6,.83],[.76,.866],[.8,.888],[.8,.9],[.76,.903],[.6,.866],[.42,.833],[.175,.808],[0,.808]],.6),C.black,GLOSS);
  trace('nose',[[0,.689],[.071,.689],[.175,.789],[.42,.818],[.6,.847],[.765,.885]],.019,.01,C.chrome,[1,.7,.3],{step:detail>.8?.05:.08,lift:.002});
  trace('nose',[[0,.706],[.044,.772]],.015,.007,C.chrome,CHROME,{step:.04,lift:.002});},
 back:k=>{const {side,tail,trace,seam,colour,shape,detail,half,on}=k,{wall,vOf,long,onTail,onSide}=shape,dark=colour.map(v=>v*.3);
  // the light line in its black bed
  side.paint(tail([[0,.925],[.07,.928],[.168,1.05],[.62,1.046],[.81,1.032],[.81,1.082],[.62,1.097],[.17,1.1],[0,1.1]],.42),C.black,GLOSS);
  const n=detail>.8?15:9,a=onTail(.157,1.077)[0],b=onSide(k.Z(3.9),1.056)[0];
  moulding(half,[...[[0,.945],[.03,.945],[.06,.945],[.108,1.01]].map(p=>on.tail(...p)),...Array.from({length:n+1},(_,i)=>{const q=mix(a,b,i/n);return wall(q,vOf(q,mix(1.077,1.058,i/n)));})],.016,.008,RED,LIT,{across:2,lift:.002});
  trace('tail',[[0,.974],[.045,1.042]],.015,.007,C.chrome,CHROME,{step:.04,lift:.002});
  // lamps: red over white over red, in a dark rim
  const m=detail>.8?9:7,upper=curve([[.576,.899],[.65,.899],[.7,.89],[.752,.857],[.808,.784]]),lower=curve([[.576,.765],[.74,.768],[.808,.78]]);
  strip(half,on.tail,bar(.576,.806,upper,m),bar(.576,.806,lower,m),C.black,GLOSS,.003);strip(half,on.tail,bar(.586,.796,x=>upper(x)-.009,m),bar(.586,.796,x=>Math.min(lower(x)+.009,upper(x)-.0095),m),RED,GLOW,.005);
  strip(half,on.tail,[[.586,.846],[.643,.849],[.7,.858],[.74,.849],[.768,.826],[.799,.785]],[[.586,.82],[.643,.823],[.697,.828],[.73,.822],[.757,.806],[.797,.783]],hue('#f6f1ea'),LENS,.007);
  // pieces that stand out from the body: `draw` gives a place of the drawing for (a, b), `out` how thick it is there
  const piece=(columns,rows,draw,out,colour,finish)=>{const on_=(x,y)=>{const q=x<=0?long:onTail(x,y)[0],{p,n}=wall(q,vOf(q,y)),e=.005,along=norm(cross([0,1,0],n)),h=out(x,y),dx=(out(x+e,y)-out(Math.abs(x-e),y))/(2*e)*(x<e?0:1),dy=(out(x,y+e)-out(x,y-e))/(2*e);return {p:add(p,n,h),n:norm(add(add(n,along,-dx*along[0]),cross(n,along),-dy))};};
    const o=net((a,b)=>on_(...draw(a,b)),columns,rows);o.lay(half,o.T,colour,finish);return on_;};
  // the panel under the light line hangs over the number plate and the lamps; its inner edge follows the V
  const brow=curve([[0,.896],[.58,.896],[.68,.895],[.74,.872],[.79,.83],[.84,.77]]),lid=curve([[0,1.052],[.6,1.05],[.8,1.036],[.84,1.03]]),lip=curve([[0,-.1],[.06,.75],[.3,1],[.74,.95],[1,-.15]]),vee=y=>y<.932?0:mix(.062,.168,(y-.932)/.12);
  const near=(x,y)=>y<.932?Math.hypot(Math.max(0,x-.062),.932-y):Math.max(0,(x-vee(y))*.75);
  const shells=half.position.length/3,panel=piece(detail>.8?[1,.93,.84,.72,.58,.44,.3,.19,.11,.055,.025,0]:[1,.93,.84,.6,.33,.12,.03,0],detail>.8?[0,.06,.14,.229,.2309,.4,.62,.8,.9,1]:[0,.1,.229,.2309,.5,.8,1],(a,t)=>{const x=mix(vee(mix(.896,1.052,t)),.832,a);return [x,mix(brow(x),lid(x),t)];},(x,y)=>.021*lip(clamp((y-brow(x))/(lid(x)-brow(x))))*ease(.832,.74,x)*ease(0,.022,near(x,y))-.003*ease(.8,.832,x),colour,PAINT);
  // the edges of the tailgate
  seam('tail',[[.586,.758],[.566,.699],[.555,.655]]);moulding(half,dense([[.602,1.035],[.593,.965],[.588,.905]],.045/detail).map(p=>panel(...p)),.008,.0012,C.black,RUBBER,{across:2});
  // the bumper stands out too
  const edge=curve([[0,.66],[.56,.655],[.66,.638],[.76,.588],[.9,.566]]),out=curve([[0,.052],[.6,.046],[.8,.02],[.87,.004]]),form=curve([[0,.1],[.06,.7],[.2,.9],[.7,1],[.85,.78],[1,-.08]]),corner=curve([[3.885,.872],[3.975,.842],[4.048,.795]]),start=y=>corner(REAR+Math.sqrt(.445**2-(y-R)**2));
  const bumper=piece(detail>.8?[1,.985,.963,.93,.88,.81,.72,.61,.5,.37,.23,.11,0]:[1,.97,.91,.81,.67,.49,.26,0],detail>.8?[0,.06,.18,.45,.7,.79,.87,.94,1]:[0,.1,.5,.7,.85,1],(a,t)=>{const x=a*start(mix(.285,.568,t));return [x,mix(.285,edge(x),t)];},(x,y)=>out(x)*form(clamp((y-.285)/(edge(x)-.285)))*ease(0,.075,start(y)-x)+.001,GREY,MATTE);
  k.covered=(x,y)=>y<.5?y>.3&&x<start(y)-.05:x<.82&&(y<edge(x)-.02||y>brow(x)+.015&&y<lid(x)-.02&&x>vee(y)+.03);
  const slot=curve([[0,.445],[.56,.445],[.65,.415],[.72,.342]]),half_=x=>mix(slot(x),.337,.5);strip(half,bumper,bar(0,.72,slot,m),bar(0,.72,half_,m),C.black,GLOSS,.004);strip(half,bumper,bar(0,.72,half_,m),bar(0,.72,.337,m),C.black,GLOSS,.004);
  strip(half,bumper,bar(0,.2,.424,3),bar(0,.145,.345,3),dark,PAINT,.007);strip(half,bumper,bar(0,.178,.62,3),bar(0,.16,.583,3),RED,GLOW);k.shells=[shells,half.position.length/3];},
 flanks:k=>{const {top,half,on,Z,across,colour}=k;
  for(const s of [2.12,3.1])disc(half,on.side,s,.956,.092,C.black,GLOSS,.002,.036);
  // the shadow under the shoulder, from the end of the light line to the back door
  strip(half,on.side,[[3.2,1.063],[3.4,1.073],[3.6,1.079],[3.74,1.083],[3.86,1.086],[3.93,1.086]],[[3.2,1.062],[3.4,1.066],[3.6,1.064],[3.74,1.055],[3.86,1.037],[3.93,1.034]],C.black,GLOSS,.0025);
  // the windscreen reaches almost to the edge of the roof
  const cowl=x=>Z(1.08)-.17*(x/.85)**2,brow=x=>Z(1.91)-.07*(x/.7)**2;
  top.paint(([x,,z])=>Math.max(z-cowl(x)+.03,brow(x)-z+.02,(across(x,z)-.94)*.7),tint,GLASS);top.paint(([x,,z])=>Math.max(z-cowl(x)-.03,brow(x)-z,(across(x,z)-.985)*.7),C.black,GLOSS);},
 lids:k=>{const {top,tail,seam}=k;
  top.paint(tail([[0,1.225],[.4,1.221],[.638,1.215],[.595,1.32],[.56,1.45],[0,1.45]],.6),(p,n)=>tint(p,n).map(v=>v*.62),GLASS);top.paint(tail([[0,1.205],[.4,1.201],[.672,1.194],[.627,1.31],[.59,1.45],[0,1.45]],.6),C.black,GLOSS);
  seam('top',[[.603,4.1],[.613,4.0],[.622,3.91],[.627,3.875]],{step:.05});},
 extras:k=>{const {half,trace,seam,lid,Z,on,detail}=k,ends=(t,d=.08)=>ease(0,d,t)*ease(1,1-d,t);
  // under the panel and the bumper of the tail nothing needs to be drawn, and the dark housings of the wheels end at the body's foot
  {const P=half.position,[a,b]=k.shells,under=i=>(i<a||i>=b)&&P[i*3+2]<Z(3.96)&&half.normal[i*3+2]<-.2&&k.covered(P[i*3],P[i*3+1]),keep=[];for(let i=0;i<half.index.length;i+=3){const t=[half.index[i],half.index[i+1],half.index[i+2]];if(!t.every(under))keep.push(...t);}half.index=keep;
   for(let i=0;i<P.length;i+=3)if(half.normal[i]===1&&P[i+1]<R){const s=L/2-P[i+2],y=foot(s)+.015;if(P[i+1]<y&&Math.min(Math.abs(s-FRONT),Math.abs(s-REAR))<.45)P[i+1]=y;}}
  // the builder's bonnet lines run past the edge of this narrow bonnet; ours stay inside. All the seams are made a little finer
  // and lie a little higher, so that they stay whole on the coarser phone version
  {const P=half.position,N=half.normal,F=half.finish,K=half.colour,thin=i=>F[i*3]===RUBBER[0]&&F[i*3+2]===RUBBER[2]&&K[i*3]===C.black[0],old=i=>thin(i)&&P[i*3+1]>.8&&P[i*3+2]>Z(1.12),keep=[];
   for(let i=0;i<half.index.length;i+=3)if(!old(half.index[i]))keep.push(half.index[i],half.index[i+1],half.index[i+2]);half.index=keep;seam('side',[[.4,.905],[.53,.94],[.74,.984],[.95,1.027],[1.04,1.052]],{step:.12});
   for(let i=0;i<P.length/3-2;i++)if(thin(i)&&thin(i+1)&&thin(i+2)&&Math.abs(Math.hypot(...[0,1,2].map(j=>P[i*3+j]-P[i*3+6+j]))-.008)<.0004){for(let j=0;j<3;j++){const m=(P[i*3+j]+P[i*3+6+j])/2,up=N[i*3+3+j]*.0028;P[i*3+j]=mix(m,P[i*3+j],.75)+up;P[i*3+6+j]=mix(m,P[i*3+6+j],.75)+up;P[i*3+3+j]+=up;}i+=2;}}
  // chrome round the windows
  const fine=detail>.8,shift=(p,d)=>p.map(([s,y])=>[s,y+d]),line_=(p,w,h)=>{if(fine)return trace('side',p,w,h,C.chrome,CHROME,{lift:.001});const q=dense(p,.17);strip(half,on.side,shift(q,w/2),shift(q,-w/2),C.chrome,CHROME,.005);};
  line_(ARCH.slice(0,9),.016,.008);line_(SILL.slice(0,5),.015,.008);for(const [a,b] of [UPPER,LOWER])strip(half,on.side,a,b,C.chrome,CHROME,.004);
  // the trim stands out a little round the wheels, and as a broad wedge along the sills
  const m=fine?20:14;for(const s of [FRONT,REAR])trace('side',Array.from({length:m+1},(_,i)=>{const a=mix(-.2,Math.PI+.2,i/m);return [s-.468*Math.cos(a),R+.468*Math.sin(a)];}),t=>.114*mix(.8,1,ends(t,.04)),t=>.014*ends(t,.04),GREY,MATTE,{step:.2,lift:.002});
  {const wide=curve([[1.2,.05],[1.7,.088],[2.3,.13],[2.65,.135],[2.85,.12],[3.03,.08]]);trace('side',(fine?[1.2,1.45,1.7,1.95,2.2,2.45,2.65,2.85,3.03]:[1.2,1.7,2.2,2.65,2.85,3.03]).map(s=>[s,sillAt(s)-wide(s)/2]),t=>wide(mix(1.2,3.03,t)),t=>.016*ends(t),GREY,MATTE,{step:.26,lift:.002});}
  strip(half,on.side,[[1.23,.339],[1.7,.336],[2.2,.334],[2.7,.334],[3.1,.334]],[[1.23,.331],[1.7,.328],[2.2,.326],[2.7,.326],[3.1,.326]],C.black,RUBBER,.0025);
  // the builder's straight spoiler makes room for one that follows the roof
  {const P=half.position,keep=[];for(let i=0;i<half.index.length;i+=3){const t=[half.index[i],half.index[i+1],half.index[i+2]],near=t.every(a=>{const x=P[a*3],y=P[a*3+1],s=L/2-P[a*3+2];return x<.62&&y>1.2&&s>3.6&&s<3.95;})&&t.some(a=>P[a*3+1]>lid(P[a*3],P[a*3+2]).p[1]+.004);if(!near)keep.push(...t);}half.index=keep;}
  const xs=detail>.8?[0,.1,.2,.3,.4,.47,.53,.57,.6]:[0,.15,.3,.43,.53,.6],to=x=>3.975-.83*x*x,rim=curve([[0,1.437],[.28,1.436],[.5,1.41],[.565,1.375],[.6,lid(.6,Z(to(.6))).p[1]+.001]]);
  const wing=xs.map(x=>{const a=3.64-.25*x*x,b=to(x),{p,n}=lid(x,Z(a));return {a,b,y0:p[1]+.002,up:n,g:n[2]/n[1]*(b-a),y1:rim(x)};}),edge=x=>wing[xs.indexOf(x)],rows=[0,.15,.35,.6,.82,1];
  // its top: leaves the roof in the roof's own direction, never dips below it, and is shaded after its own form
  const skin=wing.map(({a,b,y0,g,y1},i)=>rows.map(t=>{const k2=t*t,k3=k2*t,z=Z(mix(a,b,t)),y=y0*(2*k3-3*k2+1)+g*(k3-2*k2+t)+y1*(3*k2-2*k3)-.05*(b-a)*(k3-k2);return [xs[i],t<1?Math.max(y,lid(xs[i],z).p[1]+.002):y,z];}));
  const roof=net((x,t)=>{const i=xs.indexOf(x),j=rows.indexOf(t),at=(i,j)=>i<0?[-skin[1][j][0],skin[1][j][1],skin[1][j][2]]:skin[Math.min(i,xs.length-1)][clamp(j,0,rows.length-1)],n=norm(cross(add(at(i,j+1),at(i,j-1),-1),add(at(i+1,j),at(i-1,j),-1))),up=n[1]<0?n.map(v=>-v):n;return {p:skin[i][j],n:norm(wing[i].up.map((v,c)=>mix(v,up[c],ease(0,.5,t))))};},xs,rows);roof.lay(half,roof.T,k.roof,PAINT);
  const face=(x,t)=>{const {b,y1}=edge(x),d=.035*clamp((.6-x)/.08);return t<=1?{p:[x,y1-d*t,Z(b-.01*t)],n:norm([x*1.6,-.2,-1])}:{p:[x,y1-d-.02*(t-1),Z(b-.01-.17*(t-1))],n:[0,-1,0]};};
  for(const [r,finish] of [[[0,1],GLOSS],[[1.0001,2],MATTE]]){const o=net(face,xs,r);o.lay(half,o.T,C.black,finish);}
  moulding(half,[0,.06,.12,.18].map(x=>({p:[x,1.42,Z(to(x))-.001],n:[0,0,-1]})),.014,.004,RED,GLOW,{across:2});}};};
// VF7: a low, sporty five-seater. A light line under the bonnet edge that dips into a V, lamps low in the corners of the bumper,
// a black floating roof over a window line that kicks up at the back, a red line with the same V across a tail that stands on a shelf.
MODELS.vf7=()=>{
 const L=4.545,AXLES=[.835,3.675],R=.364,black=hue('#0c0d10'),plastic=hue('#16181b'),red=hue('#d0101c'),SATIN=[.5,0,0];
 // --- What the common body has not --------------------------------------------------------------------
 // The bright strip across the tail, by the way round the car from the middle; the shelf it lies on: how far the tail above it draws in.
 const strip=line([[0,.632],[.064,.632],[.126,.604],[.46,.604],[.7,.592],[.94,.573],[1.2,.544],[1.6,.53]]),shelf=line([[-1,0],[0,0],[.045,.088],[.17,.095],[.26,.075],[.36,.046],[.46,.028],[.53,.012],[.6,0],[2,0]]);
 const move=([x,y,z])=>{const s=L/2-z,X=Math.abs(x);let dx=0,dy=0,dz=0;
  // the bonnet rolls back from the light line and carries high wings, the corners lean in
  if(s<1.6){dz-=.17*ease(.79,1,y)*(1-ease(.05,.75,s))+.03*ease(.5,.8,y)*ease(.35,.85,X)*(1-ease(.2,.7,s));dx-=.045*ease(.5,.95,y)*(1-ease(.35,1.3,s))*ease(.3,.8,X);dy+=.03*ease(.42,.68,X)*ease(.35,.8,s)*(1-ease(1.1,1.5,s))*ease(.92,1.05,y);}
  // the cabin draws in towards the back, the bumper stands out under the tail
  if(s>3){const h=y-strip(X+Math.max(0,4.33-s))[0],round=ease(.45,.88,X);dz+=shelf(h)[0]*mix(1,.6,round)*ease(4.1,4.45,s);dx-=.05*ease(0,.045,h)*(1-ease(1.12,1.3,y))*ease(4.07,4.35,s)*round+.1*ease(1.08,1.32,y)*ease(3.1,4.2,s)*Math.min(1,X/.6);}
  // shoulders
  if(y>.6&&y<1.3&&X>.6)dx+=.016*Math.exp(-(((y-.95)/.11)**2))*ease(.9,1.5,s)*(1-ease(3.9,4.3,s))*ease(.6,.8,X);
  return [x+Math.sign(x)*dx,y+dy,z+dz];};
 const bend=(p,n)=>{const e=.002,q=move(p),d=[0,1,2].map(j=>add(move(p.map((v,i)=>i===j?v+e:v)),q,-1)),c=[cross(d[1],d[2]),cross(d[2],d[0]),cross(d[0],d[1])];return {p:q,n:norm([0,1,2].map(i=>c[0][i]*n[0]+c[1][i]*n[1]+c[2][i]*n[2]))};};

 // --- Tools -------------------------------------------------------------------------------------------
 // Cuts a drawing out of a net. Its outline is put into the net first, as points and edges, so corners stay sharp and narrow shapes whole.
 const carve=(net,points,make,flat,keep)=>{const {V}=net.o,T=net.rest,n=points.length,px=flat?i=>V[i].p[0]:i=>V[i].a,py=flat?i=>V[i].p[2]:i=>V[i].b,xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),far=[];let near=[];
  for(const t of T){const [a,b,c]=t,xa=px(a),xb=px(b),xc=px(c),ya=py(a),yb=py(b),yc=py(c);(Math.max(xa,xb,xc)<x0||Math.min(xa,xb,xc)>x1||Math.max(ya,yb,yc)<y0||Math.min(ya,yb,yc)>y1?far:near).push(t);}
  for(const [x,y,skip] of points){if(skip)continue;let id=-1;const next=[];for(const t of near){const w=[0,1,2].map(j=>{const a=t[j],b=t[(j+1)%3];return (px(b)-px(a))*(y-py(a))-(py(b)-py(a))*(x-px(a));}),sum=w[0]+w[1]+w[2];
    if(id===-2||Math.abs(sum)<1e-14||Math.min(...w.map(v=>v/sum))<-1e-5){next.push(t);continue;}if(Math.max(...w.map(v=>v/sum))>1-1e-4){id=-2;next.push(t);continue;}
    if(id<0){id=V.length;V.push(make(x,y,t,[w[1]/sum,w[2]/sum,w[0]/sum]));}for(let j=0;j<3;j++)if(w[j]/sum>1e-5)next.push([t[j],t[(j+1)%3],id]);}near=next;}
  for(let e=0;e<(keep?n-1:n);e++){const [xa,ya]=points[e],[xb,yb]=points[(e+1)%n],dx=xb-xa,dy=yb-ya,l=Math.hypot(dx,dy);if(l<1e-5)continue;const cuts=new Map(),next=[];
   for(const t of near){const d=t.map(i=>{const v=((px(i)-xa)*dy-(py(i)-ya)*dx)/l;return Math.abs(v)<2e-6?0:v;}),hit=[-1,-1,-1];let m=0;
    for(let j=0;j<3;j++){const i=t[j],k=t[(j+1)%3],p=d[j],q=d[(j+1)%3];if(p*q>=0)continue;const f=p/(p-q),x=mix(px(i),px(k),f),y=mix(py(i),py(k),f),along=((x-xa)*dx+(y-ya)*dy)/l/l;if(along<1e-5||along>1-1e-5)continue;
     const key=i<k?i*1e6+k:k*1e6+i;let id=cuts.get(key);if(id===undefined){id=V.length;V.push(make(x,y,[i,k],[1-f,f]));cuts.set(key,id);}hit[j]=id;m++;}
    if(!m)next.push(t);else{const j=m===1?hit.findIndex(h=>h>=0):hit.findIndex(h=>h<0),a=t[j],b=t[(j+1)%3],c=t[(j+2)%3];if(m===1)next.push([a,hit[j],c],[hit[j],b,c]);else{const p=hit[(j+1)%3],q=hit[(j+2)%3];next.push([c,q,p],[a,b,p],[a,p,q]);}}}near=next;}
  const inside=(x,y)=>{let r=false;for(let i=0,j=n-1;i<n;j=i++){const [xa,ya]=points[j],[xb,yb]=points[i];if((ya>y)!==(yb>y)&&x<(xb-xa)*(y-ya)/(yb-ya)+xa)r=!r;}return r;},cut=[];
  T.length=0;for(const t of far)T.push(t);for(const t of near){const [a,b,c]=t;(!keep&&inside((px(a)+px(b)+px(c))/3,(py(a)+py(b)+py(c))/3)?cut:T).push(t);}return cut;};
 const blend=(V,ids,w)=>({p:[0,1,2].map(c=>ids.reduce((v,i,j)=>v+V[i].p[c]*w[j],0)),n:norm([0,1,2].map(c=>ids.reduce((v,i,j)=>v+V[i].n[c]*w[j],0)))});
 // Places round the car: metres from the middle of the nose (or of the tail), height. Along the side: [metres from the front bumper, height].
 const round=(k,tail,[q,y])=>{q=tail?k.shape.long-q:q;return [q,Math.max(0,Math.min(2,k.shape.vOf(q,y)))];},along=(k,[s,y])=>k.shape.onSide(k.Z(s),y),place=(k,tail,p)=>k.shape.wall(...round(k,tail,p));
 // the edge of the roof is shared with the top: points on it are left out, but for the ends
 const onWall=(k,list,keep)=>{const p=list.map(([a,b],i)=>[a,b,b>1.9999&&list[(i+1)%list.length][1]>1.9999&&list.at(i-1)[1]>1.9999]);return carve(k.side,p,(a,b,ids,w)=>{const V=k.side.o.V;return {a,b,...(b>1.9999&&ids.length===2?blend(V,ids,w):k.shape.wall(a,b))};},false,keep);};
 const draw=(k,tail,points,colour,finish)=>k.side.o.lay(k.half,onWall(k,dense(points,.12,true).map(p=>round(k,tail,p))),colour,finish);
 const flank=(k,points,colour,finish)=>k.side.o.lay(k.half,onWall(k,dense(points,.2,true).map(p=>along(k,p))),colour,finish);
 // on the lid: [across, metres from the front bumper]; `way` sets how the piece faces
 const lid=(k,points,colour,finish,way)=>{const {V}=k.top.o,cut=carve(k.top,dense(points,.12,true).map(([x,s])=>[x,k.Z(s)]),(x,z,ids,w)=>{const m=blend(V,ids,w),a=ids.reduce((v,i,j)=>v+V[i].a*w[j],0),b=ids.reduce((v,i,j)=>v+V[i].b*w[j],0);return {a,b,p:b<1e-4?m.p:[x,k.shape.height(x,z),z],n:m.n};},true);
  if(way)for(const c of cut)c.forEach((i,j)=>{c[j]=V.length;V.push({...V[i],n:way(V[i].p)});});k.top.o.lay(k.half,cut,colour,finish);};
 const run=(k,tail,points,width,high,colour,finish,step=.09)=>moulding(k.half,dense(points,step/k.detail).map(p=>place(k,tail,p)),width,high,colour,finish,{across:2});
 // a sheet through rows of points
 const quilt=(o,rows,colour,finish)=>{const m=rows[0].length,b=o.position.length/3;rows.forEach((row,i)=>row.forEach((p,j)=>{const u=add(rows[Math.min(rows.length-1,i+1)][j],rows[Math.max(0,i-1)][j],-1),v=add(row[Math.min(m-1,j+1)],row[Math.max(0,j-1)],-1);put(o,p,norm(cross(u,v)),colour,finish);}));for(let i=0;i<rows.length-1;i++)for(let j=0;j<m-1;j++){const a=b+i*m+j;o.index.push(a,a+m,a+1,a+1,a+m,a+m+1);}};
 // a lens: a low dome
 const dome=(k,q,y,rx,ry,high,colour,finish,n=12)=>{const {half}=k,m=place(k,0,[q,y]),b=put(half,add(m.p,m.n,high),m.n,colour,finish);for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,e=place(k,0,[q+Math.cos(a)*rx,y+Math.sin(a)*ry]);put(half,add(e.p,e.n,high*.3),norm(add(e.n,add(e.p,m.p,-1),9)),colour,finish);if(i)half.index.push(b,b+i,b+i+1);}};
 // a thin dark joint, exactly on the net, where g changes its sign
 const joint=(k,net,g,wide=.0035)=>{const {V}=net.o;for(const t of net.rest){const v=t.map(i=>g(V[i].p)),cut=[];if(v.some(w=>w===null))continue;for(let i=0;i<3;i++){const j=(i+1)%3;if(v[i]*v[j]<0){const m=v[i]/(v[i]-v[j]),a=V[t[i]],b=V[t[j]];cut.push([a.p.map((c,d)=>mix(c,b.p[d],m)),norm(a.n.map((c,d)=>mix(c,b.n[d],m)))]);}}if(cut.length<2)continue;
  const way=cut.map(([p,n])=>{const e=.002,d=[0,1,2].map(j=>g(p.map((c,i)=>i===j?c+e:c))-g(p)),up=d[0]*n[0]+d[1]*n[1]+d[2]*n[2];return norm(add(d,n,-up));}),i=cut.flatMap(([p,n],j)=>[-1,1].map(w=>put(k.half,add(add(p,way[j],w*wide),n,.0015),n,C.black,RUBBER)));k.half.index.push(i[0],i[1],i[2],i[2],i[1],i[3]);}};
 // Takes out points that nobody would miss: `far` is how much the surface may move, `turn` how much its shine. Borders between colours keep their line.
 const thin=(o,end,far,turn)=>{const P=o.position,N=o.normal,F=o.finish,C=o.colour,n=P.length/3,same=new Int32Array(n),seen=new Map(),fans=[],E=[],T=[],V=i=>[P[i*3],P[i*3+1],P[i*3+2]],sub=(i,j)=>[P[i*3]-P[j*3],P[i*3+1]-P[j*3+1],P[i*3+2]-P[j*3+2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  for(let i=0;i<n;i++){const key=(Math.round(P[i*3]*5e4)*1e5+Math.round(P[i*3+1]*5e4))*3e5+Math.round((P[i*3+2]+3)*5e4);let k=seen.get(key);if(k===undefined){k=fans.length;seen.set(key,k);fans.push([]);E.push(0);}same[i]=k;}
  for(let i=0;i<end;i+=3){const t=[o.index[i],o.index[i+1],o.index[i+2]];if(new Set(t.map(j=>same[j])).size<3)continue;for(const j of t)fans[same[j]].push(t);T.push(t);}
  for(const limit of [.25,.5,1])for(let w=0;w<fans.length;w++){const fan=fans[w];if(fan.length<3||E[w]>=limit)continue;
   const ring=new Map(),turned=fan.map(t=>{const j=same[t[0]]===w?0:same[t[1]]===w?1:2;return [t[j],t[(j+1)%3],t[(j+2)%3]];});let odd=false;
   for(const [v,a,b] of turned)for(const [x,side] of [[a,0],[b,1]]){let e=ring.get(same[x]);if(!e)ring.set(same[x],e=[null,null]);if(e[side])odd=true;e[side]=[v,x];}
   if(odd)continue;const edge=[...ring].filter(([,[a,b]])=>!a||!b||a[0]!==b[0]||a[1]!==b[1]).map(([x])=>x);if(edge.length&&edge.length!==2)continue;
   const v0=turned[0][0],at=V(v0);let best=null,low=limit-E[w];
   for(const u of edge.length?edge:ring.keys()){const e=ring.get(u),to=new Map(e.filter(Boolean)),u0=[...to.values()][0];let cost=0;
    if(edge.length){const other=ring.get(edge[0]===u?edge[1]:edge[0]).find(Boolean)[1],d=sub(other,u0),l=dot(d,d),q=sub(v0,u0),k=dot(q,d)/l;if(k<=0||k>=1)continue;cost=Math.hypot(...q.map((c,i)=>c-d[i]*k))/far*1.6;if(cost>low)continue;}
    let near=-9,fine=true,move=9;
    for(const [v,a,b] of turned){if(same[a]===u||same[b]===u)continue;const c=to.get(v);if(c===undefined){fine=false;break;}const p=sub(a,c),q=sub(b,c),m=cross(p,q),l=Math.hypot(...m),long=Math.max(dot(p,p),dot(q,q));if(l<long*.05||long>.3||(m[0]*N[v*3]+m[1]*N[v*3+1]+m[2]*N[v*3+2])<l*.5){fine=false;break;}
     const g=sub(v,c),k2=dot(cross(p,g),m)/l/l,k1=dot(cross(g,q),m)/l/l,k0=1-k1-k2,in_=Math.min(k0,k1,k2);
     if(in_>near){near=in_;const bend=norm([0,1,2].map(j=>N[c*3+j]*k0+N[a*3+j]*k1+N[b*3+j]*k2)),dull=F[v*3]<.6?6:F[v*3]<.9&&C[v*3]<.05?2:1;move=Math.max(Math.abs(dot(g,m))/l/far,Math.hypot(...[0,1,2].map(j=>bend[j]-N[v*3+j]))/turn/dull,[0,1,2].reduce((s,j)=>s+Math.abs(C[c*3+j]*k0+C[a*3+j]*k1+C[b*3+j]*k2-C[v*3+j]),0)/.04);}}
    if(!fine||near<-.02)continue;cost=Math.max(cost,move);if(cost<low){low=cost;best=[u,to];}}
   if(!best)continue;const [u,to]=best,around=new Set(fans[u].flatMap(t=>t.map(j=>same[j])));let both=0;for(const x of ring.keys())if(x!==u&&around.has(x))both++;if(both!==ring.get(u).filter(Boolean).length)continue;
   E[u]=Math.max(E[u],E[w]+low);for(const t of fan){if(t.some(j=>same[j]===u)){t.gone=true;for(const j of t)if(same[j]!==w)fans[same[j]]=fans[same[j]].filter(x=>x!==t);}else{const j=t.findIndex(i=>same[i]===w);t[j]=to.get(t[j]);fans[u].push(t);}}fans[w]=[];}
  // what is left, without the points nobody uses
  const rest=o.index.slice(end),used=new Map(),out={position:[],normal:[],colour:[],finish:[]},index=[];for(const i of [...T.filter(t=>!t.gone).flat(),...rest]){let k=used.get(i);if(k===undefined){k=used.size;used.set(i,k);for(const key in out)out[key].push(o[key][i*3],o[key][i*3+1],o[key][i*3+2]);}index.push(k);}
  Object.assign(o,out,{index});};

 let mark=null;
 return {name:'VF7',L,W:1.89,H:1.605,wheels:AXLES,r:R,nose:.95,crown:.7,cowl:[1.16,1.11],top:2,peak:2.32,end:[4.12,1.455],tail:[4.33,1.15],belt:[1.105,1.23],foot:.215,bend,
 colour:'#7d848c',roof:'#0b0c0e',plate:[.484,.775],post:1.1,rearSide:-1,roofBand:.0001,
 clad:{colour:'#16181b',sill:line([[0,.29],[.9,.29],[1.3,.333],[3.2,.425],[3.6,.36],[4.6,.3]]),lip:.03,finish:SATIN},
 face:k=>{const lamp=C.lamp;
  // the light line in its black channel, the V in it
  const bow=[[.135,.746],[.152,.759],[.178,.767],[.314,.779],[.508,.8],[.693,.823],[.894,.839],[1.047,.849]];
  draw(k,0,[[0,.772],[.178,.788],[.314,.8],[.508,.821],[.693,.843],[.894,.858],[1.047,.864],[1.17,.858],[1.047,.835],[.894,.822],[.693,.804],[.508,.781],[.314,.76],[.2,.749],[.166,.735],[.1,.65],[.08,.637],[0,.637]],C.black,GLOSS);
  run(k,0,[[.05,.652],...bow,[1.14,.854]],t=>.02*(1-.7*ease(.86,1,t)),.009,lamp,LIT);
  run(k,0,[[.04,.752],[.003,.665]],.014,.012,C.chrome,CHROME);
  // the lamps: glass with a light edge above, an air duct below
  draw(k,0,soften([[.962,.776],[.61,.678,.03],[.602,.64,.02],[.636,.568],[.94,.608]],.012),hue('#222c36'),GLASS);
  draw(k,0,soften([[.925,.585],[.65,.547],[.712,.408],[.912,.4]],.02),C.black,MATTE);
  draw(k,0,soften([[.98,.794],[.6,.69,.04],[.584,.64,.03],[.694,.39,.035],[.93,.381,.03]],.012),C.black,GLOSS);
  run(k,0,[[.955,.767],[.8,.725],[.635,.677],[.617,.664],[.614,.643],[.64,.578]],.013,.006,lamp,LIT);
  dome(k,.8,.668,.05,.036,.006,C.chrome,CHROME,10);dome(k,.8,.668,.034,.022,.012,lamp,LIT,8);
  // the mouth: a glossy panel for the plate, a grille with bright lines that curl up in the middle
  draw(k,0,[[0,.598],[.3,.598],[.345,.592],[.385,.572],[.415,.545],[.509,.44],[0,.43]],C.black,GLOSS);
  draw(k,0,[[0,.43],[.509,.44],[.668,.296],[.66,.282],[0,.274]],hue('#08090a'),MATTE);
  run(k,0,[[.655,.304],[.439,.3],[.2,.296],[.155,.308],[.133,.34],[.13,.392]],.011,.008,C.chrome,CHROME);
 },
 back:k=>{
  const bow=[[.15,1.034],[.17,1.052],[.2,1.06],[.46,1.063],[.7,1.061],[.94,1.058]];
  draw(k,1,[[0,1.08],[.2,1.081],[.46,1.084],[.7,1.082],[.94,1.079],[1.1,1.079],[1.27,1.068],[1.1,1.049],[.94,1.036],[.7,1.039],[.46,1.041],[.21,1.038],[.185,1.03],[.1,.943],[.08,.93],[0,.93]],C.black,GLOSS);
  run(k,1,[[.068,.946],...bow,[1.22,1.066]],t=>.024*(1-.75*ease(.8,1,t)),.009,red,LIT);
  run(k,1,[[.04,1.045],[.003,.957]],.014,.012,C.chrome,CHROME);
  draw(k,1,soften([[0,.86],[.545,.857,.03],[.715,.757,.05],[.6,.664,.05],[.24,.648],[0,.646]],.0001),C.black,GLOSS);
  draw(k,1,soften([[.955,1.012],[.915,.935,.05],[.978,.69,.01],[1.035,.69,.01],[1.035,1.012]],.01),hue('#33070c'),GLASS);
  // the shelf and the black bumper under it, with a red reflector and a hollow in the middle
  const low=[0,.066,.126,.3,.46,.7,.94,1.07,1.2,1.35,1.5].map(q=>[q,strip(q)[0]]);
  draw(k,1,[[.65,.44],[.93,.424],[.905,.402],[.665,.41]],red,LENS);draw(k,1,[[0,.42],[.33,.42],[.4,.35],[.37,.3],[0,.3]],C.black,MATTE);
  draw(k,1,[...low,[1.5,.05],[0,.05]],plastic,SATIN);for(const d of [.046,.1])onWall(k,low.map(([q,y])=>round(k,1,[q,y+d])),true);
  run(k,1,low.slice(0,9).map(([q,y])=>[q,y-.009]),.02,.009,C.chrome,CHROME);
 },
 panes:k=>{const top=s=>k.roofLine(s)-.065;for(const p of [[[1.7,1.137],[2.1,top(2.1)],[2.49,top(2.49)],[2.53,1.168]],[[2.66,1.176],[2.62,top(2.62)],[3.1,top(3.1)],[3.42,top(3.42)],[3.55,1.215]],[[3.64,1.247],[3.53,top(3.53)],[3.8,top(3.8)],[4.04,1.355],[3.85,1.342],[3.75,1.312]]])flank(k,soften(p,.02),tint,GLASS);return [];},
 frames:k=>{flank(k,[[1.27,1.9],[1.27,1.125],[1.42,1.106],[1.66,1.122],[2.52,1.157],[3.5,1.2],[3.6,1.212],[3.684,1.25],[3.764,1.29],[3.859,1.315],[3.991,1.326],[4.08,1.32],[4.16,1.297],[4.225,1.24],[4.28,1.12],[4.28,1.9]],C.black,GLOSS);return [];},
 flanks:k=>{const {side,S}=k;
  // the glossy wedge along the foot of the doors, the doors
  flank(k,[[1.33,.345],[1.665,.426],[2.708,.495],[3.2,.43],[3.2,.3],[1.33,.3]],C.black,GLOSS);
  for(const [p,from] of [[[[.2,1.258],[.6,1.262],[.87,1.268],[.97,1.3],[1.06,1.352],[1.2,1.43]],0],[[[.2,2.403],[.5,2.403],[.98,2.416],[1.16,2.48],[1.3,2.53]],0],[[[.2,3.4],[.8,3.42],[.9,3.473],[1.06,3.546],[1.3,3.65]],.8]]){const f=line(p);joint(k,side,([x,y,z])=>x<.5||y<from?null:S(z)-f(y)[0]);}},
 lids:k=>{const {top,Z,half}=k;
  const glass=([x,,z])=>norm([x*.35,mix(.62,.5,ease(4.12,4.33,k.S(z))),-.8]),brow=x=>2+.07*(x/.7)**2;
  lid(k,soften([[0,4.13],[.63,4.13,.03],[.66,4.2,.03],[.585,4.3,.05],[0,4.312]],.0001),tint,GLASS,glass);
  lid(k,[...[0,.2,.4,.55,.7,.95].map(x=>[x,brow(x)]),[.95,4.2],[.74,4.235],[.67,4.285],[.6,4.325],[.5,4.334],[0,4.336]],hue('#0b0c0e'),PAINT);
  joint(k,top,([x,y,z])=>{const s=k.S(z);return s>1.14||s<.3||x<.4?null:x-line([[.3,.8],[.6,.79],[1.14,.735]])(s)[0];});
  top.paint(null,k.colour,PAINT);mark=[half.position.length,half.index.length];},
 extras:k=>{const {half,Z,S,shape,on,detail}=k,gloss=[half,k.whole];
  // the common seams, handles, mirrors and spoiler make room for its own
  for(const key of ['position','normal','colour','finish'])half[key].length=mark[0];half.index.length=mark[1];
  // broad arches of black plastic, wider above the wheel than beside it
  AXLES.forEach((s0,i)=>{const at=(a,r,up)=>{const {p,n}=on.side(s0+Math.sin(a)*r,R+Math.cos(a)*r);return add(p,n,up);},rim=a=>.455+.092*Math.max(0,Math.cos(a))**1.3,n=Math.round(24*detail),row=(f,up)=>Array.from({length:n+1},(_,j)=>{const a=(j/n-.5)*3.6;return at(a,f(a),up);});
   quilt(half,[row(()=>.414,-.02),row(()=>.424,.012),row(a=>rim(a)-.014,.011),row(rim,.002)],plastic,GLOSS);
   if(!i)quilt(half,[.45,.49].map(r=>[-.98,-.82,-.66].map(a=>at(a,r,.0145))),hue('#e8791c'),[.75,0,.25]);});
  // a spoiler that carries the roof on over the rear window, with the third brake lamp
  {const n=Math.round(8*detail),h=(x,s)=>shape.height(x,Z(s)),cols=Array.from({length:n+1},(_,i)=>{const x=i/n*.69,t=1-(i/n)**4,y=s=>h(x,4)-(s-4)*.2,s=mix(4.1,4.176,t);return [[x,h(x,4)-.003,Z(3.99)],[x,y(4.07),Z(4.07)],[x,y(s),Z(s)],[x,y(s)-.004-.02*t,Z(s-.006)],[x,h(x,4.125)-.004,Z(4.125)]];}),part=(a,b,colour,finish)=>quilt(half,cols.map(c=>c.slice(a,b)),colour,finish);
   part(0,3,hue('#0b0c0e'),PAINT);part(2,4,C.black,SATIN);part(3,5,C.black,RUBBER);
   quilt(half,[0,.17].map(x=>{const y=h(x,4)-.176*.2;return [[x,y-.005,Z(4.179)],[x,y-.02,Z(4.174)]];}),red,LIT);}
  // handles
  for(const [s,y] of [[2.23,.935],[3.22,.98]]){const {p,n}=on.side(s,y);block(half,add(p,n,.003),[.012,.022,.19],.005,k.colour,PAINT,{n:0});}
  for(const o of gloss)for(let i=0;i<o.position.length;i+=3){const {p,n}=bend(o.position.slice(i,i+3),o.normal.slice(i,i+3));for(let j=0;j<3;j++){o.position[i+j]=p[j];o.normal[i+j]=n[j];}}
  thin(half,mark[1],detail>.8?.0012:.0025,detail>.8?.03:.06);
  for(const end of ['nose','tail']){const old=on[end];on[end]=(x,y)=>{const {p,n}=old(x,y);return bend(p,n);};}
  // mirrors close to the doors
  {const c=[.975,1.208,Z(1.53)],ring=([x,g])=>Array.from({length:10},(_,i)=>{const a=i/9*Math.PI*2-2.2,u=Math.cos(a),v=Math.sin(a),e=w=>Math.sign(w)*Math.abs(w)**.72;return [c[0]+x,c[1]+e(v)*.06*g-.006*g*(x>.05?1:0),c[2]+(u>0?e(u)*.1*g:e(u)*.05*Math.min(1,g*1.2))-Math.max(0,x)*.35];});
   quilt(half,[[-.115,0],[-.112,.62],[-.085,.9],[0,1],[.07,.93],[.108,.68],[.118,0]].map(ring),hue('#0b0c0e'),PAINT);
   quilt(half,[-.09,.095].map(x=>[-.04,.042].map(y=>[c[0]+x,c[1]+y*(x>0?.8:1),c[2]-.053-Math.max(0,x)*.35])),SKY,GLASS);block(half,[.87,1.147,Z(1.52)],[.11,.045,.08],.02,C.black,GLOSS,{n:0});}
 }};};
// VF 8: a two-box SUV with a falling roof, slim lamps joined by a chrome V, silver along the sills and a line of red light behind.
// Measured on photographs. Places are [x, y] on the nose and the tail (a third number is s, for the corners), [s, y] along the side, [x, s] from above.
MODELS.vf8=()=>{
 const L=4.75,R=.362,AXLES=[.89,3.84],ARCH=R+.055,Z=s=>L/2-s,S=z=>L/2-z,{black}=C,NAVY='#1f3c7d',blue=hue(NAVY),body=p=>blue.map(v=>v*mix(.86,1,ease(.25,.6,p[1])));
 const SATIN=[.9,.55,.06],silver=hue('#ced2d7'),red=hue('#d3121f'),grey=hue('#9da3aa'),plastic=hue('#26282b'),ink=hue('#0f1012'),white=hue('#e6ebf0'),lens=hue('#aebcc7');
 // --- Lines along the side: lower edge of the doors, lower and upper edge of the windows
 const SILL=line([[0,.4],[1.38,.378],[1.9,.405],[2.3,.426],[2.75,.447],[2.95,.45],[3.15,.42],[3.37,.38],[4.75,.38]]),BELT=line([[0,1.12],[1.6,1.112],[2.2,1.122],[2.9,1.142],[3.3,1.155],[3.6,1.178],[3.8,1.205],[3.93,1.235],[4.75,1.24]]);
 const BOW=[[1.49,1.166],[1.56,1.205],[1.66,1.262],[1.77,1.325],[1.87,1.381],[1.97,1.432],[2.06,1.474],[2.145,1.508],[2.22,1.533],[2.3,1.553],[2.39,1.567],[2.49,1.574],[2.61,1.575],[2.73,1.572],[2.9,1.564],[3.06,1.554],[3.24,1.538],[3.4,1.518],[3.54,1.492],[3.66,1.46],[3.76,1.425],[3.84,1.383],[3.9,1.336],[3.94,1.292],[3.957,1.257]];
 const along=(f,a,b,n=6,up=0)=>Array.from({length:n+1},(_,i)=>{const s=mix(a,b,i/n);return [s,f(s)[0]+up];});

 // --- Shape: what the common body has not. The cabin draws in towards the back, the bumpers stand out, the tail reaches lower.
 const CABIN=line([[0,0],[1.8,0],[2.6,.052],[3.5,.095],[4.2,.108],[4.45,.055],[4.75,0]]);
 const move=([x,y,z])=>{const s=S(z);return [x*(1-CABIN(s)[0]*ease(1,1.2,y)),y-.05*clamp((s-4.45)/.3)*ease(.44,.34,y),z+ease(.75,.1,s)*.03*ease(.5,.36,y)-ease(L-.6,L-.12,s)*(.03*ease(.62,.5,y)+.025*ease(.42,.3,y))];};
 const bend=(p,n)=>{const e=.002,q=move(p),a=[0,1,2].map(j=>move(p.map((v,c)=>c===j?v+e:v)).map((v,c)=>(v-q[c])/e)),c=[cross(a[1],a[2]),cross(a[2],a[0]),cross(a[0],a[1])];return {p:q,n:norm([0,1,2].map(r=>c[0][r]*n[0]+c[1][r]*n[1]+c[2][r]*n[2]))};};
 const reshape=k=>{for(const o of [k.half,k.whole]){const P=o.position,N=o.normal;for(let i=0;i<P.length;i+=3){const {p,n}=bend([P[i],P[i+1],P[i+2]],[N[i],N[i+1],N[i+2]]);for(let j=0;j<3;j++){P[i+j]=p[j];N[i+j]=n[j];}}}
  for(const place of ['nose','tail','side','top']){const f=k.on[place];k.on[place]=(...a)=>{const {p,n}=f(...a);return bend(p,n);};}};

 // --- Surface: a plain net in the body's colour, only the wheels and the panes of the top are cut into it. Rows: height on the nose, place on the side, height on the tail; the last mark is for phones.
 const ROWS=[[0,0,0,1],[.345,.13,.36],[.42,.25,.42,1],[.51,.36,.457],[.565,.47,.52,1],[.62,.58,.59],[.68,.7,.65,1],[.74,.82,.74],[.79,.92,.83,1],[.83,1,.89],[.865,BELT,.94,1],[.885,1.45,1,1],[.9,1.74,1.06],[0,1.9,1.09,1],[0,2,0,1]];
 const COLUMNS={nose:[[0,1],[.15],[.3,1],[.43],[.54,1],[.63],[.71,1]],side:[[.17],[.24,1],[.32],[.41,1],[.52],[.65,1],[.77],[.89,1],[1.01],[1.13,1],[1.27],[1.42,1],[1.62],[1.82,1],[2.05],[2.3,1],[2.6],[2.95,1],[3.2],[3.37,1],[3.5],[3.61,1],[3.72],[3.84,1],[3.96],[4.08,1],[4.19],[4.29,1],[4.38],[4.46,1],[4.54],[4.6,1]],tail:[[.75],[.66,1],[.56],[.45,1],[.3],[.15,1],[0,1]]};
 const skin=k=>{const {shape,half,detail}=k,{long,wall,lid,edge,rim,where,vOf,at,onNose,onTail,onSide}=shape,fine=detail>.8,kept=list=>list.filter(v=>fine||v.at(-1)===1&&v.length>1),rows=kept(ROWS),n=rows.length-1,top0=edge(rim[0][2])[1];
  // from the side's own rows to the heights of the face and of the tail
  const level=(q,j)=>{if(!j)return 0;if(j===n)return 2;const s=S(at(q)[2]),a=ease(1.25,.46,s),b=ease(3.95,4.5,s),[y0,f,y1]=rows[j],e=at(q)[6],nose=y0?vOf(q,y0+(e-top0)*clamp((y0-.6)/.3)):1.93;return a*nose+b*Math.min(vOf(q,y1),1.96)+(1-a-b)*(typeof f==='function'?vOf(q,f(s)[0]):f);};
  const face=(q,b)=>{const j=Math.min(n-1,Math.floor(b)),{p,n:m}=wall(q,clamp(mix(level(q,j),level(q,j+1),b-j),0,2)),up=.16*ease(.55,.3,S(p[2]))*ease(.6,.66,p[1])*ease(.84,.76,p[1]);return {p,n:up?norm([m[0],m[1]+up,m[2]]):m};};
  const list=(l,f)=>kept(l).map(([v])=>f(v)),columns=[...list(COLUMNS.nose,x=>onNose(x,.6)[0]),...list(COLUMNS.side,s=>where(2,Z(s),.3,long-.3)),...list(COLUMNS.tail,x=>x?onTail(x,.7)[0]:long)];
  // seen from above, nose and tail close on themselves
  const m=rim.length-1,edgeAt=q=>{const i=q/long*m,a=clamp(Math.floor(i),0,m-1);return rim[a].map((v,j)=>mix(v,rim[a+1][j],i-a));},qE=where(2,Z(.55),.3,long*.5),qT=where(2,Z(L-.55),long*.5,long-.3),z0=rim[0][2],z1=rim.at(-1)[2],zE=edgeAt(qE)[2],zT=edgeAt(qT)[2];
  const over=(q,t)=>{const e=edgeAt(q),front=q<qE,back=q>qT,zc=front?mix(z0,zE,q/qE):back?mix(zT,z1,(q-qT)/(long-qT)):e[2],x=e[0]*(1-t),z=mix(e[2],zc,t),w=t?null:wall(q,2);
   if(!front&&!back)return t?lid(x,z):{p:w.p,n:norm(w.n.map((v,i)=>v+lid(x,z).n[i]))};
   const v=wall(q,2),inside=front?Math.min(z,z0-.07):Math.max(z,z1+.07),flat=lid(Math.min(x,edge(inside)[0]*.85),inside).n,g=mix(.35,1,ease(0,.2,t));return {p:t?lid(x,z).p:v.p,n:norm(v.n.map((c,i)=>mix(c,flat[i],g)))};};
  const cover=o=>{let rest=o.T;const cut=f=>{const [a,b]=o.split(rest,f);rest=b;return a;};return {o,cut,paint(f,colour,finish,{lift=0,into=half}={}){const a=f?cut(f):rest;if(!f)rest=[];o.lay(into,a,colour,finish,lift);return a;}};};
  Object.assign(k.side,cover(net(face,columns,rows.map((_,j)=>j))));Object.assign(k.top,cover(net(over,columns,fine?[0,.03,.09,.18,.3,.46,.64,.82,1]:[0,.05,.16,.34,.6,1])));
  for(const key in half)half[key].length=0;wheelBays(k,AXLES,R,ARCH);
  // the nose and the tail unrolled: metres round the outline, height
  const un=(find,end)=>([x,y,s])=>[s!==undefined?onSide(Z(s),y)[0]:x<0?(end?end-x:x):find(x,y)[0],y];
  k.atNose=un(onNose,0);k.atTail=un(onTail,long);k.on.round=(q,y)=>wall(clamp(q,0,long),clamp(vOf(clamp(q,0,long),y),0,2));k.footAt=q=>at(clamp(q,0,long))[3];};

 // --- Everything else lies on that surface in pieces of its own, a few millimetres proud.
 // a band between a lower and an upper line; `rows` cells high, `bulge` rounds it, `tilt` makes it lean up (+) or down (-) and so take more or less of the sky
 const band=(k,place,low,high,colour,finish,{rows=1,lift=.004,bulge=0,tilt=0,step=.1,into=k.half}={})=>{const read=(l,q)=>{let i=0;while(i<l.length-2&&l[i+1][0]<q)i++;const a=l[i],b=l[i+1],w=b[0]-a[0];return w<1e-6?b[1]:mix(a[1],b[1],clamp((q-a[0])/w));};
  const from=Math.max(low[0][0],high[0][0]),to=Math.min(low.at(-1)[0],high.at(-1)[0]),marks=[from,...[...low,...high].map(p=>p[0]).filter(q=>q>from&&q<to),to].sort((a,b)=>a-b).filter((q,i,l)=>!i||q-l[i-1]>.002),qs=[];marks.forEach((q,i)=>{if(i){const a=marks[i-1],m=Math.ceil((q-a)/(step/k.detail)-.2);for(let j=1;j<m;j++)qs.push(mix(a,q,j/m));}qs.push(q);});
  const w=rows+1;qs.forEach((q,i)=>{const a=read(low,q),b=read(high,q);for(let j=0;j<w;j++){const y=mix(a,b,j/rows),{p,n}=k.on[place](q,y),m=put(into,add(p,n,lift+bulge*Math.sin(j/rows*Math.PI)),norm([n[0],n[1]+(typeof tilt==='function'?tilt(y):tilt)+(bulge?.9*Math.sin((j/rows-.5)*Math.PI):0),n[2]]),typeof colour==='function'?colour(p,n):colour,finish);if(i&&j)into.index.push(m-w-1,m-1,m-w,m-w,m-1,m);}});};
 const front=(k,low,high,...o)=>band(k,'round',low.map(k.atNose),high.map(k.atNose),...o),rear=(k,low,high,...o)=>band(k,'round',high.map(k.atTail).reverse().map((p,i,l)=>p)&&low.map(k.atTail).sort((a,b)=>a[0]-b[0]),high.map(k.atTail).sort((a,b)=>a[0]-b[0]),...o),flank=(k,low,high,...o)=>band(k,'side',low,high,...o);
 const draw=(k,p,...o)=>k.trace('round',p.map(k.atNose),...o),drawTail=(k,p,...o)=>k.trace('round',p.map(k.atTail),...o),foot=(k,at,list)=>list.map(([x,y=.3,s])=>at([x,y,s])).map(([q])=>[q,k.footAt(q)+.002]);
 // a skin over rows of points, smooth all over
 const loft=(out,grid,colour,finish)=>{const w=grid[0].length,at=(i,j)=>grid[clamp(i,0,grid.length-1)][clamp(j,0,w-1)],b=out.position.length/3;grid.forEach((r,i)=>r.forEach((p,j)=>{put(out,p,norm(cross(add(at(i+1,j),at(i-1,j),-1),add(at(i,j+1),at(i,j-1),-1))),typeof colour==='function'?colour(p):colour,finish);if(i&&j){const m=b+i*w+j;out.index.push(m-w-1,m-1,m-w,m-w,m-1,m);}}));};

 const drawFace=k=>{const {half}=k;
  // the bumper: an undercut above the plate and a ledge below it that catches the light
  front(k,[[0,.55],[.35,.552],[.54,.57],[.7,.594],[.8,.612,.215],[.8,.625,.25]],[[0,.613],[.26,.617],[.37,.625],[.55,.638],[.7,.665],[.8,.695,.215],[.8,.7,.25]],p=>body(p).map(v=>v*.8),PAINT,{tilt:-.28,lift:.002});
  front(k,[[0,.5],[.35,.5],[.474,.5],[.57,.42],[.7,.42],[.8,.43,.215],[.8,.45,.25]],[[0,.55],[.35,.552],[.54,.57],[.7,.594],[.8,.612,.215],[.8,.625,.25]],body,PAINT,{tilt:y=>.24*ease(.45,.57,y),lift:.002,rows:2});
  // mouth and dark strip under the bumper, slats, fog lamps, silver lip
  {const low=[[0],[.2],[.4],[.6],[.75],[.8,,.24],[.87,,.35],[.9,,.45]];band(k,'round',foot(k,k.atNose,low),[[0,.51],[.474,.51],[.561,.42],[.578,.405],[.71,.408],[.8,.414,.24],[.87,.418,.35],[.9,.42,.45]].map(k.atNose),ink,MATTE,{rows:2,lift:.004});}
  for(const [y,x] of [[.468,.49],[.424,.535],[.378,.53]])front(k,[[0,y-.007],[x,y-.007]],[[0,y+.007],[x,y+.007]],plastic,GLOSS,{rows:2,lift:.006,bulge:.01,step:.2});
  front(k,[[.6,.378],[.625,.35],[.7,.349],[.8,.36,.24],[.84,.38,.3]],[[.6,.381],[.7,.386],[.8,.392,.24],[.84,.386,.3]],white,LENS,{lift:.008});
  front(k,[[0,.288],[.27,.288],[.54,.285],[.7,.29],[.8,.304,.25],[.86,.326,.34],[.9,.35,.42]],[[0,.32],[.27,.32],[.54,.317],[.7,.322],[.8,.336,.25],[.86,.352,.34],[.9,.362,.42]],silver,SATIN,{rows:2,lift:.01,bulge:.012});
  // upright slot at the corner of the bumper
  front(k,[[.8,.61,.245],[.8,.482,.254],[.8,.44,.276],[.8,.455,.3],[.8,.5,.314]],[[.8,.612,.245],[.8,.645,.262],[.8,.667,.278],[.8,.62,.297],[.8,.51,.314]],black,GLOSS,{lift:.005});
  // the dark band with the V and the lamps at its ends
  front(k,[[0,.762],[.082,.766],[.128,.805],[.172,.852],[.205,.861],[.33,.878],[.435,.892],[.488,.84],[.565,.757],[.61,.738],[.7,.757],[.79,.79,.225],[.832,.84,.28],[.85,.888,.335],[.858,.93,.4],[.858,.955,.462]],[[0,.909],[.17,.912],[.36,.925],[.46,.934],[.565,.946],[.69,.956],[.77,.96,.2],[.85,.962,.33],[.853,.964,.4],[.853,.962,.462]],black,GLOSS,{rows:3,lift:.004});
  // a bright strip under the bonnet's edge, a silver blade with its point inwards, two lenses in the dark below
  front(k,[[.503,.922],[.545,.907],[.62,.902],[.7,.91],[.77,.922,.215],[.856,.938,.38],[.853,.952,.438]],[[.503,.929],[.566,.934],[.7,.943],[.77,.951,.215],[.856,.96,.38],[.853,.96,.438]],C.lamp,LIT,{lift:.008});
  front(k,[[.488,.841],[.565,.841],[.64,.853],[.763,.87,.205],[.856,.902,.35]],[[.488,.843],[.535,.878],[.585,.884],[.632,.876],[.757,.891,.205],[.856,.915,.35]],white,[.9,.35,.3],{lift:.008});
  for(const [low,high] of [[[[.592,.79],[.612,.77],[.672,.774],[.694,.8]],[[.592,.794],[.608,.827],[.676,.836],[.694,.812]]],[[[.713,.798],[.73,.782],[.785,.8,.215],[.808,.83,.247]],[[.713,.806],[.726,.842],[.79,.858,.225],[.808,.846,.247]]]])front(k,low,high,lens,LENS,{lift:.008});
  // chrome in the band, bent down along the V; the emblem; the slots beside it
  draw(k,[[.098,.802],[.133,.852],[.157,.884],[.185,.896],[.235,.901],[.345,.91],[.505,.925]],.02,.007,silver,SATIN,{step:.06,lift:.005});draw(k,[[.052,.892],[.002,.812]],t=>mix(.017,.011,t),.008,C.chrome,SATIN,{step:.05,lift:.005});
  front(k,[[.222,.79],[.3,.796],[.46,.813]],[[.222,.801],[.3,.81],[.46,.832]],black,GLOSS,{lift:.004});};

 const drawTailSide=k=>{const glow=[.9,0,.45],corner=[.91,.5,4.4];
  // creases in the tailgate
  rear(k,[[0,.826],[.6,.826],[.8,.828,4.62],[.88,.835,4.46]],[[0,.936],[.6,.936],[.8,.932,4.62],[.88,.92,4.46]],p=>body(p).map(v=>v*.88),PAINT,{tilt:-.2,lift:.002});rear(k,[[0,.735],[.6,.735],[.8,.74,4.62],[.88,.76,4.46]],[[0,.826],[.6,.826],[.8,.828,4.62],[.88,.835,4.46]],body,PAINT,{tilt:.16,lift:.002});rear(k,[[0,.64],[.444,.64],[.535,.58],[.625,.515],[.8,.515,4.62],[.88,.5,4.46]],[[0,.735],[.6,.735],[.8,.74,4.62],[.88,.76,4.46]],p=>body(p).map(v=>v*.88),PAINT,{tilt:-.14,lift:.002});
  drawTail(k,[[.653,1.165],[.668,1.1],[.705,.966],[.71,.839],[.69,.75],[.632,.703],[.45,.693],[0,.69]],.008,.0012,black,RUBBER,{step:.1,lift:.0035});
  // grey bumper round the plate, its bright ledge, the dark middle, reflectors
  band(k,'round',foot(k,k.atTail,[[.93,,4.25],[.9,,4.4],[.8,,4.6],[.7],[.5],[.25],[0]]),[[.93,.476,4.25],[.888,.5,4.45],[.77,.517,4.68],[.625,.522],[.535,.587],[.444,.648],[0,.645]].map(k.atTail),grey,SATIN,{rows:2,lift:.005});
  rear(k,[[0,.42],[.43,.42],[.487,.4],[.7,.398],[.86,.405,4.5],[.89,.425,4.42]],[[0,.457],[.6,.458],[.8,.455,4.62],[.86,.45,4.5],[.89,.43,4.42]],hue('#e4e7ea'),[.9,.45,.12],{lift:.008,tilt:.35});
  band(k,'round',[...foot(k,k.atTail,[[.575],[.4],[.2],[0]])],[[.575,.29],[.487,.352],[.43,.42],[0,.42]].map(k.atTail),ink,MATTE,{rows:2,lift:.008});
  rear(k,[[.613,.55],[.64,.53],[.8,.528,4.645],[.85,.543,4.58]],[[.613,.558],[.65,.577],[.79,.576,4.655],[.85,.548,4.58]],red,[.9,0,.25]);
  // the dark panel of light: a red line that dips into a V, a chrome V, four red blocks over a white strip, a red tip
  rear(k,[[0,.951],[.085,.954],[.148,1.012],[.18,1.026],[.276,1.03],[.487,1.031],[.57,1.004],[.67,.972],[.8,.966,4.623],[.876,.963,4.472],[.905,.968,4.285]],[[0,1.103],[.45,1.103],[.626,1.108],[.72,1.113],[.79,1.115,4.6],[.851,1.1,4.47],[.88,1.06,4.375],[.905,.985,4.285]],black,GLOSS,{rows:2});
  for(let i=0;i<4;i++){const x=.6+i*.054;rear(k,[[x,1.012],[x+.043,1.012]],[[x,1.066],[x+.043,1.066]],red,glow,{lift:.008});}
  rear(k,[[.63,.984],[.68,.979],[.8,.978,4.62],[.866,.98,4.48]],[[.63,.992],[.655,.999],[.8,1.0,4.62],[.826,1.034,4.56],[.866,1.034,4.48]],white,[.9,.2,.2],{lift:.008});rear(k,[[.87,.98,4.468],[.885,.978,4.41],[.9,.984,4.31]],[[.87,1.066,4.468],[.885,1.045,4.4],[.9,.99,4.31]],red,glow,{lift:.008});
  drawTail(k,[[.066,.983],[.107,1.052],[.145,1.082],[.23,1.089],[.557,1.09],[.7,1.094],[.8,1.092,4.58],[.862,1.078,4.47]],.016,.006,red,LIT,{step:.08,lift:.005});drawTail(k,[[.056,1.084],[.002,.996]],t=>mix(.022,.013,t),.008,C.chrome,SATIN,{step:.05,lift:.005});};

 const drawSide=k=>{const {half,whole,on,trace}=k;
  // dark sills, a silver blade on them, dark plastic round the wheels
  flank(k,[[1.2,.228],[3.5,.228]],[[1.2,.36],...along(SILL,1.38,3.37,10),[3.5,.36]],plastic,MATTE,{rows:2,lift:.005,step:.2});
  flank(k,[[1.52,.333],[1.89,.334],[2.36,.348],[2.9,.362],[3.17,.366]],[[1.52,.338],[1.88,.367],[2.35,.387],[2.92,.409],[3.05,.398],[3.17,.37]],silver,SATIN,{rows:2,lift:.008,bulge:.008,step:.2});
  for(const s0 of AXLES){const n=k.detail>.8?22:14,rise=s0<1?[-1.72,1.76]:[-1.78,1.62],grid=[];for(let i=0;i<=n;i++){const a=mix(...rise,i/n);grid.push([[.0,-.03],[.0,.008],[.02,.013],[.066,.011],[.078,.001]].map(([r,up])=>{const g=ARCH-.004+r,{p,n:m}=on.side(s0+Math.sin(a)*g,Math.max(.2,R+Math.cos(a)*g));return add(p,m,up);}));}loft(half,grid,plastic,MATTE);}
  // windows: a dark frame with a bright line over it, three panes
  flank(k,[[1.49,1.164],[1.55,1.134],...along(BELT,1.62,3.9,12),[3.957,1.252]],BOW,black,GLOSS,{rows:4,lift:.003});
  const top=(a,b,down)=>[...BOW.filter(([s])=>s>a&&s<b)].map(([s,y])=>[s,y-down]);
  flank(k,[...along(BELT,1.68,2.548,4,.02),[2.58,1.33],[2.63,1.47],[2.655,1.548]],[[1.68,1.24],[1.77,1.292],[1.87,1.349],[1.97,1.401],[2.06,1.445],[2.145,1.481],[2.22,1.507],[2.3,1.528],...top(2.31,2.655,.025),[2.655,1.55]],tint,GLASS,{rows:5,lift:.006});
  flank(k,[...along(BELT,2.665,3.59,5,.02)],[[2.665,1.18],[2.72,1.36],[2.765,1.49],[2.79,1.546],...top(2.8,3.45,.024),[3.45,1.482],[3.51,1.42],[3.565,1.32],[3.59,1.2]],tint,GLASS,{rows:5,lift:.006});
  flank(k,[[3.5,1.478],[3.55,1.42],[3.6,1.32],[3.628,1.202],...along(BELT,3.66,3.89,3,.018),[3.93,1.262]],[[3.5,1.482],[3.55,1.466],[3.66,1.434],[3.75,1.398],[3.83,1.355],[3.89,1.308],[3.93,1.264]],tint,GLASS,{rows:4,lift:.006});
  trace('side',BOW,t=>.02*(1-.5*ease(.06,0,t)-.5*ease(.95,1,t)),.007,silver,SATIN,{step:.12,lift:.003});
  // gaps of the doors and the bonnet, handles, mirrors
  const gap=p=>trace('side',p,.008,.0012,black,RUBBER,{step:.09,lift:.003});gap([[1.545,1.13],[1.53,1.03],[1.495,.92],[1.48,.78],[1.475,.61],[1.49,.39]]);gap([[2.6,1.13],[2.592,.95],[2.585,.65],[2.585,.44]]);gap([[3.87,1.215],[3.85,1.13],[3.79,1.06],[3.735,1.0],[3.725,.93],[3.7,.85]]);
  trace('top',[.45,.55,.68,.82,.96,1.1,1.24].map((s,i)=>[k.edge(Z(s))[0]*mix(.985,.93,ease(0,6,i)),s]),.008,.0012,black,RUBBER,{step:.2,lift:.003});
  for(const [s,y] of [[2.425,.95],[3.58,.99]]){flank(k,[[s-.085,y-.004],[s-.03,y-.026],[s+.04,y-.026],[s+.085,y-.004]],[[s-.085,y],[s-.03,y+.022],[s+.04,y+.022],[s+.085,y]],p=>body(p).map(v=>v*.45),GLOSS,{lift:.003});const {p,n}=on.side(s,y);block(half,add(p,n,.022),[.016,.024,.2],.008,blue,PAINT,{turn:[.02,0,0],shape:([x,y,z],h)=>[x-.012*(z/h[2])**4,y,z]});}
  {const {p}=on.side(1.74,1.115);block(half,[p[0]+.035,p[1]+.02,p[2]],[.15,.03,.075],.014,black,GLOSS,{turn:[0,0,.35]});
   const c=[p[0]+.165,p[1]+.105,p[2]+.02],bow=(a,e)=>Math.sign(a)*Math.abs(a)**e,round=k.detail>.8?14:10,grid=[];for(let i=0;i<=round;i++){const a=-i/round*Math.PI*2;grid.push([-.5,-.46,-.32,-.1,.15,.34,.46,.5].map((u,j,l)=>{const w=(1-Math.abs(2*u)**3.4)**.42,out=mix(1,.82,ease(0,.5,u));return [c[0]+u*.235,c[1]+bow(Math.cos(a),.62)*.074*w*out+.012*u,c[2]+bow(Math.sin(a),.62)*(Math.sin(a)>0?.085:.05)*w-.05*(u+.5)**2];}));}loft(half,grid,p=>p[1]<c[1]-.048?black:blue,PAINT);
   block(half,[c[0]-.005,c[1],c[2]-.063],[.17,.1,.01],.004,SKY,GLASS,{turn:[0,.17,0]});}
  // spoiler: the roof runs on over the rear window, dark underneath, with the third brake light; a small fin on the roof; the floor
  {const lip=line([[0,1.527,4.292],[.18,1.526,4.283],[.34,1.519,4.258],[.46,1.508,4.222],[.55,1.494,4.18],[.62,1.47,4.13]]),n=k.detail>.8?9:6,roof=[],under=[];for(let i=0;i<=n;i++){const x=.62*(i/n)**.85,wide=x/(1-CABIN(4.2)[0]),[y,s]=lip(x),a=on.top(wide,3.96+.05*(i/n)),q=on.top(wide,mix(4.2,4.115,(i/n)**2)),b=[wide,y,Z(s)],m=k=>add(a.p.map((v,j)=>mix(v,b[j],k)),[0,1,0],.012*Math.sin(k*Math.PI)*(1-(i/n)**3)+.002);
    roof.push([a.p,m(.3),m(.65),m(.9),b,[wide,y-.012,Z(s)-.001]]);under.push([[wide,y-.012,Z(s)-.001],[wide,y-.03,Z(s)+.03],add(q.p,q.n,.003)]);}
   loft(half,roof.reverse(),blue,PAINT);loft(half,under.reverse(),black,GLOSS);block(whole,[0,1.509,Z(4.281)],[.36,.013,.02],.005,red,[.9,0,.4]);
   const f=on.top(0,3.78).p;block(whole,[0,f[1]+.026,f[2]],[.034,.075,.17],.014,blue,PAINT,{n:3,shape:([x,y,z],h)=>[x*(1-.5*(y/h[1]+1)/2),y,(z+.02)*(1-.62*(y/h[1]+1)/2)-(y+h[1])*.55]});}
  block(whole,[0,.275,0],[1.56,.06,L-.75],.02,black,RUBBER,{n:4,shape:([x,y,z],h)=>[x*(1-.16*ease(.4,1,Math.abs(z)/h[2])),y,z]});};

 const count=o=>[o.position.length,o.index.length],cutBack=(o,[p,i])=>{for(const key of ['position','normal','colour','finish'])o[key].length=p;o.index.length=i;};let kept=null;
 return {name:'VF8',L,W:1.93,H:1.655,wheels:AXLES,r:R,nose:.94,cowl:[1.22,1.15],top:1.95,peak:2.5,end:[4.1,1.525],tail:[4.58,1.16],belt:[1.07,1.115],foot:.265,crown:.8,lean:1.1,colour:NAVY,plate:[.55,.595],clad:{sill:0,lip:-1},
 plan:[[0,0],[.2,.003],[.36,.012],[.5,.034],[.6,.064],[.7,.112],[.79,.178],[.87,.262],[.925,.36],[.955,.48],[.975,.66],[.99,.95],[1,1.4],[1,2.4],[1,L-1.9],[.998,L-1.4],[.99,L-1],[.975,L-.65],[.95,L-.4],[.915,L-.24],[.85,L-.125],[.72,L-.055],[.5,L-.016],[.25,L-.004],[0,L]],
 face:skin,
 flanks:k=>{const {top,side,across}=k,real=f=>p=>{const q=move(p);return f(Math.abs(q[0]),S(q[2]),p);};side.paint(null,body,PAINT);
  // windscreen with a dark border, glass roof, rear window with dark fins beside it
  const foot=x=>1.235+.07*(x/.82)**2,head=x=>1.86+.17*(x/.64)**2,post=(x,s,p)=>(across(p[0],p[2])-mix(.965,.905,ease(1.3,2,s)))*.75;
  top.paint(real((x,s,p)=>Math.max(foot(x)+.03-s,s-head(x)+.035,post(x,s,p)+.03)),tint,GLASS);top.paint(real((x,s,p)=>Math.max(foot(x)-.03-s,s-head(x),post(x,s,p))),black,GLOSS);
  const roof=shapeOf(soften([[-.2,2.16],[.5,2.19],[.5,3.52],[-.2,3.55]],.07));top.paint(real((x,s)=>roof(x,s)),DARK.map((v,i)=>mix(v,SKY[i],.25)),GLASS);
  const back=shapeOf(soften([[-.2,4.17],[.3,4.17],[.5,4.165],[.6,4.215],[.655,4.32],[.678,4.44],[.35,4.525],[-.2,4.55]],.03)),fins=shapeOf([[-.2,4.12],[.72,4.12],[.72,4.2],[.685,4.33],[.695,4.44],[.35,4.538],[-.2,4.563]]);top.paint(real((x,s)=>back(x,s)+.012),tint,GLASS);top.paint(real((x,s)=>fins(x,s)),black,GLOSS);
  top.paint(null,blue,PAINT);kept=[count(k.half),count(k.whole)];},
 // the common seams, handles, mirrors and spoiler give way to this car's own
 extras:k=>{cutBack(k.half,kept[0]);cutBack(k.whole,kept[1]);drawFace(k);drawTailSide(k);drawSide(k);reshape(k);}};};
// VF9: a long three-row SUV with a high square bonnet and a flat roof. Behind the rear door a post in the body colour rises to
// meet its other half, which comes down from the roof; the glass behind it runs on round the tail. A line of light with a V in
// it at both ends. The measures were read off photographs, with the wheels as the yardstick.
MODELS.vf9=()=>{
 const SATIN=hue('#b4bac0'),SMOKE=hue('#59626a'),PALE=hue('#d9dee2'),RED=hue('#d2121e'),WINE=hue('#7a1018'),AMBER=hue('#c8571a'),STEP=hue('#2a2c30');
 // from point to point in straight lines
 const steps=p=>v=>{let i=1;while(i<p.length-1&&p[i][0]<v)i++;const [a,b]=[p[i-1],p[i]];return mix(a[1],b[1],clamp((v-a[0])/(b[0]-a[0])));},blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 // The nose: under a brow a panel at each corner lies back behind an upright slot, and a lip stands out below. The tail: the bumper
 // and the band with the lamps stand out over the gate. FOLDS are the narrow faces between; their edges stay sharp.
 const inX=steps([[.52,0],[.7,.8],[.86,1],[1.005,1],[1.045,0]]),browX=steps([[.52,0],[.72,1],[1.05,1],[1.17,0]]),lipX=steps([[1,1],[1.17,0]]),lipY=steps([[.43,.034],[.497,0]]),inY=steps([[.43,0],[.497,1.2],[.852,.72],[.88,0]]),browY=steps([[.852,0],[.88,.012],[1,0]]),midY=steps([[.72,0],[.88,.012],[1,0]]),outY=steps([[.33,0],[.45,.02],[.672,.022],[.704,0],[.888,0],[.912,.016],[1.13,0]]);
 const FOLDS=[[[.43,.497],[.852,.88]],[[.672,.704],[.888,.912]]];
 const relief=(k,q,y)=>{const e=k.shape.long-q;return q<1.17?lipY(y)*lipX(q)+mix(midY(y),browY(y),browX(q))-.04*inX(q)*inY(y):e<1.3?outY(y)*steps([[1.18,1],[1.33,0]])(e):0;};
 // Drawings unrolled round the corners: metres along the body from the middle of the nose (bow) or of the tail (stern), and the height.
 const unroll=k=>{const {shape:{long,at,where},on,wall,Z}=k,e=.005;
  on.bow=(q,y,fold)=>{q=clamp(q,0,long);const s=at(q);y=clamp(y,s[3],s[6]);const w=wall(q,y<=s[4]?(y-s[3])/(s[4]-s[3]):1+(y-s[4])/(s[6]-s[4])),d=relief(k,q,y),dq=(relief(k,q+e,y)-relief(k,q-e,y))/2/e;
   // at the edge of a fold: the slope of the face it is asked for
   const f=FOLDS[+(q>long/2)].find(([a,b])=>y>a-1e-4&&y<b+1e-4);let up=e,down=e;if(f){if(fold){up=clamp(f[1]-y,0,e);down=e-up<1e-9?clamp(y-f[0],0,e):e;}else if(y*2>f[0]+f[1])down=0;else up=0;}
   const dy=(relief(k,q,y+up)-relief(k,q,y-down))/(up+down);if(!d&&!dq&&!dy)return w;const n=w.n,a=norm(cross([0,1,0],n)),b=cross(n,a);return {p:add(w.p,n,d),n:norm(add(add(n,a,-dq),b,-dy))};};
  on.stern=(q,y)=>on.bow(long-q,y);k.bow=p=>{const f=shapeOf(p);return ([,y],{a})=>f(a,y);};k.stern=p=>{const f=shapeOf(p);return ([,y],{a})=>f(long-a,y);};
  k.bowAt=s=>where(2,Z(s),0,long*.4);k.sternAt=s=>long-where(2,Z(s),long*.6,long);k.skin=p=>k.colour.map(v=>v*mix(.86,1,ease(.25,.6,p[1])));
  // A line has its points where the net under it has its columns, so that it stays clear of the skin with as few as possible.
  k.line=(place,p,width,high,colour,finish,o)=>{const out=[p[0]];for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],ts=(k.columns[place]||[]).map(q=>(q-a[0])/(b[0]-a[0])).filter(t=>t*Math.abs(b[0]-a[0])>.04&&(1-t)*Math.abs(b[0]-a[0])>.04).sort((x,y)=>x-y);for(const t of [...ts,1])out.push([mix(a[0],b[0],t),mix(a[1],b[1],t)]);}k.trace(place,out,width,high,colour,finish,{step:9,...o});};};
 // A piece of the body with a net of its own, painted from the inside out like the rest. `under` tells where it runs on beneath its neighbour.
 const patch=(k,qs,ys,under)=>{const o=net(k.on.bow,qs,ys),{V}=o;for(const v of V)if(under(v))v.p=add(v.p,v.n,-.01);let rest=o.T;
  const paint=(f,colour,finish)=>{let a=rest;if(f)[a,rest]=o.split(rest,f);else rest=[];o.lay(k.half,a,colour,finish);};
  // the narrow faces first, each with its own light, then all the rest
  const skin=()=>{for(const [lo,hi] of FOLDS[+(qs[0]>1)]){const [a,b]=o.split(rest,([,y],v)=>Math.max(lo-v.b,v.b-hi)),keep=new Map();rest=b;for(const t of a)for(const i of t)if(!keep.has(i)){keep.set(i,V[i].n);V[i].n=k.on.bow(V[i].a,V[i].b,true).n;}o.lay(k.half,a,k.skin,PAINT);for(const [i,n] of keep)V[i].n=n;}paint(null,k.skin,PAINT);};return {paint,skin};};
  // glass that takes a little of the sky, more towards the top
 const glass=([,y])=>blend(DARK,SKY,.12+.2*ease(1.2,1.62,y));
 const TOP=1.6,ROOF=4.82;let roofTop=null,flank=null;
 return {name:'VF9',L:5.12,W:2,H:1.705,wheels:[.92,4.07],r:.39,nose:1.095,cowl:[1.3,1.222],top:2.1,peak:2.6,end:[ROOF,1.57],tail:[5.045,1.24],belt:[1.2,1.262],foot:.275,crown:.7,lean:.86,ridge:.016,
  colour:'#17191d',plate:[.63,.785],clad:{colour:'#131416',sill:.1,lip:-.01,finish:GLOSS},rearSide:1.02,doors:[1.52,2.66,3.68],handles:'#b9bec4',
  panes:k=>{const top=s=>k.roofLine(s)-.058;return [soften([[1.63,1.222],[1.8,top(1.8)],[2.05,top(2.05)],[2.6,top(2.6)],[2.62,1.24]],.02),
    soften([[2.71,1.242],[2.7,top(2.7)],[3.2,top(3.2)],[3.85,top(3.85)],[3.975,1.445],[3.96,1.41],[3.74,1.27]],.02),
    soften([[4.2,1.425],[4.37,top(4.37)],[4.78,top(4.78)],[5.2,1.5],[5.2,1.27],[4.37,1.28]],.02)];},
  frames:k=>{const top=s=>k.roofLine(s)-.04,over=s=>k.roofLine(s)+.05;return [soften([[1.5,1.186],[1.66,top(1.66)],[2,top(2)],[2.7,top(2.7)],[3.3,top(3.3)],[3.87,top(3.87)],[4.01,1.46,.03],[4.18,1.46,.03],[4.36,top(4.36)],[4.8,top(4.8)],[4.84,over(4.84)],[5.2,1.5],[5.2,1.25],[4.35,1.258,.04],[4.18,1.39,.03],[4.01,1.39,.03],[3.76,1.249,.05]],.02)];},
  face:k=>{unroll(k);const {side,line,bowAt,bow}=k,fine=k.detail>.8,end=bowAt(.455),tip=bowAt(.44);
   side.cut((_,{a})=>a-end+.004);
   const qs=fine?[0,.075,.14,.27,.4,.53,.6,.69,.78,.87,.94,1.005,1.045,1.1,end,end+.02]:[0,.075,.14,.5,.72,.87,1.005,1.045,end,end+.02],p=patch(k,qs,fine?[.1,.34,.43,.497,.6,.72,.852,.88,.906,.95,1.005,1.045,1.075,TOP]:[.1,.34,.43,.497,.66,.852,.88,.906,.96,1.03,TOP],v=>v.a>end+.005);k.columns={bow:qs.filter(q=>q>.3&&q<=end&&q!==1.045)};
   // headlamp: pale outside, dark towards the middle of the car
   p.paint(bow([[.66,.972],[.642,1.04],[tip-.05,1.07],[tip-.08,1.03],[.98,.995],[.86,.982]]),p=>blend(SMOKE,PALE,ease(.62,.86,p[0])),LENS);
   p.paint(bow(soften([[.572,2],[tip+.01,2],[tip-.004,1.062],[tip-.09,1.006],[.93,.968],[.65,.926],[.63,.94]],.01)),C.black,GLOSS);
   // the dark band under the bonnet, the V, the slots and the mouth
   p.paint(bow([[-2,1.018],[.508,1.018],[.572,.912],[-2,.912]]),C.black,RUBBER);p.paint(bow([[-2,2],[.51,2],[.578,.906],[-2,.906]]),C.black,GLOSS);p.paint(bow([[-2,.95],[.078,.95],[.06,.86],[-2,.86]]),C.black,GLOSS);
   p.paint(bow([[1.005,.88],[1.045,.88],[1.045,.43],[1.005,.43]]),C.black,MATTE);
   p.paint(bow([[-2,.61],[.47,.61],[.6,.445],[.6,.34],[-2,.34]]),C.black,MATTE);p.paint(([,y])=>y-.34,C.black,MATTE);p.skin();
   line('bow',[[0,2],[.55,2],[tip,2]],.014,.003,C.black,RUBBER);
   line('bow',[[.55,1.043],[.25,1.04],[.175,1.028],[.12,.985],[.058,.905]],.034,.014,C.lamp,LIT);
   line('bow',[[.61,1.054],[tip-.03,1.072]],.02,.008,C.lamp,LIT);
   for(const q of [.7,.8])line('bow',[[q,.99+(q-.7)*.1],[q+.055,.995+(q-.7)*.1]],.03,.006,C.lamp,LIT);
   line('bow',[[.585,1.03],[.632,.925]],.016,.01,SATIN,CHROME);
   line('bow',[[.62,.902],[.135,.9],[.075,.848],[0,.846]],.014,.008,SATIN,CHROME);
   line('bow',[[.05,1.05],[0,.94]],.022,.016,C.chrome,CHROME);
   line('bow',[[1.05,.872],[1.05,.505]],.014,.007,SATIN,CHROME);
   // the frame of the mouth
   line('bow',[[1.08,.4],[.72,.41],[.29,.42],[.235,.4],[.215,.355]],.024,.014,C.chrome,CHROME);
   line('bow',[[1.08,.348],[.215,.345]],.016,.012,C.chrome,CHROME);},
  back:k=>{const {side,line,sternAt,stern,shape:{long}}=k,fine=k.detail>.8,end=sternAt(4.55),tip=sternAt(4.61),turn=sternAt(4.76),e=sternAt(5),cols=fine?[0,.065,.12,.26,.4,.52,.65,.76,.87,.97,1.06,turn,tip,end,end+.02]:[0,.065,.12,.4,.77,.92,1.06,tip,end,end+.02];
   side.cut(([,y],{a})=>Math.max(y-1.17+.004,long-a-end+.004));
   k.columns.stern=cols.filter(q=>q>.3&&q<=end);const p=patch(k,cols.map(v=>long-v).reverse(),fine?[.1,.38,.45,.56,.672,.704,.8,.888,.912,1.015,1.063,1.1,1.137,1.17,1.19]:[.1,.38,.45,.672,.704,.888,.912,1.015,1.063,1.137,1.17,1.19],v=>v.a<long-end-.005||v.b>1.18);
   p.paint(stern([[.4,1.063],[.4,1.137],[turn,1.137],[tip,1.07],[tip,1.063]]),p=>blend(C.black,RED,ease(.42,.84,p[0])),[.9,0,.3]);
   p.paint(stern([[-2,1.137],[.4,1.137],[.4,1.063],[-2,1.063]]),C.black,GLOSS);p.paint(stern([[-2,1.08],[.115,1.08],[.065,1.015],[-2,1.015]]),C.black,GLOSS);
   p.paint(stern([[.55,.506],[e-.03,.506],[e+.02,.478],[e-.03,.452],[.6,.452]]),WINE,[.9,0,.1]);p.paint(([,y])=>y-.38,C.black,MATTE);p.skin();
   line('stern',[[turn-.01,1.114],[.8,1.116],[.2,1.118],[.14,1.11],[.062,1.036]],.026,.01,RED,LIT);
   line('stern',[[.042,1.118],[0,1.04]],.018,.014,C.chrome,CHROME);
   line('stern',[[0,.514],[.52,.514]],.022,.012,C.chrome,CHROME);
   line('stern',[[.5,.514],[e-.04,.514],[e+.045,.478],[e-.03,.443],[.585,.443],[.5,.514]],.02,.013,C.chrome,CHROME);
   // rear window: from the spoiler down to a level ledge, and out to the corners
   const {top,across,S}=k,lip=x=>4.84-.03*(x/.7)**2,pane=(f,colour)=>{const a=top.cut(f),{V}=top.o;for(const t of a)for(const i of t)V[i].n=norm([.42*V[i].p[0]**3+.1*V[i].p[0],.5,-.86]);top.o.lay(k.half,a,colour,GLASS);};
   pane(([x,y,z])=>Math.max(1.268-y,lip(x)+.03-S(z),(across(x,z)-.97)*.75),glass);pane(([x,y,z])=>Math.max(1.248-y,lip(x)-S(z)),C.black);},
  // The spoiler carries the line of the roof on over the window: it is laid on a plane of its own.
  flanks:k=>{const {side:{o},S,shape:{at,long},car:{wheels,r},arch}=k;for(const v of o.V){const s=S(v.p[2]),near=Math.min(...wheels.map(w=>Math.abs(Math.hypot(s-w,v.p[1]-r)-arch)));if(near>.24||v.b>1||v.p[0]<.6)continue;
   const [,,,lo,hi,d]=at(v.a),a=at(Math.max(0,v.a-.03)),b=at(Math.min(long,v.a+.03)),t=2.2*d/.5*Math.max(0,(v.b-.5)/.5)**1.2-2*.075/.45*Math.max(0,1-v.b/.45),n=norm([a[2]-b[2],0,b[1]-a[1]]);n[1]=t/(hi-lo);v.n=norm(blend(v.n,norm(n),ease(.24,.13,near)));}},
  lids:k=>{const {on,Z,trace,colour}=k,fine=k.detail>.8;
   // the bonnet: a raised middle between two creases
   trace('top',[[.5,.16],[.535,.5],[.575,.85],[.61,1.18]],.026,.005,colour,PAINT,{step:fine?.18:9});
roofTop=on.top;flank=on.side;const clear=({p,n})=>({p:add(p,n,.0035),n});on.wing=x=>{const {p,n}=roofTop(x,4.7),s=4.825-.012*(x/.72)**2;return {p:[x,p[1]-.115*(s-4.7)-.012-.02*ease(.6,.72,x),Z(s)],n:norm([n[0]*.7,1,-.13])};};on.top=(x,s)=>s>ROOF-.05?on.wing(x/(k.h*.64)*.72):clear(roofTop(x,s));on.side=(s,y)=>clear(flank(s,y));},
  extras:k=>{const {half,trace,on,colour,car:{wheels,r},arch}=k,fine=k.detail>.8;on.top=roofTop;on.side=flank;
   // its underside, in through the glass
   {const n=fine?7:5,rows=Array.from({length:n+1},(_,i)=>{const x=.72*i/n,w=on.wing(x),t=1-x/.72,wide=.1*(1-.45*(1-t)**3);return [[x,w.p[1]-.13*wide+.001,w.p[2]-wide+.003],add(roofTop(x,4.79).p,[0,1,0],-.07)].map(p=>put(half,p,[0,-1,0],C.black,RUBBER));});for(let i=0;i<n;i++){const [a,b]=rows[i],[c,d]=rows[i+1];half.index.push(a,c,b,b,c,d);}}
   // broad lips round the wheels, a reflector on the front one, chrome along the sills and a step under it
   const m=fine?22:10;for(const s of wheels)trace('side',Array.from({length:m+1},(_,i)=>{const a=(i/m*2-1)*1.7;return [s+Math.sin(a)*(arch+.052),r+Math.cos(a)*(arch+.052)];}),.106,.013,colour,PAINT,{across:fine?3:2,step:9});
   trace('side',[[.481,.63],[.444,.54],[.425,.45]],.026,.006,AMBER,LENS,{lift:.013,step:9});
   trace('side',[[1.47,.372],[2.1,.374],[2.8,.377],[3.5,.38]],.046,.012,C.chrome,CHROME,{step:9});
   trace('side',[[4.095,1.398],[4.095,1.452]],.024,.007,SATIN,CHROME,{step:9});
   moulding(half,[1.44,1.5,3.5,3.56].map((s,i)=>({p:[i%3?.965:.945,.27,k.Z(s)],n:norm([.35,1,0])})),t=>t>.1&&t<.9?.13:.09,.03,STEP,MATTE,{across:3});
   const bar=fine?[2.3,2.36,2.5,2.9,3.4,3.9,4.35,4.55,4.62]:[2.3,2.38,2.9,3.7,4.5,4.62];rod(half,bar.map((s,i)=>{const {p}=on.top(.735,s),j=Math.min(i,bar.length-1-i);return [p[0],p[1]+(j===0?-.006:j===1?.026:.036),p[2]];}),.014,SATIN,CHROME,fine?6:4);}};};
// CX-5: a long bonnet, the cabin set back, a shield-shaped grille on a broad silver wing, slim lamps far round the corners.
// Its measures were taken from photographs of the real car; `s` counts metres back from the front bumper.
MODELS.cx5=()=>{const L=4.575,W=1.845;
 // The outline from above, and what belongs to each place along it: foot, waist (height, inset), roof edge (height, inset).
 const plan=[[0,0],[.2,.004],[.37,.02],[.5,.045],[.6,.08],[.695,.13],[.77,.19],[.845,.27],[.905,.36],[.952,.47],[.98,.6],[.995,.78],[1,1],[1,1.2],[1,1.4],[1,1.5],[1,1.6],[1,1.7],[1,1.8],[1,1.95],[1,2.1],[1,2.3],[1,2.6],[1,2.9],[1,3.2],[.998,3.45],[.99,3.7],[.978,3.88],[.965,4],[.95,4.1],[.93,4.2],[.905,4.28],[.87,4.36],[.81,4.43],[.7,4.49],[.55,4.53],[.33,4.56],[.14,4.571],[0,L]];
 const foot=line([[0,.29],[.45,.25],[.9,.26],[3.6,.26],[4,.285],[4.3,.34],[L,.36]]),waist=line([[0,.78,.012],[.25,.8,.02],[.55,.89,.04],[.85,.98,.06],[1.12,1.04,.08],[1.4,1.095,.11],[1.65,1.13,.13],[2.47,1.165,.14],[3.35,1.2,.155],[3.75,1.2,.15],[4.1,1.165,.1],[4.3,1.115,.055],[4.45,1.08,.03],[L,1.065,.02]]),
  roof=line([[0,.875,.03],[.08,.868,.035],[.2,.887,.05],[.28,.912,.065],[.4,.952,.08],[.55,1.0,.095],[.7,1.04,.105],[.85,1.075,.11],[1,1.105,.12],[1.12,1.127,.125],[1.28,1.15,.133],[1.43,1.17,.145],[1.5,1.2,.165],[1.58,1.262,.19],[1.65,1.338,.225],[1.735,1.422,.258],[1.865,1.492,.283],[1.97,1.542,.298],[2.11,1.588,.3125],[2.25,1.618,.32],[2.5,1.638,.323],[2.8,1.642,.323],[3.05,1.634,.323],[3.2,1.625,.323],[3.45,1.602,.323],[3.6,1.585,.323],[3.82,1.558,.318],[3.94,1.528,.305],[4.06,1.468,.275],[4.13,1.418,.25],[4.2,1.352,.21],[4.27,1.295,.175],[4.33,1.258,.148],[4.4,1.232,.12],[4.5,1.212,.095],[L,1.203,.085]]);
 plan.map=f=>[...plan].map(p=>{const o=f(p);if(o.length===7){const s=p[1];o[2]=foot(s)[0];[o[3],o[4]]=waist(s);[o[5],o[6]]=roof(s);}return o;});
 const plastic=hue('#303236'),silver=[.9,.45,0],ring=(x,y,a,b,n=16)=>Array.from({length:n+1},(_,i)=>{const w=Math.PI*(.5-i/n);return [Math.max(0,x+a*Math.cos(w)),y+b*Math.sin(w)];}),oval=(x,y,a,b=a,n=14)=>Array.from({length:n},(_,i)=>[x+a*Math.cos(i/n*Math.PI*2),y+b*Math.sin(i/n*Math.PI*2)]),any=(...f)=>p=>Math.min(...f.map(g=>g(p)));
 // a small pane on nose or tail
 const pane=(o,at,points,lift,colour,finish,back)=>{const n=points.length,c=[0,1].map(j=>points.reduce((a,p)=>a+p[j]/n,0)),b=o.position.length/3;for(const p of [c,...points]){const s=at(...p);put(o,add(s.p,s.n,lift),s.n,colour,finish);}for(let i=0;i<n;i++){const u=b+1+i,v=b+1+(i+1)%n;o.index.push(b,...back?[v,u]:[u,v]);}};
 // Folds in the sheet metal: nothing moves, the strips on both sides of a line only face another way, so the light breaks there.
 // The line: [place along, height or width]; a strip: [side of the line, its width, how far it turns].
 const fold=(k,net,path,along,axis,strips,[in0,in1])=>{const {half,colour}=k,{o}=net,at=line(path),from=path[0][0],to=path.at(-1)[0],tone=p=>colour.map(v=>v*mix(.86,1,ease(.25,.6,p[1])));
  for(const [sign,wide,turn] of strips){const off=(p,v)=>sign*(p[axis]-at(along(p,v))[0]),room=wide<.1?.1:0,seen=new Map(),[near,far]=o.split(net.cut((p,v)=>{const a=along(p,v),d=off(p,v);return Math.max(from-a,a-to,-d,d-wide-room);}),(p,v)=>off(p,v)-wide);
   o.lay(half,far,tone,PAINT);for(const t of near)for(const i of t){let b=seen.get(i);if(b===undefined){const v=o.V[i],a=along(v.p,v),n=[...v.n];n[axis]+=turn*(1-clamp(off(v.p,v)/wide))**1.3*(in0?ease(from,from+in0,a):1)*(in1?ease(to,to-in1,a):1);seen.set(i,b=put(half,v.p,norm(n),tone(v.p),PAINT));}half.index.push(b);}}};
 return {name:'CX5',L,W,H:1.68,wheels:[.915,3.615],r:.36,nose:.905,cowl:[1.35,1.14],top:2.17,peak:2.75,end:[3.97,1.582],tail:[4.46,1.215],belt:[1.09,1.17],doors:[1.54,2.56,3.495],ridge:0,rearSide:1,colour:'#8f0f1d',plate:[.475,.925],plan,
 clad:{colour:'#303236',sill:line([[0,.355],[.5,.355],[1.3,.4],[3.2,.42],[4,.47],[L,.47]]),lip:.095,finish:MATTE},
 panes:k=>{const top=s=>k.roofLine(s)-.075;return [soften([[1.7,1.16],[1.86,top(1.86)],[2.1,top(2.1)],[2.5,top(2.5)],[2.46,1.185]],.02),soften([[2.64,1.19],[2.72,top(2.72)],[3.26,top(3.26)],[3.35,1.22]],.02),soften([[3.49,1.233],[3.35,top(3.35)],[3.6,top(3.6)],[3.775,1.43],[3.72,1.238]],.02)];},
 frames:k=>{const top=s=>k.roofLine(s)-.05;return [soften([[1.6,1.135],[1.8,top(1.8)],[2.05,top(2.05)],[2.4,top(2.4)],[2.8,top(2.8)],[3.3,top(3.3)],[3.6,top(3.6)],[3.8,1.45],[3.75,1.215]],.02)];},
 face:k=>{const {side,nose,flank,trace,half,on}=k,glass=hue('#8d98a1');
  // lamps: two bright hooks in a dark slit that runs on round the corner
  side.paint(any(nose([[.47,.835],[.6,.848],[.7,.869],[.745,.879],[.773,.885],[.87,.9],[.87,.82],[.84,.806],[.8,.796],[.76,.788],[.7,.785],[.6,.787],[.512,.792]],.33),flank([[.28,.874],[.34,.885],[.42,.896],[.52,.907],[.63,.915],[.57,.88],[.5,.845],[.42,.813],[.34,.797],[.28,.79]])),C.black,GLOSS);
  for(const p of [[[.595,.814],[.657,.815],[.657,.843],[.595,.838]],[[.708,.809],[.772,.812],[.777,.862],[.708,.853]]])pane(half,on.nose,soften(p,.012,true,2),.005,glass,LENS);
  trace('nose',[[.56,.803],[.66,.802],[.679,.812],[.682,.848]],.014,.009,C.lamp,LIT,{step:.03});trace('nose',[[.7,.796],[.775,.796],[.796,.81],[.8,.866]],t=>mix(.014,.024,t),.01,C.lamp,LIT,{step:.03});
  // grille: a dark shield full of short dashes, the ring in the middle
  side.paint(nose([[0,.873],[.2,.87],[.33,.858],[.42,.842],[.475,.827],[.505,.795],[.487,.777],[.47,.72],[.452,.67],[.425,.62],[.39,.595],[.3,.584],[.2,.575],[.1,.567],[0,.563]]),C.black,[.25,0,0]);
  {const fine=k.detail>.8,step=fine?.026:.042,n=fine?10:6,wide=line([[.58,.3],[.6,.385],[.625,.425],[.7,.458],[.78,.482],[.8,.485],[.825,.45],[.842,.39],[.86,.28]]);for(let i=0;i<n;i++){const y=.605+i*step,end=wide(y)[0];for(let x=(i%2)*.0375+.02;x<end-.02;x+=.075){if(Math.hypot(x/.1,(y-.775)/.078)<1)continue;const b=Math.min(x+.047,end);if(b-x>.012)trace('nose',[[x,y],[b,y]],fine?.01:.014,.004,hue('#6d7278'),[.7,.4,0]);}}}
  trace('nose',ring(0,.775,.076,.057),.015,.012,C.chrome,CHROME,{step:1,lift:.006});trace('nose',[[.069,.801],[.045,.797],[.02,.783],[0,.763]],.013,.01,C.chrome,CHROME,{step:.03,lift:.006});
  // the wing: broad under the lamps, a thin bright line below the grille
  side.paint(nose([[.3,.7],[.3,.58],[.38,.585],[.44,.594],[.48,.612],[.515,.645],[.55,.69],[.585,.735],[.61,.765],[.61,.787],[.45,.787]]),C.chrome,silver);
  trace('nose',[[0,.558],[.1,.562],[.2,.57],[.3,.579],[.39,.59],[.44,.601],[.48,.622],[.515,.655],[.55,.7],[.585,.745],[.61,.77],[.64,.781],[.69,.784]],t=>mix(.02,.018,t)*(1-.8*t**12),.008,C.chrome,silver);
  // the dark slot low in the bumper, the lip under it
  side.paint(nose([[0,.5],[.35,.492],[.45,.48],[.52,.455],[.57,.42],[.62,.38],[.5,.382],[0,.378]]),C.black,MATTE);
  side.paint(nose([[0,.378],[.5,.382],[.62,.38],[.64,.35],[.5,.3],[.3,.25],[0,.25]]),hue('#80848a'),[.6,.25,0]);},
 back:k=>{const {side,tail,flank,trace,seam,half,on,detail,roofLine}=k,lit=hue('#ff2430');
  // lamps: two round lights each
  side.paint(any(tail([[.44,1.137],[.6,1.152],[.8,1.165],[.9,1.165],[.9,1.07],[.8,1.05],[.74,1.055],[.62,1.082],[.5,1.107]],.34),flank([[3.96,1.153],[4.1,1.16],[4.32,1.167],[4.32,1.06],[4.24,1.075],[4.1,1.11]])),hue('#4d070e'),GLOSS);
  for(const [x,y,r] of [[.605,1.117,.023],[.735,1.107,.036]]){pane(half,on.tail,oval(x,y,r),.003,hue('#c01420'),[.9,0,.35],true);trace('tail',oval(x,y,r),.015,.008,lit,LIT,{closed:true,step:1,lift:.002});}
  trace('tail',ring(0,1.138,.064,.05),.013,.01,C.chrome,CHROME,{step:1,lift:.003});trace('tail',[[.058,1.161],[.036,1.158],[.016,1.146],[0,1.128]],.011,.008,C.chrome,CHROME,{step:.03,lift:.003});
  // black fins beside the rear window
  side.paint(flank([...[3.99,4.06,4.13,4.2,4.27,4.34,4.44].map(s=>[s,roofLine(s)+.06]),[4.44,1.19],[4.34,1.2],[4.28,1.235],[4.2,1.3],[4.1,1.385],[4.02,1.445]]),C.black,GLOSS);
  // the hatch, the dark lower bumper with its pipes
  side.paint(tail([[0,.597],[.56,.597],[.6,.585],[.66,.53],[.76,.495],[.95,.475],[.95,.2],[0,.2]],.55),plastic,MATTE);
  trace('tail',[[.62,.557],[.75,.552]],.032,.006,lit,[.9,0,.1]);seam('tail',[[0,.7],[.55,.7],[.62,.727],[.68,.79],[.715,.9],[.735,1.035]]);
  {const n=detail>.8?14:10,z=on.tail(.585,.385).p[2],b=half.position.length/3,rim=[[.041,.08,C.chrome,CHROME,1,0],[.041,-.018,C.chrome,CHROME,1,0],[.036,-.024,C.chrome,CHROME,.3,-1],[.031,-.018,C.chrome,CHROME,-.5,-1],[.031,-.018,C.black,RUBBER,-1,0],[.029,.04,C.black,RUBBER,-1,0],[0,.04,C.black,RUBBER,0,-1]],m=rim.length;
   for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(const [r,d,col,fin,u,w] of rim)put(half,[.585+r*c,.385+r*s,z+d],[u*c,u*s,w],col,fin);if(i)for(let j=0;j<m-1;j++){const q=b+(i-1)*m+j;half.index.push(q,q+m,q+1,q+1,q+m,q+m+1);}}}},
 // the bumpers and the hatch are folded: a shelf over the slot, a hollow for the plate, a ledge under it
 flanks:k=>{const {side,shape,Z}=k,q=(w,a,y)=>(w==='side'?shape.onSide(Z(a),y):w==='nose'?shape.onNose(a,y):shape.onTail(a,y))[0],round=(w,p)=>p.map(([a,y,v=w])=>[q(v,a,y),y]).sort((a,b)=>a[0]-b[0]),along=(p,v)=>v.a;
  fold(k,side,round('nose',[[.27,.553],[.4,.572],[.5,.583],[.6,.578],[.68,.545],[.76,.48],[.83,.425]]),along,1,[[1,.16,-.35],[-1,.13,.6]],[.06,.2]);
  fold(k,side,round('tail',[[0,1.047],[.2,1.045],[.35,1.035],[.42,1.01],[.5,.935],[.57,.885]]),along,1,[[1,.045,-.8],[-1,.1,.15]],[.12,0]);
  fold(k,side,round('tail',[[0,.79],[.3,.79],[.55,.792],[.7,.8],[.8,.812]]),along,1,[[1,.07,.8],[-1,.08,-.3]],[.15,0]);},
 // the plastic below the windscreen, the folds of the bonnet, room for the spoiler
 lids:k=>{const {top,across,Z,S,on,edge}=k,foot=x=>.17*(x/.85)**2,at=on.top;top.paint(([x,,z])=>Math.max(z-Z(1.25+foot(x)*1.1),Z(1.36+foot(x))-z,(across(x,z)-.93)*.75),C.black,MATTE);
  fold(k,top,[[.115,.47],[.35,.53],[.55,.58],[.8,.63],[1,.655],[1.24,.68]],p=>S(p[2]),0,[[1,.13,.3],[-1,.13,-.1]],[.1,.25]);
  k.top0=at;on.top=(x,s)=>{const o=at(Math.min(x,edge(Z(s))[0]*.95),s);return s>3.85?{p:add(o.p,[0,-.07,0]),n:o.n}:o;};},
 extras:k=>{const {trace,seam,whole,half,on,Z,colour,detail}=k;on.top=k.top0;trace('side',[[1.62,1.128],[2.5,1.168],[3.4,1.213],[3.7,1.222],[3.765,1.26],[3.81,1.45]],.014,.007,C.chrome,CHROME);
  // the spoiler carries the roof on over the rear window
  {const n=detail>.8?9:6,end=.575,b=half.position.length/3;for(let i=0;i<=n;i++){const x=end*Math.sin(i/n*Math.PI/2),t=ease(.42,end,x),a=on.top(x,3.8),s=4.055-.085*(x/end)**3,low=on.top(x,s),y=mix(a.p[1]-.035,low.p[1]+.004,t),h=.024*(1-t)+.001,foot=on.top(x,s+.045),out=a.n[0];
    const rows=[[add(a.p,a.n,.001),a.n,colour,PAINT],[[x,mix(a.p[1],y,.5)+.005,Z(mix(3.8,s,.5))],[out,1,-.12],colour,PAINT],[[x,y,Z(s)],[out,1,-.3],colour,PAINT],[[x,y-.004,Z(s+.004)],[0,.35,-1],colour,PAINT],[[x,y-h,Z(s-.002)],[0,-.2,-1],colour,PAINT],[[x,y-h,Z(s-.002)],[0,-.7,-.7],C.black,MATTE],[add(foot.p,foot.n,.004),[0,.3,-1],C.black,MATTE]],m=rows.length;
    for(const [p,v,c,f] of rows)put(half,p,norm(v),c,f);if(i)for(let j=0;j<m-1;j++){if(j===4)continue;const q=b+(i-1)*m+j;half.index.push(q,q+m,q+1,q+1,q+m,q+m+1);}}}
  seam('side',[[3.78,1.565],[3.9,1.49],[4.05,1.395],[4.17,1.3],[4.24,1.21],[4.25,1.17]]);
  trace('top',[[.02,4.355],[.18,4.34],[.34,4.32]],.016,.01,C.black,RUBBER,{into:whole});seam('top',[[0,.115],[.2,.115],[.4,.12],[.48,.135]]);}};};

// Any of the guests' vehicles by the name the choreography gives it.
export async function createGuestVehicle(THREE,model,{phone=false,pause=()=>{}}={}){return model==='coach'?createCoach(THREE,KIT,{phone}):createGuestCar(THREE,MODELS[model](),{phone,pause});}
