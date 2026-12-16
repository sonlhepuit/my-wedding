const test=require('node:test'),assert=require('node:assert/strict'),{spawnSync}=require('node:child_process');
test('build generates unique server-rendered guest previews and rejects path traversal',()=>{
 const result=spawnSync('python3',['-c',`
import importlib.util,tempfile,json
from pathlib import Path
spec=importlib.util.spec_from_file_location('pages','scripts/build-pages.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
assert mod.public_asset_path('_next/static/chunks/app/vi/mau-thiep/%5BtemplateId%5D/demo/page.js') == '_next/static/chunks/app/invitation/page.js'
assert mod.public_asset_path('_next/static/chunks/app/vi/mau-thiep/[templateId]/demo/page.js') == '_next/static/chunks/app/invitation/page.js'
with tempfile.TemporaryDirectory() as folder:
 p=Path(folder);(p/'index.html').write_text('<html><head><title>Old</title><meta property="og:title" content="Old"/><meta property="og:description" content="Old description"/><meta name="twitter:title" content="Old"/><meta property="og:url" content="old"/><link rel="canonical" href="old"/></head><body></body></html>')
 (p/'guests.json').write_text(json.dumps({'version':1,'guests':[{'id':'uuid-a','name':'Anh A & Chị B'},{'id':'uuid-b','name':'Bác Minh'}]}))
 assert mod.guest_pages(p,'https://example.com/my-wedding','/my-wedding')==2
 a=(p/'invite/uuid-a/index.html').read_text();b=(p/'invite/uuid-b/index.html').read_text()
 assert 'Anh A &amp; Chị B' in a and 'Bác Minh' not in a
 assert 'Trân trọng kính mời:&#10;Anh A &amp; Chị B' in a
 assert 'content="Tới dự tiệc mừng lễ thành hôn của Hồng Sơn &amp; Lan Anh · 22–23.01.2027"' in a
 assert '/og-invitation-v5.jpg' in a
 assert 'Bác Minh' in b and 'https://example.com/my-wedding/invite/uuid-b/' in b
 (p/'guests.json').write_text(json.dumps({'version':1,'guests':[{'id':'../escape','name':'A'}]}))
 try:mod.guest_pages(p,'https://example.com','')
 except ValueError:pass
 else:raise AssertionError('unsafe id accepted')
`],{encoding:'utf8'});assert.equal(result.status,0,result.stderr);
});
