import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const FRONTEND_URL = 'http://localhost:5175';
const SCREENSHOTS_DIR = path.resolve('../docs/screenshots');
const SAMPLE_PDF = path.resolve('./sample-ml-notes.pdf');

fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

const run = async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
  });

  const shot = async (filename, fullPage = false) => {
    await page.waitForTimeout(500);
    await page.screenshot({
      path: path.join(SCREENSHOTS_DIR, filename),
      fullPage,
    });
    console.log(`Captured: ${filename}`);
  };

  try {
    // 1. Homepage
    await page.goto(`${FRONTEND_URL}/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Meet the Developer');
    await shot('homepage.png');

    // 2. Register Page
    await page.goto(`${FRONTEND_URL}/register`, { waitUntil: 'networkidle' });
    await shot('register.png');

    // 3. Login Page & Demo Student Login
    await page.goto(`${FRONTEND_URL}/login`, { waitUntil: 'networkidle' });
    await shot('login.png');

    await page.click('button:has-text("Demo Student")');
    await page.click('button:has-text("Sign In")');
    await page.waitForURL('**/dashboard', { timeout: 15000 });
    await page.waitForSelector('text=Enrolled Courses');
    await page.waitForTimeout(800);
    // 4. Student Dashboard
    await shot('dashboard.png');

    // 5. Course Listing
    await page.goto(`${FRONTEND_URL}/courses`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Machine Learning');
    await shot('courses.png');

    // Check Course Details
    await page.click('text=View Details >> nth=0');
    await page.waitForURL('**/courses/**');
    await page.waitForSelector('text=Course Lessons');

    // 6. PDF Upload Page + Real PDF Upload
    await page.goto(`${FRONTEND_URL}/upload-pdf`, { waitUntil: 'networkidle' });
    await page.fill('input[placeholder*="Neural Networks"]', 'ML & Random Forest Notes');
    await page.setInputFiles('input[type="file"]', SAMPLE_PDF);
    await page.click('button:has-text("Upload & Extract PDF")');
    await page.waitForSelector('text=ML & Random Forest Notes', { timeout: 15000 });
    await shot('pdf-upload.png');

    // 7. AI Chatbot Page + Send Message
    await page.goto(`${FRONTEND_URL}/chatbot`, { waitUntil: 'networkidle' });
    await page.fill('input[placeholder*="Ask a question"]', 'Explain Random Forest Regression briefly.');
    await page.click('button:has-text("Send")');
    await page.waitForSelector('text=AI Learning Assistant');
    await page.waitForTimeout(1500);
    await shot('ai-chatbot.png');

    // 8. AI Quiz Generator Page
    await page.goto(`${FRONTEND_URL}/quiz-generator`, { waitUntil: 'networkidle' });
    await page.fill('input[placeholder*="Random Forest"]', 'Random Forest Regression');
    await page.selectOption('select >> nth=2', '3');
    await shot('quiz-generator.png');

    // Generate & Start Quiz
    await page.click('button:has-text("Generate & Start Quiz")');
    await page.waitForURL('**/quiz/**', { timeout: 20000 });
    await page.waitForSelector('text=Q1.');

    // Answer all questions
    const optionButtons = await page.locator('button:has-text("True"), button:has-text("Random")').all();
    for (const btn of optionButtons.slice(0, 2)) {
      await btn.click().catch(() => {});
    }
    const textareas = await page.locator('textarea').all();
    for (const ta of textareas) {
      await ta.fill('Random Forest averages multiple decision trees to reduce variance.');
    }
    // 9. Quiz Attempt Page
    await shot('quiz-attempt.png');

    // Submit Quiz -> Quiz Results
    await page.click('button:has-text("Submit Quiz")');
    await page.waitForURL('**/quiz-results/**', { timeout: 15000 });
    await page.waitForSelector('text=Quiz Evaluation Report');
    // 10. Quiz Results Page
    await shot('quiz-results.png');

    // 11. Performance Analytics Page (ML Prediction)
    await page.goto(`${FRONTEND_URL}/analytics`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Expected Academic Performance');
    await page.waitForTimeout(800);
    await shot('analytics.png');

    // Check Recommendations & Profile
    await page.goto(`${FRONTEND_URL}/recommendations`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Personalized Learning Recommendations');
    await page.goto(`${FRONTEND_URL}/profile`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Edit Profile Details');

    // Logout and login as Admin
    await page.click('button[title="Logout"]');
    await page.waitForURL('**/login');
    await page.click('button:has-text("Demo Admin")');
    await page.click('button:has-text("Sign In")');
    await page.waitForURL('**/admin', { timeout: 15000 });
    await page.waitForSelector('text=Admin Control Center');
    await page.waitForTimeout(800);
    // 12. Admin Dashboard
    await shot('admin-dashboard.png');

    // Verify Admin subpages & public pages
    await page.goto(`${FRONTEND_URL}/admin/courses`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Course & Content Management');
    await page.goto(`${FRONTEND_URL}/admin/students`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Student & Resource Management');
    await page.goto(`${FRONTEND_URL}/about`, { waitUntil: 'networkidle' });
    await page.goto(`${FRONTEND_URL}/contact`, { waitUntil: 'networkidle' });
    await page.goto(`${FRONTEND_URL}/unknown-page-404`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=404');

    console.log('ALL E2E FLOWS PASSED!');
    if (consoleErrors.length > 0) {
      console.warn('Console errors detected:', consoleErrors);
    } else {
      console.log('Zero console/page errors!');
    }
  } finally {
    await browser.close();
  }
};

run().catch((err) => {
  console.error('E2E Test Failed:', err);
  process.exit(1);
});
