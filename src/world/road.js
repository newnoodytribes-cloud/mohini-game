import { MeshBuilder } from "@babylonjs/core";
/** Ground, road, dirt shoulders. */ export function buildRoad(scene,M){
  const ground=MeshBuilder.CreateGround("ground",{width:160,height:220},scene);
  ground.material=M.grass; ground.receiveShadows=false;
  const road=MeshBuilder.CreateGround("road",{width:5.2,height:220},scene);
  road.position.y=0.02; road.material=M.road; road.receiveShadows=false;
  for(const s of [-1,1]){const line=MeshBuilder.CreateGround("edgeLine",{width:0.22,height:220},scene);
    line.position.set(s*2.35,0.035,0); line.material=M.paleEdge; line.receiveShadows=false;}
  for(let z=-100;z<105;z+=6){const dash=MeshBuilder.CreateGround("dash",{width:0.16,height:2.2},scene);
    dash.position.set(0,0.035,z); dash.material=M.concrete; dash.receiveShadows=false;}
  for(const s of [-1,1]){const sh=MeshBuilder.CreateGround("shoulder",{width:2.0,height:220},scene);
    sh.position.set(s*3.6,0.015,0); sh.material=M.dirt; sh.receiveShadows=false;}
}
