(function(root){'use strict';
const cycle=186000,travel=83000,pause=10000;
function tripFrame(ms){const t=((ms%cycle)+cycle)%cycle;return t<travel?{phase:'out',progress:t/travel}:t<travel+pause?{phase:'pickup',progress:1}:t<travel*2+pause?{phase:'back',progress:(t-travel-pause)/travel}:{phase:'home',progress:1};}
function sampleRoute(points,progress){const lengths=[0];let total=0;for(let i=1;i<points.length;i++){total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(total);}const target=Math.max(0,Math.min(1,progress))*total;let i=1;while(i<points.length-1&&lengths[i]<=target)i++;const a=points[i-1],b=points[i],distance=lengths[i]-lengths[i-1],t=distance?(target-lengths[i-1])/distance:0;return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,heading:Math.atan2(b[0]-a[0],b[1]-a[1])};}
// Each vehicle owns its route and clock, including its turn into the forecourt.
function createProcession(data){
 const scale=data.sceneScale||.15,clamp=v=>Math.max(0,Math.min(1,v));
 const fleet=Array.from({length:10},(_,i)=>({id:i,kind:i===0?'wedding':[4,5,8,9].includes(i)?'coach':'guest',extra:i>=6}));
 function site(side){const h=data.homes[side],a=h.rotation||0,c=Math.cos(a),s=Math.sin(a);const at=(x,z)=>[h.position[0]*scale+c*x+s*z,h.position[1]*scale-s*x+c*z];return {at,rotation:a,road:h.routeEndpoint.map(v=>v*scale),door:at(0,16),drop:at(-16,22),spots:fleet.map((_,i)=>at(43+(i%5)*14,-24-Math.floor(i/5)*26))};}
 const sites={groom:site('groom'),bride:site('bride')};
 function smooth(points){const out=[points[0]];for(let i=1;i<points.length-1;i++){const a=points[i-1],b=points[i],c=points[i+1],ab=Math.hypot(b[0]-a[0],b[1]-a[1]),bc=Math.hypot(c[0]-b[0],c[1]-b[1]),r=Math.min(5,ab*.3,bc*.3);if(!ab||!bc)continue;const before=b.map((v,k)=>v+(a[k]-v)*r/ab),after=b.map((v,k)=>v+(c[k]-v)*r/bc);out.push(before);for(let j=1;j<=10;j++){const t=j/10;out.push([0,1].map(k=>(1-t)*(1-t)*before[k]+2*(1-t)*t*b[k]+t*t*after[k]));}}out.push(points.at(-1));return out;}
 const road={};for(const key of ['out','back']){const points=data.routes[key].map(p=>p.map(v=>v*scale));road[key]=points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [p[0]+(b[1]-a[1])/d*2.1,p[1]-(b[0]-a[0])/d*2.1];});}
 function motion(points,start,end){return {path:smooth(points),start,end};}
 function exit(site,i,endpoint,start){const p=site.spots[i],row=-24-Math.floor(i/5)*26;return motion([p,site.at(43+i%5*14,row+11),site.at(113,row+11),site.at(113,20),site.at(20,20),endpoint],start,start+16000);}
 function arrival(site,i,endpoint,start){const drop=site.at(i===0?-16:34,i===0?22:24);const approach=motion([endpoint,site.at(i===0?-12:0,30),site.at(i===0?-24:12,24),drop],start,start+9000);const p=site.spots[i],row=-24-Math.floor(i/5)*26;const parking=motion([drop,site.at(115,24),site.at(115,row-12),site.at(43+i%5*14,row-12),p],start+13000,start+25000);return {approach,parking,drop};}
 const itineraries=fleet.map((v,i)=>{
  const outStart=i*9000,brideArrival=76000+i*9000,returnStart=176000+i*9000,groomArrival=268000+i*9000;
  return {exitGroom:exit(sites.groom,i,road.out[0],outStart),out:motion(road.out,16000+i*9000,brideArrival),bride:arrival(sites.bride,i,road.out.at(-1),brideArrival),exitBride:i===0?motion([sites.bride.drop,sites.bride.at(-20,28),sites.bride.at(-8,30),road.back[0]],returnStart,returnStart+16000):exit(sites.bride,i,road.back[0],returnStart),back:motion(road.back,returnStart+16000,groomArrival),groom:arrival(sites.groom,i,road.back.at(-1),groomArrival)};
 });
 itineraries[0].groom.parking.start=380000;itineraries[0].groom.parking.end=394000;
 // The wedding car waits beside the marquee until the guest drop-off lane clears.
 function poseOn(segment,t){const u=clamp((t-segment.start)/(segment.end-segment.start)),p=sampleRoute(segment.path,u),before=sampleRoute(segment.path,Math.max(0,u-.003)),after=sampleRoute(segment.path,Math.min(1,u+.003));p.heading=Math.atan2(after.x-before.x,after.z-before.z);return {...p,moving:t>segment.start&&t<segment.end};}
 function parked(site,i){return {x:site.spots[i][0],z:site.spots[i][1],heading:site.rotation,moving:false};}
 function carPose(t,i){const it=itineraries[i],extra=fleet[i].extra;let p,location;
  if(t<176000+i*9000){
   if(extra){p=parked(sites.bride,i);location='bride';}
   else if(t<it.exitGroom.start){p=parked(sites.groom,i);location='groom';}
   else if(t<it.exitGroom.end)p=poseOn(it.exitGroom,t);
   else if(t<it.out.end)p=poseOn(it.out,t);
   else if(t<it.bride.approach.end){p=poseOn(it.bride.approach,t);location='bride';}
   else if(i===0){p=poseOn(it.bride.approach,it.bride.approach.end);location='bride';}
   else if(t<it.bride.parking.end){p=poseOn(it.bride.parking,t);location='bride';}
   else {p=parked(sites.bride,i);location='bride';}
  }else if(t<it.exitBride.end)p=poseOn(it.exitBride,t);
  else if(t<it.back.end)p=poseOn(it.back,t);
  else if(t<it.groom.approach.end){p=poseOn(it.groom.approach,t);location='groom';}
  else if(t<it.groom.parking.end){p=poseOn(it.groom.parking,t);location='groom';}
  else {p=parked(sites.groom,i);location='groom';}
  const groom=t<90000||(t>=151000&&t<277000),bride=t>=151000&&t<277000;
  return {...p,location,passengers:{groom:i===0&&groom,bride:i===0&&bride}};
 }
 function walk(from,to,start,end,t){const u=clamp((t-start)/(end-start));return {x:from[0]+(to[0]-from[0])*u,z:from[1]+(to[1]-from[1])*u,heading:Math.atan2(to[0]-from[0],to[1]-from[1]),walking:u>0&&u<1};}
 function actors(t){const result=[],b=sites.bride,g=sites.groom;const bd=itineraries[0].bride.drop,gd=itineraries[0].groom.drop;
  for(const [id,offset] of [['groom',-1.5],['bride',1.5]]){let p,visible=false;
   if(t>=90000&&t<151000){visible=true;if(id==='groom'&&t<111000)p=walk([bd[0]-3,bd[1]],b.at(-1.5,18),90000,111000,t);else if(t<126000)p=walk(b.at(offset,id==='groom'?18:13),b.at(offset,18),111000,120000,t);else p=walk(b.at(offset,18),[bd[0]+offset*2,bd[1]],126000,151000,t);}
   if(t>=277000&&t<300000){visible=true;p=walk([gd[0]+offset*2,gd[1]],g.at(offset,11),277000,300000,t);}
   result.push({id,visible,...p});
  }
  for(let j=0;j<27;j++){const i=1+j%9,it=itineraries[i],start=151000+(j%3)*1600,end=170000+(j%3)*1600;let p,visible=false;
   if(t>=start&&t<end){visible=true;p=walk(b.at((j%7-3)*2,14-Math.floor(j/7)*2),[b.spots[i][0]+3,b.spots[i][1]],start,end,t);}
   const unload=it.groom.approach.end,enter=unload+18000;
   if(t>=unload&&t<enter){visible=true;p=walk([it.groom.drop[0]+(j%3-1)*1.6,it.groom.drop[1]],g.at((j%5-2)*1.7,10),unload,enter,t);}
   result.push({id:'guest'+j,family:j%2,visible,...p});
  }return result;
 }
 function frame(ms){const t=Math.max(0,Math.min(405000,ms));const stage=t<16000?'departure':t<76000?'out':t<111000?'arrivalBride':t<126000?'welcome':t<151000?'coupleBoarding':t<176000?'boarding':t<216000?'departureBride':t<268000?'back':t<300000?'arrivalGroom':t<398000?'ceremony':'parked';const labels={departure:'Khởi hành · 6 xe từ nhà trai',out:'Đoàn xe đi đón nàng · 6 xe',arrivalBride:'Đến nhà gái · Từng xe vào sân',welcome:'Chú rể đón cô dâu tại lễ Vu Quy',coupleBoarding:'Cùng nàng bước lên xe hoa',boarding:'Quan viên hai họ lên xe · Đủ 10 xe',departureBride:'Rước dâu · Đoàn 10 xe khởi hành',back:'Cùng nàng về nhà · 10 xe',arrivalGroom:'Về nhà trai · Đón hai họ xuống xe',ceremony:'Hai họ bước vào lễ Thành Hôn',parked:'Trọn vẹn chung đôi · Xe đã vào bãi'};return {time:t,stage,label:labels[stage],fleetCount:t<176000?6:10,vehicles:fleet.map((v,i)=>({...v,...carPose(t,i)})),actors:actors(t)};}
 return {fleet,sites,itineraries,frame,duration:405000};
}

const api={tripFrame,sampleRoute,createProcession};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WeddingJourney=api;
})(typeof window!=='undefined'?window:globalThis);
