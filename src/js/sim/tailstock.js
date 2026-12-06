/**
 * Tailstock drilling: center drill and twist drill shapes, quill travel, chip clearing (pecking).
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {PI} from '../core/math.js';
import {S} from './state.js';
import {ST,endZ} from './workpiece.js';
/* ---------- 尾座鑽孔 ----------
   中心孔、鑽孔時，S.tz 是鑽尖位置（鑽頭在主軸中心線上，S.tx = 0），往復台停在 S.park。
   S.qh = 套筒縮回時的鑽尖位置；S.tsz = 尾座本體位置。 */
export const CTR={d:2.5,D:6.3,lp:3.1};           // A 型中心鑽 2.5／6.3：導孔 Ø2.5、長 3.1，60° 錐面，本體 Ø6.3
export const DRILLS=[3,4,5,6,8,10,12,14,16,18,20];
export const QUILL=120, TW=5;                     // 尾座套筒行程（mm）、尾座手輪每轉進給（mm）
const TIP=Math.tan(59*PI/180), CONE=Math.tan(30*PI/180);   // 118° 鑽尖、60° 中心孔
export const isTailOp=()=>S.op==='center'||S.op==='drill';
export const drillTip=D=>D/2/TIP;                 // 鑽尖長度（約 0.3D）
export const ctrDepth=Dc=>CTR.lp+(Dc/2-CTR.d/2)/CONE;   // 中心孔口徑鑽到 Dc 時，中心鑽尖的深度
export const CTR_MAX=ctrDepth(CTR.D);             // 再深就是本體在擠工件
const flute=D=>Math.min(130,30+5*D);
/* 刀具外形：rad(s) = 距鑽尖 s 處的半徑；len = 切削部長度；TL = 鑽尖到套筒前端的長度 */
export function tailTool(){
  if(S.op==='center'){const rp=CTR.d/2,rb=CTR.D/2;
    return {D:CTR.D,len:22,sk:0,TL:67,tip:0,rad:s=>s<0?0:s<CTR.lp?Math.min(rp,s*TIP):Math.min(rb,rp+(s-CTR.lp)*CONE)};}
  const D=S.dd,r=D/2,fl=flute(D),w=S.walk?0.15:0;     // 沒有中心孔：鑽頭偏擺，孔徑變大
  return {D,len:fl,sk:15,TL:fl+60,tip:drillTip(D),rad:s=>s<0?0:Math.min(r,s*TIP)+w};
}
/* 從端面起連續有孔的深度（含鑽尖錐部） */
export function holeDepth(){
  const e=endZ(),b=Math.round(e/ST.dz);let i=b;
  while(i>=0&&ST.r[i]>0&&ST.ri[i]>0)i--;
  return Math.max(0,e-(i+1)*ST.dz);
}
export function tailHome(){
  const e=endZ(),t=tailTool();
  S.qh=e+15;S.tsz=S.qh+t.TL+2;S.park={z:Math.max(12,e-50),x:ST.R0+25};
  S.tx=0;S.tz=S.qh;S.cu=0;S.gap.c=0;S.dIn=false;S.walk=false;S.dclr=holeDepth();
}
/* 套筒移動的限制 */
export function tailLimit(z){
  if(z<1.5)return ['鑽頭撞到夾頭！套筒進給已停止。','danger'];
  if(S.qh-z>QUILL)return [`尾座套筒已伸出到極限（${QUILL} mm）。`,'warn'];
  return null;
}
/* 鑽尖退出孔外：切屑已排出 */
export function tailOut(){S.dIn=false;S.walk=false;S.dclr=holeDepth();}
/* 開始切入：沒有中心孔就鑽，鑽頭會偏擺 */
export function tailEnter(){
  S.dIn=true;if(S.op!=='drill')return null;
  const b=Math.round(endZ()/ST.dz);
  if(ST.ri[b]<0.8){S.walk=true;return '沒有先鑽中心孔：鑽頭在端面上滑動偏擺，孔會鑽歪、鑽大。';}
  return null;
}
/* 切削中的檢查：中心鑽太深、排屑槽埋入、切屑塞住（要啄鑽） */
export function tailCut(z){
  const dep=endZ()-z;
  if(S.op==='center')return dep>CTR_MAX+0.3?['中心鑽鑽太深！錐面已超過本體直徑，中心鑽很細，容易折斷。','danger']:null;
  if(dep>tailTool().len-2)return ['鑽頭的排屑槽已全部進入孔內，不能再鑽深。','warn'];
  if(dep>S.dclr+3*S.dd)return ['切屑塞住鑽頭的排屑槽！每鑽約 2～3 倍直徑，就要把鑽頭整個退出孔外排屑（啄鑽）。','warn'];
  return null;
}
/* 啄鑽路徑：每次鑽 step，退出孔外排屑，再快速回到孔底繼續 */
export function peckPath(F,RP,e,zt,step,home){
  RP(0,e+3);let z=e;
  for(;;){const zc=Math.max(zt,z-step);F(0,zc);RP(0,e+3);if(zc<=zt+1e-6)break;RP(0,zc+0.5);z=zc;}
  RP(0,home);
}
