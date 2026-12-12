// ---------- textures ----------
const TL=new THREE.TextureLoader();const TEX={};
const _texDone=[]; // 요청된 텍스처 로딩 완료(성공·실패 모두 resolve) 추적
let _texN=0;window.__texN=0;window.__texT=0;
function _tl(url){let t;const p=new Promise(res=>{t=TL.load(url,()=>{_texN++;window.__texN=_texN;res();},undefined,()=>{_texN++;window.__texN=_texN;res();});});_texDone.push(p);window.__texT=_texDone.length;return t;}
// 게임 시작 전 프리로드 대기용: 요청된 텍스처가 모두 끝나거나 8초 타임아웃 시 resolve (절대 reject 안 함)
window.TEX_READY=function(){return Promise.race([Promise.all(_texDone),new Promise(r=>setTimeout(r,8000))]);};
function tx(name,rep,normal){const k=name+rep;if(TEX[k])return TEX[k];const t=_tl('textures/'+name+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;
 let n=null;if(normal!==false&&name!=='sky'&&name!=='window'){n=_tl('textures/'+name+'_n.jpg');n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.set(rep,rep);n.anisotropy=MAXANI;}
 return TEX[k]={map:t,normalMap:n};}
function pbr(name,rep,o){const t=tx(name,rep);const m=new THREE.MeshStandardMaterial(Object.assign({map:t.map,roughness:0.85,metalness:0},o||{}));if(t.normalMap){m.normalMap=t.normalMap;m.normalScale=new THREE.Vector2(0.8,0.8);}return m;}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;return t;}
function neonSign(text,col,w,h){return canvasTex(512,128,(x,W,H)=>{x.fillStyle='#120616';x.fillRect(0,0,W,H);x.font='bold 64px sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor=col;x.shadowBlur=24;x.fillStyle=col;x.fillText(text,W/2,H/2);x.shadowBlur=8;x.fillStyle='#fff';x.fillText(text,W/2,H/2);});}
const M={}; // shared materials
function mat(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.7},o||{}));}
function glow(c,i){return new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||2,roughness:0.4});}
const FACE={};function faceTex(n){if(!FACE[n]){const t=TL.load('faces/'+encodeURIComponent(n)+'.png');t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;FACE[n]=t;}return FACE[n];}
function stripeTex(cols){return canvasTex(256,32,(x,W,H)=>{const n=cols.length*2;for(let i=0;i<n;i++){x.fillStyle=cols[i%cols.length];x.fillRect(i*W/n,0,W/n+1,H);}});}
function noiseTex(sz,fn){return canvasTex(sz,sz,(x,W,H)=>{const im=x.createImageData(W,H);for(let i=0;i<W*H;i++){const v=fn(i%W,Math.floor(i/W));im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255;}x.putImageData(im,0,0);});}
const VELVET=noiseTex(128,(x,y)=>215+Math.random()*40-((x+y)%4===0?12:0));VELVET.wrapS=VELVET.wrapT=THREE.RepeatWrapping;VELVET.repeat.set(3,3);
const FUR=noiseTex(128,(x,y)=>200+Math.random()*55*(0.5+0.5*Math.sin(x*0.7+Math.sin(y*0.3)*3)));FUR.wrapS=FUR.wrapT=THREE.RepeatWrapping;FUR.repeat.set(4,2);
const CLOTH=noiseTex(128,(x,y)=>205+((x%4<2)!==(y%4<2)?25:0)+Math.random()*20);CLOTH.wrapS=CLOTH.wrapT=THREE.RepeatWrapping;CLOTH.repeat.set(4,4);
