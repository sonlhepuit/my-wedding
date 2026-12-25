(function(root){'use strict';
const cycle=186000,travel=83000,pause=10000;
function tripFrame(ms){const t=((ms%cycle)+cycle)%cycle;return t<travel?{phase:'out',progress:t/travel}:t<travel+pause?{phase:'pickup',progress:1}:t<travel*2+pause?{phase:'back',progress:(t-travel-pause)/travel}:{phase:'home',progress:1};}
function sampleRoute(points,progress){const lengths=[0];let total=0;for(let i=1;i<points.length;i++){total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(total);}const target=Math.max(0,Math.min(1,progress))*total;let i=1;while(i<points.length-1&&lengths[i]<=target)i++;const a=points[i-1],b=points[i],distance=lengths[i]-lengths[i-1],t=distance?(target-lengths[i-1])/distance:0;return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,heading:Math.atan2(b[0]-a[0],b[1]-a[1])};}

// One clock for the 2D map, the 3D scene and the controls (milliseconds).
const TIMELINE={
 duration:336000,out:[40500,91500],back:[187000,234500],
 stages:[
  [0,'departure','Khởi hành · Xe hoa ra trước cổng, đoàn xe nối phía sau',6],
  [13000,'groomBoarding','Chú rể ra xe hoa',6],
  [23000,'partyBoarding','Chú rể và đội hình nhà trai lên xe',6],
  [40500,'out','Đoàn xe đi đón nàng',6],
  [91500,'arrivalBride','Đến nhà gái · Nhà trai xuống xe, ổn định đội hình',6],
  [106500,'welcome','Nhà trai tiến vào lễ Vu Quy',6],
  [117500,'escort','Bố dắt tay con gái bước ra',6],
  [135000,'handover','Bố trao tay cô dâu cho chú rể',6],
  [140500,'bouquet','Chú rể trao hoa cưới cho nàng',6],
  [146300,'thanks','Cô dâu chú rể cúi đầu cảm ơn hai họ',6],
  [153500,'coupleBoarding','Cùng nàng bước ra xe hoa',10],
  [167000,'bridalCar','Mở cửa xe hoa, đỡ nàng lên xe',10],
  [183000,'boarding','Quan viên hai họ lên xe',10],
  [187000,'back','Cùng nàng về nhà',10],
  [234500,'arrivalGroom','Về nhà trai · Đón hai họ xuống xe',10],
  [256500,'ceremony','Hai họ cùng bước vào lễ Thành Hôn',10],
  [268500,'champagne','Cùng rót tháp ly sâm panh',10],
  [276500,'toast','Rót rượu kính bố mẹ hai bên',10],
  [289000,'cheers','Cả hội trường nâng ly chúc mừng',10],
  [296000,'savings','Góp tiết kiệm · Cùng xây tổ ấm',10],
  [303500,'gratitude','Cúi đầu cảm ơn hai họ và quan khách',10],
  [308900,'rings','Trao nhẫn cưới trước sự chứng kiến của hai họ',10],
  [324600,'kiss','Nụ hôn trọn vẹn chung đôi',10],
  [328000,'finale','Chúc mừng hạnh phúc',10]
 ].map(([start,stage,label,fleetCount])=>({start,stage,label,fleetCount})),
 chapters:[[0,'Khởi hành'],[91500,'Lễ Vu Quy'],[153500,'Rước dâu'],[234500,'Thành Hôn']]
};
function stageAt(t){let found=TIMELINE.stages[0];for(const s of TIMELINE.stages)if(s.start<=t)found=s;return found;}

// Champagne is poured down the tower, then notes and coins go one by one into the piggy bank.
const RITUAL={pour:[271400,275800],gifts:{start:297800,step:900,count:6,flight:850}};
// The ring exchange. He takes the box out of his pocket, opens it and gives her ring first: picked from the box, at the
// tip of her finger, on, hands apart. Then he holds the box while she gives him his, and puts it into his other pocket.
const VOWS={start:310200,pocket:311100,shown:312350,open:[312500,313200],ready:[313000,314000],hers:{pick:314400,tip:315500,on:316700,away:317400},
 pass:[317300,318300],his:{pick:319100,tip:320100,on:321300,away:321950},shut:[322100,322520],tucked:323250,end:323750};
// The hall stands up for the rings and stays standing until the camera has left for the sky.
const WITNESS=[309000,328600];
// The whole hall stands, raises a glass to the couple, drinks with them and sits down again.
// Father and bride leave the house on this beat, at a slow ceremonial pace.
const ESCORT={start:118500,speed:2.1};
const smoothStep=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k);};
// Shortest turn from a heading (site frame) towards the couple at the front of the stage.
function turnToStage(heading,u,z){const d=Math.atan2(-u,-39.7-z)-heading;return Math.atan2(Math.sin(d),Math.cos(d));}
// Standing for the rings, with applause when each ring is on and all through the kiss.
function witnessAt(t,delay){const at=(from,to)=>smoothStep(from+delay,to+delay,t),clap=[VOWS.hers,VOWS.his].reduce((k,r)=>Math.max(k,at(r.on,r.on+400)*(1-at(r.away+300,r.away+900))),at(324900,325500)*(1-at(WITNESS[1]-900,WITNESS[1]-300)));return {stand:at(WITNESS[0],WITNESS[0]+900)*(1-at(WITNESS[1],WITNESS[1]+800)),drink:0,raise:clap*(.86+.1*Math.sin(t*.019+delay)),hold:null};}
function cheerAt(t,delay=0){if(t>WITNESS[0]-200)return witnessAt(t,delay);const at=(from,to)=>smoothStep(from+delay,to+delay,t);const stand=at(289300,290100)*(1-at(295100,295800)),drink=at(292500,293000)*(1-at(294200,294600)),raise=at(289900,290500)*(1-at(294600,295100));return {stand,drink,raise:raise*(1.2+.35*drink),hold:raise>0?'glass':null};}
// Petal and paper cannons, in site coordinates: [time, side, u, z, height, power, kind].
const BURSTS=[
 ...[['bride',93800],['groom',238000]].flatMap(([side,t])=>[[t,side,-9,22,.8,1,'petal'],[t+250,side,9,22,.8,1,'petal'],[t+2600,side,-11,30,.8,1,'paper'],[t+2900,side,11,30,.8,1,'paper']]),
 ...[['bride',106600],['groom',256700]].flatMap(([side,t])=>[[t,side,-6,19.5,.8,.85,'paper'],[t+150,side,6,19.5,.8,.85,'paper'],...[8,-4,-16,-28].flatMap((z,i)=>[-1,1].map(x=>[t+1700+i*2100,side,x*3.6,z,.8,.62,'petal']))]),
 [143200,'bride',-4.6,-36.2,.8,.66,'petal'],[143400,'bride',4.6,-36.2,.8,.66,'petal'],
 [275100,'groom',8.2,-37.6,1.2,.6,'paper'],
 ...[-1,1].flatMap(x=>[-26,-12,2].map((z,i)=>[290400+i*250,'groom',x*3.4,z,.8,.6,i%2?'petal':'paper'])),
 [149600,'bride',-3.4,-26,.8,.6,'petal'],[149800,'bride',3.4,-26,.8,.6,'petal'],
 ...[324900,326300].flatMap((t,i)=>[-1,1].flatMap(x=>[[t,'groom',x*8,-37.4,1.2,.72,i?'petal':'paper'],[t+500,'groom',x*4.5,-36.2,.8,.66,i?'paper':'petal']]))
].map(([time,side,u,z,y,power,kind])=>({time,side,u,z,y,power,kind}));

// Site frame, in scene units. u runs along the road towards the car park, z from the
// house (negative) to the road. The bride's site is the mirror image of the groom's.
// Fireworks behind the groom's marquee: when each line of the greeting bursts open.
// The messages take turns, `step` apart, and the show repeats for as long as the scene is watched.
const FIREWORKS={start:327800,first:330000,step:9000,messages:[['CHÚC MỪNG','HẠNH PHÚC'],['HỒNG SƠN','LAN ANH'],['23.01.2027','THỨ BẢY'],['TRĂM NĂM','HẠNH PHÚC']]};
const LAYOUT={road:46,lane:3.6,roadWidth:15,beyond:150,gate:18,stageFront:-37,stage:-41,brideDoor:11.5,walkway:37.4,
 tableRows:[10,2,-6,-14,-22,-30],tableColumns:[-15.6,-7.4,7.4,15.6],chair:2.7,
 entry:34,exit:135,stalls:[48,64,80,96,112],stallRows:[4,-24],lot:{u:[26,142],z:[-46,26]},
 // On the groom's stage, seen from the guests: champagne on the right, piggy bank on the left.
 tower:[6.5,-39.4],piggy:[-6.5,-39.4]};
// The wedding car, in metres of its own: x to its left, y up from the road, z ahead. `unit` is one metre in the scene,
// `hips` how high the hips of the two are when they stand, `seat` how high they are in the back seat.
const CAR={unit:1.85,floor:.2,seat:.515,hips:{groom:1.7474,bride:1.6652},hinge:[.93,-.13],turn:1.25,handle:[.99,.872,-1.06],edge:[.95,.985,-1.33],driver:{x:.4,z:.13,y:.27}};
// Getting in at the left rear door: [seconds, x, share of the way down, z, how far turned out, sit, settled in the seat, feet lifted, bow]. Getting out is the same, backwards.
const BOARD=[[0,1.36,0,-.78,1,0,0,0,0],[.3,1.3,.06,-.77,1,.08,0,0,.16],[.75,1.05,.52,-.74,1,.56,0,0,.5],[1.15,.75,1,-.72,1,1,0,0,.42],[1.45,.69,1,-.73,.95,1,0,.12,.34],[1.9,.58,1,-.79,.5,1,.25,1,.3],[2.3,.44,1,-.9,.09,1,.7,.5,.14],[2.7,.36,1,-.95,0,1,1,0,0]],BOARDING=2.7;
const DOOR_SCENES={out:{door:[27300,28550,31500,32550],hand:[26950,28200],enter:29350},met:{door:[91700,92600,95000,95950],leave:92050},
 fetch:{door:[168050,169250,177600,178650],hand:[167720,169000],edge:[169350,174250],hold:[170150,172300],bride:171600,slide:[174000,174950],groom:175400},home:{door:[234650,235450,240000,240950],groom:234950,slide:[236600,237400],bride:237150,hold:[238300,239650]}};
const PACE={out:1.15,met:1.25,fetchBride:1,fetchGroom:1.15,homeGroom:1.35,homeBride:1.25};
// The ten vehicles: the wedding car, the cars of the guests and the 29-seat coaches. Length and width are in metres.
const MODELS={saloon:[5.19,1.96],vf9:[5.12,2],vf8:[4.75,1.93],vf7:[4.545,1.89],vf6:[4.24,1.82],cx5:[4.575,1.845],coach:[8,2.3]};
const CONVOY=['saloon','vf9','vf8','vf7','coach','coach','vf6','cx5','coach','coach'];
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
 const fleet=CONVOY.map((model,id)=>{const [length,width]=MODELS[model],unit=model==='coach'?1.8:CAR.unit;return {id,kind:id===0?'wedding':model==='coach'?model:'guest',model,unit,length:length*unit,width:width*unit,extra:id>=6};});
 // Distance of every vehicle behind the wedding car while the convoy waits at a gate.
 // On the road each gap opens by ROAD_GAP more, about one car length in all.
 const WAIT_GAP=3.2,ROAD_GAP=5,OPENING=340;
 function queue(order){const result={};let at=0;order.forEach((id,k)=>{if(k)at+=(fleet[order[k-1]].length+fleet[id].length)/2+WAIT_GAP;result[id]=at;});return result;}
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
 const roads=[];
 function convoy(order,offsets,path,[start,end]){const distance=path.total-2*L.beyond,ease=5,p=profile(distance,distance/((end-start)/sec-ease),ease);roads.push((t,behind)=>path.pose(L.beyond+p.at((t-start)/sec)-behind,5));order.forEach((id,k)=>itineraries[id].push({start,end,sample:t=>{const s=p.at((t-start)/sec),r=clamp(Math.min(s,distance-s)/OPENING);return path.pose(L.beyond+s-offsets[id]-k*ROAD_GAP*r*r*(3-2*r));}}));}
 lineUp(sites.groom,OUT_ORDER,outQueue,8000,1450);
 convoy(OUT_ORDER,outQueue,road.out,TIMELINE.out);
 // The wedding car turns round and waits facing home; the others go into the car park.
 {const s=sites.bride,points=[[0,s.arriveLane],[24,s.arriveLane]],r=7;for(let i=1;i<=12;i++){const a=-Math.PI/2+i*Math.PI/12;points.push([24+Math.cos(a)*r,s.arriveLane+r+Math.sin(a)*r]);}for(let i=1;i<=12;i++){const t=i/12;points.push([24-20*t,s.arriveLane+2*r+(s.departLane-s.arriveLane-2*r)*(1-Math.cos(t*Math.PI))/2]);}points.push([0,s.departLane]);drive(0,96500,track(points.map(p=>s.loc(...p))),11);}
 park(sites.bride,OUT_ORDER,outQueue,98500,1500,1);
 lineUp(sites.bride,BACK_ORDER,backQueue,159500,1450,1);
 convoy(BACK_ORDER,backQueue,road.back,TIMELINE.back);
 park(sites.groom,BACK_ORDER,backQueue,241500,1500);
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
   walk(t,points,speed,direction,after='stand',aim=null){t=Math.max(t,busy);const path=track(smooth([[here.u,here.z],...points],1.1)),end=t+path.total/speed*sec;segments.push({start:t,end,s:here.s,pose:'walk',path,speed,face:direction,after,aim});here={s:here.s,u:points.at(-1)[0],z:points.at(-1)[1]};busy=end;return api;},
   follow(t,path,speed,direction){t=Math.max(t,busy);const end=t+path.total/speed*sec;segments.push({start:t,end,s:here.s,pose:'walk',path,speed,face:direction,after:'stand'});const [u,z]=path.point(path.total);here={s:here.s,u,z};busy=end;return api;},
   get free(){return busy;}};
  segments.push({start:-1,end:-1,s,from:[u,z],pose,face});return api;}
 function placed(p,t){let current=p.segments[0];for(const s of p.segments)if(s.start<=t)current=s;if(current.pose==='hidden')return {id:p.id,...p.look,visible:false,x:0,y:0,z:0,heading:0,walking:false,sit:0};
  let u,z,du,dz,walking=false,sit=0,gait=0;const stride=Math.min(1,.25+(current.speed||0)/2.8);
  if(current.pose==='walk'){const s=(t-current.start)/sec*current.speed;[u,z]=current.path.point(s);walking=t<current.end;gait=smoothStep(current.start,current.start+320,t)*(1-smoothStep(current.end-320,current.end,t));if(walking&&current.aim)[du,dz]=current.aim;else if(walking){const a=current.path.point(s-.5),b=current.path.point(s+.5);du=b[0]-a[0];dz=b[1]-a[1];}else{[du,dz]=current.face||[0,1];if(current.after==='sit')sit=clamp((t-current.end)/500);}}
  else{[u,z]=current.from;[du,dz]=current.face||[0,1];if(current.pose==='sit')sit=1;}
  let turn=0;const gesture={raise:0,bow:0,hold:null,drink:0,kiss:0};for(const g of p.gestures)if(t>g.start&&t<g.end){const k=clamp(Math.min(t-g.start,g.end-t)/Math.max(450,Math.min(700,(g.end-g.start)*.3))),e=k*k*(3-2*k);gesture.raise=g.raise*e;gesture.bow=g.bow*e;gesture.hold=g.hold;gesture.kiss=(g.kiss||0)*e;if(g.drink){const [from,to]=g.drink,d=smoothStep(from,from+450,t)*(1-smoothStep(to-400,to,t));gesture.drink=d;gesture.raise+=(1.55-gesture.raise)*d*e;gesture.bow-=(gesture.bow+.1)*d;}}
  if(p.look.role==='guest'&&current.s===sites.groom&&t>288500&&(t<297000||t>WITNESS[0])){const c=cheerAt(t,(p.index*137)%450);Object.assign(gesture,{raise:c.raise,drink:c.drink,hold:c.hold});const n=Math.hypot(du,dz)||1;u+=du/n*.35*c.stand;z+=dz/n*.35*c.stand;sit*=1-c.stand;turn=turnToStage(Math.atan2(du,dz),u,z)*c.stand;}
  const site=current.s,w=site.loc(u,z),f=site.loc(u+du,z+dz);return {id:p.id,...p.look,visible:true,x:w[0],y:floor(u,z),z:w[1],heading:Math.atan2(f[0]-w[0],f[1]-w[1])+turn,walking,stride,gait,sit,...gesture};}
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
 // Places beside the wedding car while it stands at a gate, and directions as seen from it.
 const besideCar=(s,arriving)=>{const lane=arriving?s.arriveLane:s.departLane,ahead=arriving?1:-1,left=(s.side==='groom')===arriving?-1:1;return {at:(x,z)=>[ahead*z*CAR.unit,lane+left*x*CAR.unit],way:(x,z)=>[ahead*z,left*x]};};
 const leaving=besideCar(groomSite,false),met=besideCar(brideSite,true),fetching=besideCar(brideSite,false),homeAgain=besideCar(groomSite,true),{out:OUT,met:MET,fetch:FETCH,home:HOME}=DOOR_SCENES,spent=pace=>BOARDING/pace*sec;
 // He opens the rear door, steps back with it and gets in.
 groom.walk(13000,[[gx(groomSite,.5),-30],[0,L.gate+4],leaving.at(-1.42,-1.22)],5.8,leaving.way(1,.12)).walk(27450,[leaving.at(-1.8,-1.62)],1.6,leaving.way(1,.12),'stand',leaving.way(1,.3)).walk(28150,[leaving.at(-1.68,-1.12),leaving.at(-1.36,-.78)],2.2,leaving.way(-1,0));
 groom.hide(OUT.enter).appear(MET.leave+spent(PACE.met),brideSite,...met.at(-1.36,-.78),met.way(-1,0)).walk(94350,[met.at(-2.3,-1.1),[0,20.4]],5,[0,-1]).walk(106500,[[0,-30],[gx(brideSite,1.1),L.stage]],5.6,[0,-1]);
 // Her father alone leads the bride out of the house, round the front of the hall and up to the groom.
 // Her mother watches from beside the stage. Both walk either side of one shared path.
 const father=person('brideFather',{role:'father'},brideSite,0,-55.5,[0,1],'hidden'),mother=person('brideMother',{role:'mother'},brideSite,gx(brideSite,-5.2),-35.4,[gx(brideSite,1),-.5]);
 const aisle=track(smooth([[L.brideDoor,-55.5],[L.brideDoor,-34.9],[-.2,-34.9],[-.2,-39.2]],3));
 const beside=side=>({total:aisle.total,point(s){const q=aisle.pose(Math.max(0,Math.min(aisle.total,s)),1.2);return [gx(brideSite,q.x+Math.cos(q.heading)*side),q.z-Math.sin(q.heading)*side];}});
 for(const [p,side,face] of [[bride,.68,.9],[father,-.68,.5]]){const from=beside(side).point(0);p.appear(117500,brideSite,...from,[0,1]).follow(ESCORT.start,beside(side),ESCORT.speed,[gx(brideSite,face),-1]);}
 const given=father.free;
 // He steps between them, facing the guests, and joins their hands; then the couple closes up.
 father.walk(given+200,[[gx(brideSite,.5),-40.8]],2,[0,1]).gesture(given+1300,given+4000,{raise:.7}).walk(given+4100,[[gx(brideSite,3.4),-41.8],[gx(brideSite,4.8),-42.8]],2.2,[gx(brideSite,-.5),1]);
 bride.stand(given+300,[gx(brideSite,1),.1]).gesture(given+900,given+4900,{raise:.6}).walk(given+4300,[[gx(brideSite,-.88),-40.4]],1.4,[gx(brideSite,1),0]);
 groom.stand(120000,[gx(brideSite,.8),1]).stand(130000,[gx(brideSite,-.3),1]).walk(given-900,[[gx(brideSite,2),-39.4]],2,[gx(brideSite,-1),.1]).gesture(given+900,given+4900,{raise:.6}).walk(given+4300,[[gx(brideSite,.88),-40.4]],1.4,[gx(brideSite,-1),0]);
 // He gives her the wedding bouquet he has carried from home; then they thank both families with a bow.
 const giving=given+5600,bowing=given+12000;
 groom.gesture(giving,giving+2900,{raise:.95,bow:.12});bride.gesture(giving+900,giving+3500,{raise:.95});
 for(const p of [groom,bride])p.stand(given+9500,[0,1]).gesture(bowing,bowing+3200,{bow:.6});
 const leave=153500;
 for(const [p,x] of [[groom,.8],[bride,-.8]])p.walk(leave,[[gx(brideSite,x),-30],[gx(brideSite,x),L.gate+6]],5.8);
 // At the car he goes ahead to open her door, gives her his hand while she gets in, and follows her.
 groom.walk(groom.free,[fetching.at(1.42,-1.22)],7.2,fetching.way(-1,.12)).walk(168200,[fetching.at(1.85,-1.62)],1.7,fetching.way(-1,.2),'stand',fetching.way(-1,.3)).walk(168850,[fetching.at(2.3,-1.35),fetching.at(2.24,-.8)],2.4,fetching.way(-.2,-1)).stand(170300,fetching.way(-1,-.02)).walk(174200,[fetching.at(1.36,-.78)],2.2,fetching.way(1,0)).hide(FETCH.groom);
 bride.walk(bride.free,[fetching.at(3.25,-.5)],5,fetching.way(-1,-.2)).walk(169350,[fetching.at(2.85,-1.6),fetching.at(1.98,-1.5),fetching.at(1.36,-.78)],2.8,fetching.way(1,0)).hide(FETCH.bride);
 // Her parents meet at the foot of the stage and follow arm in arm, a few steps behind the couple.
 const parents=track(smooth([[0,-34.4],[0,L.gate-1],[-6.4,L.gate+6],[-backQueue[1],L.walkway-1],[-backQueue[1],brideSite.departLane-2.6]],3.2));
 let pausing=0;for(let s=0,best=Infinity;s<parents.total;s+=.5){const q=parents.point(s),d=Math.hypot(q[0]+6.4,q[1]-L.gate-6);if(d<best){best=d;pausing=s;}}
 const arm=(side,from,to)=>({total:to-from,point(s){const q=parents.pose(from+Math.max(0,Math.min(to-from,s)),1.2);return [gx(brideSite,q.x+Math.cos(q.heading)*side),q.z-Math.sin(q.heading)*side];}});
 father.walk(leave+400,[[gx(brideSite,.8),-39.6],[gx(brideSite,.8),-34.4]],5,[0,1]);mother.walk(leave+400,[[gx(brideSite,-.8),-34.4]],2.1,[0,1]);
 for(const [p,side] of [[father,.8],[mother,-.8]])p.follow(leave+2900,arm(side,0,pausing),5.4,[0,1]);
 // Home again: he gets out first and gives her his hand.
 groom.appear(HOME.groom+spent(PACE.homeGroom),groomSite,...homeAgain.at(1.36,-.78),homeAgain.way(1,0)).walk(237000,[homeAgain.at(2.15,-1.2),homeAgain.at(2.3,-.72)],4,homeAgain.way(-1,-.15)).walk(239450,[[.55,40.6],[.86,17.2]],5.2,[0,-1]).walk(256500,[[.86,-30],[.86,L.stage]],5.6,[0,1]);
 bride.appear(HOME.bride+spent(PACE.homeBride),groomSite,...homeAgain.at(1.36,-.78),homeAgain.way(1,0)).walk(239500,[[-.86,17.2]],5.6,[0,-1]).walk(256500,[[-.86,-30],[-.86,L.stage]],5.6,[0,1]);
 // The bride's parents ride along in the first guest car and join the ceremony on stage.
 father.index=0;mother.index=2;
 for(const [p,side] of [[father,.8],[mother,-.8]]){p.follow(162500,arm(side,pausing,parents.total),6,[0,1]);p.hide(p.free);}
 // Groom's parents stand on his side of the stage, the bride's parents on hers.
 const groomFather=person('groomFather',{role:'father'},groomSite,4.9,-43.6,[-.1,1]),groomMother=person('groomMother',{role:'mother'},groomSite,3.3,-43.6,[-.1,1]);
 // Pour the champagne tower together.
 groom.walk(268500,[[4.5,-39.4]],2.8,[1,0]).gesture(270800,276200,{raise:1.65});
 bride.walk(268800,[[1.5,-42],[5.7,-41.6]],2.8,[.35,1]);
 // Offer wine with both hands and a bow, first to the groom's parents, then to the bride's.
 // Everyone stands in profile to the guests, the pair at the back a little further apart.
 groom.walk(276500,[[1.1,-43]],2.6,[1,0]);bride.walk(276700,[[4,-40.2],[1.6,-41.5]],2.6,[1,0]);
 const receiveWine=(elder,start,front,rest)=>elder.walk(start,[front],2.2,[-Math.sign(front[0]),0]).gesture(start+2400,start+4900,{raise:1,bow:.1,hold:'glass',drink:[start+3500,start+4900]}).walk(start+5300,[rest],2.2,[-Math.sign(rest[0])*.1,1]);
 receiveWine(groomFather,277400,[4.1,-43],[4.9,-43.6]);receiveWine(groomMother,277800,[3.7,-41.5],[3.3,-43.6]);
 for(const p of [groom,bride])p.gesture(278900,282200,{raise:1,bow:.36,hold:'glass'}).gesture(284400,287700,{raise:1,bow:.36,hold:'glass'});
 groom.walk(282500,[[-1.1,-43]],2.2,[-1,0]);bride.walk(282500,[[-1.6,-41.5]],2.4,[-1,0]);
 // Step forward together, raise a glass with the whole hall and drink.
 groom.walk(287900,[[.95,-39.7]],2.6,[.05,1]);bride.walk(287900,[[-.95,-39.7]],2.4,[-.05,1]);
 const cheers={raise:1.2,hold:'glass',drink:[292500,294600]};
 for(const p of [groom,bride,groomFather,groomMother])p.gesture(289700,295200,cheers);
 // Take turns feeding the piggy bank.
 groom.walk(295900,[[-.6,-41.7],[-6.1,-41.7]],3.4,[-.2,1]);bride.walk(295900,[[-4.4,-39.4]],2.8,[-1,0]);
 for(let k=0;k<RITUAL.gifts.count;k++){const at=RITUAL.gifts.start+k*RITUAL.gifts.step;(k%2?groom:bride).gesture(at-450,at+850,{raise:1.05});}
 // Centre stage: a bow of thanks with both sets of parents, then the kiss.
 bride.walk(303500,[[-.95,-39.6]],2.6,[0,1]);groom.walk(303500,[[-1,-42.4],[.95,-39.6]],4.6,[0,1]);
 for(const p of [groom,bride])p.gesture(305900,308700,{bow:.6});
 // Face to face for the rings, then a step closer for the kiss.
 bride.walk(308900,[[-.72,-39.6]],.5,[1,0]);groom.walk(308900,[[.72,-39.6]],.5,[-1,0]);
 bride.walk(323500,[[-.405,-39.6]],.5,[1,0]);groom.walk(323500,[[.405,-39.6]],.5,[-1,0]);
 for(const p of [groom,bride])p.gesture(325000,TIMELINE.duration+2000,{raise:.55,bow:.2,kiss:1});
 people.push(groom,bride,father,mother,groomFather,groomMother);

 // Fill cars from the tail forward: whoever leaves the marquee first walks furthest.
 const capacity=id=>fleet[id].kind==='coach'?([5,8].includes(id)?7:6):2;
 const load=(order,sizes)=>[...order].reverse().flatMap(id=>id===0?[]:Array(sizes?sizes(id):capacity(id)).fill(id));
 const outLoad=load(OUT_ORDER,id=>fleet[id].kind==='coach'?7:2),backLoad=load(BACK_ORDER);
 function board(p,seat,vehicle,offsets,s,t){const u=offsets[vehicle]+(p.index%3-1)*.9,across=L.walkway-(s===groomSite?5.4:0)-(p.index%3)*1.2;/* well clear of the wedding car */p.walk(t,[[seat.column*1.35,seat.z],[seat.column*1.35,L.gate+2],[seat.column*1.35+3,across],[u,across],[u,s.departLane-2.6]],7.4).hide(p.free);}
 // People step out of one car one after another, and leave the middle of the forecourt free until the couple have passed.
 const stepped={};
 function alight(p,vehicle,offsets,s,t,slot,clear=s===brideSite?97600:243600){const key=s.side+vehicle,rank=stepped[key]=(stepped[key]??-1)+1;t=Math.max(t,clear-(offsets[vehicle]+6)/7.4*sec)+rank*360;const u=-offsets[vehicle]+(p.index%3-1)*.9,lane=L.walkway-(p.index%3)*1.1;p.appear(t,s,u,s.arriveLane-2.6,[0,-1]).walk(t+200,[[u,lane],[slot.u-5,lane],[slot.u,slot.z]],7.4,[0,-1]);}
 function enter(p,slot,seat,t){p.walk(t,[[slot.u,seat.z],[seat.u,seat.z]],5.6,seat.face,'sit');}
 const byGate=(a,b)=>b.z-a.z;
 const groomParty=Array.from({length:20},(_,i)=>({index:i,family:0})),brideParty=Array.from({length:16},(_,i)=>({index:20+i,family:1}));
 const home=seatList(8,18).sort(byGate),visit=seatList(0,10),hosts=seatList(10,18).sort(byGate);
 groomParty.forEach((guest,i)=>{const seat=home[i],p=Object.assign(person('guest'+i,{role:'guest',family:0,variant:i},groomSite,seat.u,seat.z,seat.face,'sit'),{index:i});guest.person=p;guest.vehicle=outLoad[i];board(p,seat,guest.vehicle,outQueue,groomSite,23000);});
 // Two abreast on the forecourt, front cars first, then straight down the aisle.
 [...groomParty].sort((a,b)=>outQueue[a.vehicle]-outQueue[b.vehicle]).forEach((guest,k)=>{const seat=visit[k],slot={u:seat.column*1.35,z:22.4+Math.floor(k/2)*1.55};alight(guest.person,guest.vehicle,outQueue,brideSite,93500,slot);enter(guest.person,slot,seat,106500);guest.seat=seat;});
 brideParty.forEach((guest,i)=>{const seat=hosts[i];guest.seat=seat;guest.person=Object.assign(person('guest'+guest.index,{role:'guest',family:1,variant:guest.index},brideSite,seat.u,seat.z,seat.face,'sit'),{index:guest.index});});
 const everyone=[...groomParty,...brideParty];
 [...everyone].sort((a,b)=>byGate(a.seat,b.seat)).forEach((guest,i)=>{guest.vehicle=backLoad[i];guest.person.stand(leave+1500+(i%5)*160,guest.seat.face);board(guest.person,guest.seat,guest.vehicle,backQueue,brideSite,leave+10200);});
 const feast=seatList(0,18);
 // Her parents wait beside the carpet and step in behind the couple.
 for(const [p,u,x] of [[father,-2.1,-4.9],[mother,-.7,-3.3]]){alight(p,1,backQueue,groomSite,237500,{u:u-5.4,z:23.3},0);p.walk(244300,[[u,23.3]],3,[0,-1]).walk(256500,[[u,-30],[x+.1,-34.6],[x,-43.6]],5.6,[.1,1]);}
 receiveWine(father,282700,[-4.1,-43],[-4.9,-43.6]);receiveWine(mother,282700,[-3.7,-41.5],[-3.3,-43.6]);
 for(const p of [father,mother])p.gesture(289700,295200,cheers);
 for(const p of [groomFather,groomMother,father,mother])p.gesture(306200,308500,{bow:.4});
 [...everyone].sort((a,b)=>backQueue[a.vehicle]-backQueue[b.vehicle]).forEach((guest,k)=>{const seat=feast[k],inner=Math.floor(k/2)%2===0,slot={u:seat.column*(inner?.7:2.05),z:25+Math.floor(k/4)*1.4};alight(guest.person,guest.vehicle,backQueue,groomSite,236500,slot);enter(guest.person,slot,seat,256500);});
 people.push(...everyone.map(guest=>guest.person));

 // Camera cues, in site coordinates: [start, site, eye, look, how far narrow screens step back, who,
 // cut, width that must fit]. null follows the convoy. With `who`, the shot travels with those people:
 // eye and look are measured from the middle of the group.
 const pair=[groom,bride],cues=[
  [0,'groom',[-36,30,86],[26,2,32]],[13000,'groom',[-17,17,64],[2,3,14]],[14800,'groom',[1.5,3.5,4.5],[.1,2.62,0],1,[groom],true],[19200,'groom',[-17,17,64],[2,3,14],1,null,true],[23000,'groom',[-32,25,84],[18,2,32]],[26500,'car',[-2.75,1.78,-5.15],[-1.1,1,-.5],1,null,true,4.8],[32000,'car',[-1.75,1.72,6.7],[0,.82,1.3],1,null,true,4.2,[[-.7,1.68,4.25],[-.04,1,-.05]]],[35400,'groom',[-32,25,84],[18,2,32],1,null,true],
  [42000,null],[87500,'bride',[30,28,90],[-18,2,36]],[97000,'bride',[-26,34,88],[8,2,32]],
  [106500,'bride',[4.5,9,-31],[0,1.5,6]],[116900,'bride',[-8.6,6.6,-26],[-11,2.7,-50],1.15],[120600,'bride',[1.5,3.35,4.7],[.15,2.5,0],1,[bride],true],[126100,'bride',[4.2,5.2,-32.2],[-7,2.3,-35.6],1.15],[130600,'bride',[1.6,5.8,-25.5],[-.4,3,-40.5],1.35],
  [given+4300,'bride',[.5,4.55,-34.8],[0,3.52,-40.4],1,null,false,3.3],
  [given+9900,'bride',[0,6.2,-22.5],[0,4.1,-42]],[154000,'bride',[4.5,8.5,9],[0,2,-22]],
  [162500,'bride',[-20,20,78],[4,2,30]],[167000,'car',[4.35,1.85,-4.75],[1.5,1.02,-.55],1,null,true,5.6],[178250,'car',[-1.75,1.72,6.7],[0,.82,1.3],1,null,true,4.2,[[-.55,1.7,4.15],[-.02,1.02,-.1]]],[183000,'bride',[-30,36,94],[36,2,34],1,null,true],
  [188500,null],[230500,'groom',[30,30,90],[-26,2,38]],[235900,'car',[4.35,1.85,-4.75],[1.5,1.02,-.55],1,null,true,5.6],[239950,'groom',[-26,34,88],[8,2,32],1,null,true],[241500,'groom',[-26,34,88],[8,2,32]],
  [256500,'groom',[4.5,9,-31],[0,1.5,6]],[258900,'groom',[.8,3.7,-5.5],[0,2.6,0],1,pair,true,4],[263800,'groom',[4,8,-21],[0,3.4,-43]],
  [269700,'groom',[1.2,5.6,-28],[5.2,2.9,-41],1.35],[276500,'groom',[2,5.7,-32],[2.6,3,-42.6],1.55],[282500,'groom',[-2,5.7,-32],[-2.6,3,-42.6],1.55],
  [288900,'groom',[0,7.3,-49.6],[0,1.6,-29]],[291900,'groom',[0,5.4,-30],[0,3.2,-41],1.4],[293200,'groom',[.3,4.62,-34.4],[0,3.53,-39.7],1,null,false,3.3],
  [295900,'groom',[-1.2,5.6,-28],[-5.2,2.9,-41],1.35],[303400,'groom',[0,6.2,-22.5],[0,4.1,-42]],
  [308900,'groom',[0,7.1,-49.4],[0,2.2,-31],1,null,true],[310500,'groom',[-.79,4.36,-35.72],[.6,3.85,-39.55],1,null,true,1.9],[312950,'groom',[-.42,3.92,-38.6],[.24,3.32,-39.44],1,null,true,.62],[315050,'groom',[.6,3.78,-38],[.06,3.26,-39.6],1,null,true,1.05],
  [317250,'groom',[-.12,4.68,-35.69],[.04,3.85,-39.6],1,null,true,2.3],[319500,'groom',[-.62,3.72,-38],[.02,3.24,-39.55],1,null,true,1.05],[321650,'groom',[-.2,4.42,-35.3],[0,3.78,-39.6],1,null,true,2.5]
 ].map(([start,side,eye,look,back=1,who=null,cut=false,fit=0,drift=null])=>({start,side,eye,look,back,who,cut,fit,drift}));cues.forEach((c,i)=>{c.end=cues[i+1]?.start;});
 // The last shot cranes out through the canopy and tilts up to the sky behind the marquee.
 const CRANE={start:327600,end:332600,eye:[[-.2,4.42,-35.3],[0,30,112]],look:[[0,3.78,-39.6],[0,36.5,-110]]};
 function crane(t){const k=smoothStep(CRANE.start,CRANE.end,t),s=sites.groom,mix=([a,b],lift)=>a.map((v,i)=>v+(b[i]-v)*(i===1?Math.pow(k,lift):k)),e=mix(CRANE.eye,.62),l=mix(CRANE.look,1.3),x=5*Math.sin(Math.PI*k),q=s.loc(e[0]+x,e[2]),r=s.loc(l[0],l[2]);return {eye:[q[0],e[1],q[1]],look:[r[0],l[1],r[1]],back:1,start:CRANE.start,crane:true};}
 // The camera eases after its cue, so a travelling shot is aimed where the people will be by then.
 function middle(who,t){const list=who.map(p=>placed(p,t)),mean=k=>list.reduce((sum,p)=>sum+p[k],0)/list.length;return [mean('x'),mean('y'),mean('z')];}
 function camera(t){if(t>=CRANE.start)return crane(t);let cue=cues[0];for(const c of cues)if(c.start<=t)cue=c;if(!cue.side)return null;if(cue.side==='car'){const c=carPose(t,0),k=cue.drift?smoothStep(cue.start+500,cue.end-300,t):0,on=(a,b)=>inCar(c,k?a.map((v,i)=>v+(b[i]-v)*k):a);return {eye:on(cue.eye,cue.drift?.[0]),look:on(cue.look,cue.drift?.[1]),back:cue.back,start:cue.start,cut:cue.cut,fit:cue.fit};}const s=sites[cue.side],o=s.loc(0,0),place=([u,y,z],ahead)=>{const q=s.loc(u,z);if(!cue.who)return [q[0],y,q[1]];const m=middle(cue.who,t+ahead);return [m[0]+q[0]-o[0],m[1]+y,m[2]+q[1]-o[1]];};
  return {eye:place(cue.eye,690),look:place(cue.look,530),back:cue.back,start:cue.start,cut:cue.cut,fit:cue.fit};}
 // A place in the wedding car, in the world.
 const inCar=(c,[x,y,z])=>{const n=Math.sin(c.heading),k=Math.cos(c.heading),U=CAR.unit;return [c.x+U*(k*x+n*z),CAR.floor+U*y,c.z+U*(k*z-n*x)];};
 // Twice on the road the camera comes in close to see who is riding in the wedding car: [from, to, eye, look], in metres of the car.
 const RIDES=[[58000,68500,[-1.02,3.2,2.5],[.02,.95,-.72]],[204000,216000,[-.6,1.76,4.6],[-.02,.95,-.05]]];
 // Once each way the camera runs forward beside the whole convoy, looking back at every vehicle it passes, until the wedding car
 // is in front of it: [from, to, which drive, first and last place behind the wedding car].
 const RUNS=[[74000,86800,0,79,-8.5],[190800,203400,1,110,-8.5]],RUN={side:6.4,high:3.95,back:14.5,aim:1.75};
 function run(t){const i=RUNS.findIndex(([from,to])=>t>=from&&t<to);if(i<0)return null;const [from,to,way,first,last]=RUNS[i],U=CAR.unit;
  // The camera eases after its aim, so it is told where to be a moment later.
  const at=(when,back,side,high)=>{const c=carPose(when,0),sin=Math.sin(c.heading),cos=Math.cos(c.heading),v=clamp((when-from)/(to-2700-from)),q=roads[way](when,first+(last-first)*(1-(1-v)**1.35)+back),x=q.x+Math.cos(q.heading)*side-c.x,z=q.z-Math.sin(q.heading)*side-c.z;return [(x*cos-z*sin)/U,(high-CAR.floor)/U,(x*sin+z*cos)/U];};
  return {k:1-smoothStep(to-2700,to,t),eye:at(t+690,0,RUN.side,RUN.high),look:at(t+530,RUN.back,0,RUN.aim),run:i+1};}
 const ride=t=>{const along=run(t);if(along)return along;let best={k:0,eye:RIDES[0][2],look:RIDES[0][3]};for(const [from,to,eye,look] of RIDES){const k=smoothStep(from,from+2800,t)*(1-smoothStep(to-2800,to,t));if(k>best.k)best={k,eye,look};}return best;};
 // When the couple look at each other, as far as a head turns.
 const GLANCES={groom:[[119000,given+9300],[156000,161500],[260000,263100],[290400,292300],[294500,296000],[302100,303900],[309000,326000]],bride:[[128500,given+9300],[157200,162000],[260700,263700],[290400,292300],[294500,296000],[302100,303900],[309000,326000]]};
 function glance(p,other,t){if(!p.visible||!other.visible)return 0;const turn=wrap(Math.atan2(other.x-p.x,other.z-p.z)-p.heading),share=GLANCES[p.id].reduce((k,[from,to])=>Math.max(k,smoothStep(from,from+700,t)*(1-smoothStep(to-700,to,t))),0);return share&&Math.max(-.75,Math.min(.75,turn))*share*(1-smoothStep(1.9,2.6,Math.abs(turn)));}
 function passengers(t){const back=t>=FETCH.groom&&t<HOME.groom;return {groom:(t>=OUT.enter&&t<MET.leave)||back,bride:t>=FETCH.bride&&t<HOME.bride};}
 // The rear doors, left and right: from 0 (closed) to 1.
 const doorAt=([a,b,c,d],t)=>smoothStep(a,b,t)*(1-smoothStep(c,d,t)),doors=t=>[Math.max(doorAt(FETCH.door,t),doorAt(HOME.door,t)),Math.max(doorAt(OUT.door,t),doorAt(MET.door,t))];
 // A smooth way through the keys of getting in, never beyond them.
 function boardingAt(v){v=Math.max(0,Math.min(BOARDING,v));let i=0;while(i<BOARD.length-2&&BOARD[i+1][0]<=v)i++;const q=[i-1,i,i+1,i+2].map(n=>BOARD[Math.max(0,Math.min(BOARD.length-1,n))]),[a,b,c,d]=q,h=c[0]-b[0],k=(v-b[0])/h;return b.slice(1).map((_,j)=>{const n=j+1,slope=(p,m,r)=>(m[n]-p[n])*(r[n]-m[n])<=0?0:(r[n]-p[n])/(r[0]-p[0]),s0=a===b?0:slope(a,b,c),s1=d===c?0:slope(b,c,d),k2=k*k,k3=k2*k;return b[n]*(2*k3-3*k2+1)+s0*h*(k3-2*k2+k)+c[n]*(3*k2-2*k3)+s1*h*(k3-k2);});}
 // One of the couple from the moment of getting in until out again; null while on foot.
 const TRIPS={groom:[{door:-1,enter:OUT.enter,in:PACE.out,leave:MET.leave,out:PACE.met},{door:1,enter:FETCH.groom,in:PACE.fetchGroom,leave:HOME.groom,out:PACE.homeGroom}],bride:[{door:1,enter:FETCH.bride,in:PACE.fetchBride,leave:HOME.bride,out:PACE.homeBride,slide:[FETCH.slide,HOME.slide]}]};
 function rider(id,t){const trip=TRIPS[id].find(q=>t>=q.enter&&t<q.leave+spent(q.out));if(!trip)return null;const c=carPose(t,0),v=t<trip.leave?(t-trip.enter)/sec*trip.in:BOARDING-(t-trip.leave)/sec*trip.out,[x,down,z,turned,sit,settled,lift,bow]=boardingAt(v),
   far=trip.slide?smoothStep(...trip.slide[0],t)*(1-smoothStep(...trip.slide[1],t)):0,hop=Math.sin(Math.PI*far)**2*.03,[wx,,wz]=inCar(c,[trip.door*(x-.72*far),0,z]),road=c.moving&&settled>.99?Math.sin(t*.0031)*.5+Math.sin(t*.0047+1):0;
   return {id,role:id,visible:true,riding:true,walking:false,x:wx,y:.3+(CAR.floor+CAR.seat*CAR.unit-CAR.hips[id]-.3)*down+hop*CAR.unit+road*.004,z:wz,heading:c.heading+trip.door*turned*Math.PI/2,sit,settled,lift,bow,raise:0,kiss:0,drink:0,gather:id==='bride'?1-.6*smoothStep(.6,1,sit)*settled:0};}
 // Hands at work around the car: [who, hand, kind, place in the world, share].
 function hands(t,g,b){const c=carPose(t,0),list=[],within01=([a,z],lead=300)=>smoothStep(a,a+lead,t)*(1-smoothStep(z-lead,z,t)),on=(side,[x,y,z],open)=>{const a=CAR.turn*open,dx=x-CAR.hinge[0],dz=z-CAR.hinge[1];return inCar(c,[side*(CAR.hinge[0]+dx*Math.cos(a)-dz*Math.sin(a)),y,CAR.hinge[1]+dz*Math.cos(a)+dx*Math.sin(a)]);},[left,right]=doors(t);
  const add=(who,hand,kind,at,k)=>{if(k>.01)list.push({who,hand,kind,at,k});};
  add('groom','R','handle',on(-1,CAR.handle,right),within01(OUT.hand));add('groom','L','handle',on(1,CAR.handle,left),within01(FETCH.hand));add('groom','L','edge',on(1,CAR.edge,left),within01(FETCH.edge,450));
  for(const span of [FETCH.hold,HOME.hold]){const k=within01(span,450);if(k<.01||!g?.visible||!b?.visible)continue;const dx=b.x-g.x,dz=b.z-g.z,far=Math.hypot(dx,dz)||1,share=Math.min(.5,.85/far),y=mix2(g.y,b.y,.5)+1.96,at=[g.x+dx*share,y,g.z+dz*share];add('groom','R','give',at,k);add('bride','L','take',at,k);}
  // On the way home his hand lies on hers between the seats.
  {const k=smoothStep(178300,179300,t)*(1-smoothStep(234300,234900,t));if(k>.01){add('groom','R','rest',inCar(c,[.03,.645,-.64]),k);add('bride','L','under',inCar(c,[-.02,.625,-.64]),k);}}
  return list;}
 const mix2=(a,b,k)=>a+(b-a)*k;
 function driver(t){const c=carPose(t,0),{x,y,z}=CAR.driver,[wx,wy,wz]=inCar(c,[x,0,z]);return {id:'driver',role:'driver',visible:true,x:wx,y:wy+y-CAR.floor,z:wz,heading:c.heading,walking:false,sit:1,raise:.42,bow:-.1,hold:null};}
 const bursts=BURSTS.map(b=>{const [x,z]=sites[b.side].loc(b.u,b.z);return {...b,x,z};});
 function ritual(t){const {pour,gifts}=RITUAL;return {pour:clamp((t-pour[0])/(pour[1]-pour[0])),gifts:Array.from({length:gifts.count},(_,k)=>({giver:k%2?'groom':'bride',progress:clamp((t-gifts.start-k*gifts.step)/gifts.flight)}))};}
 // The gown trails in full on the carpet and the stage and is gathered up for the car.
 // Each key: [time, share of the full train, how far it is swept round to her right].
 const GOWN=[[0,1,0],[given+9500,1,0],[given+10900,1,1],[leave-500,1,1],[leave+700,1,0],[165300,1,0],[166900,.25,0],[170200,.25,0],[171100,0,0],[239900,0,0],[242600,1,0],
  [268700,1,0],[270300,.25,0],[277100,.25,0],[278700,.7,0],[287900,.7,0],[289300,1,0],[290300,1,1],[295500,1,1],[296700,1,0],[304500,1,0],[305700,1,1],[324400,1,1],[325600,1,0]];
 function gownKey(t){let i=0;while(i<GOWN.length-1&&GOWN[i+1][0]<=t)i++;const a=GOWN[i],b=GOWN[Math.min(GOWN.length-1,i+1)],k=a===b?0:smoothStep(a[0],b[0],t);return {train:a[1]+(b[1]-a[1])*k,sweep:a[2]+(b[2]-a[2])*k};}
 const wrap=v=>Math.atan2(Math.sin(v),Math.cos(v)),TRAIN=6.5,ROWS=20;
 // Where one of the six main people faces. A turn takes most of a second, starts a little early and never jumps; a half turn goes by way of the partner. Looked up on a fixed beat, so any moment gives the same answer.
 const BEAT=50,TURN=400,beats=new Map();
 function beat(i,k){const key=k*6+i;let b=beats.get(key);if(!b){if(beats.size>1200)beats.clear();const q=placed(people[i],k*BEAT);beats.set(key,b=[q.visible,q.x,q.z,q.heading]);}return b;}
 function facing(i,t,now){let sum=0,weight=0;
  for(const step of [-1,1]){let h=now.heading;for(let k=step<0?Math.floor(t/BEAT):Math.floor(t/BEAT)+1;Math.abs(k*BEAT-t)<TURN;k+=step){const [on,x,z,heading]=beat(i,k);
   if(on&&Math.hypot(x-now.x,z-now.z)<9){let d=wrap(heading-h);if(Math.abs(d)>2.6){const [met,u,v]=beat(i^1,k),side=met&&wrap(Math.atan2(u-x,v-z)-(step>0?h:heading))<0?-1:1;if(d*side*step<0)d+=side*step*Math.PI*2;}h+=d;}
   const w=Math.cos((k*BEAT-t)/TURN*Math.PI/2)**2;sum+=w*h;weight+=w;}}
  return sum/weight;}
 // Her recent headings, newest first and unwrapped, so the train can lag behind.
 function trailing(t,now){const list=[now.heading];for(let k=1;k<ROWS;k++){const at=t-k*95,q=placed(bride,at);list.push(q.visible&&Math.hypot(q.x-now.x,q.z-now.z)<9?list[k-1]+wrap(facing(1,at,q)-list[k-1]):list[k-1]);}return list;}
 const localPoint=(s,x,z)=>{const [ox,oz]=s.at(0,0),dx=x-ox,dz=z-oz,c=Math.cos(s.rotation),n=Math.sin(s.rotation);return [dx*c-dz*n,dx*n+dz*c];};
 // Cloth lies on top of the step and the stage edge rather than cutting through them.
 function clothFloor(s,x,z){const [u,v]=localPoint(s,x,z);return Math.max(floor(u,v),Math.abs(u)<9.1&&v<-36.85&&v>-47?1.19:0,Math.abs(u)<3.1&&v<-35.8&&v>-37?.82:0);}
 // For the car her veil is drawn in until it ends at her hips.
 const shortVeil=t=>smoothStep(170300,171500,t)*(1-smoothStep(239700,241200,t));
 // She gathers her skirt before she gets in and lets it fall again once she stands beside the car.
 const gathered=t=>smoothStep(FETCH.bride-1300,FETCH.bride,t)*(1-smoothStep(HOME.bride+spent(PACE.homeBride),HOME.bride+spent(PACE.homeBride)+1100,t));
 function gown(t,p){if(!p.visible)return null;const key={...gownKey(t),short:shortVeil(t),lean:p.riding?.2*p.settled-.4*p.bow:0};if(p.riding){const spine=Array.from({length:ROWS+1},(_,k)=>({x:p.x-Math.sin(p.heading)*k*TRAIN/ROWS,z:p.z-Math.cos(p.heading)*k*TRAIN/ROWS,angle:p.heading,y:p.y}));return {...key,train:0,length:TRAIN,spine,y:p.y,heading:p.heading,bow:0};}const s=t<213000?brideSite:groomSite,trail=trailing(t,p),d=TRAIN/ROWS,spine=[];let x=p.x,z=p.z,sum=0;
  for(let k=0;k<=ROWS;k++){if(k<ROWS)sum+=trail[k];const angle=sum/Math.min(ROWS,k+1)+key.sweep*1.05*Math.min(1,k/(ROWS*.6));if(k){x-=Math.sin(angle)*d;z-=Math.cos(angle)*d;}spine.push({x,z,angle,y:clothFloor(s,x,z)});}
  return {...key,length:TRAIN,spine,y:p.y,heading:p.heading,bow:p.bow||0};}
 // The bouquet is one object: at the groom's side until he hands it over, then at hers.
 const carried=(p,x,y,z)=>{const lean=Math.sin(p.bow||0),c=Math.cos(p.heading),n=Math.sin(p.heading);z+=lean*.06;return [p.x+(c*x+n*z)*1.45,p.y+(y-lean*.185)*1.45,p.z+(c*z-n*x)*1.45];};
 const AT_HIS=[.336,1.263,.244],AT_HERS=[.01,1.344,.262],BETWEEN=[0,1.42,.6],LAP={groom:[.07,1.5,.33],bride:[-.05,1.45,.3]};
 function bouquet(t,g,b){if(t>TIMELINE.stages.find(s=>s.stage==='rings').start)return null;const at=(q,r,k)=>q.map((v,i)=>v+(r[i]-v)*k),hip=t<giving+2950?[g,...AT_HIS]:[b,...AT_HERS];
  const lap=(p,at0)=>carried({...p,bow:0},...at(at0,LAP[p.id],p.sit));if(t<giving)return !g.visible?null:g.riding?lap(g,AT_HIS):carried(...hip);if(b.riding)return lap(b,AT_HERS);
  if(t<giving+3500){const his=at(carried(g,...AT_HIS),carried(g,...BETWEEN),smoothStep(giving,giving+500,t)),hers=at(carried(b,...BETWEEN),carried(b,...AT_HERS),smoothStep(giving+2900,giving+3450,t));return at(his,hers,smoothStep(giving+1500,giving+2300,t));}
  return b.visible&&!(b.raise>.05)?carried(...hip):null;}
 // The box and the rings, from the moment he reaches for them; a ring that is on stays on.
 const rings=t=>t<VOWS.start?null:{t,plan:VOWS};
 // One warm spotlight follows father and daughter, then rests on the couple.
 function spotlight(t){const level=smoothStep(116500,118300,t)*(1-smoothStep(leave-2600,leave-300,t));if(!level)return null;const [a,b,c]=[bride,father,groom].map(p=>placed(p,Math.max(117500,t))),k=smoothStep(given+3300,given+5600,t),mid=(q,r)=>[(q.x+r.x)/2,(q.z+r.z)/2,(q.y+r.y)/2],m=mid(a,b),n=mid(a,c),[x,z,y]=m.map((v,i)=>v+(n[i]-v)*k),from=brideSite.at(3,-15);
  return {level,x,y,z,radius:2.9+k*.5,from:[from[0],17,from[1]]};}
 function cast(t){const all=people.map((p,i)=>{const now=placed(p,t);if(i<6&&now.visible)now.heading=facing(i,t,now);return now;}),[g,b]=all;g.yaw=glance(g,b,t);b.yaw=glance(b,g,t);b.gather=gathered(t);return all;}
 function frame(ms){const t=Math.max(0,Math.min(TIMELINE.duration,ms)),stage=stageAt(t),actors=cast(t),riders=[rider('groom',t),rider('bride',t)],[g,b]=riders.map((r,i)=>r||actors[i]);return {time:t,stage:stage.stage,label:stage.label,fleetCount:stage.fleetCount,vehicles:fleet.map((v,i)=>({...v,...carPose(t,i),passengers:i===0?passengers(t):{groom:false,bride:false}})),actors,bouquet:bouquet(t,g,b),night:smoothStep(326200,330200,t),gown:gown(t,b),spotlight:spotlight(t),ritual:ritual(t),rings:rings(t),camera:camera(t),ride:ride(t),riders,doors:doors(t),hands:hands(t,g,b),driver:driver(t)};}
 return {fleet,sites,fireworks:FIREWORKS,itineraries,people,frame,localGuests,cheerAt,turnToStage,bursts,layout:L,car:CAR,queues:{out:outQueue,back:backQueue},duration:TIMELINE.duration};
}

const api={tripFrame,sampleRoute,createProcession,TIMELINE,stageAt,LAYOUT};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WeddingJourney=api;
})(typeof window!=='undefined'?window:globalThis);
