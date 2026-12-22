(function(root){'use strict';
const cycle=186000,travel=83000,pause=10000;
function tripFrame(ms){const t=((ms%cycle)+cycle)%cycle;return t<travel?{phase:'out',progress:t/travel}:t<travel+pause?{phase:'pickup',progress:1}:t<travel*2+pause?{phase:'back',progress:(t-travel-pause)/travel}:{phase:'home',progress:1};}
function convoyFrame(ms,index=0){const frame=tripFrame(ms-Math.max(0,index)*1800);const t=((ms%cycle)+cycle)%cycle;return {...frame,passengers:{groom:index===0,bride:index===0&&(frame.phase==='back'||frame.phase==='home'||(frame.phase==='pickup'&&t>=88000))}};}
function sampleRoute(points,progress){const lengths=[0];let total=0;for(let i=1;i<points.length;i++){total+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(total);}const target=Math.max(0,Math.min(1,progress))*total;let i=1;while(i<points.length-1&&lengths[i]<=target)i++;const a=points[i-1],b=points[i],distance=lengths[i]-lengths[i-1],t=distance?(target-lengths[i-1])/distance:0;return {x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,heading:Math.atan2(b[0]-a[0],b[1]-a[1])};}
function routeMetrics(points){
 if(!Array.isArray(points)||!points.length)throw new TypeError('A convoy route needs at least one point');
 const segments=[];let length=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],size=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(!size)continue;
  segments.push({a,b,start:length,length:size,heading:Math.atan2(b[0]-a[0],b[1]-a[1])});length+=size;
 }
 return {points,segments,length};
}
function sampleDistance(route,distance){
 if(!route.segments.length)return {x:route.points[0][0],z:route.points[0][1],heading:0};
 // Keep the queue behind a route endpoint instead of clamping all cars onto it.
 const segment=distance<=0?route.segments[0]:distance>=route.length?route.segments[route.segments.length-1]:route.segments.find(part=>part.start+part.length>=distance);
 const t=(distance-segment.start)/segment.length;
 return {x:segment.a[0]+(segment.b[0]-segment.a[0])*t,z:segment.a[1]+(segment.b[1]-segment.a[1])*t,heading:segment.heading};
}
function angleDelta(from,to){return Math.atan2(Math.sin(to-from),Math.cos(to-from));}
function directedAngle(from,to,direction){let angle=angleDelta(from,to);if(direction>0&&angle<0)angle+=Math.PI*2;else if(direction<0&&angle>0)angle-=Math.PI*2;return angle;}
function rotateOffset(x,z,angle){const c=Math.cos(angle),s=Math.sin(angle);return {x:x*c+z*s,z:-x*s+z*c};}
function convoyPose(ms,index=0,routes,{gap=16,turnDirection={pickup:1,home:1}}={}){
 const frame=tripFrame(ms),t=((ms%cycle)+cycle)%cycle,slot=Math.max(0,Math.floor(index));
 const spacing=Number.isFinite(gap)&&gap>0?gap:16;
 const passengers={groom:slot===0,bride:slot===0&&(frame.phase==='back'||frame.phase==='home'||(frame.phase==='pickup'&&t>=travel+pause/2))};
 if(frame.phase==='out'||frame.phase==='back'){
  const route=routeMetrics(routes[frame.phase]);
  return {...sampleDistance(route,frame.progress*route.length-slot*spacing),phase:frame.phase,passengers};
 }
 const previous=routeMetrics(routes[frame.phase==='pickup'?'out':'back']);
 const next=routeMetrics(routes[frame.phase==='pickup'?'back':'out']);
 const from=sampleDistance(previous,previous.length-slot*spacing),to=sampleDistance(next,-slot*spacing);
 const pivotFrom=sampleDistance(previous,previous.length),pivotTo=sampleDistance(next,0);
 const progress=(t-(frame.phase==='pickup'?travel:travel*2+pause))/pause;
 const eased=progress*progress*(3-2*progress),direction=turnDirection[frame.phase]??1;
 const turn=directedAngle(pivotFrom.heading,pivotTo.heading,direction);
 // Rotate the distinct queue slots around the waiting lead car. A small endpoint
 // correction preserves exact travel positions when the saved road bends nearby.
 const offset=rotateOffset(from.x-pivotFrom.x,from.z-pivotFrom.z,turn*eased);
 const endOffset=rotateOffset(from.x-pivotFrom.x,from.z-pivotFrom.z,turn);
 const x=pivotFrom.x+(pivotTo.x-pivotFrom.x)*eased+offset.x+(to.x-pivotTo.x-endOffset.x)*eased;
 const z=pivotFrom.z+(pivotTo.z-pivotFrom.z)*eased+offset.z+(to.z-pivotTo.z-endOffset.z)*eased;
 return {x,z,heading:from.heading+directedAngle(from.heading,to.heading,direction)*eased,phase:frame.phase,passengers};
}
const api={tripFrame,convoyFrame,sampleRoute,convoyPose};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WeddingJourney=api;
})(typeof window!=='undefined'?window:globalThis);
