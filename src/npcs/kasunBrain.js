/** Kasun utility AI: follow / wait / flee / help. Pure decision + commands. */
export const KASUN_STATES = ["follow", "wait", "flee", "help"];
/** Pick state from context. ctx={distToPlayer,distToThreat,playerDown,trust} */
export function decideKasunState(ctx) {
  const scores = {
    flee: ctx.distToThreat < 4 ? 1 - ctx.distToThreat / 4 : 0,
    help: ctx.playerDown ? 0.9 : 0,
    follow: ctx.distToPlayer > 3 ? Math.min(0.8, ctx.distToPlayer / 12) : 0,
    wait: ctx.distToPlayer <= 3 ? 0.5 : 0.1,
  };
  if ((ctx.trust ?? 0) < 0) scores.help *= 0.4; // low trust: slower to help
  return KASUN_STATES.reduce((a, b) => scores[b] > scores[a] ? b : a);
}
/** Brain driving a kasun-like {position,command(point,mode),stop}. */
export function createKasunBrain({ kasun, navgrid = null }) {
  let state = "wait", lastTarget = null;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function go(point, mode) {
    if (lastTarget && dist(lastTarget, point) < 0.75 && state === mode) return;
    lastTarget = point;
    const path = navgrid ? navgrid.findPath(kasun.position(), point) : [];
    kasun.command(path.length > 1 ? path.slice(1) : [point], mode);
  }
  return {
    get state() { return state; },
    /** ctx={playerPos:[x,z],threatPos?:[x,z],playerDown?,trust?} -> state */
    update(ctx) {
      const kp = kasun.position(), pp = ctx.playerPos;
      const next = decideKasunState({
        distToPlayer: dist(kp, pp),
        distToThreat: ctx.threatPos ? dist(kp, ctx.threatPos) : Infinity,
        playerDown: !!ctx.playerDown, trust: ctx.trust });
      state = next;
      if (next === "wait") { kasun.stop(); lastTarget = null; }
      else if (next === "flee" && ctx.threatPos) {
        const dx = kp[0] - ctx.threatPos[0], dz = kp[1] - ctx.threatPos[1];
        const d = Math.hypot(dx, dz) || 1;
        go([kp[0] + dx / d * 6, kp[1] + dz / d * 6], "flee");
      } else go([pp[0] + 1.2, pp[1] + 0.8], next); // follow/help: beside player
      return state;
    },
    dispose() { kasun.stop(); },
  };
}
