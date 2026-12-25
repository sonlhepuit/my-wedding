import * as THREE from './vendor/three/three.bundle.min.js?v=procession-10';
// The scene brings its own choreography, so a page kept open or cached from an earlier
// release never pairs an old wedding-journey.js with this file.
import './wedding-journey.js?v=procession-17';
import {createVenue,createTree,createBuilding,createCrowd,createCeremony,createConfetti,createFireworks} from './wedding-scene-models.js?v=procession-17';
import {loadCouple} from './wedding-couple.js?v=procession-17';
import {createBouquet,createTrain,createVows,paintLace} from './wedding-bridal.js?v=procession-17';
import {createWeddingCar,createShadow} from './wedding-car.js?v=procession-17';
import {createGuestVehicle} from './wedding-fleet.js?v=procession-17';

// The film is put together in short steps, so the page keeps scrolling smoothly meanwhile.
const pause=()=>new Promise(done=>setTimeout(done));

// Fetches what the film is made of, ahead of time if the page asks for it early.
const mobile=matchMedia('(pointer:coarse)').matches;let parcel=null;
export function fetchFilm(){if(!parcel){const plan=fetch(new URL('./wedding-scene.json?v=procession-10',import.meta.url)).then(response=>{if(!response.ok)throw Error('Scene unavailable');return response.json();});plan.catch(()=>{});parcel={figures:loadCouple(THREE,{phone:mobile,pause}),plan};}return parcel;}

export async function createWeddingScene(host,{onError,onOrbit}={}){
 const {figures,plan}=fetchFilm();parcel=null;const data=await plan;
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.5));renderer.shadowMap.enabled=false;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.setClearColor('#f1ece1');host.append(renderer.domElement);
 renderer.domElement.setAttribute('aria-label','Sa bàn 3D đoàn xe đón dâu');renderer.domElement.setAttribute('role','img');
 const scene=new THREE.Scene();scene.background=new THREE.Color('#f1ece1');scene.fog=new THREE.Fog('#f1ece1',900,3400);
 const camera=new THREE.PerspectiveCamera(42,1,.5,3600),controls=new THREE.OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.1;controls.minDistance=8;controls.maxDistance=2300;controls.rotateSpeed=mobile?.8:.65;controls.panSpeed=.8;controls.zoomSpeed=.75;controls.screenSpacePanning=true;controls.maxPolarAngle=Math.PI*.46;controls.minPolarAngle=.15;controls.enablePan=true;controls.touches.ONE=THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;renderer.domElement.style.touchAction='none';
 const hemi=new THREE.HemisphereLight('#fffaf0','#81917b',1.8);scene.add(hemi);const sun=new THREE.DirectionalLight('#fff0d1',2.1);sun.position.set(-100,240,130);sun.castShadow=false;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-280,right:280,top:280,bottom:-280,near:1,far:700});sun.shadow.bias=-.0005;scene.add(sun);
 const scale=data.sceneScale||.15,point=p=>new THREE.Vector3(p[0]*scale,0,p[1]*scale),paths={out:data.routes.out.map(p=>[p[0]*scale,p[1]*scale]),back:data.routes.back.map(p=>[p[0]*scale,p[1]*scale])};
 const procession=window.WeddingJourney.createProcession(data);
 const material=(color)=>new THREE.MeshStandardMaterial({color,roughness:.92});
 const groundMaterial=material('#dfdfc9'),roadMaterial=material('#b2a79c'),trimMaterial=material('#eee3d1');
 const sitePoints=Object.values(procession.sites).flatMap(site=>[site.loc(-45,-82),site.loc(158,-82),site.loc(-45,78),site.loc(158,78)]);const xs=[...paths.out.map(p=>p[0]),...sitePoints.map(p=>p[0]),...data.buildings.map(p=>p.position[0]*scale)],zs=[...paths.out.map(p=>p[1]),...sitePoints.map(p=>p[1]),...data.buildings.map(p=>p.position[1]*scale)];
 const minX=Math.min(...xs)-55,maxX=Math.max(...xs)+55,minZ=Math.min(...zs)-55,maxZ=Math.max(...zs)+55,center=new THREE.Vector3((minX+maxX)/2,0,(minZ+maxZ)/2);
 const ground=new THREE.Mesh(new THREE.BoxGeometry(maxX-minX,3,maxZ-minZ),groundMaterial);ground.position.set(center.x,-1.6,center.z);ground.receiveShadow=true;scene.add(ground);
 // Muted garden plots give the countryside depth without obscuring the route.
 const gardenMaterials=['#cbd2af','#d3d7bc','#e2d7bc'].map(material);for(let i=0;i<60;i++){const patch=new THREE.Mesh(new THREE.BoxGeometry(25+(i%4)*8,.12,20+(i%3)*7),gardenMaterials[i%3]);patch.position.set(minX+35+((i*167)%(maxX-minX-60)),-.08,minZ+30+((i*253)%(maxZ-minZ-60)));patch.rotation.y=(i%5)*.22;scene.add(patch);}
 function ribbon(points,width,color,y){const vertices=[],indices=[];for(let i=0;i<points.length;i++){const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz)||1,nx=dz/length*width/2,nz=-dx/length*width/2;vertices.push(points[i][0]+nx,y,points[i][1]+nz,points[i][0]-nx,y,points[i][1]-nz);if(i<points.length-1){const n=i*2;indices.push(n,n+1,n+2,n+1,n+3,n+2);}}const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();const mesh=new THREE.Mesh(geometry,color);mesh.receiveShadow=true;scene.add(mesh);return mesh;}
 const layout=procession.layout;ribbon(paths.out,layout.roadWidth+3,trimMaterial,.12);ribbon(paths.out,layout.roadWidth,roadMaterial,.16);
 const dashGeometry=new THREE.BoxGeometry(.32,.04,2.2),dashMaterial=material('#f7edda');let routeLength=0;for(let i=1;i<paths.out.length;i++)routeLength+=Math.hypot(paths.out[i][0]-paths.out[i-1][0],paths.out[i][1]-paths.out[i-1][1]);
 const dashCount=Math.floor(routeLength/7),dashes=new THREE.InstancedMesh(dashGeometry,dashMaterial,dashCount),dummy=new THREE.Object3D();for(let i=0;i<dashCount;i++){const p=window.WeddingJourney.sampleRoute(paths.out,i/dashCount);dummy.position.set(p.x,.2,p.z);dummy.rotation.set(0,p.heading,0);dummy.updateMatrix();dashes.setMatrixAt(i,dummy.matrix);}scene.add(dashes);
 const context=new THREE.Group();
 for(const building of data.buildings){const model=createBuilding(THREE,building);model.position.copy(point(building.position));model.rotation.y=building.rotation||0;model.scale.setScalar(.7);context.add(model);}
 for(const tree of data.trees){const model=createTree(THREE);model.position.copy(point(tree.position));model.scale.setScalar((tree.scale||1)*.7);context.add(model);}
 // Batch static village geometry so the illustrated context costs few draw calls.
 context.updateMatrixWorld(true);const batches=new Map();context.traverse(mesh=>{if(!mesh.isMesh||mesh.isInstancedMesh)return;const at=mesh.matrixWorld.elements,key=mesh.geometry.uuid+mesh.material.uuid+Math.floor(at[12]/170)+','+Math.floor(at[14]/170);if(!batches.has(key))batches.set(key,{geometry:mesh.geometry,material:mesh.material,matrices:[]});batches.get(key).matrices.push(mesh.matrixWorld.clone());});for(const batch of batches.values()){const mesh=new THREE.InstancedMesh(batch.geometry,batch.material,batch.matrices.length);batch.matrices.forEach((matrix,index)=>mesh.setMatrixAt(index,matrix));mesh.castShadow=!mobile;mesh.receiveShadow=true;scene.add(mesh);}
 await pause();
 const labels=[],stageBoards={};
 function sign(text,color='#672334'){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.roundRect(3,3,762,122,35);ctx.fill();ctx.strokeStyle='#c3a267';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle=color;ctx.font='600 38px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,65);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,transparent:true,fog:false,toneMapped:false}));sprite.scale.set(47,7.8,1);sprite.renderOrder=20;return sprite;}
 for(const side of ['groom','bride']){await pause();const home=data.homes[side],venue=createVenue(THREE,{side,title:home.title,layout});venue.position.copy(point(home.position));venue.rotation.y=home.rotation||0;scene.add(venue);stageBoards[side]=venue.getObjectByName('Ngày cưới');const label=sign(side==='groom'?'NHÀ CHÚ RỂ · LỄ THÀNH HÔN':'NHÀ CÔ DÂU · LỄ VU QUY');label.position.copy(venue.position).add(new THREE.Vector3(0,24,0));scene.add(label);labels.push(label);}
 // A paved forecourt and a marked car park with its own way in and way out.
 const lotMaterial=material('#a39d95'),lineMaterial=material('#fffaf0');
 for(const [side,site] of Object.entries(procession.sites)){
  const {u,z}=layout.lot,edge=layout.road-layout.roadWidth/2;
  const slab=(u0,u1,z0,z1,mat,y)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(u1-u0,.12,z1-z0),mat),p=site.loc((u0+u1)/2,(z0+z1)/2);mesh.position.set(p[0],y,p[1]);mesh.rotation.y=site.rotation;scene.add(mesh);};
  slab(-24,24,layout.gate-2,edge+1,trimMaterial,.12);slab(u[0]-1,u[1]+1,z[0]-1,z[1]+1,trimMaterial,.08);slab(u[0],u[1],z[0],z[1],lotMaterial,.11);
  for(const lane of [layout.entry,layout.exit])slab(lane-5,lane+5,z[1]-1,edge+1,lotMaterial,.12);
  site.spots.forEach((p,i)=>{const [su,sz]=site.stall[i];for(const du of [-7,7])ribbon([site.loc(su+du,sz-7.5),site.loc(su+du,sz+7.5)],.34,lineMaterial,.24);});
  // Painted arrows: in beside the marquee, out at the far end.
  const arrow=(u0,z0,direction)=>{const shape=new THREE.Shape();shape.moveTo(-.35,-2.4);shape.lineTo(.35,-2.4);shape.lineTo(.35,.6);shape.lineTo(1.2,.6);shape.lineTo(0,2.6);shape.lineTo(-1.2,.6);shape.lineTo(-.35,.6);const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),lineMaterial),p=site.loc(u0,z0);mesh.rotation.set(-Math.PI/2,0,site.rotation+(direction>0?Math.PI:0));mesh.position.set(p[0],.26,p[1]);scene.add(mesh);};
  arrow(layout.entry,31,-1);arrow(layout.exit,31,1);
  if(side==='bride'){const apron=new THREE.Mesh(new THREE.CylinderGeometry(15,15,.1,36),roadMaterial),p=site.loc(20,layout.road+4);apron.position.set(p[0],.105,p[1]);scene.add(apron);}
  const parkingSign=sign('P · BÃI ĐỖ XE HAI HỌ');parkingSign.scale.set(32,5.3,1);parkingSign.userData.maximum=420;const p=site.loc(80,z[0]-3);parkingSign.position.set(p[0],6,p[1]);scene.add(parkingSign);labels.push(parkingSign);
 }
 const vehicles=[];for(const [i,v] of procession.fleet.entries()){await pause();const model=await (i?createGuestVehicle(THREE,v.model,{phone:mobile,pause}):createWeddingCar(THREE,{phone:mobile,pause}));model.scale.setScalar(v.unit);scene.add(model);vehicles.push(model);}
 const opening=procession.frame(0).actors;
 // The couple are taller than a metre-true figure would be, like everyone in this model.
 const TALL=1.45,couple=[];for(const kind of ['groom','bride']){const figure=await figures.person(kind);figure.group.scale.setScalar(TALL);scene.add(figure.group);couple.push(figure);}
 await pause();
 const crowd=createCrowd(THREE,[...opening.slice(2),{role:'driver'}]);scene.add(crowd.group);
 const ceremony=createCeremony(THREE,layout);ceremony.group.position.copy(point(data.homes.groom.position));ceremony.group.rotation.y=data.homes.groom.rotation||0;scene.add(ceremony.group,ceremony.toast);
 await pause();
 const lace=new THREE.CanvasTexture(paintLace(document.createElement('canvas'),mobile?512:768,mobile?1365:2048));lace.colorSpace=THREE.SRGBColorSpace;lace.anisotropy=8;await pause();
 const gown=createTrain(THREE,{K:couple[1].group.userData.unit*TALL,lace}),crown=new THREE.Vector3();scene.add(gown.group);await pause();
 const bouquet=createBouquet(THREE,mobile?.7:1);scene.add(bouquet.group);await pause();
 const vows=createVows(THREE,{groom:couple[0],bride:couple[1]});scene.add(vows.group);
 const fireworks=createFireworks(THREE,procession.fireworks);fireworks.points.position.copy(ceremony.group.position);fireworks.points.rotation.y=ceremony.group.rotation.y;scene.add(fireworks.points);
 const confetti=createConfetti(THREE,procession.bursts);scene.add(confetti.group);
 // Local relatives are already at the tables of both homes in every scene.
 let hall=null;for(const site of Object.values(procession.sites)){await pause();const guests=procession.localGuests(),seated=createCrowd(THREE,guests,{fixed:true});const states=guests.map(g=>{const p=site.at(g.x,g.z);return {visible:true,x:p[0],y:.5,z:p[1],heading:g.heading+site.rotation,sit:1};});seated.update(states);scene.add(seated.group);if(site.side==='groom')hall={seated,guests,base:states,states:states.map(p=>({...p})),active:false,skip:false};}
 // A place in the world as one of the couple sees it, in millimetres: to the left, up, ahead.
 function seenBy(i,p,at){const k=1/(TALL*couple[i].group.userData.unit),x=(at[0]-p.x)*k,z=(at[2]-p.z)*k,c=Math.cos(p.heading),s=Math.sin(p.heading);return [c*x-s*z,(at[1]-p.y)*k,s*x+c*z];}
 // The bouquet, when it is within reach.
 function within(i,p,at){if(!at)return null;const here=seenBy(i,p,at);return Math.hypot(here[0],here[1]-1200,here[2])<760?here:null;}
 // Side by side and at rest or walking together, he takes her left hand in his right.
 const step01=(a,b,v)=>{const k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k);};
 function handInHand(g,b){if(!g.visible||!b.visible||g.riding||b.riding)return null;const turn=Math.abs(Math.atan2(Math.sin(g.heading-b.heading),Math.cos(g.heading-b.heading))),[side,,ahead]=seenBy(1,b,[g.x,g.y,g.z]),busy=Math.max(g.raise||0,b.raise||0,g.kiss||0);
  const far=Math.abs(side),k=(1-step01(.3,.7,turn))*step01(560,700,far)*(1-step01(1130,1260,far))*(1-step01(150,330,Math.abs(ahead)))*(1-step01(.03,.2,busy));if(k<.01)return null;const at=[(g.x+b.x)/2,(g.y+b.y)/2+1.57,(g.z+b.z)/2];return [seenBy(0,g,at),seenBy(1,b,at)].map(([x,y,z])=>({x,y,z:z+30,k}));}
 // On her father's arm: her hand lies on his sleeve.
 function onHisArm(f,b){if(!f.visible||!b.visible)return null;const turn=Math.abs(Math.atan2(Math.sin(f.heading-b.heading),Math.cos(f.heading-b.heading))),[side,,ahead]=seenBy(1,b,[f.x,f.y,f.z]),far=Math.abs(side),k=(1-step01(.3,.8,turn))*step01(560,680,far)*(1-step01(860,980,far))*(1-step01(150,330,Math.abs(ahead)))*(1-step01(.03,.3,b.raise||0));return k<.01?null:{x:Math.sign(side)*(far-345),y:905,z:75,k};}
 // Hands and hair ornament of the couple in world coordinates.
 const gripOf=(p,out)=>p.id==='groom'?couple[0].grip(out):p.id==='bride'?couple[1].grip(out):out.set(p.x+Math.sin(p.heading)*1.12,p.y+2.1,p.z+Math.cos(p.heading)*1.12);
 // What a hand does when it touches something: palm, fingers, elbow, how far it closes. For a right hand; a left one mirrors it.
 const TOUCH={handle:{p:[.15,-.85,-.5],f:[.25,-.35,.9],e:[-.8,-.7,-.45],b:.95,t:.4},edge:{p:[.1,-1,.15],f:[-.55,-.15,.8],e:[-.9,-.7,-.3],b:.95,t:.3},give:{p:[.12,1,.02],f:[.12,.02,1],e:[-.7,-.85,-.3],b:.3,t:.05},take:{p:[0,-1,.05],f:[.12,-.12,1],e:[-.75,-.9,-.2],b:.55,t:.25},rest:{p:[.05,-1,.05],f:[.35,-.12,.93],e:[-.8,-.6,-.4],b:.3,t:.2},under:{p:[0,-1,0],f:[.35,-.1,.93],e:[-.8,-.6,-.4],b:.22,t:.15}};
 function touches(i,p,hands){let any=null;for(const {who,hand,kind,at,k} of hands){if(who!==p.id)continue;const q=TOUCH[kind],m=hand==='R'?1:-1,flip=([x,y,z])=>[m*x,y,z];if(!any||!any[hand]||any[hand].k<k)(any??={})[hand]={...q,p:flip(q.p),f:flip(q.f),e:flip(q.e),at:seenBy(i,p,at),k};}return any;}
 // One of the couple, on foot or in the wedding car. Returns how the figure has to stand or sit.
 function place(i,state,elapsed){const f=couple[i],person=f.group,p=state.actors[i],other=state.actors[1-i];person.visible=Boolean(p.visible);if(!person.visible)return null;
  person.position.set(p.x,p.y,p.z);person.rotation.y=p.heading;const gap=p.kiss>0?Math.hypot(p.x-other.x,p.z-other.z)/(TALL*person.userData.unit):0,look=p.riding&&other.riding?p.settled*other.settled*(.55+.45*Math.sin(elapsed*.0011)):0;
  return {...p,...(p.riding?{yaw:(i?.6:-.6)*look}:{}),time:elapsed,gap,hold:within(i,p,state.bouquet),clasp:state.clasp?.[i],touch:touches(i,p,state.hands),solo:p.hold==='glass'?1-step01(.1,.3,p.bow):0};}
 // The two of them, with the rings and their box once he has reached for it.
 function poseCouple(state,elapsed){const [him,her]=[0,1].map(i=>place(i,state,elapsed)),rings=him&&her?state.rings:null;if(rings)vows.act(rings,him,her);else{if(him)couple[0].pose(him);if(her)couple[1].pose(her);}vows.update(rings);}
 // The guests at the groom's tables only move for the toast; at half rate that is plenty.
 function toastHall(elapsed,jumped){const now=(elapsed>289200&&elapsed<296500)||(elapsed>309000&&elapsed<330000);if(!now&&!hall.active)return;hall.skip=!hall.skip;if(now&&hall.active&&hall.skip&&!jumped)return;hall.active=now;hall.states.forEach((p,i)=>{const b=hall.base[i],c=procession.cheerAt(elapsed,(i*83)%450);p.x=b.x+Math.sin(b.heading)*.35*c.stand;p.z=b.z+Math.cos(b.heading)*.35*c.stand;p.heading=b.heading+procession.turnToStage(hall.guests[i].heading,hall.guests[i].x,hall.guests[i].z)*c.stand;p.sit=1-c.stand;p.raise=c.raise;p.drink=c.drink;p.hold=c.hold;});hall.seated.update(hall.states,0,false);}
 await pause();
 // While her father leads the bride out, the hall dims and one spotlight follows them.
 const spot=new THREE.SpotLight('#ffeccb',0,0,.12,.55,0),beamShape=new THREE.CylinderGeometry(.06,1,1,30,1,true),shade=[];for(let i=0;i<beamShape.attributes.position.count;i++){const v=beamShape.attributes.position.getY(i)>0?1:0;shade.push(v,v*.9,v*.72);}beamShape.setAttribute('color',new THREE.Float32BufferAttribute(shade,3));
 const beam=new THREE.Mesh(beamShape,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,forceSinglePass:true,blending:THREE.AdditiveBlending,fog:false}));beam.renderOrder=5;spot.visible=beam.visible=false;scene.add(spot,spot.target,beam);
 const daylight={hemi:hemi.intensity,sun:sun.intensity,sky:new THREE.Color('#f1ece1'),dusk:new THREE.Color('#4d4048'),night:new THREE.Color('#171634')},up=new THREE.Vector3(0,1,0),ray=new THREE.Vector3(),board=stageBoards.bride;
 let dimmed=false;
 // The bouquet leans the way its holder faces.
 function holder({bouquet:at,actors:[g,b]}){if(!at)return 0;const away=p=>p.visible?Math.hypot(at[0]-p.x,at[2]-p.z):1e6,k=away(g)/(away(g)+away(b)),turn=b.heading-g.heading;return g.heading+Math.atan2(Math.sin(turn),Math.cos(turn))*Math.max(0,Math.min(1,k*2-.5));}
 function lightStage(light,night){const level=light?.level||0;if(!level&&!night&&!dimmed)return;dimmed=level>0||night>0;spot.visible=beam.visible=level>0;hemi.intensity=daylight.hemi*(1-.66*level)*(1-.8*night);gown.veil.material.emissiveIntensity=.16*hemi.intensity/daylight.hemi;sun.intensity=daylight.sun*(1-.8*level)*(1-.93*night);scene.background.copy(daylight.sky).lerp(daylight.dusk,level).lerp(daylight.night,night);scene.fog.color.copy(scene.background);board?.material.color.setScalar(1-.5*level);if(!level)return;
  spot.position.set(...light.from);spot.target.position.set(light.x,light.y+1,light.z);spot.target.updateMatrixWorld();ray.copy(spot.position).sub(spot.target.position);const reach=ray.length();spot.angle=Math.atan(light.radius/reach);spot.intensity=3.3*level;
  beam.quaternion.setFromUnitVectors(up,ray.normalize());beam.position.copy(spot.position).addScaledVector(ray,-reach/2);beam.scale.set(light.radius,reach,light.radius);beam.material.opacity=.075*level;}
 // The vehicles share one instanced mesh per part and paint, instead of ~30 draws each. The glass and the flowers of the
 // wedding car stay with it.
 const fleetParts=new Map(),inverse=new THREE.Matrix4(),partMatrix=new THREE.Matrix4();
 vehicles.forEach((car,index)=>{car.updateMatrixWorld(true);const {wheels,doors=[],flowers}=car.userData,moving=new Set([...wheels,...doors]),taken=[];
  (function collect(object,anchor){if(moving.has(object))anchor=object;if(object.isMesh&&object!==flowers&&!object.material.transparent){const key=object.geometry.uuid+object.material.uuid;if(!fleetParts.has(key))fleetParts.set(key,{geometry:object.geometry,material:object.material,parts:[]});inverse.copy(anchor.matrixWorld).invert().multiply(object.matrixWorld);
    for(let i=0;i<(object.isInstancedMesh?object.count:1);i++){const local=inverse.clone();if(object.isInstancedMesh){object.getMatrixAt(i,partMatrix);local.multiply(partMatrix);}fleetParts.get(key).parts.push({index,anchor,local});}taken.push(object);}
   for(const child of object.children)collect(child,anchor);})(car,car);
  taken.forEach(object=>object.removeFromParent());});
 for(const batch of fleetParts.values()){batch.mesh=new THREE.InstancedMesh(batch.geometry,batch.material,batch.parts.length);batch.mesh.frustumCulled=false;batch.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(batch.mesh);}
 const frustum=new THREE.Frustum(),viewMatrix=new THREE.Matrix4(),carSphere=new THREE.Sphere(new THREE.Vector3(),10);
 function drawFleet(){camera.updateMatrixWorld();frustum.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const seen=vehicles.map(car=>{carSphere.center.copy(car.position);const visible=frustum.intersectsSphere(carSphere);if(visible)car.updateMatrixWorld(true);return visible;});
  for(const {mesh,parts} of fleetParts.values()){let count=0;for(const part of parts)if(seen[part.index])mesh.setMatrixAt(count++,partMatrix.multiplyMatrices(part.anchor.matrixWorld,part.local));mesh.count=count;mesh.visible=count>0;mesh.instanceMatrix.needsUpdate=true;}}
 // The soft shadow every vehicle stands in.
 const shadow=createShadow(THREE),vehicleShadows=new THREE.InstancedMesh(shadow.geometry,shadow.material,vehicles.length);vehicleShadows.frustumCulled=false;vehicleShadows.renderOrder=1;scene.add(vehicleShadows);
 const convoyBadge=sign('ĐOÀN XE ĐÓN DÂU');convoyBadge.scale.set(27,4.5,1);scene.add(convoyBadge);
 let cameraAnimation=0,updating=false;let follow=true,shown=true,disposed=false,lastElapsed=0,initialized=false;let lastFrame={elapsed:0,phase:'out',selected:'groom'};const desired=new THREE.Vector3(),target=new THREE.Vector3(),shift=new THREE.Vector3();let riding=null,shot=null,beside=0;
 // Dragging or pinching takes over the framing while the camera keeps travelling with the car.
 let manual=false,holding=false,lastTouch=0,owed=0,span=0,moved=false,press=null;const anchor=new THREE.Vector3();
 function takeOver(){lastTouch=performance.now();if(follow&&!manual){manual=true;moved=false;owed=0;span=camera.position.distanceTo(controls.target);}}
 // Zoom towards the wedding car, not the middle of the convoy behind it.
 function zoomOnCar(){const now=camera.position.distanceTo(controls.target),f=now/(span||now);span=now;if(!riding||Math.abs(f-1)<1e-4)return;shift.set((controls.target.x-riding.x)*(f-1),0,(controls.target.z-riding.z)*(f-1));camera.position.add(shift);controls.target.add(shift);}
 function size(){if(disposed)return;const rect=host.getBoundingClientRect();if(!rect.width||!rect.height)return;renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;
  // The controls cover the bottom of the scene, so centre the picture in what is left.
  const bar=host.parentElement?.querySelector('.wm-scene-toolbar')?.offsetHeight||0;camera.setViewOffset(rect.width,rect.height,0,Math.min(bar,rect.height*.4)/2,rect.width,rect.height);}
 // Panning may not lose the subject, sink below the ground or leave the map.
 function keepInView(centre,reach){const v=controls.target;shift.copy(v);if(centre){v.x=Math.max(centre.x-reach,Math.min(centre.x+reach,v.x));v.z=Math.max(centre.z-reach,Math.min(centre.z+reach,v.z));}else{v.x=Math.max(minX,Math.min(maxX,v.x));v.z=Math.max(minZ,Math.min(maxZ,v.z));}v.y=Math.max(0,Math.min(centre?Math.max(16,centre.y+12):30,v.y));camera.position.add(v).sub(shift);}
 // Look across the road from the side both houses face, so both homes fit in frame.
 function overview(){follow=manual=false;const a=procession.sites.groom.at(0,20),b=procession.sites.bride.at(0,20),span=Math.hypot(a[0]-b[0],a[1]-b[1])*.7,distance=span/(Math.tan(camera.fov*Math.PI/360)*Math.min(1.8,camera.aspect));controls.target.set((a[0]+b[0])/2,0,(a[1]+b[1])/2);camera.position.copy(controls.target).add(new THREE.Vector3(.5,.72,.5).multiplyScalar(distance));camera.lookAt(controls.target);controls.update();render(lastFrame);}
 function placeLabel(label,minimum,maximum){const away=camera.position.distanceTo(label.position);label.visible=!follow&&away>minimum&&away<maximum;label.userData.size??=label.scale.clone();label.scale.copy(label.userData.size).multiplyScalar(Math.max(1,away/330));}
 // Match depth precision and haze to the viewing distance, so road layers never flicker.
 let rehearse=null;
 function draw(){rehearse?.();const away=camera.position.distanceTo(controls.target),near=Math.max(Math.min(.5,away*.3),Math.min(60,camera.position.y*.12,away<5?away*.3:60));if(Math.abs(near-camera.near)>camera.near*.1){camera.near=near;camera.updateProjectionMatrix();}scene.fog.near=Math.max(900,away*1.5);scene.fog.far=scene.fog.near*3.6;drawFleet();renderer.render(scene,camera);}
 // Draw as often as the screen allows. If the device falls behind, trade sharpness first,
 // then settle at a steady half rate rather than stuttering.
 const fullRatio=renderer.getPixelRatio(),levels=[[fullRatio,11],[Math.min(fullRatio,1),11],[Math.min(fullRatio,.8),11],[Math.min(fullRatio,.8),26]];
 let level=0,lastEncore=0,lastCall=0,lastDraw=0,frames=0,total=0,calm=0,recoveries=0;
 function setLevel(value){level=value;calm=0;renderer.setPixelRatio(levels[level][0]);host.dataset.quality=String(level);}
 function pace(now){const gap=now-lastCall;lastCall=now;if(gap>250){frames=total=0;return;}total+=gap;if(++frames<45)return;const average=total/frames;frames=total=0;if(average>24&&level<levels.length-1)setLevel(level+1);else if(average<18.5&&level&&recoveries<2&&++calm>=14){recoveries++;setLevel(level-1);}else if(average>=18.5)calm=0;}
 function render(frame){lastFrame=frame;if(disposed||!shown)return;const elapsed=frame.elapsed||0,encore=frame.encore||0;const now=performance.now(),step=Math.abs(elapsed-lastElapsed),running=initialized&&(step>0?step<500:encore!==lastEncore);
  // The fireworks after the end can go on for as long as the guest watches: half rate spares the battery.
  if(running){if(step>0)pace(now);if(now-lastDraw<(step>0?levels[level][1]:26))return;}lastEncore=encore;const delta=Math.min(100,now-lastDraw);lastDraw=now;let lead;
  const state=procession.frame(elapsed);state.actors=state.actors.map((p,i)=>state.riders[i]||p);host.dataset.stage=state.stage;host.dataset.fleetCount=String(state.fleetCount);
  // Wheels roll as far as the vehicle has come, on the open road only as fast as the eye can follow the spokes.
  vehicles.forEach((car,i)=>{const p=state.vehicles[i],roll=Math.min(Math.hypot(p.x-car.position.x,p.z-car.position.z)/(.36*p.unit),step*.008);car.position.set(p.x,procession.car.floor,p.z);car.rotation.y=p.heading;if(!i)car.userData.open(...state.doors);for(const wheel of car.userData.wheels)wheel.rotation.x=(wheel.rotation.x+roll)%(Math.PI*2);dummy.position.set(p.x,.22,p.z);dummy.rotation.set(0,p.heading,0);dummy.scale.set(p.width/2,1,p.length/2);dummy.updateMatrix();vehicleShadows.setMatrixAt(i,dummy.matrix);if(i===0)lead={p,car,f:p};});
  state.clasp=handInHand(state.actors[0],state.actors[1])||[null,onHisArm(state.actors[2],state.actors[1])];poseCouple(state,elapsed);
  toastHall(elapsed,!running);crowd.update([...state.actors.slice(2),state.driver],elapsed);ceremony.update(state.ritual,state.actors,hall.active?hall.states:[],gripOf);confetti.update(elapsed,camera.position);
  gown.update(state.gown,state.actors[1].visible?couple[1].crown(crown):null,elapsed,state.actors[1].walking?1:0);lightStage(state.spotlight,state.night);bouquet.update(state.bouquet,holder(state));fireworks.update(elapsed+encore,renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360)));controls.maxPolarAngle=Math.PI*(state.camera?.crane&&follow?.56:.46);
  vehicleShadows.instanceMatrix.needsUpdate=true;
  convoyBadge.position.copy(lead.car.position).add(new THREE.Vector3(0,10.5,0));placeLabel(convoyBadge,180,Infinity);labels.forEach(label=>placeLabel(label,120,label.userData.maximum||Infinity));
  if(follow){const p=lead.p,cue=state.camera,sin=Math.sin(p.heading),cos=Math.cos(p.heading);
   // On the road, look back from ahead of the wedding car so the whole convoy is in view.
   const tall=Math.max(0,Math.min(1,(1.35-camera.aspect)/.5));
   // The caption and controls leave a small window, smallest on phones: step back and aim higher for close shots.
   if(cue){target.set(...cue.look);desired.set(...cue.eye);if(cue.back>1){const share=.35+.65*tall,lift=1.3*share*Math.min(1,desired.distanceTo(target)/11);desired.sub(target).multiplyScalar(1+(cue.back-1)*share).add(target);target.y+=lift;desired.y+=lift;}
    // A close shot of two people has to hold them both, even on a phone held upright in full screen.
    if(cue.fit)desired.sub(target).multiplyScalar(Math.max(1,cue.fit/(2*Math.tan(camera.fov*Math.PI/360)*camera.aspect*desired.length()))).add(target);}else{
    // A tall phone frame looks from further ahead and higher, so the cars line up down the screen.
    const mix=(a,b)=>a+(b-a)*tall,{unit:U,floor}=procession.car,{k,eye,look}=state.ride,come=(far,close)=>far+(close-far)*k,ahead=come(mix(30,58),eye[2]*U),beside=come(mix(34,31),eye[0]*U),behind=come(mix(20,17),-look[2]*U),off=k*look[0]*U;
    target.set(p.x-sin*behind+cos*off,come(2.5,floor+look[1]*U),p.z-cos*behind-sin*off);desired.set(p.x+sin*ahead+cos*beside,come(mix(30,54),floor+eye[1]*U),p.z+cos*ahead-sin*beside);}
   // Narrow screens need a little more distance to keep the same width in frame.
   if(cue&&!cue.crane&&camera.aspect<1.35&&cue.eye[1]>=12)desired.sub(target).multiplyScalar(Math.min(1.65,1.35/camera.aspect)).add(target);
   // Cut, rather than swing through the floor, when the next shot looks the other way.
   const fresh=cue&&shot!==cue.start,ahead=ray.copy(target).sub(desired).setY(0).normalize(),facing=shift.copy(controls.target).sub(camera.position).setY(0).normalize(),cut=fresh&&(cue.cut||ahead.dot(facing)<-.15),here=cue?cue.start:null;
   // The guest's own angle lasts for the whole drive, or until the ceremony moves on to another shot.
   if(here!==shot)moved=true;if(manual&&moved&&!holding&&(here!==shot&&(!cue||shot===null||step>500)||performance.now()-lastTouch>4000))manual=false;shot=here;
   const along=cue?0:state.ride.run||0,start=along&&along!==beside;beside=along;
   const jump=!initialized||cut||start||Math.abs(elapsed-lastElapsed)>500;
   // Travel with the car first and ease only the framing, or the camera trails and the car slides out of view.
   if(!cue&&riding&&(manual||!jump)){shift.set(p.x-riding.x,0,p.z-riding.z);camera.position.add(shift);controls.target.add(shift);
    if(manual){owed+=Math.atan2(Math.sin(p.heading-riding.heading),Math.cos(p.heading-riding.heading));const turn=owed*(jump?1:1-Math.exp(-delta/600));owed-=turn;for(const v of [camera.position,controls.target]){v.x-=p.x;v.z-=p.z;v.applyAxisAngle(up,turn);v.x+=p.x;v.z+=p.z;}}}
   riding=cue?null:{x:p.x,z:p.z,heading:p.heading};
   if(manual&&!cue)zoomOnCar();
   if(manual)keepInView(cue?anchor.set(...cue.look):anchor.set(p.x,2,p.z),42);
   else{camera.position.lerp(desired,jump?1:1-Math.exp(-delta/690));controls.target.lerp(target,jump?1:1-Math.exp(-delta/530));}
   // Close shots come nearer than a guest's own zoom may.
   controls.minDistance=Math.min(8,desired.distanceTo(target)*.9);camera.lookAt(controls.target);}
  initialized=true;lastElapsed=elapsed;updating=true;controls.update();updating=false;draw();
 }
 // Orbiting while paused draws at most once per frame; while playing, the journey already does.
 function controlsChange(){if(updating||(follow&&!manual)||disposed||!shown||cameraAnimation||performance.now()-lastCall<60)return;cameraAnimation=requestAnimationFrame(glide);}
 function glide(){cameraAnimation=0;if(disposed||!shown||(follow&&!manual))return;updating=true;const moved=controls.update();if(!follow)keepInView();else zoomOnCar();updating=false;draw();if(moved)controlsChange();}
 controls.addEventListener('change',controlsChange);controls.addEventListener('start',()=>{holding=true;});controls.addEventListener('end',()=>{holding=false;lastTouch=performance.now();});
 // A tap is not a drag: only take over once the finger has really moved.
 const pressed=event=>{press={x:event.clientX,y:event.clientY};},dragged=event=>{if(holding&&press&&(manual||Math.hypot(event.clientX-press.x,event.clientY-press.y)>5))takeOver();};renderer.domElement.addEventListener('pointerdown',pressed);renderer.domElement.addEventListener('pointermove',dragged);
 // The wheel scrolls the invitation; zoom with Ctrl held, or freely in full screen.
 const wheel=event=>{controls.enableZoom=Boolean(event.ctrlKey||event.metaKey||document.fullscreenElement||host.closest('.wm-fullscreen-open'));if(controls.enableZoom)takeOver();},wheeled=()=>{controls.enableZoom=true;};host.addEventListener('wheel',wheel,{capture:true,passive:true});host.addEventListener('wheel',wheeled,{passive:true});
 const lost=event=>{event.preventDefault();onError?.(new Error('WebGL context lost'));};renderer.domElement.addEventListener('webglcontextlost',lost);
 // Let the graphics driver prepare the shaders in the background, so that neither the first frame nor a new
 // shot has to wait for them. A slow driver is not waited for long.
 const intact=()=>{if(renderer.getContext().isContextLost())throw Error('WebGL context lost');};
 await pause();await Promise.race([renderer.compileAsync(scene,camera),new Promise(done=>setTimeout(done,3000))]).catch(()=>{});intact();
 // Then draw every shape and surface once, a single pixel each and in small portions: whatever appears for
 // the first time later on is already on the graphics card.
 const SOLO=31,known=new Set();
 function onePerSurface(){const surfaces=new Set(),list=[];scene.traverse(part=>{if(!part.material)return;const surface=part.material.uuid+(part.isInstancedMesh?part.instanceColor?2:1:0);if(surfaces.has(surface)&&known.has(part.geometry.uuid))return;surfaces.add(surface);known.add(part.geometry.uuid);list.push(part);});return list;}
 function drawOnce(list,lit,time){const began=performance.now(),before=spot.visible,hidden=[],lights=[hemi,sun,spot];scene.traverse(object=>{if(!object.visible){hidden.push(object);object.visible=true;}});spot.visible=lit;for(const light of lights)light.layers.enable(SOLO);camera.layers.set(SOLO);renderer.setScissorTest(true);renderer.setScissor(0,0,1,1);
  do{const part=list.shift(),culled=part.frustumCulled;part.frustumCulled=false;part.layers.enable(SOLO);renderer.render(scene,camera);part.layers.disable(SOLO);part.frustumCulled=culled;}while(list.length&&performance.now()-began<time);
  for(const object of hidden)object.visible=false;spot.visible=before;for(const light of lights)light.layers.disable(SOLO);camera.layers.set(0);renderer.setScissorTest(false);}
 for(const list=onePerSurface();list.length;await pause())drawOnce(list,false,9);
 intact();
 // The spotlight comes on a minute and a half into the film. What it shines on is prepared while the film is
 // already running: one surface before every fourth picture, which then covers it.
 {const asked=onePerSurface().filter(part=>part.material.isMeshStandardMaterial),ready=[];let turn=0,since=0;
  rehearse=()=>{if(spot.visible||++turn%4)return;const now=performance.now();if(asked.length){const part=asked.shift();spot.visible=true;renderer.compile(part,camera,scene);spot.visible=false;ready.push(part);since=now;}else if(now-since>3000){drawOnce(ready,true,0);if(!ready.length)rehearse=null;}};}
 const observer=new ResizeObserver(()=>{size();if(shown)render(lastFrame);});observer.observe(host);
 size();camera.position.set(50,50,50);
 return {render,zoom(factor){takeOver();camera.position.sub(controls.target).multiplyScalar(factor).clampLength(controls.minDistance,controls.maxDistance).add(controls.target);updating=true;controls.update();updating=false;if(!follow)onOrbit?.();render(lastFrame);},setVisible(value){shown=value;if(value){size();render(lastFrame);}},setCamera(mode){manual=false;follow=mode==='follow';initialized=false;if(follow)render(lastFrame);else overview();},focus(side){follow=manual=false;const site=procession.sites[side],look=site.loc(34,0),eye=site.loc(-22,132);controls.target.set(look[0],2,look[1]);camera.position.set(eye[0],96,eye[1]);if(camera.aspect<1.35)camera.position.sub(controls.target).multiplyScalar(Math.min(1.65,1.35/camera.aspect)).add(controls.target);controls.update();render(lastFrame);},dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(cameraAnimation);observer.disconnect();host.removeEventListener('wheel',wheel,{capture:true});host.removeEventListener('wheel',wheeled);controls.dispose();renderer.domElement.removeEventListener('webglcontextlost',lost);const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);for(const mat of Array.isArray(object.material)?object.material:object.material?[object.material]:[]){materials.add(mat);for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);}});geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();}};
}
