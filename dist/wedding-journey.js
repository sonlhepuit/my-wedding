(function(root){'use strict';
const cycle=186000,travel=83000,pause=10000;
function tripFrame(ms){const t=((ms%cycle)+cycle)%cycle;return t<travel?{phase:'out',progress:t/travel}:t<travel+pause?{phase:'pickup',progress:1}:t<travel*2+pause?{phase:'back',progress:(t-travel-pause)/travel}:{phase:'home',progress:1};}
function sampleRoute(points,progress){const lengths=[0];let total=0;for(let i=1;i<points.length;i++){total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(total);}const target=Math.max(0,Math.min(1,progress))*total;let i=1;while(i<points.length-1&&lengths[i]<=target)i++;const a=points[i-1],b=points[i],distance=lengths[i]-lengths[i-1],t=distance?(target-lengths[i-1])/distance:0;return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,heading:Math.atan2(b[0]-a[0],b[1]-a[1])};}

// One clock for the 2D map, the 3D scene and the controls (milliseconds).
const TIMELINE={
 duration:292000,out:[39000,105000],back:[177000,243000],
 stages:[
  [0,'departure','Khởi hành · Xe hoa ra trước cổng, đoàn xe nối phía sau',6],
  [13000,'groomBoarding','Chú rể ra xe hoa',6],
  [23000,'partyBoarding','Đội hình nhà trai lên xe',6],
  [39000,'out','Đoàn xe đi đón nàng · 6 xe',6],
  [105000,'arrivalBride','Đến nhà gái · Nhà trai xuống xe, ổn định đội hình',6],
  [120000,'welcome','Nhà trai tiến vào lễ Vu Quy',6],
  [131000,'handover','Bố mẹ trao tay cô dâu cho chú rể',6],
  [145000,'coupleBoarding','Cùng nàng bước ra xe hoa',10],
  [161000,'boarding','Quan viên hai họ lên xe · Đủ 10 xe',10],
  [177000,'back','Cùng nàng về nhà · Đoàn 10 xe',10],
  [243000,'arrivalGroom','Về nhà trai · Đón hai họ xuống xe',10],
  [264000,'ceremony','Hai họ cùng bước vào lễ Thành Hôn',10],
  [278000,'parked','Trọn vẹn chung đôi',10]
 ].map(([start,stage,label,fleetCount])=>({start,stage,label,fleetCount})),
 chapters:[[0,'Khởi hành'],[105000,'Lễ Vu Quy'],[145000,'Rước dâu'],[243000,'Thành Hôn']]
};
function stageAt(t){let found=TIMELINE.stages[0];for(const s of TIMELINE.stages)if(s.start<=t)found=s;return found;}

// Site frame, in scene units. u runs along the road towards the car park, z from the
// house (negative) to the road. The bride's site is the mirror image of the groom's.
const LAYOUT={road:46,lane:3.6,roadWidth:15,beyond:150,gate:18,stageFront:-37,stage:-41,door:-52.5,walkway:37.4,
 tableRows:[10,2,-6,-14,-22,-30],tableColumns:[-15.6,-7.4,7.4,15.6],chair:2.7,
 entry:34,exit:118,stalls:[48,62,76,90,104],stallRows:[4,-24],lot:{u:[26,126],z:[-46,26]}};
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
 // Distance of every vehicle behind the wedding car when the convoy is closed up.
 const pitch=i=>fleet[i].kind==='coach'?13.4:i===0?8.6:7.8;
 function queue(order){const result={};let at=0;order.forEach((id,k)=>{if(k)at+=(pitch(order[k-1])+pitch(id))/2+1.6;result[id]=at;});return result;}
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
 // The whole convoy shares one clock, so its spacing never opens up on the road.
 function convoy(order,offsets,path,[start,end]){const distance=path.total-2*L.beyond,ease=5,p=profile(distance,distance/((end-start)/sec-ease),ease);for(const id of order)itineraries[id].push({start,end,sample:t=>path.pose(L.beyond+p.at((t-start)/sec)-offsets[id])});}
 lineUp(sites.groom,OUT_ORDER,outQueue,8000,1450);
 convoy(OUT_ORDER,outQueue,road.out,TIMELINE.out);
 // The wedding car turns round and waits facing home; the others go into the car park.
 {const s=sites.bride,points=[[0,s.arriveLane],[24,s.arriveLane]],r=7;for(let i=1;i<=12;i++){const a=-Math.PI/2+i*Math.PI/12;points.push([24+Math.cos(a)*r,s.arriveLane+r+Math.sin(a)*r]);}for(let i=1;i<=12;i++){const t=i/12;points.push([24-20*t,s.arriveLane+2*r+(s.departLane-s.arriveLane-2*r)*(1-Math.cos(t*Math.PI))/2]);}points.push([0,s.departLane]);drive(0,110000,track(points.map(p=>s.loc(...p))),11);}
 park(sites.bride,OUT_ORDER,outQueue,112000,1500,1);
 lineUp(sites.bride,BACK_ORDER,backQueue,151000,1450,1);
 convoy(BACK_ORDER,backQueue,road.back,TIMELINE.back);
 park(sites.groom,BACK_ORDER,backQueue,250000,1500);
 function carPose(t,i){let current=null;for(const segment of itineraries[i])if(segment.start<=t)current=segment;
  const pose=current?current.sample(Math.min(t,current.end)):itineraries[i][0].sample(itineraries[i][0].start);
  return {...pose,moving:Boolean(current&&t>current.start&&t<current.end),location:t<TIMELINE.out[0]?(fleet[i].extra?'bride':'groom'):t<TIMELINE.out[1]?(fleet[i].extra?'bride':null):t<TIMELINE.back[0]?'bride':t<TIMELINE.back[1]?null:'groom'};}

 // People -----------------------------------------------------------------
 function floor(u,z){const ramp=(a,b,v)=>clamp((v-a)/(b-a));if(Math.abs(u)>21||z>L.gate+1)return .3;if(Math.abs(u)<9.5&&z<L.stageFront+1.2)return .5+.65*ramp(L.stageFront+1.2,L.stageFront,z)*(1-ramp(-47,-48.2,z));return .3+.2*ramp(L.gate+1,L.gate,z);}
 function person(id,look,s,u,z,face,pose='stand'){const segments=[];let here={s,u,z},busy=0;
  const add=(t,segment)=>{t=Math.max(t,busy);segments.push({start:t,end:t,s:here.s,from:[here.u,here.z],...segment});return t;};
  const api={id,look,segments,
   stand(t,direction){add(t,{pose:'stand',face:direction});return api;},
   sit(t,direction){add(t,{pose:'sit',face:direction});return api;},
   hide(t){add(t,{pose:'hidden'});return api;},
   appear(t,where,u2,z2,direction){here={s:where,u:u2,z:z2};add(t,{pose:'stand',face:direction});return api;},
   walk(t,points,speed,direction,after='stand'){t=Math.max(t,busy);const path=track(smooth([[here.u,here.z],...points],1.1)),end=t+path.total/speed*sec;segments.push({start:t,end,s:here.s,pose:'walk',path,speed,face:direction,after});here={s:here.s,u:points.at(-1)[0],z:points.at(-1)[1]};busy=end;return api;},
   get free(){return busy;}};
  segments.push({start:-1,end:-1,s,from:[u,z],pose,face});return api;}
 function placed(p,t){let current=p.segments[0];for(const s of p.segments)if(s.start<=t)current=s;if(current.pose==='hidden')return {id:p.id,...p.look,visible:false,x:0,y:0,z:0,heading:0,walking:false,sit:0};
  let u,z,du,dz,walking=false,sit=0;
  if(current.pose==='walk'){const s=(t-current.start)/sec*current.speed;[u,z]=current.path.point(s);walking=t<current.end;if(walking){const a=current.path.point(s-.5),b=current.path.point(s+.5);du=b[0]-a[0];dz=b[1]-a[1];}else{[du,dz]=current.face||[0,1];if(current.after==='sit')sit=clamp((t-current.end)/500);}}
  else{[u,z]=current.from;[du,dz]=current.face||[0,1];if(current.pose==='sit')sit=1;}
  const site=current.s,w=site.loc(u,z),f=site.loc(u+du,z+dz);return {id:p.id,...p.look,visible:true,x:w[0],y:floor(u,z),z:w[1],heading:Math.atan2(f[0]-w[0],f[1]-w[1]),walking,sit};}
 // The aisle-facing chairs belong to the convoy; the other chairs hold local guests.
 const aisleSeats=side=>L.tableRows.flatMap(z=>[[1.35,-2.34],[2.7,0],[1.35,2.34]].map(([dx,dz])=>({u:side*(7.4-dx),z:z+dz,face:[side*dx,-dz]}))).sort((a,b)=>a.z-b.z);
 const seats={left:aisleSeats(-1),right:aisleSeats(1)};
 const seatList=(from,to)=>{const result=[];for(let i=from;i<to;i++)result.push({...seats.left[i],column:-1},{...seats.right[i],column:1});return result;};
 function localGuests(){const result=[];L.tableRows.forEach((z,row)=>L.tableColumns.forEach((x,column)=>{for(let j=0;j<6;j++){const a=j*Math.PI/3,dx=Math.cos(a)*L.chair,dz=Math.sin(a)*L.chair;if(Math.abs(x)<10&&dx*x<-.1)continue;if((row*7+column*5+j*3)%9===0)continue;result.push({x:x+dx,z:z+dz,heading:Math.atan2(-dx,-dz),variant:row*11+column*5+j*3});}}));return result;}

 const people=[],stagePlace=x=>[x,L.stage];
 const groomSite=sites.groom,brideSite=sites.bride;
 // The groom walks and sits on the left of the bride (+x when facing the road).
 const gx=(s,x)=>x*s.sign;
 const groom=person('groom',{role:'groom'},groomSite,gx(groomSite,1),L.stage,[0,1]),bride=person('bride',{role:'bride'},brideSite,0,L.door,[0,1]);bride.segments[0].pose='hidden';
 groom.walk(13000,[[gx(groomSite,.5),-30],[0,L.gate+4],[0,groomSite.departLane-2.6]],5.8);const groomInCar=groom.free;groom.hide(groomInCar);
 groom.appear(106000,brideSite,0,brideSite.arriveLane-2.6,[0,-1]).walk(106200,[[0,20.4]],5,[0,-1]).walk(120000,[[0,-30],[gx(brideSite,1.1),L.stage]],5.6,[0,-1]);
 // Bride's parents lead her from the house to the stage and give her hand to the groom.
 const father=person('brideFather',{role:'father'},brideSite,gx(brideSite,1.25),L.door,[0,1]),mother=person('brideMother',{role:'mother'},brideSite,gx(brideSite,-1.25),L.door,[0,1]);
 father.segments[0].pose=mother.segments[0].pose='hidden';
 bride.stand(131000,[0,1]).walk(131400,[[0,-43.6]],2.4,[gx(brideSite,.45),1]);father.stand(131000,[0,1]).walk(131400,[[gx(brideSite,1.25),-43.6]],2.4,[-.2,1]);mother.stand(131000,[0,1]).walk(131400,[[gx(brideSite,-1.25),-43.6]],2.4,[.2,1]);
 father.walk(137600,[[gx(brideSite,4.6),-43]],2.4,[gx(brideSite,-.8),1]);mother.walk(137600,[[gx(brideSite,-4.6),-43]],2.4,[gx(brideSite,.8),1]);
 bride.walk(137000,[[gx(brideSite,-1),L.stage]],2,[gx(brideSite,.8),1]).stand(141500,[0,1]);groom.stand(139200,[gx(brideSite,-.8),-.2]).stand(141500,[0,1]);
 const leave=145000;
 for(const [p,x] of [[groom,.8],[bride,-.8]])p.walk(leave,[[gx(brideSite,x),-30],[gx(brideSite,x),L.gate+6],[gx(brideSite,x),brideSite.departLane-2.8]],5.8);
 const coupleInCar=Math.max(groom.free,bride.free);groom.hide(coupleInCar);bride.hide(coupleInCar);
 for(const [p,x] of [[father,1],[mother,-1]])p.walk(leave+1500,[[x*2,-32],[x*2,L.gate-2],[x*7,L.gate+3]].map(([a,b])=>[gx(brideSite,a),b]),5,[0,1]);
 for(const [p,x] of [[groom,1],[bride,-1]])p.appear(244000,groomSite,x,groomSite.arriveLane-2.8,[0,-1]).walk(244200,[[x,19.6]],5.4,[0,-1]).walk(264000,[[x,-30],[x,L.stage]],5.6,[0,1]);
 people.push(groom,bride,father,mother,person('groomFather',{role:'father'},groomSite,4.8,-42.6,[-.3,1]),person('groomMother',{role:'mother'},groomSite,-4.8,-42.6,[.3,1]));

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
 [...groomParty].sort((a,b)=>outQueue[a.vehicle]-outQueue[b.vehicle]).forEach((guest,k)=>{const seat=visit[k],slot={u:seat.column*1.35,z:22.4+Math.floor(k/2)*1.55};alight(guest.person,guest.vehicle,outQueue,brideSite,107000,slot);enter(guest.person,slot,seat,120000);guest.seat=seat;});
 brideParty.forEach((guest,i)=>{const seat=hosts[i];guest.seat=seat;guest.person=Object.assign(person('guest'+guest.index,{role:'guest',family:1,variant:guest.index},brideSite,seat.u,seat.z,seat.face,'sit'),{index:guest.index});});
 const everyone=[...groomParty,...brideParty];
 [...everyone].sort((a,b)=>byGate(a.seat,b.seat)).forEach((guest,i)=>{guest.vehicle=backLoad[i];guest.person.stand(leave+1500+(i%5)*160,guest.seat.face);board(guest.person,guest.seat,guest.vehicle,backQueue,brideSite,leave+10200);});
 const feast=seatList(0,18);
 [...everyone].sort((a,b)=>backQueue[a.vehicle]-backQueue[b.vehicle]).forEach((guest,k)=>{const seat=feast[k],inner=Math.floor(k/2)%2===0,slot={u:seat.column*(inner?.7:2.05),z:22.4+Math.floor(k/4)*1.7};alight(guest.person,guest.vehicle,backQueue,groomSite,245000,slot);enter(guest.person,slot,seat,264000);});
 people.push(...everyone.map(guest=>guest.person));

 // Camera cues, in site coordinates: [start, site, eye, look]; null follows the convoy.
 const cues=[
  [0,'groom',[-36,30,86],[26,2,32]],[13000,'groom',[-17,17,64],[2,3,14]],[23000,'groom',[-32,25,84],[18,2,32]],
  [40500,null],[101000,'bride',[30,28,90],[-18,2,36]],[110500,'bride',[-26,34,88],[8,2,32]],
  [120000,'bride',[4.5,9,-31],[0,1.5,6]],[130000,'bride',[6,8,-21],[0,3.2,-43]],[145500,'bride',[4.5,8.5,9],[0,2,-22]],
  [154000,'bride',[-20,20,78],[4,2,30]],[161000,'bride',[-30,36,94],[36,2,34]],
  [178500,null],[239000,'groom',[30,30,90],[-26,2,38]],[250000,'groom',[-26,34,88],[8,2,32]],
  [264000,'groom',[4.5,9,-31],[0,1.5,6]],[275000,'groom',[6,8,-21],[0,3.2,-43]],[283000,'groom',[25,34,42],[0,1,-14]]
 ].map(([start,side,eye,look])=>({start,side,eye,look}));
 function camera(t){let cue=cues[0];for(const c of cues)if(c.start<=t)cue=c;if(!cue.side)return null;const s=sites[cue.side],e=s.loc(cue.eye[0],cue.eye[2]),l=s.loc(cue.look[0],cue.look[2]);return {eye:[e[0],cue.eye[1],e[1]],look:[l[0],cue.look[1],l[1]]};}
 function passengers(t){const back=t>=coupleInCar&&t<244000;return {groom:(t>=groomInCar&&t<106000)||back,bride:back};}
 function frame(ms){const t=Math.max(0,Math.min(TIMELINE.duration,ms)),stage=stageAt(t);return {time:t,stage:stage.stage,label:stage.label,fleetCount:stage.fleetCount,vehicles:fleet.map((v,i)=>({...v,...carPose(t,i),passengers:i===0?passengers(t):{groom:false,bride:false}})),actors:people.map(p=>placed(p,t)),camera:camera(t)};}
 return {fleet,sites,itineraries,people,frame,localGuests,layout:L,queues:{out:outQueue,back:backQueue},duration:TIMELINE.duration};
}

const api={tripFrame,sampleRoute,createProcession,TIMELINE,stageAt,LAYOUT};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WeddingJourney=api;
})(typeof window!=='undefined'?window:globalThis);
