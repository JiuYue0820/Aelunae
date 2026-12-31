<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/aelunae-dark.svg">
    <img src="brand/aelunae.svg" alt="Aelunae" width="280">
  </picture>
</p>

<p align="center"><strong>English</strong> &nbsp;·&nbsp; <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

<p align="center">A desktop AI agent that researches, writes code, builds prototypes and works in your apps.</p>

<p align="center">
  <strong>Crescent · 0.9.3-fix</strong><br>
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/Aelunae-Setup-0.9.3-fix.exe"><strong>Download for Windows x64</strong></a>
  &nbsp; · &nbsp;
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/Aelunae-0.9.3-fix-linux-x86_64.AppImage"><strong>Download for Linux x64 · 0.9.3-fix</strong></a>
  &nbsp; · &nbsp;
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/Aelunae-0.9.3-fix-macos-arm64.dmg"><strong>Download for Mac · Apple silicon · 0.9.3-fix</strong></a>
  <br>
  <em>The Mac test build is ad hoc signed and has not been notarized by Apple.</em>
  <br>
  <a href="https://aelunae.com/">Website</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/tag/desktop-v0.9.3-fix">Release notes</a>
  &nbsp; · &nbsp;
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/SHA256SUMS.txt">SHA-256 checksums</a>
  &nbsp; · &nbsp;
  <a href="https://gh-proxy.com/https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.9.3-fix/Aelunae-0.9.3-fix-macos-arm64.dmg.sha256">Mac SHA-256</a>
  &nbsp; · &nbsp;
  <a href="#support">Support</a>
</p>

## What would you like to get done?

Aelunae can use the web, project files, a terminal and apps you authorize in the same conversation. Ask a quick question about your screen, hand off a project to several agents or schedule a weekly follow-up.

[**Explore five interactive examples →**](https://aelunae.com/try/) Pick a goal and see how Aelunae could approach it. The walkthrough uses sample data and runs in your browser.

| Start with a request | What you can review |
| --- | --- |
| “Which of these three open source projects would fit our stack?” | A comparison of features and deployment requirements, with links to the original documentation and open questions. |
| “Why did returns rise last month?” | An Excel breakdown of your CSV by month and product, with charts, outliers and a distinction between evidence and possible explanations. |
| “Exporting an empty table crashes the app. Fix it.” | A reproduction, a patch, a regression test and the results of running it. |
| “Turn my class notes into printable study guides.” | Worked examples and typeset equations in a PDF, plus the editable Markdown source. |
| “Let me try this product idea.” | A clickable HTML prototype, an SVG diagram or an interactive preview of a parametric 3D model. |
| “Fill in the application from these notes. Stop before submitting.” | A draft in the authorized window, with missing details left for you to confirm. |

## How several agents work on one project

> Make study guides for math, physics and chemistry. Include worked examples and a printable copy of each. Have a separate reviewer check for omissions without editing the files.

With **Ultracode**, three agents can work in parallel, each writing only to the files assigned to its subject. Once the writing stage ends, a read-only agent can check all three drafts and their PDFs. The lead agent brings the reports together so you can follow up on just the subject that needs attention. You can adjust concurrency.

## Keep the work in view

![A sample project in the Windows app with the conversation, poster preview and project files side by side.](brand/workspace-en.webp)

- **Inspect the changes.** Preview files, run commands and check Git changes beside the chat. Review and undo tracked edits one file at a time.
- **Combine tools.** Collect sources with Web Search, build slides with Selenodesigner or turn the findings into an editable Word document. Add plugins, Skills and MCP servers for your own workflow.
- **Ask or take over.** Open [Quick Ask](#keyboard-shortcuts) from another app to ask about your screen. Let MonthShare work in a window you authorize, guide it by voice or stop control at any time. Permission prompts still require manual approval.
- **Keep talking with Lunadeus.** Delegate a task and get its result separately, or ask for a step-by-step walkthrough. Connect messaging channels with separate histories by default and restrict who can send requests.
- **Follow up on a schedule.** Set a reminder or ask for a weekly project recap. Confirm the schedule and keep the desktop app running to get results in the original conversation.

## Get started

| Platform | Install | Desktop control |
| --- | --- | --- |
| Windows 10 version 1809 or later, x64 | Run the `.exe` installer. This test build is unsigned. | Available with permission |
| Linux x86_64 | Allow the AppImage to run as a program, then open it. | Local X11 only. Unavailable on Wayland and XWayland. |
| macOS 13 or later, Apple silicon | Open the DMG and drag Aelunae to Applications. | Window control requires Accessibility. Screenshots also require Screen Recording. |

**The Mac test build** runs on Apple silicon only. macOS may block the first launch because this build lacks a Developer ID signature and Apple notarization. To update, quit Aelunae and replace it with the app from the new DMG.

1. Open **Settings → Model**. Choose a provider preset or add your own endpoint. Enter the model ID and the API key if required.
2. Select the model, start a new chat and choose a project folder. Start with a copy of a small project.
3. Try a read-only request first. Then ask for one edit and review the change in the workspace.

> Look through the project folder. What does this project do, and where should I start reading? Leave the files untouched.

> Write a getting-started guide for a new teammate in `START.md`. Flag any steps you haven’t verified.

**New in 0.9.3-fix** · Find Skills and plugins using common search terms. MonthShare handles expired frames more reliably and allows up to 50 consecutive target checks while keeping safeguards against repeated input. The response view now groups tool activity into a compact, foldable timeline and keeps the final answer visible.

## What works with Aelunae

| Area | Support |
| --- | --- |
| Model APIs | OpenAI Chat Completions, OpenAI Responses, Anthropic Messages and Google Gemini |
| Provider presets | Examples include DeepSeek, Kimi, MiniMax, Qwen, Z.ai, OpenRouter and SiliconFlow. |
| Local models | Connect to Ollama or use a compatible local model file with your own `llama-server` installation. |
| Voice | Lunadeus needs its own main model and speech recognition service. Speech synthesis is optional. Use one-click setup in Plugins → MonthShare → Share to download the local speech model. Voice multi-select is available on Windows and Mac. |
| Messaging | Built-in adapters for Telegram, Discord and Slack. WeChat, Feishu, Teams, Matrix and other supported channels require a separate bridge. |
| Interface languages | English, Simplified Chinese, Japanese, Korean, German, French, Spanish, Italian, Brazilian Portuguese and Russian |

Model capabilities vary. Choose a vision model for screenshots and a model with tool calling for actions. When you use a remote provider, the prompts and any file or image content included in the request go to that provider. Its usage fees may apply.

### Keyboard shortcuts

| Windows and Linux | macOS | Action |
| --- | --- | --- |
| Ctrl + Shift + Space | ⌘ + Shift + Space | Open Quick Ask |
| Ctrl + Shift + F9 | ⌘ + Shift + F9 | Ask about the screen |
| Ctrl + Alt + Esc | Control + Option + Esc | Stop desktop control |

## Support

- **Getting set up?** See the [FAQ](https://aelunae.com/#faq) or [search existing issues](https://github.com/JiuYue0820/Aelunae/issues).
- **Found a problem?** [Open an issue](https://github.com/JiuYue0820/Aelunae/issues/new) in English or Chinese. Include your OS, app version and build, steps to reproduce, and what happened. Remove keys, tokens and private content from screenshots or logs.
- **Want to help?** Share a reproducible example, improve a translation or submit a focused change. The [contribution guide](CONTRIBUTING.md) maps features to source files.

## Source and license

The public code includes the [desktop UI](src/renderer.js), [Lunadeus conversation logic](src/lunadeus/dialogue.js), [context handling](src/services/agent-core.js), [scheduling](src/services/scheduled-tasks.js), [file review](src/services/file-review.js), [updater](src/services/github-update-feed.js) and [download site](docs/).

To explore the main interface, clone this repository and run the following commands with Node.js 24 and npm.

~~~sh
npm ci
npm test
npm start
~~~

The preview uses in-memory data and demo replies. It does not contact models, operate the desktop or load official extensions. Use the downloads above for the full app.

The [MIT license](LICENSE) covers the original source code published here. Official plugin and Skill implementations remain private. The license excludes private components in the installers, brand assets and artwork. [Third-party notices](THIRD_PARTY_NOTICES.md) cover bundled dependencies and other materials.

