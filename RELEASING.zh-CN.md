# 发布与更新

[English](RELEASING.md) · **简体中文**

Windows 和 Linux 客户端读取 JiuYue0820/Aelunae 的 GitHub Releases。启动约 12 秒后检查，之后每 6 小时检查。连接失败后依次等待 1、5、30、60 分钟，随后每小时重试。Windows 下载与安装分开确认，Linux 由浏览器打开对应的 AppImage。Mac 测试版需手动下载新版 DMG。

## 发布前

1. 在完整工程中固定同一份源码，按本次更新范围构建 Windows x64、Linux x86_64 或 macOS arm64。保留 Windows 和 Linux 各自的构建标识、UTC 时间和自动生成的清单。在 Apple 芯片的 Mac 上生成并挂载 DMG，验证应用启动、嵌套签名及原生助手，在发布说明中标注签名与公证状态。公开预览不包含生产打包环境。
2. 用一个全新标签建立草稿。常规版本用 v0.7.0 这类标签，同版本重新打包可用 `desktop-v0.7.0-r2` 这样的独立标签，并为重新构建的 Windows 或 Linux 包生成新的构建标识。客户端会跳过草稿和 GitHub 预发布，独立实验版本应保留预发布标记。
3. 在同一个草稿里上传以下文件。某个平台未更新时，从上次正式发布中原样保留它的安装包和配套清单，核对摘要和构建标识，并在下载页标注实际版本。这样客户端在 API 限流时仍能通过 Latest 获取清单。

| 平台 | 文件 |
| --- | --- |
| Windows | Aelunae-Setup-版本.exe、同名 .exe.blockmap、latest.yml |
| Linux | Aelunae-版本-linux-x86_64.AppImage、latest-linux.yml |
| macOS | Aelunae-版本-macos-arm64.dmg 和对应的 .dmg.sha256 文件 |
| 共用 | SHA256SUMS.txt 和可选的 update-preview.gif |

4. 检查文件名、版本、长度、SHA-256、SHA-512 以及清单与成品中构建标识的一致性。运行 npm test，并核对官网、英文及中文 README 中的下载地址和实际版本。
5. 附件全部上传并复核后发布，设置为 Latest。用上一版的构建标识验证能发现新包，再用本次构建标识验证不会重复提示。分别检查两份清单的公开下载链接与 API 限流时的备用路径。

安装包上传时间决定候选顺序，构建标识用于去重。请勿在旧标签下覆盖或重传过时的安装包。Windows 还会在启动安装程序前再次核验下载内容。
