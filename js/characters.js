// ---------- 3D sculpted characters (v3: sheet-faithful) ----------
const SKIN={'전하':0xd8946e,'세자':0xc07a56,'편집장':0xc08466,'테랩핑':0xe0ad88,'테프롬프':0xd89066,'테아키':0xd8926a,'큐레이터':0xc8875f,'교관':0xd49474,'감찰관':0xb37a5e,'테빌더':0xd68e64,'혜빈':0xecc2ac,def:0xd08c66};
const CHARDEF={
 '전하':{coat:0x78060b,velvet:true,trim:'fur',pants:0x78060b,pantsVelvet:true,hem:-0.1,placket:'fur',belt:0x141010,buckle:true,boot:'leather',hat:'santa',hair:'long',beard:true,sack:true,scale:1.1,belly:1.3,cuffFur:true,bootFur:true},
 '혜빈':{coat:0xe2a5a6,puffer:true,hem:-0.62,flare:1.12,hood:0xf1ead8,scarf:0xf2ece0,pants:0x4a3228,boot:'lace',bootCol:0x6e4a33,sock:0xf0ebe2,mitten:0xf1ece2,hat:'none',hair:'braid',hairCol:0x15110f,scale:0.93,belly:0.82,slim:true,zip:true},
 '세자':{coat:0x1d2848,hem:-0.6,flare:1.18,emblem:true,collarFur:true,scarf:0xd9a21e,pants:0x161d33,boot:'leather',hat:'gat',hair:'long',scale:1.05,belly:1.25},
 '편집장':{coat:0x2f2d2e,hem:-0.48,flare:1.1,lapel:true,buttons:0x111111,scarf:0x7a1622,pants:0x232123,boot:'leather',glove:0x151515,hat:'beanie',hatTex:'stripe',hair:'long',scale:1.05,belly:1.2},
 '테랩핑':{coat:0x1f7a5c,puffer:true,hem:-0.06,scarf:0xf0ede8,pants:0x1c1c1e,boot:'sneaker',hat:'beanie',hatCol:0xe9e5e0,hair:'fringe',hairCol:0x5a3a22,scale:1.0,belly:0.78,slim:true,zip:true},
 '테프롬프':{coat:0xd8611f,puffer:true,quilt:true,hem:-0.5,flare:1.12,scarf:0x2050b4,sash:0x2050b4,pants:0xc8561a,boot:'leather',bootCol:0x6e4a2e,hat:'muffs',hair:'long',scale:1.03,belly:1.25},
 '테아키':{coat:0x4a3158,hem:-0.36,toggles:true,scarf:0xc99a2a,inner:0x5a5a5e,pants:0x5c5853,boot:'leather',hat:'beanie',hatCol:0x3d2a4c,hair:'long',scale:1.02,belly:1.2},
 '큐레이터':{coat:0xa56c40,hem:-0.45,lapel:true,buttons:0x3a2416,scarf:0x6e1a26,inner:0x1e2440,pants:0x4a3426,boot:'leather',bootCol:0x4a2e1e,hat:'bucket',hatCol:0xe8dcc8,hair:'long',scale:1.0,belly:1.2},
 '교관':{coat:0x4f4d38,hem:-0.28,hood:0x9a8468,pockets:true,scarf:0x1a1a1a,pants:0x1c1c1e,boot:'leather',hat:'cap',hatCol:0xa81c1e,hair:'long',scale:1.05,belly:1.2,zip:true},
 '감찰관':{coat:0x1f2740,hem:-0.5,flare:1.1,double:0xd8b24a,belt:0x141418,buckle:true,scarf:0x8c8c8c,pants:0x1b2133,boot:'leather',glove:0x111111,hat:'police',hair:'long',scale:1.03,belly:1.18},
 '테빌더':{coat:0xd8951f,hem:-0.22,reflect:true,hood:0xd08a1a,hoodBack:true,scarf:0xa0262a,pants:0x283048,boot:'work',bootCol:0xb07a35,belt:0x5a3a20,hat:'beanie',hatCol:0xa0262a,pom:true,hair:'long',scale:1.04,belly:1.25},
};
// --- shared textures
const _cyl=(rt,rb,h,s)=>new THREE.CylinderGeometry(rt,rb,h,s||14);
function limb(len,r,m){const g=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,6,12),m);g.position.y=-len/2;g.castShadow=true;return g;}
const KNIT=canvasTex(128,128,(x,W,H)=>{x.fillStyle='#d8d8d8';x.fillRect(0,0,W,H);for(let i=0;i<16;i++)for(let j=0;j<16;j++){const g=x.createLinearGradient(i*8,0,i*8+8,0);g.addColorStop(0,'#9a9a9a');g.addColorStop(0.5,'#ffffff');g.addColorStop(1,'#9a9a9a');x.fillStyle=g;x.beginPath();x.ellipse(i*8+4,j*8+4,3.6,4.6,0,0,TAU);x.fill();}});KNIT.wrapS=KNIT.wrapT=THREE.RepeatWrapping;KNIT.repeat.set(6,3);
const STRIPE=canvasTex(64,128,(x,W,H)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#e8e8e8':'#181818';x.fillRect(0,i*16,W,16);}for(let j=0;j<128;j+=4){x.fillStyle='rgba(0,0,0,0.18)';x.fillRect(0,j,W,1);}for(let k=0;k<W;k+=4){x.fillStyle='rgba(255,255,255,0.08)';x.fillRect(k,0,2,H);}});STRIPE.wrapS=STRIPE.wrapT=THREE.RepeatWrapping;
const HAIRT=canvasTex(128,256,(x,W,H)=>{x.fillStyle='#222';x.fillRect(0,0,W,H);for(let i=0;i<500;i++){const px=Math.random()*W;x.strokeStyle='rgba('+(Math.random()<0.5?'255,255,255,0.10':'0,0,0,0.45')+')';x.lineWidth=0.6+Math.random()*1.4;x.beginPath();x.moveTo(px,0);x.bezierCurveTo(px+rand(-8,8),H*0.3,px+rand(-8,8),H*0.6,px+rand(-6,6),H);x.stroke();}});HAIRT.wrapS=HAIRT.wrapT=THREE.RepeatWrapping;
const QUILT=canvasTex(64,128,(x,W,H)=>{const g=x.createLinearGradient(0,0,0,32);g.addColorStop(0,'#c8c8c8');g.addColorStop(0.25,'#ffffff');g.addColorStop(0.8,'#f4f4f4');g.addColorStop(1,'#c0c0c0');for(let i=0;i<4;i++){x.save();x.translate(0,i*32);x.fillStyle=g;x.fillRect(0,0,W,32);x.restore();}});QUILT.wrapS=QUILT.wrapT=THREE.RepeatWrapping;
const FURS=canvasTex(128,128,(x,W,H)=>{x.fillStyle='#e9e6e1';x.fillRect(0,0,W,H);for(let i=0;i<2200;i++){const v=Math.random();x.fillStyle=v<0.5?'rgba(255,255,255,0.35)':'rgba(170,165,160,0.22)';x.beginPath();x.arc(Math.random()*W,Math.random()*H,0.8+Math.random()*2.2,0,TAU);x.fill();}});FURS.wrapS=FURS.wrapT=THREE.RepeatWrapping;FURS.repeat.set(3,2);
const FABRIC_N=(()=>{const t=noiseTex(128,(x,y)=>128+Math.random()*30-15+((x+y)%3===0?10:0));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,5);return t;})();
// rim light + warm fill on character materials
const RIMC=new THREE.Color(0x9fc4ff);
function rimify(m,s){return m;s=(s||0.45)*0.6;m.onBeforeCompile=sh=>{sh.uniforms.rimCol={value:RIMC};sh.uniforms.rimS={value:s||0.45};sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 rimCol;uniform float rimS;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float fr=1.0-abs(dot(normalize(vViewPosition),normal));totalEmissiveRadiance+=rimCol*pow(fr,4.0)*rimS;}');};m.customProgramCacheKey=()=>'rim'+(s||0.45);return m;}
function cm(c,o){const col=new THREE.Color(c);const hl={};col.getHSL(hl);col.setHSL(hl.h,Math.min(1,hl.s*1.15),hl.l*(hl.l>0.75?0.92:0.62));return rimify(new THREE.MeshPhysicalMaterial(Object.assign({color:col,roughness:0.85,map:CLOTH,sheen:0.6,sheenRoughness:0.6,sheenColor:col.clone().multiplyScalar(0.6)},o||{})));}
const _MC={};function cmC(k,f){return _MC[k]||(_MC[k]=f());}
const furM=()=>cmC('fur',()=>rimify(new THREE.MeshStandardMaterial({color:0xffffff,map:FURS,roughness:1}),0.5));
const leatherM=c=>cmC('lea'+c,()=>rimify(new THREE.MeshPhysicalMaterial({color:c,roughness:0.32,clearcoat:0.6,clearcoatRoughness:0.35}),0.5));
const goldM=()=>cmC('gold',()=>new THREE.MeshStandardMaterial({color:0xffc94a,metalness:1,roughness:0.22}));
// --- geometry helpers
const V2=(a,b)=>new THREE.Vector2(a,b);
function LA(pts,seg){return new THREE.LatheGeometry(pts.map(p=>V2(Math.max(0.001,p[0]),p[1])),seg||32);}
function mesh(g,m,par,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=true;if(par)par.add(o);return o;}
function lumpy(g,a,seed){const p=g.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=Math.sin(v.x*37+seed)*Math.sin(v.y*41+seed*2)*Math.sin(v.z*33+seed*3);v.multiplyScalar(1+n*a);p.setXYZ(i,v.x,v.y,v.z);}g.computeVertexNormals();return g;}
function taperTube(pts,r0,r1,seg){const cv=new THREE.CatmullRomCurve3(pts);const g=new THREE.TubeGeometry(cv,seg||16,r0,8,false);const p=g.attributes.position,v=new THREE.Vector3(),c=new THREE.Vector3();for(let i=0;i<=(seg||16);i++){const t=i/(seg||16);cv.getPointAt(t,c);const k=lerp(r0,r1,t)/r0;for(let j=0;j<=8;j++){const idx=i*9+j;v.fromBufferAttribute(p,idx).sub(c).multiplyScalar(k).add(c);p.setXYZ(idx,v.x,v.y,v.z);}}g.computeVertexNormals();return g;}
// sculpted head with face projected from the character sheet
const HR=0.25,FACE_EYE=0.035,FACE_W=0.52;
function headGeo(slim){const g=new THREE.SphereGeometry(HR,56,40);const p=g.attributes.position,v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const ny=v.y/HR,nz=v.z/HR;let x=v.x,y=v.y*1.08,z=v.z;
  if(ny<0){const k=-ny;x*=slim?(1-0.28*k*k):(1+0.10*Math.sin(k*Math.PI)*1.2-0.06*k*k);z*=slim?(1-0.1*k*k):(1+0.05*Math.sin(k*Math.PI));}
  if(nz>0){z*=0.93;z+=0.028*Math.exp(-((x/0.045)**2+((y+0.055)/0.07)**2));z+=0.012*Math.exp(-(((y-0.07)/0.04)**2))*(1-Math.abs(x)/HR);}
  if(nz<0)z*=1.04;p.setXYZ(i,x,y,z);}
 g.computeVertexNormals();setFaceUV(g,0);return g;}
function setFaceUV(g,zcut){const p=g.attributes.position,uv=g.attributes.uv;const H=FACE_W/0.86,top=FACE_EYE+0.4*H;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let u=0.5+x/FACE_W,w=1-(top-y)/H;if(z<zcut)u=x>=0?0.999:0.001;uv.setXY(i,clamp(u,0.001,0.999),clamp(w,0.001,0.999));}uv.needsUpdate=true;}
const FACEC={};
function faceCanvasTex(name,skin,base){const k=name+'|'+base;if(FACEC[k])return FACEC[k];const c=document.createElement('canvas');c.width=512;c.height=596;const x=c.getContext('2d');const col='#'+new THREE.Color(base||skin).getHexString();x.fillStyle=col;x.fillRect(0,0,512,596);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;const im=new Image();im.onload=()=>{x.drawImage(im,0,0,512,596);t.needsUpdate=true;};im.src='faces/'+encodeURIComponent(name)+'.png';return FACEC[k]=t;}
function makeHuman(o){o=o||{};const P={g:new THREE.Group(),o,ph:Math.random()*10,anim:'idle'};const S=o.scale||1;const root=new THREE.Group();root.scale.setScalar(S);P.g.add(root);P.root=root;
 const B=o.belly||1,slim=!!o.slim;
 const coatM=o.velvet?rimify(new THREE.MeshPhysicalMaterial({color:o.coat,map:VELVET,roughness:0.85,sheen:0.5,sheenRoughness:0.5,sheenColor:new THREE.Color(0x701010)}),0.18):cm(o.coat||0x445566,o.puffer?{map:QUILT,bumpMap:QUILT,bumpScale:0.040,roughness:0.55}:{});
 if(o.puffer&&coatM.map){coatM.map=QUILT.clone();coatM.map.repeat.set(1,o.hem<-0.3?7:4);coatM.map.needsUpdate=true;coatM.bumpMap=coatM.map;}
 const pantsM=o.pantsVelvet?coatM:cm(o.pants||0x333344,{roughness:0.9});const skinM=rimify(new THREE.MeshStandardMaterial({color:o.skin||SKIN.def,roughness:0.55}),0.3);
 const trimM=o.trim==='fur'?furM():coatM;const hairM=cmC('hair'+(o.hairCol||0x14100d),()=>rimify(new THREE.MeshStandardMaterial({color:o.hairCol||0x14100d,map:HAIRT,roughness:0.6}),0.5));
 P.coatM=coatM;
 const hips=new THREE.Group();hips.position.y=0.95;root.add(hips);P.hips=hips;const torso=new THREE.Group();hips.add(torso);P.torso=torso;
 // torso: tailored lathe silhouette (shoulders->chest->belly->hem)
 const hem=o.hem||0,fl=o.flare||1.04,rb=0.37*B,rc=slim?0.29:0.33;
 const prof=[[0.001,hem-0.02],[rb*fl+0.015,hem-0.02],[rb*fl,hem],[rb*(hem<-0.3?0.98:0.96),Math.min(hem+0.2,-0.02)],[rb*0.97,0.02],[rb*1.02,0.2],[Math.max(rb*0.98,rc*1.02),0.38],[rc*1.02,0.56],[rc*1.04,0.68],[rc*0.95,0.77],[0.24,0.83],[0.14,0.87],[0.11,0.92]];
 if(hem<-0.02)prof.splice(3,0,[rb*lerp(fl,0.97,0.5),hem*0.5]);
 let tg=LA(prof,40);if(o.puffer){const p=tg.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const r=Math.hypot(v.x,v.z);if(r>0.05&&v.y>hem+0.01&&v.y<0.8){const k=1+0.008*Math.abs(Math.sin((v.y-hem)*Math.PI/((0.8-hem)/(o.hem<-0.3?7:4))));v.x*=k;v.z*=k;p.setXYZ(i,v.x,v.y,v.z);}}tg.computeVertexNormals();}
 const body=mesh(tg,coatM,torso);body.scale.set(1.05,1,0.86);P.body=body;
 const zf=(y,r)=>r*0.84; // front surface helper
 const frontZ=y=>{let r;for(let i=1;i<prof.length;i++){if(prof[i][1]>=y){const a=prof[i-1],b=prof[i];r=lerp(a[0],b[0],(y-a[1])/Math.max(1e-4,b[1]-a[1]));break;}}return (r||0.3)*0.84;};
 // hem trim / fur
 if(o.trim==='fur'){const hm=mesh(lumpy(new THREE.TorusGeometry(rb*fl+0.01,0.075,12,48),0.06,1),trimM,torso,0,hem+0.04,0);hm.rotation.x=Math.PI/2;hm.scale.set(1.1,0.84,1.25);}
 // front placket / zip / buttons
 if(o.placket==='fur'){for(let y=hem+0.05;y<0.84;y+=0.05){const z=frontZ(y);const r=lerp(0.075,0.05,(y-hem)/(0.84-hem));const b=mesh(lumpy(new THREE.SphereGeometry(r,10,8),0.12,y*9),trimM,torso,0,y,z-0.01);b.scale.set(1.15,0.9,0.55);}}
 if(o.zip){const zg=new THREE.BoxGeometry(0.018,0.84-hem-0.06,0.01);const zz=mesh(zg,mat(0x777777,{metalness:0.8,roughness:0.3}),torso,0,(0.84+hem)/2,frontZ(0.3)+0.005);zz.visible=true;}
 if(o.double){for(const s of[-1,1])for(let k=0;k<4;k++){const y=0.62-k*0.15;mesh(new THREE.SphereGeometry(0.026,10,8),goldM(),torso,s*0.1,y,frontZ(y)+0.01);}}
 if(o.buttons){for(let k=0;k<4;k++){const y=0.55-k*0.17;mesh(new THREE.CylinderGeometry(0.024,0.024,0.012,12).rotateX(Math.PI/2),mat(o.buttons,{roughness:0.3}),torso,0.03,y,frontZ(y)+0.006);}}
 if(o.toggles){for(let k=0;k<3;k++){const y=0.55-k*0.17;const t=mesh(new THREE.CapsuleGeometry(0.018,0.07,4,8).rotateZ(Math.PI/2),mat(0xe8dcc0,{roughness:0.6}),torso,0.03,y,frontZ(y)+0.015);for(const s of[-1,1])mesh(new THREE.TorusGeometry(0.02,0.006,4,8),mat(0x2a1a10),torso,0.03+s*0.06,y,frontZ(y)+0.008);}}
 if(o.lapel){for(const s of[-1,1]){const l=mesh(new THREE.BoxGeometry(0.11,0.3,0.02),coatM,torso,s*0.09,0.66,frontZ(0.66)+0.012);l.rotation.z=s*0.35;l.rotation.x=-0.15;}}
 if(o.inner){const v=mesh(new THREE.CylinderGeometry(0.06,0.11,0.26,12,1,false,-0.9,1.8),cm(o.inner),torso,0,0.7,frontZ(0.7)-0.07);}
 if(o.pockets){for(const s of[-1,1]){const pk=mesh(new THREE.BoxGeometry(0.16,0.15,0.03),coatM,torso,s*0.2,0.12,frontZ(0.12)-0.025);pk.rotation.y=s*0.45;}}
 if(o.reflect){const rm=rimify(new THREE.MeshStandardMaterial({color:0xc8ccd0,metalness:0.6,roughness:0.3,emissive:0x202428}));for(const y of[0.14,0.5]){const r=mesh(new THREE.TorusGeometry(1,0.025,6,40),rm,torso,0,y,0);r.rotation.x=Math.PI/2;const rr=(y<0.3?rb*1.0:rc*1.04);r.scale.set(rr*1.1+0.005,rr*0.84+0.005,1);}P.reflectM=rm;}
 if(o.emblem){const et=canvasTex(128,128,(x,W,H)=>{const g=x.createRadialGradient(64,64,10,64,64,62);g.addColorStop(0,'#f6d77a');g.addColorStop(1,'#b8862a');x.fillStyle=g;x.beginPath();x.arc(64,64,60,0,TAU);x.fill();x.strokeStyle='#7a5418';x.lineWidth=4;x.beginPath();for(let a=0;a<12;a+=0.1){const r=12+a*4;x.lineTo(64+Math.cos(a*1.3)*r*0.8,64+Math.sin(a*1.3)*r*0.8);}x.stroke();x.beginPath();x.arc(64,64,56,0,TAU);x.stroke();});
  const em=new THREE.MeshStandardMaterial({map:et,metalness:0.7,roughness:0.35,transparent:true});const e=mesh(new THREE.CircleGeometry(0.15,32),em,torso,0,0.42,frontZ(0.42)+0.012);e.rotation.x=-0.08;for(const s of[-1,1]){const e2=mesh(new THREE.CircleGeometry(0.09,24),em,torso,s*0.3,0.68,0.14);e2.rotation.y=s*1.1;}}
 if(o.belt){const bt=mesh(new THREE.TorusGeometry(1,0.045,8,48),leatherM(o.belt),torso,0,0.16,0);bt.rotation.x=Math.PI/2;bt.scale.set(rb*1.02*1.1+0.02,rb*1.02*0.84+0.02,1);if(o.buckle){const bk=mesh(new THREE.TorusGeometry(0.06,0.018,6,4),goldM(),torso,0,0.16,rb*1.02*0.84+0.04);bk.rotation.z=Math.PI/4;bk.scale.set(1.3,1,1);}}
 if(o.sash){const bt=mesh(new THREE.TorusGeometry(1,0.06,8,48),cm(o.sash,{map:KNIT}),torso,0,0.2,0);bt.rotation.x=Math.PI/2;bt.scale.set(rb*1.1+0.015,rb*0.84+0.015,0.7);}
 // collar / scarf / hood
 if(o.hood){const h=mesh(lumpy(new THREE.TorusGeometry(0.2,0.075,12,36),0.08,3),o.hood===0xf1ead8||o.hood===0x9a8468?rimify(new THREE.MeshStandardMaterial({color:o.hood,map:FURS,roughness:1}),0.6):coatM,torso,0,0.86,-0.03);h.rotation.x=Math.PI/2-0.25;h.scale.set(1.15,1.05,1);}
 if(o.hoodBack){const hb=mesh(new THREE.SphereGeometry(0.2,20,14,0,TAU,0,Math.PI/2),coatM,torso,0,0.72,-0.24);hb.rotation.x=-1.9;hb.scale.set(1.2,0.9,0.6);}
 if(o.collarFur||o.trim==='fur'){const c=mesh(lumpy(new THREE.TorusGeometry(0.17,0.07,12,32),0.08,5),furM(),torso,0,0.86,0);c.rotation.x=Math.PI/2;c.scale.set(1.15,1,1);}
 if(o.scarf){const sm=cm(o.scarf,{map:KNIT,bumpMap:KNIT,bumpScale:0.040,roughness:1});const sc=mesh(new THREE.TorusGeometry(0.15,0.075,14,36),sm,torso,0,0.9,0.01);sc.rotation.x=Math.PI/2-0.1;sc.scale.set(1.12,1.0,1.15);
  const sc2=mesh(new THREE.TorusGeometry(0.15,0.06,12,30),sm,torso,0,0.97,0.0);sc2.rotation.x=Math.PI/2+0.08;sc2.scale.set(1.0,0.95,1.1);
  const tl=mesh(taperTube([new THREE.Vector3(0.07,0.9,0.17),new THREE.Vector3(0.11,0.72,frontZ(0.72)+0.03),new THREE.Vector3(0.12,0.48,frontZ(0.48)+0.03)],0.055,0.05,12),sm,torso);tl.scale.set(1,1,0.45);tl.position.z=frontZ(0.6)*0.55;
  const tl2=mesh(taperTube([new THREE.Vector3(-0.05,0.9,0.17),new THREE.Vector3(-0.08,0.75,frontZ(0.75)+0.03),new THREE.Vector3(-0.07,0.56,frontZ(0.56)+0.04)],0.05,0.045,12),sm,torso);tl2.scale.set(1,1,0.45);tl2.position.z=frontZ(0.6)*0.55;}
 // ---- head
 const neck=new THREE.Group();neck.position.y=0.86;torso.add(neck);P.neck=neck;
 mesh(new THREE.CylinderGeometry(0.1,0.12,0.2,16),skinM,neck,0,0.08,0);
 const nm=o.face||'전하';const ftex=faceCanvasTex(nm,o.skin||SKIN.def);
 const headM=rimify(new THREE.MeshStandardMaterial({map:ftex,roughness:0.55}),0.28);
 const head=mesh(headGeo(slim),headM,neck,0,0.33,0.02);P.head=head;
 for(const s of[-1,1]){const e=mesh(new THREE.SphereGeometry(0.055,12,10),skinM,head,s*HR*(slim?0.93:0.99),0.0,-0.01);e.scale.set(0.45,1,0.75);e.rotation.y=s*0.3;}
 if(o.beard){const bg=new THREE.SphereGeometry(HR*1.07,40,20,Math.PI*0.25,Math.PI*1.5,Math.PI*0.66,Math.PI*0.32);const p=bg.attributes.position;for(let i=0;i<p.count;i++){p.setY(i,p.getY(i)*1.08-0.015);p.setZ(i,p.getZ(i)*0.97+0.005);}bg.rotateY(Math.PI);lumpy(bg,0.03,7);setFaceUV(bg,-0.0);
  const bm=rimify(new THREE.MeshStandardMaterial({map:faceCanvasTex(nm,o.skin,0xece9e4),roughness:0.95}),0.5);const bd=mesh(bg,bm,head);bd.rotation.y=0;}
 // hair
 const H=o.hat||'none';
 if(o.hair==='long'||o.hair==='braid'||o.hair==='fringe'){const cap=mesh(new THREE.SphereGeometry(HR*1.045,40,24,0,TAU,0,Math.PI*0.42),hairM,head,0,0.03,-0.012);cap.rotation.x=o.hair==='braid'?-0.12:-0.42;if(o.hair==='braid'){cap.geometry=new THREE.SphereGeometry(HR*1.045,40,24,0,TAU,0,Math.PI*0.5);}cap.scale.set(o.hair==='braid'?1.0:1.03,1.07,1.05);const bk=mesh(new THREE.SphereGeometry(HR*1.05,32,20,Math.PI*1.08,Math.PI*0.84,0.2,Math.PI*0.62),hairM,head,0,0.0,-0.01);bk.scale.set(1.04,1.1,1.05);
  // forehead hairline: carve front by a part mesh only on braid (center part)
  if(o.hair==='long'){const n=22;for(let i=0;i<n;i++){const a=lerp(-1.95,1.95,i/(n-1))+Math.PI;const sx=Math.sin(a),cz=Math.cos(a);const len=0.38+0.08*Math.cos(a*0.7)+rand(-0.03,0.03);const r0=HR*1.0;
    const p0=new THREE.Vector3(sx*r0*0.97,0.1,cz*r0*0.97);const pts=[p0];for(let k=1;k<=4;k++){const t=k/4;const w=Math.sin(t*Math.PI*2+i)*0.03;pts.push(new THREE.Vector3(sx*(r0+0.005+t*0.03)+w*0.6,0.06-t*len,cz*(r0+0.005+t*0.02)+w*0.3));}
    mesh(taperTube(pts,0.085,0.035,14),hairM,head);}}
  if(o.hair==='braid'){for(const s of[-1,1]){const n=9;for(let k=0;k<n;k++){const b=mesh(new THREE.SphereGeometry(0.048-k*0.002,10,8),hairM,head,s*(0.2+k*0.006)+(k%2?0.012:-0.012),-0.14-k*0.062,0.03-k*0.004);b.scale.set(1,1.25,0.9);b.rotation.z=(k%2?0.4:-0.4);}const rbm=mesh(new THREE.TorusGeometry(0.035,0.015,6,10),mat(0xc0101e,{roughness:0.5}),head,s*0.23,-0.18,0.05);rbm.rotation.y=Math.PI/2;}
   const bn=mesh(new THREE.SphereGeometry(0.09,14,10),hairM,head,0,0.0,-0.27);const rb2=mesh(new THREE.TorusGeometry(0.05,0.02,6,12),mat(0xc0101e),head,0,0.02,-0.33);
   const part=mesh(new THREE.BoxGeometry(0.006,0.004,0.18),skinM,head,0,HR*1.13,0.06);part.rotation.x=0.5;}
  if(o.hair==='fringe'){for(let i=0;i<7;i++){const x=lerp(-0.16,0.14,i/6);mesh(taperTube([new THREE.Vector3(x,0.2,0.12),new THREE.Vector3(x+0.03,0.16,0.22),new THREE.Vector3(x+0.06,0.1,0.245)],0.045,0.012,8),hairM,head);}
   for(const s of[-1,1])mesh(taperTube([new THREE.Vector3(s*0.22,0.1,0.0),new THREE.Vector3(s*0.245,0.0,0.02),new THREE.Vector3(s*0.24,-0.07,0.03)],0.035,0.012,8),hairM,head);}}
 if(H==='santa'){const hm=coatM;const L=0.62;const hg=LA([[0.001,0],[0.27,0],[0.26,0.08],[0.2,0.3],[0.12,0.5],[0.06,0.66],[0.025,0.74],[0.001,0.75]],32);const p=hg.attributes.position;
  for(let i=0;i<p.count;i++){const y=p.getY(i),t=y/0.75;const cx=-0.2*t*t,cy=0.62*t-0.3*t*t*t,cz=-0.12*t;p.setXYZ(i,p.getX(i)+cx,cy+(y-0.75*t)+0,p.getZ(i)+cz);}hg.computeVertexNormals();
  const c=mesh(hg,hm,head,0,0.17,-0.01);c.rotation.x=-0.12;const tip=new THREE.Vector3(-0.2,0.62-0.3+0.0,-0.12);
  const fb=mesh(lumpy(new THREE.TorusGeometry(HR*1.02,0.06,14,48),0.06,2),furM(),head,0,0.17,-0.01);fb.rotation.x=Math.PI/2-0.12;fb.scale.set(1.0,1.05,1.0);
  const pom=mesh(lumpy(new THREE.IcosahedronGeometry(0.085,3),0.12,4),furM(),head);pom.position.copy(tip).add(new THREE.Vector3(0,0.17,-0.01));pom.position.x-=0.03;P.pom=pom;}
 else if(H==='beanie'){const hm=o.hatTex==='stripe'?rimify(new THREE.MeshStandardMaterial({map:STRIPE,bumpMap:KNIT,bumpScale:0.040,roughness:0.95})):cm(o.hatCol,{map:KNIT,bumpMap:KNIT,bumpScale:0.050,roughness:1});
  const bg=LA([[0.001,0.3],[0.12,0.29],[0.22,0.24],[0.27,0.14],[0.28,0.04],[0.275,0]],32);mesh(bg,hm,head,0,0.08,-0.01).scale.set(1.0,1.0,1.03);
  const cu=mesh(new THREE.CylinderGeometry(0.285,0.283,0.1,32,1,true),hm,head,0,0.1,-0.01);cu.material=hm;const cu2=mesh(new THREE.TorusGeometry(0.284,0.02,8,40),hm,head,0,0.055,-0.01);cu2.rotation.x=Math.PI/2;
  if(o.hatTex==='stripe'){const pt=mesh(new THREE.BoxGeometry(0.16,0.07,0.01),mat(0x111111,{roughness:0.5}),head,0,0.11,0.288);}
  if(o.pom){P.pom=mesh(lumpy(new THREE.IcosahedronGeometry(0.085,3),0.14,9),hm,head,0,0.39,-0.02);}}
 else if(H==='gat'){const hm=rimify(new THREE.MeshPhysicalMaterial({color:0x0e0e10,roughness:0.35,clearcoat:0.7}));mesh(LA([[0.001,0.28],[0.2,0.27],[0.24,0.2],[0.26,0.08],[0.28,0]],32),hm,head,0,0.12,0);
  const br=mesh(new THREE.CylinderGeometry(0.33,0.34,0.025,32),hm,head,0,0.12,0);br.scale.z=0.9;for(const s of[-1,1]){const w=mesh(new THREE.SphereGeometry(0.1,16,12),hm,head,s*0.26,0.38,-0.06);w.scale.set(1.3,0.95,0.3);w.rotation.z=-s*0.3;}
  const em=mesh(new THREE.BoxGeometry(0.05,0.1,0.01),goldM(),head,0,0.27,0.24);}
 else if(H==='bucket'){const hm=cm(o.hatCol,{roughness:1});mesh(LA([[0.001,0.25],[0.2,0.25],[0.25,0.2],[0.27,0.05],[0.3,-0.02],[0.4,-0.08],[0.41,-0.1]],32),hm,head,0,0.17,0).material.side=THREE.DoubleSide;}
 else if(H==='cap'){const hm=cm(o.hatCol,{roughness:0.8});mesh(new THREE.SphereGeometry(HR*1.07,32,18,0,TAU,0,Math.PI*0.52),hm,head,0,0.08,-0.01).scale.set(1,1.08,1.05);
  const vg=new THREE.CylinderGeometry(0.2,0.2,0.02,24,1,false,-1.0,2.0);const v=mesh(vg,hm,head,0,0.1,0.14);v.scale.set(1.0,1,1.1);v.rotation.x=0.18;const e=mesh(new THREE.CircleGeometry(0.05,16),goldM(),head,0,0.22,0.245);e.rotation.x=-0.4;}
 else if(H==='police'){const hm=rimify(new THREE.MeshStandardMaterial({color:0x151c33,roughness:0.75,map:CLOTH}));mesh(LA([[0.001,0.2],[0.3,0.2],[0.33,0.17],[0.29,0.08],[0.27,0]],32),hm,head,0,0.13,-0.01);
  const band=mesh(new THREE.CylinderGeometry(0.272,0.272,0.06,32,1,true),mat(0x0a0a0a,{roughness:0.3}),head,0,0.15,-0.01);const v=mesh(new THREE.CylinderGeometry(0.2,0.2,0.018,24,1,false,-1.0,2.0),leatherM(0x050505),head,0,0.12,0.13);v.rotation.x=0.3;
  const bd=mesh(new THREE.CircleGeometry(0.055,6),goldM(),head,0,0.27,0.29);bd.rotation.x=-0.3;}
 else if(H==='muffs'){const band=mesh(new THREE.TorusGeometry(0.27,0.018,8,24,Math.PI),mat(0xe8e8e8,{roughness:0.5}),head,0,0.02,0);for(const s of[-1,1])mesh(lumpy(new THREE.SphereGeometry(0.1,16,12),0.1,s),furM(),head,s*0.27,0.0,0).scale.set(0.7,1,1);}
 // ---- arms (tapered sleeves, cuffs, hands/mittens)
 const handM=o.glove?leatherM(o.glove):o.mitten?cm(o.mitten,{map:KNIT,roughness:1}):skinM;
 P.arms=[];for(const s of[-1,1]){const sh_=new THREE.Group();sh_.position.set(s*(0.38+0.04*(B-1)),0.71,0);torso.add(sh_);
  const sh0=sh_;const ab=new THREE.Group();ab.rotation.z=s*0.6*Math.max(0,B-0.95);sh_.add(ab);mesh(new THREE.SphereGeometry(0.12,18,14),coatM,sh_,0,-0.01,0).scale.set(1,0.95,1);
  mesh(LA([[0.098,-0.36],[0.108,-0.2],[0.116,-0.05],[0.11,0.02]],20),coatM,ab);
  const el=new THREE.Group();el.position.y=-0.36;ab.add(el);mesh(new THREE.SphereGeometry(0.098,14,10),coatM,el);
  mesh(LA([[0.11,-0.36],[0.09,-0.3],[0.088,-0.1],[0.097,0.0]],20),coatM,el);
  if(o.cuffFur)mesh(lumpy(new THREE.TorusGeometry(0.11,0.05,10,24),0.07,s+3),furM(),el,0,-0.33,0).rotation.x=Math.PI/2;
  else if(o.reflect){const r=mesh(new THREE.TorusGeometry(0.108,0.018,6,20),P.reflectM,el,0,-0.15,0);r.rotation.x=Math.PI/2;}
  const hand=new THREE.Group();hand.position.y=-0.43;el.add(hand);const palm=mesh(new THREE.SphereGeometry(0.075,14,12),handM,hand);palm.scale.set(0.85,1.15,0.6);
  const th=mesh(new THREE.CapsuleGeometry(0.025,0.05,4,8),handM,hand,-s*0.0+ s*-0.0,0.01,0.05);th.position.x=s*-0.0;th.position.set(-s*0.045*0+0,0.01,0.05);th.rotation.x=0.6;th.position.x=s*-0.04;
  if(!o.mitten){for(let f=0;f<4;f++){const fg=mesh(new THREE.CapsuleGeometry(0.016,0.05,3,6),handM,hand,(f-1.5)*0.026,-0.09,0.005);fg.rotation.x=-0.25;}}
  const grip=new THREE.Group();grip.position.y=-0.47;el.add(grip);sh_.rotation.z=s*0.12;P.arms.push({sh:sh_,el,grip});}
 // ---- legs (tapered trousers, boots)
 const bootMat=o.boot==='sneaker'?cm(0xf4f4f4,{roughness:0.6}):o.boot==='work'?cm(o.bootCol,{roughness:0.8}):o.boot==='lace'?leatherM(o.bootCol):leatherM(o.bootCol||0x111111);
 P.legs=[];for(const s of[-1,1]){const hp=new THREE.Group();hp.position.set(s*0.17*Math.max(0.85,B*0.9),0,0);hips.add(hp);
  mesh(LA([[0.11,-0.44],[0.135,-0.3],[0.155,-0.1],[0.16,0.04]],20),pantsM,hp);
  const kn=new THREE.Group();kn.position.y=-0.42;hp.add(kn);mesh(new THREE.SphereGeometry(0.115,14,10),pantsM,kn);
  mesh(LA([[0.11,-0.3],[0.1,-0.2],[0.11,-0.05],[0.118,0.02]],20),pantsM,kn);
  if(o.sock)mesh(lumpy(new THREE.TorusGeometry(0.1,0.035,8,20),0.06,s),cm(o.sock,{map:KNIT}),kn,0,-0.25,0).rotation.x=Math.PI/2;
  // boot: shaft + sculpted foot + sole
  const shaftH=o.boot==='sneaker'?0.08:0.22;mesh(LA([[0.105,-0.5],[0.108,-0.5+shaftH*0.5],[0.112,-0.5+shaftH]],20),bootMat,kn,0,0,0);
  const ft=mesh(new THREE.SphereGeometry(0.1,18,12),bootMat,kn,0,-0.47,0.07);ft.scale.set(0.95,0.55,1.65);
  const sole=mesh(new THREE.CylinderGeometry(0.1,0.1,0.035,18),o.boot==='sneaker'?mat(0xffffff):mat(o.boot==='work'?0x3a2a1a:0x0a0a0a,{roughness:0.9}),kn,0,-0.51,0.06);sole.scale.set(0.98,1,1.72);
  if(o.boot==='lace'||o.boot==='work')for(let k=0;k<3;k++)mesh(new THREE.BoxGeometry(0.08,0.008,0.01),mat(0xd8c8a8),kn,0,-0.34-k*0.04,0.11);
  if(o.bootFur)mesh(lumpy(new THREE.TorusGeometry(0.12,0.055,10,24),0.07,s+9),furM(),kn,0,-0.24,0).rotation.x=Math.PI/2;
  P.legs.push({hp,kn});}
 // ---- sack
 if(o.sack){const sm=rimify(new THREE.MeshStandardMaterial({color:0xa27a4e,map:CLOTH,bumpMap:CLOTH,bumpScale:0.060,roughness:1}));const sg=lumpy(LA([[0.001,-0.3],[0.22,-0.28],[0.33,-0.1],[0.32,0.12],[0.22,0.28],[0.1,0.34],[0.12,0.4],[0.16,0.44]],24),0.05,3);
  const sk=mesh(sg,sm,torso,0.05,0.48,-0.5);sk.scale.set(1,1,0.8);sk.rotation.x=0.15;P.sack=sk;mesh(new THREE.TorusGeometry(0.1,0.02,6,16),mat(0xd8b060),sk,0,0.36,0).rotation.x=Math.PI/2;
  const gc=[0xc81020,0x10a040,0xe8c030];for(let i=0;i<3;i++){const gb=mesh(new THREE.BoxGeometry(0.11,0.11,0.11),cm(gc[i],{roughness:0.5,map:null,bumpMap:null}),sk,(i-1)*0.07,0.44+i%2*0.03,(i%2)*0.04);gb.rotation.set(rand(-0.3,0.3),rand(0,1),rand(-0.3,0.3));const rb=mesh(new THREE.BoxGeometry(0.115,0.115,0.025),goldM(),gb);}}
 P.g.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=false;if(m.material&&m.material.envMapIntensity!==undefined){m.material.envMapIntensity=0.22;m.material.userData.envFixed=true;}}});return P;}
function makeChar(name,extra){const d=Object.assign({},CHARDEF[name]||{},extra||{});d.face=d.face||name;d.skin=SKIN[name]||SKIN.def;return makeHuman(d);}
// pose / animation
function poseHuman(P,dt,st){P.ph+=dt*(st.speed?Math.min(12,2+st.speed*1.7):2);const a=P.anim,t=P.ph,A=P.arms,L=P.legs;let hipY=0.95,tx=0,tz=0,ny=0;
 const set=(arr,v)=>{for(let i=0;i<arr.length;i++)arr[i]=v[i];};
 let la=[0,0,0.12],ra=[0,0,-0.12],le=0,re=0,ll=0,rl=0,lk=0,rk=0,rootX=0,rootZ=0;
 if(a==='walk'||a==='run'){const k=a==='run'?1:0.6;const s=Math.sin(t);ll=s*0.7*k;rl=-s*0.7*k;lk=Math.max(0,-s)*1.0*k;rk=Math.max(0,s)*1.0*k;la[0]=-s*0.7*k;ra[0]=s*0.7*k;le=-0.4*k;re=-0.4*k;hipY+=Math.abs(Math.cos(t))*0.06*k;}
 else if(a==='idle'){la[2]=0.12+Math.sin(t*0.8)*0.03;ra[2]=-la[2];hipY+=Math.sin(t*0.8)*0.01;}
 else if(a==='skydive'){rootX=Math.PI/2*0.92;la=[0,0,1.4];ra=[0,0,-1.4];le=-0.6;re=-0.6;ll=0.25;rl=0.25;lk=0.8;rk=0.8;la[0]=Math.sin(t*3)*0.08;}
 else if(a==='nosedive'){rootX=Math.PI*0.95;la=[Math.PI-0.1,0,0.15];ra=[Math.PI-0.1,0,-0.15];ll=0;rl=0;lk=0.05;rk=0.05;}
 else if(a==='para'||a==='glide'){la=[-Math.PI*0.8,0,0.35];ra=[-Math.PI*0.8,0,-0.35];le=-0.5;re=-0.5;ll=-0.3+Math.sin(t*0.6)*0.1;rl=-0.3-Math.sin(t*0.6)*0.1;lk=0.4;rk=0.4;}
 else if(a==='sit'||a==='drive'){ll=-1.4;rl=-1.4;lk=1.4;rk=1.4;la=[-0.9,0,0.1];ra=[-0.9,0,-0.1];le=-0.6;re=-0.6;hipY=0.45;}
 else if(a==='ride'){ll=-0.9;rl=-0.9;lk=1.2;rk=1.2;la=[-0.7,0,0.2];ra=[-0.7,0,-0.2];le=-0.9;re=-0.9;hipY=0.6;L[0].hp.rotation.z=-0.45;L[1].hp.rotation.z=0.45;}
 else if(a==='ski'){const lean=st.lean||0;ll=-0.5;rl=-0.5;lk=0.9;rk=0.9;hipY=0.78;tx=0.35;la=[-0.5,0,0.4];ra=[-0.5,0,-0.4];le=-0.5;re=-0.5;rootZ=-lean*0.5;}
 else if(a==='board'){ll=-0.4;rl=-0.4;lk=0.8;rk=0.8;hipY=0.8;tx=0.15;la=[0,0,1.1];ra=[0,0,-1.1];rootZ=-(st.lean||0)*0.5;}
 else if(a==='aim'){const s=st.speed?Math.sin(t):0;ll=s*0.5;rl=-s*0.5;lk=Math.max(0,-s)*0.7;rk=Math.max(0,s)*0.7;ra=[-1.45-(st.pitch||0),0,-0.05];re=0;la=[-1.3-(st.pitch||0),0,0.5];le=-0.4;}
 else if(a==='swing'){const p=st.swing||0;ra=[-2.2+p*2.6,0,-0.3];re=-0.3;la=[-0.4,0,0.3];tz=0;P.torso.rotation.y=0.8-p*1.6;}
 else if(a==='cheer'){la=[-2.8,0,0.3];ra=[-2.8,0,-0.3];hipY+=Math.abs(Math.sin(t*2))*0.25;}
 else if(a==='hug'){la=[-1.3,0,-0.7];ra=[-1.3,0,0.7];le=-1.2;re=-1.2;}
 else if(a==='kiss'){la=[-0.3,0,0.2];ra=[-2.0,0,0.2];re=-1.6;tx=0.2;}
 else if(a==='fall'){rootX=-Math.PI/2;hipY=0.25;la=[-2.5,0,0.4];ra=[-2.5,0,-0.4];}
 else if(a==='tumble'){rootX=t*8;la=[-2,0,0.8];ra=[-2,0,-0.8];hipY=0.6;}
 else if(a==='punch'){const p=st.swing||0;ra=[-1.5,0,0];re=-1.4+p*1.4;la=[-1.2,0,0.3];le=-1.6;}
 else if(a==='jump'){ll=-0.9;rl=-0.4;lk=1.4;rk=1.0;la=[-0.6,0,0.9];ra=[-0.6,0,-0.9];le=-0.8;re=-0.8;}
 else if(a==='land'){hipY=0.72;ll=-1.0;rl=-1.0;lk=1.6;rk=1.6;tx=0.35;la=[-0.4,0,0.5];ra=[-0.4,0,-0.5];}
 else if(a==='pedal'){const s=Math.sin(t*1.4);ll=-1.1+s*0.45;rl=-1.1-s*0.45;lk=1.2-s*0.5;rk=1.2+s*0.5;la=[-1.0,0,0.15];ra=[-1.0,0,-0.15];le=-0.3;re=-0.3;hipY=0.55;tx=0.25;rootZ=-(st.lean||0)*0.4;}
 else if(a==='throw'){const p=st.swing||0;ra=[-2.9+p*3.2,0,-0.2];re=-1.2+p*1.1;la=[-0.9,0,0.4];tx=0.1+p*0.25;}
 else if(a==='pry'){const s=Math.sin(t*3);la=[-1.6+s*0.3,0,0.2];ra=[-1.6-s*0.3,0,-0.2];le=-0.6;re=-0.6;tx=0.2;ll=-0.3;lk=0.4;}
 if(a==='aim'&&st.two){la=[-1.45-(st.pitch||0),0,-0.45];le=-0.5;}
 if(st.recoil){ra[0]-=st.recoil*0.5;la[0]-=st.recoil*(st.two?0.4:0);tx-=st.recoil*0.12;}
 let ny2=0,breathe=0;if(a==='idle'){breathe=Math.sin(t*1.6)*0.012;ny2=Math.sin(t*0.37)>0.85?Math.sin(t*0.9)*0.5:0;P.hips.position.x=Math.sin(t*0.5)*0.025;}else P.hips.position.x*=0.9;
 if(a==='walk'||a==='run'){P.torso.rotation.y=Math.sin(t)*(a==='run'?0.18:0.1);P.hips.rotation.y=-Math.sin(t)*0.08;}else P.hips.rotation.y*=0.85;
 const k=P.snap?1:Math.min(1,dt*12);P.snap=false;const LR=(o,ax,v)=>{o.rotation[ax]=lerp(o.rotation[ax],v,k);};
 if(a==='run')tx+=st.sprint?0.22:0.12;
 if(a!=='swing'&&a!=='walk'&&a!=='run')P.torso.rotation.y=lerp(P.torso.rotation.y,0,k);if(a!=='ride'){LR(L[0].hp,'z',0);LR(L[1].hp,'z',0);}
 LR(A[0].sh,'x',la[0]);LR(A[0].sh,'y',la[1]);LR(A[0].sh,'z',la[2]);LR(A[1].sh,'x',ra[0]);LR(A[1].sh,'y',ra[1]);LR(A[1].sh,'z',ra[2]);LR(A[0].el,'x',le);LR(A[1].el,'x',re);
 LR(L[0].hp,'x',ll);LR(L[1].hp,'x',rl);LR(L[0].kn,'x',lk);LR(L[1].kn,'x',rk);P.hips.position.y=lerp(P.hips.position.y,hipY,k);LR(P.torso,'x',tx);
 if(a==='tumble')P.root.rotation.x=rootX;else LR(P.root,'x',rootX);LR(P.root,'z',rootZ);LR(P.neck,'y',ny2);P.torso.scale.set(1+breathe,1+breathe*0.5,1+breathe);
 if(rootX){P.root.position.y=Math.sin(rootX)*0.9*(rootX<0?0.3:1);}else P.root.position.y=0;}
// citizens & police
const CIT_COATS=[0x8a2be2,0x2e8b57,0xd2691e,0x4682b4,0xb22222,0xdaa520,0x708090,0xff69b4,0x20b2aa,0x556b2f];
function makeCitizen(){const f=pick(['테랩핑','혜빈','세자','편집장','테빌더','테아키','큐레이터','테프롬프','교관']);const base=Object.assign({},CHARDEF[f]);const hat=pick(['none','beanie','bucket','cap','beanie']);
 return makeHuman(Object.assign(base,{coat:pick(CIT_COATS),puffer:Math.random()<0.35,quilt:false,emblem:false,reflect:false,sack:false,double:0,pants:pick([0x222222,0x334455,0x553322,0x2a3550]),hat:f==='혜빈'?'none':hat,hatCol:pick(CIT_COATS),hatTex:null,hem:pick([-0.06,-0.2,-0.4]),scale:base.scale*rand(0.94,1.04),face:f,skin:SKIN[f]||SKIN.def,scarf:Math.random()<0.6?pick(CIT_COATS):0,sash:0,belt:0}));}
function makeCop(){return makeHuman(Object.assign({},CHARDEF['감찰관'],{coat:0x14213d,pants:0x10192e,face:'감찰관',skin:SKIN['감찰관'],scale:1.02,belly:1.05,scarf:0x9aa0aa}));}
// ---------- weapons (held props) ----------
function weaponMesh(id){const g=new THREE.Group();const gm=new THREE.MeshStandardMaterial({color:0x222226,metalness:0.8,roughness:0.35});
 if(id==='bat'){const c=canvasTex(16,128,(x,W,H)=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#ffffff':'#e01030';x.save();x.fillRect(0,i*8,W,8);x.restore();}});c.wrapS=c.wrapT=THREE.RepeatWrapping;const m=new THREE.MeshStandardMaterial({map:c,roughness:0.3});
  const s=new THREE.Mesh(_cyl(0.05,0.05,1.0,10),m);s.position.y=0.5;g.add(s);const hk=new THREE.Mesh(new THREE.TorusGeometry(0.15,0.05,8,16,Math.PI),m);hk.position.set(0.15,1.0,0);g.add(hk);g.rotation.x=Math.PI/2;}
 else if(id==='pistol'){const b=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.1,0.3),gm);b.position.z=0.1;g.add(b);const h=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.16,0.07),gm);h.position.set(0,-0.08,0);g.add(h);g.userData.muzzle=0.27;}
 else if(id==='shotgun'||id==='rifle'){const L=id==='rifle'?0.8:0.95;const b=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.12,L*0.55),gm);b.position.z=0.1;g.add(b);const br=new THREE.Mesh(_cyl(0.025,0.025,L*0.5,8).rotateX(Math.PI/2),gm);br.position.z=0.1+L*0.45;g.add(br);
  const st=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.13,0.3),mat(id==='rifle'?0x222222:0x6b3d1f));st.position.z=-0.25;g.add(st);if(id==='rifle'){const mg=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.2,0.08),gm);mg.position.set(0,-0.13,0.15);mg.rotation.x=0.3;g.add(mg);}g.userData.muzzle=0.1+L*0.7;}
 else if(id==='rpg'){const t=new THREE.Mesh(_cyl(0.08,0.08,1.2,12).rotateX(Math.PI/2),mat(0x4b5320));t.position.z=0.2;g.add(t);const w=new THREE.Mesh(new THREE.ConeGeometry(0.11,0.3,10).rotateX(Math.PI/2),mat(0x6b6b40));w.position.z=0.92;g.add(w);g.userData.muzzle=1.0;g.position.y=0.15;}
 else if(id==='grenade'){const s=new THREE.Mesh(new THREE.SphereGeometry(0.09,12,10),mat(0xeef6ff,{roughness:0.9}));g.add(s);const r=new THREE.Mesh(new THREE.TorusGeometry(0.04,0.012,6,10),mat(0xff2a2a));r.position.y=0.1;g.add(r);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
// ---------- white horse ----------
function makeHorse(){const g=new THREE.Group();const wm=mat(0xf4f1ea,{roughness:0.6}),hm=mat(0xe9e4da,{roughness:0.9}),hoof=mat(0x333333);const H={g,legs:[],ph:0};
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(0.55,1.3,8,16).rotateX(Math.PI/2),wm);body.position.y=1.55;g.add(body);
 const neck=new THREE.Group();neck.position.set(0,1.85,0.85);g.add(neck);const nk=new THREE.Mesh(new THREE.CapsuleGeometry(0.28,0.7,6,12),wm);nk.position.set(0,0.35,0.15);nk.rotation.x=0.6;neck.add(nk);
 const head=new THREE.Mesh(new THREE.CapsuleGeometry(0.2,0.55,6,12),wm);head.position.set(0,0.75,0.55);head.rotation.x=1.6;neck.add(head);H.neck=neck;
 for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.ConeGeometry(0.07,0.22,6),wm);e.position.set(s*0.12,0.98,0.35);neck.add(e);const ey=new THREE.Mesh(new THREE.SphereGeometry(0.04,8,6),mat(0x111111,{roughness:0.2}));ey.position.set(s*0.17,0.85,0.55);neck.add(ey);}
 const mane=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.25,0.95),hm);mane.position.set(0,0.62,0.0);mane.rotation.x=0.6;neck.add(mane);H.mane=mane;
 const tail=new THREE.Group();tail.position.set(0,1.75,-1.15);g.add(tail);const tl=new THREE.Mesh(new THREE.ConeGeometry(0.16,1.1,10),hm);tl.position.y=-0.5;tl.rotation.x=Math.PI;tail.add(tl);tail.rotation.x=-0.4;H.tail=tail;
 const sad=new THREE.Mesh(new THREE.CylinderGeometry(0.62,0.62,0.6,16,1,true,-Math.PI/2*0.9,Math.PI*0.9).rotateZ(0).rotateY(Math.PI/2),new THREE.MeshStandardMaterial({color:0xb5121b,side:THREE.DoubleSide,roughness:0.5}));sad.rotation.set(0,0,0);sad.position.set(0,1.58,0);sad.rotation.z=Math.PI/2;sad.rotation.y=Math.PI/2;
 const saddle=new THREE.Mesh(new THREE.BoxGeometry(0.75,0.12,0.75),new THREE.MeshStandardMaterial({color:0xb5121b,roughness:0.45}));saddle.position.set(0,2.12,0);g.add(saddle);const trim=new THREE.Mesh(new THREE.BoxGeometry(0.8,0.04,0.8),new THREE.MeshStandardMaterial({color:0xffcc33,metalness:1,roughness:0.25}));trim.position.set(0,2.06,0);g.add(trim);
 const cloth=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.6,0.9),new THREE.MeshStandardMaterial({color:0x8a0f17,roughness:0.6}));cloth.position.set(0,1.85,0);cloth.scale.set(1,1,1);g.add(cloth);
 for(const[x,z]of[[-0.3,0.75],[0.3,0.75],[-0.3,-0.8],[0.3,-0.8]]){const hp=new THREE.Group();hp.position.set(x,1.35,z);g.add(hp);const up=new THREE.Mesh(new THREE.CapsuleGeometry(0.12,0.5,4,10),wm);up.position.y=-0.3;hp.add(up);const kn=new THREE.Group();kn.position.y=-0.65;hp.add(kn);const lo=new THREE.Mesh(new THREE.CapsuleGeometry(0.08,0.45,4,8),wm);lo.position.y=-0.25;kn.add(lo);const hf=new THREE.Mesh(_cyl(0.1,0.11,0.12,10),hoof);hf.position.y=-0.55;kn.add(hf);H.legs.push({hp,kn});}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return H;}
function poseHorse(H,dt,speed){H.ph+=dt*(speed>0.5?3+speed*0.45:1.5);const t=H.ph,k=clamp(speed/12,0,1);const off=[0,0.5,0.25,0.75];
 H.legs.forEach((l,i)=>{const s=Math.sin(t+off[i]*TAU);l.hp.rotation.x=s*0.75*k;l.kn.rotation.x=Math.max(0,-Math.cos(t+off[i]*TAU))*1.1*k;});H.neck.rotation.x=Math.sin(t*2)*0.12*k;H.tail.rotation.x=-0.5-k*0.5+Math.sin(t*3)*0.1;H.mane.rotation.z=Math.sin(t*2)*0.1*k;H.g.children[0].position.y=1.55+Math.abs(Math.sin(t))*0.08*k;}
