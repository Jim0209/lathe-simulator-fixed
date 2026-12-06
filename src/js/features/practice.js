/**
 * Calculation practice problems.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {$} from '../core/dom.js';
import {PI,rand} from '../core/math.js';
import {MAT} from '../data/catalog.js';
/* ---------- 計算練習 ---------- */
export const PR={q:null,score:0,total:0,answered:false};
export const r2=v=>Math.round(v*100)/100;
const PGEN=[
  ()=>{const D=rand([20,25,30,32,40,45,50,60,80]),N=rand([180,280,450,710,1120]),A=PI*D*N/1000;
    return {type:'切削速度',q:`以主軸轉速 <b>${N} rpm</b> 車削直徑 <b>Ø${D} mm</b> 的圓棒，切削速度 V 為多少 m/min？`,unit:'m/min',ans:A,
      sol:[`V = πDN ／ 1000`,`&nbsp;&nbsp;= π × ${D} × ${N} ／ 1000`,`&nbsp;&nbsp;= <b>${r2(A)} m/min</b>`]};},
  ()=>{const m=rand(Object.values(MAT)),V=rand([20,25,30,60,90,100,120,150]),D=rand([20,25,30,40,50,60]),A=1000*V/(PI*D);
    return {type:'主軸轉速',q:`車削 <b>Ø${D} mm</b> 工件，欲以切削速度 <b>${V} m/min</b> 加工，主軸轉速 N 應為多少 rpm？`,unit:'rpm',ans:A,
      sol:[`N = 1000V ／ (πD)`,`&nbsp;&nbsp;= 1000 × ${V} ／ (π × ${D})`,`&nbsp;&nbsp;= <b>${r2(A)} rpm</b>`,`實際應選用車床上不超過此值的最接近檔位。`]};},
  ()=>{const L=rand([40,60,80,100,120,150]),f=rand([0.1,0.15,0.2,0.25,0.3]),N=rand([280,450,710]),A=L/(f*N);
    return {type:'加工時間',q:`外徑車削長度 <b>${L} mm</b>，進給量 <b>${f} mm/rev</b>，主軸轉速 <b>${N} rpm</b>，車一刀需幾分鐘？`,unit:'min',ans:A,
      sol:[`每分鐘進給 F = f × N = ${f} × ${N} = ${r2(f*N)} mm/min`,`T = L ／ F = ${L} ／ ${r2(f*N)}`,`&nbsp;&nbsp;= <b>${r2(A)} min</b>（約 ${r2(A*60)} 秒）`]};},
  ()=>{const D=rand([30,40,50,60]),N=rand([280,450,710]),f=rand([0.1,0.2,0.3]),a=rand([1,1.5,2,3]),V=PI*D*N/1000,A=V*f*a;
    return {type:'材料移除率',q:`以 N = <b>${N} rpm</b> 車削 <b>Ø${D} mm</b> 工件，進給 <b>${f} mm/rev</b>、切削深度 <b>${a} mm</b>，材料移除率為多少 cm³/min？`,unit:'cm³/min',ans:A,
      sol:[`V = πDN／1000 = π×${D}×${N}／1000 = ${r2(V)} m/min`,`MRR = V × f × a`,`&nbsp;&nbsp;= ${r2(V)} × ${f} × ${a}`,`&nbsp;&nbsp;= <b>${r2(A)} cm³/min</b>（m/min × mm × mm = cm³/min）`]};},
  ()=>{const f=rand([0.1,0.15,0.2,0.25,0.3]),r=rand([0.4,0.8,1.2]),A=f*f/(32*r)*1000;
    return {type:'表面粗糙度',q:`進給量 <b>${f} mm/rev</b>、刀鼻半徑 <b>${r} mm</b>，理論表面粗糙度 Ra 約為多少 µm？`,unit:'µm',ans:A,
      sol:[`Ra ≈ f² ／ (32r)`,`&nbsp;&nbsp;= ${f}² ／ (32 × ${r}) = ${(f*f/(32*r)).toFixed(5)} mm`,`&nbsp;&nbsp;= <b>${r2(A)} µm</b>`]};},
  ()=>{const D=rand([30,36,40,50]),d=D-rand([4,6,8,10]),l=rand([20,25,30,40]),A=Math.atan((D-d)/(2*l))*180/PI;
    return {type:'錐度（複式刀座角度）',q:`錐度工件大徑 <b>Ø${D}</b>、小徑 <b>Ø${d}</b>、錐長 <b>${l} mm</b>，複式刀座應偏轉幾度？`,unit:'度',ans:A,
      sol:[`tan α = (D − d) ／ (2ℓ)`,`&nbsp;&nbsp;= (${D} − ${d}) ／ (2 × ${l}) = ${((D-d)/(2*l)).toFixed(4)}`,`α = tan⁻¹(${((D-d)/(2*l)).toFixed(4)}) = <b>${r2(A)}°</b>`]};},
  ()=>{const div=rand([0.02,0.05]),D0=rand([40,45,50]),dd=rand([0.5,1,1.2,1.5,2]),A=dd/(div*2);
    return {type:'刻度環',q:`橫向刻度環每格進刀量為<b>半徑 ${div} mm</b>，欲將 <b>Ø${D0}</b> 車成 <b>Ø${(D0-dd).toFixed(1)}</b>，應進刀幾格？`,unit:'格',ans:A,
      sol:[`直徑要減少 ${dd} mm → 半徑方向需進刀 ${dd}／2 = ${dd/2} mm`,`格數 = ${dd/2} ／ ${div}`,`&nbsp;&nbsp;= <b>${r2(A)} 格</b>`]};},
  ()=>{const m=rand([MAT.s45c,MAT.s20c,MAT.al6061,MAT.fc250]),a=rand([1,2,3]),f=rand([0.1,0.2,0.3]),V=rand([60,100,120,150]),Fc=m.kc*a*f,A=Fc*V/60000;
    return {type:'切削功率',q:`車削${m.name}（比切削力 k<sub>c</sub> = <b>${m.kc} N/mm²</b>），切深 <b>${a} mm</b>、進給 <b>${f} mm/rev</b>、切削速度 <b>${V} m/min</b>，切削功率為多少 kW？`,unit:'kW',ans:A,
      sol:[`Fc = k<sub>c</sub> × a × f = ${m.kc} × ${a} × ${f} = ${r2(Fc)} N`,`P = Fc × V ／ 60000`,`&nbsp;&nbsp;= ${r2(Fc)} × ${V} ／ 60000`,`&nbsp;&nbsp;= <b>${r2(A)} kW</b>（馬達需再除以機械效率）`]};},
  ()=>{const P=rand([1,1.25,1.5,1.75,2,2.5,3]),A=0.6134*P;
    return {type:'螺紋深度',q:`車削公制外螺紋，螺距 <b>P = ${P} mm</b>，螺紋深度（單邊）h 約為多少 mm？`,unit:'mm',ans:A,
      sol:[`公制外螺紋深度 h ≈ 0.6134 P`,`&nbsp;&nbsp;= 0.6134 × ${P}`,`&nbsp;&nbsp;= <b>${r2(A)} mm</b>`]};}
];
export function nextProb(){PR.q=rand(PGEN)();PR.answered=false;$('#pType').textContent='題型：'+PR.q.type;$('#pQ').innerHTML=PR.q.q;$('#pUnit').textContent=PR.q.unit;
  $('#pIn').value='';$('#pFb').className='fb';$('#pSolBox').style.display='none';$('#pSolBox').innerHTML=PR.q.sol.join('<br>');$('#pIn').focus();}
function checkProb(){const v=parseFloat($('#pIn').value);if(!Number.isFinite(v)){$('#pFb').className='fb no';$('#pFb').textContent='請輸入數字答案。';return;}
  const ok=Math.abs(v-PR.q.ans)<=Math.abs(PR.q.ans)*0.02+0.005;
  if(!PR.answered){PR.total++;if(ok)PR.score++;PR.answered=true;}
  $('#pScore').textContent=`得分：${PR.score} / ${PR.total}`;
  $('#pFb').className='fb '+(ok?'ok':'no');$('#pFb').innerHTML=ok?`答對了！正確答案 ${r2(PR.q.ans)} ${PR.q.unit}`:`不正確。正確答案約為 <b>${r2(PR.q.ans)} ${PR.q.unit}</b>，可點「看詳解」。`;}
$('#pCheck').onclick=checkProb;$('#pNext').onclick=nextProb;$('#pSol').onclick=()=>{$('#pSolBox').style.display='block';};
$('#pIn').addEventListener('keydown',e=>{if(e.key==='Enter')checkProb();});
