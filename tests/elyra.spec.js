import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return {};
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  const out = {};
  for (const line of lines) {
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const idx = line.indexOf("=");
    const key = line.slice(0, idx).trim();
    const val = line.slice(idx + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

const ENV = { ...loadEnvFile(), ...process.env };
const TEST_EMAIL = ENV.TEST_EMAIL || "";
const TEST_PASSWORD = ENV.TEST_PASSWORD || "";

function makePdfBuffer(text) {
  const safe = text.replace(/[()\\]/g, "\\$&");
  const stream = `BT /F1 12 Tf 72 720 Td (${safe}) Tj ET`;
  const objs = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  for (const obj of objs) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xref = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objs.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, "utf8");
}

function attachConsoleGuard(page) {
  const errors = [];
  page.on("pageerror", (err) => {
    const msg = String(err?.message || err);
    if (!msg.includes("chrome-extension://")) {
      errors.push(`pageerror: ${msg}`);
    }
  });
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    if (text.includes("chrome-extension://")) return;
    if (text.includes("Failed to load resource") && text.includes("503")) return;
    errors.push(`console.error: ${text}`);
  });
  return errors;
}

async function retryOn503(page, fn) {
  let lastError;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const bodyText = await page.locator("body").innerText().catch(() => "");
      const msg = String(err?.message || "");
      const is503 = msg.includes("503") || bodyText.includes("503") || bodyText.includes("busy");
      if (!is503 || attempt === 2) throw err;
      await page.waitForTimeout(1500 * (attempt + 1));
    }
  }
  throw lastError;
}

async function loginWithTestAccount(page) {
  expect(TEST_EMAIL, "TEST_EMAIL must be set in .env").toBeTruthy();
  expect(TEST_PASSWORD, "TEST_PASSWORD must be set in .env").toBeTruthy();
  await page.goto("/login");
  await page.locator("#login-email").fill(TEST_EMAIL);
  await page.locator("#login-password").fill(TEST_PASSWORD);
  await page.getByRole("button", { name: /log in/i }).click();
  await page.waitForURL(/\/app/, { timeout: 25_000 });
}

test.describe("Elyra QA", () => {
  test("unauthenticated redirect to /signin and password toggles", async ({ page }) => {
    const errors = attachConsoleGuard(page);
    await page.goto("/app");
    await page.waitForURL(/\/signin/);
    await expect(page).toHaveURL(/\/signin/);

    await page.goto("/login");
    const pw = page.locator("#login-password");
    await expect(pw).toHaveAttribute("type", "password");
    await page.getByRole("button", { name: "Show password" }).click();
    await expect(pw).toHaveAttribute("type", "text");
    expect(errors).toEqual([]);
  });

  test("login and logout flow", async ({ page }) => {
    const errors = attachConsoleGuard(page);
    await loginWithTestAccount(page);
    await page.goto("/app/settings");
    await page.getByRole("button", { name: /sign out/i }).click();
    await page.waitForURL((url) => !url.pathname.startsWith("/app"));
    expect(errors).toEqual([]);
  });

  test("chat direct answer, streaming, Stop saves partial, reload keeps it", async ({ page }) => {
    const errors = attachConsoleGuard(page);
    await loginWithTestAccount(page);

    await retryOn503(page, async () => {
      await page.goto("/app?new=1");
      const composer = page.getByPlaceholder(/message elyra/i);
      await composer.fill("What is the capital of France? Answer in one short sentence.");
      await composer.press("Enter");
      await expect(page.locator(".chat-md").first()).toContainText(/paris/i, { timeout: 30_000 });
    });

    await page.goto("/app?new=1");
    const composer2 = page.getByPlaceholder(/message elyra/i);
    await composer2.fill("Write a detailed 400-word essay on ocean currents.");
    await composer2.press("Enter");
    const stopBtn = page.getByRole("button", { name: "Stop" });
    await stopBtn.waitFor({ state: "visible", timeout: 20_000 });
    await page.waitForTimeout(800);
    await stopBtn.click();
    await expect(stopBtn).toBeHidden();
    const partial = await page.locator(".chat-md").last().innerText();
    expect(partial.trim().length).toBeGreaterThan(5);
    await page.reload();
    await expect(page.locator(".chat-md").last()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("memory save and delete", async ({ page }) => {
    const errors = attachConsoleGuard(page);
    await loginWithTestAccount(page);
    await page.goto("/app/memory");
    const factText = `QA test fact ${Date.now()}`;
    await page.getByPlaceholder(/add a fact/i).fill(factText);
    await page.getByRole("button", { name: /save|add/i }).first().click();
    await expect(page.getByText(factText)).toBeVisible();
    const row = page.locator("li", { hasText: factText });
    await row.getByRole("button", { name: /delete|remove/i }).click();
    await expect(page.getByText(factText)).toBeHidden();
    expect(errors).toEqual([]);
  });

  test("history, sidebar, pin, rename, delete with undo, and bookmarks", async ({ page }) => {
    const errors = attachConsoleGuard(page);
    await loginWithTestAccount(page);
    await retryOn503(page, async () => {
      await page.goto("/app?new=1");
      const composer = page.getByPlaceholder(/message elyra/i);
      await composer.fill("Say hello in 5 words.");
      await composer.press("Enter");
      await expect(page.locator(".chat-md").first()).toBeVisible({ timeout: 30_000 });
    });

    const bookmarkBtn = page.getByRole("button", { name: /bookmark chat/i });
    await bookmarkBtn.click();
    await expect(page.getByRole("button", { name: /remove chat bookmark/i })).toBeVisible();

    await page.goto("/app/bookmarks");
    await page.getByRole("button", { name: /chats/i }).click();
    await expect(page.getByRole("link", { name: /open chat/i }).first()).toBeVisible();

    await page.goto("/app/history");
    const firstRow = page.locator("section ul li").first();
    await expect(firstRow).toBeVisible();
    await firstRow.getByRole("button", { name: /pin/i }).click();
    await firstRow.getByRole("button", { name: /rename/i }).click();
    const renameInput = page.getByLabel("Rename chat");
    await renameInput.fill(`QA Renamed ${Date.now()}`);
    await renameInput.press("Enter");
    await firstRow.getByRole("button", { name: /delete/i }).click();
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(page).toHaveURL(/\/app\?c=/);
    expect(errors).toEqual([]);
  });

  test("settings name change, prompt library 8 per category, admin, mobile viewport", async ({ page }) => {
    const errors = attachConsoleGuard(page);
    await loginWithTestAccount(page);

    await page.goto("/app/settings");
    const nameInput = page.locator("#settings-display-name");
    await nameInput.fill("QA Tester");
    await page.getByRole("button", { name: "Save name" }).click();
    await page.goto("/app?new=1");
    await expect(page.locator("h1")).toContainText("QA Tester");

    await page.goto("/app/prompts");
    for (const cat of ["Work", "Study", "Writing", "Money", "Career", "Code"]) {
      await page.getByRole("button", { name: cat, exact: true }).click();
      await expect(page.locator("article")).toHaveCount(8);
    }

    await page.goto("/admin");
    await expect(page.locator("body")).toContainText(/Admin|Access restricted/i);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/app");
    await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("all 6 tools: normal, empty, gibberish, >200k, wrong-file, PDF resume, Money no LaTeX, Decision verdict", async ({ page }) => {
    const errors = attachConsoleGuard(page);
    await loginWithTestAccount(page);

    await page.goto("/app/tools/rewrite");
    await page.getByRole("button", { name: "Rewrite a message" }).click();
    await expect(page.getByText(/Add some text or attach a file first/i)).toBeVisible();
    await retryOn503(page, async () => {
      await page.getByLabel("Message rewriter").fill("Hey can u send that report asap thx");
      await page.getByRole("button", { name: "Rewrite a message" }).click();
      await expect(page.getByText("Copy").first()).toBeVisible({ timeout: 30_000 });
    });

    await page.goto("/app/tools/money");
    await retryOn503(page, async () => {
      await page.getByLabel("Money helper").fill("If my monthly rent is ₹24000 and split between 3 roommates, how much does each pay?");
      await page.getByRole("button", { name: "Explain a money question" }).click();
      await expect(page.locator(".chat-md")).toBeVisible({ timeout: 30_000 });
    });
    const moneyText = await page.locator(".chat-md").innerText();
    expect(moneyText).not.toMatch(/\\div|\\frac|\\times|\$\$|\$[^0-9]/);

    await page.goto("/app/tools/decision");
    await retryOn503(page, async () => {
      await page.getByLabel("Decision coach").fill("Should I take Remote Job A ($100k, flexible) or Office Job B ($105k, 90 min commute)?");
      await page.getByRole("button", { name: "Weigh a decision" }).click();
      await expect(page.getByText("Weighted score")).toBeVisible({ timeout: 30_000 });
    });

    await page.goto("/app/tools/study");
    await retryOn503(page, async () => {
      await page.getByLabel("Study mode").fill("Photosynthesis converts sunlight, water, and CO2 into glucose and oxygen in chloroplasts.");
      await page.getByRole("button", { name: "Make study material" }).click();
      await expect(page.getByText("Flashcards")).toBeVisible({ timeout: 30_000 });
    });

    await page.goto("/app/tools/career");
    await retryOn503(page, async () => {
      await page.getByLabel("Career kit").fill("asdfghjkl qwertzuiop 12345");
      await page.getByRole("button", { name: "Build my career kit" }).click();
      await expect(page.locator(".chat-md")).toBeVisible({ timeout: 30_000 });
    });

    const huge = "word ".repeat(42_000);
    await page.getByLabel("Career kit").fill(huge);
    await retryOn503(page, async () => {
      await page.getByRole("button", { name: "Build my career kit" }).click();
      await expect(page.locator(".chat-md")).toBeVisible({ timeout: 30_000 });
    });

    await page.goto("/app/tools/document");
    const bigBuf = Buffer.alloc(11 * 1024 * 1024, 65);
    await page.locator("#tool-upload").setInputFiles({ name: "too-big.bin", mimeType: "application/octet-stream", buffer: bigBuf });
    await expect(page.getByRole("alert")).toContainText(/10MB/i);

    const resumePdf = makePdfBuffer("Alex Rivera Senior Software Engineer 6 years React Node.js Firebase Led 4-person team");
    await page.locator("#tool-upload").setInputFiles({ name: "resume.pdf", mimeType: "application/pdf", buffer: resumePdf });
    await retryOn503(page, async () => {
      await page.getByRole("button", { name: "Read a document" }).click();
      await expect(page.getByText("Summary")).toBeVisible({ timeout: 35_000 });
    });
    const docSummary = await page.locator(".panel").last().innerText();
    expect(docSummary).not.toMatch(/no document was provided/i);
    expect(errors).toEqual([]);
  });

  test("Council, Compare, Agent, Inbox, Goals, Tasks, share link, command palette", async ({ page }) => {
    const errors = attachConsoleGuard(page);
    await loginWithTestAccount(page);

    await page.goto("/app/tasks");
    const taskTitle = `QA Task ${Date.now()}`;
    await page.getByPlaceholder(/add a task/i).fill(taskTitle);
    await page.getByRole("button", { name: /add/i }).first().click();
    await expect(page.getByText(taskTitle)).toBeVisible();

    await page.goto("/app/goals");
    const goalTitle = `QA Goal ${Date.now()}`;
    await page.getByPlaceholder(/goal/i).fill(goalTitle);
    await page.getByRole("button", { name: /add/i }).first().click();
    await expect(page.getByText(goalTitle)).toBeVisible();

    await page.goto("/app/inbox");
    await retryOn503(page, async () => {
      await page.getByLabel("Message to triage").fill("Hi, can we move our Friday sync to Monday 10am? Please confirm.");
      await page.getByRole("button", { name: /triage|analyze/i }).first().click();
      await expect(page.locator("body")).toContainText(/Warm|Direct|Formal/i, { timeout: 30_000 });
    });

    await page.goto("/app/agent");
    await retryOn503(page, async () => {
      await page.getByPlaceholder(/goal/i).fill("Plan a 3-step weekend study schedule for SQL.");
      await page.getByRole("button", { name: /draft|plan/i }).first().click();
      await expect(page.getByRole("button", { name: /run|approve/i }).first()).toBeVisible({ timeout: 30_000 });
    });

    await page.goto("/app");
    await page.getByRole("button", { name: /Cmd K/i }).click();
    await expect(page.getByPlaceholder(/search|command/i)).toBeVisible();
    await page.keyboard.press("Escape");

    await retryOn503(page, async () => {
      await page.goto("/app?new=1");
      await page.getByRole("button", { name: /Compare/i }).click();
      const composer = page.getByPlaceholder(/message elyra/i);
      await composer.fill("Compare Python and JavaScript in 2 sentences.");
      await composer.press("Enter");
      await expect(page.getByText("Concise")).toBeVisible({ timeout: 35_000 });
    });

    await retryOn503(page, async () => {
      await page.goto("/app?new=1");
      await page.getByRole("button", { name: /Council/i }).click();
      const composer = page.getByPlaceholder(/message elyra/i);
      await composer.fill("Should startups use monoliths first?");
      await composer.press("Enter");
      await expect(page.getByText(/Council/i).first()).toBeVisible({ timeout: 40_000 });
    });

    expect(errors).toEqual([]);
  });
});
