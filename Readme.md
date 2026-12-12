# CURA Healthcare – Playwright Automation CI/CD

Automated end-to-end testing project for the [CURA Healthcare Service](https://katalon-demo-cura.herokuapp.com/) demo website using **Playwright, TypeScript, and Page Object Model (POM)**.

This project supports cross-browser testing, screenshot capture, PDF test reports, and automated email delivery through Resend. GitHub Actions is used to execute the automation tests as part of the CI/CD workflow.

## 1. Technology Stack

| Technology | Purpose |
|---|---|
| Playwright | Web automation testing |
| TypeScript | Programming language |
| Node.js | JavaScript runtime |
| Page Object Model (POM) | Test architecture |
| Chromium | Browser testing |
| Firefox | Browser testing |
| WebKit | Browser testing |
| pdf-lib | PDF report generation |
| Resend | Email delivery |
| GitHub Actions | CI/CD automation |

## 2. Prerequisites

Before starting, make sure you have installed:

- Node.js and npm
- Git
- Visual Studio Code (recommended)
- GitHub account
- Resend account (for email integration)

Check your Node.js and npm versions:

```bash
node -v
npm -v
```

## 3. Project Installation

Clone the repository:

```bash
git clone https://github.com/Zulfahmp/WEB-Cura-CI-CD.git
```

Navigate to the project directory:

```bash
cd WEB-Cura-CI-CD
```

Install dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

For Linux or CI environments:

```bash
npx playwright install --with-deps
```

## 4. Project Structure

The project follows the Page Object Model (POM) architecture.

```text
WEB-Cura-CI-CD/
│
├── .github/
│   └── workflows/
│       └── playwright.yml
│
├── pages/
│   ├── HomePage.ts
│   └── AppointmentPage.ts
│
├── tests/
│   ├── Login.spec.ts
│   ├── Appointment.spec.ts
│   └── EndToEnd.spec.ts
│
├── scripts/
│   └── send-report.mjs
│
├── test-results/
│   └── report/
│       ├── Login.pdf
│       └── Appointment.pdf
│
├── ScreenshotsToPdf.ts
├── playwright.config.ts
├── package.json
├── package-lock.json
├── .env
└── .gitignore
```

*Note: The structure above describes the main project components. Actual folders and files may vary depending on the current implementation.*

## 5. Playwright Configuration

The project uses Chromium, Firefox, and WebKit for cross-browser testing.

Example configuration:

```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  fullyParallel: true,

  reporter: [
    ['list'],
    ['html', { open: 'never' }]
  ],

  use: {
    baseURL: 'https://katalon-demo-cura.herokuapp.com/',
    headless: !process.env.CI,
    screenshot: 'only-on-failure',
    trace: 'on-first-retry',
  },

  workers: process.env.CI ? 1 : undefined,

  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' },
    },
    {
      name: 'firefox',
      use: { browserName: 'firefox' },
    },
    {
      name: 'webkit',
      use: { browserName: 'webkit' },
    },
  ],
});
```

### Important Configuration

- `headless: !process.env.CI`: Runs browsers in headless mode on CI and headed mode locally by default.
- `workers: process.env.CI ? 1 : undefined`: Limits CI execution to one worker to improve execution stability.
- `screenshot: 'only-on-failure'`: Captures screenshots when a test fails.
- `trace: 'on-first-retry'`: Captures trace information on the first retry.

## 6. Running Automation Tests

Run all tests:

```bash
npx playwright test
```

Run a specific test file:

```bash
npx playwright test tests/Login.spec.ts
```

Run the End-to-End test:

```bash
npx playwright test tests/EndToEnd.spec.ts
```

Run tests with a visible browser:

```bash
npx playwright test --headed
```

Run tests using one worker:

```bash
npx playwright test --workers=1
```

Run a specific browser project:

```bash
npx playwright test --project=chromium
```

```bash
npx playwright test --project=firefox
```

```bash
npx playwright test --project=webkit
```

## 7. HTML Test Report

After test execution, open the Playwright HTML report:

```bash
npx playwright show-report
```

The HTML report provides test execution details, including passed tests, failed tests, and execution information.

## 8. Screenshot and PDF Report Generation

This project also generates PDF reports containing screenshots from automation execution.

The PDF generation uses the `pdf-lib` library.

Install the library if it is not already installed:

```bash
npm install pdf-lib
```

Example import:

```typescript
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
```

The report helper is responsible for:

1. Creating a PDF document.
2. Adding report titles.
3. Loading screenshots.
4. Embedding screenshots into PDF pages.
5. Saving the generated PDF file.

Generated reports:

```text
test-results/
└── report/
    ├── Login.pdf
    └── Appointment.pdf
```

The report generation is integrated into the Page Object methods so that PDF reports can be generated after the corresponding automation steps.

## 9. Resend Email Integration

Resend is used to automatically send generated PDF reports through email.

### 9.1 Create a Resend Account

1. Visit https://resend.com/
2. Create an account.
3. Open the API Keys section.
4. Generate an API key.
5. Keep the API key secure.

### 9.2 Install Dependencies

```bash
npm install resend dotenv
```

### 9.3 Configure Environment Variables

Create a `.env` file in the project root:

```env
RESEND_API_KEY=re_your_api_key
EMAIL_FROM=onboarding@resend.dev
EMAIL_TO=your-email@example.com
```

Replace the values with your own configuration.

**Important:** Resend sandbox mode only allows sending to the account owner's verified email address. To send to other recipients, configure and verify your own domain in Resend.

### 9.4 Create the Email Script

Create:

```text
scripts/send-report.mjs
```

Example implementation:

```javascript
import "dotenv/config";
import { Resend } from "resend";
import fs from "node:fs";
import path from "node:path";

const resend = new Resend(process.env.RESEND_API_KEY);

const reportDirectory = "test-results/report";

const reportFiles = [
  "Login.pdf",
  "Appointment.pdf",
];

const attachments = reportFiles
  .filter((file) =>
    fs.existsSync(path.join(reportDirectory, file))
  )
  .map((file) => ({
    filename: file,
    content: fs.readFileSync(
      path.join(reportDirectory, file)
    ),
  }));

if (
  !process.env.RESEND_API_KEY ||
  !process.env.EMAIL_FROM ||
  !process.env.EMAIL_TO
) {
  throw new Error("Email configuration is incomplete.");
}

if (attachments.length === 0) {
  throw new Error("PDF reports were not found.");
}

const { data, error } = await resend.emails.send({
  from: process.env.EMAIL_FROM,
  to: [process.env.EMAIL_TO],
  subject: "Playwright Automation Test Report",
  html: `
    <h2>CURA Healthcare Automation Report</h2>
    <p>Playwright automation testing has finished.</p>
    <p>Please find the PDF reports attached.</p>
    <p>Regards,<br>QA Automation</p>
  `,
  attachments,
});

if (error) {
  console.error("Failed to send email:", error);
  process.exit(1);
}

console.log("Email sent successfully!");
console.log("Email ID:", data?.id);
console.log(
  "Attached reports:",
  attachments.map((file) => file.filename)
);
```

### 9.5 Test Email Locally

First, execute the automation tests to generate the PDF files:

```bash
npx playwright test tests/EndToEnd.spec.ts --headed --workers=1
```

Then execute the email script:

```bash
node scripts/send-report.mjs
```

If the configuration is correct, Resend will send an email containing the generated PDF attachments.

## 10. GitHub Actions CI/CD Setup

GitHub Actions automates the testing process whenever the configured workflow is triggered.

Workflow location:

```text
.github/workflows/playwright.yml
```

### 10.1 Configure GitHub Secrets

Navigate to:

```text
GitHub Repository
  → Settings
  → Secrets and variables
  → Actions
  → New repository secret
```

Create the following secrets:

| Secret Name | Description |
|---|---|
| `RESEND_API_KEY` | Resend API key |
| `EMAIL_FROM` | Sender email address |
| `EMAIL_TO` | Recipient email address |

Do not store API keys or credentials directly in the workflow file.

### 10.2 GitHub Actions Workflow

Example workflow:

```yaml
name: Playwright Automation CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:

jobs:
  test:
    timeout-minutes: 60
    runs-on: ubuntu-latest

    steps:
      - name: Checkout Repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - name: Install Dependencies
        run: npm ci

      - name: Install Playwright Browsers
        run: npx playwright install --with-deps

      - name: Run Playwright Tests
        run: npx playwright test tests/EndToEnd.spec.ts --workers=1

      - name: Upload HTML Report and Test Results
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: |
            playwright-report/
            test-results/
          retention-days: 30

      - name: Send PDF Report via Email
        if: always() && hashFiles('test-results/report/*.pdf') != ''
        run: node scripts/send-report.mjs
        env:
          RESEND_API_KEY: ${{ secrets.RESEND_API_KEY }}
          EMAIL_FROM: ${{ secrets.EMAIL_FROM }}
          EMAIL_TO: ${{ secrets.EMAIL_TO }}
```

*Note: This is a workflow template based on the discussed setup. Keep your existing workflow triggers, Node.js version, and test commands if they differ.*

### 10.3 Workflow Execution

The CI/CD process follows this sequence:

1. GitHub Actions checks out the repository.
2. Node.js environment is configured.
3. Project dependencies are installed.
4. Playwright browsers are installed.
5. End-to-End automation tests are executed.
6. HTML report and test results are uploaded as artifacts.
7. PDF reports are sent through Resend.

The email step uses `if: always()` so it can run even when the test step fails, provided that at least one PDF report exists.

## 11. Git Ignore Configuration

Make sure sensitive files and temporary test outputs are not committed.

Example `.gitignore`:

```gitignore
node_modules/
.env

playwright-report/
test-results/

.DS_Store
```

If you want to keep generated PDF reports in Git, adjust the ignore rules accordingly. GitHub Actions artifacts can be used to retain generated reports without committing them to the repository.

## 12. Troubleshooting

### Browser Launch Error in GitHub Actions

Make sure CI uses headless browser execution:

```typescript
headless: !process.env.CI
```

### Test Execution Is Unstable

Try limiting the number of workers:

```bash
npx playwright test --workers=1
```

### PDF Report Is Not Generated

Check:

- Screenshot paths are valid.
- The PDF generation method is executed.
- The output directory exists.
- The PDF files are created before the email step.

### Email Is Not Sent

Check:

- `RESEND_API_KEY` is valid.
- GitHub Secrets are configured correctly.
- Sender domain is verified or sandbox restrictions are respected.
- PDF files exist in `test-results/report/`.
- GitHub Actions logs for Resend errors.

### PDF Reports Have the Same Content Across Browsers

If all browser projects write to the same PDF filenames, later executions can overwrite earlier reports.

Consider using browser-specific filenames, for example:

```text
Login-chromium.pdf
Login-firefox.pdf
Login-webkit.pdf
```

## 13. Future Improvements

Potential improvements for this project:

- Browser-specific PDF reports.
- Test execution summary in email.
- Automated test failure notifications.
- More test scenarios and test data management.
- Improved PDF report layout.
- Scheduled regression testing.

## 14. Author

**QA Automation Engineer**

GitHub: https://github.com/Zulfahmp

Portfolio: https://sites.google.com/view/zulprmta/beranda

LinkedIn: https://www.linkedin.com/in/zulfa-hidayat-maulana-pramita-05399b1b6/

---

*This is a personal QA automation portfolio project, adapted from real-world testing workflows (with all sensitive/internal details removed or replaced with dummy data).*