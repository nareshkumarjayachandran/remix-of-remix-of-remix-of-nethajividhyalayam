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

it("connects month/year selection, clicked dates and Panchangam without losing the date", () => {
  const { panchangam } = openCalendar();
  fireEvent.change(screen.getByLabelText("Year"), { target: { value: "2029" } });
  fireEvent.change(screen.getByLabelText("Month"), { target: { value: "12" } });
  fireEvent.click(screen.getByRole("button", { name: "25 December 2029" }));
  expect(screen.getByLabelText("Choose date")).toHaveValue("2029-12-25");
  expect(screen.getByRole("heading", { name: "Events & holidays — Tuesday, 25 December 2029" })).toBeInTheDocument();
  fireEvent.click(panchangam);
  expect(screen.getByRole("heading", { name: "தேர்ந்தெடுத்த நாளின் பஞ்சாங்கம் — Selected-date Panchangam" })).toBeInTheDocument();
  expect(screen.getByLabelText("Choose date")).toHaveValue("2029-12-25");
  fireEvent.click(screen.getByRole("button", { name: "Today" }));
  expect(screen.getByRole("heading", { name: "இன்றைய பஞ்சாங்கம் — Today's Panchangam" })).toBeInTheDocument();
});

it("restores a linked selected date and falls back safely for invalid dates", () => {
  const rendered = render(<MemoryRouter initialEntries={["/calendar?view=panchangam&date=2028-02-29"]}><SchoolCalendar /></MemoryRouter>);
  expect(screen.getByLabelText("Choose date")).toHaveValue("2028-02-29");
  expect(screen.getByRole("heading", { name: /Events & holidays — Tuesday, 29 February 2028/ })).toBeInTheDocument();
  rendered.unmount();
  render(<MemoryRouter initialEntries={["/calendar?date=2029-02-29"]}><SchoolCalendar /></MemoryRouter>);
  expect(screen.getByLabelText("Choose date")).not.toHaveValue("2029-02-29");
});