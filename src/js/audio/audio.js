/**
 * Sound synthesized with the Web Audio API.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {S} from '../sim/state.js';
import {calc} from '../ui/readouts.js';
import {wake3D} from '../render/three/power.js';
/* ---------- 音效（Web Audio 合成）---------- */
export const AU={ctx:null,on:true};
export function audioStart(){
  if(AU.ctx||!AU.on)return;
  try{
    const C=new (window.AudioContext||window.webkitAudioContext)();AU.ctx=C;
    const master=C.createGain();master.gain.value=0.7;master.connect(C.destination);AU.master=master;
    const nb=C.createBuffer(1,C.sampleRate*2,C.sampleRate),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const noise=()=>{const s=C.createBufferSource();s.buffer=nb;s.loop=true;s.start();return s;};
    const flt=(type,f,q)=>{const b=C.createBiquadFilter();b.type=type;b.frequency.value=f;if(q)b.Q.value=q;return b;};
    const gain=()=>{const g=C.createGain();g.gain.value=0;g.connect(master);return g;};
    const o1=C.createOscillator();o1.type='sawtooth';const o2=C.createOscillator();o2.type='sine';const lp=flt('lowpass',400);const mg=gain();
    o1.connect(lp);o2.connect(lp);lp.connect(mg);o1.start();o2.start();
    const bp1=flt('bandpass',800,1.5),wg=gain();noise().connect(bp1);bp1.connect(wg);
    const bp2=flt('bandpass',2400,5),cg=gain();const am=C.createGain();am.gain.value=1;noise().connect(bp2);bp2.connect(am);am.connect(cg);
    const lfo=C.createOscillator();lfo.frequency.value=8;const lg=C.createGain();lg.gain.value=0.35;lfo.connect(lg);lg.connect(am.gain);lfo.start();
    const o3=C.createOscillator();o3.type='triangle';o3.frequency.value=3100;const tg=gain();o3.connect(tg);o3.start();
    const hp=flt('highpass',3500),hg=gain();noise().connect(hp);hp.connect(hg);
    Object.assign(AU,{o1,o2,lp,mg,bp1,wg,bp2,cg,lfo,o3,tg,hg});
  }catch(e){AU.ctx=null;}
}
document.addEventListener('visibilitychange',()=>{if(AU.ctx){if(document.hidden)AU.ctx.suspend();else AU.ctx.resume();}wake3D();});
export function updAudio(){
  if(!AU.ctx)return;const C=AU.ctx,t=C.currentTime,r=Math.abs(S.rpm),on=AU.on&&S.view==='sim'&&!document.hidden;
  const set=(p,v,tc=0.08)=>p.setTargetAtTime(v,t,tc);
  set(AU.o1.frequency,42+r/1800*120);set(AU.o2.frequency,84+r/1800*260);set(AU.lp.frequency,260+r/1800*1100);
  set(AU.mg.gain,on&&r>2?0.035+0.06*r/1800:0,0.2);
  set(AU.bp1.frequency,350+r*1.4);set(AU.wg.gain,on&&r>2?0.03+0.07*r/1800:0,0.2);
  const cr=Math.min(1,Math.sqrt(Math.max(0,S.cutRate)/25));
  const f0={s20c:2500,s45c:2200,sus304:3300,al6061:1600,c3604:2000,fc250:1100}[S.mat]||2200;
  set(AU.bp2.frequency,f0*(0.75+0.5*Math.min(1,r/900)));set(AU.lfo.frequency,Math.max(3,r/60*1.5));
  set(AU.cg.gain,on?cr*0.55:0,0.03);
  const c=calc(),hot=c.Vc>c.vrec*1.3||S.op==='part'&&S.f>0.12;
  set(AU.o3.frequency,f0*1.3+r*0.4);set(AU.tg.gain,on&&cr>0.05&&hot?0.025:0,0.05);
  set(AU.hg.gain,on&&S.coolant&&S.power&&!S.estop?0.02:0,0.25);
}
export function clunk(){if(!AU.ctx||!AU.on)return;const C=AU.ctx,t=C.currentTime,o=C.createOscillator(),g=C.createGain();o.type='square';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(45,t+0.1);g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.14);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+0.15);}
export function beep(){if(!AU.ctx||!AU.on)return;const C=AU.ctx,t=C.currentTime,o=C.createOscillator(),g=C.createGain();o.frequency.value=2600;g.gain.setValueAtTime(0.06,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.07);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+0.08);}
let lastTickZ=0,lastTickX=0;
export function wheelTick(){if(!AU.ctx||!AU.on)return;const zq=Math.round(S.tz/0.5),xq=Math.round(S.tx/0.05);if(zq===lastTickZ&&xq===lastTickX)return;lastTickZ=zq;lastTickX=xq;
  const C=AU.ctx,t=C.currentTime,o=C.createOscillator(),g=C.createGain();o.type='square';o.frequency.value=1800;g.gain.setValueAtTime(0.015,t);g.gain.exponentialRampToValueAtTime(0.0005,t+0.02);o.connect(g);g.connect(AU.master);o.start(t);o.stop(t+0.025);}
document.addEventListener('pointerdown',()=>{audioStart();AU.ctx&&AU.ctx.state==='suspended'&&AU.ctx.resume();},true);
document.addEventListener('keydown',()=>{audioStart();AU.ctx&&AU.ctx.state==='suspended'&&AU.ctx.resume();},true);
