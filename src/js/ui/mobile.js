/**
 * Phones: view lock and fullscreen.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {$} from '../core/dom.js';
import {S} from '../sim/state.js';
import {R3} from '../render/three/machine.js';
import {wake3D} from '../render/three/power.js';
import {msg} from './notify.js';
import {confirmBox} from './dialogs.js';
import {DEMOS,demoStart} from '../features/demo.js';
import {setDrawer} from './cockpit.js';
/* ---------- 手機：視角鎖定、全螢幕 ---------- */
S.viewLock=false;
function isCoarse(){try{return matchMedia('(pointer:coarse)').matches;}catch(e){return false;}}
function setViewLock(v){
  S.viewLock=v;if(!R3)return;const cv=R3.renderer.domElement;
  cv.style.touchAction=v?'pan-y':'none';R3.ctl.enabled=!v;
  $('#bLock').textContent=v?'🔒 視角鎖定（可捲動頁面）':'🔓 可旋轉視角';
}
function setFull(v){
  const st=$('#stage');st.classList.toggle('full',v);document.body.classList.toggle('noscroll',v);
  $('#bFull').textContent=v?'✕ 離開全螢幕':'⛶ 全螢幕';
  if(R3){R3.renderer.domElement._w=0;}
  // 觸控裝置：瀏覽器支援時改用真正的全螢幕，收掉網址列（iPhone Safari 不支援，只放大 3D 畫面）
  // 電腦不用：Esc 是緊急停止，跟瀏覽器「Esc 離開全螢幕」會衝突
  const d=document,el=d.documentElement,fs=fsEl();
  try{let p;
    if(v&&!fs&&isCoarse()){const rq=el.requestFullscreen||el.webkitRequestFullscreen;if(rq)p=rq.call(el,{navigationUI:'hide'});}
    else if(!v&&fs){const ex=d.exitFullscreen||d.webkitExitFullscreen;if(ex)p=ex.call(d);}
    p?.catch?.(()=>{});
  }catch(e){}
}
function fsEl(){return document.fullscreenElement||document.webkitFullscreenElement||null;}
['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{   // 用返回鍵或 Esc 離開全螢幕時同步按鈕
  if(!fsEl()&&$('#stage').classList.contains('full'))setFull(false);
  if(R3)R3.renderer.domElement._w=0;wake3D();
}));
export function focusStage(fromDemo){
  if(window.innerWidth<=1180) setDrawer(false);
}
export function initMobileView(){
  $('#bLock').classList.add('hide');
  setViewLock(false);
  $('#bLock').onclick=()=>{setViewLock(!S.viewLock);msg(S.viewLock?'視角已鎖定：單指上下滑動可捲動網頁，點零件仍可操作。':'視角已解鎖：單指拖曳旋轉、雙指縮放。要捲動網頁請再鎖定或拖曳機台外的地方。','info');};
  $('#bFull').onclick=()=>setFull(!$('#stage').classList.contains('full'));
  $('#bFsStop').onclick=()=>{$('#demoStop').click();};
  $('#selDemoM').innerHTML='<option value="">▶ DEMO 示範加工…</option>'+DEMOS.map(d=>`<option value="${d.id}">${d.name}（${d.sub}）</option>`).join('');
  $('#selDemoM').onchange=e=>{const id=e.target.value;if(!id)return;confirmBox(`DEMO：${DEMOS.find(x=>x.id===id).name}`,'會換上這個成品需要的材料，並自動完成開機與全部加工步驟。開始嗎？',()=>demoStart(id));setTimeout(()=>{if(!S.demo)e.target.value='';},200);};
}
