# LCD DALULE — Android TWA

This directory is the Android Trusted Web Activity wrapper for https://dalule.app.
It reuses the live web app and its Web Manifest, so normal web changes are available
without rebuilding the Android package.

## Project settings

| Field | Value |
| --- | --- |
| Package ID | `app.dalule.lcd` |
| Host | `dalule.app` |
| Start URL | `/` |
| Launcher name | `LCD DALULE` |
| Version | `1.11.0` (`versionCode` 11100) |
| minSdk / targetSdk | 24 / 36 |
| Language | Arabic / English (from web app) |

## Build locally

The local workspace uses JDK 17 and Android SDK under `.tools/` and Bubblewrap's
configuration in `~/.bubblewrap/config.json`. On this machine:

```powershell
cd android
$pw = (Get-Content ..\.signing\keystore-info.txt |
  Where-Object { $_ -match '^Password' } |
  ForEach-Object { ($_ -split ': ', 2)[1] })
$env:BUBBLEWRAP_KEYSTORE_PASSWORD = $pw
$env:BUBBLEWRAP_KEY_PASSWORD = $pw
$env:JAVA_HOME = '<path-to-jdk-17>'
$env:ANDROID_HOME = '<path-to-android-sdk>'
$env:GRADLE_USER_HOME = '<writable-gradle-home>'
npx --yes @bubblewrap/cli build
```

The build produces:

- `app-release-signed.apk` — APK for local testing.
- `app-release-bundle.aab` — Android App Bundle for Google Play.

The generated APK/AAB, keystore, and local tooling are ignored by Git.

## Signing key

- Keystore: `android/android.keystore` (ignored by Git).
- Alias: `android`.
- Passwords: see `.signing/keystore-info.txt` (ignored by Git).
- Upload-key SHA-256:
  `DB:73:55:43:A0:58:EF:CA:B5:7D:DB:D0:3A:EF:C8:E8:E0:70:5E:14:44:F7:82:C0:37:C6:FD:C8:8C:BE:08:27`

**Back up the keystore and its password.** Losing them prevents Play Store updates.

### Play App Signing

New Google Play apps use Play App Signing. After uploading the first AAB, Google
Play re-signs the app with its own app-signing certificate. Copy that certificate's
SHA-256 from Play Console → App integrity → App signing and add it to
`public/.well-known/assetlinks.json`, then redeploy the website. Without this,
the TWA will show the browser address bar for Play Store installs.

## Digital Asset Links

`public/.well-known/assetlinks.json` currently contains the upload-key fingerprint
above and must be served at:

`https://dalule.app/.well-known/assetlinks.json`

## Versioning

Before a Play Store update, increase `versionCode` and set a new version name in
`twa-manifest.json` (for example `11200` / `1.12.0`) and keep the web version in
sync. Then run the build again.

## Before Google Play release

- [ ] Add the Play App Signing SHA-256 to `assetlinks.json` and redeploy.
- [ ] Implement an in-app account-deletion route (or a Play-compliant web route).
- [ ] Review ad serving policy: the web app currently loads Google AdSense, which
      is intended for websites. For a Play Store app, prefer AdMob or disable
      AdSense in the Android context.
- [ ] Verify Google sign-in in the TWA. The current web login uses
      `signInWithPopup`; if the popup is blocked, use the redirect flow or email
      sign-in. Test on a real device.
- [ ] Hide or properly authorize admin-only screens (DeepSeek Studio, admin tools)
      and never expose API secrets in the APK. The APK only contains the web
      client; the DeepSeek keys remain server-side.
- [ ] Add Play Store assets: 512×512 icon (`store_icon.png` is generated), feature
      graphic, phone screenshots, short/full descriptions, privacy-policy URL and
      Data Safety answers.
- [ ] Content rating, UGC moderation policy for the community, and support contact.
- [ ] Test install from APK, fullscreen asset-link verification, sign-in, guest
      limit, and Android back navigation on a real device.

## Useful commands

```powershell
# Check JDK/SDK setup
npx --yes @bubblewrap/cli doctor

# Inspect package metadata / signature
& "$env:ANDROID_HOME\build-tools\36.1.0\aapt2.exe" dump badging .\app-release-signed.apk
& "$env:JAVA_HOME\bin\apksigner.bat" verify --verbose --print-certs .\app-release-signed.apk

# Check digital asset links
curl.exe -s https://dalule.app/.well-known/assetlinks.json
```
