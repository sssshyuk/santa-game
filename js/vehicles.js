// ---------- VEHICLES ----------
const pmrem=new THREE.PMREMGenerator(renderer);const ENV=pmrem.fromScene(new TX.RoomEnvironment(),0.04).texture;
const steelM=new THREE.MeshStandardMaterial({color:0xc9ccd2,metalness:0.95,roughness:0.28,envMap:ENV,envMapIntensity:0.9});
const glassM=new THREE.MeshStandardMaterial({color:0x0b0f18,metalness:0.6,roughness:0.08,envMap:ENV,envMapIntensity:1.2});
const tireM=mat(0x161616,{roughness:0.9}),rimM=new THREE.MeshStandardMaterial({color:0x888c94,metalness:0.9,roughness:0.3,envMap:ENV});
function wheel(r,w){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,w,20).rotateZ(Math.PI/2),tireM);g.add(t);const rm=new THREE.Mesh(new THREE.CylinderGeometry(r*0.6,r*0.6,w+0.02,10).rotateZ(Math.PI/2),rimM);g.add(rm);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
const VEH=[];const _fxP=new THREE.Vector3(),_fxV=new THREE.Vector3();
const VSPEC={cyber:{name:'사이버트럭',max:36,acc:16,ft:'ev',cls:'ground',r:2.4,seat:[0.5,0.7,0.2]},moto:{name:'오토바이',max:44,acc:20,ft:'gas',cls:'ground',r:1.2,seat:[0,0.65,-0.2],anim:'ride'},bike:{name:'자전거',max:15,acc:8,ft:'none',cls:'ground',r:1.0,seat:[0,0.55,-0.2],anim:'ride'},
 police:{name:'경찰 순찰차',max:38,acc:17,ft:'gas',cls:'ground',r:2.3,seat:[0.45,0.55,0]},taxi:{name:'택시',max:30,acc:13,ft:'gas',cls:'ground',r:2.2,seat:[0.45,0.55,0]},
 heli:{name:'헬리콥터',max:45,ft:'gas',cls:'heli',r:3,seat:[0.45,0.9,1.2]},sleigh:{name:'루돌프 썰매',max:40,ft:'magic',cls:'sleigh',r:2.5,seat:[0,0.65,-0.4]},rocket:{name:'로켓',ft:'magic',cls:'rocket',r:3,seat:[0,24,0]},
 ski:{name:'스키',max:38,ft:'none',cls:'ski',r:0.8,seat:[0,0,0],anim:'ski'},board:{name:'스노보드',max:36,ft:'none',cls:'ski',r:0.8,seat:[0,0,0],anim:'board'},horse:{name:'백마',max:15,acc:12,ft:'stamina',cls:'horse',r:1.4,seat:[0,1.55,-0.05],anim:'ride'},
 glider:{name:'패러글라이더',ft:'none',cls:'pickup',r:1.5}};
function carBody(col,cabCol){const g=new THREE.Group();const bm=new THREE.MeshStandardMaterial({color:col,metalness:0.6,roughness:0.35,envMap:ENV,envMapIntensity:0.7});
 const b=new THREE.Mesh(new THREE.BoxGeometry(2.0,0.7,4.4),bm);b.position.y=0.75;g.add(b);const hood=new THREE.Mesh(new THREE.BoxGeometry(1.96,0.2,1.2),bm);hood.position.set(0,1.15,1.4);hood.rotation.x=0.08;g.add(hood);
 const cab=new THREE.Mesh(new THREE.BoxGeometry(1.8,0.65,2.1),cabCol!==undefined?new THREE.MeshStandardMaterial({color:cabCol,metalness:0.5,roughness:0.35,envMap:ENV}):bm);cab.position.set(0,1.42,-0.25);g.add(cab);
 const wf=new THREE.Mesh(new THREE.PlaneGeometry(1.7,0.7),glassM);wf.position.set(0,1.45,0.82);wf.rotation.x=-0.5;g.add(wf);for(const s of[-1,1]){const sw=new THREE.Mesh(new THREE.PlaneGeometry(1.9,0.5),glassM);sw.position.set(s*0.91,1.45,-0.25);sw.rotation.y=s*Math.PI/2;g.add(sw);}
 const rw=new THREE.Mesh(new THREE.PlaneGeometry(1.6,0.5),glassM);rw.position.set(0,1.45,-1.31);rw.rotation.y=Math.PI;g.add(rw);
 for(const s of[-1,1]){const hl=new THREE.Mesh(new THREE.BoxGeometry(0.45,0.18,0.05),glow(0xfff6d0,3));hl.position.set(s*0.65,0.85,2.21);g.add(hl);const tl=new THREE.Mesh(new THREE.BoxGeometry(0.45,0.16,0.05),glow(0xff1020,2.5));tl.position.set(s*0.65,0.9,-2.21);g.add(tl);}
 return g;}
function addWheels(V,pos,r,w){V.wheels=[];for(const p of pos){const wh=wheel(r,w);wh.position.set(p[0],r,p[1]);V.g.add(wh);V.wheels.push(wh);}}
function buildVehicle(type,x,z,h){const S=VSPEC[type];const V={type,name:S.name,S,g:new THREE.Group(),x,z,y:0,h:h||0,spd:0,vy:0,fuel:100,hp:100,driver:null,air:0,home:{x,z,h:h||0},pitch:0,roll:0,ph:0};const g=V.g;
 if(type==='cyber'){const sh=new THREE.Shape();sh.moveTo(-2.75,0.45);sh.lineTo(2.75,0.45);sh.lineTo(2.78,1.05);sh.lineTo(0.2,1.95);sh.lineTo(-2.75,1.35);sh.lineTo(-2.75,0.45);
  const eg=new THREE.ExtrudeGeometry(sh,{depth:2.1,bevelEnabled:true,bevelSize:0.04,bevelThickness:0.04,bevelSegments:1});eg.translate(0,0,-1.05);eg.rotateY(-Math.PI/2);const b=new THREE.Mesh(eg,steelM);g.add(b);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(1.95,1.0),glassM);gl.position.set(0,1.55,1.0);gl.rotation.x=-1.24;g.add(gl);for(const s of[-1,1]){const sw=new THREE.Mesh(new THREE.PlaneGeometry(1.8,0.42),glassM);sw.position.set(s*1.1,1.45,0.3);sw.rotation.y=s*Math.PI/2;g.add(sw);}
  const lb=new THREE.Mesh(new THREE.BoxGeometry(2.1,0.06,0.06),glow(0xeaf6ff,5));lb.position.set(0,1.05,2.8);g.add(lb);const tb=new THREE.Mesh(new THREE.BoxGeometry(2.1,0.07,0.05),glow(0xff1030,4));tb.position.set(0,1.32,-2.79);g.add(tb);
  const arch=mat(0x1a1a1a);for(const z of[1.75,-1.75])for(const s of[-1,1]){const a=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.5,1.1),arch);a.position.set(s*1.08,0.75,z);g.add(a);}
  addWheels(V,[[-0.98,1.75],[0.98,1.75],[-0.98,-1.75],[0.98,-1.75]],0.45,0.38);}
 else if(type==='police'||type==='taxi'){const cb=carBody(type==='police'?0xf5f5f5:0xffc21a,type==='police'?0x111111:undefined);g.add(cb);
  if(type==='police'){const st=new THREE.Mesh(new THREE.BoxGeometry(2.02,0.25,1.6),mat(0x111111));st.position.set(0,0.85,0);g.add(st);const bar=new THREE.Group();const r=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.15,0.3),glow(0xff1020,4));r.position.x=-0.35;const b=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.15,0.3),glow(0x1050ff,4));b.position.x=0.35;bar.add(r,b);bar.position.set(0,1.82,-0.2);g.add(bar);V.lights=[r,b];
   const tx_=new THREE.Mesh(new THREE.PlaneGeometry(1.6,0.35),new THREE.MeshBasicMaterial({map:neonSign('POLICE 경찰','#2255ff'),transparent:true}));for(const s of[-1,1]){const t=tx_.clone();t.position.set(s*1.01,0.8,0);t.rotation.y=s*Math.PI/2;g.add(t);}}
  else{const sg=new THREE.Mesh(new THREE.BoxGeometry(0.7,0.25,0.3),glow(0xffee88,1.5));sg.position.set(0,1.88,-0.2);g.add(sg);}
  addWheels(V,[[-0.95,1.4],[0.95,1.4],[-0.95,-1.4],[0.95,-1.4]],0.4,0.3);}
 else if(type==='moto'){const fm=new THREE.MeshStandardMaterial({color:0xd0101e,metalness:0.6,roughness:0.3,envMap:ENV});const t=new THREE.Mesh(new THREE.CapsuleGeometry(0.22,0.6,6,12).rotateX(Math.PI/2),fm);t.position.set(0,0.9,0.25);g.add(t);
  const fair=new THREE.Mesh(new THREE.ConeGeometry(0.3,0.7,12).rotateX(Math.PI/2),fm);fair.position.set(0,0.95,0.85);g.add(fair);const seat=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.12,0.7),mat(0x111111));seat.position.set(0,0.95,-0.35);g.add(seat);
  const eng=new THREE.Mesh(new THREE.BoxGeometry(0.35,0.35,0.5),steelM);eng.position.set(0,0.55,0.05);g.add(eng);const hl=new THREE.Mesh(new THREE.SphereGeometry(0.1,10,8),glow(0xfff6d0,4));hl.position.set(0,0.98,1.2);g.add(hl);
  const bar=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,0.7,8).rotateZ(Math.PI/2),steelM);bar.position.set(0,1.15,0.7);g.add(bar);addWheels(V,[[0,0.85],[0,-0.75]],0.36,0.18);}
 else if(type==='bike'){const fm=new THREE.MeshStandardMaterial({color:0x22aaff,metalness:0.5,roughness:0.3});V.wheels=[];for(const z of[0.55,-0.55]){const w=new THREE.Mesh(new THREE.TorusGeometry(0.34,0.04,8,24).rotateY(Math.PI/2),tireM);w.position.set(0,0.36,z);g.add(w);V.wheels.push(w);}
  const tube=(a,b)=>{const d=new THREE.Vector3().subVectors(b,a);const m=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,d.length(),6),fm);m.position.copy(a).add(b).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(m);};
  const A=new THREE.Vector3(0,0.36,-0.55),Bv=new THREE.Vector3(0,0.4,0),C=new THREE.Vector3(0,0.85,-0.2),D=new THREE.Vector3(0,0.85,0.45),E=new THREE.Vector3(0,0.36,0.55);tube(A,Bv);tube(Bv,C);tube(C,D);tube(Bv,D);tube(D,E);tube(A,C);
  const hb=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,0.55,6).rotateZ(Math.PI/2),mat(0x222222));hb.position.set(0,1.0,0.45);g.add(hb);const st=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.06,0.25),mat(0x111111));st.position.set(0,0.92,-0.22);g.add(st);}
 else if(type==='heli'){const bm=new THREE.MeshStandardMaterial({color:0xb5121b,metalness:0.5,roughness:0.3,envMap:ENV});const body=new THREE.Mesh(new THREE.SphereGeometry(1.4,20,14),bm);body.scale.set(1,0.9,1.5);body.position.y=1.6;g.add(body);
  const can=new THREE.Mesh(new THREE.SphereGeometry(1.2,18,12,0,TAU,0,Math.PI/2),glassM);can.scale.set(0.95,0.8,0.9);can.rotation.x=1.1;can.position.set(0,1.7,1.0);g.add(can);
  const boom=new THREE.Mesh(new THREE.CylinderGeometry(0.15,0.35,4.5,10).rotateX(Math.PI/2),bm);boom.position.set(0,1.9,-3.5);g.add(boom);const fin=new THREE.Mesh(new THREE.BoxGeometry(0.1,1.2,0.7),bm);fin.position.set(0,2.4,-5.6);g.add(fin);
  const gold=new THREE.Mesh(new THREE.TorusGeometry(1.42,0.05,6,30).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:0xffcc33,metalness:1,roughness:0.2}));gold.scale.set(1,1.5,1);gold.position.y=1.6;g.add(gold);
  for(const s of[-1,1]){const sk=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,3.2,6).rotateX(Math.PI/2),steelM);sk.position.set(s*0.9,0.1,0);g.add(sk);for(const z of[-0.8,0.8]){const st=new THREE.Mesh(new THREE.CylinderGeometry(0.04,0.04,0.7,6),steelM);st.position.set(s*0.8,0.45,z);st.rotation.z=s*0.3;g.add(st);}}
  const rotor=new THREE.Group();for(let i=0;i<4;i++){const bl=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.04,5.2),mat(0x222222));bl.position.z=2.6;const p=new THREE.Group();p.rotation.y=i*Math.PI/2;p.add(bl);rotor.add(p);}rotor.position.y=3.05;g.add(rotor);
  const mast=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,0.5,8),steelM);mast.position.y=2.8;g.add(mast);const tr=new THREE.Group();for(let i=0;i<2;i++){const bl=new THREE.Mesh(new THREE.BoxGeometry(0.05,1.2,0.12),mat(0x222222));bl.rotation.x=i*Math.PI/2;tr.add(bl);}tr.position.set(0.15,2.5,-5.6);g.add(tr);V.rotor=rotor;V.trotor=tr;
  const bc=new THREE.Mesh(new THREE.SphereGeometry(0.08,8,6),glow(0xff2020,4));bc.position.set(0,2.95,-5.9);g.add(bc);}
 else if(type==='sleigh'){const rm=new THREE.MeshStandardMaterial({color:0xb5121b,metalness:0.3,roughness:0.35,envMap:ENV});const goldM=new THREE.MeshStandardMaterial({color:0xffcc33,metalness:1,roughness:0.2,envMap:ENV});
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.6,0.9,2.6),rm);body.position.y=1.0;g.add(body);const back=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,1.6,16,1,false,0,Math.PI).rotateZ(Math.PI/2),rm);back.position.set(0,1.4,-1.2);g.add(back);
  const curl=new THREE.Mesh(new THREE.TorusGeometry(0.5,0.12,8,16,Math.PI*1.3),goldM);curl.rotation.y=Math.PI/2;curl.position.set(0,1.2,1.45);g.add(curl);
  for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,3.4),goldM);r.position.set(s*0.7,0.15,0.1);g.add(r);const tip=new THREE.Mesh(new THREE.TorusGeometry(0.35,0.05,6,12,Math.PI),goldM);tip.rotation.y=Math.PI/2;tip.position.set(s*0.7,0.5,1.8);g.add(tip);}
  const sack=new THREE.Mesh(new THREE.SphereGeometry(0.55,14,10),mat(0x8a5a2b,{roughness:1}));sack.position.set(0,1.6,-0.7);g.add(sack);
  V.deer=[];for(let i=0;i<2;i++){const d=makeHorse();d.g.scale.setScalar(0.55);d.g.traverse(o=>{if(o.isMesh&&o.material.color&&o.material.color.getHex()===0xf4f1ea)o.material=mat(0x7a4a2a);});d.g.position.set(i?0.6:-0.6,0,3.6+i*0.4);
   for(const s of[-1,1]){const an=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.05,0.7,6),mat(0x5a3a1a));an.position.set(s*0.18,1.4,0.6);an.rotation.z=s*0.5;d.neck.add(an);}
   if(i===0){const nose=new THREE.Mesh(new THREE.SphereGeometry(0.12,10,8),glow(0xff1020,6));nose.position.set(0,0.75,0.95);d.neck.add(nose);}g.add(d.g);V.deer.push(d);}
  const rein=new THREE.Mesh(new THREE.CylinderGeometry(0.02,0.02,2.4,4).rotateX(Math.PI/2),goldM);rein.position.set(0,1.2,2.6);g.add(rein);}
 else if(type==='rocket'){const wm=new THREE.MeshStandardMaterial({color:0xf2f2f2,metalness:0.3,roughness:0.35,envMap:ENV});const body=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,40,24),wm);body.position.y=21;g.add(body);
  const nose=new THREE.Mesh(new THREE.ConeGeometry(1.8,7,24),wm);nose.position.y=44.5;g.add(nose);const band=new THREE.Mesh(new THREE.CylinderGeometry(1.82,1.82,3,24),mat(0x111111));band.position.y=30;g.add(band);
  const tx_=new THREE.Mesh(new THREE.PlaneGeometry(2.2,14),new THREE.MeshBasicMaterial({map:canvasTex(64,512,(x,W,H)=>{x.fillStyle='#fff';x.fillRect(0,0,W,H);x.save();x.translate(W/2,H/2);x.rotate(-Math.PI/2);x.fillStyle='#111';x.font='bold 52px sans-serif';x.textAlign='center';x.fillText('SANTA X',0,18);x.restore();}),transparent:true}));tx_.position.set(0,20,1.83);g.add(tx_);
  for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.BoxGeometry(0.2,4,3),mat(0x222222));const p=new THREE.Group();p.rotation.y=i*Math.PI/2;f.position.set(0,2.5,2.2);p.add(f);g.add(p);}
  const fl=new THREE.Mesh(new THREE.ConeGeometry(1.6,14,16,1,true),new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:0.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));fl.rotation.x=Math.PI;fl.position.y=-6;fl.visible=false;g.add(fl);V.flame=fl;
  const fl2=new THREE.Mesh(new THREE.ConeGeometry(0.9,8,12,1,true),new THREE.MeshBasicMaterial({color:0xfff0c0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));fl2.rotation.x=Math.PI;fl2.position.y=-3.5;fl.add(fl2);fl2.position.set(0,2.5,0);
  V.rstate='pad';V.rt=0;}
 else if(type==='ski'){const sm=mat(0x1e66ff,{roughness:0.3});for(const s of[-1,1]){const k=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.04,1.8),sm);k.position.set(s*0.17,0.04,0.1);g.add(k);const tip=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.04,0.25),sm);tip.position.set(s*0.17,0.1,1.05);tip.rotation.x=-0.5;g.add(tip);}
  V.poles=[];for(const s of[-1,1]){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.015,1.2,6),mat(0xdddddd,{metalness:0.8}));p.position.set(s*0.6,0.6,0.5);g.add(p);V.poles.push(p);}}
 else if(type==='board'){const b=new THREE.Mesh(new THREE.CapsuleGeometry(0.15,1.2,4,10).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({map:canvasTex(128,32,(x,W,H)=>{const gr=x.createLinearGradient(0,0,W,0);gr.addColorStop(0,'#ff3b9d');gr.addColorStop(0.5,'#ffd23f');gr.addColorStop(1,'#00c2ff');x.fillStyle=gr;x.fillRect(0,0,W,H);}),roughness:0.4}));b.scale.set(1,0.25,1.8);b.position.y=0.06;g.add(b);}
 else if(type==='horse'){V.horse=makeHorse();g.add(V.horse.g);}
 else if(type==='glider'){const rack=new THREE.Mesh(new THREE.BoxGeometry(1.8,1.2,0.6),pbr('wood',1));rack.position.y=0.6;g.add(rack);const w=gliderWing();w.scale.setScalar(0.25);w.position.y=1.6;g.add(w);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);V.y=getSurfaceHeight(x,z);VEH.push(V);syncV(V);return V;}
function stripeTex(cols){return canvasTex(256,32,(x,W,H)=>{const n=cols.length*2;for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.fillRect(i*W/n,0,W/n+1,H);}});}
function suspLines(lp){const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));return new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:0xffffff}));}
// 패러글라이더 캐노피: 머리 바로 위에 좌우(X)로 펼쳐진 수평 아치, 진행 방향(+Z)으로 코드(앞뒤 폭). 줄은 어깨/하네스 → 캐노피 앞·뒤 가장자리 실제 정점
function gliderWing(){const g=new THREE.Group();const R=5.6,CH=1.25,A0=0.62,TOP=6.6,CY=TOP-R,half=1.2;
 const arc=(a,z)=>[R*Math.sin(a),CY+R*Math.cos(a),z];
 const w=new THREE.Mesh(new THREE.CylinderGeometry(R,R,CH*2,36,1,true,-half,half*2).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:stripeTex(['#ff3b5c','#ffd23f','#00c2ff','#7dff8a']),side:THREE.DoubleSide,roughness:0.6}));
 w.position.y=CY;g.add(w);
 // 셀(공기 주입 단면) 느낌을 위한 아랫면
 const lo=new THREE.Mesh(new THREE.CylinderGeometry(R-0.28,R-0.28,CH*2,36,1,true,-half,half*2).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0xf4f4f4,side:THREE.DoubleSide,roughness:0.8}));
 lo.position.y=CY;g.add(lo);
 const H=[[-0.3,1.5,0.02],[0.3,1.5,0.02]];const lp=[];
 for(let i=-4;i<=4;i++){const a=i*0.27;const h=a<0?H[0]:H[1];for(const z of [-CH+0.08,CH-0.08]){const e=arc(a,z);lp.push(h[0],h[1],h[2],e[0],e[1],e[2]);}}
 for(const h of H){const e=arc(h===H[0]?-0.55:0.55,0);lp.push(h[0],h[1],h[2],e[0],e[1]-0.28,e[2]);} // 중앙 라이저 보조줄 → 아랫면
 lp.push(H[0][0],H[0][1],H[0][2],H[1][0],H[1][1],H[1][2]); // 하네스 연결
 g.add(suspLines(lp));g.userData.arcInfo={R,CY,CH,TOP};
 const wrap=new THREE.Group();wrap.add(g);return wrap;}
// 낙하산: 머리 위 돔. 줄은 어깨/하네스 → 돔 하단 테두리 실제 정점
function parachuteMesh(){const g=new THREE.Group();const RR=3.4,SY=0.7,PY=5.2,PH=Math.PI*0.42;
 const d=new THREE.Mesh(new THREE.SphereGeometry(RR,24,12,0,TAU,0,PH),new THREE.MeshStandardMaterial({map:stripeTex(['#e01030','#ffffff','#1d5eff','#ffd23f']),side:THREE.DoubleSide,roughness:0.6}));d.scale.y=SY;d.position.y=PY;g.add(d);
 const rimR=RR*Math.sin(PH),rimY=PY+RR*Math.cos(PH)*SY;const lp=[];
 for(let i=0;i<12;i++){const a=i/12*TAU;const hx=Math.cos(a)<0?-0.28:0.28;lp.push(hx,A0H(),0.02,Math.cos(a)*rimR,rimY,Math.sin(a)*rimR);}
 lp.push(-0.28,A0H(),0.02,0.28,A0H(),0.02);
 g.add(suspLines(lp));g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return g;}
function A0H(){return 1.5;}
function syncV(V){V.g.position.set(V.x,V.y,V.z);V.g.rotation.set(0,0,0);V.g.rotation.order='YXZ';V.g.rotation.y=V.h;V.g.rotation.x=V.pitch;V.g.rotation.z=V.roll;}
const _gd={x:0,z:0};
// 방어: 어떤 이유로든 수치가 NaN/Infinity 가 되면 카메라·렌더러가 먹통이 되므로 즉시 출발 지점으로 복구
function resetVeh(V){V.x=V.home.x;V.z=V.home.z;V.h=V.home.h||0;V.spd=0;V.vy=0;V.pitch=0;V.roll=0;V.air=0;V.y=getSurfaceHeight(V.x,V.z);if(V.driver==='player'&&typeof player!=='undefined'){player.pos.set(V.x,V.y,V.z);}}
// 임시 탈것(경찰 순찰차 등)을 씬/GPU 에서 완전히 제거 (geometry·material·canvas texture dispose)
const WRECK_M=new THREE.MeshStandardMaterial({color:0x1a1a1a,roughness:1});
const SHARED_MATS=new Set([steelM,glassM,tireM,rimM,WRECK_M]);
function removeVehicle(V){if(V.removed)return;V.removed=true;if(typeof player!=='undefined'&&player.veh===V)exitVehicle(true);scene.remove(V.g);
 const dm=m=>{if(!m||SHARED_MATS.has(m))return;if(m.map&&m.map.isCanvasTexture)m.map.dispose();m.dispose();};
 V.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(dm);else dm(o.material);}if(o.userData&&o.userData.om)dm(o.userData.om);});
 let i=VEH.indexOf(V);if(i>=0)VEH.splice(i,1);if(typeof CRUISERS!=='undefined'){i=CRUISERS.indexOf(V);if(i>=0)CRUISERS.splice(i,1);}
 if(V.aiPerson&&typeof removePerson==='function'){removePerson(V.aiPerson);V.aiPerson=null;}}
function groundVehicle(V,dt,I){const S=V.S;let max=S.max,acc=S.acc||12;const empty=(S.ft==='ev'||S.ft==='gas')&&V.fuel<=0;if(empty)max=5;
 if(I.boost&&!empty&&S.cls!=='ski'){if(G.nitroT>0){max*=1.6;acc*=2;}else if(S.ft==='ev'){max*=1.25;acc*=1.5;}else if(S.ft==='stamina'&&V.fuel>0){max=24;acc=14;V.fuel-=dt*12;}}
 if(S.ft==='stamina'&&!I.boost)V.fuel=Math.min(100,V.fuel+dt*8);
 if(S.cls==='ski'){const sh=Math.sin(V.h),chh=Math.cos(V.h);const h0=terrain(V.x,V.z),h1=terrain(V.x+sh,V.z+chh);const slope=(h1-h0);const onSnow=Math.hypot(V.x-MT.x,V.z-MT.z)<MT.R;
  if(V.air<=0){V.spd+=(-slope*16 - (onSnow?0.02:0.6)*V.spd - 0.0035*V.spd*Math.abs(V.spd))*dt;V.spd+=I.f>0&&V.spd<6?4*dt:0;if(I.f<0)V.spd-=V.spd*1.5*dt;V.spd-=Math.abs(I.s)*V.spd*0.12*dt;}V.spd=clamp(V.spd,-3,S.max);}
 else{if(I.f)V.spd+=I.f*acc*dt*(Math.sign(I.f)!==Math.sign(V.spd)&&Math.abs(V.spd)>1?1.8:1);else V.spd-=V.spd*Math.min(1,0.9*dt);if(I.brake)V.spd-=V.spd*Math.min(1,3*dt);V.spd=clamp(V.spd,-max*0.35,max);if(Math.abs(V.spd)>max)V.spd=lerp(V.spd,Math.sign(V.spd)*max,dt*2);}
 const turn=(S.cls==='ski'?1.8:S.cls==='horse'?2.4:V.type==='bike'?2.6:2.0)*clamp(Math.abs(V.spd)/6,0,1)*(V.air>0?0.3:1);V.h-=I.s*turn*dt*Math.sign(V.spd||1);
 V.x+=Math.sin(V.h)*V.spd*dt;V.z+=Math.cos(V.h)*V.spd*dt;V.hitWall=false;collide(V,S.r,V.y);if(V.hitWall){if(Math.abs(V.spd)>18&&V.driver==='player'){damagePlayer((Math.abs(V.spd)-18)*1.5,true);addShake(0.4);}V.spd*=0.5;}
 if(S.ft==='ev'||S.ft==='gas'){V.fuel=Math.max(0,V.fuel-Math.abs(V.spd)*dt*(I.boost?0.09:0.03));}
 const gnd=getSurfaceHeight(V.x,V.z,V.y+0.5);
 if(V.air>0||V.y>gnd+Math.max(0.35,Math.abs(V.spd)*dt*1.2)){V.vy-=26*dt;V.y+=V.vy*dt;V.air+=dt;if(I.jumpHeld&&S.cls==='ski')V.spin=(V.spin||0)+dt*6;if(V.y<=gnd){V.y=gnd;onLand(V);V.air=0;}}
 else{const nv=(gnd-V.y)/Math.max(dt,0.001);V.vy=clamp(nv,-30,30);V.y=gnd;if(I.jump&&(S.cls==='ski'||S.cls==='horse'||V.type==='bike')){V.vy=S.cls==='horse'?8:7.5;V.y+=0.05;V.air=0.01;SFX.jump();if(S.cls==='horse')SFX.neigh();}}
 const ahead=getSurfaceHeight(V.x+Math.sin(V.h)*1.5,V.z+Math.cos(V.h)*1.5,V.y+0.5);V.pitch=V.air>0?lerp(V.pitch,-V.vy*0.02,dt*3):lerp(V.pitch,-Math.atan2(ahead-V.y,1.5),dt*10);
 const lean=(V.type==='moto'||V.type==='bike'||S.cls==='ski')?-I.s*clamp(Math.abs(V.spd)/14,0,1)*0.55:0;V.roll=lerp(V.roll,lean,dt*6);V.lean=V.roll;
 if(V.wheels)for(const w of V.wheels)w.rotation.x+=V.spd*dt/0.4;if(V.horse){poseHorse(V.horse,dt,Math.abs(V.spd));if(Math.abs(V.spd)>3&&V.driver==='player'&&V.air<=0){const k=Math.floor(V.horse.ph/Math.PI);if(k!==V.hk){V.hk=k;SFX.hoof();}}}
 if(S.cls==='ski'&&V.poles){for(const p of V.poles)p.rotation.x=I.f>0?Math.sin(G.now*8)*0.5:0.3;}}
function onLand(V){const t=V.air;if(V.driver==='player'&&t>1.1){const bonus=Math.round(t*12)*2500;addCash(bonus,(V.S.cls==='ski'?'⛷️ 에어 트릭!':'🏁 스턴트 점프!'),V.g.position);toast('🏁 스턴트 점프! '+t.toFixed(1)+'초 체공',1.8);addShake(0.25);}V.vy=0;V.spin=0;}
function flyVehicle(V,dt,I){const S=V.S;const gnd=getSurfaceHeight(V.x,V.z,V.y+1);
 if(S.cls==='heli'){const on=V.driver?1:0;V.ph=lerp(V.ph,on&&V.fuel>0?1:0,dt*0.6);V.rotor.rotation.y+=V.ph*dt*28;V.trotor.rotation.x+=V.ph*dt*40;
  if(!V.driver){if(V.y>gnd+0.1){V.vy-=9*dt;V.y=Math.max(gnd,V.y+V.vy*dt);if(V.y<=gnd)V.vy=0;}V.spd*=0.98;V.pitch=lerp(V.pitch,0,dt*2);V.roll=lerp(V.roll,0,dt*2);V.x+=Math.sin(V.h)*V.spd*dt;V.z+=Math.cos(V.h)*V.spd*dt;return;}
  const lift=V.ph>0.8&&V.fuel>0;let tv=(I.up?14:0)-(I.down?12:0);if(!lift)tv=-6;V.vy=lerp(V.vy,tv,dt*1.5);V.y+=V.vy*dt;if(V.y>900)V.y=900;
  const air=V.y>gnd+0.6;if(air){V.spd=lerp(V.spd,I.f*S.max,dt*0.8);V.h-=I.s*1.4*dt;V.fuel=Math.max(0,V.fuel-dt*0.35);}else{V.spd*=0.9;if(I.s)V.h-=I.s*0.6*dt;}
  if(V.y<gnd){V.y=gnd;V.vy=Math.max(0,V.vy);}V.x+=Math.sin(V.h)*V.spd*dt;V.z+=Math.cos(V.h)*V.spd*dt;V.hitWall=false;collide(V,S.r,V.y);if(V.hitWall)V.spd*=0.3;
  V.pitch=lerp(V.pitch,air?V.spd/S.max*0.3:0,dt*3);V.roll=lerp(V.roll,air?I.s*0.35:0,dt*3);}
 else if(S.cls==='sleigh'){const air=V.y>gnd+0.5;if(V.driver){V.spd=lerp(V.spd,I.f>0?(I.boost?60:S.max):I.f<0?0:V.spd*0.99,dt*0.7);V.h-=I.s*1.3*dt;let tv=(I.up?12:0)-(I.down?14:0)+(V.spd>10&&!air&&I.up?4:0);V.vy=lerp(V.vy,tv,dt*2);}else{V.spd*=0.97;V.vy=air?V.vy-9*dt:0;}
  V.y+=V.vy*dt;if(V.y<gnd){V.y=gnd;V.vy=0;}if(V.y>1200)V.y=1200;V.x+=Math.sin(V.h)*V.spd*dt;V.z+=Math.cos(V.h)*V.spd*dt;V.hitWall=false;collide(V,S.r,V.y);if(V.hitWall)V.spd*=0.4;
  V.pitch=lerp(V.pitch,-V.vy*0.03,dt*3);V.roll=lerp(V.roll,V.driver?I.s*0.4*clamp(V.spd/20,0,1):0,dt*3);for(const d of V.deer)poseHorse(d,dt,V.spd*0.6);
  if(V.spd>5&&Math.random()<0.6)spawnFx('spark',_fxP.set(V.g.position.x+rand(-0.6,0.6),V.g.position.y+rand(0.5,1.2),V.g.position.z),_fxV.set(rand(-1,1),rand(-0.5,0.5),rand(-1,1)),0.8);}
 else if(S.cls==='rocket'){if(V.rstate==='count'){V.rt-=dt;V.flame.visible=Math.random()<0.5;V.flame.scale.setScalar(0.3);if(Math.random()<0.4)spawnFx('smoke',_fxP.set(V.x+rand(-6,6),V.y+1,V.z+rand(-6,6)),_fxV.set(rand(-4,4),rand(0,2),rand(-4,4)),4);if(V.rt<=0){V.rstate='fly';V.vy=2;toast('🚀 발사! (R: 탈출 → 스카이다이빙)',2.5);addShake(1);SFX.boom(true);}}
  else if(V.rstate==='fly'||V.rstate==='gone'){V.flame.visible=true;V.flame.scale.set(1,rand(0.9,1.3),1);V.vy=Math.min(170,V.vy+28*dt);V.y+=V.vy*dt;if(V.driver){V.roll=lerp(V.roll,-I.s*0.25,dt*2);V.pitch=lerp(V.pitch,I.f*0.25,dt*2);}
   V.x+=Math.sin(V.roll)*-V.vy*dt*0.3;V.z+=Math.sin(V.pitch)*V.vy*dt*0.3;if(V.y<300)addShake(dt*2);if(Math.random()<0.8)spawnFx('smoke',_fxP.set(V.x+rand(-1,1),V.y-4,V.z+rand(-1,1)),_fxV.set(rand(-3,3),-10,rand(-3,3)),5);
   if(V.driver==='player'&&V.y>1500){toast('🚀 최고 고도! R로 탈출하시옵소서',1);}if(V.y>1700){V.y=1700;V.vy=0;}if(V.rstate==='gone'){V.rt-=dt;if(V.rt<=0){V.rstate='pad';V.flame.visible=false;V.x=V.home.x;V.z=V.home.z;V.y=1.2;V.vy=0;V.roll=V.pitch=0;}}}
  else{V.flame.visible=false;V.y=1.2;}}}
function updateVehicles(dt){for(const V of VEH){if(V.type==='glider'){continue;}const ctrl=V.driver==='player'?pIn:V.ai?V.aiIn:{f:0,s:0};
 if(V.S.cls==='ground'||V.S.cls==='ski'||V.S.cls==='horse'){if(!V.driver&&V.S.cls!=='ground'){V.spd*=0.9;if(V.horse)poseHorse(V.horse,dt,Math.abs(V.spd));}else if(V.driver||Math.abs(V.spd)>0.05||V.y>getSurfaceHeight(V.x,V.z,V.y+0.5)+0.05)groundVehicle(V,dt,ctrl);}
 else flyVehicle(V,dt,ctrl);if(V.lights){const on=V.ai&&V.ai.chase||V.driver==='player';const f=Math.floor(G.now*6)%2;V.lights[0].visible=!on||f===0;V.lights[1].visible=!on||f===1;}
 if(!isFinite(V.x+V.y+V.z+V.h+V.spd+V.vy+V.pitch+V.roll)){resetVeh(V);}syncV(V);}}
