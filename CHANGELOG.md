# Changelog

## 0.3.4

- Updated native SDK pins to `AppActorPlugin` `0.3.4` (iOS) and `com.appactor:appactor-plugin` `3.0.4` (Android), resolving Android `CancellationException` bridge hangs, 3-day Play auto-refund edge cases, and iOS offline StoreKit / retry backoff issues.
- Validated `Date` instances before `.toISOString()` in `AppActorAttributeValue.dateTime()` and `appActorModelEquals()`, aligned bridge error codes (`1097–1099`), and added `PrivacyInfo.xcprivacy` to the iOS SPM/CocoaPods bundle.

## 0.3.3

- Updated native SDK pins to `AppActorPlugin` `0.3.3` (iOS) and `com.appactor:appactor-plugin` `3.0.3` (Android).
- Added 33 integration identifier keys while preserving the original nine wire values (`OneSignalPlayerId` remains `onesignal_id`, and `OneSignalExternalId` sends `onesignal_external_id`).
- Added `collectAttributionFromUrl` for campaign parameters and TikTok, Google and Meta click IDs.
- Aligned campaign source fields and rejected invisible URL values; stopped pending link writes on identity changes and continued campaign delivery after an individual identifier fails.
