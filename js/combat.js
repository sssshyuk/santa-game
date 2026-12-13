// ---------- FX particles ----------
const FXTEX=canvasTex(64,64,(x,W,H)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(0.5,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);});
const FXT={smoke:{c:0x777777,add:false,s0:1.5,s1:6,o:0.55},fire:{c:0xff7a20,add:true,s0:2,s1:5,o:1},spark:{c:0xffe070,add:true,s0:0.35,s1:0.05,o:1},snow:{c:0xffffff,add:false,s0:0.5,s1:1.6,o:0.8},wind:{c:0xddeeff,add:true,s0:0.25,s1:0.25,o:0.6},
 confetti:{c:0xff3b9d,add:false,s0:0.35,s1:0.35,o:1},heart:{c:0xff4d8d,add:true,s0:0.6,s1:1.0,o:1},debris:{c:0x3a2a1a,add:false,s0:0.5,s1:0.4,o:1},flash:{c:0xfff0b0,add:true,s0:1.2,s1:0.2,o:1},mist:{c:0xffffff,add:false,s0:1,s1:4,o:0.35}};
const _mz=new THREE.Vector3(),_tgt=new THREE.Vector3(),_fxP_C=new THREE.Vector3(),_fxV_C=new THREE.Vector3();
const FXPOOL=[];for(let i=0;i<260;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:FXTEX,transparent:true,depthWrite:false,fog:true}));s.visible=false;scene.add(s);FXPOOL.push({s,life:0,v:new THREE.Vector3()});}
let fxI=0;function spawnFx(type,pos,vel,life,col){const p=FXPOOL[fxI=(fxI+1)%FXPOOL.length];const T=FXT[type];p.s.visible=true;p.s.position.copy(pos);if(vel)p.v.copy(vel);else p.v.set(0,0,0);p.life=p.max=life||1;p.T=T;p.type=type;
 p.s.material.color.setHex(col||(type==='confetti'?pick([0xff3b5c,0xffd23f,0x3bff9d,0x3bb0ff,0xff7ad1]):T.c));p.s.material.blending=T.add?THREE.AdditiveBlending:THREE.NormalBlending;p.s.scale.setScalar(T.s0);return p;}
function updFx(dt){for(const p of FXPOOL){if(p.life<=0)continue;p.life-=dt;if(p.life<=0){p.s.visible=false;continue;}const k=1-p.life/p.max;p.s.position.addScaledVector(p.v,dt);
 if(p.type==='debris'||p.type==='confetti'||p.type==='spark')p.v.y-=(p.type==='confetti'?3:15)*dt;if(p.type==='smoke'||p.type==='fire')p.v.multiplyScalar(1-dt*1.2);p.s.scale.setScalar(lerp(p.T.s0,p.T.s1,k));p.s.material.opacity=p.T.o*(1-k);}}
// tracers
// 총알 궤적: 48개 고정 풀 재사용 (매 발사마다 geometry/material 생성·폐기 제거)
const TRACERS=[];for(let i=0;i<48;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffe9a0,transparent:true,blending:THREE.AdditiveBlending}));l.frustumCulled=false;l.visible=false;scene.add(l);TRACERS.push({l,t:0});}let _trI=0;
function tracer(a,b,col){const t=TRACERS[_trI=(_trI+1)%TRACERS.length];const pa=t.l.geometry.attributes.position;pa.setXYZ(0,a.x,a.y,a.z);pa.setXYZ(1,b.x,b.y,b.z);pa.needsUpdate=true;t.l.material.color.setHex(col||0xffe9a0);t.l.material.opacity=1;t.l.visible=true;t.t=0.08;}
function updTracers(dt){for(const t of TRACERS){if(t.t<=0)continue;t.t-=dt;t.l.material.opacity=Math.max(0,t.t/0.08);if(t.t<=0)t.l.visible=false;}}
const flashLight=new THREE.PointLight(0xffc070,0,14,2);scene.add(flashLight);let flashT=0;
const boomLights=[0,1,2].map(()=>{const l=new THREE.PointLight(0xff8030,0,40,2);scene.add(l);return {l,t:0};});
const RINGS=[];const RING_GEO=new THREE.RingGeometry(0.8,1.2,40).rotateX(-Math.PI/2);function shockRing(p){const m=new THREE.Mesh(RING_GEO,new THREE.MeshBasicMaterial({color:0xffd0a0,transparent:true,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));m.position.copy(p);m.position.y+=0.3;scene.add(m);RINGS.push({m,t:0});}
// ---------- props: barrels & crates ----------
const PROPS=[];function addProp(kind,x,z){const g=kind==='barrel'?new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.45,1.2,14),new THREE.MeshStandardMaterial({color:0xc81414,metalness:0.6,roughness:0.4,envMap:ENV})):new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,1.2),pbr('wood',1));
 const y=getSurfaceHeight(x,z);g.position.set(x,y+0.6,z);g.castShadow=true;scene.add(g);if(kind==='barrel'){const st=new THREE.Mesh(new THREE.TorusGeometry(0.46,0.04,6,16).rotateX(Math.PI/2),mat(0xffd23f));st.position.y=0.3;g.add(st);}
 const P={kind,g,x,z,y:y+0.6,hp:kind==='barrel'?15:25,dead:false,home:[x,z]};PROPS.push(P);return P;}
[[20,-20],[24,-22],[-30,60],[60,-10],[150,10],[-150,12],[100,140],[-100,-150],[210,-200],[0,-160],[44,48],[-44,-48],[300,-10],[130,-60],[-60,150]].forEach(([x,z],i)=>{addProp('barrel',x,z);addProp('crate',x+3,z+2);if(i%2)addProp('crate',x-2.5,z+3);});
function killProp(P){if(P.dead)return;P.dead=true;P.g.visible=false;P.respawn=40;if(P.kind==='barrel'){explosion(new THREE.Vector3(P.x,P.y,P.z),7,110,true);}else{for(let i=0;i<14;i++)spawnFx('debris',P.g.position.clone(),new THREE.Vector3(rand(-6,6),rand(3,9),rand(-6,6)),1.2,0x8a5a2b);SFX.hit();addCash(randi(2,10)*1000,'📦',P.g.position);}}
// ---------- explosions ----------
function explosion(p,rad,dmg,loud){SFX.boom(rad>6);addShake(clamp(1.4-p.distanceTo(player.pos)/60,0.1,1.2));for(let i=0;i<22;i++)spawnFx('fire',p.clone().add(new THREE.Vector3(rand(-1,1),rand(0,1.5),rand(-1,1))),new THREE.Vector3(rand(-7,7),rand(2,10),rand(-7,7)),rand(0.5,1));
 for(let i=0;i<16;i++)spawnFx('smoke',p.clone().add(new THREE.Vector3(rand(-2,2),rand(0,2),rand(-2,2))),new THREE.Vector3(rand(-3,3),rand(2,6),rand(-3,3)),rand(1.5,3));for(let i=0;i<18;i++)spawnFx('debris',p.clone(),new THREE.Vector3(rand(-12,12),rand(6,16),rand(-12,12)),1.6);
 for(let i=0;i<10;i++)spawnFx('spark',p.clone(),new THREE.Vector3(rand(-15,15),rand(5,15),rand(-15,15)),0.8);shockRing(p);const bl=boomLights.find(b=>b.t<=0)||boomLights[0];bl.l.position.copy(p);bl.l.position.y+=2;bl.t=0.6;
 for(const e of PEOPLE){if(e.dead)continue;const d=Math.hypot(e.x-p.x,e.z-p.z,(e.y+1)-p.y);if(d<rad){hurtPerson(e,dmg*(1-d/rad),true,p);}}
 for(const A of ANIMALS){if(A.dead)continue;const d=Math.hypot(A.x-p.x,A.z-p.z,A.y+A.S.hy-p.y);if(d<rad)hurtAnimal(A,dmg*(1-d/rad));}
 for(const V of VEH){if(V.dead||V.type==='glider')continue;const d=Math.hypot(V.x-p.x,V.z-p.z,V.y+1-p.y);if(d<rad+1){V.hp-=dmg*(1-d/(rad+1))*0.9*atkMul();if(V.S.cls==='ground'){V.vy=8;V.y+=0.2;V.air=0.01;}if(V.hp<=0)destroyVeh(V);}}
 for(const P of PROPS){if(P.dead)continue;const d=Math.hypot(P.x-p.x,P.z-p.z);if(d<rad&&d>0.3)setTimeout(()=>killProp(P),120);}
 if(typeof RIVAL!=='undefined'&&RIVAL.P&&!RIVAL.dead){const dr=Math.max(0,Math.hypot(RIVAL.x-p.x,RIVAL.z-p.z,RIVAL.y+1.1*RIVAL.S-p.y)-0.8*RIVAL.S);if(dr<rad)hurtRival(dmg*(1-dr/rad));}
 const d=player.pos.distanceTo(p);if(d<rad)damagePlayer(dmg*(1-d/rad)*0.7,true);if(loud&&!rivalQuiet())crime(1,p,true);}
function destroyVeh(V){if(V.dead)return;V.dead=true;V.hp=0;if(V.driver==='player')exitVehicle(true);if(V.ai){ejectAI(V);}V.g.traverse(o=>{if(o.isMesh&&!o.userData.om){o.userData.om=o.material;o.material=WRECK_M;}});V.spd=0;V.respawn=V.temp?8:30;if(V.type==='police'){const b=V.armored?30000:12000;G.lastBounty=b;addCash(b,V.armored?'🛡️':'🚓',new THREE.Vector3(V.x,V.y+2,V.z));toast(V.armored?'🛡️ 기갑 장갑차 파괴! +₩30,000':'🚓 경찰차 파괴! +₩12,000',1.6);}explosion(new THREE.Vector3(V.x,V.y+1,V.z),8,90,false);crime(1,V.g.position,true);}
function respawnVeh(V){V.dead=false;V.hp=100;V.fuel=100;V.g.traverse(o=>{if(o.isMesh&&o.userData.om){o.material=o.userData.om;o.userData.om=null;}});V.x=V.home.x;V.z=V.home.z;V.h=V.home.h;V.y=getSurfaceHeight(V.x,V.z);V.vy=0;V.spd=0;}
// ---------- people (friends, citizens, police) ----------
const PEOPLE=[];
function addPerson(kind,P,x,z,o){const e=Object.assign({kind,P,x,z,y:getSurfaceHeight(x,z),h:rand(0,TAU),hp:kind==='cop'?100:60,vy:0,speed:0,t:rand(0,3),tx:x,tz:z,home:[x,z],anim:'idle',dead:false,fire:0},o||{});P.g.position.set(x,e.y,z);scene.add(P.g);PEOPLE.push(e);return e;}
// ---------- 선물 대상 친구 NPC 머리 위 이름표 (일반 시민과 구별) ----------
const NAMEPLATES=[];
// 인물 완전 제거: scene·PEOPLE·COPS·NAMEPLATES 에서 빼고 skeleton/복제 material/무기 mesh 자원 해제
function removePerson(e){if(e.removed)return;e.removed=true;if(e.P.g.parent)e.P.g.parent.remove(e.P.g);disposeHuman(e.P);disposeExtras(e);
 if(e.weap)e.weap.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&o.material.map.isCanvasTexture)o.material.map.dispose();o.material.dispose();}});
 if(e.plate){if(e.plate.material.map)e.plate.material.map.dispose();e.plate.material.dispose();}
 for(const a of[PEOPLE,COPS,NAMEPLATES]){const i=a.indexOf(e);if(i>=0)a.splice(i,1);}}
function drawNameplate(e){const done=!!e.delivered;const c=document.createElement('canvas');const W=512,H=160;c.width=W;c.height=H;const x=c.getContext('2d');
 const label=(done?'✅ ':'🎁 ')+e.name;x.font='900 78px "Noto Sans CJK KR","NanumGothic",sans-serif';const tw=x.measureText(label).width;
 const pw=Math.min(W-12,tw+70),ph=116,px=(W-pw)/2,py=(H-ph)/2,rr=ph/2;
 x.beginPath();x.moveTo(px+rr,py);x.arcTo(px+pw,py,px+pw,py+ph,rr);x.arcTo(px+pw,py+ph,px,py+ph,rr);x.arcTo(px,py+ph,px,py,rr);x.arcTo(px,py,px+pw,py,rr);x.closePath();
 if(done){x.fillStyle='rgba(14,40,26,.82)';}else{const g=x.createLinearGradient(0,py,0,py+ph);g.addColorStop(0,'rgba(48,22,8,.94)');g.addColorStop(1,'rgba(18,8,14,.94)');x.fillStyle=g;}
 x.shadowColor=done?'rgba(80,220,120,.55)':'rgba(255,190,40,.95)';x.shadowBlur=done?10:26;x.fill();
 x.shadowBlur=0;x.lineWidth=done?7:10;x.strokeStyle=done?'#5fdc86':'#ffd23f';x.stroke();
 x.lineWidth=3;x.strokeStyle=done?'rgba(200,255,215,.6)':'#fff3b0';x.stroke();
 x.font='900 78px "Noto Sans CJK KR","NanumGothic",sans-serif';x.textAlign='center';x.textBaseline='middle';
 x.lineJoin='round';x.lineWidth=8;x.strokeStyle=done?'rgba(0,20,8,.9)':'rgba(30,10,0,.95)';x.strokeText(label,W/2,H/2+4);
 x.fillStyle=done?'#b9f5c9':'#ffe27a';x.fillText(label,W/2,H/2+4);
 const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;return {t,aspect:1};}
function addNameplate(e){const bb=new THREE.Box3().setFromObject(e.P.g);const top=(isFinite(bb.max.y)?bb.max.y-e.P.g.position.y:2.4);
 const {t}=drawNameplate(e);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:true}));
 const hgt=1.25;sp.scale.set(hgt*512/160,hgt,1);sp.position.set(0,Math.max(top,2.2)+0.95,0);sp.renderOrder=5;e.P.g.add(sp);
 e.plate=sp;e.plateBaseY=sp.position.y;e.plateDone=!!e.delivered;NAMEPLATES.push(e);}
function updNameplates(){for(const e of NAMEPLATES){if(!!e.delivered!==e.plateDone){e.plateDone=!!e.delivered;const old=e.plate.material.map;e.plate.material.map=drawNameplate(e).t;e.plate.material.needsUpdate=true;if(old)old.dispose();}
  const d=Math.hypot(e.x-player.pos.x,e.z-player.pos.z);e.plate.visible=!e.dead&&d<140;const k=1+Math.min(1.6,d/45)*0.75;const hgt=1.25*k;e.plate.scale.set(hgt*512/160,hgt,1);
  if(!e.delivered){e.plate.position.y=e.plateBaseY+Math.sin(G.now*3+e.x)*0.06;}else e.plate.position.y=e.plateBaseY;}
}
const FRIENDS=[];const FRIEND_POS={'혜빈':[10,14],'세자':[-14,-12],'편집장':[60,52],'테랩핑':[150,52],'테프롬프':[-70,-14],'테아키':[-125,-75],'큐레이터':[95,-14],'교관':[10,-120],'감찰관':[60,-20],'테빌더':[140,-12]};
// ---------- 맵 전역 배치 도우미 (건물·호수 회피, 지형 높이 안착) ----------
function validSpot(x,z,pad){pad=pad||2;if(Math.abs(x)>488||Math.abs(z)>488)return false;if(Math.hypot(x+130,z+100)<35)return false;if(Math.hypot(x-320,z-300)<22)return false;
 for(const b of BUILD){if(x>b.x0-pad&&x<b.x1+pad&&z>b.z0-pad&&z<b.z1+pad)return false;}return true;}
function nudgeSpot(x,z,pad){if(validSpot(x,z,pad))return [x,z];for(let r=2;r<40;r+=2)for(let k=0;k<8;k++){const a=k/8*TAU,nx=x+Math.cos(a)*r,nz=z+Math.sin(a)*r;if(validSpot(nx,nz,pad))return [nx,nz];}return [x,z];}
function zoneSpot(zone){for(let i=0;i<60;i++){let x,z;
 if(zone==='city'){x=rand(-215,215);z=rand(-205,205);}
 else if(zone==='forest'){const t=TREES[Math.floor(Math.random()*TREES.length)];x=t[0]+rand(-5,5);z=t[1]+rand(-5,5);if(Math.abs(x)<235&&Math.abs(z)<220)continue;if(Math.hypot(x-MT.x,z-MT.z)<MT.R)continue;}
 else if(zone==='peak'){const a=rand(0,TAU),r=rand(2,MT.plat-2);x=MT.x+Math.cos(a)*r;z=MT.z+Math.sin(a)*r;}
 else {const a=rand(0,TAU),r=rand(MT.plat+4,MT.R*0.85);x=MT.x+Math.cos(a)*r;z=MT.z+Math.sin(a)*r;}
 if(validSpot(x,z,2))return [x,z];}
 return [rand(-150,150),rand(-150,150)];}
for(const n in FRIEND_POS){const [x,z]=FRIEND_POS[n];const e=addPerson('friend',makeChar(n),x,z,{name:n,delivered:false,zone:'city'});FRIENDS.push(e);addNameplate(e);}
// 추가 선물 대상 20명: 외곽 거리·숲·산비탈·산 정상까지 전역 분산
const FRIEND_EXTRA=[['테폴리',200,180,'out'],['테심판',-210,170,'out'],['시황관',232,-152,'out'],['카피봇',-222,-190,'out'],['앨범단장',300,60,'out'],['군기사령관',-320,40,'out'],
 ['숲지기 루루',380,250,'forest'],['나무꾼 곰돌',-380,320,'forest'],['요정 미미',420,-120,'forest'],['사냥꾼 칸',-400,-60,'forest'],['순록지기',150,420,'forest'],['눈사람 뽀득',-150,430,'forest'],['썰매꾼 토토',350,-400,'forest'],['산타 견습생',-450,-420,'forest'],
 ['산악대장',MT.x-70,MT.z+50,'mt'],['스키 강사',MT.x+40,MT.z-80,'mt'],['등반가 하나',MT.x-100,MT.z-60,'mt'],['산장지기',MT.x+60,MT.z+95,'mt'],
 ['정상의 현자',MT.x+5,MT.z+6,'peak'],['별지기',MT.x-6,MT.z-4,'peak']];
const FCOL=[0xc81e3a,0x1e6bc8,0x2a9d4a,0xe08a1e,0x7a3ac8,0x0e8a8a,0xd04a9a,0x3a3a3a,0xb8860b,0x5a8ac8];
FRIEND_EXTRA.forEach(([n,x0,z0,zn],i)=>{const [x,z]=nudgeSpot(x0,z0,2.5);const P=makeHuman({tpl:i%2?'cit_f':'cit_m',scale:1.0,recolor:{coat:FCOL[i%FCOL.length],hat:FCOL[(i+3)%FCOL.length],scarf:FCOL[(i+5)%FCOL.length],pants:0x222233}});
 const e=addPerson('friend',P,x,z,{name:n,delivered:false,zone:zn});FRIENDS.push(e);addNameplate(e);});
const FRIEND_GOAL=FRIENDS.length;

function routePt(){const s=pick([[0,1],[1,0]]);const t=rand(-200,200);const off=pick([-10,10]);return s[0]?[t,off]:[off,t];}
// 시민 10배 증원(22→220): 도심 보행 90 + 숲 60 + 산비탈 55 + 산 정상 15
for(let i=0;i<90;i++){const [x,z]=routePt();const e=addPerson('cit',makeCitizen(),x,z,{zone:'city'});const [tx_,tz]=routePt();e.tx=tx_;e.tz=tz;}
for(const [zn,n] of [['forest',60],['mt',55],['peak',15]])for(let i=0;i<n;i++){const [x,z]=zoneSpot(zn);addPerson('cit',makeCitizen(),x,z,{zone:zn});}
// 사람에 붙은 개별 생성물(무기·진영 장비·배지·오라·이름표) 완전 해제
function disposeExtras(e){const dm=m=>{if(!m)return;if(m.map&&m.map.isCanvasTexture)m.map.dispose();m.dispose();};const kill=o=>o.traverse(c=>{if(c.geometry&&!c.isSkinnedMesh)c.geometry.dispose();if(c.material&&!c.isSkinnedMesh)dm(c.material);});
 if(e.weap)kill(e.weap);e.P.g.traverse(c=>{if(c.userData.part){if(c.geometry)c.geometry.dispose();if(c.material)dm(c.material);}});if(e.info){e.infoTex&&e.infoTex.dispose();e.info.material.dispose();}if(e.allyAura){e.allyAura.geometry.dispose();e.allyAura.material.dispose();}if(e.plate){dm(e.plate.material);}}
const COPS=[];function spawnCop(x,z,spawned){const e=addPerson('cop',makeCop(),x,z);if(spawned)e.spawned=true;e.weap=weaponMesh('pistol');e.P.arms[1].grip.add(e.weap);e.weap.rotation.x=-Math.PI/2;COPS.push(e);if(spawned&&typeof applyCopTier==='function')applyCopTier(e);return e;}
[[30,10],[-30,-10],[80,-20],[70,-30],[0,40],[-40,40]].forEach(p=>spawnCop(p[0],p[1]));
function hurtPerson(e,dmg,boom,from){if(e.dead)return;if(e.ally){allyHurt(e,dmg*atkMul());return;}if(e.kind==='friend'){e.anim='fall';e.t=1.5;e.knock=1.5;SFX.hurt();return;}e.hp-=dmg*atkMul()*(e.take||1);e.panic=10;SFX.hit();hitMark();for(let i=0;i<5;i++)spawnFx('spark',new THREE.Vector3(e.x,e.y+1.3,e.z),new THREE.Vector3(rand(-2,2),rand(1,3),rand(-2,2)),0.4,0xff3030);
 if(from){const dx=e.x-from.x,dz=e.z-from.z,d=Math.hypot(dx,dz)||1;e.kx=dx/d*(boom?14:5);e.kz=dz/d*(boom?14:5);if(boom)e.vy=7;}
 if(e.hp<=0){e.dead=true;e.anim='fall';e.respawn=25;if(e.kind==='cop'){const b=e.bounty||5000;G.lastBounty=b;addCash(b,e.icon||'👮',new THREE.Vector3(e.x,e.y+2,e.z));toast((e.label||'👮 경찰')+' 제압! +'+fmt(b),1.6);}}
 crime(e.kind==='cop'?2:1,new THREE.Vector3(e.x,e.y,e.z),boom,e.kind==='cop');}
let PFRAME=0;function updPeople(dt0){const pp=player.pos;PFRAME++;for(let pi=0;pi<PEOPLE.length;pi++){const e=PEOPLE[pi];let dt=dt0;const P=e.P;if(e.inVeh){P.g.visible=false;continue;}const dpl=Math.hypot(e.x-pp.x,e.z-pp.z);
 // 원거리(>120m) 시민·친구: 4프레임마다 누적 dt 로 갱신 + 렌더 생략 (모바일 성능)
 if(dpl>NPCVD()&&!e.ally&&(e.kind!=='cop'||!G.wanted)&&!e.dead){e.acc=(e.acc||0)+dt0;if((PFRAME+pi)%4){P.g.visible=false;continue;}dt=e.acc;e.acc=0;}
 P.g.visible=true;
 if(e.dead){e.respawn-=dt;e.anim='fall';if(e.respawn<=0){e.dead=false;e.hp=e.kind==='cop'?(e.maxHp||100):60;const [x,z]=e.kind==='cit'&&e.zone==='city'?routePt():e.home;e.x=x;e.z=z;e.anim='idle';if(e.kind==='cop'&&COPS.length>6+G.wanted*2){e.remove=true;}}}
 else if(e.knock>0){e.knock-=dt;e.anim='fall';}
 else if(e.busy>0){e.busy-=dt;}
 else{let spd=0;if(e.ally){spd=allyThink(e,dt,dpl);}else if(e.kind==='friend'){e.t-=dt;if(e.t<=0){e.t=rand(3,7);e.tx=e.home[0]+rand(-5,5);e.tz=e.home[1]+rand(-5,5);}const d=Math.hypot(e.tx-e.x,e.tz-e.z);if(d>0.6)spd=1.4;if(dpl<6){e.h=Math.atan2(pp.x-e.x,pp.z-e.z);spd=0;}}
  else if(e.kind==='cit'&&e.zone!=='city'&&!(e.panic>0)){e.t-=dt;if(e.t<=0||Math.hypot(e.tx-e.x,e.tz-e.z)<1){e.t=rand(4,10);e.tx=e.home[0]+rand(-12,12);e.tz=e.home[1]+rand(-12,12);}spd=Math.hypot(e.tx-e.x,e.tz-e.z)>1?1.3:0;}
  else if(e.kind==='cit'){if(e.panic>0){e.panic-=dt;spd=6;const a=Math.atan2(e.x-pp.x,e.z-pp.z);e.tx=e.x+Math.sin(a)*10;e.tz=e.z+Math.cos(a)*10;}else{spd=1.6;if(Math.hypot(e.tx-e.x,e.tz-e.z)<2){const [a,b]=routePt();e.tx=a;e.tz=b;}}}
  else if(e.kind==='cop'){if(G.wanted>0&&!G.jailed&&!copFriendly(e)){const seen=e.sees;const tx_=seen?pp.x:SEARCH.x,tz=seen?pp.z:SEARCH.z;e.tx=tx_;e.tz=tz;const d=Math.hypot(tx_-e.x,tz-e.z);spd=d>(seen?9:3)?4.7*(e.spdM||1):0;
    if(seen&&dpl<32&&player.state!=='jail'&&!(G.immuneT>0)){e.fire-=dt;e.aim=true;if(e.fire<=0){e.fire=rand(0.6,1.3)/(1+G.wanted*0.15)/(e.rof||1);const hitP=Math.random()<clamp(0.55-dpl*0.012+G.wanted*0.04,0.1,0.75);tracer(_mz.set(e.x,e.y+1.45+(e.hover||0),e.z),_tgt.set(pp.x+(hitP?0:rand(-2,2)),pp.y+1.2+(hitP?0:rand(-1,1)),pp.z+(hitP?0:rand(-2,2))),e.tcol||0xff8080);SFX.shot('pistol');if(hitP)copHitPlayer(e);}}else e.aim=false;
    if(dpl<1.9&&player.state==='foot'&&player.spd<2.2&&!(G.immuneT>0)){G.arrestNear=true;}}
   else{e.aim=false;e.t-=dt;if(e.t<=0||Math.hypot(e.tx-e.x,e.tz-e.z)<1.5){e.t=rand(4,9);e.tx=e.home[0]+rand(-15,15);e.tz=e.home[1]+rand(-15,15);}spd=1.5;}}
  if(spd>0){const a=Math.atan2(e.tx-e.x,e.tz-e.z);e.h=lerpAng(e.h,a,dt*6);e.x+=Math.sin(e.h)*spd*dt;e.z+=Math.cos(e.h)*spd*dt;e.hitWall=false;collide(e,0.45,e.y);if(e.hitWall&&e.kind==='cit'){const [a2,b2]=e.zone==='city'?routePt():[e.home[0],e.home[1]];e.tx=a2;e.tz=b2;}}
  e.speed=spd;e.anim=e.koT>0?'fall':e.punchT>0?'hug':e.aim?'aim':spd>4?'run':spd>0.3?'walk':(e.cheer>0?'cheer':'idle');if(e.cheer>0)e.cheer-=dt;}
 if(e.kx){e.x+=e.kx*dt;e.z+=e.kz*dt;e.kx*=1-dt*4;e.kz*=1-dt*4;if(Math.abs(e.kx)<0.1)e.kx=e.kz=0;collide(e,0.45,e.y);}
 const g=getSurfaceHeight(e.x,e.z,e.y+0.5);if(e.y>g+0.05||e.vy>0){e.vy-=20*dt;e.y+=e.vy*dt;if(e.y<g){e.y=g;e.vy=0;}}else e.y=g;
 const far=NPCVD();const vis=dpl<45||(dpl<far&&inView(e.x,e.y+1,e.z,2.6));P.g.visible=vis;
  if(vis){const sh=dpl<(HIGH?42:24);if(P.shadowOn!==sh){P.shadowOn=sh;for(const m of P.meshes)m.castShadow=sh;}P.anim=e.anim;poseHuman(P,dt,{speed:e.speed});}P.g.position.set(e.x,e.y+(e.hover?e.hover+Math.sin(G.now*2+e.x)*0.3:0),e.z);P.g.rotation.y=e.h;}
 if(G.arrestNear){G.arrestT=(G.arrestT||0)+dt0;if(G.arrestT>2.0&&!G.jailed)busted();}else if(G.arrestT>0)G.arrestT=Math.max(0,G.arrestT-dt0*1.5);G.arrestNear=false;
 updNameplates();for(let i=PEOPLE.length-1;i>=0;i--)if(PEOPLE[i].remove)removePerson(PEOPLE[i]);}
function lerpAng(a,b,t){return a+angDiff(b,a)*Math.min(1,t);}
// ---------- WANTED / POLICE ----------
const SEARCH={x:0,z:0,r:0};G.cool=0;
function coneSees(x,z,h,range,half,px,pz){const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz);if(d>range)return false;return Math.abs(angDiff(Math.atan2(dx,dz),h))<half;}
function witnessed(p){for(const e of COPS){if(e.dead||copFriendly(e))continue;if(coneSees(e.x,e.z,e.h,28,0.58,p.x,p.z))return true;}for(const V of VEH){if(V.type==='police'&&V.ai&&!V.dead&&coneSees(V.x,V.z,V.h,36,0.5,p.x,p.z))return true;}return false;}
function crime(lvl,p,loud,copAttack){if(G.jailed)return;let seen=witnessed(player.pos)||witnessed(p);if(!seen&&loud){for(const e of COPS){if(!e.dead&&!copFriendly(e)&&Math.hypot(e.x-p.x,e.z-p.z)<70){seen=true;break;}}}
 if(!seen&&copAttack)seen=true;if(!seen)return;const before=G.wanted;G.wanted=Math.min(5,Math.max(G.wanted,lvl)+(G.wanted>0?(G.heat=(G.heat||0)+lvl)>=4?(G.heat=0,1):0:0));if(G.wanted<1)G.wanted=1;
 SEARCH.x=player.pos.x;SEARCH.z=player.pos.z;G.cool=0;if(G.wanted>before){toast('🚨 수배 ★'+G.wanted+' — 경찰이 쫓아옵니다!',1.8);}}
const CRUISERS=[];
// 플레이어(또는 카메라)가 바라보는 앞쪽 시야 안에 증원이 갑자기 튀어나오지 않도록 검사
function spawnInFront(x,z){const pp=player.pos;const fh=player.veh?player.veh.h:player.h;const a=Math.atan2(x-pp.x,z-pp.z);return Math.abs(angDiff(a,fh))<1.15||Math.abs(angDiff(a,camYaw+Math.PI))<1.0;}
function updWanted(dt){const pp=player.pos;SEARCH.r=G.wanted?50+G.wanted*25:0;let seen=false;
 for(const e of COPS){e.sees=!e.dead&&!copFriendly(e)&&coneSees(e.x,e.z,e.h,28,0.58,pp.x,pp.z);if(G.wanted&&!e.dead&&!copFriendly(e)&&Math.hypot(e.x-pp.x,e.z-pp.z)<6.5)e.sees=true;if(e.sees)seen=true;}
 for(const V of CRUISERS){if(!V.dead&&coneSees(V.x,V.z,V.h,36,0.5,pp.x,pp.z))seen=true;}
 if(G.wanted>0&&!G.jailed){if(seen){SEARCH.x=pp.x;SEARCH.z=pp.z;G.cool=0;}else{G.cool+=dt*(Math.hypot(pp.x-SEARCH.x,pp.z-SEARCH.z)>SEARCH.r?1:0.6);if(G.cool>=5.5){G.wanted=0;G.cool=0;banner('수배 해제!','경찰의 수색 영역을 벗어났사옵니다 +₩10,000','#7dff8a',2.2);addCash(10000);}}
  // reinforce: officers
  const want=4+G.wanted*2;let aliveC=0;for(const c of COPS)if(!c.dead)aliveC++;if(aliveC<want&&Math.random()<dt*0.8){const a=rand(0,TAU),r=rand(85,120);const x=clamp(pp.x+Math.cos(a)*r,-480,480),z=clamp(pp.z+Math.sin(a)*r,-480,480);if(COPS.length<20&&terrain(x,z)<20&&!spawnInFront(x,z))spawnCop(x,z,true);}
  const wc=G.wanted>=2?Math.min(4,G.wanted-1):0;let aliveW=0;for(const c of CRUISERS)if(!c.dead)aliveW++;if(aliveW<wc&&Math.random()<dt*0.5){const a=rand(0,TAU);const x=clamp(pp.x+Math.cos(a)*140,-480,480),z=clamp(pp.z+Math.sin(a)*140,-480,480);if(terrain(x,z)<5&&!spawnInFront(x,z)){const V=buildVehicle('police',x,z,0);V.temp=true;V.ai={chase:true,cop:true};V.aiIn={f:0,s:0};V.driver='ai';V.h=Math.atan2(pp.x-x,pp.z-z);CRUISERS.push(V);if(copTierNow()>=3)makeArmoredCar(V);}}}
 cullSpawned(dt);
 for(const V of CRUISERS){if(V.dead||!V.ai)continue;const tx_=seen?pp.x:SEARCH.x,tz=seen?pp.z:SEARCH.z;if(G.wanted===0||G.jailed){V.aiIn.f=0.3;V.aiIn.s=0;continue;}const a=Math.atan2(tx_-V.x,tz-V.z);const da=angDiff(a,V.h);const d=Math.hypot(tx_-V.x,tz-V.z);
  V.aiIn.s=clamp(-da*2,-1,1);V.aiIn.f=d>8?(Math.abs(V.spd)>30?-0.4:0.8):0.2;if(V.hitWall){V.stuck=(V.stuck||0)+dt;}if(V.stuck>1.5){V.aiIn.f=-1;V.stuck-=dt*2;}
  const pd=Math.hypot(pp.x-V.x,pp.z-V.z);if(pd<3.2&&Math.abs(V.spd)>8){if(player.state==='foot'){damagePlayer(Math.abs(V.spd)*0.8,true);player.vy=6;}else if(player.veh){player.veh.spd*=0.4;player.veh.hp-=8;addShake(0.4);}V.spd*=0.3;}
  if(G.wanted>=3&&pd<30&&seen){V.fire=(V.fire||0)-dt;if(V.fire<=0){V.fire=0.5;tracer(_mz.set(V.x,V.y+1.5,V.z),_tgt.set(pp.x+rand(-1.5,1.5),pp.y+1.2,pp.z+rand(-1.5,1.5)),0xff8080);SFX.shot('rifle');if(Math.random()<0.35)damagePlayer(5);}}}
 // pedestrians hit by player vehicle
 if(player.veh&&Math.abs(player.veh.spd)>6){for(const e of PEOPLE){if(e.dead||e.inVeh)continue;if(Math.hypot(e.x-player.veh.x,e.z-player.veh.z)<player.veh.S.r+0.3){hurtPerson(e,Math.abs(player.veh.spd)*3,true,player.veh.g.position);e.vy=6;}}}}
// ---------- 수명 관리: 수배 중 생성된 경찰·순찰차·탈취로 튀어나온 인물이 영원히 남아 프레임을 갉아먹지 않도록 정리 ----------
function cullSpawned(dt){const pp=player.pos;
 for(let i=VEH.length-1;i>=0;i--){const V=VEH[i];if(V.driver==='player'){V.idleT=0;continue;}if(!V.temp||V.removed)continue;const d=Math.hypot(V.x-pp.x,V.z-pp.z);
  if(V.ai&&G.wanted>0&&!G.jailed&&!V.dead){V.idleT=0;if(d>300)removeVehicle(V);continue;}
  V.idleT=(V.idleT||0)+dt;if((V.idleT>10&&d>40&&!inView(V.x,V.y+1,V.z,4))||V.idleT>45)removeVehicle(V);}
 for(let i=PEOPLE.length-1;i>=0;i--){const e=PEOPLE[i];if(!e.spawned||e.remove||e.removed||e.inVeh||e.ally)continue;e.life=(e.life||0)+dt;const d=Math.hypot(e.x-pp.x,e.z-pp.z);
  if(e.kind==='cop'){if(G.wanted>0&&!G.jailed){if(d>320)e.remove=true;}else{e.idleT=(e.idleT||0)+dt;if((e.idleT>8&&d>35&&!inView(e.x,e.y+1,e.z,2.5))||e.idleT>40)e.remove=true;}
   if(e.dead&&e.respawn<19)e.remove=true;}
  else if(e.life>20&&(d>60||!inView(e.x,e.y+1,e.z,2.5)))e.remove=true;}}
function ejectAI(V){if(!V.aiPerson){const e=addPerson(V.type==='police'?'cop':'cit',V.type==='police'?makeCop():makeCitizen(),V.x+2,V.z);e.spawned=true;if(e.kind==='cop')COPS.push(e);V.aiPerson=e;}const e=V.aiPerson;e.inVeh=false;e.x=V.x+Math.cos(V.h)*2.2;e.z=V.z-Math.sin(V.h)*2.2;e.vy=4;e.knock=1.2;e.panic=8;V.ai=null;V.driver=null;V.aiPerson=null;const ci=CRUISERS.indexOf(V);if(ci>=0)CRUISERS.splice(ci,1);}
// ---------- BUSTED / JAIL ----------
function busted(){G.arrestT=0;if(player.veh)exitVehicle(false);banner('체포됨! BUSTED','경찰서 유치장으로 연행되었사옵니다','#4aa3ff',2.4);G.wanted=0;G.cool=0;G.jailed=true;player.state='jail';player.pos.set(JAIL.x,0.3,JAIL.z-0.5);player.vy=0;player.hp=100;G.hp=100;
 JAIL.barsHP=100;JAIL.bars.visible=true;JAIL.col.top=4.4;$('jail').style.display='flex';updJailUI();for(const V of CRUISERS)if(V.ai)V.ai.chase=false;}
function updJailUI(){$('jailT').textContent='🔒 경찰서 유치장 — 창살 HP '+Math.max(0,Math.round(JAIL.barsHP))+'%';$('jBail').textContent=G.cash>=20000?'💰 보석금 내고 출소 (₩20,000)':'💰 무일푼 — 무료 석방';}
function hitBars(){if(!G.jailed)return;player.pryT=0.5;JAIL.barsHP-=9;SFX.clang();addShake(0.15);for(let i=0;i<8;i++)spawnFx('spark',new THREE.Vector3(JAIL.x+rand(-2,2),rand(0.8,2.5),JAIL.z+JAIL.d/2),new THREE.Vector3(rand(-3,3),rand(1,4),rand(1,4)),0.5);updJailUI();
 if(JAIL.barsHP<=0){JAIL.bars.visible=false;JAIL.col.top=-1;G.jailed=false;player.state='foot';$('jail').style.display='none';for(let i=0;i<20;i++)spawnFx('debris',new THREE.Vector3(JAIL.x,1.5,JAIL.z+JAIL.d/2),new THREE.Vector3(rand(-6,6),rand(2,6),rand(2,8)),1.2,0x888888);
  banner('탈옥!','🏃 탈옥 성공! 10초간 체포 면제 — 도주하시오!','#ff4d6d',2.5);G.wanted=2;SEARCH.x=JAIL.x;SEARCH.z=JAIL.z;G.cool=0;jailbreakEscape();}}
function payBail(){if(!G.jailed)return;const fee=Math.min(20000,G.cash);G.cash-=fee;SFX.cash();JAIL.bars.visible=false;JAIL.col.top=-1;G.jailed=false;player.state='foot';$('jail').style.display='none';player.pos.set(JAIL.x,0,JAIL.z+JAIL.d/2+3);
 toast(fee?'보석금 '+fmt(fee)+' 납부 — 출소하셨사옵니다':'무일푼이라 그냥 석방되셨사옵니다',2.2);setTimeout(()=>{if(!G.jailed){JAIL.bars.visible=true;JAIL.col.top=4.4;}},4000);}
$('jBreak').addEventListener('pointerdown',e=>{e.stopPropagation();hitBars();});$('jBail').addEventListener('pointerdown',e=>{e.stopPropagation();payBail();});
// ---------- WEAPONS ----------
const WEAP=[{id:'bat',n:'지팡이 사탕 배트',ic:'🍭',rate:0.5},{id:'pistol',n:'권총',ic:'🔫',rate:0.22,dmg:28,spread:0.01,range:120},{id:'shotgun',n:'샷건',ic:'💥',rate:0.85,dmg:14,pel:9,spread:0.08,range:45},
 {id:'rifle',n:'돌격소총',ic:'🎯',rate:0.09,dmg:20,spread:0.025,range:150,auto:true},{id:'rpg',n:'바주카',ic:'🚀',rate:1.3},{id:'grenade',n:'눈폭탄 수류탄',ic:'💣',rate:0.9}];
G.ammo={bat:Infinity,pistol:72,shotgun:0,rifle:0,rpg:0,grenade:0};G.weapon=1;
G.owned={bat:true,pistol:true,shotgun:false,rifle:false,rpg:false,grenade:false};let fireCD=0;
const PROJ=[];
function hitMark(){const h=$('hit');h.style.opacity=1;h.style.transition='none';requestAnimationFrame(()=>{h.style.transition='opacity .3s';h.style.opacity=0;});}
function rayTargets(o,d,range){let best=null,bt=range;const test=(c,r,obj,kind)=>{const ox=c.x-o.x,oy=c.y-o.y,oz=c.z-o.z;const t=ox*d.x+oy*d.y+oz*d.z;if(t<0.5||t>bt)return;const px=o.x+d.x*t-c.x,py=o.y+d.y*t-c.y,pz=o.z+d.z*t-c.z;if(px*px+py*py+pz*pz<r*r){bt=t;best={obj,kind,t};}};
 const c=new THREE.Vector3();for(const e of PEOPLE){if(e.dead||e.inVeh)continue;c.set(e.x,e.y+1.1,e.z);test(c,0.65,e,'p');}for(const V of VEH){if(V.dead||V===player.veh||V.type==='glider'||V.S.cls==='ski')continue;c.set(V.x,V.y+1,V.z);test(c,V.S.r*0.75,V,'v');}
 for(const P of PROPS){if(P.dead)continue;c.set(P.x,P.y,P.z);test(c,0.75,P,'prop');}
 if(typeof RIVAL!=='undefined'&&RIVAL.P&&!RIVAL.dead){c.set(RIVAL.x,RIVAL.y+1.1*RIVAL.S,RIVAL.z);test(c,0.85*RIVAL.S,RIVAL,'r');}
 if(typeof ANIMALS!=='undefined')for(const A of ANIMALS){if(A.dead)continue;c.set(A.x,A.y+A.S.hy,A.z);test(c,A.S.r,A,'a');}
 // ground / buildings march
 for(let t=1;t<bt;t+=1.5){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(y<terrain(x,z)){bt=t;best={kind:'ground',t};break;}let hitB=false;for(const b of nearCols(x,z)){if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y<b.top&&y>(b.bottom||-1)){hitB=true;break;}}if(hitB){bt=t;best={kind:'wall',t};break;}}
 return best;}
// 조준 광선: 카메라에서 화면상 조준점(+)의 NDC 좌표 (AIM.x, AIM.y) 를 지나는 방향 (화면 중앙 (0,0) 이 아님)
function aimRayDir(){camera.updateMatrixWorld();const v=new THREE.Vector3(AIM.x,AIM.y,0.5).unproject(camera).sub(camera.position);return v.lengthSq()>1e-8?v.normalize():camera.getWorldDirection(new THREE.Vector3());}
function aimDir(){const d=aimRayDir();if(IS_TOUCH||G.autoAim){let best=null,ba=0.2;for(const e of PEOPLE){if(e.dead||e.kind==='friend'||e.inVeh)continue;const v=new THREE.Vector3(e.x-camera.position.x,e.y+1.1-camera.position.y,e.z-camera.position.z);const L=v.length();if(L>60)continue;v.normalize();const a=Math.acos(clamp(v.dot(d),-1,1));if(a<ba&&(e.kind==='cop'||G.wanted>0||e.kind==='cit')){ba=a;best=v;}}if(typeof RIVAL!=='undefined'&&RIVAL.P&&!RIVAL.dead){const v=new THREE.Vector3(RIVAL.x-camera.position.x,RIVAL.y+1.1*RIVAL.S-camera.position.y,RIVAL.z-camera.position.z);if(v.length()<70){v.normalize();const a=Math.acos(clamp(v.dot(d),-1,1));if(a<0.3&&a<ba+0.1){ba=a;best=v;}}}if(best&&ba<0.3)return best;}return d;}
function fireWeapon(){if(fireCD>0||player.state!=='foot')return;const W=WEAP[G.weapon];if(G.ammo[W.id]<=0){toast('탄약이 없사옵니다 — 상점(B/E)에서 보급하시옵소서',1.2);fireCD=0.4;return;}fireCD=W.rate;if(W.id!=='bat')G.ammo[W.id]--;player.aimT=1.2;player.recoil=W.id==='shotgun'||W.id==='rpg'?1:0.6;if(W.id==='grenade')player.throwT=0.4;
 const dir=aimDir();player.h=Math.atan2(dir.x,dir.z);const mz=player.pos.clone().add(new THREE.Vector3(Math.sin(player.h)*0.7,1.5,Math.cos(player.h)*0.7));
 const camAim=camera.position.clone();const aimHit=rayTargets(camAim,dir,200);const aimPt=camAim.clone().addScaledVector(dir,aimHit?Math.max(aimHit.t,3):200);
 if(W.id==='bat'){player.swingT=0.35;SFX.shot('bat');for(const e of PEOPLE){if(e.dead||e.inVeh)continue;const dx=e.x-player.pos.x,dz=e.z-player.pos.z,d=Math.hypot(dx,dz);if(d<2.6&&Math.abs(angDiff(Math.atan2(dx,dz),player.h))<1.2){hurtPerson(e,45,false,player.pos);e.kx=dx/d*12;e.kz=dz/d*12;e.vy=4;}}
  for(const A of ANIMALS)if(!A.dead&&Math.hypot(A.x-player.pos.x,A.z-player.pos.z)<2.6+A.S.r*0.5)hurtAnimal(A,45);
  if(typeof RIVAL!=='undefined'&&RIVAL.P&&!RIVAL.dead&&Math.hypot(RIVAL.x-player.pos.x,RIVAL.z-player.pos.z)<2.3+0.6*RIVAL.S)hurtRival(45);
  for(const P of PROPS)if(!P.dead&&Math.hypot(P.x-player.pos.x,P.z-player.pos.z)<2.4){P.hp-=30*atkMul();if(P.hp<=0)killProp(P);}if(G.jailed||Math.hypot(player.pos.x-JAIL.x,player.pos.z-(JAIL.z+JAIL.d/2))<3)hitBars();return;}
 SFX.shot(W.id);flashT=0.06;flashLight.position.copy(mz);spawnFx('flash',mz,new THREE.Vector3(),0.07);addShake(W.id==='shotgun'?0.25:W.id==='rifle'?0.05:0.08);camPitch-=W.id==='shotgun'?0.03:W.id==='rifle'?0.006:0.01;
 if(W.id==='rpg'||W.id==='grenade'){const m=W.id==='rpg'?new THREE.Mesh(new THREE.ConeGeometry(0.12,0.6,8).rotateX(Math.PI/2),mat(0x5a5a3a)):new THREE.Mesh(new THREE.SphereGeometry(0.14,10,8),mat(0xeef6ff));m.position.copy(mz);scene.add(m);
  const v=aimPt.clone().sub(mz).normalize().multiplyScalar(W.id==='rpg'?75:20);if(W.id==='grenade')v.y+=6;if(PROJ.length>=12){const o=PROJ.shift();scene.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();}PROJ.push({m,v,kind:W.id,t:W.id==='rpg'?4:2.2});if(!rivalQuiet())crime(1,player.pos,true);return;}
 const cam=camera.position.clone();const n=W.pel||1;let any=false;for(let i=0;i<n;i++){const d=dir.clone().add(new THREE.Vector3(rand(-1,1),rand(-1,1),rand(-1,1)).multiplyScalar(W.spread)).normalize();const h=rayTargets(cam,d,W.range);const end=cam.clone().addScaledVector(d,h?h.t:W.range);tracer(mz,end);
  if(h){if(h.kind==='p'){hurtPerson(h.obj,W.dmg,false,player.pos);any=true;if(W.id==='shotgun'){const e=h.obj;const dx=e.x-player.pos.x,dz=e.z-player.pos.z,dd=Math.hypot(dx,dz)||1;e.kx=dx/dd*10;e.kz=dz/dd*10;}}else if(h.kind==='v'){h.obj.hp-=W.dmg*0.25*atkMul();if(h.obj.hp<=0)destroyVeh(h.obj);spawnFx('spark',end,new THREE.Vector3(rand(-2,2),2,rand(-2,2)),0.3);any=true;if(h.obj.ai&&h.obj.type==='police')crime(2,end,false,true);}
   else if(h.kind==='a'){hurtAnimal(h.obj,W.dmg);any=true;}
   else if(h.kind==='r'){hurtRival(W.dmg);any=true;}
   else if(h.kind==='prop'){h.obj.hp-=W.dmg*atkMul();if(h.obj.hp<=0)killProp(h.obj);any=true;}else spawnFx(h.kind==='ground'?'snow':'spark',end,new THREE.Vector3(0,2,0),0.4);}}
 if(any)hitMark();if(!rivalQuiet())crime(1,player.pos,true);if(W.id==='rifle'&&Math.random()<0.5)spawnFx('spark',mz.clone().add(new THREE.Vector3(0.3,0,0)),new THREE.Vector3(rand(1,3),rand(1,3),0),0.4);}
function updProj(dt){for(let i=PROJ.length-1;i>=0;i--){const p=PROJ[i];p.t-=dt;if(p.kind==='grenade')p.v.y-=18*dt;p.m.position.addScaledVector(p.v,dt);const pos=p.m.position;if(p.kind==='rpg'){p.m.lookAt(_fxP_C.copy(pos).add(p.v));spawnFx('smoke',_fxP_C.copy(pos),_fxV_C.set(rand(-0.5,0.5),rand(0,1),rand(-0.5,0.5)),1.2);spawnFx('fire',_fxP_C.copy(pos),_fxV_C.set(0,0,0),0.12);}
 const g=getSurfaceHeight(pos.x,pos.z,pos.y);let hit=pos.y<=g;if(p.kind==='grenade'&&hit){pos.y=g+0.15;p.v.y=Math.abs(p.v.y)*0.4;p.v.x*=0.6;p.v.z*=0.6;hit=false;}
 if(!hit){for(const b of nearCols(pos.x,pos.z))if(pos.x>b.x0&&pos.x<b.x1&&pos.z>b.z0&&pos.z<b.z1&&pos.y<b.top){if(p.kind==='grenade'){p.v.x*=-0.5;p.v.z*=-0.5;}else hit=true;}}
 if(!hit&&p.kind==='rpg'){for(const e of PEOPLE)if(!e.dead&&!e.inVeh&&Math.hypot(e.x-pos.x,e.z-pos.z,e.y+1-pos.y)<1)hit=true;for(const V of VEH)if(!V.dead&&V!==player.veh&&V.type!=='glider'&&Math.hypot(V.x-pos.x,V.z-pos.z,V.y+1-pos.y)<V.S.r)hit=true;for(const P of PROPS)if(!P.dead&&pos.distanceTo(P.g.position)<1)hit=true;for(const A of ANIMALS)if(!A.dead&&Math.hypot(A.x-pos.x,A.z-pos.z,A.y+A.S.hy-pos.y)<A.S.r+0.4)hit=true;if(typeof RIVAL!=='undefined'&&RIVAL.P&&!RIVAL.dead&&Math.hypot(RIVAL.x-pos.x,RIVAL.z-pos.z,RIVAL.y+1.1*RIVAL.S-pos.y)<1.3*RIVAL.S)hit=true;}
 if(hit||p.t<=0){explosion(pos.clone(),p.kind==='rpg'?9:7,p.kind==='rpg'?140:110,true);scene.remove(p.m);p.m.geometry.dispose();p.m.material.dispose();PROJ.splice(i,1);}}}
function updCombatFx(dt){updFx(dt);updTracers(dt);updProj(dt);if(flashT>0){flashT-=dt;flashLight.intensity=4;}else flashLight.intensity=0;for(const b of boomLights){if(b.t>0){b.t-=dt;b.l.intensity=b.t*12;}else b.l.intensity=0;}
 for(let i=RINGS.length-1;i>=0;i--){const r=RINGS[i];r.t+=dt;r.m.scale.setScalar(1+r.t*30);r.m.material.opacity=Math.max(0,1-r.t*2.2);if(r.t>0.5){scene.remove(r.m);r.m.material.dispose();RINGS.splice(i,1);}}
 for(const P of PROPS)if(P.dead){P.respawn-=dt;if(P.respawn<=0){P.dead=false;P.hp=P.kind==='barrel'?15:25;P.g.visible=true;}}
 for(let i=VEH.length-1;i>=0;i--){const V=VEH[i];if(V.dead){V.respawn-=dt;if(V.respawn<=0){if(V.temp)removeVehicle(V);else if(!CRUISERS.includes(V))respawnVeh(V);}}}}
function jailbreakEscape(){G.immuneT=10;const cx=JAIL.x,cz=JAIL.z+6;
 for(const e of COPS){const d=Math.hypot(e.x-cx,e.z-cz);if(d<55){const a=rand(0,TAU),r=rand(48,60);e.x=clamp(cx+Math.cos(a)*r,-480,480);e.z=clamp(cz+Math.sin(a)*r,-480,480);e.y=getSurfaceHeight(e.x,e.z);e.fire=2;}}
 for(const V of CRUISERS){if(Math.hypot(V.x-cx,V.z-cz)<55){const a=rand(0,TAU);V.x=cx+Math.cos(a)*55;V.z=cz+Math.sin(a)*55;V.y=getSurfaceHeight(V.x,V.z);V.spd=0;}}
 if(!G.getaway||G.getaway.dead||G.getaway.removed){if(G.getaway&&!G.getaway.removed)removeVehicle(G.getaway);G.getaway=buildVehicle('moto',JAIL.x+6,JAIL.z+8,Math.PI/2);G.getaway.name='도주용 오토바이';}else if(!G.getaway.driver){const V=G.getaway;V.x=JAIL.x+6;V.z=JAIL.z+8;V.h=Math.PI/2;V.y=0;V.fuel=100;}
 toast('🏃 탈옥 성공! 10초간 체포 면제 — 도주하시오! 🏍️ 바로 옆 오토바이에 R로 탑승',3.5);}
