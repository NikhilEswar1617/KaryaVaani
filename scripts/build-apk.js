// scripts/build-apk.js
// Automated Android APK Builder for KaryaVaani
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const ANDROID_SDK = 'C:\\Users\\rekha\\AppData\\Local\\Android\\Sdk';
const BUILD_TOOLS = path.join(ANDROID_SDK, 'build-tools', '36.0.0');
const ANDROID_JAR = path.join(ANDROID_SDK, 'platforms', 'android-34', 'android.jar');
const JDK_DIR = 'C:\\Program Files\\Android\\Android Studio\\jbr';
const JAVA_BIN = path.join(JDK_DIR, 'bin');

const BUILD_DIR = path.join(PROJECT_ROOT, 'android-build');
const SRC_DIR = path.join(BUILD_DIR, 'src', 'in', 'karyavaani', 'app');
const RES_DIR = path.join(BUILD_DIR, 'res');
const ASSETS_DIR = path.join(BUILD_DIR, 'assets');
const BIN_DIR = path.join(BUILD_DIR, 'bin');
const OUTPUT_APK = path.join(PROJECT_ROOT, 'KaryaVaani.apk');

console.log('🚀 Starting KaryaVaani Native Android APK Build...');
console.log('SDK:', ANDROID_SDK);
console.log('Build Tools:', BUILD_TOOLS);
console.log('Java JDK:', JDK_DIR);

const env = {
  ...process.env,
  JAVA_HOME: JDK_DIR,
  ANDROID_HOME: ANDROID_SDK,
  PATH: `${JAVA_BIN};${BUILD_TOOLS};${process.env.PATH}`
};

function run(cmd, cwd = BUILD_DIR) {
  console.log(`\n▶ ${cmd}`);
  const out = execSync(cmd, { cwd, env, stdio: 'pipe' }).toString();
  if (out.trim()) console.log(out.trim());
}

// 1. Setup Build Directories
[BUILD_DIR, SRC_DIR, RES_DIR, ASSETS_DIR, BIN_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// 2. Generate AndroidManifest.xml
const manifestContent = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="in.karyavaani.app"
    android:versionCode="21"
    android:versionName="2.1.0">

    <uses-sdk
        android:minSdkVersion="24"
        android:targetSdkVersion="34" />

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.GET_ACCOUNTS" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@drawable/ic_launcher"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.NoTitleBar"
        android:hardwareAccelerated="true"
        android:usesCleartextTraffic="true">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="karyavaani" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;
fs.writeFileSync(path.join(BUILD_DIR, 'AndroidManifest.xml'), manifestContent);

// 3. Generate Android Resources (strings & icon)
const valuesDir = path.join(RES_DIR, 'values');
if (!fs.existsSync(valuesDir)) fs.mkdirSync(valuesDir, { recursive: true });
fs.writeFileSync(path.join(valuesDir, 'strings.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">KaryaVaani</string>
</resources>`);

// Icon generation (official brand logo for ic_launcher)
const drawableDir = path.join(RES_DIR, 'drawable');
if (!fs.existsSync(drawableDir)) fs.mkdirSync(drawableDir, { recursive: true });

const logoSrc = path.join(PROJECT_ROOT, 'logo.png');
const icPng = path.join(drawableDir, 'ic_launcher.png');
const icXml = path.join(drawableDir, 'ic_launcher.xml');

if (fs.existsSync(logoSrc)) {
  fs.copyFileSync(logoSrc, icPng);
  if (fs.existsSync(icXml)) fs.unlinkSync(icXml);
  console.log('✅ Applied official brand logo as APK launcher icon');
} else {
  // Pure Android XML Shape Drawable fallback
  if (fs.existsSync(icPng)) fs.unlinkSync(icPng);
  fs.writeFileSync(icXml, `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <solid android:color="#7C3AED" />
    <size android:width="72dp" android:height="72dp" />
</shape>`);
}

// 4. Generate MainActivity.java
const mainActivityJava = fs.readFileSync(path.join(SRC_DIR, 'MainActivity.java'), 'utf8');

// 5. Copy Web App Files into Android assets/
console.log('📦 Bundling KaryaVaani web assets into Android APK assets...');
fs.copyFileSync(path.join(PROJECT_ROOT, 'index.html'), path.join(ASSETS_DIR, 'index.html'));
fs.copyFileSync(path.join(PROJECT_ROOT, 'app.js'), path.join(ASSETS_DIR, 'app.js'));
fs.copyFileSync(path.join(PROJECT_ROOT, 'translations.js'), path.join(ASSETS_DIR, 'translations.js'));
if (fs.existsSync(path.join(PROJECT_ROOT, 'logo.png'))) {
  fs.copyFileSync(path.join(PROJECT_ROOT, 'logo.png'), path.join(ASSETS_DIR, 'logo.png'));
}
if (fs.existsSync(path.join(PROJECT_ROOT, 'gemini-ai-engine.js'))) {
  fs.copyFileSync(path.join(PROJECT_ROOT, 'gemini-ai-engine.js'), path.join(ASSETS_DIR, 'gemini-ai-engine.js'));
}
if (fs.existsSync(path.join(PROJECT_ROOT, 'pcm-processor.js'))) {
  fs.copyFileSync(path.join(PROJECT_ROOT, 'pcm-processor.js'), path.join(ASSETS_DIR, 'pcm-processor.js'));
}

// Copy custom menu icons
['menu-icon-1-folder.png', 'menu-icon-2-clipboard.png', 'menu-icon-3-mic.png', 'menu-icon-4-brain.png', 'menu-icon-5-calendar.png', 'menu-icon-6-star.png', 'menu-icon-7-profile.png', 'menu-icon-8-heart.png'].forEach(f => {
  const p = path.join(PROJECT_ROOT, f);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(ASSETS_DIR, f));
});

// Also copy sounds if any exist
const soundsDir = path.join(PROJECT_ROOT, 'sounds');
if (fs.existsSync(soundsDir)) {
  const assetSounds = path.join(ASSETS_DIR, 'sounds');
  if (!fs.existsSync(assetSounds)) fs.mkdirSync(assetSounds, { recursive: true });
  fs.readdirSync(soundsDir).forEach(f => {
    fs.copyFileSync(path.join(soundsDir, f), path.join(assetSounds, f));
  });
}

// 6. AAPT Generate R.java
console.log('⚙️ Step 1: Generating R.java with aapt...');
run(`"${path.join(BUILD_TOOLS, 'aapt.exe')}" package -f -m -J "${path.join(BUILD_DIR, 'src')}" -M "${path.join(BUILD_DIR, 'AndroidManifest.xml')}" -S "${RES_DIR}" -I "${ANDROID_JAR}"`);

// 7. Compile Java with javac
console.log('⚙️ Step 2: Compiling Java source code with javac...');
const javaFiles = [
  path.join(SRC_DIR, 'MainActivity.java'),
  path.join(SRC_DIR, 'R.java')
].map(f => `"${f}"`).join(' ');
run(`"${path.join(JAVA_BIN, 'javac.exe')}" -source 1.8 -target 1.8 -d "${BIN_DIR}" -cp "${ANDROID_JAR}" ${javaFiles}`);

// 8. Convert bytecode to classes.dex with d8
console.log('⚙️ Step 3: Compiling classes to DEX with d8...');
function getClassesRecursively(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getClassesRecursively(fullPath));
    } else if (file.endsWith('.class')) {
      results.push(`"${fullPath}"`);
    }
  }
  return results;
}
const classFiles = getClassesRecursively(BIN_DIR).join(' ');

// Run d8 via java -jar or d8.bat
const d8Jar = path.join(BUILD_TOOLS, 'lib', 'd8.jar');
if (fs.existsSync(d8Jar)) {
  run(`"${path.join(JAVA_BIN, 'java.exe')}" -cp "${d8Jar}" com.android.tools.r8.D8 --output "${BIN_DIR}" ${classFiles}`);
} else {
  run(`"${path.join(BUILD_TOOLS, 'd8.bat')}" --output "${BIN_DIR}" ${classFiles}`);
}

// 9. Package base APK with AAPT
console.log('⚙️ Step 4: Packaging resources and assets into APK...');
const unalignedApk = path.join(BIN_DIR, 'karyavaani-unaligned.apk');
run(`"${path.join(BUILD_TOOLS, 'aapt.exe')}" package -f -M "${path.join(BUILD_DIR, 'AndroidManifest.xml')}" -S "${RES_DIR}" -A "${ASSETS_DIR}" -I "${ANDROID_JAR}" -F "${unalignedApk}"`);

// 10. Add classes.dex into the APK
console.log('⚙️ Step 5: Adding classes.dex into APK package...');
// aapt add requires running in the directory where classes.dex is located
run(`"${path.join(BUILD_TOOLS, 'aapt.exe')}" add "karyavaani-unaligned.apk" "classes.dex"`, BIN_DIR);

// 11. Zipalign the APK
console.log('⚙️ Step 6: Aligning APK with zipalign...');
const alignedApk = path.join(BIN_DIR, 'karyavaani-aligned.apk');
if (fs.existsSync(alignedApk)) fs.unlinkSync(alignedApk);
run(`"${path.join(BUILD_TOOLS, 'zipalign.exe')}" -f 4 "${unalignedApk}" "${alignedApk}"`);

// 12. Create Keystore if needed and sign APK
console.log('⚙️ Step 7: Signing APK with apksigner...');
const keystorePath = path.join(BUILD_DIR, 'karyavaani.keystore');
if (!fs.existsSync(keystorePath)) {
  run(`"${path.join(JAVA_BIN, 'keytool.exe')}" -genkeypair -v -keystore "${keystorePath}" -alias karyavaani -keyalg RSA -keysize 2048 -validity 10000 -storepass karyavaani123 -keypass karyavaani123 -dname "CN=KaryaVaani, OU=Mobile, O=KaryaVaani, L=Bangalore, ST=Karnataka, C=IN"`);
}

// Sign via apksigner.jar with java
const apksignerJar = path.join(BUILD_TOOLS, 'lib', 'apksigner.jar');
if (fs.existsSync(apksignerJar)) {
  run(`"${path.join(JAVA_BIN, 'java.exe')}" -jar "${apksignerJar}" sign --ks "${keystorePath}" --ks-pass pass:karyavaani123 --ks-key-alias karyavaani --key-pass pass:karyavaani123 --out "${OUTPUT_APK}" "${alignedApk}"`);
  run(`"${path.join(JAVA_BIN, 'java.exe')}" -jar "${apksignerJar}" verify "${OUTPUT_APK}"`);
} else {
  run(`"${path.join(BUILD_TOOLS, 'apksigner.bat')}" sign --ks "${keystorePath}" --ks-pass pass:karyavaani123 --ks-key-alias karyavaani --key-pass pass:karyavaani123 --out "${OUTPUT_APK}" "${alignedApk}"`);
  run(`"${path.join(BUILD_TOOLS, 'apksigner.bat')}" verify "${OUTPUT_APK}"`);
}

const publicApk = path.join(PROJECT_ROOT, 'public', 'KaryaVaani.apk');
if (fs.existsSync(path.join(PROJECT_ROOT, 'public'))) {
  fs.copyFileSync(OUTPUT_APK, publicApk);
  console.log(`🌐 Also synced to Web public folder: ${publicApk}`);
}

const stats = fs.statSync(OUTPUT_APK);
console.log(`\n======================================================`);
console.log(`🎉 SUCCESS: KaryaVaani APK built and signed successfully!`);
console.log(`📍 File Path: ${OUTPUT_APK}`);
console.log(`📏 File Size: ${(stats.size / 1024).toFixed(1)} KB`);
console.log(`======================================================\n`);
