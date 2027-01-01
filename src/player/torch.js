import { SpotLight, Vector3, Color3 } from "@babylonjs/core";
/** Phone torch held by Sahan (third person), F toggles.
 * player = {chest(), forward()} from createPlayer. */
export function createTorch(scene, player) {
  const torch = new SpotLight("torch", player.chest(), new Vector3(0, 0, -1),
    Math.PI / 4.2, 2, scene);
  torch.diffuse = new Color3(1, 0.88, 0.7); torch.intensity = 55; torch.range = 26;
  let on = true;
  const kd = e => { if (e.code === "KeyF") { on = !on; torch.intensity = on ? 55 : 0; } };
  addEventListener("keydown", kd);
  return {
    light: torch,
    toggle() { on = !on; torch.intensity = on ? 55 : 0; },
    update() {
      const f = player.forward();
      const c = player.chest();
      torch.position.set(c.x + f.x * 0.35, c.y, c.z + f.z * 0.35);
      torch.direction.set(f.x, -0.12, f.z);
    },
    dispose() { removeEventListener("keydown", kd); torch.dispose(); },
  };
}
