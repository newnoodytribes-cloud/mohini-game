/** Clamp value. */ export const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
/** Linear interpolate. */ export const lerp=(a,b,t)=>a+(b-a)*t;
/** Frame-rate independent damp. */ export const damp=(a,b,l,dt)=>lerp(a,b,1-Math.exp(-l*dt));
