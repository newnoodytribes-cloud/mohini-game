import { Scene, Color3, Color4 } from "@babylonjs/core";
/** Night fog, no tone mapping (known-good strip). */ export function applyFog(scene){
  scene.clearColor=new Color4(0.02,0.04,0.08,1);
  scene.fogMode=Scene.FOGMODE_LINEAR; scene.fogStart=8; scene.fogEnd=38; // visibility: clear 8m, silhouette ~20m, gone ~35m
  scene.fogColor=new Color3(0.03,0.05,0.09);
  const ip=scene.imageProcessingConfiguration;
  ip.toneMappingEnabled=false; ip.exposure=1.08; ip.contrast=1.12; // grade only, ACES off (black-screen safe)
}
