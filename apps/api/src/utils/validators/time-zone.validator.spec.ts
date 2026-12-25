import { isTimeZone } from './time-zone.validator';

describe('isTimeZone', () => {
  it('accepts canonical IANA time zones and UTC', () => {
    for (const zone of ['Europe/Paris', 'Africa/Casablanca', 'America/Toronto', 'UTC'])
      expect(isTimeZone(zone)).toBe(true);
  });

  it('refuses unknown names, aliases, offsets and non-strings', () => {
    for (const zone of ['Europe/Atlantis', 'America/Montreal', '+01:00', 'paris', '', null, 42])
      expect(isTimeZone(zone)).toBe(false);
  });
});
