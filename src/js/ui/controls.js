/**
 * Toolbar, operation selection, panel bindings, jogging, E-stop, measuring.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {$,$$} from '../core/dom.js';
import {LANG,T} from '../i18n/i18n.js';
import {clamp} from '../core/math.js';
import {CHAMS,FEEDS,MAT,NOSES,OPS,PITCHES,SPEEDS} from '../data/catalog.js';
import {S,blOf} from '../sim/state.js';
import {ST,endZ,homeTool,maxR,maxRiIn,maxRin,minRiIn,minRin,newStock,predrill,toolType} from '../sim/workpiece.js';
import {spinning} from '../sim/cutting.js';
import {compDir} from '../sim/compound.js';
import {nutCheck} from '../sim/thread-dial.js';
import {blHint,blMove,blSettle,moveTool} from '../sim/motion.js';
import {abortProg,startPause,stopFeeds} from '../sim/programs.js';
import {updReadouts} from './readouts.js';
import {R3,applyPaint} from '../render/three/machine.js';
import {setCam} from '../render/three/camera.js';
import {hidePop,setAutoFeed,setHalfNut} from '../input/pointer.js';
import {moveRenderer} from './labels.js';
import {log,msg,resetLog,updNext} from './notify.js';
import {droKey} from './dro.js';
import {AU,audioStart,clunk} from '../audio/audio.js';
import {closeModal,confirmBox,openModal,openStock,restartAll} from './dialogs.js';
import {DEMOS,demoStart,demoUI} from '../features/demo.js';
import {TASK,taskClick,taskStart} from '../features/tasks.js';
import {setHdr} from './cockpit.js';
import {PR,nextProb} from '../features/practice.js';
import {QZ,newQuiz} from '../features/quiz.js';
import {DRILLS,REAMERS,isTailOp,tailHome} from '../sim/tailstock.js';
export function updStart(){const b=$('#bStart');if(S.running){b.innerHTML='❚❚ 暫停進給 <kbd>Space</kbd>';b.classList.add('pause');}else{b.innerHTML=(S.prog?'▶ 繼續自動切削':'▶ 自動車一刀（示範）')+' <kbd>Space</kbd>';b.classList.remove('pause');}}
export function updToolbar(){
  $('#bPower').classList.toggle('on',S.power);
  $('#bKey').classList.toggle('warn',S.keyIn);$('#bKey').classList.toggle('on',!S.keyIn);$('#tKey').textContent=S.keyIn?'夾頭扳手：插著':'夾頭扳手：已取下';
  $('#bGuard').classList.toggle('on',S.guard);$('#tGuard').textContent=S.guard?'護罩：關':'護罩：開';
  $('#bCool').classList.toggle('on',S.coolant);$('#bLight').classList.toggle('on',S.light);$('#bTail').classList.toggle('on',S.tail);
  $$('[data-sp]').forEach(b=>b.classList.toggle('on',+b.dataset.sp===S.spindle));
  $('#bEstop').classList.toggle('on',S.estop);$('#bEstop').textContent=S.estop?'解除急停':'緊急停止';
  $('#bLabels').classList.toggle('on',S.labels);
  const items=[[S.power&&!S.estop,'開啟電源，急停未按下'],[!S.keyIn,'取下夾頭扳手'],[S.guard,'關上夾頭護罩'],[spinning()&&S.spindle>0,'主軸操作桿扳至「正轉」'],[S.coolant||S.mat==='fc250','開啟切削液（鑄鐵乾切免）'],[S.passes>0||S.cutTime>0||ST.cut.some(v=>v)||ST.cutIn.some(v=>v),'切削工件（轉手輪或按自動車一刀）']];
  updNext();
  $('#checklist').innerHTML=items.map(([ok,t],i)=>`<li class="${ok?'ok':''}"><span class="bx">${ok?'✓':''}</span>${i+1}. ${t}</li>`).join('');
}
export function syncManualUI(){
  $$('#segFeed button').forEach(b=>b.classList.toggle('on',+b.dataset.af===S.autoFeed));
  $$('#segNut button').forEach(b=>{b.classList.toggle('on',+b.dataset.hn===(S.halfNut||S.hnWait?1:0));b.classList.toggle('wait',+b.dataset.hn===1&&S.hnWait);});
}
export function setSpindle(v){
  hidePop&&0;
  if(v!==0){
    if(S.estop){msg('緊急停止中，請先解除急停。','danger');return;}
    if(!S.power){msg('請先開啟電源。','warn');return;}
    if(S.keyIn){msg('危險！夾頭扳手還插在夾頭上，取下後才能開車。','danger');return;}
    if(!S.guard){msg('夾頭護罩未關，安全連鎖使主軸無法啟動。','warn');return;}
    if(v<0&&S.op==='ream'&&ST&&S.tz<endZ()){msg('鉸刀在孔內不可反轉！反轉會使刃口崩損、孔壁刮傷。請在正轉中把鉸刀退出孔外。','danger');return;}
  }
  if(v<0&&S.prog){stopFeeds();}
  if(v===0&&S.running){S.running=false;updStart();}
  if(v===0){S.autoFeed=0;syncManualUI();}
  S.spindle=v;log(v>0?`主軸正轉 ${S.N} rpm`:v<0?`主軸反轉 ${S.N} rpm`:'主軸停止','info');updToolbar();
}
export function opgrid(){
  $('#opgrid').innerHTML=Object.entries(OPS).map(([k,o])=>`<button data-op="${k}" class="${k===S.op?'on':''}">${o.name}<small>${o.tn}</small></button>`).join('');
  $('#opDesc').textContent=OPS[S.op].desc;
  $('#wrapPitch').style.display=S.op==='thread'?'':'none';
  $('#wrapTaper').style.display=S.op==='taper'?'':'none';
  $('#wrapA').style.display=['thread','knurl','part','center','drill','ream','chamfer'].includes(S.op)?'none':'';
  $('#wrapDrill').style.display=S.op==='drill'?'':'none';
  $('#wrapRm').style.display=$('#lDpR').style.display=S.op==='ream'?'':'none';
  $('#wrapDp').style.display=S.op==='drill'||S.op==='ream'?'':'none';
  $('#lDpD').style.display=S.op==='drill'?'':'none';
  $('#wrapCh').style.display=S.op==='chamfer'?'':'none';
  $('#lF').style.display=$('#selF').style.display=S.op==='thread'?'none':'';
}
export function setOp(k){
  if(S.running||S.prog){msg('請先暫停並完成目前的加工再換刀。','warn');if(S.running)return;abortProg();}
  if(isTailOp()&&ST&&S.tz<endZ()){msg(S.op==='ream'?'鉸刀還在孔內！請先在主軸正轉中轉尾座手輪把鉸刀退出孔外，再換刀。':'鑽頭還在孔內！請先轉尾座手輪把鑽頭退出孔外，再換刀。','warn');return;}
  S.op=k;S.autoFeed=0;S.halfNut=S.hnWait=false;
  if(isTailOp()&&S.tail){S.tail=false;updToolbar();log(`退開尾座活頂心，改裝${OPS[k].tn}`,'info');}
  if(k==='bore'&&ST&&!(ST.ri[Math.round(endZ()/ST.dz)]>0)) predrill(false);   // 端面還沒有孔才預鑽
  homeTool();opgrid();syncManualUI();updReadouts();
  log(`換刀：${OPS[k].tn}（${OPS[k].name}）`,'info');
}
function fillSel(id,arr,val,lab){$(id).innerHTML=arr.map(v=>`<option value="${v}" ${v==val?'selected':''}>${lab(v)}</option>`).join('');}
export function initUI(){
  fillSel('#selN',SPEEDS,S.N,v=>`${v} rpm`);fillSel('#selF',FEEDS,S.f,v=>`${v.toFixed(2)} mm/rev`);
  fillSel('#selP',PITCHES,S.pitch,v=>`P ${v} mm`);fillSel('#selR',NOSES,S.nose,v=>`r = ${v} mm`);
  fillSel('#selDD',DRILLS,S.dd,v=>`Ø${v} mm`);fillSel('#selCh',CHAMS,S.ch,v=>`C${v}`);fillSel('#selRD',REAMERS,S.rd,v=>`Ø${v} H7`);
  opgrid();updVals();
}
export function updVals(){
  $('#vN').textContent=S.N+' rpm';$('#vF').textContent=S.f.toFixed(2)+' mm/rev';$('#vP').textContent=S.pitch+' mm';
  $('#vA').textContent=S.a.toFixed(1)+' mm';$('#vT').textContent=S.taper.toFixed(1)+'°';$('#stockInfo').innerHTML=`${MAT[S.mat].name}　<b>Ø${S.D} × ${S.L}</b> mm`;$('#vR').textContent=S.nose+' mm';
  $('#vDD').textContent='Ø'+S.dd+' mm';$('#vDp').textContent=S.dp+' mm';$('#vCh').textContent='C'+S.ch;$('#vRD').textContent='Ø'+S.rd+' H7';
}
export function bind(){
  $('#tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;$$('#tabs button').forEach(x=>x.classList.toggle('on',x===b));
    S.view=b.dataset.v;$$('.view').forEach(v=>v.classList.toggle('on',v.id==='v-'+S.view));document.body.classList.toggle('cockpit-on',S.view==='sim');setHdr();if(S.view==='sim'||S.view==='parts')moveRenderer(S.view==='parts');if(S.view==='practice'&&!PR.q)nextProb();if(S.view==='quiz'&&!QZ.list)newQuiz();};
  $('#bPower').onclick=()=>{if(S.power){S.power=false;S.spindle=0;S.autoFeed=0;abortProg();log('關閉電源','info');}else{if(S.estop){msg('請先解除緊急停止。','warn');return;}S.power=true;log('開啟電源','info');}updToolbar();syncManualUI();};
  $('#bKey').onclick=()=>{if(spinning()||Math.abs(S.rpm)>0){msg('主軸旋轉中不可操作夾頭扳手！','danger');return;}S.keyIn=!S.keyIn;log(S.keyIn?'插上夾頭扳手':'取下夾頭扳手','info');updToolbar();};
  $('#bGuard').onclick=()=>{S.guard=!S.guard;if(!S.guard&&(S.spindle!==0||Math.abs(S.rpm)>0)){S.spindle=0;stopFeeds();msg('護罩被打開，安全連鎖使主軸緊急停止。','warn');}updToolbar();syncManualUI();};
  $$('[data-sp]').forEach(b=>b.onclick=()=>setSpindle(+b.dataset.sp));
  $('#bCool').onclick=()=>{S.coolant=!S.coolant;updToolbar();updReadouts();};
  $('#bLight').onclick=()=>{S.light=!S.light;updToolbar();};
  $('#bTail').onclick=()=>{if(S.running){msg('加工中不可移動尾座。','warn');return;}
    if(isTailOp()){msg(`尾座目前裝著${OPS[S.op].tn}。要頂活頂心，請先換回刀座上的車刀。`,'info');return;}
    if(!S.tail&&['face','part','bore'].includes(S.op)){msg(`${OPS[S.op].name}時不能使用尾座頂心。`,'warn');return;}
    S.tail=!S.tail;if(S.tail&&toolType()!=='bore'&&S.tx<30&&S.tz>ST.L0-14){S.tx=Math.max(S.tx,30);}log(S.tail?'尾座活頂心頂上工件':'退開尾座','info');updToolbar();updReadouts();};
  $('#bEstop').onclick=estop;
  $('#bStart').onclick=startPause;
  $('#bHome').onclick=()=>{if(S.running){msg('請先暫停。','warn');return;}abortProg();S.autoFeed=0;
    if(isTailOp()){moveTool(0,S.qh);syncManualUI();msg('鑽頭已退回（套筒縮回）。','info');return;}
    const e=endZ(),R=maxR();
    if(toolType()==='bore'){ if(S.tz<e+1) moveTool(Math.min(S.tx,minRiIn(S.tz,e)-0.6),S.tz); moveTool(S.tx,e+12); }
    else { if(S.tz<e+1) moveTool(Math.max(S.tx,R+5),S.tz); }
    const tx0=S.tx,tz0=S.tz;homeTool();const hx=S.tx,hz=S.tz;S.tx=tx0;S.tz=tz0;
    if(toolType()==='bore'){moveTool(S.tx,hz);moveTool(hx,hz);}else{moveTool(Math.max(hx,S.tx),S.tz);moveTool(Math.max(hx,S.tx),hz);moveTool(hx,hz);}
    syncManualUI();msg('刀具已退回原點。','info');};
  $('#bNew').onclick=openStock;$('#bStock').onclick=openStock;
  $('#bMeasure').onclick=measure;
  $('#bLabels').onclick=()=>{S.labels=!S.labels;updToolbar();};
  $('#bPrep').onclick=()=>{S.estop=false;S.power=true;if(S.keyIn){S.keyIn=false;}S.guard=true;if(S.mat!=='fc250')S.coolant=true;setSpindle(1);updToolbar();msg('已完成開機準備：電源開、扳手取下、護罩關、主軸正轉。','ok');};
  $('#selSim').onchange=e=>S.sim=+e.target.value;
  $('#selLang').value=LANG;
  $('#selLang').onchange=e=>{const v=e.target.value;try{localStorage.setItem('lathe-lang',v);}catch(_){}location.hash='lang-'+v;location.reload();};
  $('#bAbout').onclick=()=>openModal('#mAbout');
  $('#bRestart').onclick=()=>confirmBox('重新開始？','機台會回到關機狀態（電源關、扳手插著、護罩打開），換上新料，並清除操作紀錄與 DEMO。',restartAll);
  $('#bLogClr').onclick=()=>{$('#log').innerHTML='';resetLog();};
  $('#demoGrid').innerHTML=DEMOS.map(d=>`<button data-demo="${d.id}">${d.name}<small>${d.sub}</small></button>`).join('');
  $('#demoGrid').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(S.demo&&S.demo.d.id===b.dataset.demo)return;
    confirmBox(`DEMO：${DEMOS.find(x=>x.id===b.dataset.demo).name}`,'會換上這個成品需要的材料，並自動完成開機與全部加工步驟（約 30～60 秒）。開始嗎？',()=>demoStart(b.dataset.demo));};
  $('#taskBox').onclick=taskClick;
  $('#mTask').onclick=e=>{if(e.target.closest('[data-close]'))$('#mTask').classList.remove('on');else if(e.target.closest('#tgAgain')){$('#mTask').classList.remove('on');if(TASK)taskStart(TASK.t.id);}};
  $('#demoStop').onclick=()=>{S.demo=null;abortProg();S.autoFeed=0;syncManualUI();demoUI();msg('已停止 DEMO。','info');};
  $$('.modal [data-close]').forEach(b=>b.onclick=()=>closeModal(b));
  $$('.modal').forEach(m=>m.addEventListener('pointerdown',e=>{if(e.target===m)m.classList.remove('on');}));
  $('#mPre').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('#mD').value=b.dataset.d;$('#mL').value=b.dataset.l;};
  $('#mStockOk').onclick=()=>{const D=clamp(Math.round(+$('#mD').value||50),10,100),L=clamp(Math.round(+$('#mL').value||100),20,250);
    S.mat=$('#mMat').value;S.D=D;S.L=L;$('#mStock').classList.remove('on');newStock();updVals();updReadouts();if(R3&&R3.camMode==='pan')setCam('op');
    msg(`已裝夾新料：${MAT[S.mat].name} Ø${D} × ${L} mm。`,'ok');};
  $('#bSound').onclick=()=>{AU.on=!AU.on;if(AU.on){audioStart();AU.ctx&&AU.ctx.resume();}$('#bSound').classList.toggle('on',AU.on);};
  $('#droBtns').onclick=e=>{const b=e.target.closest('[data-d]');if(b)droKey(b.dataset.d);};
  $('#droSet').onclick=()=>droKey('xset');
  $$('.toolbar .tb,.toolbar .seg button,.toolbar .estop').forEach(b=>b.addEventListener('click',()=>clunk()));
  $('#selPaint').onchange=e=>{if(R3)applyPaint(e.target.value);};
  $('#camsel').onclick=e=>{const b=e.target.closest('button');if(b&&R3)setCam(b.dataset.cam);};
  $('#opgrid').onclick=e=>{const b=e.target.closest('button');if(b)setOp(b.dataset.op);};
  $('#selTool').onchange=e=>{S.toolMat=e.target.value;updReadouts();log(`改用${e.target.selectedOptions[0].text}`,'info');};
  $('#selN').onchange=e=>{if(spinning()||Math.abs(S.rpm)>1){msg('主軸旋轉中不可變速！請先停車再扳變速桿。','danger');e.target.value=S.N;return;}S.N=+e.target.value;updVals();updReadouts();};
  $('#selF').onchange=e=>{S.f=+e.target.value;updVals();updReadouts();};
  $('#selP').onchange=e=>{if(spinning()||Math.abs(S.rpm)>0||S.halfNut||S.hnWait||S.prog){msg('請先停止主軸及加工，並脫開半螺帽，再變更螺距。','warn');e.target.value=S.pitch;return;}S.pitch=+e.target.value;updVals();updReadouts();};
  $('#selR').onchange=e=>{S.nose=+e.target.value;updVals();updReadouts();};
  $('#selDD').onchange=e=>{const v=+e.target.value;
    if(S.op==='drill'&&(S.running||S.tz<endZ())){msg('鑽頭還在孔內！請先退出孔外，再換鑽頭。','warn');e.target.value=S.dd;return;}
    S.dd=v;if(S.op==='drill'){abortProg();tailHome();log(`換鑽頭：Ø${v} mm`,'info');}updVals();updReadouts();};
  $('#selRD').onchange=e=>{const v=+e.target.value;
    if(S.op==='ream'&&(S.running||S.tz<endZ())){msg('鉸刀還在孔內！請先退出孔外，再換鉸刀。','warn');e.target.value=S.rd;return;}
    S.rd=v;if(S.op==='ream'){abortProg();tailHome();log(`換鉸刀：Ø${v} H7`,'info');}updVals();updReadouts();};
  $('#rgDp').oninput=e=>{S.dp=+e.target.value;updVals();updReadouts();};
  $('#selCh').onchange=e=>{S.ch=+e.target.value;updVals();updReadouts();};
  $('#rgA').oninput=e=>{S.a=+e.target.value;updVals();updReadouts();};
  $('#rgT').oninput=e=>{if(S.running){e.target.value=S.taper;return;}S.taper=+e.target.value;S.cu=0;S.gap.c=0;updVals();updReadouts();};
  $('#jogZ').onclick=e=>{const b=e.target.closest('button');if(b)jog(0,+b.dataset.z);};
  $('#jogX').onclick=e=>{const b=e.target.closest('button');if(b)jog(+b.dataset.x/2*(toolType()==='bore'?-1:1),0);};
  $('#jogC').onclick=e=>{const b=e.target.closest('button');if(b)jogC(+b.dataset.c);};
  $('#selBL').onchange=e=>{S.blk=+e.target.value;for(const ax of ['z','x','c'])S.gap[ax]=clamp(S.gap[ax],0,blOf(ax));log(`背隙設定：${e.target.selectedOptions[0].text}`,'info');};
  $('#segFeed').onclick=e=>{const b=e.target.closest('button');if(b)setAutoFeed(+b.dataset.af);};
  $('#segNut').onclick=e=>{const b=e.target.closest('button');if(b)setHalfNut(+b.dataset.hn===1);};
  document.addEventListener('keydown',e=>{
    if(S.view!=='sim')return; if(e.target.matches('input,select,textarea'))return;
    const k=e.key;
    if(k===' '){e.preventDefault();startPause();}
    else if(k==='r'||k==='R'){$('#bNew').click();}
    else if(k==='l'||k==='L'){S.labels=!S.labels;updToolbar();}
    else if(k==='m'||k==='M'){measure();}
    else if(k==='Escape'){estop();}
    else if(k==='ArrowLeft'){e.preventDefault();jog(0,e.shiftKey?-0.1:-1);}
    else if(k==='ArrowRight'){e.preventDefault();jog(0,e.shiftKey?0.1:1);}
    else if(k==='ArrowUp'){e.preventDefault();jog((e.shiftKey?-1:-0.1)/2*(toolType()==='bore'?-1:1),0);}
    else if(k==='ArrowDown'){e.preventDefault();jog((e.shiftKey?1:0.1)/2*(toolType()==='bore'?-1:1),0);}
    else if(k===']'||k==='}'){e.preventDefault();jogC(e.shiftKey?0.25:0.025);}
    else if(k==='['||k==='{'){e.preventDefault();jogC(e.shiftKey?-0.25:-0.025);}
  });
}
export function jog(dx,dz){
  if(S.running){msg('自動加工中，請先暫停才能轉動手輪。','warn');return;}
  if(dz&&S.halfNut){msg('半螺帽嚙合中，縱向手輪轉不動。請先脫開半螺帽。','warn');dz=0;if(!dx)return;}
  if(S.prog){abortProg();}
  if(isTailOp()){   // 鑽孔：只有尾座套筒（Z）能動，鑽尖不超過縮回位置 S.qh
    if(dx&&!dz){msg('鑽孔時鑽頭在主軸中心線上，橫向不能動；請轉尾座手輪進給。','info');return;}
    if(dz)moveTool(0,Math.min(S.qh,Math.max(-5,S.tz+dz)));return;}
  if(dx){const d=Math.sign(dx);if(S.xDir&&d!==S.xDir)S.xFlips++;S.xDir=d;}   // 每次轉動都記錄，不會漏掉快速的換向
  const bx=blMove('x',dx),bz=blMove('z',dz);
  let nx=S.tx+bx.mv,nz=S.tz+bz.mv;
  nz=clamp(nz,-5,ST.L0+150);nx=clamp(nx,toolType()==='bore'?0.4:-1,ST.R0+70);
  const ox=S.tx,oz=S.tz;moveTool(nx,nz);
  if(dx){blSettle('x',bx.h,S.tx-ox);blHint('x',dx,bx.mv);}
  if(dz){blSettle('z',bz.h,S.tz-oz);if(S.hnWait)nutCheck();}
}
/* 小刀台手輪：d>0 為進刀（順時針），單位 mm（沿小刀台方向） */
export function jogC(d){
  if(S.running){msg('自動加工中，請先暫停才能轉動手輪。','warn');return;}
  if(isTailOp()){msg('鑽孔時用尾座手輪進給，小刀台不動。','info');return;}
  if(S.prog){abortProg();}
  const cd=compDir(),b=blMove('c',d),mv=clamp(S.cu+b.mv,-60,90)-S.cu;
  const ox=S.tx,oz=S.tz;
  const nx=clamp(S.tx+mv*cd.ux,toolType()==='bore'?0.4:-1,ST.R0+70),nz=clamp(S.tz+mv*cd.uz,-5,ST.L0+150);
  moveTool(nx,nz);
  const moved=(S.tz-oz)*cd.uz+(S.tx-ox)*cd.ux;S.cu+=moved;
  blSettle('c',b.h,moved);blHint('c',d,b.mv);
  if(Math.abs(mv)>1e-9&&Math.abs(moved)<1e-9&&S.cu+b.mv!==clamp(S.cu+b.mv,-60,90))msg('小刀台已到行程極限。','warn');
}
export function estop(){
  if(S.estop){S.estop=false;msg('已解除緊急停止。請確認安全後重新啟動主軸。','info');updToolbar();return;}
  S.estop=true;S.spindle=0;S.autoFeed=0;S.halfNut=S.hnWait=false;abortProg();syncManualUI();updToolbar();msg('緊急停止！所有動作已停止。','danger');
}
export function measure(){
  if(spinning()||S.spindle!==0||Math.abs(S.rpm)>1){msg('量測前必須先停止主軸（等主軸完全停止）！旋轉中量測非常危險。','danger');return;}
  const e=endZ();if(e<=0){msg('夾頭上沒有工件。','info');return;}
  const od=2*maxRin(e-3,e),odMin=2*minRin(0,e),odMax=2*maxR(),id=2*maxRiIn(e-3,e);
  let t=T(`游標卡尺量測：全長 ${e.toFixed(2)} mm，端部外徑 Ø${od.toFixed(2)}`);
  if(odMin<odMax-0.01) t+=T(`（最小 Ø${odMin.toFixed(2)}、最大 Ø${odMax.toFixed(2)}）`);
  if(id>0) t+=T(`，內徑 Ø${id.toFixed(2)}`);
  if(ST.th.some(v=>v>0)){let tr=0;for(let i=0;i<ST.n;i++) if(ST.th[i]>0&&ST.r[i]>tr) tr=ST.r[i]; t+=T(`，螺紋 M${(2*tr).toFixed(0)}×${ST.pitch}`);if(ST.thBad)t+=T('（已亂牙，不合格）');}
  msg(t+' mm','ok');S.meas++;   // 教學課程用來判斷「已量測」
}
