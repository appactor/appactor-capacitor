import { describe, expect, it } from 'vitest';

import { AppActor } from '../index';
import { AppActorWeb } from '../web';

describe('AppActorWeb', () => {
  it('handles consent locally even though the native bridge is unavailable', async () => {
    await AppActor.instance.setAdConsent({ adPersonalization: false, tcString: 'abc.DEF' });
    await AppActor.instance.collectIabTcfConsent();
    await expect(AppActor.instance.setAdConsent({ tcString: 'a b' })).rejects.toThrow('tcString');
  });

  it('rejects native calls as unavailable', async () => {
    await expect(new AppActorWeb().execute()).rejects.toMatchObject({
      code: 'UNAVAILABLE',
      message: 'AppActor is only available on iOS and Android.',
    });
  });
});
