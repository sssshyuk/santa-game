// ---------- 🚨 경찰 진영 단계적 강화 + 💗 호감도·선물·아군 지원 ----------
G.wantT=0;G.copTierMax=1;G.gifts=10;G.allyAlertT=0;G.webT=0;G.allyStats={hits:0,dmg:0,shots:0};
const COP_TYPES={
 swat:{t:2,label:'SWAT 특공대',icon:'🚨',hp:180,bounty:12000,rof:1.7,dmg:[6,10],tcol:0xffd060,spd:1.15},
 armor:{t:3,label:'🛡️ 기갑부대',icon:'🛡️',hp:380,bounty:25000,rof:0.8,dmg:[12,18],tcol:0xff9a30,spd:0.85,scale:1.3,boom:true,take:0.8},
 iron:{t:4,label:'⚡ 아이언 가디언',icon:'⚡',hp:520,bounty:65000,rof:1.4,dmg:[10,16],tcol:0x60c8ff,spd:1.2,hover:3.2,tpl:'cit_m',rc:{coat:0xb0141c,pants:0xb0141c,hat:0xd8a920,scarf:0xd8a920}},
 shield:{t:4,label:'🛡️ 캡틴 실드',icon:'🛡️',hp:600,bounty:55000,rof:0.9,dmg:[12,18],tcol:0x8ab4ff,spd:1.35,take:0.55,tpl:'cit_m',rc:{coat:0x1c3a8a,pants:0x1c3a8a,hat:0x1c3a8a,scarf:0xc81e2a}},
 falcon:{t:4,label:'🦅 스카이 팔콘',icon:'🦅',hp:480,bounty:60000,rof:2.2,dmg:[6,10],tcol:0xc0e0ff,spd:1.3,hover:5,tpl:'cit_m',rc:{coat:0x3a3e48,pants:0x22252c,hat:0xb01c24,scarf:0xb01c24}},
 spider:{t:4,label:'🕸️ 웹 스파이더',icon:'🕸️',hp:460,bounty:55000,rof:1.2,dmg:[6,10],tcol:0xffffff,spd:1.7,web:true,jump:true,tpl:'cit_f',rc:{coat:0xc8141c,pants:0x1c3aa8,hat:0xc8141c,scarf:0x1c3aa8}}};
const HEROES=['iron','shield','falcon','spider'];let heroIdx=0;
function copTierNow(){const w=G.wanted,t=G.wantT||0;if(w>=5||(w>=4&&t>50))return 4;if(w>=4||(w>=3&&t>40))return 3;if(w>=3||(w>=2&&t>25))return 2;return 1;}
const TIER_MSG={2:'🚨 SWAT 특공대 출동!',3:'🛡️ 기갑부대 투입!',4:'⚡ 비상! 히어로 특임대(아이언 가디언·캡틴 실드·스카이 팔콘·웹 스파이더) 출격!!'};
function applyCopTier(e){const tier=copTierNow();if(tier<2)return;let type;if(tier===2)type='swat';else if(tier===3)type=Math.random()<0.75?'armor':'swat';else type=Math.random()<0.8?HEROES[heroIdx++%4]:'armor';
 setCopType(e,type);if(tier>G.copTierMax){G.copTierMax=tier;toast(TIER_MSG[tier],2.6);if(tier===4)banner('⚡ 히어로 특임대 출격!!','아이언 가디언 · 캡틴 실드 · 스카이 팔콘 · 웹 스파이더','#60c8ff',2.6);SFX.chime&&SFX.chime();}}
const _em=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:o!==undefined,opacity:o===undefined?1:o,blending:o!==undefined?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:o===undefined,side:THREE.DoubleSide});
const _st=(c,m)=>new THREE.MeshStandardMaterial({color:c,metalness:m||0.4,roughness:0.45});
function setCopType(e,type){const T=COP_TYPES[type];if(!T)return;
 if(T.tpl){const old=e.P;const P=makeHuman({tpl:T.tpl,scale:1.04,recolor:T.rc});P.g.position.copy(old.g.position);scene.remove(old.g);try{disposeHuman(old);}catch(_){}scene.add(P.g);e.P=P;if(e.weap){P.arms[1].grip.add(e.weap);}}
 const P=e.P;e.copType=type;e.label=T.label;e.icon=T.icon;e.maxHp=e.hp=T.hp;e.bounty=T.bounty;e.rof=T.rof;e.dmgR=T.dmg;e.tcol=T.tcol;e.spdM=T.spd;e.hover=T.hover||0;e.take=T.take||1;e.web=!!T.web;e.jump=!!T.jump;e.boomShot=!!T.boom;
 if(T.scale)P.g.scale.multiplyScalar(T.scale);
 const top=1.78,g=P.g,add=(m,x,y,z)=>{m.position.set(x,y,z);g.add(m);return m;};
 if(type==='swat'){add(new THREE.Mesh(new THREE.SphereGeometry(0.17,14,10,0,TAU,0,Math.PI*0.6),_st(0x111114)),0,top-0.14,0);add(new THREE.Mesh(new THREE.BoxGeometry(0.26,0.06,0.04),_em(0x3a6aff,0.7)),0,top-0.2,0.15);add(new THREE.Mesh(new THREE.BoxGeometry(0.44,0.36,0.3),_st(0x15161a,0.2)),0,1.25,0);}
 else if(type==='armor'){add(new THREE.Mesh(new THREE.BoxGeometry(0.56,0.52,0.38),_st(0x4a5040,0.6)),0,1.22,0);for(const s of[-1,1])add(new THREE.Mesh(new THREE.BoxGeometry(0.22,0.14,0.3),_st(0x3c4234,0.6)),0.32*s,1.5,0);
  add(new THREE.Mesh(new THREE.SphereGeometry(0.18,14,10),_st(0x30342c,0.6)),0,top-0.12,0);const c=add(new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.09,0.6,10),_st(0x22241e,0.8)),0.34,1.68,0.1);c.rotation.x=Math.PI/2;}
 else if(type==='iron'){add(new THREE.Mesh(new THREE.CircleGeometry(0.07,16),_em(0x9be8ff)),0,1.36,0.17);add(new THREE.Mesh(new THREE.SphereGeometry(0.15,12,10),_em(0x9be8ff,0.5)),0,1.36,0.17);add(new THREE.Mesh(new THREE.SphereGeometry(0.16,14,10),_st(0xd8a920,0.8)),0,top-0.12,0);
  for(const s of[-1,1])add(new THREE.Mesh(new THREE.ConeGeometry(0.1,0.5,10),_em(0x60c8ff,0.55)),0.12*s,-0.2,0).rotation.x=Math.PI;}
 else if(type==='shield'){const sh=new THREE.Group();const rings=[[0.42,0xc81e2a],[0.33,0xeeeeee],[0.24,0xc81e2a],[0.15,0x1c3a8a]];rings.forEach(([r,c],i)=>{const m=new THREE.Mesh(new THREE.CircleGeometry(r,28),_st(c,0.7));m.position.z=0.01*i;sh.add(m);});
  const star=new THREE.Mesh(new THREE.CircleGeometry(0.09,5),_st(0xffffff,0.3));star.position.z=0.05;sh.add(star);sh.position.set(-0.36,1.15,0.12);sh.rotation.y=-0.5;g.add(sh);}
 else if(type==='falcon'){for(const s of[-1,1]){const w=add(new THREE.Mesh(new THREE.BoxGeometry(1.15,0.04,0.34),_st(0x9aa2ae,0.8)),0.62*s,1.42,-0.22);w.rotation.z=0.35*s;w.rotation.y=-0.2*s;}add(new THREE.Mesh(new THREE.BoxGeometry(0.3,0.4,0.12),_st(0x50555e,0.7)),0,1.3,-0.2);}
 else if(type==='spider'){add(new THREE.Mesh(new THREE.SphereGeometry(0.155,14,10),_st(0xc8141c,0.2)),0,top-0.13,0.01);for(const s of[-1,1])add(new THREE.Mesh(new THREE.CircleGeometry(0.045,10),_em(0xffffff)),0.06*s,top-0.11,0.16);
  add(new THREE.Mesh(new THREE.CircleGeometry(0.1,12),_em(0x111111)),0,1.32,0.17);}
 P.g.children.forEach(c=>{if(c!==P.root)c.traverse(o=>{o.userData.part=true;});});e.plateKey='';}
// 경찰 사격 피해(진영별) — 웹 스파이더 거미줄은 이속 둔화
function copHitPlayer(e){const r=e.dmgR||[4,8];G.lastAttacker=e;damagePlayer(rand(r[0],r[1])+G.wanted);
 if(e.web){G.webT=2;toast('🕸️ 거미줄에 걸렸사옵니다! 잠시 이속 둔화',1.2);}
 if(e.boomShot&&Math.random()<0.35){for(let i=0;i<10;i++)spawnFx('fire',player.pos.clone().add(new THREE.Vector3(0,1,0)),new THREE.Vector3(rand(-4,4),rand(2,6),rand(-4,4)),0.6,0xff8030);SFX.boom(false);damagePlayer(rand(6,10),true);}}
function copFriendly(e){return !!(e.ally||(e.aff>=2)||(e.aff>=1&&e.calmT>0));}
function makeArmoredCar(V){V.armored=true;V.hp=280;V.name='🛡️ 기갑 장갑차';V.g.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.multiplyScalar(0.35).add(new THREE.Color(0x1e2418));}});}
// ---------- 선물 & 호감도 ----------
const AFF_TXT=['','💗 호감 1/3','💖 우호 2/3','💙 아군 MAX'];
function personName(e){return e.name||(e.label?e.label:'👮 순경');}
function nearestCop(r){return nearestPerson(r||3.5,e=>e.kind==='cop'&&!e.dead&&!(e.aff>=3));}
function giveGift(e){if(!e)return false;if((e.aff||0)>=3){toast('💙 '+personName(e)+' — 이미 전하의 아군이옵니다',1.4);return false;}
 if(G.gifts<=0){toast('🎁 선물 꾸러미가 없사옵니다 — 🛒 상점에서 구매하시옵소서',1.6);return false;}
 G.gifts--;raiseAff(e);return true;}
function raiseAff(e){e.aff=Math.min(3,(e.aff||0)+1);e.cheer=2;e.busy=0;e.h=Math.atan2(player.pos.x-e.x,player.pos.z-e.z);for(let i=0;i<14;i++)spawnFx('heart',new THREE.Vector3(e.x,e.y+2.1,e.z),new THREE.Vector3(rand(-2,2),rand(2,4),rand(-2,2)),1.4);SFX.chime&&SFX.chime();
 const nm=personName(e);
 if(e.aff===1){e.calmT=40;toast('💗 '+nm+': "감사합니다, 전하!" (호감 1/3)',2);}
 else if(e.aff===2){if(e.kind==='cop'&&G.wanted>0){G.wanted=Math.max(0,G.wanted-1);G.cool+=2;toast('🫡 '+nm+' 경례! 수사망 완화 — 수배 ★'+G.wanted+' (우호 2/3)',2.2);}else toast('🫡 '+nm+': "전하를 돕겠사옵니다!" (우호 2/3)',2);}
 else{makeAlly(e);toast('💙 '+nm+' — 전하의 아군 MAX! 위기 시 함께 싸우옵니다',2.4);}
 e.plateKey='';}
function makeAlly(e){e.ally=true;e.aim=false;e.koT=0;e.hp=e.maxHp||100;e.slot=rand(0,TAU);
 if(!e.allyAura){const a=new THREE.Mesh(new THREE.SphereGeometry(0.85,14,10),new THREE.MeshBasicMaterial({color:0x3aa0ff,transparent:true,opacity:0.18,blending:THREE.AdditiveBlending,depthWrite:false}));a.position.y=1;a.scale.set(1,1.3,1);e.P.g.add(a);e.allyAura=a;}}
function giveCopGift(){const e=nearestCop(3.5);if(!e)return false;giveGift(e);return true;}
// ---------- 아군 행동: 근접 육탄 전용 · 불사(기절 후 기상) · 약한 공격 ----------
const MELEE=[['👊 퍽!','#ffd23f'],['🦵 킥!','#ffb060'],['🦷 앙!','#ff8aa0']];
function allyTargets(){const pp=player.pos,out=[];if(!RIVAL.dead&&RIVAL.P)out.push({kind:'rival',o:RIVAL,x:RIVAL.x,z:RIVAL.z,r:0.8*RIVAL.S});
 if(G.wanted>0)for(const c of COPS){if(!c.dead&&!c.ally&&!copFriendly(c)&&Math.hypot(c.x-pp.x,c.z-pp.z)<45)out.push({kind:'cop',o:c,x:c.x,z:c.z,r:0.5});}
 for(const A of ANIMALS){if(!A.dead&&A.S.pred&&Math.hypot(A.x-pp.x,A.z-pp.z)<45)out.push({kind:'animal',o:A,x:A.x,z:A.z,r:A.S.r||0.8});}return out;}
function allyHurt(e,d){if(e.koT>0)return;e.hp=(e.hp==null?100:e.hp)-d;if(e.hp<=0){e.hp=0;e.koT=3.5;e.dead=false;popup('💫 기절','#ffd23f',new THREE.Vector3(e.x,e.y+2,e.z));e.plateKey='';}}
function allyStrike(e,T){const d=rand(4,8),mv=MELEE[Math.floor(Math.random()*3)];e.punchT=0.35;G.allyStats.hits++;G.allyStats.dmg+=d;SFX.hit&&SFX.hit();
 const hp=new THREE.Vector3(T.x,(T.kind==='rival'?RIVAL.y+1.2*RIVAL.S:T.o.y+1.2),T.z);popup(mv[0],mv[1],hp);for(let i=0;i<4;i++)spawnFx('spark',hp.clone(),new THREE.Vector3(rand(-2,2),rand(1,3),rand(-2,2)),0.3,0xffe080);
 if(T.kind==='rival'){RIVAL.hp-=d;RIVAL.plateT=0;if(RIVAL.hp<=0)killRival();if(Math.random()<(RIVAL.boss?0.6:0.35))allyHurt(e,rand(15,35));}
 else if(T.kind==='cop'){const c=T.o;c.hp-=d;c.knock=0.25;if(c.hp<=0){c.dead=true;c.anim='fall';c.respawn=25;}if(Math.random()<0.4)allyHurt(e,rand(8,16));}
 else{const A=T.o;if(typeof hurtAnimal==='function')hurtAnimal(A,d/atkMul());if(Math.random()<0.4)allyHurt(e,rand(6,14));}}
function allyThink(e,dt,dpl){const pp=player.pos;e.aim=false;if(e.punchT>0)e.punchT-=dt;
 if(e.koT>0){e.koT-=dt;if(e.koT<=0){e.hp=e.maxHp||100;popup('💪 재합류!','#7cc8ff',new THREE.Vector3(e.x,e.y+2.2,e.z));e.plateKey='';}return 0;}
 if(G.allyAlertT>0&&!G.dead){let T=null,td=1e9;for(const c of allyTargets()){const dd=Math.hypot(c.x-e.x,c.z-e.z);if(dd<td){td=dd;T=c;}}
  if(T&&td<70){e.target=T.kind;e.tx=T.x;e.tz=T.z;if(td>T.r+1.3)return 6.4;e.h=Math.atan2(T.x-e.x,T.z-e.z);e.atkCd=(e.atkCd||0)-dt;if(e.atkCd<=0){e.atkCd=rand(1.2,1.5);allyStrike(e,T);}return 0;}}
 e.target=null;if(dpl>70){const a=e.slot||0;e.x=pp.x+Math.cos(a)*6;e.z=pp.z+Math.sin(a)*6;e.y=getSurfaceHeight(e.x,e.z);return 0;}
 const a=(e.slot||0)+G.now*0.05;e.tx=pp.x+Math.cos(a)*4.5;e.tz=pp.z+Math.sin(a)*4.5;const d=Math.hypot(e.tx-e.x,e.tz-e.z);return d>10?6.2:d>1.5?2.4:0;}
// ---------- 이름표/등급/호감도/체력 배지 ----------
const INFOP=[];
function infoKey(e){const hp=e.copType&&!e.ally?Math.round(10*Math.max(0,e.hp)/(e.maxHp||100)):-1;return [e.copType||'',e.aff||0,e.koT>0?1:0,hp].join('|');}
function drawInfo(e){if(!e.infoCv){e.infoCv=document.createElement('canvas');e.infoCv.width=512;e.infoCv.height=150;e.infoTex=new THREE.CanvasTexture(e.infoCv);
  e.info=new THREE.Sprite(new THREE.SpriteMaterial({map:e.infoTex,transparent:true,depthWrite:false,depthTest:true}));e.info.renderOrder=6;e.P.g.add(e.info);INFOP.push(e);}
 const x=e.infoCv.getContext('2d');x.clearRect(0,0,512,150);const lines=[];if(e.kind==='cop')lines.push(e.label||'👮 순경');
 if(e.koT>0)lines.push('💫 기절');else if(e.aff)lines.push(AFF_TXT[e.aff]);
 const ally=e.ally;x.fillStyle=ally?'rgba(10,30,70,.85)':e.copType?'rgba(20,24,40,.85)':'rgba(60,10,40,.8)';x.strokeStyle=ally?'#5ab0ff':e.copType?'#9ab0ff':'#ff8ac0';x.lineWidth=5;x.beginPath();x.roundRect?x.roundRect(10,6,492,100,22):x.rect(10,6,492,100);x.fill();x.stroke();
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.font='bold '+(lines.length>1?34:44)+'px sans-serif';
 if(lines.length>1){x.fillText(lines[0],256,36);x.fillStyle=ally?'#9fd4ff':'#ffc0dc';x.fillText(lines[1],256,78);}else x.fillText(lines[0]||'',256,56);
 if(e.copType&&!ally){x.fillStyle='rgba(0,0,0,.7)';x.fillRect(46,116,420,24);const k=Math.max(0,e.hp/(e.maxHp||100));x.fillStyle=k>0.5?'#4adf6a':k>0.25?'#ffb030':'#ff4040';x.fillRect(49,119,414*k,18);}
 e.infoTex.needsUpdate=true;}
function updInfoPlates(){const pp=player.pos;for(const e of PEOPLE){if(e.kind!=='cop'&&!(e.kind==='friend'&&e.aff))continue;if(!e.copType&&!e.aff&&!e.info)continue;
  const k=infoKey(e);if(k!==e.plateKey){e.plateKey=k;drawInfo(e);}
  const d=Math.hypot(e.x-pp.x,e.z-pp.z);e.info.visible=!e.dead&&d<90&&e.P.g.visible;if(!e.info.visible)continue;const s=e.P.g.scale.x||1;const kk=(1+Math.min(1.4,d/40)*0.6)/s;
  e.info.scale.set(1.05*kk*512/150,1.05*kk,1);e.info.position.y=(e.kind==='friend'?(e.plateBaseY||3.2)+0.95:2.55/(s/1.02)+0.2);}
 for(let i=INFOP.length-1;i>=0;i--)if(INFOP[i].removed)INFOP.splice(i,1);}
function updAllies(dt){if(G.wanted>0)G.wantT+=dt;else G.wantT=0;if(G.allyAlertT>0)G.allyAlertT-=dt;if(G.webT>0)G.webT-=dt;
 for(const e of PEOPLE){if(e.calmT>0)e.calmT-=dt;if(e.jump&&!e.dead&&G.wanted>0&&!(e.vy>0)&&Math.random()<dt*0.6)e.vy=8;}
 updInfoPlates();}
