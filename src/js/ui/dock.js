/**
 * Control dock: thread dial mini view and touch handwheels.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {$,$$} from '../core/dom.js';
import {T} from '../i18n/i18n.js';
import {PI} from '../core/math.js';
import {S} from '../sim/state.js';
import {hwPos} from '../sim/compound.js';
import {tdM,tdTurn} from '../sim/thread-dial.js';
import {hidePop,turnWheel} from '../input/pointer.js';
import {droVals} from './dro.js';
import {endZ} from '../sim/workpiece.js';
import {TW,isTailOp} from '../sim/tailstock.js';
/* ---------- 牙標小圖（操作台） ---------- */
function tdMiniBuild(m){const T=4*m;let h='';
  for(let k=0;k<T;k++){const a=k/T*360,big=k%m===0;h+=`<line x1="0" y1="-19" x2="0" y2="${big?-12:-16}" stroke="#222" stroke-width="${big?2.2:1}" transform="rotate(${a})"/>`;
    if(big){const r=(a-90)*PI/180;h+=`<text x="${(Math.cos(r)*7.5).toFixed(2)}" y="${(Math.sin(r)*7.5+2.6).toFixed(2)}" font-size="7.5" font-weight="700" text-anchor="middle" fill="#222">${k/m+1}</text>`;}}
  $('#tdMiniG').innerHTML=h;$('#tdMini').dataset.m=String(m);}
/* ---------- 觸控手輪 ---------- */
export function initTouchWheels(){
  $$('.vw').forEach(el=>{const dial=el.querySelector('.vwd');let st=null;
    dial.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hidePop();const r=dial.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
      st={cx,cy,a:Math.atan2(e.clientY-cy,e.clientX-cx)};try{dial.setPointerCapture(e.pointerId);}catch(_){}});
    dial.addEventListener('pointermove',e=>{if(!st)return;e.preventDefault();const a=Math.atan2(e.clientY-st.cy,e.clientX-st.cx);let d=a-st.a;if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;st.a=a;turnWheel(el.dataset.w==='aw'&&isTailOp()?'tw':el.dataset.w,d);});
    const end=()=>{st=null;};dial.addEventListener('pointerup',end);dial.addEventListener('pointercancel',end);
  });
}
export function updTouchWheels(){
  const tl=isTailOp(),zl=tl?'尾座手輪 深度':'縱向手輪 Z';   // 鑽孔時左邊轉盤改成尾座手輪（每圈 TW mm）
  if($('#vwZl').dataset.k!==zl){$('#vwZl').dataset.k=zl;$('#vwZl').textContent=zl;}
  $('#vwdZ').style.transform=`rotate(${tl?-(hwPos('z')/TW)*360:(hwPos('z')/25)*360}deg)`;$('#vwdX').style.transform=`rotate(${-(hwPos('x')/2.5)*360}deg)`;
  $('#vwdC').style.transform=`rotate(${(hwPos('c')/2.5)*360}deg)`;
  const v=droVals();$('#vwZ').textContent=tl?Math.max(0,endZ()-S.tz).toFixed(2):v.z;$('#vwX').textContent=(S.dro.diam?'Ø':'R')+v.x;
  $('#vwC').textContent=(((Math.round(hwPos('c')/0.025))%100+100)%100)+' 格';
  const th=S.op==='thread';$('#tdMini').classList.toggle('hide',!th);
  if(th){const m=tdM();if($('#tdMini').dataset.m!==String(m))tdMiniBuild(m);$('#tdMiniG').setAttribute('transform',`rotate(${-tdTurn()*360})`);}
}
