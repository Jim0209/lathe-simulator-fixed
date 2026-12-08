/**
 * Handwheel backlash and tool movement.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {T} from '../i18n/i18n.js';
import {clamp} from '../core/math.js';
import {S,blOf} from './state.js';
import {ST,endZ,maxRin,toolType} from './workpiece.js';
import {applyTool,obstacle,spinning} from './cutting.js';
import {stopFeeds} from './programs.js';
import {spawnChips} from './particles.js';
import {R3} from '../render/three/machine.js';
import {dropPiece3D} from '../render/three/workpiece-mesh.js';
import {log,msg} from '../ui/notify.js';
import {TASK,taskUI} from '../features/tasks.js';
import {recCut,recPartOff} from '../features/gallery.js';
import {isTailOp,tailCut,tailEnter,tailLimit,tailOut,tailTool} from './tailstock.js';
/* ---------- 背隙：手輪轉動 d（滑台座標）後滑台實際要移動多少 ---------- */
export function blMove(ax,d){const B=blOf(ax),h=S.gap[ax]+d;return {h,mv:clamp(0,h-B,h)};}
export function blSettle(ax,h,moved){S.gap[ax]=clamp(h-moved,0,blOf(ax));}
export function blHint(ax,d,mv){
  if(!S.blk||ax==='z'||!d||Math.abs(mv)>1e-9)return;
  const now=performance.now();if(now-S.blTip<20000)return;S.blTip=now;
  msg(`背隙：手輪換向後，刻度環轉了但${ax==='x'?'橫向滑台':'小刀台'}還沒動。退刀過頭要多退半圈再進刀，從同一方向對刻度。`,'info');
}
export function moveTool(nx,nz){
  const x0=S.tx,z0=S.tz,dx=nx-x0,dz=nz-z0,dist=Math.hypot(dx,dz);
  const steps=Math.max(1,Math.ceil(dist/0.05)),tail=isTailOp(),e=tail?endZ():0;let removed=0;
  let k=1;
  for(;k<=steps;k++){
    const x=k===steps?nx:x0+dx*k/steps,z=k===steps?nz:z0+dz*k/steps;
    if(tail){const lim=tailLimit(z); if(lim){stopFeeds();msg(lim[0],lim[1]);break;} if(z>=e&&S.dIn)tailOut();}
    else{const ob=obstacle(x,z); if(ob){stopFeeds();msg(ob,'danger');break;}}
    const t=applyTool(x,z,true);
    if(t.crash){stopFeeds();msg(t.crash,'danger');break;}
    if(t.rem>1e-7){
      if(!spinning()||S.rpm===0){stopFeeds();msg(!S.power?'未開電源、主軸沒有轉動，車刀已碰到工件！':'主軸停止中，車刀碰到工件！請先將主軸操作桿扳至「正轉」。','danger');break;}
      if(S.spindle<0||S.rpm<0){stopFeeds();msg('主軸反轉中，右手車刀無法正常切削，已停止進給。','warn');break;}
      if(tail){ if(!S.dIn){const w=tailEnter(); if(w)msg(w,'warn');}
        const c=tailCut(z); if(c){stopFeeds();msg(c[0],c[1]);break;} }
      const engage=engagement(x,z);
      const lim=toolType()==='part'?ST.R0+1:toolType()==='chamfer'?6.5:Math.max(6,ST.R0*0.35);
      if(engage>lim&&!S.demo){stopFeeds();msg(`吃刀量過大（約 ${engage.toFixed(1)} mm）！可能崩刀或工件飛脫，請分多刀車削。`,'danger');break;}
      const res=applyTool(x,z,false);removed+=res.rem;S.remAcc+=res.rem;S.lastCut=performance.now();
      if(tail)spawnChips(res.rem,tailTool().D/2,e); else spawnChips(res.rem,x,z);
    }
    S.tx=x;S.tz=z;
  }
  if(removed>0){ST.dirty=true;recCut();detachCheck();}
  return k>steps;
}
function engagement(x,z){
  const T=toolType();if(T==='bore'||T==='thread'||T==='knurl'||T==='center'||T==='drill'||T==='ream') return 0;
  if(T==='chamfer') return Math.max(0,maxRin(z-6,z+6)-Math.max(x,0));   // V 刀成形切削：橫向切入也算
  const i=clamp(Math.round(z/ST.dz),0,ST.n-1);
  return T==='part'?Math.max(0,ST.r[i]-x):Math.max(0,maxRin(z,z+12)-Math.max(x,0))*(S.tx>x+0.01?0:1);
}
function detachCheck(){
  const r=ST.r;let gap=-1;
  for(let i=0;i<ST.n;i++){ if(r[i]<=0){gap=i;break;} }
  if(gap<0) return;
  let any=false;for(let i=gap;i<ST.n;i++) if(r[i]>0){any=true;break;}
  if(!any) return;
  let s=gap;while(s<ST.n&&r[s]<=0)s++;
  const piece={z0:s*ST.dz,r:Array.from(r.slice(s)),ri:Array.from(ST.ri.slice(s)),th:Array.from(ST.th.slice(s)),th2:Array.from(ST.th2.slice(s)),cutIn:Array.from(ST.cutIn.slice(s)),kn:Array.from(ST.kn.slice(s)),cut:Array.from(ST.cut.slice(s)),
    ra:Array.from(ST.ra.slice(s)),rai:Array.from(ST.rai.slice(s)),pitch:ST.pitch,thBad:ST.thBad,t:0};
  for(let i=s;i<ST.n;i++){r[i]=0;ST.ri[i]=0;ST.th[i]=0;ST.th2[i]=0;ST.kn[i]=0;ST.ra[i]=0;ST.rai[i]=0;}
  S.falling=piece;if(R3)dropPiece3D(piece);recPartOff(piece);
  if(TASK){TASK.piece=piece;taskUI();}
  let e=0;for(let i=0;i<piece.r.length;i++) if(piece.r[i]>0) e=i;
  log(`工件已切斷落下，切下長度約 ${(e*ST.dz).toFixed(1)} mm`,'ok');msg('工件已切斷！切下的工件落入切屑盤。','ok');
}
