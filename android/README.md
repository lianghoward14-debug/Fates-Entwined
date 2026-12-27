# Fates Entwined on Android

This is a landscape-first WebView build of the same game. The default application ID is `com.howardliang.fatesentwined`. Confirm it before Play registration. The initial version code is 1. Increase it on each release. Minimum Android version is 8.0 and the target is API 36. Use a current Android System WebView.

## Build from a complete local workspace

Use Node 24, JDK 17, Gradle 8.13, Android SDK Platform 36 and Build Tools 35.0.0. Set ANDROID_HOME to the SDK directory. Run these commands in the game root.

```
node tools/prepare-android.cjs
node server/mobile-input-regression.cjs
node server/mobile-board-fit-regression.cjs
node tools/android-touch-smoke.cjs
gradle -p android :app:bundleDebug
```

The Chrome test uses a temporary profile and simulated touch. Set CHROME to the Chrome executable if it is outside the default Windows location. It opens First Match, provides a test collection, and checks single tap, double tap, long press and pinch. It bypasses the one-time player reset. Test real first launch separately.

Repeat staging after edits. The app loads packaged files at `https://appassets.androidplatform.net` and bypasses the web service worker. The generated asset index handles mixed filename case. Artwork and audio are an install-time Play asset pack. Install the complete bundle with Android Studio's APKs from app bundle option or bundletool. A standalone base APK lacks the media.

```
java -jar bundletool.jar build-apks --bundle=android/app/build/outputs/bundle/debug/app-debug.aab --output=game.apks --local-testing --overwrite
java -jar bundletool.jar install-apks --apks=game.apks
```

## Release

Use Android Studio's Generate Signed Bundle flow or supply FATE_KEYSTORE (absolute path), FATE_STORE_PASSWORD, FATE_KEY_ALIAS and FATE_KEY_PASSWORD privately in the build environment. Keep the upload key outside the project. Run the following after staging.

```
gradle -p android :app:bundleRelease
java -jar bundletool.jar validate --bundle=android/app/build/outputs/bundle/release/app-release.aab
jarsigner -verify -verbose -certs android/app/build/outputs/bundle/release/app-release.aab
```

Confirm the signature belongs to the intended upload key. The manual Android bundle workflow produces an unsigned release by default. Ensure the checkout contains the same media as the local workspace before using it. In particular check the five MP3s listed under Voice Folder in package.json and assets/santiago-spear.wav. Only distribute assets with confirmed rights, including tutorial music. No store submission happens automatically.

## Device checks before release

- Test internal distribution on a small phone, a tall phone with a cutout and a tablet. Check both landscape rotations, split screen, keyboard, full-screen return, title menus, deck pages, long text and match overlays.
- At default scale, drag one card, hold a card to inspect, and pinch while touching the hand. Verify no unintended placement. Check all selection prompts, lobby chat, Android Back and resuming a match after switching apps.
- Test cold launch without connectivity, saves across updates, audio focus, memory during multiple effects, and recovery from process termination. Process death can end an unsaved match.
- Check multiplayer, cloud login and save from the appassets origin. Top-level navigation stays inside the game. External sign-in flows, file selection and external links may need native handling. Verify account and privacy disclosures, data safety, ratings, and any purchase flows in Play Console.
- Review the compressed sizes in Play Console and exercise installation from an internal track before public release.

See [Play target SDK](https://developer.android.com/google/play/requirements/target-sdk), [Android build compatibility](https://developer.android.com/build/releases/agp-8-11-0-release-notes) and [install-time asset delivery](https://developer.android.com/guide/playcore/asset-delivery/integrate-java).

## Standalone APK channel

The standalone build uses a separate package ID ending in .standalone. It has independent saves. Run the following in PowerShell from the repository root for the next local build, increasing the code each time.

```powershell
./tools/build-standalone.ps1 -Code 12
```

The script expects the portable JDK 17, SDK platform 36 and build tools 35 in android/build/sdk as staged on this computer. Back up android/local-signing securely outside the workspace. Never distribute that folder or share its contents. Reuse the same key for every update. Keep only the signed Fates-Entwined-Android-N.apk for distribution.

The app checks the public GitHub release tagged `android-standalone` on launch. Higher numeric codes prompt a full download. Android 10+ uses Download Manager. Open the downloaded APK to approve installation.

### Main branch releases

`.github/workflows/android-standalone.yml` runs independently of Fly and desktop deployment on pushes to main. A manual run on main can retry publication. The dedicated prerelease keeps the Android channel separate from desktop releases. This channel is public. Include only assets cleared for redistribution.

The repository needs the Actions secrets `ANDROID_STANDALONE_P12` (base64 of the existing standalone.p12) and `ANDROID_STANDALONE_PASSWORD` (the existing password). Protect write access to workflows. Keep the original signing files outside version control. The workflow rejects certificates that differ from the installed Build 9 certificate.

Include the workflow and tools/build-standalone.ps1 in the main push. The Android packager requires every explicit package.json build.files entry, including the five Voice Folder MP3s. Verify those files are tracked before pushing.

The first automated version is 111. Run numbers and attempts determine future versions. Avoid assigning higher codes to local test builds. After the first push, check the Actions log and verify that the signed APK appears under the dedicated release tag. Launch a previous build with network access and confirm the update prompt.

Run `node tools/android-touch-smoke.cjs --viewport` after staging to check mobile screen height at four landscape resolutions in Chrome.
