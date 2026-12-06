/**
 * Modals: new stock, confirm box, restart.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {$} from '../core/dom.js';
import {MAT} from '../data/catalog.js';
import {S} from '../sim/state.js';
import {newStock} from '../sim/workpiece.js';
import {spinning} from '../sim/cutting.js';
import {abortProg} from '../sim/programs.js';
import {updReadouts} from './readouts.js';
import {R3} from '../render/three/machine.js';
import {setCam} from '../render/three/camera.js';
import {log,msg,resetLog} from './notify.js';
import {opgrid,syncManualUI,updStart,updToolbar,updVals} from './controls.js';
import {demoUI} from '../features/demo.js';
import {setTask,taskUI} from '../features/tasks.js';
/* ---------- 裝夾新料、重新開始、確認框 ---------- */
export function openModal(id){$(id).classList.add('on');}
export function closeModal(el){el.closest('.modal').classList.remove('on');}
export function openStock(){
  if(S.running||spinning()||Math.abs(S.rpm)>1){msg('請先停止主軸（等主軸完全停止），才能拆裝工件。','warn');return;}
  $('#mMat').innerHTML=Object.entries(MAT).map(([k,m])=>`<option value="${k}">${m.name}</option>`).join('');
  $('#mMat').value=S.mat;$('#mD').value=S.D;$('#mL').value=S.L;openModal('#mStock');
}
export function confirmBox(t,p,fn){$('#mcT').textContent=t;$('#mcP').textContent=p;$('#mcOk').onclick=()=>{$('#mConfirm').classList.remove('on');fn();};openModal('#mConfirm');}
export function syncCondUI(){$('#selN').value=S.N;$('#selF').value=S.f;$('#selP').value=S.pitch;$('#selR').value=S.nose;$('#rgA').value=S.a;$('#rgT').value=S.taper;$('#selSim').value=S.sim;$('#selDD').value=S.dd;$('#rgDp').value=S.dp;$('#selCh').value=S.ch;updVals();}
export function restartAll(){
  S.demo=null;abortProg();setTask(null);taskUI();
  Object.assign(S,{power:false,keyIn:true,guard:false,coolant:false,spindle:0,rpm:0,estop:false,tail:false,autoFeed:0,halfNut:false,op:'turn',mat:'s45c',toolMat:'carb',
    N:450,f:0.2,a:2,D:50,L:100,nose:0.8,pitch:1.5,taper:5,sim:5,dd:10,dp:20,ch:1,cutTime:0,passes:0,labels:false,chips:[],cool:[],falling:null});
  $('#selTool').value='carb';syncCondUI();newStock(true);
  $('#log').innerHTML='';resetLog();
  if(R3){R3.chips=[];R3.cool=[];setCam('op');}
  opgrid();updToolbar();syncManualUI();updStart();updReadouts();demoUI();
  log('重新開始：機台回到關機狀態','info');msg('已重新開始：機台回到關機狀態，請依「開機檢查」步驟操作，或選一個 DEMO。','info');
}
