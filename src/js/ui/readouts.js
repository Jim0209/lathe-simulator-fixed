/**
 * Cutting data calculations and readouts.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {$} from '../core/dom.js';
import {PI,fmt} from '../core/math.js';
import {ETA,MAT,MOTOR_KW,OPS,SPEEDS} from '../data/catalog.js';
import {S} from '../sim/state.js';
import {ST,endZ,maxR,maxRiIn,maxRin} from '../sim/workpiece.js';
import {ctrDepth,drillTip,isTailOp,reamAllow,reamFeed,reamOut,reamVc,tailTool} from '../sim/tailstock.js';
/* ---------- 讀數 ---------- */
export function calc(){
  const m=MAT[S.mat],N=S.N,e=endZ();let R=maxR()||S.D/2,D=2*R,a=S.a,f=S.f,len,n=1;
  switch(S.op){
    case 'profile':
    case 'turn':len=Math.min(0.6*ST.L0,e-4);D=2*maxRin(e-len,e);break;
    case 'taper':len=Math.min(0.5*ST.L0,e-4)/Math.cos(S.taper*PI/180);D=2*maxRin(e-len,e);break;
    case 'face':a=Math.min(a,5);len=maxRin(e-a-1,e);D=2*len;break;
    case 'bore':D=2*((maxRiIn(0,e)||Math.max(4,ST.R0*0.4))+a);len=Math.min(0.6*ST.L0,e-4);break;
    case 'thread':f=S.pitch;a=0.6134*S.pitch;len=Math.min(0.5*ST.L0,e-6);n=Math.max(5,Math.ceil(a/0.12));D=2*maxRin(e-len,e);break;
    case 'knurl':a=0.35;len=Math.min(0.4*ST.L0,30,e-8);D=2*maxRin(e-6-len,e);break;
    case 'part':{a=3;const zp=e-Math.min(0.3*ST.L0,25,e-8)-1.5;len=maxRin(zp-2,zp+2);D=2*len;break;}
    case 'center':D=tailTool().D;a=D/2;len=ctrDepth(5);break;
    case 'drill':D=S.dd;a=D/2;len=S.dp+drillTip(D);break;
    case 'ream':D=S.rd;a=Math.max(0,reamAllow()||0);len=2*S.dp;break;
    case 'chamfer':D=2*maxRin(e-3,e);a=S.ch;len=S.ch;break;
  }
  len=Math.max(0,len);
  const tl=isTailOp()&&S.op!=='ream',Vc=PI*D*N/1000;   // 鑽孔：兩刃各切 D/2，Fc ≈ kc·f·D／4，移除率 = Vc·f·D／4
  const Fc=m.kc*f*(tl?D/4:S.op==='thread'?a/n*2.2:S.op==='knurl'?2.4:a);
  const mrr=(S.op==='thread'||S.op==='knurl')?NaN:Vc*f*(tl?D/4:a);
  const P=Fc*Vc/60000/ETA;
  const Ra=S.op==='ream'?reamOut(reamAllow()).ra:(S.op==='thread'||S.op==='knurl'||S.op==='part'||tl)?NaN:f*f/(32*(S.op==='chamfer'?0.4:S.nose))*1000;
  const t=len/(f*N)*60*n;
  const vrec=S.op==='ream'?reamVc():tl?m.vc.hss*0.9:m.vc[S.toolMat]*({thread:0.35,knurl:0.25,part:0.6}[S.op]||1);   // 鑽頭是高速鋼
  return {Vc,f,a,mrr,P,Fc,Ra,t,vrec,D,len,n};
}
const RO=[
  ['Vc','切削速度 V','m/min',1],['f','進給量 f','mm/rev',2],['a','切削深度 a','mm',2],['mrr','材料移除率','cm³/min',1],
  ['P','所需馬達功率','kW',2],['Fc','主切削力 Fc','N',0],['Ra','理論粗糙度 Ra','µm',2],['t','預估加工時間','秒',1]];
export function updReadouts(){
  const c=calc(),tl=isTailOp(),e=endZ();
  $('#readouts').innerHTML=RO.map(([k,n,u,d])=>{
    let lab=n;if(k==='f'&&S.op==='thread')lab='螺距 P';if(k==='a'&&S.op==='thread')lab='螺紋深度 h';if(k==='a'&&S.op==='part')lab='切斷刀寬';
    if(k==='a'&&tl)lab=S.op==='ream'?'鉸削裕量（半徑）':'切削深度 D/2';if(k==='a'&&S.op==='chamfer')lab='倒角 C';
    if(k==='t'&&S.op==='thread')lab=`加工時間（${c.n} 刀）`;
    const hot=(k==='P'&&c.P>MOTOR_KW)||(k==='Vc'&&c.Vc>c.vrec*1.3);
    return `<div class="ro${hot?' hot':''}"><div class="k">${lab}</div><div class="v">${fmt(c[k],d)}<span class="u">${u}</span></div></div>`;}).join('');
  $('#roNote').textContent=`${OPS[S.op].name} · ${MAT[S.mat].name} · 已切削 ${S.cutTime.toFixed(1)} 秒`;
  // 提醒
  const W=[];
  if(c.Vc>c.vrec*1.3) W.push(['w',`切削速度 ${c.Vc.toFixed(0)} m/min 高於建議值 ${c.vrec.toFixed(0)} m/min，刀具會快速磨耗或燒刀。`]);
  else if(c.Vc<c.vrec*0.45&&S.op!=='thread'&&S.op!=='knurl') W.push(['w',`切削速度偏低（建議約 ${c.vrec.toFixed(0)} m/min），容易產生積屑刃、表面粗糙。`]);
  else W.push(['g',`切削速度在建議範圍內（建議約 ${c.vrec.toFixed(0)} m/min）。`]);
  if(c.P>MOTOR_KW) W.push(['d',`所需功率 ${c.P.toFixed(1)} kW 超過馬達 ${MOTOR_KW} kW，會悶車！請減少切削深度或進給量。`]);
  const tailNeeded=['turn','thread','taper','knurl'].includes(S.op);
  if(ST.L0>3*S.D&&tailNeeded&&!S.tail) W.push(['w',`伸出長度 ${ST.L0} mm 超過直徑 3 倍，建議使用尾座活頂心支撐。`]);
  if(S.tail&&['face','part','bore'].includes(S.op)) W.push(['d',`${OPS[S.op].name}須先退開尾座。`]);
  if(S.op==='thread'&&S.N>180) W.push(['w','車螺紋宜用低轉速（約 180 rpm 以下），初學者更應放慢，以免來不及脫開半螺帽。']);
  if(S.op==='part'&&S.f>0.12) W.push(['w','切斷進給量偏大，建議 0.05～0.12 mm/rev，以免切斷刀斷裂。']);
  if(S.op==='drill'){const b=Math.round(e/ST.dz);
    if(S.dd>=14&&!(ST.r[b]>0&&ST.ri[b]>=0.2*S.dd)) W.push(['w',`Ø${S.dd} 鑽頭較大，橫刃阻力大、容易偏擺：建議先用小鑽頭（約 Ø${Math.round(S.dd*0.5)}）鑽導孔再擴孔。`]);
    if(S.f>1.6*0.015*S.dd) W.push(['w',`進給量偏大：Ø${S.dd} 鑽頭建議約 ${(0.015*S.dd).toFixed(2)} mm/rev，太大容易折斷鑽頭。`]);}
  if(S.op==='ream'){const al=reamAllow(),fr=reamFeed(S.rd);
    if(Number.isNaN(al)) W.push(['d','端面還沒有孔：先鑽中心孔，再鑽出比鉸刀小 0.1～0.3 mm 的底孔（例如 Ø10 鉸刀先鑽 Ø9.8）。']);
    else if(al<=0) W.push(['d',`孔徑已經不小於 Ø${S.rd} 鉸刀，鉸刀切不到孔壁。鉸孔不能修正鑽大、鑽歪的孔。`]);
    else if(2*al>0.4) W.push(['w',`鉸削裕量 ${(2*al).toFixed(2)} mm 太大：底孔應比鉸刀小 0.1～0.3 mm，否則孔會鉸大、孔壁粗糙。`]);
    else if(2*al<0.08) W.push(['w',`鉸削裕量 ${(2*al).toFixed(2)} mm 太小：鉸刀只會摩擦擠壓孔壁。`]);
    else W.push(['g',`鉸削裕量 ${(2*al).toFixed(2)} mm（直徑），適當。`]);
    if(S.f>1.8*fr||S.f<0.4*fr) W.push(['w',`鉸孔進給量宜約 ${fr.toFixed(2)} mm/rev（比鑽孔大）；太大或太小孔壁都會粗糙。`]);
    if(!S.coolant&&S.mat!=='fc250') W.push(['w','鉸孔要加切削油（開切削液），否則孔壁粗糙、鉸刀容易磨耗。']);}
  if(S.op==='center'&&S.f>0.1) W.push(['w','中心鑽很細，進給量宜 0.1 mm/rev 以下，以免折斷。']);
  if(S.op==='knurl'&&S.N>110) W.push(['w','壓花宜用低轉速（約 45～110 rpm）。']);
  if(Number.isFinite(c.Ra)&&c.Ra>6.3) W.push(['w',`理論粗糙度 ${c.Ra.toFixed(1)} µm 偏粗，精車可降低進給量或加大刀鼻半徑。`]);
  if(S.mat==='fc250'&&S.coolant) W.push(['w','鑄鐵一般採乾切削，切削液會與鑄鐵粉混成泥狀。']);
  $('#warns').innerHTML=W.map(([k,t])=>`<li class="${k}">${t}</li>`).join('');
  // 轉速提示
  const m=MAT[S.mat],vr=c.vrec,Nr=1000*vr/(PI*c.D);let best=SPEEDS[0];for(const s of SPEEDS) if(s<=Nr*1.05) best=s;
  $('#nHint').innerHTML=`V = πDN／1000 = π×${c.D.toFixed(1)}×${S.N}／1000 = <b>${c.Vc.toFixed(1)}</b> m/min<br>建議 V ≈ ${vr.toFixed(0)} m/min → N ≈ ${Nr.toFixed(0)} rpm，選用檔位 <b>${best}</b> rpm`;
}
