# Changelog

## 0.3.3

- Updated native SDK pins to `AppActorPlugin` `0.3.3` (iOS) and `com.appactor:appactor-plugin` `3.0.3` (Android).
- Added 33 integration identifier keys while preserving the original nine wire values (`OneSignalPlayerId` remains `onesignal_id`, and `OneSignalExternalId` sends `onesignal_external_id`).
- Added `collectAttributionFromUrl` for campaign parameters and TikTok, Google and Meta click IDs.
- Aligned campaign source fields and rejected invisible URL values; stopped pending link writes on identity changes and continued campaign delivery after an individual identifier fails.
