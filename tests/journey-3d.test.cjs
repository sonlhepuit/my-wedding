const test=require('node:test');const assert=require('node:assert/strict');
const {tripFrame,convoyFrame,sampleRoute,convoyPose}=require('../dist/wedding-journey.js');
test('wedding journey has groom outbound and bride joining during pickup',()=>{
 assert.deepEqual(convoyFrame(41000,0).passengers,{groom:true,bride:false});
 assert.equal(tripFrame(85000).phase,'pickup');
 assert.equal(convoyFrame(89000,0).passengers.bride,true);
 assert.equal(convoyFrame(120000,0).passengers.bride,true);
 assert.equal(tripFrame(186000).phase,'out');
});
test('four guest cars follow without overtaking and finish the same leg',()=>{
 const frames=Array.from({length:5},(_,i)=>convoyFrame(42000,i));
 for(let i=1;i<frames.length;i++){assert.equal(frames[i].phase,'out');assert.ok(frames[i].progress<frames[i-1].progress);}
 assert.equal(convoyFrame(89000,4).phase,'out');
 assert.equal(convoyFrame(92500,4).phase,'pickup');
 assert.equal(convoyFrame(102000,4).phase,'back');
 assert.equal(convoyFrame(185000,4).phase,'home');
});
test('sampling uses route distance and returns a forward facing heading',()=>{
 const p=sampleRoute([[0,0],[0,10],[90,10]],.5);assert.ok(Math.abs(p.x-40)<1e-6);assert.equal(p.z,10);assert.ok(Math.abs(p.heading-Math.PI/2)<1e-6);
 assert.equal(sampleRoute([[0,0],[0,0],[0,10]],0).z,0);
 assert.equal(sampleRoute([[0,0],[0,10]],1).z,10);
});
const straightRoutes={out:[[0,0],[0,120]],back:[[0,120],[0,0]]};
const separation=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angleDifference=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
test('distance-spaced convoy extrapolates start queues instead of stacking cars at either endpoint',()=>{
 for(const ms of [0,1000,41000,82999,93000,120000,175999,186000]){
  const cars=Array.from({length:5},(_,index)=>convoyPose(ms,index,straightRoutes));
  for(let i=1;i<cars.length;i++)assert.ok(Math.abs(separation(cars[i-1],cars[i])-16)<1e-6);
 }
 assert.equal(convoyPose(0,4,straightRoutes).z,-64);
 assert.equal(convoyPose(93000,4,straightRoutes).z,184);
 assert.equal(convoyPose(0,4,straightRoutes,{gap:11}).z,-44);
 assert.deepEqual(convoyPose(41000,0,straightRoutes).passengers,{groom:true,bride:false});
 assert.deepEqual(convoyPose(89000,0,straightRoutes).passengers,{groom:true,bride:true});
 assert.deepEqual(convoyPose(120000,2,straightRoutes).passengers,{groom:false,bride:false});
});
test('five parked cars turn through separate arcs with continuous poses at pickup, home and cycle boundaries',()=>{
 for(const start of [83000,176000]){
  for(let time=start;time<=start+10000;time+=125){
   const cars=Array.from({length:5},(_,index)=>convoyPose(time,index,straightRoutes));
   for(let i=0;i<cars.length;i++){
    assert.ok(Number.isFinite(cars[i].heading));
    for(let j=i+1;j<cars.length;j++)assert.ok(separation(cars[i],cars[j])>=15.99);
   }
  }
  assert.ok(Math.abs(convoyPose(start+5000,4,straightRoutes).x)>60,'turn must move the queue through a lateral arc');
 }
 for(const boundary of [83000,93000,176000,186000])for(let i=0;i<5;i++){
  const before=convoyPose(boundary-0.01,i,straightRoutes),at=convoyPose(boundary,i,straightRoutes),after=convoyPose(boundary+0.01,i,straightRoutes);
  assert.ok(separation(before,at)<0.001 && separation(at,after)<0.001,'parking boundary must not teleport');
  assert.ok(angleDifference(before.heading,at.heading)<0.001 && angleDifference(at.heading,after.heading)<0.001,'parking boundary must preserve heading');
 }
});
test('real route at illustrated vehicle spacing stays separated and keeps finite headings through repeated points',()=>{
 const scene=require('../dist/wedding-scene.json');
 const routes=Object.fromEntries(Object.entries(scene.routes).map(([key,points])=>[key,points.map(([x,z])=>[x*scene.sceneScale,z*scene.sceneScale])]));
 for(let ms=0;ms<=186000;ms+=100){
  // Rendered cars are exaggerated to roughly ten scene units long. Leave room
  // for their envelopes through the saved route's tight corners and turn arcs.
  const cars=Array.from({length:5},(_,index)=>convoyPose(ms,index,routes,{gap:16}));
  for(let i=0;i<cars.length;i++){
   assert.ok([cars[i].x,cars[i].z,cars[i].heading].every(Number.isFinite));
   for(let j=i+1;j<cars.length;j++)assert.ok(separation(cars[i],cars[j])>=10.5,`cars ${i}/${j} overlap at ${ms}`);
  }
 }
 for(const boundary of [0,83000,93000,176000,186000,269000,279000,362000,372000])for(let index=0;index<5;index++){
  const before=convoyPose(boundary-0.01,index,routes),at=convoyPose(boundary,index,routes),after=convoyPose(boundary+0.01,index,routes);
  assert.ok(separation(before,at)<0.001 && separation(at,after)<0.001,`real route jumps at ${boundary}`);
  assert.ok(angleDifference(before.heading,at.heading)<0.001 && angleDifference(at.heading,after.heading)<0.001,`real route heading jumps at ${boundary}`);
  const repeated=convoyPose(boundary+186000,index,routes);
  assert.ok(separation(repeated,at)<1e-8);
  assert.ok(angleDifference(repeated.heading,at.heading)<1e-8);
 }
 const repeated={out:[[0,0],[0,0],[0,100],[0,100]],back:[[0,100],[0,100],[0,0]]};
 for(const ms of [0,83000,88000,93000,176000,181000,186000])assert.ok(Number.isFinite(convoyPose(ms,4,repeated).heading));
});
test('turn directions keep the real five-car queue outside both wedding marquees',()=>{
 const scene=require('../dist/wedding-scene.json');
 const routes=Object.fromEntries(Object.entries(scene.routes).map(([key,points])=>[key,points.map(([x,z])=>[x*scene.sceneScale,z*scene.sceneScale])]));
 for(const [start,side]of[[83000,'bride'],[176000,'groom']]){
  const [x,z]=scene.homes[side].position.map(value=>value*scene.sceneScale);
  for(let time=start;time<=start+10000;time+=100)for(let index=0;index<5;index++){
   const pose=convoyPose(time,index,routes,{gap:16,turnDirection:{pickup:1,home:1}});
   assert.ok(Math.hypot(pose.x-x,pose.z-z)>=25,`car ${index} enters ${side} marquee at ${time}`);
  }
 }
 const defaultPose=convoyPose(181000,4,routes),alternate=convoyPose(181000,4,routes,{turnDirection:{home:-1}});
 assert.ok(separation(defaultPose,alternate)>60,'explicit turn direction chooses the other arc');
});
