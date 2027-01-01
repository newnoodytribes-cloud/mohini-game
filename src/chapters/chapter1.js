import { TRIGGERS, KASUN_SPAWN, KASUN_MARKER_1 } from "../config/world.js";
/** Chapter 1 part A: bus stop intro -> road walk -> first cry line.
 * ctx = { flags, dialogue, runner, kasun, mohini, choice, possession, effects } */
export async function runChapter1(ctx) {
  const { flags, dialogue, runner, kasun, mohini, choice } = ctx;
  if (kasun && !flags.get("ch1_kasun_joined")) { kasun.spawn(1.4, 15.2, Math.PI); flags.set("ch1_kasun_joined", true); }
  if (!flags.get("ch1_bus_intro_done")) {
    await dialogue.playLine("ch1_bus_01");
    await dialogue.playLine("ch1_bus_02");
    flags.set("ch1_bus_intro_done", true);
  }
  await runner.waitOutBox(TRIGGERS.busStop);
  flags.set("ch1_road_started", true);
  await runner.waitInBox(TRIGGERS.roadEnd);
  await dialogue.playLine("ch1_road_01");
  flags.set("ch1_road_reached", true);
  if (kasun && !flags.get("ch1_kasun_at_marker")) {
    if (Math.hypot(kasun.position()[0], kasun.position()[2] + 8) > 14) kasun.spawn(KASUN_SPAWN[0], KASUN_SPAWN[1]);
    await dialogue.playLine("ch1_road_02");
    await kasun.guideTo(KASUN_MARKER_1);
    flags.set("ch1_kasun_at_marker", true);
  }
  if (mohini && choice && !flags.get("ch1_mohini_choice")) {
    mohini.reveal(0, -16, 0);
    flags.set("ch1_mohini_seen", true);
    await mohini.walkTo([0, -13]);
    await dialogue.playLine("ch1_mohini_ask");
    await dialogue.playLine("ch1_kasun_warn");
    const si = dialogue.getLang() === "si";
    const picked = await choice.ask([
      { id: "help", label: si ? "දරුවා අල්ලගන්නවා" : "Hold the baby" },
      { id: "refuse", label: si ? "බෑ කියලා යනවා" : "Refuse and walk away" },
      { id: "question", label: si ? "කවුද කියලා අහනවා" : "Ask who she is" },
    ]);
    flags.set("ch1_mohini_choice", picked);
    await dialogue.playLine("ch1_choice_" + picked);
    if (ctx.possession) ctx.possession.applyChoice(picked, flags, ctx.effects);
    mohini.vanish();
    await dialogue.playLine("ch1_end");
    flags.set("ch1_done", true);
  }
}
