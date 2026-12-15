import { Locator, Page, TestInfo } from "@playwright/test";
import { combineScreenshotsToPdf } from "../Helper/ScreenshotsToPdf";

export class HomePage {
  readonly page: Page;
  readonly testInfo: TestInfo;
  readonly makeAppointmentButton: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly btnSideMenu: Locator;
  readonly visitDate: Locator;

  constructor(page: Page, testInfo: TestInfo) {
    this.page = page;
    this.testInfo = testInfo;
    this.makeAppointmentButton = page.locator("#btn-make-appointment");
    this.usernameInput = page.locator("#txt-username");
    this.passwordInput = page.locator("#txt-password");
    this.loginButton = page.locator("#btn-login");
    this.btnSideMenu = page.locator("i.fa.fa-bars");
    this.visitDate = page.locator("#txt_visit_date");
  }

  async Login() {
    const username = process.env.CURA_USERNAME;
    const password = process.env.CURA_PASSWORD;

    const testStart = new Date();
    const screenshotPaths: string[] = [];
    await this.page.goto("/");
    await this.page.waitForTimeout(500);
    await SS.screenshot(this.page, screenshotPaths, "Open Web");

    await this.makeAppointmentButton.click();
    await this.page.waitForTimeout(500);
    await SS.screenshot(this.page, screenshotPaths, "Login Page");

    if (!username || !password) {
      throw new Error("CURA_USERNAME or CURA_PASSWORD is missing!");
    }

    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.visitDate.visible();
    await this.page.waitForTimeout(500);
    await SS.screenshot(
      this.page,
      screenshotPaths,
      "Fill Username and Password",
    );

    await combineScreenshotsToPdf(
      screenshotPaths,
      `test-results/report/Login.pdf`,
      {
        testName: "Login",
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
