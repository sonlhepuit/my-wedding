const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
for(const path of ['dist/index.html','dist/opened.html'])test(path+' has no history override or startup route switching',()=>{
 const html=fs.readFileSync(path,'utf8');
 const scripts=[...html.matchAll(/<script[^>]*>(.*?)<\/script>/gs)].map(m=>m[1]);
 assert.equal(scripts.some(s=>s.includes('history')&&(s.includes('replaceState')||s.includes('pushState'))),false);
});
