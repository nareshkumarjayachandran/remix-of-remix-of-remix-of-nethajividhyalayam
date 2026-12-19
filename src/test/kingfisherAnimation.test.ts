import { describe, expect, it } from "vitest";
import atlas from "@/components/common/kingfisherAtlas.json";
import { animationPose, restingPose, KINGFISHER_STATES, KINGFISHER_STATE_POSES } from "@/components/common/kingfisherAnimation";

describe("approved kingfisher behaviour", () => {
  it("assigns every one of the 58 prepared frames to a suitable state", () => {
    expect(Object.keys(atlas)).toHaveLength(58);
    const assigned = new Set(Object.values(KINGFISHER_STATE_POSES).flat());
    expect(Object.keys(atlas).filter(pose => !assigned.has(pose))).toEqual([]);
    expect(KINGFISHER_STATES).toHaveLength(9);
  });
  it("plays the legacy atlas forward only without reversing frames", () => {
    expect(Array.from({ length: 10 }, (_, i) => animationPose("FLYING", i * 50))).toEqual(KINGFISHER_STATE_POSES.FLYING);
    expect(animationPose("FLYING", 500)).toBe("flying-01");
    expect(animationPose("FLYING", 850)).toBe("flying-08");
    expect(animationPose("FLYING", 900)).toBe("flying-09");
  });
  it.each(["TURNING_LEFT", "TURNING_RIGHT"] as const)("plays eight ordered frames for %s", state => {
    expect(Array.from({ length: 8 }, (_, i) => animationPose(state, i * 65))).toEqual(KINGFISHER_STATE_POSES[state]);
  });
  it("blinks briefly then returns to a calm posture", () => {
    expect(restingPose(3000)).toBe("sleep-eyes-closed");
    expect(restingPose(3120)).toBe("idle-standing");
  });
  it("holds idle behaviour slowly before advancing to the next pose", () => {
    expect(restingPose(5999)).toBe("idle-standing");
    expect(restingPose(6000)).toBe("idle-01");
    expect(restingPose(8000)).toBe("idle-01");
    expect(restingPose(8800)).toBe("idle-standing");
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