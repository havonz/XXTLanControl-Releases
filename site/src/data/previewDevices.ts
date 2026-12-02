export const previewNetworkPrefixes = ['192.0.2', '198.51.100'];

const installations = [
  { pkgtype: 'rootful', sysversion: '14.8.1' },
  { pkgtype: 'rootless', sysversion: '15.8.3' },
  { pkgtype: 'roothide', sysversion: '16.5.1' },
  { pkgtype: 'trollstore', sysversion: '16.6.1' }
];

export function createPreviewDevice(number: number, ip: string, port: number) {
  const serial = String(number).padStart(3, '0');
  return {
    deviceid: 'demo-' + serial,
    devname: 'iPhone-' + serial,
    ip, port,
    ...installations[Math.floor(Math.random() * installations.length)],
    zeversion: '1.3.8-20261129001129',
    is_running: false,
    battery_level: 0.9
  };
}

export type PreviewDevice = ReturnType<typeof createPreviewDevice>;

export function createPreviewDevices(count: number): PreviewDevice[] {
  return Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    return {
      ...createPreviewDevice(number, previewNetworkPrefixes[0] + '.' + number, 46952),
      is_running: number % 3 !== 0,
      battery_level: (40 + Math.floor(Math.random() * 61)) / 100
    };
  });
}
