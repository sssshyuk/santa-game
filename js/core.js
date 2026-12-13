'use strict';
const $=id=>document.getElementById(id);
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rand=(a,b)=>a+Math.random()*(b-a),randi=(a,b)=>Math.floor(rand(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
function angDiff(a,b){let d=a-b;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d;}
function sstep(t){t=clamp(t,0,1);return t*t*(3-2*t);}
const IS_TOUCH=('ontouchstart' in window)||matchMedia('(pointer:coarse)').matches;
const QK='santa3d_gta_q';let HIGH=localStorage.getItem(QK)?localStorage.getItem(QK)==='high':!IS_TOUCH;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;$('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,0.1,5000);
const MAXANI=Math.min(8,renderer.capabilities.getMaxAnisotropy());
let composer=null,bloom=null;
const OutShader={uniforms:{tDiffuse:{value:null},exposure:{value:1.0},vignette:{value:0.34},grain:{value:0.045},time:{value:0}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D tDiffuse;uniform float exposure;uniform float vignette;uniform float grain;uniform float time;varying vec2 vUv;vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.,1.);}float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec4 c=texture2D(tDiffuse,vUv);vec3 m=aces(c.rgb*0.72*exposure);m=pow(m,vec3(1./2.2));float d=distance(vUv,vec2(0.5));m*=1.0-vignette*smoothstep(0.45,1.05,d);m+=(hash(vUv*vec2(1920.,1080.)+fract(time)*61.7)-0.5)*grain;gl_FragColor=vec4(m,1.);}'};
// 분위기별 블룸 강도 (world.js setAtmo에서 호출)
function setBloom(s){if(bloom)bloom.strength=s;}
function setupComposer(){const rt=new THREE.WebGLRenderTarget(innerWidth,innerHeight,{type:THREE.HalfFloatType});composer=new TX.EffectComposer(renderer,rt);composer.addPass(new TX.RenderPass(scene,camera));
 bloom=new TX.UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),0.55,0.4,0.96);composer.addPass(bloom);composer.addPass(new TX.ShaderPass(OutShader));}
// 시야 거리 제한: 저화질/모바일 132m(안개 42~120m), 고화질 190m(안개 65~175m)
function VIEWD(){return HIGH?240:175;}function FOGN(){return HIGH?95:65;}function FOGF(){return HIGH?225:165;}function NPCVD(){return HIGH?140:105;}
function applyQuality(){renderer.setPixelRatio(Math.min(devicePixelRatio,HIGH?1.5:1));if(typeof sun!=='undefined'){const ms=HIGH?2048:1024;if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}}if(typeof setAtmo==='function'&&typeof G!=='undefined'&&G.atmo!==undefined)try{setAtmo(G.atmo);}catch(e){}renderer.shadowMap.enabled=true;if(HIGH&&!composer){try{setupComposer();}catch(e){composer=null;}}
 if(composer){composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(innerWidth,innerHeight);}
 if(typeof sun!=='undefined'){sun.shadow.mapSize.set(HIGH?2048:1024,HIGH?2048:1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
 $('bQual').textContent=HIGH?'✨ 고화질':'⚡ 저화질';}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);if(composer)composer.setSize(innerWidth,innerHeight);});
// ---------- input ----------
const keys={};const touch={jx:0,jy:0,btn:{}};let mouseDown=false,locked=false;
addEventListener('keydown',e=>{if(e.repeat&&keys[e.code])return;keys[e.code]=true;if(typeof onKey==='function')onKey(e.code);if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
let camYaw=0,camPitch=0.2,camDist=7.5;
renderer.domElement.addEventListener('mousedown',e=>{if(e.button===0){mouseDown=true;if(!locked&&!IS_TOUCH&&renderer.domElement.requestPointerLock){try{renderer.domElement.requestPointerLock();}catch(_){}}}});
addEventListener('mouseup',e=>{if(e.button===0)mouseDown=false;});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;});
addEventListener('mousemove',e=>{if(locked){camYaw-=e.movementX*0.0028;camPitch=clamp(camPitch+e.movementY*0.0022,G.fpv?-1.15:-0.5,1.25);}});
addEventListener('wheel',e=>{camDist=clamp(camDist+e.deltaY*0.01,3,40);},{passive:true});
// ---------- shared state ----------
const G={lv:1,maxHp:100,cash:10000,hp:100,armor:0,wanted:0,delivered:0,started:false,fpv:false,muted:false,atmo:0,now:0};
// ---------- 레벨업 시스템 ----------
function levelUpCost(lv){return 8000+(lv-1)*4000;}
function atkMul(){return 1+((G.lv||1)-1)*0.25;}
function defPct(){return Math.min(95,((G.lv||1)-1)*8);}
function maxHpFor(lv){return 100+(lv-1)*20;}
function lvTitle(lv){return lv>=15?'👑 세계의 지배자':lv>=10?'왕국 패왕':lv>=5?'설원 사냥꾼':'산타';}
function fmt(n){return '₩'+Math.round(n).toLocaleString('ko-KR');}
let toastT=0;function toast(t,d){const el=$('toast');el.innerHTML=t;el.style.opacity=1;toastT=d||2.2;}
const _pv=new THREE.Vector3();
function popup(text,col,wpos){const el=document.createElement('div');el.className='pop';el.textContent=text;el.style.color=col||'#7dff8a';let x=innerWidth/2,y=innerHeight*0.4;
 if(wpos){_pv.copy(wpos).project(camera);if(_pv.z<1){x=(_pv.x*0.5+0.5)*innerWidth;y=(-_pv.y*0.5+0.5)*innerHeight;}}el.style.left=(x-80)+'px';el.style.top=y+'px';{const pc=$('pops');while(pc.children.length>24)pc.firstChild.remove();pc.appendChild(el);}setTimeout(()=>el.remove(),1600);}
function addCash(n,why,wpos){G.cash+=n;if(n>0){popup('+'+fmt(n)+(why?' '+why:''),'#7dff8a',wpos);SFX.cash();}}
let shake=0;function addShake(v){shake=Math.min(1.5,shake+v);}

// 카메라 절두체(컬링용): updCamera 가 매 프레임 갱신, inView(x,y,z,반경) 로 화면 안 여부 확인
const CAMFR=new THREE.Frustum(),_cfm=new THREE.Matrix4(),_cfi=new THREE.Matrix4(),_cs=new THREE.Sphere();
function updCamFrustum(){camera.updateMatrixWorld();_cfi.copy(camera.matrixWorld).invert();_cfm.multiplyMatrices(camera.projectionMatrix,_cfi);CAMFR.setFromProjectionMatrix(_cfm);}
function inView(x,y,z,r){_cs.center.set(x,y,z);_cs.radius=r;return CAMFR.intersectsSphere(_cs);}
