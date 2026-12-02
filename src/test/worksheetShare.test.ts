import { describe, expect, it } from "vitest";
import {
  buildWhatsAppTextUrl,
  formatWorksheetWhatsAppText,
  safeWorksheetPdfFileName,
  type ShareableWorksheet,
} from "@/lib/worksheetShare";

const sampleWorksheet: ShareableWorksheet = {
  title: "Plants Around Us",
  grade: "3rd",
  subject: "Science",
  difficultyLabel: "Medium",
  timeLabel: "Time: 2 ½ Hrs",
  instructions: "Read every question carefully and answer neatly.",
  sections: [
    {
      type: "fill_in_blanks",
      heading: "I. Fill in the Blanks",
      questions: [
        { id: 1, question: "Plants make food in their ______.", answer: "leaves" },
      ],
    },
    {
      type: "multiple_choice",
      heading: "II. Choose the Correct Answer",
      questions: [
        {
          id: 2,
          question: "Which part holds the plant in the soil?",
          options: ["A) Stem", "B) Root", "C) Flower"],
          answer: "Root",
        },
      ],
    },
    {
      type: "match_following",
      heading: "III. Match the Following",
      questions: [
        {
          id: 3,
          left: ["Root", "Leaf"],
          right: ["Makes food", "Absorbs water"],
          answers: ["Absorbs water", "Makes food"],
        },
      ],
    },
  ],
};

describe("worksheetShare", () => {
  it("includes full worksheet questions and metadata instead of only a link", () => {
    const text = formatWorksheetWhatsAppText(sampleWorksheet, {
      term: "Term 1",
      includeAnswers: false,
    });
    expect(text).toContain("NETHAJI VIDHYALAYAM NURSERY AND PRIMARY SCHOOL");
    expect(text).toContain("*Plants Around Us*");
    expect(text).toContain("Grade: 3rd | Subject: Science | Term 1 | Medium");
    expect(text).toContain("Time: 2 ½ Hrs");
    expect(text).toContain("*I. Fill in the Blanks*");
    expect(text).toContain("1. Plants make food in their ________.");
    expect(text).toContain("A) Stem");
    expect(text).toContain("B) Root");
    expect(text).toContain("1. Root   |   a) Makes food");
    expect(text).not.toContain("ANSWER KEY");
  });

  it("includes the answer key when includeAnswers is enabled", () => {
    const text = formatWorksheetWhatsAppText(sampleWorksheet, {
      includeAnswers: true,
    });
    expect(text).toContain("*--- ANSWER KEY ---*");
    expect(text).toContain("1. leaves");
    expect(text).toContain("Root → Absorbs water, Leaf → Makes food");
  });

  it("builds a valid encoded wa.me URL containing the formatted questions", () => {
    const url = buildWhatsAppTextUrl(sampleWorksheet, { term: "Term 1" });
    expect(url.startsWith("https://wa.me/?text=")).toBe(true);
    expect(decodeURIComponent(url)).toContain("Plants make food in their ________.");
  });

  it("sanitizes worksheet titles into safe PDF filenames", () => {
    expect(safeWorksheetPdfFileName("Plants & Animals: Unit 1!")).toBe("Plants_Animals_Unit_1.pdf");
    expect(safeWorksheetPdfFileName("")).toBe("Nethaji_Worksheet.pdf");
  });
});