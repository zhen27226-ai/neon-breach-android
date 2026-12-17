import fs from 'node:fs';
import path from 'node:path';

const versionName = process.env.APP_VERSION_NAME;
const versionCode = process.env.APP_VERSION_CODE;
if (!/^\d+\.\d{2}$/.test(versionName || '') || !/^\d+$/.test(versionCode || '')) throw new Error('Invalid build version.');

const manifest = 'android/app/src/main/AndroidManifest.xml';
if (!fs.existsSync(manifest)) throw new Error('Capacitor Android project missing.');
let xml = fs.readFileSync(manifest, 'utf8');
if (!/android\.permission\.INTERNET/.test(xml)) xml = xml.replace(/<application\b/, '    <uses-permission android:name="android.permission.INTERNET" />\n    <application');
xml = xml.replace(/<activity\b([^>]*)>/, (all, attrs) => {
  let a = attrs;
  if (!/android:screenOrientation=/.test(a)) a += ' android:screenOrientation="landscape"';
  if (!/android:hardwareAccelerated=/.test(a)) a += ' android:hardwareAccelerated="true"';
  return '<activity' + a + '>';
});
if (!/android:usesCleartextTraffic=/.test(xml)) xml = xml.replace(/<application\b/, '<application android:usesCleartextTraffic="false"');
fs.writeFileSync(manifest, xml);

const javaDir = 'android/app/src/main/java/com/neonbreach/game';
fs.mkdirSync(javaDir, { recursive: true });
const java = [
'package com.neonbreach.game;',
'',
'import android.os.Bundle;',
'import android.view.View;',
'import android.webkit.WebSettings;',
'import android.webkit.WebView;',
'import com.getcapacitor.BridgeActivity;',
'',
'public class MainActivity extends BridgeActivity {',
'  @Override public void onCreate(Bundle savedInstanceState) {',
'    super.onCreate(savedInstanceState);',
'    hideSystemBars();',
'    WebView webView = getBridge().getWebView();',
'    if (webView != null) {',
'      WebSettings settings = webView.getSettings();',
'      settings.setJavaScriptEnabled(true);',
'      settings.setDomStorageEnabled(true);',
'      settings.setDatabaseEnabled(true);',
'      settings.setLoadsImagesAutomatically(true);',
'      settings.setBlockNetworkImage(false);',
'      settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);',
'    }',
'  }',
'  private void hideSystemBars() {',
'    getWindow().getDecorView().setSystemUiVisibility(',
'      View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |',
'      View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |',
'      View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);',
'  }',
'  @Override public void onWindowFocusChanged(boolean hasFocus) {',
'    super.onWindowFocusChanged(hasFocus);',
'    if (hasFocus) hideSystemBars();',
'  }',
'  @Override @SuppressWarnings("deprecation") public void onBackPressed() {',
'    WebView webView = getBridge() == null ? null : getBridge().getWebView();',
'    if (webView != null) webView.evaluateJavascript("window.dispatchEvent(new KeyboardEvent(\\u0027keydown\\u0027,{key:\\u0027Escape\\u0027,keyCode:27,which:27,bubbles:true}));", null);',
'    else super.onBackPressed();',
'  }',
'}',
''].join('\n');
fs.writeFileSync(path.join(javaDir, 'MainActivity.java'), java);

const gradle = 'android/app/build.gradle';
let g = fs.readFileSync(gradle, 'utf8');
g = g.replace(/applicationId\s+["'][^"']+["']/, 'applicationId "com.neonbreach.game"');
g = g.replace(/versionCode\s+\d+/, 'versionCode ' + versionCode);
g = g.replace(/versionName\s+["'][^"']+["']/, 'versionName "' + versionName + '"');
if (!g.includes('def neonSigningProperties')) {
  g = g.replace(/android\s*\{/, 'def neonSigningProperties = new Properties()\ndef neonSigningFile = rootProject.file("../signing/signing.properties")\nif (!neonSigningFile.exists()) throw new GradleException("Missing signing properties")\nneonSigningProperties.load(new FileInputStream(neonSigningFile))\n\nandroid {\n    signingConfigs {\n        release {\n            storeFile rootProject.file("../signing/neon-breach.keystore")\n            storePassword neonSigningProperties["storePassword"]\n            keyAlias neonSigningProperties["keyAlias"]\n            keyPassword neonSigningProperties["keyPassword"]\n        }\n    }');
}
if (/buildTypes\s*\{\s*release\s*\{/.test(g)) {
  if (!/signingConfig\s+signingConfigs\.release/.test(g)) g = g.replace(/(buildTypes\s*\{\s*release\s*\{)/, '$1\n            signingConfig signingConfigs.release');
} else {
  g = g.replace(/\n\s*}\s*$/, '\n    buildTypes { release { signingConfig signingConfigs.release; minifyEnabled false } }\n}\n');
}
fs.writeFileSync(gradle, g);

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
const strings = 'android/app/src/main/res/values/strings.xml';
if (fs.existsSync(strings)) {
  let s = fs.readFileSync(strings, 'utf8');
  s = s.replace(/<string name="app_name">.*?<\/string>/, '<string name="app_name">3D霓虹突围</string>');
  fs.writeFileSync(strings, s);
}

const htmlPath = 'www/index.html';
let html = fs.readFileSync(htmlPath, 'utf8');
if (!html.includes('id="appVersionAbout"')) {
  const helpStart = html.indexOf('<section id="helpPanel"');
  const helpEnd = helpStart < 0 ? -1 : html.indexOf('</section>', helpStart);
  const bodyClose = helpEnd < 0 ? -1 : html.lastIndexOf('</div>', helpEnd);
  if (bodyClose < 0) throw new Error('Could not locate Settings panel for About version.');
  const about = '<div class="settingsSection" id="appVersionAbout"><h3>关于</h3><p>3D霓虹突围 · Android 版本 ' + versionName + '（' + versionCode + '）</p></div>\n    ';
  html = html.slice(0, bodyClose) + about + html.slice(bodyClose);
  fs.writeFileSync(htmlPath, html);
}
console.log('Patched Android v' + versionName + ' (' + versionCode + '), signing, icon, landscape, immersive, INTERNET and Escape back key.');
