import { Engine, Scene, Vector3, HemisphericLight, DirectionalLight, Color3, ShadowGenerator } from "@babylonjs/core";
import { applyFog } from "../world/fog.js";
/** Create engine/scene/lights. */ export function createEngine(canvas){
  const engine=new Engine(canvas,true); const scene=new Scene(engine); applyFog(scene);
  const moon=new DirectionalLight("moon",new Vector3(-0.4,-1,0.35),scene);
  moon.intensity=1.35; moon.diffuse=new Color3(0.55,0.68,1);
  const hemi=new HemisphericLight("hemi",new Vector3(0,1,0),scene);
  hemi.intensity=0.9; hemi.diffuse=new Color3(0.42,0.55,0.75); hemi.groundColor=new Color3(0.16,0.20,0.14);
  const shadows=new ShadowGenerator(1024,moon); shadows.useBlurExponentialShadowMap=true;
  return {engine,scene,shadows,moon,dispose:()=>{scene.dispose();engine.dispose();}};
}
