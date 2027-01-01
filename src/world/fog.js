import { Scene, Color3, Color4 } from "@babylonjs/core";
/** Night fog, no tone mapping (known-good strip). */ export function applyFog(scene){
  scene.clearColor=new Color4(0.02,0.04,0.08,1);
  scene.fogMode=Scene.FOGMODE_EXP2; scene.fogDensity=0.012; // Claude teal fog, safe at gameplay distances
  scene.fogColor=new Color3(0.03,0.07,0.08);
  const ip=scene.imageProcessingConfiguration;
  ip.toneMappingEnabled=false; ip.exposure=1.08; ip.contrast=1.12; // grade only, ACES off (black-screen safe)
}
