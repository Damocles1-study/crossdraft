# 过堂风 · Crossdraft

**[翻开画册](https://damocles1-study.github.io/crossdraft/)**　[直接看《盐场》](https://damocles1-study.github.io/crossdraft/#page=4&cut=56)　[另一本 · 顺路](https://damocles1-study.github.io/crossdraft/on-my-way/index.html)　[下载离线包](https://github.com/Damocles1-study/crossdraft/releases/download/v1.0.0/Crossdraft-Web.zip)

两本可以离线读的双语画册。拖动分界线看盐场从清晨变成傍晚，也可以沿着海堤，一直翻到月亮升起。

封面那面红帆上有几针浅色的线。翻到最后一页，就能看见缝它的人。

[![《过堂风》中文封面，直排题字旁是一面有缝线的红帆](screenshots/cover.jpg)](https://damocles1-study.github.io/crossdraft/)

## 同一片盐场，两个时刻

拖动画中的白线，盯住堤边那根歪红桩，再看水里的倒影。也可以点「晨」「对看」「暮」。换成英文，再翻出去看一幅画，回来时分界线还在原处。

[![第四页《盐场》，分界线拖到晨景占 56% 的位置](screenshots/salt.jpg)](https://damocles1-study.github.io/crossdraft/#page=4&cut=56)

## 翻页与细看

点「全册」跳到任一页。除《盐场》外，点画可看大图，再点想看的细节就能放大。手机上在画面左右滑动翻页，横幅画作会把标题移到图上方。

<p>
  <a href="https://damocles1-study.github.io/crossdraft/#page=5&amp;index"><img src="screenshots/index.jpg" width="72%" alt="全册目录，九幅缩略图中选中了《早班渡》"></a>
  <a href="https://damocles1-study.github.io/crossdraft/#page=5&amp;lang=en"><img src="screenshots/ferry-phone.jpg" width="25%" alt="手机英文版《早班渡》，女子迎风在船头系着红巾"></a>
</p>

左边是全册目录，右边是在手机宽度下切到英文的《早班渡》。这两张图都可点开，手机画面来自浏览器视口模拟。

- 按 `←`、`→` 翻页，`Home` 回到封面，`End` 跳到末页。焦点在《盐场》滑块上时，这些键只调整分界线。
- 点「画记」读每幅画的构图笔记。切换语言时保留展开状态。按 `Esc` 关闭大图、目录或画记。
- 在「全册」右上角可进入配册 [《顺路》](https://damocles1-study.github.io/crossdraft/on-my-way/index.html)。

## 另一本 · 顺路

同一张《借来的红》，在两本画册里有两种读法。《过堂风》沿着窗帘找风，《顺路》则从窗边出发，沿海堤走到月升。点开「画记」和「Notes」，两段文字可以一起读。

[![《顺路》里的两只燕子，中英文画记同时展开](on-my-way/notes-preview.jpg)](https://damocles1-study.github.io/crossdraft/on-my-way/#on-the-line)

[翻八页小册](https://damocles1-study.github.io/crossdraft/on-my-way/book.html) · [展开成长卷](https://damocles1-study.github.io/crossdraft/on-my-way/book.html#long) · [配册源文件](on-my-way/README.md)

## 离线阅读与源码

完整解压后用浏览器打开根目录的 [index.html](index.html)。画册无需构建、账号或联网。请保留同目录下的脚本、样式和图片文件。

《顺路》用 HTML 和 CSS 排出画记、分页与长卷。七张画排成八页，最后一页只露出前一幅里的窗。《借来的红》在两本画册里共用一份图像。

主册的 [works.js](works.js) 存放双语文字、图像描述、色彩和观察点。[gallery.js](gallery.js) 负责翻页、晨暮对照和放大。[gallery.css](gallery.css) 控制不同画幅在横竖屏上的排版。封面题字是 HTML 中的两组 SVG 路径，正文使用设备已有字体。

网页拆分时还遇到一个小问题。横滑翻页后，旧版会忽略接下来 370 毫秒内的点击。快速翻页再点画记，有时需要多点一次。现在只拦下横滑带出的那一次点击，新的手指按下会重新响应。

### 复测两册

用 Node.js、Playwright 和本机 Chrome 运行以下命令。测试会从本地文件打开画册，检查中英文九页、触摸和键盘操作、画记、放大、跳转与布局。手机和平板使用浏览器视口模拟。

```sh
npm install --no-save --package-lock=false playwright
node tests/gallery.cjs
node tests/reading.cjs
```

如需用 WebKit 复测，运行 `npx playwright install webkit` 和 `node tests/gallery.cjs --webkit`。执行 `node tests/gallery.cjs --capture` 会用 Chrome 重新拍摄并覆盖上方主册的四张截图。系统字体和浏览器版本会影响排版。运行 `shasum -a 256 -c tests/art.sha256` 可核对主册图片文件。

## 创作说明

《过堂风》的九张绘画底图由 ChatGPT 的图像生成工具生成。第 4 页合用晨、暮两张底图，第 7 页的候船亭剖面与视线示意由代码绘制。画中人物和建筑均为虚构，示意图仅用于讨论空间与视线。油彩、木刻和水墨等词描述画面所研究的视觉语言。

《顺路》同样使用 AI 生成的底图。两册的文字和程序均有 AI 参与，所有展示图均来自实际运行的网页。画记中提及的作品用于说明观察和构图思路。仓库不含外部书籍图版或第三方字体文件，未附加额外的使用许可。
