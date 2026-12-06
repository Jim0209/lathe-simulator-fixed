/**
 * Interactive lessons: step-by-step guided practice for complete beginners.
 * Each step says what to do and why, points the camera at the part, and moves on by
 * itself when the machine state shows the step is done.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import {$} from '../core/dom.js';
import {S} from '../sim/state.js';
import {hwPos} from '../sim/compound.js';
import {setCam} from '../render/three/camera.js';
import {PICK} from '../input/pointer.js';
import {clearFlash,log,msg,updNext} from '../ui/notify.js';
import {syncManualUI,updToolbar} from '../ui/controls.js';
import {confirmBox,restartAll} from '../ui/dialogs.js';
import {focusPart,showTab} from '../ui/cockpit.js';
/* ---------- 互動式教學課程 ----------
   步驟欄位：t 要做什麼（也顯示在上方提示列）、d 說明、why 為什麼、part 聚焦的零件（labels.js 的 id）、cam 視角、
   pick 點到這個 3D 零件（pointer.js 的 ia id）就完成、done(b) 依機台狀態判斷完成（b 是進入步驟時記下的基準）、
   bad(b) 回傳提醒文字。沒有 pick／done 的步驟是「看完按下一步」。 */
const zNow=()=>S.tz-(S.dro.inc?S.dro.z0:0);   // 與 DRO 的 Z 相同（課程中用直徑模式、往復台車刀）
const LESSONS=[
  {id:'l1',no:1,name:'認識車床',sub:'找到每個部位在哪裡、做什麼用',
    steps:[
      {t:'車床是做什麼的？',cam:'all',d:'車床讓工件旋轉，再用固定的車刀把多餘的材料切掉，做出圓柱、階級、錐度、螺紋、孔這類圓形的零件。',
        why:'機台現在是關機狀態，什麼都可以放心點。拖曳畫面空白處可以轉動視角，滾輪可以縮放；滑鼠移到零件上會顯示名稱。'},
      {t:'頭座：讓工件轉起來',part:'hs',d:'左邊的大箱子是頭座，裡面有主軸和變速齒輪。馬達帶動主軸，主軸再帶動夾頭和工件旋轉。'},
      {t:'點一下三爪夾頭',part:'ch',pick:'chuck',d:'夾頭裝在主軸前端，三支夾爪會同時收緊，把圓棒夾在正中心。點它會跳出選單，看看就好，點旁邊空白處就會關閉。'},
      {t:'夾頭扳手：用完一定要取下',part:'ck',d:'用扳手轉夾頭上的方孔，就能鎖緊或放鬆夾爪。',
        why:'扳手插著就開車，扳手會被高速甩出去，這是車床最常見的重大事故之一。下一課會練習正確的順序。'},
      {t:'點一下工件',part:'wk',pick:'work',d:'工件就是被夾住、要被切削的材料。點工件會用游標卡尺量測，上方提示列會顯示全長與外徑。'},
      {t:'車刀與四方刀座',part:'tp',d:'四方刀座可以同時裝四支車刀，轉一下就能換刀。車刀伸出要短，刀尖要和工件中心一樣高。'},
      {t:'往復台：帶著車刀走',part:'sd',d:'刀座下面依序是小刀台、橫向滑座和床鞍，整組叫往復台。往復台沿著床軌左右移動，車刀就跟著走。'},
      {t:'轉動縱向手輪，讓車刀左右移動',part:'aw',done:b=>Math.abs(S.tz-b.tz)>=5,
        d:'拖曳 3D 機台上的大手輪轉圈，或用畫面下方的「縱向手輪 Z」，也可以把滑鼠移到手輪上滾動滾輪。',
        why:'往復台左右移動的方向叫 Z 軸，和主軸平行，決定車多長。'},
      {t:'轉動橫向手輪，讓車刀前後移動',part:'cw',done:b=>Math.abs(S.tx-b.tx)>=0.5,
        d:'轉動往復台上的小手輪，或用畫面下方的「橫向手輪 X」。車刀會靠近或離開工件中心。',
        why:'前後移動的方向叫 X 軸，和主軸垂直，決定切多深、車出多大的直徑。'},
      {t:'點一下主軸操作桿',part:'sp',pick:'sp',d:'主軸操作桿控制主軸正轉、停止與反轉。現在沒有開電源，選了也不會轉，下一課才會開車。'},
      {t:'點一下尾座',part:'ts',pick:'tail',d:'尾座在床台右邊，可以裝頂心撐住長工件，或裝鑽頭在工件中心鑽孔。點它會跳出選單，看看就好。'},
      {t:'電氣箱與緊急停止按鈕',part:'es',d:'床腳的電氣箱有總電源、切削液和工作燈開關。紅色蘑菇頭是緊急停止按鈕。',
        why:'發生任何意外，第一個動作就是拍下緊急停止按鈕，所以每次開機前都要先確認它在哪裡。'},
      {t:'床台與床軌',part:'wy',d:'最下面的床台承載整台機器，上面的床軌是經過研磨的精密滑軌，往復台和尾座都在上面滑動。',
        why:'床軌決定車床的精度，不可以把工具、量具放在床軌上。'},
    ],
    end:'你已經認識車床的主要部位。下一課學怎麼安全地開機、停機。'},
  {id:'l2',no:2,name:'安全與開機',sub:'正確的開機、停機與緊急停止',
    steps:[
      {t:'先穿對、戴對',cam:'op',d:'戴護目鏡，穿合身的工作服並扣好袖口，長髮要綁起來。不戴手套，也不戴手錶、戒指。',
        why:'旋轉的工件會把手套、袖口、頭髮捲進去，這類事故往往一瞬間就發生。'},
      {t:'先找到緊急停止按鈕',part:'es',d:'開機前，先確認紅色緊急停止按鈕的位置。',why:'出事的時候沒有時間找，手要能直接拍到。'},
      {t:'取下夾頭扳手',part:'ck',done:()=>!S.keyIn,d:'工件已經夾好，但扳手還插在夾頭上。點夾頭上的紅色扳手把它取下。',
        why:'規矩是「扳手不離手」：夾完立刻取下，手上沒拿著扳手，才可以開車。本機有安全連鎖，扳手插著主軸不會轉，但真的車床不一定有。'},
      {t:'關上夾頭護罩',part:'gd',done:()=>S.guard,d:'點橘色透明護罩，把它放下來。',
        why:'護罩擋住飛出的切屑與切削液。它有安全連鎖：護罩沒關，主軸不能啟動；轉動中打開，主軸會立刻停止。'},
      {t:'開啟總電源',part:'el',done:()=>S.power&&!S.estop,d:'點床腳電氣箱上的紅色總電源旋鈕。數位顯示器（DRO）會亮起來。'},
      {t:'確認轉速',part:'sl',d:'轉速由頭座的變速桿決定，這一課已經設成 450 rpm。',
        why:'變速一定要在主軸完全停止時做，旋轉中扳變速桿會打壞齒輪。'},
      {t:'主軸操作桿扳到「正轉」',part:'sp',done:()=>S.spindle===1&&Math.abs(S.rpm)>50,
        d:'點護板右側的主軸操作桿選「▲ 正轉」，或按畫面下方的「▲ 正轉」。工件會慢慢加速到設定轉速。',
        why:'一般車削都用正轉，車刀的刀面朝上才切得到材料；反轉只在特殊加工時使用。'},
      {t:'站對位置，手不碰旋轉的東西',d:'站在車刀前方操作手輪，不要站在夾頭旋轉面的正前方。不要伸手去摸旋轉中的工件，也不要用手拉切屑。',
        why:'工件或夾爪如果飛出，會沿著旋轉面甩出去；切屑又燙又利，要停車後用鉤子或刷子清理。'},
      {t:'把主軸停下來',part:'sp',done:()=>S.spindle===0&&Math.abs(S.rpm)<1,d:'把主軸操作桿扳回「■ 停止」，等工件完全停下來。',
        why:'量測、換刀、清切屑、變速之前都要先停車，而且要等它完全停止，不可以用手去煞。'},
      {t:'練習按下緊急停止',part:'es',done:()=>S.estop,d:'按下紅色緊急停止按鈕，或按畫面下方的「緊急停止」。所有動作會立即停止。'},
      {t:'解除緊急停止',done:()=>!S.estop,d:'確認狀況安全後，再按一次「解除急停」。',
        why:'解除後主軸不會自己轉起來，要重新扳到正轉，這是為了避免機器突然啟動。'},
      {t:'關機：關閉總電源',part:'el',done:()=>!S.power,d:'再點一次電氣箱的總電源旋鈕把電源關掉。',
        why:'離開機台前一定要停機、斷電，別人才不會誤觸啟動。下課前還要清掉切屑、擦乾淨機台。'},
      {t:'把順序記起來',d:'開機：取下扳手 → 關護罩 → 開電源 → 主軸正轉。停機：停主軸 → 等它完全停止 → 關電源。'},
    ],
    end:'你已經會安全地開機、停機和使用緊急停止。下一課學手輪的刻度和數位顯示器。'},
  {id:'l3',no:3,name:'手輪與刻度',sub:'一格多少、直徑與半徑、背隙、DRO 歸零',
    setup:()=>{Object.assign(S,{power:true,keyIn:false,guard:true});S.dro={x0:0,z0:0,inc:false,diam:true,inch:false};},
    steps:[
      {t:'這一課不用開主軸',cam:'op',d:'電源已經開了、扳手已取下、護罩已關。這一課只轉手輪，學會看刻度和 DRO。主軸停著，車刀不會切到東西。'},
      {t:'認識數位顯示器（DRO）',part:'dr',d:'DRO 用光學尺量出車刀的實際位置。XØ 是刀尖所在位置的直徑；Z 是車刀離工件端面的距離，往夾頭方向是負的。',
        why:'畫面下方和「機台」分頁也有一樣的 DRO 讀值，看哪個都可以。'},
      {t:'縱向手輪往夾頭方向轉，讓 Z 減少 10 mm 以上',part:'aw',done:b=>S.tz<=b.tz-10,
        d:'看著 DRO 的 Z 值變小。縱向手輪轉一圈，往復台移動 25 mm。',
        bad:b=>S.tz>b.tz+5?'方向反了：Z 要變小，車刀要往左（夾頭方向）移動。':''},
      {t:'按 DRO 的「Z0」把 Z 歸零',done:()=>S.dro.inc&&Math.abs(S.dro.z0-S.tz)<0.01,
        d:'點 3D 數位顯示器螢幕下方的「Z0」鍵，或「機台」分頁的「Z 歸零」。Z 會變成 0.000。',
        why:'歸零就是「從這裡開始算」。要量移動了多少時，先在起點歸零，就不用自己相減。'},
      {t:'把車刀往夾頭方向移動到 Z −15.00',part:'aw',done:()=>S.dro.inc&&Math.abs(zNow()+15)<=0.2,
        d:'轉縱向手輪，看著 DRO 停在 −15.00 附近（誤差 0.2 mm 內）。快到的時候轉慢一點，或用滾輪一格一格轉。',
        bad:()=>zNow()<-15.5?'超過了：往回轉一點，回到 −15.00。':''},
      {t:'橫向手輪的刻度環',part:'cw',d:'橫向手輪上有刻度環，一圈 100 格。本機每格是直徑 0.05 mm：進 1 格，車刀只往中心移動 0.025 mm，但工件兩邊都被切，直徑就少了 0.05 mm。',
        why:'車床圖面標的都是直徑，所以刻度直接用直徑標示，進刀時不用再乘 2。'},
      {t:'橫向進刀 20 格，讓 XØ 減少 1.00 mm',part:'cw',done:b=>Math.abs(2*(b.tx-S.tx)-1)<=0.03,
        d:'順時針轉橫向手輪（或按「機台」分頁的「進.05」），看 DRO 的 XØ 和畫面下方的刻度格數。20 格 × 0.05 = 1.00 mm。',
        bad:b=>2*(b.tx-S.tx)>1.1?'進過頭了：把手輪往回轉一點再試。注意往回轉時刀會先停住不動，下一步就會講到原因。':2*(S.tx-b.tx)>0.5?'方向反了：順時針轉是進刀，XØ 會變小。':''},
      {t:'把 DRO 切換成半徑顯示',done:()=>!S.dro.diam,d:'點 DRO 的「R / D」鍵，或「機台」分頁的「直徑／半徑」。XØ 會變成 XR，數字剛好減半。',
        why:'切換成半徑就能看出：車刀實際移動的距離只有直徑變化的一半。'},
      {t:'切回直徑顯示',done:()=>S.dro.diam,d:'再按一次「R / D」，回到 XØ。之後的課都用直徑顯示。'},
      {t:'手輪換方向：先退 5 格，再進 5 格',part:'cw',done:b=>b.flips>=1&&b.dir<0,
        d:'先逆時針退刀，再順時針進刀，同時看 DRO 的 XØ。換方向的時候，刻度環會先空轉約 2 格，XØ 卻不動。',
        why:'這就是背隙：螺桿和螺帽之間有一點間隙，手輪換方向時要先把間隙轉完，滑台才會動。'},
      {t:'消除背隙的方法',d:'退刀退過頭時，不要只倒轉幾格回來：要多退半圈，再從進刀方向轉回刻度。永遠從同一個方向對刻度，讀數才準。',
        why:'DRO 量的是滑台的實際位置，不受背隙影響；刻度環量的是手輪，會受背隙影響。'},
    ],
    end:'你已經會轉手輪、看刻度和用 DRO 量距離。接下來可以到「任務」分頁試試「外徑車削入門」，或等下一課「轉速與進給」。'},
];
const COMING=['轉速與進給','對刀與端面車削','外徑車削','階級軸','尾座作業','錐度、螺紋、切斷','結業任務'];
const KEY='lathe-lessons';
export let LESSON=null;   // {L, i, b: 進入步驟時的基準, ok: 本步已完成, fin: 整課完成, warned}
function doneIds(){try{return new Set(JSON.parse(localStorage.getItem(KEY)||'[]'));}catch(e){return new Set();}}
function markDone(id){const s=doneIds();s.add(id);try{localStorage.setItem(KEY,JSON.stringify([...s]));}catch(e){}}
const nextBtn=nx=>`<button class="btn primary big" id="lsNext">下一課：${nx.name} →</button>`;
const step=()=>LESSON&&!LESSON.fin?LESSON.L.steps[LESSON.i]:null;
function enter(i){
  const L=LESSON;L.i=i;L.ok=false;L.warned='';
  L.b={tz:S.tz,tx:S.tx,hx:hwPos('x'),pick:PICK.n,dir:0,flips:0};
  const st=step();if(st.part)focusPart(st.part);else if(st.cam)setCam(st.cam);
  lessonUI();updNext();
}
function go(d){
  if(!LESSON)return;
  if(LESSON.fin){if(d<0){LESSON.fin=false;enter(LESSON.L.steps.length-1);}return;}
  const n=LESSON.i+d;
  if(n<0)return;
  if(n>=LESSON.L.steps.length){LESSON.fin=true;markDone(LESSON.L.id);log(`完成第 ${LESSON.L.no} 課「${LESSON.L.name}」`,'ok');lessonUI();updNext();return;}
  enter(n);
}
export function startLesson(id){
  const L=LESSONS.find(x=>x.id===id);if(!L)return;
  const run=()=>{
    restartAll();S.N=450;
    if(L.setup)L.setup();
    updToolbar();syncManualUI();clearFlash();
    LESSON={L,i:0};enter(0);showTab('lesson',false);
    log(`開始第 ${L.no} 課「${L.name}」`,'info');
  };
  if(S.demo||S.power||S.cutTime>0)confirmBox(`第 ${L.no} 課：${L.name}`,'機台會回到上課需要的狀態（換上新料、清除操作紀錄）。開始嗎？',run);
  else run();
}
export function stopLesson(){LESSON=null;lessonUI();updNext();}
/* 上方提示列：上課中顯示目前步驟 */
export function lessonStep(){
  const st=step();if(!st)return null;
  const n=LESSON.L.steps.length,t=`第 ${LESSON.L.no} 課 ${LESSON.i+1}/${n}：${st.t}`;
  if(LESSON.ok)return {cls:'ok',t:`✓ ${st.t}`};
  if(!st.pick&&!st.done)return {cls:'lesson',t,btn:'下一步',act:()=>go(1)};
  return {cls:'lesson',t,part:st.part};
}
/* 每 0.25 秒檢查目前步驟是否完成 */
function tick(){
  const st=step();if(!st||LESSON.ok)return;const b=LESSON.b;
  const hx=hwPos('x'),dh=hx-b.hx;
  if(Math.abs(dh)>1e-6){const dir=Math.sign(dh);if(b.dir&&dir!==b.dir)b.flips++;b.dir=dir;b.hx=hx;}
  const ok=st.pick?(PICK.at[st.pick]||0)>b.pick:st.done?st.done(b):false;
  if(ok){LESSON.ok=true;lessonUI();updNext();setTimeout(()=>{if(LESSON&&LESSON.ok&&step()===st)go(1);},900);return;}
  if(st.bad){const w=st.bad(b);if(w&&w!==LESSON.warned){LESSON.warned=w;msg(w,'warn');}else if(!w)LESSON.warned='';}
}
setInterval(tick,250);
/* 面板 */
const card=(L,ok)=>`<button class="lsn-card${ok?' done':''}" data-l="${L.id}"><span class="lsn-no">${ok?'✓':L.no}</span><span class="lsn-tx"><b>第 ${L.no} 課　${L.name}</b><small>${L.sub}</small></span><span class="lsn-n">${L.steps.length} 步</span></button>`;
const soon=(t,i)=>`<div class="lsn-card soon"><span class="lsn-no">${i+4}</span><span class="lsn-tx"><b>第 ${i+4} 課　${t}</b><small>製作中</small></span></div>`;
export function lessonUI(){
  const box=$('#lessonBox');if(!box)return;
  if(!LESSON){
    const done=doneIds();
    box.innerHTML=`<div class="lsn-intro"><b>從零學車床</b><p>沒碰過車床也沒關係。每一課都會一步一步帶你做：告訴你要點哪裡、為什麼這樣做，做對了會自動進到下一步。</p></div>`+
      '<div class="lsn-list">'+LESSONS.map(L=>card(L,done.has(L.id))).join('')+COMING.map(soon).join('')+'</div>';
    box.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>startLesson(b.dataset.l));
    return;
  }
  const L=LESSON.L,n=L.steps.length;
  if(LESSON.fin){
    const nx=LESSONS[LESSONS.indexOf(L)+1];
    box.innerHTML=`<div class="lsn-hd"><span>第 ${L.no} 課　${L.name}</span></div><div class="lsn-bar"><i style="width:100%"></i></div>`+
      `<div class="lsn-fin"><div class="lsn-big">✓</div><b>第 ${L.no} 課完成！</b><p>${L.end}</p></div>`+
      `<div class="lsn-btns">${nx?nextBtn(nx):''}<button class="btn" id="lsBack">◀ 上一步</button><button class="btn" id="lsList">回課程列表</button></div>`;
    if(nx)$('#lsNext').onclick=()=>startLesson(nx.id);
    $('#lsBack').onclick=()=>go(-1);$('#lsList').onclick=stopLesson;
    return;
  }
  const st=step(),act=!!(st.pick||st.done);
  const stTx=LESSON.ok?'✓ 做得好！':'⏳ 換你操作，做對了會自動進到下一步',nxTx=act?'跳過這一步':'下一步 →';
  const why=st.why?`<div class="lsn-why"><b>為什麼？</b><p>${st.why}</p></div>`:'',show=st.part?'<button class="btn" id="lsShow">📍 帶我去</button>':'';
  box.innerHTML=`<div class="lsn-hd"><span>第 ${L.no} 課　${L.name}</span><span class="lsn-cnt">${LESSON.i+1} / ${n}</span></div>`+
    `<div class="lsn-bar"><i style="width:${(LESSON.i+(LESSON.ok?1:0))/n*100}%"></i></div>`+
    `<div class="lsn-step${LESSON.ok?' ok':''}"><div class="lsn-t">${st.t}</div><p>${st.d}</p>${why}`+
    (act?`<div class="lsn-st">${stTx}</div>`:'')+`</div>`+
    `<div class="lsn-btns">${show}`+
    `<button class="btn${act?'':' primary'}" id="lsNext">${nxTx}</button>`+
    `<button class="btn" id="lsBack"${LESSON.i?'':' disabled'}>◀ 上一步</button><button class="btn" id="lsQuit">離開課程</button></div>`;
  if(st.part)$('#lsShow').onclick=()=>focusPart(st.part);
  $('#lsNext').onclick=()=>go(1);$('#lsBack').onclick=()=>go(-1);
  $('#lsQuit').onclick=()=>confirmBox('離開課程？','機台會維持現在的狀態，之後可以從課程列表重新開始。',stopLesson);
}
