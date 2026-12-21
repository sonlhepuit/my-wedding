const test=require('node:test'),assert=require('node:assert/strict');
const {weddingDay}=require('../dist/wedding-calendar.js');
test('22 January shows engagement at the bride home without the groom ceremony',()=>{const day=weddingDay(22);assert.equal(day.date,'22/01/2027');assert.equal(day.place,'Tư gia nhà gái');assert.deepEqual(day.events,[{time:'13:30',label:'Lễ ăn hỏi'}]);});
test('23 January shows reception and groom ceremony at their confirmed times',()=>{const day=weddingDay(23);assert.equal(day.place,'Tư gia nhà trai');assert.deepEqual(day.events.map(e=>e.time),['10:00','10:30','14:15']);assert.equal(day.date,'23/01/2027');assert.equal(weddingDay(21),null);});
