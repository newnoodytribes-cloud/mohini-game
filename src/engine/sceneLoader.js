import { SceneLoader } from "@babylonjs/core";
import "@babylonjs/loaders/glTF";
/** Load character GLB, normalize 1.7m, play anim by name. */
export async function loadChar(scene,shadows,file,x,z,ry,animName){
  try{const r=await SceneLoader.ImportMeshAsync("","models/",file,scene);
    const root=r.meshes[0]; root.position.set(x,0,z); root.rotation.y=ry;
    const bb=root.getHierarchyBoundingVectors(true), h=bb.max.y-bb.min.y;
    if(h>0.1){const s=1.7/h;root.scaling.setAll(s);root.position.y=-bb.min.y*s;}
    r.meshes.forEach(m=>{m.isVisible=true;m.alwaysSelectAsActiveMesh=true;if(m.material){m.material.maxSimultaneousLights=16;m.material.backFaceCulling=false;}shadows.addShadowCaster(m);});
    const anim=r.animationGroups.find(a=>a.name.toLowerCase().includes(animName))||r.animationGroups[0];
    r.animationGroups.forEach(a=>a.stop()); anim?.start(true);
  }catch(e){console.warn("char load failed",file,e);}
}
/** Load prop glTF. */ export async function loadProp(scene,shadows,folder,file,x,z,ry=0,s=1){
  try{const r=await SceneLoader.ImportMeshAsync("",`models/${folder}/`,file,scene);
    const root=r.meshes[0]; root.position.set(x,0,z); root.rotation.y=ry; root.scaling.setAll(s);
    r.meshes.forEach(m=>{m.isVisible=true;m.alwaysSelectAsActiveMesh=true;if(m.material){m.material.maxSimultaneousLights=16;m.material.backFaceCulling=false;}shadows.addShadowCaster(m);});}catch(e){console.warn("prop",folder,e);}
}

/** Load rigged NPC GLB normalized to heightM; returns root/meshes/groups.
 * Throws on failure (NPCs are required, not optional props). */
export async function loadNpcModel(scene, shadows, file, heightM = 1.7) {
  const r = await SceneLoader.ImportMeshAsync("", "models/", file, scene);
  const root = r.meshes[0];
  const bb = root.getHierarchyBoundingVectors(true), h = bb.max.y - bb.min.y;
  if (h > 0.1) { const s = heightM / h; root.scaling.setAll(s);
    root.position.y = -bb.min.y * s; }
  r.meshes.forEach(m=>{m.isVisible=true;m.alwaysSelectAsActiveMesh=true;if(m.material){m.material.maxSimultaneousLights=16;if(m.material.emissiveColor)m.material.emissiveColor.set(0.04,0.04,0.045);}shadows.addShadowCaster(m);});
  r.animationGroups.forEach(a => a.stop());
  return { root, meshes: r.meshes, animationGroups: r.animationGroups };
}
