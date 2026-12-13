// ---------- WORLD: 1km x 1km Hanok Christmas Kingdom ----------
const WORLD=500;const MT={x:0,z:-330,R:175,PK:105,plat:14};
const PK0=MT.PK/Math.pow(1-MT.plat/MT.R,1.5);
function hBase(r){if(r>=MT.R)return 0;if(r<MT.plat)return MT.PK;return PK0*Math.pow(1-r/MT.R,1.5);}
const ROAD_A0=Math.PI/2,ROAD_TURNS=2,ROAD_R0=160,ROAD_R1=22;
function roadR(th){return ROAD_R0-(ROAD_R0-ROAD_R1)*(th-ROAD_A0)/(ROAD_TURNS*TAU);}
const SKI={z0:MT.z-13,z1:MT.z+13,x0:MT.x+12,x1:MT.x+168};
function terrain(x,z){const dx=x-MT.x,dz=z-MT.z,r=Math.hypot(dx,dz);if(r>=MT.R)return 0;
 let h=hBase(r);const inSki=z>SKI.z0-6&&z<SKI.z1+6&&x>SKI.x0;
 if(inSki){const hs=hBase(Math.max(MT.plat,dx));const b=sstep((Math.min(z-SKI.z0+6,SKI.z1+6-z))/6);h=lerp(h,hs,b);}
 else if(r>30&&r<MT.R-5)h+=Math.sin(x*0.06)*Math.cos(z*0.05)*3*sstep((MT.R-r)/40);
 const a=Math.atan2(dz,dx);let base=((a-ROAD_A0)%TAU+TAU)%TAU;
 for(let k=0;k<ROAD_TURNS;k++){const th=ROAD_A0+base+k*TAU;const rr=roadR(th);const d=Math.abs(r-rr);if(d<14){const hr=hBase(rr);const b=d<6?1:1-sstep((d-6)/8);if(!(inSki&&b<1))h=lerp(h,hr,b);}}
 return h;}
function roadPoint(th){const r=roadR(th);return [MT.x+r*Math.cos(th),MT.z+r*Math.sin(th)];}
// ramps: wedges {x,z,ang,len,w,h}
const RAMPS=[];function addRampDef(x,z,ang,len,w,h,o){const R=Object.assign({x,z,ang,len,w,h,y0:0},o||{});RAMPS.push(R);return R;}
function rampH(R,x,z){const dx=x-R.x,dz=z-R.z,c=Math.cos(R.ang),s=Math.sin(R.ang);const u=dx*s+dz*c,v=dx*c-dz*s;if(Math.abs(v)>R.w/2||u<0||u>R.len)return -1e9;return R.y0+R.h*u/R.len;}
const BRIDGE={x:-130,z:-100,len:44,w:7,h:3.2};
function bridgeH(x,z){const u=x-(BRIDGE.x-BRIDGE.len/2);if(u<0||u>BRIDGE.len||Math.abs(z-BRIDGE.z)>BRIDGE.w/2)return -1e9;return Math.sin(Math.PI*u/BRIDGE.len)*BRIDGE.h+0.25;}
const DECK={x0:MT.x-40,x1:MT.x-10,z0:MT.z-5,z1:MT.z+5};
const BUILD=[];// {x0,x1,z0,z1,top}
const GRID={};function gk(x,z){return (Math.floor(x/25))+','+(Math.floor(z/25));}
function addCollider(b){BUILD.push(b);for(let x=Math.floor(b.x0/25);x<=Math.floor(b.x1/25);x++)for(let z=Math.floor(b.z0/25);z<=Math.floor(b.z1/25);z++){const k=x+','+z;(GRID[k]=GRID[k]||[]).push(b);}}
const TREEG={};function addTreeCol(x,z,r){const k=gk(x,z);(TREEG[k]=TREEG[k]||[]).push({x,z,r});}
function nearCols(x,z){return GRID[gk(x,z)]||[];}
function getSurfaceHeight(x,z,y){if(y===undefined)y=1e9;let h=terrain(x,z);
 for(const R of RAMPS){const v=rampH(R,x,z);if(v>h&&(v<y+1.6))h=v;}
 const bh=bridgeH(x,z);if(bh>h&&bh<y+1.6)h=bh;
 if(x>DECK.x0&&x<DECK.x1&&z>DECK.z0&&z<DECK.z1&&y>MT.PK-2)h=Math.max(h,MT.PK+0.3);
 for(const b of nearCols(x,z)){if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y>=b.top-1.3&&b.top>h)h=b.top;}
 return h;}
function collide(o,rad,y){// push out of walls (only when below roof)
 for(const b of nearCols(o.x,o.z)){if(y>=b.top-1.2||(b.bottom!==undefined&&y+1.8<b.bottom))continue;const cx=clamp(o.x,b.x0,b.x1),cz=clamp(o.z,b.z0,b.z1);let dx=o.x-cx,dz=o.z-cz;const d=Math.hypot(dx,dz);
  if(d<rad){if(d<1e-4){const l=o.x-b.x0,r=b.x1-o.x,t=o.z-b.z0,bt=b.z1-o.z,m=Math.min(l,r,t,bt);if(m===l)o.x=b.x0-rad;else if(m===r)o.x=b.x1+rad;else if(m===t)o.z=b.z0-rad;else o.z=b.z1+rad;}else{o.x=cx+dx/d*rad;o.z=cz+dz/d*rad;}o.hitWall=true;}}
 const tl=TREEG[gk(o.x,o.z)];if(tl&&y<terrain(o.x,o.z)+6)for(const t of tl){const dx=o.x-t.x,dz=o.z-t.z,d=Math.hypot(dx,dz),m=rad+t.r;if(d<m&&d>1e-4){o.x=t.x+dx/d*m;o.z=t.z+dz/d*m;o.hitWall=true;}}
 o.x=clamp(o.x,-WORLD+2,WORLD-2);o.z=clamp(o.z,-WORLD+2,WORLD-2);}
// ---------- lighting & sky ----------
const hemi=new THREE.HemisphereLight(0x5d6f9c,0x1b1f2e,0.42);scene.add(hemi);
const warmAmb=new THREE.AmbientLight(0x3a2a20,0.25);scene.add(warmAmb);
// procedural night/aurora environment for reflections
const NIGHT_ENV=(()=>{const es=new THREE.Scene();const g=new THREE.SphereGeometry(50,48,24);const c=new Float32Array(g.attributes.position.count*3);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const y=p.getY(i)/50,x=p.getX(i)/50;let r=0.02,gg=0.03,b=0.09;if(y>0){r=lerp(0.03,0.01,y);gg=lerp(0.05,0.02,y);b=lerp(0.16,0.05,y);const au=Math.exp(-Math.pow((y-0.45)*6,2))*(0.5+0.5*Math.sin(x*6));gg+=au*0.35;b+=au*0.12;}else{r=0.22;gg=0.24;b=0.3;}if(Math.abs(y)<0.08){r+=0.35;gg+=0.2;b+=0.06;}c[i*3]=r;c[i*3+1]=gg;c[i*3+2]=b;}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));es.add(new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide})));
 for(let i=0;i<14;i++){const a=i/14*TAU;const s=new THREE.Mesh(new THREE.SphereGeometry(1.4,8,6),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2,1)}));s.position.set(Math.cos(a)*40,-2+Math.random()*4,Math.sin(a)*40);es.add(s);}
 const m=new THREE.Mesh(new THREE.SphereGeometry(5,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(4,4,3.6)}));m.position.set(-25,30,-20);es.add(m);
 const pm=new THREE.PMREMGenerator(renderer);const t=pm.fromScene(es,0.02).texture;pm.dispose();return t;})();
scene.environment=NIGHT_ENV;
const sun=new THREE.DirectionalLight(0xbfd2ff,0.9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const SC=sun.shadow.camera;SC.left=SC.bottom=-70;SC.right=SC.top=70;SC.near=1;SC.far=400;sun.shadow.bias=-0.0004;sun.shadow.normalBias=0.04;scene.add(sun);scene.add(sun.target);
// 캐릭터 히어로 보조광 (그래픽 전용, 플레이어 추적 — 밤에 주인공이 묻히지 않게)
const heroLight=new THREE.PointLight(0xffe8c8,0.9,26,1.4);scene.add(heroLight);
scene.fog=new THREE.Fog(0x1a2550,60,700);
const skyTex=TL.load('textures/sky.jpg');skyTex.encoding=THREE.sRGBEncoding;
const skyMat=new THREE.MeshBasicMaterial({map:skyTex,side:THREE.BackSide,fog:false,depthWrite:false});
const sky=new THREE.Mesh(new THREE.SphereGeometry(3000,48,24),skyMat);sky.renderOrder=-1;scene.add(sky);
const auroras=[];for(let i=0;i<2;i++){const g=new THREE.PlaneGeometry(1600,260,64,1);const t=canvasTex(8,256,(x,W,H)=>{const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'rgba(120,60,255,0)');gr.addColorStop(0.4,i?'rgba(80,255,200,.55)':'rgba(60,255,140,.6)');gr.addColorStop(1,'rgba(40,255,160,0)');x.fillStyle=gr;x.fillRect(0,0,W,H);});
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.position.set(i?-300:200,700+i*120,-1600+i*300);m.rotation.y=i?0.5:-0.2;m.userData.base=g.attributes.position.array.slice();scene.add(m);auroras.push(m);}
const moon=new THREE.Mesh(new THREE.SphereGeometry(60,24,16),new THREE.MeshBasicMaterial({color:0xfff6dd,fog:false}));moon.position.set(-900,1100,-1800);moon.material.depthWrite=false;moon.renderOrder=-1;scene.add(moon);
// GTA6급 밤하늘: 별 900개 (오로라 밤에만 표시, setAtmo에서 제어)
const STAR_N=900;const starGeo=new THREE.BufferGeometry();const _sp=new Float32Array(STAR_N*3);
for(let i=0;i<STAR_N;i++){const a=rand(0,TAU),e=rand(0.12,1.35),r=2600;_sp[i*3]=Math.cos(a)*Math.cos(e)*r;_sp[i*3+1]=Math.sin(e)*r;_sp[i*3+2]=Math.sin(a)*Math.cos(e)*r;}
starGeo.setAttribute('position',new THREE.BufferAttribute(_sp,3));
const starPts=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xffffff,size:2.2,sizeAttenuation:false,transparent:true,opacity:0.9,fog:false,depthWrite:false}));starPts.frustumCulled=false;scene.add(starPts);
// snowfall
// 하늘(스카이돔·오로라·달·별)은 카메라를 따라다니는 그룹으로 묶고 시야 거리 안쪽 반경으로 축소 → far 를 줄여도 하늘이 깨지지 않음
const SKYG=new THREE.Group();scene.add(SKYG);for(const o of [sky,moon,starPts,...auroras]){scene.remove(o);SKYG.add(o);}
const SNOWN=3000;const snowGeo=new THREE.BufferGeometry();const sp=new Float32Array(SNOWN*3);for(let i=0;i<SNOWN;i++){sp[i*3]=rand(-80,80);sp[i*3+1]=rand(0,60);sp[i*3+2]=rand(-80,80);}snowGeo.setAttribute('position',new THREE.BufferAttribute(sp,3));snowGeo.attributes.position.setUsage(THREE.DynamicDrawUsage);
const snowPts=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:0.22,transparent:true,opacity:0.85,depthWrite:false}));snowPts.frustumCulled=false;scene.add(snowPts);
// 근경 눈 입자 (2단 레이어 — 깊이감 강화)
const SNOW2_N=600;const snow2Geo=new THREE.BufferGeometry();const sp2=new Float32Array(SNOW2_N*3);for(let i=0;i<SNOW2_N;i++){sp2[i*3]=rand(-25,25);sp2[i*3+1]=rand(0,25);sp2[i*3+2]=rand(-25,25);}snow2Geo.setAttribute('position',new THREE.BufferAttribute(sp2,3));snow2Geo.attributes.position.setUsage(THREE.DynamicDrawUsage);
const snow2Pts=new THREE.Points(snow2Geo,new THREE.PointsMaterial({color:0xffffff,size:0.5,transparent:true,opacity:0.9,depthWrite:false}));snow2Pts.frustumCulled=false;scene.add(snow2Pts);
const ATMO=[{n:'🌌 오로라 밤',sky:0x8fa6ff,fog:0x111a38,near:70,far:720,hemi:[0x5d6f9c,0x1b1f2e,0.42],sun:[0xd6deff,0.95],exp:1.0,snow:0.35,wind:0,aur:true,amb:0.25,env:0.85},
 {n:'🌅 노을',sky:0xffa070,fog:0x8a5a58,near:80,far:820,hemi:[0xffc9a0,0x403040,0.5],sun:[0xffa060,1.8],exp:0.95,snow:0.15,wind:0,aur:false,amb:0.3,env:1.0},
 {n:'🌨️ 눈보라',sky:0x8890a0,fog:0x8e97a8,near:8,far:170,hemi:[0xd8e0f0,0x606878,0.7],sun:[0xdde6ff,0.4],exp:0.95,snow:1,wind:14,aur:false,amb:0.2,env:0.7}];
function setAtmo(i){G.atmo=i;const A=ATMO[i];skyMat.color.setHex(A.sky);scene.fog.color.setHex(A.fog);scene.fog.near=(A.near<=20?A.near:FOGN());scene.fog.far=Math.min(A.far,FOGF());hemi.color.setHex(A.hemi[0]);hemi.groundColor.setHex(A.hemi[1]);hemi.intensity=A.hemi[2];warmAmb.intensity=A.amb;
 sun.color.setHex(A.sun[0]);sun.intensity=A.sun[1];renderer.toneMappingExposure=A.exp;if(typeof OutShader!=='undefined'&&composer&&composer.passes[2])composer.passes[2].uniforms.exposure&&(composer.passes[2].uniforms.exposure.value=A.exp);for(const a of auroras)a.visible=A.aur;moon.visible=i===0;starPts.visible=i===0;if(typeof setBloom==='function')setBloom([0.65,0.45,0.3][i]);snowPts.material.size=i===2?0.32:0.22;$('bAtmo').textContent=A.n;
 scene.traverse(o=>{if(o.material&&o.material.isMeshStandardMaterial&&!o.material.userData.envFixed)o.material.envMapIntensity=A.env*(o.material.metalness>0.5?1.3:0.6);});}
const SUNDIR=[new THREE.Vector3(-0.5,0.8,-0.4),new THREE.Vector3(-0.9,0.35,-0.3),new THREE.Vector3(0.2,1,0.3)];
let _wfxF=0; // 눈·오로라 격프레임 갱신용 카운터
function updWorldFx(dt,px,py,pz,t){const A=ATMO[G.atmo];const d=SUNDIR[G.atmo];sun.position.set(px+d.x*150,py+d.y*150,pz+d.z*150);sun.target.position.set(px,py,pz);SKYG.position.set(camera.position.x,camera.position.y,camera.position.z);SKYG.scale.setScalar(camera.far*0.85/3000);heroLight.position.set(px+2,py+4,pz+3);if(typeof OutShader!=='undefined'&&OutShader.uniforms.time)OutShader.uniforms.time.value=t;
 {const ex=Math.max(0,py-20);scene.fog.near=(A.near<=20?A.near:FOGN())+ex*1.2;scene.fog.far=Math.min(A.far,FOGF())+ex*2.5;}_wfxF=(_wfxF+1)|0;
 if(_wfxF%3===0)for(const a of auroras){if(!a.visible)continue;const p=a.geometry.attributes.position,b=a.userData.base;for(let i=0;i<p.count;i++){p.array[i*3+2]=b[i*3+2]+Math.sin(b[i*3]*0.006+t*0.5)*80;p.array[i*3+1]=b[i*3+1]+Math.sin(b[i*3]*0.01+t*0.8)*12;}p.needsUpdate=true;}
 const fall=G.atmo===2?9:2.2;snowPts.position.set(px,py-15,pz);snow2Pts.position.set(px,py-6,pz);snowPts.visible=A.snow>0.2||true;
 if(_wfxF%2===0){const arr=snowGeo.attributes.position.array,d2=dt*2;for(let i=0;i<SNOWN;i++){let y=arr[i*3+1]-fall*d2;arr[i*3]+=(A.wind+Math.sin(t+i)*0.6)*d2;if(y<0){y=60;arr[i*3]=rand(-80,80);arr[i*3+2]=rand(-80,80);}if(arr[i*3]>80)arr[i*3]-=160;arr[i*3+1]=y;}snowGeo.attributes.position.needsUpdate=true;} if(_wfxF%2===1){const a2=snow2Geo.attributes.position.array,d2=dt*2;for(let i=0;i<SNOW2_N;i++){let y=a2[i*3+1]-fall*1.6*d2;a2[i*3]+=(A.wind*0.5+Math.sin(t*1.3+i)*0.8)*d2;if(y<0){y=25;a2[i*3]=rand(-25,25);a2[i*3+2]=rand(-25,25);}if(a2[i*3]>25)a2[i*3]-=50;if(a2[i*3]<-25)a2[i*3]+=50;a2[i*3+1]=y;}snow2Geo.attributes.position.needsUpdate=true;}}
// ---------- ground ----------
const ground=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000).rotateX(-Math.PI/2),pbr('snow',700,{roughness:0.9,color:0xdfe6f2}));ground.receiveShadow=true;ground.position.y=-0.02;scene.add(ground);
{const S=360,N=200;const g=new THREE.PlaneGeometry(S,S,N,N).rotateX(-Math.PI/2);const p=g.attributes.position;const col=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const x=p.getX(i)+MT.x,z=p.getZ(i)+MT.z;const h=terrain(x,z);p.setY(i,h);const r=Math.hypot(x-MT.x,z-MT.z);
  const rock=r>20&&r<150&&!(z>SKI.z0&&z<SKI.z1&&x>SKI.x0)?sstep((Math.sin(x*0.13)+Math.cos(z*0.11)-0.6))*0.5:0;const c=1-rock*0.55;col[i*3]=c;col[i*3+1]=c;col[i*3+2]=c*1.02+0.02;}
 g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeVertexNormals();const m=pbr('snow',60,{vertexColors:true,roughness:0.88,color:0xe4ebf6});const mt=new THREE.Mesh(g,m);mt.position.set(MT.x,0,MT.z);mt.receiveShadow=true;mt.castShadow=true;scene.add(mt);}
// mountain road ribbon
{const pts=[];const n=600;for(let i=0;i<=n;i++){const th=ROAD_A0+ROAD_TURNS*TAU*i/n;pts.push(th);}const pos=[],uv=[],idx=[];let L=0;
 for(let i=0;i<=n;i++){const th=pts[i];const [x,z]=roadPoint(th);const [x2,z2]=roadPoint(th+0.001);let tx_=x2-x,tz=z2-z;const l=Math.hypot(tx_,tz);tx_/=l;tz/=l;const nx=-tz,nz=tx_;const y=hBase(roadR(th))+0.12;
  if(i>0){const [px,pz]=roadPoint(pts[i-1]);L+=Math.hypot(x-px,z-pz);}pos.push(x+nx*5,y,z+nz*5,x-nx*5,y,z-nz*5);uv.push(0,L/10,1,L/10);if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const am=pbr('asphalt',1,{roughness:0.8});am.map=am.map.clone();am.map.repeat.set(1,1);am.map.needsUpdate=true;am.side=THREE.DoubleSide;const m=new THREE.Mesh(g,am);m.receiveShadow=true;scene.add(m);}
// flat roads
const ROADS=[];const BANK_M=new THREE.MeshStandardMaterial({color:0xeef3fb,roughness:0.85,map:tx('snow',4).map});const _laneT=canvasTex(8,64,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H*0.55);});_laneT.wrapT=THREE.RepeatWrapping;const LANE_M=L=>{const t=_laneT.clone();t.needsUpdate=true;t.wrapT=THREE.RepeatWrapping;t.repeat.set(1,L/6);return new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:0.5,color:0xfff6dd,emissive:0x222222});};function road(x0,z0,x1,z1,w){const L=Math.hypot(x1-x0,z1-z0);const m=pbr('asphalt',1);m.map=m.map.clone();m.map.repeat.set(w/14,L/14);m.map.needsUpdate=true;if(m.normalMap){m.normalMap=m.normalMap.clone();m.normalMap.repeat.copy(m.map.repeat);m.normalMap.needsUpdate=true;}
 const r=new THREE.Mesh(new THREE.PlaneGeometry(w,L).rotateX(-Math.PI/2),m);r.position.set((x0+x1)/2,0.04,(z0+z1)/2);r.rotation.y=Math.atan2(x1-x0,z1-z0);r.receiveShadow=true;scene.add(r);ROADS.push({x0,z0,x1,z1,w});
 const lm=new THREE.Mesh(new THREE.PlaneGeometry(0.3,L).rotateX(-Math.PI/2),LANE_M(L));lm.position.copy(r.position);lm.position.y=0.06;lm.rotation.y=r.rotation.y;scene.add(lm);for(const s of[-1,1]){const bk=new THREE.Mesh(new THREE.BoxGeometry(1.4,0.28,L),BANK_M);bk.position.copy(r.position);bk.rotation.y=r.rotation.y;bk.translateX(s*(w/2+0.6));bk.position.y=0.12;bk.receiveShadow=true;scene.add(bk);}}
road(0,-170,0,-36,16);road(0,36,0,480,16);road(-480,0,-36,0,16);road(36,0,480,0,16);
for(const s of [220,440]){road(-s,-s,s,-s,14);road(-s,s,s,s,14);road(-s,-s,-s,s,14);road(s,-s,s,s,14);}
road(-220,150,220,150,12);road(-220,-110,220,-110,12);road(120,-220,120,220,12);road(-120,-220,-120,220,12);
// plaza
const PLAZA={x:0,z:0,r:36};
{const p=new THREE.Mesh(new THREE.CircleGeometry(PLAZA.r,64).rotateX(-Math.PI/2),pbr('pave',14,{color:0xF4F1EA,roughness:0.7}));p.position.y=0.05;p.receiveShadow=true;scene.add(p);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(PLAZA.r,0.5,8,96).rotateX(Math.PI/2),pbr('granite',6));ring.position.y=0.2;scene.add(ring);}
// giant tree
const TREE=new THREE.Group();{const fm=new THREE.MeshStandardMaterial({color:0x2E5E45,roughness:0.85,map:tx('pine',2).map,normalMap:tx('pine',2).normalMap});const sm=new THREE.MeshStandardMaterial({color:0xf2f6ff,roughness:0.75});
 for(let i=0;i<10;i++){const r=10.5-i*0.95,y=3+i*2.35;const c=new THREE.Mesh(new THREE.ConeGeometry(r,4.2,28,3,true),fm);const p=c.geometry.attributes.position;for(let k=0;k<p.count;k++){const yy=p.getY(k);if(yy<-1.5){const a=Math.atan2(p.getZ(k),p.getX(k));p.setY(k,yy-0.35*Math.abs(Math.sin(a*7)));}}c.geometry.computeVertexNormals();c.material.side=THREE.DoubleSide;c.position.y=y;c.castShadow=true;TREE.add(c);
  const s=new THREE.Mesh(new THREE.ConeGeometry(r*0.55,1.3,20,1,true),sm);s.position.y=y+1.6;TREE.add(s);}
 const tr=new THREE.Mesh(new THREE.CylinderGeometry(1,1.4,4,14),pbr('bark',1));tr.position.y=1.5;TREE.add(tr);
 const pot=new THREE.Mesh(new THREE.CylinderGeometry(3,3.4,1.6,24),new THREE.MeshStandardMaterial({color:0x7a0d14,roughness:0.4,metalness:0.3}));pot.position.y=0.8;TREE.add(pot);const potr=new THREE.Mesh(new THREE.TorusGeometry(3.05,0.12,8,32).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:0xffcc33,metalness:1,roughness:0.25}));potr.position.y=1.5;TREE.add(potr);
 const st=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*TAU-Math.PI/2,rr=i%2?0.75:1.8;i?st.lineTo(Math.cos(a)*rr,-Math.sin(a)*rr):st.moveTo(Math.cos(a)*rr,-Math.sin(a)*rr);}
 const star=new THREE.Mesh(new THREE.ExtrudeGeometry(st,{depth:0.4,bevelEnabled:true,bevelSize:0.12,bevelThickness:0.12,bevelSegments:2}).center(),new THREE.MeshStandardMaterial({color:0xE8B04B,emissive:0xE8B04B,emissiveIntensity:3.5,metalness:0.6,roughness:0.3}));star.position.y=28;TREE.add(star);TREE.userData.star=star;
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:canvasTex(64,64,(x,W,H)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,230,140,1)');g.addColorStop(1,'rgba(255,200,80,0)');x.fillStyle=g;x.fillRect(0,0,W,H);}),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));halo.scale.setScalar(9);halo.position.y=28;TREE.add(halo);
 const pts=[];for(let i=0;i<=400;i++){const t=i/400;const y=2+t*24;const r=(10.6-(y-3)/2.35*0.95)*0.66+0.2;const a=t*TAU*7;pts.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));}
 const gar=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),800,0.13,6,false),new THREE.MeshStandardMaterial({color:0xffd75a,emissive:0xffb020,emissiveIntensity:1.2,metalness:0.8,roughness:0.3}));TREE.add(gar);
 const cols=[0xff2a3c,0x2a8cff,0xffd23f,0xff5ac8,0x5aff8a,0xffffff];const orn=new THREE.InstancedMesh(new THREE.SphereGeometry(0.34,12,10),new THREE.MeshStandardMaterial({color:0xffffff,metalness:0.7,roughness:0.15}),220);const bulb=new THREE.InstancedMesh(new THREE.SphereGeometry(0.13,8,6),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),300);
 const dd=new THREE.Object3D(),cc=new THREE.Color();for(let i=0;i<220;i++){const y=rand(2.5,25);const r=(10.6-(y-3)/2.35*0.95)*rand(0.6,0.74);const a=rand(0,TAU);dd.position.set(Math.cos(a)*r,y,Math.sin(a)*r);dd.updateMatrix();orn.setMatrixAt(i,dd.matrix);orn.setColorAt(i,cc.setHex(pick(cols)));}
 for(let i=0;i<300;i++){const t=i/300;const y=2+t*24;const r=(10.6-(y-3)/2.35*0.95)*0.66+0.45;const a=t*TAU*7+0.15;dd.position.set(Math.cos(a)*r,y-0.15,Math.sin(a)*r);dd.updateMatrix();bulb.setMatrixAt(i,dd.matrix);bulb.setColorAt(i,cc.setHex(pick([0xffd080,0xff6060,0x80c0ff,0xfff0c0])).multiplyScalar(2.5));}
 TREE.add(orn,bulb);scene.add(TREE);const pl=new THREE.PointLight(0xffb060,2.4,70,1.6);pl.position.set(0,14,0);scene.add(pl);const pl2=new THREE.PointLight(0xff6a50,1.0,40,2);pl2.position.set(0,5,12);scene.add(pl2);addCollider({x0:-4,x1:4,z0:-4,z1:4,top:30});
 const gifts=[[4,2],[-4,3],[3,-4],[-3,-4],[5,-1],[0,5]];gifts.forEach(([gx,gz],i)=>{const s=rand(0.8,1.4);const b=new THREE.Mesh(new THREE.BoxGeometry(s,s*0.8,s),new THREE.MeshStandardMaterial({color:pick([0xb5101c,0x1a6b3a,0x1e4fbf,0xd4a017]),roughness:0.5}));b.position.set(gx,s*0.4+1.6*0,gz);b.position.y=s*0.4;b.castShadow=true;scene.add(b);const rb=new THREE.Mesh(new THREE.BoxGeometry(s*1.02,s*0.82,0.15),new THREE.MeshStandardMaterial({color:0xffd75a,metalness:0.7,roughness:0.3}));rb.position.copy(b.position);scene.add(rb);});}
// haetae statues
function haetae(x,z,ry){const g=new THREE.Group();const m=pbr('granite',1);const base=new THREE.Mesh(new THREE.BoxGeometry(3,1.6,4),m);base.position.y=0.8;g.add(base);
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(1,1.6,6,12).rotateX(Math.PI/2),m);body.position.set(0,2.8,0);g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(1.1,16,12),m);head.position.set(0,4.2,1.4);g.add(head);
 const mane=new THREE.Mesh(new THREE.TorusGeometry(1.1,0.35,8,16),m);mane.position.set(0,4.1,1.2);g.add(mane);const horn=new THREE.Mesh(new THREE.ConeGeometry(0.25,0.9,8),m);horn.position.set(0,5.4,1.4);g.add(horn);
 for(const s of[-1,1])for(const f of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.35,1.4,8),m);l.position.set(s*0.7,2.1,f*1.1);g.add(l);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);addCollider({x0:x-1.6,x1:x+1.6,z0:z-2,z1:z+2,top:5.5});}
haetae(-9,30,0);haetae(9,30,0);
// 중앙 광장 청사초롱 (디자인 시트: 파랑·빨강 종이등 + 금장)
{const _cw=new THREE.MeshStandardMaterial({color:0x6b4528,roughness:0.7});
 for(let i=0;i<8;i++){const a=i/8*TAU+0.2,x=Math.cos(a)*30,z=Math.sin(a)*30,col=i%2?0xc23a2e:0x2a6db0;
  const post=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.12,2.6,8),_cw);post.position.set(x,1.3,z);post.castShadow=true;scene.add(post);
  const body=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.75,12),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1.4,roughness:0.6}));body.position.set(x,2.9,z);scene.add(body);
  const capM=new THREE.MeshStandardMaterial({color:0xE8B04B,metalness:0.7,roughness:0.35});
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(0.46,0.46,0.1,12),capM);cap.position.set(x,3.32,z);scene.add(cap);
  const capB=new THREE.Mesh(new THREE.CylinderGeometry(0.46,0.46,0.1,12),capM);capB.position.set(x,2.48,z);scene.add(capB);}}
// lanterns (instanced streetlights)
{const posts=[];for(const r of ROADS){const L=Math.hypot(r.x1-r.x0,r.z1-r.z0);const n=Math.floor(L/32);const dx=(r.x1-r.x0)/L,dz=(r.z1-r.z0)/L;for(let i=0;i<=n;i++){const t=i*32;const side=i%2?1:-1;const x=r.x0+dx*t+dz*(r.w/2+1.5)*side,z=r.z0+dz*t-dx*(r.w/2+1.5)*side;if(Math.hypot(x,z)<PLAZA.r+3)continue;posts.push([x,z]);}}
 for(let i=0;i<24;i++){const a=i/24*TAU;posts.push([Math.cos(a)*(PLAZA.r-2),Math.sin(a)*(PLAZA.r-2)]);}
 const N=posts.length;const pm=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18,0.25,5,8).translate(0,2.5,0),pbr('granite',1),N);const lm=new THREE.InstancedMesh(new THREE.BoxGeometry(0.9,1.1,0.9).translate(0,5.4,0),glow(0xffc46b,2.6),N);
 const rm=new THREE.InstancedMesh(new THREE.ConeGeometry(0.9,0.6,4).translate(0,6.25,0),mat(0x2b2b33),N);const d=new THREE.Object3D();
 posts.forEach((p,i)=>{d.position.set(p[0],0,p[1]);d.rotation.y=Math.PI/4;d.updateMatrix();pm.setMatrixAt(i,d.matrix);lm.setMatrixAt(i,d.matrix);rm.setMatrixAt(i,d.matrix);});pm.castShadow=true;scene.add(pm,lm,rm);
 for(let i=0;i<4;i++){const a=i/4*TAU+0.4;const L=new THREE.PointLight(0xffb060,1.4,40,1.8);L.position.set(Math.cos(a)*24,6,Math.sin(a)*24);scene.add(L);}}
// ---------- buildings ----------
const BLD=[];// for map
const wallM=pbr('plaster',1),woodM=pbr('wood',1,{color:0x6b4528}),giwaM=pbr('giwa',1,{color:0x3B4250,roughness:0.6}),doldamM=pbr('doldam',2),stoneM=pbr('granite',1),snowCapM=new THREE.MeshStandardMaterial({color:0xf4f7ff,roughness:0.7,map:tx('snow',1).map});
giwaM.map.repeat.set(0.35,0.35);if(giwaM.normalMap)giwaM.normalMap.repeat.set(0.35,0.35);
const winTex=tx('window',1).map;const winM=new THREE.MeshStandardMaterial({map:winTex,emissive:0xffa040,emissiveMap:winTex,emissiveIntensity:1.6,roughness:0.4});
const frameM=new THREE.MeshStandardMaterial({color:0x3a2416,roughness:0.6});const danM=new THREE.MeshStandardMaterial({color:0x5E8C7E,roughness:0.6}),danR=new THREE.MeshStandardMaterial({color:0xB5523B,roughness:0.6});
const lanternM=new THREE.MeshStandardMaterial({color:0xffb04a,emissive:0xff8a20,emissiveIntensity:2.4,roughness:0.5});
function roofGeo(D,W,RH,thick,frac){const L=D/2+1.4,pts=[];const N=24;const f=x=>RH*Math.pow(Math.max(0,1-Math.abs(x)/L),1.55)+0.45*Math.pow(Math.abs(x)/L,6);const Lx=L*(frac||1);
 const s=new THREE.Shape();for(let i=0;i<=N;i++){const x=-Lx+2*Lx*i/N;i?s.lineTo(x,f(x)):s.moveTo(x,f(x));}for(let i=N;i>=0;i--){const x=-Lx+2*Lx*i/N;s.lineTo(x,f(x)-thick);}
 const g=new THREE.ExtrudeGeometry(s,{depth:W,bevelEnabled:false,curveSegments:1});g.translate(0,0,-W/2);return g;}
function window3d(g,x,y,z,ry,w,h){const fr=new THREE.Mesh(new THREE.BoxGeometry(w+0.3,h+0.3,0.18),frameM);fr.position.set(x,y,z);fr.rotation.y=ry;g.add(fr);const gl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),winM);gl.position.set(0,0,0.06);fr.add(gl);
 const mv=new THREE.Mesh(new THREE.BoxGeometry(0.06,h,0.1),frameM);mv.position.z=0.08;fr.add(mv);const mh=new THREE.Mesh(new THREE.BoxGeometry(w,0.06,0.1),frameM);mh.position.z=0.08;fr.add(mh);const sill=new THREE.Mesh(new THREE.BoxGeometry(w+0.5,0.12,0.35),snowCapM);sill.position.set(0,-h/2-0.2,0.12);fr.add(sill);}
function lantern(g,x,y,z){const l=new THREE.Mesh(new THREE.CylinderGeometry(0.22,0.22,0.5,10),lanternM);l.position.set(x,y,z);g.add(l);const c=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.25,0.12,10),frameM);c.position.set(x,y+0.3,z);g.add(c);}
function hanok(x,z,w,d,ry,kind){const g=new THREE.Group();const H=3.6;const base=new THREE.Mesh(new THREE.BoxGeometry(w+1.6,0.7,d+1.6),stoneM);base.position.y=0.35;base.receiveShadow=base.castShadow=true;g.add(base);
 const wall=new THREE.Mesh(new THREE.BoxGeometry(w,H,d),wallM);wall.position.y=0.7+H/2;wall.castShadow=wall.receiveShadow=true;g.add(wall);
 const nP=Math.max(3,Math.round(w/2.6));for(let i=0;i<=nP;i++)for(const sz of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.22,H,10),woodM);p.position.set(-w/2+w*i/nP,0.7+H/2,sz*(d/2+0.05));p.castShadow=true;g.add(p);}
 for(const sx of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.22,H,10),woodM);p.position.set(sx*(w/2+0.05),0.7+H/2,0);g.add(p);}
 for(const yy of[0.9,0.7+H-0.15]){const b=new THREE.Mesh(new THREE.BoxGeometry(w+0.3,0.22,d+0.3),woodM);b.position.y=yy;g.add(b);}
 const band=new THREE.Mesh(new THREE.BoxGeometry(w+0.5,0.35,d+0.5),danM);band.position.y=0.7+H+0.12;g.add(band);const band2=new THREE.Mesh(new THREE.BoxGeometry(w+0.55,0.1,d+0.55),danR);band2.position.y=0.7+H-0.02;g.add(band2);
 for(let i=0;i<nP;i++){const cx=-w/2+w*(i+0.5)/nP;if(i===nP-1){const door=new THREE.Mesh(new THREE.BoxGeometry(1.5,2.5,0.15),woodM);door.position.set(cx,0.7+1.25,d/2+0.06);g.add(door);const wr=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.13,8,18),new THREE.MeshStandardMaterial({color:0x1a5e30,roughness:0.8}));wr.position.set(cx,0.7+1.9,d/2+0.2);g.add(wr);const bw=new THREE.Mesh(new THREE.SphereGeometry(0.1,8,6),danR);bw.position.set(cx,0.7+1.5,d/2+0.25);g.add(bw);continue;}
  window3d(g,cx,0.7+2.0,d/2+0.08,0,1.4,1.5);window3d(g,cx,0.7+2.0,-d/2-0.08,Math.PI,1.4,1.5);}
 const RH=2.6,Y0=0.7+H+0.25;const roof=new THREE.Mesh(roofGeo(d,w+2.8,RH,0.32),giwaM);roof.rotation.y=Math.PI/2;roof.rotation.y=0;const rg=new THREE.Group();rg.add(roof);roof.rotation.set(0,Math.PI/2,0);rg.position.y=Y0;roof.castShadow=true;roof.receiveShadow=true;
 const snow=new THREE.Mesh(roofGeo(d,w+2.0,RH,0.14,0.8),snowCapM);snow.rotation.set(0,Math.PI/2,0);snow.position.y=0.12;rg.add(snow);
 const ped=new THREE.Shape();ped.moveTo(-d/2,0);ped.lineTo(d/2,0);ped.lineTo(0,RH*0.92);ped.lineTo(-d/2,0);for(const s of[-1,1]){const pm=new THREE.Mesh(new THREE.ShapeGeometry(ped),wallM);pm.rotation.y=Math.PI/2*s;pm.position.x=s*(w/2);rg.add(pm);}
 const ridge=new THREE.Mesh(new THREE.BoxGeometry(w+2.6,0.45,0.55),new THREE.MeshStandardMaterial({color:0x2f3236,roughness:0.6}));ridge.position.y=RH+0.12;rg.add(ridge);for(const s of[-1,1]){const tip=new THREE.Mesh(new THREE.ConeGeometry(0.3,1.0,6),ridge.material);tip.position.set(s*(w/2+1.4),RH+0.55,0);tip.rotation.z=-s*0.5;rg.add(tip);}
 const ch=new THREE.Mesh(new THREE.BoxGeometry(0.7,1.8,0.7),doldamM);ch.position.set(-w/4,RH*0.6+0.4,0.8);rg.add(ch);g.add(rg);
 lantern(g,-w/2+0.6,0.7+2.9,d/2+0.6);lantern(g,w/2-0.6,0.7+2.9,d/2+0.6);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);const sw=(Math.abs(Math.sin(ry))>0.5)?d:w,sd=(Math.abs(Math.sin(ry))>0.5)?w:d;
 addCollider({x0:x-sw/2-0.4,x1:x+sw/2+0.4,z0:z-sd/2-0.4,z1:z+sd/2+0.4,top:Y0+RH*0.85});BLD.push({x,z,w:sw,d:sd,c:'#a88'});return g;}
function flatB(x,z,w,d,h,sign,col,signCol,style){const g=new THREE.Group();const fl=Math.max(2,Math.round(h/3.6));const fh=h/fl;
 const base=new THREE.Mesh(new THREE.BoxGeometry(w+0.4,1.0,d+0.4),stoneM);base.position.y=0.5;g.add(base);
 const facM=style==='brick'?pbr('doldam',2,{color:col||0xb08060}):pbr('plaster',2,{color:col||0xf2ebe0});const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),facM);b.position.y=h/2;g.add(b);
 for(let f=1;f<fl;f++){const c=new THREE.Mesh(new THREE.BoxGeometry(w+0.25,0.22,d+0.25),stoneM);c.position.y=f*fh;g.add(c);}
 for(const sx of[-1,1])for(const sz of[-1,1]){const p=new THREE.Mesh(new THREE.BoxGeometry(0.6,h,0.6),style==='brick'?stoneM:woodM);p.position.set(sx*(w/2),h/2,sz*(d/2));g.add(p);}
 const nw=Math.max(2,Math.floor(w/3.4));for(let f=1;f<fl;f++)for(let i=0;i<nw;i++){const cx=-w/2+w*(i+0.5)/nw;window3d(g,cx,f*fh+fh*0.5,d/2+0.1,0,1.6,1.7);window3d(g,cx,f*fh+fh*0.5,-d/2-0.1,Math.PI,1.6,1.7);}
 for(let f=0;f<fl;f++)for(const s of[-1,1]){const nd=Math.max(1,Math.floor(d/4));for(let i=0;i<nd;i++){if(f===0)continue;window3d(g,s*(w/2+0.1),f*fh+fh*0.5,-d/2+d*(i+0.5)/nd,s*Math.PI/2,1.5,1.7);}}
 const sf=new THREE.Mesh(new THREE.PlaneGeometry(w*0.7,fh*0.6),winM);sf.position.set(0,1.0+fh*0.32,d/2+0.05);g.add(sf);const sff=new THREE.Mesh(new THREE.BoxGeometry(w*0.7+0.3,0.2,0.2),frameM);sff.position.set(0,1.0+fh*0.65,d/2+0.12);g.add(sff);
 const aw=new THREE.Mesh(new THREE.CylinderGeometry(1,1,w*0.75,16,1,true,0,Math.PI/2).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({map:stripeTex([signCol||'#b5101c','#f4efe6']),side:THREE.DoubleSide,roughness:0.8}));aw.scale.set(1,1.1,1.3);aw.position.set(0,fh-0.1,d/2+0.05);aw.rotation.y=0;g.add(aw);
 if(sign){const s=new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w-1,12),2.6),new THREE.MeshBasicMaterial({map:neonSign(sign,signCol||'#ff3b9d'),toneMapped:false}));s.position.set(0,fh+1.6,d/2+0.35);g.add(s);const sb=new THREE.Mesh(new THREE.BoxGeometry(Math.min(w-1,12)+0.4,3,0.3),frameM);sb.position.set(0,fh+1.6,d/2+0.15);g.add(sb);}
 const cap=new THREE.Mesh(new THREE.BoxGeometry(w+0.8,0.5,d+0.8),stoneM);cap.position.y=h+0.25;g.add(cap);const sn=new THREE.Mesh(new THREE.BoxGeometry(w+0.5,0.15,d+0.5),snowCapM);sn.position.y=h+0.55;g.add(sn);
 const RH=2.2;const roofG=new THREE.Group();const r1=new THREE.Mesh(roofGeo(d*0.55,w*0.6,RH,0.3),giwaM);r1.rotation.y=Math.PI/2;roofG.add(r1);const r2=new THREE.Mesh(roofGeo(d*0.55,w*0.52,RH,0.12,0.8),snowCapM);r2.rotation.y=Math.PI/2;r2.position.y=0.1;roofG.add(r2);roofG.position.set(-w*0.12,h+0.5,-d*0.12);g.add(roofG);
 const rail=new THREE.MeshStandardMaterial({color:0x2a2d33,metalness:0.8,roughness:0.4});for(const s of[-1,1]){const rl=new THREE.Mesh(new THREE.BoxGeometry(w,0.08,0.08),rail);rl.position.set(0,h+1.5,s*(d/2+0.2));g.add(rl);const rl2=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.08,d),rail);rl2.position.set(s*(w/2+0.2),h+1.5,0);g.add(rl2);}
 for(let i=0;i<8;i++){const t=i/8;const pst=new THREE.Mesh(new THREE.BoxGeometry(0.08,1,0.08),rail);pst.position.set(-w/2+w*t,h+1.0,d/2+0.2);g.add(pst);}
 const hv=new THREE.Mesh(new THREE.BoxGeometry(2.2,1.2,1.6),new THREE.MeshStandardMaterial({color:0x9aa0a8,metalness:0.6,roughness:0.4}));hv.position.set(w*0.3,h+1.1,d*0.25);g.add(hv);const fan=new THREE.Mesh(new THREE.CylinderGeometry(0.5,0.5,0.1,16),rail);fan.position.set(w*0.3,h+1.75,d*0.25);g.add(fan);
 lantern(g,-w*0.42,fh*0.7,d/2+0.5);lantern(g,w*0.42,fh*0.7,d/2+0.5);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});g.position.set(x,0,z);scene.add(g);addCollider({x0:x-w/2-0.4,x1:x+w/2+0.4,z0:z-d/2-0.4,z1:z+d/2+0.4,top:h+0.6});BLD.push({x,z,w,d,c:'#99a'});return g;}
// residential districts
for(let xi=0;xi<5;xi++)for(let zi=0;zi<5;zi++){const x=-60-xi*34,z=40+zi*34;if(z>140&&z<160)continue;hanok(x,z,12,8,zi%2?Math.PI:0);}
for(let xi=0;xi<4;xi++)for(let zi=0;zi<3;zi++){const x=66+xi*36,z=90+zi*34;if(Math.abs(x-120)<10)continue;hanok(x,z,12,8,0);}
for(let xi=0;xi<3;xi++)for(let zi=0;zi<4;zi++){hanok(250+xi*36,40+zi*34,12,8,0);hanok(-260-xi*36,-40-zi*34,12,8,0);}
for(let i=0;i<6;i++){hanok(-300+i*40,190+ (i%2)*6,12,8,0);}
// doldam walls
{const segs=[[-200,30,-50,30],[50,62,210,62]];for(const s of segs){const L=Math.abs(s[2]-s[0]);const w=new THREE.Mesh(new THREE.BoxGeometry(L,1.6,0.8),doldamM);w.position.set((s[0]+s[2])/2,0.8,s[1]);w.castShadow=true;scene.add(w);}}
// commercial strip
const POI={};
flatB(80,34,22,14,9,'SANTA ARMORY 상점',0x9a6a4e,'#ff3b9d','brick');POI.shop={x:80,z:45,r:8,name:'상점',icon:'🛒'};// 상점 간판(+z 북쪽 면) 앞 입구
flatB(80,-36,22,14,8,'POLICE 경찰서',0xd8dde6,'#3b8bff');POI.police={x:80,z:-26,r:8,name:'경찰서',icon:'🚓'};
flatB(200,-36,18,12,14,'KINGDOM HOTEL 호텔',0xb89878,'#ffd23f','brick');flatB(200,34,18,12,11,'BAKERY 빵집',0xf3e3c8,'#7dff8a');flatB(-80,-36,20,12,10,'CAFE 카페',0xa88a6c,'#ff9d00','brick');
// rooftop stairs (ramps)
addRampDef(93.3,41,Math.PI,13,4,9.5);addRampDef(93.3,-43,0,13,4,8.5);addRampDef(-67.7,-43,0,13,4,10.5);
function rampMesh(R,matr){const L=Math.hypot(R.len,R.h);const g=new THREE.Mesh(new THREE.BoxGeometry(R.w,0.4,L),matr);const a=Math.atan2(R.h,R.len);g.position.set(R.x+Math.sin(R.ang)*R.len/2,R.y0+R.h/2,R.z+Math.cos(R.ang)*R.len/2);g.rotation.order='YXZ';g.rotation.y=R.ang;g.rotation.x=-a;g.castShadow=g.receiveShadow=true;scene.add(g);
 if(R.h>3){for(let i=1;i<6;i++){const st=new THREE.Mesh(new THREE.BoxGeometry(R.w,0.08,0.3),mat(0xffd23f));st.position.copy(g.position);st.rotation.copy(g.rotation);st.translateZ(-L/2+i*L/6);st.translateY(0.22);scene.add(st);}}return g;}
// jail cell inside police station area (behind station)
const JAIL={x:80,z:-58,w:8,d:6,barsHP:100};{const g=new THREE.Group();const floor=new THREE.Mesh(new THREE.BoxGeometry(JAIL.w+1,0.3,JAIL.d+1),pbr('granite',2));floor.position.y=0.15;g.add(floor);
 const back=new THREE.Mesh(new THREE.BoxGeometry(JAIL.w+1,4,0.6),pbr('doldam',2));back.position.set(0,2,-JAIL.d/2);g.add(back);for(const s of[-1,1]){const sd=new THREE.Mesh(new THREE.BoxGeometry(0.6,4,JAIL.d),pbr('doldam',2));sd.position.set(s*(JAIL.w/2+0.2),2,0);g.add(sd);}
 const top=new THREE.Mesh(new THREE.BoxGeometry(JAIL.w+1.4,0.5,JAIL.d+1),pbr('granite',2));top.position.y=4.2;g.add(top);
 const bars=new THREE.Group();const bm=new THREE.MeshStandardMaterial({color:0x888c99,metalness:0.9,roughness:0.3});for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,3.8,6),bm);b.position.set(-JAIL.w/2+0.3+i*(JAIL.w-0.6)/13,2,JAIL.d/2);bars.add(b);}
 for(const y of[0.4,3.7]){const hb=new THREE.Mesh(new THREE.BoxGeometry(JAIL.w,0.12,0.12),bm);hb.position.set(0,y,JAIL.d/2);bars.add(hb);}g.add(bars);JAIL.bars=bars;
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(6,1.4),new THREE.MeshBasicMaterial({map:neonSign('유치장 JAIL','#3b8bff'),toneMapped:false}));sign.position.set(0,4.9,JAIL.d/2);g.add(sign);
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});g.position.set(JAIL.x,0,JAIL.z);scene.add(g);
 JAIL.col={x0:JAIL.x-JAIL.w/2-0.6,x1:JAIL.x+JAIL.w/2+0.6,z0:JAIL.z+JAIL.d/2-0.2,z1:JAIL.z+JAIL.d/2+0.2,top:4.4};addCollider(JAIL.col);
 addCollider({x0:JAIL.x-JAIL.w/2-0.6,x1:JAIL.x+JAIL.w/2+0.6,z0:JAIL.z-JAIL.d/2-0.4,z1:JAIL.z-JAIL.d/2+0.3,top:4.4});
 for(const s of[-1,1])addCollider({x0:JAIL.x+s*(JAIL.w/2+0.2)-0.4,x1:JAIL.x+s*(JAIL.w/2+0.2)+0.4,z0:JAIL.z-JAIL.d/2,z1:JAIL.z+JAIL.d/2,top:4.4});}
// EV supercharger
{const x=140,z=-34;const g=new THREE.Group();const can=new THREE.Mesh(new THREE.BoxGeometry(22,0.6,12),mat(0xf2f2f2,{metalness:0.4}));can.position.y=5.5;g.add(can);
 const strip=new THREE.Mesh(new THREE.BoxGeometry(22.2,0.25,12.2),glow(0xff2233,2.5));strip.position.y=5.15;g.add(strip);
 for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(0.3,0.3,5.5,10),mat(0xdddddd));c.position.set(s*10,2.75,0);g.add(c);}
 for(let i=0;i<4;i++){const st=new THREE.Mesh(new THREE.CapsuleGeometry(0.35,1.6,4,10),mat(0xffffff,{roughness:0.3}));st.position.set(-7.5+i*5,1.2,-4.5);g.add(st);const r=new THREE.Mesh(new THREE.BoxGeometry(0.72,0.5,0.72),glow(0xff2233,3));r.position.set(-7.5+i*5,2.2,-4.5);g.add(r);}
 const pad=new THREE.Mesh(new THREE.PlaneGeometry(22,12).rotateX(-Math.PI/2),pbr('pave',4));pad.position.y=0.06;g.add(pad);
 const s=new THREE.Mesh(new THREE.PlaneGeometry(10,2.5),new THREE.MeshBasicMaterial({map:neonSign('⚡ SUPERCHARGER','#ff3344'),toneMapped:false}));s.position.set(0,7,6.1);g.add(s);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.position.set(x,0,z);scene.add(g);POI.ev={x,z,r:11,name:'충전소',icon:'⚡'};}
// gas station
{const x=140,z=34;const g=new THREE.Group();const can=new THREE.Mesh(new THREE.BoxGeometry(20,0.8,12),mat(0x1b5ed8));can.position.y=5.6;g.add(can);
 const lite=new THREE.Mesh(new THREE.PlaneGeometry(19,11).rotateX(Math.PI/2),glow(0xffffff,1.6));lite.position.y=5.18;g.add(lite);
 for(const s of[-1,1])for(const t of[-1,1]){const c=new THREE.Mesh(new THREE.BoxGeometry(0.5,5.6,0.5),mat(0xdddddd));c.position.set(s*9,2.8,t*5);g.add(c);}
 for(let i=0;i<3;i++){const p=new THREE.Mesh(new THREE.BoxGeometry(1,2,0.8),mat(0xd83a3a));p.position.set(-6+i*6,1,0);g.add(p);const sc=new THREE.Mesh(new THREE.PlaneGeometry(0.6,0.4),glow(0x66ff88,2));sc.position.set(-6+i*6,1.5,0.41);g.add(sc);}
 const pad=new THREE.Mesh(new THREE.PlaneGeometry(20,12).rotateX(-Math.PI/2),pbr('pave',4));pad.position.y=0.06;g.add(pad);
 const s=new THREE.Mesh(new THREE.PlaneGeometry(9,2.2),new THREE.MeshBasicMaterial({map:neonSign('⛽ GAS 주유소','#ffd23f'),toneMapped:false}));s.position.set(0,7,-6.1);s.rotation.y=Math.PI;g.add(s);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.position.set(x,0,z);scene.add(g);POI.gas={x,z,r:12,name:'주유소',icon:'⛽'};}
// park: frozen pond + bridge + pavilion
{const P={x:-130,z:-100};const pond=new THREE.Mesh(new THREE.CircleGeometry(30,48).rotateX(-Math.PI/2),Object.assign(new THREE.MeshPhysicalMaterial({map:tx('ice',4).map,normalMap:tx('ice',4).normalMap,roughness:0.06,metalness:0.1,clearcoat:1,clearcoatRoughness:0.03,color:0xcfe6ff,envMapIntensity:1.6}),{userData:{envFixed:true}}));pond.position.set(P.x,0.07,P.z);pond.receiveShadow=true;scene.add(pond);
 const bm=pbr('granite',2);const N=22;for(let i=0;i<N;i++){const u=(i+0.5)/N*BRIDGE.len;const y=Math.sin(Math.PI*u/BRIDGE.len)*BRIDGE.h;const seg=new THREE.Mesh(new THREE.BoxGeometry(BRIDGE.len/N+0.05,0.5,BRIDGE.w),bm);seg.position.set(BRIDGE.x-BRIDGE.len/2+u,y,BRIDGE.z);
  const a=Math.atan(Math.cos(Math.PI*u/BRIDGE.len)*Math.PI*BRIDGE.h/BRIDGE.len);seg.rotation.z=a;seg.castShadow=seg.receiveShadow=true;scene.add(seg);for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(BRIDGE.len/N,0.9,0.25),pbr('wood',1));r.position.set(seg.position.x,y+0.7,BRIDGE.z+s*(BRIDGE.w/2-0.1));r.rotation.z=a;scene.add(r);}}
 const pv=new THREE.Group();for(let i=0;i<6;i++){const a=i/6*TAU;const c=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.25,4,8),pbr('wood',1));c.position.set(Math.cos(a)*4,2,Math.sin(a)*4);pv.add(c);}
 const rf=new THREE.Mesh(new THREE.ConeGeometry(6,2.5,6),giwaM);rf.position.y=5.2;pv.add(rf);const fl=new THREE.Mesh(new THREE.CylinderGeometry(4.6,4.6,0.5,6),pbr('wood',1));fl.position.y=0.25;pv.add(fl);pv.position.set(P.x+16,0,P.z+40);pv.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(pv);
 POI.park={x:P.x,z:P.z,r:30,name:'얼음 연못 공원',icon:'⛸️'};}
// summit: deck, helipad, lodge, flags
{const y=MT.PK;const dk=new THREE.Mesh(new THREE.BoxGeometry(DECK.x1-DECK.x0,0.6,DECK.z1-DECK.z0),pbr('wood',3));dk.position.set((DECK.x0+DECK.x1)/2,y,(DECK.z0+DECK.z1)/2);dk.castShadow=dk.receiveShadow=true;scene.add(dk);
 for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(DECK.x1-DECK.x0,1,0.15),pbr('wood',1));r.position.set(dk.position.x,y+0.8,dk.position.z+s*4.9);scene.add(r);}
 const ws=new THREE.Mesh(new THREE.ConeGeometry(0.5,2,8,1,true).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:0xff6a00,side:THREE.DoubleSide}));ws.position.set(DECK.x1-2,y+4,DECK.z0+1);scene.add(ws);
 const hp=new THREE.Mesh(new THREE.CircleGeometry(6,32).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:canvasTex(256,256,(x,W,H)=>{x.fillStyle='#333';x.fillRect(0,0,W,H);x.strokeStyle='#ffd23f';x.lineWidth=14;x.beginPath();x.arc(128,128,110,0,TAU);x.stroke();x.fillStyle='#fff';x.font='bold 160px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('H',128,136);})}));
 hp.position.set(MT.x,y+0.08,MT.z-8);scene.add(hp);POI.summit={x:MT.x,z:MT.z,r:14,name:'설산 정상 활공장',icon:'🪂'};
 const lodge=new THREE.Group();const lw=new THREE.Mesh(new THREE.BoxGeometry(6,3,4),pbr('wood',1));lw.position.y=1.5;lodge.add(lw);const lr=new THREE.Mesh(new THREE.CylinderGeometry(0.3,1,2,4).rotateY(Math.PI/4),giwaM);lr.scale.set(5.5,1,4);lr.position.y=4;lodge.add(lr);
 const ls=new THREE.Mesh(new THREE.PlaneGeometry(5,1.2),new THREE.MeshBasicMaterial({map:neonSign('SKI 스키장','#5fd0ff'),toneMapped:false}));ls.position.set(0,2.4,2.02);lodge.add(ls);lodge.position.set(MT.x+4,y,MT.z+9);scene.add(lodge);
 addCollider({x0:MT.x+1,x1:MT.x+7,z0:MT.z+7,z1:MT.z+11,top:y+4.5,bottom:y-1});POI.ski={x:MT.x+90,z:MT.z,r:14,name:'스키장',icon:'⛷️'};}
// ski slope: groomed strip, flags, fences, snow cannons, kickers
const SKIFX={cannons:[]};{const N=160;const pos=[],uv=[],idx=[];for(let i=0;i<=N;i++){const x=SKI.x0+(SKI.x1-SKI.x0)*i/N;for(let j=0;j<=4;j++){const z=SKI.z0+(SKI.z1-SKI.z0)*j/4;pos.push(x,terrain(x,z)+0.1,z);uv.push(j/4*3,i/N*40);}}
 for(let i=0;i<N;i++)for(let j=0;j<4;j++){const a=i*5+j;idx.push(a,a+1,a+5,a+1,a+6,a+5);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const cm=new THREE.MeshStandardMaterial({map:canvasTex(64,256,(x,W,H)=>{x.fillStyle='#f4f8ff';x.fillRect(0,0,W,H);x.strokeStyle='rgba(150,170,210,.35)';for(let i=0;i<W;i+=4){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();}}),roughness:0.6,side:THREE.DoubleSide});cm.map.wrapS=cm.map.wrapT=THREE.RepeatWrapping;
 const m=new THREE.Mesh(g,cm);m.receiveShadow=true;scene.add(m);
 for(let i=0;i<12;i++){const x=SKI.x0+18+i*12.5;const z=MT.z+(i%2?6:-6);const col=i%2?0x2d6bff:0xff2b3b;const pole=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,2.2,6),mat(col));const h=terrain(x,z);pole.position.set(x,h+1.1,z);scene.add(pole);
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.7),new THREE.MeshStandardMaterial({color:col,side:THREE.DoubleSide,emissive:col,emissiveIntensity:0.3}));fl.position.set(x+0.45,h+1.8,z);scene.add(fl);const p2=pole.clone();p2.position.x+=0.9;scene.add(p2);}
 const fm=new THREE.InstancedMesh(new THREE.BoxGeometry(0.15,1,0.15),pbr('wood',1),200);const rm=new THREE.InstancedMesh(new THREE.BoxGeometry(4,0.12,0.08),mat(0xff5522),200);const d=new THREE.Object3D();let k=0;
 for(let x=SKI.x0;x<SKI.x1&&k<200;x+=4)for(const z of[SKI.z0-1,SKI.z1+1]){if(k>=200)break;const h=terrain(x,z);d.position.set(x,h+0.5,z);d.rotation.set(0,0,0);d.updateMatrix();fm.setMatrixAt(k,d.matrix);const h2=terrain(x+2,z);d.position.set(x+2,(h+h2)/2+0.8,z);d.rotation.z=Math.atan2(terrain(x+4,z)-h,4);d.updateMatrix();rm.setMatrixAt(k,d.matrix);k++;}
 fm.count=rm.count=k;scene.add(fm,rm);
 for(const cx of[SKI.x0+30,SKI.x0+80,SKI.x0+130]){const z=SKI.z1+2;const h=terrain(cx,z);const c=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(0.2,0.2,3,8),mat(0x555555));b.position.y=1.5;c.add(b);const gun=new THREE.Mesh(new THREE.CylinderGeometry(0.6,0.8,1.4,12).rotateZ(Math.PI/2.5),mat(0xffd23f));gun.position.set(0.3,3.2,-0.4);c.add(gun);c.position.set(cx,h,z);scene.add(c);SKIFX.cannons.push(new THREE.Vector3(cx,h+3.4,z-1));}
 for(const rx of[SKI.x0+55,SKI.x0+112]){const hh=terrain(rx,MT.z);const R=addRampDef(rx,MT.z,Math.PI/2,5,10,1.8,{y0:hh-0.25,ski:true});const km=new THREE.Mesh(new THREE.BoxGeometry(10,0.5,Math.hypot(5,1.8)),mat(0xffffff,{roughness:0.5}));
  km.rotation.order='YXZ';km.rotation.y=Math.PI/2;km.rotation.x=-Math.atan2(1.8+ (terrain(rx,MT.z)-terrain(rx+5,MT.z)),5);km.position.set(rx+2.5,hh+0.7,MT.z);scene.add(km);R.y0=hh-0.25;R.h=1.8;R.dyn=true;}}
// stunt ramps on roads
const STUNT=[addRampDef(-150,-4,Math.PI/2,12,8,3.2),addRampDef(4,180,0,12,8,3.2),addRampDef(216,-150,0,12,8,3.6),addRampDef(-300,-4,-Math.PI/2,12,8,4),addRampDef(0,-150,Math.PI,12,8,3.2)];
{const rm=pbr('wood',2,{color:0xffd080});for(const R of RAMPS)if(!R.ski)rampMesh(R,R.h>5?pbr('granite',2):rm);for(const R of STUNT){R.stunt=true;const ar=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({map:neonSign('▲ JUMP','#ffd23f'),transparent:true}));ar.position.set(R.x,4.8,R.z);ar.rotation.y=R.ang+Math.PI;scene.add(ar);}}
// rocket pad
POI.rocket={x:320,z:300,r:12,name:'로켓 발사장',icon:'🚀'};{const pad=new THREE.Mesh(new THREE.CylinderGeometry(14,15,1.2,32),pbr('granite',4));pad.position.set(320,0.6,300);pad.receiveShadow=true;scene.add(pad);
 const tw=new THREE.Mesh(new THREE.BoxGeometry(3,60,3),new THREE.MeshStandardMaterial({color:0x777777,metalness:0.7,wireframe:false}));tw.position.set(328,30,300);tw.castShadow=true;scene.add(tw);addCollider({x0:326.5,x1:329.5,z0:298.5,z1:301.5,top:60});}
// helipad plaza
POI.heli={x:40,z:60,r:8,name:'헬리패드',icon:'🚁'};{const hp=new THREE.Mesh(new THREE.CircleGeometry(8,32).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x444455}));hp.position.set(40,0.07,60);scene.add(hp);const r=new THREE.Mesh(new THREE.RingGeometry(6.5,7.2,40).rotateX(-Math.PI/2),glow(0xffd23f,1.5));r.position.set(40,0.09,60);scene.add(r);}
// forest (instanced pines)
const TREES=[];{for(let i=0;i<1400;i++){const x=rand(-WORLD+5,WORLD-5),z=rand(-WORLD+5,WORLD-5);const r0=Math.hypot(x-MT.x,z-MT.z);
  const onRoad=ROADS.some(r=>{const dx=r.x1-r.x0,dz=r.z1-r.z0,L2=dx*dx+dz*dz;const t=clamp(((x-r.x0)*dx+(z-r.z0)*dz)/L2,0,1);return Math.hypot(x-r.x0-dx*t,z-r.z0-dz*t)<r.w/2+5;});
  if(onRoad)continue;if(Math.abs(x)<230&&Math.abs(z)<215&&!(r0<MT.R))continue;if(r0<MT.R){if(r0<28||(z>SKI.z0-8&&z<SKI.z1+8&&x>0))continue;const h=terrain(x,z);if(Math.abs(h-hBase(r0))>2)continue;}
  if(Math.hypot(x-320,z-300)<30)continue;if(BUILD.some(b=>x>b.x0-3&&x<b.x1+3&&z>b.z0-3&&z<b.z1+3))continue;TREES.push([x,z,rand(0.8,1.6)]);}
 for(let i=0;i<60;i++){const a=rand(0,TAU),r=rand(40,60);const x=-130+Math.cos(a)*r,z=-100+Math.sin(a)*r;if(Math.abs(z+100)<6)continue;TREES.push([x,z,rand(0.7,1.2)]);}
 for(let i=0;i<40;i++){const a=i/40*TAU;TREES.push([Math.cos(a)*48,Math.sin(a)*48,rand(0.6,0.9)]);}
 const N=TREES.length;const tr=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22,0.42,3.4,8).translate(0,1.7,0),pbr('bark',1,{color:0x8a6a50}),N);
 const fm=new THREE.MeshStandardMaterial({map:tx('pine',1).map,normalMap:tx('pine',1).normalMap,color:0x2f6a3e,roughness:0.85,side:THREE.DoubleSide});const sm=new THREE.MeshStandardMaterial({color:0xf2f6ff,roughness:0.8});
 const droop=g=>{const p=g.attributes.position;for(let k=0;k<p.count;k++){const yy=p.getY(k);const a=Math.atan2(p.getZ(k),p.getX(k));if(yy<0)p.setY(k,yy-0.25*Math.abs(Math.sin(a*5)));}g.computeVertexNormals();return g;};
 const T=[[3.4,3.0,2.6],[2.8,2.8,4.1],[2.2,2.5,5.5],[1.6,2.2,6.8],[1.0,1.8,8.0]];const tiers=T.map(([r,h,y])=>new THREE.InstancedMesh(droop(new THREE.ConeGeometry(r,h,12,2,true)).translate(0,y,0),fm,N));
 const snows=T.map(([r,h,y])=>new THREE.InstancedMesh(new THREE.ConeGeometry(r*0.62,h*0.42,12,1,true).translate(0,y+h*0.3,0),sm,N));
 const d=new THREE.Object3D();TREES.forEach((t,i)=>{d.position.set(t[0],terrain(t[0],t[1])-0.2,t[1]);d.rotation.y=rand(0,TAU);d.scale.setScalar(t[2]);d.updateMatrix();tr.setMatrixAt(i,d.matrix);tiers.forEach(m=>m.setMatrixAt(i,d.matrix));snows.forEach(m=>m.setMatrixAt(i,d.matrix));addTreeCol(t[0],t[1],0.6*t[2]);});
 for(const m of[tr,...tiers,...snows]){m.castShadow=true;m.receiveShadow=true;scene.add(m);}}
// thermals (paraglider lift)
const THERMALS=[{x:-60,z:-200,r:22},{x:60,z:-140,r:20},{x:-40,z:-60,r:18},{x:150,z:-250,r:24}];

// waypoint beam
const WAYPT=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,600,16,1,true),new THREE.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:0.35,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));WAYPT.visible=false;scene.add(WAYPT);
