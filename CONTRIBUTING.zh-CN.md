# 参与 Aelunae

[English](CONTRIBUTING.md) · **简体中文**

本仓库提供桌面界面、部分核心服务及官网。完整桌面程序请从 [Releases](https://github.com/JiuYue0820/Aelunae/releases) 下载。

## 在本地运行

开发时使用 Node.js 24 和 npm。在仓库根目录运行以下命令。

~~~sh
npm ci
npm test
npm start
~~~

预览使用与桌面版相同的主界面和隔离的内存数据。发送一条消息可体验对话布局，关闭窗口后消息消失。预览不连接模型、读写工作区、执行桌面操作或加载官方扩展。依赖完整客户端的控件仅用于查看布局。请勿在预览中填写真实密钥。

| 想改什么 | 从哪里开始 |
| --- | --- |
| 对话、工作区与设置 | [入口](index.html) · [渲染](src/renderer.js) · [预览宿主](preview/main.js) |
| 快速提问 | [窗口](src/quick-ask/index.html) · [历史记录与待发消息](src/quick-ask/index.js) · [样式](src/quick-ask/index.css) · [请求处理](src/services/quick-ask.js) · [测试](tests/quick-ask.test.js) |
| Lunadeus 对话与后台任务 | [窗口界面](src/lunadeus/ui.js) · [请求分派](src/lunadeus/dialogue.js) · [任务交接](src/lunadeus/desktop.js) · [测试](tests/lunadeus-public.test.js) |
| 压缩长对话与保留进度 | [上下文处理](src/services/agent-core.js) · [任务记录](src/services/task-checkpoint.js) |
| 模型请求及中断恢复 | [模型服务](src/services/providers.js) · [重试](src/services/chat-recovery.js) |
| 定时任务 | [调度](src/services/scheduled-tasks.js) · [会话关联](src/services/session-schedule-runtime.js) |
| 修改文件后撤销 | [记录](src/services/turn-history.js) · [按文件审核](src/services/file-review.js) |
| 检查与安装更新 | [发布源](src/services/github-update-feed.js) · [更新状态](src/services/updater.js) · [发布约定](RELEASING.zh-CN.md) |
| 下载站 | [静态页面](docs/index.html) · [素材和本地预览](docs/README.md) |

编辑 Astryx 组件或 CodeMirror 入口后，分别运行 npm run build:ui 或 npm run build:editor，同步生成的文件和许可文本。

## 提交改动

请说明复现步骤、预期行为和测试结果。界面改动附上相关截图，移除会话、路径、账号和密钥等个人信息。请勿提交官方扩展、安装包或本地运行数据。提交的原创源码沿用本项目的 MIT 许可。
