// ---------- ⚔️ 흑산타 라이벌: 1:1 배틀그라운드 대결 (경찰 무관) ----------
G.kills={me:0,rival:0};
const RIVAL={P:null,x:0,z:0,y:0,h:0,hp:320,max:320,dead:true,respawn:0,fire:1.5,strafe:1,strT:0,speed:0,alert:0,beepT:0,plateT:0,bolts:[]};
const RIVAL_FX={};
// 라이벌 교전(생존·90m 이내 또는 처치 직후 4초) 중 발생한 총성·폭발은 경찰 신고 대상 아님 — 시민·경찰을 직접 해친 경우만 기존대로 수배
function rivalQuiet(){return performance.now()<(RIVAL.quietUntil||0)||(!RIVAL.dead&&RIVAL.P&&typeof player!=='undefined'&&Math.hypot(RIVAL.x-player.pos.x,RIVAL.z-player.pos.z)<90);}
(function buildRival(){
 const P=makeHuman({tpl:'cit_m',scale:1.12,recolor:{coat:0x14080a,hat:0xd0102a,scarf:0xff2040,pants:0x0c0c10}});
 for(const m of P.meshes){m.material=m.material.clone();m.material.emissive=new THREE.Color(0x7a0010);m.material.emissiveIntensity=0.9;P.ownMats.push(m.material);}
 try{const w=weaponMesh('rifle');w.rotation.set(-Math.PI/2,0,0);P.arms[1].grip.add(w);}catch(e){}
 RIVAL.P=P;scene.add(P.g);
 const add=(m)=>{m.renderOrder=3;P.g.add(m);return m;};
 // 발광 오라 구체
 RIVAL_FX.aura=add(new THREE.Mesh(new THREE.SphereGeometry(1.35,20,14),new THREE.MeshBasicMaterial({color:0xff1030,transparent:true,opacity:0.22,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));RIVAL_FX.aura.position.y=1.15;RIVAL_FX.aura.scale.set(0.9,1.35,0.9);
 RIVAL_FX.core=add(new THREE.Mesh(new THREE.SphereGeometry(0.85,16,12),new THREE.MeshBasicMaterial({color:0xff5060,transparent:true,opacity:0.18,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));RIVAL_FX.core.position.y=1.15;RIVAL_FX.core.scale.set(0.8,1.4,0.8);
 // 발밑 회전 네온 링 2겹
 const ringM=new THREE.MeshBasicMaterial({color:0xff1a3a,transparent:true,opacity:0.85,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
 RIVAL_FX.ring=add(new THREE.Mesh(new THREE.RingGeometry(1.3,1.65,40,1,0,Math.PI*1.6),ringM));RIVAL_FX.ring.rotation.x=-Math.PI/2;RIVAL_FX.ring.position.y=0.08;
 RIVAL_FX.ring2=add(new THREE.Mesh(new THREE.RingGeometry(2.0,2.15,48,1,0,Math.PI*1.2),ringM));RIVAL_FX.ring2.rotation.x=-Math.PI/2;RIVAL_FX.ring2.position.y=0.06;
 // 하늘로 치솟는 붉은 빛기둥 (Sky Beacon)
 RIVAL_FX.beam=add(new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,320,14,1,true),new THREE.MeshBasicMaterial({color:0xff2040,transparent:true,opacity:0.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false})));RIVAL_FX.beam.position.y=160;
 RIVAL_FX.beamCore=add(new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,320,8,1,true),new THREE.MeshBasicMaterial({color:0xff8090,transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));RIVAL_FX.beamCore.position.y=160;
 RIVAL_FX.beam.frustumCulled=RIVAL_FX.beamCore.frustumCulled=false;
 RIVAL_FX.light=new THREE.PointLight(0xff2030,3.2,22,1.6);RIVAL_FX.light.position.y=1.6;P.g.add(RIVAL_FX.light);
 // 이름표 + 체력바 + 거리
 const cv=document.createElement('canvas');cv.width=512;cv.height=150;RIVAL_FX.cv=cv;RIVAL_FX.tex=new THREE.CanvasTexture(cv);
 RIVAL_FX.plate=new THREE.Sprite(new THREE.SpriteMaterial({map:RIVAL_FX.tex,transparent:true,depthTest:false,depthWrite:false,fog:false}));RIVAL_FX.plate.position.y=3.3;RIVAL_FX.plate.renderOrder=9;P.g.add(RIVAL_FX.plate);
 // 에너지탄 풀
 const bm=new THREE.MeshBasicMaterial({color:0xff2a40,transparent:true,opacity:0.95,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});const bg=new THREE.SphereGeometry(0.22,10,8);
 for(let i=0;i<6;i++){const m=new THREE.Mesh(bg,bm);m.scale.set(1,1,3.2);m.visible=false;scene.add(m);RIVAL.bolts.push({m,v:new THREE.Vector3(),t:0,hit:false,dmg:0});}
 P.g.visible=false;
})();
function drawRivalPlate(d){const c=RIVAL_FX.cv,x=c.getContext('2d');x.clearRect(0,0,512,150);
 x.fillStyle='rgba(30,0,6,.82)';x.strokeStyle='#ff3050';x.lineWidth=5;const r=24;x.beginPath();x.roundRect?x.roundRect(6,6,500,96,r):x.rect(6,6,500,96);x.fill();x.stroke();
 x.font='bold 40px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff0f2';x.fillText('⚔️ 흑산타 라이벌 · '+Math.round(d)+'m',256,52);
 x.fillStyle='rgba(0,0,0,.7)';x.fillRect(40,112,432,26);const k=Math.max(0,RIVAL.hp/RIVAL.max);x.fillStyle=k>0.5?'#ff3050':k>0.25?'#ff8a30':'#ffd040';x.fillRect(43,115,426*k,20);
 RIVAL_FX.tex.needsUpdate=true;}
function rivalSpot(minD,maxD){const pp=player.pos;for(let i=0;i<80;i++){const a=rand(0,TAU),r=rand(minD,maxD);const x=pp.x+Math.cos(a)*r,z=pp.z+Math.sin(a)*r;if(validSpot(x,z,3))return [x,z];}return nudgeSpot(clamp(pp.x+120,-480,480),clamp(pp.z,-480,480),3);}
function spawnRival(first){const [x,z]=rivalSpot(first?110:90,first?150:170);RIVAL.x=x;RIVAL.z=z;RIVAL.y=getSurfaceHeight(x,z);RIVAL.hp=RIVAL.max=300+(G.lv||1)*20;RIVAL.dead=false;RIVAL.fire=2;RIVAL.P.g.visible=true;RIVAL.P.anim='idle';RIVAL.plateT=0;
 if(!first){toast('⚠️ 흑산타 라이벌이 다시 나타났사옵니다!',2.2);rivalBeep(2);}}
function hurtRival(dmg){if(RIVAL.dead||!RIVAL.P)return;dmg*=atkMul();RIVAL.hp-=dmg;SFX.hit();hitMark();RIVAL.plateT=0;RIVAL.hurtT=0.15;
 for(let i=0;i<6;i++)spawnFx('spark',new THREE.Vector3(RIVAL.x,RIVAL.y+1.3,RIVAL.z),new THREE.Vector3(rand(-3,3),rand(1,4),rand(-3,3)),0.45,0xff2030);
 if(RIVAL.hp<=0)killRival();}
function killRival(){if(RIVAL.dead)return;RIVAL.dead=true;RIVAL.quietUntil=performance.now()+4000;RIVAL.hp=0;G.kills.me++;RIVAL.respawn=7;
 for(let i=0;i<40;i++)spawnFx(i%2?'fire':'spark',new THREE.Vector3(RIVAL.x,RIVAL.y+1.2,RIVAL.z),new THREE.Vector3(rand(-6,6),rand(2,9),rand(-6,6)),rand(0.5,1.1),0xff2030);
 SFX.boom(false);SFX.fanfare();RIVAL.P.g.visible=false;addCash(15000,'⚔️',new THREE.Vector3(RIVAL.x,RIVAL.y+2.5,RIVAL.z));
 toast('🏆 흑산타 라이벌 처치! 스코어 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌 (+₩15,000)',3);rivalFeed('🏆 라이벌 처치! 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌','win');
 dropCrate(RIVAL.x+rand(-3,3),RIVAL.z+rand(-3,3));}
function onRivalKilledPlayer(){G.kills.rival++;toast('💀 라이벌에게 당했사옵니다! 스코어 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌',3);rivalFeed('💀 라이벌에게 당함! 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌','lose');
 setTimeout(()=>{if(!RIVAL.dead){const [x,z]=rivalSpot(110,160);RIVAL.x=x;RIVAL.z=z;RIVAL.y=getSurfaceHeight(x,z);RIVAL.hp=RIVAL.max;}},2700);}
// ---------- 배틀그라운드 보급상자 (에어드롭) ----------
const CRATES=[];
function dropCrate(x,z){[x,z]=nudgeSpot(x,z,1.5);const g=new THREE.Group();const box=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.0,1.3),new THREE.MeshStandardMaterial({color:0x8a1020,emissive:0x400008,roughness:0.6}));box.position.y=0.5;g.add(box);
 const band=new THREE.Mesh(new THREE.BoxGeometry(1.34,0.18,1.34),new THREE.MeshBasicMaterial({color:0xffd060}));band.position.y=0.55;g.add(band);
 const chute=new THREE.Mesh(new THREE.SphereGeometry(1.6,14,8,0,TAU,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xff3040,side:THREE.DoubleSide,roughness:0.8}));chute.position.y=3.4;g.add(chute);
 const gy=getSurfaceHeight(x,z);g.position.set(x,gy+40,z);scene.add(g);CRATES.push({g,chute,x,z,gy,landed:false,t:90,smoke:0});toast('🪂 보급상자 투하! 붉은 연기를 찾아 획득하시옵소서',2);}
function updCrates(dt){for(let i=CRATES.length-1;i>=0;i--){const C=CRATES[i];C.t-=dt;
 if(!C.landed){C.g.position.y-=7*dt;if(C.g.position.y<=C.gy){C.g.position.y=C.gy;C.landed=true;C.chute.visible=false;}}
 C.smoke-=dt;if(C.smoke<=0){C.smoke=0.12;spawnFx('smoke',new THREE.Vector3(C.x,C.g.position.y+1,C.z),new THREE.Vector3(rand(-0.4,0.4),rand(3,5),rand(-0.4,0.4)),2.6,0xff2a2a);}
 const d=Math.hypot(player.pos.x-C.x,player.pos.z-C.z);
 if(C.landed&&d<3&&!G.dead){G.cash+=10000;for(const k in G.ammo){if(k!=='bat'&&G.owned&&G.owned[k])G.ammo[k]+=(typeof WAMMO!=='undefined'&&WAMMO[k])||20;}if(G.healBag)G.healBag.kit=(G.healBag.kit||0)+1;if(typeof updHealBtn==='function')updHealBtn();
  SFX.cash();SFX.chime();toast('📦 보급상자 획득! +₩10,000 · 탄약 보충 · 💊 왕실 구급상자 +1',2.4);C.t=0;}
 if(C.t<=0){scene.remove(C.g);C.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});CRATES.splice(i,1);}}}
// ---------- 경보: 배너 + 비네트 + 레이더 경고음 ----------
function rivalBeep(n){const c=SFX.ctx;if(!c||G.muted)return;for(let i=0;i<n;i++){const t=c.currentTime+i*0.16,o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.setValueAtTime(1180,t);o.frequency.exponentialRampToValueAtTime(820,t+0.11);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.09,t+0.01);g.gain.exponentialRampToValueAtTime(0.001,t+0.13);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+0.16);}}
let feedT=0;function rivalFeed(t,cls){const el=document.getElementById('rivalAlert');if(!el)return;el.textContent=t;el.className='show '+cls;feedT=2.8;}
let _ks='';
function updRivalHUD(dt,d){const ks=document.getElementById('kscore'),al=document.getElementById('rivalAlert'),vg=document.getElementById('rivalVig');if(!ks)return;
 let arr='';if(!RIVAL.dead){const f=new THREE.Vector3();camera.getWorldDirection(f);const L=Math.hypot(f.x,f.z)||1;const fx=f.x/L,fz=f.z/L,rx=-fz,rz=fx;const dx=RIVAL.x-player.pos.x,dz=RIVAL.z-player.pos.z;const ang=Math.atan2(dx*rx+dz*rz,dx*fx+dz*fz)*180/Math.PI;arr='<i class="karr" style="transform:rotate('+Math.round(ang)+'deg)">▲</i>'+Math.round(d)+'m';}else arr='<i class="kres">⏳ 리스폰</i>';
 const h='⚔️ 전하 <b>'+G.kills.me+'</b> : <b>'+G.kills.rival+'</b> 라이벌 · '+arr;if(h!==_ks){_ks=h;ks.innerHTML=h;}
 let lvl=0;if(!RIVAL.dead&&G.started&&!G.dead){lvl=d<25?2:d<55?1:0;}
 if(feedT>0){feedT-=dt;if(feedT<=0)al.className='';}
 else{if(lvl===2){al.textContent='🚨 라이벌 코앞! 교전 주의! ('+Math.round(d)+'m)';al.className='show danger';}else if(lvl===1){al.textContent='⚠️ 라이벌 접근 중! ('+Math.round(d)+'m)';al.className='show near';}else al.className='';}
 vg.className=lvl===2?'on danger':lvl===1?'on':'';
 RIVAL.beepT-=dt;if(lvl>RIVAL.alert||(lvl>0&&RIVAL.beepT<=0)){if(RIVAL.beepT<=0||lvl>RIVAL.alert){rivalBeep(lvl===2?3:2);RIVAL.beepT=lvl===2?2.5:5;}}RIVAL.alert=lvl;}
const _rv1=new THREE.Vector3(),_rv2=new THREE.Vector3();
function updRival(dt){if(!RIVAL.init){RIVAL.init=true;spawnRival(true);}updCrates(dt);
 for(const b of RIVAL.bolts){if(b.t<=0)continue;b.t-=dt;b.m.position.addScaledVector(b.v,dt);if(Math.random()<0.5)spawnFx('spark',b.m.position.clone(),new THREE.Vector3(),0.18,0xff3040);if(b.t<=0){b.m.visible=false;if(b.hit&&!G.dead)damagePlayer(b.dmg,false,'rival');}}
 const pp=player.pos;const d=Math.hypot(RIVAL.x-pp.x,RIVAL.z-pp.z);
 if(RIVAL.dead){RIVAL.respawn-=dt;if(RIVAL.respawn<=0)spawnRival(false);updRivalHUD(dt,d);return;}
 const P=RIVAL.P;let spd=0;RIVAL.strT-=dt;
 const active=G.started&&!G.dead&&!G.jailed&&player.state!=='sky';
 if(active){const toP=Math.atan2(pp.x-RIVAL.x,pp.z-RIVAL.z);let mv=toP;
  if(d>32){spd=6.4;}
  else if(d>11){if(RIVAL.strT<=0){RIVAL.strT=rand(1.2,2.4);RIVAL.strafe=Math.random()<0.5?-1:1;}mv=toP+RIVAL.strafe*1.25;spd=3.6;}
  else{mv=toP+Math.PI+RIVAL.strafe*0.6;spd=3.4;}
  const ox=RIVAL.x,oz=RIVAL.z;RIVAL.x+=Math.sin(mv)*spd*dt;RIVAL.z+=Math.cos(mv)*spd*dt;RIVAL.x=clamp(RIVAL.x,-488,488);RIVAL.z=clamp(RIVAL.z,-488,488);RIVAL.hitWall=false;collide(RIVAL,0.5,RIVAL.y);if(RIVAL.hitWall&&d>11)RIVAL.strafe*=-1;
  RIVAL.h=lerpAng(RIVAL.h,d<45?toP:mv,dt*8);
  // 사격: 붉은 에너지탄
  RIVAL.fire-=dt;if(d<45&&RIVAL.fire<=0){RIVAL.fire=rand(0.85,1.35);const b=RIVAL.bolts.find(x=>x.t<=0);if(b){_rv1.set(RIVAL.x+Math.sin(RIVAL.h)*0.6,RIVAL.y+1.45,RIVAL.z+Math.cos(RIVAL.h)*0.6);const hit=Math.random()<clamp(0.62-d*0.008,0.25,0.62);
    _rv2.set(pp.x+(hit?0:rand(-2.5,2.5)),pp.y+1.2+(hit?0:rand(-1,1.2)),pp.z+(hit?0:rand(-2.5,2.5)));const dist=_rv1.distanceTo(_rv2);b.m.position.copy(_rv1);b.v.copy(_rv2).sub(_rv1).normalize().multiplyScalar(75);b.t=dist/75;b.hit=hit;b.dmg=rand(7,12);b.m.lookAt(_rv2);b.m.visible=true;
    spawnFx('flash',_rv1.clone(),new THREE.Vector3(),0.07,0xff2030);SFX.shot('rifle');}}
 }
 RIVAL.y=getSurfaceHeight(RIVAL.x,RIVAL.z,RIVAL.y+0.6);RIVAL.speed=spd;
 P.anim=active&&d<45&&spd<4?'aim':spd>4?'run':spd>0.3?'walk':'idle';poseHuman(P,dt,{speed:spd});
 P.g.position.set(RIVAL.x,RIVAL.y,RIVAL.z);P.g.rotation.y=RIVAL.h;
 const t=G.now;RIVAL_FX.ring.rotation.z+=dt*3.2;RIVAL_FX.ring2.rotation.z-=dt*2.1;const pl=1+Math.sin(t*6)*0.08;RIVAL_FX.aura.scale.set(0.9*pl,1.35*pl,0.9*pl);RIVAL_FX.aura.material.opacity=0.18+0.08*Math.sin(t*5)+(RIVAL.hurtT>0?0.3:0);if(RIVAL.hurtT>0)RIVAL.hurtT-=dt;
 RIVAL_FX.beam.material.opacity=0.24+0.08*Math.sin(t*3);RIVAL_FX.light.intensity=2.6+Math.sin(t*7)*0.8;
 const k=1+Math.min(3,d/40);RIVAL_FX.plate.scale.set(1.5*k*512/150,1.5*k,1);RIVAL_FX.plate.position.y=3.0+k*0.35;
 RIVAL.plateT-=dt;if(RIVAL.plateT<=0){RIVAL.plateT=0.25;drawRivalPlate(d);}
 updRivalHUD(dt,d);}
