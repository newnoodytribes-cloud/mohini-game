/** World positions measured from src/world/props.js + player.js. */
export const SPAWN = { busStop: [0, 1.65, 14] }; // player.js cam start
export const TRIGGERS = {
  // bus stop group at (4.6,0,18) props.js; box covers stop + spawn area
  busStop: { min: [-3, 0, 10], max: [7, 4, 22] },
  // road walk end, before Mohini at (0,0,-16) props.js
  roadEnd: { min: [-3, 0, -12], max: [3, 4, -8] },
};
/** Point-in-AABB test. */
export function inBox(p, box) {
  return p[0] >= box.min[0] && p[0] <= box.max[0] &&
    p[1] >= box.min[1] && p[1] <= box.max[1] &&
    p[2] >= box.min[2] && p[2] <= box.max[2];
}
export const KASUN_SPAWN = [1.4, -8]; // beside player at roadEnd beat
export const KASUN_MARKER_1 = [1.2, -11.5]; // guide stop ahead, before Mohini
/** House footprints from houses.js (x,z,w,d), padded for navgrid AABBs. */
export const HOUSE_OBSTACLES = [
  { min: [-14.5, -21], max: [-7.5, -15] }, { min: [8.5, -37], max: [15.5, -31] },
  { min: [-17, -55.5], max: [-9, -48.5] }, { min: [7.5, 3], max: [14.5, 9] },
  { min: [-15.5, 19], max: [-8.5, 25] },
];
