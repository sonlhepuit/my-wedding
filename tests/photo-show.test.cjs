const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const Film=require('../dist/show/film.js'),show=path.join(__dirname,'../dist/show'),read=name=>fs.readFileSync(path.join(show,name),'utf8');
const screens=[16/9,4/3,3,844/390,390/844,3/4];

test('the photo show is a two-minute loop cut on whole bars of the song',()=>{
 assert.ok(Math.abs(Film.LENGTH-120)<.05);let at=0;
 for(const scene of Film.SCENES){assert.ok(Number.isInteger(scene.bars));assert.ok(Math.abs(scene.start-at)<1e-6);assert.ok(Math.abs(scene.length-scene.bars*Film.BAR)<1e-6);at+=scene.length;}
 assert.ok(Math.abs(at-Film.LENGTH)<1e-6);
 for(const [i,scene] of Film.SCENES.entries())assert.equal(Film.sceneAt(scene.start+.01)%Film.SCENES.length,i);
});

test('every moment gives a usable picture on every kind of screen, also across the loop',()=>{
 const check=(cam,where)=>{for(const key of ['x','y','w','h'])assert.ok(Number.isFinite(cam[key]),`${key} ${where}`);assert.ok(cam.w>0&&cam.h>0,where);};
 for(const aspect of screens)for(let t=0;t<Film.LENGTH*2+1;t+=.25){
  const frame=Film.frameAt(t,aspect,{}),where=`at ${t} on ${aspect}`;assert.ok(frame.scene,where);
  for(const key of ['mix','curtain','sweep','flood','travel'])assert.ok(frame[key]>=0&&frame[key]<=1,`${key} ${frame[key]} ${where}`);
  for(const plate of [frame.a,frame.b]){
   assert.ok(plate.lens.length===3&&plate.lens.every(Number.isFinite),where);
   if(plate.kind==='plate'){check(plate.cam,where);continue;}
   assert.equal(plate.panels.length,3);assert.equal(plate.panels.filter(p=>p.main).length,1);
   for(const {cam,rect,open} of plate.panels){check(cam,where);assert.ok(open>=0&&open<=1,where);
    assert.ok(rect[0]>=-1e-6&&rect[1]>=-1e-6&&rect[0]+rect[2]<=1+1e-6&&rect[1]+rect[3]<=1+1e-6,`print off the screen ${where}`);
    // nobody may look stretched: the camera has the print's own proportions (photos are 2:3)
    assert.ok(Math.abs(cam.w/(cam.h*1.5)/(rect[2]*aspect/rect[3])-1)<1e-3,`stretched ${where}`);}
  }
 }
});

test('prints lie side by side, and a page or the kiss runs into the next scene without a jump',()=>{
 for(const aspect of screens){
  const spots=Film.prints(aspect);
  for(const [i,a] of spots.entries())for(const b of spots.slice(i+1))assert.ok(a[0]+a[2]<=b[0]+1e-9||b[0]+b[2]<=a[0]+1e-9||a[1]+a[3]<=b[1]+1e-9||b[1]+b[3]<=a[1]+1e-9,`prints overlap on ${aspect}`);
  Film.SCENES.forEach((scene,i)=>{
   if(!scene.panels&&scene.enter!=='on')return;
   const cut=scene.panels?Film.SCENES[i+1]:scene,before=Film.frameAt(cut.start-1e-4,aspect).b,after=Film.frameAt(cut.start+1e-4,aspect);
   const from=before.kind==='page'?before.panels.find(p=>p.main):before;
   assert.equal(after.mix,1);assert.equal(from.photo,after.b.photo);assert.equal(from.close,after.b.close);
   for(const key of ['x','y','w','h'])assert.ok(Math.abs(from.cam[key]-after.b.cam[key])<1e-3,`${cut.id} jumps in ${key} on ${aspect}`);
  });
 }
});

test('all pictures the show asks for are in the repository',()=>{
 assert.ok(read('stage.js').includes("'light.webp'"));
 const names=new Set([...read('stage.js').matchAll(/['"`](\w[\w-]*\.webp)['"`]/g)].map(m=>m[1])),files=new Set(fs.readdirSync(path.join(show,'photos')));
 for(const name of names)assert.ok(files.has(name),name);
 for(const id of ['0834','1006','1019','1088','1134','1527'])for(const end of ['','-map'])assert.ok(files.has(id+end+'.webp'),id+end);
 const size=[...files].reduce((sum,f)=>sum+fs.statSync(path.join(show,'photos',f)).size,0);assert.ok(size<3e6,`photos weigh ${size}`);
 assert.ok(fs.existsSync(path.join(show,'preview.jpg')));
});

test('the show keeps the invitation rules: no inline script, formal wording, a way back',()=>{
 const page=read('index.html');assert.doesNotMatch(page,/<script(?![^>]*\bsrc=)/);assert.match(page,/script-src 'self'/);assert.match(page,/Về thiệp mời/);
 assert.doesNotMatch(page+read('film.js')+read('show.js')+read('link.js'),/chúng mình/i);
 const invitation=fs.readFileSync(path.join(show,'../index.html'),'utf8');assert.match(invitation,/\/show\/link\.js/);assert.match(invitation,/\/show\/link\.css/);
});

test('the painter fills every input its WebGL programs ask for',()=>{
 const box={window:{WeddingShowFilm:Film}};box.window.window=box.window;require('node:vm').runInNewContext(read('shaders.js'),box);
 const S=box.window.WeddingShowShaders,stage=read('stage.js'),page=read('index.html');
 for(const name of ['PLATE','PAPER','LENS']){
  const inputs=[...S[name].matchAll(/uniform\s+(sampler2D|float|vec\d)\s+([^;]+);/g)].flatMap(([,type,list])=>list.split(',').map(x=>[type,x.trim().replace(/\[.*$/,'')]));
  assert.ok(inputs.length>1);
  const bound=stage.match(new RegExp(`S\\.${name},\\[([^\\]]*)\\]`))[1];
  for(const [type,input] of inputs)if(type==='sampler2D')assert.ok(bound.includes(`'${input}'`),`${name} picture ${input}`);else assert.match(stage,new RegExp(`at(\\.|\\[')${input}\\b`),`${name} value ${input}`);
 }
 const order=['film.js','shaders.js','stage.js','show.js'].map(f=>page.indexOf('/show/'+f));assert.ok(order.every((x,i)=>x>0&&(!i||x>order[i-1])));
});

test('packaging moves the show under the base path and fills absolute preview links once',()=>{
 const result=spawnSync('python3',['-c',`
import importlib.util
from pathlib import Path
spec=importlib.util.spec_from_file_location('pages','scripts/build-pages.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
page=mod.rewrite(Path('dist/show/index.html').read_text(),'/my-wedding','https://example.com/my-wedding')
assert 'src="/my-wedding/show/show.js' in page and 'data-song="/my-wedding/music/' in page
assert 'https://example.com/my-wedding/show/preview.jpg' in page and '/my-wedding/my-wedding' not in page and '__SITE_URL__' not in page
assert "'/my-wedding/show/photos/'" in mod.rewrite(Path('dist/show/stage.js').read_text(),'/my-wedding','')
assert "'/my-wedding/show/'" in mod.rewrite(Path('dist/show/link.js').read_text(),'/my-wedding','')
`],{cwd:path.join(__dirname,'..'),encoding:'utf8'});assert.equal(result.status,0,result.stderr);
});
