const test=require('node:test');const assert=require('node:assert/strict');
const {isWeddingDay}=require('../dist/celebration.js');
test('uses Vietnam midnight and includes both wedding dates',()=>{
 for(const d of ['2027-01-21T17:00:00Z','2027-01-22T16:59:59Z','2027-01-22T17:00:00Z','2027-01-23T16:59:59Z'])assert.equal(isWeddingDay(new Date(d)),true,d);
 for(const d of ['2027-01-21T16:59:59Z','2027-01-23T17:00:00Z','2026-12-04T12:00:00Z'])assert.equal(isWeddingDay(new Date(d)),false,d);
});
test('temporary test days follow Vietnam boundaries without changing real wedding days',()=>{
 const dates=['2027-01-22','2027-01-23','2026-12-04','2026-12-05'];
 assert.equal(isWeddingDay(new Date('2026-12-03T17:00:00Z'),dates),true);
 assert.equal(isWeddingDay(new Date('2026-12-05T16:59:59Z'),dates),true);
 assert.equal(isWeddingDay(new Date('2026-12-05T17:00:00Z'),dates),false);
 assert.equal(isWeddingDay(new Date('2027-01-22T06:00:00Z'),dates),true);
});
test('review range covers every day until the wedding using Vietnam midnight',()=>{
 const {inRange}=require('../dist/celebration.js');
 const range=['2026-12-04','2027-01-21'];
 for(const d of ['2026-12-03T17:00:00Z','2026-12-25T05:00:00Z','2027-01-01T00:00:00Z','2027-01-21T16:59:59Z'])assert.equal(inRange(new Date(d),range),true,d);
 for(const d of ['2026-12-03T16:59:59Z','2027-01-21T17:00:00Z'])assert.equal(inRange(new Date(d),range),false,d);
 assert.equal(inRange(new Date('2026-12-25T05:00:00Z'),null),false);
});
test('show has large layered bursts and bounded mobile load',()=>{
 const {fireworkProfile}=require('../dist/celebration.js');
 const phone=fireworkProfile(390),desktop=fireworkProfile(1440);
 assert.ok(phone.radius>=170);assert.ok(phone.shells>=2);assert.ok(phone.particles>=100);
 assert.ok(phone.limit<=800);assert.ok(desktop.radius>phone.radius);assert.ok(desktop.shells>=3);
});
test('opening fireworks settle gradually without losing burst size or low-power limits',()=>{
 const {fireworkProfile}=require('../dist/celebration.js');
 const opening=fireworkProfile(390,{elapsed:0}),middle=fireworkProfile(390,{elapsed:11000}),quiet=fireworkProfile(390,{elapsed:16000});
 assert.equal(quiet.shells,1);assert.equal(quiet.interval,5000);assert.equal(quiet.radius,opening.radius);
 assert.ok(middle.particles<opening.particles&&middle.particles>quiet.particles);
 assert.ok(middle.interval>opening.interval&&middle.interval<quiet.interval);
 assert.deepEqual(fireworkProfile(390,{elapsed:60000}),quiet);
 assert.ok(fireworkProfile(390,{lowPower:true,elapsed:16000}).limit<=360);
});
