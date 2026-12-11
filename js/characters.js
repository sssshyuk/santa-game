// ---------- 3D articulated characters ----------
const SKIN={'전하':0xd9a287,'혜빈':0xf0c6b0,def:0xd6a083};
const CHARDEF={
 '전하':{coat:0x9e0b16,trim:0xffffff,pants:0x9e0b16,velvet:true,glove:0x111111,hat:'santa',hair:'long',beard:true,belt:true,sack:true,scale:1.12,belly:1.25},
 '혜빈':{velvet:true,coat:0xa80d1a,trim:0xffffff,pants:0xffffff,hat:'santa',hair:'braid',skirt:true,scale:0.95,belly:0.9},
 '세자':{coat:0x1f4fbf,trim:0xffd23f,pants:0x1b2a55,hat:'ikseon',hair:'long',scale:1.05,belly:1.15,scarf:0xf2b51e},
 '편집장':{coat:0x34363d,trim:0x222222,pants:0x222428,hat:'stripe',hair:'long',scale:1.05,belly:1.15,scarf:0x8a1d2a},
 '테랩핑':{coat:0x13a05a,trim:0xffffff,pants:0x222831,hat:'none',hair:'short',scale:1.08,belly:0.85,scarf:0xffffff},
 '테프롬프':{coat:0xff7a1a,trim:0x1f5fd0,pants:0x2b2b3b,hat:'none',hair:'long',scale:1.02,belly:1.2,scarf:0x1f5fd0,phones:true},
 '테아키':{coat:0x5b3a9c,trim:0x5b3a9c,pants:0x2b2b3b,hat:'beanie',hatCol:0x4a2d8a,hair:'long',scale:1.02,belly:1.15,scarf:0xe0a422},
 '큐레이터':{coat:0xb58552,trim:0xe8dcc0,pants:0x3a3028,hat:'bucket',hatCol:0xefe6cf,hair:'long',scale:1.0,belly:1.15,scarf:0x7a1e2a},
 '교관':{coat:0x4d5a2e,trim:0x6b5a3a,pants:0x3a4024,hat:'cap',hatCol:0xc8102e,hair:'long',scale:1.05,belly:1.15},
 '감찰관':{coat:0x1d2a4d,trim:0x1d2a4d,pants:0x1a1f2e,hat:'police',hair:'long',scale:1.03,belly:1.15,scarf:0x9a9a9a},
 '테빌더':{coat:0xe0a422,trim:0xe0a422,pants:0x2b2b3b,hat:'beanie',hatCol:0xc8102e,pom:true,hair:'long',scale:1.04,belly:1.2,scarf:0xc8102e},
};
const _cyl=(rt,rb,h,s)=>new THREE.CylinderGeometry(rt,rb,h,s||14);
function limb(len,r,m){const g=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,6,12),m);g.position.y=-len/2;g.castShadow=true;return g;}
function makeHuman(o){o=o||{};const P={g:new THREE.Group(),o,ph:Math.random()*10,anim:'idle'};const S=o.scale||1;const root=new THREE.Group();root.scale.setScalar(S);P.g.add(root);P.root=root;
 const coatM=o.velvet?new THREE.MeshPhysicalMaterial({color:o.coat,map:VELVET,roughness:0.78,sheen:1,sheenRoughness:0.45,sheenColor:new THREE.Color(0xff5a5a)}):new THREE.MeshStandardMaterial({color:o.coat||0x445566,map:CLOTH,roughness:0.88}),trimM=new THREE.MeshStandardMaterial({color:o.trim||0xffffff,map:(o.trim===0xffffff||o.trim===0xe8dcc0)?FUR:CLOTH,roughness:1}),pantsM=o.velvet?coatM:new THREE.MeshStandardMaterial({color:o.pants||0x333344,map:CLOTH,roughness:0.9}),skinM=mat(o.skin||SKIN.def,{roughness:0.6}),bootM=mat(0x111111,{roughness:0.4}),hairM=mat(0x16110e,{roughness:0.7});
 P.coatM=coatM;const B=o.belly||1;
 const hips=new THREE.Group();hips.position.y=0.95;root.add(hips);P.hips=hips;
 const torso=new THREE.Group();hips.add(torso);P.torso=torso;
 const body=new THREE.Mesh(_cyl(0.3,0.36*B,0.75,18),coatM);body.position.y=0.38;body.castShadow=true;torso.add(body);
 const belly=new THREE.Mesh(new THREE.SphereGeometry(0.37*B,18,14),coatM);belly.scale.set(1,0.9,0.95);belly.position.set(0,0.22,0.03);belly.castShadow=true;torso.add(belly);
 const sh=new THREE.Mesh(new THREE.SphereGeometry(0.32,16,10),coatM);sh.scale.set(1.2,0.6,0.85);sh.position.y=0.74;torso.add(sh);
 const hem=new THREE.Mesh(new THREE.TorusGeometry(0.37*B,0.07,8,24).rotateX(Math.PI/2),trimM);hem.position.y=0.02;torso.add(hem);
 const front=new THREE.Mesh(new THREE.SphereGeometry(0.375*B+0.012,10,14,Math.PI/2-0.2,0.4,0.15,2.6),trimM);front.scale.set(1,0.9,0.95);front.position.set(0,0.22,0.03);torso.add(front);const fr2=new THREE.Mesh(new THREE.CylinderGeometry(0.315,0.345,0.5,10,1,true,-0.2,0.4),trimM);fr2.position.y=0.55;torso.add(fr2);
 if(o.belt){const bt=new THREE.Mesh(new THREE.TorusGeometry(0.375*B,0.055,8,32).rotateX(Math.PI/2),new THREE.MeshPhysicalMaterial({color:0x120c0a,roughness:0.25,clearcoat:0.8}));bt.position.y=0.2;bt.scale.z=0.97;torso.add(bt);const bk=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.13,0.04),new THREE.MeshStandardMaterial({color:0xffcc33,metalness:1,roughness:0.25}));bk.position.set(0,0.2,0.37*B+0.03);torso.add(bk);}
 if(o.skirt){const sk=new THREE.Mesh(_cyl(0.36,0.52,0.42,20),coatM);sk.position.y=-0.15;torso.add(sk);const sh2=new THREE.Mesh(new THREE.TorusGeometry(0.52,0.06,6,24).rotateX(Math.PI/2),trimM);sh2.position.y=-0.36;torso.add(sh2);}
 const collar=new THREE.Mesh(new THREE.TorusGeometry(0.2,0.08,8,20).rotateX(Math.PI/2),o.scarf?mat(o.scarf,{roughness:1}):trimM);collar.position.y=0.82;torso.add(collar);
 if(o.scarf){const tail=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.35,0.05),mat(o.scarf,{roughness:1}));tail.position.set(0.1,0.62,0.27);tail.rotation.z=0.15;torso.add(tail);}
 // head
 const neck=new THREE.Group();neck.position.y=0.86;torso.add(neck);P.neck=neck;const hr=0.25;
 const head=new THREE.Mesh(new THREE.SphereGeometry(hr,24,18),skinM);head.position.y=0.26;head.scale.set(1,1.06,1);head.castShadow=true;neck.add(head);P.head=head;
 if(o.face){const fm=new THREE.MeshStandardMaterial({map:faceTex(o.face),transparent:true,roughness:0.6,alphaTest:0.04});const L=1.85;const f=new THREE.Mesh(new THREE.SphereGeometry(hr*1.012,24,18,Math.PI/2-L/2,L,0.42,1.95),fm);head.add(f);}
 for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,6),skinM);e.position.set(s*hr*0.98,0,0);head.add(e);}
 if(o.hair==='long'||o.hair==='braid'){const hb=new THREE.Mesh(new THREE.SphereGeometry(hr*1.08,20,14,Math.PI*0.95,Math.PI*1.1,0,Math.PI*0.62),hairM);head.add(hb);
  const back=new THREE.Mesh(new THREE.CapsuleGeometry(0.2,o.hair==='braid'?0.2:0.42,6,12),hairM);back.scale.set(1.2,1,0.45);back.position.set(0,o.hair==='braid'?-0.2:-0.32,-0.17);head.add(back);
  if(o.hair==='braid')for(const s of[-1,1]){const br=new THREE.Mesh(new THREE.CapsuleGeometry(0.05,0.5,4,8),hairM);br.position.set(s*0.2,-0.42,0.02);head.add(br);const rb=new THREE.Mesh(new THREE.SphereGeometry(0.05,8,6),mat(0xe0102e));rb.position.set(s*0.2,-0.72,0.02);head.add(rb);}
  else for(const s of[-1,1]){const sd=new THREE.Mesh(new THREE.CapsuleGeometry(0.07,0.42,4,8),hairM);sd.position.set(s*0.235,-0.22,-0.02);head.add(sd);}}
 else if(o.hair==='short'){const hb=new THREE.Mesh(new THREE.SphereGeometry(hr*1.07,20,14,0,TAU,0,Math.PI*0.42),hairM);hb.rotation.x=-0.25;head.add(hb);}
 if(o.beard){const bm=new THREE.MeshStandardMaterial({color:0xf4f4f4,map:FUR,roughness:1});const bd=new THREE.Mesh(new THREE.SphereGeometry(0.15,18,14),bm);bd.scale.set(1.2,1.15,0.6);bd.position.set(0,-0.2,0.15);head.add(bd);}
 const H=o.hat;if(H==='santa'){const hm=new THREE.MeshPhysicalMaterial({color:0x9e0b16,map:VELVET,roughness:0.78,sheen:1,sheenRoughness:0.45,sheenColor:new THREE.Color(0xff5a5a)});const c=new THREE.Mesh(new THREE.ConeGeometry(hr*1.02,0.48,18),hm);c.position.set(0,0.3,-0.03);c.rotation.x=-0.35;head.add(c);const f=new THREE.Mesh(new THREE.TorusGeometry(hr*0.98,0.07,8,24).rotateX(Math.PI/2),trimM);f.position.y=0.13;f.rotation.x=-0.12;head.add(f);
  const b=new THREE.Mesh(new THREE.SphereGeometry(0.08,10,8),trimM);b.position.set(0,0.48,-0.2);head.add(b);}
 else if(H==='beanie'||H==='stripe'){const hm=H==='stripe'?new THREE.MeshStandardMaterial({map:canvasTex(16,64,(x,W,Hh)=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#eeeeee':'#1a1a1a';x.fillRect(0,i*8,W,8);}}),roughness:0.95}):mat(o.hatCol,{roughness:0.95});
  const c=new THREE.Mesh(new THREE.SphereGeometry(hr*1.1,18,12,0,TAU,0,Math.PI*0.55),hm);c.position.y=0.03;head.add(c);const cu=new THREE.Mesh(new THREE.TorusGeometry(hr*1.05,0.055,8,24).rotateX(Math.PI/2),hm);cu.position.y=0.06;head.add(cu);
  if(o.pom){const p=new THREE.Mesh(new THREE.SphereGeometry(0.09,10,8),hm);p.position.y=0.31;head.add(p);}}
 else if(H==='ikseon'){const hm=mat(0x111111,{roughness:0.5});const c=new THREE.Mesh(_cyl(0.24,0.27,0.24,18),hm);c.position.y=0.2;head.add(c);const t=new THREE.Mesh(new THREE.SphereGeometry(0.15,12,8,0,TAU,0,Math.PI/2),hm);t.position.set(0,0.3,-0.06);head.add(t);for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.14,0.02),hm);w.position.set(s*0.2,0.38,-0.12);w.rotation.z=s*0.2;head.add(w);}}
 else if(H==='bucket'){const hm=mat(o.hatCol,{roughness:1});const c=new THREE.Mesh(_cyl(0.22,0.27,0.2,18),hm);c.position.y=0.2;head.add(c);const b=new THREE.Mesh(_cyl(0.36,0.4,0.03,20),hm);b.position.y=0.11;head.add(b);}
 else if(H==='cap'||H==='police'){const hm=mat(H==='police'?0x15203d:o.hatCol,{roughness:0.7});const c=new THREE.Mesh(H==='police'?_cyl(0.3,0.26,0.16,18):new THREE.SphereGeometry(hr*1.06,18,10,0,TAU,0,Math.PI/2),hm);c.position.y=H==='police'?0.22:0.06;head.add(c);
  const v=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.03,0.18),mat(0x111111));v.position.set(0,0.12,0.27);v.rotation.x=0.2;head.add(v);if(H==='police'){const bd=new THREE.Mesh(new THREE.CircleGeometry(0.05,10),new THREE.MeshStandardMaterial({color:0xffd23f,metalness:1,roughness:0.2}));bd.position.set(0,0.23,0.29);head.add(bd);}}
 if(o.phones){const pm=mat(0x222222);const band=new THREE.Mesh(new THREE.TorusGeometry(0.27,0.025,6,20,Math.PI),pm);band.position.y=0.04;head.add(band);for(const s of[-1,1]){const cup=new THREE.Mesh(_cyl(0.08,0.08,0.07,12).rotateZ(Math.PI/2),pm);cup.position.set(s*0.27,0.02,0);head.add(cup);}}
 // arms
 P.arms=[];for(const s of[-1,1]){const sh_=new THREE.Group();sh_.position.set(s*0.4,0.72,0);torso.add(sh_);const ua=limb(0.3,0.1,coatM);sh_.add(ua);const el=new THREE.Group();el.position.y=-0.36;sh_.add(el);const fa=limb(0.26,0.09,coatM);el.add(fa);
  const cuff=new THREE.Mesh(new THREE.TorusGeometry(0.1,0.04,6,14).rotateX(Math.PI/2),trimM);cuff.position.y=-0.38;el.add(cuff);const hand=new THREE.Mesh(new THREE.SphereGeometry(0.085,10,8),o.glove?mat(o.glove):skinM);hand.position.y=-0.45;hand.scale.set(1,1.15,0.8);el.add(hand);
  const grip=new THREE.Group();grip.position.y=-0.47;el.add(grip);sh_.rotation.z=s*0.12;P.arms.push({sh:sh_,el,grip});}
 // legs
 P.legs=[];for(const s of[-1,1]){const hp=new THREE.Group();hp.position.set(s*0.16,0,0);hips.add(hp);const th=limb(0.3,0.13,pantsM);hp.add(th);const kn=new THREE.Group();kn.position.y=-0.42;hp.add(kn);const sn=limb(0.24,0.11,pantsM);kn.add(sn);
  const boot=new THREE.Mesh(new THREE.CapsuleGeometry(0.11,0.14,4,10).rotateX(Math.PI/2),bootM);boot.position.set(0,-0.4,0.05);boot.castShadow=true;kn.add(boot);const bc=new THREE.Mesh(new THREE.TorusGeometry(0.12,0.04,6,14).rotateX(Math.PI/2),trimM);bc.position.y=-0.26;kn.add(bc);P.legs.push({hp,kn});}
 if(o.sack){const sk=new THREE.Mesh(new THREE.SphereGeometry(0.34,14,12),mat(0x8a5a2b,{roughness:1}));sk.scale.set(1,1.2,0.8);sk.position.set(0.05,0.5,-0.45);sk.castShadow=true;torso.add(sk);const tie=new THREE.Mesh(new THREE.TorusGeometry(0.08,0.03,6,10),mat(0xffd23f));tie.position.set(0.05,0.92,-0.45);torso.add(tie);P.sack=sk;}
 P.g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return P;}
function makeChar(name,extra){const d=Object.assign({},CHARDEF[name]||{},extra||{});d.face=d.face||name;d.skin=SKIN[name]||SKIN.def;return makeHuman(d);}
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
function makeCitizen(){const f=pick(['테랩핑','혜빈','세자','편집장','테빌더','테아키','큐레이터']);return makeHuman({coat:pick(CIT_COATS),trim:0xeeeeee,pants:pick([0x222222,0x334455,0x553322]),hat:pick(['none','beanie','bucket','cap']),hatCol:pick(CIT_COATS),hair:pick(['short','long']),scale:rand(0.92,1.05),belly:rand(0.85,1.15),face:f,skin:SKIN.def,scarf:Math.random()<0.5?pick(CIT_COATS):0});}
function makeCop(){return makeHuman({coat:0x14213d,trim:0x14213d,pants:0x10192e,hat:'police',hair:'short',scale:1.02,belly:1.0,face:'감찰관',skin:SKIN.def,scarf:0x9aa0aa,glove:0x111111});}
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
