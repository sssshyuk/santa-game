// ---------- 3D characters v4: Blender(bpy)-sculpted skinned GLB humanoids ----------
// Models: models/*.glb (built by /workspace/santa_game/remaster/blender/build_chars.py). Joint names match P.* rig used by poseHuman.
const CHARDEF={'전하':{tpl:'전하',scale:1.1},'혜빈':{tpl:'혜빈',scale:0.95},'세자':{tpl:'세자',scale:1.05},'편집장':{tpl:'편집장',scale:1.05},'테랩핑':{tpl:'테랩핑',scale:1.0},
 '테프롬프':{tpl:'테프롬프',scale:1.03},'테아키':{tpl:'테아키',scale:1.02},'큐레이터':{tpl:'큐레이터',scale:1.0},'교관':{tpl:'교관',scale:1.05},'감찰관':{tpl:'감찰관',scale:1.03},'테빌더':{tpl:'테빌더',scale:1.04}};
const GLB_FILES={'전하':'jeonha','혜빈':'hyebin','세자':'seja','편집장':'pyeonjipjang','테랩핑':'terapping','테프롬프':'teprompt','테아키':'teaki','큐레이터':'curator','교관':'gyogwan','감찰관':'gamchalgwan','테빌더':'tebuilder',cit_m:'citizen_m',cit_f:'citizen_f',police:'police'};
const CHAR_TPL={};const RECOLOR_CACHE={};// 시민 재색상 material 공유(드로우 상태 전환·메모리 절감)
function prepCharTpl(g){g.scene.updateMatrixWorld(true);const J={},meshes=[];
 g.scene.traverse(o=>{if(o.isBone)J[o.name]=o.getWorldPosition(new THREE.Vector3());if(o.isSkinnedMesh)meshes.push(o);});
 return {J,meshes:meshes.map(m=>{const geo=m.geometry.clone();geo.applyMatrix4(m.matrixWorld);geo.computeBoundingSphere();const mt=m.material;
  mt.envMapIntensity=mt.metalness>0.5?0.9:0.45;mt.userData.envFixed=true;for(const k of['map','normalMap','roughnessMap','metalnessMap'])if(mt[k])mt[k].anisotropy=Math.min(4,typeof MAXANI!=='undefined'?MAXANI:4);
  if(mt.name==='lens'){mt.envMapIntensity=0.5;mt.side=THREE.DoubleSide;}
  return {geo,mat:mt,names:m.skeleton.bones.map(b=>b.name)};})};}
// 로딩이 절대 멈추지 않게: 카운트 우선·처리 실패 격리·모델별 타임아웃·전역 와치독·건너뛰기
const CHAR_READY=new Promise((res,rej)=>{const L=new TX.GLTFLoader();const ks=Object.keys(GLB_FILES);let n=0;let done=false;const settled=new Set();const fail=[];
 window.__charN=0;window.__charT=ks.length;window.__charFail=fail;
 const frac={};const prog=()=>{window.__charN=n;window.__charT=ks.length;let fs=0;for(const k of ks)fs+=settled.has(k)?1:(frac[k]||0);window.__charFrac=fs/ks.length;if(window.__charProg)window.__charProg(n,ks.length);};
 const finish=()=>{if(done)return;done=true;res();};
 const settle=(k,ok)=>{if(settled.has(k))return;settled.add(k);if(!ok)fail.push(k);n++;prog();if(n===ks.length)finish();};
 ks.forEach(k=>{const to=setTimeout(()=>settle(k,false),20000);
  L.load('models/'+GLB_FILES[k]+'.glb',g=>{clearTimeout(to);let ok=true;try{CHAR_TPL[k]=prepCharTpl(g);}catch(err){ok=false;console.warn('캐릭터 처리 실패',k,err);}settle(k,ok);},ev=>{if(ev&&ev.lengthComputable&&ev.total>0){frac[k]=Math.min(0.99,ev.loaded/ev.total);prog();}},e=>{clearTimeout(to);console.warn('캐릭터 로드 실패',k,e);settle(k,false);});});
 // 전역 와치독: 25초 지나면 남은 모델은 기본 모델로 대체하고 시작
 setTimeout(()=>{ks.forEach(k=>settle(k,false));finish();},25000);
 // 사용자가 직접 건너뛰기 (시작화면 "로딩 건너뛰고 시작" 버튼용)
 window.__charSkip=()=>{ks.forEach(k=>settle(k,false));finish();};
});
const _V0=new THREE.Vector3();const _cyl=(rt,rb,h,s)=>new THREE.CylinderGeometry(rt,rb,h,s||14);
function makeHuman(o){o=o||{};const T=CHAR_TPL[o.tpl||'cit_m']||CHAR_TPL['cit_m']||CHAR_TPL[Object.keys(CHAR_TPL)[0]];const P={g:new THREE.Group(),o,ph:Math.random()*10,anim:'idle',meshes:[],ownMats:[]};const root=new THREE.Group();root.scale.setScalar(o.scale||1);P.g.add(root);P.root=root;if(!T)return P;
 const J=T.J,BN={};const bone=(n,par)=>{const b=new THREE.Bone();b.name=n;b.position.copy(J[n]).sub(par?J[par.name]:_V0);(par||root).add(b);BN[n]=b;return b;};
 const hips=bone('hips',null),torso=bone('torso',hips),neck=bone('neck',torso);P.hips=hips;P.torso=torso;P.neck=neck;P.head=neck;
 P.arms=[];P.legs=[];for(const s of['R','L']){const sh=bone('sh_'+s,torso),el=bone('el_'+s,sh);const grip=new THREE.Object3D();grip.position.set(0,-0.42,0.01);el.add(grip);P.arms.push({sh,el,grip});
  const hp=bone('hp_'+s,hips),kn=bone('kn_'+s,hp);P.legs.push({hp,kn});}
 P.g.updateMatrixWorld(true);let skel=null;
 for(const m of T.meshes){let mt=m.mat;if(o.recolor&&o.recolor[mt.name]!==undefined){const ck=mt.uuid+'_'+o.recolor[mt.name];mt=RECOLOR_CACHE[ck]||(RECOLOR_CACHE[ck]=(()=>{const c=mt.clone();c.color.setHex(o.recolor[mt.name]).convertSRGBToLinear();return c;})());}
  const sm=new THREE.SkinnedMesh(m.geo,mt);sm.castShadow=true;sm.receiveShadow=false;sm.frustumCulled=false;root.add(sm);P.meshes.push(sm);
  if(!skel)skel=new THREE.Skeleton(m.names.map(n=>BN[n]));sm.bind(skel);}P.skel=skel;
 P.g.traverse(x=>{if(x.isMesh)x.castShadow=true;});return P;}
// 제거된 인물의 GPU 자원 해제 (geometry·원본 material 은 템플릿 공유이므로 dispose 금지)
function disposeHuman(P){if(P.skel){P.skel.dispose();P.skel=null;}for(const m of P.ownMats)m.dispose();P.ownMats.length=0;}
function makeChar(name,extra){const d=Object.assign({},CHARDEF[name]||{tpl:'cit_m'},extra||{});return makeHuman(d);}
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
function makeCitizen(){const f=Math.random()<0.5;return makeHuman({tpl:f?'cit_f':'cit_m',scale:rand(0.94,1.04),recolor:{coat:pick(CIT_COATS),hat:pick(CIT_COATS),scarf:pick(CIT_COATS),pants:pick([0x222222,0x334455,0x553322,0x2a3550])}});}
function makeCop(){return makeHuman({tpl:'police',scale:1.02});}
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
