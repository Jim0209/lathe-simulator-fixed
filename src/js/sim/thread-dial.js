/**
 * Thread dial, lead screw and half-nut engagement.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {LS,S} from './state.js';
import {ST} from './workpiece.js';
import {carZ} from './compound.js';
import {moveTool} from './motion.js';
import {log,msg} from '../ui/notify.js';
import {syncManualUI} from '../ui/controls.js';
import {clunk} from '../audio/audio.js';
/* ---------- 牙標（螺紋指示器）與導螺桿 ----------
   導螺桿螺距 LS = 6 mm。半螺帽只能在螺紋對齊時落下：a = (往復台 z + 導螺桿行程) / LS 為整數。
   每次嚙合的螺紋相位 ψ = frac(k·LS / P)，LS/P 不是整數時，必須在同一組刻線嚙合才不會亂牙。 */
export const frac=v=>v-Math.floor(v);
export function psiDiff(a,b){let d=frac(a-b);return d>0.5?d-1:d;}
export function tdM(){for(let m=1;m<=12;m++){const q=m*LS/S.pitch;if(Math.abs(q-Math.round(q))<1e-6)return m;}return 12;}
function tdTeeth(){return 4*tdM();}
export function alignA(){return (carZ()+S.ls)/LS;}
export function tdTurn(){return alignA()/tdTeeth();}   // 牙標盤轉數
function psiNow(){return frac(S.rev+carZ()/S.pitch);}
export function tdRule(){
  const m=tdM();
  return m===1?`螺距 ${S.pitch} mm 可整除導螺桿螺距 ${LS} mm，牙標任何位置合上半螺帽都不會亂牙。`
    :`螺距 ${S.pitch} mm 不能整除導螺桿螺距 ${LS} mm：須等牙標的數字刻線（1～4）對準指標時合上半螺帽，合在短刻線會亂牙。`;
}
export function nutCheck(){
  if(!S.hnWait)return;
  const a=alignA(),fa=Math.floor(a),fp=Math.floor(S.hnA);
  if(fa===fp){S.hnA=a;return;}
  const n=Math.max(fa,fp),dz=n*LS-S.ls-carZ();   // 螺紋對齊點，往復台被帶到剛好嚙合的位置
  if(Math.abs(dz)>1e-9) moveTool(S.tx,S.tz+dz);
  S.hnWait=false;S.halfNut=true;S.hnPsi=psiNow();clunk();syncManualUI();
  if(S.op==='thread'&&ST.thPsi!==null&&ST.th.some(v=>v>0.01)){
    const d=psiDiff(S.hnPsi,ST.thPsi);
    if(Math.abs(d)>0.012||ST.pitch!==S.pitch) msg(`半螺帽已嚙合——但這一刀與上一刀相位不同（牙標刻線不對），會亂牙！請立刻退刀並脫開半螺帽。`,'danger');
    else msg('半螺帽已嚙合，與上一刀同一條螺紋槽。','ok');
  }else msg('半螺帽已嚙合，往復台隨導螺桿移動。','info');
}
export function autoNut(){S.halfNut=true;S.hnWait=false;S.hnPsi=(ST.thPsi!==null&&ST.pitch===S.pitch)?ST.thPsi:psiNow();}
export function crossMsg(){msg('亂牙！這一刀沒有車在原來的螺紋槽內，螺紋已損壞。合半螺帽時要對準牙標上相同的刻線。','danger');log('亂牙：半螺帽嚙合時機與上一刀不同','danger');}
