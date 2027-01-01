import { Scene, Color3, Color4 } from "@babylonjs/core";
/** Night fog, no tone mapping (known-good strip). */ export function applyFog(scene){
  scene.clearColor=new Color4(0.05,0.08,0.14,1);
  scene.fogMode=Scene.FOGMODE_NONE; // fog OFF test (NIM Qwen suggestion)
  scene.fogColor=new Color3(0.05,0.08,0.13);
  const ip=scene.imageProcessingConfiguration;
  ip.toneMappingEnabled=false; ip.exposure=1; ip.contrast=1;
}
