// The 29-seat coach of the convoy: a white body with a wrapped windscreen in a black surround, lime on the roof and
// along the sides, a glass door on its right, hanging mirrors and doubled rear wheels. Drawn with the tools of
// wedding-car.js and wedding-fleet.js. Metres: the road is y = 0, it faces +z, its own left is +x;
// `s` counts metres back from the front, `q` metres round the outline from the middle of the nose, `r` from the middle of the tail.
const L=8,FRONT=1.9,REAR=5.75,TYRE=.4,ARCH=.49,CORNER=.5,WAIST=1.62,HEAD=2.56,BAND=2.665,CAP=5.14,HUMP=6.38,PILLAR=7.56;
// From above, at the widest height: [half width, metres from the end, how far the roof edge lies inside it].
// The windscreen bulges at its foot and is nearly straight at the top.
const NOSE=[[0,0,.335],[.2,.003,.334],[.4,.014,.328],[.58,.034,.315],[.74,.066,.297],[.87,.112,.275],[.97,.175,.25],[1.045,.26,.212],[1.095,.365,.138],[1.125,.49,.089],[1.142,.64,.082],[1.15,.82,.082]];
const TAIL=[[0,0,.1],[.25,.003,.099],[.5,.012,.092],[.7,.03,.084],[.85,.058,.074],[.96,.1,.067],[1.04,.16,.063],[1.09,.24,.062],[1.12,.34,.071],[1.14,.47,.085],[1.15,.62,.09]];
const ALONG=[1.05,1.35,1.75,2.3,2.95,3.6,4.1,4.45,4.7,4.83,4.92,5,5.07,5.14,5.24,5.4,5.65,5.95,6.2,6.4,6.6,6.85,7.05,7.22];
// Heights along it: the foot, the edge of the roof, the middle of the roof (a cap in front, a lower part, a hump behind).
const FOOT=[[0,.285],[.6,.285],[1.2,.295],[6.9,.3],[7.3,.34],[7.7,.415],[8,.45]],SUNK=.28;
const RIM=[[0,2.655],[.112,2.655],[.175,2.66],[.26,2.675],[.365,2.7],[.49,2.75],[.64,2.805],[.82,2.835],[1.05,2.845],[4.7,2.845],[4.83,2.835],[4.92,2.795],[5,2.735],[5.07,2.692],[5.14,2.67],[5.24,BAND],[6.2,BAND],[6.4,2.685],[6.6,2.735],[6.85,2.81],[7.1,2.865],[7.4,2.91],[7.7,2.95],[8,2.965]];
const ROOF=[[.33,2.66],[.355,2.72],[.4,2.79],[.48,2.86],[.62,2.92],[.85,2.96],[1.2,2.975],[4.6,2.975],[4.8,2.965],[4.92,2.92],[5.02,2.85],[5.12,2.81],[5.25,2.8],[6,2.8],[6.25,2.815],[6.5,2.88],[6.8,2.955],[7.15,3],[7.5,3.01],[7.72,3],[7.85,2.98],[7.9,2.968]];
let wheelShape=null;
export function createCoach(THREE,kit,{phone=false}={}){
 const {clamp,mix,ease,add,cross,norm,hue,line,C,PAINT,CHROME,GLOSS,MATTE,RUBBER,LIT,LENS,GLASS,DARK,SKY,sheet,put,mirror,net,moulding,block,rod}=kit,fine=!phone,pick=(a,b)=>fine?a:b;
 const BLACK=[.5,0,0],JOINT=hue('#4a4c4e'),lime=hue('#9ed024'),grey=hue('#a4a8ab'),red=hue('#a5111b'),white=p=>C.white.map(v=>v*mix(.84,1,ease(.25,.62,p[1]))),foot=line(FOOT),rimAt=line(RIM),roof=line(ROOF);
 const stations=[...NOSE.map(([x,s,d])=>[x,s,d,mix(.07,.004,ease(.1,.6,s))]),...ALONG.map(s=>[1.15,s,.0565*(rimAt(s)[0]-1.3),.004]),...TAIL.slice().reverse().map(([x,s,d])=>[x,L-s,d,mix(.045,.004,ease(.1,.6,s))])].map(([x,s,d,tuck])=>[x,L/2-s,foot(s)[0]-SUNK,1.3,tuck,rimAt(s)[0],d]);
 const k=kit.workshop({L,front:99,rear:99,wheel:TYRE,arch:ARCH,hollow:-9,ridge:0,middle:v=>roof(v+L/2),stations,fine:9,coarse:9,across:[0,1]},pick(1,.7),[0,2]);
 const {shape,half,whole,on,Z,S,edge}=k,{long,wall,lid,at,vOf,where,rim}=shape,left=sheet(),right=sheet();
 // --- Cutting ------------------------------------------------------------------------------------------------------------
 // A surface is cut along one line after another, so corners stay sharp and points thin. New points lie on the edges
 // that are there already: nothing gapes. `cut` keeps what lies within all the lines, `paint` gives it a colour.
 const surface=(...walls)=>{const o=net(...walls),V=o.V,flatOut=([a,b,c])=>Math.hypot(...cross(add(V[b].p,V[a].p,-1),add(V[c].p,V[a].p,-1)))>1e-6;
  const split=(list,f)=>{const known=new Map(),made=new Map(),value=i=>{let v=known.get(i);if(v===undefined){v=f(V[i].p,V[i]);if(Math.abs(v)<.0015)v=0;known.set(i,v);}return v;};
   const between=(i,j)=>{if(i>j)[i,j]=[j,i];const key=i*1e6+j;let m=made.get(key);if(m!==undefined)return m;const A=V[i],B=V[j];let a=0,b=1,fa=value(i),fb=value(j),w;
    for(let n=0;n<4;n++){const t=a+(b-a)*fa/(fa-fb);w={a:mix(A.a,B.a,t),b:mix(A.b,B.b,t),p:A.p.map((v,c)=>mix(v,B.p[c],t)),n:A.n.map((v,c)=>mix(v,B.n[c],t))};const v=f(w.p,w);if(Math.abs(v)<3e-4)break;if(v*fa>0){a=t;fa=v;}else{b=t;fb=v;}}
    w.n=norm(w.n);m=V.push(w)-1;known.set(m,0);made.set(key,m);return m;};
   const inside=[],outside=[],fan=(to,p)=>{for(let i=1;i<p.length-1;i++)to.push([p[0],p[i],p[i+1]]);};
   for(const t of list){const v=t.map(value);if(v.every(n=>n<=0)){inside.push(t);continue;}if(v.every(n=>n>=0)){outside.push(t);continue;}const a=[],b=[];for(let i=0;i<3;i++){const j=(i+1)%3;if(v[i]<=0)a.push(t[i]);if(v[i]>=0)b.push(t[i]);if(v[i]*v[j]<0){const m=between(t[i],t[j]);a.push(m);b.push(m);}}fan(inside,a);fan(outside,b);}
   return [inside,outside];};
  const work=(rest,into)=>({cut(...lines){let list=rest,out=[];const near=lines[0].box;if(near){const [u,a,b,c,d]=near,far=t=>{const x=t.map(i=>u(V[i].p,V[i])),y=t.map(i=>V[i].p[1]);return Math.max(...x)<=a||Math.min(...x)>=b||Math.max(...y)<=c||Math.min(...y)>=d;};list=[];for(const t of rest)(far(t)?out:list).push(t);}
    for(const f of lines){const [a,b]=split(list,f);out=out.concat(b);list=a;}rest=out;return list;},
   paint(lines,colour,finish){o.lay(into,lines?this.cut(...lines):rest,colour,finish);if(!lines)rest=[];}});
  return {o,work,...work(o.T.filter(flatOut),half)};};
 // the lines round a drawing without inward corners; one that starts and ends on the middle line goes on beyond it
 const within=u=>points=>{const n=points.length,xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);let area=0;points.forEach((a,i)=>{const b=points[(i+1)%n];area+=a[0]*b[1]-b[0]*a[1];});const w=Math.sign(area);
  const lines=points.flatMap((a,i)=>{const b=points[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);return a[0]===0&&b[0]===0?[]:[(p,v)=>((u(p,v)-a[0])*dy-(p[1]-a[1])*dx)*w/l];});lines[0].box=[u,Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)];return lines;};
 const flank=within(p=>S(p[2])),nose=within((p,v)=>v.a),tail=within((p,v)=>long-v.a);
 // --- Laying on ----------------------------------------------------------------------------------------------------------
 on.q=(q,y)=>wall(q,vOf(q,y));on.r=(r,y)=>wall(long-r,vOf(long-r,y));
 const front=(x,y)=>{const {p,n}=on.nose(Math.abs(x),y);return x<0?{p:[-p[0],p[1],p[2]],n:[-n[0],n[1],n[2]]}:{p,n};};
 const LIFT=pick(.004,.007),trace=(place,points,width,high,colour,finish,{step=.12,...o}={})=>k.trace(place,points,width,high,colour,finish,{step:step*pick(1,1.1),lift:LIFT/2,...o}),seam=(place,points,step=9,o)=>trace(place,points,.011,.002,JOINT,RUBBER,{step,lift:.003,...o});
 const ring=(ra,rb,n)=>Array.from({length:n},(_,i)=>[Math.cos(i/n*Math.PI*2)*ra,Math.sin(i/n*Math.PI*2)*rb]);
 // a round spot as a fan of triangles, turned to face the way the place does
 const spot=(place,a,b,ra,rb,colour,finish,{lift=.004,n=pick(14,9)}={})=>{const c=on[place](a,b),m=put(half,add(c.p,c.n,lift),c.n,colour,finish),turned=place==='r'||place==='tail';[...ring(ra,rb,n),[ra,0]].forEach(([u,v],i)=>{const e=on[place](a+u,b+v);put(half,add(e.p,e.n,lift),e.n,colour,finish);if(i)half.index.push(m,...(turned?[m+i+1,m+i]:[m+i,m+i+1]));});};
 // a plain box with sharp edges, for thin parts
 const slab=(out,c,size,colour,finish)=>{for(let f=0;f<6;f++){const i=f>>1,s=f&1?-1:1,u=(i+1)%3,v=(i+2)%3,b=out.position.length/3,n=[0,0,0];n[i]=s;for(const [a,d] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const e=[...c];e[i]+=s*size[i]/2;e[u]+=a*size[u]/2;e[v]+=d*size[v]/2;put(out,e,n,colour,finish);}out.index.push(...(s>0?[b,b+1,b+2,b,b+2,b+3]:[b,b+2,b+1,b,b+3,b+2]));}};
 // --- The nets: fine round the nose and the tail, long and flat along the sides, one for the roof with the same columns ---
 const round=s=>where(2,Z(s),.3,long-.3),order=a=>a.sort((a,b)=>a-b).filter((q,i,a)=>!i||q-a[i-1]>.012),qa=round(CORNER),qb=round(PILLAR);
 const COLUMNS=[order([...pick([0,.12,.24,.36,.47,.56,.62,.7,.78,.86,.93,1,1.07,1.14,1.21,1.29],[0,.18,.36,.54,.64,.78,.9,1.02,1.14,1.25]),qa]),
  order([qa,qb,...pick([.61,.75,.9,1.17,1.33,1.42],[.75,1.05,1.42]).map(round),...[FRONT,REAR].flatMap(s=>pick([-.42,-.33,-.22,-.11,0,.11,.22,.33,.42,.49],[-.42,-.24,0,.24,.42]).map(d=>round(s+d))),
   ...pick([2.97,3.8,4.61,4.82,4.92,5,5.07,5.14,5.26,6.2,6.38,6.55,6.8,7.05,7.3,7.47],[3.5,4.6,4.88,5.02,5.14,6.2,6.5,6.9,7.47]).map(round)]),
  order([qb,...pick([1.27,1.2,1.13,1.06,.99,.92,.84,.75,.64,.5,.34,.17,0],[1.27,1.16,1.04,.92,.75,.5,.25,0]).map(r=>long-r)])];
 const LOW=.5,heights=(...list)=>list.map(y=>y<LOW?0:y>BAND?3:y>HEAD?2.5:1+(y-LOW)/(HEAD-LOW)),TOP=[HEAD,BAND,3];
 const n0=rim.length-1,edgeAt=q=>rim[0].map((_,i)=>{const w=q/long*n0,a=clamp(Math.floor(w),0,n0-1);return mix(rim[a][i],rim[a+1][i],w-a);}),z0=rim[0][2],z1=rim[n0][2];
 // where side and roof meet they share one direction, so the edge looks round
 const brow=new Map(),crest=q=>{let c=brow.get(q);if(!c){const w=wall(q,2),i=clamp(w.p[2],z1+.05,z0-.05);brow.set(q,c={p:w.p,n:norm(add(w.n,lid(Math.min(w.p[0],edge(i)[0]*.95),i).n))});}return c;};
 const skin=(q,b)=>{if(b>=3)return crest(q);const s=at(q);return wall(q,vOf(q,b<1?mix(s[3]+SUNK,LOW,b):b<2?mix(LOW,HEAD,b-1):b<2.5?mix(HEAD,Math.min(BAND,s[6]),(b-2)*2):mix(Math.min(BAND,s[6]),s[6],b*2-5)));};
 const face=surface(skin,COLUMNS[0],heights(0,LOW,...pick([.59,.69,.795,.9,1.03,1.16,1.345,1.62,2,2.35],[.59,.795,1.03,1.345,1.9]),...TOP)),side=k.side=surface(skin,COLUMNS[1],heights(0,LOW,...pick([.65,.795,.92,1.3,WAIST,HEAD],[.68,.92,1.3]),BAND,3)),back=surface(skin,COLUMNS[2],heights(0,LOW,...pick([.7,.875,1,1.15,1.3,1.6,2,2.3],[.875,1.1,1.3,2]),...TOP));
 const WHEELS=pick(18,12);kit.wheelBays(k,[FRONT],TYRE,ARCH,.34);kit.wheelBays(k,[REAR],TYRE,ARCH,.64);
 // the inner of the doubled wheels stands still in the dark
 {const b=half.position.length/3;for(let i=0;i<=WHEELS;i++){const a=i/WHEELS*Math.PI*2,c=Math.cos(a),s=Math.sin(a);for(const [x,r,u,v] of [[.85,.27,1,.1],[.8,.4,.3,1],[.62,.4,0,1]])put(half,[x,TYRE+c*r,Z(REAR)+s*r],[u,c*v,s*v],C.rubber,RUBBER);if(i)for(let j=0;j<2;j++){const p=b+(i-1)*3+j;half.index.push(p,p+1,p+3,p+1,p+4,p+3);}}}
 // --- Glass: dark, lighter towards the top where the sky lies in it
 const pane=(low,high)=>p=>{const t=ease(1.35,2.6,p[1]);return DARK.map((v,i)=>mix(v,SKY[i],mix(low,high,t)));},glass=pane(.3,.62),screen=pane(.2,.5);
 // --- The face, from the inside out: lamps, bumper, the white band above them, windscreen, the white corners; the rest is black
 const LENSES=hue('#98a3ab'),LAMP=[[1.175,1.035],[.79,.9],[.645,.745],[.58,.605],[.79,.635],[.985,.735],[1.16,.875]];
 face.paint(nose(LAMP),p=>LENSES.map(v=>v*mix(.75,1.25,ease(.62,1.02,p[1]))),[.95,.35,.05]);face.paint(nose([[0,.585],[.6,.585],[.53,.2],[0,.2]]),white,PAINT);
 {const top=line([[0,1.03],[.46,1.03],[.6,1.04],[.75,1.07],[1.25,1.178]]),low=line([[0,.795],[.62,.795],[.66,.815],[.74,.885],[.83,.943],[1.25,1.07]]);face.paint([(p,v)=>p[1]-top(v.a)[0],(p,v)=>low(v.a)[0]-p[1],(p,v)=>v.a-1.215],white,PAINT);}
 face.paint(nose([[0,1.345],[1.24,1.345],[1.28,1.385],[1.29,1.45],[1.29,2.5],[1.255,2.575],[1.19,2.605],[0,2.605]]),screen,GLASS);
 face.paint(nose([[.835,.2],[.85,.285],[.905,.6],[.97,.69],[1.09,.785],[1.2,.843],[1.37,.924],[1.6,1.03],[1.6,.2]]),white,PAINT);face.paint(null,C.black,BLACK);
 // --- The windows, the same on both sides
 for(const [a,b] of [[1.42,2.94],[3,4.58],[4.64,6.15]])side.paint(flank([[a,WAIST+.045],[b,WAIST+.045],[b,HEAD],[a,HEAD]]),glass,GLASS);
 side.paint(flank([[6.21,WAIST+.045],[6.93,WAIST+.045],[7.1,1.725],[7.3,1.845],[7.42,1.955],[7.47,2.06],[7.47,HEAD],[6.21,HEAD]]),glass,GLASS);
 const stripe=s=>flank([[s,1.56],[4.24,1.56],[2.9,1.4],[s,1.375]]);
 // --- Between the corner and the first window: the door on the right, the driver's window on the left
 {const area=side.cut(...flank([[CORNER-.1,.795],[1.42,.795],[1.42,HEAD],[CORNER-.1,HEAD]])),r=side.work(area,right),l=side.work(area,left);
  r.paint(flank([[.66,2.05],[1.2,2.05],[1.2,2.27],[.66,2.27]]),glass,GLASS);r.paint(flank([[.66,1.96],[1.2,1.96],[1.2,1.44],[1.15,1.365],[1,1.265],[.66,1.09]]),glass,GLASS);
  r.paint(flank([[.3,.83],[.5,.924],[.61,.976],[.79,1.063],[.99,1.166],[1.15,1.26],[1.25,1.345],[1.3,1.43],[1.325,1.53],[1.33,WAIST],[1.33,2.7],[.3,2.7]]),C.black,BLACK);r.paint([p=>WAIST-p[1]],C.black,BLACK);r.paint(stripe(1.33),lime,PAINT);r.paint(null,white,PAINT);
  l.paint(flank([[.7,1.36],[1.12,1.58],[1.35,1.68],[1.35,2.42],[.7,2.42]]),glass,GLASS);
  const sweep=line([[.4,.868],[.5,.924],[.61,.992],[.86,1.18],[1.1,1.385],[1.24,1.505],[1.34,1.58],[1.42,WAIST]]);l.paint([p=>sweep(S(p[2]))[0]-p[1]],C.black,BLACK);l.paint(stripe(1),lime,PAINT);l.paint(null,white,PAINT);}
 // --- The black they lie in, back to the last window whose lower corner sweeps up, and the side of the cap above it
 side.paint(flank([[.3,WAIST],[6.87,WAIST],[7.02,1.635],[7.16,1.7],[7.3,1.785],[7.4,1.865],[7.48,1.95],[7.54,2.04],[7.56,2.13],[7.56,2.57],[7.535,2.63],[7.49,2.66],[7.42,BAND],[.3,BAND]]),C.black,BLACK);
 side.paint(flank([[.3,BAND-.001],[CAP+.01,BAND-.001],[CAP-.21,BAND+.2],[.3,BAND+.2]]),C.black,BLACK);
 // --- Lime: a slanting stripe behind the front wheel with a black chevron
 side.paint(stripe(1.2),lime,PAINT);side.paint(flank([[2.26,1.41],[2.88,1.41],[4.362,.2],[4.3,.2]]),lime,PAINT);
 side.paint(flank([[4.22,1.49],[3,1.35],[3.18,1.29]]),C.black,BLACK);side.paint(flank([[3,1.35],[3.18,1.29],[4.1,.43]]),C.black,BLACK);
 side.paint([p=>BAND-p[1]],lime,PAINT);side.paint(null,white,PAINT);
 // --- The tail
 back.paint(tail([[0,2.14],[.68,2.14],[.73,2.17],[.82,2.62],[.8,2.66],[0,2.665]]),glass,GLASS);
 back.paint(tail([[.95,1.05],[1.13,1.06],[1.15,.93],[.95,.915]]),hue('#b4bbbf'),LENS);back.paint(tail([[.86,1.13],[1.27,1.165],[1.28,.95],[1.2,.875],[.87,.875]]),red,[.9,0,.2]);
 {const low=line([[0,1.82],[.62,1.83],[.8,1.87],[1,1.955],[1.13,1.995],[1.27,2.01]]),under=(p,v)=>low(long-v.a)[0]-p[1];back.paint([under,p=>p[1]-BAND,(p,v)=>long-v.a-1.27],C.black,BLACK);back.paint(tail([[0,2.6],[1.2,2.6],[1.2,2.667],[1.02,2.69],[.85,2.728],[0,2.74]]),C.black,BLACK);}
 back.paint(tail([[.48,2.915],[.77,2.905],[.8,2.848],[.5,2.863]]),red,[.9,0,.2]);back.paint(tail([[.77,2.905],[.92,2.812],[.81,2.807],[.72,2.856]]),red,[.9,0,.2]);
 back.paint([p=>BAND-p[1]],lime,PAINT);back.paint(null,white,PAINT);
 // --- The roof, from its edge (t = 0) to the middle line (t = 1); at both ends it closes on itself
 {const qE=round(1),qT=round(7.25),zE=edgeAt(qE)[2],zT=edgeAt(qT)[2],over=(q,t)=>{if(!t)return crest(q);const e=edgeAt(q),zc=q<qE?mix(z0,zE,q/qE):q>qT?mix(zT,z1,(q-qT)/(long-qT)):e[2];return lid(e[0]*(1-t),mix(e[2],zc,t));};
  const top=surface(over,order(COLUMNS.flat()),pick([0,.035,.09,.17,.28,.42,.65,1],[0,.06,.2,.5,1]));
  const inner=line([[2.5,.42],[2.66,.445],[2.75,.48],[2.83,.525],[2.9,.59]]),upper=line([[.4,2.875],[.62,2.88],[.85,2.876],[.98,2.86],[1.1,2.835]]);
  top.paint([([,,z])=>S(z)-1.1,([x,y])=>inner(y)[0]-x,([x,y,z])=>y-upper(x)[0]+.06*ease(.6,1,S(z))],C.black,BLACK);top.paint([([,,z])=>S(z)-CAP],lime,PAINT);top.paint([([,,z])=>HUMP-S(z)],lime,PAINT);top.paint(null,C.white,PAINT);}
 // --- The lip over the tail: it grows out of the hump, hangs over the lights and runs down round both corners
 {const n=pick(20,12),wide=1.42,lines=[];for(let i=0;i<=n;i++){const r=wide*i/n,q=long-r,w=wall(q,2),e=w.p,out=norm([w.n[0],0,w.n[2]]),end=1-ease(1,wide,r),down=.2*ease(.95,wide,r),broad=.02+.3*(1-ease(.8,wide,r)),far=.125*end,up=(.035+.055*ease(.32,.44,r))*(1-ease(.86,1.12,r)),back=[out[0]*.12,0,out[2]];
   const body=g=>g>=0?lid(Math.max(0,e[0]-out[0]*g),e[2]-out[2]*g).p:on.r(r,e[1]+g).p,E=add(add(add(body(-down),back,far),out,.004),[0,1,0],up);
   lines.push([add(body(broad-down),out,.001),add(add(add(body(broad*.42-down),back,far*.4),out,.003),[0,1,0],up*.4+.006*end),E,add(E,[0,-.024*end-.002,0]),add(on.r(r,e[1]-down-.012-.03*end).p,out,.001)]);}
  const m=lines[0].length,b=half.position.length/3;lines.forEach((l,i)=>l.forEach((p,j)=>{const u=add(lines[Math.min(n,i+1)][j],lines[Math.max(0,i-1)][j],-1),v=add(l[Math.min(m-1,j+1)],l[Math.max(0,j-1)],-1);put(half,p,norm(i?cross(u,v):[0,...cross(u,v).slice(1)]),lime.map(c=>c*(j>2?.75:1)),PAINT);}));
  for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=b+i*m+j;half.index.push(a,a+m,a+1,a+1,a+m,a+m+1);}}
 // --- Lamps, chrome, wipers, emblems
 trace('q',LAMP,.022,.012,C.chrome,CHROME,{closed:true});trace('q',[[.65,.648],[.8,.668],[.965,.755],[1.11,.865]],.034,.012,C.lamp,LIT);
 trace('q',[[.685,.765],[.8,.865],[1.1,.975]],t=>.03*(1-.5*t),.01,C.chrome,CHROME);for(let i=0;i<3;i++)trace('q',[[.7+i*.05,.708+i*.006],[.715+i*.055,.775+i*.036]],.03,.012,C.chrome,CHROME,{step:9});
 spot('q',.985,.858,.066,.066,C.black,GLOSS);trace('q',ring(.062,.062,pick(14,9)).map(([a,b])=>[.985+a,.858+b]),.024,.016,C.chrome,CHROME,{closed:true,step:9});spot('q',.985,.858,.036,.036,C.lamp,LIT,{lift:.008,n:pick(10,7)});
 trace('q',[[.16,.692],[.575,.692]],.03,.016,C.chrome,CHROME,{step:.14});trace('q',[[.61,.44],[.785,.455]],.075,.012,hue('#dfe6ea'),LENS);
 {const oval=(place,y,w,h)=>{const c=place(0,y),f=Math.sign(c.n[2]),lay=(p,...a)=>moulding(whole,p.map(([x,v])=>({p:[x*f*w,y+v*h,c.p[2]+f*.02],n:[0,0,f]})),...a);lay(ring(1,1,pick(22,14)),.034,.018,C.chrome,CHROME,{closed:true,across:2});};oval(front,.692,.145,.082);oval((x,y)=>on.tail(0,y),1.985,.15,.075);}
 // small lights in the black corners of the roof front
 {const at=(x,y)=>{let a=.34,b=1.2;for(let i=0;i<16;i++){const m=(a+b)/2;if(lid(x,Z(m)).p[1]<y)a=m;else b=m;}return lid(x,Z(b));};moulding(half,[[.63,2.805],[.75,2.8],[.86,2.785]].map(([x,y])=>at(x,y)),.05,.008,C.lamp,LIT,{across:2,lift:.003});}
 for(const [x,y,u,v,a,b] of [[-.8,1.2,-.36,1.425,-.6,-.1],[.8,1.19,.3,1.53,.06,.56]]){const e=(x,y,l)=>{const {p,n}=front(x,y);return add(p,n,l);};rod(whole,[e(x,y,.0),e(x,y,.045),e(mix(x,u,.5),mix(y,v,.5),.05),e(u,v,.04)],.013,C.black,GLOSS,4);rod(whole,[e(a,v-.02,.02),e((a+b)/2,v,.024),e(b,v+.012,.02)],.01,C.black,RUBBER,4);}
 // --- Along the side: the joints of the flaps, round grips, louvres, the light strip on the cap, lips round the wheels
 {const down=s=>[1.13,...pick([.9,.62],[.68]),.5,.4,foot(s)[0]+.004].map(y=>[s,y]);seam('side',[[1.33,1.13],[7.35,1.13],[7.5,1.13],[7.6,1.13],[7.68,1.13]]);for(const s of [2.52,3.7,4.82,6.42,7.6])seam('side',down(s));seam('side',[[1.33,WAIST-.06],...down(1.33)]);seam('side',down(.46).slice(1));}
 {const BEND=pick([1.17,1.03,.9,.75,.65],[1.17,1.05,.9,.75,.65]),on2=pts=>pts.map(([s,y])=>on.side(s,y));for(const pts of [[[1.28,1.3],[1.28,2.37]],[[1.28,2.37],...BEND.map(s=>[s,2.37]),[.57,2.37]],[[.57,2.37],[.57,1]],[[1.28,2.005],...BEND.map(s=>[s,2.005]),[.57,2.005]]])moulding(right,on2(pts.flatMap((a,i)=>i&&Math.abs(a[1]-pts[i-1][1])>.4?[[a[0],(a[1]+pts[i-1][1])/2],a]:[a])),.014,.004,hue('#5d6164'),GLOSS,{across:2,lift:LIFT});moulding(right,on2([[1.225,1.12],[1.225,1.27]]),.03,.02,C.chrome,CHROME,{across:2,lift:.002});}
 for(const s of [3.07,4.25])spot('side',s,.7,.075,.065,C.dark,GLOSS,{n:pick(12,8)});
 for(let i=0;i<pick(10,7);i++){const y=1.045-i*pick(.052,.075),b=7.19-Math.max(0,.72-y)*1.3;trace('side',[[6.68,y],[b,y]],pick(.02,.028),.003,JOINT,MATTE,{step:9});}
 trace('side',[[1.36,2.75],[4.66,2.75]],.03,.005,hue('#e8ecee'),[.9,.4,.15],{step:9});trace('side',[[6.3,.73],[6.42,.73]],.035,.01,hue('#a8391e'),GLOSS,{step:9});
 for(const s0 of [FRONT,REAR]){const n=pick(15,9);trace('side',Array.from({length:n+1},(_,i,a=(i/n*1.13-.065)*Math.PI)=>[s0-Math.cos(a)*(ARCH+.028),TYRE+Math.sin(a)*(ARCH+.028)]).filter(([,y])=>y>.3),.062,.014,C.white,PAINT,{step:9,lift:0});}
 // --- The tail: louvres, joints, the bumper's edge, reflectors
 for(let i=0;i<4;i++)trace('r',[[0,1.585-i*.068],[.58-i*.012,1.585-i*.068]],.042,.006,grey,[.5,.3,0],{step:.2,lift:.003});
 seam('r',[[0,1.68],[.95,1.68],[.9,1.2],[.88,.89]],.12,{lift:LIFT});seam('r',[[0,2.785],[.55,2.782],[.86,2.774],[.97,2.757]],.14,{lift:LIFT});trace('r',[[0,.848],[.86,.848],[1.1,.84],[1.27,.85],[1.38,.87]],t=>.075*(1-.8*ease(.8,1,t)),t=>.02*(1-ease(.8,1,t))+.001,C.white,PAINT,{step:.12,lift:0});
 trace('r',[[.95,.62],[1.07,.62]],.05,.012,red,GLOSS,{step:9});
 // --- Roof unit, mirrors, floor
 block(whole,[0,2.975,.35],[1.3,.2,3.1],.07,C.white,PAINT,{n:2,shape:(p,h)=>[p[0]*(1-.08*(p[1]/h[1]+1)/2),p[1],p[2]*(1-.05*(p[1]/h[1]+1)/2)]});
 rod(half,[[1.04,2.47,Z(.78)],[1.1,2.535,Z(.64)],[1.13,2.565,Z(.42)],[1.14,2.55,Z(.22)],[1.14,2.49,Z(.1)],[1.14,2.42,Z(.05)]],.062,C.black,BLACK,pick(8,6));rod(half,[[1.14,2.5,Z(.1)],[1.14,2.28,Z(.08)]],.05,C.black,BLACK,pick(8,6));
 block(half,[1.14,2.1,Z(.08)],[.235,.46,.17],.07,C.black,GLOSS,{n:pick(3,2)});slab(half,[1.14,2.1,Z(.168)],[.18,.37,.01],SKY,GLASS);
 slab(whole,[0,.36,0],[1.5,.04,L-1],C.black,RUBBER);
 // --- Put together -------------------------------------------------------------------------------------------------------
 const all=k.finish();for(const o of [left,mirror(right)]){const b=all.position.length/3;for(const key of ['position','normal','colour','finish'])for(const v of o[key])all[key].push(v);for(const i of o.index)all.index.push(i+b);}
 // plates, wide enough to be read from afar, on a frame of their own
 const plates=[];for(const [place,y,width] of [['nose',.435,.95],['tail',1.12,.95]]){const {p,n}=on[place](0,y),f=Math.sign(n[2]);const frame=[[0,y,p[2]+f*.01],[width+.03,width*.27+.03,.04]];if(fine)block(all,...frame,.012,C.white,PAINT);else slab(all,...frame,C.white,PAINT);plates.push([p[2]+f*.034,y,width,f]);}
 const {shell}=kit.common(THREE,phone),coach=new THREE.Group();coach.name='Xe 29 chỗ';coach.add(new THREE.Mesh(kit.assemble(THREE,all),shell));
 wheelShape??=kit.assemble(THREE,drawWheel(kit,phone));
 const wheels=[];for(const s of [FRONT,REAR])for(const x of [1,-1]){const w=new THREE.Group();w.position.set(x*1,TYRE,Z(s));w.rotation.y=(x>0)===(s===FRONT)?0:Math.PI;w.add(new THREE.Mesh(wheelShape,shell));coach.add(w);wheels.push(w);}
 for(const [z,y,width,f] of plates){const plate=kit.createPlate(THREE,width);plate.position.set(0,y,z);plate.rotation.y=f>0?0:Math.PI;coach.add(plate);}
 coach.userData={wheels,length:L};return coach;
}
// One wheel for all: its disc bulges to one side, so turned round it is the hollow outer wheel of the rear axle.
function drawWheel({sheet,put,add,norm,C,CHROME,GLOSS,RUBBER},phone){const o=sheet(),n=phone?16:24,lathe=(profile,colour,finish,m=n)=>{const b=o.position.length/3,w=profile.length;for(let i=0;i<=m;i++){const a=i/m*Math.PI*2;profile.forEach(([x,r],j)=>{const p=profile[Math.max(0,j-1)],q=profile[Math.min(w-1,j+1)],dx=q[0]-p[0],dr=q[1]-p[1],l=Math.hypot(dx,dr)||1;put(o,[x,Math.cos(a)*r,Math.sin(a)*r],[-dr/l,Math.cos(a)*dx/l,Math.sin(a)*dx/l],colour,finish);});}for(let i=0;i<m;i++)for(let j=0;j<w-1;j++){const a=b+i*w+j;o.index.push(a,a+w,a+1,a+1,a+w,a+w+1);}};
 lathe(phone?[[-.1,.232],[-.12,.32],[-.08,.4],[.08,.4],[.12,.32],[.1,.232]]:[[-.1,.232],[-.122,.3],[-.105,.385],[0,.4],[.105,.385],[.122,.3],[.1,.232]],C.rubber,RUBBER);
 lathe(phone?[[.104,.234],[.02,.202]]:[[.1,.234],[.108,.224],[.02,.202]],C.chrome,CHROME);lathe(phone?[[.02,.2],[-.104,.234]]:[[.02,.2],[-.108,.224],[-.1,.234]],C.chrome,CHROME);
 lathe([[.02,.202],[.05,.186],[.085,.14],[.092,.08]],C.chrome,[.9,.8,0]);
 lathe([[.09,.088],[.14,.08],[.153,.05],[.153,.001]],C.chrome,CHROME,phone?7:12);lathe([[-.05,.001],[-.045,.075],[-.02,.09],[.09,.1]],C.chrome,CHROME,phone?7:12);
 const holes=phone?5:6;for(let i=0;i<holes;i++){const a=(i+.5)/holes*Math.PI*2,c=Math.cos(a),s=Math.sin(a),u=norm([.79,.61*c,.61*s]),t=[0,-s,c],w=norm([-.61,.79*c,.79*s]);for(const f of [1,-1]){const m=[.0685,c*.163,s*.163],b=put(o,add(m,u,.004*f),u.map(v=>v*f),C.black,RUBBER),e=phone?5:7;for(let j=0;j<=e;j++){const g=j/e*Math.PI*2*f;put(o,add(add(add(m,u,.004*f),t,Math.cos(g)*.024),w,Math.sin(g)*.021),u.map(v=>v*f),C.black,RUBBER);if(j)o.index.push(b,b+j,b+j+1);}}}
 return o;}
