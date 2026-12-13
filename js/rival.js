// ---------- ⚔️ 흑산타 라이벌: 레벨 연동 + 5킬마다 거대 뇌전 보스 무한 에스컬레이션 (경찰 무관) ----------
G.kills={me:0,rival:0};
const RIVAL={P:null,x:0,z:0,y:0,h:0,hp:320,max:320,dead:true,respawn:0,fire:1.5,strafe:1,strT:0,speed:0,alert:0,beepT:0,plateT:0,bolts:[],S:1,boss:0,lvl:2,lastBossKills:0,statLv:1,strikeT:4,shockT:5,arcT:0,skyT:2,chain:0,chainT:0,lastSpread:1,strikes:[],shock:null};
const RIVAL_FX={wings:[],runes:[]};
const BOSS_TITLES=['','거대 흑산타 군주','심연의 흑산타 마왕','종말의 흑산타 대마왕','무한 뇌신 흑산타 황제'];
function bossTitle(t){return BOSS_TITLES[Math.min(t,4)];}
const _UP=new THREE.Vector3(0,1,0);
// 라이벌 교전(생존·90m 이내 또는 처치 직후 4초) 중 발생한 총성·폭발은 경찰 신고 대상 아님 — 시민·경찰을 직접 해친 경우만 기존대로 수배
function rivalQuiet(){return performance.now()<(RIVAL.quietUntil||0)||(!RIVAL.dead&&RIVAL.P&&typeof player!=='undefined'&&Math.hypot(RIVAL.x-player.pos.x,RIVAL.z-player.pos.z)<90+RIVAL.S*10);}
function rivalCycle(){return Math.floor(G.kills.me/5);}
function nextBossIn(){return 5-(G.kills.me%5);}
// 레벨·체력: 전하 공격력 배수(atkMul)에 비례 → 언제나 전하보다 살짝 강하게
function rivalApplyStats(keep){const f=keep&&RIVAL.max>0?RIVAL.hp/RIVAL.max:1;const c=rivalCycle(),t=RIVAL.boss;
 RIVAL.lvl=t?G.lv+2+t*3:G.lv+1+c;RIVAL.max=Math.round(300*atkMul()*(t?(2.6+0.9*t):(1.15+0.1*c)));RIVAL.hp=Math.max(1,RIVAL.max*f);RIVAL.statLv=G.lv;}
// 공격력: 전하 최대 HP 비율 기반 + 방어력 관통(경감 90% 무시) → 어느 레벨이든 일반 4~6방 / 보스 3~4방
const RIVAL_DMG={bolt:[0.21,0.25],boltBoss:[0.30,0.34],strike:[0.36,0.40],shock:[0.24,0.27]};
function rivalDmgAmount(kind){const k=kind==='bolt'&&RIVAL.boss?'boltBoss':kind;const r=RIVAL_DMG[k];return G.maxHp*rand(r[0],r[1]);}
function rivalHit(kind){damagePlayer(rivalDmgAmount(kind),true,'rival',true);}
(function buildRival(){
 const P=makeHuman({tpl:'cit_m',scale:1.12,recolor:{coat:0x14080a,hat:0xd0102a,scarf:0xff2040,pants:0x0c0c10}});
 for(const m of P.meshes){m.material=m.material.clone();m.material.emissive=new THREE.Color(0x7a0010);m.material.emissiveIntensity=0.9;P.ownMats.push(m.material);}
 try{const w=weaponMesh('rifle');w.rotation.set(-Math.PI/2,0,0);P.arms[1].grip.add(w);}catch(e){}
 RIVAL.P=P;scene.add(P.g);
 const add=(m)=>{m.renderOrder=3;P.g.add(m);return m;};
 RIVAL_FX.aura=add(new THREE.Mesh(new THREE.SphereGeometry(1.35,20,14),new THREE.MeshBasicMaterial({color:0xff1030,transparent:true,opacity:0.22,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));RIVAL_FX.aura.position.y=1.15;RIVAL_FX.aura.scale.set(0.9,1.35,0.9);
 RIVAL_FX.core=add(new THREE.Mesh(new THREE.SphereGeometry(0.85,16,12),new THREE.MeshBasicMaterial({color:0xff5060,transparent:true,opacity:0.18,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));RIVAL_FX.core.position.y=1.15;RIVAL_FX.core.scale.set(0.8,1.4,0.8);
 const ringM=new THREE.MeshBasicMaterial({color:0xff1a3a,transparent:true,opacity:0.85,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
 RIVAL_FX.ring=add(new THREE.Mesh(new THREE.RingGeometry(1.3,1.65,40,1,0,Math.PI*1.6),ringM));RIVAL_FX.ring.rotation.x=-Math.PI/2;RIVAL_FX.ring.position.y=0.08;
 RIVAL_FX.ring2=add(new THREE.Mesh(new THREE.RingGeometry(2.0,2.15,48,1,0,Math.PI*1.2),ringM));RIVAL_FX.ring2.rotation.x=-Math.PI/2;RIVAL_FX.ring2.position.y=0.06;
 RIVAL_FX.beam=add(new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,320,14,1,true),new THREE.MeshBasicMaterial({color:0xff2040,transparent:true,opacity:0.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false})));RIVAL_FX.beam.position.y=160;
 RIVAL_FX.beamCore=add(new THREE.Mesh(new THREE.CylinderGeometry(0.32,0.32,320,8,1,true),new THREE.MeshBasicMaterial({color:0xff8090,transparent:true,opacity:0.6,blending:THREE.AdditiveBlending,depthWrite:false,fog:false})));RIVAL_FX.beamCore.position.y=160;
 RIVAL_FX.beam.frustumCulled=RIVAL_FX.beamCore.frustumCulled=false;
 RIVAL_FX.light=new THREE.PointLight(0xff2030,3.2,22,1.6);RIVAL_FX.light.position.y=1.6;P.g.add(RIVAL_FX.light);
 const cv=document.createElement('canvas');cv.width=512;cv.height=190;RIVAL_FX.cv=cv;RIVAL_FX.tex=new THREE.CanvasTexture(cv);
 RIVAL_FX.plate=new THREE.Sprite(new THREE.SpriteMaterial({map:RIVAL_FX.tex,transparent:true,depthTest:false,depthWrite:false,fog:false}));RIVAL_FX.plate.position.y=3.3;RIVAL_FX.plate.renderOrder=9;P.g.add(RIVAL_FX.plate);
 const bm=new THREE.MeshBasicMaterial({color:0xff2a40,transparent:true,opacity:0.95,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});const bg=new THREE.SphereGeometry(0.22,10,8);
 for(let i=0;i<32;i++){const m=new THREE.Mesh(bg,bm);m.visible=false;scene.add(m);RIVAL.bolts.push({m,v:new THREE.Vector3(),t:0});}
 // 예고 낙뢰 경고 원 & 충격파 링
 RIVAL_FX.warn=[];for(let i=0;i<4;i++){const m=new THREE.Mesh(new THREE.RingGeometry(2.6,3.4,40),new THREE.MeshBasicMaterial({color:0xff1020,transparent:true,opacity:0.8,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;m.visible=false;m.renderOrder=4;scene.add(m);RIVAL_FX.warn.push(m);}
 RIVAL_FX.shock=new THREE.Mesh(new THREE.TorusGeometry(1,0.18,8,64),new THREE.MeshBasicMaterial({color:0xff2040,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));RIVAL_FX.shock.rotation.x=Math.PI/2;RIVAL_FX.shock.visible=false;scene.add(RIVAL_FX.shock);
 P.g.visible=false;
})();
// ---------- 3D 지그재그 붉은 뇌전 (리본 메시 풀) ----------
const LBOLTS=[];const LB_N=14;
(function(){for(let i=0;i<28;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(LB_N*2*3),3));const idx=[];for(let k=0;k<LB_N-1;k++){const a=k*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}g.setIndex(idx);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:i%2?0xffd8de:0xff1830,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;m.visible=false;m.renderOrder=7;scene.add(m);LBOLTS.push({m,t:0,life:0.1});}})();
const _lb=[],_c1=new THREE.Vector3(),_c2=new THREE.Vector3(),_c3=new THREE.Vector3();for(let i=0;i<LB_N;i++)_lb.push(new THREE.Vector3());
function zap(a,b,w,life){const len=a.distanceTo(b);_c1.subVectors(b,a);_c2.set(-_c1.z,0,_c1.x);if(_c2.lengthSq()<1e-4)_c2.set(1,0,0);_c2.normalize();_c3.crossVectors(_c1,_c2).normalize();
 for(let i=0;i<LB_N;i++){const t=i/(LB_N-1);_lb[i].lerpVectors(a,b,t);if(i>0&&i<LB_N-1){const j=len*0.07;_lb[i].addScaledVector(_c2,rand(-j,j)).addScaledVector(_c3,rand(-j,j));}}
 camera.getWorldDirection(_c3);
 for(let pass=0;pass<2;pass++){const L=LBOLTS.find((x,i)=>x.t<=0&&(i%2)===pass);if(!L)continue;const ww=(pass?w*0.35:w)/2;const pa=L.m.geometry.attributes.position;
  for(let i=0;i<LB_N;i++){const p=_lb[i],q=_lb[Math.min(LB_N-1,i+1)],r=_lb[Math.max(0,i-1)];_c1.subVectors(q,r);_c2.crossVectors(_c1,_c3).normalize().multiplyScalar(ww);pa.setXYZ(i*2,p.x+_c2.x,p.y+_c2.y,p.z+_c2.z);pa.setXYZ(i*2+1,p.x-_c2.x,p.y-_c2.y,p.z-_c2.z);}
  pa.needsUpdate=true;L.t=L.life=life;L.m.visible=true;}}
function updZaps(dt){for(const L of LBOLTS){if(L.t<=0)continue;L.t-=dt;L.m.material.opacity=(L.t/L.life)*(0.6+Math.random()*0.4);if(L.t<=0)L.m.visible=false;}}
function thunder(big){const c=SFX.ctx;if(!c||G.muted)return;try{const len=big?1.6:0.5;const b=c.createBuffer(1,Math.floor(c.sampleRate*len),c.sampleRate);const d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,big?2:3);
 const s=c.createBufferSource();s.buffer=b;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=big?420:1100;const g=c.createGain();g.gain.value=big?0.55:0.22;s.connect(f);f.connect(g);g.connect(c.destination);s.start();}catch(e){}}
function bossFlash(){const el=document.getElementById('bossFlash');if(!el)return;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');RIVAL_FX.light.intensity=14;}
// ---------- 거대 보스 외형 (단계 누적 진화) ----------
function buildBossParts(t){if(RIVAL_FX.boss){RIVAL.P.g.remove(RIVAL_FX.boss);RIVAL_FX.boss.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});RIVAL_FX.boss=null;}RIVAL_FX.wings=[];RIVAL_FX.runes=[];if(!t)return;
 const B=new THREE.Group();const em=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:o!==undefined,opacity:o===undefined?1:o,blending:o!==undefined?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:o===undefined,side:THREE.DoubleSide,fog:false});
 const hl=t>=3?0.75:0.48,hr=t>=3?0.11:0.08;
 for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.ConeGeometry(hr,hl,10),em(0xff2a2a));h.position.set(0.12*s,1.98+hl*0.35,0.02);h.rotation.z=-0.55*s;B.add(h);const hg=new THREE.Mesh(new THREE.ConeGeometry(hr*1.8,hl*1.2,10),em(0xff0020,0.35));hg.position.copy(h.position);hg.rotation.copy(h.rotation);B.add(hg);}
 const storm=new THREE.Mesh(new THREE.SphereGeometry(1.6,18,12),em(0x900010,0.07+0.02*Math.min(t,5)));storm.position.y=1.1;storm.scale.set(1,1.3,1);B.add(storm);RIVAL_FX.storm=storm;
 if(t>=2){const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(1.4,0.9);sh.lineTo(1.25,0.25);sh.lineTo(1.7,-0.05);sh.lineTo(1.05,-0.3);sh.lineTo(1.25,-0.75);sh.lineTo(0.5,-0.45);sh.lineTo(0,-0.2);
  const ws=t>=3?1.4:1;for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.ShapeGeometry(sh),em(0xff1030,0.6));w.scale.set(s*ws,ws,1);w.position.set(0.1*s,1.5,-0.24);w.rotation.y=s*0.35;w.userData.s=s;B.add(w);RIVAL_FX.wings.push(w);}
  for(let k=0;k<5;k++){const sp=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.32,8),em(0xff3040));sp.position.set(0,0.95+k*0.17,-0.24);sp.rotation.x=-1.25;B.add(sp);}
  const nR=t>=3?3:2;for(let k=0;k<nR;k++){const r=new THREE.Mesh(new THREE.TorusGeometry(1.15-k*0.12,0.035,6,56),em(k%2?0xff6070:0xff1030,0.85));r.position.y=0.7+k*0.55;r.rotation.x=Math.PI/2+(k-1)*0.25;r.userData.dir=k%2?-1:1;B.add(r);RIVAL_FX.runes.push(r);}}
 if(t>=3){const cr=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.2,0.12,12,1,true),em(0xffb020));cr.position.y=2.02;B.add(cr);for(let k=0;k<6;k++){const a=k/6*TAU;const c=new THREE.Mesh(new THREE.ConeGeometry(0.035,0.16,6),em(0xffd060));c.position.set(Math.cos(a)*0.18,2.15,Math.sin(a)*0.18);B.add(c);}}
 RIVAL.P.g.add(B);RIVAL_FX.boss=B;}
function drawRivalPlate(d){const c=RIVAL_FX.cv,x=c.getContext('2d');x.clearRect(0,0,512,190);const boss=RIVAL.boss;
 x.fillStyle=boss?'rgba(60,0,0,.9)':'rgba(30,0,6,.82)';x.strokeStyle=boss?'#ffb020':'#ff3050';x.lineWidth=boss?7:5;x.beginPath();x.roundRect?x.roundRect(6,6,500,136,24):x.rect(6,6,500,136);x.fill();x.stroke();
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff0f2';x.font='bold 36px sans-serif';
 x.fillText(boss?'⚡ BOSS Lv.'+RIVAL.lvl+' · 제'+boss+'단계':'Lv.'+RIVAL.lvl+' ⚔️ 흑산타 라이벌 · '+Math.round(d)+'m',256,46);
 x.font='bold 28px sans-serif';x.fillStyle=boss?'#ffd060':'#ffb0bb';x.fillText(boss?bossTitle(boss)+' · '+Math.round(d)+'m':'⚡ 다음 거대 보스까지 '+nextBossIn()+'킬',256,104);
 x.fillStyle='rgba(0,0,0,.7)';x.fillRect(40,152,432,26);const k=Math.max(0,RIVAL.hp/RIVAL.max);x.fillStyle=k>0.5?'#ff3050':k>0.25?'#ff8a30':'#ffd040';x.fillRect(43,155,426*k,20);
 RIVAL_FX.tex.needsUpdate=true;}
function rivalSpot(minD,maxD){const pp=player.pos;for(let i=0;i<80;i++){const a=rand(0,TAU),r=rand(minD,maxD);const x=pp.x+Math.cos(a)*r,z=pp.z+Math.sin(a)*r;if(validSpot(x,z,3))return [x,z];}return nudgeSpot(clamp(pp.x+120,-480,480),clamp(pp.z,-480,480),3);}
function spawnRival(first){const k=G.kills.me;const boss=(!first&&k>0&&k%5===0&&RIVAL.lastBossKills!==k)?k/5:0;if(boss)RIVAL.lastBossKills=k;
 RIVAL.boss=boss;RIVAL.S=boss?Math.min(6.2,3.0+0.8*(boss-1)):1;RIVAL.P.g.scale.setScalar(1.12*RIVAL.S);buildBossParts(boss);RIVAL_FX.light.distance=22*RIVAL.S;for(const m of RIVAL.P.meshes){m.material.emissiveIntensity=boss?1.15:0.9;m.material.emissive.setHex(boss?0xa00018:0x7a0010);}RIVAL_FX.core.visible=!boss;{const bw=(boss?1.7:1)/RIVAL.S;RIVAL_FX.beam.scale.set(bw,1,bw);RIVAL_FX.beamCore.scale.set(bw,1,bw);RIVAL_FX.aura.visible=!boss;}
 const [x,z]=rivalSpot(first?110:(boss?70:90),first?150:(boss?110:170));RIVAL.x=x;RIVAL.z=z;RIVAL.y=getSurfaceHeight(x,z);rivalApplyStats(false);RIVAL.dead=false;RIVAL.fire=2;RIVAL.strikeT=4;RIVAL.shockT=5;RIVAL.chain=0;RIVAL.P.g.visible=true;RIVAL.P.anim='idle';RIVAL.plateT=0;
 if(boss){banner('⚡ 제'+boss+'단계 '+bossTitle(boss)+' 강림!','('+k+'킬 돌파) 붉은 뇌전의 거대 보스 — BOSS Lv.'+RIVAL.lvl,'#ff3a3a',3.2);toast('⚡ 제'+boss+'단계 '+bossTitle(boss)+' 강림! ('+k+'킬 돌파)',3);thunder(true);bossFlash();rivalBeep(3);}
 else if(!first){toast('⚠️ 흑산타 라이벌이 다시 나타났사옵니다! (Lv.'+RIVAL.lvl+')',2.2);rivalBeep(2);}}
function hurtRival(dmg){if(RIVAL.dead||!RIVAL.P)return;dmg*=atkMul();RIVAL.hp-=dmg;SFX.hit();hitMark();RIVAL.plateT=0;RIVAL.hurtT=0.15;
 for(let i=0;i<6;i++)spawnFx('spark',new THREE.Vector3(RIVAL.x,RIVAL.y+1.3*RIVAL.S,RIVAL.z),new THREE.Vector3(rand(-3,3),rand(1,4),rand(-3,3)),0.45,0xff2030);
 if(RIVAL.hp<=0)killRival();}
function killRival(){if(RIVAL.dead)return;RIVAL.dead=true;RIVAL.quietUntil=performance.now()+4000;RIVAL.hp=0;G.kills.me++;RIVAL.respawn=7;const boss=RIVAL.boss,S=RIVAL.S;
 for(let i=0;i<(boss?90:40);i++)spawnFx(i%2?'fire':'spark',new THREE.Vector3(RIVAL.x+rand(-S,S),RIVAL.y+1.2*S,RIVAL.z+rand(-S,S)),new THREE.Vector3(rand(-6,6)*(boss?2:1),rand(2,9),rand(-6,6)*(boss?2:1)),rand(0.5,1.1),0xff2030);
 SFX.boom(false);SFX.fanfare();RIVAL.P.g.visible=false;for(const m of RIVAL_FX.warn)m.visible=false;RIVAL.strikes.length=0;RIVAL_FX.shock.visible=false;RIVAL.shock=null;
 if(boss)G.bestBoss=Math.max(G.bestBoss||0,boss);const bounty=boss?50000*boss:15000;addCash(bounty,boss?'👑':'⚔️',new THREE.Vector3(RIVAL.x,RIVAL.y+2.5*S,RIVAL.z));G.lastRivalBounty=bounty;
 if(boss){banner('👑 제'+boss+'단계 '+bossTitle(boss)+' 토벌!','스코어 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌 · 현상금 +'+fmt(bounty),'#ffd23f',3);thunder(true);bossFlash();
  toast('👑 거대 보스 토벌! 스코어 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌 (+'+fmt(bounty)+')',3);rivalFeed('👑 제'+boss+'단계 보스 토벌! 전하 '+G.kills.me+' : '+G.kills.rival,'win');}
 else{toast('🏆 흑산타 라이벌 처치! 스코어 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌 (+₩15,000)',3);rivalFeed('🏆 라이벌 처치! 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌','win');}
 const nC=boss>=2?2:1;for(let i=0;i<nC;i++)dropCrate(RIVAL.x+rand(-3,3)*S,RIVAL.z+rand(-3,3)*S);}
function onRivalKilledPlayer(){G.kills.rival++;toast('💀 라이벌에게 당했사옵니다! 스코어 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌',3);rivalFeed('💀 라이벌에게 당함! 전하 '+G.kills.me+' : '+G.kills.rival+' 라이벌','lose');
 setTimeout(()=>{if(!RIVAL.dead){const [x,z]=rivalSpot(110,160);RIVAL.x=x;RIVAL.z=z;RIVAL.y=getSurfaceHeight(x,z);RIVAL.hp=RIVAL.max;}},2700);}
// ---------- 보급상자 ----------
const CRATES=[];
function dropCrate(x,z){while(CRATES.length>=5){const C=CRATES.shift();scene.remove(C.g);C.g.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});}[x,z]=nudgeSpot(x,z,1.5);const g=new THREE.Group();const box=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.0,1.3),new THREE.MeshStandardMaterial({color:0x8a1020,emissive:0x400008,roughness:0.6}));box.position.y=0.5;g.add(box);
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
// ---------- 경보 ----------
function rivalBeep(n){const c=SFX.ctx;if(!c||G.muted)return;for(let i=0;i<n;i++){const t=c.currentTime+i*0.16,o=c.createOscillator(),g=c.createGain();o.type='square';o.frequency.setValueAtTime(1180,t);o.frequency.exponentialRampToValueAtTime(820,t+0.11);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.09,t+0.01);g.gain.exponentialRampToValueAtTime(0.001,t+0.13);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+0.16);}}
let feedT=0;function rivalFeed(t,cls){const el=document.getElementById('rivalAlert');if(!el)return;el.textContent=t;el.className='show '+cls;feedT=2.8;}
let _ks='';
function updRivalHUD(dt,d){const ks=document.getElementById('kscore'),al=document.getElementById('rivalAlert'),vg=document.getElementById('rivalVig');if(!ks)return;
 let arr='';if(!RIVAL.dead){const f=new THREE.Vector3();camera.getWorldDirection(f);const L=Math.hypot(f.x,f.z)||1;const fx=f.x/L,fz=f.z/L,rx=-fz,rz=fx;const dx=RIVAL.x-player.pos.x,dz=RIVAL.z-player.pos.z;const ang=Math.atan2(dx*rx+dz*rz,dx*fx+dz*fz)*180/Math.PI;arr='<i class="karr" style="transform:rotate('+Math.round(ang)+'deg)">▲</i>'+Math.round(d)+'m';}else arr='<i class="kres">⏳</i>';
 const bi=(!RIVAL.dead&&RIVAL.boss)?' · <em class="kboss">⚡BOSS '+RIVAL.boss+'단계</em>':(G.kills.me>0&&G.kills.me%5===0&&RIVAL.lastBossKills!==G.kills.me)?' · <em class="kboss">⚡보스 임박</em>':' · <em>⚡'+nextBossIn()+'킬</em>';
 const h='⚔️ 전하 <b>'+G.kills.me+'</b> : <b>'+G.kills.rival+'</b> 라이벌 · '+arr+bi;if(h!==_ks){_ks=h;ks.innerHTML=h;}
 const R=RIVAL.S*8;let lvl=0;if(!RIVAL.dead&&G.started&&!G.dead){lvl=d<25+R?2:d<55+R?1:0;}
 if(feedT>0){feedT-=dt;if(feedT<=0)al.className='';}
 else{const nm=RIVAL.boss?'⚡ 거대 보스':'라이벌';if(lvl===2){al.textContent='🚨 '+nm+' 코앞! 교전 주의! ('+Math.round(d)+'m)';al.className='show danger';}else if(lvl===1){al.textContent='⚠️ '+nm+' 접근 중! ('+Math.round(d)+'m)';al.className='show near';}else al.className='';}
 vg.className=lvl===2?'on danger':lvl===1?'on':'';
 RIVAL.beepT-=dt;if(lvl>RIVAL.alert||(lvl>0&&RIVAL.beepT<=0)){rivalBeep(lvl===2?3:2);RIVAL.beepT=lvl===2?2.5:5;}RIVAL.alert=lvl;}
// ---------- 공격 패턴 ----------
const _rv1=new THREE.Vector3(),_rv2=new THREE.Vector3(),_rv3=new THREE.Vector3();
function fireBolt(from,dir,speed){const b=RIVAL.bolts.find(x=>x.t<=0);if(!b)return;const s=RIVAL.boss?2.2:1;b.m.position.copy(from);b.v.copy(dir).multiplyScalar(speed);b.t=1.4;b.m.scale.set(s,s,s*3.2);_rv3.copy(from).add(dir);b.m.lookAt(_rv3);b.m.visible=true;}
function rivalShoot(d){const pp=player.pos,S=RIVAL.S;_rv1.set(RIVAL.x+Math.sin(RIVAL.h)*0.6*S,RIVAL.y+1.45*S,RIVAL.z+Math.cos(RIVAL.h)*0.6*S);
 const acc=Math.random()<clamp(0.66-d*0.008,0.3,0.66);_rv2.set(pp.x+(acc?0:rand(-2.5,2.5)),pp.y+1.1+(acc?0:rand(-1,1.2)),pp.z+(acc?0:rand(-2.5,2.5)));
 const dir=_rv2.clone().sub(_rv1).normalize();const t=RIVAL.boss;const n=!t?1:t===1?3:Math.min(9,5+2*Math.max(0,t-3));RIVAL.lastSpread=n;
 for(let i=0;i<n;i++){const dd=dir.clone().applyAxisAngle(_UP,(i-(n-1)/2)*0.2);fireBolt(_rv1,dd,t?58:75);}
 spawnFx('flash',_rv1.clone(),new THREE.Vector3(),0.07,0xff2030);SFX.shot('rifle');}
function rivalStrikeAt(x,z){const m=RIVAL_FX.warn.find(w=>!w.visible);if(!m)return;const gy=getSurfaceHeight(x,z);m.position.set(x,gy+0.12,z);m.visible=true;RIVAL.strikes.push({x,z,gy,t:1.1,m});}
function rivalShockwave(){RIVAL.shock={r:1,x:RIVAL.x,z:RIVAL.z,y:RIVAL.y,hit:false};RIVAL_FX.shock.visible=true;thunder(false);}
function updBossAttacks(dt,d){const t=RIVAL.boss,pp=player.pos;
 for(let i=RIVAL.strikes.length-1;i>=0;i--){const s=RIVAL.strikes[i];s.t-=dt;s.m.material.opacity=0.45+0.45*Math.abs(Math.sin(s.t*14));s.m.scale.setScalar(1+0.25*(1.1-s.t));
  if(s.t<=0){s.m.visible=false;RIVAL.strikes.splice(i,1);_rv1.set(s.x,s.gy+95,s.z);_rv2.set(s.x,s.gy,s.z);zap(_rv1,_rv2,1.6,0.3);zap(_rv1,_rv2,0.9,0.22);bossFlash();thunder(false);
   for(let k=0;k<16;k++)spawnFx('spark',_rv2.clone(),new THREE.Vector3(rand(-7,7),rand(2,9),rand(-7,7)),0.6,0xff2030);
   if(!G.dead&&Math.hypot(pp.x-s.x,pp.z-s.z)<3.4&&pp.y-s.gy<4){rivalHit('strike');toast('⚡ 붉은 낙뢰 직격!',1.2);}}}
 if(RIVAL.shock){const w=RIVAL.shock;w.r+=24*dt;RIVAL_FX.shock.position.set(w.x,w.y+0.6,w.z);RIVAL_FX.shock.scale.set(w.r,w.r,1+w.r*0.08);RIVAL_FX.shock.material.opacity=Math.max(0,0.95-w.r/26);
  const dp=Math.hypot(pp.x-w.x,pp.z-w.z);if(!w.hit&&!G.dead&&Math.abs(dp-w.r)<1.6&&Math.abs(pp.y-w.y)<2.5){w.hit=true;rivalHit('shock');toast('💥 뇌전 충격파에 휩쓸렸사옵니다!',1.2);}
  if(w.r>24){RIVAL.shock=null;RIVAL_FX.shock.visible=false;}}
 if(!t||RIVAL.dead)return;const S=RIVAL.S;
 RIVAL.arcT-=dt;if(RIVAL.arcT<=0){RIVAL.arcT=rand(0.1,0.3)/(1+0.3*t);const n=1+Math.min(4,t);for(let k=0;k<n;k++){_rv1.set(RIVAL.x+rand(-0.7,0.7)*S,RIVAL.y+rand(0.3,2.1)*S,RIVAL.z+rand(-0.7,0.7)*S);_rv2.set(RIVAL.x+rand(-1.3,1.3)*S,RIVAL.y+rand(0,2.3)*S,RIVAL.z+rand(-1.3,1.3)*S);zap(_rv1,_rv2,0.09*S,0.12);}}
 RIVAL.skyT-=dt;if(RIVAL.skyT<=0){RIVAL.skyT=rand(0.7,1.8)/(1+0.25*t);const a=rand(0,TAU),r=rand(2,7)*S;const x=RIVAL.x+Math.cos(a)*r,z=RIVAL.z+Math.sin(a)*r,gy=getSurfaceHeight(x,z);_rv1.set(x,gy+110,z);_rv2.set(x,gy,z);zap(_rv1,_rv2,1.3,0.22);RIVAL_FX.light.intensity=10;if(d<120)thunder(false);}
 const active=G.started&&!G.dead&&!G.jailed&&player.state!=='sky';if(!active)return;
 if(t>=2){RIVAL.strikeT-=dt;if(RIVAL.strikeT<=0&&d<90){RIVAL.strikeT=t>=3?5:6;RIVAL.chain=t>=3?3:1;RIVAL.chainT=0;}
  if(RIVAL.chain>0){RIVAL.chainT-=dt;if(RIVAL.chainT<=0){RIVAL.chain--;RIVAL.chainT=0.6;rivalStrikeAt(pp.x,pp.z);}}}
 if(t>=3){RIVAL.shockT-=dt;if(RIVAL.shockT<=0&&d<14+S*2&&!RIVAL.shock){RIVAL.shockT=6;rivalShockwave();}}}
function updRival(dt){if(!RIVAL.init){RIVAL.init=true;spawnRival(true);}updCrates(dt);updZaps(dt);
 const pp=player.pos;
 for(const b of RIVAL.bolts){if(b.t<=0)continue;b.t-=dt;b.m.position.addScaledVector(b.v,dt);if(Math.random()<0.4)spawnFx('spark',b.m.position.clone(),new THREE.Vector3(),0.18,0xff3040);
  if(!G.dead&&Math.hypot(b.m.position.x-pp.x,b.m.position.y-(pp.y+1.1),b.m.position.z-pp.z)<(RIVAL.boss?1.3:0.95)){b.t=0;rivalHit('bolt');}
  if(b.t<=0)b.m.visible=false;}
 const d=Math.hypot(RIVAL.x-pp.x,RIVAL.z-pp.z);
 updBossAttacks(dt,d);
 if(RIVAL.dead){RIVAL.respawn-=dt;if(RIVAL.respawn<=0)spawnRival(false);updRivalHUD(dt,d);return;}
 if(RIVAL.statLv!==G.lv)rivalApplyStats(true);
 const P=RIVAL.P,S=RIVAL.S;let spd=0;RIVAL.strT-=dt;
 const active=G.started&&!G.dead&&!G.jailed&&player.state!=='sky';const range=RIVAL.boss?65:45;
 if(active){const toP=Math.atan2(pp.x-RIVAL.x,pp.z-RIVAL.z);let mv=toP;const near=11+S*3;
  if(d>32+S*4){spd=RIVAL.boss?5.4:6.4;}
  else if(d>near){if(RIVAL.strT<=0){RIVAL.strT=rand(1.2,2.4);RIVAL.strafe=Math.random()<0.5?-1:1;}mv=toP+RIVAL.strafe*1.25;spd=3.6;}
  else{mv=toP+Math.PI+RIVAL.strafe*0.6;spd=3.4;}
  RIVAL.x+=Math.sin(mv)*spd*dt;RIVAL.z+=Math.cos(mv)*spd*dt;RIVAL.x=clamp(RIVAL.x,-488,488);RIVAL.z=clamp(RIVAL.z,-488,488);RIVAL.hitWall=false;collide(RIVAL,0.5,RIVAL.y);if(RIVAL.hitWall&&d>near)RIVAL.strafe*=-1;
  RIVAL.h=lerpAng(RIVAL.h,d<range?toP:mv,dt*8);
  RIVAL.fire-=dt;if(d<range&&RIVAL.fire<=0){RIVAL.fire=RIVAL.boss?rand(1.2,1.7):rand(0.85,1.35);rivalShoot(d);}}
 RIVAL.y=getSurfaceHeight(RIVAL.x,RIVAL.z,RIVAL.y+0.6);RIVAL.speed=spd;
 P.anim=active&&d<range&&spd<4?'aim':spd>4?'run':spd>0.3?'walk':'idle';poseHuman(P,dt,{speed:spd/S});
 P.g.position.set(RIVAL.x,RIVAL.y,RIVAL.z);P.g.rotation.y=RIVAL.h;
 const tm=G.now,tb=RIVAL.boss;RIVAL_FX.ring.rotation.z+=dt*3.2*(1+tb*0.4);RIVAL_FX.ring2.rotation.z-=dt*2.1*(1+tb*0.4);const pl=1+Math.sin(tm*6)*0.08;RIVAL_FX.aura.scale.set(0.9*pl,1.35*pl,0.9*pl);RIVAL_FX.aura.material.opacity=(tb?0.08:0.18)+0.06*Math.sin(tm*5)+(RIVAL.hurtT>0?0.3:0);if(RIVAL.hurtT>0)RIVAL.hurtT-=dt;
 for(const r of RIVAL_FX.runes)r.rotation.z+=dt*r.userData.dir*(1.5+tb*0.5);for(const w of RIVAL_FX.wings)w.rotation.y=w.userData.s*(0.35+Math.sin(tm*3)*0.25);
 RIVAL_FX.beam.material.opacity=(tb?0.36:0.24)+0.08*Math.sin(tm*3);RIVAL_FX.light.intensity=Math.max(2.6+Math.sin(tm*7)*0.8,RIVAL_FX.light.intensity*0.9);
 const k=1+Math.min(3,d/40),GS=1.12*S;RIVAL_FX.plate.scale.set(1.5*k*512/190/GS*(tb?1.4:1),1.5*k/GS*(tb?1.4:1),1);RIVAL_FX.plate.position.y=(2.3*GS+1.0+k*0.4)/GS;
 RIVAL.plateT-=dt;if(RIVAL.plateT<=0){RIVAL.plateT=0.25;drawRivalPlate(d);}
 updRivalHUD(dt,d);}
