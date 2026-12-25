// The wedding car: a long white saloon with a glass roof over the back seat, so the couple can be seen
// inside, two rear doors that open, flowers on the bonnet, a pink plate and a driver's seat.
// Everything is drawn from a few curves; nothing is downloaded. Metres: the road is y = 0, the car faces +z, its own left is +x.
import {petalMaterial} from './wedding-couple.js?v=procession-17';
import {makeGarland} from './wedding-bridal.js?v=procession-17';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,ease=(a,b,v)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k);};
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l);};
const hue=hex=>[1,3,5].map(i=>{const v=parseInt(hex.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
// A smooth line through points [x, value, value…] that never overshoots.
function line(points){const n=points.length,x=points.map(p=>p[0]),m=points[0].length-1,tables=[];for(let c=1;c<=m;c++){const y=points.map(p=>p[c]),d=[],t=[];for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/(x[i+1]-x[i]));for(let i=0;i<n;i++){const a=d[Math.max(0,i-1)],b=d[Math.min(n-2,i)];t.push(i===0||i===n-1?(i?a:b):a*b<=0?0:2*a*b/(a+b));}tables.push([y,t]);}
 return v=>{let i=0;while(i<n-2&&x[i+1]<v)i++;const h=x[i+1]-x[i],k=clamp((v-x[i])/h),k2=k*k,k3=k2*k;return tables.map(([y,t])=>y[i]*(2*k3-3*k2+1)+h*t[i]*(k3-2*k2+k)+y[i+1]*(3*k2-2*k3)+h*t[i+1]*(k3-k2));};}
function curve(p,k){const n=clamp(k)*(p.length-1),i=clamp(Math.floor(n),0,p.length-2),t=n-i,q=[i-1,i,i+1,i+2].map(j=>p[clamp(j,0,p.length-1)]);return q[1].map((_,a)=>.5*(2*q[1][a]+(q[2][a]-q[0][a])*t+(2*q[0][a]-5*q[1][a]+4*q[2][a]-q[3][a])*t*t+(3*q[1][a]-q[0][a]-3*q[2][a]+q[3][a])*t*t*t));}

// --- The shape of the body --------------------------------------------------------------------------
// Its outline from above at the widest height, from the middle of the nose round to the middle of the tail,
// and what belongs to each place: foot, waist (height, inset) and roof edge (height, inset).
const STATIONS=[[0,2.6,.17,.845,.012,.902,.055],[.25,2.594,.17,.845,.012,.902,.055],[.48,2.572,.17,.846,.013,.901,.056],[.64,2.53,.17,.847,.015,.901,.058],[.775,2.45,.172,.851,.019,.903,.063],[.868,2.33,.175,.858,.025,.908,.069],[.928,2.16,.18,.87,.031,.92,.076],[.958,1.95,.185,.888,.036,.937,.085],[.976,1.65,.19,.91,.041,.957,.09],[.984,1.35,.195,.933,.046,.976,.094],[.988,1.1,.2,.955,.051,.992,.097],[.99,.98,.2,.968,.055,1.008,.104],[.99,.88,.2,.976,.058,1.045,.12],[.99,.7,.2,.98,.06,1.135,.16],[.99,.5,.2,.983,.06,1.247,.208],[.99,.34,.2,.985,.06,1.334,.248],[.99,.2,.2,.985,.06,1.384,.272],[.99,0,.2,.985,.06,1.42,.29],[.99,-.25,.2,.985,.06,1.44,.298],[.991,-.5,.2,.987,.06,1.445,.3],[.993,-.8,.2,.99,.06,1.433,.3],[.996,-1.05,.2,.995,.06,1.404,.296],[1.0,-1.3,.2,1.0,.06,1.353,.287],[1.002,-1.55,.2,1.005,.062,1.284,.266],[.998,-1.78,.2,1.01,.064,1.202,.23],[.985,-1.96,.2,1.008,.066,1.126,.186],[.96,-2.11,.2,1.0,.066,1.068,.143],[.915,-2.27,.2,.985,.062,1.038,.115],[.85,-2.39,.205,.97,.055,1.02,.095],[.74,-2.49,.21,.955,.045,1.01,.075],[.57,-2.545,.215,.945,.035,1.005,.06],[.3,-2.57,.22,.94,.03,1.002,.055],[0,-2.58,.22,.94,.03,1.0,.055]];
const MIDDLE=line([[2.545,.902],[2.47,.924],[2.3,.955],[2,.988],[1.6,1.02],[1.2,1.045],[1.04,1.054],[.95,1.087],[.85,1.139],[.7,1.225],[.55,1.309],[.42,1.371],[.32,1.408],[.2,1.438],[0,1.468],[-.25,1.488],[-.5,1.493],[-.8,1.48],[-1.1,1.443],[-1.4,1.378],[-1.7,1.29],[-1.95,1.198],[-2.1,1.143],[-2.23,1.103],[-2.38,1.073],[-2.48,1.045],[-2.525,1]].map(([z,y])=>[-z,y]));
const FRONT=1.62,REAR=-1.53,WHEEL=.405,ARCH=.455,SALOON={stations:STATIONS,middle:MIDDLE,front:FRONT,rear:REAR,wheel:WHEEL,arch:ARCH,hollow:.4,ridge:.013};
// The guests' cars and the coach are drawn from outlines of their own; see wedding-fleet.js.
export function createShape({stations,middle,front,rear,wheel,arch,hollow,ridge:relievo}=SALOON){
 // the outline as a line of even steps, `q` metres from the middle of the nose
 const fine=[];for(let i=0;i<=640;i++)fine.push(curve(stations,i/640));let q=0;const table=fine.map((p,i)=>{if(i)q+=Math.hypot(p[0]-fine[i-1][0],p[1]-fine[i-1][1]);return [q,...p];}),long=q;
 const at=q=>{let a=0,b=table.length-1;while(b-a>1){const m=(a+b)>>1;if(table[m][0]<q)a=m;else b=m;}const k=clamp((q-table[a][0])/(table[b][0]-table[a][0]));return table[a].map((v,i)=>mix(v,table[b][i],k));};
 const facing=q=>{if(q<=0)return [0,1];if(q>=long)return [0,-1];const a=at(Math.max(0,q-.012)),b=at(Math.min(long,q+.012)),x=-(b[2]-a[2]),z=b[1]-a[1],l=Math.hypot(x,z);return [x/l,z/l];};
 const where=(axis,value,from,to)=>{for(let i=0;i<30;i++){const m=(from+to)/2;if((at(m)[axis]>value)===(at(from)[axis]>value))from=m;else to=m;}return (from+to)/2;};
 // The side of the body, all the way round: v = 0 at the foot, 1 at the waist, 2 at the edge of the roof or bonnet.
 function depth(q,v,s){const [,,,,yb,db,yr,dr]=s;if(v<=1){const low=mix(mix(.05,.085,ease(.7,1.4,q)),.06,ease(long-1.4,long-.8,q));let d=db*Math.max(0,(v-.5)/.5)**2.2+low*Math.max(0,1-v/.45)**2;const y=mix(s[3],yb,v);
    // a soft hollow along the doors, and lips round the wheels
    d+=.013*Math.exp(-(((y-hollow-.05*ease(1,-1,s[2]))/.085)**2))*ease(1.25,.8,s[2])*ease(-1.2,-.75,s[2]);for(const z of [front,rear]){const r=Math.hypot(s[2]-z,y-wheel);d-=.013*Math.exp(-(((r-arch)/.05)**2));}return d;}
  const t=v-1,k=clamp((yr-yb-.06)/.2),a=mix(.55,.87,k),m=mix(3,12,k);return db+(dr-db)*(a*t+(1-a)*t**m);}
 const wallAt=(q,v)=>{const s=at(q),n=facing(q),d=depth(q,v,s);return [s[1]-n[0]*d,v<=1?mix(s[3],s[4],v):mix(s[4],s[6],v-1),s[2]-n[1]*d];};
 const wall=(q,v)=>{q=clamp(q,0,long);const e=.004,p=wallAt(q,v),a=wallAt(Math.max(0,q-e),v),b=wallAt(Math.min(long,q+e),v),c=wallAt(q,Math.max(0,v-e)),d=wallAt(q,Math.min(2,v+e));let n=norm(cross(add(b,a,-1),add(d,c,-1)));if(q<=0)n=norm([0,n[1],Math.abs(n[2])]);if(q>=long)n=norm([0,n[1],-Math.abs(n[2])]);return {p,n:n[0]*facing(q)[0]+n[2]*facing(q)[1]<0?n.map(w=>-w):n};};
 // The edge between side and top, by its place along the car.
 const rim=[];for(let i=0;i<=420;i++){const c=i/420*long,p=wallAt(c,2),s=at(c),k=clamp((s[6]-s[4]-.06)/.2),a=mix(.55,.87,k),m=mix(3,12,k);rim.push([p[0],p[1],p[2],(s[6]-s[4])/((s[7]-s[5])*(a+(1-a)*m))]);}
 const edge=z=>{let a=0,b=rim.length-1;while(b-a>1){const m=(a+b)>>1;if(rim[m][2]>z)a=m;else b=m;}const k=clamp((z-rim[a][2])/((rim[b][2]-rim[a][2])||1));return rim[a].map((v,i)=>mix(v,rim[b][i],k));};
 // Bonnet, screens, roof and boot: a height for every place seen from above, level with the side along the edge.
 const height=(x,z)=>{const [xr,yr,,slope]=edge(z);x=Math.abs(x);const u=Math.min(1,x/Math.max(xr,1e-4)),top=Math.max(middle(-z)[0]-yr,.002),c1=.5*top,c2=.5*top,n=clamp((slope*xr-2*c1)/c2,2,26);
  // two soft ridges run from the corners of the grille to the windscreen
  const ridge=.5+.12*ease(2.5,1,z),relief=-relievo*ease(ridge,ridge+.13,x)*(1-ease(.82,.98,u))*ease(2.56,2.25,z)*ease(.98,1.25,z);return yr+c1*(1-u*u)+c2*(1-u**n)+relief;};
 const lid=(x,z)=>{const e=.004,dx=(height(x+e,z)-height(Math.max(-1,x-e),z))/(2*e),dz=(height(x,z+e)-height(x,z-e))/(2*e);return {p:[x,height(x,z),z],n:norm([x===0?0:-dx,1,-dz])};};
 // From a place in the drawing (seen from the side: z; from the front or the back: x) to the outline.
 const vOf=(q,y)=>{const s=at(q);return y<=s[4]?(y-s[3])/(s[4]-s[3]):1+(y-s[4])/(s[6]-s[4]);};
 function onSide(z,y){let q=where(2,z,.3,long-.3);for(let i=0;i<4;i++){const p=wallAt(q,clamp(vOf(q,y),0,2));q+=p[2]-z;}return [q,clamp(vOf(q,y),0,2)];}
 const onNose=(x,y)=>{let q=x;for(let i=0;i<5;i++)q+=x-wallAt(q,clamp(vOf(q,y),0,2))[0];return [Math.max(0,q),clamp(vOf(q,y),0,2)];},onTail=(x,y)=>{const [q,v]=(()=>{let q=long-x;for(let i=0;i<5;i++)q-=x-wallAt(q,clamp(vOf(q,y),0,2))[0];return [Math.min(long,q),clamp(vOf(q,y),0,2)];})();return [q,v];};
 return {long,at,wall,lid,edge,height,rim,onSide,onNose,onTail,vOf,where};}

// --- Drawing on it ----------------------------------------------------------------------------------
// Surfaces: [reflection, metal, own light].
const PAINT=[1,0,0],CHROME=[1,1,0],GLOSS=[.75,0,0],MATTE=[.35,0,0],LEATHER=[.2,0,0],RUBBER=[.05,0,0];
const C={white:hue('#f7f5f0'),chrome:hue('#dfe3e8'),dark:hue('#17181b'),black:hue('#0d0e10'),trim:hue('#2c2d31'),rubber:hue('#1c1c1e'),gold:hue('#e0b160'),tan:hue('#a9714a'),tanDeep:hue('#7d4f33'),cream:hue('#e9dcc8'),carpet:hue('#3b302b'),rim:hue('#33353a'),lamp:hue('#ffffff'),red:hue('#b80618')};
const sheet=()=>({position:[],normal:[],colour:[],finish:[],index:[]});
const put=(o,p,n,c,f)=>{o.position.push(p[0],p[1],p[2]);o.normal.push(n[0],n[1],n[2]);o.colour.push(c[0],c[1],c[2]);o.finish.push(f[0],f[1],f[2]);return o.position.length/3-1;};
// The other side of the car.
function mirror(o,into=sheet()){const b=into.position.length/3;for(let i=0;i<o.position.length;i+=3){into.position.push(-o.position[i],o.position[i+1],o.position[i+2]);into.normal.push(-o.normal[i],o.normal[i+1],o.normal[i+2]);}into.colour.push(...o.colour);into.finish.push(...o.finish);for(let i=0;i<o.index.length;i+=3)into.index.push(o.index[i]+b,o.index[i+2]+b,o.index[i+1]+b);return into;}
// A net of triangles over a surface that can be cut along any line; `f` is negative on the side to keep.
function net(surface,columns,rows){const V=[],T=[],w=rows.length;const make=(a,b)=>{const s=surface(a,b);V.push({a,b,p:s.p,n:s.n});return V.length-1;};for(const a of columns)for(const b of rows)make(a,b);for(let i=0;i<columns.length-1;i++)for(let j=0;j<w-1;j++){const n=i*w+j;if((i+j)&1)T.push([n,n+w,n+1],[n+1,n+w,n+w+1]);else T.push([n,n+w,n+w+1],[n,n+w+1,n+1]);}
 function split(list,f){const known=new Map(),cut=new Map(),value=i=>{let v=known.get(i);if(v===undefined){v=f(V[i].p,V[i]);if(Math.abs(v)<3e-4)v=0;known.set(i,v);}return v;};
  const between=(i,j)=>{const key=i<j?i*1e6+j:j*1e6+i;let m=cut.get(key);if(m!==undefined)return m;let [a,b]=i<j?[i,j]:[j,i],fa=value(a),fb=value(b),k0=0,k1=1,k=.5;for(let s=0;s<4;s++){k=k0+(k1-k0)*fa/(fa-fb);if(s===3)break;const A=mix(V[a].a,V[b].a,k),B=mix(V[a].b,V[b].b,k),v=f(surface(A,B).p,{a:A,b:B});if(Math.abs(v)<2e-4)break;if(v*fa>0){k0=k;fa=v;}else{k1=k;fb=v;}}m=make(mix(V[a].a,V[b].a,k),mix(V[a].b,V[b].b,k));known.set(m,0);cut.set(key,m);return m;};
  const inside=[],outside=[],fan=(list,poly)=>{for(let i=1;i<poly.length-1;i++)list.push([poly[0],poly[i],poly[i+1]]);};
  for(const t of list){const s=t.map(value);if(s.every(v=>v<=0)){inside.push(t);continue;}if(s.every(v=>v>=0)){outside.push(t);continue;}const a=[],b=[];for(let i=0;i<3;i++){const j=(i+1)%3;if(s[i]<=0)a.push(t[i]);if(s[i]>=0)b.push(t[i]);if(s[i]*s[j]<0){const m=between(t[i],t[j]);a.push(m);b.push(m);}}fan(inside,a);fan(outside,b);}
  return [inside,outside];}
 const lay=(out,list,colour,finish,lift=0)=>{const seen=new Map();for(const t of list)for(const i of t){let k=seen.get(i);if(k===undefined){const v=V[i],c=typeof colour==='function'?colour(v.p,v.n):colour;k=put(out,lift?add(v.p,v.n,lift):v.p,v.n,c,finish);seen.set(i,k);}out.index.push(k);}};
 // The rim of a cut-out: every edge that belongs to one triangle only.
 const border=list=>{const seen=new Map();for(const t of list)for(let i=0;i<3;i++){const a=t[i],b=t[(i+1)%3],k=a<b?a*1e6+b:b*1e6+a;if(seen.has(k))seen.set(k,null);else seen.set(k,[a,b]);}return [...seen.values()].filter(Boolean);};
 // Walls that go inwards from such edges.
 const hem=(out,edges,inward,layers)=>{for(const [a,b] of edges){const p=V[a].p,q=V[b].p,n=norm(cross(add(q,p,-1),inward(p)));let last=null;for(const [d,c,f] of layers){const tint=v=>typeof c==='function'?c(v):c,i=put(out,add(p,inward(p),d),n,tint(p),f),j=put(out,add(q,inward(q),d),n,tint(q),f);if(last)out.index.push(last[0],i,last[1],last[1],i,j);last=[i,j];}}};
 return {V,T,split,lay,border,hem};}
// Signed distance to a closed drawing; negative inside.
function shapeOf(points){return (x,y)=>{let d=1e9,inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [x1,y1]=points[j],[x2,y2]=points[i],dx=x2-x1,dy=y2-y1,k=clamp(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1));d=Math.min(d,Math.hypot(x-x1-dx*k,y-y1-dy*k));if((y1>y)!==(y2>y)&&x<(x2-x1)*(y-y1)/(y2-y1)+x1)inside=!inside;}return inside?-d:d;};}
// Rounds the corners of a drawing.
function soften(points,r,closed=true,steps=4){const out=[],n=points.length;for(let i=0;i<n;i++){if(!closed&&(i===0||i===n-1)){out.push(points[i]);continue;}const a=points[(i+n-1)%n],b=points[i],c=points[(i+1)%n],la=Math.hypot(a[0]-b[0],a[1]-b[1]),lc=Math.hypot(c[0]-b[0],c[1]-b[1]),k=Math.min(b[2]??r,la*.45,lc*.45),p=[0,1].map(j=>b[j]+(a[j]-b[j])*k/la),q=[0,1].map(j=>b[j]+(c[j]-b[j])*k/lc);for(let s=0;s<=steps;s++){const t=s/steps;out.push([0,1].map(j=>(1-t)*(1-t)*p[j]+2*t*(1-t)*b[j]+t*t*q[j]));}}return out;}
const dense=(points,step,closed=false)=>{const out=[],n=points.length;for(let i=0;i<(closed?n:n-1);i++){const a=points[i],b=points[(i+1)%n],m=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/step));for(let k=0;k<m;k++)out.push(a.map((v,j)=>mix(v,b[j],k/m)));}if(!closed)out.push(points.at(-1));return out;};
// A raised moulding along places on the body: rounded across, `width` and `high` may change along it.
function moulding(out,places,width,high,colour,finish,{closed=false,lift=0,across=4}={}){const n=places.length,first=out.position.length/3;places.forEach(({p,n:up},i)=>{const a=places[closed?(i+n-1)%n:Math.max(0,i-1)].p,b=places[closed?(i+1)%n:Math.min(n-1,i+1)].p,along=norm(add(b,a,-1)),side=norm(cross(up,along)),t=i/(n-1),w=(typeof width==='function'?width(t):width)/2,h=typeof high==='function'?high(t):high;
  for(let j=0;j<=across;j++){const g=(j/across-.5)*Math.PI,s=Math.sin(g),c=Math.cos(g);put(out,add(add(p,side,s*w),up,lift+h*c**.8),norm(add(side.map(v=>v*s*h/Math.max(w,h)*1.4),up,c+.08)),colour,finish);}});
 const m=across+1;for(let i=0;i<(closed?n:n-1);i++)for(let j=0;j<across;j++){const a=first+i*m+j,b=first+(i+1)%n*m+j;out.index.push(a,b,a+1,a+1,b,b+1);}}
// A soft-edged block: seats, lamps, handles.
function block(out,centre,size,round,colour,finish,{turn=[0,0,0],n=2,shape=null}={}){const [sx,cx]=[Math.sin(turn[0]),Math.cos(turn[0])],[sy,cy]=[Math.sin(turn[1]),Math.cos(turn[1])],[sz,cz]=[Math.sin(turn[2]),Math.cos(turn[2])],spin=([x,y,z])=>{[x,y]=[x*cz-y*sz,x*sz+y*cz];[x,z]=[x*cy+z*sy,z*cy-x*sy];[y,z]=[y*cx-z*sx,y*sx+z*cx];return [x,y,z];},half=size.map(v=>v/2),r=Math.min(round,...half);
 for(let f=0;f<6;f++){const axis=f>>1,s=f&1?-1:1,u=(axis+1)%3,v=(axis+2)%3,b=out.position.length/3,m=n+2,step=[-1,...Array.from({length:n},(_,i)=>i/(n-1)*2-1),1];for(let i=0;i<m;i++)for(let j=0;j<m;j++){const c=[0,0,0],g=[0,0,0],lie=(k,w)=>{const e=k===0||k===m-1;c[w]=e?step[k]*(half[w]-r)*1:step[k]*(half[w]-r);g[w]=e?step[k]*1:0;};lie(i,u);lie(j,v);c[axis]=s*(half[axis]-r);g[axis]=s;const d=norm(g);let p=add(c,d,r);if(shape)p=shape(p,half);put(out,add(centre,spin(p)),spin(d),typeof colour==='function'?colour(p):colour,finish);}
  for(let i=0;i<m-1;i++)for(let j=0;j<m-1;j++){const a=b+i*m+j,c=a+m;if(s>0)out.index.push(a,c,a+1,a+1,c,c+1);else out.index.push(a,a+1,c,a+1,c+1,c);}}}
// A bar along points, round.
function rod(out,points,radius,colour,finish,sides=7){const b=out.position.length/3,n=points.length;points.forEach((p,i)=>{const d=norm(add(points[Math.min(n-1,i+1)],points[Math.max(0,i-1)],-1)),a=norm(cross(Math.abs(d[1])<.9?[0,1,0]:[1,0,0],d)),c=cross(d,a),r=typeof radius==='function'?radius(i/(n-1)):radius;for(let k=0;k<sides;k++){const w=k/sides*Math.PI*2,m=add(a.map(v=>v*Math.cos(w)),c,Math.sin(w));put(out,add(p,m,r),m,colour,finish);}});for(let i=0;i<n-1;i++)for(let k=0;k<sides;k++){const a=b+i*sides+k,c=b+i*sides+(k+1)%sides;out.index.push(a,c,a+sides,c,c+sides,a+sides);}}

// --- The drawing ------------------------------------------------------------------------------------
// Side windows, seen from the side [z, y]; the arch follows the roof edge.
const GRILLE=[[0,.872],[.49,.866,.03],[.578,.818,.03],[.565,.52,.02],[.23,.402,.05],[0,.398]];
const FOOT=line([[-2.7,.31,.285],[-2.07,.31,.285],[-1.16,.268,.254],[0,.312,.295],[.12,.32,.3],[.22,.345,.31],[1.07,.45,.395],[1.985,.385,.358],[2.6,.47,.442],[2.7,.47,.442]]);
const DOOR={front:-.12,hinge:[.93,0,-.13]};
async function createBody(shape,detail,pause){const {long,wall,lid,rim,edge,onSide,onNose,onTail,at,where}=shape,solid=sheet(),glass=sheet(),door=sheet(),pane=sheet();
 const place=(z,y)=>wall(...onSide(z,y)),onLid=(x,z)=>lid(x,z);
 // where the window arch runs: a hand's breadth inside the roof edge
 const roofLine=(z,inset)=>{const e=edge(z);return e[1]-inset;};
 const arch=[];for(let z=.87;z>-1.42;z-=.06)arch.push([z,roofLine(z,mix(.046,.06,ease(.8,.35,z)))]);
 const window=soften([[.925,.998],...arch.filter(([z,y])=>y>1.02),[-1.53,1.135,.03],[-1.37,1.004,.06]],.03,true,2),view=shapeOf(window);
 const rearEdge=y=>line([[.3,-1.03],[.46,-1.045],[.53,-1.062],[.66,-1.125],[.8,-1.262],[.92,-1.345],[1,-1.35],[1.1,-1.29],[1.24,-1.19],[1.45,-1.06]])(y)[0];
 const doorTop=z=>roofLine(z,.02),low=z=>FOOT(-z)[0]+.006;
 const isDoor=([x,y,z])=>x<.3||Math.abs(z)>1.7?1:Math.max(z-DOOR.front,rearEdge(y)-z,low(z)-y,y-doorTop(z));
 // --- the side, from the nose to the tail
 const columns=[],marks=[0,.12,.24,.36,.46,.54,.62,.7,.78,.86,.94,1.02,1.1];for(const v of marks)columns.push(v);const step=.085/detail;for(let v=1.1+step;v<long-1.35;v+=step)columns.push(v);for(let v=0;v<=14;v++)columns.push(long-1.35+1.35*v/14);
 const rows=[0,.05,.1,.16,.23,.3,.38,.46,.54,.62,.7,.78,.85,.92,.97,1,...(detail>.8?[1.07,1.15,1.24,1.34,1.45,1.56,1.67,1.77,1.86,1.93,1.97,2]:[1.1,1.24,1.4,1.56,1.72,1.84,1.93,2])];
 const side=net(wall,columns,rows);let rest=side.T;
 const cut=f=>{const [a,b]=side.split(rest,f);rest=b;return a;};
 const wheel=z0=>([x,y,z])=>x<.5?1:Math.hypot(z-z0,y-WHEEL)-ARCH,holes=[FRONT,REAR].map(z=>cut(wheel(z)));
 for(const h of holes){const ring=side.border(h).filter(([a,b])=>[a,b].every(i=>Math.abs(Math.hypot(side.V[i].p[2]-(side.V[i].p[2]>0?FRONT:REAR),side.V[i].p[1]-WHEEL)-ARCH)<.012));side.hem(solid,ring,()=>[-1,0,0],[[0,C.black,RUBBER],[.31,C.black,RUBBER]]);}
 const grille=shapeOf([...GRILLE,...GRILLE.slice(1,-1).reverse().map(([x,y])=>[-x,y])]);cut(([x,y,z])=>z<2.2?1:grille(x,y));
 const footOf=(p,k)=>FOOT(clamp(-p[2],-2.7,2.7))[k];
 const lower=cut(p=>p[1]-footOf(p,1)),strip=cut(p=>p[1]-footOf(p,0));
 side.lay(solid,lower,p=>C.trim.map(v=>v*mix(.75,1,ease(.16,.34,p[1]))),MATTE);side.lay(solid,strip,C.chrome,CHROME,.004);
 // the rear door comes away in one piece
 const hole=cut(isDoor),[leaf]=side.split(hole,p=>isDoor(p)+.0035);
 const dress=(list,into,panes)=>{let left=list;const take=f=>{const [a,b]=side.split(left,f);left=b;return a;};const isView=([x,y,z])=>x<.3||y<.97?1:view(z,y),opening=take(isView);side.lay(into,left,p=>C.white.map(v=>v*mix(.9,1,ease(.25,.6,p[1]))),PAINT);
  left=opening;const post=take(([,,z])=>Math.abs(z-DOOR.front)-.062),slant=take(([,y,z])=>Math.abs(z-rearEdge(y)-.006)-.016),clear=take(([,y,z])=>view(z,y)+.017);side.lay(into,[...post,...slant,...left],C.black,GLOSS);side.lay(panes,clear,C.white,GLOSS);};
 await pause();dress(rest,solid,glass);dress(leaf,door,pane);await pause();
 // --- thickness of the door, its lining, and the frame it closes into
 {const edges=side.border(leaf),frame0=side.border(hole),inward=()=>[-1,0,0];side.hem(door,edges,inward,[[0,C.white,PAINT],[.03,C.white,PAINT],[.034,C.black,RUBBER],[.055,C.black,RUBBER]]);side.hem(solid,frame0.map(([a,b])=>[b,a]),inward,[[0,C.black,RUBBER],[.03,C.black,RUBBER],[.034,p=>p[1]>.96?C.black:C.white,LEATHER],[.13,p=>p[1]>.96?C.black:C.white,LEATHER]]);
  let left=leaf;const [frame,card]=side.split(left,p=>.955-p[1]);const lining=(list,depth,colour,finish)=>{const seen=new Map(),b=[];for(const t of list){const o=t.map(i=>{let k=seen.get(i);if(k===undefined){const v=side.V[i];k=put(door,[v.p[0]-depth(v.p),v.p[1],v.p[2]],[-1,0,0],colour(v.p),finish);seen.set(i,k);}return k;});b.push(o);}for(const [a,c,d] of b)door.index.push(a,d,c);};
  const [,bars]=side.split(frame,([,y,z])=>view(z,y)+.03);lining(bars,()=>.055,()=>C.black,RUBBER);const [low1,rest1]=side.split(card,p=>p[1]-.5),[mid1,high1]=side.split(rest1,p=>p[1]-.89),deepness=p=>.055+.02*ease(.955,.93,p[1])*ease(.36,.42,p[1]);for(const [list,c] of [[low1,C.tanDeep],[mid1,C.cream],[high1,C.tanDeep]])lining(list,deepness,()=>c,LEATHER);
  block(door,[.835,.74,-.64],[.075,.06,.62],.028,C.tan,LEATHER);block(door,[.8,.79,-.5],[.02,.028,.2],.01,C.chrome,CHROME);}
 // --- the top: bonnet, screens, roof, boot
 const zE=2.05,qE=where(2,zE,.6,1.6),zT=-2.24,qT=where(2,zT,long-1.6,long-.4),edgeAt=q=>rim[0].map((_,i)=>{const k=q/long*420,a=clamp(Math.floor(k),0,419);return mix(rim[a][i],rim[a+1][i],k-a);}),z0=rim[0][2],z1=rim.at(-1)[2];
 const top=(q,t)=>{const e=edgeAt(q),zc=q<qE?mix(z0,edgeAt(qE)[2],q/qE):q>qT?mix(edgeAt(qT)[2],z1,(q-qT)/(long-qT)):e[2];if(t===0){const w=wall(q,2);const l=lid(e[0],e[2]);return {p:w.p,n:q>qE&&q<qT?norm(add(w.n,l.n)):l.n};}return lid(e[0]*(1-t),mix(e[2],zc,t));};
 await pause();const over=net(top,columns,detail>.8?[0,.02,.045,.08,.13,.2,.3,.42,.56,.7,.85,1]:[0,.03,.075,.14,.25,.4,.6,.8,1]);let deck=over.T;const slice=f=>{const [a,b]=over.split(deck,f);deck=b;return a;};
 const across=(x,z)=>Math.abs(x)/Math.max(edge(z)[0],.02),cowl=x=>1.05-.14*(x/.86)**2,brow=x=>.34-.08*(x/.69)**2;
 const forward=slice(([x,,z])=>Math.max(z-cowl(x)-.035,brow(x)-z,(across(x,z)-.95)*.8)),[behind,cowling]=over.split(forward,([x,,z])=>z-cowl(x)),[screen,beside]=over.split(behind,([x,,z])=>(across(x,z)-.935)*.75);over.lay(solid,cowling,C.black,MATTE);over.lay(solid,beside,C.black,GLOSS);
 const roof=shapeOf(soften([[.545,.235],[.555,-.3],[.555,-.9],[.535,-1.235],[-.535,-1.235],[-.555,-.9],[-.555,-.3],[-.545,.235]],.07)),sky=slice(([x,,z])=>Math.abs(z)>1.7||z>.4?1:roof(x,z));
 const back=slice(([x,,z])=>Math.max(z+1.345-.05*(x/.6)**2,-(z+2.04-.05*(x/.75)**2),(across(x,z)-.88)*.7));
 // a dark border round every pane
 const rimmed=(list,f)=>{const [clear,dark]=over.split(list,f);over.lay(solid,dark,C.black,GLOSS);over.lay(glass,clear,C.white,GLOSS);};
 rimmed(screen,([x,,z])=>Math.max(z-cowl(x)+.05,brow(x)-z+.02,(across(x,z)-.91)*.75));rimmed(sky,([x,,z])=>roof(x,z)+.022);rimmed(back,([x,,z])=>Math.max(z+1.345-.05*(x/.6)**2+.03,-(z+2.04-.05*(x/.75)**2)+.03,(across(x,z)-.84)*.7));
 over.lay(solid,deck,C.white,PAINT);
 await pause();
 // --- lines between the panels
 const seam=(places,w=.006)=>moulding(solid,places,w,.0006,C.black,RUBBER,{lift:.0006,across:2}),up=(z,...ys)=>ys.map(y=>place(typeof z==='function'?z(y):z,y));
 const heights=(a,b,n)=>Array.from({length:n+1},(_,i)=>mix(a,b,i/n));
 seam(up(y=>line([[.27,.935],[.5,.955],[.7,.98],[.9,.995],[.99,.97]])(y)[0],...heights(.99,.285,14)));
 seam(up(DOOR.front,...heights(.975,.335,14)),.007);
 {const n=20,p=[];for(let i=0;i<=n;i++)p.push(wall(mix(where(2,2.02,.6,1.8),where(2,1,1.4,3.2),i/n),2));seam(p);}
 seam(Array.from({length:15},(_,i)=>onLid(mix(0,.79,i/14),-2.08+.045*(i/14)**2)));seam(Array.from({length:9},(_,i)=>{const z=mix(-2.035,-2.48,i/8);return onLid(edge(z)[0]*.94,z);}));
 // --- bright work
 const chain=points=>points.map(([z,y])=>place(z,y)),band=(points,into,f)=>{// the window arch, shared between body and door
  const list=chain(points),run=[];let part=[],mine=null;const all=[...list,list[0]];for(const s of all){const d=isDoor(s.p)<0;if(mine===null)mine=d;if(d!==mine){part.push(s);run.push([mine,part]);part=[s];mine=d;}else part.push(s);}run.push([mine,part]);for(const [d,p] of run)if(p.length>1)moulding(d?door:solid,p,f,.011,C.chrome,CHROME,{across:4});};
 band(dense(window,.05,true),null,.024);
 {// handles, spear on the wing, small wings on the pillar
  for(const [o,z,y] of [[solid,.075,.862],[door,-1.06,.872]]){const s=place(z,y);block(o,add(s.p,s.n,.002),[.012,.036,.175],.006,C.chrome,CHROME,{turn:[0,0,.12]});block(o,add(place(z-.045,y).p,s.n,.007),[.008,.016,.06],.004,C.black,GLOSS,{turn:[0,0,.12]});}
  moulding(solid,Array.from({length:9},(_,i)=>place(mix(1.2,.8,i/8),mix(.795,.815,i/8))),t=>.026*Math.sin(Math.PI*clamp(.12+t*.8))**.5,.007,C.chrome,CHROME);
  for(const k of [1,-1])moulding(solid,Array.from({length:5},(_,i)=>{const t=i/4;return place(-1.76+k*.045*t**.8,1.045+.042*t);}),t=>.02*(1-t*.75),.005,C.gold,CHROME,{lift:.002});}
 {// mirror on the front door
  const s=place(.76,.988);rod(solid,[add(s.p,[-.02,-.02,0]),add(s.p,[.05,.005,-.005]),add(s.p,[.1,.022,-.01])],.013,C.dark,GLOSS);const c=add(s.p,[.135,.062,-.01]);block(solid,c,[.19,.105,.1],.045,p=>p[1]<-.02?C.dark:C.white,PAINT,{n:4,shape:(p,h)=>[p[0],p[1]*mix(1,.78,clamp(p[0]/h[0]*.5+.5)),p[2]*(1-.25*clamp(p[0]/h[0]))]});block(solid,add(c,[-.012,-.002,-.046]),[.135,.068,.008],.004,hue('#9fb0b9'),CHROME);}
 await pause();
 // --- the face: grille, light line, lamps
 {const deep=.055,n=13,half=x=>{let a=.398,b=.872;for(let i=0;i<GRILLE.length-1;i++){const [x1,y1]=GRILLE[i],[x2,y2]=GRILLE[i+1];if((x1<=x)!==(x2<=x)||(x1===x)){const y=y1+(y2-y1)*((x-x1)/((x2-x1)||1));if(y>.64)b=Math.min(b,y);else a=Math.max(a,y);}}return [a,b];};
  const bar=(x,w,colour,finish,out)=>{const [a,b]=half(Math.min(.56,x)),rows=[[a-.01,0],[mix(a,b,.33),0],[mix(a,b,.66),0],[b-.05,0],[b-.012,.02],[b+.008,.05]];let last=null;for(const [y,set] of rows){const z=wall(...onNose(x,Math.min(y,.89))).p[2]-out-set,o=[[x-w/2,y,z-deep+.012],[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y,z-deep+.012]],m=[[-1,0,.2],[-.45,.1,1],[.45,.1,1],[1,0,.2]].map(q=>norm([q[0],q[1]+set*8,q[2]])),i=o.map((q,k)=>put(solid,q,m[k],colour,finish));if(last)for(let k=0;k<3;k++)solid.index.push(last[k],last[k+1],i[k],last[k+1],i[k+1],i[k]);last=i;}};
  for(let i=0;i<n;i++)bar(.0225+i*.0435,.02,C.dark,GLOSS,.008);bar(0,.012,C.gold,CHROME,-.001);
  // the dark behind it
  const b=put(solid,[0,.635,2.6-deep-.01],[0,0,1],C.black,RUBBER);let last=null;for(const [x,y] of GRILLE){const w=wall(...onNose(x,Math.min(y,.89))),i=put(solid,[x,y+(y>.635?.012:-.012),w.p[2]-deep-(y>.78?.02:0)],[0,0,1],C.black,RUBBER);if(last!==null)solid.index.push(b,last,i);last=i;}
  const half1=dense(soften(GRILLE,.03,false),.045),face=([x,y])=>{const w=wall(...onNose(Math.abs(x),y));return {p:[x<0?-w.p[0]:w.p[0],w.p[1],w.p[2]],n:x<0?[-w.n[0],w.n[1],w.n[2]]:w.n};};
  moulding(solid,half1.map(face),.034,.016,C.chrome,CHROME,{across:5});}
 const strips=sheet();
 {const q0=onNose(.598,.835)[0],q1=onSide(1.9,.879)[0],run=(dy,w,h,c,f,lift)=>{const p=[];for(let i=0;i<=22;i++){const t=i/22,q=mix(q0,q1,t),y=mix(.835,.882,t**1.3)+dy;p.push(wall(q,shape.vOf(q,y)));}moulding(strips,p,t=>w*(1-.75*t**3),h,c,f,{lift});};run(-.013,.02,.004,C.black,GLOSS,0);run(0,.021,.009,C.lamp,[.5,0,.9],.001);
  // a rounded lamp over dark slots with bright bars
  const Q=(u,y)=>wall(clamp(q0+.3+u,0,long),shape.vOf(q0+.3+u,y)),panel=(poly,colour,finish,lift)=>{const ys=poly.map(p=>p[1]),y0=Math.min(...ys)+1e-4,y1=Math.max(...ys)-1e-4,rows=[...new Set([...ys.map(y=>clamp(y,y0,y1)),...Array.from({length:7},(_,i)=>mix(y0,y1,i/6))])].sort((a,b)=>a-b),m=7,b=strips.position.length/3;for(const y of rows){let l=1e9,r=-1e9;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];if((p[1]<=y)!==(q[1]<=y)){const u=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);l=Math.min(l,u);r=Math.max(r,u);}});for(let k=0;k<m;k++){const w=Q(mix(l,r,k/(m-1)),y);put(strips,add(w.p,w.n,lift),w.n,colour,finish);}}for(let i=0;i<rows.length-1;i++)for(let k=0;k<m-1;k++){const a=b+i*m+k;strips.index.push(a,a+1,a+m,a+1,a+m+1,a+m);}};
  const box=[[-.078,.72],[.066,.72],[.066,.335],[.022,.335],[-.078,.555]],round=soften(box,.035);panel(round,C.black,GLOSS,.002);moulding(strips,dense(round,.04,true).map(p=>Q(...p)),.007,.004,C.dark,CHROME,{closed:true,across:3});
  for(const [y,h] of [[.685,.03],[.64,.034],[.594,.03]]){panel(soften([[-.045,y+h/2],[.045,y+h/2],[.045,y-h/2],[-.045,y-h/2]],.008),hue('#dfe8ee'),[.9,.35,.35],.006);}
  for(let i=0;i<8;i++){const y=.545-i*.026,left=mix(-.074,.024,clamp((.555-y)/.22));moulding(strips,[left+.006,mix(left,.06,.5),.06].map(u=>Q(u,y)),.007,.006,C.chrome,CHROME,{across:2,lift:.002});}}
 // a small gold bird above the grille, wings raised
 {const o=onLid(0,2.36).p;block(solid,add(o,[0,.004,0]),[.034,.012,.07],.005,C.gold,CHROME);for(const [y,z,l,h,w] of [[.026,.012,.062,.088,.03],[.022,-.004,.07,.07,.03],[.018,-.02,.074,.05,.028],[.015,-.034,.07,.03,.024]]){const pts=Array.from({length:8},(_,i)=>{const t=i/7;return {p:add(o,[.005+l*t**1.25,y+h*Math.sin(t*1.45),z-.035*t-.04*t*t]),n:norm([.75,.1,.8])};});moulding(solid,pts,t=>w*(1-t**2.2*.9)*(.55+.45*Math.sin(Math.min(1,t*2.4)*Math.PI/2)),.003,C.gold,CHROME,{across:3});}rod(solid,[add(o,[0,.006,-.02]),add(o,[0,.034,.004]),add(o,[0,.052,.026]),add(o,[0,.05,.05])],t=>.011*(1-t*.8),C.gold,CHROME,6);}
 // --- the tail: a line of light and its frame
 {const q0=onSide(-2.3,.93)[0],p=(dy)=>Array.from({length:21},(_,i)=>{const q=mix(q0,long,i/20);return wall(q,shape.vOf(q,mix(.925,.905,i/20)+dy));});moulding(strips,p(0),t=>.034*ease(0,.12,t+.02),.006,C.red,[.35,0,.3],{across:3});moulding(strips,p(.024),.008,.006,C.chrome,CHROME,{across:2});}
 return {solid,strips,glass,door,pane,onLid};}

// --- Inside -----------------------------------------------------------------------------------------
function createCabin(out){const seat=(x,z,wide,front,high=.58)=>{const lean=front?-.2:-.3,y=.43,deep=front?.52:.56;block(out,[x,y-.05,z],[wide,.17,deep],.06,C.tan,LEATHER,{turn:[-.1,0,0]});block(out,[x,y-.17,z],[wide*.86,.14,deep*.9],.03,C.tanDeep,LEATHER);
   block(out,[x,y+high*.48,z-deep*.5-.02-high*.07],[wide,high,.15],.06,C.tan,LEATHER,{turn:[lean,0,0]});for(const s of [-1,1])block(out,[x+s*(wide/2-.035),y+high*.4,z-deep*.5+.035-high*.05],[.075,high*.72,.12],.035,C.tanDeep,LEATHER,{turn:[lean,0,0]});
   block(out,[x,y+high+(front?.035:.075),z-deep*.5-.02-high*.19],[.24,front?.1:.14,.085],front?.03:.04,C.tan,LEATHER,{turn:[lean,0,0]});};
 seat(.4,.26,.5,true,.55);seat(-.4,.3,.5,true,.46);/* the empty front seat is low, so the bride behind it can be seen */for(const x of [.33,-.33])seat(x,-.97,.655,false);
 // floor, tunnel, parcel shelf, bulkhead
 block(out,[0,.225,-.1],[1.72,.05,2.4],.01,C.carpet,RUBBER);block(out,[0,.37,.42],[.2,.26,.85],.05,C.tanDeep,LEATHER);block(out,[0,.93,-1.52],[1.4,.05,.42],.02,C.tanDeep,LEATHER);block(out,[0,.6,-1.42],[1.5,.7,.05],.02,C.carpet,RUBBER,{n:2,turn:[-.12,0,0]});block(out,[0,.55,1.02],[1.6,.75,.05],.02,C.black,RUBBER);
 // dashboard with a wide screen, wheel in front of the driver
 block(out,[0,.86,.83],[1.62,.2,.34],.08,C.tanDeep,LEATHER);block(out,[0,.955,.9],[1.56,.04,.36],.02,C.dark,LEATHER);block(out,[.06,.95,.735],[1.02,.12,.02],.01,C.black,GLOSS,{turn:[-.16,0,0]});block(out,[0,.79,.665],[1.5,.012,.012],.005,C.gold,CHROME);
 // the wheels turn in closed housings
 for(const x of [1,-1])for(const z of [FRONT,REAR]){const b=put(out,[x*.665,WHEEL,z],[x,0,0],C.black,RUBBER);for(let i=0;i<=20;i++){const a=i/20*Math.PI*2;put(out,[x*.665,Math.max(.215,WHEEL+Math.cos(a)*(ARCH+.015)),z+Math.sin(a)*(ARCH+.015)],[x,0,0],C.black,RUBBER);if(i)out.index.push(b,b+i,b+i+1);}}
 const hub=[.4,.86,.6],tilt=.42,ring=[];for(let i=0;i<=22;i++){const a=i/22*Math.PI*2,x=Math.cos(a)*.18,y=Math.sin(a)*.18;ring.push([hub[0]+x,hub[1]+y*Math.cos(tilt),hub[2]+y*Math.sin(tilt)]);}rod(out,ring,.014,C.dark,LEATHER,6);block(out,hub,[.12,.08,.035],.015,C.dark,LEATHER,{turn:[-tilt,0,0]});for(const a of [0,Math.PI,-Math.PI/2])rod(out,[hub,[hub[0]+Math.cos(a)*.175,hub[1]+Math.sin(a)*.175*Math.cos(tilt),hub[2]+Math.sin(a)*.175*Math.sin(tilt)]],.011,C.chrome,CHROME,5);rod(out,[hub,[hub[0],hub[1]-.03,hub[2]+.2]],.025,C.dark,LEATHER,6);}

// --- Wheels -----------------------------------------------------------------------------------------
function createWheel(detail){const o=sheet(),n=detail>.8?48:32,lathe=(profile,colour,finish)=>{const b=o.position.length/3,m=profile.length;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;profile.forEach(([x,r],j)=>{const p=profile[Math.max(0,j-1)],q=profile[Math.min(m-1,j+1)],dx=q[0]-p[0],dr=q[1]-p[1],l=Math.hypot(dx,dr)||1;put(o,[x,Math.cos(a)*r,Math.sin(a)*r],[dr/l,Math.cos(a)*dx/l,Math.sin(a)*dx/l],colour,finish);});}for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=b+i*m+j;o.index.push(a,a+m,a+1,a+1,a+m,a+m+1);}};
 lathe([[-.1,.28],[-.125,.32],[-.13,.355],[-.12,.39],[-.09,.403],[0,.405],[.09,.403],[.12,.39],[.13,.355],[.127,.32],[.116,.296]],C.rubber,RUBBER);
 lathe([[.116,.297],[.121,.293],[.12,.284],[.112,.279]],C.chrome,CHROME);lathe([[.112,.279],[.05,.272],[-.09,.265]],C.black,RUBBER);
 // five broad blades with an opening at the rim between them, a bright line down each
 const dish=line([[0,.108],[.05,.1],[.09,.072],[.16,.078],[.23,.094],[.28,.106]]),face=(r,a)=>{const e=.003,x=dish(r)[0],d=(dish(r+e)[0]-dish(Math.max(0,r-e))[0])/(2*e),c=Math.cos(a),s=Math.sin(a);return {p:[x,c*r,s*r],n:norm([1,-d*c,-d*s])};};
 const m=detail>.8?60:40,blades=net(face,[.045,.075,.11,.15,.19,.225,.252,.28],Array.from({length:m+1},(_,i)=>i/m*Math.PI*2)),fifth=Math.PI*2/5;
 const [gaps,metal]=blades.split(blades.T,([,y,z])=>{const r=Math.hypot(y,z),a=((Math.atan2(z,y)%fifth)+fifth)%fifth-fifth/2;return Math.max(.186-r,r-.268,Math.abs(a)*r-mix(.03,.088,clamp((r-.186)/.08)));});
 blades.lay(o,metal,C.rim,[.9,.45,0]);{const b=blades.border(gaps);blades.hem(o,b,()=>[-1,0,0],[[0,C.dark,RUBBER],[.05,C.black,RUBBER]]);}
 {const b=put(o,[.02,0,0],[1,0,0],C.black,RUBBER);for(let i=0;i<=24;i++){const a=i/24*Math.PI*2;put(o,[.02,Math.cos(a)*.27,Math.sin(a)*.27],[1,0,0],C.black,RUBBER);if(i)o.index.push(b,b+i,b+i+1);}}
 for(let k=0;k<5;k++)moulding(o,Array.from({length:7},(_,i)=>{const t=i/6;return face(mix(.075,.274,t),k*fifth+.16*(1-t)**2);}),.0075,.004,C.chrome,CHROME,{across:2,lift:.001});
 lathe([[.106,.058],[.118,.056],[.122,.047],[.12,.04]],C.chrome,CHROME);lathe([[.12,.04],[.124,.02],[.125,.001]],C.dark,GLOSS);for(const s of [1,-1])moulding(o,Array.from({length:4},(_,i)=>({p:[.126,-.008+.02*i/3,s*.026*i/3],n:[1,0,0]})),t=>.012*(1-t*.6),.003,C.gold,CHROME,{across:2});
 return o;}

// --- Paint, glass -----------------------------------------------------------------------------------
// What a shiny surface sees around it: light sky, a line of trees, the pale ground.
const AROUND=`
vec3 around(vec3 d){float h=d.y,a=atan(d.x,d.z),trees=.035+.02*sin(a*3.+1.)+.012*sin(a*7.+2.)+.008*sin(a*17.);
 vec3 sky=mix(vec3(1.05,1.,.92),vec3(.62,.70,.79),smoothstep(0.,.8,h))+vec3(.6,.56,.48)*smoothstep(.5,1.,dot(d,normalize(vec3(-.35,.62,.55))));
 vec3 ground=mix(vec3(.58,.54,.47),vec3(.20,.19,.17),smoothstep(0.,.75,-h));
 return mix(mix(ground,sky,smoothstep(-.01,.015,h)),vec3(.24,.23,.21),(1.-smoothstep(trees-.015,trees+.03,h))*smoothstep(-.05,-.005,h)*.75);}
vec3 mirrored(vec3 d){float h=d.y;vec3 up=mix(vec3(1.25,1.22,1.16),vec3(.34,.39,.46),smoothstep(.02,.7,h))+vec3(1.1)*smoothstep(.86,.98,dot(d,normalize(vec3(-.35,.62,.55)))),down=mix(vec3(.10,.10,.10),vec3(.52,.48,.42),smoothstep(.0,.65,-h));return mix(down,up,smoothstep(-.03,.03,h));}
float daylight(){
#if NUM_HEMI_LIGHTS > 0
 return hemisphereLights[0].skyColor.r/1.8;
#else
 return 1.;
#endif
}`;
function shellMaterial(THREE){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,side:THREE.DoubleSide});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 finish;varying vec3 vFinish;').replace('#include <begin_vertex>','#include <begin_vertex>\nvFinish=finish;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFinish;').replace('#include <lights_pars_begin>','#include <lights_pars_begin>'+AROUND)
  // seen from inside, a painted panel shows its pale lining
  .replace('#include <color_fragment>','#include <color_fragment>\nfloat lining=gl_FrontFacing?0.:step(.95,vFinish.x)*(1.-vFinish.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.53,.43),lining);')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float day=daylight(),shine=vFinish.x*(1.-lining),metal=vFinish.y,nv=saturate(dot(geometryNormal,geometryViewDir)),edge=pow(1.-nv,5.);vec3 R=normalize((vec4(reflect(-geometryViewDir,geometryNormal),0.)*viewMatrix).xyz),room=around(R);
   float paint=step(.95,vFinish.x)*(1.-metal)*(1.-lining),light=dot(diffuseColor.rgb,vec3(.3,.5,.2)),coat=shine*mix(mix(.055,.13,paint*light),1.,edge*mix(.5,.8,light));
   // paint keeps its own colour and takes none from the grass
   float grey=dot(reflectedLight.indirectDiffuse,vec3(.3,.5,.2));reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,diffuseColor.rgb/max(light,.004)*grey*1.2,paint*.85);float glint=pow(saturate(dot(R,normalize(vec3(-.35,.84,.45)))),900.)*shine;
   reflectedLight.directSpecular*=.25*shine;reflectedLight.directDiffuse*=1.-metal;reflectedLight.indirectDiffuse*=1.-metal;reflectedLight.directDiffuse*=1.-coat;reflectedLight.indirectDiffuse*=1.-coat;
   reflectedLight.indirectSpecular=day*(mix(room*coat,mirrored(R)*diffuseColor.rgb*(.9+.1*edge)*shine,metal)+vec3(2.6)*glint);
   totalEmissiveRadiance+=diffuseColor.rgb*vFinish.z;}`);};return m;}
function glassMaterial(THREE){const m=new THREE.MeshStandardMaterial({color:'#dfe9ec',roughness:.3,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <lights_pars_begin>','#include <lights_pars_begin>'+AROUND)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float day=daylight(),nv=saturate(dot(geometryNormal,geometryViewDir)),edge=.04+.96*pow(1.-nv,5.);vec3 R=normalize((vec4(reflect(-geometryViewDir,geometryNormal),0.)*viewMatrix).xyz);float glint=pow(saturate(dot(R,normalize(vec3(-.35,.84,.45)))),900.);
   float veil=clamp(edge*1.05+.05,0.,.85);reflectedLight.directDiffuse=reflectedLight.indirectDiffuse=reflectedLight.directSpecular=vec3(0.);reflectedLight.indirectSpecular=day*(around(R)*mix(vec3(.55,.62,.66),vec3(1.),edge)+vec3(1.4)*glint*.3);diffuseColor.a=max(veil,glint*.3);}`);};return m;}

// The pink plate, front and back.
function paintPlate(canvas){canvas.width=1024;canvas.height=276;const g=canvas.getContext('2d'),w=1024,h=276,round=(m,r)=>{g.beginPath();g.roundRect(m,m,w-2*m,h-2*m,r);},shade=g.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#ff8fb6');shade.addColorStop(1,'#ec5f92');g.fillStyle=shade;g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=9;round(17,34);g.stroke();
 const heart=(x,y,r)=>{g.beginPath();g.moveTo(x,y+r*.95);g.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.85,y-r*1.15,x,y-r*.35);g.bezierCurveTo(x+r*.85,y-r*1.15,x+r*1.5,y-r*.1,x,y+r*.95);g.fill();};g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';let size=132;do g.font=`700 ${size-=2}px Montserrat, "Segoe UI", Arial, sans-serif`;while(g.measureText('Happy Wedding').width>800);g.fillText('Happy Wedding',w/2,h/2+6);for(const x of [66,w-66])heart(x,h/2,25);return canvas;}

// The soft shadow a vehicle stands in, for one that is two wide and two long: stretch it to the size of the vehicle.
export function createShadow(THREE){const n=56,rings=[[.8,.925,.62],[.98,.995,.55],[1.17,1.065,.2],[1.44,1.165,0]],position=[],color=[],index=[];for(const [wide,long,dark] of rings)for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);position.push(wide*Math.sign(s)*Math.abs(s)**.42,0,long*Math.sign(c)*Math.abs(c)**.36);color.push(.09,.075,.06,dark);}
 for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;index.push(a,a+n,b,b,a+n,b+n);}for(let i=1;i<n-1;i++)index.push(0,i,i+1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(position,3));g.setAttribute('color',new THREE.Float32BufferAttribute(color,4));g.setIndex(index);return new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,toneMapped:false}));}

// One plate for all: the picture is painted once, and once more when the invitation's own letters are there.
let plateFace=null;
export function createPlate(THREE,width){if(!plateFace&&typeof document!=='undefined'){const canvas=paintPlate(document.createElement('canvas')),map=new THREE.CanvasTexture(canvas);document.fonts?.load?.('700 132px Montserrat').then(f=>{if(f.length){paintPlate(canvas);map.needsUpdate=true;}},()=>{});
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;plateFace={shape:new THREE.PlaneGeometry(1,.27),face:new THREE.MeshStandardMaterial({map,roughness:.5,emissive:'#ffffff',emissiveMap:map,emissiveIntensity:.3})};}
 if(!plateFace)return new THREE.Group();const plate=new THREE.Mesh(plateFace.shape,plateFace.face);plate.scale.setScalar(width);return plate;}
// It is drawn in short pieces with a `pause` between them, so the page never stands still meanwhile.
export async function createWeddingCar(THREE,{phone=false,pause=()=>{}}={}){const detail=phone?.75:1,shape=createShape();await pause();const body=await createBody(shape,detail,pause),car=new THREE.Group();car.name='Xe hoa';await pause();
 const shell=shellMaterial(THREE),clear=glassMaterial(THREE);
 const build=(o,material,parent=car,order=0)=>{const g=new THREE.BufferGeometry(),set=(name,a)=>g.setAttribute(name,new THREE.Float32BufferAttribute(a,3));set('position',o.position);set('normal',o.normal);set('color',o.colour);set('finish',o.finish);g.setIndex(o.index);const mesh=new THREE.Mesh(g,material);mesh.renderOrder=order;parent.add(mesh);return mesh;};
 const join=(a,b)=>{const n=a.position.length/3;for(const k of ['position','normal','colour','finish'])for(const v of b[k])a[k].push(v);for(const i of b.index)a.index.push(i+n);return a;};
 // The left half is drawn, the right half is its mirror image; the grille is drawn whole.
 const all=join(body.solid,body.strips),copy=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,v.slice()]));mirror(copy(all),all);createCabin(all);block(all,[0,.525,2.6],[.584,.173,.018],.007,C.chrome,CHROME);block(all,[0,.66,-2.58],[.584,.173,.018],.007,C.chrome,CHROME);build(all,shell);await pause();
 build(mirror(copy(body.glass),body.glass),clear,car,6);
 const doors=[1,-1].map(side=>{const hinge=new THREE.Group(),h=DOOR.hinge,shift=o=>{const p=o.position.slice();for(let i=0;i<p.length;i+=3){p[i]-=side*h[0];p[i+2]-=h[2];}return {...o,position:p};};hinge.position.set(side*h[0],0,h[2]);const solid=side>0?body.door:mirror(body.door),pane=side>0?body.pane:mirror(body.pane);build(shift(solid),shell,hinge);build(shift(pane),clear,hinge,6);car.add(hinge);return hinge;});await pause();
 const wheelShape=createWheel(detail),first=build(wheelShape,shell,new THREE.Group()),wheels=[];for(const [x,z] of [[.985,FRONT],[-.985,FRONT],[.985,REAR],[-.985,REAR]]){const w=new THREE.Group(),m=new THREE.Mesh(first.geometry,shell);w.position.set(x-Math.sign(x)*.127,WHEEL,z);w.rotation.y=x>0?0:Math.PI;w.add(m);car.add(w);wheels.push(w);}
 await pause();
 // flowers
 let flowers;{const corners=[1,-1].map(s=>{const {p,n}=body.onLid(.66,.35);return {p:[p[0]*s,p[1],p[2]],n:[n[0]*s,n[1],n[2]],out:[s,.1,.25]};}),o=await makeGarland(body.onLid,corners,{detail:phone?.7:1,pause}),g=new THREE.BufferGeometry();for(const [name,a] of [['position',o.position],['normal',o.normal],['color',o.colour]])g.setAttribute(name,new THREE.Float32BufferAttribute(a,3));g.setIndex(o.index);flowers=new THREE.Mesh(g,petalMaterial(THREE));car.add(flowers);}
 // plates
 for(const [y,z,turn] of [[.525,2.612,0],[.66,-2.592,Math.PI]]){const plate=createPlate(THREE,.56);plate.position.set(0,y,z);plate.rotation.y=turn;car.add(plate);}
 car.userData={wheels,doors,flowers,open(left,right){doors[0].rotation.y=-left*1.25;doors[1].rotation.y=right*1.25;}};
 return car;}
// The tools it is drawn with, for the other vehicles of the convoy.
export {clamp,mix,ease,add,cross,norm,hue,line,curve,C,PAINT,CHROME,GLOSS,MATTE,LEATHER,RUBBER,sheet,put,mirror,net,shapeOf,soften,dense,moulding,block,rod,shellMaterial,paintPlate};
