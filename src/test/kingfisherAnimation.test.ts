import { describe, expect, it } from "vitest";
import atlas from "@/components/common/kingfisherAtlas.json";
import { animationPose, restingPose, KINGFISHER_FLIGHT_CYCLE, KINGFISHER_FLIGHT_FRAME_MS, KINGFISHER_STATES, KINGFISHER_STATE_POSES, steadyKingfisherHover } from "@/components/common/kingfisherAnimation";

describe("approved kingfisher behaviour", () => {
  it("has no diving or fish-catching state", () => {
    expect(KINGFISHER_STATES).toEqual(["RESTING", "TAKEOFF", "FLYING", "TURNING_LEFT", "TURNING_RIGHT", "HOVERING", "LANDING"]);
    const used = Object.values(KINGFISHER_STATE_POSES).flat();
    expect(used.filter(pose => /fish|dive|water|search|head-down|gulp/.test(pose))).toEqual([]);
    expect(used.filter(pose => !(pose in atlas))).toEqual([]);
  });
  it("beats the wings up, down and up again on one steady body", () => {
    expect(KINGFISHER_FLIGHT_CYCLE).toHaveLength(8);
    expect(Array.from({ length: 8 }, (_, i) => animationPose("FLYING", i * KINGFISHER_FLIGHT_FRAME_MS))).toEqual(KINGFISHER_FLIGHT_CYCLE);
    expect(animationPose("FLYING", 8 * KINGFISHER_FLIGHT_FRAME_MS)).toBe("flying-01");
    expect(animationPose("FLYING", 0, true)).toBe("flying-03");
  });
  it.each(["TURNING_LEFT", "TURNING_RIGHT"] as const)("keeps the same wingbeat pictures for %s", state => {
    for (let t = 0; t < 900; t += 50) expect(animationPose(state, t)).toBe(animationPose("FLYING", t));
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
  it("folds the wings before sitting and returning to idle", () => {
    expect(animationPose("LANDING", 360)).toBe("flying-05");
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
