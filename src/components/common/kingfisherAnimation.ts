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
export const KINGFISHER_RESTING_ATLAS_URL = "/website-guide/kingfisher-resting-atlas.webp";
export const KINGFISHER_REST_HOLD_MS = 6000;
export function atlasPosition(pose: string) {
  const tile = atlas[pose as keyof typeof atlas];
  return tile ? `${-tile.column * 148}px ${-tile.row * 148}px` : "0px 0px";
}

/** Calm holds between behaviours; the closed-eye reference is only a brief blink. */
export function restingPose(elapsed: number) {
  const poses = KINGFISHER_STATE_POSES.RESTING;
  const slot = Math.floor(elapsed / KINGFISHER_REST_HOLD_MS) % poses.length;
  const within = elapsed % KINGFISHER_REST_HOLD_MS;
  const pose = poses[slot];
  const duration = pose === "sleep-eyes-closed" ? 120 : pose === "feather-shake" ? 1000 : 2800;
  // Regular blinks remain available even during the long, calm holds.
  if (within >= 3000 && within < 3120) return "sleep-eyes-closed";
  return within < duration ? pose : "idle-standing";
}

export function animationPose(state: KingfisherState, elapsed: number, gliding = false) {
  const poses = KINGFISHER_STATE_POSES[state];
  if (state === "RESTING") return restingPose(elapsed);
  if (state === "FLYING" || state === "HOVERING") {
    const step = Math.floor(elapsed / 50) % poses.length;
    return poses[gliding ? 0 : step];
  }
  if (state.startsWith("TURNING")) return poses[Math.min(7, Math.floor(elapsed / 65))];
  if (state === "TAKEOFF") return poses[Math.min(poses.length - 1, Math.floor(elapsed / 160))];
  if (state === "LANDING") return poses[Math.min(poses.length - 1, Math.floor(elapsed / 180))];
  return poses[0];
}