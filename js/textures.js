// ---------- textures ----------
const TL=new THREE.TextureLoader();const TEX={};
function tx(name,rep,normal){const k=name+rep;if(TEX[k])return TEX[k];const t=TL.load('textures/'+name+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;
 let n=null;if(normal!==false&&name!=='sky'&&name!=='window'){n=TL.load('textures/'+name+'_n.jpg');n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.set(rep,rep);n.anisotropy=MAXANI;}
 return TEX[k]={map:t,normalMap:n};}
function pbr(name,rep,o){const t=tx(name,rep);const m=new THREE.MeshStandardMaterial(Object.assign({map:t.map,roughness:0.85,metalness:0},o||{}));if(t.normalMap){m.normalMap=t.normalMap;m.normalScale=new THREE.Vector2(0.8,0.8);}return m;}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;return t;}
function neonSign(text,col,w,h){return canvasTex(512,128,(x,W,H)=>{x.fillStyle='#120616';x.fillRect(0,0,W,H);x.font='bold 64px sans-serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor=col;x.shadowBlur=24;x.fillStyle=col;x.fillText(text,W/2,H/2);x.shadowBlur=8;x.fillStyle='#fff';x.fillText(text,W/2,H/2);});}
const M={}; // shared materials
function mat(c,o){return new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:0.7},o||{}));}
function glow(c,i){return new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:i||2,roughness:0.4});}
const FACE={};function faceTex(n){if(!FACE[n]){const t=TL.load('faces/'+encodeURIComponent(n)+'.png');t.encoding=THREE.sRGBEncoding;t.anisotropy=MAXANI;FACE[n]=t;}return FACE[n];}
