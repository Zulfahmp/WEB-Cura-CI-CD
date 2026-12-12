import { test } from "@playwright/test";
import { generatePDFReport } from "./PDFReport";

const results: any[] = [];

test.afterEach(async ({ page }, testInfo) => {
  const screenshotPath = testInfo.outputPath("screenshot.png");

  await page.screenshot({
    path: screenshotPath,
    fullPage: true,
  });

  results.push({
    testName: testInfo.title,
    status: testInfo.status === testInfo.expectedStatus ? "PASS" : "FAIL",
    duration: testInfo.duration,
    screenshot: screenshotPath,
  });
});
