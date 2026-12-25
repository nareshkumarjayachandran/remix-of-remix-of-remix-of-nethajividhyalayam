import { existsSync } from "node:fs";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import AnimatedPresentation from "@/pages/AnimatedPresentation";
import {
  normalizeSlideIndex,
  presentationSlides,
  swipeSlideDelta,
} from "@/data/animatedPresentation";

function renderDeck(path = "/animated-presentation") {
  return render(<MemoryRouter initialEntries={[path]}><AnimatedPresentation /></MemoryRouter>);
}

describe("animated school presentation", () => {
  it("keeps slide ids unique and all selected photography local and available", () => {
    expect(new Set(presentationSlides.map((slide) => slide.id)).size).toBe(presentationSlides.length);
    const images = presentationSlides.flatMap((slide) => [
      slide.image,
      ...(slide.gallery ?? []).map((item) => item.image),
    ]).filter((image): image is string => Boolean(image));
    for (const image of images) {
      expect(image.startsWith("/photos/")).toBe(true);
      expect(existsSync(`public${image}`)).toBe(true);
    }
  });

  it("normalizes shared slide URLs and recognises deliberate horizontal swipes", () => {
    expect(normalizeSlideIndex(null)).toBe(0);
    expect(normalizeSlideIndex("4")).toBe(3);
    expect(normalizeSlideIndex("999")).toBe(presentationSlides.length - 1);
    expect(normalizeSlideIndex("-2")).toBe(0);
    expect(normalizeSlideIndex("not-a-slide")).toBe(0);
    expect(swipeSlideDelta(300, 100, 100, 112)).toBe(1);
    expect(swipeSlideDelta(100, 100, 300, 112)).toBe(-1);
    expect(swipeSlideDelta(300, 100, 260, 280)).toBe(0);
  });

  it("supports arrow navigation, direct progress navigation and hidden-by-default notes", () => {
    renderDeck();
    expect(screen.getByTestId("animated-presentation")).toHaveAttribute("data-slide", "welcome");
    expect(screen.getByRole("button", { name: "Previous slide" })).toBeDisabled();
    expect(screen.queryByRole("region", { name: "Speaker notes" })).not.toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByTestId("animated-presentation")).toHaveAttribute("data-slide", "our-story");

    fireEvent.click(screen.getByRole("button", { name: "Show speaker notes" }));
    expect(screen.getByRole("region", { name: "Speaker notes" })).toBeVisible();
    expect(screen.getByText(/Share the school’s founding story/)).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: /Go to slide 7:/ }));
    expect(screen.getByTestId("animated-presentation")).toHaveAttribute("data-slide", "visit-us");
    expect(screen.getByRole("button", { name: "Next slide" })).toBeEnabled();
    expect(screen.getByRole("link", { name: /Explore admissions/ })).toHaveAttribute("href", "/admissions");

    fireEvent.click(screen.getByRole("button", { name: /Go to slide 8:/ }));
    expect(screen.getByTestId("animated-presentation")).toHaveAttribute("data-slide", "parent-qa");
    expect(screen.getByRole("button", { name: "Next slide" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Previous slide" })).toBeEnabled();
    expect(screen.getByRole("paragraph", { name: "Slide 8 of 8" })).toBeVisible();
  });

  it("prepares neighbouring slide photos once without loading the entire deck", () => {
    const prepared: HTMLImageElement[] = [];
    const imageConstructor = vi.spyOn(globalThis, "Image").mockImplementation(function () {
      const image = document.createElement("img");
      prepared.push(image);
      return image;
    });
    try {
      renderDeck();
      expect(prepared.map((image) => image.getAttribute("src"))).toEqual([presentationSlides[1].image]);
      fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
      expect(prepared.map((image) => image.getAttribute("src"))).toEqual([
        presentationSlides[1].image, presentationSlides[2].image, presentationSlides[0].image,
      ]);
      fireEvent.click(screen.getByRole("button", { name: "Previous slide" }));
      expect(prepared).toHaveLength(3);
      fireEvent.click(screen.getByRole("button", { name: /Go to slide 4:/ }));
      for (const photo of presentationSlides[4].gallery ?? []) {
        expect(prepared.map((image) => image.getAttribute("src"))).toContain(photo.image);
      }
    } finally {
      imageConstructor.mockRestore();
    }
  });

  it("navigates with a horizontal touch swipe and leaves vertical gestures alone", () => {
    renderDeck();
    const stage = screen.getByRole("main", { name: "Animated school introduction" });
    fireEvent.touchStart(stage, { touches: [{ clientX: 300, clientY: 100 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 100, clientY: 112 }] });
    expect(screen.getByTestId("animated-presentation")).toHaveAttribute("data-slide", "our-story");

    fireEvent.touchStart(stage, { touches: [{ clientX: 300, clientY: 100 }] });
    fireEvent.touchEnd(stage, { changedTouches: [{ clientX: 260, clientY: 280 }] });
    expect(screen.getByTestId("animated-presentation")).toHaveAttribute("data-slide", "our-story");
  });
});
