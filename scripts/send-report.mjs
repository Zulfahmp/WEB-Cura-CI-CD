import "dotenv/config";
import { Resend } from "resend";
import fs from "node:fs";
import path from "node:path";

const resend = new Resend(process.env.RESEND_API_KEY);

const reportDirectory = "test-results/report";

const reportFiles = ["Login.pdf", "Appointment.pdf"];

const attachments = reportFiles
  .filter((file) => fs.existsSync(path.join(reportDirectory, file)))
  .map((file) => ({
    filename: file,
    content: fs.readFileSync(path.join(reportDirectory, file)),
  }));

if (
  !process.env.RESEND_API_KEY ||
  !process.env.EMAIL_FROM ||
  !process.env.EMAIL_TO
) {
  throw new Error("Konfigurasi email di .env belum lengkap.");
}

if (attachments.length === 0) {
  throw new Error("PDF report tidak ditemukan.");
}

const { data, error } = await resend.emails.send({
  from: process.env.EMAIL_FROM,
  to: [process.env.EMAIL_TO],
  subject: "Playwright Automation Test Report",
  html: `
    <h2>Selamat Malama, CURA Healthcare Automation Report</h2>
    <p>Playwright automation testing telah selesai.</p>
    <p>Silakan periksa PDF report yang terlampir.</p>
    <p>Regards,<br>QA Automation</p>
  `,
  attachments,
});

if (error) {
  console.error("Gagal mengirim email:", error);
  process.exit(1);
}

console.log("Email berhasil dikirim!");
console.log("Email ID:", data?.id);
console.log(
  "PDF terlampir:",
  attachments.map((file) => file.filename),
);
