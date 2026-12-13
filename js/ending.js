// ---------- 👑 로열 크리스마스 정식 엔딩 (로켓 850m 돌파 시 발동) ----------
G.playT=0;G.endingSeen=false;G.endingOpen=false;G.bestBoss=G.bestBoss||0;
const END={raf:0,parts:[],last:0,spawnT:0,mode:'normal',bound:false,clicked:false};
function endStats(){const allies=PEOPLE.filter(e=>e.ally).length;const m=Math.floor(G.playT/60),s=Math.floor(G.playT%60);
 return {title:lvTitle(G.lv),lv:G.lv,cash:G.cash,deliv:G.delivered,kills:G.kills.me,rk:G.kills.rival,boss:G.bestBoss||0,allies,time:String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')};}
function isTrueEnding(){return G.delivered>=FRIEND_GOAL&&(G.lv>=15||(G.bestBoss||0)>=1);}
function endFanfare(tr){const c=SFX.ctx;if(!c||G.muted)return;try{const mel=tr?[[523,.18],[659,.18],[784,.18],[1047,.4],[784,.14],[1047,.14],[1319,.7],[1175,.2],[1319,.2],[1568,1.1]]:[[523,.2],[659,.2],[784,.2],[1047,.55],[988,.2],[1047,.8]];
 let t=c.currentTime+0.05;for(const [f,d] of mel){for(const [type,mul,vol] of [['triangle',1,.16],['sine',.5,.12],['square',2,.025]]){const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f*mul;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.02);g.gain.exponentialRampToValueAtTime(0.001,t+d*1.15);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+d*1.2);}t+=d*0.92;}}catch(e){}}
const FW_COL=['#ffd23f','#ffb020','#ff2a4a','#ff6a8a','#2fe08a','#7dffb4','#fff2b0'];
function fwBurst(W,H){const x=rand(W*0.12,W*0.88),y=rand(H*0.1,H*0.55),col=pick(FW_COL),n=END.parts.length>340?14:34;for(let i=0;i<n;i++){const a=i/n*TAU+rand(-0.1,0.1),sp=rand(60,210);END.parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:1,d:rand(0.5,0.9),c:Math.random()<0.25?pick(FW_COL):col});}}
function fwLoop(ts){if(!G.endingOpen){END.raf=0;return;}const cv=document.getElementById('endFx'),x=cv.getContext('2d');const W=cv.width,H=cv.height;const dt=Math.min(0.05,(ts-(END.last||ts))/1000);END.last=ts;
 x.globalCompositeOperation='destination-out';x.fillStyle='rgba(0,0,0,0.2)';x.fillRect(0,0,W,H);x.globalCompositeOperation='lighter';
 END.spawnT-=dt;if(END.spawnT<=0){END.spawnT=rand(0.35,0.8);fwBurst(W,H);}
 for(let i=END.parts.length-1;i>=0;i--){const p=END.parts[i];p.l-=dt/p.d;if(p.l<=0){END.parts.splice(i,1);continue;}p.vy+=90*dt;p.vx*=0.985;p.x+=p.vx*dt;p.y+=p.vy*dt;x.globalAlpha=Math.max(0,p.l);x.fillStyle=p.c;x.beginPath();x.arc(p.x,p.y,2.2*(0.5+p.l),0,TAU);x.fill();}
 x.globalAlpha=1;END.raf=requestAnimationFrame(fwLoop);}
function endResize(){const cv=document.getElementById('endFx');if(!cv)return;const r=Math.min(devicePixelRatio||1,1.5);const w=Math.floor(innerWidth*Math.min(r,1)),h=Math.floor(innerHeight*Math.min(r,1));if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}}
function showEnding(tr){if(G.endingOpen)return;const el=document.getElementById('ending');if(!el)return;END.mode=tr?'true':'normal';G.endingOpen=true;G.endingSeen=true;END.clicked=false;
 const S=endStats();el.className='show '+(tr?'true':'normal');
 document.getElementById('endBadge').textContent=tr?'👑':'✨';
 document.getElementById('endTitle').textContent=tr?'👑 진엔딩 — 크리스마스 왕국의 영원한 지배자':'✨ 성좌의 크리스마스 엔딩 — 산타 전하, 은하수에 선물을 수놓다';
 document.getElementById('endSub').textContent=tr?'30명의 벗과 흑산타의 뇌전마저 굴복시킨 전하의 대업이 별빛 위에 새겨졌사옵니다!':'30명 모두에게 선물을 전하고 로켓으로 우주에 오르셨사옵니다.';
 const rows=[['🏅 칭호',S.title],['⭐ 레벨','Lv.'+S.lv],['💰 소지금',fmt(S.cash)],['🎁 선물 배달',S.deliv+'/'+FRIEND_GOAL],['⚔️ 라이벌 전적','전하 '+S.kills+' : '+S.rk+' 라이벌'],['⚡ 최고 보스',S.boss?'제'+S.boss+'단계':'—'],['💙 아군 MAX',S.allies+'명'],['⏱️ 플레이','⏱ '+S.time]];
 document.getElementById('endStats').innerHTML=rows.map(r=>'<div class="es"><small>'+r[0]+'</small><b>'+r[1]+'</b></div>').join('');
 document.getElementById('endCreditsIn').innerHTML=['<h4>👑 국왕</h4><p>테선생 전하 (TE:SENSE\'s AI KINGDOM)</p>','<h4>📜 총괄 · 헌상</h4><p>혜빈</p>','<h4>🌟 특별 출연</h4><p>왕세자 · 선물 친구 30인<br>흑산타 마왕 · 히어로 특임대<br>설원 야생동물들</p>','<em>"메리 크리스마스, 전하!<br>왕국의 밤하늘은 영원히 전하의 것이옵니다."</em>'].join('');
 endResize();END.parts.length=0;END.spawnT=0;END.last=0;if(!END.raf)END.raf=requestAnimationFrame(fwLoop);
 endFanfare(tr);if(typeof SFX.fanfare==='function'&&!tr)try{SFX.fanfare();}catch(e){}
 document.getElementById('endScroll').scrollTop=0;}
function closeEnding(){if(!G.endingOpen)return;G.endingOpen=false;if(END.raf){cancelAnimationFrame(END.raf);END.raf=0;}END.parts.length=0;const el=document.getElementById('ending');el.className='';const cv=document.getElementById('endFx');cv.getContext('2d').clearRect(0,0,cv.width,cv.height);}
function endContinue(){if(END.clicked&&!G.endingOpen)return;END.clicked=true;closeEnding();
 if(player.veh&&player.veh.type==='rocket'){try{exitVehicle(false);}catch(e){}}
 G.hp=Math.max(G.hp,G.maxHp*0.5);G.immuneT=Math.max(G.immuneT||0,8);toast('🎮 왕국 계속 플레이 — Space/F 낙하산을 펼치시옵소서! 🪂',3.5);}
function endRestart(){closeEnding();location.reload();}
function endBind(){if(END.bound)return;END.bound=true;document.body.appendChild(document.getElementById('ending'));
 for(const [id,fn] of [['endCont',endContinue],['endNew',endRestart]]){const b=document.getElementById(id);let done=0;const go=e=>{e.stopPropagation();e.preventDefault();const n=performance.now();if(n-done<400)return;done=n;fn();};b.addEventListener('pointerup',go);b.addEventListener('click',go);for(const ev of ['pointerdown','touchstart','touchend'])b.addEventListener(ev,e=>e.stopPropagation());}
 const el=document.getElementById('ending');for(const ev of ['pointerdown','pointerup','touchstart','touchmove','mousedown','keydown'])el.addEventListener(ev,e=>e.stopPropagation());addEventListener('resize',()=>{if(G.endingOpen)endResize();});}
// 매 프레임: 플레이 시간 누적 + 로켓 850m 돌파 검사. 엔딩이 열려 있으면 true(시뮬레이션 정지)
function updEnding(dt){if(!G.started)return false;endBind();if(G.endingOpen)return true;G.playT+=dt;
 const V=player.veh;if(V&&V.type==='rocket'&&V.y>=850&&G.delivered>=FRIEND_GOAL&&!G.endingSeen){showEnding(isTrueEnding());return true;}return false;}
function replayEnding(){if(G.delivered<FRIEND_GOAL){toast('🎁 친구 '+FRIEND_GOAL+'명에게 배달해야 엔딩을 볼 수 있사옵니다',1.6);return;}if(typeof closeShop==='function'&&G.shopOpen)try{closeShop();}catch(e){}showEnding(isTrueEnding());}
