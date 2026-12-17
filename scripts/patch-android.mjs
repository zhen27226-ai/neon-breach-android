import fs from 'node:fs';
import path from 'node:path';

const manifest = 'android/app/src/main/AndroidManifest.xml';
if (!fs.existsSync(manifest)) throw new Error('Capacitor Android project missing; run npx cap add android first.');
let xml = fs.readFileSync(manifest, 'utf8');
if (!/uses-permission[^>]+android\.permission\.INTERNET/.test(xml)) {
  xml = xml.replace(/<application/, '    <uses-permission android:name="android.permission.INTERNET" />\n    <application');
}
xml = xml.replace(/<activity\b([^>]*)>/, (all, attrs) => {
  let a = attrs;
  if (!/android:screenOrientation=/.test(a)) a += ' android:screenOrientation="landscape"';
  if (!/android:hardwareAccelerated=/.test(a)) a += ' android:hardwareAccelerated="true"';
  return `<activity${a}>`;
});
if (!/android:usesCleartextTraffic=/.test(xml)) xml = xml.replace(/<application\b/, '<application android:usesCleartextTraffic="false"');
fs.writeFileSync(manifest, xml);

const javaDir = 'android/app/src/main/java/com/neonbreach/game';
fs.mkdirSync(javaDir, { recursive: true });
const mainActivity = path.join(javaDir, 'MainActivity.java');
fs.writeFileSync(mainActivity, `package com.neonbreach.game;

import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.webkit.WebSettings;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    super.onCreate(savedInstanceState);
    hideSystemBars();
    WebView webView = getBridge().getWebView();
    if (webView != null) {
      WebSettings settings = webView.getSettings();
      settings.setJavaScriptEnabled(true);
      settings.setDomStorageEnabled(true);
      settings.setDatabaseEnabled(true);
      settings.setLoadsImagesAutomatically(true);
      settings.setBlockNetworkImage(false);
      settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
    }
  }
  private void hideSystemBars() {
    Window window = getWindow();
    window.getDecorView().setSystemUiVisibility(
      View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY |
      View.SYSTEM_UI_FLAG_FULLSCREEN |
      View.SYSTEM_UI_FLAG_HIDE_NAVIGATION |
      View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
      View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION |
      View.SYSTEM_UI_FLAG_LAYOUT_STABLE
    );
  }
  @Override
  public void onWindowFocusChanged(boolean hasFocus) {
    super.onWindowFocusChanged(hasFocus);
    if (hasFocus) hideSystemBars();
  }
}
`);

const iconRoot = 'assets/android-icons';
const resRoot = 'android/app/src/main/res';
if (fs.existsSync(iconRoot)) {
  for (const entry of fs.readdirSync(iconRoot, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const srcDir = path.join(iconRoot, entry.name);
    const dstDir = path.join(resRoot, entry.name);
    fs.mkdirSync(dstDir, { recursive: true });
    for (const file of fs.readdirSync(srcDir)) fs.copyFileSync(path.join(srcDir, file), path.join(dstDir, file));
  }
}

const gradle = 'android/app/build.gradle';
let g = fs.readFileSync(gradle, 'utf8');
const vc = process.env.APP_VERSION_CODE || '2';
const vn = process.env.APP_VERSION_NAME || '1.01';
g = g.replace(/applicationId\s+["'][^"']+["']/, 'applicationId "com.neonbreach.game"');
g = g.replace(/versionCode\s+\d+/, `versionCode ${vc}`);
g = g.replace(/versionName\s+["'][^"']+["']/, `versionName "${vn}"`);
if (!g.includes('signingConfigs {')) {
  g = g.replace(/android\s*\{/, `android {
    signingConfigs {
        release {
            storeFile file("neon-release.keystore")
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
        }
    }`);
}
if (/buildTypes\s*\{\s*release\s*\{/.test(g)) {
  if (!/signingConfig\s+signingConfigs\.release/.test(g)) {
    g = g.replace(/(buildTypes\s*\{\s*release\s*\{)/, '$1\n            signingConfig signingConfigs.release');
  }
} else {
  g = g.replace(/\n\s*}\s*$/, '\n    buildTypes { release { signingConfig signingConfigs.release; minifyEnabled false } }\n}\n');
}
fs.writeFileSync(gradle, g);

const strings = 'android/app/src/main/res/values/strings.xml';
if (fs.existsSync(strings)) {
  let s = fs.readFileSync(strings, 'utf8');
  if (/<string name="app_name">/.test(s)) s = s.replace(/<string name="app_name">.*?<\/string>/, '<string name="app_name">3D霓虹突围</string>');
  else s = s.replace('</resources>', '    <string name="app_name">3D霓虹突围</string>\n</resources>');
  fs.writeFileSync(strings, s);
}
