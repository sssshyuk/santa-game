// ---------- MAIN: player, controls, HUD, maps, loop ----------
const player={P:makeChar('전하'),pos:new THREE.Vector3(0,0,24),h:Math.PI,vy:0,spd:0,state:'foot',veh:null,busy:0,aimT:0,swingT:0,tumble:0};scene.add(player.P.g);
const pIn={f:0,s:0,up:false,down:false,boost:false,jump:false,jumpHeld:false,brake:false};
const heldW={};function ownedList(){return WEAP.map((w,i)=>i).filter(i=>G.owned[WEAP[i].id]);}
function cycleWeapon(){const L=ownedList();if(L.length<2){toast('보유한 무기가 하나뿐이옵니다 — 🛒 상점에서 새 무기를 구매하시옵소서',1.4);return;}const k=L.indexOf(G.weapon);equip(L[(k+1)%L.length]);}
function equip(i){if(!G.owned[WEAP[i].id]){toast('🔒 '+WEAP[i].n+' — 🛒 상점에서 구매하시옵소서',1.3);return;}G.weapon=i;const g=player.P.arms[1].grip;while(g.children.length)g.remove(g.children[0]);const w=heldW[i]||(heldW[i]=weaponMesh(WEAP[i].id));g.add(w);w.rotation.set(WEAP[i].id==='bat'?0:-Math.PI/2,0,0);if(WEAP[i].id==='bat'){w.rotation.set(Math.PI*0.5,0,0);}renderWbar();}
const chute=parachuteMesh();chute.visible=false;scene.add(chute);const wing=gliderWing();wing.visible=false;scene.add(wing);
// vehicles
const V_CYBER=buildVehicle('cyber',14,22,0),V_MOTO=buildVehicle('moto',22,26,0.3),V_BIKE=buildVehicle('bike',-14,22,0),V_POL=buildVehicle('police',62,-14,Math.PI/2),V_HELI=buildVehicle('heli',40,60,Math.PI),V_HELI2=buildVehicle('heli',MT.x,MT.z-8,0),
 V_SLEIGH=buildVehicle('sleigh',-22,-24,Math.PI/4),V_ROCKET=buildVehicle('rocket',320,300,0),V_HORSE=buildVehicle('horse',-24,22,0.5),V_HORSE2=buildVehicle('horse',-110,-70,0),V_SKI=buildVehicle('ski',MT.x+7,MT.z-3,Math.PI/2),V_BOARD=buildVehicle('board',MT.x+7,MT.z+3,Math.PI/2),
 V_GLIDER=buildVehicle('glider',MT.x-13,MT.z+3,0),V_MOTO2=buildVehicle('moto',150,40,0),V_CYBER2=buildVehicle('cyber',134,-38,0);
V_ROCKET.y=1.2;
// ===== 추가 탈것 (도망용 탈것 2배 이상 확충: 광장 둘레·간선도로·주거/상업지구·경찰서/유치장 근처·공원·외곽) =====
const EXTRA_VEH=[
 // 광장 둘레
 ['cyber',-30,26,0.6],['moto',30,-26,-0.4],['bike',-26,-30,2.4],['horse',30,30,0],['taxi',-44,10,Math.PI/2],['cyber',44,-10,-Math.PI/2],['moto',-10,-44,Math.PI],['bike',10,44,0],
 // 남북·동서 간선도로
 ['cyber',12,-150,0],['moto',-12,-90,Math.PI],['taxi',12,90,0],['cyber',-12,200,Math.PI],['moto',12,300,0], ['moto',-150,-12,Math.PI/2],['horse',-300,12,Math.PI/2],['taxi',150,-12,Math.PI/2],
 // 경찰서·유치장 근처 (탈옥 도주용)
 ['moto',96,-70,Math.PI],['bike',66,-76,Math.PI],['cyber',94,-80,0],
 // 주거·상업지구·순환도로
 ['cyber',214,60,0],['moto',226,-60,Math.PI],['taxi',-214,100,0],['moto',180,226,-Math.PI/2],['taxi',-180,-214,Math.PI/2],
 // 공원·설산 방면
 ['horse',-160,-100,0],['bike',-160,-70,0],
 // 외곽
 ['cyber',434,100,Math.PI],['heli',-180,180,0]];
for(const [t,x,z,h] of EXTRA_VEH)buildVehicle(t,x,z,h);
const TAXI_RT=[[220,220],[-220,220],[-220,-220],[220,-220]];for(let i=0;i<4;i++){const c=TAXI_RT[i];const V=buildVehicle('taxi',c[0],c[1]+(i%2?-60:60),0);V.ai={route:i};V.aiIn={f:0,s:0};V.driver='ai';V.wp=(i+1)%4;}
function updTraffic(dt){for(const V of VEH){if(V.type!=='taxi'||!V.ai||V.dead)continue;const w=TAXI_RT[V.wp];const d=Math.hypot(w[0]-V.x,w[1]-V.z);if(d<10)V.wp=(V.wp+1)%4;const a=Math.atan2(w[0]-V.x,w[1]-V.z);V.aiIn.s=clamp(-angDiff(a,V.h)*2,-1,1);
 let block=Math.hypot(player.pos.x-V.x,player.pos.z-V.z)<7&&Math.abs(angDiff(Math.atan2(player.pos.x-V.x,player.pos.z-V.z),V.h))<0.5;V.aiIn.f=block?0:0.55;V.aiIn.brake=block;}}
// ---------- player damage / death ----------
function damagePlayer(d,raw,src,pierce){if(G.jailed||G.dead||G.immuneT>0)return;G.allyAlertT=8;{const dp=pierce?defPct()*0.1:defPct();if(d>0)d=Math.max(0.5,d*(1-dp/100));}if(G.armor>0&&!raw){const a=Math.min(G.armor,d*0.6);G.armor-=a;d-=a;}else if(G.armor>0){const a=Math.min(G.armor,d*0.4);G.armor-=a;d-=a;}G.hp-=d;G.regenDelay=G.lv>=15?2.5:4;SFX.hurt();$('hud').style.boxShadow='inset 0 0 80px rgba(255,0,0,.55)';setTimeout(()=>$('hud').style.boxShadow='',150);
 if(G.hp<=0){G.hp=0;const byR=src==='rival';if(G.wanted>0&&!byR){G.hp=G.maxHp;busted();return;}G.dead=true;if(byR)onRivalKilledPlayer();if(player.veh)exitVehicle(false);banner('WASTED',byR?'⚔️ 흑산타 라이벌에게 당함 — 레벨·돈·스코어는 그대로이옵니다':'왕립 병원에서 깨어나셨사옵니다 (−₩10,000)','#ff3b3b',2.6);setTimeout(()=>{G.dead=false;G.hp=G.maxHp;if(!byR)G.cash=Math.max(0,G.cash-10000);player.state='foot';player.pos.set(0,0,30);player.vy=0;chute.visible=wing.visible=false;},2600);}}
let bannerT=0;function banner(t,s,col,d){$('bannerT').textContent=t;$('bannerT').style.color=col||'#fff';$('bannerS').textContent=s||'';$('banner').style.display='flex';bannerT=d||2;}
// ---------- vehicles enter/exit ----------
const CLOSED={cyber:1,police:1,taxi:1,rocket:1};
function enterVehicle(V){if(V.type==='rocket'&&G.delivered<FRIEND_GOAL&&!G.rocketUnlocked){toast('🚀 친구 '+FRIEND_GOAL+'명에게 선물을 모두 배달해야 로켓에 탑승할 수 있사옵니다 (현재 '+G.delivered+'/'+FRIEND_GOAL+')',3);return;}
 if(V.type==='glider'){startGlide();return;}
 if(V.ai){const pol=V.type==='police';ejectAI(V);if(pol)crime(2,player.pos,false);else crime(1,player.pos,false);toast('🚗 차량 탈취!',1.2);}else if(V.type==='police')crime(2,player.pos,false);
 player.veh=V;player.state='veh';V.driver='player';V.g.add(player.P.g);const s=V.S.seat;player.P.g.position.set(s[0],s[1],s[2]);player.P.g.rotation.set(0,V.type==='board'?Math.PI/2:0,0);player.P.g.visible=!CLOSED[V.type];
 player.P.anim=V.S.anim||'drive';const g=player.P.arms[1].grip;g.visible=false;if(V.type==='rocket'){V.rstate='count';V.rt=3;toast('🚀 카운트다운 3… 2… 1…',2.5);}if(V.type==='horse')SFX.neigh();
 if(V.S.cls==='ski'){toast(V.type==='ski'?'⛷️ 스키 장착! W 밀기 · A/D 카빙 · Space 점프':'🏂 스노보드 장착! A/D 카빙 · Space 점프',2.4);}else toast(V.name+' 탑승! (R: 하차)',1.4);}
function exitVehicle(force){const V=player.veh;if(!V)return;scene.add(player.P.g);player.P.g.visible=true;player.P.arms[1].grip.visible=true;V.driver=null;player.veh=null;
 const gnd=getSurfaceHeight(V.x,V.z,V.y+1);const fly=V.S.cls==='heli'||V.S.cls==='sleigh'||V.S.cls==='rocket';const agl=V.y-gnd;const high=fly?agl>4:agl>8;player.h=V.h;
 if(high){player.pos.set(V.x+Math.cos(V.h)*2,V.y-1,V.z-Math.sin(V.h)*2);player.state='sky';player.vy=Math.min(V.vy||0,0);player.vx=Math.sin(V.h)*V.spd*0.5;player.vz=Math.cos(V.h)*V.spd*0.5;toast(fly?'🪂 다이빙! 자유낙하 중 — Space(또는 F) 낙하산 펼치기 · Shift 수직강하 · V 패러글라이더':'🪂 스카이다이빙! Space 낙하산 · Shift 수직강하 · V 패러글라이더',2.6);
  if(fly&&V.type!=='rocket'){V.bailLand=true;V.spd*=0.3;}
  player.bailLock=0.7;SFX.pop();
  if(V.type==='rocket'){V.rstate='gone';V.rt=18;}}
 else{player.pos.set(V.x+Math.cos(V.h)*(V.S.r+0.6),gnd,V.z-Math.sin(V.h)*(V.S.r+0.6));if(V.S.cls==='ski'){player.pos.set(V.x,V.y,V.z);V.x+=Math.cos(V.h)*1.2;V.z-=Math.sin(V.h)*1.2;}player.state='foot';player.vy=0;if(V.type==='rocket'){V.rstate='pad';}}}
// 하늘 탈 것(헬기·썰매·로켓) 공중 여부 / 패러글라이딩 중 다이빙
function vehAGL(V){return V.y-getSurfaceHeight(V.x,V.z,V.y+1);}
function airborneVeh(){const V=player.veh;return !!(V&&(V.S.cls==='heli'||V.S.cls==='sleigh'||(V.S.cls==='rocket'&&V.rstate!=='pad'))&&vehAGL(V)>4);}
function bailFromGlide(){const p=player;if(p.state!=='glide')return;wing.visible=false;const agl=p.pos.y-getSurfaceHeight(p.pos.x,p.pos.z,p.pos.y+0.4);
 if(agl>4){p.state='sky';p.vy=Math.min(p.vy||0,-2);p.vx=Math.sin(p.h)*p.spd;p.vz=Math.cos(p.h)*p.spd;p.bailLock=0.7;toast('🪂 다이빙! 자유낙하 중 — Space(또는 F) 낙하산 펼치기 · Shift 수직강하',2.6);SFX.pop();}
 else{p.state='foot';p.vy=0;p.spd=0;}}
function startGlide(){if(player.state==='foot'){player.pos.set(DECK.x0-1.5,MT.PK+1.5,(DECK.z0+DECK.z1)/2);player.h=-Math.PI/2;}player.state='glide';player.spd=11;player.vy=0;wing.visible=true;chute.visible=false;toast('🪂 패러글라이딩! A/D 선회 · W 가속 · S 감속 · 상승기류를 찾으시옵소서',3);SFX.pop();}
// ---------- interactions ----------
function nearestPerson(r,filter){let b=null,bd=r;for(const e of PEOPLE){if(e.dead||e.inVeh||(filter&&!filter(e)))continue;const d=Math.hypot(e.x-player.pos.x,e.z-player.pos.z);if(d<bd){bd=d;b=e;}}return b;}
function nearestVeh(){let b=null,bd=1e9;for(const V of VEH){if(V.dead)continue;const r=V.type==='rocket'?9:V.S.r+3.6;const d=Math.hypot(V.x-player.pos.x,V.z-player.pos.z);if(d<r&&Math.abs(V.y-player.pos.y)<(V.type==='rocket'?50:4)&&d<bd){bd=d;b=V;}}return b;}
function doGift(){const e=nearestPerson(3.5,e=>e.kind==='friend');if(!e){if(giveCopGift())return;toast('🎁 친구 곁에서 E를 누르시옵소서',1.2);return;}if(e.delivered){giveGift(e);return;}
 e.delivered=true;G.delivered++;raiseAff(e);e.cheer=3;e.busy=0;e.h=Math.atan2(player.pos.x-e.x,player.pos.z-e.z);player.busy=0.8;player.P.anim='hug';for(let i=0;i<40;i++)spawnFx('confetti',new THREE.Vector3(e.x,e.y+2.2,e.z),new THREE.Vector3(rand(-4,4),rand(3,8),rand(-4,4)),2);
 SFX.fanfare();addCash(30000,'🎁 '+e.name,new THREE.Vector3(e.x,e.y+2.5,e.z));toast('🎁 '+e.name+'에게 선물 배달! ('+G.delivered+'/'+FRIEND_GOAL+')',2);if(G.delivered>=FRIEND_GOAL){setTimeout(()=>{banner('🚀 로켓 해금!','친구 '+FRIEND_GOAL+'명 모두에게 배달 완료 — 로켓 발사장으로 가시옵소서','#ffd23f',3);SFX.jingle();toast('🎁 30명 전원 배달 완료! 🚀 로켓 발사대로 가서 우주로 솟아올라 정식 엔딩을 감상하시옵소서!',4.5);},1500);}}
function doHug(){const e=nearestPerson(3.2,e=>e.kind!=='cop');if(!e){toast('🤗 가까이 가서 F',1);return;}e.h=Math.atan2(player.pos.x-e.x,player.pos.z-e.z);player.h=e.h+Math.PI;e.busy=1.6;e.anim='hug';e.P.anim='hug';poseHuman(e.P,0.01,{});player.busy=1.6;player.P.anim='hug';SFX.hug();for(let i=0;i<8;i++)spawnFx('heart',new THREE.Vector3((e.x+player.pos.x)/2,e.y+2.2,(e.z+player.pos.z)/2),new THREE.Vector3(rand(-1,1),rand(1,2),rand(-1,1)),1.5);toast('🤗 '+(e.name||'시민')+' 포옹!',1.2);}
function doKiss(){const e=nearestPerson(3.2,e=>e.kind!=='cop');if(!e){toast('💋 가까이 가서 G',1);return;}player.h=Math.atan2(e.x-player.pos.x,e.z-player.pos.z);player.busy=1.2;player.P.anim='kiss';e.busy=1.2;e.P.anim='cheer';e.anim='cheer';SFX.kiss();for(let i=0;i<10;i++)spawnFx('heart',new THREE.Vector3(e.x,e.y+2,e.z),new THREE.Vector3(rand(-1.5,1.5),rand(1,3),rand(-1.5,1.5)),1.6);toast('💋 '+(e.name||'시민')+'에게 뽀뽀!',1.2);}
// ---------- shop ----------
function shopDist(p){p=p||player.pos;return Math.min(Math.hypot(p.x-POI.shop.x,p.z-POI.shop.z),Math.hypot(p.x-80,p.z-24));}
function nearShop(r){return shopDist()<(r||14);}
const WPRICE={shotgun:22000,grenade:18000,rifle:35000,rpg:65000};
const WAMMO={pistol:72,shotgun:24,rifle:210,rpg:6,grenade:8};
const WDESC={shotgun:'근거리 강력 · 산탄 9발',grenade:'범위 폭발 · 투척',rifle:'연사 · 장거리',rpg:'대형 폭발 · 로켓'};
G.healBag={cookie:0,cocoa:0,kit:0};
const HEALS=[
 {id:'cookie',n:'🍪 산타 쿠키',p:1500,d:'HP +30 회복',f:()=>{const b=G.hp;G.hp=Math.min(G.maxHp,G.hp+30);return 'HP +'+Math.round(G.hp-b);}},
 {id:'cocoa',n:'☕ 핫초코',p:3500,d:'HP +65 & 스태미나 100% 회복',f:()=>{const b=G.hp;G.hp=Math.min(G.maxHp,G.hp+65);G.stam=100;G.stamLock=false;return 'HP +'+Math.round(G.hp-b)+' · 스태미나 100%';}},
 {id:'kit',n:'💊 왕실 구급상자',p:6500,d:'HP 100% 완전 회복 + 아머 +30',f:()=>{G.hp=G.maxHp;G.armor=Math.min(100,(G.armor||0)+30);return 'HP 100% · 아머 +30';}}];
function healCount(){return HEALS.reduce((a,h)=>a+(G.healBag[h.id]||0),0);}
function useHeal(){if(!G.started||G.dead||G.jailed)return;if(G.hp>=G.maxHp&&(G.healBag.cookie||G.healBag.cocoa)&&!G.healBag.kit&&G.stam>=100){toast('❤️ 체력이 이미 가득하옵니다',1.2);return;}
 const order=G.hp<=G.maxHp*0.35?['kit','cocoa','cookie']:['cookie','cocoa','kit'];const h=order.map(id=>HEALS.find(x=>x.id===id)).find(x=>G.healBag[x.id]>0);
 if(!h){toast('💊 회복 아이템이 없사옵니다 — 🛒 상점에서 구매하시옵소서',1.4);return;}
 G.healBag[h.id]--;const r=h.f();SFX.chime();toast(h.n+' 사용! '+r,1.6);updHealBtn();}
function updHealBtn(){const b=$('bHeal');if(!b)return;const n=healCount();b.style.display=n>0&&G.started&&!G.shopOpen?'block':'none';b.textContent='💊 회복 ('+n+')';}
function huntTotal(){return Object.keys(ASPEC).reduce((a,k)=>a+(G.huntBag[k]||0)*ASPEC[k].sell,0);}
function sellHunt(){const t=huntTotal();if(t<=0){toast('팔 사냥 전리품이 없사옵니다',1.2);return;}G.cash+=t;for(const k in G.huntBag)G.huntBag[k]=0;SFX.cash();toast('💰 사냥 전리품 판매 완료! +'+fmt(t),1.8);renderShop();}
function shopRow(cls,html,btnTxt,fn,dis){const d=document.createElement('div');d.className='item '+cls;d.innerHTML=html;const bt=document.createElement('button');bt.className='sbuy'+(dis?' dis':'');bt.textContent=btnTxt;bt.addEventListener('pointerup',e=>{e.stopPropagation();e.preventDefault();fn();});bt.addEventListener('click',e=>e.stopPropagation());d.appendChild(bt);return d;}
function buy(p,fn,msg){if(G.cash<p){toast('돈이 모자라옵니다 ('+fmt(p-G.cash)+' 부족)',1.3);return;}G.cash-=p;fn();SFX.cash();toast(msg,1.4);renderShop();}
function renderShop(){const it=$('items');it.innerHTML='';$('shopCash').textContent='💰 보유 금액 '+fmt(G.cash);
 const sec=t=>{const h=document.createElement('div');h.className='ssec';h.textContent=t;it.appendChild(h);};
 {const c=document.createElement('div');c.className='lvcard';const cost=levelUpCost(G.lv),nx=G.lv+1;
  c.innerHTML='<div class="lvtop"><b>👑 레벨업 강화</b><span>Lv.'+G.lv+' '+lvTitle(G.lv)+'</span></div><div class="lvst">⚔️ 공격력 '+Math.round(atkMul()*100)+'% · 🛡️ 방어력 '+defPct()+'% · ❤️ 최대 HP '+G.maxHp+'</div><div class="lvnx">Lv.'+nx+': 공격력 +25%, 방어력 '+(defPct()>=95?'95% 유지':'+8%')+', 최대 HP +20, HP 완전 회복</div>';
  const bt=document.createElement('button');bt.className='lvbtn'+(G.cash<cost?' dis':'');bt.textContent='⬆️ 레벨업 ('+fmt(cost)+')';bt.addEventListener('pointerup',e=>{e.stopPropagation();e.preventDefault();doLevelUp();});c.appendChild(bt);it.appendChild(c);}
 sec('🔫 무기 구매');
 [2,5,3,4].forEach(i=>{const w=WEAP[i],p=WPRICE[w.id],own=G.owned[w.id];
  const html='<div class="st"><b>'+w.ic+' '+w.n+(own?' <small class="own">보유 중</small>':' <small class="lock">🔒</small>')+'</b><small>'+WDESC[w.id]+' · 탄약 '+Math.floor(G.ammo[w.id])+'</small></div><span>'+(own?'':fmt(p))+'</span>';
  if(!own)it.appendChild(shopRow('',html,'구매',()=>buy(p,()=>{G.owned[w.id]=true;G.ammo[w.id]=WAMMO[w.id];equip(i);renderWbar();},'🔓 '+w.ic+' '+w.n+' 구매 완료! 장착하였사옵니다'),G.cash<p));
  else{const full=G.ammo[w.id]>=WAMMO[w.id]*2;it.appendChild(shopRow('',html,full?'보유 중':'탄약 보충 ₩3,000',()=>{if(full)return;buy(3000,()=>{G.ammo[w.id]+=WAMMO[w.id];},'🔫 '+w.n+' 탄약 보충');},full||G.cash<3000));}});
 {const full=G.ammo.pistol>=144;it.appendChild(shopRow('','<div class="st"><b>🔫 권총 <small class="own">기본 무기</small></b><small>탄약 '+Math.floor(G.ammo.pistol)+'</small></div><span></span>',full?'탄약 가득':'탄약 보충 ₩1,500',()=>{if(full)return;buy(1500,()=>{G.ammo.pistol=Math.min(144,G.ammo.pistol+72);},'🔫 권총 탄약 보충');},full||G.cash<1500));}
 sec('💊 체력 회복 아이템 (주머니에 보관 · H / 회복 버튼)');
 HEALS.forEach(h=>{it.appendChild(shopRow('','<div class="st"><b>'+h.n+' <small class="own">보유 '+G.healBag[h.id]+'</small></b><small>'+h.d+'</small></div><span>'+fmt(h.p)+'</span>','구매',()=>buy(h.p,()=>{G.healBag[h.id]++;updHealBtn();},'🛍️ '+h.n+' 구매! 주머니에 넣었사옵니다'),G.cash<h.p));});
 sec('🎁 선물 꾸러미 (경찰·친구 호감도 → 아군)');
 it.appendChild(shopRow('','<div class="st"><b>🎁 선물 꾸러미 5개 <small class="own">보유 '+G.gifts+'</small></b><small>경찰·친구에게 3번 주면 💙 아군 MAX</small></div><span>₩2,000</span>','구매',()=>buy(2000,()=>{G.gifts+=5;},'🎁 선물 꾸러미 5개 구매!'),G.cash<2000));
 if(G.endingSeen)it.appendChild(shopRow('','<div class="st"><b>🏆 정식 엔딩 다시 보기</b><small>로열 크리스마스 엔딩 · 크레딧</small></div><span></span>','감상',()=>replayEnding(),false));
 sec('💰 사냥 전리품 판매');
 {const parts=Object.keys(ASPEC).filter(k=>G.huntBag[k]>0).map(k=>ASPEC[k].ic+' '+ASPEC[k].n+' ×'+G.huntBag[k]+' ('+fmt(ASPEC[k].sell)+')');const t=huntTotal();
  const d=document.createElement('div');d.className='item loot';d.innerHTML='<div class="st"><b>'+(parts.length?parts.join(' · '):'아직 사냥한 짐승이 없사옵니다')+'</b><small>숲에서 눈토끼·순록·늑대·곰을 사냥하면 여기에 쌓이옵니다</small></div>';
  const bt=document.createElement('button');bt.className='sell'+(t<=0?' dis':'');bt.textContent='💰 전리품 모두 팔기 (+'+fmt(t)+')';bt.addEventListener('pointerup',e=>{e.stopPropagation();e.preventDefault();sellHunt();});d.appendChild(bt);it.appendChild(d);}
 sec('🎁 보급품');
 [{n:'🛡️ 방탄복',d:'아머 100%',p:8000,f:()=>{G.armor=100;}},{n:'🚀 니트로 부스트 ×3',d:'차량 가속',p:6000,f:()=>{G.nitro=(G.nitro||0)+3;}},{n:'🚔 수배 해제',d:'경찰 추격 종료',p:15000,f:()=>{G.wanted=0;G.cool=0;}}].forEach(s=>{it.appendChild(shopRow('','<div class="st"><b>'+s.n+'</b><small>'+s.d+'</small></div><span>'+fmt(s.p)+'</span>','구매',()=>buy(s.p,s.f,'구매 완료: '+s.n),G.cash<s.p));});}
function openShop(){if(!nearShop(14)){toast('🛒 산타 무기고(상점) 앞에서 E 또는 B를 누르시옵소서',1.6);return;}renderShop();$('modal').style.display='flex';G.shopOpen=true;updHealBtn();if(document.exitPointerLock)document.exitPointerLock();}
function closeShop(){$('modal').style.display='none';G.shopOpen=false;updHealBtn();}$('mclose').onclick=closeShop;
// ---------- 레벨업 ----------
function doLevelUp(){if(!G.started)return;const cost=levelUpCost(G.lv);if(G.cash<cost){toast('레벨업 비용이 모자라옵니다 ('+fmt(cost-G.cash)+' 부족)',1.3);return;}
 G.cash-=cost;G.lv++;G.maxHp=maxHpFor(G.lv);G.hp=G.maxHp;SFX.fanfare();updLvUI();
 if(G.lv===15)toast('👑 Lv.15 세계의 지배자 등극! 이제 경찰도 전하를 막지 못하옵니다!',3.2);
 else toast('⬆️ Lv.'+G.lv+' '+lvTitle(G.lv)+'! ⚔️ 공격력 '+Math.round(atkMul()*100)+'% · 🛡️ 방어력 '+defPct()+'% · ❤️ 최대 HP '+G.maxHp,2.2);
 if(G.shopOpen)renderShop();}
let _lvKey='';
function updLvUI(){const b=$('bLvUp');if(!b)return;const cost=levelUpCost(G.lv);const show=G.started&&!G.shopOpen&&!G.dead&&G.cash>=cost;const key=[show,cost,G.lv].join('|');if(key===_lvKey)return;_lvKey=key;
 b.style.display=show?'block':'none';b.textContent='⬆️ Lv.UP · '+fmt(cost);const lb=$('lvbadge');if(lb)lb.textContent='👑 Lv.'+G.lv;}
// ---------- HP regen ----------
G.regenDelay=0;
function updRegen(dt){if(G.dead||G.jailed)return;if(G.regenDelay>0){G.regenDelay-=dt;return;}if(G.hp<G.maxHp&&G.hp>0)G.hp=Math.min(G.maxHp,G.hp+(5+(G.lv-1)*1.5)*dt);}
// ---------- stations ----------
const beam=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,1,0)]),new THREE.LineBasicMaterial({color:0x66e0ff,transparent:true,opacity:0.9,blending:THREE.AdditiveBlending}));beam.visible=false;scene.add(beam);
function updStations(dt){beam.visible=false;const V=player.veh;if(!V)return;let src=null;
 if(V.S.ft==='ev'&&Math.hypot(V.x-POI.ev.x,V.z-POI.ev.z)<POI.ev.r&&Math.abs(V.spd)<3)src=[POI.ev.x+rand(-7,7)*0+(-7.5+Math.round(clamp((V.x-POI.ev.x+7.5)/5,0,3))*5),2.2,POI.ev.z-4.5];
 if(V.S.ft==='gas'&&(Math.hypot(V.x-POI.gas.x,V.z-POI.gas.z)<POI.gas.r||(V.type==='heli'&&(Math.hypot(V.x-POI.heli.x,V.z-POI.heli.z)<8||Math.hypot(V.x-MT.x,V.z-(MT.z-8))<8)))&&Math.abs(V.spd)<3&&V.y-getSurfaceHeight(V.x,V.z,V.y+1)<1)src=[V.x>POI.gas.x?POI.gas.x+6:POI.gas.x-6,1.5,POI.gas.z];
 if(!src||V.fuel>=100){if(src&&V.fuel>=100&&!V.fullMsg){V.fullMsg=true;}return;}const was=V.fuel;V.fuel=Math.min(100,V.fuel+dt*(V.S.ft==='ev'?22:30));V.fullMsg=false;
 const p=beam.geometry.attributes.position;p.setXYZ(0,src[0],src[1],src[2]);p.setXYZ(1,V.x,V.y+1.2,V.z);p.needsUpdate=true;beam.material.color.setHex(V.S.ft==='ev'?0x66e0ff:0xffc040);beam.visible=true;
 if(Math.random()<0.4)spawnFx('spark',_fxP_M.set(V.x,V.y+1.2,V.z),_fxV_M.set(rand(-1,1),rand(0,2),rand(-1,1)),0.4,V.S.ft==='ev'?0x66e0ff:0xffc040);
 if(was<100&&V.fuel>=100){SFX.chime();toast(V.S.ft==='ev'?'⚡ 배터리 100% 충전 완료!':'⛽ 연료 100% 주유 완료!',1.6);}}
// ---------- player update ----------
let wasJump=false;
function readInput(){let f=0,s=0;if(keys.KeyW||keys.ArrowUp)f+=1;if(keys.KeyS||keys.ArrowDown)f-=1;if(keys.KeyA||keys.ArrowLeft)s-=1;if(keys.KeyD||keys.ArrowRight)s+=1;if(touch.jx||touch.jy){f=-touch.jy;s=touch.jx;}
 const jh=!!(keys.Space||touch.btn.jump);pIn.f=clamp(f,-1,1);pIn.s=clamp(s,-1,1);pIn.jumpHeld=jh;pIn.jump=(jh&&!wasJump)||!!G.jumpQ;G.jumpQ=false;wasJump=jh;pIn.up=jh||!!touch.btn.up;pIn.down=!!(keys.ShiftLeft||keys.ShiftRight||keys.KeyC||touch.btn.down);
 pIn.boost=!!(keys.ShiftLeft||keys.ShiftRight||touch.btn.boost);pIn.brake=player.veh&&player.veh.S.cls==='ground'&&jh;if(player.veh&&(player.veh.S.cls==='heli'||player.veh.S.cls==='sleigh')){pIn.boost=!!touch.btn.boost||!!keys.KeyF;}}
function updPlayer(dt){const p=player,P=p.P;if(!isFinite(p.pos.x+p.pos.y+p.pos.z)){if(p.veh)exitVehicle(true);p.pos.set(0,0,30);p.vy=0;p.state='foot';camT.set(0,1.7,30);}if(G.dead){P.anim='fall';poseHuman(P,dt,{});return;}
 if(p.state==='veh'){const V=p.veh;p.pos.set(V.x,V.y,V.z);if(V.S.cls==='ski'){P.anim=V.S.anim;poseHuman(P,dt,{lean:V.roll*2});if(Math.abs(V.spd)>5&&V.air<=0){const k=Math.abs(pIn.s)+0.3;for(let i=0;i<Math.ceil(k*2);i++)spawnFx('snow',_fxP_M.set(V.x-Math.sin(V.h)*0.8,V.y+0.2,V.z-Math.cos(V.h)*0.8),_fxV_M.set(rand(-2,2)+Math.cos(V.h)*pIn.s*5,rand(1,3),rand(-2,2)-Math.sin(V.h)*pIn.s*5),0.8);}}
  else{if(V.type==='bike')P.anim=Math.abs(V.spd)>0.5?'pedal':'ride';poseHuman(P,dt,{speed:V.type==='bike'?Math.abs(V.spd)*1.5:Math.abs(V.spd),lean:V.roll*2});if(V.type==='horse'&&V.air<=0)P.root.position.y=Math.abs(Math.sin(V.horse.ph))*0.08*clamp(Math.abs(V.spd)/10,0,1);}if(G.nitroT>0)G.nitroT-=dt;return;}
 if(p.state==='jail'){p.pos.y=getSurfaceHeight(p.pos.x,p.pos.z,1);const o={x:p.pos.x,z:p.pos.z};const ang=camYaw+Math.PI;const mx=Math.sin(ang)*pIn.f+Math.cos(ang)*pIn.s*-1,mz=Math.cos(ang)*pIn.f-Math.sin(ang)*pIn.s*-1;o.x+=mx*3*dt;o.z+=mz*3*dt;
  o.x=clamp(o.x,JAIL.x-JAIL.w/2+0.6,JAIL.x+JAIL.w/2-0.6);o.z=clamp(o.z,JAIL.z-JAIL.d/2+0.7,JAIL.z+JAIL.d/2-0.6);p.pos.x=o.x;p.pos.z=o.z;P.anim=p.pryT>0?'pry':(mx||mz)?'walk':'idle';if(p.pryT>0)p.pryT-=dt;if(mx||mz)p.h=Math.atan2(mx,mz);P.g.position.copy(p.pos);P.g.rotation.set(0,p.h,0);poseHuman(P,dt,{speed:(mx||mz)?3:0});return;}
 const ang=camYaw+Math.PI;let mx=Math.sin(ang)*pIn.f-Math.cos(ang)*pIn.s,mz=Math.cos(ang)*pIn.f+Math.sin(ang)*pIn.s;const ml=Math.hypot(mx,mz);if(ml>1){mx/=ml;mz/=ml;}
 const gnd=getSurfaceHeight(p.pos.x,p.pos.z,p.pos.y+0.4);
 if(p.state==='foot'||p.state==='tumble'){if(p.tumble>0){p.tumble-=dt;if(p.tumble<=0)p.state='foot';}updStamina(dt,ml>0.1);const run=G.sprinting;const sp=p.state==='tumble'?0:(run?8.5:4.6)*Math.min(1,ml)*(G.webT>0?0.5:1);const busy=p.busy>0;if(busy)p.busy-=dt;
  const tvx=busy?0:mx*sp,tvz=busy?0:mz*sp;p.vx=lerp(p.vx||0,tvx,Math.min(1,dt*10));p.vz=lerp(p.vz||0,tvz,Math.min(1,dt*10));p.pos.x+=p.vx*dt;p.pos.z+=p.vz*dt;p.spd=Math.hypot(p.vx,p.vz);
  if(p.aimT>0){p.aimT-=dt;}else if(p.spd>0.3)p.h=lerpAng(p.h,Math.atan2(p.vx,p.vz),dt*10);
  const air=p.pos.y>gnd+0.05||p.vy>0;if(air){p.vy-=22*dt;p.pos.y+=p.vy*dt;if(p.pos.y<=gnd){if(p.vy<-6)p.landT=0.22;if(p.vy<-17){damagePlayer((-p.vy-17)*3,true);p.state='tumble';p.tumble=1;}p.pos.y=gnd;p.vy=0;}else if(p.pos.y-gnd>9&&p.vy<-9){p.state='sky';toast('🪂 자유낙하! Space 낙하산 · Shift 수직강하',2);}}
  else{const dropOK=p.pos.y-gnd<0.6;p.pos.y=gnd;p.vy=0;if(pIn.jump&&p.state==='foot'){p.vy=7.2;p.pos.y+=0.02;SFX.jump();}}
  const o={x:p.pos.x,z:p.pos.z};collide(o,0.45,p.pos.y);p.pos.x=o.x;p.pos.z=o.z;
  if(p.state==='tumble')P.anim='tumble';else if(busy){}else if(p.swingT>0){p.swingT-=dt;P.anim='swing';}else if(p.aimT>0&&G.weapon>0)P.anim='aim';else if(p.landT>0){p.landT-=dt;P.anim='land';}else P.anim=air?'jump':(p.spd>6||(G.sprinting&&p.spd>5))?'run':p.spd>0.4?'walk':'idle';
  if(p.throwT>0){p.throwT-=dt;P.anim='throw';}if(p.recoil>0)p.recoil=Math.max(0,p.recoil-dt*8);const wid=WEAP[G.weapon].id;poseHuman(P,dt,{sprint:P.anim==='run',speed:p.spd,swing:p.swingT>0?1-p.swingT/0.35:p.throwT>0?1-p.throwT/0.4:0,pitch:camPitch*0.5-0.1,recoil:p.recoil,two:wid==='rifle'||wid==='shotgun'||wid==='rpg'});}
 else if(p.state==='sky'){const dive=pIn.down;const term=dive?-88:-54;p.vy=Math.max(term,p.vy-9.8*dt*(p.vy<term?-2:1));if(p.vy<term)p.vy=lerp(p.vy,term,dt*2);const hs=dive?5:16;p.vx=lerp(p.vx||0,mx*hs,dt*1.5);p.vz=lerp(p.vz||0,mz*hs,dt*1.5);
  p.pos.x+=p.vx*dt;p.pos.z+=p.vz*dt;p.pos.y+=p.vy*dt;if(ml>0.1)p.h=lerpAng(p.h,Math.atan2(mx,mz),dt*3);P.anim=dive?'nosedive':'skydive';poseHuman(P,dt,{});
  for(let i=0;i<3;i++)spawnFx('wind',_fxP_M.set(p.pos.x+rand(-6,6),p.pos.y+rand(-12,-4),p.pos.z+rand(-6,6)),_fxV_M.set(0,-p.vy*0.9,0),0.35);
  if(p.bailLock>0)p.bailLock-=dt;
  if((pIn.jump&&!(p.bailLock>0))||keys.KeyF||keys.KeyE){keys.KeyF=false;keys.KeyE=false;p.state='para';chute.visible=true;SFX.pop();p.vy=Math.max(p.vy,-20);p.spd=7;toast('🪂 낙하산 전개! A/D 조종 · X 분리(컷어웨이)',2);p.bailLock=0;}
  if(keys.KeyV||touch.btn.cut){touch.btn.cut=false;keys.KeyV=false;startGlide();}
  if(p.pos.y<=gnd){p.pos.y=gnd;const imp=-p.vy;p.vy=0;p.state='tumble';p.tumble=1.6;damagePlayer(imp>40?100:imp*1.6,true);addShake(1);SFX.boom(false);}}
 else if(p.state==='para'||p.state==='glide'){const gl=p.state==='glide';let fwd=gl?11:7,sink=gl?1.5:4.5;if(pIn.f>0){fwd*=1.35;sink*=1.8;}if(pIn.f<0){fwd*=0.6;sink*=0.75;}
  if(gl)for(const t of THERMALS)if(Math.hypot(p.pos.x-t.x,p.pos.z-t.z)<t.r){sink-=5.5;if(Math.random()<0.2)toast('🌀 상승기류!',0.6);}
  p.vy=lerp(p.vy,-sink,dt*1.5);p.h-=pIn.s*(gl?0.9:1.3)*dt;p.spd=lerp(p.spd||fwd,fwd,dt);p.pos.x+=Math.sin(p.h)*p.spd*dt;p.pos.z+=Math.cos(p.h)*p.spd*dt;p.pos.y+=p.vy*dt;
  const o={x:p.pos.x,z:p.pos.z};collide(o,0.5,p.pos.y);p.pos.x=o.x;p.pos.z=o.z;P.anim=gl?'glide':'para';poseHuman(P,dt,{});const C=gl?wing:chute;C.visible=true;C.position.copy(p.pos);C.rotation.set(0,p.h,0);C.rotation.order='YXZ';C.rotation.z=-pIn.s*0.35;
  if(!gl&&(keys.KeyX||touch.btn.cut)){keys.KeyX=false;touch.btn.cut=false;p.state='sky';chute.visible=false;toast('✂️ 낙하산 분리 — 다시 자유낙하!',1.4);}
  if(p.pos.y<=gnd+0.05){p.pos.y=gnd;p.state='foot';p.vy=0;chute.visible=wing.visible=false;toast('🎯 안전 착지!',1.2);if(gl)addCash(5000,'🪂 비행 착지',p.pos);}}
 if(p.state!=='para'&&p.state!=='glide'){chute.visible=false;wing.visible=false;}
 P.g.position.copy(p.pos);P.g.rotation.set(0,p.h,0);}
// ---------- camera ----------
const camT=new THREE.Vector3();const _camV=new THREE.Vector3(),_fxP_M=new THREE.Vector3(),_fxV_M=new THREE.Vector3();let camD=camDist;
function applyFpvVis(){const P=player.P;if(!P||!P.g)return;if(G.fpv){if(P.g.visible)P.g.visible=false;return;}const V=player.veh;const want=V?!CLOSED[V.type]:true;if(P.g.visible!==want)P.g.visible=want;}
function toggleFpv(){G.fpv=!G.fpv;const b=$('bFpv');if(b){b.textContent=G.fpv?'👁️ 1인칭':'👁️ 3인칭';b.classList.toggle('on',G.fpv);}applyFpvVis();toast(G.fpv?'👁️ 1인칭 시점':'👁️ 3인칭 시점',1.4);}
function updCamera(dt){if(keys.KeyQ)camYaw+=dt*2;if(keys.KeyE&&false)camYaw-=dt*2;const p=player;const V=p.veh;let d=camDist,ty=1.7;
 const asp=innerWidth/innerHeight,port=clamp((1.2-asp)/0.6,0,1),TFOV=lerp(64,77,port),DMUL=1+0.4*port;camera.fov=lerp(camera.fov,TFOV,Math.min(1,dt*6));
 if(V){const c=V.S.cls;d=c==='rocket'?55:c==='heli'?16:c==='sleigh'?14:c==='ski'?7:V.type==='bike'||V.type==='moto'||c==='horse'?8:11;ty=c==='rocket'?25:c==='horse'?2.6:1.5;if(!locked&&!dragging&&Math.abs(V.spd)>2){camYaw=lerpAng(camYaw,V.h+Math.PI,dt*2.2);}}
 else if(p.state==='sky'){d=10;}else if(p.state==='para'||p.state==='glide'){d=13;ty=3;if(!locked&&!dragging)camYaw=lerpAng(camYaw,p.h+Math.PI,dt*1.5);}else if(p.state==='jail'){d=7;}
 camD=lerp(camD,d*(camDist/7.5)*DMUL,dt*3);if(!isFinite(camT.x+camT.y+camT.z))camT.set(p.pos.x,p.pos.y+ty,p.pos.z);camT.lerp(_camV.set(p.pos.x,p.pos.y+ty,p.pos.z),Math.min(1,dt*12));if(camT.distanceTo(p.pos)>40)camT.set(p.pos.x,p.pos.y+ty,p.pos.z);
 const cp=Math.cos(camPitch);let cx=camT.x+Math.sin(camYaw)*cp*camD,cz=camT.z+Math.cos(camYaw)*cp*camD,cy=camT.y+Math.sin(camPitch)*camD;
 if(p.state==='foot'&&p.aimT>0){cx+=Math.cos(camYaw)*-0.9;cz-=Math.sin(camYaw)*-0.9;}const gh=getSurfaceHeight(cx,cz)+0.6;if(cy<gh)cy=gh;
 camera.position.set(cx,cy,cz);
 // 프레임 구도: 캐릭터 발 위치가 화면 하단(아래 약 20%)에 오도록 시선을 캐릭터보다 위(지평선 쪽)로 든다 → 화면 대부분이 앞쪽 월드·하늘
 {const feetOff=V?(V.S.cls==='horse'?2.6:V.S.cls==='rocket'?2:1.5):p.state==='foot'?1.7:ty;const fy=camT.y-feetOff;const hx=camT.x-cx,hz=camT.z-cz,hd=Math.hypot(hx,hz)||1e-3;
  const k=(p.state==='sky'||p.state==='para'||p.state==='glide')?0.3:p.state==='jail'?0.4:0.62;const phiF=Math.atan2(fy-cy,hd),th=Math.atan(k*Math.tan(TFOV*Math.PI/360));const phiC=clamp(phiF+th,-1.2,1.0);
  camera.lookAt(cx+hx/hd*Math.cos(phiC)*50,cy+Math.sin(phiC)*50,cz+hz/hd*Math.cos(phiC)*50);}if(shake>0){shake=Math.max(0,shake-dt*2.5);camera.position.x+=rand(-1,1)*shake*0.4;camera.position.y+=rand(-1,1)*shake*0.4;}
 if(G.fpv){ // 1인칭: 눈높이 카메라, 시선은 카메라 요·피치 방향, 전하 모델은 숨겨 클리핑 방지
  let ex=p.pos.x,ey=p.pos.y+1.58,ez=p.pos.z,fx=-Math.sin(camYaw),fz=-Math.cos(camYaw);
  if(V){const c=V.S.cls;fx=Math.sin(V.h);fz=Math.cos(V.h);ex=V.x;ez=V.z;ey=V.y+(c==='horse'?2.55:c==='rocket'?26:c==='heli'||c==='sleigh'?1.9:V.type==='bike'||V.type==='moto'?1.7:1.55);
   if(c!=='rocket'){ex+=fx*0.25;ez+=fz*0.25;}else{ex+=fx*1.2;ez+=fz*1.2;}}
  else if(p.state==='sky'||p.state==='para'||p.state==='glide'){ey=p.pos.y+1.6;}
  const pit=clamp(-camPitch,-1.25,1.15);camera.position.set(ex,ey,ez);
  if(shake>0){shake=Math.max(0,shake-dt*2.5);camera.position.x+=rand(-1,1)*shake*0.2;camera.position.y+=rand(-1,1)*shake*0.2;}
  camera.lookAt(ex+fx*Math.cos(pit)*50,ey+Math.sin(pit)*50,ez+fz*Math.cos(pit)*50);
 }
 camera.far=VIEWD()+Math.max(0,p.pos.y-20)*2.6;camera.updateProjectionMatrix();updCamFrustum();applyFpvVis();}
// ---------- 조준점(+): 전하 눈높이에 표시하고, 모든 무기는 이 조준점이 가리키는 광선을 따라 발사된다 ----------
const AIM={x:0,y:0};const _xh=new THREE.Vector3();let _xhTop='',_xhLeft='';
function updCrosshair(){const p=player;let nx=0,ny=0.08;
 if(p.state==='foot'||p.state==='jail'||p.state==='tumble'){
  // 전하 눈(약 1.6m) 높이에서 카메라 수평 진행 방향으로 살짝 앞(12m)에 있는 점을 화면에 투영 → 그 화면 Y가 눈높이 조준점
  const fx=p.pos.x-camera.position.x,fz=p.pos.z-camera.position.z,fl=Math.hypot(fx,fz)||1;
  _xh.set(p.pos.x+fx/fl*12,p.pos.y+1.6,p.pos.z+fz/fl*12).project(camera);
  if(isFinite(_xh.x)&&isFinite(_xh.y)&&_xh.z<1){nx=clamp(_xh.x,-0.3,0.3);ny=clamp(_xh.y,-0.8,0.6);}
 }
 if(G.fpv){nx=0;ny=0;}
 AIM.x=nx;AIM.y=ny;const top=((-ny*0.5+0.5)*100).toFixed(2)+'%',left=((nx*0.5+0.5)*100).toFixed(2)+'%';
 if(top!==_xhTop){_xhTop=top;$('cross').style.top=top;$('hit').style.top=top;}
 if(left!==_xhLeft){_xhLeft=left;$('cross').style.left=left;$('hit').style.left=left;}
}
// ---------- minimap / world map ----------
const mm=$('mm'),mx_=mm.getContext('2d');
function drawMap(ctx,W,H,cx,cz,scale,rot,full){ctx.save();ctx.clearRect(0,0,W,H);ctx.fillStyle='#dfe8f2';ctx.fillRect(0,0,W,H);ctx.translate(W/2,H/2);ctx.rotate(rot);ctx.scale(scale,scale);ctx.translate(-cx,-cz);
 ctx.fillStyle='#3d6b4f';for(let x=-500;x<500;x+=100)for(let z=-500;z<500;z+=100){if(Math.abs(x+50)>230||Math.abs(z+50)>215){ctx.globalAlpha=0.25;ctx.fillRect(x,z,100,100);}}ctx.globalAlpha=1;
 for(const r of[175,130,90,50,20]){ctx.fillStyle='rgba(120,130,150,'+(0.12+(175-r)/175*0.35)+')';ctx.beginPath();ctx.arc(MT.x,MT.z,r,0,TAU);ctx.fill();}
 ctx.fillStyle='#ffffff';ctx.fillRect(SKI.x0,SKI.z0,SKI.x1-SKI.x0,SKI.z1-SKI.z0);ctx.strokeStyle='#4a5060';ctx.lineWidth=8;ctx.beginPath();for(let i=0;i<=120;i++){const [x,z]=roadPoint(ROAD_A0+ROAD_TURNS*TAU*i/120);i?ctx.lineTo(x,z):ctx.moveTo(x,z);}ctx.stroke();
 ctx.strokeStyle='#5a6070';for(const r of ROADS){ctx.lineWidth=r.w;ctx.beginPath();ctx.moveTo(r.x0,r.z0);ctx.lineTo(r.x1,r.z1);ctx.stroke();}
 ctx.fillStyle='#b9c7dc';ctx.beginPath();ctx.arc(0,0,PLAZA.r,0,TAU);ctx.fill();ctx.fillStyle='#8fd0ff';ctx.beginPath();ctx.arc(-130,-100,30,0,TAU);ctx.fill();
 ctx.fillStyle='#a07a70';for(const b of BLD)ctx.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d);
 if(G.wanted>0){const pulse=0.5+0.5*Math.sin(G.now*5);ctx.fillStyle='rgba(255,40,60,'+(0.08+pulse*0.1)+')';ctx.strokeStyle='rgba(255,40,60,.8)';ctx.lineWidth=2/scale;ctx.beginPath();ctx.arc(SEARCH.x,SEARCH.z,SEARCH.r,0,TAU);ctx.fill();ctx.stroke();}
 const cone=(x,z,h,R,half,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,z);const a0=Math.PI/2-h;ctx.arc(x,z,R,a0-half,a0+half);ctx.closePath();ctx.fill();};
 for(const e of COPS)if(!e.dead)cone(e.x,e.z,e.h,28,0.58,Math.floor(G.now*4)%2?'rgba(255,40,40,.28)':'rgba(40,90,255,.28)');for(const V of VEH)if(V.type==='police'&&V.ai&&!V.dead)cone(V.x,V.z,V.h,36,0.5,'rgba(255,60,60,.25)');
 const dot=(x,z,r,c,s)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,z,r/scale,0,TAU);ctx.fill();if(s){ctx.strokeStyle='#fff';ctx.lineWidth=1.5/scale;ctx.stroke();}};
 for(const V of VEH)if(!V.dead&&V!==player.veh&&V.type!=='taxi')dot(V.x,V.z,full?4:3.5,V.type==='police'?'#1d4ed8':'#ffffff',true);for(const V of VEH)if(V.type==='taxi'&&!V.dead)dot(V.x,V.z,3,'#ffc21a');
 for(const e of PEOPLE)if(e.ally&&!e.dead)dot(e.x,e.z,full?4.5:3.6,'#3aa0ff',true);
 for(const C of CRATES){ctx.save();ctx.translate(C.x,C.z);ctx.rotate(-rot);const s=(full?7:5.5)/scale;ctx.fillStyle='#ffd23f';ctx.strokeStyle='#b00018';ctx.lineWidth=2/scale;ctx.fillRect(-s,-s,2*s,2*s);ctx.strokeRect(-s,-s,2*s,2*s);ctx.restore();}
 if(!RIVAL.dead){const pr=(full?9:7.5)*(1+0.25*Math.sin(G.now*8))/scale;ctx.save();ctx.translate(RIVAL.x,RIVAL.z);ctx.fillStyle='rgba(255,20,50,.28)';ctx.beginPath();ctx.arc(0,0,pr*2,0,TAU);ctx.fill();ctx.fillStyle='#ff1030';ctx.strokeStyle='#fff';ctx.lineWidth=2.2/scale;ctx.beginPath();ctx.arc(0,0,pr,0,TAU);ctx.fill();ctx.stroke();ctx.restore();}
 for(const A of ANIMALS)if(!A.dead)dot(A.x,A.z,full?4:3.2,A.S.pred?(A.type==='bear'?'#ff7a1a':'#ff2d2d'):(A.type==='deer'?'#e0b15a':'#8dff9a'),true);
 for(const e of FRIENDS)dot(e.x,e.z,full?5:5,e.delivered?'#2ecc71':'#ff4da6',true);for(const e of COPS)if(!e.dead)dot(e.x,e.z,3,'#2244ff');
 ctx.restore();ctx.save();ctx.translate(W/2,H/2);ctx.rotate(rot);ctx.scale(scale,scale);ctx.translate(-cx,-cz);ctx.font=(full?16:22)/scale+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 for(const k in POI){const P=POI[k];ctx.save();ctx.translate(P.x,P.z);ctx.rotate(-rot);ctx.fillText(P.icon,0,0);if(full){ctx.font=12/scale+'px sans-serif';ctx.fillStyle='#111';ctx.fillText(P.name,0,16/scale);}ctx.restore();}
 ctx.save();ctx.translate(MT.x,MT.z);ctx.rotate(-rot);ctx.fillText('🏔️',0,0);ctx.restore();
 if(G.wp){ctx.save();ctx.translate(G.wp.x,G.wp.z);ctx.rotate(-rot);ctx.fillText('📍',0,0);ctx.restore();}ctx.restore();
 // player arrow
 ctx.save();ctx.translate(W/2+(full?(player.pos.x-cx)*scale:0),H/2+(full?(player.pos.z-cz)*scale:0));ctx.rotate(full?Math.PI-(player.veh?player.veh.h:player.h):rot+Math.PI-(player.veh?player.veh.h:player.h));ctx.fillStyle='#ff2244';ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-10);ctx.lineTo(7,8);ctx.lineTo(0,4);ctx.lineTo(-7,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();}
let bigMap=null;function toggleMap(){if(bigMap){bigMap.remove();bigMap=null;return;}bigMap=document.createElement('div');bigMap.style.cssText='position:fixed;inset:0;z-index:9;background:rgba(5,8,20,.88);display:flex;align-items:center;justify-content:center;flex-direction:column;pointer-events:auto';
 const S=Math.min(innerWidth,innerHeight-60)*0.95;const c=document.createElement('canvas');c.width=S*1.5;c.height=S*1.5;c.style.cssText='width:'+S+'px;height:'+S+'px;border-radius:14px;border:2px solid #ffd23f';
 const lg=document.createElement('div');lg.style.cssText='color:#fff;font-size:13px;margin-top:6px;text-align:center';lg.innerHTML='🗺️ 성탄 왕국 전도 (1km×1km) — 클릭하면 목적지 핀 📍 · 🛒상점 ⚡충전소 ⛽주유소 🚓경찰서 🪂설산 정상 ⛷️스키장 🚀로켓 🚁헬리패드 · <b style="color:#ff4da6">●</b>친구 ○탈것 <b style="color:#f44">◢</b>경찰 관찰 영역 · M 닫기';
 bigMap.appendChild(c);bigMap.appendChild(lg);document.body.appendChild(bigMap);const ctx=c.getContext('2d');const sc=c.width/1000;const draw=()=>{if(!bigMap)return;drawMap(ctx,c.width,c.height,0,0,sc,0,true);requestAnimationFrame(draw);};draw();
 c.addEventListener('pointerdown',e=>{e.stopPropagation();const r=c.getBoundingClientRect();const x=((e.clientX-r.left)/r.width-0.5)*1000,z=((e.clientY-r.top)/r.height-0.5)*1000;G.wp={x,z};WAYPT.visible=true;WAYPT.position.set(x,300,z);toast('📍 목적지 핀 설정!',1.2);});
 bigMap.addEventListener('pointerdown',e=>{if(e.target===bigMap)toggleMap();});}
mm.style.pointerEvents='auto';mm.addEventListener('pointerdown',e=>{e.stopPropagation();toggleMap();});
// ---------- HUD ----------
const starsEl=$('stars');let hudT=0;
function updHUD(dt){hudT-=dt;if(hudT>0)return;hudT=0.1;$('cash').textContent=fmt(G.cash);$('mission').textContent='🎁 선물 배달 '+G.delivered+'/'+FRIEND_GOAL+(G.delivered>=FRIEND_GOAL?' — 🚀 로켓 해금!':'');
 $('hpb').firstChild.style.width=Math.max(0,G.hp/G.maxHp*100)+'%';updLvUI();$('arb').firstChild.style.width=G.armor+'%';$('hpv').textContent='❤️ '+Math.max(0,Math.ceil(G.hp))+'/'+G.maxHp;$('arv').textContent='🛡️ '+Math.round(G.armor);let s='';for(let i=0;i<5;i++)s+=i<G.wanted?'<b>★</b>':'☆';starsEl.innerHTML=s;starsEl.className=G.wanted&&G.cool>0?'flash':'';
 $('cool').style.display=G.wanted&&G.cool>0?'block':'none';$('cool').firstChild.style.width=(G.cool/5.5*100)+'%';
 const W=WEAP[G.weapon];$('weap').textContent=W.ic+' '+W.n+' · '+(W.id==='bat'?'∞':G.ammo[W.id])+(G.nitro?'  🚀니트로×'+G.nitro:'');const V=player.veh;
 $('veh').textContent=(G.immuneT>0?'🏃 체포 면제 '+G.immuneT.toFixed(1)+'초 · ':'')+(V?('🚘 '+V.name+' · '+Math.round(Math.abs(V.spd)*3.6)+' km/h'):(player.state==='sky'?'🪂 자유낙하':player.state==='para'?'🪂 낙하산':player.state==='glide'?'🪂 패러글라이딩':player.state==='jail'?'🔒 유치장':'🚶 도보'));
 const fw=$('fuelw');if(V&&(V.S.ft==='ev'||V.S.ft==='gas'||V.S.ft==='stamina')){fw.style.display='block';fw.className=V.S.ft==='ev'?'ev':'';$('fuell').textContent=(V.S.ft==='ev'?'⚡ 배터리 ':V.S.ft==='stamina'?'🐎 스태미나 ':'⛽ 연료 ')+Math.round(V.fuel)+'%'+(V.fuel<=0?' — 방전/연료 없음!':'');$('fuelb').firstChild.style.width=V.fuel+'%';}else fw.style.display='none';
 const flying=player.state==='sky'||player.state==='para'||player.state==='glide'||(V&&(V.S.cls==='heli'||V.S.cls==='sleigh'||V.S.cls==='rocket'));$('alt').style.display=flying?'block':'none';
 if(flying){const y=V?V.y:player.pos.y;const vy=V?V.vy:player.vy;$('altv').textContent=Math.round(y-getSurfaceHeight(V?V.x:player.pos.x,V?V.z:player.pos.z))+'m';$('vsv').textContent=(vy>=0?'▲ ':'▼ ')+Math.abs(vy).toFixed(0)+' m/s';$('altm').textContent='해발 '+Math.round(y)+'m';}
 $('cross').style.display=player.state==='foot'&&G.weapon>0?'block':'none';if(IS_TOUCH){updCtxBtn();const wc=$('wcycle');if(wc)wc.textContent='🔄 '+WEAP[G.weapon].ic+' '+WEAP[G.weapon].n;}
 // prompt
 let pr='';if(!V&&player.state==='foot'){const nv=nearestVeh();if(nv)pr=nv.type==='rocket'&&G.delivered<FRIEND_GOAL&&!G.rocketUnlocked?'🚀 로켓 잠김 — 친구 '+FRIEND_GOAL+'명에게 선물 배달 후 탑승 가능 ('+G.delivered+'/'+FRIEND_GOAL+')':'R: '+(nv.type==='glider'?'패러글라이더 장착':nv.name+' 탑승')+(nv.ai?' (탈취!)':'');
  const nf=nearestPerson(3.5,e=>e.kind==='friend');if(nf)pr=(pr?pr+' · ':'')+(nf.delivered?((nf.aff||0)<3?'E 💝 추가 선물 ('+(nf.aff||0)+'/3 · 보유 '+G.gifts+') · ':'💙 아군 · ')+'F 포옹 · G 뽀뽀 — '+nf.name:'E: '+nf.name+'에게 선물 🎁');{const nc=nearestCop(3.5);if(nc&&!nf)pr=(pr?pr+' · ':'')+'G: 🎁 경찰 선물 (보유 '+G.gifts+') · '+AFF_TXT[nc.aff||0];}if(shopDist()<12)pr=(pr?pr+' · ':'')+'E/B: 🛒 상점';}
 if(V&&V.S.ft==='ev'&&Math.hypot(V.x-POI.ev.x,V.z-POI.ev.z)<POI.ev.r)pr='⚡ 슈퍼차저 충전 중… 정차하시옵소서';if(V&&V.S.ft==='gas'&&Math.hypot(V.x-POI.gas.x,V.z-POI.gas.z)<POI.gas.r)pr='⛽ 주유 중… 정차하시옵소서';
 if(V&&V.type==='rocket'&&V.rstate!=='pad')pr='🚀 R: 탈출 → 스카이다이빙';
 else if(airborneVeh())pr='🪂 R: 다이빙 (공중 탈출 → 자유낙하 → Space/F 낙하산 펼치기)';
 else if(player.state==='glide'&&player.pos.y-getSurfaceHeight(player.pos.x,player.pos.z,player.pos.y+0.4)>4)pr='🪂 R: 다이빙 (패러글라이더 탈출 → 자유낙하)';
 else if(player.state==='sky')pr='🪂 Space 또는 F: 낙하산 펼치기 · Shift 수직강하';$('prompt').style.display=pr?'block':'none';$('prompt').textContent=pr;}
// ---------- keys ----------
function onKey(c){if(!G.started)return;if(c==='Space')G.jumpQ=true;if(c==='KeyM'){toggleMap();return;}if(c==='KeyV'&&player.state!=='sky'&&player.state!=='para'&&player.state!=='glide'){toggleFpv();return;}if(G.shopOpen){if(c==='KeyB'||c==='Escape')closeShop();return;}
 if(c==='KeyR'){if(player.veh)exitVehicle();else if(player.state==='glide')bailFromGlide();else if(player.state==='foot'){const v=nearestVeh();if(v)enterVehicle(v);}}
 else if(c==='KeyE'&&player.state!=='sky'){if(nearShop()&&!nearestPerson(3.5,e=>e.kind==='friend'&&!e.delivered))openShop();else doGift();}else if(c==='KeyF'&&!player.veh&&player.state!=='sky')doHug();else if(c==='KeyG'){if(!giveCopGift())doKiss();}else if(c==='KeyB')openShop();else if(c==='KeyT')setAtmo((G.atmo+1)%3);else if(c==='KeyP')toggleQ();
 else if(c.startsWith('Digit')){const n=+c.slice(5);if(n>=1&&n<=6)equip(n-1);}
 else if(c==='KeyH')useHeal();
 else if(c==='KeyU')doLevelUp();
 else if((c==='ShiftLeft'||c==='KeyN')&&player.veh&&player.veh.S.cls==='ground'&&G.nitro>0&&!(G.nitroT>0)){G.nitro--;G.nitroT=4;toast('🚀 니트로!',1);}
 if(G.jailed&&(c==='KeyF'||c==='Space'))hitBars();}
renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());
function toggleQ(){HIGH=!HIGH;localStorage.setItem(QK,HIGH?'high':'low');applyQuality();}
$('bQual').addEventListener('pointerdown',e=>{e.stopPropagation();toggleQ();});$('bAtmo').addEventListener('pointerdown',e=>{e.stopPropagation();setAtmo((G.atmo+1)%3);});
$('bFpv').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();toggleFpv();});
$('bMute').addEventListener('pointerdown',e=>{e.stopPropagation();G.muted=!G.muted;SFX.setMute(G.muted);$('bMute').textContent=G.muted?'🔇':'🔊';});
// ---------- sprint & stamina ----------
const _stb=$('stb'),_stv=$('stv');let _stw='',_stt='',_stx=null;G.stam=100;G.sprintOn=false;G.sprinting=false;G.stamLock=false;G.stamDelay=0;G.stamFlash=0;
function toggleSprint(){if(!G.sprintOn&&(G.stamLock||G.stam<15)){toast('😮‍💨 스테미나 부족! 잠시 회복 후 달릴 수 있사옵니다',1.2);G.stamFlash=0.4;return;}G.sprintOn=!G.sprintOn;}
function updStamina(dt,moving){const p=player;const shift=!!(keys.ShiftLeft||keys.ShiftRight);
 let want=p.state==='foot'&&moving&&!G.dead&&!G.jailed&&(shift||G.sprintOn);
 if(G.stamLock){if(G.stam>=18)G.stamLock=false;else want=false;}
 if(want){G.stam=Math.max(0,G.stam-20*dt);G.stamDelay=0.45;
  if(G.stam<=0){want=false;G.sprintOn=false;G.stamLock=true;G.stamFlash=1.0;toast('😮‍💨 스테미나 소진! 걷기로 전환 — 잠시 회복하시옵소서',1.5);}}
 else{if(G.stamDelay>0)G.stamDelay-=dt;else G.stam=Math.min(100,G.stam+15*dt);}
 G.sprinting=want;
 if(G.stamFlash>0)G.stamFlash-=dt;
 {const w=Math.round(G.stam)+'%',ex=G.stamFlash>0||G.stamLock,tt='⚡ '+Math.round(G.stam);if(w!==_stw){_stw=w;_stb.firstChild.style.width=w;}if(ex!==_stx){_stx=ex;_stb.classList.toggle('ex',ex);}if(tt!==_stt){_stt=tt;_stv.textContent=tt;}}
 const btn=$('bSprint');if(btn)btn.classList.toggle('on',!!(G.sprintOn||(shift&&G.sprinting)));}
// ---------- context action (mobile smart button) ----------
let ctxKind=null;
function getCtx(){const p=player,V=p.veh;
 if(G.jailed)return['🔨','창살 부수기','bars'];
 if(V){if(airborneVeh())return['🪂','다이빙','exit'];if(V.type==='rocket'&&V.rstate!=='pad')return['🪂','탈출','exit'];if(V.S.cls==='ground'&&G.nitro>0&&!(G.nitroT>0))return['🚀','니트로','nitro'];return['🚪','하차','exit'];}
 if(p.state==='sky')return['🪂','낙하산 펼치기','chute'];
 if(p.state==='para')return['✂️','낙하산 분리','cut'];
 if(p.state==='glide')return ['🪂','다이빙','gdive'];
 if(p.state!=='foot')return null;
 const nf=nearestPerson(3.5,e=>e.kind==='friend');const nv=nearestVeh();
 if(nf&&!nf.delivered)return['🎁','선물','gift'];
 {const nc=nearestCop(3.5);if(nc&&!nf)return['🎁','경찰 선물 '+G.gifts,'copgift'];}
 if(nf&&nf.delivered&&(nf.aff||0)<3&&G.gifts>0)return['💝','선물 '+G.gifts,'gift'];
 if(nearShop(9))return['🛒','상점','shop'];
 if(nv){if(nv.type==='rocket')return['🚀',G.delivered<FRIEND_GOAL&&!G.rocketUnlocked?'로켓 🔒':'로켓','enter'];return['🚗',nv.type==='glider'?'글라이더':'탑승','enter'];}
 if(nf)return['🤗','포옹','hug'];
 if(shopDist(p.pos)<12)return['🛒','상점','shop'];
 return null;}
function doCtx(){const c=getCtx();if(!c)return;const k=c[2];
 if(k==='bars')hitBars();else if(k==='exit')exitVehicle();else if(k==='nitro'){G.nitro--;G.nitroT=4;toast('🚀 니트로!',1);}
 else if(k==='chute'){G.jumpQ=true;}else if(k==='gdive'){bailFromGlide();}else if(k==='cut'){touch.btn.cut=true;}else if(k==='gift')doGift();else if(k==='copgift')giveCopGift();else if(k==='enter')onKey('KeyR');else if(k==='hug')doHug();else if(k==='shop')openShop();}
function updCtxBtn(){const b=$('bCtx');if(!b)return;const c=getCtx();ctxKind=c&&c[2];
 if(c){b.classList.remove('idle');b.innerHTML=c[0]+'<br>'+c[1];}else b.classList.add('idle');
 const j=$('bJump');if(j){const V=player.veh;j.innerHTML=player.state==='sky'?'🪂<br>낙하산':V&&(V.S.cls==='heli'||V.S.cls==='sleigh')?'⬆<br>상승':V&&V.S.cls==='ground'?'🛑<br>브레이크':'⬆️<br>점프';}
 const s=$('bSprint');if(s){const V=player.veh;if(V||player.state==='sky'){s.innerHTML=player.state==='sky'?'⬇<br>강하':V&&(V.S.cls==='heli'||V.S.cls==='sleigh')?'⬇<br>하강':'🚀<br>부스트';s.classList.remove('on');}else s.innerHTML='🏃<br>달리기';}}
// ---------- touch ----------
let dragging=false;function renderWbar(){const wb=$('wbar');wb.innerHTML='';WEAP.forEach((w,i)=>{const b=document.createElement('button');b.textContent=w.ic;if(i===G.weapon)b.className='on';if(!G.owned[w.id]){b.className='locked';b.textContent='🔒';b.style.opacity='.45';}b.addEventListener('pointerdown',e=>{e.stopPropagation();equip(i);});wb.appendChild(b);});}
if(IS_TOUCH){document.body.classList.add('touchon');$('touch').classList.remove('hidden');const joy=$('joy'),knob=$('knob');
 const fireB=document.querySelector('#tbtns [data-k="fire"]'),jumpB=document.querySelector('#tbtns [data-k="jump"]'),sprB=document.querySelector('#tbtns [data-k="sprint"]'),ctxB=document.querySelector('#tbtns [data-k="ctx"]');
 sprB.id='bSprint';ctxB.id='bCtx';jumpB.id='bJump';
 const uiSel='button,a,input,#mm,#modal,#title,#jail,#topbtn,#bc,#wcycle,#bigmap,#bHeal,#bLvUp';
 let jid=null,jc=null,cid=null,lx=0,ly=0;
 const isUI=t=>t&&t.closest&&t.closest(uiSel);
 addEventListener('pointerdown',e=>{if(!G.started||G.shopOpen)return;if(isUI(e.target))return;
  if(e.pointerType==='mouse'&&!IS_TOUCH)return;
  if(e.clientX<innerWidth*0.5){if(jid!==null)return;jid=e.pointerId;jc=[e.clientX,e.clientY];joy.style.display='block';joy.style.left=(e.clientX-70)+'px';joy.style.top=(e.clientY-70)+'px';joy.style.opacity='1';knob.style.transform='';}
  else{if(cid!==null)return;cid=e.pointerId;lx=e.clientX;ly=e.clientY;dragging=true;}},{passive:true});
 addEventListener('pointermove',e=>{if(e.pointerId===jid){let dx=e.clientX-jc[0],dy=e.clientY-jc[1];const l=Math.hypot(dx,dy),mm=55;if(l>mm){dx*=mm/l;dy*=mm/l;}knob.style.transform='translate('+dx+'px,'+dy+'px)';touch.jx=dx/mm;touch.jy=dy/mm;}
  else if(e.pointerId===cid){camYaw-=(e.clientX-lx)*0.006;camPitch=clamp(camPitch+(e.clientY-ly)*0.004,G.fpv?-1.15:-0.5,G.fpv?1.25:1.25);lx=e.clientX;ly=e.clientY;}});
 const pend=e=>{if(e.pointerId===jid){jid=null;touch.jx=touch.jy=0;knob.style.transform='';joy.style.opacity='0';setTimeout(()=>{if(jid===null)joy.style.display='none';},200);}if(e.pointerId===cid){cid=null;dragging=false;}};
 addEventListener('pointerup',pend);addEventListener('pointercancel',pend);
 const hold=(b,fn,off)=>{b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();fn();});const u=()=>off&&off();b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u);b.addEventListener('pointerleave',u);};
 hold(fireB,()=>{touch.btn.fire=true;},()=>{touch.btn.fire=false;});
 hold(jumpB,()=>{touch.btn.jump=true;G.jumpQ=true;},()=>{touch.btn.jump=false;});
 hold(sprB,()=>{const V=player.veh;if(player.state==='sky'||(V&&(V.S.cls==='heli'||V.S.cls==='sleigh'))){touch.btn.down=true;return;}
   if(V){touch.btn.boost=true;if(V.S.cls==='ground'&&G.nitro>0&&!(G.nitroT>0)){G.nitro--;G.nitroT=4;toast('🚀 니트로!',1);}return;}
   toggleSprint();},()=>{touch.btn.down=false;touch.btn.boost=false;});
 hold(ctxB,()=>{doCtx();});
 $('wcycle').addEventListener('pointerdown',e=>{e.stopPropagation();cycleWeapon();});
 $('bc').addEventListener('pointerdown',e=>{e.stopPropagation();cycleWeapon();});
}
$('bLvUp').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();doLevelUp();});
$('bHeal').addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();useHeal();});
// ---------- loop ----------
let last=performance.now(),fpsA=60;setAtmo(0);applyQuality();equip(1);
function frame(now){requestAnimationFrame(frame);let dt=Math.min(0.05,(now-last)/1000);last=now;fpsA=lerp(fpsA,1/Math.max(dt,0.001),0.05);window.__fps=fpsA;
 simulate(dt);
 updCamera(dt);updCrosshair();if(G.started)updHUD(dt);RENDERTAIL(dt);}
function simulate(dt){if(typeof updEnding==='function'&&updEnding(dt))return;G.now+=dt;if(G.immuneT>0){G.immuneT-=dt;if(G.immuneT<=0)toast('⚠️ 체포 면제 종료 — 계속 도주하시옵소서!',1.5);}
 if(G.started&&!G.shopOpen){readInput();if(fireCD>0)fireCD-=dt;const W=WEAP[G.weapon];if((mouseDown&&(locked||!IS_TOUCH))||touch.btn.fire){if(G.jailed){if(fireCD<=0){fireCD=0.25;hitBars();}}else if(W.auto||fireCD<=0)fireWeapon();if(!W.auto&&!touch.btn.fire)mouseDown=W.id==='rifle';}
  updPlayer(dt);updTraffic(dt);updateVehicles(dt);updStations(dt);updPeople(dt);updWanted(dt);}
 if(G.started){updRegen(dt);updAnimals(dt);if(!G.shopOpen){updRival(dt);updAllies(dt);}updCull(dt);}updCombatFx(dt);const pp=player.pos;updWorldFx(dt,pp.x,pp.y,pp.z,G.now);TREE.userData.star.rotation.y+=dt;
 if(Math.hypot(pp.x-MT.x-90,pp.z-MT.z)<200&&Math.random()<0.5)for(const c of SKIFX.cannons)spawnFx('mist',_fxP_M.copy(c),_fxV_M.set(rand(-1,1),rand(1,3),rand(-6,-3)),2.5);
 if(G.wp){WAYPT.material.opacity=0.25+0.15*Math.sin(G.now*4);if(Math.hypot(pp.x-G.wp.x,pp.z-G.wp.z)<8){G.wp=null;WAYPT.visible=false;toast('📍 목적지 도착!',1.2);}}
}
function RENDERTAIL(dt){const pp=player.pos;const V=player.veh;if(toastT>0){toastT-=dt;if(toastT<=0)$('toast').style.opacity=0;}if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').style.display='none';}
 if((sfxT-=dt)<=0){sfxT=0.1;SFX.update({eng:V&&V.S.ft!=='none'&&V.S.cls!=='heli'&&V.S.cls!=='horse'&&V.S.cls!=='sleigh'?(V.type==='cyber'?0.05:0.12):0,engF:V?40+Math.abs(V.spd)*4:40,rotor:V&&V.S.cls==='heli'?0.5*V.ph:(V_HELI.ph>0.1||V_HELI2.ph>0.1?0.1:0),
  wind:player.state==='sky'?clamp(-player.vy/80,0,0.6):player.state==='para'||player.state==='glide'?0.12:V&&V.S.cls==='rocket'&&V.rstate!=='pad'?0.5:0,siren:G.wanted>0?0.06:0,ski:V&&V.S.cls==='ski'?clamp(Math.abs(V.spd)/40,0,0.25):0});}
 mmT-=dt;if(mmT<=0&&G.started){mmT=0.1;const cx=V?V.x:pp.x,cz=V?V.z:pp.z;drawMap(mx_,360,360,cx,cz,0.9,Math.PI-camYaw,false);}
 if(HIGH&&composer)composer.render(dt);else renderer.render(scene,camera);}
let mmT=0,sfxT=0;requestAnimationFrame(frame);
$('start').addEventListener('click',()=>{if($('start').disabled)return;document.body.classList.remove('prestart');SFX.init();G.started=true;$('title').classList.add('hidden');camYaw=player.h+Math.PI;SFX.jingle();toast('친구 '+FRIEND_GOAL+'명에게 선물을 배달하시옵소서! 🎁',3);});
// ---------- test hooks ----------
window.__G={toggleSprint,getCtx,doCtx,G,player,VEH,PEOPLE,COPS,FRIENDS,POI,MT,JAIL,SEARCH,keys,touch,get state(){return{state:player.state,veh:player.veh&&player.veh.type,x:+player.pos.x.toFixed(1),y:+player.pos.y.toFixed(1),z:+player.pos.z.toFixed(1),hp:Math.round(G.hp),cash:G.cash,wanted:G.wanted,cool:+G.cool.toFixed(1),delivered:G.delivered,jailed:!!G.jailed,fps:Math.round(window.__fps),vspd:player.veh?+player.veh.spd.toFixed(1):0,fuel:player.veh?Math.round(player.veh.fuel):null};},
 tp(x,z,y){if(player.veh)exitVehicle();player.pos.set(x,y!==undefined?y:getSurfaceHeight(x,z),z);player.vy=0;camT.set(x,player.pos.y+1.7,z);},cam(y,p,d){camYaw=y;camPitch=p;camDist=d;camD=d;},
 enter(V){const v=typeof V==='string'?VEH.find(a=>a.type===V&&!a.ai):V;player.pos.set(v.x,v.y,v.z);enterVehicle(v);return !!player.veh;},exit(){exitVehicle();},
 fire(){fireCD=0;fireWeapon();},equip,explode(x,z){explosion(new THREE.Vector3(x,getSurfaceHeight(x,z)+0.5,z),8,100,true);},setAtmo,openShop,closeShop,busted,hitBars,payBail,doGift,doHug,doKiss,toggleMap,
 wanted(n){G.wanted=n;SEARCH.x=player.pos.x;SEARCH.z=player.pos.z;},unlockRocket(){G.rocketUnlocked=true;},setQ(h){HIGH=h;applyQuality();},hijackChase(){},
 face(h){player.h=h;camYaw=h+Math.PI;},sim(sec){const n=Math.round(sec/0.05);for(let i=0;i<n;i++){simulate(0.05);}updCamera(0.05);},
 AIM,spawnCruiser(x,z){const V=buildVehicle('police',x,z,0);V.temp=true;V.ai={chase:true,cop:true};V.aiIn={f:0,s:0};V.driver='ai';V.h=Math.atan2(player.pos.x-x,player.pos.z-z);CRUISERS.push(V);return V;}};
