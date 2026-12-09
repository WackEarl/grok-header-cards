// Registration and backward-compatibility tests for the rename
// grok-header-cards -> header-alerts-card. Runs the card file in a real
// browser (Google Chrome via Playwright).
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CARD_FILE = "lovelace-header-cards.js";

let server;
let baseUrl;
let browser;

before(async () => {
  server = http.createServer((req, res) => {
    const file = path.join(root, decodeURIComponent(new URL(req.url, "http://x").pathname));
    if (file.startsWith(root) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      res.setHeader("content-type", file.endsWith(".js") ? "text/javascript" : "text/html");
      res.end(fs.readFileSync(file));
      return;
    }
    if (req.url === "/") {
      res.setHeader("content-type", "text/html");
      res.end("<!doctype html><html><body></body></html>");
      return;
    }
    res.statusCode = 404;
    res.end();
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
  // Prefer an installed Google Chrome; otherwise use Playwright's Chromium
  // (CI installs it with `npx playwright install chromium`).
  const candidates = [process.env.CHROME_PATH, "/usr/bin/google-chrome"].filter(Boolean);
  const executablePath = candidates.find((c) => fs.existsSync(c));
  browser = await chromium.launch(executablePath ? { executablePath } : {});
});

after(async () => {
  await browser?.close();
  await new Promise((resolve) => server.close(resolve));
});

async function loadCard() {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${baseUrl}/`);
  await page.addScriptTag({ url: `${baseUrl}/${CARD_FILE}` });
  return { page, errors };
}

test("loads without errors and registers the original and the new tag", async () => {
  const { page, errors } = await loadCard();
  const tags = await page.evaluate(() =>
    ["header-cards", "header-cards-editor", "header-alerts-card", "header-alerts-card-editor"].map(
      (t) => !!customElements.get(t),
    ),
  );
  assert.deepEqual(tags, [true, true, true, true]);
  assert.deepEqual(errors, []);
  await page.close();
});

test("both tags create the same card and use the same editor", async () => {
  const { page } = await loadCard();
  const result = await page.evaluate(() => {
    const out = {};
    for (const tag of ["header-cards", "header-alerts-card"]) {
      const el = document.createElement(tag);
      document.body.appendChild(el);
      el.setConfig({ labels: ["alert"] });
      out[tag] = {
        isCard: el instanceof customElements.get("header-cards"),
        editor: customElements.get(tag).getConfigElement().localName,
      };
    }
    return out;
  });
  assert.equal(result["header-cards"].isCard, true);
  assert.equal(result["header-alerts-card"].isCard, true);
  assert.equal(result["header-cards"].editor, "header-cards-editor");
  // The new tag inherits getConfigElement, so it opens the original editor.
  assert.equal(result["header-alerts-card"].editor, "header-cards-editor");
  await page.close();
});

test("the card picker lists the card once", async () => {
  const { page } = await loadCard();
  const types = await page.evaluate(() => window.customCards.map((c) => c.type));
  assert.deepEqual(types, ["header-cards"]);
  await page.close();
});

test("nested self card is recognised under both types and not hosted", async () => {
  const { page } = await loadCard();
  const result = await page.evaluate(() => {
    const run = (type) =>
      normalize({
        cards: [{ type, labels: ["nested"] }, { type: "custom:mushroom-chips-card" }],
      });
    return { old: run("custom:header-cards"), neu: run("custom:header-alerts-card") };
  });
  for (const key of ["old", "neu"]) {
    assert.deepEqual(result[key].labels, ["nested"], key);
    assert.deepEqual(
      result[key].cards.map((c) => c.type),
      ["custom:mushroom-chips-card"],
      key,
    );
  }
  await page.close();
});

test("hacs.json points to the shipped file", () => {
  const hacs = JSON.parse(fs.readFileSync(path.join(root, "hacs.json"), "utf8"));
  assert.equal(hacs.filename, CARD_FILE);
  assert.ok(fs.existsSync(path.join(root, hacs.filename)));
  assert.equal(hacs.name, "Header Alerts Card");
});
