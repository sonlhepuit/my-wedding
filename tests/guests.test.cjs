const test=require('node:test'),assert=require('node:assert/strict');
const {guestName,inviteURL,guestList,csvCell}=require('../dist/invitation-guests.js');
test('recipient is optional, normalized and bounded',()=>{
 assert.equal(guestName(''), 'Quý khách');assert.equal(guestName('  Bác Minh \n cùng gia đình  '),'Bác Minh cùng gia đình');assert.throws(()=>guestName('a'.repeat(121)));
});
test('links round-trip Vietnamese and remove direct-open flag',()=>{
 const u=new URL(inviteURL('https://sonlhepuit.github.io/my-wedding/?open=1#x','Anh Minh & Chị Hà'));
 assert.equal(u.pathname,'/my-wedding/');assert.equal(u.searchParams.get('to'),'Anh Minh & Chị Hà');assert.equal(u.searchParams.has('open'),false);assert.equal(u.hash,'');
 assert.throws(()=>inviteURL('javascript:alert(1)','Bác Minh'));
});
test('bulk names ignore blank lines and duplicate names without losing order',()=>{
 assert.deepEqual(guestList(' Bác Minh\n\nAnh Nam & Chị Hà\nBác Minh '),['Bác Minh','Anh Nam & Chị Hà']);
});
test('CSV cells escape quotation and neutralize spreadsheet formulas',()=>{
 assert.equal(csvCell('Anh "Minh"'),'"Anh ""Minh"""');assert.equal(csvCell('=1+1'),'"\'=1+1"');
});
