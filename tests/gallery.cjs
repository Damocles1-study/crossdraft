"use strict";

// 只打开本地文件。--capture 用 Chrome 直接重拍 README 的四张截图。
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium, webkit } = require("playwright");

const root = path.resolve(__dirname, "..");
const url = pathToFileURL(path.join(root, "index.html")).href;
const useWebKit = process.argv.includes("--webkit");
const capture = process.argv.includes("--capture") && !useWebKit;
const sizes = [[1320, 820], [820, 1180], [390, 844], [320, 640], [667, 375]];
const zh = ["过堂风", "借来的红", "投递", "盐场", "早班渡", "候船亭", "坐下以后", "目送", "补帆"];
const en = ["Crossdraft", "Borrowed Red", "Against the Grain", "Salt Pans", "First Crossing",
  "Ferry Shelter", "A Seated Horizon", "Watching It Go", "The Sailmaker"];

async function ready(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(img => img.decode()));
  });
}

async function screenshot(page, name) {
  if (!capture) return;
  await page.mouse.move(0, 0);
  await ready(page);
  await page.screenshot({
    path: path.join(root, "screenshots", name + ".jpg"),
    type: "jpeg",
    quality: 90
  });
}

// 由浏览器派发连续的触摸事件，检查横滑不会误开大图或把对照页翻走。
async function swipe(page, from, to) {
  const session = await page.context().newCDPSession(page);
  const rect = await page.locator("#frame").boundingBox();
  const move = (type, fraction) => session.send("Input.dispatchTouchEvent", {
    type,
    touchPoints: fraction == null ? [] : [{
      x: Math.round(rect.x + rect.width * fraction),
      y: Math.round(rect.y + rect.height / 2)
    }]
  });
  await move("touchStart", from);
  for (let n = 1; n <= 8; n++) await move("touchMove", from + (to - from) * n / 8);
  await move("touchEnd");
  await session.detach();
}

async function check(browser, width, height) {
  const mobile = width < 1000;
  const page = await browser.newPage({
    viewport: { width, height }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile
  });
  const faults = [];
  page.setDefaultTimeout(6000);
  page.on("pageerror", error => faults.push(error.message));
  page.on("console", m => { if (m.type() === "error") faults.push(m.text()); });
  await page.route(/^https?:/, route => {
    faults.push("Unexpected network request");
    return route.abort();
  });
  const el = name => page.locator("#" + name);
  const click = name => mobile ? el(name).tap() : el(name).click();
  const key = name => page.keyboard.press(name);
  const title = () => el("work").textContent();
  const split = () => el("split").inputValue();
  const visible = name => el(name).isVisible();

  await page.goto(url);
  assert.equal(await title(), zh[0]);
  assert(await el("previous").isDisabled());
  if (!mobile) await screenshot(page, "cover");
  if (width === 390 && !useWebKit) {
    await swipe(page, 0.8, 0.2);
    assert.equal(await title(), zh[1]);
    assert(!await visible("large"));
    await swipe(page, 0.2, 0.8);
    assert.equal(await title(), zh[0]);
  }

  await click("next");
  await click("toggle");
  await click("lang");
  assert.equal(await title(), en[1]);
  assert(await visible("bodycopy"));
  await key("Escape");
  assert(!await visible("bodycopy"));
  await click("menu");
  assert.equal(await el("catalogue").locator("button").count(), 9);
  await el("companion").click({ trial: true });
  assert.equal(await el("companion").getAttribute("href"), "on-my-way/index.html");
  assert.equal(await el("companion").textContent(), "Also read · On My Way");
  assert(await el("gallery").evaluate(d => d.scrollWidth <= d.clientWidth + 1));
  await page.locator('button[data-n="3"]').click();
  assert(!await visible("gallery"));
  await click("lang");
  assert.equal(await title(), zh[3]);
  for (const [button, value] of [["pm", "0"], ["am", "100"], ["both", "50"]]) {
    await click(button);
    assert.equal(await split(), value);
    assert.equal(await el(button).getAttribute("aria-pressed"), "true");
  }
  await el("split").focus();
  await key("ArrowLeft");
  assert.equal(await split(), "49");
  assert.equal(await title(), zh[3]);
  if (width === 390 && !useWebKit) {
    await swipe(page, 0.49, 0.78);
    assert(Math.abs(Number(await split()) - 78) < 4);
    assert.equal(await title(), zh[3]);
  }

  await click("both");
  const box = await el("frame").boundingBox();
  const y = box.y + box.height * 0.74;
  await page.mouse.move(box.x + box.width * 0.5, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.56, y, { steps: 6 });
  await page.mouse.up();
  const after = await split();
  assert(Math.abs(Number(after) - 56) <= 2);
  if (!mobile) await screenshot(page, "salt");
  await click("lang");
  assert.equal(await split(), after);
  await click("next");
  assert.equal(await title(), en[4]);
  if (width === 390) await screenshot(page, "ferry-phone");
  await click("previous");
  assert.equal(await split(), after);
  await click("next");

  await click("openArt");
  assert(await visible("large"));
  await click("zoom");
  assert(await el("contact").evaluate(c => c.scrollWidth > c.clientWidth));
  await click("blown");
  assert.equal(await el("zoom").getAttribute("aria-pressed"), "false");
  await key("Escape");
  assert(!await visible("large"));
  await click("lang");
  if (!mobile) await page.setViewportSize({ width: 1280, height: 955 });
  await click("menu");
  assert.equal(await el("companion").textContent(), "另一本 · 顺路");
  assert.equal(await page.locator("#catalogue [aria-current]").getAttribute("data-n"), "4");
  if (!mobile) await screenshot(page, "index");
  await key("Escape");
  assert(!await visible("gallery"));
  if (!mobile) await page.setViewportSize({ width, height });

  await key("End");
  assert.equal(await title(), zh[8]);
  await click("next");
  assert.equal(await title(), zh[0]);
  for (const titles of [zh, en]) {
    if (titles === en) await click("lang");
    for (const name of titles) {
      assert.equal(await title(), name);
      await ready(page);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await key("ArrowRight");
    }
  }
  await page.goto(url + "#page=4&cut=56");
  assert.equal(await title(), zh[3]);
  assert.equal(await split(), "56");
  await page.goto(url + "#page=5&lang=en");
  assert.equal(await title(), en[4]);
  await page.goto(url + "#page=5&index");
  assert(await visible("gallery"));
  assert.equal(await title(), zh[4]);
  assert.deepEqual(faults, []);
  await page.close();
  console.log(`OK ${width} × ${height}`);
}

async function main() {
  const browser = useWebKit ? await webkit.launch() : await chromium.launch({ channel: "chrome" });
  try {
    console.log(useWebKit ? "WebKit" : "Chrome", browser.version());
    for (const [width, height] of sizes) await check(browser, width, height);
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
