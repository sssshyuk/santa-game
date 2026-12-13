// ---------- 숲 속 짐승: 눈토끼·순록(도망) / 설원 늑대·설산 곰(맹수, 공격) ----------
const ANIMALS=[],ANIMAL_RESPAWN=[];
const ASPEC={
 rabbit:{n:'눈토끼',ic:'🐇',hp:25,sell:4000,spd:2.2,flee:7.5,r:0.45,hy:0.35,pred:false,col:0xf4f6fa},
 deer:{n:'순록',ic:'🦌',hp:55,sell:9000,spd:1.8,flee:8.5,r:0.8,hy:1.0,pred:false,col:0x9a6a42},
 wolf:{n:'설원 늑대',ic:'🐺',hp:75,sell:16000,spd:2.6,chase:7.2,agro:22,dmg:[10,12],cd:1.2,reach:2.0,r:0.7,hy:0.75,pred:true,col:0xb8c0cc},
 bear:{n:'설산 곰',ic:'🐻',hp:140,sell:28000,spd:2.0,chase:6.0,agro:18,dmg:[18,22],cd:1.5,reach:2.6,r:1.0,hy:1.0,pred:true,col:0x5a3b26}};
G.huntBag={rabbit:0,deer:0,wolf:0,bear:0};
function buildAnimal(type){const S=ASPEC[type],g=new THREE.Group();const M=new THREE.MeshStandardMaterial({color:S.col,roughness:0.9});const dark=new THREE.MeshStandardMaterial({color:0x1a1a1a,roughness:0.6});
 const legs=[];const leg=(x,z,h,r)=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(r,r*0.8,h,7),M);l.position.set(x,h/2,z);l.geometry.translate(0,0,0);g.add(l);legs.push(l);return l;};
 let hpY=1;
 if(type==='rabbit'){const b=new THREE.Mesh(new THREE.SphereGeometry(0.26,12,9),M);b.scale.set(1,0.9,1.35);b.position.y=0.28;g.add(b);
  const h=new THREE.Mesh(new THREE.SphereGeometry(0.18,12,9),M);h.position.set(0,0.46,0.3);g.add(h);
  for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(0.045,0.3,3,6):new THREE.CylinderGeometry(0.045,0.045,0.36,6),M);e.position.set(s*0.07,0.76,0.27);e.rotation.x=-0.15;g.add(e);const eye=new THREE.Mesh(new THREE.SphereGeometry(0.03,6,5),dark);eye.position.set(s*0.1,0.5,0.43);g.add(eye);}
  const t=new THREE.Mesh(new THREE.SphereGeometry(0.08,8,6),M);t.position.set(0,0.3,-0.36);g.add(t);
  for(const s of[-1,1]){leg(s*0.1,0.18,0.12,0.04);leg(s*0.12,-0.18,0.12,0.055);}hpY=1.05;}
 else if(type==='deer'){const b=new THREE.Mesh(new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(0.36,0.9,4,10):new THREE.CylinderGeometry(0.36,0.36,1.4,10),M);b.rotation.x=Math.PI/2;b.position.y=1.05;g.add(b);
  const nk=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.18,0.7,8),M);nk.position.set(0,1.45,0.62);nk.rotation.x=0.45;g.add(nk);
  const h=new THREE.Mesh(new THREE.SphereGeometry(0.2,10,8),M);h.scale.set(0.85,0.9,1.5);h.position.set(0,1.78,0.86);g.add(h);
  const ant=new THREE.MeshStandardMaterial({color:0xd8c39a,roughness:0.8});
  for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.035,0.6,6),ant);a.position.set(s*0.12,2.2,0.78);a.rotation.z=-s*0.35;g.add(a);for(let k=0;k<2;k++){const br=new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.025,0.28,5),ant);br.position.set(s*(0.2+k*0.05),2.15+k*0.18,0.86);br.rotation.x=-0.7;g.add(br);}
   const ear=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.2,6),M);ear.position.set(s*0.2,1.9,0.72);ear.rotation.z=-s*1.1;g.add(ear);}
  for(const s of[-1,1]){leg(s*0.18,0.45,0.85,0.06);leg(s*0.18,-0.45,0.85,0.06);}hpY=2.6;}
 else if(type==='wolf'){const b=new THREE.Mesh(new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(0.3,0.8,4,10):new THREE.CylinderGeometry(0.3,0.3,1.2,10),M);b.rotation.x=Math.PI/2;b.position.y=0.72;g.add(b);
  const h=new THREE.Mesh(new THREE.SphereGeometry(0.24,10,8),M);h.position.set(0,0.92,0.62);g.add(h);
  const sn=new THREE.Mesh(new THREE.ConeGeometry(0.12,0.36,8),M);sn.rotation.x=Math.PI/2;sn.position.set(0,0.86,0.92);g.add(sn);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(0.045,6,5),dark);nose.position.set(0,0.87,1.1);g.add(nose);
  for(const s of[-1,1]){const ear=new THREE.Mesh(new THREE.ConeGeometry(0.08,0.22,5),M);ear.position.set(s*0.13,1.18,0.58);g.add(ear);const eye=new THREE.Mesh(new THREE.SphereGeometry(0.035,6,5),new THREE.MeshBasicMaterial({color:0xffd23f}));eye.position.set(s*0.1,0.97,0.8);g.add(eye);}
  const tl=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.11,0.6,7),M);tl.position.set(0,0.72,-0.78);tl.rotation.x=-0.9;g.add(tl);
  for(const s of[-1,1]){leg(s*0.16,0.38,0.55,0.06);leg(s*0.16,-0.38,0.55,0.06);}hpY=1.55;}
 else {const b=new THREE.Mesh(new THREE.SphereGeometry(0.75,14,10),M);b.scale.set(1,0.95,1.35);b.position.y=1.0;g.add(b);
  const hump=new THREE.Mesh(new THREE.SphereGeometry(0.45,10,8),M);hump.position.set(0,1.55,-0.25);g.add(hump);
  const h=new THREE.Mesh(new THREE.SphereGeometry(0.42,12,9),M);h.position.set(0,1.35,0.95);g.add(h);
  const sn=new THREE.Mesh(new THREE.SphereGeometry(0.2,10,8),new THREE.MeshStandardMaterial({color:0x8a6548,roughness:0.9}));sn.scale.set(1,0.8,1.2);sn.position.set(0,1.22,1.32);g.add(sn);
  const nose=new THREE.Mesh(new THREE.SphereGeometry(0.07,6,5),dark);nose.position.set(0,1.27,1.54);g.add(nose);
  for(const s of[-1,1]){const ear=new THREE.Mesh(new THREE.SphereGeometry(0.14,8,6),M);ear.position.set(s*0.3,1.72,0.85);g.add(ear);const eye=new THREE.Mesh(new THREE.SphereGeometry(0.04,6,5),dark);eye.position.set(s*0.16,1.45,1.3);g.add(eye);}
  for(const s of[-1,1]){leg(s*0.36,0.55,0.7,0.16);leg(s*0.36,-0.6,0.7,0.17);}hpY=2.3;}
 if(S.pred){const ring=new THREE.Mesh(new THREE.RingGeometry(S.r*1.1,S.r*1.45,24),new THREE.MeshBasicMaterial({color:0xff3b30,transparent:true,opacity:0.55,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=0.05;g.add(ring);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
 const hb=document.createElement('canvas');hb.width=64;hb.height=10;const hbs=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(hb),depthTest:false}));hbs.scale.set(type==='bear'?1.8:type==='rabbit'?0.9:1.3,0.16,1);hbs.position.y=hpY;hbs.visible=false;hbs.renderOrder=5;g.add(hbs);
 scene.add(g);return {g,legs,hb,hbs,hpY};}
function drawAnimalHP(A){const x=A.hb.getContext('2d');x.clearRect(0,0,64,10);x.fillStyle='rgba(0,0,0,.65)';x.fillRect(0,0,64,10);x.fillStyle=A.hp/A.max>0.5?'#4ade80':A.hp/A.max>0.25?'#fbbf24':'#ef4444';x.fillRect(2,2,60*clamp(A.hp/A.max,0,1),6);A.hbs.material.map.needsUpdate=true;}
function forestSpot(hx,hz){for(let i=0;i<40;i++){const t=TREES[Math.floor(Math.random()*TREES.length)];if(!t)break;const x=t[0]+rand(-6,6),z=t[1]+rand(-6,6);if(Math.hypot(x,z)<120)continue;if(terrain(x,z)>40)continue;if(hx!==undefined&&Math.hypot(x-hx,z-hz)>60)continue;return [x,z];}
 const a=rand(0,TAU),r=rand(250,420);return [Math.cos(a)*r,Math.sin(a)*r];}
function spawnAnimal(type,x,z){const S=ASPEC[type];const m=buildAnimal(type);const A={type,S,x,z,y:terrain(x,z),h:rand(0,TAU),hp:S.hp,max:S.hp,dead:false,tx:x,tz:z,t:rand(1,4),ph:rand(0,TAU),atk:0,flee:0,agro:false,showHP:0,...m};
 A.g.position.set(x,A.y,z);ANIMALS.push(A);return A;}
(function initAnimals(){const plan=[['rabbit',5],['deer',4],['wolf',3],['bear',2]];for(const [t,n] of plan)for(let i=0;i<n;i++){const [x,z]=forestSpot();spawnAnimal(t,x,z);}})();
function hurtAnimal(A,dmg){if(!A||A.dead)return;A.hp-=dmg*atkMul();A.showHP=4;A.hbs.visible=true;drawAnimalHP(A);SFX.hit&&SFX.hit();hitMark();
 for(let i=0;i<5;i++)spawnFx('spark',new THREE.Vector3(A.x,A.y+A.S.hy,A.z),new THREE.Vector3(rand(-2,2),rand(1,3),rand(-2,2)),0.4,0xff3030);
 if(A.S.pred)A.agro=true;else A.flee=6;
 if(A.hp<=0)killAnimal(A);}
function killAnimal(A){if(A.dead)return;A.dead=true;scene.remove(A.g);A.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&o.material.map.isCanvasTexture)o.material.map.dispose();o.material.dispose();}});G.huntBag[A.type]=(G.huntBag[A.type]||0)+1;
 for(let i=0;i<10;i++)spawnFx('snow',new THREE.Vector3(A.x,A.y+0.5,A.z),new THREE.Vector3(rand(-2,2),rand(1,3),rand(-2,2)),0.8);
 toast(A.S.ic+' '+A.S.n+' 사냥! 상점에서 '+fmt(A.S.sell)+'에 판매 가능',2.2);SFX.chime&&SFX.chime();
 ANIMAL_RESPAWN.push({type:A.type,t:rand(25,35),hx:A.hx??A.x,hz:A.hz??A.z});}
function updAnimals(dt){const pp=player.pos;
 for(let i=ANIMAL_RESPAWN.length-1;i>=0;i--){const R=ANIMAL_RESPAWN[i];R.t-=dt;if(R.t<=0){ANIMAL_RESPAWN.splice(i,1);let [x,z]=forestSpot();if(Math.hypot(x-pp.x,z-pp.z)<40)[x,z]=forestSpot();spawnAnimal(R.type,x,z);}}
 for(let i=ANIMALS.length-1;i>=0;i--){const A=ANIMALS[i];if(A.dead){ANIMALS.splice(i,1);continue;}const S=A.S;const dx=pp.x-A.x,dz=pp.z-A.z,dp=Math.hypot(dx,dz);
  let spd=0;A.t-=dt;if(A.flee>0)A.flee-=dt;if(A.showHP>0){A.showHP-=dt;if(A.showHP<=0)A.hbs.visible=false;}
  if(S.pred){if(dp<S.agro&&!G.dead)A.agro=true;if(A.agro&&dp>55)A.agro=false;
   if(A.agro&&!G.dead&&!G.jailed){A.tx=pp.x;A.tz=pp.z;spd=dp>S.reach*0.8?S.chase:0;
    A.atk-=dt;if(dp<S.reach+0.3&&A.atk<=0&&player.state!=='sky'){A.atk=S.cd;damagePlayer(rand(S.dmg[0],S.dmg[1]));A.lunge=0.25;}}
  } else {const scare=A.flee>0||dp<(A.type==='rabbit'?9:12);if(scare){const a=Math.atan2(A.x-pp.x,A.z-pp.z);A.tx=A.x+Math.sin(a)*14;A.tz=A.z+Math.cos(a)*14;spd=S.flee;A.flee=Math.max(A.flee,1.5);}}
  if(spd===0&&!(S.pred&&A.agro)){if(A.t<=0||Math.hypot(A.tx-A.x,A.tz-A.z)<1){A.t=rand(3,7);A.tx=A.x+rand(-18,18);A.tz=A.z+rand(-18,18);}if(Math.hypot(A.tx-A.x,A.tz-A.z)>1)spd=S.spd;}
  if(spd>0){const a=Math.atan2(A.tx-A.x,A.tz-A.z);A.h=lerpAng(A.h,a,dt*6);A.x+=Math.sin(A.h)*spd*dt;A.z+=Math.cos(A.h)*spd*dt;A.x=clamp(A.x,-490,490);A.z=clamp(A.z,-490,490);collide(A,S.r,A.y);A.ph+=dt*spd*3.2;}
  A.y=lerp(A.y,terrain(A.x,A.z),Math.min(1,dt*10));
  const far=dp>220;A.g.visible=!far;if(far)continue;
  A.g.position.set(A.x,A.y+(A.type==='rabbit'&&spd>3?Math.abs(Math.sin(A.ph))*0.25:0),A.z);A.g.rotation.y=A.h;
  const sw=spd>0?Math.sin(A.ph)*0.6:0;A.legs.forEach((l,k)=>{l.rotation.x=(k%2?sw:-sw);});
  if(A.lunge>0){A.lunge-=dt;A.g.position.x+=Math.sin(A.h)*0.4;A.g.position.z+=Math.cos(A.h)*0.4;}
 }
}
// 상점 입구 표지: 빛나는 고리 + 떠 있는 🛒 간판
const SHOPMARK=new THREE.Group();{const ring=new THREE.Mesh(new THREE.RingGeometry(2.2,3.0,40),new THREE.MeshBasicMaterial({color:0xffd86b,transparent:true,opacity:0.7,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=0.08;SHOPMARK.add(ring);
 const cv=document.createElement('canvas');cv.width=256;cv.height=96;const x=cv.getContext('2d');x.fillStyle='rgba(40,10,20,.85)';x.fillRect(4,4,248,88);x.strokeStyle='#ffd86b';x.lineWidth=6;x.strokeRect(6,6,244,84);x.fillStyle='#fff1c4';x.font='bold 44px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('🛒 상점',128,50);
 const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),depthTest:false}));sp.scale.set(5.2,1.95,1);sp.position.y=5.2;sp.renderOrder=4;SHOPMARK.add(sp);SHOPMARK.userData.sp=sp;
 SHOPMARK.position.set(POI.shop.x,terrain(POI.shop.x,POI.shop.z),POI.shop.z);scene.add(SHOPMARK);}
setInterval(()=>{if(SHOPMARK.userData.sp)SHOPMARK.userData.sp.position.y=5.2+Math.sin(performance.now()/400)*0.25;},50);
