import { ownValue } from './internal/json';

export enum AppActorLogLevel {
  Debug = 'debug',
  Verbose = 'verbose',
  Info = 'info',
  Warn = 'warn',
  Error = 'error',
}

export enum AppActorStore {
  PlayStore = 'play_store',
  AppStore = 'app_store',
  Stripe = 'stripe',
  Promotional = 'promotional',
  Unknown = 'unknown',
}

export enum AppActorPackageType {
  Weekly = 'weekly',
  Monthly = 'monthly',
  TwoMonth = 'two_month',
  ThreeMonth = 'three_month',
  SixMonth = 'six_month',
  Annual = 'annual',
  Lifetime = 'lifetime',
  Consumable = 'consumable',
  Custom = 'custom',
}

export enum AppActorProductType {
  Subscription = 'subscription',
  NonConsumable = 'non_consumable',
  Consumable = 'consumable',
  Unknown = 'unknown',
}

export enum AppActorOwnershipType {
  Purchased = 'purchased',
  FamilyShared = 'family_shared',
  Unknown = 'unknown',
}

export enum AppActorPeriodType {
  Weekly = 'weekly',
  Monthly = 'monthly',
  TwoMonth = 'two_month',
  ThreeMonth = 'three_month',
  SixMonth = 'six_month',
  Annual = 'annual',
  Lifetime = 'lifetime',
  Normal = 'normal',
  Trial = 'trial',
  Intro = 'intro',
  Unknown = 'unknown',
}

export enum AppActorSubscriptionStatus {
  Active = 'active',
  GracePeriod = 'grace_period',
  BillingRetry = 'billing_retry',
  Paused = 'paused',
  OnHold = 'on_hold',
  Expired = 'expired',
  Revoked = 'revoked',
  Upgraded = 'upgraded',
  Unknown = 'unknown',
}

export enum AppActorCancellationReason {
  CustomerCancelled = 'customer_cancelled',
  DeveloperCancelled = 'developer_cancelled',
  Unknown = 'unknown',
}

export enum AppActorConfigValueType {
  Boolean = 'boolean',
  Number = 'number',
  String = 'string',
  Json = 'json',
  Unknown = 'unknown',
}

export enum AppActorStoreCapability {
  Purchases = 'purchases',
  Subscriptions = 'subscriptions',
  InAppProducts = 'in_app_products',
  PurchaseHistory = 'purchase_history',
  Storefront = 'storefront',
}

export enum AppActorSubscriptionReplacementMode {
  WithTimeProration = 'with_time_proration',
  ChargeProrated = 'charge_prorated',
  WithoutProration = 'without_proration',
  ChargeFullPrice = 'charge_full_price',
  Deferred = 'deferred',
}

export enum AppActorIntegrationIdentifier {
  AppsFlyerId = 'appsflyer_id',
  AdjustId = 'adjust_adid',
  BranchId = 'branch_id',
  FirebaseAppInstanceId = 'firebase_app_instance_id',
  AmplitudeUserId = 'amplitude_user_id',
  AmplitudeDeviceId = 'amplitude_device_id',
  MixpanelDistinctId = 'mixpanel_distinct_id',
  FacebookAnonymousId = 'fb_anon_id',
  OneSignalPlayerId = 'onesignal_id',
  PostHogDistinctId = 'posthog_distinct_id',
  SegmentAnonymousId = 'segment_anonymous_id',
  SegmentUserId = 'segment_user_id',
  BrazeExternalId = 'braze_external_id',
  CustomerIoId = 'customer_io_id',
  CleverTapId = 'clevertap_id',
  MParticleId = 'mparticle_id',
  IterableUserId = 'iterable_user_id',
  StatsigUserId = 'statsig_user_id',
  OneSignalExternalId = 'onesignal_external_id',
  IntercomUserId = 'intercom_user_id',
  AirshipChannelId = 'airship_channel_id',
  AirshipNamedUserId = 'airship_named_user_id',
  SingularId = 'singular_id',
  TenjinId = 'tenjin_id',
  AirbridgeDeviceId = 'airbridge_device_id',
  KochavaDeviceId = 'kochava_device_id',
  Fbp = 'fbp',
  Fbc = 'fbc',
  FbLoginId = 'fb_login_id',
  Ttclid = 'ttclid',
  Ttp = 'ttp',
  TikTokExternalId = 'tiktok_external_id',
  Gclid = 'gclid',
  Gbraid = 'gbraid',
  Wbraid = 'wbraid',
  ScClickId = 'sc_click_id',
  ScCookie1 = 'sc_cookie1',
  GaClientId = 'ga_client_id',
  Idfa = 'idfa',
  Idfv = 'idfv',
  GpsAdid = 'gps_adid',
  AppSetId = 'app_set_id',
  AppMetricaProfileId = 'appmetrica_profile_id',
  AppMetricaDeviceId = 'appmetrica_device_id',
  CleverTapObjectId = 'clevertap_object_id',
  CleverTapIdentity = 'clevertap_identity',
  MParticleMpid = 'mpid',
  AppsFlyerCustomerUserId = 'appsflyer_customer_user_id',
  BrazeId = 'braze_id',
  BrazeAlias = 'braze_alias',
  CustomerIoCioId = 'cio_id',
  FireAdid = 'fire_adid',
  AndroidId = 'android_id',
}

export enum AppActorAttributionProvider {
  AppleSearchAds = 'apple_search_ads',
  GoogleAds = 'google_ads',
  Meta = 'meta',
  TikTok = 'tiktok',
  Snap = 'snap',
  AppsFlyer = 'appsflyer',
  Adjust = 'adjust',
  Branch = 'branch',
  Firebase = 'firebase',
  Custom = 'custom',
}

export enum AppActorAttributionStatus {
  NonOrganic = 'non_organic',
  Organic = 'organic',
  Unattributed = 'unattributed',
  Unresolved = 'unresolved',
  Error = 'error',
  Unknown = 'unknown',
}

export enum AppActorPurchaseStatus {
  Purchased = 'purchased',
  Queued = 'queued',
  Cancelled = 'cancelled',
  Pending = 'pending',
  Restored = 'restored',
  Unknown = 'unknown',
}

export enum AppActorSubscriptionPeriodUnit {
  Day = 'day',
  Week = 'week',
  Month = 'month',
  Year = 'year',
  Unknown = 'unknown',
}

export enum AppActorSubscriptionOfferType {
  Introductory = 'introductory',
  Promotional = 'promotional',
  WinBack = 'winBack',
  Unknown = 'unknown',
}

export enum AppActorOfferPaymentMode {
  FreeTrial = 'freeTrial',
  PayAsYouGo = 'payAsYouGo',
  PayUpFront = 'payUpFront',
  Unknown = 'unknown',
}

export enum AppActorRecurrenceMode {
  InfiniteRecurring = 'infinite_recurring',
  FiniteRecurring = 'finite_recurring',
  NonRecurring = 'non_recurring',
  Unknown = 'unknown',
}

export enum AppActorVerificationResult {
  NotRequested = 'notRequested',
  Verified = 'verified',
  VerifiedOnDevice = 'verifiedOnDevice',
  Failed = 'failed',
}

function fromEnumValue<T extends string, F = T>(
  allowed: readonly T[],
  value: unknown,
  fallback: F,
  aliases: Record<string, T> = {},
): T | F {
  if (typeof value !== 'string') {
    return fallback;
  }
  if (allowed.includes(value as T)) {
    return value as T;
  }
  return ownValue(aliases, value) ?? fallback;
}

export function parseStore(value: unknown): AppActorStore {
  return fromEnumValue(Object.values(AppActorStore), value, AppActorStore.Unknown, {
    playStore: AppActorStore.PlayStore,
    appStore: AppActorStore.AppStore,
  });
}

export function parsePackageType(value: unknown): AppActorPackageType {
  return fromEnumValue(Object.values(AppActorPackageType), value, AppActorPackageType.Custom, {
    two_months: AppActorPackageType.TwoMonth,
    twoMonth: AppActorPackageType.TwoMonth,
    three_months: AppActorPackageType.ThreeMonth,
    threeMonth: AppActorPackageType.ThreeMonth,
    six_months: AppActorPackageType.SixMonth,
    sixMonth: AppActorPackageType.SixMonth,
  });
}

export function parseProductType(value: unknown): AppActorProductType {
  return fromEnumValue(Object.values(AppActorProductType), value, AppActorProductType.Unknown, {
    nonConsumable: AppActorProductType.NonConsumable,
  });
}

export function parseOwnershipType(value: unknown): AppActorOwnershipType {
  return fromEnumValue(Object.values(AppActorOwnershipType), value, AppActorOwnershipType.Unknown, {
    familyShared: AppActorOwnershipType.FamilyShared,
  });
}

export function parsePeriodType(value: unknown): AppActorPeriodType {
  return fromEnumValue(Object.values(AppActorPeriodType), value, AppActorPeriodType.Unknown, {
    twoMonth: AppActorPeriodType.TwoMonth,
    threeMonth: AppActorPeriodType.ThreeMonth,
    sixMonth: AppActorPeriodType.SixMonth,
  });
}

export function parseSubscriptionStatus(value: unknown): AppActorSubscriptionStatus {
  return fromEnumValue(Object.values(AppActorSubscriptionStatus), value, AppActorSubscriptionStatus.Unknown, {
    'grace': AppActorSubscriptionStatus.GracePeriod,
    'gracePeriod': AppActorSubscriptionStatus.GracePeriod,
    'billingRetry': AppActorSubscriptionStatus.BillingRetry,
    'onHold': AppActorSubscriptionStatus.OnHold,
    'on-hold': AppActorSubscriptionStatus.OnHold,
  });
}

export function parseCancellationReason(value: unknown): AppActorCancellationReason {
  return fromEnumValue(Object.values(AppActorCancellationReason), value, AppActorCancellationReason.Unknown, {
    customerCancelled: AppActorCancellationReason.CustomerCancelled,
    developerCancelled: AppActorCancellationReason.DeveloperCancelled,
  });
}

export function parseConfigValueType(value: unknown): AppActorConfigValueType {
  return fromEnumValue(Object.values(AppActorConfigValueType), value, AppActorConfigValueType.Unknown);
}

export function parseStoreCapability(value: unknown): AppActorStoreCapability | null {
  return fromEnumValue(Object.values(AppActorStoreCapability), value, null, {
    inAppProducts: AppActorStoreCapability.InAppProducts,
    purchaseHistory: AppActorStoreCapability.PurchaseHistory,
  });
}

export function parsePurchaseStatus(value: unknown): AppActorPurchaseStatus {
  return fromEnumValue(Object.values(AppActorPurchaseStatus), value, AppActorPurchaseStatus.Unknown, {
    success: AppActorPurchaseStatus.Purchased,
  });
}

export function parseVerificationResult(value: unknown): AppActorVerificationResult {
  return fromEnumValue(Object.values(AppActorVerificationResult), value, AppActorVerificationResult.NotRequested);
}

export function parseSubscriptionPeriodUnit(value: unknown): AppActorSubscriptionPeriodUnit {
  return fromEnumValue(
    Object.values(AppActorSubscriptionPeriodUnit),
    typeof value === 'string' ? value.toLowerCase() : value,
    AppActorSubscriptionPeriodUnit.Unknown,
  );
}

export function parseSubscriptionOfferType(value: unknown): AppActorSubscriptionOfferType {
  return fromEnumValue(Object.values(AppActorSubscriptionOfferType), value, AppActorSubscriptionOfferType.Unknown, {
    win_back: AppActorSubscriptionOfferType.WinBack,
    winback: AppActorSubscriptionOfferType.WinBack,
  });
}

export function parseOfferPaymentMode(value: unknown): AppActorOfferPaymentMode {
  return fromEnumValue(Object.values(AppActorOfferPaymentMode), value, AppActorOfferPaymentMode.Unknown, {
    free_trial: AppActorOfferPaymentMode.FreeTrial,
    pay_as_you_go: AppActorOfferPaymentMode.PayAsYouGo,
    discounted_recurring: AppActorOfferPaymentMode.PayAsYouGo,
    discountedRecurring: AppActorOfferPaymentMode.PayAsYouGo,
    pay_up_front: AppActorOfferPaymentMode.PayUpFront,
    single_payment: AppActorOfferPaymentMode.PayUpFront,
    singlePayment: AppActorOfferPaymentMode.PayUpFront,
  });
}

export function parseRecurrenceMode(value: unknown): AppActorRecurrenceMode {
  return fromEnumValue(Object.values(AppActorRecurrenceMode), value, AppActorRecurrenceMode.Unknown, {
    infiniteRecurring: AppActorRecurrenceMode.InfiniteRecurring,
    finiteRecurring: AppActorRecurrenceMode.FiniteRecurring,
    nonRecurring: AppActorRecurrenceMode.NonRecurring,
  });
}

export function appActorLogLevelWireValue(value: AppActorLogLevel): string {
  return value;
}

export function appActorLogLevelFromString(value: string): AppActorLogLevel {
  return fromEnumValue(Object.values(AppActorLogLevel), value, AppActorLogLevel.Info);
}

export function appActorStoreWireValue(value: AppActorStore): string {
  return value;
}

export function appActorStoreFromString(value: string): AppActorStore {
  return parseStore(value);
}

export function appActorPackageTypeWireValue(value: AppActorPackageType): string {
  return value;
}

export function appActorPackageTypeFromString(value: string): AppActorPackageType {
  return parsePackageType(value);
}

export function appActorProductTypeWireValue(value: AppActorProductType): string {
  return value;
}

export function appActorProductTypeFromString(value: string): AppActorProductType {
  return parseProductType(value);
}

export function appActorOwnershipTypeWireValue(value: AppActorOwnershipType): string {
  return value;
}

export function appActorOwnershipTypeFromString(value: string): AppActorOwnershipType {
  return parseOwnershipType(value);
}

export function appActorPeriodTypeWireValue(value: AppActorPeriodType): string {
  return value;
}

export function appActorPeriodTypeFromString(value: string): AppActorPeriodType {
  return parsePeriodType(value);
}

export function appActorSubscriptionStatusWireValue(value: AppActorSubscriptionStatus): string {
  return value;
}

export function appActorSubscriptionStatusFromString(value: string): AppActorSubscriptionStatus {
  return parseSubscriptionStatus(value);
}

export function appActorCancellationReasonWireValue(value: AppActorCancellationReason): string {
  return value;
}

export function appActorCancellationReasonFromString(value: string): AppActorCancellationReason {
  return parseCancellationReason(value);
}

export function appActorConfigValueTypeWireValue(value: AppActorConfigValueType): string {
  return value;
}

export function appActorConfigValueTypeFromString(value: string): AppActorConfigValueType {
  return parseConfigValueType(value);
}

export function appActorStoreCapabilityWireValue(value: AppActorStoreCapability): string {
  return value;
}

export function appActorStoreCapabilityFromString(value: string | null | undefined): AppActorStoreCapability | null {
  return parseStoreCapability(value);
}

export function appActorSubscriptionReplacementModeWireValue(value: AppActorSubscriptionReplacementMode): string {
  return value;
}

export function appActorSubscriptionReplacementModeFromString(
  value: string | null | undefined,
): AppActorSubscriptionReplacementMode | null {
  return fromEnumValue(Object.values(AppActorSubscriptionReplacementMode), value, null, {
    withTimeProration: AppActorSubscriptionReplacementMode.WithTimeProration,
    chargeProrated: AppActorSubscriptionReplacementMode.ChargeProrated,
    withoutProration: AppActorSubscriptionReplacementMode.WithoutProration,
    chargeFullPrice: AppActorSubscriptionReplacementMode.ChargeFullPrice,
  });
}

export function appActorIntegrationIdentifierWireValue(value: AppActorIntegrationIdentifier): string {
  return value;
}

export function appActorIntegrationIdentifierFromString(
  value: string | null | undefined,
): AppActorIntegrationIdentifier | null {
  return fromEnumValue(Object.values(AppActorIntegrationIdentifier), value, null, {
    appsFlyerId: AppActorIntegrationIdentifier.AppsFlyerId,
    adjustId: AppActorIntegrationIdentifier.AdjustId,
    branchId: AppActorIntegrationIdentifier.BranchId,
    firebaseAppInstanceId: AppActorIntegrationIdentifier.FirebaseAppInstanceId,
    amplitudeUserId: AppActorIntegrationIdentifier.AmplitudeUserId,
    amplitudeDeviceId: AppActorIntegrationIdentifier.AmplitudeDeviceId,
    mixpanelDistinctId: AppActorIntegrationIdentifier.MixpanelDistinctId,
    facebookAnonymousId: AppActorIntegrationIdentifier.FacebookAnonymousId,
    oneSignalPlayerId: AppActorIntegrationIdentifier.OneSignalPlayerId,
    postHogDistinctId: AppActorIntegrationIdentifier.PostHogDistinctId,
    segmentAnonymousId: AppActorIntegrationIdentifier.SegmentAnonymousId,
    segmentUserId: AppActorIntegrationIdentifier.SegmentUserId,
    brazeExternalId: AppActorIntegrationIdentifier.BrazeExternalId,
    customerIoId: AppActorIntegrationIdentifier.CustomerIoId,
    cleverTapId: AppActorIntegrationIdentifier.CleverTapId,
    mParticleId: AppActorIntegrationIdentifier.MParticleId,
    iterableUserId: AppActorIntegrationIdentifier.IterableUserId,
    statsigUserId: AppActorIntegrationIdentifier.StatsigUserId,
    oneSignalExternalId: AppActorIntegrationIdentifier.OneSignalExternalId,
    intercomUserId: AppActorIntegrationIdentifier.IntercomUserId,
    airshipChannelId: AppActorIntegrationIdentifier.AirshipChannelId,
    airshipNamedUserId: AppActorIntegrationIdentifier.AirshipNamedUserId,
    singularId: AppActorIntegrationIdentifier.SingularId,
    tenjinId: AppActorIntegrationIdentifier.TenjinId,
    airbridgeDeviceId: AppActorIntegrationIdentifier.AirbridgeDeviceId,
    kochavaDeviceId: AppActorIntegrationIdentifier.KochavaDeviceId,
    fbp: AppActorIntegrationIdentifier.Fbp,
    fbc: AppActorIntegrationIdentifier.Fbc,
    fbLoginId: AppActorIntegrationIdentifier.FbLoginId,
    ttclid: AppActorIntegrationIdentifier.Ttclid,
    ttp: AppActorIntegrationIdentifier.Ttp,
    tikTokExternalId: AppActorIntegrationIdentifier.TikTokExternalId,
    gclid: AppActorIntegrationIdentifier.Gclid,
    gbraid: AppActorIntegrationIdentifier.Gbraid,
    wbraid: AppActorIntegrationIdentifier.Wbraid,
    scClickId: AppActorIntegrationIdentifier.ScClickId,
    scCookie1: AppActorIntegrationIdentifier.ScCookie1,
    gaClientId: AppActorIntegrationIdentifier.GaClientId,
    idfa: AppActorIntegrationIdentifier.Idfa,
    idfv: AppActorIntegrationIdentifier.Idfv,
    gpsAdid: AppActorIntegrationIdentifier.GpsAdid,
    appSetId: AppActorIntegrationIdentifier.AppSetId,
    appMetricaProfileId: AppActorIntegrationIdentifier.AppMetricaProfileId,
    appMetricaDeviceId: AppActorIntegrationIdentifier.AppMetricaDeviceId,
    cleverTapObjectId: AppActorIntegrationIdentifier.CleverTapObjectId,
    cleverTapIdentity: AppActorIntegrationIdentifier.CleverTapIdentity,
    mParticleMpid: AppActorIntegrationIdentifier.MParticleMpid,
    appsFlyerCustomerUserId: AppActorIntegrationIdentifier.AppsFlyerCustomerUserId,
    brazeId: AppActorIntegrationIdentifier.BrazeId,
    brazeAlias: AppActorIntegrationIdentifier.BrazeAlias,
    customerIoCioId: AppActorIntegrationIdentifier.CustomerIoCioId,
    fireAdid: AppActorIntegrationIdentifier.FireAdid,
    androidId: AppActorIntegrationIdentifier.AndroidId,
  });
}

export function appActorAttributionProviderWireValue(value: AppActorAttributionProvider): string {
  return value;
}

export function appActorAttributionProviderFromString(
  value: string | null | undefined,
): AppActorAttributionProvider | null {
  return fromEnumValue(Object.values(AppActorAttributionProvider), value, null, {
    appleSearchAds: AppActorAttributionProvider.AppleSearchAds,
    googleAds: AppActorAttributionProvider.GoogleAds,
    appsFlyer: AppActorAttributionProvider.AppsFlyer,
  });
}

export function appActorAttributionStatusWireValue(value: AppActorAttributionStatus): string {
  return value;
}

export function appActorAttributionStatusFromString(
  value: string | null | undefined,
): AppActorAttributionStatus | null {
  return fromEnumValue(Object.values(AppActorAttributionStatus), value, null, {
    nonOrganic: AppActorAttributionStatus.NonOrganic,
  });
}

export function appActorPurchaseStatusWireValue(value: AppActorPurchaseStatus): string {
  return value;
}

export function appActorPurchaseStatusFromString(value: string): AppActorPurchaseStatus {
  return parsePurchaseStatus(value);
}

export function appActorVerificationResultWireValue(value: AppActorVerificationResult): string {
  return value;
}

export function appActorVerificationResultIsVerified(value: AppActorVerificationResult): boolean {
  return value === AppActorVerificationResult.Verified || value === AppActorVerificationResult.VerifiedOnDevice;
}

export function appActorVerificationResultFromString(value: string): AppActorVerificationResult {
  return parseVerificationResult(value);
}

export function appActorSubscriptionPeriodUnitWireValue(value: AppActorSubscriptionPeriodUnit): string {
  return value;
}

export function appActorSubscriptionPeriodUnitFromString(value: string): AppActorSubscriptionPeriodUnit {
  return parseSubscriptionPeriodUnit(value);
}

export function appActorSubscriptionOfferTypeWireValue(value: AppActorSubscriptionOfferType): string {
  return value;
}

export function appActorSubscriptionOfferTypeFromString(value: string): AppActorSubscriptionOfferType {
  return parseSubscriptionOfferType(value);
}

export function appActorOfferPaymentModeWireValue(value: AppActorOfferPaymentMode): string {
  return value;
}

export function appActorOfferPaymentModeFromString(value: string): AppActorOfferPaymentMode {
  return parseOfferPaymentMode(value);
}

export function appActorRecurrenceModeWireValue(value: AppActorRecurrenceMode): string {
  return value;
}

export function appActorRecurrenceModeFromString(value: string): AppActorRecurrenceMode {
  return parseRecurrenceMode(value);
}
