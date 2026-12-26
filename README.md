<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/aelunae-dark.svg">
    <img src="brand/aelunae.svg" alt="Aelunae" width="280">
  </picture>
</p>

<p align="center"><strong>English</strong> &nbsp;·&nbsp; <a href="README.zh-CN.md" lang="zh-CN">简体中文</a></p>

<p align="center">A desktop AI you can redirect by voice.</p>

<p align="center">
  <strong>Crescent Test · 0.7.0 R3</strong><br>
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/Aelunae-Setup-0.7.0.exe"><strong>Download for Windows x64</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/Aelunae-0.7.0-linux-x86_64.AppImage"><strong>Download for Linux x64 · R2</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/Aelunae-0.7.0-macos-arm64.dmg"><strong>Download for Mac · Apple silicon</strong></a>
  <br>
  <em>The Mac test build is ad hoc signed and has not been notarized by Apple.</em>
  <br>
  <a href="https://jiuyue0820.github.io/Aelunae/">Website</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/tag/desktop-v0.7.0-r3">Release notes</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/SHA256SUMS.txt">SHA-256 checksums</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/desktop-v0.7.0-r3/Aelunae-0.7.0-macos-arm64.dmg.sha256">Mac SHA-256</a>
  &nbsp; · &nbsp;
  <a href="#support">Support</a>
</p>

## Change of plan? Just say so.

The screening has moved. When Aelunae asks which files need the new address, say **“first and third”** to pick the poster and the invitation. Leave the signup form alone. If you change your mind during a desktop task, give a new instruction by voice. Permission requests still need manual confirmation.

[**Try the two-question demo →**](https://jiuyue0820.github.io/Aelunae/try/) · Click through sample replies without a microphone or installation. The desktop app needs a separate local speech model for MonthShare. Multi-select voice answers are available on Windows and Mac in R3.

### From a brief to a finished draft

Open a folder, ask Aelunae to read the brief and preview the result beside the conversation. If the event moves to a different venue, ask for the poster and invitation to be updated together. Review the changes file by file before deciding what to keep.

![A sample Moon Room project in Aelunae. A chat about an outdoor film night sits beside the poster preview and project files.](brand/workspace-en.webp)

*The Windows app showing a sample conversation and poster.*

## Features

- **Work in a project folder.** Browse files, edit code, preview documents and use the terminal alongside chat. Review tracked edits and undo individual file changes.
- **Use desktop apps with MonthShare.** Authorize a window, follow the actions in the control panel and use **Stop** or the [emergency shortcut](#keyboard-shortcuts) to end control. For example, ask Aelunae to fill out a form and leave it open for review. With Share voice enabled, answer a question by saying the option number or name.
- **Ask without leaving an app.** Open [Quick Ask](#keyboard-shortcuts) and drag the handle to move it. Replies expand above the input. Queue a follow-up or remove it before it sends.
- **Keep talking with Lunadeus.** Hand off a task and continue the conversation while it runs. Lunadeus reports the result separately. Ask for a walkthrough when you want to do the steps yourself.
- **Schedule follow-ups.** Set a one-time reminder or a recurring task. Confirm the schedule and find the result in the original conversation. Keep the desktop app running for scheduled work.
- **Research and create.** Collect sources with Web Search, then ask Selenodesigner to turn the notes into a presentation. Enable the plugins, Skills and MCP servers you need.
- **Connect conversations.** Manage message channels in Lunadeus. Channel conversations have separate histories by default. Restrict access to approved senders and review sensitive requests on your computer.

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

> Read the brief and list any missing details. Leave the files untouched.

> Draft an invitation in `invite.md` using only confirmed details. Leave a blank for anything missing.

**Already on 0.7.0?** The original Windows build and R2 can detect R3 by its build ID. Confirm the download and installation separately. On Mac, replace the app manually. Linux stays on R2. Clients that still check the retired repository need one manual upgrade. Back up important data before testing.

## What works with Aelunae

| Area | Support |
| --- | --- |
| Model APIs | OpenAI Chat Completions, OpenAI Responses, Anthropic Messages and Google Gemini |
| Provider presets | Examples include DeepSeek, Kimi, MiniMax, Qwen, Z.ai, OpenRouter and SiliconFlow. |
| Local models | Connect to Ollama or use a compatible local model file with your own `llama-server` installation. |
| Voice | Lunadeus needs its own main model and speech recognition service. Speech synthesis is optional. MonthShare voice control requires additional local speech models. |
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

- **Getting set up?** See the [FAQ](https://jiuyue0820.github.io/Aelunae/#faq) or [search existing issues](https://github.com/JiuYue0820/Aelunae/issues).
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
