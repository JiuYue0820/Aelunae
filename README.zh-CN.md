<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/aelunae-dark.svg">
    <img src="brand/aelunae.svg" alt="Aelunae" width="280">
  </picture>
</p>

<p align="center"><a href="README.md" lang="en">English</a> &nbsp;·&nbsp; <strong>简体中文</strong></p>

<p align="center">在你的电脑上查资料、写代码、做设计、操作软件的通用 AI 智能体。</p>

<p align="center">
  <strong>Crescent · 0.9.3-fix</strong><br>
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/Aelunae-Setup-0.9.3-fix.exe"><strong>下载 Windows x64 版</strong></a>
  &nbsp; · &nbsp;
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/Aelunae-0.9.3-fix-linux-x86_64.AppImage"><strong>下载 Linux x64 版 · 0.9.3-fix</strong></a>
  &nbsp; · &nbsp;
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/Aelunae-0.9.3-fix-macos-arm64.dmg"><strong>下载 Mac 版 · Apple 芯片 · 0.9.3-fix</strong></a>
  <br>
  <em>Mac 测试版采用临时签名，未经 Apple 公证。</em>
  <br>
  <a href="https://aelunae.com/">官网</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/tag/desktop-v0.9.3-fix">更新说明</a>
  &nbsp; · &nbsp;
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/SHA256SUMS.txt">SHA-256 校验值</a>
  &nbsp; · &nbsp;
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/Aelunae-0.9.3-fix-macos-arm64.dmg.sha256">Mac 校验值</a>
  &nbsp; · &nbsp;
  <a href="#帮助与支持">帮助与支持</a>
</p>

## 你想做成什么？

Aelunae 可以在同一个项目里使用网页、文件、终端和你授权的应用。你可以随手问一个屏幕上的问题，也可以把一项复杂工作交给多个智能体，约好时间再跟进。

[**体验五种任务 →**](https://aelunae.com/try/zh/)　选一个目标，看看它会怎么拆解、执行和复核。网页使用预设示例，无需安装。

| 你可以这样开口 | 可以拿到的成果 |
| --- | --- |
| “比较这三个开源项目，看看哪个适合我们。” | 根据官方文档逐项对比部署条件和功能，附上来源和待确认的问题。 |
| “从这份 CSV 看看上个月的退货率为什么涨了。” | 按产品和月份核对数据，生成 Excel 明细和图表，把已知事实与可能原因分开。 |
| “导出空表格会崩溃，帮我修好。” | 复现故障，定位代码，补回归测试，列出文件改动和测试结果。 |
| “把课程笔记做成适合打印的讲义。” | 整理例题和公式，生成可继续编辑的 Markdown 源稿与 PDF。 |
| “我想试试这个产品的交互。” | 从需求草稿做出可点击的 HTML 原型，也可以制作 SVG 图解或可旋转预览的参数化 3D 模型。 |
| “按这份资料填好申请表，提交前停下来。” | 在授权窗口里填写已知信息，把缺失项留给你确认。 |

## 多个智能体，怎样一起做一件事？

> 数学、物理、化学各做一份复习讲义。每科都要有例题、解析和打印版。最后请另一位智能体只读复核，列出漏项。

用 **Ultracode** 可以把三科分给不同的智能体并行制作，各自只写指定文件。工作阶段结束后，复核智能体再检查三份源稿和三份 PDF。主智能体汇总各项结果，方便你只追问有问题的那一科。并发数量可配置。

## 在自己的工作区里接着做

![Windows 客户端的示例项目。对话、海报预览和项目文件并排显示。](brand/workspace-zh.webp)

- **边做边看。** 对话旁就能看文件、预览作品、运行命令和检查 Git 改动。对有记录的文件修改，可以逐个查看和撤销。
- **让工具配合工作。** 用网页搜索收集证据，让 Selenodesigner 制作演示文稿，或把结论整理成可编辑的 Word 文档。通过插件、Skills 和 MCP 服务接入更多工具。
- **随时提问或接手。** 用[快捷键](#常用快捷键)唤起快问，针对屏幕提问。授权 MonthShare 操作窗口后，可以用语音调整步骤，随时停止操控。权限请求仍需手动确认。
- **交给后台，继续讨论。** 用 Lunadeus 委托任务，完成后单独接收结果。想自己动手时，可以让它逐步讲解。接入消息渠道后，各渠道会话默认独立，可限制发送者。
- **定期跟进。** 设一次提醒，或让它每周整理项目进展。确认计划并保持桌面端运行，结果会回到原会话。

## 安装与上手

| 平台 | 安装方式 | 桌面操控 |
| --- | --- | --- |
| Windows 10 1809 及以上，x64 | 运行 `.exe` 安装包。当前测试版未签名。 | 授权后可用 |
| Linux x86_64 | 在文件属性中允许 AppImage 作为程序执行，再双击打开。 | 仅支持本地 X11。Wayland 和 XWayland 下不可用。 |
| macOS 13 及以上，Apple 芯片 | 打开 DMG，将 Aelunae 拖入「应用程序」。 | 窗口操控需要辅助功能权限，截图还需屏幕录制权限。 |

**Mac 测试版** 仅适用于 Apple 芯片。由于未使用 Developer ID 签名，也未经过 Apple 公证，macOS 可能会阻止首次打开。更新时请退出应用，下载新的 DMG 并替换旧版。

1. 打开 **设置 → 模型**，选择预设服务商或自行填写接口地址，输入模型 ID 和服务商要求的密钥。
2. 选好模型，新建对话，选择一个项目文件夹。第一次体验可以先用小项目的副本。
3. 先让它只读文件，再尝试一次小改动，看看工作区里发生了什么。

> 先浏览这个项目的目录，告诉我它是做什么的、从哪里开始读。先不要修改文件。

> 根据刚才读到的内容，写一份给新同事的上手指南，保存为 `START.md`。没验证过的步骤请标出来。

**0.9.3-fix 更新** · 支持用常见中文关键词查找技能和插件。MonthShare 改进了画面过期后的恢复流程，连续目标确认上限提高到 50 次，并保留重复输入保护。输出界面将工具活动收纳为可折叠时间线，并保持最终答复清晰可见。

## 支持范围

| 类别 | 具体支持 |
| --- | --- |
| 模型接口 | OpenAI Chat Completions、OpenAI Responses、Anthropic Messages、Google Gemini |
| 服务商预设 | 包括 DeepSeek、Kimi、MiniMax、通义千问、Z.ai、OpenRouter 和硅基流动等。 |
| 本地模型 | 连接 Ollama，或使用自行安装的 `llama-server` 加载兼容的本地模型文件。 |
| 语音 | Lunadeus 需要单独配置主模型和语音识别服务，语音合成可选。在「插件 → MonthShare → Share」一键部署本地语音模型，首次安装需联网。语音多选支持 Windows 和 Mac。 |
| 消息渠道 | 内置 Telegram、Discord、Slack 适配器。微信、飞书、Teams、Matrix 等渠道需要另行部署桥接服务。 |
| 界面语言 | 简体中文、英语、日语、韩语、德语、法语、西班牙语、意大利语、巴西葡萄牙语、俄语 |

不同模型的能力有差异。看截图需要支持视觉输入的模型，执行操作需要支持工具调用的模型。使用远程服务时，提示词以及随请求附带的文件内容和图片会发送给所选服务商，可能产生费用。

### 常用快捷键

| Windows 和 Linux | macOS | 功能 |
| --- | --- | --- |
| Ctrl + Shift + Space | ⌘ + Shift + Space | 打开快速提问 |
| Ctrl + Shift + F9 | ⌘ + Shift + F9 | 针对屏幕内容提问 |
| Ctrl + Alt + Esc | Control + Option + Esc | 紧急停止桌面操控 |

## 帮助与支持

- **安装或配置遇到问题**，可以先看[官网常见问题](https://aelunae.com/#faq)，或[搜索已有反馈](https://github.com/JiuYue0820/Aelunae/issues)。
- **发现故障**，欢迎用中文或英文[提交问题](https://github.com/JiuYue0820/Aelunae/issues/new)。请附上系统、应用版本和构建批次、复现步骤及实际结果。上传前请遮住密钥、令牌和私人内容。
- **支持项目**，可以提供能复现问题的例子、改进翻译，或提交一项具体改动。[贡献指南](CONTRIBUTING.zh-CN.md)列出了各功能的源码入口。

## 公开源码与许可

仓库包含[桌面界面](src/renderer.js)、[Lunadeus 对话机制](src/lunadeus/dialogue.js)、[上下文处理](src/services/agent-core.js)、[任务调度](src/services/scheduled-tasks.js)、[文件审核](src/services/file-review.js)、[自动更新](src/services/github-update-feed.js)和[下载站](docs/)。

想在本地预览主界面，可以安装 Node.js 24 和 npm，克隆仓库后在根目录运行以下命令。

~~~sh
npm ci
npm test
npm start
~~~

预览版使用内存数据和演示回复，不会连接模型、操作桌面或加载官方扩展。需要完整功能请使用页面顶部的安装包。

[MIT 许可](LICENSE)仅适用于公开的原创源码。官方插件和 Skills 的实现暂未开源。安装包内的私有组件、品牌和图像素材不在授权范围内。[第三方资源](THIRD_PARTY_NOTICES.md)遵循各自许可。

