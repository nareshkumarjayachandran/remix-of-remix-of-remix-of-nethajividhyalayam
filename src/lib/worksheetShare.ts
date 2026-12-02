import { jsPDF } from "jspdf";
import { DEFAULT_WORKSHEET_TIME_LABEL, type WorksheetLayout } from "./worksheetLayout";

export interface ShareableQuestion {
  id: number;
  question?: string;
  answer?: string;
  options?: string[];
  left?: string[];
  right?: string[];
  answers?: string[];
  diagramLabels?: string[];
  colAHeader?: string;
  colBHeader?: string;
}

export interface ShareableSection {
  type: string;
  heading: string;
  questions: ShareableQuestion[];
}

export interface ShareableWorksheet {
  title: string;
  grade: string;
  subject: string;
  instructions: string;
  sections: ShareableSection[];
  subtitle?: string;
  timeLabel?: string;
  difficultyLabel?: string;
  languageLabel?: string;
  studentNameLabel?: string;
  dateLabel?: string;
  scoreLabel?: string;
}

export interface WorksheetShareOptions {
  term?: string;
  includeAnswers?: boolean;
  layout?: WorksheetLayout;
}

const cleanBlank = (text: string) => text.replace(/_{2,}|\[_+\]/g, "________");
const cleanOption = (opt: string) => opt.replace(/^[a-dA-D]\)\s*/, "").trim();

/**
 * Formats the complete worksheet (header, instructions, all sections/questions,
 * and optional answer key) as clean WhatsApp-ready markdown text.
 */
export function formatWorksheetWhatsAppText(
  worksheet: ShareableWorksheet,
  options: WorksheetShareOptions = {}
): string {
  const { term, includeAnswers = false } = options;
  const lines: string[] = [];

  lines.push("*NETHAJI VIDHYALAYAM NURSERY AND PRIMARY SCHOOL*");
  lines.push(`*${worksheet.title}*`);

  const meta = [
    worksheet.grade ? `Grade: ${worksheet.grade}` : "",
    worksheet.subject ? `Subject: ${worksheet.subject}` : "",
    term || "",
    worksheet.difficultyLabel || "",
  ].filter(Boolean);
  if (meta.length) lines.push(meta.join(" | "));

  const timeLabel = worksheet.timeLabel || DEFAULT_WORKSHEET_TIME_LABEL;
  lines.push(`${timeLabel}`);
  lines.push(
    `${worksheet.studentNameLabel || "Name:"} ______________  ${worksheet.dateLabel || "Date:"} __________`
  );

  if (worksheet.instructions?.trim()) {
    lines.push("");
    lines.push(`_${worksheet.instructions.trim()}_`);
  }

  for (const section of worksheet.sections || []) {
    lines.push("");
    lines.push(`*${section.heading}*`);

    for (const q of section.questions || []) {
      if (section.type === "fill_in_blanks") {
        lines.push(`${q.id}. ${cleanBlank(q.question || "")}`);
      } else if (section.type === "multiple_choice") {
        lines.push(`${q.id}. ${q.question || ""}`);
        (q.options || []).forEach((opt, idx) => {
          lines.push(`   ${String.fromCharCode(65 + idx)}) ${cleanOption(opt)}`);
        });
      } else if (section.type === "match_following") {
        if (q.question?.trim()) lines.push(`${q.id}. ${q.question.trim()}`);
        const colA = q.colAHeader || "Column A";
        const colB = q.colBHeader || "Column B";
        lines.push(`_${colA}  ↔  ${colB}_`);
        (q.left || []).forEach((leftItem, idx) => {
          const rightItem = q.right?.[idx] || "";
          lines.push(`   ${idx + 1}. ${leftItem}   |   ${String.fromCharCode(97 + idx)}) ${rightItem}`);
        });
      } else if (section.type === "true_false") {
        lines.push(`${q.id}. ${q.question || ""}  [ True / False ]`);
      } else if (section.type === "short_answer") {
        lines.push(`${q.id}. ${q.question || ""}`);
        lines.push("   Ans: ________________________");
      } else if (section.type === "diagram") {
        lines.push(`${q.id}. ${q.question || ""}  [ Draw & Label ]`);
        if (q.diagramLabels?.length) {
          lines.push(`   Labels: ${q.diagramLabels.join(", ")}`);
        }
      } else {
        lines.push(`${q.id}. ${q.question || ""}`);
      }
    }
  }

  if (includeAnswers) {
    const answerLines: string[] = [];
    for (const section of worksheet.sections || []) {
      const sectionAnswers: string[] = [];
      for (const q of section.questions || []) {
        if (section.type === "match_following" && q.left?.length && q.answers?.length) {
          const pairs = q.left.map((l, i) => `${l} → ${q.answers?.[i] || ""}`).join(", ");
          sectionAnswers.push(`${q.id}. ${pairs}`);
        } else if (q.answer) {
          sectionAnswers.push(`${q.id}. ${q.answer}`);
        }
      }
      if (sectionAnswers.length) {
        answerLines.push(`*${section.heading}*`);
        answerLines.push(...sectionAnswers);
      }
    }
    if (answerLines.length) {
      lines.push("");
      lines.push("*--- ANSWER KEY ---*");
      lines.push(...answerLines);
    }
  }

  lines.push("");
  lines.push("— Nethaji Vidhyalayam, Kovilambakkam, Chennai (nethajividhyalayam.org)");

  return lines.join("\n");
}

export function buildWhatsAppTextUrl(
  worksheet: ShareableWorksheet,
  options: WorksheetShareOptions = {}
): string {
  const message = formatWorksheetWhatsAppText(worksheet, options);
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export function safeWorksheetPdfFileName(title: string): string {
  const slug = (title || "")
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .slice(0, 60);
  return `${slug || "Nethaji_Worksheet"}.pdf`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split("\n");
  const result: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) {
      result.push("");
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const test = `${current} ${words[i]}`;
      if (ctx.measureText(test).width <= maxWidth) {
        current = test;
      } else {
        result.push(current);
        current = words[i];
      }
    }
    result.push(current);
  }
  return result;
}

/**
 * Renders the worksheet onto high-DPI A4 canvases (supporting English, Tamil, and Hindi
 * via native browser font shaping) and packages them into a printable PDF File.
 */
export function buildWorksheetPdfFile(
  worksheet: ShareableWorksheet,
  options: WorksheetShareOptions = {}
): File {
  const { term, includeAnswers = false, layout = "portrait" } = options;
  const isLandscape = layout === "landscape";
  const pageWidthPx = isLandscape ? 1754 : 1240;
  const pageHeightPx = isLandscape ? 1240 : 1754;
  const margin = 76;
  const contentWidth = pageWidthPx - margin * 2;
  const bottomLimit = pageHeightPx - 90;
  const fontStack = "'Noto Sans Tamil', 'Noto Sans Devanagari', 'Segoe UI', Arial, sans-serif";

  const pages: HTMLCanvasElement[] = [];
  let canvas!: HTMLCanvasElement;
  let ctx!: CanvasRenderingContext2D;
  let y = margin;

  const startNewPage = () => {
    canvas = document.createElement("canvas");
    canvas.width = pageWidthPx;
    canvas.height = pageHeightPx;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas rendering is unavailable in this browser.");
    ctx = context;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, pageWidthPx, pageHeightPx);
    // Outer subtle border
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, pageWidthPx - 72, pageHeightPx - 72);
    pages.push(canvas);
    y = margin;
  };

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > bottomLimit) {
      startNewPage();
    }
  };

  const drawWrapped = (
    text: string,
    x: number,
    maxW: number,
    fontSize: number,
    color = "#0f172a",
    bold = false,
    lineHeightFactor = 1.45
  ) => {
    ctx.font = `${bold ? "bold " : ""}${fontSize}px ${fontStack}`;
    ctx.fillStyle = color;
    const lines = wrapCanvasText(ctx, text, maxW);
    const lineHeight = Math.round(fontSize * lineHeightFactor);
    for (const line of lines) {
      ensureSpace(lineHeight);
      ctx.font = `${bold ? "bold " : ""}${fontSize}px ${fontStack}`;
      ctx.fillStyle = color;
      ctx.fillText(line, x, y + fontSize);
      y += lineHeight;
    }
  };

  startNewPage();

  // School Header
  ctx.textAlign = "center";
  ctx.font = `bold 28px ${fontStack}`;
  ctx.fillStyle = "#1a365d";
  ctx.fillText("NETHAJI VIDHYALAYAM NURSERY AND PRIMARY SCHOOL", pageWidthPx / 2, y + 28);
  y += 38;

  ctx.font = `17px ${fontStack}`;
  ctx.fillStyle = "#475569";
  ctx.fillText(
    "5/325, Rajiv Nagar, S.Kolathur, Kovilambakkam, Chennai - 600129",
    pageWidthPx / 2,
    y + 18
  );
  y += 34;

  // Divider
  ctx.strokeStyle = "#1a365d";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(margin, y);
  ctx.lineTo(pageWidthPx - margin, y);
  ctx.stroke();
  y += 22;

  // Worksheet Title + Time Badge
  ctx.textAlign = "left";
  const timeLabel = worksheet.timeLabel || DEFAULT_WORKSHEET_TIME_LABEL;
  ctx.font = `bold 20px ${fontStack}`;
  const timeWidth = ctx.measureText(timeLabel).width + 28;
  ctx.fillStyle = "#e0f2fe";
  ctx.fillRect(pageWidthPx - margin - timeWidth, y, timeWidth, 34);
  ctx.strokeStyle = "#0284c7";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pageWidthPx - margin - timeWidth, y, timeWidth, 34);
  ctx.fillStyle = "#0369a1";
  ctx.fillText(timeLabel, pageWidthPx - margin - timeWidth + 14, y + 24);

  drawWrapped(worksheet.title, margin, contentWidth - timeWidth - 20, 26, "#0f172a", true, 1.35);
  y += 4;

  // Metadata line
  const metaParts = [
    worksheet.grade,
    worksheet.subject,
    term || "",
    worksheet.difficultyLabel || "",
    worksheet.languageLabel || "",
  ].filter(Boolean);
  if (metaParts.length) {
    drawWrapped(metaParts.join("  •  "), margin, contentWidth, 18, "#334155", false, 1.35);
    y += 8;
  }

  // Student details row
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(margin, y, contentWidth, 42);
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.strokeRect(margin, y, contentWidth, 42);
  ctx.font = `18px ${fontStack}`;
  ctx.fillStyle = "#1e293b";
  const third = contentWidth / 3;
  ctx.fillText(`${worksheet.studentNameLabel || "Name:"} ________________`, margin + 14, y + 27);
  ctx.fillText(`${worksheet.dateLabel || "Date:"} ____________`, margin + third + 14, y + 27);
  ctx.fillText(`${worksheet.scoreLabel || "Score:"} ________`, margin + third * 2 + 14, y + 27);
  y += 58;

  // Instructions
  if (worksheet.instructions?.trim()) {
    drawWrapped(`Instructions: ${worksheet.instructions.trim()}`, margin, contentWidth, 18, "#334155", false, 1.4);
    y += 12;
  }

  // Sections & Questions
  for (const section of worksheet.sections || []) {
    ensureSpace(70);
    ctx.fillStyle = "#e0f2fe";
    ctx.fillRect(margin, y, contentWidth, 40);
    ctx.fillStyle = "#0c4a6e";
    ctx.font = `bold 21px ${fontStack}`;
    ctx.fillText(section.heading, margin + 14, y + 28);
    y += 52;

    for (const q of section.questions || []) {
      if (section.type === "fill_in_blanks") {
        drawWrapped(`${q.id}. ${cleanBlank(q.question || "")}`, margin + 8, contentWidth - 16, 20);
        y += 10;
      } else if (section.type === "multiple_choice") {
        drawWrapped(`${q.id}. ${q.question || ""}`, margin + 8, contentWidth - 16, 20);
        (q.options || []).forEach((opt, idx) => {
          drawWrapped(
            `${String.fromCharCode(65 + idx)}) ${cleanOption(opt)}`,
            margin + 36,
            contentWidth - 44,
            19,
            "#1e293b"
          );
        });
        y += 10;
      } else if (section.type === "match_following") {
        if (q.question?.trim()) {
          drawWrapped(`${q.id}. ${q.question.trim()}`, margin + 8, contentWidth - 16, 20);
        }
        const colW = (contentWidth - 16) / 2;
        const rowH = 38;
        ensureSpace(rowH * ((q.left?.length || 0) + 1) + 12);
        // Header row
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(margin + 8, y, contentWidth - 16, rowH);
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1;
        ctx.strokeRect(margin + 8, y, colW, rowH);
        ctx.strokeRect(margin + 8 + colW, y, colW, rowH);
        ctx.font = `bold 18px ${fontStack}`;
        ctx.fillStyle = "#0f172a";
        ctx.fillText(q.colAHeader || "Column A", margin + 20, y + 25);
        ctx.fillText(q.colBHeader || "Column B", margin + 20 + colW, y + 25);
        y += rowH;

        (q.left || []).forEach((leftItem, idx) => {
          ensureSpace(rowH);
          ctx.strokeStyle = "#cbd5e1";
          ctx.strokeRect(margin + 8, y, colW, rowH);
          ctx.strokeRect(margin + 8 + colW, y, colW, rowH);
          ctx.font = `18px ${fontStack}`;
          ctx.fillStyle = "#0f172a";
          ctx.fillText(`${idx + 1}. ${leftItem}`, margin + 20, y + 25);
          ctx.fillText(
            `${String.fromCharCode(97 + idx)}. ${q.right?.[idx] || ""}`,
            margin + 20 + colW,
            y + 25
          );
          y += rowH;
        });
        y += 14;
      } else if (section.type === "true_false") {
        drawWrapped(`${q.id}. ${q.question || ""}   [ True / False ]`, margin + 8, contentWidth - 16, 20);
        y += 10;
      } else if (section.type === "short_answer") {
        drawWrapped(`${q.id}. ${q.question || ""}`, margin + 8, contentWidth - 16, 20);
        ensureSpace(72);
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 1;
        for (let lineIdx = 0; lineIdx < 2; lineIdx++) {
          y += 30;
          ctx.beginPath();
          ctx.moveTo(margin + 32, y);
          ctx.lineTo(pageWidthPx - margin - 16, y);
          ctx.stroke();
        }
        y += 16;
      } else if (section.type === "diagram") {
        drawWrapped(`${q.id}. ${q.question || ""}`, margin + 8, contentWidth - 16, 20);
        ensureSpace(190);
        ctx.save();
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = "#94a3b8";
        ctx.lineWidth = 2;
        ctx.strokeRect(margin + 24, y + 6, contentWidth - 48, 160);
        ctx.restore();
        ctx.font = `17px ${fontStack}`;
        ctx.fillStyle = "#94a3b8";
        ctx.textAlign = "center";
        ctx.fillText("[ Draw & Label Here ]", pageWidthPx / 2, y + 92);
        ctx.textAlign = "left";
        y += 180;
        if (q.diagramLabels?.length) {
          drawWrapped(`Labels: ${q.diagramLabels.join(", ")}`, margin + 24, contentWidth - 48, 17, "#475569");
        }
        y += 10;
      } else {
        drawWrapped(`${q.id}. ${q.question || ""}`, margin + 8, contentWidth - 16, 20);
        y += 10;
      }
    }
    y += 10;
  }

  // Optional Answer Key on a fresh page
  if (includeAnswers) {
    const hasAnyAnswer = (worksheet.sections || []).some((s) =>
      (s.questions || []).some((q) => q.answer || q.answers?.length)
    );
    if (hasAnyAnswer) {
      startNewPage();
      ctx.fillStyle = "#dcfce7";
      ctx.fillRect(margin, y, contentWidth, 44);
      ctx.fillStyle = "#166534";
      ctx.font = `bold 24px ${fontStack}`;
      ctx.fillText("Answer Key", margin + 14, y + 30);
      y += 58;

      for (const section of worksheet.sections || []) {
        const answered = (section.questions || []).filter((q) => q.answer || q.answers?.length);
        if (!answered.length) continue;
        drawWrapped(section.heading, margin, contentWidth, 20, "#166534", true);
        y += 4;
        for (const q of answered) {
          const ansText =
            section.type === "match_following" && q.left?.length && q.answers?.length
              ? q.left.map((l, i) => `${l} → ${q.answers?.[i] || ""}`).join(" | ")
              : q.answer || "";
          drawWrapped(`${q.id}. ${ansText}`, margin + 12, contentWidth - 20, 19, "#0f172a");
        }
        y += 12;
      }
    }
  }

  // Page footers
  pages.forEach((pageCanvas, idx) => {
    const pCtx = pageCanvas.getContext("2d");
    if (!pCtx) return;
    pCtx.font = `15px ${fontStack}`;
    pCtx.fillStyle = "#64748b";
    pCtx.textAlign = "left";
    pCtx.fillText("Nethaji Vidhyalayam • nethajividhyalayam.org", margin, pageHeightPx - 52);
    pCtx.textAlign = "right";
    pCtx.fillText(`Page ${idx + 1} of ${pages.length}`, pageWidthPx - margin, pageHeightPx - 52);
  });

  const pdf = new jsPDF({
    orientation: isLandscape ? "landscape" : "portrait",
    unit: "mm",
    format: "a4",
  });
  const pdfW = pdf.internal.pageSize.getWidth();
  const pdfH = pdf.internal.pageSize.getHeight();

  pages.forEach((pageCanvas, idx) => {
    if (idx > 0) pdf.addPage();
    const imgData = pageCanvas.toDataURL("image/jpeg", 0.92);
    pdf.addImage(imgData, "JPEG", 0, 0, pdfW, pdfH);
  });

  const blob = pdf.output("blob");
  return new File([blob], safeWorksheetPdfFileName(worksheet.title), {
    type: "application/pdf",
  });
}

export type PdfShareResult = "shared" | "downloaded" | "cancelled";

/**
 * Shares the generated worksheet PDF directly via the native share sheet (WhatsApp on mobile),
 * or downloads the PDF and opens WhatsApp with a short caption on browsers without file sharing.
 */
export async function shareWorksheetPdfToWhatsApp(
  worksheet: ShareableWorksheet,
  options: WorksheetShareOptions = {}
): Promise<{ result: PdfShareResult; fileName: string }> {
  const pdfFile = buildWorksheetPdfFile(worksheet, options);
  const shareText = `📚 *${worksheet.title}*\n🎓 ${worksheet.grade} | ${worksheet.subject}${options.term ? ` | ${options.term}` : ""}\n— Nethaji Vidhyalayam`;

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    const shareData: ShareData = {
      title: worksheet.title,
      text: shareText,
      files: [pdfFile],
    };
    if (typeof navigator.canShare === "function" && navigator.canShare({ files: [pdfFile] })) {
      try {
        await navigator.share(shareData);
        return { result: "shared", fileName: pdfFile.name };
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return { result: "cancelled", fileName: pdfFile.name };
        }
        // Fall through to download + WhatsApp fallback if native share rejects
      }
    }
  }

  // Fallback for desktop browsers that do not support navigator.share({ files })
  const url = URL.createObjectURL(pdfFile);
  const a = document.createElement("a");
  a.href = url;
  a.download = pdfFile.name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  window.open(whatsappUrl, "_blank");
  return { result: "downloaded", fileName: pdfFile.name };
}