import { Page, Locator, TestInfo } from "@playwright/test";
import { combineScreenshotsToPdf } from "../Helper/ScreenshotsToPdf";

export class AppointmentPage {
  readonly page: Page;
  readonly facility: Locator;
  readonly testInfo: TestInfo;
  readonly readmissionCheckbox: Locator;
  readonly medicaidRadio: Locator;
  readonly visitDate: Locator;
  readonly comment: Locator;
  readonly bookButton: Locator;
  readonly tanggal: Locator;
  readonly appointmentConfirmation: Locator;

  constructor(page: Page, testInfo: TestInfo) {
    this.page = page;
    this.testInfo = testInfo;
    this.facility = page.locator("#combo_facility");
    this.readmissionCheckbox = page.locator("#chk_hospotal_readmission");
    this.medicaidRadio = page.locator("#radio_program_medicaid");
    this.visitDate = page.locator("#txt_visit_date");
    this.comment = page.locator("#txt_comment");
    this.bookButton = page.locator("#btn-book-appointment");
    this.tanggal = page.getByText("22", { exact: true });
    this.appointmentConfirmation = page.getByRole("heading", {
      name: "Appointment Confirmation",
    });
  }

  async bookAppointment(date: string, notes: string) {
    const testStart = new Date();
    const screenshotPaths: string[] = [];

    await this.facility.selectOption({
      label: "Seoul CURA Healthcare Center",
    });
    await this.page.waitForTimeout(500);
    await SS.screenshot(this.page, screenshotPaths, "Choose Facility");

    await this.readmissionCheckbox.check();
    await this.page.waitForTimeout(500);
    await SS.screenshot(this.page, screenshotPaths, "Click Checkbox");

    await this.medicaidRadio.check();
    await this.page.waitForTimeout(500);
    await SS.screenshot(
      this.page,
      screenshotPaths,
      "Choose Healthcare Program",
    );

    await this.visitDate.click();

    await this.tanggal.visible();
    await this.page.waitForTimeout(500);
    await SS.screenshot(this.page, screenshotPaths, "Date Appear");

    await this.tanggal.click();
    await this.page.waitForTimeout(500);
    await SS.screenshot(this.page, screenshotPaths, "Choose Date");

    await this.comment.fill(notes);
    await this.page.waitForTimeout(500);
    await SS.screenshot(this.page, screenshotPaths, "Fill Comment");

    await this.bookButton.click();

    await this.appointmentConfirmation.visible();
    await this.page.waitForTimeout(500);
    await SS.screenshot(
      this.page,
      screenshotPaths,
      "After Click Button Book Appointment",
    );

    await combineScreenshotsToPdf(
      screenshotPaths,
      "test-results/report/Appointment.pdf",
      {
        testName: this.testInfo.title,
        status: this.testInfo.status ?? "unknown",
        startTime: testStart,
        environment: "UAT",
      },
    );
  }
}

export class SS {
  public static async screenshot(
    page: Page,
    screenshotPaths: string[],
    fileName: string,
  ): Promise<void> {
    const shot = `test-results/step-screenshots/${fileName}.png`;

    await page.screenshot({ path: shot });
    screenshotPaths.push(shot);
  }
}
