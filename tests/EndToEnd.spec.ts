import { test } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { AppointmentPage } from "../pages/AppointmentPage";

test("TC003 - E2E Login and Appointment", async ({ page }, testInfo) => {
  const loginPage = new HomePage(page, testInfo);
  const appointmentPage = new AppointmentPage(page, testInfo);

  // Step 1: Login
  await loginPage.Login("John Doe", "ThisIsNotAPassword");

  // Step 2: Booking Appointment
  await appointmentPage.bookAppointment(
    "25/12/2026",
    "Automation testing using Playwright",
  );
});
