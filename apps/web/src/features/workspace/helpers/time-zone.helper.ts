/* -------------------------------------------------------------------------- */
/*                                   Helper                                   */
/* -------------------------------------------------------------------------- */

export type TimeZoneOption = { value: string; label: string };

let cached: TimeZoneOption[] | null = null;

/** "UTC+1", "UTC−5:30": the zone's offset today (it moves with daylight saving time). */
export function timeZoneOffset(timeZone: string, at = new Date()): string {
  try {
    const part = new Intl.DateTimeFormat('en-US', {
      timeZone,
      timeZoneName: 'shortOffset'
    })
      .formatToParts(at)
      .find((p) => p.type === 'timeZoneName')?.value;
    return (part ?? 'GMT').replace('GMT', 'UTC').replace('-', '−');
  } catch {
    return 'UTC';
  }
}

/**
 * IANA zones the browser knows, labelled with their offset ("Europe/Paris (UTC+1)"). Built once:
 * formatting four hundred zones is not free. The saved value is always offered, even if this
 * browser does not list it.
 */
export function timeZoneOptions(current?: string): TimeZoneOption[] {
  cached ??= ['UTC', ...Intl.supportedValuesOf('timeZone')]
    .filter((zone, index, all) => all.indexOf(zone) === index)
    .map((zone) => ({ value: zone, label: timeZoneLabel(zone) }));
  if (!current || cached.some((option) => option.value === current))
    return cached;
  return [{ value: current, label: timeZoneLabel(current) }, ...cached];
}

export const timeZoneLabel = (zone: string) =>
  `${zone.replaceAll('_', ' ')} (${timeZoneOffset(zone)})`;
