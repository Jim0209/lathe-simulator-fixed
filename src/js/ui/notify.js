/**
 * Messages, operation log and the next-step bar.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {$} from '../core/dom.js';
import {S} from '../sim/state.js';
import {taskFault} from '../features/tasks.js';
import {nextStep} from './cockpit.js';
/* ---------- UI ---------- */
let msgTimer=null;
export let FLASH=null;
export function msg(t,lv='info'){
  log(t,lv,true);
  if(lv==='danger')taskFault(t);
  if(S.demo&&lv==='info')return;            // DEMO 進行中：步驟已顯示在上方提示列，不另外跳訊息
  FLASH={t,lv,until:performance.now()+(lv==='danger'?6000:4200)};NEXTKEY='';
  if(typeof updNext==='function')updNext();
  clearTimeout(msgTimer);msgTimer=setTimeout(()=>{FLASH=null;NEXTKEY='';updNext();},lv==='danger'?6000:4200);
}
let lastLog='';
export function log(t,lv,fromMsg){if(t===lastLog)return;lastLog=t;const li=document.createElement('li');li.textContent=t;li.style.color={danger:'#c62f2a',warn:'#8a5a00',ok:'#2f6b55'}[lv]||'';const L=$('#log');L.prepend(li);while(L.children.length>40)L.lastChild.remove();}
let NEXTKEY='';
export function updNext(){
  let n=nextStep();
  if(FLASH&&performance.now()<FLASH.until)n={t:FLASH.t,cls:{info:'demo',ok:'ok',warn:'',danger:'stop'}[FLASH.lv]||'',btn:'✕',act:()=>{FLASH=null;NEXTKEY='';updNext();},flash:true};
  const key=n.t+'|'+(n.cls||'');if(key===NEXTKEY)return;NEXTKEY=key;
  const bar=$('#nextbar');bar.className='nextbar'+(n.cls?' '+n.cls:'');
  $('#nbText').textContent=n.t;$('#nbGo').textContent=n.btn||'帶我去';$('#nbGo').style.display=(n.act||n.part)?'':'none';
}
export function resetLog(){lastLog='';}
export function clearFlash(){FLASH=null;NEXTKEY='';updNext();}
