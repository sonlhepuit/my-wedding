/* The show's WebGL programs. PLATE puts one photo in the garden, with the names standing out of the wall. PAPER is the
   white wall behind a page of prints. LENS joins two pictures and adds focus, blossoms near the lens, the veil and grain. */
(function(root){
'use strict';
const SIDE=root.WeddingShowFilm.SIDE.toFixed(6),WIDTH=(1+2*root.WeddingShowFilm.SIDE).toFixed(6);
const VERTEX=`#version 300 es
in vec2 p;out vec2 s;void main(){s=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const HEAD=`#version 300 es
precision highp float;
in vec2 s;out vec4 o;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
// Low sun through a tall window, with eucalyptus moving in front of it (photos/light.webp). Returns how much light reaches a spot of the wall.
const SUN=`
uniform sampler2D uLight;uniform float uTime;
float sunlight(vec2 u){
 u=vec2((u.x-.5)*.82+.52,(u.y+.22)*.82);                              // phones also see the wall above the photo
 vec2 sway=vec2(sin(uTime*.55+u.y*5.)+.45*sin(uTime*1.13+u.x*9.),.7*sin(uTime*.41+u.x*6.));
 float near=texture(uLight,u+sway*.0011).r,far=texture(uLight,u-sway*.0024+vec2(.004*sin(uTime*.19),0.)).g,pane=texture(uLight,u).b;
 return (.46+.54*pane)*(1.-.80*near)*(1.-.52*far);
}
vec3 lit(vec3 c,float sun){return c*mix(vec3(.872,.877,.887),vec3(1.066,1.050,1.022),sun);}
`;
const PLATE=HEAD+SUN+`
uniform sampler2D uPhoto,uClose,uMap,uWide,uWords,uGarden;
uniform vec4 uCam,uRect,uBox,uSet; // uSet: has photo, has close-up, stands in the garden, light on the wall
uniform vec4 uMove;                // sideways and vertical shift, how far the letters stand out, how low the sun is
vec2 wide(vec2 q){return vec2((q.x+${SIDE})/${WIDTH},q.y);}
float inside(vec2 q,float f){vec2 d=min(q,1.-q);return smoothstep(0.,f,min(d.x,d.y));}
vec2 mapAt(vec2 q){return mix(texture(uGarden,wide(q)).rg*uSet.z,texture(uMap,clamp(q,.002,.998)).rg,inside(q,.02)*uSet.x);}
void main(){
 vec2 uv=uCam.xy+(s-.5)*uCam.zw,q=uv;
 for(int i=0;i<4;i++)q=uv+uMove.xy*(mapAt(q).g-.5);
 vec2 m=mapAt(q);float flowers=smoothstep(.15,.65,textureLod(uGarden,wide(q),1.).r)*uSet.z;
 vec3 c=texture(uWide,wide(q)).rgb;
 c=mix(c,texture(uPhoto,clamp(q,0.,1.)).rgb,inside(q,.03)*uSet.x);
 vec2 r=(q-uRect.xy)/uRect.zw;c=mix(c,texture(uClose,clamp(r,0.,1.)).rgb,inside(r,.04)*uSet.y);
 vec2 wall=uv-uMove.xy*.5;float sun=sunlight(wide(wall)),free=1.-m.r;
 // letters of the wall's own plaster: they catch the sun on one side and throw a long shadow on the other
 vec2 t=(wall-uBox.xy)/uBox.zw;float up=uMove.z;
 if(up>.001&&t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.){
  vec2 size=vec2(uBox.z,uBox.w*1.5),L=normalize(vec2(.80,-.60));     // towards the sun, up and to the right
  float em=uMove.w,face=textureLod(uWords,t,max(0.,log2(uCam.w*1.1/size.x))).a,thrown=0.,grain=hash(s*613.)/18.;
  // a long, soft shadow that melts away, and a short one where the letter meets the wall
  for(int i=0;i<18;i++){float k=float(i)/18.+grain;thrown+=textureLod(uWords,t+L*k*em*.30*up/size,2.4+k*3.6).a*(1.-k);}
  thrown=1.-exp(-thrown/18.*3.1);float contact=textureLod(uWords,t+L*em*.022*up/size,3.4).a;
  float shade=(thrown*.50+contact*.32)*(1.-face)*(.70+.30*sun);
  c*=1.-shade*free*up*vec3(.97,.94,.88);
  vec2 b=L*em*.010/size;float edge=textureLod(uWords,t-b,2.).a-textureLod(uWords,t+b,2.).a;   // + on the side away from the sun
  c=mix(c,vec3(.995,.990,.980)*(.965+.035*sun),face*free*up*.93);c*=1.-max(edge,0.)*face*free*up*.13;
 }
 c=mix(c,lit(c,sun),uSet.w*(free*.92+.08));
 o=vec4(c,max(m.g,flowers));
}`;
const PAPER=HEAD+SUN+`
uniform float uAspect;uniform vec4 uPrint[3];
float box(vec2 p,vec4 r){vec2 c=(r.xy+r.zw*.5)*vec2(uAspect,1.),h=r.zw*.5*vec2(uAspect,1.),d=abs(p-c)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}
void main(){
 vec2 p=s*vec2(uAspect,1.);vec3 c=vec3(.925,.922,.915)-.03*s.y;float dark=0.;
 for(int i=0;i<3;i++)if(uPrint[i].z>0.&&uPrint[i].w>0.){
  float lift=box(p+vec2(.022,-.030),uPrint[i]),near=box(p+vec2(.003,-.004),uPrint[i]);
  dark=max(dark,(.34*smoothstep(.055,-.045,lift)+.20*smoothstep(.010,-.004,near))*smoothstep(.0,.16,uPrint[i].w));}
 c*=1.-dark*vec3(.98,.94,.88);
 o=vec4(lit(c,sunlight(vec2((s.x-.5)*uAspect/1.7778+.52,s.y))),.5);
}`;
const LENS=HEAD+`
uniform sampler2D uA,uB,uGarden,uBloom;
uniform float uAspect,uTime,uMix,uHeight,uCurtain,uSweep,uTall,uSheer,uFlood;
uniform vec3 uLensA,uLensB;uniform vec4 uNear;uniform float uTravel;
float cloud(vec2 p){return noise(p)*.55+noise(p*2.1+7.)*.3+noise(p*4.3+3.)*.15;}
float coc(float d,vec3 lens){return d>lens.x?(d-lens.x)*2.*lens.y:(lens.x-d)*2.*lens.z;}
vec3 look(sampler2D S,vec3 lens,float veil){
 vec2 uv=vec2(s.x,1.-s.y);float R=max(max(lens.y,lens.z),veil);
 vec4 mid=textureLod(S,uv,0.);if(R<.0007)return mid.rgb;
 float own=max(coc(mid.a,lens),veil),lod=max(0.,log2(R*uHeight*.30)),total=1.,turn=hash(s*731.)*6.283;vec3 sum=mid.rgb;
 for(int i=0;i<20;i++){
  float r=sqrt((float(i)+.6)/20.)*R,a=float(i)*2.39996+turn;vec4 x=textureLod(S,uv+vec2(cos(a)/uAspect,sin(a))*r,lod);
  float reach=max(coc(x.a,lens),veil);if(x.a<mid.a)reach=min(reach,own*2.);
  float w=clamp((reach-r)/(R*.22)+.5,0.,1.);sum+=mix(sum/total,x.rgb,w);total+=1.;
 }
 return sum/total;
}
/** One width of tulle between two edges. x: how much of the light behind it is lost, y: how bright the cloth is. */
vec2 tulle(vec2 p,float left,float right,float pleats,float seed,float dense){
 float w=right-left,u=(p.x-left)/w;if(u<=0.||u>=1.||w<.01)return vec2(0.,1.);
 float y=p.y,t=uTime;
 float drift=(noise(vec2(u*pleats*.30+seed,y*.9-t*.10))-.5)*2.1+(noise(vec2(u*pleats*.8+seed*3.,y*1.7+t*.13))-.5)*.75;
 float a=6.28318*(u*pleats+drift),b=a*2.31+seed*5.+(noise(vec2(u*9.+seed,y*2.6+t*.08))-.5)*3.;
 float gather=pleats/w;                                              // drawn together, the folds stand steeper
 float slope=(cos(a)+.62*cos(b)*(.55+.45*noise(vec2(u*pleats*.5,y*1.3+seed))))*gather*.105;
 float path=sqrt(1.+slope*slope),lost=1.-exp(-dense*(.50*path+.10*gather*.4));
 float hem=smoothstep(.022*1.4/w,.0,min(u,1.-u))*.5;
 float edge=smoothstep(0.,.006/w,u)*smoothstep(1.,1.-.006/w,u);
 float bright=.955+.075*slope/path-.045*(1.-1./path);
 return vec2(min(.985,lost+hem*.35)*edge,bright);
}
void main(){
 vec2 p=s*vec2(uAspect,1.);
 // ---- the veil: which cloth hangs here, and how much of the picture it hides
 vec2 cloth=vec2(0.,1.);float cut=0.;
 if(uCurtain<1.){
  float lag=clamp(uCurtain*1.28-.28*(1.-pow(1.-s.y,1.6)),0.,1.),k=lag*lag*(3.-2.*lag),sway=(noise(vec2(s.y*2.2,uTime*.22))-.5)*.05;
  float meet=uTall>.5?.07:.5,gone=-.16-.10*uAspect*k;                // where the two widths overlap: never over a face
  float left=mix(uAspect*(meet+.055),gone,k),right=mix(uAspect*(1.055-meet),gone,k),n=uTall>.5?11.:21.;
  float words=uTall>.5?smoothstep(.56,.68,s.y)*.8:smoothstep(.56,.34,s.x),thick=uSheer*mix(1.,2.5,words);
  vec2 l=tulle(p,-.30-.3*k,left+sway,max(3.,n*meet),1.7,thick),r=tulle(vec2(uAspect-p.x,p.y),-.30-.3*k,right-sway*.8,n*(1.-meet),8.3,thick);
  cloth.x=1.-(1.-l.x)*(1.-r.x);cloth.y=(l.y*l.x+r.y*r.x)/max(l.x+r.x,1e-3);
 }
 float mixing=uMix;
 if(uSweep>0.){
  float w=uAspect*1.15+.35,lag=.10*sin(s.y*2.6+.4)-.12*s.y,k=uSweep*uSweep*(3.-2.*uSweep),left=mix(uAspect+.25,-w-.30,k)+lag*uAspect*.6+(noise(vec2(s.y*2.,uTime*.4))-.5)*.08;
  float u=(p.x-left)/w;cloth=tulle(p,left,left+w,uTall>.5?6.:11.,4.4,1.05+3.4*exp(-pow((u-.5)*3.6,2.)));
  mixing=smoothstep(.40,.60,u);
 }
 float haze=cloth.x*.0075;
 vec3 c=mixing<1.?look(uA,uLensA,haze):vec3(0.);
 if(mixing>0.){
  vec3 b=look(uB,uLensB,haze);
  if(mixing>=1.)c=b;else if(uSweep>0.)c=mix(c,b,mixing);else if(uFlood>.5){
   // the sun comes in from the window's side until only light is left, and the next picture stands in it
   float x=clamp(mixing*1.5-.5*(1.-s.x)*.8-.06*cloud(s*2.+uTime*.05),0.,1.),k=abs(x*2.-1.);k=k*k*(3.-2.*k);
   vec3 day=vec3(1.,.993,.978),seen=x<.5?c:b;c=mix(day,mix(1.-(1.-seen)*(1.-(1.-k)*.85),seen,k),k);
  }else{
   // they come out of the light: the dissolve drifts like mist, and the garden, the same in both, stays put
   float w=cloud((s-.5)*vec2(uAspect,1.)*1.7+vec2(uTime*.03,-uTime*.05))*.62+(1.-s.y)*.16,m=smoothstep(w-.02,w+.24,mixing*1.04);
   c=mix(c,b,m)+vec3(1.,.985,.96)*m*(1.-m)*.30;
  }
 }
 // ---- blossoms and leaves so near the lens that only their colour is left
 for(int i=0;i<2;i++){
  vec2 n=i==0?uNear.xy:uNear.zw;if(n.x<=.004||uTall>.5)continue;
  float side=n.y,big=.26,x=(side>0.?1.-s.x:s.x)*uAspect,y=1.-s.y;   // from the corner, in screen heights
  vec2 g=vec2(.175+x*big*.5625-(uTravel-.5)*.045+.003*sin(uTime*.23),.955-y*big+(1.-n.x)*.05);
  float a=0.;vec3 col=vec3(0.);
  for(int j=0;j<12;j++){float r=sqrt((float(j)+.5)/12.)*.0125,t=float(j)*2.39996;vec2 at=g+vec2(cos(t)*.5625,sin(t))*r;float w=textureLod(uGarden,at,1.6).r;a+=w;col+=textureLod(uBloom,at,1.6).rgb*w;}
  col/=max(a,.001);a/=12.;
  float reach=length(vec2(x*.95,y*1.5));
  c=mix(c,mix(col*1.15,vec3(.93,.94,.90),.34),smoothstep(.18,.80,a)*smoothstep(.62,.30,reach)*n.x);
 }
 // ---- light: whites glow a little, corners fall off a little
 vec2 uv=vec2(s.x,1.-s.y);vec3 glow=(textureLod(uB,uv+vec2(.012,.016),5.).rgb+textureLod(uB,uv+vec2(-.012,.016),5.).rgb+textureLod(uB,uv+vec2(.012,-.016),5.).rgb+textureLod(uB,uv+vec2(-.012,-.016),5.).rgb)*.25;
 c=mix(c,1.-(1.-c)*(1.-glow*.55),.17);
 c=c*1.048;c=mix(c,1.-exp(-(c-.80)*5.)*.2,step(.80,c));            // a soft shoulder keeps the satin from burning out
 vec2 v=(s-vec2(.54,.46))*vec2(min(uAspect,1.7)/1.7,1.);c*=1.-.045*smoothstep(.40,1.,length(v)*1.3);
 // ---- the cloth itself, lit from the window behind it
 if(cloth.x>0.){
  float sun=1.+.03*s.x-.03*s.y;vec3 white=min(vec3(1.030,1.024,1.012)*cloth.y*sun,vec3(1.));
  float weave=(hash(floor(gl_FragCoord.xy*.5))-.5)*.010;c=mix(c,white+weave,cloth.x);
 }
 c+=(hash(s*917.+fract(uTime)*61.)-.5)*.014;                        // fine grain, also hides banding on the wall
 o=vec4(c,1.);
}`;
root.WeddingShowShaders={VERTEX,PLATE,PAPER,LENS};
})(window);
