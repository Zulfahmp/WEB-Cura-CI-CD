import PDFDocument from "pdfkit";
import fs from "fs";
import path from "path";

interface TestReport {
  testName: string;
  status: string;
  duration: number;
  screenshot?: string;
}

export async function generatePDFReport(results: TestReport[]) {
  const outputDir = "reports";

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const doc = new PDFDocument({
    size: "A4",
    margin: 40,
  });

  const outputPath = path.join(outputDir, "automation-report.pdf");

  doc.pipe(fs.createWriteStream(outputPath));

  // Header
  doc.fontSize(20).text("Automation Test Report");

  doc.moveDown();

  doc.fontSize(10).text(`Date: ${new Date().toLocaleString()}`);

  doc.moveDown();

  // Test results
  for (const result of results) {
    doc.fontSize(13).text(result.testName);

    doc
      .fontSize(10)
      .text(`Status: ${result.status}`)
      .text(`Duration: ${result.duration} ms`);

    // Screenshot
    if (result.screenshot && fs.existsSync(result.screenshot)) {
      doc.moveDown(0.5);

      doc.image(result.screenshot, {
        fit: [450, 250],
        align: "center",
      });
    }

    doc.moveDown(2);
  }

  doc.end();

  return outputPath;
}
