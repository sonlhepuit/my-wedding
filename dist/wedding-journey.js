(function(root){'use strict';
const cycle=186000,travel=83000,pause=10000;
function tripFrame(ms){const t=((ms%cycle)+cycle)%cycle;return t<travel?{phase:'out',progress:t/travel}:t<travel+pause?{phase:'pickup',progress:1}:t<travel*2+pause?{phase:'back',progress:(t-travel-pause)/travel}:{phase:'home',progress:1};}
function sampleRoute(points,progress){const lengths=[0];let total=0;for(let i=1;i<points.length;i++){total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(total);}const target=Math.max(0,Math.min(1,progress))*total;let i=1;while(i<points.length-1&&lengths[i]<=target)i++;const a=points[i-1],b=points[i],distance=lengths[i]-lengths[i-1],t=distance?(target-lengths[i-1])/distance:0;return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,heading:Math.atan2(b[0]-a[0],b[1]-a[1])};}

// One clock for the 2D map, the 3D scene and the controls (milliseconds).
const TIMELINE={
 duration:336000,out:[40500,106000],back:[195500,261000],
 stages:[
  [0,'departure','Khởi hành · Xe hoa ra trước cổng, đoàn xe nối phía sau',6],
  [13000,'groomBoarding','Chú rể ra xe hoa',6],
  [23000,'partyBoarding','Đội hình nhà trai lên xe',6],
  [40500,'out','Đoàn xe đi đón nàng',6],
  [106000,'arrivalBride','Đến nhà gái · Nhà trai xuống xe, ổn định đội hình',6],
  [121000,'welcome','Nhà trai tiến vào lễ Vu Quy',6],
  [132000,'escort','Bố dắt tay con gái bước ra',6],
  [149500,'handover','Bố trao tay cô dâu cho chú rể',6],
  [162000,'coupleBoarding','Cùng nàng bước ra xe hoa',10],
  [178000,'boarding','Quan viên hai họ lên xe',10],
  [195500,'back','Cùng nàng về nhà',10],
  [261000,'arrivalGroom','Về nhà trai · Đón hai họ xuống xe',10],
  [283000,'ceremony','Hai họ cùng bước vào lễ Thành Hôn',10],
  [295000,'champagne','Cùng rót tháp ly sâm panh',10],
  [303000,'toast','Rót rượu kính bố mẹ hai bên',10],
  [315500,'cheers','Cả hội trường nâng ly chúc mừng',10],
  [322500,'savings','Góp tiết kiệm · Cùng xây tổ ấm',10],
  [330000,'parked','Trọn vẹn chung đôi',10]
 ].map(([start,stage,label,fleetCount])=>({start,stage,label,fleetCount})),
 chapters:[[0,'Khởi hành'],[106000,'Lễ Vu Quy'],[162000,'Rước dâu'],[261000,'Thành Hôn']]
};
function stageAt(t){let found=TIMELINE.stages[0];for(const s of TIMELINE.stages)if(s.start<=t)found=s;return found;}

// Champagne is poured down the tower, then notes and coins go one by one into the piggy bank.
const RITUAL={pour:[297900,302300],gifts:{start:324300,step:900,count:6,flight:850}};
// The whole hall stands, raises a glass to the couple, drinks with them and sits down again.
// Father and bride leave the house on this beat, at a slow ceremonial pace.
const ESCORT={start:133000,speed:2.1};
const smoothStep=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k);};
// Shortest turn from a heading (site frame) towards the couple at the front of the stage.
function turnToStage(heading,u,z){const d=Math.atan2(-u,-39.7-z)-heading;return Math.atan2(Math.sin(d),Math.cos(d));}
function cheerAt(t,delay=0){const at=(from,to)=>smoothStep(from+delay,to+delay,t);const stand=at(315800,316600)*(1-at(321600,322300)),drink=at(319000,319500)*(1-at(320700,321100)),raise=at(316400,317000)*(1-at(321100,321600));return {stand,drink,raise:raise*(1.2+.35*drink),hold:raise>0?'glass':null};}
// Petal and paper cannons, in site coordinates: [time, side, u, z, height, power, kind].
const BURSTS=[
 ...[['bride',106800],['groom',261800]].flatMap(([side,t])=>[[t,side,-9,22,.8,1,'petal'],[t+250,side,9,22,.8,1,'petal'],[t+2600,side,-11,30,.8,1,'paper'],[t+2900,side,11,30,.8,1,'paper']]),
 ...[['bride',121100],['groom',283200]].flatMap(([side,t])=>[[t,side,-6,19.5,.8,.85,'paper'],[t+150,side,6,19.5,.8,.85,'paper'],...[8,-4,-16,-28].flatMap((z,i)=>[-1,1].map(x=>[t+1700+i*2100,side,x*3.6,z,.8,.62,'petal']))]),
 [157700,'bride',-4.6,-36.2,.8,.66,'petal'],[157900,'bride',4.6,-36.2,.8,.66,'petal'],
 [301600,'groom',8.2,-37.6,1.2,.6,'paper'],
 ...[-1,1].flatMap(x=>[-26,-12,2].map((z,i)=>[316900+i*250,'groom',x*3.4,z,.8,.6,i%2?'petal':'paper'])),
 ...[330300,332500].flatMap((t,i)=>[-1,1].flatMap(x=>[[t,'groom',x*8,-37.4,1.2,.72,i?'petal':'paper'],[t+500,'groom',x*4.5,-36.2,.8,.66,i?'paper':'petal']]))
].map(([time,side,u,z,y,power,kind])=>({time,side,u,z,y,power,kind}));

// Site frame, in scene units. u runs along the road towards the car park, z from the
// house (negative) to the road. The bride's site is the mirror image of the groom's.
const LAYOUT={road:46,lane:3.6,roadWidth:15,beyond:150,gate:18,stageFront:-37,stage:-41,brideDoor:11.5,walkway:37.4,
 tableRows:[10,2,-6,-14,-22,-30],tableColumns:[-15.6,-7.4,7.4,15.6],chair:2.7,
 entry:34,exit:135,stalls:[48,64,80,96,112],stallRows:[4,-24],lot:{u:[26,142],z:[-46,26]},
 // On the groom's stage, seen from the guests: champagne on the right, piggy bank on the left.
 tower:[6.5,-39.4],piggy:[-6.5,-39.4]};
const BACK_ORDER=[0,1,2,3,6,7,4,5,8,9],OUT_ORDER=[0,1,2,3,4,5];
const clamp=v=>Math.max(0,Math.min(1,v));

function track(points){const lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const total=lengths.at(-1);
 function point(s){s=Math.max(0,Math.min(total,s));let lo=1,hi=points.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(lengths[mid]<s)lo=mid+1;else hi=mid;}const a=points[lo-1],b=points[lo],d=lengths[lo]-lengths[lo-1],t=d?(s-lengths[lo-1])/d:0;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
 function pose(s,reach=1.6){const p=point(s),a=point(s-reach),b=point(s+reach);return {x:p[0],z:p[1],heading:Math.atan2(b[0]-a[0],b[1]-a[1])};}
 return {total,point,pose};}
function smooth(points,radius=7){const out=[points[0]];for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],ab=Math.hypot(b[0]-a[0],b[1]-a[1]),bc=Math.hypot(c[0]-b[0],c[1]-b[1]);if(ab<.01||bc<.01)continue;const r=Math.min(radius,ab*.48,bc*.48),before=b.map((v,k)=>v+(a[k]-v)*r/ab),after=b.map((v,k)=>v+(c[k]-v)*r/bc);for(let j=0;j<=10;j++){const t=j/10;out.push([0,1].map(k=>(1-t)*(1-t)*before[k]+2*(1-t)*t*b[k]+t*t*after[k]));}}out.push(points.at(-1));return out;}
// Constant cruising speed with an eased start and stop.
function profile(distance,speed,ease){const v=Math.min(speed,distance/ease),duration=distance/v+ease;return {duration,at(t){if(t<=0)return 0;if(t>=duration)return distance;if(t<ease)return .5*v*t*t/ease;if(t>duration-ease){const r=duration-t;return distance-.5*v*r*r/ease;}return v*(t-ease/2);}};}

function createProcession(data){
 const scale=data.sceneScale||.3,L=LAYOUT;
 const fleet=Array.from({length:10},(_,i)=>({id:i,kind:i===0?'wedding':[4,5,8,9].includes(i)?'coach':'guest',extra:i>=6}));
 // Distance of every vehicle behind the wedding car while the convoy waits at a gate.
 // On the road each gap opens by ROAD_GAP more, about one car length in all.
 const WAIT_GAP=3.2,ROAD_GAP=5,OPENING=340;
 const pitch=i=>fleet[i].kind==='coach'?13.4:i===0?8.6:7.8;
 function queue(order){const result={};let at=0;order.forEach((id,k)=>{if(k)at+=(pitch(order[k-1])+pitch(id))/2+WAIT_GAP;result[id]=at;});return result;}
 const outQueue=queue(OUT_ORDER),backQueue=queue(BACK_ORDER);
 function site(side){const h=data.homes[side],a=h.rotation||0,c=Math.cos(a),s=Math.sin(a),sign=side==='bride'?-1:1;
  const at=(x,z)=>[h.position[0]*scale+c*x+s*z,h.position[1]*scale-s*x+c*z],loc=(u,z)=>at(u*sign,z);
  const stall={};BACK_ORDER.forEach((id,k)=>{stall[id]=[L.stalls[4-k%5],L.stallRows[k<5?0:1]];});
  const near=L.road-L.lane,far=L.road+L.lane;
  return {side,sign,at,loc,rotation:a,stall,spots:fleet.map((_,i)=>loc(...stall[i])),departLane:side==='groom'?near:far,arriveLane:side==='groom'?far:near};}
 const sites={groom:site('groom'),bride:site('bride')};
 // Vietnam drives on the right: each direction keeps to its own lane.
 const road={};for(const key of ['out','back']){const points=data.routes[key].map(p=>p.map(v=>v*scale));road[key]=track(points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [p[0]-(b[1]-a[1])/d*L.lane,p[1]+(b[0]-a[0])/d*L.lane];}));}

 const itineraries=fleet.map(()=>[]),sec=1000;
 const world=(s,points,radius)=>track(smooth(points.map(p=>s.loc(...p)),radius));
 function drive(id,start,path,speed,ease=1.4){const p=profile(path.total,speed,ease);itineraries[id].push({start,end:start+p.duration*sec,sample:t=>path.pose(p.at((t-start)/sec))});return start+p.duration*sec;}
 // Leave the car park nose first and close up behind the wedding car on the road.
 function lineUp(s,order,offsets,firstMerge,headway,skip=0){order.forEach((id,k)=>{if(k<skip)return;const [u,z]=s.stall[id],front=z+14,path=world(s,[[u,z],[u,front],[L.exit,front],[L.exit,s.departLane],[offsets[id],s.departLane]]);
   const toMerge=(14+(L.exit-u)+(L.stallRows[0]+14-front))/17+.7;drive(id,firstMerge+(k-skip)*headway-toMerge*sec,path,17);});}
 function park(s,order,offsets,start,headway,skip=0){order.forEach((id,k)=>{if(k<skip)return;const [u,z]=s.stall[id],aisle=z-14;drive(id,start+(k-skip)*headway,world(s,[[-offsets[id],s.arriveLane],[L.entry,s.arriveLane],[L.entry,aisle],[u,aisle],[u,z]]),15);});}
 // The whole convoy shares one clock: gaps open after setting off, hold steady, then close on arrival.
 function convoy(order,offsets,path,[start,end]){const distance=path.total-2*L.beyond,ease=5,p=profile(distance,distance/((end-start)/sec-ease),ease);order.forEach((id,k)=>itineraries[id].push({start,end,sample:t=>{const s=p.at((t-start)/sec),r=clamp(Math.min(s,distance-s)/OPENING);return path.pose(L.beyond+s-offsets[id]-k*ROAD_GAP*r*r*(3-2*r));}}));}
 lineUp(sites.groom,OUT_ORDER,outQueue,8000,1450);
 convoy(OUT_ORDER,outQueue,road.out,TIMELINE.out);
 // The wedding car turns round and waits facing home; the others go into the car park.
 {const s=sites.bride,points=[[0,s.arriveLane],[24,s.arriveLane]],r=7;for(let i=1;i<=12;i++){const a=-Math.PI/2+i*Math.PI/12;points.push([24+Math.cos(a)*r,s.arriveLane+r+Math.sin(a)*r]);}for(let i=1;i<=12;i++){const t=i/12;points.push([24-20*t,s.arriveLane+2*r+(s.departLane-s.arriveLane-2*r)*(1-Math.cos(t*Math.PI))/2]);}points.push([0,s.departLane]);drive(0,111000,track(points.map(p=>s.loc(...p))),11);}
 park(sites.bride,OUT_ORDER,outQueue,113000,1500,1);
 lineUp(sites.bride,BACK_ORDER,backQueue,168000,1450,1);
 convoy(BACK_ORDER,backQueue,road.back,TIMELINE.back);
 park(sites.groom,BACK_ORDER,backQueue,268000,1500);
 function carPose(t,i){let current=null;for(const segment of itineraries[i])if(segment.start<=t)current=segment;
  const pose=current?current.sample(Math.min(t,current.end)):itineraries[i][0].sample(itineraries[i][0].start);
  return {...pose,moving:Boolean(current&&t>current.start&&t<current.end),location:t<TIMELINE.out[0]?(fleet[i].extra?'bride':'groom'):t<TIMELINE.out[1]?(fleet[i].extra?'bride':null):t<TIMELINE.back[0]?'bride':t<TIMELINE.back[1]?null:'groom'};}

 // People -----------------------------------------------------------------
 function floor(u,z){const ramp=(a,b,v)=>clamp((v-a)/(b-a));if(Math.abs(u)>21||z>L.gate+1)return .3;if(Math.abs(u)<9.5&&z<L.stageFront+1.2)return .5+.65*ramp(L.stageFront+1.2,L.stageFront,z)*(1-ramp(-47,-48.2,z));return .3+.2*ramp(L.gate+1,L.gate,z);}
 function person(id,look,s,u,z,face,pose='stand'){const segments=[];let here={s,u,z},busy=0;
  const add=(t,segment)=>{t=Math.max(t,busy);segments.push({start:t,end:t,s:here.s,from:[here.u,here.z],...segment});return t;};
  const gestures=[],api={id,look,segments,gestures,
   gesture(start,end,motion){gestures.push({start,end,raise:0,bow:0,hold:null,...motion});return api;},
   stand(t,direction){add(t,{pose:'stand',face:direction});return api;},
   sit(t,direction){add(t,{pose:'sit',face:direction});return api;},
   hide(t){add(t,{pose:'hidden'});return api;},
   appear(t,where,u2,z2,direction){here={s:where,u:u2,z:z2};add(t,{pose:'stand',face:direction});return api;},
   walk(t,points,speed,direction,after='stand'){t=Math.max(t,busy);const path=track(smooth([[here.u,here.z],...points],1.1)),end=t+path.total/speed*sec;segments.push({start:t,end,s:here.s,pose:'walk',path,speed,face:direction,after});here={s:here.s,u:points.at(-1)[0],z:points.at(-1)[1]};busy=end;return api;},
   follow(t,path,speed,direction){t=Math.max(t,busy);const end=t+path.total/speed*sec;segments.push({start:t,end,s:here.s,pose:'walk',path,speed,face:direction,after:'stand'});const [u,z]=path.point(path.total);here={s:here.s,u,z};busy=end;return api;},
   get free(){return busy;}};
  segments.push({start:-1,end:-1,s,from:[u,z],pose,face});return api;}
 function placed(p,t){let current=p.segments[0];for(const s of p.segments)if(s.start<=t)current=s;if(current.pose==='hidden')return {id:p.id,...p.look,visible:false,x:0,y:0,z:0,heading:0,walking:false,sit:0};
  let u,z,du,dz,walking=false,sit=0;
  if(current.pose==='walk'){const s=(t-current.start)/sec*current.speed;[u,z]=current.path.point(s);walking=t<current.end;if(walking){const a=current.path.point(s-.5),b=current.path.point(s+.5);du=b[0]-a[0];dz=b[1]-a[1];}else{[du,dz]=current.face||[0,1];if(current.after==='sit')sit=clamp((t-current.end)/500);}}
  else{[u,z]=current.from;[du,dz]=current.face||[0,1];if(current.pose==='sit')sit=1;}
  let turn=0;const gesture={raise:0,bow:0,hold:null,drink:0};for(const g of p.gestures)if(t>g.start&&t<g.end){const k=clamp(Math.min(t-g.start,g.end-t)/450),e=k*k*(3-2*k);gesture.raise=g.raise*e;gesture.bow=g.bow*e;gesture.hold=g.hold;if(g.drink){const [from,to]=g.drink,d=smoothStep(from,from+450,t)*(1-smoothStep(to-400,to,t));gesture.drink=d;gesture.raise+=(1.55-gesture.raise)*d*e;gesture.bow-=(gesture.bow+.1)*d;}}
  if(p.look.role==='guest'&&current.s===sites.groom&&t>315000&&t<323500){const c=cheerAt(t,(p.index*137)%450);Object.assign(gesture,{raise:c.raise,drink:c.drink,hold:c.hold});const n=Math.hypot(du,dz)||1;u+=du/n*.35*c.stand;z+=dz/n*.35*c.stand;sit*=1-c.stand;turn=turnToStage(Math.atan2(du,dz),u,z)*c.stand;}
  const site=current.s,w=site.loc(u,z),f=site.loc(u+du,z+dz);return {id:p.id,...p.look,visible:true,x:w[0],y:floor(u,z),z:w[1],heading:Math.atan2(f[0]-w[0],f[1]-w[1])+turn,walking,sit,...gesture};}
 // The aisle-facing chairs belong to the convoy; the other chairs hold local guests.
 const aisleSeats=side=>L.tableRows.flatMap(z=>[[1.35,-2.34],[2.7,0],[1.35,2.34]].map(([dx,dz])=>({u:side*(7.4-dx),z:z+dz,face:[side*dx,-dz]}))).sort((a,b)=>a.z-b.z);
 const seats={left:aisleSeats(-1),right:aisleSeats(1)};
 const seatList=(from,to)=>{const result=[];for(let i=from;i<to;i++)result.push({...seats.left[i],column:-1},{...seats.right[i],column:1});return result;};
 function localGuests(){const result=[];L.tableRows.forEach((z,row)=>L.tableColumns.forEach((x,column)=>{for(let j=0;j<6;j++){const a=j*Math.PI/3,dx=Math.cos(a)*L.chair,dz=Math.sin(a)*L.chair;if(Math.abs(x)<10&&dx*x<-.1)continue;if((row*7+column*5+j*3)%9===0)continue;result.push({x:x+dx,z:z+dz,heading:Math.atan2(-dx,-dz),variant:row*11+column*5+j*3});}}));return result;}

 const people=[],stagePlace=x=>[x,L.stage];
 const groomSite=sites.groom,brideSite=sites.bride;
 // The groom walks and sits on the left of the bride (+x when facing the road).
 const gx=(s,x)=>x*s.sign;
 const groom=person('groom',{role:'groom'},groomSite,gx(groomSite,1),L.stage,[0,1]),bride=person('bride',{role:'bride'},brideSite,0,-55.5,[0,1],'hidden');
 groom.walk(13000,[[gx(groomSite,.5),-30],[0,L.gate+4],[0,groomSite.departLane-2.6]],5.8);const groomInCar=groom.free;groom.hide(groomInCar);
 groom.appear(107000,brideSite,0,brideSite.arriveLane-2.6,[0,-1]).walk(107200,[[0,20.4]],5,[0,-1]).walk(121000,[[0,-30],[gx(brideSite,1.1),L.stage]],5.6,[0,-1]);
 // Her father alone leads the bride out of the house, round the front of the hall and up to the groom.
 // Her mother watches from beside the stage. Both walk either side of one shared path.
 const father=person('brideFather',{role:'father'},brideSite,0,-55.5,[0,1],'hidden'),mother=person('brideMother',{role:'mother'},brideSite,gx(brideSite,-5.2),-35.4,[gx(brideSite,1),-.5]);
 const aisle=track(smooth([[L.brideDoor,-55.5],[L.brideDoor,-34.9],[-.2,-34.9],[-.2,-39.2]],3));
 const beside=side=>({total:aisle.total,point(s){const q=aisle.pose(Math.max(0,Math.min(aisle.total,s)),1.2);return [gx(brideSite,q.x+Math.cos(q.heading)*side),q.z-Math.sin(q.heading)*side];}});
 for(const [p,side,face] of [[bride,.68,.9],[father,-.68,.5]]){const from=beside(side).point(0);p.appear(132000,brideSite,...from,[0,1]).follow(ESCORT.start,beside(side),ESCORT.speed,[gx(brideSite,face),-1]);}
 const given=father.free;
 // He steps between them, facing the guests, and joins their hands; then the couple closes up.
 father.walk(given+200,[[gx(brideSite,.5),-40.8]],2,[0,1]).gesture(given+1300,given+4000,{raise:.7}).walk(given+4100,[[gx(brideSite,3.4),-41.8],[gx(brideSite,4.8),-42.8]],2.2,[gx(brideSite,-.5),1]);
 bride.stand(given+300,[gx(brideSite,1),.1]).gesture(given+900,given+6800,{raise:.6}).walk(given+4300,[[gx(brideSite,-1),-40.4]],1.4,[gx(brideSite,1),0]).stand(given+7000,[0,1]);
 groom.stand(134500,[gx(brideSite,.8),1]).stand(144500,[gx(brideSite,-.3),1]).walk(given-900,[[gx(brideSite,2),-39.4]],2,[gx(brideSite,-1),.1]).gesture(given+900,given+6800,{raise:.6}).walk(given+4300,[[gx(brideSite,1),-40.4]],1.4,[gx(brideSite,-1),0]).stand(given+7000,[0,1]);
 const leave=162000;
 for(const [p,x] of [[groom,.8],[bride,-.8]])p.walk(leave,[[gx(brideSite,x),-30],[gx(brideSite,x),L.gate+6],[gx(brideSite,x),brideSite.departLane-2.8]],5.8);
 const coupleInCar=Math.max(groom.free,bride.free);groom.hide(coupleInCar);bride.hide(coupleInCar);
 for(const [p,x] of [[father,1],[mother,-1]])p.walk(leave+1500,[[x*2,-32],[x*2,L.gate-2],[x*7,L.gate+3]].map(([a,b])=>[gx(brideSite,a),b]),5,[0,1]);
 for(const [p,x] of [[groom,1],[bride,-1]])p.appear(262000,groomSite,x,groomSite.arriveLane-2.8,[0,-1]).walk(262200,[[x,17.2]],5.4,[0,-1]).walk(283000,[[x,-30],[x,L.stage]],5.6,[0,1]);
 // The bride's parents ride along in the first guest car and join the ceremony on stage.
 father.index=0;mother.index=2;
 for(const p of [father,mother]){const u=backQueue[1]+(p.index%3-1)*.9;p.walk(179000,[[u,L.walkway-1],[u,brideSite.departLane-2.6]],6).hide(p.free);}
 // Groom's parents stand on his side of the stage, the bride's parents on hers.
 const groomFather=person('groomFather',{role:'father'},groomSite,4.9,-43.6,[-.1,1]),groomMother=person('groomMother',{role:'mother'},groomSite,3.3,-43.6,[-.1,1]);
 // Pour the champagne tower together.
 groom.walk(295000,[[4.5,-39.4]],2.8,[1,0]).gesture(297300,302700,{raise:1.65});
 bride.walk(295300,[[1.5,-42],[5.7,-41.6]],2.8,[.35,1]);
 // Offer wine with both hands and a bow, first to the groom's parents, then to the bride's.
 // Everyone stands in profile to the guests, the pair at the back a little further apart.
 groom.walk(303000,[[1.1,-43]],2.6,[1,0]);bride.walk(303200,[[4,-40.2],[1.6,-41.5]],2.6,[1,0]);
 const receiveWine=(elder,start,front,rest)=>elder.walk(start,[front],2.2,[-Math.sign(front[0]),0]).gesture(start+2400,start+4900,{raise:1,bow:.1,hold:'glass',drink:[start+3500,start+4900]}).walk(start+5300,[rest],2.2,[-Math.sign(rest[0])*.1,1]);
 receiveWine(groomFather,303900,[4.1,-43],[4.9,-43.6]);receiveWine(groomMother,304300,[3.7,-41.5],[3.3,-43.6]);
 for(const p of [groom,bride])p.gesture(305400,308700,{raise:1,bow:.36,hold:'glass'}).gesture(310900,314200,{raise:1,bow:.36,hold:'glass'});
 groom.walk(309000,[[-1.1,-43]],2.2,[-1,0]);bride.walk(309000,[[-1.6,-41.5]],2.4,[-1,0]);
 // Step forward together, raise a glass with the whole hall and drink.
 groom.walk(314400,[[.95,-39.7]],2.6,[.05,1]);bride.walk(314400,[[-.95,-39.7]],2.4,[-.05,1]);
 const cheers={raise:1.2,hold:'glass',drink:[319000,321100]};
 for(const p of [groom,bride,groomFather,groomMother])p.gesture(316200,321700,cheers);
 // Take turns feeding the piggy bank.
 groom.walk(322400,[[-.6,-41.7],[-6.1,-41.7]],3.4,[-.2,1]);bride.walk(322400,[[-4.4,-39.4]],2.8,[-1,0]);
 for(let k=0;k<RITUAL.gifts.count;k++){const at=RITUAL.gifts.start+k*RITUAL.gifts.step;(k%2?groom:bride).gesture(at-450,at+850,{raise:1.05});}
 bride.walk(330000,[[-1,L.stage]],2.8,[0,1]);groom.walk(330000,[[-1,-42.5],[1,L.stage]],3.8,[0,1]);
 people.push(groom,bride,father,mother,groomFather,groomMother);

 // Fill cars from the tail forward: whoever leaves the marquee first walks furthest.
 const capacity=id=>fleet[id].kind==='coach'?([5,8].includes(id)?7:6):2;
 const load=(order,sizes)=>[...order].reverse().flatMap(id=>id===0?[]:Array(sizes?sizes(id):capacity(id)).fill(id));
 const outLoad=load(OUT_ORDER,id=>fleet[id].kind==='coach'?7:2),backLoad=load(BACK_ORDER);
 function board(p,seat,vehicle,offsets,s,t){const u=offsets[vehicle]+(p.index%3-1)*.9;p.walk(t,[[seat.column*1.35,seat.z],[seat.column*1.35,L.gate+2],[seat.column*1.35+3,L.walkway-(p.index%3)*1.2],[u,L.walkway-(p.index%3)*1.2],[u,s.departLane-2.6]],7.4).hide(p.free);}
 // People step out of one car one after another.
 const stepped={};
 function alight(p,vehicle,offsets,s,t,slot){const key=s.side+vehicle,rank=stepped[key]=(stepped[key]??-1)+1;t+=rank*360;const u=-offsets[vehicle]+(p.index%3-1)*.9,lane=L.walkway-(p.index%3)*1.1;p.appear(t,s,u,s.arriveLane-2.6,[0,-1]).walk(t+200,[[u,lane],[slot.u-5,lane],[slot.u,slot.z]],7.4,[0,-1]);}
 function enter(p,slot,seat,t){p.walk(t,[[slot.u,seat.z],[seat.u,seat.z]],5.6,seat.face,'sit');}
 const byGate=(a,b)=>b.z-a.z;
 const groomParty=Array.from({length:20},(_,i)=>({index:i,family:0})),brideParty=Array.from({length:16},(_,i)=>({index:20+i,family:1}));
 const home=seatList(8,18).sort(byGate),visit=seatList(0,10),hosts=seatList(10,18).sort(byGate);
 groomParty.forEach((guest,i)=>{const seat=home[i],p=Object.assign(person('guest'+i,{role:'guest',family:0,variant:i},groomSite,seat.u,seat.z,seat.face,'sit'),{index:i});guest.person=p;guest.vehicle=outLoad[i];board(p,seat,guest.vehicle,outQueue,groomSite,23000);});
 // Two abreast on the forecourt, front cars first, then straight down the aisle.
 [...groomParty].sort((a,b)=>outQueue[a.vehicle]-outQueue[b.vehicle]).forEach((guest,k)=>{const seat=visit[k],slot={u:seat.column*1.35,z:22.4+Math.floor(k/2)*1.55};alight(guest.person,guest.vehicle,outQueue,brideSite,108000,slot);enter(guest.person,slot,seat,121000);guest.seat=seat;});
 brideParty.forEach((guest,i)=>{const seat=hosts[i];guest.seat=seat;guest.person=Object.assign(person('guest'+guest.index,{role:'guest',family:1,variant:guest.index},brideSite,seat.u,seat.z,seat.face,'sit'),{index:guest.index});});
 const everyone=[...groomParty,...brideParty];
 [...everyone].sort((a,b)=>byGate(a.seat,b.seat)).forEach((guest,i)=>{guest.vehicle=backLoad[i];guest.person.stand(leave+1500+(i%5)*160,guest.seat.face);board(guest.person,guest.seat,guest.vehicle,backQueue,brideSite,leave+10200);});
 const feast=seatList(0,18);
 for(const [p,u,x] of [[father,-2.1,-4.9],[mother,-.7,-3.3]]){alight(p,1,backQueue,groomSite,264000,{u,z:23.3});p.walk(283000,[[u,-30],[x+.1,-34.6],[x,-43.6]],5.6,[.1,1]);}
 receiveWine(father,309200,[-4.1,-43],[-4.9,-43.6]);receiveWine(mother,309200,[-3.7,-41.5],[-3.3,-43.6]);
 for(const p of [father,mother])p.gesture(316200,321700,cheers);
 [...everyone].sort((a,b)=>backQueue[a.vehicle]-backQueue[b.vehicle]).forEach((guest,k)=>{const seat=feast[k],inner=Math.floor(k/2)%2===0,slot={u:seat.column*(inner?.7:2.05),z:25+Math.floor(k/4)*1.4};alight(guest.person,guest.vehicle,backQueue,groomSite,263000,slot);enter(guest.person,slot,seat,283000);});
 people.push(...everyone.map(guest=>guest.person));

 // Camera cues, in site coordinates: [start, site, eye, look]; null follows the convoy.
 const cues=[
  [0,'groom',[-36,30,86],[26,2,32]],[13000,'groom',[-17,17,64],[2,3,14]],[23000,'groom',[-32,25,84],[18,2,32]],
  [42000,null],[102000,'bride',[30,28,90],[-18,2,36]],[111500,'bride',[-26,34,88],[8,2,32]],
  [121000,'bride',[4.5,9,-31],[0,1.5,6]],[131400,'bride',[-8.6,6.6,-26],[-11,2.7,-50],1.15],[140600,'bride',[4.2,5.2,-32.2],[-7,2.3,-35.6],1.15],[145100,'bride',[1.6,5.8,-25.5],[-.4,3,-40.5],1.35],
  [157000,'bride',[0,6.6,-19.5],[0,4.9,-43]],[162500,'bride',[4.5,8.5,9],[0,2,-22]],
  [171000,'bride',[-20,20,78],[4,2,30]],[178000,'bride',[-30,36,94],[36,2,34]],
  [197000,null],[257000,'groom',[30,30,90],[-26,2,38]],[268000,'groom',[-26,34,88],[8,2,32]],
  [283000,'groom',[4.5,9,-31],[0,1.5,6]],[293300,'groom',[4,8,-21],[0,3.4,-43]],
  [296200,'groom',[1.2,5.6,-28],[5.2,2.9,-41],1.35],[303000,'groom',[2,5.7,-32],[2.6,3,-42.6],1.55],[309000,'groom',[-2,5.7,-32],[-2.6,3,-42.6],1.55],
  [315400,'groom',[0,7.3,-49.6],[0,1.6,-29]],[318700,'groom',[0,5.4,-30],[0,3.2,-41],1.4],
  [322400,'groom',[-1.2,5.6,-28],[-5.2,2.9,-41],1.35],[329800,'groom',[0,6.6,-19.5],[0,4.9,-43]]
 ].map(([start,side,eye,look,back=1])=>({start,side,eye,look,back}));
 function camera(t){let cue=cues[0];for(const c of cues)if(c.start<=t)cue=c;if(!cue.side)return null;const s=sites[cue.side],e=s.loc(cue.eye[0],cue.eye[2]),l=s.loc(cue.look[0],cue.look[2]);return {eye:[e[0],cue.eye[1],e[1]],look:[l[0],cue.look[1],l[1]],back:cue.back,start:cue.start};}
 function passengers(t){const back=t>=coupleInCar&&t<262000;return {groom:(t>=groomInCar&&t<107000)||back,bride:back};}
 const bursts=BURSTS.map(b=>{const [x,z]=sites[b.side].loc(b.u,b.z);return {...b,x,z};});
 function ritual(t){const {pour,gifts}=RITUAL;return {pour:clamp((t-pour[0])/(pour[1]-pour[0])),gifts:Array.from({length:gifts.count},(_,k)=>({giver:k%2?'groom':'bride',progress:clamp((t-gifts.start-k*gifts.step)/gifts.flight)}))};}
 // The gown trails in full on the carpet and the stage and is gathered up for the car.
 // Each key: [time, share of the full train, how far it is swept round to her right].
 const GOWN=[[0,1,0],[given+7200,1,0],[given+8600,1,1],[leave-500,1,1],[leave+700,1,0],[coupleInCar-2600,1,0],[coupleInCar-900,0,0],[263600,0,0],[265800,1,0],
  [295200,1,0],[296800,.25,0],[303600,.25,0],[305200,.7,0],[314400,.7,0],[315800,1,0],[316800,1,1],[322000,1,1],[323200,1,0],[331200,1,0],[332600,1,1]];
 function gownKey(t){let i=0;while(i<GOWN.length-1&&GOWN[i+1][0]<=t)i++;const a=GOWN[i],b=GOWN[Math.min(GOWN.length-1,i+1)],k=a===b?0:smoothStep(a[0],b[0],t);return {train:a[1]+(b[1]-a[1])*k,sweep:a[2]+(b[2]-a[2])*k};}
 const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v)),TRAIN=4.2,ROWS=14;
 // Recent headings, newest first and unwrapped, so turns ease and cloth can lag behind them.
 function recent(p,t,now,count,step){const list=[now.heading];for(let k=1;k<count;k++){const q=placed(p,t-k*step),near=q.visible&&Math.hypot(q.x-now.x,q.z-now.z)<9;list.push(near?list[k-1]+wrap(q.heading-list[k-1]):list[k-1]);}return list;}
 const mean=list=>list.reduce((a,b)=>a+b,0)/list.length;
 const localPoint=(s,x,z)=>{const [ox,oz]=s.at(0,0),dx=x-ox,dz=z-oz,c=Math.cos(s.rotation),n=Math.sin(s.rotation);return [dx*c-dz*n,dx*n+dz*c];};
 // Cloth lies on top of the step and the stage edge rather than cutting through them.
 function clothFloor(s,x,z){const [u,v]=localPoint(s,x,z);return Math.max(floor(u,v),Math.abs(u)<9.1&&v<-36.85&&v>-47?1.19:0,Math.abs(u)<3.1&&v<-35.8&&v>-37?.82:0);}
 function gown(t,p){if(!p.visible)return null;const key=gownKey(t),s=t<230000?brideSite:groomSite,trail=recent(bride,t,p,ROWS,95),d=TRAIN/ROWS,spine=[];let x=p.x,z=p.z,sum=0;
  for(let k=0;k<=ROWS;k++){if(k<ROWS)sum+=trail[k];const angle=sum/Math.min(ROWS,k+1)+key.sweep*1.05*Math.min(1,k/(ROWS*.6));if(k){x-=Math.sin(angle)*d;z-=Math.cos(angle)*d;}spine.push({x,z,angle,y:clothFloor(s,x,z)});}
  return {...key,length:TRAIN,spine,y:p.y,heading:p.heading,bow:p.bow||0};}
 // One warm spotlight follows father and daughter, then rests on the couple.
 function spotlight(t){const level=smoothStep(131000,132800,t)*(1-smoothStep(leave-2600,leave-300,t));if(!level)return null;const [a,b,c]=[bride,father,groom].map(p=>placed(p,Math.max(132000,t))),k=smoothStep(given+3300,given+5600,t),mid=(q,r)=>[(q.x+r.x)/2,(q.z+r.z)/2,(q.y+r.y)/2],m=mid(a,b),n=mid(a,c),[x,z,y]=m.map((v,i)=>v+(n[i]-v)*k),from=brideSite.at(3,-15);
  return {level,x,y,z,radius:2.9+k*.5,from:[from[0],17,from[1]]};}
 function cast(t){return people.map((p,i)=>{const now=placed(p,t);if(i<6&&now.visible)now.heading=mean(recent(p,t,now,5,95));return now;});}
 function frame(ms){const t=Math.max(0,Math.min(TIMELINE.duration,ms)),stage=stageAt(t),actors=cast(t);return {time:t,stage:stage.stage,label:stage.label,fleetCount:stage.fleetCount,vehicles:fleet.map((v,i)=>({...v,...carPose(t,i),passengers:i===0?passengers(t):{groom:false,bride:false}})),actors,gown:gown(t,actors[1]),spotlight:spotlight(t),ritual:ritual(t),camera:camera(t)};}
 return {fleet,sites,itineraries,people,frame,localGuests,cheerAt,turnToStage,bursts,layout:L,queues:{out:outQueue,back:backQueue},duration:TIMELINE.duration};
}

const api={tripFrame,sampleRoute,createProcession,TIMELINE,stageAt,LAYOUT};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WeddingJourney=api;
})(typeof window!=='undefined'?window:globalThis);
