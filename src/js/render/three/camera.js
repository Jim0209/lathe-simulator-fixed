/**
 * Camera presets and renderer resizing.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import * as THREE from 'three';
import {$$} from '../../core/dom.js';
import {S} from '../../sim/state.js';
import {endZ} from '../../sim/workpiece.js';
import {R3} from './machine.js';
import {pixRatio,wake3D} from './power.js';
const CAMS={
  op:{p:[430,440,1300],t:[100,-110,20]},
  tool:null,
  top:{p:[150,1250,60],t:[150,-120,20]},
  work:null,
  front:{p:[180,-40,1100],t:[180,-150,0]},
  all:{p:[900,500,1900],t:[180,-380,0]}
};
export function setCam(k,instant){
  const c=R3.cam,ctl=R3.ctl;R3.camMode=k;
  $$('#camsel button').forEach(b=>b.classList.toggle('on',b.dataset.cam===k));
  if(k==='work'){const e=endZ(),c0=Math.max(20,e*0.55);c.position.set(c0+50,320,190);ctl.target.set(c0,-5,5);R3.follow=false;}
  else if(k==='tool'){const tp=new THREE.Vector3(S.tz,0,S.tx);c.position.set(S.tz+80,230,S.tx+150);ctl.target.copy(tp);R3.follow=true;}
  else{const v=CAMS[k];c.position.set(...v.p);ctl.target.set(...v.t);R3.follow=false;}
  ctl.update();wake3D();
}
export function resize3D(){
  const host=R3.renderer.domElement.parentElement;const w=host.clientWidth,h=host.clientHeight;
  if(!w||!h)return;
  const cv=R3.renderer.domElement;
  const pr=pixRatio(w,h);
  if(cv._w!==w||cv._h!==h||cv._pr!==pr){cv._pr=pr;R3.renderer.setPixelRatio(pr);R3.renderer.setSize(w,h,false);cv.style.width='100%';cv.style.height='100%';R3.cam.aspect=w/h;R3.cam.fov=w/h<1?Math.min(68,32/Math.pow(w/h,0.85)):32;R3.cam.updateProjectionMatrix();cv._w=w;cv._h=h;}
}
