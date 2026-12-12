import { test, expect } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { combineScreenshotsToPdf } from "../Helper/ScreenshotsToPdf";

test("TC001 - Login Success", async ({ page }, testInfo) => {
  const loginPage = new HomePage(page, testInfo);

  const testStart = new Date();
  const screenshotPaths: string[] = [];

  await loginPage.Login("John Doe", "ThisIsNotAPassword");
});
