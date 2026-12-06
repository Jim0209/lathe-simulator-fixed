/**
 * Chips and coolant particles.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {PI} from '../core/math.js';
import {MAT} from '../data/catalog.js';
import {S} from './state.js';
import {toolType} from './workpiece.js';
import {geom} from './geometry.js';
import {isTailOp} from './tailstock.js';
import {R3} from '../render/three/machine.js';
import {spawn3D} from '../render/three/workpiece-mesh.js';
/* ---------- 切屑與切削液 ---------- */
export function spawnChips(rem,x,z){
  S.chipAcc+=rem*(MAT[S.mat].curl?0.25:0.6);
  const vcr=MAT[S.mat].vc[S.toolMat]*(S.op==='thread'?0.3:1), hot=(PI*2*x*S.N/1000)>vcr*1.3&&S.mat!=='al6061'&&!S.coolant;
  const inside=toolType()==='bore'||isTailOp();
  const nk=Math.floor(S.chipAcc);if(nk>0&&R3)spawn3D(Math.min(nk,40),x,z);
  while(S.chipAcc>=1){
    S.chipAcc-=1;if(S.chips.length>=260)continue;
    S.chips.push({z:z+(inside?2:1),y:inside?-x+1:-x-1,vz:(inside?60:15)+Math.random()*35,vy:inside?0:-(15+Math.random()*45),
      life:0,max:0.9+Math.random()*0.8,rot:Math.random()*6,vr:(Math.random()-.5)*12,s:1.2+Math.random()*2.2,hot,curl:MAT[S.mat].curl});
  }
}
export function stepParticles(dt){
  for(const c of S.chips){c.life+=dt;c.z+=c.vz*dt;c.y+=c.vy*dt;c.vy*=0.97;c.vz*=0.97;c.rot+=c.vr*dt;}
  S.chips=S.chips.filter(c=>c.life<c.max);
  if(S.coolant&&S.power&&!S.estop){
    const g=geom();for(let k=0;k<3;k++) S.cool.push({z:g.nz,y:g.ny,tz:S.tz+1,ty:-S.tx-1,t:0,j:(Math.random()-.5)*3});
  }
  for(const p of S.cool) p.t+=dt*2.4;
  S.cool=S.cool.filter(p=>p.t<1.15);
  if(S.falling){S.falling.t+=dt;if(S.falling.t>1.4)S.falling=null;}
}
