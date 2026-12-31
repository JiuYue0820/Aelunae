# Aelunae 官方下载站

直接打开 `index.html` 即可预览。部署时将 `index.html`、`site.css`、`site.js`、`water.js`、`sitemap.xml` 与完整的 `assets/`、`try/` 目录一起复制到静态站点。无构建步骤，页面不依赖外部字体或脚本。安装包链接指向项目的 GitHub Releases。

## 语言与内容

首次访问使用浏览器的首选语言。zh 及其地区变体显示简体中文，其他语言显示英文。右上角提供跟随系统、简体中文、English 三种选择。网站仅在本机 localStorage 保存这项偏好，存储受限时当前页面仍可切换。偏好为自动时会响应 languagechange 事件。

中文内容位于 index.html，data-en 和 data-label 分别保存对应的英文正文和无障碍名称。标题、描述及播放按钮的动态文案在 site.js 中。功能区的 Ultracode 配图是协作流程示意，其他截图来自 Windows 客户端的中英文界面，部分英文版内置插件仍含中文。它们展示开发版功能，内测包可能有差异。

## 版本维护

以首页结构化数据的 softwareVersion、下载中心和 GitHub Releases 为准。Windows 安装包在首屏和下载中心各有一处，Linux AppImage 和 macOS DMG 在下载中心。Mac 浏览器的首屏按钮会读取下载中心的 DMG 链接，并注明 Apple 芯片、临时签名及未公证。新版本发布时更新标签、三个平台的文件名、中英文版本标识与签名状态。GitHub Pages 使用主分支 docs 目录，部署时保留 .nojekyll。

## 视觉与交互

首屏支持底部三段切换、焦点在首屏时的左右方向键、手机横向滑动。鼠标划过水面会产生涟漪。water.js 使用 WebGL 渲染水面，限制绘制频率并在离屏时暂停。开启系统减少动态效果或 WebGL 不可用时，使用 assets/water.webp 静态图。

应用标志来自 Aelunae-Windows/src/assets。月面采用项目内的 LRO/LOLA、LROC 月面素材重新打光，原始数据来自 NASA/GSFC Scientific Visualization Studio。星空、远山和前景分别渲染。字体采用 Inter 和 Noto Sans SC，许可证见 assets 目录中的 OFL 文件。中文字体按页面文字做了子集化，新增汉字可重新生成子集或使用系统字体回退。

## 任务演示与分享

英文入口为 `try/`，中文入口为 `try/zh/`。两页共用 tour.js 和 tour.css。初始任务列表的顺序与脚本中的 examples 一一对应。每个任务展示执行步骤、两种选择和对应的预设结果。演示不连接模型，不访问麦克风和用户文件，不控制系统。

更新时请核对两种语言的任务选择、返回和重选操作，以及首页入口、分享图、Open Graph 信息和站点地图。分享图为 1200 × 630 的 aelunae-zh.jpg 和 aelunae-en.jpg。
