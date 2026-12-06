/**
 * Quiz.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {$} from '../core/dom.js';
import {box} from '../render/three/builders.js';
/* ---------- 隨堂測驗 ---------- */
const QB=[
  ['開動車床之前，夾頭扳手應如何處理？',['一定要從夾頭上取下','插著方便隨時鎖緊','放在床軌上備用','交給旁邊同學拿著'],'扳手插著開車會高速飛出，是車床最常見的重大事故原因之一。'],
  ['工件伸出夾頭的長度超過直徑幾倍時，宜以尾座頂心支撐？',['3 倍','1 倍','10 倍','不需要支撐'],'一般原則為 L > 3D 時使用頂心，以免工件振動、彎曲或甩出。'],
  ['車螺紋時，往復台是由什麼帶動？',['導螺桿與半螺帽嚙合','進刀桿','橫向手輪','尾座心軸'],'導螺桿專供車螺紋使用，半螺帽閉合後往復台每轉移動一個螺距。'],
  ['一般外徑車削的自動進給是由什麼帶動？',['進刀桿','導螺桿','主軸皮帶','尾座手輪'],'進刀桿用於一般自動進給，導螺桿保留給車螺紋以維持精度。'],
  ['車削短錐度最常用的方法是？',['偏轉複式刀座','偏置尾座','使用壓花刀','改變主軸轉速'],'短而角度大的錐度用偏轉複式刀座；長而小錐度才用尾座偏置法或錐度附件。'],
  ['以複式刀座單側進刀車削 60° 公制螺紋，刀座常偏轉約多少度？',['29.5°','45°','60°','90°'],'偏轉略小於 30°（約 29～29.5°），讓刀具主要以單側刃切削並輕修另一側。'],
  ['公式 V = πDN／1000 中，V 的單位為？',['m/min','mm/rev','rpm','mm/min'],'D 以 mm、N 以 rpm 代入，除以 1000 得到 m/min。'],
  ['主軸轉速的變換應在何時進行？',['主軸完全停止後','主軸高速旋轉時','切削中','任何時候皆可'],'齒輪變速箱在旋轉中變速會打壞齒輪。'],
  ['其他條件不變，加大刀鼻半徑 r，理論表面粗糙度會？',['變小（較光滑）','變大（較粗）','不變','先變大後變小'],'Ra ≈ f²／(32r)，r 增大則 Ra 減小，但過大容易振刀。'],
  ['其他條件不變，進給量加倍，理論粗糙度 Ra 會變為原來的幾倍？',['4 倍','2 倍','1/2 倍','不變'],'Ra 與 f² 成正比，f 加倍則 Ra 變為 4 倍。'],
  ['用游標卡尺量測工件應在何時進行？',['主軸停止後','主軸低速旋轉時','切削進行中','任何時候'],'旋轉中量測會被工件捲入或損壞量具。'],
  ['清除車床上的切屑應使用？',['毛刷或切屑鉤','戴手套用手撥','用嘴吹','壓縮空氣對著人吹'],'切屑鋒利且高溫，必須用工具清除。'],
  ['操作車床時，下列何者是錯誤的？',['戴棉紗手套操作旋轉中的車床','戴護目鏡','長髮束起','袖口扣好'],'手套容易被旋轉工件或切屑捲入，造成嚴重傷害。'],
  ['牙標（螺紋指示器）的功用是？',['指示半螺帽嚙合時機，避免亂牙','量測螺紋外徑','顯示主軸轉速','指示切削液流量'],'依牙標刻度在正確時機閉合半螺帽，每刀才會車在同一螺紋槽。'],
  ['橫向刻度環每格為半徑 0.02 mm，欲將直徑車小 1 mm，應進刀幾格？',['25 格','50 格','10 格','100 格'],'直徑小 1 mm → 半徑進 0.5 mm，0.5／0.02 = 25 格。'],
  ['車削灰鑄鐵時，通常採用？',['乾切削','大量水溶性切削液','煤油','切削油'],'鑄鐵含石墨有自潤性，切屑呈粉狀，一般乾切削。'],
  ['壓花加工時，主軸轉速應如何選擇？',['低轉速','高轉速','與精車相同','越快越好'],'壓花是擠壓成形，需低速、大進給並充分潤滑。'],
  ['用於擴大工件內孔尺寸的車刀稱為？',['搪孔刀（內孔車刀）','切斷刀','壓花刀','螺紋車刀'],'搪孔刀伸入預鑽孔內車削內徑。'],
  ['車床規格中的「旋徑」是指？',['床台上能迴轉的最大工件直徑','主軸最高轉速','兩頂心間距離','馬達功率'],'旋徑（Swing over bed）代表可加工的最大直徑。'],
  ['切斷工件時，車刀刀尖高度應？',['與工件中心等高','高於中心 2 mm','低於中心 2 mm','沒有關係'],'刀尖不等高會在中心留下凸台，甚至使切斷刀斷裂。'],
  ['半螺帽與自動進給桿能否同時接合？',['不可以，機構設有互鎖','可以，進給會加倍','可以，沒有影響','只有反轉時可以'],'兩者同時接合會損壞護裙內的機構，因此設有互鎖。']
];
export const QZ={list:null,i:0,res:[]};
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
export function newQuiz(){QZ.list=shuffle(QB).slice(0,5);QZ.i=0;QZ.res=[];showQ();}
function showQ(){
  const box=$('#quizBox');
  if(QZ.i>=QZ.list.length){const sc=QZ.res.filter(r=>r.ok).length;
    box.innerHTML=`<h2>測驗完成！ <span class="score" style="margin-left:auto">${sc} / ${QZ.list.length}</span></h2>
    <p>${sc===5?'全對，非常好！':sc>=3?'表現不錯，看看錯的題目再複習一下。':'建議先到「認識車床」複習各部位與安全守則。'}</p>
    <table class="t"><tr><th>#</th><th>題目</th><th>結果</th></tr>${QZ.res.map((r,i)=>`<tr><td>${i+1}</td><td>${r.q}</td><td style="color:${r.ok?'#2f6b55':'#c62f2a'};font-weight:700">${r.ok?'✓ 正確':'✗ 錯誤'}</td></tr>`).join('')}</table>
    <div style="margin-top:14px"><button class="big" id="qNew">再測一次</button></div>`;
    $('#qNew').onclick=newQuiz;return;}
  const [q,opts,ex]=QZ.list[QZ.i],correct=opts[0],sh=shuffle(opts);
  box.innerHTML=`<h2>隨堂測驗 <span style="margin-left:auto;font-weight:400;color:var(--muted);font-size:13px">第 ${QZ.i+1} / ${QZ.list.length} 題</span></h2>
    <div class="prob">${q}</div><div class="opts">${sh.map(o=>`<button data-ok="${o===correct?1:0}">${o}</button>`).join('')}</div><div class="fb" id="qFb"></div>
    <div style="margin-top:12px;display:none" id="qNx"><button class="big">${QZ.i+1<QZ.list.length?'下一題':'看結果'}</button></div>`;
  box.querySelectorAll('.opts button').forEach(b=>b.onclick=()=>{
    const ok=b.dataset.ok==='1';box.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(x.dataset.ok==='1')x.classList.add('right');});
    if(!ok)b.classList.add('wrong');QZ.res.push({q,ok});
    const fb=$('#qFb');fb.className='fb '+(ok?'ok':'no');fb.innerHTML=(ok?'<b>答對了！</b> ':'<b>答錯了。</b> ')+ex;
    $('#qNx').style.display='block';$('#qNx button').onclick=()=>{QZ.i++;showQ();};});
}
