# 3D霓虹突围 Android

- 应用名：3D霓虹突围
- Android 包名：com.neonbreach.game
- 原始游戏：www/index.html（完整单文件 HTML，保留 Three.js HTTPS CDN 加载）
- Android 封装：Capacitor 7
- 屏幕：横屏；沉浸式隐藏状态栏和导航栏
- 权限：INTERNET；WebView JavaScript、DOM Storage、HTTPS 网络
- 版本：首次构建 1.01 / versionCode 2；每次手动构建 versionName +0.01、versionCode +1

## 构建前必须配置

在仓库 Settings → Secrets and variables → Actions → New repository secret 添加以下四项。不要把 keystore 或密码提交到仓库：

- ANDROID_KEYSTORE_BASE64
- ANDROID_KEYSTORE_PASSWORD
- ANDROID_KEY_ALIAS
- ANDROID_KEY_PASSWORD

然后在 Settings → Actions → General → Workflow permissions 中选择 **Read and write permissions** 并保存。

## 构建 APK

进入 Actions → Build Android APK → Run workflow。成功后可在本次运行的 Artifacts 下载 APK，也会在 Releases 发布同版本 APK。

## 项目说明

首次构建会自动创建 Capacitor Android 工程、从游戏 HTML 内嵌的 LOGO PNG 提取图标源文件、生成 Android mipmap 图标，并修补横屏、沉浸式全屏、网络权限和原生入口。固定使用同一 keystore，保证后续版本可以覆盖安装。
