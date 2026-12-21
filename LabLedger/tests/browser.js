import { chromium } from "playwright-core";
import { local } from "../db.js";
import mongoose from "mongoose";
import app, { Equipment } from "../app.js";
const b = await chromium.launch({
  executablePath: "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const p = await b.newPage({ viewport: { width: 1360, height: 1080 } });
p.setDefaultTimeout(4000);
await p.goto("http://localhost:3000", { waitUntil: "networkidle" });
await p.screenshot({ path: "docs/inventory.png" });
await p.setViewportSize({ width: 390, height: 844 });
await p.screenshot({ path: "docs/mobile.png" });
await p.click(".pullcord-knob");
await p.waitForSelector("html[data-theme=dark]");
await p.reload();
await p.waitForSelector("html[data-theme=dark]");
await p.getByRole("button", { name: /^On loan/ }).click();
await p.selectOption("select", "Single-board computer");
await p.fill("input[type=search]", "RPI-001");
await p.waitForSelector(".row .loan, .row .overdue");
if ((await p.locator("a.row").count()) !== 1) throw Error("Filter mismatch");
await p.click(".pullcord-knob");
const db = await local(true);
await mongoose.connect(db.getUri("ui"));
await Equipment.init();
const server = app.listen(3333);
try {
  await p.goto("http://localhost:3333");
  await p.click(".btn");
  await p.fill("[name=name]", "ESP32 Development Board");
  await p.fill("[name=assetTag]", "esp-001");
  await p.fill("[name=category]", "Microcontroller");
  await p.click(".btn");
  await p.waitForSelector("[name=borrower]");
  await p.reload();
  const t = await b.newPage();
  await t.goto(p.url());
  for (const tab of [p, t]) {
    await tab.fill("[name=borrower]", "Ananya Sharma");
    await tab.fill("[name=dueDate]", "2030-01-01");
    await tab.click(".btn");
    await tab.waitForSelector(".loan", { timeout: 3000 });
  }
  await t.waitForSelector("[role=alert]", { timeout: 2000 });
  await p.click(".back");
  await p.reload();
  await p.click(".row .loan");
  await p.click(".btn");
  await p.waitForSelector(".history .facts");
  await p.setViewportSize({ width: 1240, height: 900 });
  await p.screenshot({ path: "docs/details.png" });
  await p.route("**/api/equipment", (r) => r.abort());
  await p.click(".back");
  await p.waitForSelector("center button");
  await p.unrouteAll();
  await p.click("center button");
  await p.waitForSelector(".row b");
  console.log("UI passed");
} finally {
  server.close();
  await b.close();
  await mongoose.disconnect();
  await db.stop();
}
