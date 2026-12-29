// The order matters: Edge and Opera also call themselves Chrome, and Chrome also says Safari.
const BROWSERS: [RegExp, string][] = [
  [/Edg/, 'Edge'],
  [/OPR/, 'Opera'],
  [/SamsungBrowser/, 'Samsung Internet'],
  [/Firefox|FxiOS/, 'Firefox'],
  [/Chrome|CriOS/, 'Chrome'],
  [/Safari/, 'Safari'],
];
const SYSTEMS: [RegExp, string][] = [
  [/Android/, 'Android'],
  [/iPhone/, 'iPhone'],
  [/iPad/, 'iPad'],
  [/Windows/, 'Windows'],
  [/Mac OS X/, 'Mac'],
  [/Linux/, 'Linux'],
];

/** "Chrome on Android". A rough guess for the history, because a browser can claim to be anything. */
export function describeDevice(userAgent = ''): string {
  const find = (options: [RegExp, string][]) =>
    options.find(([pattern]) => pattern.test(userAgent))?.[1];
  const browser = find(BROWSERS);
  const system = find(SYSTEMS);
  if (!browser && !system) {
    return 'Unknown device';
  }
  return `${browser ?? 'Unknown browser'} on ${system ?? 'unknown system'}`;
}
