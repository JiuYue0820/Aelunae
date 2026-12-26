<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/aelunae-dark.svg">
    <img src="brand/aelunae.svg" alt="Aelunae" width="280">
  </picture>
</p>

<p align="center">一个能读文件、操作桌面、按时完成任务的 AI 助手。</p>

<p align="center">
  <strong>Crescent Test · 0.7.0</strong><br>
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/v0.7.0/Aelunae-Setup-0.7.0.exe"><strong>下载 Windows x64</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/download/v0.7.0/Aelunae-0.7.0-linux-x86_64.AppImage"><strong>下载 Linux x64</strong></a>
  &nbsp; · &nbsp;
  <a href="https://jiuyue0820.github.io/Aelunae/">官网</a>
  &nbsp; · &nbsp;
  <a href="https://github.com/JiuYue0820/Aelunae/releases/tag/v0.7.0">更新说明与校验值</a>
</p>

## 能做什么

- **对话与工作区**　选中项目文件夹，在对话里读代码、看改动，按文件保留或撤销。
- **桌面操控**　在你授权后读取窗口、点击控件和填写表单。按 **Ctrl + Alt + Esc** 随时停止操控。
- **定时任务**　把任务安排在指定时间，或按间隔重复运行，结果回到原会话。
- **模型与扩展**　切换模型服务，按需启用官方插件和 Skills。

## 第一次使用

Windows 运行安装包。Linux 给 AppImage 添加可执行权限后打开，桌面操控需要本地 X11。macOS 暂未发布。

打开 **设置 → 模型**，填写服务地址、密钥和模型名称，选好模型后新建对话。

这是测试版，升级前请备份重要数据。Windows 安装包尚未签名。仍连接旧发布仓库的用户需要手动升级一次。之后 Windows 会提示确认下载和安装，Linux 会提示下载新版 AppImage。

## 源码与贡献

本仓库开放桌面 GUI、会话与上下文处理、任务调度、文件撤销、更新机制和官网源码。运行界面预览、测试及提交改动请看 [贡献指南](CONTRIBUTING.md)。使用问题可到 [Issues](https://github.com/JiuYue0820/Aelunae/issues) 反馈。

[MIT](LICENSE) 适用于公开的原创源码。官方插件和 Skills 的实现暂未开放。安装包中的私有组件、Aelunae 品牌和图像素材不在该授权内。[第三方资源](THIRD_PARTY_NOTICES.md) 遵循各自许可。
