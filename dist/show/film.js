/* The wedding photo show: which photo is on screen when, how the camera moves over it, and the words on the wall.
   Positions are shares of the photo: across 0-1, down 0-1; the last camera number is how much of its height is in view.
   Every cut falls on a bar of the song (136 beats a minute), and two rounds of the film last exactly one song. */
(function(root){
'use strict';
const BAR=60/136*4,SONG_LEAD=.079+2*60/136;   // seconds per bar; first strong beat of the song
// wide: landscape screens and LED walls. tall: phones held upright. head: the point that stays in place when a view has to be cropped.
// focus: the lens starts sharp at the first distance and settles on the second (flowers 1, couple .5, wall 0).
// enter: how the scene arrives: 'mist' (default, the garden holds still), 'light' (the sun floods the room), 'veil' (her veil passes by), 'on' (the camera simply goes on).
// near: how much of the garden brushes past the lens, on which side. panels: a page of prints on the wall; the main one then fills the screen.
const SCENES=[
 {id:'garden',photo:'garden',bars:5,head:[.5,.33],focus:[1,.9],
  wide:[[.5,.5,1],[.5,.52,.93]],tall:[[.5,.5,1],[.5,.5,.95]],
  words:{wide:{v:.35,em:.175,parts:[['Hồng Sơn & Lan Anh','center',.5]]},tall:{v:.33,em:.112,lead:.95,parts:[['Hồng Sơn','center',.5,-1],['&','center',.5,0],['Lan Anh','center',.5,1]]}},
  note:{text:['Lễ thành hôn','22 – 23.01.2027'],wide:[.5,.475,'center'],tall:[.5,.515]}},
 {id:'bride',photo:'0834',bars:5,head:[.5,.31],focus:[1,.5],
  wide:[[.5,.5,1],[.5,.46,.82]],tall:[[.5,.47,1],[.5,.445,.92]],
  words:{wide:{v:.345,em:.30,parts:[['Lan','right',.415],['Anh','left',.60]]},tall:{v:.238,em:.135,parts:[['Lan Anh','center',.5]]}},
  note:{text:['Cô dâu','Đỗ Lan Anh'],wide:[.625,.475,'left'],tall:[.5,.10]}},
 {id:'bride-details',bars:5,enter:'light',head:[.49,.32],
  panels:[{photo:'0834',from:[.497,.412,.128],to:[.497,.404,.112]},{photo:'0834',close:true,main:true,from:[.485,.345,.33],to:[.485,.335,.30]},{photo:'0834',from:[.50,.600,.215],to:[.485,.580,.195]}]},
 {id:'bride-close',photo:'0834',close:true,bars:3,head:[.49,.32],near:[.8,1],
  wide:[[.475,.34,.25],[.485,.326,.225]],tall:[[.485,.345,.32],[.49,.34,.285]]},
 {id:'groom',photo:'1527',bars:5,enter:'light',head:[.51,.15],near:[1,-1],
  wide:[[.51,.33,.66],[.51,.30,.55]],tall:[[.5,.40,1.12],[.5,.375,1.04]],
  words:{wide:{v:.30,em:.175,parts:[['Hồng','right',.345],['Sơn','left',.695]]},tall:{v:.058,em:.115,parts:[['Hồng Sơn','center',.51]]}},
  note:{text:['Chú rể','Lê Hồng Sơn'],wide:[.715,.385,'left'],tall:[.51,-.06]}},
 {id:'groom-details',bars:4,enter:'light',head:[.51,.15],
  panels:[{photo:'1527',from:[.50,.315,.20],to:[.505,.300,.18]},{photo:'1527',close:true,main:true,from:[.51,.185,.30],to:[.51,.178,.275]},{photo:'1527',from:[.565,.595,.20],to:[.575,.585,.18]}]},
 {id:'groom-close',photo:'1527',close:true,bars:3,head:[.51,.15],near:[.8,1],
  wide:[[.52,.18,.24],[.51,.172,.215]],tall:[[.51,.195,.34],[.51,.185,.31]]},
 {id:'together',photo:'1006',bars:5,enter:'veil',head:[.46,.26],focus:[1,.5],
  wide:[[.46,.5,1],[.46,.46,.84]],tall:[[.46,.43,1.02],[.46,.42,.96]],
  words:{wide:{v:.285,em:.215,parts:[['Thành','right',.20],['Hôn','left',.755]]},tall:{v:.160,em:.108,parts:[['Thành Hôn','center',.46]]}},
  note:{text:['16 tháng Chạp năm Bính Ngọ','Thứ Bảy 23.01.2027'],wide:[.775,.385,'left'],tall:[.46,.035]}},
 {id:'arm-in-arm',photo:'1006',bars:4,enter:'light',head:[.46,.26],
  wide:[[.48,.36,.40],[.47,.325,.335]],tall:[[.50,.385,.42],[.465,.385,.80]]},
 // Same camera as the end of the scene before: the garden holds still and he turns to look at her.
 {id:'the-look',photo:'1019',bars:4,head:[.46,.26],
  wide:[[.47,.325,.335],[.46,.34,.37]],tall:[[.465,.385,.80],[.465,.40,.86]]},
 {id:'hand-in-hand',photo:'1088',bars:5,enter:'light',head:[.44,.26],focus:[1,.5],
  wide:[[.45,.465,.93],[.45,.44,.72]],tall:[[.45,.43,1],[.45,.44,.92]]},
 {id:'hands',photo:'1088',close:true,bars:4,enter:'light',head:[.455,.5],
  wide:[[.45,.485,.205],[.455,.50,.165]],tall:[[.45,.49,.36],[.445,.50,.29]]},
 // Her veil crosses the picture and leaves them standing under it.
 {id:'veil',photo:'1134',bars:5,head:[.47,.27],enter:'veil',
  wide:[[.47,.5,1],[.47,.45,.78]],tall:[[.47,.45,1],[.47,.43,.92]],
  words:{wide:{v:.285,em:.235,parts:[['Trăm','right',.275],['Năm','left',.70]]},tall:{v:.165,em:.115,parts:[['Trăm Năm','center',.47]]}}},
 {id:'kiss',photo:'1134',close:true,bars:5,enter:'light',head:[.47,.28],
  wide:[[.465,.315,.265],[.475,.285,.21]],tall:[[.47,.33,.42],[.475,.30,.34]]},
 // A sheer curtain is drawn around the kiss; the same picture is the title page.
 {id:'thanks',photo:'1134',close:true,bars:6,head:[.47,.27],aside:true,enter:'on',
  wide:[[.47,.31,.21],[.47,.375,.62]],tall:[[.47,.33,.34],[.465,.345,.86]]}
];
const FADE_BARS=1,SWEEP_BARS=1.7;   // length of the dissolve into every scene, and of the veil passing by
let at=0;for(const scene of SCENES){scene.start=at*BAR;scene.length=scene.bars*BAR;at+=scene.bars;}
const LENGTH=at*BAR,FADE=FADE_BARS*BAR,CURTAIN=2.5*BAR;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=x=>{x=clamp(x);return x*x*x*(x*(6*x-15)+10);},land=x=>1-Math.pow(1-clamp(x),4),mod=(x,n)=>((x%n)+n)%n,blend=(a,b,k)=>a+(b-a)*k;
const isTall=aspect=>aspect<1;
// The garden picture is 16:9 and holds the upright photo (2:3) in its middle.
const SIDE=(16/9*1.5-1)/2;

/** Camera for one view: middle across, middle down, width and height of what is in view, all in photo shares. */
function camera(path,head,aspect,p,{free=false}={}){
 const [a,b]=path,want=a[2]*Math.pow(b[2]/a[2],p),x=a[0]+(b[0]-a[0])*p,y=a[1]+(b[1]-a[1])*p;
 const most=free?want:(1+2*SIDE)/(aspect*1.5),h=Math.min(want,most),k=h/want,w=h*aspect*1.5;
 let cx=head[0]+(x-head[0])*k,cy=head[1]+(y-head[1])*k;   // cropping keeps the faces where they were on screen
 if(!free)cx=clamp(cx,-SIDE+w/2,1+SIDE-w/2);
 return {x:cx,y:cy,w,h};
}
/** Where the couple stands on screen behind the closed curtain, leaving room for the words (shares of the screen). */
const besideWords=aspect=>isTall(aspect)?{x:.5,y:.36}:{x:clamp(1-.46/aspect,.60,.80),y:.5};
function sceneAt(time){const t=mod(time,LENGTH);let i=SCENES.length-1;while(SCENES[i].start>t)i--;return i;}

function view(scene,aspect,local,{still=false}={}){
 const tall=isTall(aspect),path=tall?scene.tall:scene.wide,p=still?.6:clamp(local/(scene.length+FADE),-.3,1.2);
 if(!scene.aside)return camera(path,scene.head,aspect,p);
 // Closing scene: go on from the kiss, pull back and step aside for the words.
 const before=SCENES[SCENES.indexOf(scene)-1],from=view(before,aspect,before.length+Math.min(local,0)),e=still?1:ease(local/CURTAIN),to=besideWords(aspect),c=camera([[from.x,from.y,from.h],path[1]],[from.x,from.y],aspect,e,{free:true}),late=still?0:clamp((local-CURTAIN)/(scene.length-CURTAIN+FADE));
 const h=c.h*(1-.045*late),w=h*aspect*1.5;
 return {x:c.x-(to.x-.5)*w*e,y:c.y-(to.y-.5)*h*e,w,h};
}
/** The lens: what is sharp, and how soft things nearer and farther get (shares of the screen's height). */
function lensAt(scene,local,still){
 if(!scene.focus)return [.5,0,0];
 const pull=still?1:ease((local-FADE*.55)/(BAR*1.5)),[from,to]=scene.focus;
 return [blend(from,to,pull),.0055*pull,.017*(1-pull)];
}
/** Three prints on the white wall: rectangles in shares of the screen, main one in the middle (on top on phones). */
function prints(aspect){
 if(isTall(aspect)){const m=.065,g=.022,k=aspect;return [[m,.615,(1-2*m-g)/2,.30],[m,.075,1-2*m,.54-g*k],[m+(1-2*m-g)/2+g,.615,(1-2*m-g)/2,.30]];}
 const room=Math.min(aspect-.18,2.0),x0=(aspect-room)/2,g=.03,w=room-2*g,a=w*.29,b=w*.42;
 return [[x0,.20,a,.66],[x0+a+g,.075,b,.85],[x0+a+b+2*g,.14,a,.66]].map(([x,y,pw,ph])=>[x/aspect,y,pw/aspect,ph]);
}
function pageAt(scene,aspect,local,still){
 const next=SCENES[SCENES.indexOf(scene)+1],tall=isTall(aspect),spots=prints(aspect),p=still?.6:clamp(local/scene.length),grow=still?0:ease((local-scene.length+FADE*.95)/(FADE*.95));
 const order=[1,0,2];   // the middle print first, the others on the next beats
 const panels=scene.panels.map((panel,i)=>{
  let rect=spots[i],open=still?1:land((local-FADE*.55-order.indexOf(i)*BAR/4)/(BAR*1.1));const own=rect[2]*aspect/rect[3];
  const h=panel.from[2]*Math.pow(panel.to[2]/panel.from[2],p);let cam={x:blend(panel.from[0],panel.to[0],p),y:blend(panel.from[1],panel.to[1],p),w:h*own*1.5,h};
  if(tall&&!panel.main){const k=Math.max(1,.8/own);cam.w*=k;cam.h*=k;}
  if(panel.main&&grow>0){
   const full=camera(tall?next.tall:next.wide,next.head,aspect,(local-scene.length)/(next.length+FADE)),box=[0,0,1,1];rect=rect.map((v,j)=>blend(v,box[j],grow));
   const ratio=rect[2]*aspect/rect[3],hh=cam.h*Math.pow(full.h/cam.h,grow);cam={x:blend(cam.x,full.x,grow),y:blend(cam.y,full.y,grow),w:hh*ratio*1.5,h:hh};
  }
  return {photo:panel.photo,close:!!panel.close,main:!!panel.main,rect,open,rise:i%2===0,cam};
 });
 return {kind:'page',scene,local,panels,lens:[.5,0,0]};
}
/** Everything the picture needs at one moment: pictures `a` and `b`, how far `b` has come in, and the curtain (0 drawn shut, 1 gone). */
function frameAt(time,aspect,{still=false}={}){
 const t=mod(time,LENGTH),i=sceneAt(t),scene=SCENES[i],before=SCENES[mod(i-1,SCENES.length)],local=t-scene.start,tall=isTall(aspect),enter=before.panels?'on':scene.enter||'mist';
 const plate=(s,l)=>s.panels?pageAt(s,aspect,l,still):{kind:'plate',scene:s,photo:s.photo,close:!!s.close,cam:view(s,aspect,l,{still}),local:l,lens:lensAt(s,l,still)};
 const out={index:i,scene,local,tall,curtain:1,sweep:0,flood:enter==='light'?1:0,mix:enter==='on'?1:ease(local/FADE)};
 out.b=plate(scene,local);
 if(enter==='veil'){const k=clamp(local/(SWEEP_BARS*BAR));out.mix=k<1?.5:1;out.sweep=k<1?Math.max(k,1e-4):0;}
 out.a=out.mix<1?plate(before,before.length+local):out.b;
 // What passes close to the lens changes with the dissolve.
 const near=s=>s.near||[0,1];out.near=out.mix<1?[near(before)[0]*(1-out.mix),near(before)[1],near(scene)[0]*out.mix,near(scene)[1]]:[0,1,...near(scene)];
 if(scene.panels)out.near=[out.near[0],out.near[1],0,1];
 if(before.panels){out.near[2]*=ease(local/(BAR*1.2));}
 out.travel=still?0:local/(scene.length+FADE);
 if(scene.aside)out.curtain=1-ease((local-.35*BAR)/CURTAIN);
 else if(i===0)out.curtain=ease((local-.45*BAR)/CURTAIN);
 return out;
}
/** How far a scene's words stand out of the wall: they rise after the dissolve and sink back before the next one. */
function wordsAt(scene,local){const enter=scene.id==='garden'?CURTAIN*.62:scene.enter==='veil'?SWEEP_BARS*BAR*.72:scene.focus?FADE*.95:FADE*.6;return {rise:ease((local-enter)/(BAR*1.35)),fade:1-ease((local-scene.length+FADE*.6)/(FADE*.6))};}

const api={SCENES,BAR,FADE,LENGTH,SONG_LEAD,SIDE,CURTAIN,ease,clamp,mod,isTall,camera,prints,sceneAt,view,frameAt,wordsAt};
if(typeof module==='object'&&module.exports)module.exports=api;else root.WeddingShowFilm=api;
})(typeof window!=='undefined'?window:globalThis);
