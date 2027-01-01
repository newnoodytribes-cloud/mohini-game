import { Scene, Color3, Color4 } from "@babylonjs/core";
/** Apply night fog + ACES. */ export function applyFog(scene){
  scene.clearColor=new Color4(0.03,0.05,0.09,1);
  scene.fogMode=Scene.FOGMODE_EXP2; scene.fogDensity=0.0075;
  scene.fogColor=new Color3(0.05,0.08,0.13);
  const ip=scene.imageProcessingConfiguration;
  ip.toneMappingEnabled=true; ip.toneMappingType=1; ip.exposure=1.55; ip.contrast=1.05;
}
