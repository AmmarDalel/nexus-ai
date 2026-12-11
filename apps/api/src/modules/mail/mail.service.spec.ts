import { MAIL_RECIPIENT_QUOTA } from 'src/utils/constants/mail.constant';
import { MailService } from './mail.service';

/** In-memory stand-in for the Redis MULTI INCR/EXPIRE used by the quota. */
function fakeRedis() {
  const counters = new Map<string, number>();
  const multi = () => {
    let key = '';
    const chain = {
      incr: (k: string) => ((key = k), chain),
      expire: () => chain,
      exec: () => {
        const count = (counters.get(key) ?? 0) + 1;
        counters.set(key, count);
        return Promise.resolve([
          [null, count],
          [null, 1],
        ]);
      },
    };
    return chain;
  };
  return { client: { multi } };
}

function setup() {
  const queue = { add: jest.fn().mockResolvedValue(undefined) };
  const service = new MailService(queue as never, fakeRedis() as never);
  return { service, queue };
}

const resetData = {
  locale: 'fr',
  name: 'Inès',
  url: 'https://app.test/reset-password?token=t',
} as const;

describe('MailService recipient quota', () => {
  it('drops emails past the quota of a recipient, silently', async () => {
    const { service, queue } = setup();
    for (let i = 0; i < MAIL_RECIPIENT_QUOTA.limit + 3; i++)
      await expect(
        service.send('ines@lumen.fr', 'resetPassword', resetData),
      ).resolves.toBeUndefined();
    expect(queue.add).toHaveBeenCalledTimes(MAIL_RECIPIENT_QUOTA.limit);
  });

  it('counts each recipient separately, whatever the case of the address', async () => {
    const { service, queue } = setup();
    for (let i = 0; i < MAIL_RECIPIENT_QUOTA.limit; i++)
      await service.send(i % 2 ? 'INES@lumen.fr' : 'ines@lumen.fr', 'resetPassword', resetData);
    await service.send('ines@lumen.fr', 'resetPassword', resetData);
    await service.send('yanis@lumen.fr', 'resetPassword', resetData);
    expect(queue.add).toHaveBeenCalledTimes(MAIL_RECIPIENT_QUOTA.limit + 1);
  });

  it('never caps the security notices of an account owner', async () => {
    const { service, queue } = setup();
    const data = {
      locale: 'fr',
      name: 'Inès',
      resetPasswordUrl: 'https://app.test/forgot',
      signedOutSessions: 2,
      at: '2026-12-10T09:42:00.000Z',
      ip: null,
      userAgent: null,
    } as const;
    for (let i = 0; i < MAIL_RECIPIENT_QUOTA.limit + 2; i++)
      await service.send('ines@lumen.fr', 'passwordChanged', data);
    expect(queue.add).toHaveBeenCalledTimes(MAIL_RECIPIENT_QUOTA.limit + 2);
  });
});
