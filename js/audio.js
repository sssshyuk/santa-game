// ---------- Web Audio procedural SFX ----------
const SFX=(()=>{let ctx=null,master=null,noiseBuf=null;const loops={};
function init(){if(ctx)return;try{ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}master=ctx.createGain();master.gain.value=G.muted?0:0.55;master.connect(ctx.destination);
 noiseBuf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
function noise(dur,f,q,vol,type,decay,fEnd){if(!ctx)return;const t=ctx.currentTime,s=ctx.createBufferSource();s.buffer=noiseBuf;const fl=ctx.createBiquadFilter();fl.type=type||'bandpass';fl.frequency.setValueAtTime(f,t);if(fEnd)fl.frequency.exponentialRampToValueAtTime(fEnd,t+dur);fl.Q.value=q||1;
 const g=ctx.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+(decay||dur));s.connect(fl);fl.connect(g);g.connect(master);s.start(t,Math.random());s.stop(t+dur+0.05);}
function tone(f,dur,type,vol,f2,delay){if(!ctx)return;const t=ctx.currentTime+(delay||0),o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.01);g.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+0.05);}
function loop(name,mk){if(!ctx)return null;if(!loops[name])loops[name]=mk();return loops[name];}
function mkOsc(type,f){const o=ctx.createOscillator(),g=ctx.createGain(),fl=ctx.createBiquadFilter();fl.type='lowpass';fl.frequency.value=900;o.type=type;o.frequency.value=f;g.gain.value=0;o.connect(fl);fl.connect(g);g.connect(master);o.start();return {o,g,fl};}
function mkNoise(f,q){const s=ctx.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=ctx.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;const g=ctx.createGain();g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(master);s.start();return {s,g,fl};}
return {init,get ctx(){return ctx;},
 setMute(m){if(master)master.gain.value=m?0:0.55;},
 shot(w){const P={pistol:[1800,0.12,0.5,140],shotgun:[900,0.35,0.9,70],rifle:[2400,0.09,0.4,180],rpg:[500,0.6,0.7,60],bat:[300,0.15,0.3,0]}[w]||[1500,0.1,0.4,120];
  noise(P[1],P[0],0.8,P[2],'bandpass',P[1]);if(P[3])tone(P[3],0.12,'triangle',0.5,40);},
 boom(big){noise(big?1.8:1.2,800,0.5,1.0,'lowpass',big?1.8:1.2,60);tone(70,0.9,'sine',0.9,25);},
 clang(){tone(1300,0.25,'square',0.12,900);tone(2100,0.2,'triangle',0.1,1500);noise(0.08,4000,2,0.3);},
 hit(){tone(900,0.05,'square',0.15,500);},hurt(){tone(200,0.18,'sawtooth',0.25,90);},
 pop(){noise(0.35,1200,0.7,0.8,'bandpass',0.35,200);tone(160,0.3,'sine',0.5,60);},
 cash(){tone(1318,0.12,'sine',0.25);tone(1760,0.25,'sine',0.25,null,0.08);},
 chime(){[880,1108,1318,1760].forEach((f,i)=>tone(f,0.3,'sine',0.2,null,i*0.09));},
 fanfare(){[523,659,784,1046,784,1046].forEach((f,i)=>tone(f,0.28,'triangle',0.28,null,i*0.12));},
 jingle(){[659,659,659,0,659,659,659,0,659,784,523,587,659].forEach((f,i)=>{if(f)tone(f,0.2,'triangle',0.2,null,i*0.13);});},
 kiss(){tone(1200,0.15,'sine',0.25,2400);},hug(){tone(440,0.4,'sine',0.2,660);},
 neigh(){tone(700,0.6,'sawtooth',0.18,350);tone(900,0.4,'sawtooth',0.1,500,0.15);},
 hoof(){noise(0.06,600,2,0.35,'bandpass',0.06);},
 jump(){tone(300,0.15,'sine',0.2,600);},
 update(st){if(!ctx)return;const t=ctx.currentTime;
  const en=loop('engine',()=>mkOsc('sawtooth',60));en.o.frequency.setTargetAtTime(st.engF||50,t,0.1);en.g.gain.setTargetAtTime(st.eng||0,t,0.15);
  const ro=loop('rotor',()=>{const n=mkNoise(160,0.8);const out=ctx.createGain();out.gain.value=0;n.g.disconnect();n.g.gain.value=0.5;n.g.connect(out);out.connect(master);const l=ctx.createOscillator(),lg=ctx.createGain();l.frequency.value=14;lg.gain.value=0.45;l.connect(lg);lg.connect(n.g.gain);l.start();return {n,out,l};});ro.out.gain.setTargetAtTime(st.rotor||0,t,0.2);
  const wi=loop('wind',()=>mkNoise(700,0.4));wi.g.gain.setTargetAtTime(st.wind||0,t,0.2);wi.fl.frequency.setTargetAtTime(400+(st.wind||0)*1500,t,0.2);
  const si=loop('siren',()=>mkOsc('square',700));si.fl.frequency.value=2500;si.o.frequency.setTargetAtTime(700+Math.sin(t*3.2)*250,t,0.03);si.g.gain.setTargetAtTime(st.siren||0,t,0.2);
  const sk=loop('ski',()=>mkNoise(3000,0.6));sk.g.gain.setTargetAtTime(st.ski||0,t,0.1);}
};})();
