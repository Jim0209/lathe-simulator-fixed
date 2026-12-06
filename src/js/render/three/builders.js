/**
 * three.js mesh builders: materials, primitives, handwheels, levers, textures, static mesh merging.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {T} from '../../i18n/i18n.js';
import {PI} from '../../core/math.js';
import {r2} from '../../features/practice.js';
export const IA=[]; // 可互動物件
export function std(c,m=0.1,r=0.5,ex={}){return new THREE.MeshStandardMaterial(Object.assign({color:c,metalness:m,roughness:r},ex));}
export function addMesh(parent,g,m,x=0,y=0,z=0,shadow=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;parent.add(o);return o;}
export function box(parent,m,x0,x1,y0,y1,z0,z1,rad=0){
  const w=x1-x0,h=y1-y0,d=z1-z0;
  const g=rad>0?new RoundedBoxGeometry(w,h,d,3,Math.min(rad,w/2-0.05,h/2-0.05,d/2-0.05)):new THREE.BoxGeometry(w,h,d);
  return addMesh(parent,g,m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
}
export function cylX(p,m,x0,x1,r,y=0,z=0,seg=32,r2){const g=new THREE.CylinderGeometry(r2??r,r,x1-x0,seg);g.rotateZ(-PI/2);return addMesh(p,g,m,(x0+x1)/2,y,z);}
export function cylY(p,m,y0,y1,r,x=0,z=0,seg=24,r2){const g=new THREE.CylinderGeometry(r2??r,r,y1-y0,seg);return addMesh(p,g,m,x,(y0+y1)/2,z);}
export function cylZ(p,m,z0,z1,r,x=0,y=0,seg=32,r2){const g=new THREE.CylinderGeometry(r,r2??r,z1-z0,seg);g.rotateX(PI/2);return addMesh(p,g,m,x,y,(z0+z1)/2);}
export function sph(p,m,r,x,y,z){return addMesh(p,new THREE.SphereGeometry(r,20,14),m,x,y,z);}
export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;}
export function plate(p,tex,w,h,x,y,z,ry=0){const m=new THREE.MeshStandardMaterial({map:tex,metalness:0.3,roughness:0.5});const o=addMesh(p,new THREE.PlaneGeometry(w,h),m,x,y,z,false);o.rotation.y=ry;return o;}
export function setIA(obj,id,name,hint){obj.userData.ia={id,name,hint};IA.push(obj);return obj;}
export function handwheel(R,M){
  const g=new THREE.Group();
  addMesh(g,new THREE.TorusGeometry(R,5.5,12,56),M.wheel);
  const hub=new THREE.CylinderGeometry(15,19,26,24);hub.rotateX(PI/2);addMesh(g,hub,M.wheel,0,0,4);
  for(let k=0;k<3;k++){const a=k*2*PI/3+PI/2,sp=addMesh(g,new THREE.BoxGeometry(R-16,9,6),M.wheel,Math.cos(a)*(R/2+5),Math.sin(a)*(R/2+5),0);sp.rotation.z=a;}
  const cr=new THREE.CylinderGeometry(3.5,3.5,22,12);cr.rotateX(PI/2);addMesh(g,cr,M.steel,R-2,0,10);
  const kn=new THREE.CylinderGeometry(7,8.5,40,18);kn.rotateX(PI/2);addMesh(g,kn,M.knob,R-2,0,40);
  return g;
}
export function leverZ(len,M,knob){const g=new THREE.Group();cylZ(g,M.steel,0,len,4,0,0,12);sph(g,knob||M.knob,10,0,0,len+6);return g;}
export function leverY(len,M,knob){const g=new THREE.Group();cylY(g,M.steel,0,len,4,0,0,12);sph(g,knob||M.knob,10,0,len+6,0);return g;}
export function dialTex(n,label){return canvasTex(1024,64,(g,w,h)=>{g.fillStyle='#d9dde0';g.fillRect(0,0,w,h);g.fillStyle='#1d2328';g.font='bold 22px IBM Plex Mono,monospace';g.textAlign='center';
  for(let i=0;i<n;i++){const x=(i+0.5)/n*w;const L=i%10===0?28:i%5===0?20:12;g.fillRect(x-1,0,2,L);if(i%10===0)g.fillText(String(i),x,h-8);} });}
export function tdTex(m){return canvasTex(256,256,(g)=>{g.fillStyle='#f0d77a';g.beginPath();g.arc(128,128,124,0,7);g.fill();g.fillStyle='#222';g.textAlign='center';g.textBaseline='middle';
  const T=4*m;for(let k=0;k<T;k++){const a=k/T*2*PI-PI/2,big=k%m===0,L=big?34:16,w=big?7:3;g.save();g.translate(128,128);g.rotate(a+PI/2);g.fillRect(-w/2,-122,w,L);g.restore();
    if(big){g.font='bold 46px IBM Plex Mono,monospace';g.fillText(String(k/m+1),128+Math.cos(a)*66,128+Math.sin(a)*66);}}
  g.beginPath();g.arc(128,128,10,0,7);g.fill();});}
/* 省繪圖次數：同一群組內不動、材質相同的零件合併成一個網格（keep 內的零件會被程式移動或換材質，不合併） */
export function mergeStatic(root,keep){
  root.traverse(grp=>{
    if(keep.has(grp))return;
    const by=new Map();
    for(const o of grp.children){
      if(!o.isMesh||o.isInstancedMesh||keep.has(o)||o.userData.ia||Array.isArray(o.material)||o.children.length)continue;
      const k=o.material.uuid+(o.castShadow?'1':'0')+(o.receiveShadow?'1':'0');
      if(!by.has(k))by.set(k,[]);by.get(k).push(o);
    }
    for(const list of by.values()){
      if(list.length<2)continue;
      const gs=list.map(o=>{o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
        for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a);
        g.clearGroups();g.applyMatrix4(o.matrix);return g;});
      const mg=mergeGeometries(gs);gs.forEach(g=>g.dispose());if(!mg)continue;
      const m=new THREE.Mesh(mg,list[0].material);m.castShadow=list[0].castShadow;m.receiveShadow=list[0].receiveShadow;
      list.forEach(o=>{grp.remove(o);o.geometry.dispose();});grp.add(m);
    }
  });
}
export function hash(a,b){const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s);}
