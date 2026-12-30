const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const show=path.join(__dirname,'../dist/show'),read=name=>fs.readFileSync(path.join(show,name),'utf8'),page=read('index.html'),script=read('show.js');

/** Facts from an MP4's own header: frame size, length, how long picture and sound each last, whether it has sound, and whether it can start before it is fully loaded. */
function mp4(file){
 const b=fs.readFileSync(path.join(show,file)),found={tracks:[],lengths:[],order:[]};
 const walk=(from,to,top)=>{for(let p=from;p+8<=to;){let size=b.readUInt32BE(p);const kind=b.toString('latin1',p+4,p+8);if(size===1)size=Number(b.readBigUInt64BE(p+8));if(size<8)break;if(top)found.order.push(kind);
  if(['moov','trak','mdia'].includes(kind))walk(p+8,p+size);
  if(kind==='mvhd'||kind==='mdhd'){const seconds=b[p+8]?Number(b.readBigUInt64BE(p+32))/b.readUInt32BE(p+28):b.readUInt32BE(p+24)/b.readUInt32BE(p+20);if(kind==='mvhd')found.seconds=seconds;else found.lengths.push(seconds);}
  if(kind==='tkhd'){const w=b.readUInt32BE(p+size-8)/65536,h=b.readUInt32BE(p+size-4)/65536;if(w)found.size=[w,h];}
  if(kind==='hdlr')found.tracks.push(b.toString('latin1',p+16,p+20));p+=size;}};
 walk(0,b.length,true);return{...found,bytes:b.length};
}
const files=Object.fromEntries([...page.matchAll(/data-([\w-]+)="\/show\/([\w-]+\.(?:mp4|jpg))\?v=\d+"/g)].map(m=>[m[1],m[2]]));

test('both framings of the film are in the repository, with sound, and light enough for a phone',()=>{
 assert.deepEqual(Object.keys(files).sort(),['tall','tall-poster','wide','wide-poster']);
 const wide=mp4(files.wide),tall=mp4(files.tall);
 assert.deepEqual(wide.size,[1920,1080]);assert.ok(tall.size[1]>=tall.size[0]*1.9&&tall.size[0]>=720,String(tall.size));
 for(const [name,f] of [['wide',wide],['tall',tall]]){assert.ok(f.tracks.includes('vide')&&f.tracks.includes('soun'),name);assert.ok(f.order.indexOf('moov')<f.order.indexOf('mdat'),name+' cannot start while loading');assert.ok(f.lengths.every(s=>Math.abs(s-f.seconds)<.2),`${name}: picture and sound end apart ${f.lengths}`);}
 assert.ok(Math.abs(wide.seconds-tall.seconds)<.2);assert.ok(wide.bytes<40e6,`wide ${wide.bytes}`);assert.ok(tall.bytes<25e6,`tall ${tall.bytes}`);
 for(const poster of [files['wide-poster'],files['tall-poster'],'preview.jpg'])assert.ok(fs.statSync(path.join(show,poster)).size<6e5,poster);
});

test('every picture the buttons jump to lies inside the film, in order',()=>{
 const list=[...script.match(/const SCENES=\[(.*?)\]\.map/)[1].matchAll(/\['([^']+)',([\d.]+)\]/g)].map(m=>Number(m[2])*60/136*4),{seconds}=mp4(files.wide);
 assert.ok(list.length>=5);assert.equal(list[0],0);list.forEach((t,i)=>{assert.ok(t<seconds-1);if(i)assert.ok(t>list[i-1]);});
});

test('the show keeps the invitation rules: no inline script, formal wording, a way back',()=>{
 assert.doesNotMatch(page,/<script(?![^>]*\bsrc=)/);assert.match(page,/script-src 'self'/);assert.match(page,/Về thiệp mời/);
 assert.doesNotMatch(page+script+read('link.js'),/chúng mình/i);
 const invitation=fs.readFileSync(path.join(show,'../index.html'),'utf8');assert.match(invitation,/\/show\/link\.js/);assert.match(invitation,/\/show\/link\.css/);
});

test('every element the script asks for is on the page, and nothing from the earlier version is left behind',()=>{
 for(const [,id] of script.matchAll(/\$\('([\w-]+)'\)/g))assert.match(page,new RegExp(`id="${id}"`),id);
 assert.deepEqual(fs.readdirSync(show).sort(),['index.html','link.css','link.js','preview.jpg','show.css','show.js',...Object.values(files)].sort());
});

test('packaging moves the show under the base path and fills absolute preview links once',()=>{
 const result=spawnSync('python3',['-c',`
import importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('pages','scripts/build-pages.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
page=mod.rewrite(Path('dist/show/index.html').read_text(),'/my-wedding','https://example.com/my-wedding')
assert 'src="/my-wedding/show/show.js' in page and 'data-wide="/my-wedding/show/' in page and 'data-tall-poster="/my-wedding/show/' in page
assert 'https://example.com/my-wedding/show/preview.jpg' in page and '/my-wedding/my-wedding' not in page and '__SITE_URL__' not in page
assert "'/my-wedding/show/'" in mod.rewrite(Path('dist/show/link.js').read_text(),'/my-wedding','')
`],{cwd:path.join(__dirname,'..'),encoding:'utf8'});assert.equal(result.status,0,result.stderr);
});
