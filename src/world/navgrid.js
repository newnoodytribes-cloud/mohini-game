/** Grid + A* over the road area. Pure logic, no Babylon. */
export function createNavGrid({ minX = -16, maxX = 16, minZ = -60, maxZ = 26,
  cell = 1, obstacles = [] } = {}) {
  const cols = Math.floor((maxX - minX) / cell) + 1;
  const rows = Math.floor((maxZ - minZ) / cell) + 1;
  const blocked = new Uint8Array(cols * rows);
  const idx = (cx, cz) => cz * cols + cx;
  const inGrid = (cx, cz) => cx >= 0 && cz >= 0 && cx < cols && cz < rows;
  for (let cz = 0; cz < rows; cz++) for (let cx = 0; cx < cols; cx++) {
    const x = minX + cx * cell, z = minZ + cz * cell;
    if (obstacles.some(o => x >= o.min[0] && x <= o.max[0] && z >= o.min[1] && z <= o.max[1]))
      blocked[idx(cx, cz)] = 1;
  }
  /** World [x,z] -> cell [cx,cz] clamped. */
  const toCell = ([x, z]) => [
    Math.max(0, Math.min(cols - 1, Math.round((x - minX) / cell))),
    Math.max(0, Math.min(rows - 1, Math.round((z - minZ) / cell)))];
  const toWorld = ([cx, cz]) => [minX + cx * cell, minZ + cz * cell];
  const walkable = (cx, cz) => inGrid(cx, cz) && !blocked[idx(cx, cz)];
  function nearestWalkable([cx, cz]) {
    if (walkable(cx, cz)) return [cx, cz];
    for (let r = 1; r < Math.max(cols, rows); r++)
      for (let dz = -r; dz <= r; dz++) for (let dx = -r; dx <= r; dx++)
        if (walkable(cx + dx, cz + dz)) return [cx + dx, cz + dz];
    return null;
  }
  /** A* path start->goal as world [x,z] points, [] if unreachable. */
  function findPath(start, goal) {
    const s = nearestWalkable(toCell(start)), g = nearestWalkable(toCell(goal));
    if (!s || !g) return [];
    const open = [s], came = new Map(), gScore = new Map([[idx(...s), 0]]);
    const h = c => Math.hypot(c[0] - g[0], c[1] - g[1]);
    const dirs = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    while (open.length) {
      let bi = 0;
      for (let i = 1; i < open.length; i++)
        if (gScore.get(idx(...open[i])) + h(open[i]) < gScore.get(idx(...open[bi])) + h(open[bi])) bi = i;
      const cur = open.splice(bi, 1)[0];
      if (cur[0] === g[0] && cur[1] === g[1]) {
        const cells = [cur]; let k = idx(...cur);
        while (came.has(k)) { const p = came.get(k); cells.push(p); k = idx(...p); }
        return cells.reverse().map(toWorld);
      }
      for (const [dx, dz] of dirs) {
        const n = [cur[0] + dx, cur[1] + dz];
        if (!walkable(...n)) continue;
        if (dx && dz && (!walkable(cur[0] + dx, cur[1]) || !walkable(cur[0], cur[1] + dz))) continue;
        const cost = gScore.get(idx(...cur)) + Math.hypot(dx, dz);
        if (cost < (gScore.get(idx(...n)) ?? Infinity)) {
          gScore.set(idx(...n), cost); came.set(idx(...n), cur); open.push(n);
        }
      }
    }
    return [];
  }
  return { cols, rows, cell, toCell, toWorld, walkable, findPath,
    isWalkableWorld: p => walkable(...toCell(p)) };
}
