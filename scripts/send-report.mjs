import "dotenv/config";
import { Resend } from "resend";
import fs from "node:fs";
import path from "node:path";

const resend = new Resend(process.env.RESEND_API_KEY);

const recipients = process.env.EMAIL_TO.split(",")
  .map((email) => email.trim())
  .filter(Boolean);

const reportDirectory = "test-results";

// PDF reports yang ingin dikirim
const pdfFiles = ["Login.pdf", "Appointment.pdf"];

// Mencari semua file berdasarkan ekstensi
function findFiles(directory, extension) {
  if (!fs.existsSync(directory)) {
    return [];
  }

  const results = [];

  for (const item of fs.readdirSync(directory, {
    withFileTypes: true,
  })) {
    const fullPath = path.join(directory, item.name);

    if (item.isDirectory()) {
      results.push(...findFiles(fullPath, extension));
    } else if (item.isFile() && item.name.toLowerCase().endsWith(extension)) {
      results.push(fullPath);
    }
  }

  return results;
}

// Mengambil PDF
const pdfAttachments = pdfFiles
  .map((file) => path.join(reportDirectory, "report", file))
  .filter((file) => fs.existsSync(file))
  .map((file) => ({
    filename: path.basename(file),
    content: fs.readFileSync(file),
    contentType: "application/pdf",
  }));

// Mengambil seluruh video WebM
const videoFiles = findFiles(reportDirectory, ".webm");

const videoAttachments = videoFiles.map((file) => ({
  filename: path.relative(reportDirectory, file).replace(/\\/g, "/"),
  content: fs.readFileSync(file),
  contentType: "video/webm",
}));

// Gabungkan semua attachment
const attachments = [...pdfAttachments, ...videoAttachments];

// Validasi konfigurasi
if (
  !process.env.RESEND_API_KEY ||
  !process.env.EMAIL_FROM ||
  !process.env.EMAIL_TO
) {
  throw new Error("Email configuration is incomplete.");
}

if (attachments.length === 0) {
  throw new Error("No PDF or video reports found.");
}

// Hitung total ukuran attachment
const totalSize = attachments.reduce(
  (total, file) => total + file.content.length,
  0,
);

console.log("PDF files:", pdfAttachments.length);
console.log("Video files:", videoAttachments.length);
console.log(
  "Total attachment size:",
  (totalSize / 1024 / 1024).toFixed(2),
  "MB",
);

if (totalSize > 18 * 1024 * 1024) {
  console.warn(
    "Warning: Attachments exceed 18 MB. Some email providers may reject large emails.",
  );
}

console.log("Email recipients:", recipients);

console.log("Email recipients:", recipients);

// Kirim email satu per satu
let successCount = 0;
let failedCount = 0;

for (const recipient of recipients) {
  console.log(`Sending email to: ${recipient}`);

  const { data, error } = await resend.emails.send({
    from: process.env.EMAIL_FROM,
    to: recipient,
    subject: "Playwright Automation Test Report",
    html: `
      <h2>CURA Healthcare Automation Report</h2>

      <p>Playwright automation testing has finished.</p>

      <h3>Test Report Attachments</h3>

      <ul>
        <li>PDF Reports: ${pdfAttachments.length}</li>
        <li>Video Recordings: ${videoAttachments.length}</li>
      </ul>

      <p>Please find the reports and video recordings attached.</p>

      <p>Regards,<br>QA Automation</p>
    `,
    attachments,
  });

  if (error) {
    console.error(`Failed to send to ${recipient}:`, error);
    failedCount++;
  } else {
    console.log(`Email sent successfully to: ${recipient}`);
    console.log("Email ID:", data?.id);
    successCount++;
  }
}

console.log("\n===== EMAIL SUMMARY =====");
console.log("Successful:", successCount);
console.log("Failed:", failedCount);

if (failedCount > 0) {
  process.exitCode = 1;
}
