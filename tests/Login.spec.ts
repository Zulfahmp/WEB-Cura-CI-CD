import { test, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { combineScreenshotsToPdf } from "../Helper/ScreenshotsToPdf";

test("TC001 - Login Success", async ({ page }, testInfo) => {
  const loginPage = new HomePage(page, testInfo);

  await loginPage.Login("John Doe", "ThisIsNotAPassword");
});
