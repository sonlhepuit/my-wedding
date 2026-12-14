const test=require('node:test'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
test('social metadata is unique, early and canonical with a fresh stable image URL',()=>{
 const result=spawnSync('python3',['-c',`
import importlib.util,re
spec=importlib.util.spec_from_file_location('pages','scripts/build-pages.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
s='<html><head><script src="app.js"></script><meta property="og:title" content="Anh A &amp; Chị B"/><meta property="og:url" content="https://example.com/?v=4"/><meta property="og:image" content="https://example.com/og-cover.jpg?v=3"/><link rel="canonical" href="https://example.com/"/></head><body><meta property="og:title" content="Wrong"/></body></html>'
p=m.social_metadata(s,'https://example.com/','https://example.com/og-invitation-v5.jpg')
assert p.count('property="og:title"')==1
assert p.index('property="og:title"')<p.index('<script')
assert 'content="Anh A &amp; Chị B"' in p
assert 'property="og:url" content="https://example.com/"' in p
assert 'property="og:image" content="https://example.com/og-invitation-v5.jpg"' in p
assert 'property="og:image:width" content="1200"' in p
assert 'property="og:image:height" content="630"' in p
assert p.count('rel="canonical"')==1
assert 'og:' not in p.split('</head>')[1]
assert '?v=' not in p
`],{encoding:'utf8'});assert.equal(result.status,0,result.stderr);
});
