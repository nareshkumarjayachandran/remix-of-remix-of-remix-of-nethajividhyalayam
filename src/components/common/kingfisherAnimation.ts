import atlas from "./kingfisherAtlas.json";

export const KINGFISHER_STATES = ["RESTING", "TAKEOFF", "FLYING", "TURNING_LEFT", "TURNING_RIGHT", "HOVERING", "DIVING", "FISH_CATCH", "LANDING"] as const;
export type KingfisherState = typeof KINGFISHER_STATES[number];
const frames = (prefix: string, count: number) => Array.from({ length: count }, (_, i) => `${prefix}-${String(i + 1).padStart(2, "0")}`);
export const KINGFISHER_STATE_POSES: Record<KingfisherState, string[]> = {
  RESTING: ["idle-standing", ...frames("idle", 8), "head-tilt", "look-around", "look-up", "look-down", "curious", "alert", "sleep-eyes-closed", "relax", "preen", "feather-shake", "idle-return"],
  TAKEOFF: ["call", "hop", "wing-flap-open", "wing-flap-upward", "wing-flap-forward", "fly-upward", "fly-forward"],
  FLYING: frames("flying", 10),
  TURNING_LEFT: frames("turn-left", 8),
  TURNING_RIGHT: frames("turn-right", 8),
  HOVERING: ["hover", ...frames("flying", 10)],
  DIVING: ["search-flight", "head-down", "vertical-dive", "water-entry"],
  FISH_CATCH: ["fish-catch", "fast-takeoff", "fish-flight"],
  LANDING: ["happy-wings-up", "landing-descending", "landing-touchdown", "sit-perched", "idle-return"],
};

export const KINGFISHER_ATLAS_URL = "/website-guide/kingfisher-approved-atlas.webp";
export function atlasPosition(pose: string) {
  const tile = atlas[pose as keyof typeof atlas];
  return tile ? `${-tile.column * 148}px ${-tile.row * 148}px` : "0px 0px";
}

/** Calm holds between behaviours; the closed-eye reference is only a brief blink. */
export function restingPose(elapsed: number) {
  const poses = KINGFISHER_STATE_POSES.RESTING;
  const slot = Math.floor(elapsed / 4000) % poses.length;
  const within = elapsed % 4000;
  const pose = poses[slot];
  const duration = pose === "sleep-eyes-closed" ? 120 : pose === "feather-shake" ? 550 : 1500;
  // Regular blinks remain available even during the long, calm holds.
  if (within >= 3000 && within < 3120) return "sleep-eyes-closed";
  return within < duration ? pose : "idle-standing";
}

export function animationPose(state: KingfisherState, elapsed: number, gliding = false) {
  const poses = KINGFISHER_STATE_POSES[state];
  if (state === "RESTING") return restingPose(elapsed);
  if (state === "FLYING" || state === "HOVERING") {
    // The source sheet is a down-to-up stroke: reverse through recovery instead
    // of snapping from raised wings straight to the first lowered-wing frame.
    const step = Math.floor(elapsed / 50) % 18;
    return KINGFISHER_STATE_POSES.FLYING[gliding ? 0 : step < 10 ? step : 18 - step];
  }
  if (state.startsWith("TURNING")) return poses[Math.min(7, Math.floor(elapsed / 65))];
  if (state === "TAKEOFF") return poses[Math.min(poses.length - 1, Math.floor(elapsed / 160))];
  if (state === "LANDING") return poses[Math.min(poses.length - 1, Math.floor(elapsed / 180))];
  return poses[0];
}