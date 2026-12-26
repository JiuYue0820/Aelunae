<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/aelunae-dark.svg">
    <img src="brand/aelunae.svg" alt="Aelunae" width="280">
  </picture>
</p>

<p align="center"><a href="README.md" lang="en">English</a> &nbsp;·&nbsp; <strong>简体中文</strong></p>

<p align="center">能听你改主意的 AI 桌面助手。</p>

<p align="center">
  <strong>Crescent Test · 0.7.0 R3</strong><br>
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/Aelunae-Setup-0.7.0.exe"><strong>下载 Windows x64 版</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/Aelunae-0.7.0-linux-x86_64.AppImage"><strong>下载 Linux x64 版 · R2</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/Aelunae-0.7.0-macos-arm64.dmg"><strong>下载 Mac 版 · Apple 芯片</strong></a>
  <br>
  <em>Mac 测试版采用临时签名，未经 Apple 公证。</em>
  <br>
  <a href="https://jiuyue0820.github.io/Aelunae/">官网</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/tag/desktop-v0.7.0-r3">更新说明</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/SHA256SUMS.txt">SHA-256 校验值</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/Aelunae-0.7.0-macos-arm64.dmg.sha256">Mac 校验值</a>
  &nbsp; · &nbsp;
  <a href="#帮助与支持">帮助与支持</a>
</p>

## 「等等，改到西花园。」

电影快开场了，临时换了场地。Aelunae 问你要改海报、报名表还是邀请函。说一句 **「第一个和第三个」**，就选好了海报和邀请函，报名表照旧。操作窗口时也能开口纠正下一步，涉及权限仍需手动确认。

[**点两下试试语音问答 →**](https://jiuyue0820.github.io/Aelunae/try/zh/) 网页用点击模拟回答，无需安装或开启麦克风。桌面端的 MonthShare 语音需要另配本地语音模型，语音多选适用于 Windows 和 Mac 的 R3 测试版。

### 从一份策划稿到一场露天电影

打开活动文件夹，让 Aelunae 读策划稿、做一张海报。你可以一边预览海报，一边接着写发给朋友的邀请。如果临时换了场地，让它把海报和邀请函一起改好，再逐个文件查看改动，决定保留哪些。

![Aelunae 的月光放映室示例项目。左侧是会话列表，中间讨论露天电影之夜的邀请文案，右侧预览海报与项目文件。](brand/workspace-zh.webp)

*截图来自 Windows 客户端，展示的是示例对话和海报。*

## 特色功能

- **对话和文件并排看。** 在工作区浏览项目、编辑代码、预览文档、使用终端。对有记录的修改，可以逐个文件检查和撤销。
- **让 MonthShare 操作桌面。** 授权选定窗口后，让它填写表单，停在提交前交给你复核。控制面板会显示进度，随时点击「停止」或使用[紧急停止快捷键](#常用快捷键)结束操控。 开启 Share 语音后，遇到选择题可以直接说序号或选项名称。
- **随手快问。** 从[快捷键](#常用快捷键)打开小窗，拖动手柄调整位置。回复会向上展开，生成时可以继续提问，也可以移除待发消息。
- **和 Lunadeus 边做边聊。** 任务交给 Aelunae 后可以继续说话，完成时会单独收到结果。想自己动手时，说「一步一步教我」，它会留在对话里讲解。
- **让任务按时回来。** 设置一次性提醒或周期任务，确认时间后，结果会回到原会话。需要执行定时任务时，请保持桌面端运行。
- **从查资料到做演示。** 用网页搜索收集来源，再让 Selenodesigner 把笔记整理成演示文稿。插件、Skills 和 MCP 服务可以按需启用。
- **集中管理消息渠道。** 在 Lunadeus 里接入聊天平台。各渠道会话默认独立，可限制允许发送者，敏感操作在本机审批。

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

> 读一下活动策划稿，列出还没确定的细节。先不要改文件。

> 用已经确认的信息写一份邀请函，保存到 `invite.md`。不确定的地方留空。

**已经装过 0.7.0？** Windows 首版和 R2 会提示更新到 R3，版本号仍为 0.7.0。下载与安装分别确认。Mac 请手动替换应用。Linux 仍为 R2，已安装 R2 的用户无需更新。旧客户端若仍连接已停用的发布仓库，请手动升级一次。测试前请备份重要数据。

## 支持范围

| 类别 | 具体支持 |
| --- | --- |
| 模型接口 | OpenAI Chat Completions、OpenAI Responses、Anthropic Messages、Google Gemini |
| 服务商预设 | 包括 DeepSeek、Kimi、MiniMax、通义千问、Z.ai、OpenRouter 和硅基流动等。 |
| 本地模型 | 连接 Ollama，或使用自行安装的 `llama-server` 加载兼容的本地模型文件。 |
| 语音 | Lunadeus 需要单独配置主模型和语音识别服务，语音合成可选。MonthShare 语音操控需要额外部署本地语音模型。 |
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

- **安装或配置遇到问题**，可以先看[官网常见问题](https://jiuyue0820.github.io/Aelunae/#faq)，或[搜索已有反馈](https://github.com/JiuYue0820/Aelunae/issues)。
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
