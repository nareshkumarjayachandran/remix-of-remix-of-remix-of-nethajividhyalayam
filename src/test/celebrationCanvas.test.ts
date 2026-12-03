import { describe, expect, it } from "vitest";
import { clampTextScale, computePhotoDrawRect } from "@/lib/celebrationCanvas";

describe("Celebration banner framing & text scaling", () => {
  it("centers a landscape photo at 100% zoom and shifts it on vertical and horizontal offsets", () => {
    const centered = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, 0, 0);
    expect(centered.dh).toBeCloseTo(934, 1);
    expect(centered.dw).toBeGreaterThan(1080);
    expect(centered.dy).toBeCloseTo(0, 1);

    const movedDown = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, 0, 50);
    const movedUp = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, 0, -50);
    expect(movedDown.dy).toBeGreaterThan(centered.dy);
    expect(movedUp.dy).toBeLessThan(centered.dy);

    const movedRight = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, 50, 0);
    const movedLeft = computePhotoDrawRect(1600, 900, 0, 0, 1080, 934, 1, -50, 0);
    expect(movedRight.dx).toBeGreaterThan(centered.dx);
    expect(movedLeft.dx).toBeLessThan(centered.dx);
  });

  it("scales photo dimensions with zoom in and zoom out and clamps extreme inputs", () => {
    const base = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 1, 0, 0);
    const zoomedIn = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 2, 0, 0);
    const zoomedOut = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 0.5, 0, 0);
    const clampedHigh = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 10, 0, 0);
    const clampedLow = computePhotoDrawRect(1000, 1000, 0, 0, 1000, 1000, 0.1, 0, 0);

    expect(zoomedIn.dw).toBeCloseTo(base.dw * 2, 1);
    expect(zoomedOut.dw).toBeCloseTo(base.dw * 0.5, 1);
    expect(clampedHigh.dw).toBeCloseTo(base.dw * 2.5, 1);
    expect(clampedLow.dw).toBeCloseTo(base.dw * 0.5, 1);
  });

  it("clamps text size scales between 60% and 160%", () => {
    expect(clampTextScale(undefined)).toBe(1);
    expect(clampTextScale(NaN)).toBe(1);
    expect(clampTextScale(0.2)).toBe(0.6);
    expect(clampTextScale(1.25)).toBe(1.25);
    expect(clampTextScale(3)).toBe(1.6);
  });
});