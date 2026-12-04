const test=require('node:test');const assert=require('node:assert/strict');
const {homes,directionsURL}=require('../dist/wedding-map.js');
test('directions target the selected home with current location as default',()=>{
 assert.deepEqual(homes.groom.coords,[20.191528,106.280546]);
 assert.deepEqual(homes.bride.coords,[20.170797,106.266756]);
 for(const key of ['groom','bride']){const u=new URL(directionsURL(key));assert.equal(u.searchParams.get('destination'),homes[key].coords.join(','));assert.equal(u.searchParams.has('origin'),false);assert.equal(u.searchParams.get('api'),'1');}
});
test('invalid home selection fails instead of routing to wrong house',()=>{assert.throws(()=>directionsURL('unknown'));});
const {tripFrame,pointOnRoute}=require('../dist/wedding-map.js');
test('wedding car travels outward, pauses, returns and loops',()=>{
 assert.equal(tripFrame(41500).phase,'out');assert.equal(tripFrame(41500).progress,.5);
 assert.equal(tripFrame(85000).phase,'pickup');assert.equal(tripFrame(129500).phase,'back');
 assert.equal(tripFrame(173000).phase,'home');assert.equal(tripFrame(176000).phase,'out');
});
test('car interpolation follows route distance rather than vertex count',()=>{
 const p=pointOnRoute([[20,106],[20,106.001],[20,106.010]],.5);
 assert.ok(Math.abs(p[1]-106.005)<.00001);
 assert.deepEqual(pointOnRoute([[20,106],[21,107]],0),[20,106]);
 assert.deepEqual(pointOnRoute([[20,106],[21,107]],1),[21,107]);
});
test('stored road routes connect both homes without distant snaps',()=>{
 const data=require('../dist/wedding-route.json');
 for(const [key,from,to] of [['out','groom','bride'],['back','bride','groom']]){
  const r=data[key];assert.ok(r.points.length>10);assert.ok(r.distance>2500&&r.distance<5000);
  for(const [p,h] of [[r.points[0],homes[from]],[r.points.at(-1),homes[to]]])assert.ok(Math.hypot(p[0]-h.coords[0],p[1]-h.coords[1])<.0002);
 }
});
