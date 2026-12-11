'use strict';
(function(){
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const angDiff=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d;};
let seed=20261225;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;const R=(a,b)=>a+(b-a)*rnd();
const pickR=a=>a[Math.floor(rnd()*a.length)];
const pick=a=>a[Math.floor(Math.random()*a.length)];
const $=id=>document.getElementById(id);
const isMobile=matchMedia('(pointer: coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent);
$('face').src=window.FACE_URL;$('face2').src=window.FACE_URL;

// ---------- renderer / scene ----------
let renderer;THREE.ColorManagement.legacyMode=false;
const QK='santa3d_quality';let HIGH=(localStorage.getItem(QK)||'high')==='high';
try{renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});}
catch(e){document.body.innerHTML='<p style="color:#fff;padding:20px">이 기기에서 WebGL(3D)을 켤 수 없사옵니다.</p>';return;}
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=0.9;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$('game').appendChild(renderer.domElement);
const cvs=renderer.domElement;
const scene=new THREE.Scene();
const FOGC=0xa294b8;scene.background=new THREE.Color(0x2a3566);scene.fog=new THREE.FogExp2(0x6d6a96,0.0052);
const camera=new THREE.PerspectiveCamera(60,1,0.5,900);
// sunset sky dome
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color(0x141a3a)},mid:{value:new THREE.Color(0x4b3a78)},hor:{value:new THREE.Color(0xe98a4f)},fogc:{value:new THREE.Color(FOGC)},sunDir:{value:new THREE.Vector3(0.75,0.12,0.65).normalize()}},
  vertexShader:'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}',
  fragmentShader:'uniform vec3 top,mid,hor,fogc,sunDir;varying vec3 vD;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){float y=vD.y;vec3 c=mix(hor,mid,smoothstep(0.0,0.22,y));c=mix(c,top,smoothstep(0.18,0.75,y));c=mix(fogc,c,smoothstep(-0.03,0.05,y));float s=max(dot(vD,sunDir),0.);c+=vec3(1.,.6,.35)*(pow(s,8.)*.5+pow(s,200.)*3.);vec2 g=floor(vD.xz/(vD.y+.001)*80.);float st=step(.997,h(g))*smoothstep(.25,.6,y);c+=vec3(st)*1.5;gl_FragColor=vec4(c,1.);}'});
const skyTex=new THREE.TextureLoader().load('textures/sky.jpg');skyTex.encoding=THREE.sRGBEncoding;skyTex.wrapS=THREE.RepeatWrapping;skyTex.anisotropy=8;
const skyPano=new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false});skyPano.color.setScalar(1.15);
const sky=new THREE.Mesh(new THREE.SphereGeometry(800,64,32,0,Math.PI*2,0,Math.PI*0.56),skyPano);sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);
const hemiL=new THREE.HemisphereLight(0x9aa6d8,0x6a5a70,0.3);scene.add(hemiL);
const sun=new THREE.DirectionalLight(0xffa070,1.1);sun.position.set(60,40,50);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:240});sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.03;sun.shadow.radius=3;
scene.add(sun);scene.add(sun.target);
const treeLight=new THREE.PointLight(0xffb060,2.2,55,1.6);treeLight.position.set(0,9,0);scene.add(treeLight);
// post-processing (bloom) + custom tonemap/sRGB output pass
let composer=null,bloom=null;
const OutShader={uniforms:{tDiffuse:{value:null},exposure:{value:0.9}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D tDiffuse;uniform float exposure;varying vec2 vUv;vec3 RRT(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}vec3 aces(vec3 c){const mat3 i=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 o=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c*=exposure/.6;c=i*c;c=RRT(c);c=o*c;return clamp(c,0.,1.);}vec3 srgb(vec3 c){return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}void main(){vec4 t=texture2D(tDiffuse,vUv);vec3 c=srgb(aces(t.rgb));vec2 q=vUv-.5;c*=1.-dot(q,q)*.55;gl_FragColor=vec4(c,1.);}'};
function setupComposer(){const w=innerWidth,h=innerHeight,pr=renderer.getPixelRatio();
  const rt=new THREE.WebGLRenderTarget(w*pr,h*pr,{type:THREE.HalfFloatType,samples:renderer.capabilities.isWebGL2?4:0});
  composer=new TX.EffectComposer(renderer,rt);composer.addPass(new TX.RenderPass(scene,camera));
  bloom=new TX.UnrealBloomPass(new THREE.Vector2(w/2,h/2),0.75,0.5,1.9);composer.addPass(bloom);
  composer.addPass(new TX.ShaderPass(OutShader));}
function applyQuality(){renderer.setPixelRatio(Math.min(devicePixelRatio||1,HIGH?(isMobile?1.6:2):1));
  const ms=HIGH?2048:1024;if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
  if(HIGH&&!composer){try{setupComposer();}catch(e){console.warn('bloom off',e);composer=null;}}
  const qb=document.getElementById('qual');if(qb)qb.textContent=HIGH?'화질: 높음':'화질: 낮음';resize();}
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?72:58;camera.updateProjectionMatrix();
  if(composer){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(w,h);}}
addEventListener('resize',resize);applyQuality();
const skyEnv=(()=>{try{const es=new THREE.Scene();const m=skyMat.clone();m.uniforms.top.value=new THREE.Color(0x46528a);m.uniforms.mid.value=new THREE.Color(0x7a6aa6);m.vertexShader='varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,16),m));{const gp=new THREE.Mesh(new THREE.CircleGeometry(48,32),new THREE.MeshBasicMaterial({color:new THREE.Color(0xd8d4e4).multiplyScalar(0.9)}));gp.rotation.x=-Math.PI/2;gp.position.y=-4;es.add(gp);}for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.BoxGeometry(3,1.5,0.2),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffb060).multiplyScalar(3)}));const a=i/14*TAU;b.position.set(Math.sin(a)*30,-2+Math.random()*4,Math.cos(a)*30);b.lookAt(0,0,0);es.add(b);}
  const pm=new THREE.PMREMGenerator(renderer);const t=pm.fromScene(es,0.02).texture;pm.dispose();return t;}catch(e){console.warn(e);return null;}})();
scene.environment=skyEnv;
const envMap=(()=>{try{const pm=new THREE.PMREMGenerator(renderer);const t=pm.fromScene(new TX.RoomEnvironment(),0.04).texture;pm.dispose();return t;}catch(e){return null;}})();

const mc={};
const L=(c,r=0.85,m=0)=>mc['l'+c+r+m]||(mc['l'+c+r+m]=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}));
const B=c=>mc['b'+c]||(mc['b'+c]=new THREE.MeshBasicMaterial({color:c}));
const E=(c,k)=>{const key='e'+c+'_'+k;if(mc[key])return mc[key];const m=new THREE.MeshBasicMaterial({color:c});m.color.multiplyScalar(k);return mc[key]=m;};
const HDRW=k=>{const m=new THREE.MeshBasicMaterial({color:0xffffff});m.color.setScalar(k);return m;};
const gc={};const geo=(k,f)=>gc[k]||(gc[k]=f());
function mesh(g,m,x,y,z,parent,shadow=true){const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=shadow;if(parent)parent.add(o);return o;}
const BOX=new THREE.BoxGeometry(1,1,1);
// ---------- procedural textures ----------
function ctex(w,h,draw,rx=1,ry=1,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;}
const MAXANI=renderer.capabilities.getMaxAnisotropy();const TL=new THREE.TextureLoader();const NMAP=new Map();
function swapTex(old,n,rm=1,ns=1){if(!old)return;if(rm!==1)old.repeat.multiplyScalar(rm);TL.load('textures/'+n+'.jpg',t=>{old.image=t.image;old.anisotropy=MAXANI;old.generateMipmaps=true;old.minFilter=THREE.LinearMipmapLinearFilter;old.magFilter=THREE.LinearFilter;old.encoding=THREE.sRGBEncoding;old.needsUpdate=true;});
  if(ns>0){const nm=TL.load('textures/'+n+'_n.jpg');nm.wrapS=nm.wrapT=THREE.RepeatWrapping;nm.anisotropy=MAXANI;NMAP.set(old,[nm,ns]);}}
function applyNormals(){scene.traverse(o=>{if(!o.isMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(m&&m.map&&NMAP.has(m.map)&&m.isMeshStandardMaterial&&!m.normalMap){const[nm,s]=NMAP.get(m.map);m.normalMap=nm;m.normalScale=new THREE.Vector2(s,s);m.needsUpdate=true;}}});}
const speck=(x,w,h,n,a,lo=0,hi=255)=>{for(let i=0;i<n;i++){const v=lo+Math.random()*(hi-lo)|0;x.fillStyle=`rgba(${v},${v},${v},${a})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2);}};
const TX_BRICK=ctex(256,256,(x,w,h)=>{x.fillStyle='#bdb6ae';x.fillRect(0,0,w,h);const rows=16,bh=h/rows,bw=w/4;
  for(let r=0;r<rows;r++)for(let c=-1;c<5;c++){const off=r%2?bw/2:0,l=200+Math.random()*55|0;x.fillStyle=`rgb(${l},${l*0.93|0},${l*0.9|0})`;x.fillRect(c*bw+off+2,r*bh+2,bw-4,bh-4);}
  speck(x,w,h,4000,0.1);},3,2);
const TX_SIDING=ctex(256,256,(x,w,h)=>{const rows=20,ph=h/rows;for(let r=0;r<rows;r++){const l=228+Math.random()*20|0;const g=x.createLinearGradient(0,r*ph,0,(r+1)*ph);g.addColorStop(0,`rgb(${l},${l},${l})`);g.addColorStop(0.85,`rgb(${l-25},${l-25},${l-25})`);g.addColorStop(1,'rgb(120,120,120)');x.fillStyle=g;x.fillRect(0,r*ph,w,ph);}
  for(let i=0;i<300;i++){const v=200+Math.random()*40|0;x.strokeStyle=`rgba(${v},${v},${v},0.25)`;x.beginPath();const y=Math.random()*h;x.moveTo(Math.random()*w,y);x.lineTo(Math.random()*w,y);x.stroke();}},3,2);
const TX_SHINGLE=ctex(256,256,(x,w,h)=>{x.fillStyle='#777';x.fillRect(0,0,w,h);const rows=12,rh=h/rows,tw=w/8;
  for(let r=0;r<rows;r++)for(let c=-1;c<9;c++){const off=r%2?tw/2:0,l=170+Math.random()*70|0;x.fillStyle=`rgb(${l},${l},${l})`;x.beginPath();const X=c*tw+off+1,Y=r*rh;x.moveTo(X,Y);x.lineTo(X+tw-2,Y);x.lineTo(X+tw-2,Y+rh*0.7);x.quadraticCurveTo(X+tw/2,Y+rh*1.05,X,Y+rh*0.7);x.fill();}
  speck(x,w,h,2500,0.12);},4,4);
const TX_SNOWCAP=ctex(128,128,(x,w,h)=>{x.fillStyle='#f4f7fc';x.fillRect(0,0,w,h);speck(x,w,h,1500,0.12,190,255);},3,3);
const TX_ASPH=(()=>{const draw=(x,w,h)=>{x.fillStyle='#3c4049';x.fillRect(0,0,w,h);speck(x,w,h,9000,0.25,20,120);speck(x,w,h,1500,0.25,150,210);
  x.strokeStyle='rgba(20,20,24,0.6)';x.lineWidth=1.2;for(let i=0;i<5;i++){x.beginPath();let px=Math.random()*w,py=Math.random()*h;x.moveTo(px,py);for(let k=0;k<6;k++){px+=Math.random()*24-12;py+=Math.random()*24-12;x.lineTo(px,py);}x.stroke();}
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(240,245,255,0.35)');g.addColorStop(0.1,'rgba(240,245,255,0)');g.addColorStop(0.9,'rgba(240,245,255,0)');g.addColorStop(1,'rgba(240,245,255,0.35)');x.fillStyle=g;x.fillRect(0,0,w,h);};
  const a=ctex(256,256,draw,30,1);const b=ctex(256,256,(x,w,h)=>{x.translate(w,0);x.rotate(Math.PI/2);draw(x,w,h);},1,30);return[a,b];})();
const TX_WIN=ctex(64,64,(x,w,h)=>{const g=x.createRadialGradient(32,36,4,32,32,40);g.addColorStop(0,'#fff1c8');g.addColorStop(1,'#e89a40');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='rgba(120,60,30,0.35)';x.fillRect(4,40,56,20);x.fillStyle='#1a1410';x.fillRect(0,0,w,4);x.fillRect(0,h-4,w,4);x.fillRect(0,0,4,h);x.fillRect(w-4,0,4,h);x.fillRect(30,0,4,h);x.fillRect(0,30,w,4);});
const TX_DOOR=ctex(64,128,(x,w,h)=>{x.fillStyle='#7a4526';x.fillRect(0,0,w,h);for(let i=0;i<5;i++){x.fillStyle=`rgba(0,0,0,${0.12+Math.random()*0.1})`;x.fillRect(i*13,0,2,h);}x.strokeStyle='rgba(30,15,5,0.6)';x.lineWidth=3;x.strokeRect(8,8,48,50);x.strokeRect(8,68,48,52);x.fillStyle='#e0b43a';x.beginPath();x.arc(52,68,3,0,6.3);x.fill();});
const TX_BRUSH=ctex(256,256,(x,w,h)=>{x.fillStyle='#d4d8dd';x.fillRect(0,0,w,h);for(let i=0;i<1400;i++){const v=170+Math.random()*85|0;x.strokeStyle=`rgba(${v},${v},${v+4},0.22)`;x.beginPath();const y=Math.random()*h;x.moveTo(0,y);x.lineTo(w,y+Math.random()*2-1);x.stroke();}},0.7,0.7);


// ===== v2 sky: moon, aurora, distant palace silhouettes =====
const skyDeco=new THREE.Group();scene.add(skyDeco);const silRing=new THREE.Group();scene.add(silRing);
{const mc2=document.createElement('canvas');mc2.width=mc2.height=256;const x=mc2.getContext('2d');const g=x.createRadialGradient(110,105,10,128,128,120);g.addColorStop(0,'#fff8e0');g.addColorStop(1,'#e8d49a');x.fillStyle=g;x.beginPath();x.arc(128,128,118,0,6.3);x.fill();
  for(let i=0;i<14;i++){x.fillStyle='rgba(170,150,110,'+(0.15+Math.random()*0.2)+')';x.beginPath();x.arc(60+Math.random()*140,60+Math.random()*140,6+Math.random()*20,0,6.3);x.fill();}
  const mt=new THREE.CanvasTexture(mc2);mt.encoding=THREE.sRGBEncoding;const mm=new THREE.SpriteMaterial({map:mt,fog:false,depthWrite:false});mm.color.setScalar(1.6);
  const md=new THREE.Vector3(-0.55,0.32,-0.75).normalize();const moon=new THREE.Sprite(mm);moon.position.copy(md).multiplyScalar(600);moon.scale.setScalar(64);skyDeco.add(moon);
  const mg=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex0(),color:0xf3e2b0,fog:false,depthWrite:false,transparent:true,opacity:0.55,blending:THREE.AdditiveBlending}));mg.position.copy(moon.position);mg.scale.setScalar(260);skyDeco.add(mg);}
function glowTex0(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,200,0.8)');g.addColorStop(0.4,'rgba(255,230,180,0.2)');g.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);}
const auroraU={time:{value:0}};
{const am=new THREE.ShaderMaterial({uniforms:auroraU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,
  vertexShader:'uniform float time;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.z+=sin(uv.x*5.0+time*0.25)*45.0;p.y+=sin(uv.x*2.3+time*0.15)*18.0*uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*0.9999);}',
  fragmentShader:'uniform float time;varying vec2 vUv;void main(){float a=smoothstep(0.,0.18,vUv.y)*(1.-smoothstep(0.3,1.,vUv.y));float s=0.55+0.45*sin(vUv.x*70.+sin(vUv.x*11.+time*0.6)*5.);float e=smoothstep(0.,0.15,vUv.x)*smoothstep(1.,0.85,vUv.x);vec3 c=mix(vec3(0.35,0.9,0.6),vec3(0.55,0.35,0.9),smoothstep(0.25,0.9,vUv.y));gl_FragColor=vec4(c*a*s*e*0.85,1.);}'});
  for(const[ang,el,len]of[[-2.2,230,760],[-1.5,300,560]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(len,170,96,1),am);m.position.set(Math.sin(ang)*520,el,Math.cos(ang)*520);m.lookAt(0,el,0);m.frustumCulled=false;skyDeco.add(m);}}
{const c=document.createElement('canvas');c.width=2048;c.height=128;const x=c.getContext('2d');x.fillStyle='#5d5a85';x.beginPath();x.moveTo(0,128);for(let i=0;i<=2048;i+=16)x.lineTo(i,70-Math.sin(i*0.006)*22-Math.sin(i*0.023)*9);x.lineTo(2048,128);x.fill();
  x.fillStyle='#46446c';for(let i=0;i<10;i++){const cx=100+i*200+Math.random()*60,w=60+Math.random()*70,y=92-Math.random()*10;x.fillRect(cx-w*0.35,y,w*0.7,128-y);x.beginPath();x.moveTo(cx-w/2-8,y-2);x.quadraticCurveTo(cx-w*0.3,y+4,cx,y-16);x.quadraticCurveTo(cx+w*0.3,y+4,cx+w/2+8,y-2);x.lineTo(cx+w/2,y+4);x.lineTo(cx-w/2,y+4);x.fill();
    x.fillStyle='rgba(255,200,110,0.9)';for(let k=0;k<4;k++)x.fillRect(cx-w*0.3+k*w*0.18,y+12,3,4);x.fillStyle='#46446c';}
  const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.repeat.set(2,1);t.encoding=THREE.sRGBEncoding;
  const ring=new THREE.Mesh(new THREE.CylinderGeometry(430,430,70,64,1,true),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.BackSide,fog:false,depthWrite:false}));ring.position.y=18;ring.renderOrder=0;silRing.add(ring);}
function updSky(dt){skyDeco.visible=false;sky.position.set(camera.position.x,camera.position.y*0.3,camera.position.z);auroraU.time.value+=dt;skyDeco.position.copy(camera.position);silRing.position.set(camera.position.x,0,camera.position.z);}

function flat(g){g=g.toNonIndexed();g.computeVertexNormals();return g;}
function Inst(g,m,list,cast=true,recv=false){if(!list.length)return null;const im=new THREE.InstancedMesh(g,m,list.length);const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();
  list.forEach((it,i)=>{q.setFromEuler(e.set(it.rx||0,it.ry||0,it.rz||0));M.compose(p.set(it.x,it.y,it.z),q,s.set(it.sx??1,it.sy??1,it.sz??1));im.setMatrixAt(i,M);if(it.c!==undefined)im.setColorAt(i,c.set(it.c));});
  im.castShadow=cast;im.receiveShadow=recv;scene.add(im);return im;}

// ---------- collision ----------
const boxes=[];
function addBox(cx,cz,hw,hd,h){boxes.push({x0:cx-hw,x1:cx+hw,z0:cz-hd,z1:cz+hd,h});}
const WB=236;
function collide(p,r,y=0){let hit=false;
  for(const b of boxes){if(y>=b.h)continue;if(p.x<b.x0-r||p.x>b.x1+r||p.z<b.z0-r||p.z>b.z1+r)continue;
    const cx=clamp(p.x,b.x0,b.x1),cz=clamp(p.z,b.z0,b.z1);const dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;
    if(d2<r*r){hit=true;if(d2>1e-6){const d=Math.sqrt(d2);p.x=cx+dx/d*r;p.z=cz+dz/d*r;}
      else{const l=p.x-b.x0,rr=b.x1-p.x,t=p.z-b.z0,bt=b.z1-p.z,m=Math.min(l,rr,t,bt);
        if(m===l)p.x=b.x0-r;else if(m===rr)p.x=b.x1+r;else if(m===t)p.z=b.z0-r;else p.z=b.z1+r;}}}
  if(p.x<-WB){p.x=-WB;hit=true}if(p.x>WB){p.x=WB;hit=true}if(p.z<-WB){p.z=-WB;hit=true}if(p.z>WB){p.z=WB;hit=true}
  return hit;}
function groundH(x,z,m=0){let h=0;for(const b of boxes)if(x>b.x0-m&&x<b.x1+m&&z>b.z0-m&&z<b.z1+m)h=Math.max(h,b.h);return h;}

// ---------- world ----------
const snowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#e2e8f2';x.fillRect(0,0,256,256);
  for(let i=0;i<2600;i++){const v=225+Math.random()*30|0;x.fillStyle=`rgba(${v-12},${v-6},${v},0.35)`;const r=Math.random()*5+1;x.beginPath();x.arc(Math.random()*256,Math.random()*256,r,0,6.3);x.fill();}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(70,70);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;})();
const ground=new THREE.Mesh(new THREE.PlaneGeometry(700,700),new THREE.MeshStandardMaterial({color:0xffffff,map:snowTex,roughness:0.92}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const ROADS=[-200,-120,-40,40,120,200],RW=14,BL=[-160,-80,0,80,160];
const roadMat=new THREE.MeshStandardMaterial({color:0xffffff,map:TX_ASPH[0],roughness:0.6,metalness:0.05}),roadMatV=new THREE.MeshStandardMaterial({color:0xffffff,map:TX_ASPH[1],roughness:0.6,metalness:0.05});
for(const r of ROADS){let a=new THREE.Mesh(new THREE.PlaneGeometry(414,RW),roadMat);a.rotation.x=-Math.PI/2;a.position.set(0,0.03,r);a.receiveShadow=true;scene.add(a);
  a=new THREE.Mesh(new THREE.PlaneGeometry(RW,414),roadMatV);a.rotation.x=-Math.PI/2;a.position.set(r,0.04,0);a.receiveShadow=true;scene.add(a);}
const dashes=[];
for(const r of ROADS)for(let s=-204;s<=204;s+=8){if(ROADS.some(q=>Math.abs(q-s)<9))continue;dashes.push({x:s,y:0.07,z:r,sx:3,sy:0.04,sz:0.35});dashes.push({x:r,y:0.07,z:s,sx:0.35,sy:0.04,sz:3});}
Inst(BOX,L(0xf2e6a0,0.6),dashes,false);
// snow banks along road edges (low white strips)
const banks=[];for(const r of ROADS)for(const b of BL){for(const s of[-1,1]){banks.push({x:b,y:0.25,z:r+s*(RW/2+0.6),sx:62,sy:0.5,sz:1.2});banks.push({x:r+s*(RW/2+0.6),y:0.25,z:b,sx:1.2,sy:0.5,sz:62});}}
Inst(BOX,L(0xffffff),banks,false,true);


// ===== v2 world: hanok x christmas kingdom =====
const houseB=[],hBase=[],hBeams=[],hPosts=[],roofs=[],snowcaps=[],ridges=[],soffits=[],chims=[],chimCaps=[],wins=[],doors=[],bulbs=[],wreaths=[];
const chimTops=[];
const WALLC=[0xede3cf,0xf2e9d6,0xe4d9c2,0xb9c4a8,0xd3d8c0,0xe9dcc8];
const ROOFC=[0x4a5363,0x3b4250,0x566173,0x46505f];
const BULBC=[0xffd27a,0xfff0c8,0xffb347,0xffe08a,0xff7a5a,0xfff0c8];
const TX_GIWA=ctex(256,256,(x,w,h)=>{x.fillStyle='#9aa2b0';x.fillRect(0,0,w,h);const n=8,cw=w/n;
  for(let i=0;i<n;i++){const g=x.createLinearGradient(i*cw,0,(i+1)*cw,0);g.addColorStop(0,'#5a6272');g.addColorStop(0.18,'#aab2c0');g.addColorStop(0.5,'#e2e6ee');g.addColorStop(0.82,'#aab2c0');g.addColorStop(1,'#4a5262');x.fillStyle=g;x.fillRect(i*cw,0,cw,h);}
  for(let j=0;j<6;j++){x.fillStyle='rgba(25,30,40,0.35)';x.fillRect(0,j*h/6,w,3);}speck(x,w,h,2500,0.08);});
const TX_HWALL=ctex(256,256,(x,w,h)=>{x.fillStyle='#fbf7ee';x.fillRect(0,0,w,h);speck(x,w,h,2500,0.05,170,255);
  x.fillStyle='#c9c2b4';x.fillRect(0,h*0.86,w,h*0.14);x.strokeStyle='rgba(90,84,76,0.55)';x.lineWidth=2;for(let r=0;r<2;r++)for(let i=-1;i<7;i++)x.strokeRect(i*44+(r?22:0),h*0.86+r*h*0.07,44,h*0.07);
  x.fillStyle='#7a5236';x.fillRect(0,0,w,12);x.fillRect(0,h*0.84,w,7);x.fillRect(0,0,10,h*0.86);x.fillRect(w-10,0,10,h*0.86);x.fillRect(w/2-5,0,10,h*0.86);x.fillRect(0,h*0.42,w,6);},2,1);
const TX_STONE=ctex(256,256,(x,w,h)=>{x.fillStyle='#8f8a82';x.fillRect(0,0,w,h);const rows=8,bh=h/rows;
  for(let r=0;r<rows;r++){let c=-(r%2)*24;while(c<w){const bw=36+Math.random()*28,l=150+Math.random()*50|0;x.fillStyle='rgb('+l+','+(l-4)+','+(l-10)+')';x.fillRect(c+2,r*bh+2,bw-4,bh-4);c+=bw;}}speck(x,w,h,3000,0.12);},2,1);
const TX_DOLDAM=ctex(256,128,(x,w,h)=>{x.fillStyle='#6f6a64';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){const l=130+Math.random()*70|0;x.fillStyle='rgb('+l+','+(l-3)+','+(l-8)+')';x.beginPath();x.ellipse(Math.random()*w,Math.random()*h,9+Math.random()*12,6+Math.random()*7,Math.random()*3,0,6.3);x.fill();}speck(x,w,h,1500,0.12);},6,1);
const TX_PAVE=ctex(256,256,(x,w,h)=>{x.fillStyle='#a9a39a';x.fillRect(0,0,w,h);const n=8,c=w/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const l=200+Math.random()*35|0;x.fillStyle='rgb('+l+','+(l-4)+','+(l-12)+')';x.fillRect(i*c+2,j*c+2,c-4,c-4);}speck(x,w,h,3000,0.08);},10,10);
const TX_LATTICE=ctex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,6,64,64,80);g.addColorStop(0,'#fff4d2');g.addColorStop(1,'#f0a850');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#4a2e1c';x.fillRect(0,0,w,8);x.fillRect(0,h-8,w,8);x.fillRect(0,0,8,h);x.fillRect(w-8,0,8,h);for(let i=1;i<6;i++){x.fillRect(i*w/6-2,0,4,h);x.fillRect(0,i*h/6-2,w,4);}});
const TX_HDOOR=ctex(64,128,(x,w,h)=>{x.fillStyle='#7a5236';x.fillRect(0,0,w,h);x.fillStyle='#f6e2b4';for(let i=0;i<2;i++)x.fillRect(5+i*29,8,25,58);x.fillStyle='#5a3a24';for(const ox of[5,34]){for(let k=1;k<5;k++)x.fillRect(ox+k*5-1,8,2,58);for(let k=1;k<8;k++)x.fillRect(ox,8+k*7.25,25,2);}
  x.fillStyle='#4a2e1c';x.fillRect(31,0,2,h);x.fillStyle='#d9a93a';x.beginPath();x.arc(27,86,3,0,6.3);x.arc(37,86,3,0,6.3);x.fill();});
const TX_WOOD=ctex(128,128,(x,w,h)=>{x.fillStyle='#8a5a36';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.strokeStyle='rgba(50,28,12,'+(0.1+Math.random()*0.2)+')';x.lineWidth=1+Math.random()*2;x.beginPath();const y=Math.random()*h;x.moveTo(0,y);x.bezierCurveTo(w*0.3,y+Math.random()*6-3,w*0.6,y+Math.random()*6-3,w,y);x.stroke();}});
const TX_ICE=ctex(256,256,(x,w,h)=>{const g=x.createRadialGradient(128,128,10,128,128,180);g.addColorStop(0,'#d6ecf6');g.addColorStop(1,'#9cc0d2');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(255,255,255,0.7)';x.lineWidth=1.3;for(let i=0;i<14;i++){x.beginPath();let px=Math.random()*w,py=Math.random()*h;x.moveTo(px,py);for(let k=0;k<5;k++){px+=Math.random()*50-25;py+=Math.random()*50-25;x.lineTo(px,py);}x.stroke();}speck(x,w,h,1500,0.15,200,255);});
function hanokRoofGeo(r0=0,eps=0,ridge=0.27,lift=0.32,S=18,Rn=9){
  const pos=[],uv=[],idx=[];
  const Y=(x,z,r)=>{const u=Math.min(1,Math.abs(x)*2)*Math.min(1,Math.abs(z)*2);return Math.pow(r,1.65)+lift*u*u*u*Math.pow(1-r,2)+eps;};
  const faces=[[[-.5,.5],[.5,.5],[-ridge,0],[ridge,0]],[[.5,-.5],[-.5,-.5],[ridge,0],[-ridge,0]],[[.5,.5],[.5,-.5],[ridge,0],[ridge,0]],[[-.5,-.5],[-.5,.5],[-ridge,0],[-ridge,0]]];
  for(const[A,B,C,D]of faces){const base=pos.length/3;
    for(let j=0;j<=Rn;j++){const r=r0+(1-r0)*j/Rn;
      for(let i=0;i<=S;i++){const s=i/S;const ex=A[0]+(B[0]-A[0])*s,ez=A[1]+(B[1]-A[1])*s,rx=C[0]+(D[0]-C[0])*s,rz=C[1]+(D[1]-C[1])*s;
        const px=ex+(rx-ex)*r,pz=ez+(rz-ez)*r;pos.push(px,Y(px,pz,r),pz);uv.push(s*9,r*3);}}
    for(let j=0;j<Rn;j++)for(let i=0;i<S;i++){const a=base+j*(S+1)+i,b=a+1,c=a+S+1,d=c+1;idx.push(a,b,c,b,d,c);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
const HROOF=hanokRoofGeo(),HSNOW=hanokRoofGeo(0.34,0.05);
const roofGeo=flat(new THREE.ConeGeometry(Math.SQRT1_2,1,4,1).rotateY(Math.PI/4).translate(0,0.5,0));
const giwaMat=new THREE.MeshStandardMaterial({color:0xffffff,map:TX_GIWA,roughness:0.62,metalness:0.05,side:THREE.DoubleSide});
const snowRoofMat=new THREE.MeshStandardMaterial({color:0xffffff,map:TX_SNOWCAP,roughness:0.85,side:THREE.DoubleSide});
const stoneMat=new THREE.MeshStandardMaterial({color:0xffffff,map:TX_STONE,roughness:0.9});
const woodDark=L(0x5a3a24,0.7),stoneL=L(0x9c9a93,0.92),snowL=L(0xf6f8fc,0.9);
const OV=3.4;
function addHouse(x,z,w,d,h,f){
  houseB.push({x,y:h/2,z,sx:w,sy:h,sz:d,c:pickR(WALLC)});
  hBase.push({x,y:0.35,z,sx:w+1.2,sy:0.7,sz:d+1.2});
  hBeams.push({x,y:h-0.25,z,sx:w+0.35,sy:0.55,sz:d+0.35});
  for(const a of[-1,1])for(const b of[-1,1])hPosts.push({x:x+a*w/2,y:h/2,z:z+b*d/2,sx:0.6,sy:h,sz:0.6});
  const rh=R(3.4,4.6),ridge=0.27;
  roofs.push({x,y:h,z,sx:w+OV,sy:rh,sz:d+OV,c:pickR(ROOFC)});snowcaps.push({x,y:h,z,sx:w+OV,sy:rh,sz:d+OV});
  ridges.push({x,y:h+rh+0.12,z,sx:(w+OV)*ridge*2+0.8,sy:0.42,sz:0.6});
  soffits.push({x,y:h-0.04,z,sx:w+OV-0.4,sy:0.12,sz:d+OV-0.4});
  const cs=-Math.sign(x-Math.round(x/80)*80)||1,cx=x+cs*(w/2+1.9),cz=z-f*d*0.15,ch=R(3.6,5);
  chims.push({x:cx,y:ch/2,z:cz,sx:1,sy:ch,sz:1});chimCaps.push({x:cx,y:ch+0.2,z:cz,sx:1.25,sy:0.4,sz:1.25});chimTops.push([cx,ch+0.4,cz]);addBox(cx,cz,0.9,0.9,ch);
  const fz=z+f*(d/2+0.08),bz=z-f*(d/2+0.08);
  doors.push({x,y:2.2,z:fz,sx:2.6,sy:3.6,sz:0.3});wreaths.push({x,y:4.55,z:z+f*(d/2+0.25),sx:0.9,sy:0.9,sz:0.9});
  for(const s of[-1,1]){wins.push({x:x+s*w*0.28,y:3.4,z:fz,sx:2.4,sy:2.1,sz:0.25});wins.push({x:x+s*w*0.28,y:3.4,z:bz,sx:2.4,sy:2.1,sz:0.25});
    wins.push({x:x+s*(w/2+0.08),y:3.4,z,sx:0.25,sy:2.1,sz:2.4});}
  const W=w+OV-0.8,n=Math.max(5,Math.floor(W/1.2));
  for(let i=0;i<=n;i++){const bx=x-W/2+i*W/n;for(const s of[-1,1])bulbs.push({x:bx,y:h-0.35-Math.abs(Math.sin(i*0.9))*0.3,z:z+s*(d+OV-0.8)/2,c:BULBC[(i+(s>0?0:2))%BULBC.length]});}
  addBox(x,z,w/2+0.4,d/2+0.4,h+rh);
}
const treeL=[],pineL=[];
function addTree(x,z,s){treeL.push({x,z,s});addBox(x,z,0.7*s,0.7*s,8*s);}
function addPine(x,z,s){pineL.push({x,z,s});addBox(x,z,0.6*s,0.6*s,8*s);}
const snowmen=[],benches=[],pavs=[],parks=[[80,-80],[-80,80],[-160,-160]];
const wallSeg=[],wallCap=[],wallSnow=[];
function addWall(cx,cz,len,horiz){const hw=horiz?len/2:0.45,hd=horiz?0.45:len/2;
  wallSeg.push({x:cx,y:0.75,z:cz,sx:hw*2,sy:1.5,sz:hd*2});wallCap.push({x:cx,y:1.62,z:cz,sx:hw*2+0.3,sy:0.28,sz:hd*2+0.3});wallSnow.push({x:cx,y:1.8,z:cz,sx:hw*2+0.1,sy:0.14,sz:hd*2+0.15});
  addBox(cx,cz,hw,hd,1.6);const n=Math.floor(len/1.7);for(let i=0;i<=n;i++){const t=-len/2+i*len/n;bulbs.push({x:cx+(horiz?t:0),y:1.98,z:cz+(horiz?0:t),c:BULBC[i%BULBC.length]});}}
for(const bx of BL)for(const bz of BL){
  if(bx===0&&bz===0)continue;
  if(bx===160&&bz===160)continue;
  if(parks.some(p=>p[0]===bx&&p[1]===bz))continue;
  for(const ox of[-16,16])for(const oz of[-16,16])addHouse(bx+ox+R(-1.2,1.2),bz+oz+R(-1.2,1.2),R(12,16),R(10.5,13.5),R(6.2,8.2),Math.sign(oz));
  const E=29.6;for(const s of[-1,1])for(const t of[-1,1]){addWall(bx+t*17,bz+s*E,25,true);addWall(bx+s*E,bz+t*17,25,false);}
}
Inst(BOX,new THREE.MeshStandardMaterial({color:0xffffff,map:TX_HWALL,roughness:0.85}),houseB,true,true);
Inst(BOX,stoneMat,hBase,true,true);Inst(BOX,woodDark,hBeams,true);Inst(BOX,woodDark,hPosts,true);
Inst(HROOF,giwaMat,roofs,true,true);Inst(HSNOW,snowRoofMat,snowcaps,false,true);Inst(BOX,L(0x2e333d,0.6),ridges,true);Inst(BOX,L(0x3a2a20,0.8),soffits,false);
Inst(new THREE.CylinderGeometry(0.5,0.6,1,6),stoneMat,chims);Inst(new THREE.CylinderGeometry(0.5,0.62,1,6),L(0x3b4250,0.7),chimCaps);
{const wm=new THREE.MeshBasicMaterial({map:TX_LATTICE});wm.color.setScalar(2.2);Inst(BOX,wm,wins,false);}
Inst(BOX,new THREE.MeshStandardMaterial({map:TX_HDOOR,roughness:0.6}),doors,false);
Inst(new THREE.TorusGeometry(0.6,0.2,6,14),L(0x2e5e45),wreaths,false);
Inst(BOX,new THREE.MeshStandardMaterial({color:0xffffff,map:TX_DOLDAM,roughness:0.95}),wallSeg,true,true);Inst(BOX,L(0x3b4250,0.6),wallCap,true);Inst(BOX,snowL,wallSnow,false,true);
// ----- roads: curbs, stone lanterns (석등), mailboxes -----
const curbs=[];for(const r of ROADS)for(const b of BL)for(const s of[-1,1]){curbs.push({x:b,y:0.13,z:r+s*(RW/2+0.05),sx:66,sy:0.26,sz:0.4});curbs.push({x:r+s*(RW/2+0.05),y:0.13,z:b,sx:0.4,sy:0.26,sz:66});}
Inst(BOX,stoneL,curbs,false,true);
const lampB=[],lanParts={base:[],pil:[],plat:[],lit:[],cap:[],fin:[],snw:[]};
function addLantern(x,z){lanParts.base.push({x,y:0.3,z,sx:1.5,sy:0.6,sz:1.5});lanParts.pil.push({x,y:1.6,z,sx:0.6,sy:2.0,sz:0.6});lanParts.plat.push({x,y:2.72,z,sx:1.3,sy:0.28,sz:1.3});
  lanParts.lit.push({x,y:3.3,z,sx:0.85,sy:0.9,sz:0.85});lanParts.cap.push({x,y:3.75,z,sx:1.9,sy:0.75,sz:1.9});lanParts.snw.push({x,y:4.02,z,sx:1.25,sy:0.45,sz:1.25});lanParts.fin.push({x,y:4.55,z});
  lampB.push({x,y:3.3,z});addBox(x,z,0.75,0.75,4.6);}
for(const a of ROADS)for(const b of ROADS)addLantern(a+8.6,b+8.6);
for(const r of ROADS)for(const b of BL){addLantern(b+11,r+8.6);addLantern(r-8.6,b-11);}
Inst(BOX,stoneL,lanParts.base);Inst(BOX,stoneL,lanParts.pil);Inst(BOX,stoneL,lanParts.plat);Inst(BOX,E(0xffd27a,4.5),lanParts.lit,false);
Inst(roofGeo,L(0x8e8b84,0.9),lanParts.cap);Inst(roofGeo,snowL,lanParts.snw,false);Inst(new THREE.SphereGeometry(0.2,8,6),stoneL,lanParts.fin,false);
const mailB=[],mailR=[],mailS=[];let mi=0;
for(const a of ROADS)for(const b of ROADS){if((mi++)%3)continue;const x=a-8.6,z=b+8.6;mailB.push({x,y:0.85,z,sx:0.95,sy:1.7,sz:0.8});mailR.push({x,y:1.7,z,sx:1.35,sy:0.55,sz:1.2});mailS.push({x,y:1.25,z:z+0.41,sx:0.55,sy:0.08,sz:0.02});addBox(x,z,0.55,0.5,2.2);}
Inst(BOX,L(0xa63a32,0.55),mailB);Inst(roofGeo,L(0x3b4250,0.6),mailR);Inst(BOX,B(0x1a1a1a),mailS,false);
const poolTex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,200,120,0.8)');g.addColorStop(0.5,'rgba(255,170,90,0.28)');g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c);})();
const poolMat=new THREE.MeshBasicMaterial({map:poolTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true});
Inst(new THREE.PlaneGeometry(11,11).rotateX(-Math.PI/2),poolMat,lampB.map(l=>({x:l.x,y:0.14,z:l.z})),false);
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,230,180,1)');g.addColorStop(0.3,'rgba(255,190,120,0.35)');g.addColorStop(1,'rgba(255,160,80,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
{const gm=new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});for(const l of lampB){const s=new THREE.Sprite(gm);s.position.set(l.x,l.y,l.z);s.scale.setScalar(3.6);scene.add(s);}}
// ----- parks: frozen pond, 정자, stone arch bridge, 갓 snowmen, benches -----
const iceMat=new THREE.MeshStandardMaterial({color:0xffffff,map:TX_ICE,roughness:0.12,metalness:0.25,envMapIntensity:1.4});TX_ICE.repeat.set(1,1);
function makePavilion(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);
  mesh(new THREE.CylinderGeometry(4.1,4.4,0.8,6),stoneMat,0,0.4,0,g).receiveShadow=true;mesh(new THREE.CylinderGeometry(3.85,3.85,0.16,6),new THREE.MeshStandardMaterial({map:TX_WOOD,roughness:0.8}),0,0.88,0,g).receiveShadow=true;
  const pm=L(0xa9473a,0.6);for(let i=0;i<6;i++){const a=i/6*TAU;mesh(geo('pvp',()=>new THREE.CylinderGeometry(0.2,0.23,3.4,8)),pm,Math.sin(a)*3.4,2.6,Math.cos(a)*3.4,g);
    if(i!==0){const a2=(i+0.5)/6*TAU,rl=mesh(BOX,L(0x7a5236,0.7),Math.sin(a2)*3.0,1.45,Math.cos(a2)*3.0,g);rl.scale.set(3.3,0.12,0.14);rl.rotation.y=a2+Math.PI/2;rl.rotation.y=a2-Math.PI/2+Math.PI/2;rl.rotation.y=a2;rl.rotation.y=a2+Math.PI/2;}}
  const bm=mesh(new THREE.CylinderGeometry(3.7,3.7,0.5,6,1,true),new THREE.MeshStandardMaterial({color:0x5e8c7e,roughness:0.6,side:THREE.DoubleSide}),0,4.2,0,g);
  mesh(new THREE.CylinderGeometry(3.7,3.7,0.12,6),L(0xb5523b,0.6),0,4.5,0,g);
  const prof=[[0.01,2.9],[0.35,2.75],[1.4,1.95],[2.7,1.1],[4.1,0.45],[5.2,0.18],[5.75,0.42]];
  const rf=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),6);mesh(rf,giwaMat,0,4.4,0,g);
  const sn=new THREE.LatheGeometry(prof.slice(0,5).map(p=>new THREE.Vector2(p[0]*0.98,p[1]+0.1)),6);mesh(sn,snowRoofMat,0,4.4,0,g);
  mesh(new THREE.SphereGeometry(0.28,10,8),L(0xd9a93a,0.3,0.8),0,7.45,0,g);addBox(x,z,4.2,4.2,7.5);}
function makeBridge(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const sh=new THREE.Shape();sh.moveTo(-11,0);sh.quadraticCurveTo(0,5.6,11,0);sh.lineTo(8.2,0);sh.quadraticCurveTo(0,3.4,-8.2,0);sh.lineTo(-11,0);
  const ge=new THREE.ExtrudeGeometry(sh,{depth:3.2,bevelEnabled:false,curveSegments:20});ge.translate(0,0,-1.6);const st=new THREE.MeshStandardMaterial({color:0xb8b3aa,map:TX_STONE,roughness:0.9});mesh(ge,st,0,0,0,g).receiveShadow=true;
  for(const s of[-1,1]){for(let i=-4;i<=4;i++){const t=i/4.6*10.5,y=2.8*(1-Math.pow(t/11,2))*0.98+0.25;mesh(geo('brp',()=>new THREE.BoxGeometry(0.35,0.9,0.35)),stoneL,t,y+0.45,s*1.45,g);}
    const pts=[];for(let i=0;i<=20;i++){const t=-10.5+i*21/20;pts.push([t,2.8*(1-Math.pow(t/11,2))+0.95,s*1.45]);}tube(pts,0.1,stoneL,g,40);}
  const snowTop=[];for(let i=0;i<=20;i++){const t=-10+i;snowTop.push([t,2.8*(1-Math.pow(t/11,2))+0.05,0]);}
  for(const z2 of[-1,1])addBox(x+z2*8,z,3,1.7,2.2);addBox(x,z,5,1.7,3.2);}
for(const[bx,bz]of parks){
  const pond=new THREE.Mesh(new THREE.CircleGeometry(10,40),iceMat);pond.rotation.x=-Math.PI/2;pond.position.set(bx,0.07,bz);pond.receiveShadow=true;scene.add(pond);
  const rim=mesh(new THREE.TorusGeometry(10.1,0.55,6,48),snowL,bx,0.08,bz,scene,false);rim.rotation.x=Math.PI/2;rim.scale.z=0.45;rim.receiveShadow=true;
  makeBridge(bx,bz);makePavilion(bx+19,bz-18,0.3);
  snowmen.push([bx+13,bz+13],[bx-17,bz-9]);
  benches.push([bx-12,bz+19,0],[bx+3,bz-19,Math.PI],[bx-21,bz+5,Math.PI/2]);
  for(let i=0;i<30;i++){let x=bx+R(-29,29),z=bz+R(-29,29);if(Math.hypot(x-bx,z-bz)<14)continue;if(Math.abs(x-bx)<3||Math.abs(z-bz)<3)continue;if(Math.hypot(x-bx-19,z-bz+18)<7)continue;if(benches.concat(snowmen.map(s=>[s[0],s[1]])).some(b=>Math.hypot(x-b[0],z-b[1])<4))continue;
    if(rnd()<0.55)addTree(x,z,R(0.8,1.25));else addPine(x,z,R(0.75,1.05));}
}
for(const[x,z]of snowmen){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=R(0,TAU);scene.add(g);const sw=L(0xffffff,0.9);
  mesh(geo('sm1',()=>new THREE.SphereGeometry(1.3,16,12)),sw,0,1.2,0,g);mesh(geo('sm2',()=>new THREE.SphereGeometry(0.95,16,12)),sw,0,2.9,0,g);
  mesh(geo('sm3',()=>new THREE.SphereGeometry(0.65,16,12)),sw,0,4.1,0,g);mesh(geo('car',()=>new THREE.ConeGeometry(0.12,0.7,6).rotateX(Math.PI/2)),L(0xff7a1a),0,4.1,0.85,g);
  const gat=L(0x2a2a2e,0.5);mesh(geo('gatb',()=>new THREE.CylinderGeometry(1.05,1.05,0.05,24)),gat,0,4.6,0,g);mesh(geo('gatc',()=>new THREE.CylinderGeometry(0.34,0.4,0.55,16)),gat,0,4.9,0,g);
  for(const s of[-1,1]){mesh(geo('sme',()=>new THREE.SphereGeometry(0.08,6,4)),B(0x111111),s*0.22,4.28,0.56,g,false);const ar=mesh(geo('smarm',()=>new THREE.CylinderGeometry(0.05,0.06,1.6,5)),L(0x5a3a22),s*1.4,3.2,0,g);ar.rotation.z=s*1.0;}
  const sc=mesh(geo('sms',()=>new THREE.TorusGeometry(0.72,0.15,6,14)),L(0xb3121f),0,3.55,0,g);sc.rotation.x=Math.PI/2;addBox(x,z,1.3,1.3,5);}
for(const[x,z,ry]of benches){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const wm=new THREE.MeshStandardMaterial({map:TX_WOOD,roughness:0.8});
  mesh(BOX,wm,0,0.95,0,g).scale.set(3.2,0.2,1);const bk=mesh(BOX,wm,0,1.55,-0.45,g);bk.scale.set(3.2,0.7,0.14);mesh(BOX,snowL,0,1.08,0.05,g,false).scale.set(3,0.08,0.8);
  for(const s of[-1,1])mesh(BOX,stoneL,s*1.3,0.45,0,g).scale.set(0.35,0.9,0.9);addBox(x,z,1.7,1.7,1.8);}
// ----- outer forest: 소나무, 대숲, 장승, 돌탑 -----
const jangL=[];for(const r of[-40,40])for(const e of[-1,1]){for(const s of[-1,1]){jangL.push({x:r+s*9.8,z:e*210,ry:e>0?Math.PI:0,k:s>0?0:1});jangL.push({x:e*210,z:r+s*9.8,ry:e>0?-Math.PI/2:Math.PI/2,k:s>0?0:1});}}
const nearJ=(x,z,d)=>jangL.some(j=>Math.hypot(x-j.x,z-j.z)<d);
const bambooC=[],cairnL=[];
for(let i=0;i<240;i++){let x=R(-232,232),z=R(-232,232);if(Math.abs(x)<212&&Math.abs(z)<212){if(rnd()<0.5)x=Math.sign(x||1)*R(213,232);else z=Math.sign(z||1)*R(213,232);}
  if(nearJ(x,z,6))continue;const k=rnd();if(k<0.5)addPine(x,z,R(0.9,1.35));else if(k<0.8)addTree(x,z,R(0.9,1.5));else if(k<0.93){bambooC.push([x,z]);addBox(x,z,1.6,1.6,10);}else{cairnL.push([x,z,R(0.8,1.3)]);addBox(x,z,1,1,2.5);}}
for(const j of jangL)for(const s of[-1,1])cairnL.push([j.x+(j.ry===0||j.ry===Math.PI?s*2.6:0)+(j.ry===0||j.ry===Math.PI?0:-Math.sin(j.ry)*1.5),j.z+(j.ry===0||j.ry===Math.PI?-Math.cos(j.ry)*1.5:s*2.6),0.55]);
const tT=[],t1=[],t2=[],t3=[];
for(const t of treeL){const s=t.s;tT.push({x:t.x,y:1*s,z:t.z,sx:s,sy:s,sz:s});t1.push({x:t.x,y:3.4*s,z:t.z,sx:s,sy:s,sz:s,ry:rnd()*3});t2.push({x:t.x,y:5.6*s,z:t.z,sx:s,sy:s,sz:s,ry:rnd()*3});t3.push({x:t.x,y:7.1*s,z:t.z,sx:s,sy:s,sz:s});}
Inst(new THREE.CylinderGeometry(0.35,0.45,2,6),L(0x6b4428),tT);
{const fg=(r,h,n)=>{const g=flat(new THREE.ConeGeometry(r,h,n,2));const p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){const y=p.getY(i)/h+0.5;const wv=y>0.62?1:(y<0.05?0.92:0.82);c.push(wv,wv,wv);}
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g;};
  const fm=new THREE.MeshStandardMaterial({color:0x2f5a43,roughness:0.85,vertexColors:true});const fm2=fm.clone();fm2.color.set(0x34654a);
  Inst(fg(2.7,4.2,8),fm,t1);Inst(fg(2,3.6,8),fm2,t2);Inst(flat(new THREE.ConeGeometry(1.05,1.6,8)),L(0xf7fbff),t3);
  const sk1=[],sk2=[];for(const t of treeL){const s=t.s;sk1.push({x:t.x,y:4.25*s,z:t.z,sx:s,sy:s,sz:s});sk2.push({x:t.x,y:6.25*s,z:t.z,sx:s,sy:s,sz:s});}
  Inst(flat(new THREE.ConeGeometry(1.95,1.2,8)),snowL,sk1,false);Inst(flat(new THREE.ConeGeometry(1.35,1.0,8)),snowL,sk2,false);}
{const pT=[],pC=[],pS=[];for(const t of pineL){const s=t.s,tl=R(-0.18,0.18),tr=R(0,TAU),H=6.2*s;const dx=Math.sin(tr)*Math.sin(tl)*H,dz=Math.cos(tr)*Math.sin(tl)*H;
    pT.push({x:t.x+dx/2,y:H/2,z:t.z+dz/2,sx:s,sy:H,sz:s,rx:Math.cos(tr)*tl,rz:-Math.sin(tr)*tl});
    const n=5+Math.floor(rnd()*3);for(let i=0;i<n;i++){const k=i/(n-1),y=H*(0.62+k*0.42),a=rnd()*TAU,o=(1-k)*2.1*s+0.3;const cx=t.x+dx*(y/H)+Math.sin(a)*o,cz=t.z+dz*(y/H)+Math.cos(a)*o,w=R(1.6,2.4)*s*(1-k*0.35),th=0.75*s;
      pC.push({x:cx,y,z:cz,sx:w,sy:th,sz:w*R(0.8,1),ry:a,c:pickR([0x355e47,0x2f5a43,0x3a6a4e])});pS.push({x:cx,y:y+th*0.5,z:cz,sx:w*0.62,sy:th*0.32,sz:w*0.58,ry:a});}}
  Inst(new THREE.CylinderGeometry(0.22,0.34,1,6),L(0x8a4b35,0.9),pT);pC.forEach(q=>delete q.c);Inst(flat(new THREE.IcosahedronGeometry(1,1)),new THREE.MeshStandardMaterial({color:0x3a6a4e,roughness:0.85}),pC);Inst(flat(new THREE.IcosahedronGeometry(1,1)),snowL,pS,false);}
{const bs=[],bl=[],bsn=[];for(const[x,z]of bambooC){const n=9+Math.floor(rnd()*6);for(let i=0;i<n;i++){const a=rnd()*TAU,r=rnd()*1.5,h=R(7,10.5),px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r,tz=R(-0.06,0.06),tx=R(-0.06,0.06);
    bs.push({x:px,y:h/2,z:pz,sx:1,sy:h,sz:1,rx:tx,rz:tz});for(let k=0;k<3;k++){const ly=h*(0.6+k*0.15);bl.push({x:px-tz*ly+R(-0.5,0.5),y:ly,z:pz+tx*ly+R(-0.5,0.5),sx:R(0.9,1.3),sy:0.35,sz:R(0.6,1),ry:rnd()*3,c:pickR([0x4f7a3a,0x5d8a44,0x6b9a4e])});}
    bsn.push({x:px-tz*h,y:h*0.92,z:pz+tx*h,sx:0.6,sy:0.2,sz:0.5});}}
  Inst(new THREE.CylinderGeometry(0.11,0.13,1,6),L(0x7fa25a,0.6),bs);Inst(flat(new THREE.IcosahedronGeometry(1,0)),L(0xffffff,0.8),bl,false);Inst(flat(new THREE.IcosahedronGeometry(1,0)),snowL,bsn,false);}
{const cs=[];for(const[x,z,s]of cairnL){let y=0;for(let i=0;i<5;i++){const w=(1.1-i*0.17)*s,h=(0.5-i*0.05)*s;cs.push({x:x+R(-0.08,0.08),y:y+h/2,z:z+R(-0.08,0.08),sx:w,sy:h/2,sz:w*0.9,ry:rnd()*3,c:pickR([0x8e9095,0x9c9a93,0x7d7f84,0xa8a49c])});y+=h*0.92;}
    cs.push({x,y:y+0.05,z,sx:0.35*s,sy:0.12*s,sz:0.3*s,c:0xf6f8fc});}
  Inst(flat(new THREE.IcosahedronGeometry(1,1)),L(0xffffff,0.95),cs);}
function jangTex(k){const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');x.fillStyle='#a8784e';x.fillRect(0,0,128,512);
  for(let i=0;i<40;i++){x.strokeStyle='rgba(60,35,15,'+(0.15+Math.random()*0.2)+')';x.beginPath();const px=Math.random()*128;x.moveTo(px,0);x.lineTo(px+Math.random()*10-5,512);x.stroke();}
  x.fillStyle='#2a1a10';x.strokeStyle='#2a1a10';x.lineWidth=6;
  x.beginPath();x.moveTo(18,70);x.quadraticCurveTo(40,52,56,72);x.moveTo(72,72);x.quadraticCurveTo(88,52,110,70);x.stroke();
  for(const ex of[38,90]){x.fillStyle='#f4ead8';x.beginPath();x.arc(ex,96,17,0,6.3);x.fill();x.fillStyle='#1a1008';x.beginPath();x.arc(ex,98,8,0,6.3);x.fill();}
  x.fillStyle='#8a5a36';x.beginPath();x.moveTo(64,100);x.lineTo(50,150);x.lineTo(78,150);x.fill();
  x.fillStyle='#3a1a10';x.fillRect(30,168,68,30);x.fillStyle='#f4ead8';for(let i=0;i<5;i++)x.fillRect(33+i*13,170,10,12);x.fillStyle=k?'#c43a2a':'#f4ead8';x.fillRect(30,160,8,22);x.fillRect(90,160,8,22);
  if(k){x.fillStyle='rgba(220,60,60,0.5)';x.beginPath();x.arc(28,128,12,0,6.3);x.arc(100,128,12,0,6.3);x.fill();}
  x.fillStyle='#1a1008';x.font='bold 34px sans-serif';x.textAlign='center';const txt=k?'지하여장군':'천하대장군';for(let i=0;i<5;i++)x.fillText(txt[i],64,250+i*52);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;}
{const jm=[jangTex(0),jangTex(1)].map(t=>new THREE.MeshStandardMaterial({map:t,roughness:0.9})),wd=L(0x9a6a43,0.9);
  for(const j of jangL){const g=new THREE.Group();g.position.set(j.x,0,j.z);g.rotation.y=j.ry;scene.add(g);
    mesh(geo('jang',()=>new THREE.BoxGeometry(1.2,6,1)),[wd,wd,wd,wd,jm[j.k],wd],0,3,0,g);
    if(j.k===0){mesh(geo('janghat',()=>new THREE.CylinderGeometry(0.62,0.75,1.2,10)),L(0x222222,0.6),0,6.6,0,g);mesh(geo('janghb',()=>new THREE.CylinderGeometry(1.0,1.0,0.1,14)),L(0x222222,0.6),0,6.05,0,g);mesh(geo('jangsn',()=>new THREE.CylinderGeometry(0.6,0.62,0.12,10)),snowL,0,7.25,0,g,false);}
    else{mesh(geo('jangtop',()=>new THREE.SphereGeometry(0.66,12,8,0,TAU,0,Math.PI/2)),wd,0,6,0,g).scale.set(1,0.6,0.85);mesh(geo('jangsn2',()=>new THREE.SphereGeometry(0.6,12,6,0,TAU,0,Math.PI/2)),snowL,0,6.08,0,g,false).scale.set(1,0.45,0.8);}
    addBox(j.x,j.z,0.8,0.8,7);}}
// ----- central plaza: palace gate, 청사초롱 tree, 해태, signpost -----
const plaza=new THREE.Mesh(new THREE.CylinderGeometry(30,30,0.12,48),new THREE.MeshStandardMaterial({color:0xffffff,map:TX_PAVE,roughness:0.85}));plaza.position.y=0.06;plaza.receiveShadow=true;scene.add(plaza);
{const posts=[],rails=[];const N=72;for(let i=0;i<N;i++){const a=i/N*TAU,deg=a/TAU*360;const nearGap=[0,90,135,180,270].some(g=>Math.abs(((deg-g+540)%360)-180)<(g===135?14:9));if(nearGap||Math.cos(a)>0.86)continue;
    const x=Math.sin(a)*29.4,z=Math.cos(a)*29.4;posts.push({x,y:0.65,z,sx:0.55,sy:1.3,sz:0.55});const a2=(i+0.5)/N*TAU,d2=((a2/TAU*360));
    if(![0,90,135,180,270].some(g=>Math.abs(((d2-g+540)%360)-180)<(g===135?14:9))&&Math.cos(a2)<=0.86)rails.push({x:Math.sin(a2)*29.4,y:0.95,z:Math.cos(a2)*29.4,sx:2.6,sy:0.22,sz:0.3,ry:a2});
    addBox(x,z,0.75,0.75,1.3);}
  Inst(BOX,stoneL,posts);Inst(BOX,stoneL,rails);}
{const GZ=26.5,g=new THREE.Group();g.position.set(0,0,GZ);scene.add(g);
  const archTex=ctex(512,256,(x,w,h)=>{x.drawImage(TX_STONE.image,0,0,w,h);x.drawImage(TX_STONE.image,256,0,w,h);
    for(const cx of[110,256,402]){const aw=cx===256?92:70,ah=cx===256?190:160;x.fillStyle='#1c1612';x.beginPath();x.moveTo(cx-aw/2,h);x.lineTo(cx-aw/2,h-ah+aw/2);x.arc(cx,h-ah+aw/2,aw/2,Math.PI,0);x.lineTo(cx+aw/2,h);x.fill();
      const g2=x.createLinearGradient(0,h-ah,0,h);g2.addColorStop(0,'rgba(255,190,110,0.0)');g2.addColorStop(1,'rgba(255,190,110,0.35)');x.fillStyle=g2;x.fill();}},1,1);
  const sm=stoneMat,am=new THREE.MeshStandardMaterial({map:archTex,roughness:0.9});
  mesh(BOX,[sm,sm,sm,sm,am,am],0,2.9,0,g).scale.set(24,5.8,7.5);
  const hallTex=ctex(256,64,(x,w,h)=>{x.fillStyle='#e9dcc0';x.fillRect(0,0,w,h);x.fillStyle='#a9473a';for(let i=0;i<=8;i++)x.fillRect(i*w/8-4,0,8,h);x.fillStyle='#5e8c7e';x.fillRect(0,0,w,10);x.fillStyle='#b5523b';x.fillRect(0,10,w,4);
    x.fillStyle='rgba(255,200,120,0.9)';for(let i=0;i<8;i++){x.fillRect(i*w/8+8,22,w/8-16,30);}x.fillStyle='#6a3a22';for(let i=0;i<8;i++)for(let k=1;k<4;k++)x.fillRect(i*w/8+8+k*(w/8-16)/4,22,2,30);},1,1);
  const hm=new THREE.MeshStandardMaterial({map:hallTex,roughness:0.7});
  mesh(BOX,[hm,hm,L(0x5e8c7e),hm,hm,hm],0,7.4,0,g).scale.set(18,3.2,5.4);
  mesh(BOX,L(0x5e8c7e,0.6),0,9.15,0,g).scale.set(19,0.5,6.2);
  const r1=mesh(HROOF,giwaMat,0,9.3,0,g);r1.scale.set(25,4.4,11);r1.material=giwaMat;const s1=mesh(HSNOW,snowRoofMat,0,9.3,0,g);s1.scale.set(25,4.4,11);
  const rr=mesh(BOX,L(0x2e333d,0.6),0,13.85,0,g);rr.scale.set(25*0.54+1,0.6,0.8);
  for(const s of[-1,1]){const w=mesh(BOX,new THREE.MeshStandardMaterial({map:TX_HWALL,roughness:0.85}),s*21,1.7,1.0,g);w.scale.set(18,3.4,1.2);const c=mesh(BOX,L(0x3b4250,0.6),s*21,3.55,1.0,g);c.scale.set(18.6,0.4,2.1);mesh(BOX,snowL,s*21,3.82,1.0,g,false).scale.set(18.4,0.18,1.7);
    addBox(s*21,GZ+1,9,0.8,3.8);}
  for(let i=-4;i<=4;i++)if(i)mesh(geo('gbulb',()=>new THREE.SphereGeometry(0.22,8,6)),HDRW(4),i*2.6,8.9,-3.25,g,false);
  addBox(0,GZ,12,3.8,14);
  const gl=new THREE.PointLight(0xffb060,1.6,30,1.8);gl.position.set(0,4,GZ-6);scene.add(gl);}
function makeHaetae(x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const st=new THREE.MeshStandardMaterial({color:0xb4b0a8,map:TX_STONE,roughness:0.95}),dk=L(0x6f6c66,0.95);
  mesh(BOX,st,0,0.6,0,g).scale.set(2.6,1.2,3.4);
  const hind=mesh(geo('ht1',()=>new THREE.SphereGeometry(1,12,10)),st,0,1.95,-0.7,g);hind.scale.set(0.95,0.8,1.0);
  const ch=mesh(geo('ht1',()=>new THREE.SphereGeometry(1,12,10)),st,0,2.55,0.35,g);ch.scale.set(0.8,1.05,0.75);
  for(const s of[-1,1]){const lg=mesh(BOX,st,s*0.42,1.75,1.05,g);lg.scale.set(0.38,1.1,0.42);mesh(geo('paw',()=>new THREE.SphereGeometry(0.28,8,6)),st,s*0.42,1.3,1.2,g);
    mesh(geo('hteye',()=>new THREE.SphereGeometry(0.13,8,6)),dk,s*0.3,3.85,1.38,g,false);}
  const mane=mesh(geo('htm',()=>new THREE.IcosahedronGeometry(1,1)),dk,0,3.55,0.55,g);mane.scale.set(0.95,0.95,0.75);
  const hd=mesh(geo('ht1',()=>new THREE.SphereGeometry(1,12,10)),st,0,3.6,0.95,g);hd.scale.set(0.72,0.66,0.68);
  const sn=mesh(BOX,st,0,3.4,1.55,g);sn.scale.set(0.8,0.5,0.5);mesh(BOX,dk,0,3.18,1.62,g,false).scale.set(0.6,0.08,0.4);
  const hn=mesh(geo('hthorn',()=>new THREE.ConeGeometry(0.12,0.45,6)),st,0,4.3,0.9,g);hn.rotation.x=0.3;
  const tl=mesh(geo('httail',()=>new THREE.IcosahedronGeometry(0.45,1)),dk,0,2.5,-1.55,g);
  mesh(geo('htsn',()=>new THREE.SphereGeometry(0.5,10,6,0,TAU,0,Math.PI/2)),snowL,0,4.0,0.85,g,false).scale.set(1,0.35,0.9);
  addBox(x,z,1.5,1.9,4.4);}
makeHaetae(-9.5,20.5,Math.PI);makeHaetae(9.5,20.5,Math.PI);
mesh(new THREE.CylinderGeometry(0.9,1.2,4,8),L(0x5a3a22),0,2,0,scene);
const layers=[[9,7,5],[7.4,6,9],[5.8,5.2,12.6],[4.2,4.4,15.8],[2.6,3.6,18.6]];
const orn=[],tl=[],lan=[],lanCap=[];
for(const[r,h,y]of layers){mesh(flat(new THREE.ConeGeometry(r,h,9)),L(0x2e5e45),0,y,0,scene);
  const sn=mesh(flat(new THREE.ConeGeometry(r*0.55,h*0.35,9)),snowL,0,y+h*0.33,0,scene,false);
  const nl=Math.round(r*1.3);for(let i=0;i<nl;i++){const a=i/nl*TAU+y*0.7,rr=r*0.74+0.25;lan.push({x:Math.sin(a)*rr,y:y-h*0.3,z:Math.cos(a)*rr,ry:a});lanCap.push({x:Math.sin(a)*rr,y:y-h*0.3+0.48,z:Math.cos(a)*rr});}
  for(let i=0;i<6;i++){const a=i/6*TAU+y*1.9+0.4,rr=r*0.6;orn.push({x:Math.sin(a)*rr,y:y-h*0.1,z:Math.cos(a)*rr,c:pickR([0xe8b04b,0xe8b04b,0xb5523b,0xf4f1ea])});}}
for(let i=0;i<200;i++){const k=i/200,y=3+k*17,r=(1-k)*8.6+0.4,a=k*TAU*7;tl.push({x:Math.sin(a)*r,y,z:Math.cos(a)*r,c:pickR([0xffd27a,0xfff0c8,0xffb347])});}
Inst(new THREE.SphereGeometry(0.42,12,8),new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.2,metalness:0.75}),orn,false);
{const ct=ctex(64,64,(x,w,h)=>{x.fillStyle='#2c4fa0';x.fillRect(0,0,w,h*0.5);x.fillStyle='#c8302a';x.fillRect(0,h*0.5,w,h*0.5);const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,0.35)');g.addColorStop(0.5,'rgba(255,240,200,0.35)');g.addColorStop(1,'rgba(0,0,0,0.35)');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='#e8b04b';x.fillRect(0,0,w,4);x.fillRect(0,h-4,w,4);x.fillRect(0,h*0.5-1,w,2);},1,1);
  const lm=new THREE.MeshBasicMaterial({map:ct});lm.color.setScalar(1.9);
  Inst(new THREE.CylinderGeometry(0.36,0.36,0.8,10),lm,lan,false);Inst(new THREE.CylinderGeometry(0.18,0.3,0.16,10),L(0xe8b04b,0.3,0.8),lanCap,false);}
Inst(new THREE.SphereGeometry(0.16,6,5),HDRW(5),tl,false);
const star=mesh(new THREE.OctahedronGeometry(1.5,0),E(0xffd84a,6),0,21.6,0,scene,false);
const gifts=[];for(let i=0;i<12;i++){const a=i/12*TAU,r=R(9.5,11.5),s=R(1,1.8);gifts.push({x:Math.sin(a)*r,y:s/2,z:Math.cos(a)*r,sx:s,sy:s,sz:s,ry:R(0,3),c:pickR([0xb3121f,0x2e5e45,0x2c4fa0,0xe8b04b,0xf4f1ea])});}
Inst(BOX,L(0xffffff),gifts);
addBox(0,0,5,5,40);
{const sc=document.createElement('canvas');sc.width=256;sc.height=64;const x=sc.getContext('2d');x.drawImage(TX_WOOD.image,0,0,256,64);x.fillStyle='rgba(60,30,10,0.25)';x.fillRect(0,0,256,64);x.strokeStyle='#3a2210';x.lineWidth=5;x.strokeRect(3,3,250,58);
  x.fillStyle='#fff3d6';x.font='bold 30px sans-serif';x.textAlign='center';x.fillText('선물 보충소 🎁',128,43);const st=new THREE.CanvasTexture(sc);st.encoding=THREE.sRGBEncoding;
  const g=new THREE.Group();g.position.set(0,0,-12.6);scene.add(g);const wm=new THREE.MeshStandardMaterial({map:TX_WOOD,roughness:0.8});
  mesh(new THREE.CylinderGeometry(0.16,0.2,4.6,8),wm,0,2.3,0.1,g);mesh(BOX,wm,0,3.4,0,g).scale.set(6.2,1.6,0.18);
  for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),new THREE.MeshBasicMaterial({map:st}));p.position.set(0,3.4,s*0.1);if(s<0)p.rotation.y=Math.PI;g.add(p);}
  const ar=mesh(BOX,wm,0.9,2.1,0.2,g);ar.scale.set(3.2,0.6,0.12);ar.rotation.z=0.12;mesh(BOX,snowL,0,4.28,0,g,false).scale.set(6.1,0.16,0.3);}
// ----- chimney smoke -----
const smokeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(235,235,240,0.9)');g.addColorStop(1,'rgba(235,235,240,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})();
const smokeP=[];for(let i=0;i<48;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,opacity:0,color:0xd8d6e0}));s.u={age:Math.random()*4,life:4,src:null};scene.add(s);smokeP.push(s);}
function updSmoke(dt){const cx=camera.position.x,cz=camera.position.z;for(const s of smokeP){const u=s.u;u.age+=dt;if(u.age>=u.life||!u.src){u.age=0;u.life=3+Math.random()*2;let best=null;for(let k=0;k<8;k++){const c=chimTops[Math.random()*chimTops.length|0];if(Math.hypot(c[0]-cx,c[2]-cz)<110){best=c;break;}}u.src=best||chimTops[0];s.position.set(u.src[0],u.src[1],u.src[2]);}
  const k=u.age/u.life;s.position.y+=1.3*dt;s.position.x+=0.6*dt;s.scale.setScalar(1+k*4);s.material.opacity=0.55*(1-k)*Math.min(1,k*5);}}

// rocket & launch pad
const RX=160,RZ=160;
const pad=new THREE.Mesh(new THREE.CylinderGeometry(25,26,0.4,28),L(0xa0a3aa));pad.position.set(RX,0.2,RZ);pad.receiveShadow=true;scene.add(pad);
const rk=new THREE.Group();rk.position.set(RX,5,RZ);scene.add(rk);
const white=L(0xf6f6f6),dark=L(0x2a2c33);
mesh(new THREE.CylinderGeometry(3.2,3.2,40,18),white,0,20,0,rk);mesh(new THREE.CylinderGeometry(3.26,3.26,1.6,18),dark,0,28,0,rk);
mesh(new THREE.CylinderGeometry(3.26,3.26,0.8,18),dark,0,6,0,rk);mesh(new THREE.ConeGeometry(3.2,9,18),white,0,44.5,0,rk);
for(let i=0;i<4;i++){const f=mesh(BOX,dark,Math.sin(i*TAU/4)*3.6,2.6,Math.cos(i*TAU/4)*3.6,rk);f.scale.set(0.35,5,2.4);f.rotation.y=i*TAU/4;}
for(let i=0;i<3;i++)mesh(geo('bell',()=>new THREE.CylinderGeometry(0.6,1.25,2,10)),dark,Math.sin(i*TAU/3)*1.4,-1,Math.cos(i*TAU/3)*1.4,rk);
const flame=new THREE.Mesh(new THREE.ConeGeometry(2.6,14,12,1,true),new THREE.MeshBasicMaterial({color:0xffa53a,transparent:true,opacity:0.9}));flame.rotation.x=Math.PI;flame.position.y=-9;flame.visible=false;rk.add(flame);
const mountL=[];for(let i=0;i<4;i++){const a=i*TAU/4+Math.PI/4;mountL.push({x:RX+Math.sin(a)*3.6,y:2.4,z:RZ+Math.cos(a)*3.6,sx:1,sy:4.8,sz:1});}
const TWX=RX+10;const tw=[];for(const sx of[-2,2])for(const sz of[-2,2])tw.push({x:TWX+sx,y:30,z:RZ+sz,sx:0.5,sy:60,sz:0.5});
for(let y=4;y<60;y+=6){tw.push({x:TWX,y,z:RZ-2,sx:4.4,sy:0.35,sz:0.35},{x:TWX,y,z:RZ+2,sx:4.4,sy:0.35,sz:0.35},{x:TWX-2,y,z:RZ,sx:0.35,sy:0.35,sz:4.4},{x:TWX+2,y,z:RZ,sx:0.35,sy:0.35,sz:4.4});
  tw.push({x:TWX,y:y+3,z:RZ-2,sx:0.25,sy:0.25,sz:6.2,ry:Math.PI/2,rz:0.95});}
tw.push({x:TWX-5,y:42,z:RZ,sx:7,sy:0.7,sz:1.4},{x:TWX-5,y:30,z:RZ,sx:7,sy:0.7,sz:1.4});
Inst(BOX,L(0x6d707a),tw.concat(mountL));
addBox(RX,RZ,4.2,4.2,60);addBox(TWX,RZ,2.6,2.6,62);
const tankL=[{x:RX-16,y:4,z:RZ+12},{x:RX-16,y:4,z:RZ+4}];for(const t of tankL){mesh(geo('tank',()=>new THREE.CylinderGeometry(2.6,2.6,8,14)),white,t.x,t.y,t.z,scene);addBox(t.x,t.z,2.6,2.6,8);}

// ---------- textures / fx ----------
function tex(draw,sz=64){const c=document.createElement('canvas');c.width=c.height=sz;draw(c.getContext('2d'),sz);return new THREE.CanvasTexture(c);}
const heartPath=(x,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(32,56);x.bezierCurveTo(2,34,6,8,20,8);x.bezierCurveTo(28,8,32,14,32,20);x.bezierCurveTo(32,14,36,8,44,8);x.bezierCurveTo(58,8,62,34,32,56);x.fill();};
const TEX={heart:tex(x=>heartPath(x,'#ff3d6e')),pink:tex(x=>heartPath(x,'#ff8fc8')),
  lips:tex(x=>{x.fillStyle='#e0144c';x.beginPath();x.moveTo(6,32);x.quadraticCurveTo(20,12,32,22);x.quadraticCurveTo(44,12,58,32);x.quadraticCurveTo(32,58,6,32);x.fill();x.strokeStyle='#8a0026';x.lineWidth=3;x.beginPath();x.moveTo(10,32);x.quadraticCurveTo(32,38,54,32);x.stroke();}),
  puff:tex((x,s)=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(255,255,255,0.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);}),
  star:tex(x=>{x.fillStyle='#ffe04a';x.beginPath();for(let i=0;i<10;i++){const r=i%2?11:28,a=i*Math.PI/5-Math.PI/2;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r);}x.fill();}),
  bang:tex(x=>{x.fillStyle='#fff36b';x.beginPath();for(let i=0;i<16;i++){const r=i%2?14:30,a=i*Math.PI/8;x.lineTo(32+Math.cos(a)*r,32+Math.sin(a)*r);}x.fill();x.fillStyle='#e8303a';x.font='bold 22px sans-serif';x.textAlign='center';x.fillText('꽉!',32,40);})};
const fxs=[];
function fx(t,x,y,z,o={}){let s=fxs.find(s=>!s.visible);if(!s){if(fxs.length>70)return;s=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false}));scene.add(s);fxs.push(s);}
  s.material.map=t;s.material.opacity=1;s.material.needsUpdate=true;s.visible=true;s.position.set(x,y,z);
  s.u={life:o.life||1.2,age:0,vx:o.vx||0,vy:o.vy??1.6,vz:o.vz||0,s0:o.s0||0.8,s1:o.s1||1.2,fade:o.fade??1};s.scale.setScalar(s.u.s0);return s;}
function updFx(dt){for(const s of fxs){if(!s.visible)continue;const u=s.u;u.age+=dt;const k=u.age/u.life;if(k>=1){s.visible=false;continue;}
  s.position.x+=u.vx*dt;s.position.y+=u.vy*dt;s.position.z+=u.vz*dt;s.scale.setScalar(u.s0+(u.s1-u.s0)*k);s.material.opacity=u.fade?(1-k)*(u.op||1):1;}}
function hearts(x,y,z,n=6,t=TEX.heart){for(let i=0;i<n;i++)fx(t,x+(Math.random()-.5)*1.4,y+Math.random(),z+(Math.random()-.5)*1.4,{vy:1.5+Math.random()*1.5,vx:(Math.random()-.5),vz:(Math.random()-.5),s0:0.5,s1:1.1,life:1.3+Math.random()*.5});}
// steam
const steam=[];for(let i=0;i<26;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.puff,transparent:true,depthWrite:false,opacity:0}));s.u={age:Math.random()*3,life:3};scene.add(s);steam.push(s);}
let launch=null;
function updSteam(dt){for(const s of steam){const u=s.u;u.age+=dt*(launch?2.5:1);if(u.age>=u.life){u.age=0;const a=Math.random()*TAU;u.a=a;u.sp=launch?10:2.5+Math.random()*2;s.position.set(RX+Math.sin(a)*3,rk.position.y-2+Math.random(),RZ+Math.cos(a)*3);}
  const k=u.age/u.life;s.position.x+=Math.sin(u.a||0)*u.sp*dt;s.position.z+=Math.cos(u.a||0)*u.sp*dt;s.position.y+=(launch?1:1.6)*dt;s.scale.setScalar(2+k*(launch?16:7));s.material.opacity=0.75*(1-k)*Math.min(1,k*6);}}

// snow
const SN=isMobile?900:1600;const sp=new Float32Array(SN*3),sv=new Float32Array(SN);
for(let i=0;i<SN;i++){sp[i*3]=R(-60,60);sp[i*3+1]=R(0,45);sp[i*3+2]=R(-60,60);sv[i]=R(2,4.5);}
const snowG=new THREE.BufferGeometry();snowG.setAttribute('position',new THREE.BufferAttribute(sp,3));
const snow=new THREE.Points(snowG,new THREE.PointsMaterial({color:0xffffff,size:0.35,transparent:true,opacity:0.9,map:TEX.puff,depthWrite:false}));snow.frustumCulled=false;scene.add(snow);
function updSnow(dt,cx,cz,t){for(let i=0;i<SN;i++){const j=i*3;sp[j+1]-=sv[i]*dt;sp[j]+=Math.sin(t+i)*0.4*dt;if(sp[j+1]<0)sp[j+1]+=45;
  if(sp[j]-cx>60)sp[j]-=120;else if(sp[j]-cx<-60)sp[j]+=120;if(sp[j+2]-cz>60)sp[j+2]-=120;else if(sp[j+2]-cz<-60)sp[j+2]+=120;}snowG.attributes.position.needsUpdate=true;}

// skid marks
const SKN=300;const skid=new THREE.InstancedMesh(new THREE.PlaneGeometry(0.45,0.9).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x2a2a30,transparent:true,opacity:0.45,depthWrite:false}),SKN);
skid.count=0;skid.frustumCulled=false;scene.add(skid);let skidI=0;const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_v=new THREE.Vector3(),_s=new THREE.Vector3(1,1,1),_Y=new THREE.Vector3(0,1,0);
function addSkid(x,z,h){_q.setFromAxisAngle(_Y,h);_m.compose(_v.set(x,0.09,z),_q,_s);skid.setMatrixAt(skidI,_m);skidI=(skidI+1)%SKN;skid.count=Math.min(SKN,skid.count+1);skid.instanceMatrix.needsUpdate=true;}

// ---------- characters ----------
const SKIN=0xe2a77f;
function limbs(g,P,legMat,bootMat,armMat,handMat,hipW,shY){
  P.legs=[];for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(s*hipW,1.05,0);g.add(piv);
    mesh(geo('thigh',()=>new THREE.CylinderGeometry(0.22,0.19,0.55,8)),legMat,0,-0.28,0,piv);
    mesh(geo('boot',()=>new THREE.CylinderGeometry(0.22,0.24,0.55,8)),bootMat,0,-0.72,0,piv);
    mesh(geo('toe',()=>new THREE.BoxGeometry(0.38,0.18,0.5)),bootMat,0,-0.95,0.1,piv);P.legs.push(piv);}
  P.arms=[];for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(s*0.8,shY,0);piv.rotation.z=s*0.28;g.add(piv);
    mesh(geo('sleeve',()=>new THREE.SphereGeometry(0.27,8,6)),armMat,0,-0.05,0,piv);
    mesh(geo('arm',()=>new THREE.CylinderGeometry(0.17,0.14,0.8,8)),handMat,0,-0.5,0,piv);
    mesh(geo('hand',()=>new THREE.SphereGeometry(0.15,8,6)),L(SKIN),0,-0.92,0,piv);P.arms.push(piv);}}

function makePlayer_old(){
  const g=new THREE.Group(),P={g};
  const skin=new THREE.MeshStandardMaterial({color:SKIN,roughness:0.5});
  const velvet=c=>new THREE.MeshPhysicalMaterial({color:c,roughness:0.72,sheen:1,sheenRoughness:0.3,sheenColor:new THREE.Color(0xff8a9a)});
  const red=velvet(0xb0101d),fur=new THREE.MeshStandardMaterial({color:0xfdfcf8,roughness:1}),
    blk=new THREE.MeshStandardMaterial({color:0x0d0d0d,roughness:0.28,metalness:0.1}),hair=new THREE.MeshStandardMaterial({color:0x17110e,roughness:0.42,side:THREE.DoubleSide}),
    dark=new THREE.MeshStandardMaterial({color:0x5a1e1e,roughness:0.5}),white=new THREE.MeshStandardMaterial({color:0xffffff,roughness:0.2}),
    belt=new THREE.MeshStandardMaterial({color:0x141414,roughness:0.35}),gold=new THREE.MeshStandardMaterial({color:0xd9a93a,roughness:0.25,metalness:1}),
    beardM=new THREE.MeshStandardMaterial({color:0xf2f0ea,roughness:1,side:THREE.DoubleSide});
  const cap=(r,l)=>geo('cap'+r+'_'+l,()=>new THREE.CapsuleGeometry(r,l,6,14));const sph=(r,a=24,b=16)=>geo('sp'+r+a,()=>new THREE.SphereGeometry(r,a,b));
  P.legs=[];for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(s*0.32,1.05,0);g.add(piv);
    mesh(cap(0.25,0.3),red,0,-0.2,0,piv);
    const fb=mesh(geo('pfb',()=>new THREE.TorusGeometry(0.25,0.09,8,20)),fur,0,-0.44,0,piv);fb.rotation.x=Math.PI/2;
    mesh(geo('pboot',()=>new THREE.CylinderGeometry(0.23,0.25,0.55,20)),blk,0,-0.74,0,piv);
    const toe=mesh(sph(0.25),blk,0,-0.95,0.12,piv);toe.scale.set(1,0.55,1.45);P.legs.push(piv);}
  const sk=new THREE.Group();g.add(sk);P.skirt=sk;
  mesh(new THREE.CylinderGeometry(0.86,0.98,0.5,36,1,true),red,0,1.2,0,sk).material.side=THREE.DoubleSide;
  const hem=mesh(new THREE.TorusGeometry(0.98,0.12,10,40),fur,0,0.96,0,sk);hem.rotation.x=Math.PI/2;
  mesh(new THREE.SphereGeometry(0.8,40,28),red,0,1.72,0.02,g).scale.set(1.12,1.04,1.04);
  const bt=mesh(new THREE.TorusGeometry(0.87,0.09,8,40),belt,0,1.36,0.02,g);bt.rotation.x=Math.PI/2;bt.scale.set(1.03,0.98,1.6);
  mesh(BOX,gold,0,1.36,0.92,g).scale.set(0.34,0.28,0.06);mesh(BOX,belt,0,1.36,0.95,g,false).scale.set(0.2,0.14,0.04);
  tube([[0,1.0,0.99],[0,1.2,0.95],[0,1.55,0.9],[0,1.85,0.82],[0,2.08,0.6]],0.12,fur,g,24);
  const col=mesh(new THREE.TorusGeometry(0.46,0.15,12,36),fur,0,2.2,0.02,g);col.rotation.x=Math.PI/2;
  mesh(geo('neck',()=>new THREE.CylinderGeometry(0.22,0.26,0.3,16)),skin,0,2.35,0,g);
  P.arms=[];for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(s*0.88,2.08,0);piv.rotation.z=s*0.28;g.add(piv);
    mesh(sph(0.27),red,0,-0.05,0,piv);mesh(cap(0.2,0.42),red,0,-0.4,0,piv);
    const c=mesh(geo('acuff',()=>new THREE.TorusGeometry(0.2,0.08,8,16)),fur,0,-0.72,0,piv);c.rotation.x=Math.PI/2;
    mesh(sph(0.16),skin,0,-0.9,0.02,piv);P.arms.push(piv);}
  const sack=new THREE.Group();sack.position.set(0.1,2.05,-0.95);sack.rotation.z=-0.25;g.add(sack);const sm2=new THREE.MeshStandardMaterial({color:0x9a6b3e,roughness:1});
  mesh(sph(0.6),sm2,0,0,0,sack).scale.set(1.05,1.15,0.8);mesh(geo('sackn',()=>new THREE.CylinderGeometry(0.16,0.3,0.35,12)),sm2,0,0.75,0,sack);
  const tie=mesh(geo('sackt',()=>new THREE.TorusGeometry(0.17,0.04,6,14)),L(0xb3121f),0,0.66,0,sack);tie.rotation.x=Math.PI/2;
  for(const[x,c]of[[-0.22,0xb3121f],[0.2,0x2e5e45]]){const b=mesh(BOX,L(c,0.5),x,0.98,0,sack);b.scale.setScalar(0.32);b.rotation.y=x*3;}
  const H=new THREE.Group();H.position.y=2.86;g.add(H);P.head=H;
  mesh(new THREE.SphereGeometry(0.5,40,30),skin,0,0,0,H).scale.set(1.06,0.98,1);
  for(const s of[-1,1]){
    mesh(sph(0.19),skin,s*0.27,-0.13,0.31,H);
    const sc=mesh(sph(0.075,16,12),white,s*0.17,0.06,0.44,H,false);sc.scale.set(1.15,0.75,0.5);
    mesh(sph(0.045,12,10),B(0x120c08),s*0.17,0.06,0.47,H,false);
    mesh(sph(0.014,6,4),B(0xffffff),s*0.17+0.015,0.08,0.505,H,false);
    const br=mesh(cap(0.022,0.12),hair,s*0.17,0.18,0.45,H,false);br.rotation.z=Math.PI/2-s*0.18;
    const mu=mesh(cap(0.032,0.13),hair,s*0.075,-0.1,0.51,H,false);mu.rotation.z=s*(Math.PI/2-0.3);
    mesh(sph(0.05,10,8),skin,s*0.49,0,0,H);
    const bs=mesh(new THREE.SphereGeometry(0.535,24,12,Math.PI/2+s*0.42-(s>0?0:1.25),1.25,Math.PI*0.53,Math.PI*0.28),beardM,0,-0.02,0,H);bs.scale.set(1.08,1,1.06);}
  const chin=mesh(new THREE.SphereGeometry(0.535,24,10,Math.PI/2-0.9,1.8,Math.PI*0.72,Math.PI*0.2),beardM,0,-0.02,0,H);chin.scale.set(1.08,1,1.06);
  mesh(sph(0.085,16,12),skin,0,-0.03,0.5,H).scale.set(1,0.85,0.9);
  const mo=mesh(geo('smile',()=>new THREE.TorusGeometry(0.1,0.024,8,20,Math.PI)),dark,0,-0.19,0.465,H,false);mo.rotation.z=Math.PI;mo.rotation.x=-0.25;
  const gt=mesh(geo('goatee2',()=>new THREE.ConeGeometry(0.08,0.26,14)),hair,0,-0.38,0.46,H);gt.rotation.x=Math.PI+0.35;
  const lh=new THREE.CylinderGeometry(0.535,0.74,1.55,36,6,true,Math.PI*0.34,Math.PI*1.32);{const p=lh.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=Math.atan2(p.getX(i),p.getZ(i));if(y<-0.7){p.setY(i,y+Math.sin(a*9)*0.06);}const f=1+Math.sin(a*23)*0.012;p.setX(i,p.getX(i)*f);p.setZ(i,p.getZ(i)*f);}lh.computeVertexNormals();}
  mesh(lh,hair,0,-0.74,-0.02,H);
  mesh(new THREE.SphereGeometry(0.54,40,20,0,TAU,0,Math.PI*0.43),hair,0,0.03,-0.03,H).rotation.x=-0.38;
  for(const s of[-1,1])for(let k=0;k<2;k++){const l=mesh(cap(0.085,0.85),hair,s*(0.5+k*0.06),-0.62,0.12-k*0.13,H);l.rotation.z=s*0.12;l.rotation.x=-0.18;}
  // Santa hat
  const hat=new THREE.Group();hat.position.set(0,0.22,-0.02);hat.rotation.x=-0.18;H.add(hat);
  const cg=new THREE.ConeGeometry(0.5,1.15,28,10,true);{const p=cg.attributes.position;for(let i=0;i<p.count;i++){const t=(p.getY(i)+0.575)/1.15;p.setZ(i,p.getZ(i)-t*t*0.6);p.setY(i,p.getY(i)-t*t*0.28);}cg.computeVertexNormals();}
  mesh(cg,red,0,0.6,0,hat).material=red;mesh(new THREE.TorusGeometry(0.52,0.13,12,36),fur,0,0.05,0,hat).rotation.x=Math.PI/2;
  mesh(sph(0.15,16,12),fur,0,0.6+0.575-0.28,-0.6,hat);
  g.traverse(o=>{if(o.isMesh&&o.castShadow!==false)o.castShadow=true;});
  return P;}

const STRIPE_T={};function stripeTex(a,b){const k=a+'_'+b;if(STRIPE_T[k])return STRIPE_T[k];return STRIPE_T[k]=ctex(16,64,(x,w,h)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?b:a;x.fillRect(0,i*8,w,8);}},4,1);}
function makeNPC_old(o){
  const g=new THREE.Group(),P={g};const body=new THREE.Group();g.add(body);const slim=o.slim?1:0;if(slim)body.scale.set(0.8,1.06,0.82);
  const coat=new THREE.MeshStandardMaterial({color:o.coat,roughness:o.puff?0.45:0.8,side:THREE.DoubleSide}),coatD=L(new THREE.Color(o.coat).multiplyScalar(0.72).getHex(),0.6),pants=L(o.pants??0x2c3445),boot=L(o.boots??0x2a1d14,0.5);
  const hem=o.hem??0.6,hemR=o.hemR??0.9;
  P.legs=[];for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(s*0.27,1.05,0);body.add(piv);
    mesh(geo('nthigh',()=>new THREE.CylinderGeometry(0.22,0.19,0.6,10)),pants,0,-0.28,0,piv);
    mesh(geo('nboot',()=>new THREE.CylinderGeometry(0.21,0.23,0.5,10)),boot,0,-0.74,0,piv);
    const t=mesh(geo('ntoe',()=>new THREE.SphereGeometry(0.23,10,8)),boot,0,-0.94,0.1,piv);t.scale.set(1,0.5,1.4);P.legs.push(piv);}
  mesh(geo('nbelly',()=>new THREE.SphereGeometry(0.76,28,20)),coat,0,1.72,0,body).scale.set(1.1,1.02,1.0);
  const top=1.5,skH=top-hem;if(skH>0.05){mesh(new THREE.CylinderGeometry(0.8,hemR,skH,28,1,true),coat,0,(top+hem)/2,0,body);const hr=mesh(new THREE.TorusGeometry(hemR,0.06,6,28),coatD,0,hem,0,body);hr.rotation.x=Math.PI/2;}
  if(o.puff){for(const dy of[-0.3,0.05,0.38]){const rr=0.76*Math.sqrt(1-Math.pow(dy/0.8,2));const q=mesh(new THREE.TorusGeometry(rr,0.05,6,28),coatD,0,1.72+dy,0,body);q.rotation.x=Math.PI/2;q.scale.set(1.1,1,1);}
    for(let y=hem+0.25;y<top-0.05;y+=0.3){const k=(y-hem)/skH,rr=hemR+(0.8-hemR)*k;const q=mesh(new THREE.TorusGeometry(rr,0.05,6,28),coatD,0,y,0,body);q.rotation.x=Math.PI/2;}}
  if(o.stripe){const q=mesh(new THREE.TorusGeometry(0.82,0.06,6,28),L(0xc8ccd2,0.3,0.6),0,1.45,0,body);q.rotation.x=Math.PI/2;q.scale.set(1.06,1,1);}
  if(o.belt){const q=mesh(new THREE.TorusGeometry(0.81,0.07,6,28),L(o.belt,0.5),0,1.38,0,body);q.rotation.x=Math.PI/2;q.scale.set(1.06,1,1);}
  if(o.sash){const q=mesh(new THREE.TorusGeometry(0.84,0.08,6,28),L(o.sash,0.5),0,1.75,0,body);q.rotation.x=Math.PI/2;q.rotation.y=0.55;q.scale.set(1.05,1,1);}
  if(o.buttons)for(const s of[-1,1])for(let k=0;k<3;k++)mesh(geo('nbtn',()=>new THREE.SphereGeometry(0.045,6,4)),L(0xd9a93a,0.3,0.8),s*0.22,1.95-k*0.25,0.72-k*0.02,body,false);
  if(o.roundel){const rt=ctex(64,64,(x)=>{x.fillStyle='#c99a3a';x.beginPath();x.arc(32,32,30,0,6.3);x.fill();x.strokeStyle='#8a6420';x.lineWidth=3;x.beginPath();for(let a=0;a<12;a+=0.2)x.lineTo(32+Math.cos(a)*a*2.2,32+Math.sin(a)*a*2.2);x.stroke();},1,1);
    const rp=mesh(new THREE.CircleGeometry(0.34,24),new THREE.MeshStandardMaterial({map:rt,roughness:0.5,metalness:0.4}),0,1.82,0.79,body,false);rp.rotation.x=-0.15;}
  if(o.fur){const f=mesh(new THREE.TorusGeometry(0.45,0.15,10,28),L(o.fur,1),0,2.2,0,body);f.rotation.x=Math.PI/2;}
  const sc=mesh(geo('nscarf',()=>new THREE.TorusGeometry(0.4,0.13,8,20)),L(o.scarf),0,2.25,0,body);sc.rotation.x=Math.PI/2;
  if(o.scarfTail){const t=mesh(BOX,L(o.scarf),0.22,1.85,0.72,body);t.scale.set(0.22,0.75,0.08);t.rotation.z=0.08;}
  P.arms=[];for(const s of[-1,1]){const piv=new THREE.Group();piv.position.set(s*0.84,2.08,0);piv.rotation.z=s*0.28;body.add(piv);
    mesh(geo('nsh',()=>new THREE.SphereGeometry(0.26,10,8)),coat,0,-0.05,0,piv);
    if(o.wide)mesh(geo('nwsl',()=>new THREE.CylinderGeometry(0.2,0.34,0.75,12,1,true)),coat,0,-0.42,0,piv);else mesh(geo('nsl',()=>new THREE.CapsuleGeometry(0.19,0.45,4,10)),coat,0,-0.4,0,piv);
    mesh(geo('nhand',()=>new THREE.SphereGeometry(0.15,8,6)),L(o.glove??o.skin),0,-0.86,0,piv);P.arms.push(piv);}
  if(o.prop)o.prop(P.arms[1]);
  const H=new THREE.Group();H.position.y=slim?2.86*1.06:2.82;g.add(H);P.head=H;if(slim)H.scale.setScalar(0.92);
  P.headMat=new THREE.MeshStandardMaterial({color:o.skin,roughness:0.55});P.skin=new THREE.Color(o.skin);
  const hm=L(o.hair);
  mesh(geo('nhead2',()=>new THREE.SphereGeometry(0.46,24,18)),P.headMat,0,0,0,H).scale.set(o.face==='beard'?1.08:1,1,1);
  mesh(geo('nnose',()=>new THREE.SphereGeometry(0.075,10,8)),P.headMat,0,-0.05,0.46,H);
  if(o.face==='beard'){for(const s of[-1,1])mesh(geo('ncheek',()=>new THREE.SphereGeometry(0.17,10,8)),P.headMat,s*0.25,-0.14,0.28,H);}
  if(o.glasses){const gm=L(o.glasses,0.25,0.3),lm=new THREE.MeshStandardMaterial({color:0x1a0606,roughness:0.1,metalness:0.6});
    mesh(BOX,gm,0,0.08,0.45,H,false).scale.set(0.72,0.06,0.04);for(const s of[-1,1]){const l=mesh(geo('nlens',()=>new THREE.SphereGeometry(0.12,12,8)),lm,s*0.17,0.04,0.43,H,false);l.scale.set(1.25,0.75,0.4);const fr=mesh(geo('nlf',()=>new THREE.TorusGeometry(0.12,0.025,6,16)),gm,s*0.17,0.04,0.45,H,false);fr.scale.set(1.25,0.75,1);}}
  else{for(const s of[-1,1]){mesh(geo('neye2',()=>new THREE.SphereGeometry(0.055,8,6)),B(0x111111),s*0.15,0.05,0.42,H,false);if(o.face==='girl'){const l=mesh(BOX,B(0x111111),s*0.19,0.1,0.42,H,false);l.scale.set(0.08,0.015,0.02);l.rotation.z=-s*0.4;}}}
  if(o.face==='beard'){const mu=mesh(BOX,hm,0,-0.12,0.47,H,false);mu.scale.set(0.28,0.05,0.05);const gt=mesh(geo('ngoat',()=>new THREE.ConeGeometry(0.07,0.2,8)),hm,0,-0.36,0.4,H);gt.rotation.x=Math.PI+0.35;}
  mesh(BOX,B(o.face==='girl'?0xc84a5a:0x8a3a3a),0,-0.2,0.43,H,false).scale.set(0.13,0.03,0.02);
  if(o.face==='girl'){for(const s of[-1,1])mesh(geo('nblush',()=>new THREE.SphereGeometry(0.06,8,6)),new THREE.MeshStandardMaterial({color:0xf08a9a,transparent:true,opacity:0.5}),s*0.25,-0.08,0.38,H,false);}
  if(o.longHair){const lh=mesh(geo('nlhair',()=>new THREE.CylinderGeometry(0.47,0.6,1.3,20,1,true,Math.PI*0.36,Math.PI*1.28)),new THREE.MeshStandardMaterial({color:o.hair,roughness:0.5,side:THREE.DoubleSide}),0,-0.6,-0.02,H);}
  mesh(geo('nhcap',()=>new THREE.SphereGeometry(0.49,20,10,0,TAU,0,Math.PI*0.45)),hm,0,0.03,-0.03,H).rotation.x=-0.3;
  if(o.braids){for(const s of[-1,1]){for(let k=0;k<6;k++)mesh(geo('nbr',()=>new THREE.SphereGeometry(0.1,8,6)),hm,s*0.36,-0.35-k*0.17,0.2+k*0.02,H);const rb=mesh(BOX,L(0xd0182a,0.5),s*0.36,-1.38,0.32,H);rb.scale.set(0.26,0.12,0.08);
    const bow=mesh(geo('nbow',()=>new THREE.TorusGeometry(0.1,0.04,6,12)),L(0xd0182a,0.5),s*0.36,-1.36,0.33,H);}}
  const hc=o.hatC;
  if(o.hat==='beanie'){const bm=o.stripes?new THREE.MeshStandardMaterial({map:stripeTex(o.stripes[0],o.stripes[1]),roughness:0.9}):L(hc,0.9);
    const b=mesh(geo('nbean',()=>new THREE.SphereGeometry(0.5,20,12,0,TAU,0,Math.PI*0.5)),bm,0,0.08,-0.02,H);b.scale.set(1,1.12,1);
    const cf=mesh(geo('ncuff',()=>new THREE.TorusGeometry(0.48,0.09,8,24)),bm,0,0.1,-0.02,H);cf.rotation.x=Math.PI/2;if(o.pom)mesh(geo('npom',()=>new THREE.SphereGeometry(0.15,10,8)),L(o.pom,0.95),0,0.66,-0.02,H);}
  else if(o.hat==='gwanmo'){const k=L(0x141414,0.45);mesh(geo('gw1',()=>new THREE.CylinderGeometry(0.47,0.5,0.4,20)),k,0,0.22,-0.02,H);mesh(geo('gw2',()=>new THREE.SphereGeometry(0.42,16,8,0,TAU,0,Math.PI/2)),k,0,0.4,-0.12,H).scale.set(1,0.8,0.9);
    for(const s of[-1,1]){const w=mesh(geo('gw3',()=>new THREE.CylinderGeometry(0.17,0.17,0.04,16)),k,s*0.27,0.82,-0.22,H);w.rotation.x=Math.PI/2;const w2=mesh(geo('gw4',()=>new THREE.CylinderGeometry(0.2,0.2,0.03,16)),k,s*0.66,0.3,-0.22,H);w2.rotation.x=Math.PI/2;w2.scale.set(1.3,1,0.8);}
    mesh(BOX,L(0xd9a93a,0.3,0.8),0,0.32,0.47,H,false).scale.set(0.06,0.28,0.03);}
  else if(o.hat==='cap'){mesh(geo('ncap',()=>new THREE.SphereGeometry(0.49,20,10,0,TAU,0,Math.PI*0.5)),L(hc,0.7),0,0.08,-0.02,H).scale.set(1,0.85,1);const br=mesh(geo('nbrim',()=>new THREE.CylinderGeometry(0.34,0.34,0.04,16,1,false,-Math.PI/2,Math.PI)),L(hc,0.7),0,0.1,0.38,H);br.scale.set(1.2,1,1);}
  else if(o.hat==='police'){const m=L(hc,0.6);mesh(geo('pc1',()=>new THREE.CylinderGeometry(0.49,0.48,0.22,20)),m,0,0.16,0,H);mesh(geo('pc2',()=>new THREE.CylinderGeometry(0.62,0.5,0.24,20)),m,0,0.38,-0.03,H);
    const v=mesh(geo('pcv',()=>new THREE.CylinderGeometry(0.32,0.32,0.035,16,1,false,-Math.PI/2,Math.PI)),L(0x0a0a0a,0.2),0,0.08,0.4,H);v.scale.set(1.3,1,1);v.rotation.x=0.25;
    mesh(geo('pcb',()=>new THREE.SphereGeometry(0.07,8,6)),L(0xd9a93a,0.3,0.9),0,0.38,0.58,H,false);mesh(BOX,L(0xd9a93a,0.3,0.9),0,0.2,0.49,H,false).scale.set(0.6,0.04,0.02);}
  else if(o.hat==='bucket'){const m=L(hc,0.9);mesh(geo('bk1',()=>new THREE.CylinderGeometry(0.4,0.48,0.42,20)),m,0,0.3,0,H);mesh(geo('bk2',()=>new THREE.CylinderGeometry(0.48,0.74,0.18,24,1,true)),new THREE.MeshStandardMaterial({color:hc,roughness:0.9,side:THREE.DoubleSide}),0,0.06,0,H);}
  else if(o.hat==='phones'){const m=L(0xf4f4f4,0.4);const b=mesh(geo('hp1',()=>new THREE.TorusGeometry(0.52,0.05,6,20,Math.PI)),m,0,0.02,0,H);for(const s of[-1,1]){const c=mesh(geo('hp2',()=>new THREE.CylinderGeometry(0.2,0.2,0.16,16)),m,s*0.5,0,0,H);c.rotation.z=Math.PI/2;}}
  else if(o.hat==='santa'){mesh(geo('sh',()=>new THREE.ConeGeometry(0.44,0.8,10)),L(0xc8102e),0,0.5,-0.05,H).rotation.x=-0.35;const r=mesh(geo('shr',()=>new THREE.TorusGeometry(0.42,0.1,6,14)),L(0xffffff),0,0.15,0,H);r.rotation.x=Math.PI/2;}
  g.traverse(m=>{if(m.isMesh&&m.castShadow!==false)m.castShadow=true;});
  g.scale.setScalar(o.sc||1);return P;}

// ===== remaster: photoreal character billboards from approved sheets =====
const CHAR_META={"감찰관": {"front": {"w": 282, "h": 660}, "side": {"w": 182, "h": 662}, "back": {"w": 279, "h": 655}}, "교관": {"front": {"w": 288, "h": 646}, "side": {"w": 192, "h": 647}, "back": {"w": 278, "h": 640}}, "세자": {"front": {"w": 316, "h": 645}, "side": {"w": 205, "h": 648}, "back": {"w": 298, "h": 645}}, "전하": {"front": {"w": 296, "h": 614}, "side": {"w": 183, "h": 615}, "back": {"w": 287, "h": 609}}, "큐레이터": {"front": {"w": 330, "h": 629}, "side": {"w": 218, "h": 630}, "back": {"w": 255, "h": 622}}, "테랩핑": {"front": {"w": 232, "h": 639}, "side": {"w": 133, "h": 629}, "back": {"w": 232, "h": 631}}, "테빌더": {"front": {"w": 332, "h": 619}, "side": {"w": 185, "h": 621}, "back": {"w": 285, "h": 617}}, "테아키": {"front": {"w": 302, "h": 642}, "side": {"w": 194, "h": 642}, "back": {"w": 295, "h": 637}}, "테프롬프": {"front": {"w": 310, "h": 637}, "side": {"w": 204, "h": 639}, "back": {"w": 295, "h": 635}}, "편집장": {"front": {"w": 295, "h": 642}, "side": {"w": 188, "h": 647}, "back": {"w": 288, "h": 644}}, "혜빈": {"front": {"w": 238, "h": 655}, "side": {"w": 186, "h": 656}, "back": {"w": 237, "h": 655}}};
const chT={};function chTex(n,v){const k=n+'_'+v;if(chT[k])return chT[k];const t=TL.load('chars/'+k+'.png');t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;return chT[k]=t;}
const blobMat=new THREE.MeshBasicMaterial({map:(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(0,0,0,0.55)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c);})(),transparent:true,depthWrite:false});
const SPR=[];const SPG=new THREE.PlaneGeometry(1,1).translate(0,0.5,0);
function makeSpriteChar(name,H){const g=new THREE.Group(),P={g};const nm=CHAR_META[name]?name:'테빌더';const m=CHAR_META[nm];
  for(const v of['front','side','back'])chTex(nm,v);
  const mat=new THREE.MeshStandardMaterial({map:chT[nm+'_front'],alphaTest:0.5,roughness:0.85,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:chT[nm+'_front'],emissiveIntensity:0.42});
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:mat.map,alphaTest:0.5,side:THREE.DoubleSide});
  const body=new THREE.Group();g.add(body);const pl=new THREE.Mesh(SPG,mat);pl.castShadow=true;pl.customDepthMaterial=dm;body.add(pl);
  const sh=new THREE.Mesh(new THREE.CircleGeometry(0.75,24).rotateX(-Math.PI/2),blobMat);sh.position.y=0.04;sh.castShadow=false;g.add(sh);
  P.sp={pl,mat,dm,body,nm,m,H,view:'',mir:1,ph:0,lp:new THREE.Vector3(1e9,0,0)};
  P.arms=[new THREE.Object3D(),new THREE.Object3D()];P.legs=[new THREE.Object3D(),new THREE.Object3D()];P.head=new THREE.Object3D();P.skirt=new THREE.Object3D();
  P.headMat=mat;P.skin=new THREE.Color(0xffffff);SPR.push(P);setView(P,'front',1);return P;}
function setView(P,v,mir){const s=P.sp;if(s.view===v&&s.mir===mir)return;s.view=v;s.mir=mir;const t=chT[s.nm+'_'+v];s.mat.map=t;s.mat.emissiveMap=t;s.dm.map=t;const mm=s.m[v];s.pl.scale.set(s.H*mm.w/mm.h*mir,s.H,1);}
const _sv=new THREE.Vector3(),_sq=new THREE.Quaternion(),_sf=new THREE.Vector3();
function updSprites(dt){for(const P of SPR){if(!P.g.visible||!P.g.parent)continue;const s=P.sp;P.g.getWorldPosition(_sv);P.g.getWorldQuaternion(_sq);_sf.set(0,0,1).applyQuaternion(_sq);
  const hy=Math.atan2(_sf.x,_sf.z),ca=Math.atan2(camera.position.x-_sv.x,camera.position.z-_sv.z),rel=angDiff(ca,hy),ar=Math.abs(rel);
  if(ar<0.85)setView(P,'front',1);else if(ar>2.3)setView(P,'back',1);else setView(P,'side',rel>0?-SIDE_SIGN:SIDE_SIGN);
  s.body.rotation.y=rel;const d=Math.hypot(_sv.x-s.lp.x,_sv.z-s.lp.z);s.lp.copy(_sv);const mv=d<2&&d>0.002;if(mv)s.ph+=d*2.6;else s.ph*=0.9;
  s.pl.position.y=mv?Math.abs(Math.sin(s.ph))*0.07:0;s.pl.rotation.z=mv?Math.sin(s.ph)*0.035:0;}}
const SIDE_SIGN=1;
function makePlayer(){return makeSpriteChar('전하',2.55);}
function makeNPC(o){const P=makeSpriteChar(o.name,2.4);P.g.scale.setScalar(o.sc||1);return P;}
// hand props
const PROP={
  phone:a=>{const p=mesh(BOX,L(0x111418,0.2,0.4),0,-1.0,0.12,a);p.scale.set(0.2,0.36,0.04);mesh(BOX,E(0x3a5a9a,1.5),0,-1.0,0.15,a,false).scale.set(0.17,0.3,0.01);},
  slate:a=>{const p=mesh(BOX,L(0x161616,0.4),0,-1.05,0.18,a);p.scale.set(0.5,0.38,0.04);const t=mesh(BOX,new THREE.MeshStandardMaterial({map:stripeTex('#111111','#f4f4f4'),roughness:0.5}),0,-0.82,0.18,a);t.scale.set(0.5,0.08,0.05);t.rotation.z=0.25;},
  film:a=>{const r=mesh(geo('film',()=>new THREE.CylinderGeometry(0.13,0.13,0.9,14)),L(0x2fb0a6,0.2,0.6),0,-0.98,0.12,a);r.rotation.z=Math.PI/2;},
  scroll:a=>{const r=mesh(geo('scr',()=>new THREE.CylinderGeometry(0.08,0.08,0.7,10)),L(0xefe2c0,0.8),0,-0.98,0.12,a);r.rotation.z=Math.PI/2;},
  blueprint:a=>{const r=mesh(geo('bpr',()=>new THREE.CylinderGeometry(0.1,0.1,0.8,10)),L(0x2c5aa0,0.6),0,-0.98,0.12,a);r.rotation.z=Math.PI/2;},
  frame:a=>{const gm=L(0xd9a93a,0.3,0.8);for(const[x,y,sx,sy]of[[0,-0.7,0.6,0.07],[0,-1.25,0.6,0.07],[-0.27,-0.97,0.07,0.6],[0.27,-0.97,0.07,0.6]])mesh(BOX,gm,x,y,0.2,a).scale.set(sx,sy,0.06);},
  whistle:a=>{mesh(geo('stw',()=>new THREE.CylinderGeometry(0.14,0.14,0.06,14)),L(0xc0c4ca,0.3,0.8),0,-1.0,0.14,a).rotation.x=Math.PI/2;},
  magnifier:a=>{mesh(geo('mgh',()=>new THREE.CylinderGeometry(0.04,0.04,0.35,8)),L(0x2a1a10),0,-1.0,0.1,a);const r=mesh(geo('mgr',()=>new THREE.TorusGeometry(0.17,0.035,6,18)),L(0xd9a93a,0.3,0.8),0,-1.3,0.1,a);mesh(geo('mgl',()=>new THREE.CircleGeometry(0.16,16)),new THREE.MeshStandardMaterial({color:0xcfe8ff,transparent:true,opacity:0.4,roughness:0.05}),0,-1.3,0.1,a,false);},
  wrench:a=>{const m=L(0xbfc4cc,0.3,0.9);mesh(BOX,m,0,-1.1,0.12,a).scale.set(0.08,0.55,0.04);const h=mesh(geo('wrh',()=>new THREE.TorusGeometry(0.1,0.04,6,12,Math.PI*1.4)),m,0,-1.42,0.12,a);h.rotation.z=-Math.PI*0.2;}};

// ---------- vehicles ----------
function profExtrude(pts,depth,bevel,curve){const sh=new THREE.Shape();pts.forEach(([a,b],i)=>i?sh.lineTo(a,b):sh.moveTo(a,b));
  const g=new THREE.ExtrudeGeometry(sh,{depth,bevelEnabled:!!bevel,bevelThickness:bevel||0,bevelSize:bevel||0,bevelSegments:1,curveSegments:curve||12});g.translate(0,0,-depth/2);g.rotateY(-Math.PI/2);return g;}
function makeTruck(){const g=new THREE.Group(),T={g,wheels:[],fronts:[]};
  const steel=new THREE.MeshStandardMaterial({color:0xd0d5db,metalness:0.82,roughness:0.36,map:TX_BRUSH,envMapIntensity:1.9});
  const dark=new THREE.MeshStandardMaterial({color:0x1d1f22,roughness:0.7,metalness:0.1});
  const seam=new THREE.MeshStandardMaterial({color:0x34383d,metalness:0.6,roughness:0.5});
  const LF=0.12,yF=x=>1.03+(3.1-x)*0.3368,yR=x=>1.98-(0.25-x)*0.2718;
  // monolithic exoskeleton: one sharp triangle from nose to roof apex, then down to a long flat vault (tonneau)
  const body=mesh(profExtrude([[-3.0,0.68+LF],[2.78,0.68+LF],[3.08,0.82+LF],[3.1,1.03+LF],[0.25,1.98+LF],[-1.7,1.45+LF],[-3.02,1.36+LF]],1.98,0.05),steel,0,0,0,g);body.receiveShadow=true;
  // glass: windshield on the front slope + side windows
  mesh(profExtrude([[2.4,yF(2.4)+LF+0.065],[0.5,yF(0.5)+LF+0.065],[0.3,yR(0.3)+LF+0.03],[-1.45,yR(-1.45)+LF+0.03],[-1.45,1.36+LF],[0.3,1.72+LF],[2.1,1.22+LF]],2.13),
    new THREE.MeshStandardMaterial({color:0x07090d,metalness:0.9,roughness:0.06,envMapIntensity:1.6}),0,0,0,g,false);
  // panel lines / creases
  for(const s of[-1,1]){
    for(const [z,y0,y1] of [[1.55,0.84,1.36],[-0.3,0.84,1.66],[-1.6,0.84,1.4]]){const l=mesh(BOX,seam,s*1.053,(y0+y1)/2,z,g,false);l.scale.set(0.012,y1-y0,0.022);}
    const c=mesh(BOX,seam,s*1.052,1.18,0.2,g,false);c.scale.set(0.012,0.02,5.6);
    const hd=mesh(BOX,seam,s*0.55,yF(2.6)+LF+0.06,2.6,g,false);hd.scale.set(0.012,0.012,0.4);}
  const vault=mesh(BOX,seam,0,1.53+LF,-2.4,g,false);vault.scale.set(2.0,0.012,0.02);vault.rotation.x=0.07;
  // angular wheel arches (black cladding) + wheel wells + rocker
  for(const wx of[1.95,-1.95]){for(const s of[-1,1]){const t=mesh(BOX,dark,s*1.1,1.4,wx,g);t.scale.set(0.12,0.2,1.3);
      for(const d of[-1,1]){const sl=mesh(BOX,dark,s*1.1,1.1,wx+d*0.96,g);sl.scale.set(0.12,0.2,0.86);sl.rotation.x=d*1.18;}}
    const well=profExtrude([[wx-0.88,0.72],[wx-0.62,1.3],[wx+0.62,1.3],[wx+0.88,0.72]],2.1);mesh(well,new THREE.MeshBasicMaterial({color:0x050505}),0,0,0,g,false);}
  for(const s of[-1,1]){const r=mesh(BOX,dark,s*1.09,0.84,0,g);r.scale.set(0.12,0.24,1.7);}
  const fb=mesh(BOX,dark,0,0.86,3.1,g);fb.scale.set(2.06,0.16,0.12);const rb=mesh(BOX,dark,0,0.86,-3.04,g);rb.scale.set(2.06,0.18,0.1);
  // full-width LED light bars
  mesh(BOX,E(0xeaf6ff,7),0,1.03+LF+0.01,3.14,g,false).scale.set(2.08,0.04,0.04);
  for(const s of[-1,1])mesh(BOX,E(0xeaf6ff,7),s*1.05,1.03+LF,2.95,g,false).scale.set(0.03,0.04,0.35);
  mesh(BOX,E(0xff1414,6),0,1.36+LF-0.06,-3.08,g,false).scale.set(2.08,0.06,0.04);
  const hl=new THREE.SpotLight(0xeaf4ff,2.5,40,0.5,0.6,1.2);hl.position.set(0,1.1,2.8);hl.target.position.set(0,0,14);g.add(hl);g.add(hl.target);
  for(const s of[-1,1]){const gs=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xdff0ff,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));gs.position.set(s*0.85,1.16,3.2);gs.scale.setScalar(1.4);g.add(gs);
    const rs=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xff3020,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));rs.position.set(s*0.85,1.42,-3.15);rs.scale.setScalar(1.1);g.add(rs);}
  // chunky off-road tyres with tread + angular aero hubs
  const tg=new THREE.CylinderGeometry(0.62,0.62,0.5,40,2);{const p=tg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z);if(r>0.6){const a=Math.atan2(z,x),k=(Math.floor((a+Math.PI)/(TAU/40))%2)?1.04:0.975;p.setX(i,x*k);p.setZ(i,z*k);}}tg.computeVertexNormals();tg.rotateZ(Math.PI/2);}
  const sw=new THREE.TorusGeometry(0.5,0.1,8,28).rotateY(Math.PI/2);
  const hub=new THREE.CylinderGeometry(0.4,0.4,0.52,6).rotateZ(Math.PI/2),hub2=new THREE.CylinderGeometry(0.16,0.16,0.54,12).rotateZ(Math.PI/2);
  const rub=new THREE.MeshStandardMaterial({color:0x151618,roughness:0.92}),alu=new THREE.MeshStandardMaterial({color:0x8c9299,metalness:0.95,roughness:0.3});
  for(const s of[-1,1])for(const z of[1.95,-1.95]){const piv=new THREE.Group();piv.position.set(s*0.98,0.62,z);g.add(piv);const w=new THREE.Group();piv.add(w);
    mesh(tg,rub,0,0,0,w);mesh(sw,rub,s*0.2,0,0,w,false);mesh(hub,alu,0,0,0,w,false);mesh(hub2,dark,0,0,0,w,false);T.wheels.push(w);if(z>0)T.fronts.push(piv);}
  return T;}
function tube(pts,r,mat,parent,seg=48){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2])));return mesh(new THREE.TubeGeometry(c,seg,r,8,false),mat,0,0,0,parent);}
function makeSleigh(){const g=new THREE.Group(),S={g};
  const red=new THREE.MeshPhysicalMaterial({color:0x9e0d1a,roughness:0.35,metalness:0.1,clearcoat:1,clearcoatRoughness:0.12});
  const gold=new THREE.MeshStandardMaterial({color:0xd9a93a,roughness:0.22,metalness:1});
  const seatM=new THREE.MeshPhysicalMaterial({color:0x1d5a36,roughness:0.7,sheen:1,sheenColor:new THREE.Color(0x66cc88)});
  // curved classic sleigh body
  const sh=new THREE.Shape();sh.moveTo(-1.5,0.55);sh.lineTo(1.0,0.55);sh.bezierCurveTo(1.6,0.55,1.95,0.9,1.95,1.4);sh.bezierCurveTo(1.95,1.85,1.5,1.98,1.36,1.72);
  sh.bezierCurveTo(1.25,1.5,1.0,1.3,0.6,1.25);sh.lineTo(-0.9,1.3);sh.bezierCurveTo(-1.2,1.35,-1.35,1.8,-1.4,2.3);sh.bezierCurveTo(-1.45,2.62,-1.88,2.62,-1.92,2.3);sh.bezierCurveTo(-1.98,1.6,-1.82,0.8,-1.5,0.55);
  const bg=new THREE.ExtrudeGeometry(sh,{depth:1.9,bevelEnabled:true,bevelThickness:0.07,bevelSize:0.06,bevelSegments:3,curveSegments:18});bg.translate(0,0,-0.95);bg.rotateY(-Math.PI/2);
  mesh(bg,red,0,0,0,g);
  mesh(BOX,seatM,0,1.4,-0.25,g).scale.set(1.7,0.22,1.3);const bk=mesh(BOX,seatM,0,1.85,-1.18,g);bk.scale.set(1.7,0.8,0.2);bk.rotation.x=-0.25;
  const trim=[[1.36,1.74],[1.15,1.42],[0.6,1.29],[-0.9,1.34],[-1.25,1.6],[-1.4,2.3],[-1.66,2.58],[-1.93,2.3]];
  for(const s of[-1,1]){tube(trim.map(([z,y])=>[s*1.03,y,z]),0.045,gold,g,60);tube([[s*1.03,0.6,-1.5],[s*1.03,0.6,1.0],[s*1.03,0.85,1.7],[s*1.03,1.4,1.98]],0.035,gold,g,30);
    const sc=mesh(new THREE.TorusGeometry(0.22,0.035,6,20,Math.PI*1.6),gold,s*1.03,1.35,1.55,g);sc.rotation.y=Math.PI/2;
    const sc2=mesh(new THREE.TorusGeometry(0.18,0.035,6,20,Math.PI*1.6),gold,s*1.03,2.1,-1.66,g);sc2.rotation.y=Math.PI/2;sc2.rotation.x=1;
    // curled runners
    tube([[s*0.85,0.1,-2.0],[s*0.85,0.08,-1.0],[s*0.85,0.08,1.2],[s*0.85,0.25,2.1],[s*0.85,0.75,2.45],[s*0.85,1.2,2.3],[s*0.85,1.15,1.95],[s*0.85,0.85,1.9],[s*0.85,0.75,2.1]],0.065,gold,g,90);
    for(const z of[-1.3,0,1.0])mesh(geo('strut',()=>new THREE.CylinderGeometry(0.04,0.05,0.5,8)),gold,s*0.85,0.33,z,g);}
  const sack=mesh(new THREE.SphereGeometry(0.62,20,16),new THREE.MeshStandardMaterial({color:0x8a5a2b,roughness:0.95}),0,1.95,-0.7,g);sack.scale.set(1.2,1.1,0.85);
  for(const [x,c] of [[-0.4,0xd62839],[0.35,0x2f9e4f]]){const b=mesh(BOX,L(c,0.5),x,2.55,-0.75,g);b.scale.set(0.45,0.45,0.45);b.rotation.y=x;}
  // reindeer
  const D=new THREE.Group();D.position.set(0,0,5.0);g.add(D);S.deer=D;
  const fur=new THREE.MeshStandardMaterial({color:0x7a4a2a,roughness:0.85}),lt=new THREE.MeshStandardMaterial({color:0xcfa57a,roughness:0.9}),hoof=new THREE.MeshStandardMaterial({color:0x1a1410,roughness:0.5}),ant=new THREE.MeshStandardMaterial({color:0x6b4a2a,roughness:0.7});
  const bd=mesh(new THREE.CapsuleGeometry(0.5,1.25,8,18),fur,0,1.62,0,D);bd.rotation.x=Math.PI/2;bd.scale.set(0.95,1,1);
  mesh(new THREE.SphereGeometry(0.42,16,12),lt,0,1.42,0.1,D).scale.set(0.9,0.7,1.7);
  mesh(new THREE.SphereGeometry(0.56,18,14),fur,0,1.75,0.65,D);
  mesh(new THREE.SphereGeometry(0.18,10,8),lt,0,1.85,-0.98,D);
  S.dlegs=[];for(const s of[-1,1])for(const z of[0.72,-0.72]){const p=new THREE.Group();p.position.set(s*0.28,1.45,z);D.add(p);
    mesh(geo('dlu',()=>new THREE.CapsuleGeometry(0.13,0.42,4,10)),fur,0,-0.3,0,p);mesh(geo('dll',()=>new THREE.CapsuleGeometry(0.075,0.5,4,8)),fur,0,-0.88,0,p);
    mesh(geo('dh',()=>new THREE.CylinderGeometry(0.08,0.1,0.14,10)),hoof,0,-1.33,0.02,p);S.dlegs.push(p);}
  const nk=mesh(new THREE.CapsuleGeometry(0.21,0.6,6,12),fur,0,2.15,0.98,D);nk.rotation.x=0.65;
  const hd=new THREE.Group();hd.position.set(0,2.62,1.3);D.add(hd);
  mesh(new THREE.SphereGeometry(0.3,20,16),fur,0,0,0,hd).scale.set(0.9,0.9,1.1);
  const sn=mesh(new THREE.CapsuleGeometry(0.17,0.28,6,12),lt,0,-0.08,0.33,hd);sn.rotation.x=Math.PI/2-0.15;
  mesh(new THREE.SphereGeometry(0.12,16,12),E(0xff1a1a,7),0,-0.05,0.66,hd,false);
  S.glow=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.puff,color:0xff3030,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));S.glow.position.set(0,-0.05,0.72);S.glow.scale.setScalar(1.1);hd.add(S.glow);
  for(const s of[-1,1]){mesh(geo('deye',()=>new THREE.SphereGeometry(0.045,10,8)),B(0x111111),s*0.17,0.08,0.22,hd,false);
    const er=mesh(new THREE.SphereGeometry(1,10,8),fur,s*0.27,0.15,-0.05,hd);er.scale.set(0.06,0.16,0.08);er.rotation.z=-s*1.0;
    tube([[s*0.1,0.2,-0.05],[s*0.22,0.5,-0.1],[s*0.36,0.8,-0.2],[s*0.34,1.08,-0.3]],0.035,ant,hd,20);
    tube([[s*0.2,0.45,-0.1],[s*0.18,0.7,0.08],[s*0.14,0.86,0.12]],0.025,ant,hd,12);
    tube([[s*0.34,0.76,-0.18],[s*0.5,0.95,-0.12],[s*0.58,1.08,-0.05]],0.025,ant,hd,12);
    tube([[s*0.35,0.98,-0.27],[s*0.28,1.15,-0.18]],0.02,ant,hd,8);}
  const col=mesh(new THREE.TorusGeometry(0.36,0.07,8,20),new THREE.MeshStandardMaterial({color:0xb3141f,roughness:0.5}),0,2.05,0.95,D);col.rotation.x=Math.PI/2-0.65;
  for(let i=-1;i<=1;i++)mesh(geo('dbell',()=>new THREE.SphereGeometry(0.08,12,10)),gold,i*0.18,1.78,1.22,D,false);
  const st=mesh(BOX,new THREE.MeshStandardMaterial({color:0xb3141f,roughness:0.5}),0,1.62,0.1,D);st.scale.set(1.04,1.04,0.14);
  for(const s of[-1,1])tube([[s*0.45,1.65,4.3],[s*0.6,1.6,3.0],[s*0.55,1.45,1.95]],0.022,new THREE.MeshStandardMaterial({color:0x5a2a10,roughness:0.6}),g,20);
  return S;}


swapTex(TX_GIWA,'giwa',0.6,1.2);swapTex(TX_HWALL,'plaster',1,0.4);swapTex(TX_STONE,'granite',1,1);swapTex(TX_DOLDAM,'doldam',1,1.4);swapTex(TX_PAVE,'pave',0.5,1);
swapTex(TX_WOOD,'wood',1,0.6);swapTex(TX_ICE,'ice',1,0.3);swapTex(snowTex,'snow',0.5,0.6);swapTex(TX_SNOWCAP,'snow',1,0.6);
swapTex(TX_ASPH[0],'asphalt',1,0.6);swapTex(TX_ASPH[1],'asphalt',1,0.6);swapTex(TX_LATTICE,'window',1,0);swapTex(TX_WIN,'window',1,0);
// ---------- entities ----------
const player={P:makePlayer(),x:0,z:-36,y:0,heading:0,speed:0,veh:null,busy:0,phase:0,vy:0};
player.P.g.position.set(player.x,0,player.z);scene.add(player.P.g);
const truck={T:makeTruck(),type:'truck',name:'사이버트럭',x:-120,z:-80,heading:Math.PI,speed:0,maxSpeed:30,acc:13,turnRate:1.5,r:2.7,ai:true,wp:0,alt:0,steerVis:0,honkT:0};
truck.g=truck.T.g;scene.add(truck.g);
const sleigh={S:makeSleigh(),type:'sleigh',name:'루돌프 썰매',x:20,z:-20,heading:Math.PI*0.75,speed:0,maxSpeed:40,acc:15,turnRate:1.8,r:2.4,alt:0,jT:0,landing:false,steerVis:0};
sleigh.g=sleigh.S.g;scene.add(sleigh.g);
const WP=[{x:-120,z:-120},{x:120,z:-120},{x:120,z:120},{x:-120,z:120}];
const vehicles=[truck,sleigh];

const FR=[
 {name:'혜빈',coat:0xf2a2c0,puff:1,hem:0.42,hemR:0.88,scarf:0xfdf6f0,fur:0xfdf6f0,face:'girl',hair:0x16110e,longHair:1,braids:1,skin:0xf4d2b8,pants:0xf2e6dc,boots:0x8a6040,prop:PROP.scroll,home:[18,22],lines:['전하~ 산타복이 참 잘 어울리시옵니다','보고서는 소첩이 다 검수했사옵니다','청사초롱 트리가 참 곱사옵니다!']},
 {name:'세자',coat:0x2a3f8f,wide:1,hem:0.36,hemR:1.04,belt:0x223070,roundel:1,fur:0xf6f0e4,scarf:0xe0a92a,scarfTail:1,hat:'gwanmo',face:'beard',glasses:0xd0181f,longHair:1,hair:0x111111,skin:0xe2a77f,pants:0x1c2550,boots:0x111111,prop:PROP.phone,home:[-22,-24],lines:['아바마마! 제 선물은요?','X 링크 주시면 바로 복사하겠사옵니다','썰매 타고 싶사옵니다!']},
 {name:'편집장',coat:0x3a3d44,hem:0.5,hemR:0.92,scarf:0xb3242f,scarfTail:1,hat:'beanie',hatC:0x222222,stripes:['#1a1a1a','#e8e8e8'],face:'beard',glasses:0x101010,longHair:1,hair:0x111111,skin:0xe2a77f,pants:0x22252b,boots:0x111111,prop:PROP.slate,home:[80,-62],lines:['이번 컷은 완벽합니다','영상… 다시 뽑을까요?','궁궐 지붕선, 그림 좋네요']},
 {name:'테랩핑',coat:0x149a6e,puff:1,hem:1.12,hemR:0.84,slim:1,scarf:0xf4f4f4,hat:'beanie',hatC:0xf2f2f2,face:'young',hair:0x6a4228,skin:0xf0c9a8,pants:0x1c1c20,boots:0xf4f4f4,prop:PROP.film,home:[-120,52],lines:['모델Y 랩핑 새로 나왔어요!','그릴은 85%가 국룰이죠','사이버트럭도 랩핑 해볼까요?']},
 {name:'테프롬프',coat:0xe8772a,puff:1,hem:0.4,hemR:0.98,sash:0x2c5aa0,belt:0x2c5aa0,scarf:0x2c5aa0,hat:'phones',face:'beard',glasses:0xd0181f,longHair:1,hair:0x111111,skin:0xe2a77f,pants:0x3a2a20,boots:0x6a4a30,prop:PROP.scroll,home:[40,-118],lines:['프롬프트 한 줄이면 다 됩니다','캠프는 다시 안 가요…','전하, 오늘 컨셉 확실하시네요']},
 {name:'테아키',coat:0x6a4aa8,hem:0.55,hemR:0.92,scarf:0xe0a92a,hat:'beanie',hatC:0x6a4aa8,face:'beard',glasses:0xd0181f,longHair:1,hair:0x111111,skin:0xe2a77f,pants:0x2a2a30,boots:0x1a1a1a,prop:PROP.blueprint,home:[-80,98],lines:['왕궁 페이지 업데이트 완료!','설계도는 제 머릿속에','저 정문 처마선, 제가 잡았어요']},
 {name:'큐레이터',coat:0xb08a5a,hem:0.5,hemR:0.92,buttons:1,scarf:0x7a1e2e,hat:'bucket',hatC:0xefe6d2,face:'beard',glasses:0x2a1a10,longHair:1,hair:0x111111,skin:0xe2a77f,pants:0x3a3028,boots:0x4a3020,prop:PROP.frame,home:[132,128],lines:['오늘의 추천은 산타 전하!','로켓 앞 인증샷 각이에요','이 장면 아카이브합니다']},
 {name:'교관',coat:0x4f5a32,puff:1,hem:0.72,hemR:0.92,fur:0xc8b89a,scarf:0x2a2a22,hat:'cap',hatC:0xc8202a,face:'beard',glasses:0xd0181f,longHair:1,hair:0x111111,skin:0xd9a07a,pants:0x1a1a1a,boots:0x111111,prop:PROP.whistle,home:[-160,-38],lines:['전하! 자세가 흐트러졌습니다!','포옹도 훈련입니다!','썰매 탑승 훈련 실시!']},
 {name:'감찰관',coat:0x1c2a4e,hem:0.42,hemR:0.95,belt:0x141c34,buttons:1,scarf:0x9aa0aa,hat:'police',hatC:0x1c2a4e,face:'beard',glasses:0x101010,longHair:1,hair:0x111111,skin:0xe2a77f,pants:0x141a2e,boots:0x0a0a0a,glove:0x1a1a1a,prop:PROP.magnifier,home:[118,-160],lines:['선물 내역 감찰하겠습니다','아직 100점은 이릅니다','트럭 강탈은… 못 본 걸로']},
 {name:'테빌더',coat:0xe0a92a,puff:1,hem:1.02,hemR:0.88,stripe:1,scarf:0xc8202a,hat:'beanie',hatC:0xc8202a,pom:0xc8202a,face:'beard',glasses:0xd0181f,longHair:1,hair:0x111111,skin:0xe2a77f,pants:0x2a3445,boots:0x9a6a3a,prop:PROP.wrench,home:[-40,160],lines:['새 봇 하나 뽑아드릴까요?','썰매 정비는 제 담당입니다','전하 화이팅!']},
];
const GIFT_L=['와아! 감사하옵니다 전하!!','제 선물이옵니까?! 😭','평생 간직하겠사옵니다!','열어봐도 되옵니까?!','메리 크리스마스, 전하!'];
const HUG_L=['숨…숨이 막혀요!!','갈비뼈가아아!','전하 힘이 장사시옵니다!','으아아 따뜻하긴 한데…!','살려주세요오~'];
const KISS_L=['꺄악! 부끄럽사옵니다','어머나…♡','(얼굴이 새빨개짐)','전하…! 이러시면…!'];
const FLEE_L=['으아아 도망가자!','다음에요 전하!!','심장이 못 버텨요~!'];
const tagsEl=$('tags');
function makeTag(n){const t=document.createElement('div');t.className='tag';t.innerHTML='<div class="bub"></div><span class="nm"></span><span class="bar"><i></i></span>';t.querySelector('.nm').textContent=n.name;tagsEl.appendChild(t);
  n.tag=t;n.bub=t.querySelector('.bub');n.bar=t.querySelector('.bar i');n.nm=t.querySelector('.nm');}
const npcs=FR.map(f=>{const P=makeNPC(f);const n={...f,P,friend:true,x:f.home[0],z:f.home[1],y:0,heading:Math.random()*TAU,state:'idle',t:Math.random()*3,happy:20+Math.random()*15|0,gifted:false,phase:0,spd:0,bubT:0,chatT:4+Math.random()*10,anim:false,vx:0,vz:0,vy:0,blush:0};
  P.g.position.set(n.x,0,n.z);scene.add(P.g);makeTag(n);return n;});
function say(n,txt,d=2.8){n.bub.textContent=txt;n.bub.style.display='block';n.bubT=d;}

// ---------- audio ----------
let AC=null,master=null,muted=false;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=0.6;master.connect(AC.destination);}catch(e){return null;}}if(AC.state==='suspended')AC.resume();return AC;}
function tone(f,d,type='sine',v=0.2,w=0,to){if(muted)return;const a=ac();if(!a)return;const t=a.currentTime+w,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+0.05);}
const bell=(f,w=0,v=0.14)=>{tone(f,0.7,'sine',v,w);tone(f*2.76,0.25,'sine',v*0.35,w);tone(f*5.4,0.12,'sine',v*0.15,w);};
const SFX={
  jingle(){const E=659,G=784,C=523,D=587;[[E,0],[E,.2],[E,.4],[E,.8],[E,1],[E,1.2],[E,1.6],[G,1.8],[C,2.1],[D,2.3],[E,2.5]].forEach(([f,w])=>bell(f,w));},
  honk(){tone(392,0.35,'square',0.12);tone(466,0.35,'square',0.1);},
  kiss(){tone(900,0.12,'sine',0.25,0,2200);tone(1500,0.08,'triangle',0.15,0.13,600);},
  gift(){[523,659,784,1047].forEach((f,i)=>bell(f,i*0.09,0.16));},
  hug(){tone(160,0.45,'sawtooth',0.12,0,70);tone(320,0.35,'sine',0.18,0.35,140);tone(260,0.3,'sine',0.15,0.6,520);},
  bump(){tone(90,0.25,'square',0.18,0,40);},
  tinkle(){bell(1600+Math.random()*1200,0,0.04);},
  refill(){[784,988,1175,1568].forEach((f,i)=>bell(f,i*0.07,0.12));},
  scream(){tone(700,0.5,'sawtooth',0.08,0,1100);},
  win(){this.jingle();[523,659,784,1047,1319].forEach((f,i)=>bell(f,3+i*0.12,0.18));}};
function setMute(m){muted=m;$('mute').textContent=m?'🔇':'🔊';}
$('mute').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();setMute(!muted);});

// ---------- HUD ----------
let score=0,presents=10,delivered=0,started=false,won=false;
const mList=$('mList');FR.forEach((f,i)=>{const li=document.createElement('li');li.textContent='🎁 '+f.name;mList.appendChild(li);npcs[i].li=li;});
$('mission').addEventListener('pointerdown',e=>{e.stopPropagation();$('mission').classList.toggle('open');});
if(innerWidth>700)$('mission').classList.add('open');
function hud(){$('score').textContent='점수 '+score.toLocaleString();$('bag').textContent='🎁 선물 '+presents+'/10';
  $('mTitle').textContent='🎄 오늘의 선물 배달 '+delivered+'/'+FR.length+' ▾';}
let toastT=0;function toast(t,d=2.2){const e=$('toast');e.textContent=t;e.classList.add('on');toastT=d;}
const _p=new THREE.Vector3();
function floatTxt(x,y,z,txt,col){_p.set(x,y,z).project(camera);if(_p.z>1)return;const e=document.createElement('div');e.className='flt';e.textContent=txt;if(col)e.style.color=col;
  e.style.left=((_p.x+1)/2*innerWidth)+'px';e.style.top=((1-_p.y)/2*innerHeight)+'px';$('hud').appendChild(e);setTimeout(()=>e.remove(),1400);}

// ---------- input ----------
const keys={};
addEventListener('keydown',e=>{if(e.repeat&&/Key[EFGRM]/.test(e.code))return;keys[e.code]=true;
  if(!started)return;if(e.code==='KeyE')act('gift');if(e.code==='KeyF')act('hug');if(e.code==='KeyG')act('kiss');if(e.code==='KeyR')act('ride');if(e.code==='KeyM')setMute(!muted);});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
const joy={x:0,y:0,id:null,ox:0,oy:0},drag={id:null,lx:0,ly:0};let camYaw=Math.PI,camPitch=0.38,lastDrag=-9,camDist=10;
const joyEl=$('joy'),knob=$('knob');
cvs.addEventListener('pointerdown',e=>{ac();if(e.pointerType!=='mouse'&&e.clientX<innerWidth*0.45&&joy.id===null){joy.id=e.pointerId;joy.ox=e.clientX;joy.oy=e.clientY;joyEl.style.display='block';joyEl.style.left=e.clientX+'px';joyEl.style.top=e.clientY+'px';$('joyHint').style.display='none';}
  else if(drag.id===null){drag.id=e.pointerId;drag.lx=e.clientX;drag.ly=e.clientY;}try{cvs.setPointerCapture(e.pointerId);}catch(_){}});
cvs.addEventListener('pointermove',e=>{if(e.pointerId===joy.id){let dx=e.clientX-joy.ox,dy=e.clientY-joy.oy;const m=Math.hypot(dx,dy),R0=55;if(m>R0){dx*=R0/m;dy*=R0/m;}joy.x=dx/R0;joy.y=-dy/R0;knob.style.transform=`translate(${dx}px,${dy}px)`;}
  else if(e.pointerId===drag.id){const dx=e.clientX-drag.lx,dy=e.clientY-drag.ly;drag.lx=e.clientX;drag.ly=e.clientY;camYaw-=dx*0.006;camPitch=clamp(camPitch+dy*0.004,0.06,1.25);lastDrag=now;}});
function endP(e){if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;joyEl.style.display='none';knob.style.transform='';}if(e.pointerId===drag.id)drag.id=null;}
cvs.addEventListener('pointerup',endP);cvs.addEventListener('pointercancel',endP);
cvs.addEventListener('wheel',e=>{camDist=clamp(camDist+e.deltaY*0.01,6,22);},{passive:true});
for(const[id,a]of[['bGift','gift'],['bHug','hug'],['bKiss','kiss'],['bRide','ride']])$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();ac();act(a);});
document.addEventListener('contextmenu',e=>e.preventDefault());
function inputVec(){let x=joy.x+((keys.KeyD||keys.ArrowRight)?1:0)-((keys.KeyA||keys.ArrowLeft)?1:0);let y=joy.y+((keys.KeyW||keys.ArrowUp)?1:0)-((keys.KeyS||keys.ArrowDown)?1:0);return{x:clamp(x,-1,1),y:clamp(y,-1,1)};}

// ---------- tweens ----------
const tweens=[];function tween(d,f,done){tweens.push({t:0,d,f,done});}
function updTweens(dt){for(let i=tweens.length-1;i>=0;i--){const w=tweens[i];w.t+=dt;const k=Math.min(1,w.t/w.d);w.f(k,dt);if(k>=1){tweens.splice(i,1);w.done&&w.done();}}}
let shake=0;

// ---------- actions ----------
let nearN=null,nearV=null;
function faceEach(n){const a=Math.atan2(n.x-player.x,n.z-player.z);player.heading=a;n.heading=a+Math.PI;}
function makeGiftBox(){const g=new THREE.Group();const c=pick([0xd62839,0x2f9e4f,0x3b6bd6,0xb04ad6]);mesh(geo('gb',()=>new THREE.BoxGeometry(0.7,0.6,0.7)),L(c),0,0,0,g);
  mesh(geo('gr1',()=>new THREE.BoxGeometry(0.74,0.62,0.14)),L(0xffd23b),0,0,0,g,false);mesh(geo('gr2',()=>new THREE.BoxGeometry(0.14,0.62,0.74)),L(0xffd23b),0,0,0,g,false);
  const bw=mesh(geo('gbw',()=>new THREE.TorusGeometry(0.14,0.05,4,8)),L(0xffd23b),0,0.38,0,g,false);return g;}
function addHappy(n,v){n.happy=Math.min(100,n.happy+v);}
function act(a){
  if(!started||won&&a!=='ride'&&false)return;
  if(a==='ride')return ride();
  if(player.veh){toast('먼저 내리셔야 하옵니다 (R)');return;}
  if(player.busy>0)return;
  const n=nearN;if(!n){toast('가까이 있는 친구가 없사옵니다');return;}
  if(n.state==='knock'||n.state==='air'){toast('잠시만요, 정신 차리는 중!');return;}
  if(a==='gift'){
    if(presents<=0){toast('선물이 떨어졌사옵니다! 광장 트리의 선물 보충소로 가시옵소서 🎄');return;}
    presents--;player.busy=0.9;n.anim=true;faceEach(n);player.P.arms.forEach(p=>p.rotation.x=-1.3);
    const box=makeGiftBox();scene.add(box);const sx=player.x+Math.sin(player.heading)*0.8,sz=player.z+Math.cos(player.heading)*0.8;
    tween(0.6,k=>{box.position.set(sx+(n.x-sx)*k,2.1+(2.8-2.1)*k+Math.sin(k*Math.PI)*1.8,sz+(n.z-sz)*k);box.rotation.y+=0.25;},()=>{
      scene.remove(box);n.P.g.add(box);box.position.set(0,3.7,0);box.rotation.set(0,0,0);n.P.arms.forEach(p=>p.rotation.x=-2.8);
      hearts(n.x,3.2,n.z,8);fx(TEX.star,n.x,4,n.z,{vy:0.5,s0:1,s1:3,life:0.8});SFX.gift();
      let pts=100;if(!n.gifted&&n.friend){n.gifted=true;delivered++;pts+=200;n.li&&n.li.classList.add('done');n.nm.classList.add('done');}
      score+=pts;addHappy(n,40);floatTxt(n.x,3.5,n.z,'+'+pts);say(n,n.friend?pick(GIFT_L):'흥… 선물로 퉁치려고?');hud();
      tween(1.6,k=>{box.position.y=3.7+Math.abs(Math.sin(k*Math.PI*3))*0.4;box.rotation.y+=0.1;},()=>{n.P.g.remove(box);n.anim=false;n.P.arms.forEach(p=>p.rotation.x=0);player.P.arms.forEach(p=>p.rotation.x=0);checkWin();});
    });
  } else if(a==='hug'){
    player.busy=1.6;n.anim=true;faceEach(n);const d=1.15;player.x=n.x-Math.sin(player.heading)*d;player.z=n.z-Math.cos(player.heading)*d;
    SFX.hug();shake=0.5;fx(TEX.bang,(player.x+n.x)/2,3.4,(player.z+n.z)/2,{vy:0.3,s0:1.6,s1:2.6,life:0.9});say(n,pick(HUG_L));
    tween(1.4,k=>{const s=Math.abs(Math.sin(k*Math.PI*6))*(1-k*0.4);const sc=n.sc||1;n.P.g.scale.set(sc*(1-0.22*s),sc*(1+0.1*s),sc*(1-0.22*s));
      n.P.g.rotation.z=Math.sin(k*40)*0.12*(1-k);n.P.arms.forEach((p,i)=>{p.rotation.z=(i?1:-1)*(1.6+Math.sin(k*50)*0.6);});
      player.P.arms.forEach((p,i)=>{p.rotation.x=-1.3;p.rotation.z=(i?-1:1)*0.7;});player.P.g.scale.set(1+0.08*s,1-0.05*s,1+0.08*s);player.P.g.rotation.x=0.15*s;},
    ()=>{const sc=n.sc||1;n.P.g.scale.setScalar(sc);n.P.g.rotation.z=0;n.P.arms.forEach((p,i)=>p.rotation.z=(i?1:-1)*0.28);player.P.arms.forEach((p,i)=>{p.rotation.x=0;p.rotation.z=(i?1:-1)*0.28;});player.P.g.scale.setScalar(1);player.P.g.rotation.x=0;
      hearts(n.x,3,n.z,5);score+=30;addHappy(n,20);floatTxt(n.x,3.5,n.z,'+30 꽈악!','#ffb36b');hud();n.anim=false;
      n.state='wobble';n.t=1.2;});
  } else if(a==='kiss'){
    player.busy=0.8;n.anim=true;faceEach(n);
    tween(0.5,k=>{player.P.head.rotation.x=Math.sin(k*Math.PI)*0.5;player.P.g.rotation.x=Math.sin(k*Math.PI)*0.2;},()=>{player.P.head.rotation.x=0;player.P.g.rotation.x=0;});
    setTimeout(()=>{SFX.kiss();const s=fx(TEX.lips,n.x,3.0,n.z,{vy:0.4,s0:0.4,s1:1.6,life:1});hearts(n.x,3,n.z,6,TEX.pink);n.blush=3.5;score+=20;addHappy(n,15);floatTxt(n.x,3.5,n.z,'쪽♥ +20','#ff8fc8');hud();
      if(Math.random()<0.45){n.anim=false;n.state='flee';n.t=2.6;say(n,pick(FLEE_L));SFX.scream();}
      else{say(n,pick(KISS_L));tween(0.9,k=>{n.P.g.position.y=Math.abs(Math.sin(k*Math.PI*2))*0.6;},()=>{n.P.g.position.y=0;n.anim=false;});}},280);
  }}
function ride(){
  if(player.busy>0)return;
  if(player.veh){const v=player.veh;
    if(v.type==='sleigh'&&v.alt>1.5){if(groundH(v.x,v.z,1)>0){toast('지붕 위에선 내릴 수 없사옵니다! 빈 땅으로 가시옵소서');return;}v.landing=true;toast('착륙 중… 🦌');return;}
    exitVeh();return;}
  if(!nearV){toast('가까이 탈 것이 없사옵니다');return;}
  const v=nearV;player.veh=v;player.speed=0;camDist=v.type==='truck'?13:15;
  if(v.type==='truck'){player.P.g.visible=false;
    if(v.ai){v.ai=false;const side=-1;ejectDriver(v);SFX.honk();toast('사이버트럭 강탈! 🚙 W/조이스틱 위=전진');score+=50;hud();}
    else{SFX.honk();toast('사이버트럭 탑승!');}}
  else{scene.remove(player.P.g);v.g.add(player.P.g);player.P.g.position.set(0,0.95,-0.45);player.P.g.rotation.set(0,0,0);player.P.legs.forEach(l=>l.rotation.x=-1.3);
    SFX.jingle();toast('루돌프 썰매 출발! 달리면 하늘을 날아요 🦌✨');}
  camYaw=v.heading;$('rideLbl').textContent='하차';}
function exitVeh(){const v=player.veh;player.veh=null;v.landing=false;
  const lx=v.x-Math.cos(v.heading)*(v.r+1.2),lz=v.z+Math.sin(v.heading)*(v.r+1.2);
  if(v.type==='sleigh'){v.g.remove(player.P.g);scene.add(player.P.g);player.P.legs.forEach(l=>l.rotation.x=0);}
  player.P.g.visible=true;player.x=lx;player.z=lz;player.heading=v.heading;const p={x:player.x,z:player.z};collide(p,0.7);player.x=p.x;player.z=p.z;
  v.speed=0;camDist=10;$('rideLbl').textContent='탑승';toast(v.name+'에서 내렸사옵니다');}
let driver=null;
function ejectDriver(v){const f={name:'트럭 아저씨',coat:0x555a66,scarf:0x2a6ad6,hat:'cap',hatC:0x2a6ad6,hair:0x222222,skin:0xe0aa80,lines:['야!! 내 사이버트럭!!','경찰 불러요!! 산타가 차 훔쳤어!','할부도 안 끝났다고오!','…그래도 선물은 주시는 거죠?']};
  const P=makeNPC(f);const sx=Math.cos(v.heading),sz=-Math.sin(v.heading);// left side
  const n={...f,P,friend:false,home:[v.x,v.z],x:v.x+sx*1.6,z:v.z+sz*1.6,y:1.2,heading:v.heading,state:'air',t:0,happy:5,gifted:false,phase:0,spd:0,bubT:0,chatT:4,anim:false,vx:sx*9,vz:sz*9,vy:7,blush:0};
  scene.add(P.g);makeTag(n);npcs.push(n);driver=n;say(n,'으아아악?! 내 차!!',3);SFX.scream();}

function checkWin(){if(!won&&delivered>=FR.length){won=true;SFX.win();setTimeout(()=>{$('winScore').textContent='최종 점수: '+score.toLocaleString()+'점 · 🚀 축하 로켓 발사!';$('win').classList.remove('hidden');},900);launch={t:0,v:0};}}
$('cont').addEventListener('click',()=>{$('win').classList.add('hidden');});

// ---------- updates ----------
let now=0;
function updatePlayer(dt){const P=player.P;
  if(player.veh)return;
  player.busy=Math.max(0,player.busy-dt);
  const iv=inputVec();let mag=Math.min(1,Math.hypot(iv.x,iv.y));
  if(player.busy>0)mag=0;
  if(mag>0.08){const fx=Math.sin(camYaw),fz=Math.cos(camYaw),rx=-Math.cos(camYaw),rz=Math.sin(camYaw);
    const dx=fx*iv.y+rx*iv.x,dz=fz*iv.y+rz*iv.x;const tgt=Math.atan2(dx,dz);player.heading+=angDiff(tgt,player.heading)*Math.min(1,dt*12);
    const sp=8.5*mag;player.x+=dx/Math.hypot(dx,dz)*sp*mag*dt/mag;player.z+=dz/Math.hypot(dx,dz)*sp*dt;player.speed=sp;}
  else player.speed=0;
  const p={x:player.x,z:player.z};collide(p,0.75);
  for(const v of vehicles){if(v.alt>2)continue;const dx=p.x-v.x,dz=p.z-v.z,d=Math.hypot(dx,dz),m=v.r+0.6;if(d<m&&d>0.01){p.x=v.x+dx/d*m;p.z=v.z+dz/d*m;}}
  player.x=p.x;player.z=p.z;
  const moving=player.speed>0.5;player.phase+=dt*(moving?11:0);const sw=moving?Math.sin(player.phase)*0.7:0;
  if(player.busy<=0){P.legs[0].rotation.x=sw;P.legs[1].rotation.x=-sw;P.arms[0].rotation.x=-sw*0.8;P.arms[1].rotation.x=sw*0.8;}
  P.g.position.set(player.x,moving?Math.abs(Math.sin(player.phase))*0.14:Math.abs(Math.sin(now*1.6))*0.05,player.z);P.g.rotation.y=player.heading;
  P.skirt.rotation.z=moving?Math.sin(player.phase)*0.06:Math.sin(now*1.6)*0.02;P.skirt.rotation.x=moving?0.06:0;
  if(player.busy<=0){P.head.rotation.z=moving?Math.sin(player.phase*0.5)*0.05:Math.sin(now*1.1)*0.06;P.head.rotation.y=moving?0:Math.sin(now*0.5)*0.25;
    if(!moving){P.arms[0].rotation.z=-0.3-Math.sin(now*1.6)*0.05;P.arms[1].rotation.z=0.3+Math.sin(now*1.6)*0.05;}}
  if(Math.hypot(player.x,player.z)<15&&presents<10){presents=10;SFX.refill();toast('🎁 선물 보충 완료! (10/10)');hud();}}
function updateCar(v,thr,steer,dt){
  if(thr>0.05){if(v.speed<0)v.speed+=v.acc*2.5*dt;else v.speed+=v.acc*thr*dt;}
  else if(thr<-0.05){if(v.speed>0)v.speed-=v.acc*2.5*dt;else v.speed+=v.acc*0.6*thr*dt;}
  else{v.speed-=v.speed*Math.min(1,1.1*dt);if(Math.abs(v.speed)<0.2)v.speed=0;}
  v.speed=clamp(v.speed,-v.maxSpeed*0.35,v.maxSpeed);
  const turn=steer*v.turnRate*clamp(v.speed/7,-1,1)*(1-0.35*Math.abs(v.speed)/v.maxSpeed);
  v.heading-=turn*dt;
  const ox=v.x,oz=v.z;v.x+=Math.sin(v.heading)*v.speed*dt;v.z+=Math.cos(v.heading)*v.speed*dt;
  const p={x:v.x,z:v.z};if(collide(p,v.r,v.alt)){v.x=p.x;v.z=p.z;if(Math.abs(v.speed)>6){SFX.bump();shake=Math.min(0.6,Math.abs(v.speed)/40);}v.speed*=-0.25;}
  v.steerVis+=(steer-v.steerVis)*Math.min(1,dt*8);
  for(const n of npcs){if(n.state==='air'||v.alt>2.5)continue;const dx=n.x-v.x,dz=n.z-v.z,d=Math.hypot(dx,dz);
    if(d<v.r+0.7&&Math.abs(v.speed)>4){n.anim=false;n.state='air';n.vy=6;n.vx=dx/d*9;n.vz=dz/d*9;n.y=0.1;say(n,pick(['으악!','아야야!','조심하시옵소서!!','날아간다~!']));SFX.scream();v.speed*=0.7;}
    else if(d<v.r+0.6&&d>0.01){n.x=v.x+dx/d*(v.r+0.6);n.z=v.z+dz/d*(v.r+0.6);}}
  if(v.type==='truck'&&Math.abs(steer)>0.6&&Math.abs(v.speed)>14){const c=Math.cos(v.heading),s=Math.sin(v.heading);for(const sd of[-1,1]){addSkid(v.x-s*1.9+c*sd*0.98,v.z-c*1.9-s*sd*0.98,v.heading);}}}
function updateTruck(dt){const v=truck,T=v.T;
  if(v.ai){const wp=WP[v.wp];const dx=wp.x-v.x,dz=wp.z-v.z;if(dx*dx+dz*dz<81)v.wp=(v.wp+1)%WP.length;
    const d=angDiff(Math.atan2(dx,dz),v.heading);const steer=clamp(-d*2.2,-1,1);const tgtS=Math.abs(d)>0.4?8:15;let thr=v.speed<tgtS?0.8:(v.speed>tgtS+2?-0.4:0);
    if(!player.veh){const px=player.x-v.x,pz=player.z-v.z,f=px*Math.sin(v.heading)+pz*Math.cos(v.heading),sd=px*Math.cos(v.heading)-pz*Math.sin(v.heading);
      if(f>0&&f<11&&Math.abs(sd)<2.6){thr=-1;v.honkT-=dt;if(v.honkT<=0){SFX.honk();v.honkT=2.5;}}}
    updateCar(v,thr,steer,dt);}
  else if(player.veh===v){const iv=inputVec();updateCar(v,iv.y,iv.x,dt);}
  else updateCar(v,0,0,dt);
  v.g.position.set(v.x,0,v.z);v.g.rotation.y=v.heading;v.g.rotation.z=-v.steerVis*clamp(v.speed/v.maxSpeed,-1,1)*0.05;
  for(const w of T.wheels)w.rotation.x+=v.speed*dt/0.5;for(const f of T.fronts)f.rotation.y=-v.steerVis*0.45;}
function updateSleigh(dt){const v=sleigh,S=v.S;
  if(player.veh===v){const iv=inputVec();if(v.landing){updateCar(v,-0.6,0,dt);}else updateCar(v,iv.y,iv.x,dt);}else updateCar(v,0,0,dt);
  const flying=Math.abs(v.speed)>7&&!v.landing;const tgt=flying?28:groundH(v.x,v.z,1);
  v.alt+=(tgt-v.alt)*Math.min(1,dt*(flying?0.9:1.6));if(v.alt<tgt-0.01&&!flying)v.alt=Math.max(v.alt,tgt-0.01);
  if(v.landing&&v.alt<0.3){v.alt=0;exitVeh();}
  v.g.position.set(v.x,v.alt+(v.alt>1?Math.sin(now*2.2)*0.25:0),v.z);v.g.rotation.y=v.heading;v.g.rotation.x=clamp(-(tgt-v.alt)*0.02,-0.25,0.25);v.g.rotation.z=v.steerVis*clamp(v.speed/v.maxSpeed,0,1)*0.25;
  const gal=Math.abs(v.speed)>0.5||v.alt>1;S.dlegs.forEach((l,i)=>l.rotation.x=gal?Math.sin(now*12+(i%2?Math.PI:0)+(i>1?0.6:0))*0.7:0);
  S.deer.position.y=gal?Math.abs(Math.sin(now*12))*0.25:0;S.glow.scale.setScalar(1.1+Math.sin(now*6)*0.25);
  if(player.veh===v&&Math.abs(v.speed)>2){v.jT-=dt;if(v.jT<=0){SFX.tinkle();v.jT=0.22;if(v.alt>3)fx(TEX.star,v.x-Math.sin(v.heading)*3,v.alt+0.8,v.z-Math.cos(v.heading)*3,{vy:-0.6,s0:0.6,s1:0.1,life:1});}}}
function updateNPC(n,dt){const P=n.P;
  if(n.bubT>0){n.bubT-=dt;if(n.bubT<=0)n.bub.style.display='none';}
  if(n.blush>0){n.blush-=dt;P.headMat.color.copy(P.skin).lerp(new THREE.Color(0xff6b8a),clamp(n.blush/2,0,0.3));if(n.blush<=0)P.headMat.color.copy(P.skin);}
  let spd=0;
  if(n.state==='air'){n.vy-=20*dt;n.y+=n.vy*dt;n.x+=n.vx*dt;n.z+=n.vz*dt;P.g.rotation.x+=dt*10;if(n.y<=0){n.y=0;n.state='knock';n.t=1.1;P.g.rotation.x=-Math.PI/2;}}
  else if(n.state==='knock'){n.t-=dt;P.g.rotation.x=-Math.PI/2*Math.min(1,n.t*2);if(n.t<=0){P.g.rotation.x=0;n.state='idle';n.t=1;if(n===driver)say(n,pick(n.lines));}}
  else if(n.anim){}
  else if(n.state==='wobble'){n.t-=dt;P.g.rotation.z=Math.sin(n.t*18)*0.25*n.t;if(n.t<=0){P.g.rotation.z=0;n.state='idle';n.t=1.5;}}
  else if(n.state==='flee'){n.t-=dt;const dx=n.x-player.x,dz=n.z-player.z;n.heading=Math.atan2(dx,dz);spd=9;if(n.t<=0){n.state='idle';n.t=2;n.home=[n.x,n.z];}}
  else if(n.state==='walk'){n.t-=dt;const dx=n.tg[0]-n.x,dz=n.tg[1]-n.z;n.heading+=angDiff(Math.atan2(dx,dz),n.heading)*Math.min(1,dt*5);spd=n===driver&&!player.veh?3.2:2.3;
    if(dx*dx+dz*dz<2||n.t<=0){n.state='idle';n.t=1.5+Math.random()*3;}}
  else{n.t-=dt;const dp=Math.hypot(player.x-n.x,player.z-n.z);
    if(dp<7&&!player.veh)n.heading+=angDiff(Math.atan2(player.x-n.x,player.z-n.z),n.heading)*Math.min(1,dt*4);
    else if(n.t<=0){n.state='walk';n.t=6+Math.random()*5;
      if(n===driver&&!player.veh)n.tg=[player.x,player.z];else n.tg=[n.home[0]+(Math.random()-.5)*50,n.home[1]+(Math.random()-.5)*50];}}
  if(spd){n.x+=Math.sin(n.heading)*spd*dt;n.z+=Math.cos(n.heading)*spd*dt;}
  if(n.state!=='air'){const p={x:n.x,z:n.z};if(collide(p,0.6)&&n.state==='walk'){n.state='idle';n.t=0.5;}n.x=p.x;n.z=p.z;
    if(!player.veh&&!n.anim){const dx=n.x-player.x,dz=n.z-player.z,d=Math.hypot(dx,dz);if(d<1.3&&d>0.01){n.x=player.x+dx/d*1.3;n.z=player.z+dz/d*1.3;}}}
  n.phase+=dt*spd*2.6;const sw=spd?Math.sin(n.phase)*0.7:0;
  if(!n.anim&&n.state!=='wobble'){P.legs[0].rotation.x=sw;P.legs[1].rotation.x=-sw;P.arms[0].rotation.x=-sw;P.arms[1].rotation.x=sw;}
  if(n.state==='flee')P.arms.forEach(a=>a.rotation.x=-2.6+Math.sin(now*20)*0.4);
  P.g.position.x=n.x;P.g.position.z=n.z;if(n.state==='air'||n.state==='knock')P.g.position.y=n.y+(n.state==='knock'?0.4:0);else if(!n.anim)P.g.position.y=0;P.g.rotation.y=n.heading;
  const dp=Math.hypot(player.x-n.x,player.z-n.z);
  n.chatT-=dt;if(n.chatT<=0){n.chatT=7+Math.random()*9;if(dp<35&&n.bubT<=0)say(n,pick(n.lines));}
  n.bar.style.width=n.happy+'%';}
function updTags(){const W=innerWidth,H=innerHeight;for(const n of npcs){const d=camera.position.distanceTo(n.P.g.position);
  if(d>70){if(n.tagOn){n.tag.style.transform='translate(-999px,-999px)';n.tagOn=false;}continue;}
  _p.set(n.x,n.P.g.position.y+3.6*(n.sc||1),n.z).project(camera);
  if(_p.z>1||Math.abs(_p.x)>1.2||Math.abs(_p.y)>1.2){if(n.tagOn){n.tag.style.transform='translate(-999px,-999px)';n.tagOn=false;}continue;}
  n.tag.style.transform=`translate(${((_p.x+1)/2*W)|0}px,${((1-_p.y)/2*H-26)|0}px)`;n.tag.style.opacity=d>45?0.6:1;n.tagOn=true;}}

// minimap
const mini=$('mini'),mx=mini.getContext('2d'),mbg=document.createElement('canvas');mbg.width=mbg.height=256;
{const x=mbg.getContext('2d'),S=256/480,m=v=>(v+240)*S;x.fillStyle='#e9eff7';x.fillRect(0,0,256,256);x.fillStyle='#cfe3d2';x.fillRect(0,0,256,m(-212));x.fillRect(0,m(212),256,256);x.fillRect(0,0,m(-212),256);x.fillRect(m(212),0,256,256);
  x.fillStyle='#7d8493';for(const r of ROADS){x.fillRect(m(-207),m(r)-RW*S/2,414*S,RW*S);x.fillRect(m(r)-RW*S/2,m(-207),RW*S,414*S);}
  x.fillStyle='#8a8f9e';x.fillRect(m(-12),m(22.7),24*S,7.6*S);for(const h of houseB){x.fillStyle='#6d7686';x.fillRect(m(h.x-h.sx/2),m(h.z-h.sz/2),h.sx*S,h.sz*S);}
  for(const[bx,bz]of[[80,-80],[-80,80],[-160,-160]]){x.fillStyle='#9fd0a8';x.fillRect(m(bx-32),m(bz-32),64*S,64*S);x.fillStyle='#9fd3f0';x.beginPath();x.arc(m(bx),m(bz),9*S,0,TAU);x.fill();}
  x.fillStyle='#d8d2c8';x.beginPath();x.arc(m(0),m(0),30*S,0,TAU);x.fill();x.fillStyle='#1d6b3c';x.beginPath();x.arc(m(0),m(0),8*S,0,TAU);x.fill();
  x.fillStyle='#b8bbc2';x.beginPath();x.arc(m(RX),m(RZ),25*S,0,TAU);x.fill();x.font='18px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🚀',m(RX),m(RZ));x.fillText('🎄',m(0),m(0));}
function drawMini(){const S=256/480,m=v=>(v+240)*S;mx.drawImage(mbg,0,0);
  for(const n of npcs){mx.fillStyle=!n.friend?'#555':n.gifted?'#18b44a':'#ffb000';mx.beginPath();mx.arc(m(n.x),m(n.z),n.friend&&!n.gifted?6:4.5,0,TAU);mx.fill();mx.strokeStyle='#fff';mx.lineWidth=1.5;mx.stroke();}
  const dv=(v,c)=>{mx.save();mx.translate(m(v.x),m(v.z));mx.rotate(-v.heading);mx.fillStyle=c;mx.fillRect(-4,-6,8,12);mx.restore();};dv(truck,'#2f6fd6');dv(sleigh,'#d6283b');
  const p=player.veh||player;mx.save();mx.translate(m(p.x),m(p.z));mx.rotate(-(p.heading));mx.fillStyle='#fff';mx.strokeStyle='#c8102e';mx.lineWidth=3;mx.beginPath();mx.moveTo(0,11);mx.lineTo(7,-7);mx.lineTo(0,-3);mx.lineTo(-7,-7);mx.closePath();mx.stroke();mx.fill();mx.restore();}

// ---------- camera ----------
const camTgt=new THREE.Vector3(),camPos=new THREE.Vector3();
function updateCam(dt){const v=player.veh;const t=v||player;let ty=v?(v.type==='sleigh'?v.alt+3:2.6):2.4;
  if(v&&Math.abs(v.speed)>3&&now-lastDrag>1.5){camYaw+=angDiff(v.speed>=0?v.heading:v.heading,camYaw)*Math.min(1,dt*2.2);}
  camTgt.set(t.x,ty+(v?0:player.P.g.position.y),t.z);const cp=Math.cos(camPitch);
  camPos.set(t.x-Math.sin(camYaw)*cp*camDist,ty+Math.sin(camPitch)*camDist,t.z-Math.cos(camYaw)*cp*camDist);
  if(camPos.y<1)camPos.y=1;camera.position.lerp(camPos,1-Math.exp(-dt*9));
  if(shake>0){shake-=dt;camera.position.x+=(Math.random()-.5)*shake;camera.position.y+=(Math.random()-.5)*shake;}
  camera.lookAt(camTgt);
  sun.position.set(t.x+40,80,t.z+25);sun.target.position.set(t.x,0,t.z);}

// ---------- proximity / buttons ----------
const bG=$('bGift'),bH=$('bHug'),bK=$('bKiss'),bR=$('bRide');
function updNear(){nearN=null;nearV=null;let bd=4.6;if(!player.veh){for(const n of npcs){const d=Math.hypot(n.x-player.x,n.z-player.z);if(d<bd&&n.state!=='air'){bd=d;nearN=n;}}
  let vd=6.2;for(const v of vehicles){if(v.alt>1.5)continue;const d=Math.hypot(v.x-player.x,v.z-player.z);if(d<vd){vd=d;nearV=v;}}}
  const on=!!nearN&&player.busy<=0;bG.classList.toggle('off',!on||presents<=0);bH.classList.toggle('off',!on);bK.classList.toggle('off',!on);bR.classList.toggle('off',!player.veh&&!nearV);
  let h='';if(player.veh)h=player.veh.type==='sleigh'?'🦌 달리면 하늘로! · R 착륙/하차':'🚙 W 전진 · S 후진 · A/D 핸들 · R 하차';
  else if(nearN)h=`${nearN.name}: E 선물 · F 포옹 · G 뽀뽀`;else if(nearV)h=`R: ${nearV.name} ${nearV===truck&&truck.ai?'강탈':'탑승'}`;else h='친구(노란 점)를 찾아 선물을 주시옵소서';
  $('hint').textContent=h;}

// ---------- loop ----------
let last=performance.now(),miniT=0,fpsA=0,fpsN=0;window.__fps=0;
function frame(t){requestAnimationFrame(frame);if(!window.__nm){window.__nm=1;applyNormals();}updSprites();let dt=Math.min(0.05,(t-last)/1000);last=t;now+=dt;
  fpsA+=dt;fpsN++;if(fpsA>1){window.__fps=Math.round(fpsN/fpsA);fpsA=0;fpsN=0;}
  if(!started)dt*=0.5;
  if(started)updatePlayer(dt);updateTruck(dt);updateSleigh(dt);
  if(player.veh){const v=player.veh;player.x=v.x;player.z=v.z;player.heading=v.heading;}
  for(const n of npcs)updateNPC(n,dt);
  updTweens(dt);updFx(dt);updSteam(dt);updSnow(dt,camera.position.x,camera.position.z,now);
  star.rotation.y+=dt;
  if(launch){launch.t+=dt;flame.visible=true;flame.scale.set(1+Math.random()*0.2,1+Math.random()*0.3,1);if(launch.t>2){launch.v+=dt*(6+launch.t*3);rk.position.y+=launch.v*dt;}if(rk.position.y>600){rk.visible=false;flame.visible=false;}}
  if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').classList.remove('on');}
  if(!started){camYaw+=dt*0.15;}
  updateCam(dt);updNear();updTags();
  miniT-=dt;if(miniT<=0){miniT=0.1;drawMini();}
  sky.position.copy(camera.position);updSky(dt);updSmoke(dt);
  if(HIGH&&composer)composer.render(dt);else renderer.render(scene,camera);
  if(HIGH&&started&&!qualLocked){lowT=window.__fps&&window.__fps<22?lowT+dt:0;if(lowT>5){HIGH=false;applyQuality();toast('기기가 버거워해서 화질을 낮췄사옵니다 (위 버튼으로 변경)',3.5);qualLocked=true;}}}
let lowT=0,qualLocked=false;
function toggleQ(e){if(e){e.preventDefault();e.stopPropagation();}HIGH=!HIGH;qualLocked=true;localStorage.setItem(QK,HIGH?'high':'low');applyQuality();toast(HIGH?'화질: 높음 ✨ (블룸·고해상도 그림자)':'화질: 낮음 ⚡ (부드러운 프레임)');}
document.getElementById('qual').addEventListener('pointerdown',toggleQ);
addEventListener('keydown',e=>{if(e.code==='KeyQ')toggleQ();});
requestAnimationFrame(frame);hud();
$('start').addEventListener('click',()=>{ac();started=true;$('title').classList.add('hidden');camYaw=player.heading;SFX.jingle();toast('친구 10명에게 선물을 배달하시옵소서! 🎁',3);});
window.__G={player,truck,sleigh,npcs,act,keys,get now(){return now;},get state(){return{score,presents,delivered,won,started,veh:player.veh&&player.veh.type,x:player.x,z:player.z,fps:window.__fps,nearN:nearN&&nearN.name,nearV:nearV&&nearV.type,truckAI:truck.ai,sleighAlt:sleigh.alt};},
  tp(x,z){player.x=x;player.z=z;},setDist(d){camDist=d;},setPitch(p){camPitch=p;},setQ(h){HIGH=h;qualLocked=true;applyQuality();},setYaw(y){camYaw=y;}};
})();
