/** Pure third-person movement math (Node-testable, no Babylon). */
/** Clamp orbit pitch (camera elevation). Pure. */
export function clampPitch(p) { return Math.max(-0.12, Math.min(0.95, p)); }

/** Camera-relative move direction. input {x:strafe right, y:forward},
 * yaw: forward=(sin,cos) in xz (yaw=PI faces -z, down the road). Pure. */
export function moveVector(input, yaw) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  const rx = Math.cos(yaw), rz = -Math.sin(yaw);
  let x = fx * input.y + rx * input.x;
  let z = fz * input.y + rz * input.x;
  const d = Math.hypot(x, z);
  if (d > 1) { x /= d; z /= d; }
  return { x, z, mag: Math.min(1, d) };
}

/** Shortest-arc angle interpolation. Pure. */
export function angleLerp(a, b, t) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return a + d * Math.min(1, Math.max(0, t));
}

