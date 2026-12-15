import contract from '../../contract/bridge.json';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { NativeEvent, NativeListener, NativeRegistration } from './support';
import { emitNativeEvent as emitSharedNativeEvent, methodsCalled, success } from './support';

import {
  AppActor,
  appActorCapacitorVersion,
  AppActorAsaDiagnostics,
  AppActorAsaOptions,
  AppActorAttributeValue,
  AppActorAttribution,
  AppActorAttributionProvider,
  AppActorAttributionStatus,
  appActorAttributionProviderFromString,
  appActorAttributionProviderWireValue,
  appActorAttributionStatusFromString,
  AppActorCustomerInfo,
  AppActorDeferredPurchaseEvent,
  AppActorError,
  AppActorConfigValueType,
  AppActorEntitlementInfo,
  AppActorExperiment,
  AppActorExperimentAssignment,
  AppActorExperimentTarget,
  AppActorIntegrationIdentifier,
  appActorIntegrationIdentifierFromString,
  AppActorLogLevel,
  AppActorOfferPaymentMode,
  appActorOfferPaymentModeFromString,
  appActorOfferPaymentModeWireValue,
  AppActorOptions,
  AppActorOffering,
  AppActorOfferings,
  AppActorPackage,
  AppActorPackageType,
  appActorPackageTypeFromString,
  appActorPackageTypeWireValue,
  appActorModelEquals,
  AppActorPlatformKeys,
  AppActorPricingPhase,
  AppActorReceiptPipelineEvent,
  AppActorPurchaseInfo,
  AppActorPurchaseIntent,
  AppActorPurchaseResult,
  AppActorProductType,
  AppActorPurchaseStatus,
  appActorPurchaseStatusFromString,
  appActorPurchaseStatusWireValue,
  AppActorRecurrenceMode,
  appActorRecurrenceModeFromString,
  appActorRecurrenceModeWireValue,
  AppActorRemoteConfigItem,
  AppActorRemoteConfigs,
  AppActorStoreCapability,
  appActorStoreCapabilityFromString,
  appActorStoreCapabilityWireValue,
  AppActorStore,
  appActorStoreFromString,
  appActorStoreWireValue,
  AppActorStorefront,
  AppActorSubscriptionOffer,
  AppActorSubscriptionOfferType,
  appActorSubscriptionOfferTypeFromString,
  appActorSubscriptionOfferTypeWireValue,
  AppActorSubscriptionPeriod,
  AppActorSubscriptionPeriodUnit,
  appActorSubscriptionPeriodUnitFromString,
  appActorSubscriptionPeriodUnitWireValue,
  AppActorSubscriptionReplacementMode,
  appActorSubscriptionReplacementModeFromString,
  AppActorSubscriptionInfo,
  AppActorSubscriptionStatus,
  appActorSubscriptionStatusFromString,
  appActorSubscriptionStatusWireValue,
  AppActorTokenBalance,
  AppActorVerificationResult,
  appActorVerificationResultIsVerified,
  appActorVerificationResultWireValue,
  UnsupportedError,
} from '../index';

type ExecuteFn = (method: string, payload: string) => Promise<string | null>;

const mocks = vi.hoisted(() => ({
  platform: 'ios',
  debug: true,
  execute: vi.fn<ExecuteFn>(),
  nativeListeners: [] as NativeRegistration[],
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    getPlatform: () => mocks.platform,
    get DEBUG() {
      return mocks.debug;
    },
  },
  registerPlugin: () => ({
    execute: async ({ method, payload }: { method: string; payload: string }) => ({
      response: await mocks.execute(method, payload),
    }),
    addListener: async (eventName: string, listener: NativeListener) => {
      const registration: NativeRegistration = { eventName, listener };
      mocks.nativeListeners.push(registration);
      return {
        remove: async () => {
          registration.removed = true;
        },
      };
    },
  }),
  WebPlugin: class {},
}));

const mockExecute = mocks.execute;

function emitNativeEvent(event: NativeEvent): void {
  emitSharedNativeEvent(mocks.nativeListeners, event);
}

const subscriptions: Array<{ remove: () => void }> = [];

function track(subscription: { remove: () => void }): void {
  subscriptions.push(subscription);
}

function testPackage(json: Record<string, unknown> = {}): AppActorPackage {
  return AppActorPackage.fromJson({
    id: 'monthly',
    package_type: 'monthly',
    product_id: 'com.app.monthly',
    product_type: 'subscription',
    store: 'app_store',
    ...json,
  });
}

describe('AppActor Capacitor', () => {
  beforeEach(async () => {
    mockExecute.mockReset();
    mocks.platform = 'ios';
    mocks.debug = true;
    mockExecute.mockResolvedValue(success(null));
    await AppActor.instance.reset();
    mockExecute.mockClear();
  });

  afterEach(() => {
    subscriptions.splice(0).forEach((subscription) => subscription.remove());
  });

  it('configures with wrapper platform info and staged ASA on iOS', async () => {
    AppActor.instance.enableSearchAdsTracking();
    await AppActor.instance.configure('pk_test_123', {
      options: new AppActorOptions(AppActorLogLevel.Debug),
    });

    expect(mockExecute).toHaveBeenNthCalledWith(
      1,
      'configure',
      JSON.stringify({
        api_key: 'pk_test_123',
        options: {
          log_level: 'debug',
          platform_info: { flavor: 'capacitor', version: appActorCapacitorVersion },
        },
      }),
    );
    expect(mockExecute).toHaveBeenNthCalledWith(
      2,
      'enable_apple_search_ads_tracking',
      JSON.stringify({
        auto_track_purchases: true,
        track_in_sandbox: false,
        debug_mode: false,
      }),
    );
  });

  it('accepts direct ASA options before configure, like Flutter', async () => {
    AppActor.instance.enableSearchAdsTracking(new AppActorAsaOptions(false, true, true));
    await AppActor.instance.configure('pk_test_123');

    expect(mockExecute).toHaveBeenNthCalledWith(
      2,
      'enable_apple_search_ads_tracking',
      JSON.stringify({
        auto_track_purchases: false,
        track_in_sandbox: true,
        debug_mode: true,
      }),
    );
  });

  it('accepts plain platform keys and rejects a missing platform', async () => {
    mocks.platform = 'ios';
    await AppActor.instance.configure({ apple: 'pk_apple' });
    expect(mockExecute).toHaveBeenCalledWith('configure', expect.stringContaining('pk_apple'));
    mocks.platform = 'android';
    await AppActor.instance.configure({ google: 'pk_google' });
    expect(mockExecute).toHaveBeenCalledWith('configure', expect.stringContaining('pk_google'));
    await AppActor.instance.configure({ ios: 'ios_key', android: 'android_key' });
    expect(mockExecute).toHaveBeenCalledWith('configure', expect.stringContaining('android_key'));
    await expect(AppActor.instance.configure({ apple: 'apple' })).rejects.toThrow('Missing API key');
  });

  it('selects platform keys for Android and does not run ASA there', async () => {
    mocks.platform = 'android';
    AppActor.instance.enableSearchAdsTracking();
    await AppActor.instance.configure(new AppActorPlatformKeys('pk_ios', 'pk_android'));

    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute).toHaveBeenCalledWith(
      'configure',
      JSON.stringify({
        api_key: 'pk_android',
        options: {
          platform_info: { flavor: 'capacitor', version: appActorCapacitorVersion },
        },
      }),
    );
  });

  it('rejects platform keys on unsupported platforms with UnsupportedError', async () => {
    mocks.platform = 'web';

    await expect(AppActor.instance.configure(new AppActorPlatformKeys('pk_ios', 'pk_android'))).rejects.toBeInstanceOf(
      UnsupportedError,
    );
  });

  it('forwards empty-string appUserId like Flutter', async () => {
    await AppActor.instance.configure('pk_test_123', {
      appUserId: '',
    });

    expect(mockExecute).toHaveBeenCalledWith(
      'configure',
      JSON.stringify({
        api_key: 'pk_test_123',
        app_user_id: '',
        options: {
          platform_info: { flavor: 'capacitor', version: appActorCapacitorVersion },
        },
      }),
    );
  });

  it('keeps customer info events flowing after reset and reconfigure', async () => {
    const listener = vi.fn();
    track(AppActor.instance.onCustomerInfoUpdated.listen(listener));

    await AppActor.instance.configure('pk_test_123');
    await AppActor.instance.reset();
    await AppActor.instance.configure('pk_test_123');

    emitNativeEvent({
      name: 'customer_info_updated',
      json: JSON.stringify({
        app_user_id: 'user_reset_123',
      }),
    });

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        appUserId: 'user_reset_123',
      }),
    );
  });

  it('serializes purchasePackage with quantity and trimmed placement', async () => {
    mockExecute.mockResolvedValue(success({ status: 'success' }));

    const pkg = testPackage();

    const result = await AppActor.instance.purchasePackage(pkg, {
      quantity: 3,
      placement: '  onboarding_paywall  ',
    });

    expect(result.status).toBe(AppActorPurchaseStatus.Purchased);
    expect(mockExecute).toHaveBeenCalledWith(
      'purchase_package',
      JSON.stringify({
        package_id: 'monthly',
        quantity: 3,
        placement: 'onboarding_paywall',
      }),
    );
  });

  it('purchasePackage omits null placement from the native payload', async () => {
    mockExecute.mockResolvedValue(success({ status: 'success' }));

    await AppActor.instance.purchasePackage(testPackage(), {
      placement: null,
    });

    expect(mockExecute).toHaveBeenCalledWith(
      'purchase_package',
      JSON.stringify({
        package_id: 'monthly',
      }),
    );
  });

  it('purchasePackage omits blank placement from the native payload', async () => {
    mockExecute.mockResolvedValue(success({ status: 'success' }));

    await AppActor.instance.purchasePackage(testPackage(), {
      placement: '   ',
    });

    expect(mockExecute).toHaveBeenCalledWith(
      'purchase_package',
      JSON.stringify({
        package_id: 'monthly',
      }),
    );
  });

  it('purchasePackage serializes max length placement', async () => {
    mockExecute.mockResolvedValue(success({ status: 'success' }));

    const placement = 'x'.repeat(255);
    await AppActor.instance.purchasePackage(testPackage(), {
      placement,
    });

    expect(mockExecute).toHaveBeenCalledWith(
      'purchase_package',
      JSON.stringify({
        package_id: 'monthly',
        placement,
      }),
    );
  });

  it('purchasePackage omits overlong placement from the native payload', async () => {
    mockExecute.mockResolvedValue(success({ status: 'success' }));

    await AppActor.instance.purchasePackage(testPackage(), {
      placement: 'x'.repeat(256),
    });

    expect(mockExecute).toHaveBeenCalledWith(
      'purchase_package',
      JSON.stringify({
        package_id: 'monthly',
      }),
    );
  });

  it('purchasePackage rejects invalid quantity before native dispatch', async () => {
    await expect(AppActor.instance.purchasePackage(testPackage(), { quantity: 0 })).rejects.toThrow(
      'Purchase quantity must be at least 1.',
    );

    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('purchasePackage rejects non-integer quantity before native dispatch', async () => {
    for (const q of [1.5, NaN, Infinity]) {
      await expect(AppActor.instance.purchasePackage(testPackage(), { quantity: q })).rejects.toThrow(
        'Purchase quantity must be an integer.',
      );
    }

    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('serializes empty-string optional package identifiers when non-null', () => {
    const pkg = testPackage({
      store_product_id: '',
      base_plan_id: '',
      offer_id: '',
      offering_id: '',
    });

    expect(pkg.toPurchaseParams()).toEqual({
      package_id: 'monthly',
      store_product_id: '',
      product_id: 'com.app.monthly',
      product_type: 'subscription',
      store: 'app_store',
      base_plan_id: '',
      offer_id: '',
      offering_id: '',
    });
  });

  it('purchasePackage forwards empty-string offering id when non-null', async () => {
    mockExecute.mockResolvedValue(success({ status: 'success' }));

    await AppActor.instance.purchasePackage(testPackage({ offering_id: '' }));

    expect(mockExecute).toHaveBeenCalledWith(
      'purchase_package',
      JSON.stringify({
        package_id: 'monthly',
        offering_id: '',
      }),
    );
  });

  it('serializes restorePurchases with syncWithAppStore when provided', async () => {
    mockExecute.mockResolvedValue(success({ app_user_id: 'user_restore_123' }));

    const result = await AppActor.instance.restorePurchases({
      syncWithAppStore: true,
    });

    expect(result.appUserId).toBe('user_restore_123');
    expect(mockExecute).toHaveBeenCalledWith(
      'restore_purchases',
      JSON.stringify({
        sync_with_app_store: true,
      }),
    );
  });

  it('rejects invalid attribute dates before native dispatch', async () => {
    const invalid = new Date(NaN);
    expect(() => AppActorAttributeValue.dateTime(invalid)).toThrow('Invalid Date.');
    await expect(AppActor.instance.setAttributes({ last_seen: invalid })).rejects.toThrow('Invalid Date.');
    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('validates nested dates during model comparison', () => {
    expect(() => appActorModelEquals({ dates: [new Date(NaN)] }, {})).toThrow('Invalid Date.');
    expect(appActorModelEquals(new Date(0), new Date(0))).toBe(true);
  });

  it('continues to omit an invalid optional attribution timestamp', () => {
    const attribution = new AppActorAttribution({
      provider: AppActorAttributionProvider.Adjust,
      attributedAt: new Date(NaN),
    });
    expect(attribution.toJson()).toEqual({ provider: 'adjust' });
  });

  it('normalizes custom attributes before native dispatch', async () => {
    await AppActor.instance.setAttributes({
      plan: AppActorAttributeValue.string('pro'),
      flags: AppActorAttributeValue.boolList([true, false]),
      last_seen: new Date('2026-05-16T12:00:00.000Z'),
    });

    expect(mockExecute).toHaveBeenCalledWith(
      'set_attributes',
      JSON.stringify({
        attributes: {
          plan: 'pro',
          flags: [true, false],
          last_seen: {
            value: '2026-05-16T12:00:00.000Z',
            valueType: 'date',
          },
        },
      }),
    );
  });

  it('accepts iterable attribute entries like Map', async () => {
    await AppActor.instance.setAttributes(
      new Map<string, unknown>([
        ['plan', 'pro'],
        ['trial', true],
        ['last_seen', new Date('2026-05-16T12:00:00.000Z')],
      ]),
    );

    expect(mockExecute).toHaveBeenCalledWith(
      'set_attributes',
      JSON.stringify({
        attributes: {
          plan: 'pro',
          trial: true,
          last_seen: {
            value: '2026-05-16T12:00:00.000Z',
            valueType: 'date',
          },
        },
      }),
    );
  });

  it('accepts primitive iterable attribute values like Set', async () => {
    await AppActor.instance.setAttributes({
      eligible_products: new Set(['monthly', 'annual']),
    });

    expect(mockExecute).toHaveBeenCalledWith(
      'set_attributes',
      JSON.stringify({
        attributes: {
          eligible_products: ['monthly', 'annual'],
        },
      }),
    );
  });

  it('accepts iterable attribution metadata entries like Map', () => {
    const attribution = new AppActorAttribution({
      provider: AppActorAttributionProvider.Adjust,
      metadata: new Map<string, unknown>([
        ['campaign_weight', 1.5],
        ['captured_at', new Date('2026-05-16T12:00:00.000Z')],
      ]),
    });

    expect(attribution.toJson()).toEqual({
      provider: 'adjust',
      metadata: {
        campaign_weight: 1.5,
        captured_at: {
          value: '2026-05-16T12:00:00.000Z',
          valueType: 'date',
        },
      },
    });
  });

  it('accepts primitive iterable attribution metadata values like Set', () => {
    const attribution = new AppActorAttribution({
      provider: AppActorAttributionProvider.Adjust,
      metadata: {
        platforms: new Set(['ios', 'android']),
      },
    });

    expect(attribution.toJson()).toEqual({
      provider: 'adjust',
      metadata: {
        platforms: ['ios', 'android'],
      },
    });
  });

  it('accepts Flutter-style attribution init objects', () => {
    const attribution = new AppActorAttribution({
      provider: AppActorAttributionProvider.AppleSearchAds,
      campaignName: 'spring_sale',
      adGroup: 'brand_search',
      attributedAt: new Date('2026-05-16T12:00:00.000Z'),
      metadata: {
        source: 'capacitor',
      },
    });

    expect(attribution.toJson()).toEqual({
      provider: 'apple_search_ads',
      campaign_name: 'spring_sale',
      ad_group: 'brand_search',
      attributed_at: '2026-05-16T12:00:00.000Z',
      metadata: {
        source: 'capacitor',
      },
    });
  });

  it('routes attribution bridge calls with direct payloads', async () => {
    await AppActor.instance.updateAttribution(
      new AppActorAttribution({
        provider: AppActorAttributionProvider.Meta,
        source: 'facebook',
        campaign: 'spring_sale',
        metadata: {
          rank: 2,
        },
      }),
    );

    expect(mockExecute).toHaveBeenCalledTimes(1);
    expect(mockExecute).toHaveBeenCalledWith(
      'update_attribution',
      JSON.stringify({
        provider: 'meta',
        source: 'facebook',
        campaign: 'spring_sale',
        metadata: {
          rank: 2,
        },
      }),
    );
  });

  it('custom attribute keys reject reserved prefixes before native dispatch', async () => {
    const cases: Array<() => Promise<void>> = [
      () => AppActor.instance.setAttribute('', 'x'),
      () => AppActor.instance.setAttribute('$email', 'x'),
      () => AppActor.instance.setAttribute('appactor.source', 'x'),
      () => AppActor.instance.setAttribute('integration.adjust_id', 'x'),
      () => AppActor.instance.setAttribute('appVersion', 'x'),
      () => AppActor.instance.setAttribute('platform', 'x'),
      () => AppActor.instance.setAttribute('userCountry', 'x'),
      () => AppActor.instance.setAttributes({ 'AppActor.source': 'x' }),
      () => AppActor.instance.setAttribute('x'.repeat(65), 'x'),
      () => AppActor.instance.setAttribute('bad key', 'x'),
    ];

    for (const run of cases) {
      await expect(run()).rejects.toThrow();
    }
    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('attribute values reject backend-incompatible shapes before native dispatch', async () => {
    const cases: Array<() => Promise<void>> = [
      () => AppActor.instance.setAttribute('score', Number.NaN),
      () => AppActor.instance.setAttributes({ nested: { value: true } }),
      () => AppActor.instance.setAttribute('mixed_array', ['a', 1]),
      () =>
        AppActor.instance.setAttribute(
          'too_many',
          Array.from({ length: 21 }, (_, index) => `item_${index}`),
        ),
    ];

    for (const run of cases) {
      await expect(run()).rejects.toThrow();
    }
    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('attribution canonical fields and metadata keys validate before native dispatch', async () => {
    const cases: Array<() => Promise<void>> = [
      () =>
        AppActor.instance.updateAttribution(
          new AppActorAttribution({
            provider: AppActorAttributionProvider.Custom,
            providerName: ' facebook',
          }),
        ),
      () =>
        AppActor.instance.updateAttribution(
          new AppActorAttribution({
            provider: AppActorAttributionProvider.Custom,
            campaignName: 'x'.repeat(1025),
          }),
        ),
      () =>
        AppActor.instance.updateAttribution(
          new AppActorAttribution({
            provider: AppActorAttributionProvider.Custom,
            metadata: { 'appactor.private': 'x' },
          }),
        ),
      () =>
        AppActor.instance.updateAttribution(
          new AppActorAttribution({
            provider: AppActorAttributionProvider.Custom,
            metadata: { 'integration.adjust_id': 'x' },
          }),
        ),
    ];

    for (const run of cases) {
      await expect(run()).rejects.toThrow();
    }
    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('routes profile helpers through the native bridge', async () => {
    await AppActor.instance.setEmail('user@example.com');
    await AppActor.instance.setDisplayName('Ada Lovelace');
    await AppActor.instance.setPhoneNumber('+15551234567');
    await AppActor.instance.setPushToken('push-token-123');
    await AppActor.instance.collectDeviceIdentifiers();

    expect(methodsCalled(mockExecute)).toEqual([
      'set_email',
      'set_display_name',
      'set_phone_number',
      'set_push_token',
      'collect_device_identifiers',
    ]);
    expect(mockExecute).toHaveBeenNthCalledWith(1, 'set_email', JSON.stringify({ email: 'user@example.com' }));
    expect(mockExecute).toHaveBeenNthCalledWith(
      2,
      'set_display_name',
      JSON.stringify({ display_name: 'Ada Lovelace' }),
    );
    expect(mockExecute).toHaveBeenNthCalledWith(
      3,
      'set_phone_number',
      JSON.stringify({ phone_number: '+15551234567' }),
    );
    expect(mockExecute).toHaveBeenNthCalledWith(4, 'set_push_token', JSON.stringify({ push_token: 'push-token-123' }));
    expect(mockExecute).toHaveBeenNthCalledWith(5, 'collect_device_identifiers', JSON.stringify({}));
  });

  it('rejects invalid profile helper values before native dispatch', async () => {
    await expect(AppActor.instance.setEmail('bad-email')).rejects.toThrow('Email must be valid.');
    await expect(AppActor.instance.setPhoneNumber('abc')).rejects.toThrow('Phone number must be valid.');
    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('rejects non-string integration inputs before calling native', async () => {
    const sdk = AppActor.instance;
    for (const input of [123, true, ['custom_id'], null, undefined]) {
      const invalid = input as unknown as string;
      const typeError = {
        name: 'AppActorError',
        code: AppActorError.codeValidation,
        message: 'Integration identifier type must be a string.',
      };
      await expect(sdk.setCustomIntegrationIdentifier(invalid, 'abc')).rejects.toMatchObject(typeError);
      await expect(sdk.unsetCustomIntegrationIdentifier(invalid)).rejects.toMatchObject(typeError);
      await expect(sdk.setCustomIntegrationIdentifier('custom_id', invalid)).rejects.toMatchObject({
        name: 'AppActorError',
        code: AppActorError.codeValidation,
        message: 'Integration identifier value must be a string.',
      });
    }
    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('sends only supplied consent signals and collects TCF on iOS and Android', async () => {
    mockExecute.mockResolvedValue(success(null));
    const sdk = AppActor.instance;
    await sdk.setAdConsent();
    await sdk.setAdConsent(null);
    await sdk.setAdConsent({});
    await sdk.setAdConsent({ adUserData: null, adPersonalization: undefined, tcString: null });
    await sdk.setAdConsent({ adUserData: undefined, adPersonalization: null, tcString: undefined });
    expect(mockExecute).not.toHaveBeenCalled();
    await sdk.collectIabTcfConsent();
    await sdk.setAdConsent({ adUserData: false, adPersonalization: true, tcString: 'abc.DEF-1' });
    mocks.platform = 'android';
    await sdk.setAdConsent({ adPersonalization: false, adUserData: null });
    await sdk.collectIabTcfConsent();
    expect(mockExecute.mock.calls.map(([method, json]) => [method, JSON.parse(json)])).toEqual([
      ['collect_iab_tcf_consent', {}],
      ['set_ad_consent', { ad_user_data: false, ad_personalization: true, tc_string: 'abc.DEF-1' }],
      ['set_ad_consent', { ad_personalization: false }],
      ['collect_iab_tcf_consent', {}],
    ]);
  });

  it('validates the entire consent update before sending it', async () => {
    for (const invalid of ['true', [], { adUserData: 0 }, { adPersonalization: 'false' }, { tcString: 1 }]) {
      await expect(AppActor.instance.setAdConsent(invalid as never)).rejects.toThrow(TypeError);
    }
    for (const tcString of [
      '',
      ' ',
      ' a',
      'a ',
      'a b',
      'a\nb',
      'a\u00a0b',
      'a\u0085b',
      'a\u200bb',
      'a\u001cb',
      'a\u001db',
      'a\u001eb',
      'a\u001fb',
      'é'.repeat(513),
    ]) {
      await expect(AppActor.instance.setAdConsent({ adUserData: true, tcString })).rejects.toThrow('tcString');
    }
    expect(mockExecute).not.toHaveBeenCalled();
    mockExecute.mockResolvedValue(success(null));
    await AppActor.instance.setAdConsent({ tcString: 'é'.repeat(512) });
    expect(mockExecute).toHaveBeenCalledWith('set_ad_consent', JSON.stringify({ tc_string: 'é'.repeat(512) }));
  });

  it('validates consent on web without dispatching or storing it', async () => {
    mocks.platform = 'web';
    await AppActor.instance.setAdConsent({ adUserData: false, tcString: 'abc' });
    await AppActor.instance.collectIabTcfConsent();
    await expect(AppActor.instance.setAdConsent({ tcString: ' ' })).rejects.toThrow('tcString');
    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('keeps system keys reserved and allows their unprefixed custom names', async () => {
    const attributes: Record<string, string> = {};
    for (const key of [
      'manufacturer',
      'osBuild',
      'osApiLevel',
      'limitAdTracking',
      'tcString',
      'adUserData',
      'adPersonalization',
    ]) {
      await expect(AppActor.instance.setAttribute('$' + key, 'custom')).rejects.toThrow();
      attributes[key] = 'custom';
    }
    expect(mockExecute).not.toHaveBeenCalled();
    mockExecute.mockResolvedValue(success(null));
    await AppActor.instance.setAttributes(attributes);
    expect(mockExecute).toHaveBeenCalledWith('set_attributes', JSON.stringify({ attributes }));
  });

  it.each(['reset', 'logIn', 'logOut', 'configure'] as const)(
    'drops consent waiting behind a reset when overtaken by %s',
    async (action) => {
      mocks.platform = 'android';
      const sdk = AppActor.instance;
      const resetting = sdk.reset();
      const write = sdk.setAdConsent({ adUserData: true });
      const collect = sdk.collectIabTcfConsent();
      mockExecute.mockResolvedValue(success({ app_user_id: 'new_user' }));
      const change =
        action === 'logIn' ? sdk.logIn('new_user') : action === 'configure' ? sdk.configure('pk_test') : sdk[action]();
      expect(methodsCalled(mockExecute)).toEqual(['reset']);
      await Promise.all([resetting, write, collect, change]);
      const expected = { reset: 'reset', logIn: 'log_in', logOut: 'log_out', configure: 'configure' };
      expect(methodsCalled(mockExecute)).toEqual(['reset', expected[action]]);
    },
  );

  it('sends consent after a pending reset if the identity stays current', async () => {
    mocks.platform = 'android';
    const sdk = AppActor.instance;
    const resetting = sdk.reset();
    const write = sdk.setAdConsent({ adUserData: false });
    const collect = sdk.collectIabTcfConsent();
    expect(methodsCalled(mockExecute)).toEqual(['reset']);
    await Promise.all([resetting, write, collect]);
    expect(methodsCalled(mockExecute)).toEqual(['reset', 'set_ad_consent', 'collect_iab_tcf_consent']);
  });

  it('round trips every wire key and sends it unchanged', async () => {
    const expected = contract.identifiers;
    expect(expected).toHaveLength(53);
    expect(Object.values(AppActorIntegrationIdentifier)).toEqual(expected);
    for (const [name, wire] of Object.entries(AppActorIntegrationIdentifier)) {
      expect(appActorIntegrationIdentifierFromString(wire)).toBe(wire);
      expect(appActorIntegrationIdentifierFromString(name[0]!.toLowerCase() + name.slice(1))).toBe(wire);
      await AppActor.instance.setIntegrationIdentifier(wire, 'id');
      expect(mockExecute).toHaveBeenLastCalledWith(
        contract.identifierMethod,
        JSON.stringify({ type: wire, value: 'id' }),
      );
    }
  });

  it('matches the native router contract for null clears, TCF, URLs and plugin errors', async () => {
    mockExecute.mockResolvedValue(success(null));
    const sdk = AppActor.instance;
    await sdk.setEmail(null);
    await sdk.setDisplayName(null);
    await sdk.setPhoneNumber(null);
    await sdk.setPushToken(null);
    await sdk.collectIabTcfConsent();
    await sdk.collectAttributionFromUrl(contract.calls[5]!.payload.url!);
    expect(mockExecute.mock.calls.map(([method, json]) => ({ method, payload: JSON.parse(json) }))).toEqual(
      contract.calls,
    );
    for (const { code } of contract.errors) {
      mockExecute.mockResolvedValueOnce(JSON.stringify({ error: { code, message: 'Plugin error' } }));
      await expect(sdk.setEmail(null)).rejects.toMatchObject({ code });
    }
  });

  it('matches native URL parsing when only the legacy bridge is available', async () => {
    useLegacyPlugin();
    for (const entry of contract.urls) {
      mockExecute.mockClear();
      await AppActor.instance.collectAttributionFromUrl(entry.url + 'x'.repeat(entry.pad));
      const writes = legacyCalls().filter(([method]) => method === 'update_attribution');
      expect(writes).toHaveLength(entry.accepted ? 1 : 0);
      if (!entry.accepted) {
        expect(legacyCalls()).toEqual([]);
        continue;
      }
      const payload = JSON.parse(writes[0]![1]);
      expect(payload.click_id ?? null).toEqual(entry.clickId);
      expect(payload.campaign ?? null).toEqual(entry.campaign);
    }
  });

  const unknownMethod = JSON.stringify({ error: { code: 1003, message: 'Unknown method' } });
  function useLegacyPlugin() {
    mockExecute.mockImplementation(async (method) =>
      method === 'collect_attribution_from_url' ? unknownMethod : success({ app_user_id: 'new_user' }),
    );
  }
  function legacyCalls() {
    return mockExecute.mock.calls.filter(([method]) => method !== 'collect_attribution_from_url');
  }

  it('sends the URL once and never replays an invalid request', async () => {
    const url = 'app://open?ttclid=t&gclid=g&utm_campaign=yaz🔥';
    mockExecute.mockResolvedValueOnce(success(null));
    await AppActor.instance.collectAttributionFromUrl(url);
    expect(mockExecute.mock.calls).toEqual([['collect_attribution_from_url', JSON.stringify({ url })]]);
    mockExecute.mockResolvedValueOnce(JSON.stringify({ error: { code: 1002, message: 'Invalid' } }));
    await expect(AppActor.instance.collectAttributionFromUrl(url)).rejects.toMatchObject({ code: 1002 });
    expect(mockExecute).toHaveBeenCalledTimes(2);
  });

  it('dispatches only valid click IDs and campaign fields from a link', async () => {
    useLegacyPlugin();
    await AppActor.instance.collectAttributionFromUrl(
      'app://open?ttclid=&gclid=%0A&fbclid=%ZZ&gbraid=' + 'x'.repeat(256) + '#?gclid=x',
    );
    expect(legacyCalls()).toEqual([]);
    const clock = vi.spyOn(Date, 'now').mockReturnValue(1789123456789);
    await AppActor.instance.collectAttributionFromUrl(
      'app://open?ttclid=t&gclid=g&gclid=later&gbraid=b&wbraid=w&fbclid=f&fbclid=later&fbc=ignored' +
        '&utm_source=shop&utm_medium=cpc&utm_campaign=Big+Sale&utm_term=caf%C3%A9&utm_content=ad&utm_id=42&ip=ignored',
    );
    clock.mockRestore();
    expect(legacyCalls().map(([method, json]) => [method, JSON.parse(json!)])).toEqual([
      ['set_integration_identifier', { type: 'ttclid', value: 't' }],
      ['set_integration_identifier', { type: 'gclid', value: 'g' }],
      ['set_integration_identifier', { type: 'gbraid', value: 'b' }],
      ['set_integration_identifier', { type: 'wbraid', value: 'w' }],
      ['set_integration_identifier', { type: 'fbc', value: 'fb.1.1789123456789.f' }],
      [
        'update_attribution',
        {
          provider: 'deep_link',
          network: 'shop',
          provider_name: 'shop',
          source: 'shop',
          medium: 'cpc',
          campaign: 'Big Sale',
          keyword: 'café',
          creative: 'ad',
          campaign_id: '42',
          click_id: 't',
          metadata: { fbclid: 'f' },
        },
      ],
    ]);
  });

  it('ignores malformed links and preserves raw Unicode and click priority', async () => {
    useLegacyPlugin();
    for (const url of [null, undefined, 'app://x#́?gclid=x', 'app://x?utm_source=%E2%80%8B&utm_medium=%EF%BB%BF']) {
      await AppActor.instance.collectAttributionFromUrl(url as string);
    }
    expect(legacyCalls()).toEqual([]);
    await AppActor.instance.collectAttributionFromUrl('app://x?fbclid=f&utm_campaign=yaz_kampanyası🔥');
    expect(JSON.parse(legacyCalls()[1]![1]!)).toEqual({
      provider: 'deep_link',
      network: 'deep_link',
      provider_name: 'deep_link',
      source: 'deep_link',
      campaign: 'yaz_kampanyası🔥',
      click_id: 'f',
      metadata: { fbclid: 'f' },
    });
    await AppActor.instance.collectAttributionFromUrl('app://x?wbraid=w&gbraid=b&gclid=g&utm_source=google');
    expect(JSON.parse(legacyCalls()[5]![1]!)).toMatchObject({
      provider: 'deep_link',
      network: 'google',
      provider_name: 'google',
      source: 'google',
      click_id: 'g',
    });
  });

  it('accepts exact field and link limits and skips oversized values', async () => {
    useLegacyPlugin();
    for (const [key, limit] of Object.entries({ utm_source: 64, utm_id: 120, fbclid: 255 })) {
      const url = 'app://o?' + key + '=' + 'x'.repeat(limit);
      await AppActor.instance.collectAttributionFromUrl(url);
      await AppActor.instance.collectAttributionFromUrl(url + 'x');
    }
    const url = 'app://o?fbclid=f#'.padEnd(8192, 'x');
    await AppActor.instance.collectAttributionFromUrl(url);
    await AppActor.instance.collectAttributionFromUrl(url + 'x');
    expect(legacyCalls().map(([method]) => method)).toEqual([
      'update_attribution',
      'update_attribution',
      'set_integration_identifier',
      'update_attribution',
      'set_integration_identifier',
      'update_attribution',
    ]);
  });

  it.each(['reset', 'logIn', 'logOut', 'configure'] as const)(
    'stops fbc and attribution when %s overtakes the native URL request',
    async (action) => {
      useLegacyPlugin();
      const sdk = AppActor.instance;
      const collecting = sdk.collectAttributionFromUrl('app://o?gclid=g&fbclid=f');
      if (action === 'logIn') await sdk.logIn('new_user');
      else if (action === 'configure') await sdk.configure('pk_test');
      else await sdk[action]();
      await collecting;
      const expected = { reset: 'reset', logIn: 'log_in', logOut: 'log_out', configure: 'configure' };
      expect(legacyCalls().map(([method]) => method)).toEqual([expected[action]]);
      expect(mockExecute.mock.calls[0]![0]).toBe('collect_attribution_from_url');
    },
  );

  it('still sends other identifiers and the campaign after a failed ID and reports the error', async () => {
    useLegacyPlugin();
    mockExecute.mockResolvedValueOnce(unknownMethod);
    mockExecute.mockRejectedValueOnce(new Error('bridge failure'));
    await expect(AppActor.instance.collectAttributionFromUrl('app://o?gclid=g&gbraid=b')).rejects.toThrow();
    expect(legacyCalls().map(([method]) => method)).toEqual([
      'set_integration_identifier',
      'set_integration_identifier',
      'update_attribution',
    ]);
  });

  it('can set and clear integration identifiers through the native bridge', async () => {
    await AppActor.instance.setIntegrationIdentifier(AppActorIntegrationIdentifier.AppsFlyerId, 'af-user-123');
    await AppActor.instance.setCustomIntegrationIdentifier('kochava_device_id', 'kd-123');
    await AppActor.instance.unsetIntegrationIdentifier(AppActorIntegrationIdentifier.AdjustId);
    await AppActor.instance.unsetCustomIntegrationIdentifier('kochava_device_id');

    expect(mockExecute).toHaveBeenNthCalledWith(
      1,
      'set_integration_identifier',
      JSON.stringify({
        type: 'appsflyer_id',
        value: 'af-user-123',
      }),
    );
    expect(mockExecute).toHaveBeenNthCalledWith(
      2,
      'set_integration_identifier',
      JSON.stringify({
        type: 'kochava_device_id',
        value: 'kd-123',
      }),
    );
    expect(mockExecute).toHaveBeenNthCalledWith(
      3,
      'set_integration_identifier',
      JSON.stringify({
        type: 'adjust_adid',
        value: null,
      }),
    );
    expect(mockExecute).toHaveBeenNthCalledWith(
      4,
      'set_integration_identifier',
      JSON.stringify({
        type: 'kochava_device_id',
        value: null,
      }),
    );
  });

  it('maps transport failures into AppActorError', async () => {
    mockExecute.mockRejectedValue(new Error('bridge exploded'));

    await expect(AppActor.instance.getCustomerInfo()).rejects.toMatchObject({
      code: 1099,
      message: 'bridge exploded',
    });
  });

  it('answers the Android-only storefront helper with null on iOS, like Flutter', async () => {
    const result = await AppActor.instance.getStorefront();
    expect(result).toBeNull();
    expect(mockExecute).not.toHaveBeenCalled();
  });

  it('dispatches receipt events from the native emitter', async () => {
    const listener = vi.fn();
    track(AppActor.instance.onReceiptPipelineEvent.listen(listener));

    emitNativeEvent({
      name: 'receipt_pipeline_event',
      json: JSON.stringify({
        type: 'posted_ok',
        product_id: 'com.app.monthly',
        app_user_id: 'user_123',
      }),
    });

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'posted_ok',
        productId: 'com.app.monthly',
        appUserId: 'user_123',
      }),
    );
  });

  it('dispatches deferred purchase events from the native emitter', async () => {
    const listener = vi.fn();
    track(AppActor.instance.onDeferredPurchaseResolved.listen(listener));

    emitNativeEvent({
      name: 'deferred_purchase_resolved',
      json: JSON.stringify({
        product_id: 'com.app.monthly',
        customer_info: {
          app_user_id: 'user_123',
        },
      }),
    });

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        productId: 'com.app.monthly',
        customerInfo: expect.objectContaining({
          appUserId: 'user_123',
        }),
      }),
    );
  });

  it('drops malformed native events like Flutter', async () => {
    const receiptListener = vi.fn();
    const logSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});
    const invalidPayloads = ['{', '[]', 'null', '"oops"'];

    track(AppActor.instance.onReceiptPipelineEvent.listen(receiptListener));
    await AppActor.instance.configure('pk_test_123');

    for (const invalidPayload of invalidPayloads) {
      emitNativeEvent({
        name: 'receipt_pipeline_event',
        json: invalidPayload,
      });
      emitNativeEvent({
        name: 'sdk_log',
        json: invalidPayload,
      });
    }

    expect(receiptListener).not.toHaveBeenCalled();
    expect(logSpy).not.toHaveBeenCalled();
    logSpy.mockRestore();
  });

  it('surfaces sdk_log events for diagnostics listeners', async () => {
    const listener = vi.fn();
    track(AppActor.instance.onSdkLog.listen(listener));

    emitNativeEvent({
      name: 'sdk_log',
      json: JSON.stringify({
        level: 'debug',
        message: 'purchase sync finished',
        category: 'pipeline',
        timestamp: '2026-05-16T12:00:00.000Z',
      }),
    });

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        level: 'debug',
        message: 'purchase sync finished',
        category: 'pipeline',
        timestamp: new Date('2026-05-16T12:00:00.000Z'),
      }),
    );
  });

  it('prints sdk_log events in debug mode even without a listener', async () => {
    const debugSpy = vi.spyOn(console, 'debug').mockImplementation(() => {});

    await AppActor.instance.configure('pk_test_123');

    emitNativeEvent({
      name: 'sdk_log',
      json: JSON.stringify({
        level: 'debug',
        message: 'purchase sync finished',
        category: 'pipeline',
      }),
    });

    expect(debugSpy).toHaveBeenCalledWith('[AppActor/DEBUG] pipeline: purchase sync finished');
    debugSpy.mockRestore();
  });

  it('reads iOS ASA helper values through the native bridge', async () => {
    mockExecute
      .mockResolvedValueOnce(success(3.9))
      .mockResolvedValueOnce(success(true))
      .mockResolvedValueOnce(success(false));

    await expect(AppActor.instance.getPendingAsaPurchaseEventCount()).resolves.toBe(3);
    await expect(AppActor.instance.getAsaFirstInstallOnDevice()).resolves.toBe(true);
    await expect(AppActor.instance.getAsaFirstInstallOnAccount()).resolves.toBe(false);

    expect(methodsCalled(mockExecute)).toEqual([
      'get_pending_asa_purchase_event_count',
      'get_asa_first_install_on_device',
      'get_asa_first_install_on_account',
    ]);
  });

  it('surfaces purchase-intent events and purchases them on iOS', async () => {
    mockExecute.mockResolvedValue(
      success({
        status: 'success',
        customer_info: {
          app_user_id: 'user_123',
        },
      }),
    );

    const listener = vi.fn();
    track(AppActor.instance.onPurchaseIntent.listen(listener));

    emitNativeEvent({
      name: 'purchase_intent_received',
      json: JSON.stringify({
        intent_id: 'intent_123',
        product_id: 'com.app.monthly',
        offer_id: 'offer_123',
        offer_type: 'intro7d',
      }),
    });

    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({
        intentId: 'intent_123',
        productId: 'com.app.monthly',
        offerId: 'offer_123',
        offerType: 'intro7d',
      }),
    );

    const result = await AppActor.instance.purchaseFromIntent(
      new AppActorPurchaseIntent('intent_123', 'com.app.monthly', 'offer_123', 'intro7d'),
    );

    expect(result.status).toBe(AppActorPurchaseStatus.Purchased);
    expect(result.customerInfo?.appUserId).toBe('user_123');
    expect(mockExecute).toHaveBeenCalledWith(
      'purchase_from_intent',
      JSON.stringify({
        intent_id: 'intent_123',
      }),
    );
  });

  it('throws UnsupportedError for iOS-only helpers on Android', async () => {
    mocks.platform = 'android';

    await expect(AppActor.instance.presentOfferCodeRedeemSheet()).rejects.toBeInstanceOf(UnsupportedError);
    await expect(
      AppActor.instance.purchaseFromIntent(new AppActorPurchaseIntent('intent_123', 'product_123')),
    ).rejects.toBeInstanceOf(UnsupportedError);
  });

  it('exposes getRemoteConfigInt only for integral numbers', async () => {
    mockExecute
      .mockResolvedValueOnce(success({ key: 'whole', value: 5, value_type: 'number' }))
      .mockResolvedValueOnce(success({ key: 'fraction', value: 5.25, value_type: 'number' }));

    await expect(AppActor.instance.getRemoteConfigInt('whole')).resolves.toBe(5);
    await expect(AppActor.instance.getRemoteConfigInt('fraction')).resolves.toBeNull();
  });

  it('keeps empty-string experiment assignments instead of treating them as null', async () => {
    mockExecute.mockResolvedValue(
      success({
        experiment_id: 'exp_empty',
        experiment_key: '',
        variant_id: 'variant_empty',
        variant_key: 'control',
        payload: 'fallback',
        value_type: 'string',
        assigned_at: '2026-05-16T12:00:00.000Z',
      }),
    );

    const assignment = await AppActor.instance.getExperimentAssignment('');

    expect(assignment).toEqual(
      expect.objectContaining({
        experimentId: 'exp_empty',
        experimentKey: '',
        variantKey: 'control',
      }),
    );
  });

  it('treats sync, quiet sync, and drain queue as distinct wire methods', async () => {
    mockExecute.mockResolvedValue(success({ app_user_id: 'user_123', active_entitlement_keys: ['premium'] }));

    await AppActor.instance.syncPurchases();
    await AppActor.instance.quietSyncPurchases();
    await AppActor.instance.drainReceiptQueueAndRefreshCustomer();

    expect(methodsCalled(mockExecute)).toEqual([
      'sync_purchases',
      'quiet_sync_purchases',
      'drain_receipt_queue_and_refresh_customer',
    ]);
  });

  it('parses structured native error envelopes into AppActorError', async () => {
    mockExecute.mockResolvedValue(
      JSON.stringify({
        error: {
          code: 2005,
          message: 'Network error',
          detail: 'transient=true',
        },
      }),
    );

    await expect(AppActor.instance.getCustomerInfo()).rejects.toEqual(
      expect.objectContaining({
        code: 2005,
        message: 'Network error',
        isTransient: true,
      }),
    );
  });

  it('parses enriched error fields', () => {
    const error = AppActorError.fromJson({
      code: 2007,
      message: 'Rate limited',
      detail: 'httpStatus=429, transient=true',
      request_id: 'req_abc123',
      scope: 'ip',
      retry_after_seconds: 30,
    });

    expect(error.requestId).toBe('req_abc123');
    expect(error.scope).toBe('ip');
    expect(error.retryAfterSeconds).toBe(30);
    expect(error.isTransient).toBe(true);
    expect(error.isServer).toBe(true);
    expect(error.isNetwork).toBe(false);
    expect(
      AppActorError.fromJson({
        code: AppActorError.codeNotConfigured,
        message: 'Not configured',
      }).isNotConfigured,
    ).toBe(true);
    expect(
      AppActorError.fromJson({
        code: AppActorError.codeNetwork,
        message: 'Network',
      }).isNetwork,
    ).toBe(true);
    expect(
      AppActorError.fromJson({
        code: AppActorError.codeInvalidOffer,
        message: 'Invalid offer',
      }).isInvalidOffer,
    ).toBe(true);
    expect(
      AppActorError.fromJson({
        code: AppActorError.codePurchaseIneligible,
        message: 'Ineligible',
      }).isPurchaseIneligible,
    ).toBe(true);
    expect(
      AppActorError.fromJson({
        code: AppActorError.codePurchaseFailed,
        message: 'Purchase failed',
      }).isPurchaseFailed,
    ).toBe(true);
    expect(
      AppActorError.fromJson({
        code: AppActorError.codeSignatureVerification,
        message: 'Signature failed',
      }).isSignatureVerification,
    ).toBe(true);
    expect(() =>
      AppActorError.fromJson({
        message: 'Rate limited',
        retry_after_seconds: 'not_a_number',
      }),
    ).toThrow('retry_after_seconds must be a number.');
  });

  it('parses ASA diagnostics, storefront, remote configs, and deferred purchase models', () => {
    const diagnostics = AppActorAsaDiagnostics.fromJson({
      attribution_completed: true,
      pending_purchase_event_count: 2,
      debug_mode: true,
      auto_track_purchases: false,
      track_in_sandbox: true,
    });
    const storefront = AppActorStorefront.fromJson({
      store: 'playStore',
      country_code: 'TR',
    });
    const remoteConfigs = AppActorRemoteConfigs.fromJson({
      items: [
        {
          key: 'headline',
          value: 'hello',
          value_type: 'string',
        },
      ],
    });
    const deferred = AppActorDeferredPurchaseEvent.fromJson({
      product_id: 'com.app.monthly',
      customer_info: {
        app_user_id: 'user_123',
      },
    });

    expect(diagnostics).toEqual(
      expect.objectContaining({
        attributionCompleted: true,
        pendingPurchaseEventCount: 2,
        debugMode: true,
        autoTrackPurchases: false,
        trackInSandbox: true,
      }),
    );
    expect(storefront).toEqual(
      expect.objectContaining({
        store: AppActorStore.PlayStore,
        countryCode: 'TR',
      }),
    );
    expect(remoteConfigs.get('headline')?.stringValue).toBe('hello');
    expect(deferred).toEqual(
      expect.objectContaining({
        productId: 'com.app.monthly',
        customerInfo: expect.objectContaining({
          appUserId: 'user_123',
        }),
      }),
    );
  });

  it('truncates integer-semantic model fields like Flutter toInt()', () => {
    const error = AppActorError.fromJson({
      code: 2001.9,
      message: 'Not configured',
      retry_after_seconds: 3.75,
    });
    const diagnostics = AppActorAsaDiagnostics.fromJson({
      pending_purchase_event_count: 2.9,
    });
    const event = AppActorReceiptPipelineEvent.fromJson({
      retry_count: 4.8,
    });
    const balance = AppActorTokenBalance.fromJson({
      renewable: 10.9,
      non_renewable: -2.9,
      total: 8.4,
    });
    const customerInfo = AppActorCustomerInfo.fromJson({
      consumable_balances: {
        coins: 12.75,
      },
      token_balance: {
        renewable: 1.9,
        non_renewable: 2.9,
        total: 4.8,
      },
    });
    const pkg = AppActorPackage.fromJson({
      id: 'coins_100',
      package_type: 'consumable',
      product_id: 'com.app.coins100',
      price_amount_micros: 1990000.99,
      price: 1.99,
      token_amount: 100.75,
      position: 3.4,
    });

    expect(error.code).toBe(2001);
    expect(error.retryAfterSeconds).toBe(3.75);
    expect(diagnostics.pendingPurchaseEventCount).toBe(2);
    expect(event.retryCount).toBe(4);
    expect(balance).toEqual(
      expect.objectContaining({
        renewable: 10,
        nonRenewable: -2,
        total: 8,
      }),
    );
    expect(customerInfo.consumableBalances?.coins).toBe(12);
    expect(customerInfo.tokenBalance).toEqual(
      expect.objectContaining({
        renewable: 1,
        nonRenewable: 2,
        total: 4,
      }),
    );
    expect(pkg.priceAmountMicros).toBe(1990000);
    expect(pkg.price).toBe(1.99);
    expect(pkg.tokenAmount).toBe(100);
    expect(pkg.position).toBe(3);
  });

  it('throws for malformed scalar native payload fields like Flutter casts', async () => {
    expect(() =>
      AppActorError.fromJson({
        code: 2005,
        message: 42,
      }),
    ).toThrow('message must be a string.');
    expect(() =>
      AppActorAsaDiagnostics.fromJson({
        attribution_completed: 'true',
      }),
    ).toThrow('attribution_completed must be a boolean.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        app_user_id: 42,
      }),
    ).toThrow('app_user_id must be a string.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        is_computed_offline: 'false',
      }),
    ).toThrow('is_computed_offline must be a boolean.');
    expect(() =>
      testPackage({
        localized_price_string: 99,
      }),
    ).toThrow('localized_price_string must be a string.');
    expect(() =>
      testPackage({
        store: 1,
      }),
    ).toThrow('store must be a string.');
    expect(() =>
      AppActorPurchaseResult.fromJson({
        status: 1,
      }),
    ).toThrow('status must be a string.');
    expect(() =>
      AppActorRemoteConfigItem.fromJson({
        key: 42,
      }),
    ).toThrow('key must be a string.');
    expect(() =>
      AppActorRemoteConfigItem.fromJson({
        key: 'headline',
        value_type: 42,
      }),
    ).toThrow('value_type must be a string.');
    expect(() =>
      AppActorStorefront.fromJson({
        country_code: 90,
      }),
    ).toThrow('country_code must be a string.');

    mockExecute.mockResolvedValue(success(42));
    await expect(AppActor.instance.sdkVersion()).rejects.toThrow('value must be a string.');

    mocks.platform = 'android';
    mockExecute.mockResolvedValue(success({ value: ['in_app_products', 42] }));
    await expect(AppActor.instance.getStoreCapabilities()).rejects.toThrow('value[1] must be a string.');
  });

  it('throws for malformed nested model payloads like Flutter casts', () => {
    expect(() =>
      AppActorRemoteConfigs.fromJson({
        items: ['not_an_object'],
      }),
    ).toThrow('items[] must be an object.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        entitlements: {
          premium: 'not_an_object',
        },
      }),
    ).toThrow('premium must be an object.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        non_subscriptions: {
          coins: ['not_an_object'],
        },
      }),
    ).toThrow('coins[0] must be an object.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        product_entitlements: {
          premium: 'not_a_list',
        },
      }),
    ).toThrow('premium must be an array.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        consumable_balances: {
          coins: 'not_a_number',
        },
      }),
    ).toThrow('consumable_balances.coins must be a number.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        consumable_balances: 'not_a_map',
      }),
    ).toThrow('consumable_balances must be an object.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        product_entitlements: 'not_a_map',
      }),
    ).toThrow('value must be an object.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        product_entitlements: {
          premium: ['com.app.monthly', 42],
        },
      }),
    ).toThrow('premium[1] must be a string.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        active_entitlement_keys: 'premium',
      }),
    ).toThrow('active_entitlement_keys must be an array.');
    expect(() =>
      AppActorCustomerInfo.fromJson({
        active_entitlement_keys: ['premium', 42],
      }),
    ).toThrow('active_entitlement_keys[1] must be a string.');
    expect(() =>
      AppActorTokenBalance.fromJson({
        renewable: 'not_a_number',
      }),
    ).toThrow('renewable must be a number.');
    expect(() =>
      AppActorOfferings.fromJson({
        current: 'not_an_object',
      }),
    ).toThrow('current must be an object.');
    expect(() =>
      AppActorOfferings.fromJson({
        all: {
          main: {
            id: 'main',
            packages: ['not_an_object'],
          },
        },
      }),
    ).toThrow('packages[] must be an object.');
    expect(() =>
      AppActorOfferings.fromJson({
        all: {
          main: {
            id: 'main',
            metadata: {
              rank: 1,
            },
          },
        },
      }),
    ).toThrow('metadata.rank must be a string.');
    expect(() =>
      testPackage({
        metadata: {
          rank: 1,
        },
      }),
    ).toThrow('metadata.rank must be a string.');
    expect(() =>
      testPackage({
        price_amount_micros: 'not_a_number',
      }),
    ).toThrow('price_amount_micros must be a number.');
    expect(() =>
      testPackage({
        price: 'not_a_number',
      }),
    ).toThrow('price must be a number.');
    expect(() =>
      testPackage({
        token_amount: 'not_a_number',
      }),
    ).toThrow('token_amount must be a number.');
    expect(() =>
      testPackage({
        position: 'not_a_number',
      }),
    ).toThrow('position must be a number.');
  });

  it('defaults missing deferred purchase customer info like Flutter', () => {
    const event = AppActorDeferredPurchaseEvent.fromJson({
      product_id: 'com.app.monthly',
    });

    expect(event.productId).toBe('com.app.monthly');
    expect(event.customerInfo).toEqual(expect.any(AppActorCustomerInfo));
    expect(() =>
      AppActorDeferredPurchaseEvent.fromJson({
        product_id: 'com.app.monthly',
        customer_info: 'not_an_object',
      }),
    ).toThrow('customer_info must be an object.');
  });

  it('parses purchase result helper flags directly', () => {
    const purchaseResult = AppActorPurchaseResult.fromJson({
      status: 'restored',
      customer_info: {
        app_user_id: 'user_123',
      },
      purchase_info: {
        store: 'appStore',
        product_id: 'com.app.monthly',
        transaction_id: 'txn_123',
        original_transaction_id: 'orig_123',
        purchase_date: '2026-05-16T12:00:00.000Z',
        is_sandbox: true,
      },
    });

    expect(purchaseResult.status).toBe(AppActorPurchaseStatus.Restored);
    expect(purchaseResult.isRestored).toBe(true);
    expect(purchaseResult.isPurchased).toBe(false);
    expect(purchaseResult.customerInfo?.appUserId).toBe('user_123');
    expect(purchaseResult.purchaseInfo).toEqual(
      expect.objectContaining({
        store: AppActorStore.AppStore,
        productId: 'com.app.monthly',
        transactionId: 'txn_123',
        originalTransactionId: 'orig_123',
        purchaseDate: '2026-05-16T12:00:00.000Z',
        isSandbox: true,
      }),
    );
  });

  it('parses richer experiment assignment payloads directly', () => {
    const experiment = AppActorExperimentAssignment.fromJson({
      experiment_id: 'exp_123',
      experiment_key: 'pricing_test',
      variant_id: 'var_b',
      variant_key: 'B',
      payload: {
        paywall: 'annual_first',
        price_anchor: 59.99,
      },
      value_type: 'json',
      assigned_at: '2026-05-16T12:00:00.000Z',
    });

    expect(experiment).toEqual(
      expect.objectContaining({
        experimentId: 'exp_123',
        experimentKey: 'pricing_test',
        variantId: 'var_b',
        variantKey: 'B',
        payload: {
          paywall: 'annual_first',
          price_anchor: 59.99,
        },
        valueType: AppActorConfigValueType.Json,
        assignedAt: '2026-05-16T12:00:00.000Z',
      }),
    );
  });

  it('supports direct equality checks for purchase result and experiment assignment models', () => {
    const purchaseResultA = AppActorPurchaseResult.fromJson({
      status: 'success',
      customer_info: {
        app_user_id: 'user_123',
      },
      purchase_info: {
        store: 'appStore',
        product_id: 'com.app.monthly',
        transaction_id: 'txn_123',
      },
    });
    const purchaseResultB = AppActorPurchaseResult.fromJson({
      status: 'success',
      customer_info: {
        app_user_id: 'user_123',
      },
      purchase_info: {
        store: 'appStore',
        product_id: 'com.app.monthly',
        transaction_id: 'txn_123',
      },
    });
    const experimentA = AppActorExperimentAssignment.fromJson({
      experiment_id: 'exp_123',
      experiment_key: 'pricing_test',
      variant_id: 'var_b',
      variant_key: 'B',
      payload: {
        paywall: 'annual_first',
      },
      value_type: 'json',
      assigned_at: '2026-05-16T12:00:00.000Z',
    });
    const experimentB = AppActorExperimentAssignment.fromJson({
      experiment_id: 'exp_123',
      experiment_key: 'pricing_test',
      variant_id: 'var_b',
      variant_key: 'B',
      payload: {
        paywall: 'annual_first',
      },
      value_type: 'json',
      assigned_at: '2026-05-16T12:00:00.000Z',
    });

    expect(purchaseResultA).toEqual(purchaseResultB);
    expect(experimentA).toEqual(experimentB);
  });

  it('parses verification fields on customer info and offerings', () => {
    const customerInfo = AppActorCustomerInfo.fromJson({
      app_user_id: 'user_1',
      verification: 'verified',
    });
    const entitlement = AppActorEntitlementInfo.fromJson({
      identifier: 'premium',
      is_active: true,
      active_promotional_offer_type: 'intro7d',
      active_promotional_offer_id: 'offer_123',
    });
    const offerings = AppActorOfferings.fromJson({
      all: {},
      verification: 'verifiedOnDevice',
    });

    expect(customerInfo.verification).toBe(AppActorVerificationResult.Verified);
    expect(entitlement.activePromotionalOfferType).toBe('intro7d');
    expect(entitlement.activePromotionalOfferId).toBe('offer_123');
    expect(offerings.verification).toBe(AppActorVerificationResult.VerifiedOnDevice);
  });

  it('parses promotional offer fields on subscription info', () => {
    const info = AppActorSubscriptionInfo.fromJson({
      subscription_key: 'sub_1',
      product_identifier: 'com.app.monthly',
      is_active: true,
      active_promotional_offer_type: 'winBack',
      active_promotional_offer_id: 'offer_456',
    });

    expect(info.activePromotionalOfferType).toBe('winBack');
    expect(info.activePromotionalOfferId).toBe('offer_456');
  });

  it('accepts Flutter enum-name aliases in decoded payloads', async () => {
    const pkg = testPackage({ package_type: 'twoMonth', product_type: 'nonConsumable', store: 'playStore' });
    const entitlement = AppActorEntitlementInfo.fromJson({
      identifier: 'premium',
      is_active: true,
      ownership_type: 'familyShared',
      period_type: 'twoMonth',
      subscription_status: 'gracePeriod',
      store: 'playStore',
      cancellation_reason: 'customerCancelled',
    });
    const subscription = AppActorSubscriptionInfo.fromJson({
      subscription_key: 'premium_monthly',
      product_identifier: 'com.app.monthly',
      store: 'playStore',
      period_type: 'sixMonth',
      cancellation_reason: 'developerCancelled',
    });

    mocks.platform = 'android';
    mockExecute.mockResolvedValue(success({ value: ['inAppProducts', 'purchaseHistory'] }));
    const capabilities = await AppActor.instance.getStoreCapabilities();

    expect(pkg.packageType).toBe(AppActorPackageType.TwoMonth);
    expect(pkg.productType).toBe(AppActorProductType.NonConsumable);
    expect(pkg.store).toBe(AppActorStore.PlayStore);
    expect(entitlement.ownershipType).toBe('family_shared');
    expect(entitlement.periodType).toBe('two_month');
    expect(entitlement.subscriptionStatus).toBe('grace_period');
    expect(entitlement.store).toBe(AppActorStore.PlayStore);
    expect(entitlement.cancellationReason).toBe('customer_cancelled');
    expect(subscription.store).toBe(AppActorStore.PlayStore);
    expect(subscription.periodType).toBe('six_month');
    expect(subscription.cancellationReason).toBe('developer_cancelled');
    expect(capabilities).toEqual(
      new Set([AppActorStoreCapability.InAppProducts, AppActorStoreCapability.PurchaseHistory]),
    );
  });

  it('exports public wireValue/fromString-style enum helpers', () => {
    expect(appActorStoreWireValue(AppActorStore.PlayStore)).toBe('play_store');
    expect(appActorStoreFromString('playStore')).toBe(AppActorStore.PlayStore);
    expect(appActorPackageTypeWireValue(AppActorPackageType.TwoMonth)).toBe('two_month');
    expect(appActorPackageTypeFromString('twoMonth')).toBe(AppActorPackageType.TwoMonth);
    expect(appActorStoreCapabilityWireValue(AppActorStoreCapability.Storefront)).toBe('storefront');
    expect(appActorStoreCapabilityFromString('purchaseHistory')).toBe(AppActorStoreCapability.PurchaseHistory);
    expect(appActorStoreCapabilityFromString(null)).toBeNull();
    expect(appActorSubscriptionReplacementModeFromString('chargeFullPrice')).toBe(
      AppActorSubscriptionReplacementMode.ChargeFullPrice,
    );
    expect(appActorSubscriptionReplacementModeFromString(null)).toBeNull();
    expect(appActorIntegrationIdentifierFromString('appsFlyerId')).toBe(AppActorIntegrationIdentifier.AppsFlyerId);
    expect(appActorIntegrationIdentifierFromString(null)).toBeNull();
    expect(appActorAttributionProviderWireValue(AppActorAttributionProvider.GoogleAds)).toBe('google_ads');
    expect(appActorAttributionProviderFromString('appleSearchAds')).toBe(AppActorAttributionProvider.AppleSearchAds);
    expect(appActorAttributionProviderFromString(null)).toBeNull();
    expect(appActorAttributionStatusFromString('nonOrganic')).toBe(AppActorAttributionStatus.NonOrganic);
    expect(appActorAttributionStatusFromString('unexpected')).toBeNull();
    expect(appActorAttributionStatusFromString(null)).toBeNull();
    expect(appActorPurchaseStatusFromString('success')).toBe(AppActorPurchaseStatus.Purchased);
    expect(appActorVerificationResultWireValue(AppActorVerificationResult.VerifiedOnDevice)).toBe('verifiedOnDevice');
    expect(appActorVerificationResultIsVerified(AppActorVerificationResult.Verified)).toBe(true);
    expect(appActorVerificationResultIsVerified(AppActorVerificationResult.VerifiedOnDevice)).toBe(true);
    expect(appActorVerificationResultIsVerified(AppActorVerificationResult.Failed)).toBe(false);
    expect(appActorVerificationResultIsVerified(AppActorVerificationResult.NotRequested)).toBe(false);
  });

  it('defaults missing value_type fields to string like Flutter', () => {
    const experiment = AppActorExperimentAssignment.fromJson({
      experiment_id: 'exp_123',
      experiment_key: 'pricing_test',
      variant_id: 'var_b',
      variant_key: 'B',
      payload: 'hero_copy',
    });
    const remoteConfig = AppActorRemoteConfigItem.fromJson({
      key: 'headline',
      value: 'hello',
    });

    expect(experiment.valueType).toBe(AppActorConfigValueType.String);
    expect(remoteConfig.valueType).toBe(AppActorConfigValueType.String);
  });

  it('offers value-style equality helpers for public models', () => {
    const firstCustomer = AppActorCustomerInfo.fromJson({
      app_user_id: 'user_123',
      active_entitlement_keys: ['premium', 'plus'],
      token_balance: {
        renewable: 5,
        non_renewable: 2,
        total: 7,
      },
    });
    const sameCustomer = AppActorCustomerInfo.fromJson({
      app_user_id: 'user_123',
      active_entitlement_keys: ['plus', 'premium'],
      token_balance: {
        renewable: 5,
        non_renewable: 2,
        total: 7,
      },
    });
    const differentCustomer = AppActorCustomerInfo.fromJson({
      app_user_id: 'user_123',
      active_entitlement_keys: ['basic'],
      token_balance: {
        renewable: 5,
        non_renewable: 2,
        total: 7,
      },
    });

    expect(firstCustomer.equals(sameCustomer)).toBe(true);
    expect(appActorModelEquals(firstCustomer, sameCustomer)).toBe(true);
    expect(firstCustomer.equals(differentCustomer)).toBe(false);
    expect(
      new AppActorExperimentAssignment(
        'exp',
        'pricing',
        'variant',
        'A',
        { headline: 'A' },
        AppActorConfigValueType.Json,
        '2026-05-16T12:00:00.000Z',
      ).equals(
        new AppActorExperimentAssignment(
          'exp',
          'pricing',
          'variant',
          'A',
          { headline: 'A' },
          AppActorConfigValueType.Json,
          '2026-05-16T12:00:00.000Z',
        ),
      ),
    ).toBe(true);
    expect(testPackage({ offering_id: 'default' }).equals(testPackage({ offering_id: 'default' }))).toBe(true);
  });

  it('matches Flutter validation for custom integration identifier types', async () => {
    await expect(AppActor.instance.setCustomIntegrationIdentifier('appactor.foo', 'abc')).rejects.toThrow(
      'Integration identifier type cannot start with "appactor.".',
    );

    await expect(AppActor.instance.setCustomIntegrationIdentifier('x'.repeat(65), 'abc')).rejects.toThrow(
      'Integration identifier type can contain at most 64 characters.',
    );
  });

  it('blocks direct AppActor instantiation outside the singleton', () => {
    const AppActorConstructor = AppActor as unknown as new (...args: unknown[]) => AppActor;

    expect(() => new AppActorConstructor()).toThrow('AppActor cannot be instantiated directly. Use AppActor.instance.');
  });

  it('parses and normalizes package lookup_key without fallback', () => {
    const keyed = testPackage({
      store_product_id: 'store_monthly',
      server_id: 'srv_monthly',
      offering_id: 'off_main',
      lookup_key: 'pro_monthly',
    });
    const padded = testPackage({ lookup_key: '  pro_annual \n\t ' });
    const nullKey = testPackage({ lookup_key: null });
    const omittedKey = testPackage({
      store_product_id: 'store_monthly',
      server_id: 'srv_monthly',
      offering_id: 'off_main',
    });
    const emptyKey = testPackage({ lookup_key: '' });
    const blankKey = testPackage({ lookup_key: '   \t\n ' });

    expect(keyed.lookupKey).toBe('pro_monthly');
    expect(padded.lookupKey).toBe('pro_annual');
    expect(nullKey.lookupKey).toBeUndefined();
    expect(omittedKey.lookupKey).toBeUndefined();
    expect(emptyKey.lookupKey).toBeUndefined();
    expect(blankKey.lookupKey).toBeUndefined();
    expect(keyed.toPurchaseParams()).toEqual({
      package_id: 'monthly',
      store_product_id: 'store_monthly',
      product_id: 'com.app.monthly',
      product_type: 'subscription',
      store: 'app_store',
      offering_id: 'off_main',
    });
    expect(keyed.toJson()).toEqual(keyed.toPurchaseParams());
    expect(() => testPackage({ lookup_key: 42 })).toThrow('lookup_key must be a string.');
  });

  it('keeps positional AppActorPackage constructor backward compatible and normalizes lookupKey', () => {
    const minimal = new AppActorPackage('monthly', AppActorPackageType.Monthly, 'com.app.monthly');
    const legacy20 = new AppActorPackage(
      'monthly',
      AppActorPackageType.Monthly,
      'com.app.monthly',
      'store_monthly',
      AppActorProductType.Subscription,
      AppActorStore.AppStore,
      'base_plan',
      'offer_1',
      '$9.99',
      9_990_000,
      9.99,
      'USD',
      'Monthly',
      'Pro Monthly',
      'Monthly access',
      { tier: 'pro' },
      100,
      1,
      'srv_1',
      'off_1',
    );
    const withPaddedKey = new AppActorPackage(
      'monthly',
      AppActorPackageType.Monthly,
      'com.app.monthly',
      undefined,
      AppActorProductType.Subscription,
      AppActorStore.AppStore,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      'off_1',
      '  pro_monthly  ',
    );
    const withBlankKey = new AppActorPackage(
      'monthly',
      AppActorPackageType.Monthly,
      'com.app.monthly',
      undefined,
      AppActorProductType.Subscription,
      AppActorStore.AppStore,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      'off_1',
      '   ',
    );

    expect(minimal.lookupKey).toBeUndefined();
    expect(legacy20.offeringId).toBe('off_1');
    expect(legacy20.lookupKey).toBeUndefined();
    expect(withPaddedKey.lookupKey).toBe('pro_monthly');
    expect(withBlankKey.lookupKey).toBeUndefined();

    expect(testPackage({ lookup_key: 'pro_monthly' }).equals(testPackage({ lookup_key: '  pro_monthly  ' }))).toBe(
      true,
    );
    expect(testPackage({ lookup_key: 'pro_monthly' }).equals(testPackage({ lookup_key: 'pro_annual' }))).toBe(false);
    expect(testPackage({ lookup_key: 'pro_monthly' }).equals(testPackage())).toBe(false);
    expect(testPackage().equals(testPackage({ lookup_key: null }))).toBe(true);
    expect(testPackage().equals(testPackage({ lookup_key: '   ' }))).toBe(true);
  });

  it('packageForLookupKey performs strict case-sensitive exact match without fallback', () => {
    const monthly = testPackage({
      id: 'monthly',
      package_type: 'monthly',
      product_id: 'com.app.monthly',
      store_product_id: 'store_monthly',
      server_id: 'srv_monthly',
      offering_id: 'off_main',
      lookup_key: 'pro_monthly',
    });
    const annual = testPackage({
      id: 'annual',
      package_type: 'annual',
      product_id: 'com.app.annual',
      lookup_key: 'pro_annual',
    });
    const keyless = testPackage({
      id: 'weekly',
      package_type: 'weekly',
      product_id: 'com.app.weekly',
      store_product_id: 'store_weekly',
      server_id: 'srv_weekly',
      lookup_key: null,
    });
    const offering = new AppActorOffering('off_main', 'Main', true, 'main', undefined, [keyless, monthly, annual]);

    expect(offering.packageForLookupKey('pro_monthly')).toBe(monthly);
    expect(offering.packageForLookupKey('pro_annual')).toBe(annual);

    // Case mismatch, empty, blank, whitespace-padded, unmatched, and non-string keys all reject strictly.
    expect(offering.packageForLookupKey('PRO_MONTHLY')).toBeUndefined();
    expect(offering.packageForLookupKey('Pro_Monthly')).toBeUndefined();
    expect(offering.packageForLookupKey('')).toBeUndefined();
    expect(offering.packageForLookupKey('   ')).toBeUndefined();
    expect(offering.packageForLookupKey('\t\n')).toBeUndefined();
    expect(offering.packageForLookupKey(' pro_monthly')).toBeUndefined();
    expect(offering.packageForLookupKey('pro_monthly ')).toBeUndefined();
    expect(offering.packageForLookupKey(' pro_monthly ')).toBeUndefined();
    expect(offering.packageForLookupKey('\npro_monthly\t')).toBeUndefined();
    expect(offering.packageForLookupKey('missing_key')).toBeUndefined();
    expect(offering.packageForLookupKey(null as unknown as string)).toBeUndefined();
    expect(offering.packageForLookupKey(undefined as unknown as string)).toBeUndefined();

    // Never falls back to id, packageType, productId, storeProductId, serverId, offeringId, or first package.
    expect(offering.packageForLookupKey('monthly')).toBeUndefined();
    expect(offering.packageForLookupKey('annual')).toBeUndefined();
    expect(offering.packageForLookupKey('weekly')).toBeUndefined();
    expect(offering.packageForLookupKey('com.app.monthly')).toBeUndefined();
    expect(offering.packageForLookupKey('com.app.weekly')).toBeUndefined();
    expect(offering.packageForLookupKey('store_monthly')).toBeUndefined();
    expect(offering.packageForLookupKey('store_weekly')).toBeUndefined();
    expect(offering.packageForLookupKey('srv_monthly')).toBeUndefined();
    expect(offering.packageForLookupKey('srv_weekly')).toBeUndefined();
    expect(offering.packageForLookupKey('off_main')).toBeUndefined();

    // Legacy keyless payload never resolves by any field or falls back to the first package.
    const legacyOffering = AppActorOffering.fromJson({
      id: 'legacy',
      display_name: 'Legacy',
      is_current: true,
      packages: [
        {
          id: 'monthly',
          package_type: 'monthly',
          product_id: 'com.app.monthly',
          product_type: 'subscription',
          store: 'app_store',
        },
        {
          id: 'annual',
          package_type: 'annual',
          product_id: 'com.app.annual',
          product_type: 'subscription',
          store: 'play_store',
          lookup_key: null,
        },
      ],
    });

    expect(legacyOffering.packages[0].lookupKey).toBeUndefined();
    expect(legacyOffering.packages[1].lookupKey).toBeUndefined();
    expect(legacyOffering.packageForLookupKey('monthly')).toBeUndefined();
    expect(legacyOffering.packageForLookupKey('annual')).toBeUndefined();
    expect(legacyOffering.packageForLookupKey('com.app.monthly')).toBeUndefined();
    expect(legacyOffering.packageForLookupKey('pro_monthly')).toBeUndefined();
    expect(legacyOffering.packageForLookupKey('')).toBeUndefined();
  });

  it('carries package lookup_key through getOfferings and getCachedOfferings', async () => {
    const wireOfferings = {
      current: {
        id: 'off_main',
        display_name: 'Main',
        is_current: true,
        lookup_key: 'main',
        packages: [
          {
            id: 'starter',
            package_type: 'monthly',
            product_id: 'com.app.starter',
            product_type: 'subscription',
            store: 'app_store',
            lookup_key: '  starter_monthly  ',
          },
          {
            id: 'annual',
            package_type: 'annual',
            product_id: 'com.app.annual',
            product_type: 'subscription',
            store: 'play_store',
            lookup_key: 'pro_annual',
          },
          {
            id: 'ios_keyless',
            package_type: 'weekly',
            product_id: 'com.app.weekly',
            product_type: 'subscription',
            store: 'app_store',
          },
          {
            id: 'android_keyless',
            package_type: 'lifetime',
            product_id: 'com.app.lifetime',
            product_type: 'non_consumable',
            store: 'play_store',
            lookup_key: null,
          },
        ],
      },
      all: {
        off_main: {
          id: 'off_main',
          display_name: 'Main',
          is_current: true,
          lookup_key: 'main',
          packages: [
            {
              id: 'starter',
              package_type: 'monthly',
              product_id: 'com.app.starter',
              product_type: 'subscription',
              store: 'app_store',
              lookup_key: '  starter_monthly  ',
            },
            {
              id: 'annual',
              package_type: 'annual',
              product_id: 'com.app.annual',
              product_type: 'subscription',
              store: 'play_store',
              lookup_key: 'pro_annual',
            },
          ],
        },
      },
      product_entitlements: {},
      verification: 'verified',
    };

    mockExecute.mockResolvedValueOnce(success(wireOfferings)).mockResolvedValueOnce(success(wireOfferings));

    const offerings = await AppActor.instance.getOfferings();
    expect(offerings.current?.packageForLookupKey('starter_monthly')?.id).toBe('starter');
    expect(offerings.current?.packageForLookupKey('pro_annual')?.id).toBe('annual');
    expect(offerings.current?.packageForLookupKey('  starter_monthly  ')).toBeUndefined();
    expect(offerings.current?.package('ios_keyless')?.lookupKey).toBeUndefined();
    expect(offerings.current?.package('android_keyless')?.lookupKey).toBeUndefined();
    expect(offerings.current?.packageForLookupKey('ios_keyless')).toBeUndefined();
    expect(offerings.current?.packageForLookupKey('android_keyless')).toBeUndefined();

    const cached = await AppActor.instance.getCachedOfferings();
    expect(cached?.current?.packageForLookupKey('starter_monthly')?.lookupKey).toBe('starter_monthly');
    expect(cached?.current?.packageForLookupKey('pro_annual')?.id).toBe('annual');
    expect(cached?.current?.packageForLookupKey('starter')).toBeUndefined();
  });

  it('parses queued purchase results and purchaseInfo quantity', async () => {
    mockExecute.mockResolvedValueOnce(
      success({
        status: 'queued',
        customer_info: {
          app_user_id: 'user_offline',
          is_computed_offline: true,
          active_entitlement_keys: ['pro'],
        },
        purchase_info: {
          store: 'app_store',
          product_id: 'com.app.coins_pack',
          transaction_id: 'txn_queued_1',
          original_transaction_id: 'orig_queued_1',
          purchase_date: '2026-12-08T12:00:00.000Z',
          is_sandbox: true,
          quantity: 3,
        },
      }),
    );

    const result = await AppActor.instance.purchasePackage(testPackage(), { quantity: 3 });

    expect(result.status).toBe(AppActorPurchaseStatus.Queued);
    expect(result.isQueued).toBe(true);
    expect(result.isPurchased).toBe(false);
    expect(result.isPending).toBe(false);
    expect(result.isCancelled).toBe(false);
    expect(result.isRestored).toBe(false);
    expect(result.customerInfo?.isComputedOffline).toBe(true);
    expect(result.customerInfo?.hasActiveEntitlement('pro')).toBe(true);
    expect(result.purchaseInfo).toEqual(
      expect.objectContaining({
        store: AppActorStore.AppStore,
        productId: 'com.app.coins_pack',
        transactionId: 'txn_queued_1',
        quantity: 3,
      }),
    );

    const bareQueued = AppActorPurchaseResult.fromJson({ status: 'queued' });
    expect(bareQueued.isQueued).toBe(true);
    expect(bareQueued.customerInfo).toBeUndefined();
    expect(bareQueued.purchaseInfo).toBeUndefined();

    const defaultQty = AppActorPurchaseInfo.fromJson({ store: 'play_store', product_id: 'com.app.monthly' });
    expect(defaultQty.quantity).toBe(1);
    expect(AppActorPurchaseInfo.fromJson({ store: 'app_store', quantity: 2.9 }).quantity).toBe(2);
    expect(() => AppActorPurchaseInfo.fromJson({ store: 'app_store', quantity: 'two' })).toThrow(
      'quantity must be a number.',
    );

    expect(appActorPurchaseStatusWireValue(AppActorPurchaseStatus.Queued)).toBe('queued');
    expect(appActorPurchaseStatusFromString('queued')).toBe(AppActorPurchaseStatus.Queued);
  });

  it('parses paused and on_hold subscription statuses and wire aliases', () => {
    const paused = AppActorEntitlementInfo.fromJson({
      identifier: 'pro',
      is_active: false,
      subscription_status: 'paused',
    });
    const onHold = AppActorEntitlementInfo.fromJson({
      identifier: 'pro',
      is_active: false,
      subscription_status: 'on_hold',
    });
    const onHoldCamel = AppActorEntitlementInfo.fromJson({
      identifier: 'pro',
      is_active: false,
      subscription_status: 'onHold',
    });
    const onHoldHyphen = AppActorEntitlementInfo.fromJson({
      identifier: 'pro',
      is_active: false,
      subscription_status: 'on-hold',
    });
    const graceShort = AppActorEntitlementInfo.fromJson({
      identifier: 'pro',
      is_active: true,
      subscription_status: 'grace',
    });

    expect(paused.subscriptionStatus).toBe(AppActorSubscriptionStatus.Paused);
    expect(onHold.subscriptionStatus).toBe(AppActorSubscriptionStatus.OnHold);
    expect(onHoldCamel.subscriptionStatus).toBe(AppActorSubscriptionStatus.OnHold);
    expect(onHoldHyphen.subscriptionStatus).toBe(AppActorSubscriptionStatus.OnHold);
    expect(graceShort.subscriptionStatus).toBe(AppActorSubscriptionStatus.GracePeriod);

    expect(appActorSubscriptionStatusWireValue(AppActorSubscriptionStatus.Paused)).toBe('paused');
    expect(appActorSubscriptionStatusWireValue(AppActorSubscriptionStatus.OnHold)).toBe('on_hold');
    expect(appActorSubscriptionStatusFromString('paused')).toBe(AppActorSubscriptionStatus.Paused);
    expect(appActorSubscriptionStatusFromString('on_hold')).toBe(AppActorSubscriptionStatus.OnHold);
    expect(appActorSubscriptionStatusFromString('onHold')).toBe(AppActorSubscriptionStatus.OnHold);
    expect(appActorSubscriptionStatusFromString('on-hold')).toBe(AppActorSubscriptionStatus.OnHold);
  });

  it('resolves offerings by offeringKey-keyed all map and falls back to server id or offeringKey', () => {
    const nativeKeyed = AppActorOfferings.fromJson({
      current: {
        id: 'off_uuid_main',
        display_name: 'Main',
        is_current: true,
        lookup_key: 'main',
        packages: [],
      },
      all: {
        main: {
          id: 'off_uuid_main',
          display_name: 'Main',
          is_current: true,
          lookup_key: 'main',
          packages: [],
        },
        onboarding: {
          id: 'off_uuid_onboarding',
          display_name: 'Onboarding',
          is_current: false,
          lookup_key: 'onboarding',
          packages: [],
        },
        off_uuid_nokey: {
          id: 'off_uuid_nokey',
          display_name: 'No Key',
          is_current: false,
          packages: [],
        },
      },
      verification: 'verified',
    });

    expect(nativeKeyed.all.onboarding?.id).toBe('off_uuid_onboarding');
    expect(nativeKeyed.offering('onboarding')?.id).toBe('off_uuid_onboarding');
    expect(nativeKeyed.offering('off_uuid_onboarding')?.offeringKey).toBe('onboarding');
    expect(nativeKeyed.offering('off_uuid_nokey')?.id).toBe('off_uuid_nokey');
    expect(nativeKeyed.getOffering('onboarding')?.id).toBe('off_uuid_onboarding');
    expect(nativeKeyed.getOffering('off_uuid_onboarding')).toBeUndefined();
    expect(nativeKeyed.offering('missing')).toBeUndefined();
    expect(nativeKeyed.offering('constructor')).toBeUndefined();
    expect(nativeKeyed.getOffering('toString')).toBeUndefined();

    // Legacy id-keyed map still resolves both by id and by offeringKey via fallback scan.
    const legacyIdKeyed = AppActorOfferings.fromJson({
      all: {
        off_uuid_onboarding: {
          id: 'off_uuid_onboarding',
          display_name: 'Onboarding',
          is_current: false,
          lookup_key: 'onboarding',
          packages: [],
        },
      },
    });
    expect(legacyIdKeyed.offering('off_uuid_onboarding')?.offeringKey).toBe('onboarding');
    expect(legacyIdKeyed.offering('onboarding')?.id).toBe('off_uuid_onboarding');
    expect(legacyIdKeyed.getOffering('onboarding')?.id).toBe('off_uuid_onboarding');
    expect(legacyIdKeyed.getOffering('off_uuid_onboarding')).toBeUndefined();
  });

  it('parses iOS subscription period, intro offer, promotional offers, and subscriptionGroupId on AppActorPackage', () => {
    const iosPkg = testPackage({
      id: 'pkg_ios_annual',
      package_type: 'annual',
      product_id: 'com.app.annual',
      store: 'app_store',
      localized_price_string: '$49.99',
      price: 49.99,
      currency_code: 'USD',
      subscription_group_id: '21489123',
      subscription_period: { value: 1, unit: 'year' },
      introductory_offer: {
        type: 'introductory',
        payment_mode: 'freeTrial',
        price: 0,
        localized_price_string: '$0.00',
        period: { value: 7, unit: 'day' },
        period_count: 1,
      },
      is_eligible_for_intro_offer: true,
      promotional_offers: [
        {
          id: 'winback_50',
          type: 'winBack',
          payment_mode: 'payAsYouGo',
          price: 24.99,
          localized_price_string: '$24.99',
          period: { value: 1, unit: 'year' },
          period_count: 1,
        },
        {
          id: 'promo_6m',
          type: 'promotional',
          payment_mode: 'payUpFront',
          price: 19.99,
          localized_price_string: '$19.99',
          period: { value: 6, unit: 'month' },
          period_count: 1,
        },
      ],
    });

    expect(iosPkg.subscriptionGroupId).toBe('21489123');
    expect(iosPkg.subscriptionPeriod).toEqual(new AppActorSubscriptionPeriod(1, AppActorSubscriptionPeriodUnit.Year));
    expect(iosPkg.isEligibleForIntroOffer).toBe(true);
    expect(iosPkg.hasFreeTrial).toBe(true);
    expect(iosPkg.introductoryOffer).toEqual(
      new AppActorSubscriptionOffer(
        null,
        AppActorSubscriptionOfferType.Introductory,
        AppActorOfferPaymentMode.FreeTrial,
        0,
        '$0.00',
        new AppActorSubscriptionPeriod(7, AppActorSubscriptionPeriodUnit.Day),
        1,
      ),
    );
    expect(iosPkg.promotionalOffers).toHaveLength(2);
    expect(iosPkg.promotionalOffers[0]).toEqual(
      new AppActorSubscriptionOffer(
        'winback_50',
        AppActorSubscriptionOfferType.WinBack,
        AppActorOfferPaymentMode.PayAsYouGo,
        24.99,
        '$24.99',
        new AppActorSubscriptionPeriod(1, AppActorSubscriptionPeriodUnit.Year),
        1,
      ),
    );
    expect(iosPkg.promotionalOffers[1].type).toBe(AppActorSubscriptionOfferType.Promotional);
    expect(iosPkg.promotionalOffers[1].paymentMode).toBe(AppActorOfferPaymentMode.PayUpFront);
    expect(iosPkg.pricingPhases).toEqual([]);
  });

  it('parses Android pricing phases and synthesized intro offer on AppActorPackage', () => {
    const androidPkg = testPackage({
      id: 'pkg_android_monthly',
      package_type: 'monthly',
      product_id: 'com.app.monthly',
      store: 'play_store',
      base_plan_id: 'monthly-base',
      offer_id: 'trial-7d',
      localized_price_string: '$9.99',
      price: 9.99,
      price_amount_micros: 9_990_000,
      currency_code: 'USD',
      subscription_period: { value: 1, unit: 'month' },
      introductory_offer: {
        id: 'trial-7d',
        type: 'introductory',
        payment_mode: 'freeTrial',
        price: 0,
        localized_price_string: 'Free',
        period: { value: 7, unit: 'day' },
        period_count: 1,
      },
      is_eligible_for_intro_offer: true,
      promotional_offers: [],
      pricing_phases: [
        {
          billing_period: 'P7D',
          formatted_price: 'Free',
          price_amount_micros: 0,
          currency_code: 'USD',
          billing_cycle_count: 1,
          recurrence_mode: 'finite_recurring',
          period: { value: 7, unit: 'day' },
          is_free_trial: true,
          payment_mode: 'free_trial',
        },
        {
          billing_period: 'P1M',
          formatted_price: '$4.99',
          price_amount_micros: 4_990_000,
          currency_code: 'USD',
          billing_cycle_count: 2,
          recurrence_mode: 'finite_recurring',
          period: { value: 1, unit: 'month' },
          is_free_trial: false,
          payment_mode: 'discounted_recurring',
        },
        {
          billing_period: 'P1M',
          formatted_price: '$9.99',
          price_amount_micros: 9_990_000,
          currency_code: 'USD',
          billing_cycle_count: null,
          recurrence_mode: 'infinite_recurring',
          period: { value: 1, unit: 'month' },
          is_free_trial: false,
          payment_mode: null,
        },
      ],
    });

    expect(androidPkg.subscriptionGroupId).toBeNull();
    expect(androidPkg.subscriptionPeriod).toEqual(
      new AppActorSubscriptionPeriod(1, AppActorSubscriptionPeriodUnit.Month),
    );
    expect(androidPkg.introductoryOffer?.id).toBe('trial-7d');
    expect(androidPkg.isEligibleForIntroOffer).toBe(true);
    expect(androidPkg.hasFreeTrial).toBe(true);
    expect(androidPkg.promotionalOffers).toEqual([]);
    expect(androidPkg.pricingPhases).toHaveLength(3);
    expect(androidPkg.pricingPhases[0]).toEqual(
      new AppActorPricingPhase(
        'P7D',
        'Free',
        0,
        'USD',
        1,
        AppActorRecurrenceMode.FiniteRecurring,
        new AppActorSubscriptionPeriod(7, AppActorSubscriptionPeriodUnit.Day),
        true,
        AppActorOfferPaymentMode.FreeTrial,
      ),
    );
    expect(androidPkg.pricingPhases[1].paymentMode).toBe(AppActorOfferPaymentMode.PayAsYouGo);
    expect(androidPkg.pricingPhases[1].isFreeTrial).toBe(false);
    expect(androidPkg.pricingPhases[2].recurrenceMode).toBe(AppActorRecurrenceMode.InfiniteRecurring);
    expect(androidPkg.pricingPhases[2].billingCycleCount).toBeNull();
    expect(androidPkg.pricingPhases[2].paymentMode).toBeNull();
  });

  it('computes AppActorPackage.hasFreeTrial accurately across iOS and Android cases', () => {
    const iosEligibleTrial = testPackage({
      introductory_offer: {
        type: 'introductory',
        payment_mode: 'freeTrial',
        price: 0,
        localized_price_string: '$0.00',
        period: { value: 3, unit: 'day' },
        period_count: 1,
      },
      is_eligible_for_intro_offer: true,
    });
    const iosIneligibleTrial = testPackage({
      introductory_offer: {
        type: 'introductory',
        payment_mode: 'freeTrial',
        price: 0,
        localized_price_string: '$0.00',
        period: { value: 3, unit: 'day' },
        period_count: 1,
      },
      is_eligible_for_intro_offer: false,
    });
    const iosPaidIntro = testPackage({
      introductory_offer: {
        type: 'introductory',
        payment_mode: 'payAsYouGo',
        price: 1.99,
        localized_price_string: '$1.99',
        period: { value: 1, unit: 'month' },
        period_count: 3,
      },
      is_eligible_for_intro_offer: true,
    });
    const androidPhasesOnlyTrial = testPackage({
      store: 'play_store',
      pricing_phases: [
        {
          billing_period: 'P3D',
          price_amount_micros: 0,
          recurrence_mode: 'finite_recurring',
          billing_cycle_count: 1,
        },
        {
          billing_period: 'P1W',
          price_amount_micros: 3_990_000,
          recurrence_mode: 'infinite_recurring',
        },
      ],
    });
    const androidPaidOnly = testPackage({
      store: 'play_store',
      pricing_phases: [
        {
          billing_period: 'P1M',
          price_amount_micros: 1_990_000,
          recurrence_mode: 'finite_recurring',
          billing_cycle_count: 1,
          is_free_trial: false,
          payment_mode: 'single_payment',
        },
        {
          billing_period: 'P1M',
          price_amount_micros: 9_990_000,
          recurrence_mode: 'infinite_recurring',
          is_free_trial: false,
        },
      ],
    });
    const plainPackage = testPackage();

    expect(iosEligibleTrial.hasFreeTrial).toBe(true);
    expect(iosIneligibleTrial.hasFreeTrial).toBe(false);
    expect(iosPaidIntro.hasFreeTrial).toBe(false);
    expect(androidPhasesOnlyTrial.pricingPhases[0].isFreeTrial).toBe(true);
    expect(androidPhasesOnlyTrial.hasFreeTrial).toBe(true);
    expect(androidPaidOnly.pricingPhases[0].paymentMode).toBe(AppActorOfferPaymentMode.PayUpFront);
    expect(androidPaidOnly.hasFreeTrial).toBe(false);
    expect(plainPackage.hasFreeTrial).toBe(false);
  });

  it('normalizes new subscription offer, period, payment mode, and recurrence mode enums and rejects malformed nested payloads', () => {
    expect(appActorSubscriptionPeriodUnitWireValue(AppActorSubscriptionPeriodUnit.Week)).toBe('week');
    expect(appActorSubscriptionPeriodUnitFromString('day')).toBe(AppActorSubscriptionPeriodUnit.Day);
    expect(appActorSubscriptionPeriodUnitFromString('MONTH')).toBe(AppActorSubscriptionPeriodUnit.Month);
    expect(appActorSubscriptionPeriodUnitFromString('century')).toBe(AppActorSubscriptionPeriodUnit.Unknown);

    expect(appActorSubscriptionOfferTypeWireValue(AppActorSubscriptionOfferType.WinBack)).toBe('winBack');
    expect(appActorSubscriptionOfferTypeFromString('winBack')).toBe(AppActorSubscriptionOfferType.WinBack);
    expect(appActorSubscriptionOfferTypeFromString('win_back')).toBe(AppActorSubscriptionOfferType.WinBack);
    expect(appActorSubscriptionOfferTypeFromString('introductory')).toBe(AppActorSubscriptionOfferType.Introductory);
    expect(appActorSubscriptionOfferTypeFromString('other')).toBe(AppActorSubscriptionOfferType.Unknown);

    expect(appActorOfferPaymentModeWireValue(AppActorOfferPaymentMode.FreeTrial)).toBe('freeTrial');
    expect(appActorOfferPaymentModeFromString('freeTrial')).toBe(AppActorOfferPaymentMode.FreeTrial);
    expect(appActorOfferPaymentModeFromString('free_trial')).toBe(AppActorOfferPaymentMode.FreeTrial);
    expect(appActorOfferPaymentModeFromString('payAsYouGo')).toBe(AppActorOfferPaymentMode.PayAsYouGo);
    expect(appActorOfferPaymentModeFromString('pay_as_you_go')).toBe(AppActorOfferPaymentMode.PayAsYouGo);
    expect(appActorOfferPaymentModeFromString('discounted_recurring')).toBe(AppActorOfferPaymentMode.PayAsYouGo);
    expect(appActorOfferPaymentModeFromString('payUpFront')).toBe(AppActorOfferPaymentMode.PayUpFront);
    expect(appActorOfferPaymentModeFromString('pay_up_front')).toBe(AppActorOfferPaymentMode.PayUpFront);
    expect(appActorOfferPaymentModeFromString('single_payment')).toBe(AppActorOfferPaymentMode.PayUpFront);
    expect(appActorOfferPaymentModeFromString('other')).toBe(AppActorOfferPaymentMode.Unknown);

    expect(appActorRecurrenceModeWireValue(AppActorRecurrenceMode.NonRecurring)).toBe('non_recurring');
    expect(appActorRecurrenceModeFromString('infinite_recurring')).toBe(AppActorRecurrenceMode.InfiniteRecurring);
    expect(appActorRecurrenceModeFromString('finiteRecurring')).toBe(AppActorRecurrenceMode.FiniteRecurring);
    expect(appActorRecurrenceModeFromString('non_recurring')).toBe(AppActorRecurrenceMode.NonRecurring);
    expect(appActorRecurrenceModeFromString('other')).toBe(AppActorRecurrenceMode.Unknown);

    const period = new AppActorSubscriptionPeriod(1, AppActorSubscriptionPeriodUnit.Month);
    expect(period.equals(AppActorSubscriptionPeriod.fromJson({ value: 1, unit: 'month' }))).toBe(true);
    expect(period.equals(new AppActorSubscriptionPeriod(1, AppActorSubscriptionPeriodUnit.Year))).toBe(false);

    const offer = AppActorSubscriptionOffer.fromJson({
      id: 'promo_1',
      type: 'win_back',
      payment_mode: 'pay_up_front',
      price: 9.99,
      localized_price_string: '$9.99',
      period: { value: 3, unit: 'month' },
      period_count: 1,
    });
    expect(
      offer.equals(
        AppActorSubscriptionOffer.fromJson({
          id: 'promo_1',
          type: 'winBack',
          payment_mode: 'single_payment',
          price: 9.99,
          localized_price_string: '$9.99',
          period: { value: 3, unit: 'month' },
          period_count: 1,
        }),
      ),
    ).toBe(true);

    const phase = AppActorPricingPhase.fromJson({
      billing_period: 'P1M',
      formatted_price: '$9.99',
      price_amount_micros: 9_990_000,
      currency_code: 'USD',
      recurrence_mode: 'infinite_recurring',
      is_free_trial: false,
    });
    expect(
      phase.equals(
        AppActorPricingPhase.fromJson({
          billing_period: 'P1M',
          formatted_price: '$9.99',
          price_amount_micros: 9_990_000,
          currency_code: 'USD',
          recurrence_mode: 'infiniteRecurring',
          is_free_trial: false,
        }),
      ),
    ).toBe(true);

    expect(() => testPackage({ subscription_period: 'P1M' })).toThrow('subscription_period must be an object.');
    expect(() => testPackage({ introductory_offer: 'trial' })).toThrow('introductory_offer must be an object.');
    expect(() => testPackage({ is_eligible_for_intro_offer: 'yes' })).toThrow(
      'is_eligible_for_intro_offer must be a boolean.',
    );
    expect(() => testPackage({ promotional_offers: ['bad'] })).toThrow('promotional_offers[] must be an object.');
    expect(() => testPackage({ pricing_phases: ['bad'] })).toThrow('pricing_phases[] must be an object.');
    expect(() => AppActorSubscriptionOffer.fromJson({ period: 'P7D' })).toThrow('period must be an object.');
  });

  it('parses experiment targets, holdout, and exposure metadata via getExperiment and getExperimentAssignment', async () => {
    const wireAssignment = {
      experiment_id: 'exp_paywall',
      experiment_key: 'paywall_v2',
      variant_id: 'var_annual',
      variant_key: 'annual_first',
      payload: { headline: 'Save 50%', show_badge: true },
      value_type: 'json',
      assigned_at: '2026-12-08T10:00:00.000Z',
      target: {
        type: 'offering',
        offering_id: 'off_annual_promo',
      },
      is_holdout: false,
      exposure_mode: 'explicit',
      should_report_exposure: true,
    };

    mockExecute
      .mockResolvedValueOnce(success(wireAssignment))
      .mockResolvedValueOnce(success(null))
      .mockResolvedValueOnce(success(wireAssignment))
      .mockResolvedValueOnce(success(null));

    const assignment = await AppActor.instance.getExperimentAssignment('paywall_v2');
    expect(assignment).toEqual(
      new AppActorExperimentAssignment(
        'exp_paywall',
        'paywall_v2',
        'var_annual',
        'annual_first',
        { headline: 'Save 50%', show_badge: true },
        AppActorConfigValueType.Json,
        '2026-12-08T10:00:00.000Z',
        new AppActorExperimentTarget('offering', 'off_annual_promo', null, null),
        false,
        'explicit',
        true,
      ),
    );

    const missingAssignment = await AppActor.instance.getExperimentAssignment('not_enrolled');
    expect(missingAssignment).toBeNull();

    const experiment = await AppActor.instance.getExperiment('paywall_v2');
    expect(experiment.isEnrolled).toBe(true);
    expect(experiment.variantKey).toBe('annual_first');
    expect(experiment.target).toEqual(new AppActorExperimentTarget('offering', 'off_annual_promo'));
    expect(experiment.isHoldout).toBe(false);
    expect(experiment.exposureMode).toBe('explicit');
    expect(experiment.shouldReportExposure).toBe(true);
    expect(experiment.get('headline')).toBe('Save 50%');

    const unenrolled = await AppActor.instance.getExperiment('not_enrolled');
    expect(unenrolled).toEqual(new AppActorExperiment('not_enrolled', null));
    expect(unenrolled.isEnrolled).toBe(false);
    expect(unenrolled.target).toBeNull();
    expect(unenrolled.isHoldout).toBe(false);
    expect(unenrolled.exposureMode).toBeNull();
    expect(unenrolled.shouldReportExposure).toBe(false);

    expect(mockExecute.mock.calls).toEqual([
      ['get_experiment_assignment', JSON.stringify({ experiment_key: 'paywall_v2' })],
      ['get_experiment_assignment', JSON.stringify({ experiment_key: 'not_enrolled' })],
      ['get_experiment_assignment', JSON.stringify({ experiment_key: 'paywall_v2' })],
      ['get_experiment_assignment', JSON.stringify({ experiment_key: 'not_enrolled' })],
    ]);

    // Screen and remote_config targets + holdout experiment assignment
    const screenTarget = AppActorExperimentTarget.fromJson({
      type: 'screen',
      screen_revision_id: 'rev_42',
    });
    const remoteConfigTarget = AppActorExperimentTarget.fromJson({
      type: 'remote_config',
      remote_config_value_id: 'rc_val_9',
    });
    expect(screenTarget).toEqual(new AppActorExperimentTarget('screen', null, 'rev_42', null));
    expect(remoteConfigTarget).toEqual(new AppActorExperimentTarget('remote_config', null, null, 'rc_val_9'));
    expect(screenTarget.equals(new AppActorExperimentTarget('screen', null, 'rev_42', null))).toBe(true);
    expect(screenTarget.equals(remoteConfigTarget)).toBe(false);

    const holdout = AppActorExperimentAssignment.fromJson({
      experiment_id: 'exp_holdout',
      experiment_key: 'holdout_test',
      variant_id: 'var_holdout',
      variant_key: 'holdout',
      payload: null,
      value_type: 'json',
      assigned_at: '2026-12-08T10:00:00.000Z',
      is_holdout: true,
      exposure_mode: 'explicit',
      should_report_exposure: false,
      target: null,
    });
    const holdoutExp = new AppActorExperiment('holdout_test', holdout);
    expect(holdoutExp.isHoldout).toBe(true);
    expect(holdoutExp.target).toBeNull();
    expect(holdoutExp.exposureMode).toBe('explicit');
    expect(holdoutExp.shouldReportExposure).toBe(false);

    expect(() =>
      AppActorExperimentAssignment.fromJson({
        experiment_id: 'exp_bad',
        experiment_key: 'bad',
        variant_id: 'v1',
        variant_key: 'A',
        target: 'not_an_object',
      }),
    ).toThrow('target must be an object.');
  });
});
