import * as THREE from './vendor/three/three.bundle.min.js?v=procession-10';
// The scene brings its own choreography, so a page kept open or cached from an earlier
// release never pairs an old wedding-journey.js with this file.
import './wedding-journey.js?v=procession-10';
import {createVehicle,createVenue,createTree,createBuilding,createWalker,createCrowd,createCeremony,createConfetti,createGown,createBouquet,createFireworks} from './wedding-scene-models.js?v=procession-10';

export async function createWeddingScene(host,{onError,onOrbit}={}){
 const response=await fetch(new URL('./wedding-scene.json?v=procession-10',import.meta.url));if(!response.ok)throw Error('Scene unavailable');const data=await response.json();
 const mobile=matchMedia('(pointer:coarse)').matches,reduced=matchMedia('(prefers-reduced-motion:reduce)');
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
 const labels=[],stageBoards={};
 function sign(text,color='#672334'){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#fffaf0';ctx.beginPath();ctx.roundRect(3,3,762,122,35);ctx.fill();ctx.strokeStyle='#c3a267';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle=color;ctx.font='600 38px Georgia, serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,384,65);const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthTest:false,transparent:true,fog:false,toneMapped:false}));sprite.scale.set(47,7.8,1);sprite.renderOrder=20;return sprite;}
 for(const side of ['groom','bride']){const home=data.homes[side],venue=createVenue(THREE,{side,title:home.title,layout});venue.position.copy(point(home.position));venue.rotation.y=home.rotation||0;scene.add(venue);stageBoards[side]=venue.getObjectByName('Ngày cưới');const label=sign(side==='groom'?'NHÀ CHÚ RỂ · LỄ THÀNH HÔN':'NHÀ CÔ DÂU · LỄ VU QUY');label.position.copy(venue.position).add(new THREE.Vector3(0,24,0));scene.add(label);labels.push(label);}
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
 const colors=['#fff7e7','#8e9d95','#aa7780','#b9aca2','#697a85','#d4bca1','#a4ada6','#b98c8c','#c5bcad','#7c8a95'];
 const vehicles=procession.fleet.map((v,i)=>{const model=createVehicle(THREE,{kind:v.kind,color:colors[i]});model.scale.setScalar(v.kind==='coach'?1.45:i===0?1.8:1.65);scene.add(model);return model;});
 const opening=procession.frame(0).actors;
 const couple=['groom','bride'].map(kind=>{const model=createWalker(THREE,{kind});model.scale.setScalar(1.45);scene.add(model);return model;});
 const crowd=createCrowd(THREE,opening.slice(2));scene.add(crowd.group);
 const ceremony=createCeremony(THREE,layout);ceremony.group.position.copy(point(data.homes.groom.position));ceremony.group.rotation.y=data.homes.groom.rotation||0;scene.add(ceremony.group,ceremony.toast);
 const gown=createGown(THREE);scene.add(gown.group);
 const bouquet=createBouquet(THREE);bouquet.group.scale.setScalar(1.3);scene.add(bouquet.group);
 const fireworks=createFireworks(THREE,procession.fireworks);fireworks.points.position.copy(ceremony.group.position);fireworks.points.rotation.y=ceremony.group.rotation.y;scene.add(fireworks.points);
 const confetti=createConfetti(THREE,procession.bursts);scene.add(confetti.group);
 // Local relatives are already at the tables of both homes in every scene.
 let hall=null;for(const site of Object.values(procession.sites)){const guests=procession.localGuests(),seated=createCrowd(THREE,guests,{fixed:true});const states=guests.map(g=>{const p=site.at(g.x,g.z);return {visible:true,x:p[0],y:.5,z:p[1],heading:g.heading+site.rotation,sit:1};});seated.update(states);scene.add(seated.group);if(site.side==='groom')hall={seated,guests,base:states,states:states.map(p=>({...p})),active:false,skip:false};}
 // The guests at the groom's tables only move for the toast; at half rate that is plenty.
 function toastHall(elapsed,jumped){const now=elapsed>304700&&elapsed<312000;if(!now&&!hall.active)return;hall.skip=!hall.skip;if(now&&hall.active&&hall.skip&&!jumped)return;hall.active=now;hall.states.forEach((p,i)=>{const b=hall.base[i],c=procession.cheerAt(elapsed,(i*83)%450);p.x=b.x+Math.sin(b.heading)*.35*c.stand;p.z=b.z+Math.cos(b.heading)*.35*c.stand;p.heading=b.heading+procession.turnToStage(hall.guests[i].heading,hall.guests[i].x,hall.guests[i].z)*c.stand;p.sit=1-c.stand;p.raise=c.raise;p.drink=c.drink;p.hold=c.hold;});hall.seated.update(hall.states,0,false);}
 // While her father leads the bride out, the hall dims and one spotlight follows them.
 const spot=new THREE.SpotLight('#ffeccb',0,0,.12,.55,0),beamShape=new THREE.CylinderGeometry(.06,1,1,30,1,true),shade=[];for(let i=0;i<beamShape.attributes.position.count;i++){const v=beamShape.attributes.position.getY(i)>0?1:0;shade.push(v,v*.9,v*.72);}beamShape.setAttribute('color',new THREE.Float32BufferAttribute(shade,3));
 const beam=new THREE.Mesh(beamShape,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}));beam.renderOrder=5;spot.visible=beam.visible=false;scene.add(spot,spot.target,beam);
 const daylight={hemi:hemi.intensity,sun:sun.intensity,sky:new THREE.Color('#f1ece1'),dusk:new THREE.Color('#4d4048'),night:new THREE.Color('#171634')},up=new THREE.Vector3(0,1,0),ray=new THREE.Vector3(),board=stageBoards.bride;
 let dimmed=false;
 function lightStage(light,night){const level=light?.level||0;if(!level&&!night&&!dimmed)return;dimmed=level>0||night>0;spot.visible=beam.visible=level>0;hemi.intensity=daylight.hemi*(1-.66*level)*(1-.8*night);sun.intensity=daylight.sun*(1-.8*level)*(1-.93*night);scene.background.copy(daylight.sky).lerp(daylight.dusk,level).lerp(daylight.night,night);scene.fog.color.copy(scene.background);board?.material.color.setScalar(1-.5*level);if(!level)return;
  spot.position.set(...light.from);spot.target.position.set(light.x,light.y+1,light.z);spot.target.updateMatrixWorld();ray.copy(spot.position).sub(spot.target.position);const reach=ray.length();spot.angle=Math.atan(light.radius/reach);spot.intensity=3.3*level;
  beam.quaternion.setFromUnitVectors(up,ray.normalize());beam.position.copy(spot.position).addScaledVector(ray,-reach/2);beam.scale.set(light.radius,reach,light.radius);beam.material.opacity=.075*level;}
 // The fleet shares one instanced mesh per part and paint, instead of ~30 draws per vehicle.
 const fleetParts=new Map(),inverse=new THREE.Matrix4(),partMatrix=new THREE.Matrix4();
 vehicles.forEach((car,index)=>{car.updateMatrixWorld(true);const wheels=new Set(car.userData.wheels),people=new Set([car.userData.groom,car.userData.bride]),taken=[];
  (function collect(object,anchor){if(people.has(object))return;if(wheels.has(object))anchor=object;if(object.isMesh&&!object.material.map){const key=object.geometry.uuid+object.material.uuid;if(!fleetParts.has(key))fleetParts.set(key,{geometry:object.geometry,material:object.material,parts:[]});inverse.copy(anchor.matrixWorld).invert().multiply(object.matrixWorld);
    for(let i=0;i<(object.isInstancedMesh?object.count:1);i++){const local=inverse.clone();if(object.isInstancedMesh){object.getMatrixAt(i,partMatrix);local.multiply(partMatrix);}fleetParts.get(key).parts.push({index,anchor,local});}taken.push(object);}
   for(const child of object.children)collect(child,anchor);})(car,car);
  taken.forEach(object=>object.removeFromParent());});
 for(const batch of fleetParts.values()){batch.mesh=new THREE.InstancedMesh(batch.geometry,batch.material,batch.parts.length);batch.mesh.frustumCulled=false;batch.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);scene.add(batch.mesh);}
 const frustum=new THREE.Frustum(),viewMatrix=new THREE.Matrix4(),carSphere=new THREE.Sphere(new THREE.Vector3(),9);
 function drawFleet(){camera.updateMatrixWorld();frustum.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  const seen=vehicles.map(car=>{carSphere.center.copy(car.position);const visible=frustum.intersectsSphere(carSphere);if(visible)car.updateMatrixWorld(true);return visible;});
  for(const {mesh,parts} of fleetParts.values()){let count=0;for(const part of parts)if(seen[part.index])mesh.setMatrixAt(count++,partMatrix.multiplyMatrices(part.anchor.matrixWorld,part.local));mesh.count=count;mesh.visible=count>0;mesh.instanceMatrix.needsUpdate=true;}}
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=64;shadowCanvas.height=64;const shadowContext=shadowCanvas.getContext('2d'),gradient=shadowContext.createRadialGradient(32,32,3,32,32,31);gradient.addColorStop(0,'#3b30284a');gradient.addColorStop(1,'#3b302800');shadowContext.fillStyle=gradient;shadowContext.fillRect(0,0,64,64);const shadowTexture=new THREE.CanvasTexture(shadowCanvas);const vehicleShadows=new THREE.InstancedMesh(new THREE.PlaneGeometry(5.8,12),new THREE.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}),10);vehicleShadows.renderOrder=1;scene.add(vehicleShadows);
 const convoyBadge=sign('ĐOÀN XE ĐÓN DÂU');convoyBadge.scale.set(27,4.5,1);scene.add(convoyBadge);
 let cameraAnimation=0,updating=false;let follow=true,shown=true,disposed=false,lastElapsed=0,initialized=false;let lastFrame={elapsed:0,phase:'out',selected:'groom'};const desired=new THREE.Vector3(),target=new THREE.Vector3(),shift=new THREE.Vector3();let riding=null,shot=null;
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
 function draw(){const near=Math.max(.5,Math.min(60,camera.position.y*.12)),away=camera.position.distanceTo(controls.target);if(Math.abs(near-camera.near)>camera.near*.1){camera.near=near;camera.updateProjectionMatrix();}scene.fog.near=Math.max(900,away*1.5);scene.fog.far=scene.fog.near*3.6;drawFleet();renderer.render(scene,camera);}
 // Draw as often as the screen allows. If the device falls behind, trade sharpness first,
 // then settle at a steady half rate rather than stuttering.
 const fullRatio=renderer.getPixelRatio(),levels=[[fullRatio,11],[Math.min(fullRatio,1),11],[Math.min(fullRatio,.8),11],[Math.min(fullRatio,.8),26]];
 let level=0,lastEncore=0,lastCall=0,lastDraw=0,frames=0,total=0,calm=0,recoveries=0;
 function setLevel(value){level=value;calm=0;renderer.setPixelRatio(levels[level][0]);host.dataset.quality=String(level);}
 function pace(now){const gap=now-lastCall;lastCall=now;if(gap>250){frames=total=0;return;}total+=gap;if(++frames<45)return;const average=total/frames;frames=total=0;if(average>24&&level<levels.length-1)setLevel(level+1);else if(average<18.5&&level&&recoveries<2&&++calm>=14){recoveries++;setLevel(level-1);}else if(average>=18.5)calm=0;}
 function render(frame){lastFrame=frame;if(disposed||!shown)return;const elapsed=frame.elapsed||0,encore=frame.encore||0;const now=performance.now(),step=Math.abs(elapsed-lastElapsed),running=initialized&&(step>0?step<500:encore!==lastEncore);
  // The fireworks after the end can go on for as long as the guest watches: half rate spares the battery.
  if(running){if(step>0)pace(now);if(now-lastDraw<(step>0?levels[level][1]:26))return;}lastEncore=encore;const delta=Math.min(100,now-lastDraw);lastDraw=now;let lead;
  const state=procession.frame(elapsed);host.dataset.stage=state.stage;host.dataset.fleetCount=String(state.fleetCount);
  vehicles.forEach((car,i)=>{const p=state.vehicles[i];car.position.set(p.x,.24,p.z);car.rotation.y=p.heading;car.userData.setPassengers?.(p.passengers);for(const wheel of car.userData.wheels||[])wheel.rotation.x=p.moving?elapsed*.004:0;dummy.position.set(p.x,.22,p.z);dummy.rotation.set(-Math.PI/2,0,-p.heading);dummy.scale.set(i===4||i===5||i===8||i===9?1.2:1,i===4||i===5||i===8||i===9?1.3:1,1);dummy.updateMatrix();vehicleShadows.setMatrixAt(i,dummy.matrix);if(i===0)lead={p,car,f:p};});
  couple.forEach((person,i)=>{const p=state.actors[i];person.visible=p.visible;if(!p.visible)return;person.position.set(p.x,p.y,p.z);person.rotation.y=p.heading;person.userData.walk(elapsed,p.walking&&!reduced.matches);person.userData.gesture(p.raise,p.bow,p.drink);});
  toastHall(elapsed,!running);ceremony.update(state.ritual,state.actors,hall.active?hall.states:[]);if(!reduced.matches)confetti.update(elapsed);
  gown.update(state.gown);lightStage(state.spotlight,state.night);bouquet.update(state.bouquet);fireworks.update(elapsed+encore,renderer.domElement.height/(2*Math.tan(camera.fov*Math.PI/360)));controls.maxPolarAngle=Math.PI*(state.camera?.crane&&follow?.56:.46);
  crowd.update(state.actors.slice(2),reduced.matches?0:elapsed);
  vehicleShadows.instanceMatrix.needsUpdate=true;
  convoyBadge.position.copy(lead.car.position).add(new THREE.Vector3(0,10.5,0));placeLabel(convoyBadge,180,Infinity);labels.forEach(label=>placeLabel(label,120,label.userData.maximum||Infinity));
  if(follow){const p=lead.p,cue=state.camera,sin=Math.sin(p.heading),cos=Math.cos(p.heading);
   // On the road, look back from ahead of the wedding car so the whole convoy is in view.
   const tall=Math.max(0,Math.min(1,(1.35-camera.aspect)/.5));
   // The caption and controls leave a small window, smallest on phones: step back and aim higher for close shots.
   if(cue){target.set(...cue.look);desired.set(...cue.eye);if(cue.back>1){const share=.35+.65*tall;desired.sub(target).multiplyScalar(1+(cue.back-1)*share).add(target);target.y+=1.3*share;desired.y+=1.3*share;}}else{
    // A tall phone frame looks from further ahead and higher, so the cars line up down the screen.
    const mix=(a,b)=>a+(b-a)*tall,ahead=mix(30,58),beside=mix(34,31),behind=mix(20,17);
    target.set(p.x-sin*behind,2.5,p.z-cos*behind);desired.set(p.x+sin*ahead+cos*beside,mix(30,54),p.z+cos*ahead-sin*beside);}
   // Narrow screens need a little more distance to keep the same width in frame.
   if(cue&&!cue.crane&&camera.aspect<1.35&&cue.eye[1]>=12)desired.sub(target).multiplyScalar(Math.min(1.65,1.35/camera.aspect)).add(target);
   // Cut, rather than swing through the floor, when the next shot looks the other way.
   const fresh=cue&&shot!==cue.start,ahead=ray.copy(target).sub(desired).setY(0).normalize(),facing=shift.copy(controls.target).sub(camera.position).setY(0).normalize(),cut=fresh&&ahead.dot(facing)<-.15,here=cue?cue.start:null;
   // The guest's own angle lasts for the whole drive, or until the ceremony moves on to another shot.
   if(here!==shot)moved=true;if(manual&&moved&&!holding&&(here!==shot&&(!cue||shot===null||step>500)||performance.now()-lastTouch>4000))manual=false;shot=here;
   const jump=!initialized||cut||Math.abs(elapsed-lastElapsed)>500;
   // Travel with the car first and ease only the framing, or the camera trails and the car slides out of view.
   if(!cue&&riding&&(manual||!jump)){shift.set(p.x-riding.x,0,p.z-riding.z);camera.position.add(shift);controls.target.add(shift);
    if(manual){owed+=Math.atan2(Math.sin(p.heading-riding.heading),Math.cos(p.heading-riding.heading));const turn=owed*(jump?1:1-Math.exp(-delta/600));owed-=turn;for(const v of [camera.position,controls.target]){v.x-=p.x;v.z-=p.z;v.applyAxisAngle(up,turn);v.x+=p.x;v.z+=p.z;}}}
   riding=cue?null:{x:p.x,z:p.z,heading:p.heading};
   if(manual&&!cue)zoomOnCar();
   if(manual)keepInView(cue?anchor.set(...cue.look):anchor.set(p.x,2,p.z),42);
   else{camera.position.lerp(desired,jump||reduced.matches?1:1-Math.exp(-delta/690));controls.target.lerp(target,jump||reduced.matches?1:1-Math.exp(-delta/530));}
   camera.lookAt(controls.target);}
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
 const observer=new ResizeObserver(()=>{size();if(shown)render(lastFrame);});observer.observe(host);
 const lost=event=>{event.preventDefault();onError?.(new Error('WebGL context lost'));};renderer.domElement.addEventListener('webglcontextlost',lost);
 size();camera.position.set(50,50,50);
 // Prepare the spotlight's shaders early, so the lights dim without a hitch.
 spot.visible=beam.visible=fireworks.points.visible=true;const warmed=renderer.compileAsync(scene,camera);spot.visible=beam.visible=fireworks.points.visible=false;warmed.catch(()=>{});
 return {render,zoom(factor){takeOver();camera.position.sub(controls.target).multiplyScalar(factor).clampLength(controls.minDistance,controls.maxDistance).add(controls.target);updating=true;controls.update();updating=false;if(!follow)onOrbit?.();render(lastFrame);},setVisible(value){shown=value;if(value){size();render(lastFrame);}},setCamera(mode){manual=false;follow=mode==='follow';initialized=false;if(follow)render(lastFrame);else overview();},focus(side){follow=manual=false;const site=procession.sites[side],look=site.loc(34,0),eye=site.loc(-22,132);controls.target.set(look[0],2,look[1]);camera.position.set(eye[0],96,eye[1]);if(camera.aspect<1.35)camera.position.sub(controls.target).multiplyScalar(Math.min(1.65,1.35/camera.aspect)).add(controls.target);controls.update();render(lastFrame);},dispose(){if(disposed)return;disposed=true;cancelAnimationFrame(cameraAnimation);observer.disconnect();host.removeEventListener('wheel',wheel,{capture:true});host.removeEventListener('wheel',wheeled);controls.dispose();renderer.domElement.removeEventListener('webglcontextlost',lost);const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);for(const mat of Array.isArray(object.material)?object.material:object.material?[object.material]:[]){materials.add(mat);for(const value of Object.values(mat))if(value?.isTexture)textures.add(value);}});geometries.forEach(g=>g.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());renderer.dispose();renderer.domElement.remove();}};
}
