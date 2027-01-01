import { Engine, Scene, Vector3, HemisphericLight, DirectionalLight, Color3 } from "@babylonjs/core";
import { applyFog } from "../world/fog.js";
/** Create engine/scene/lights. */ export function createEngine(canvas){
  const engine=new Engine(canvas,true); const scene=new Scene(engine); applyFog(scene);
  const moon=new DirectionalLight("moon",new Vector3(-0.4,-1,0.35),scene);
  moon.intensity=0.45; moon.diffuse=new Color3(0.45,0.62,0.72);
  const hemi=new HemisphericLight("hemi",new Vector3(0,1,0),scene);
  hemi.intensity=0.6; hemi.diffuse=new Color3(0.20,0.30,0.34); hemi.groundColor=new Color3(0.03,0.05,0.05); // Claude night grade
  const shadows={addShadowCaster(){},dispose(){}}; // shadows OFF: known-good strip
  return {engine,scene,shadows,moon,dispose:()=>{scene.dispose();engine.dispose();}};
}
