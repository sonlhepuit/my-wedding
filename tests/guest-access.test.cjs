const test=require('node:test'),assert=require('node:assert/strict');
const {createSession}=require('../dist/guest-access.js');
const storage=()=>{const data=new Map();return {getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k),data};};
test('temporary admin login rejects wrong credentials and accepts the configured pair',()=>{
 const s=createSession(storage());assert.equal(s.isAuthenticated(),false);
 assert.equal(s.login('admin','wrong'),false);assert.equal(s.login('other','lananh'),false);
 assert.equal(s.isAuthenticated(),false);assert.equal(s.login('admin','lananh'),true);assert.equal(s.isAuthenticated(),true);
});
test('tab session survives reload, logout clears it, password is never stored',()=>{
 const store=storage(),first=createSession(store);first.login('admin','lananh');
 assert.equal(createSession(store).isAuthenticated(),true);
 assert.equal([...store.data.values()].some(v=>v.includes('lananh')),false);
 first.logout();assert.equal(first.isAuthenticated(),false);assert.equal(createSession(store).isAuthenticated(),false);
});
test('blocked browser storage allows login only for the current page',()=>{
 const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');},removeItem(){throw Error('blocked');}};
 const s=createSession(blocked);assert.equal(s.login('admin','lananh'),true);assert.equal(s.isAuthenticated(),true);
 assert.equal(createSession(blocked).isAuthenticated(),false);s.logout();assert.equal(s.isAuthenticated(),false);
});
