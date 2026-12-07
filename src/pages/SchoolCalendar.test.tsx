import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import SchoolCalendar from "./SchoolCalendar";

afterEach(cleanup);

const openCalendar = () => {
  render(<MemoryRouter><SchoolCalendar /></MemoryRouter>);
  return {
    school: screen.getByRole("button", { name: "School Calendar" }),
    panchangam: screen.getByRole("button", { name: "தமிழ் பஞ்சாங்கம் (Panchangam)" }),
    bar: screen.getByRole("group", { name: "Calendar views" }),
  };
};

it("previews hovered calendar views and restores the selection when leaving", () => {
  const { school, panchangam, bar } = openCalendar();
  fireEvent.mouseEnter(panchangam);
  expect(panchangam).toHaveAttribute("aria-pressed", "true");
  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  fireEvent.mouseEnter(school);
  expect(screen.getByRole("grid")).toBeInTheDocument();
  fireEvent.mouseEnter(panchangam);
  fireEvent.mouseLeave(bar);
  expect(school).toHaveAttribute("aria-pressed", "true");
});

it("keeps clicked views stable despite hovering until the other view is clicked", () => {
  const { school, panchangam, bar } = openCalendar();
  fireEvent.click(panchangam);
  fireEvent.mouseLeave(bar);
  fireEvent.mouseEnter(school);
  expect(panchangam).toHaveAttribute("aria-pressed", "true");
  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  fireEvent.click(school);
  fireEvent.mouseEnter(panchangam);
  expect(school).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("grid")).toBeInTheDocument();
});