import { MeshBuilder, TransformNode, PointLight, Vector3, Color3 } from "@babylonjs/core";
/** Village houses with warm windows. */ export function buildHouses(scene,M,mat,shadows){
  function house(x,z,ry,w=6,d=5,h=3){
    const g=new TransformNode("house",scene); g.position.set(x,0,z); g.rotation.y=ry;
    const body=MeshBuilder.CreateBox("body",{width:w,height:h,depth:d},scene);
    body.position.y=h/2; body.material=M.wall; body.parent=g; shadows.addShadowCaster(body);
    const roof=MeshBuilder.CreateCylinder("roof",{height:w+0.8,diameter:d*0.95,tessellation:3},scene);
    roof.rotation.z=Math.PI/2; roof.rotation.y=Math.PI/2; roof.position.y=h+d*0.22;
    roof.material=M.roof; roof.parent=g; shadows.addShadowCaster(roof);
    const door=MeshBuilder.CreateBox("door",{width:0.95,height:2.05,depth:0.08},scene);
    door.position.set(-w/4,1.03,d/2+0.03); door.material=M.wood; door.parent=g;
    const win=MeshBuilder.CreateBox("win",{width:0.72,height:0.85,depth:0.06},scene);
    win.position.set(w/4,1.7,d/2+0.03); win.parent=g;
    const wm=mat("winGlow",[0.05,0.04,0.03]); wm.emissiveColor=new Color3(0.62,0.38,0.14); win.material=wm;
    const lamp=new PointLight("houseLamp",new Vector3(w/4,1.7,d/2+0.7),scene);
    lamp.parent=g; lamp.diffuse=new Color3(1,0.62,0.28); lamp.intensity=6; lamp.range=9;
    return g;
  }
  house(-11,-18,0.5); house(12,-34,-0.6); house(-13,-52,0.35,7,5.5,3.3);
  house(11,6,-0.9); house(-12,22,0.8);
}
