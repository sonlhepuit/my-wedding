const test=require('node:test'),assert=require('node:assert/strict');
const {sampleRoute}=require('../dist/wedding-journey.js');
test('sampling uses route distance and returns a forward facing heading',()=>{
 const p=sampleRoute([[0,0],[0,10],[90,10]],.5);assert.ok(Math.abs(p.x-40)<1e-6);assert.equal(p.z,10);assert.ok(Math.abs(p.heading-Math.PI/2)<1e-6);
 assert.equal(sampleRoute([[0,0],[0,0],[0,10]],0).z,0);
 assert.equal(sampleRoute([[0,0],[0,10]],1).z,10);
});
