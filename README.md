# 3D霓虹突围 Android

- 应用名：3D霓虹突围
- Android 包名：`com.neonbreach.game`
- 游戏源码：`www/index.html`（完整单文件 HTML，保留 Three.js HTTPS CDN 加载）
- Android 封装：Capacitor 7
- 屏幕：横屏；沉浸式隐藏状态栏和导航栏
- 权限：INTERNET；WebView JavaScript、DOM Storage、HTTPS 网络
- 固定签名：`signing/neon-breach.keystore.b64` + `signing/signing.properties.b64`
- 版本：`versionName = 1.00 + GITHUB_RUN_NUMBER × 0.01`；`versionCode = 1000 + GITHUB_RUN_NUMBER`

## 构建 APK

进入 GitHub Actions → **Build Android APK** → **Run workflow**。工作流只响应 `workflow_dispatch` 手动触发。

成功后：
1. 在本次运行的 Artifacts 下载 APK；
2. 同版本 APK 同时发布到 GitHub Releases。

无需配置 Actions Secrets，无需开启仓库文件回写权限。Release 发布权限由工作流文件中的 `permissions: contents: write` 声明，不需要在仓库设置页手动调整。

## 签名与安全说明

这是个人项目专用签名。仓库保存加密 keystore 的 Base64 文件，以及 Base64 编码的密码/别名配置；Actions 构建时解码到临时工作区。仓库访问者可以还原签名材料，因此不要将此方案用于需要保密签名身份的公开商业应用。

## 版本与存档

版本号只根据 GitHub Actions 的 `GITHUB_RUN_NUMBER` 计算，不修改或提交 `version.json` / `version.txt`。包名与签名保持不变，`versionCode` 严格递增。游戏存档继续使用 WebView DOM Storage / localStorage。

## Android 集成

首次构建自动创建 Capacitor Android 工程、从游戏 HTML 内嵌的最终 LOGO PNG 生成启动器图标，并设置横屏、沉浸式全屏、硬件加速、INTERNET 权限、DOM Storage 和 Android 返回键到游戏现有 Escape / 暂停逻辑。
