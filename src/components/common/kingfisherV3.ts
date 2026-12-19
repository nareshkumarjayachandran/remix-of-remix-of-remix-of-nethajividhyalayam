import assets from "./kingfisherV3Assets.json";

export const V3_STATES = ["REST", "WAKE", "TAKEOFF", "TOUR_FLY", "EDGE_SWEEP", "SCOUT", "HOVER_LABEL", "PERCH_PAUSE", "POND_SCOUT", "TARGET_LOCK", "DIVE", "UNDERWATER", "EMERGE", "FISH_CARRY", "MIDAIR_SWALLOW", "RETURN_HOME", "BRAKE", "TOUCHDOWN", "SETTLE", "COURTESY_RETURN"] as const;
export type V3State = typeof V3_STATES[number];
export type V3Sequence = keyof typeof assets;
export const V3_ASSETS = assets;
export const V3_IDLE_MS = 15000;
export const V3_FRAME_SIZE = 148;
export const V3_FOOT_ANCHOR = [540, 880] as const;
export const V3_BODY_ANCHOR = [540, 540] as const;
/** Use every frame of the latest uploaded turn, including the middle banking views. */
export function calmTurnPose(direction: number, elapsed: number) {
  const frame = sequenceFrame(direction < 0 ? "turn-left" : "turn-right", elapsed) + 1;
  return `turn-${direction < 0 ? "left" : "right"}-${String(frame).padStart(2, "0")}`;
}
export function takeoffPose(elapsed: number) {
  const poses = ["hop", "wing-flap-open", "wing-flap-upward", "wing-flap-forward", "fly-upward", "fly-forward"];
  return poses[Math.min(poses.length - 1, Math.floor(Math.max(0, elapsed) / 1120 * poses.length))];
}
export function sequenceFrame(sequence: V3Sequence, elapsed: number, phase = 0) {
  const s = assets[sequence];
  const raw = Math.floor(Math.max(0, elapsed) / s.durationMs * s.count) + phase;
  return s.loop ? raw % s.count : Math.min(s.count - 1, raw);
}
export function spritePosition(sequence: V3Sequence, index: number) {
  const s = assets[sequence];
  const frame = Math.max(0, Math.min(s.count - 1, index));
  return `${-(frame % s.columns) * V3_FRAME_SIZE}px ${-Math.floor(frame / s.columns) * V3_FRAME_SIZE}px`;
}
export function visibleFeature(rect: Pick<DOMRect, "left" | "right" | "top" | "bottom" | "width" | "height">, width: number, height: number, buffer = 0) {
  return rect.width > 0 && rect.height > 0 && rect.left >= -buffer && rect.right <= width + buffer && rect.top >= -buffer && rect.bottom <= height + buffer && rect.right > 0 && rect.left < width && rect.bottom > 0 && rect.top < height;
}
export function pondVisible(waterline: number, width: number, height: number) {
  return width >= 200 && waterline >= 180 && waterline <= height - 12;
}
export function smoothFlight(from: {x: number; y: number}, to: {x: number; y: number}, progress: number) {
  const t = Math.max(0, Math.min(1, progress));
  const eased = t * t * (3 - 2 * t);
  // One bounded curve per journey, never periodic body oscillation.
  const curve = Math.min(24, Math.abs(to.x - from.x) * .06) * 4 * eased * (1 - eased);
  return { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased - curve };
}
export function tourDecision(hasVisibleTarget: boolean, pondIsVisible: boolean, fishingPending: boolean) {
  return hasVisibleTarget ? "TOUR_FLY" : pondIsVisible && fishingPending ? "POND_SCOUT" : "RETURN_HOME";
}
