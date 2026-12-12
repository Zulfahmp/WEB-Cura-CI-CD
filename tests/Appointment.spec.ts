import { test, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { AppointmentPage } from "../pages/AppointmentPage";
import { combineScreenshotsToPdf } from "../Helper/ScreenshotsToPdf";

test("TC002 - Booking Appointment Success", async ({ page }, testInfo) => {
  const loginPage = new HomePage(page, testInfo);
  const appointmentPage = new AppointmentPage(page, testInfo);
  const testStart = new Date();
  const screenshotPaths: string[] = [];

  // Login
  await loginPage.Login("John Doe", "ThisIsNotAPassword");

  // Booking Appointment
  await appointmentPage.bookAppointment(
    "25/12/2026",
    "Automation testing using Playwright",
  );

  // Assertion
  await expect(
    page.getByRole("heading", {
      name: "Appointment Confirmation",
    }),
  ).toBeVisible();

  await combineScreenshotsToPdf(
    screenshotPaths,
    "test-results/report/Appointment.pdf",
    {
      testName: testInfo.title,
      status: testInfo.status ?? "unknown",
      startTime: testStart,
      environment: "UAT",
    },
  );
});
