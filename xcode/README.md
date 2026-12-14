# Anatomy+ Xcode project

Open `xcode/AnatomyPlus.xcodeproj` in Xcode 16 or newer.

- One target, three platforms: iPhone, iPad and Mac (iOS 17+, macOS 14+).
- Bundle ID `com.evbohealth.anatomy`, app name "Anatomy+" (Xcode target and scheme too; the executable is `AnatomyPlus` because App Store Connect rejects "+" there, error 90121), version 1.0 (1).
- The build phase "Copy simulator web files" runs `copy-web.sh`, which copies the
  whole website from the repo root into the app as `web/`, so the app runs offline.
  Pull the latest repo before archiving and the app picks up every simulator update.
- Paywall: `ContentView.swift` (subscription group 22691653, monthly + yearly).
- Icons: `AppIcon` (realistic brain) and alternate `AppIconHeart` (iPhone/iPad only).
- Signing team is set: Evidence Based Outcomes LLC (`QK6U6MZFVM`).
- Product > Archive fails until a test device is registered with the team (automatic signing
  wants a development profile). Use `./archive.sh <build number> [export|upload]` instead: it
  archives unsigned, then signs for the App Store while exporting (`upload` sends it to App Store Connect).
