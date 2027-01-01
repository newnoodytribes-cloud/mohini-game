/** Scare set — registered on the director, fired ONLY through it
 * (budget/telegraph rules live there). Hooks injected from main:
 * { spatial, getPlayerPos, flickerLamp(i), apparition(), doorCreak() }
 * Each scare telegraphs 1-2s (sound/light cue) before the beat. */
export function registerScares(director, hooks) {
  const { spatial, getPlayerPos } = hooks;
  const delay = (s, fn) => setTimeout(fn, s * 1000);
  /** Lamp dies/flickers hard for ~2s (hook owns the light). */
  director.register("lamp_flicker", ({ rng }) => {
    hooks.flickerLamp?.(Math.floor(rng.range(0, 5)));
  });
  /** Spatial sting from a random side of the player (seeded rng). */
  director.register("spatial_sting", ({ rng }) => {
    if (!spatial || !getPlayerPos) return;
    const p = getPlayerPos();
    const side = rng.next() > 0.5 ? 1 : -1;
    spatial.playAt("sting", [p[0] + side * rng.range(3, 6), 1.6, p[2] + rng.range(-4, 2)],
      { bus: "scare", volume: 0.8 });
  });
  /** Baby cry echo, then Mohini apparition at torch edge, then gone. */
  director.register("apparition", () => {
    if (spatial && getPlayerPos) {
      const p = getPlayerPos();
      spatial.playAt("baby_cry", [p[0], 1.4, p[2] - 14], { bus: "scare", volume: 0.6, refDistance: 3 });
    }
    delay(1.4, () => hooks.apparition?.());
  });
  /** Door creak from nearest house side + door movement hook. */
  director.register("door_creak", ({ rng }) => {
    if (spatial && getPlayerPos) {
      const p = getPlayerPos();
      const side = rng.next() > 0.5 ? 1 : -1;
      spatial.playAt("door_creak", [side * 9, 1.5, p[2] + rng.range(-6, 6)],
        { bus: "sfx", volume: 0.9, refDistance: 2 });
    }
    delay(0.8, () => hooks.doorCreak?.());
  });
  return director.names;
}
