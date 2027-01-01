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
  // Glimpse: Mohini far ahead in fog, gone when looked at (45m->2m pacing).
  if (mohini && !flags.get("ch1_glimpse_done")) {
    mohini.reveal(0, -34, 0); ctx.effects?.silence?.();
    await new Promise(r => setTimeout(r, 2200)); mohini.vanish();
    await dialogue.playLine("ch1_glimpse"); flags.set("ch1_glimpse_done", true);
  }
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
    const askChoice = (opts) => choice.ask(opts);
    let picked = await askChoice([
      { id: "help", label: si ? "දරුවා අල්ලගන්නවා" : "Hold the baby" },
      { id: "refuse", label: si ? "බෑ කියලා යනවා" : "Refuse and walk away" },
      { id: "question", label: si ? "කවුද කියලා අහනවා" : "Ask who she is" },
    ]);
    if (picked === "question") {
      flags.set("ch1_asked_name", true);
      await dialogue.playLine("ch1_choice_question");
      await dialogue.playLine("ch1_lore_01");
      ctx.effects?.bell?.();
      await dialogue.playLine("ch1_lore_02");
      picked = await askChoice([
        { id: "help", label: si ? "දරුවා අල්ලගන්නවා" : "Hold the baby" },
        { id: "refuse", label: si ? "බෑ කියලා යනවා" : "Refuse and walk away" },
      ]);
    }
    flags.set("ch1_mohini_choice", picked);
    await dialogue.playLine("ch1_choice_" + picked);
    if (ctx.possession) ctx.possession.applyChoice(picked, flags, ctx.effects);
    if (picked === "help") {
      // Baby taken: weight slows Sahan, cry rises, warmth then horror.
      mohini.setCry?.(0); ctx.effects?.silence?.(); // cry stops the instant taken
      await new Promise(r => setTimeout(r, 1600));
      ctx.player?.setSpeedScale?.(0.55); // unnatural weight
      ctx.effects?.babyCry?.(); // cry resumes from empty cloth
      await dialogue.playLine("ch1_bundle");
      await dialogue.playLine("ch1_help_after");
      ctx.effects?.drone?.();
      await mohini.flickerGhost?.(800); // smile flickers ghost, then normal
      ctx.effects?.sting?.();
      mohini.vanish();
      await dialogue.playLine("ch1_end"); // cold hand (take branch only)
    } else {
      // Refused: Mohini angry, ghost flicker + chase scare.
      mohini.setMood?.("gentle"); mohini.setCry?.(0.6); ctx.effects?.babyCry?.(); ctx.effects?.silence?.();
      await dialogue.playLine("ch1_refuse_after");
      await mohini.flickerGhost?.(1200);
      ctx.effects?.sting?.();
      const pp = ctx.player?.position?.() || [0, 0, -10];
      mohini.vanish();
      await new Promise(r => setTimeout(r, 1800));
      ctx.effects?.babyCry?.(); // cry follows them
      // Bundle reappears roadside ahead of them (refuse branch only).
      ctx.effects?.bundleAt?.(pp[0] + 2.2, pp[2] - 7);
      await dialogue.playLine("ch1_refuse_bundle");
      mohini.reveal(pp[0] + 1.5, pp[2] + 6, Math.PI); // closer than before, behind
      await new Promise(r => setTimeout(r, 2400));
      mohini.vanish();
      await dialogue.playLine("ch1_refuse_end");
    }
    // Chapter end: walk 40m on, bus lights + cry from empty bus, title card.
    flags.set("ch1_walk_to_bus", true);
    // Guaranteed end: 18m travelled OR reaching z<=-34 OR 45s timeout
    // (40m was near the z=-58 clamp from choice z~-13, often unreachable).
    const startPos = ctx.player?.position?.() || [0, 0, -13];
    let travelled = 0, lastPos = startPos;
    await Promise.race([
      runner.waitUntil((p) => {
        travelled += Math.hypot(p[0] - lastPos[0], p[2] - lastPos[2]); lastPos = p;
        return travelled >= 18 || p[2] <= -34;
      }),
      runner.waitSeconds(45),
    ]);
    ctx.effects?.babyCry?.();
    await dialogue.playLine("ch1_chapter_end");
    await ctx.effects?.chapterEnd?.();
    flags.set("ch1_done", true);
    ctx.effects?.saveNow?.();
  }
}
