# Anatomy+ Xcode project

Open `xcode/AnatomyPlus.xcodeproj` in Xcode 16 or newer.

- One target, three platforms: iPhone, iPad and Mac (iOS 17+, macOS 14+).
- Bundle ID `com.evbohealth.anatomy`, app name "Anatomy+" (Xcode target and scheme too; the executable is `AnatomyPlus` because App Store Connect rejects "+" there, error 90121), version 1.0 (1).
- The build phase "Copy simulator web files" runs `copy-web.sh`, which copies the
  whole website from the repo root into the app as `web/`, so the app runs offline.
  Pull the latest repo before archiving and the app picks up every simulator update.
- Paywall: `ContentView.swift` (StoreKit 2, subscription group 22691653 "Anatomy+ Access":
  `com.evbohealth.anatomy.monthly` $12.99 and `.yearly` $99.99, 3-day free trial). `SubscriptionStore`
  grants access only for a verified, unrefunded current subscription (grace period counts), listens to
  `Transaction.updates`, and re-checks when the app comes to the front. The home page ⚙️ Settings has
  Manage subscription and Restore purchases (message `subscription` from `settings.js`).
- Testing purchases in the Simulator: the shared scheme `Anatomy+` runs with `AnatomyPlus/AnatomyPlus.storekit`
  (Product > Scheme > Edit Scheme > Run > Options > StoreKit Configuration). Debug > StoreKit > Manage
  Transactions lets you refund, expire or approve Ask to Buy to check the paywall comes back. Archives and
  TestFlight ignore this file and use the real App Store sandbox.
- Icons: `AppIcon` (realistic brain) and alternate `AppIconHeart` (iPhone/iPad only).
- Signing team is set: Evidence Based Outcomes LLC (`QK6U6MZFVM`).
- Product > Archive fails until a test device is registered with the team (automatic signing
  wants a development profile). Use `./archive.sh <build number> [export|upload]` instead: it
  archives unsigned, then signs for the App Store while exporting (`upload` sends it to App Store Connect).
