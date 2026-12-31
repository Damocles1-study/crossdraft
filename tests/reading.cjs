"use strict";

// 默认从本仓库离线打开。也可提供以 / 结尾的部署根地址。
const { chromium, webkit } = require("playwright");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const home = process.env.SITE || pathToFileURL(path.resolve(__dirname, "../index.html")).href;
const local = home.startsWith("file:");
const useWebKit = process.argv.includes("--webkit");

async function tour(browser, width, height) {
  const context = await browser.newContext({
    viewport: { width, height }, offline: local && !useWebKit,
    isMobile: width < 1024, hasTouch: width < 1024, locale: "zh-CN"
  });
  // WebKit 的 offline 模拟也会挡住 file: 主文档，改为单独禁用 HTTP。
  if (local) await context.route(/^https?:/, route => route.abort());
  const page = await context.newPage();
  const errors = [];
  page.setDefaultTimeout(local ? 8000 : 30000);
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", msg => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("response", res => {
    if (res.status() >= 400) errors.push(res.status() + ": " + res.url());
  });
  page.on("request", req => {
    if (local && /^https?:/.test(req.url())) errors.push("unexpected network request");
  });

  async function loaded() {
    await page.waitForLoadState("load");
    const ok = await page.evaluate(async () => {
      await document.fonts.ready;
      const imgs = [...document.images].filter(im => im.hasAttribute("src"));
      for (const img of imgs) img.loading = "eager";
      await Promise.all(imgs.map(im => im.decode()));
      return document.documentElement.scrollWidth <= innerWidth + 1;
    });
    assert(ok, "Unexpected horizontal overflow");
  }
  try {
    await page.goto(home + "#page=4&cut=56");
    await loaded();
    assert.equal(await page.inputValue("#split"), "56");
    await page.click("#menu");
    await page.click("#companion");
    await page.waitForURL("**/on-my-way/index.html");
    await loaded();
    assert.equal(await page.locator("section").count(), 8);
    assert.equal(await page.locator("details").count(), 16);
    for (const summary of await page.locator("summary").all()) {
      await summary.click();
    }
    assert.equal(await page.locator("details[open]").count(), 16);
    assert.equal(await page.locator("#borrowed-red img").getAttribute("src"), "../art/red.jpg");
    const last = await page.locator("main img").evaluateAll(imgs => imgs.map(im => im.src));
    assert.equal(last[6], last[7]);
    await page.click('header a[href="book.html"]');
    await page.waitForURL("**/on-my-way/book.html");
    await loaded();
    assert.equal(await page.locator("main section").count(), 8);
    for (let i = 1; i < 8; i++) {
      await page.click("#p" + i + " a[href='#p" + (i + 1) + "']");
      await page.waitForURL("**/book.html#p" + (i + 1));
    }
    await page.click(".to-long");
    await page.waitForURL("**/book.html#long");
    await loaded();
    await page.reload();
    assert(await page.locator(".to-book").isVisible());
    await page.click(".to-book");
    await page.click('#p2 a[href="index.html#borrowed-red"]');
    await page.waitForURL("**/on-my-way/index.html#borrowed-red");
    await loaded();
    await page.click('header a[href="../index.html"]');
    await page.waitForURL(url => url.pathname.endsWith("/index.html") && !url.pathname.endsWith("/on-my-way/index.html"));
    await loaded();
    assert.equal(await page.innerText("#num span:first-child"), "01");
    assert.deepEqual(errors, []);
    console.log(width + " × " + height + "  主册、16 段画记、8 页、长图、刷新及返回通过");
  } finally {
    await context.close();
  }
}

(async () => {
  const browser = useWebKit ? await webkit.launch() : await chromium.launch({ channel: "chrome" });
  try {
    for (const [width, height] of [[1320, 820], [390, 844], [820, 1180], [320, 640]]) {
      await tour(browser, width, height);
    }
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
