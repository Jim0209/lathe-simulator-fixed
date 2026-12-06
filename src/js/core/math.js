/**
 * Small math and formatting helpers.
 * Conventional Lathe Simulator · Copyright (c) 2026 Sam Lin · MIT License (see LICENSE)
 */
export const PI=Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const fmt=(v,d=2)=>Number.isFinite(v)?v.toFixed(d):'—';
export const rand=a=>a[Math.floor(Math.random()*a.length)];
