# Contributing to Aelunae

**English** · [简体中文](CONTRIBUTING.zh-CN.md)

This repository contains the desktop interface, selected core services and the download site. Get the complete desktop app from [Releases](https://github.com/JiuYue0820/Aelunae/releases).

## Run the preview

Use Node.js 24 and npm. From the repository root, run the following commands.

~~~sh
npm ci
npm test
npm start
~~~

The main window uses in-memory data and demo replies. Closing the window clears the conversation. The preview does not connect to model providers, access a workspace, operate the desktop or load official extensions. Some controls only show their layout. Keep real credentials out of the preview.

## Find the code

| Area | Starting points |
| --- | --- |
| Chat and workspace | [Main page](index.html) · [Renderer](src/renderer.js) · [Preview host](preview/main.js) |
| Quick Ask | [Window](src/quick-ask/index.html) · [History and queue](src/quick-ask/index.js) · [Styles](src/quick-ask/index.css) · [Request handling](src/services/quick-ask.js) · [Tests](tests/quick-ask.test.js) |
| Lunadeus | [Interface](src/lunadeus/ui.js) · [Conversation routing](src/lunadeus/dialogue.js) · [Task handoff](src/lunadeus/desktop.js) · [Tests](tests/lunadeus-public.test.js) |
| Long conversations | [Context handling](src/services/agent-core.js) · [Task checkpoints](src/services/task-checkpoint.js) |
| Model connections | [Providers](src/services/providers.js) · [Recovery](src/services/chat-recovery.js) |
| Scheduled tasks | [Scheduler](src/services/scheduled-tasks.js) · [Session integration](src/services/session-schedule-runtime.js) |
| File changes | [History](src/services/turn-history.js) · [Review](src/services/file-review.js) |
| Updates | [Release feed](src/services/github-update-feed.js) · [Update states](src/services/updater.js) · [Release checklist](RELEASING.md) |
| Download site | [Static page](docs/index.html) · [Assets and preview instructions](docs/README.md) |

After editing the Astryx or CodeMirror entry points, run `npm run build:ui` or `npm run build:editor` respectively. Include the regenerated bundle and license files.

## Submit a change

Describe what you expected, how to reproduce the issue and what you tested. For UI changes, include screenshots with private information removed. Keep official extension implementations, installers and local profiles out of commits. Original source contributions use the project's [MIT license](LICENSE).
