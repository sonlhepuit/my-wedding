const test=require('node:test'),assert=require('node:assert/strict');
const {normalizeDocument,mergeGuests,selectGuests,serializeState}=require('../dist/guest-manager.js');
const base='https://sonlhepuit.github.io/my-wedding/';
test('JSON backup preserves stable guest ids, names and sent state on round trip',()=>{
 const original={version:1,invitationUrl:base,guests:[{id:'a-1',name:'Bác Minh',sent:true}]};
 assert.deepEqual(normalizeDocument(JSON.parse(serializeState(original)),base),original);
});
test('accepts name-only JSON and merges additions without resetting sent status',()=>{
 const old=normalizeDocument({version:1,invitationUrl:base,guests:[{id:'a',name:'Bác Minh',sent:true}]},base);
 const imported=normalizeDocument([' Bác Minh ','Anh Nam & Chị Hà'],base);
 const merged=mergeGuests(old.guests,imported.guests);
 assert.equal(merged.length,2);assert.equal(merged[0].id,'a');assert.equal(merged[0].sent,true);
});
test('rejects invalid JSON structure, over-limit names and unsafe base URLs',()=>{
 for(const input of [{version:2,guests:[]},{version:1,guests:[null]},{version:1,guests:['x'.repeat(121)]},{version:1,invitationUrl:'javascript:alert(1)',guests:[]}])assert.throws(()=>normalizeDocument(input,base));
});
test('search ignores Vietnamese accents, pagination limits render size and clamps after deletion',()=>{
 const guests=normalizeDocument(Array.from({length:101},(_,i)=>'Khách '+i),base).guests;
 assert.equal(selectGuests(guests,'','all',1,25).rows.length,25);
 assert.equal(selectGuests(guests,'','all',99,25).page,5);
 assert.equal(selectGuests(guests,'','all',99,25).rows.length,1);
 const custom=[{id:'d',name:'Đỗ Lan Anh',sent:true},{id:'m',name:'Bác Minh',sent:false}];
 assert.equal(selectGuests(custom,'do lan','sent',1,25).total,1);
 assert.equal(selectGuests(custom,'','unsent',1,25).rows[0].id,'m');
});
test('duplicate IDs are rejected instead of silently breaking existing links',()=>{
 assert.throws(()=>normalizeDocument({version:1,guests:[{id:'x',name:'A'},{id:'x',name:'B'}]},base),/ID bị trùng/);
});
test('renaming the same ID during JSON import preserves the link identity',()=>{
 const merged=mergeGuests([{id:'fixed',name:'Tên cũ',sent:true}],[{id:'fixed',name:'Tên mới',sent:false}]);
 assert.deepEqual(merged,[{id:'fixed',name:'Tên mới',sent:true}]);
});
test('UUID links contain no recipient name and resolve names from the deployed JSON',()=>{
 const {guestURL,recipientById}=require('../dist/invitation-guests.js');
 const id='63e8b9f1-ff6c-4a01-9d93-94da537a7b02';
 const url=new URL(guestURL(base+'?to=old&open=1&v=4&guest=old',id));
 assert.equal(url.pathname,'/my-wedding/invite/'+id+'/');assert.equal(url.searchParams.has('guest'),false);assert.equal(url.search,'');assert.equal(url.searchParams.has('to'),false);assert.equal(url.searchParams.has('open'),false);
 assert.equal(recipientById({version:1,guests:[{id,name:'Bác Minh'}]},id),'Bác Minh');
 assert.equal(recipientById({version:1,guests:[]},id),null);
 assert.throws(()=>guestURL(base,'bad&to=other'));
});

test('JSON round trip retains guest group, side and original full name',()=>{
 const raw={version:1,invitationUrl:base,guests:[{id:'fixed',name:'Anh Minh cùng gia đình',fullName:'Nguyễn Văn Minh',group:'Đồng nghiệp',side:'Nhà trai',sourceIndex:3,sent:false}]};
 assert.deepEqual(normalizeDocument(JSON.parse(serializeState(raw)),base),raw);
});

test('importing finalized wording clears an old salutation review flag',()=>{
 const merged=mergeGuests([{id:'x',name:'Tên gốc',needsReview:true,sent:true}],[{id:'x',name:'Em Minh và người thương',sent:false}]);
 assert.equal(merged[0].needsReview,undefined);assert.equal(merged[0].sent,true);
});
