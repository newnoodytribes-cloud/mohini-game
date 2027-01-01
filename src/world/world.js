import { StandardMaterial, Texture, Color3 } from "@babylonjs/core";
import { buildRoad } from "./road.js";
import { buildHouses } from "./houses.js";
import { buildProps } from "./props.js";
/** Materials + assemble world. Returns {lampLights}. */
export function buildWorld(scene,shadows){
  function mat(name,rgb,rough=0.95){const m=new StandardMaterial(name,scene);
    m.diffuseColor=new Color3(...rgb); m.specularColor=new Color3(0,0,0);
    m.roughness=rough; m.ambientColor=new Color3(0.22,0.26,0.32); return m;}
scene.ambientColor=new Color3(0,0,0); // NIM Qwen: ambient black
  function pbr(name,folder,file,u=8,v=8){const m=new StandardMaterial(name,scene);
    const base=`textures/${folder}/${file}`;
    m.diffuseTexture=new Texture(`${base}_diff_1k.jpg`,scene);
    m.specularColor=new Color3(0,0,0);
    m.ambientColor=new Color3(0.22,0.26,0.32); m.backFaceCulling=false;
    for(const t of [m.diffuseTexture]){t.uScale=u;t.vScale=v;}
    return m;}
  const M={road:pbr("road","asphalt_02","asphalt_02",2,60),
    dirt:pbr("dirt","brown_mud_leaves_01","brown_mud_leaves_01",2,60),
    grass:pbr("grass","grass_ground","grass_ground",40,40),
    trunk:pbr("trunk","bark_brown_01","bark_brown_01",1,3),
    paleEdge:mat("paleEdge",[0.42,0.40,0.33]), shrineWhite:mat("shrineWhite",[0.5,0.49,0.45]), wall:pbr("wall","clay_plaster","clay_plaster",3,2),
    roof:pbr("roof","clay_roof_tiles","clay_roof_tiles",4,3),
    wood:pbr("wood","dark_wooden_planks","dark_wooden_planks",2,2),
    concrete:mat("concrete",[0.32,0.32,0.34]), metal:mat("metal",[0.12,0.13,0.15],0.6)};
  M.road.diffuseColor=new Color3(0.62,0.66,0.74); M.grass.diffuseColor=new Color3(0.30,0.46,0.28); M.dirt.diffuseColor=new Color3(0.42,0.34,0.24); M.trunk.diffuseColor=new Color3(0.4,0.32,0.24); M.wall.diffuseColor=new Color3(0.55,0.5,0.42); M.roof.diffuseColor=new Color3(0.45,0.3,0.24); M.wood.diffuseColor=new Color3(0.45,0.34,0.24);
  M.road.emissiveColor=new Color3(0.008,0.009,0.011); M.grass.emissiveColor=new Color3(0.004,0.009,0.004); M.dirt.emissiveColor=new Color3(0.009,0.007,0.004);
  buildRoad(scene,M); buildHouses(scene,M,mat,shadows);
  const lampLights=buildProps(scene,M,mat,shadows);
  return {lampLights};
}
