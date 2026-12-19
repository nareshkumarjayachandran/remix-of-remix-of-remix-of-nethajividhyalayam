import { describe, expect, it } from "vitest";
import atlas from "@/components/common/kingfisherAtlas.json";
import { animationPose, restingPose, KINGFISHER_STATES, KINGFISHER_STATE_POSES, steadyKingfisherHover } from "@/components/common/kingfisherAnimation";

describe("approved kingfisher behaviour", () => {
  it("assigns every one of the 60 mapped frames to a suitable state", () => {
    expect(Object.keys(atlas)).toHaveLength(60);
    const assigned = new Set(Object.values(KINGFISHER_STATE_POSES).flat());
    expect(Object.keys(atlas).filter(pose => !assigned.has(pose))).toEqual(["hover"]); // retained legacy tile is deliberately excluded from the continuous hover loop
    expect(KINGFISHER_STATES).toHaveLength(9);
  });
  it("plays the photorealistic atlas forward only without reversing frames", () => {
    expect(Array.from({ length: 12 }, (_, i) => animationPose("FLYING", i * 50))).toEqual(KINGFISHER_STATE_POSES.FLYING);
    expect(animationPose("FLYING", 600)).toBe("flying-01");
    expect(animationPose("FLYING", 950)).toBe("flying-08");
    expect(animationPose("FLYING", 1000)).toBe("flying-09");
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
 it("keeps hovering on the same uninterrupted flying cycle", () => {
 for (let t = 0; t < 1800; t += 50) expect(animationPose("HOVERING", t)).toBe(animationPose("FLYING", t));
 });
 it("locks reached hover targets and clears residual drift", () => {
 const p = { x: 101, y: 98 }, v = { x: .5, y: -.8 };
 expect(steadyKingfisherHover(p, v, { x: 100, y: 100 }, true)).toBe(true);
 expect(p).toEqual({ x: 100, y: 100 }); expect(v).toEqual({ x: 0, y: 0 });
 expect(steadyKingfisherHover(p, v, { x: 150, y: 100 }, true)).toBe(false);
 expect(steadyKingfisherHover(p, v, { x: 101, y: 100 }, false)).toBe(false);
 });
