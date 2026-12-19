import { describe, expect, it } from "vitest";
import atlas from "@/components/common/kingfisherAtlas.json";
import { animationPose, restingPose, KINGFISHER_STATES, KINGFISHER_STATE_POSES } from "@/components/common/kingfisherAnimation";

describe("approved kingfisher behaviour", () => {
  it("retains 58 prepared frames but excludes the four abrupt front-facing turns from playback", () => {
    expect(Object.keys(atlas)).toHaveLength(58);
    const assigned = new Set(Object.values(KINGFISHER_STATE_POSES).flat());
    expect(Object.keys(atlas).filter(pose => !assigned.has(pose))).toEqual(["turn-left-01", "turn-left-02", "turn-right-01", "turn-right-02"]);
    expect(KINGFISHER_STATES).toHaveLength(9);
  });
  it("plays all ten flight frames and wraps to the first without skipping", () => {
    expect(Array.from({ length: 10 }, (_, i) => animationPose("FLYING", i * 50))).toEqual(KINGFISHER_STATE_POSES.FLYING);
    expect(animationPose("FLYING", 500)).toBe("flying-01");
  });
  it.each(["TURNING_LEFT", "TURNING_RIGHT"] as const)("plays only six side-facing frames across the existing turn duration for %s", state => {
    const prefix = state === "TURNING_LEFT" ? "turn-left" : "turn-right";
    expect(Array.from({ length: 6 }, (_, i) => animationPose(state, i * 520 / 6 + 1))).toEqual(Array.from({ length: 6 }, (_, i) => `${prefix}-0${i + 3}`));
    expect(animationPose(state, 520)).toBe(`${prefix}-08`);
  });
  it("keeps the same wing cycle during hovering without an unmatched opening picture", () => {
    expect(Array.from({ length: 10 }, (_, i) => animationPose("HOVERING", i * 50))).toEqual(KINGFISHER_STATE_POSES.FLYING);
  });
  it("blinks briefly then returns to a calm posture", () => {
    expect(restingPose(3000)).toBe("sleep-eyes-closed");
    expect(restingPose(3120)).toBe("idle-standing");
  });
  it("dives beak-first without reinstating the rejected spiral", () => {
    expect(KINGFISHER_STATE_POSES.DIVING).toEqual(["search-flight", "head-down", "vertical-dive", "water-entry"]);
  });
  it("extends feet before sitting and returning to idle", () => {
    expect(animationPose("LANDING", 360)).toBe("landing-touchdown");
    expect(animationPose("LANDING", 540)).toBe("sit-perched");
    expect(animationPose("LANDING", 720)).toBe("idle-return");
  });
});