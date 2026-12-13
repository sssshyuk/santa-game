// ---------- 성능: 시야 밖 정적 오브젝트·차량·동물 거리 컬링 (0.3초 주기, 레이어 방식이라 게임 로직의 visible 상태를 건드리지 않음) ----------
// 작은 소품(가로등·장식·벤치 등)은 안개 속으로 들어가는 거리에서 더 일찍 컬링: 한계 = min(시야+15, 기본 + 반경×계수)
let CULL_SMALL=88,CULL_K=10;
const CULL={list:[],t:0,built:false,hidden:0,dyn:new Map()};
function _cullMeshes(o){const a=[];o.traverse(c=>{if(c.isMesh||c.isLine||c.isPoints||c.isSprite||c.isInstancedMesh)a.push(c);});return a;}
function _setLayer(arr,on){for(const c of arr){if(on)c.layers.enable(0);else c.layers.disable(0);}}
function buildCull(){CULL.built=true;const skip=new Set([SKYG,snowPts,snow2Pts,sun,sun.target,heroLight,SHOPMARK]);
 if(player&&player.P)skip.add(player.P.g);for(const e of PEOPLE)skip.add(e.P.g);for(const V of VEH)skip.add(V.g);if(RIVAL.P)skip.add(RIVAL.P.g);for(const A of ANIMALS)skip.add(A.g);
 for(const p of FXPOOL)skip.add(p.s);for(const b of RIVAL.bolts)skip.add(b.m);for(const L of LBOLTS)skip.add(L.m);for(const m of RIVAL_FX.warn)skip.add(m);skip.add(RIVAL_FX.shock);
 const bb=new THREE.Box3(),sp=new THREE.Sphere();
 for(const o of scene.children){if(skip.has(o)||o.isLight||o.isCamera||o.isPoints||o.isSprite)continue;if(!(o.isMesh||o.isGroup||o.isInstancedMesh||o.isLine))continue;
  bb.setFromObject(o);if(bb.isEmpty())continue;bb.getBoundingSphere(sp);if(sp.radius>110)continue;
  CULL.list.push({o,x:sp.center.x,z:sp.center.z,r:sp.radius,px:o.position.x,pz:o.position.z,m:_cullMeshes(o),off:false});}}
function _cullDyn(o,x,z,r,lim,cx,cz){let s=CULL.dyn.get(o);if(!s){s={m:_cullMeshes(o),off:false};CULL.dyn.set(o,s);}const off=Math.hypot(x-cx,z-cz)-r>lim;if(off!==s.off){s.off=off;_setLayer(s.m,!off);}if(off)CULL.hidden++;}
function updCull(dt){CULL.t-=dt;if(CULL.t>0)return;CULL.t=0.3;if(!CULL.built)buildCull();CULL_SMALL=HIGH?120:88;CULL_K=HIGH?12:10;
 const cx=camera.position.x,cz=camera.position.z,lim=camera.far+15;CULL.hidden=0;
 for(let i=CULL.list.length-1;i>=0;i--){const E=CULL.list[i];
  if(E.o.parent!==scene||Math.abs(E.o.position.x-E.px)>0.01||Math.abs(E.o.position.z-E.pz)>0.01){if(E.off)_setLayer(E.m,true);CULL.list.splice(i,1);continue;} // 움직이는 물체는 제외
  const off=Math.hypot(E.x-cx,E.z-cz)-E.r>Math.min(lim,CULL_SMALL+E.r*CULL_K);if(off!==E.off){E.off=off;_setLayer(E.m,!off);}if(off)CULL.hidden++;}
 for(const V of VEH){if(V.removed){CULL.dyn.delete(V.g);continue;}if(player.veh===V)continue;_cullDyn(V.g,V.x,V.z,6,lim,cx,cz);}
 for(const A of ANIMALS){if(A.dead){CULL.dyn.delete(A.g);continue;}_cullDyn(A.g,A.x,A.z,2,Math.min(lim,NPCVD()+20),cx,cz);}
 if(CULL.dyn.size>400)CULL.dyn.clear();}
