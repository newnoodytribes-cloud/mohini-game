import { MeshBuilder, TransformNode, PointLight, SpotLight, Color3, Matrix, Quaternion, Vector3, SceneLoader, StandardMaterial, DynamicTexture, Mesh } from "@babylonjs/core";
import { loadProp } from "../engine/sceneLoader.js";
/** Stylized trees by tsaryk (itch.io, LOD1 GLBs, thin-instanced,
 * night-tinted) + Poly Haven CC0 grass, bus stop, shrine, lamps.
 * Returns lamp lights (main.js flickers them, base intensity 26). */
export function buildProps(scene,M,mat,shadows){
  let seed=11; const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const treeSpots=[];
  for(let z=26;z>-84;z-=3.6)for(const s of [-1,1]){
    if(rnd()<0.08)continue;
    treeSpots.push([s*(6.8+rnd()*3.2),z+rnd()*2.4,1.5+rnd()*1.5,rnd()*6.28]); // near
    if(rnd()<0.85)treeSpots.push([s*(11+rnd()*4.5),z-1.8+rnd()*2.6,2.0+rnd()*1.7,rnd()*6.28]); // mid
    if(rnd()<0.9)treeSpots.push([s*(17+rnd()*7),z-3+rnd()*3,2.6+rnd()*1.9,rnd()*6.28]); // far silhouette
  }
  // tsaryk stylized trees are already 10-14m tall: scale ~0.75-1.15.
  const foliageMat=new StandardMaterial("foliage",scene);
  foliageMat.diffuseColor=new Color3(0.05,0.22,0.20); // deep teal-green, no pale cone look foliageMat.specularColor=new Color3(0,0,0);
  foliageMat.emissiveColor=new Color3(0,0,0); foliageMat.ambientColor=new Color3(0,0,0);
  foliageMat.backFaceCulling=false;
  const treeFiles=["stylized_tree0.glb","stylized_tree2.glb","stylized_tree3.glb"];
  treeFiles.forEach((file,fi)=>{
    const spots=treeSpots.filter((_,i)=>i%3===fi);
    SceneLoader.ImportMeshAsync("","models/",file,scene).then(r=>{
      const mats=spots.map(([x,z,sc,ry])=>{const k=0.30+sc*0.20;
        return Matrix.Compose(new Vector3(k,k*(0.92+rnd()*0.2),k),
          Quaternion.RotationAxis(Vector3.Up(),ry),new Vector3(x,0.15,z));});
      r.meshes.forEach(m=>{ if(!m.getTotalVertices())return;
        if(/stem/i.test(m.name))m.material=M.trunk; // bark had no material
        else { m.useVertexColors=true; m.material=foliageMat; } // Claude: Standard, white diffuse x vertex colors
        
        m.isVisible=true; m.alwaysSelectAsActiveMesh=true;
        m.thinInstanceAdd(mats); m.thinInstanceRefreshBoundingInfo(true);
        shadows.addShadowCaster(m); });
    }).catch(e=>console.warn("tree",file,e));
  });

  // RESTORED island_tree (Poly Haven CC0) mixed between stylized trees.
  const islandSpots=[];
  for(let z=24;z>-82;z-=5.2)for(const s of [-1,1]){
    islandSpots.push([s*(8.5+rnd()*4),z+rnd()*3,1.7+rnd()*1.2,rnd()*6.28]);
    if(rnd()<0.6)islandSpots.push([s*(14+rnd()*6),z-2.4+rnd()*3,2.2+rnd()*1.4,rnd()*6.28]);
  }
  SceneLoader.ImportMeshAsync("","models/","island_tree.glb",scene).then(r=>{
    const mats=islandSpots.map(([x,z,sc,ry])=>Matrix.Compose(new Vector3(sc,sc*(0.92+rnd()*0.25),sc),
      Quaternion.RotationAxis(Vector3.Up(),ry),new Vector3(x,-0.05,z)));
    r.meshes.forEach(m=>{ if(!m.getTotalVertices())return;
      if(m.material){m.material.backFaceCulling=false;
        if(m.material.albedoColor)m.material.albedoColor=new Color3(0.30,0.45,0.36);
        if(m.material.emissiveColor)m.material.emissiveColor=new Color3(0.002,0.005,0.003);}
      m.isVisible=true;m.alwaysSelectAsActiveMesh=true;
      m.thinInstanceAdd(mats);m.thinInstanceRefreshBoundingInfo(true);shadows.addShadowCaster(m);});
  }).catch(e=>console.warn("island_tree",e));
  // Shrine ritual props: dewa kannaluwa + copper bell (Tripo game GLBs).
  const loadGlbAt=(file,x,y,z,ry,targetH)=>{
    SceneLoader.ImportMeshAsync("","models/",file,scene).then(r=>{
      const root=r.meshes[0];const bb=root.getHierarchyBoundingVectors(true);
      const h=bb.max.y-bb.min.y;const sc=h>0.01?targetH/h:1;
      root.scaling.setAll(sc);root.rotationQuaternion=null;root.rotation.y=ry;
      root.position.set(x,y-bb.min.y*sc,z);
      r.meshes.forEach(m=>{m.isVisible=true;m.alwaysSelectAsActiveMesh=true;
        if(m.material)m.material.backFaceCulling=false;shadows.addShadowCaster(m);});
    }).catch(e=>console.warn(file,e));};
  loadGlbAt("dewa-kannaluwa-game.glb",-4.5,1.15,7.5,0.55,0.85);
  loadGlbAt("copper-bell-game.glb",-3.9,0.55,6.6,0.3,0.5);
  loadGlbAt("copper-bell-game.glb",-5.1,0.55,8.4,-0.4,0.42);

  // Village props (Poly Haven CC0, Blender GLB): barrels, brass pots, dead trunks.
  for(const [x,z,r] of [[5.6,8,0.4],[-5.8,-2,1.2],[5.7,-16,2.1],[-5.6,-28,0.8],[5.8,-40,1.6]])
    loadGlbAt("barrel_01.glb",x,0,z,r,0.95);
  for(const [x,z,r] of [[-4.2,5.8,0],[4.9,-6,1],[-5.0,-18,2],[5.1,-32,0.5]])
    loadGlbAt("brass_pot_01.glb",x,0,z,r,0.55);
  // Bamboo fence both sides (procedural posts+rails, village rubber-estate edge).
  for(let z=20;z>-66;z-=4)for(const sd of [-1,1]){
    if(Math.abs(z-8)<4&&sd<0)continue; // shrine gap
    for(let i=0;i<4;i++){const post=MeshBuilder.CreateCylinder("fencePost",{height:1.05,diameter:0.07},scene);
      post.position.set(sd*5.9,0.52,z-i);post.material=M.wood;}
    for(const hy of [0.45,0.85]){const rail=MeshBuilder.CreateCylinder("fenceRail",{height:4,diameter:0.05},scene);
      rail.position.set(sd*5.9,hy,z-1.5);rail.rotation.x=Math.PI/2;rail.material=M.wood;}
  }
  // Village well (stone ring + posts + roof) right side.
  const well=new TransformNode("well",scene);well.position.set(7.2,0,-20);
  const ring=MeshBuilder.CreateCylinder("wellRing",{height:0.8,diameterTop:1.5,diameterBottom:1.65},scene);
  ring.position.y=0.4;ring.material=M.concrete;ring.parent=well;
  for(const px of [-0.8,0.8]){const post=MeshBuilder.CreateCylinder("wellPost",{height:2.1,diameter:0.1},scene);
    post.position.set(px,1.05,0);post.material=M.wood;post.parent=well;}
  const wroof=MeshBuilder.CreateBox("wellRoof",{width:2.2,height:0.08,depth:1.6},scene);
  wroof.position.y=2.15;wroof.rotation.z=0.12;wroof.material=M.roof;wroof.parent=well;
  // Hand cart left side: bed + 2 big wheels + handles.
  const cart=new TransformNode("cart",scene);cart.position.set(-6.4,0,-34);cart.rotation.y=0.5;
  const bed=MeshBuilder.CreateBox("cartBed",{width:1.5,height:0.12,depth:2.4},scene);
  bed.position.y=0.85;bed.material=M.wood;bed.parent=cart;
  for(const px of [-0.85,0.85]){const wheel=MeshBuilder.CreateCylinder("cartWheel",{height:0.09,diameter:1.15},scene);
    wheel.position.set(px,0.58,0);wheel.rotation.z=Math.PI/2;wheel.material=M.trunk;wheel.parent=cart;}
  for(const px of [-0.55,0.55]){const handle=MeshBuilder.CreateCylinder("cartHandle",{height:1.6,diameter:0.06},scene);
    handle.position.set(px,0.65,1.8);handle.rotation.x=1.1;handle.material=M.wood;handle.parent=cart;}
  // Fireflies / mist motes (skill: particles, pooled points, no extra light).
  const ffMat=mat("firefly",[0,0,0]);ffMat.emissiveColor=new Color3(0.55,0.75,0.25);ffMat.disableLighting=true;ffMat.fogEnabled=false;
  for(let i=0;i<70;i++){const ff=MeshBuilder.CreateSphere("firefly",{diameter:0.045,segments:4},scene);
    ff.position.set((rnd()-0.5)*16,0.5+rnd()*2.2,20-rnd()*85);ff.material=ffMat;ff.isPickable=false;}
  const grassSpots=[];
  for(let z=22;z>-78;z-=2.2)for(const s of [-1,1]){
    if(rnd()<0.12)continue;
    grassSpots.push([s*(4.6+rnd()*2.2),z+rnd()*1.8,0.9+rnd()*0.9,rnd()*6.28]);
    if(rnd()<0.6)grassSpots.push([s*(6.2+rnd()*2.4),z-1+rnd()*1.8,1.1+rnd()*1.0,rnd()*6.28]);
  }
  SceneLoader.ImportMeshAsync("","models/","grass.glb",scene).then(r=>{
    r.meshes.forEach(m=>{ if(!m.getTotalVertices())return;
      const off=m.position.clone(); m.position.set(0,0,0);
      const mats=grassSpots.map(([x,z,sc,ry])=>Matrix.Compose(
        new Vector3(sc,sc,sc),Quaternion.RotationAxis(Vector3.Up(),ry),
        new Vector3(x+off.x*sc,0,z)));
      if(m.material){m.material.backFaceCulling=false; m.useVertexColors=true; if(m.material.albedoColor)m.material.albedoColor=new Color3(0.32,0.42,0.32); if(m.material.emissiveColor)m.material.emissiveColor=new Color3(0.002,0.006,0.003);}
      m.isVisible=true; m.alwaysSelectAsActiveMesh=true;
      m.thinInstanceAdd(mats); m.thinInstanceRefreshBoundingInfo(true); });
  }).catch(e=>console.warn("grass",e));
  const g=new TransformNode("busStop",scene); g.position.set(4.6,0,11); g.rotation.y=-Math.PI/2;
  for(const px of [-1.7,1.7]){const post=MeshBuilder.CreateCylinder("post",{height:2.6,diameter:0.14},scene);
    post.position.set(px,1.3,0); post.material=M.metal; post.parent=g; shadows.addShadowCaster(post);}
  const roof=MeshBuilder.CreateBox("bsRoof",{width:4.2,height:0.1,depth:1.9},scene);
  roof.position.y=2.65; roof.rotation.x=0.08; roof.material=M.roof; roof.parent=g; shadows.addShadowCaster(roof);
  const back=MeshBuilder.CreateBox("bsBack",{width:4.0,height:1.5,depth:0.06},scene);
  back.position.set(0,1.25,-0.85); back.material=M.wood; back.parent=g;
  const bench=MeshBuilder.CreateBox("bench",{width:3.4,height:0.09,depth:0.45},scene);
  bench.position.y=0.55; bench.material=M.wood; bench.parent=g;
  const sign=MeshBuilder.CreateBox("sign",{width:0.7,height:0.95,depth:0.05},scene);
  sign.position.set(2.4,1.7,0); sign.material=mat("sign",[0.10,0.22,0.45]); sign.parent=g;
  const bsLight=new SpotLight("busStopLight",new Vector3(3.9,2.6,11),new Vector3(0,-1,0),Math.PI/5,2,scene);
  bsLight.diffuse=new Color3(1,0.68,0.38); bsLight.intensity=14; bsLight.range=10;
  const sh=new TransformNode("shrine",scene); sh.position.set(-4.5,0,7.5); sh.scaling.setAll(1.35); sh.rotation.y=0.55;
  [[1.6,0.18],[1.25,0.5],[0.95,0.82]].forEach(([w,y],i)=>{
    const step=MeshBuilder.CreateBox("shStep"+i,{width:w,height:0.34,depth:w},scene);
    step.position.y=y; step.material=M.shrineWhite; step.parent=sh; shadows.addShadowCaster(step);});
  for(const [px,pz] of [[-0.36,-0.36],[0.36,-0.36],[-0.36,0.36],[0.36,0.36]]){
    const pil=MeshBuilder.CreateCylinder("shPil",{height:0.9,diameter:0.1},scene);
    pil.position.set(px,1.45,pz); pil.material=M.shrineWhite; pil.parent=sh;}
  const shRoof=MeshBuilder.CreateCylinder("shRoof",{height:0.7,diameterTop:0.05,diameterBottom:1.5,tessellation:4},scene);
  shRoof.position.y=2.25; shRoof.rotation.y=Math.PI/4; shRoof.material=M.roof; shRoof.parent=sh;
  const statue=MeshBuilder.CreateCylinder("statue",{height:0.62,diameterTop:0.16,diameterBottom:0.3,tessellation:8},scene);
  statue.position.y=1.3; statue.material=M.concrete; statue.parent=sh;
  const lampLights=[];
  for(const [x,z] of [[-3.6,10],[3.6,-8],[-3.6,-26],[3.6,-44],[-3.6,-62]]){
    const pole=MeshBuilder.CreateCylinder("pole",{height:5.6,diameterTop:0.14,diameterBottom:0.22},scene);
    pole.position.set(x,2.8,z); pole.material=M.metal; shadows.addShadowCaster(pole);
    const arm=MeshBuilder.CreateBox("arm",{width:1.4,height:0.1,depth:0.1},scene);
    arm.position.set(x-Math.sign(x)*0.65,5.58,z); arm.material=M.metal;
    const head=MeshBuilder.CreateBox("lampHead",{width:0.66,height:0.18,depth:0.32},scene);
    head.position.set(x-Math.sign(x)*1.3,5.6,z); head.material=M.metal;
    const bulb=MeshBuilder.CreateBox("bulb",{width:0.5,height:0.06,depth:0.24},scene);
    bulb.position.set(x-Math.sign(x)*1.3,5.49,z);
    const bm=mat("bulb",[0.2,0.12,0.03]); bm.emissiveColor=new Color3(0.85,0.45,0.16); bulb.material=bm;
  }

  // Lamp glow: additive billboard sprites, no extra lights.
  const glowTex=new DynamicTexture("lampGlowTex",{width:128,height:128},scene,false);
  { const ctx=glowTex.getContext(); const gr=ctx.createRadialGradient(64,64,2,64,64,64);
    gr.addColorStop(0,"rgba(255,180,100,0.45)"); gr.addColorStop(0.35,"rgba(255,150,60,0.14)");
    gr.addColorStop(1,"rgba(255,140,50,0)"); ctx.fillStyle=gr; ctx.fillRect(0,0,128,128); glowTex.update(); }
  const glowMat=new StandardMaterial("lampGlow",scene);
  glowMat.emissiveTexture=glowTex; glowMat.opacityTexture=glowTex;
  glowMat.disableLighting=true; glowMat.backFaceCulling=false;
  glowMat.alpha=0.32; glowMat.disableDepthWrite=true; glowMat.alphaMode=Mesh.ALPHA_ADD; glowMat.fogEnabled=false;
  for(const [x,z] of [[-3.6,10],[3.6,-8],[-3.6,-26],[3.6,-44],[-3.6,-62],[3.9,11]]){
    const sp=MeshBuilder.CreatePlane("lampGlowSprite",{size:x===3.9?1.0:1.5},scene);
    sp.position.set(x===3.9?x:x-Math.sign(x)*1.3, x===3.9?2.3:5.45, z);
    sp.material=glowMat; sp.billboardMode=Mesh.BILLBOARDMODE_ALL; sp.isPickable=false; }
  const moonDisc=MeshBuilder.CreateSphere("moonDisc",{diameter:9,segments:24},scene);
  moonDisc.position.set(7,27,-115); moonDisc.isPickable=false;
  const mm=mat("moonMat",[0,0,0]); mm.emissiveColor=new Color3(1.15,1.22,1.45);
  mm.disableLighting=true; mm.fogEnabled=false; moonDisc.material=mm;
  const moonGlow=MeshBuilder.CreatePlane("moonGlow",{size:30},scene);
  moonGlow.position.copyFrom(moonDisc.position);
  const mgm=glowMat.clone("moonGlowMat"); mgm.emissiveColor=new Color3(0.45,0.55,0.9); mgm.alpha=0.55;
  moonGlow.material=mgm;
  moonGlow.billboardMode=Mesh.BILLBOARDMODE_ALL; moonGlow.isPickable=false;
  loadProp(scene,shadows,"painted_wooden_bench","painted_wooden_bench_1k.gltf",4.6,15.5,-Math.PI/2);
  loadProp(scene,shadows,"brass_diya_lantern","brass_diya_lantern_1k.gltf",-4.7,6.4,0,1.4);
  loadProp(scene,shadows,"brass_diya_lantern","brass_diya_lantern_1k.gltf",-8.2,-14.5,0,1.4);
  for(const [x,z,r,s] of [[-5.2,-4,1,1.6],[5.4,-20,3,1.9],[-5.4,13,2,1.4],
      [5.3,2,0.5,1.5],[-5.3,-34,2.4,1.8],[5.5,-48,1.2,1.6]])
    loadProp(scene,shadows,"fern_02","fern_02_1k.gltf",x,z,r,s);
  for(const [x,z,r,s] of [[-4.9,17,1,1.3],[5.0,14,2.5,1.4],[-5.1,-9,0.4,1.5],[5.2,-27,1.8,1.6],[-5.0,-42,2.9,1.5],[5.1,20,0.9,1.2]])
    loadProp(scene,shadows,"fern_02","fern_02_1k.gltf",x,z,r,s);
  loadProp(scene,shadows,"boulder_01","boulder_01_1k.gltf",-5.4,-30,0,1.2);
  loadProp(scene,shadows,"boulder_01","boulder_01_1k.gltf",5.6,-12,2,0.9);
  loadProp(scene,shadows,"boulder_01","boulder_01_1k.gltf",-5.8,18,4,0.8);
  for(const [x,z,r] of [[-5.6,-18,0.7],[5.7,-38,-0.5],[-5.5,-52,1.2]]){
    const log=MeshBuilder.CreateCylinder("fallenLog",{height:3.2,diameter:0.42},scene);
    log.position.set(x,0.21,z); log.rotation.z=Math.PI/2; log.rotation.y=r;
    log.material=M.trunk; shadows.addShadowCaster(log);}

  for(let z=18;z>-70;z-=8)for(const s of [-1,1]){
    loadProp(scene,shadows,"boulder_01","boulder_01_1k.gltf",s*(5.4+rnd()*1.2),z+rnd()*3,rnd()*6,0.6+rnd()*0.9);
    loadProp(scene,shadows,"fern_02","fern_02_1k.gltf",s*(5.0+rnd()),z-3+rnd()*2,rnd()*6,1.3+rnd()*0.8);
    const stump=MeshBuilder.CreateCylinder("stump",{height:0.55,diameterTop:0.55,diameterBottom:0.7},scene);
    stump.position.set(s*(5.8+rnd()*1.5),0.27,z-5+rnd()*2);stump.material=M.trunk;shadows.addShadowCaster(stump);
    const lg=MeshBuilder.CreateCylinder("log",{height:2.6+rnd()*1.4,diameter:0.36},scene);
    lg.position.set(s*(5.6+rnd()),0.18,z-6.5+rnd()*2);lg.rotation.z=Math.PI/2;lg.rotation.y=rnd()*3;lg.material=M.trunk;shadows.addShadowCaster(lg);
  }
  loadProp(scene,shadows,"painted_wooden_bench","painted_wooden_bench_1k.gltf",-4.8,-6,Math.PI/2);
  loadProp(scene,shadows,"brass_diya_lantern","brass_diya_lantern_1k.gltf",4.7,-18,0,1.4);

  // Ground mist sheets (procedural, additive faint, fogEnabled false).
  const mistMat=new StandardMaterial("mist",scene);
  mistMat.emissiveTexture=glowTex;mistMat.opacityTexture=glowTex;mistMat.disableLighting=true;
  mistMat.alpha=0.07;mistMat.disableDepthWrite=true;mistMat.alphaMode=Mesh.ALPHA_ADD;mistMat.backFaceCulling=false;mistMat.fogEnabled=false;
  for(let z=14;z>-70;z-=9){const mist=MeshBuilder.CreateGround("mist",{width:15,height:7},scene);
    mist.position.set((rnd()-0.5)*3,0.35+rnd()*0.4,z);mist.material=mistMat;mist.isPickable=false;}
  // Warm amber light pools on ground under lamps/shrine/bus stop.
  const poolMat=new StandardMaterial("warmPool",scene);
  poolMat.emissiveTexture=glowTex;poolMat.opacityTexture=glowTex;poolMat.disableLighting=true;
  poolMat.alpha=0.15;poolMat.disableDepthWrite=true; poolMat.alphaMode=Mesh.ALPHA_ADD;poolMat.backFaceCulling=false;poolMat.fogEnabled=false;
  for(const [x,z,d] of [[-2.3,10,4.5],[2.3,-8,4.5],[-2.3,-26,4.5],[2.3,-44,4.5],[-2.3,-62,4.5],[3.9,11,4],[-4.7,7.5,3]]){
    const pool=MeshBuilder.CreateGround("warmPool",{width:d,height:d},scene);
    pool.position.set(x,0.045,z);pool.material=poolMat;pool.isPickable=false;}
  // Stars.
  const starMat=mat("star",[0,0,0]);starMat.emissiveColor=new Color3(0.8,0.87,1);starMat.disableLighting=true;starMat.fogEnabled=false;
  for(let i=0;i<220;i++){const st=MeshBuilder.CreateSphere("star",{diameter:0.14+rnd()*0.22,segments:4},scene);
    st.position.set((rnd()-0.5)*170,24+rnd()*62,-118-rnd()*25);
    st.material=starMat;st.isPickable=false;}
  // Bus headlights at road end, hidden until chapter-end beat.
  const busLights=[];
  for(const x of [-0.9,0.9]){
    const hl=MeshBuilder.CreateSphere("busHeadlight",{diameter:0.42,segments:12},scene);
    hl.position.set(x,1.05,-64); const hm=mat("busLight",[0,0,0]);
    hm.emissiveColor=new Color3(1.4,1.15,0.7); hm.disableLighting=true; hm.fogEnabled=false;
    hl.material=hm; hl.isPickable=false; hl.setEnabled(false); busLights.push(hl);
    const gl=MeshBuilder.CreatePlane("busGlow",{size:3.2},scene);
    gl.position.set(x,1.05,-63.8); gl.material=glowMat;
    gl.billboardMode=Mesh.BILLBOARDMODE_ALL; gl.isPickable=false; gl.setEnabled(false); busLights.push(gl);
  }
  return { lampLights, busLights };
}
