import QRCode from 'qrcode';

export async function generateQrDataUrl(text: string): Promise<string> {
  return QRCode.toDataURL(text, {
    width: 360,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#09090D',
      light: '#FFFFFF',
    },
  });
}

export function buildWifiQrPayload(ssid: string, password: string): string {
  const escapeWifi = (val: string) => val.replace(/([\\;,:"])/g, '\\$1');
  if (!password.trim()) {
    return `WIFI:T:nopass;S:${escapeWifi(ssid)};;`;
  }
  return `WIFI:T:WPA;S:${escapeWifi(ssid)};P:${escapeWifi(password)};;`;
}
