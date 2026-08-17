import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.bluebuff.in',
  appName: 'MLBB Topup',
  webDir: 'out',
  server: {
    url: "https://api.bluebuff.in",
    cleartext: false,
    hostname: "api.bluebuff.in",
    androidScheme: "https",
    allowNavigation: [
      "api.bluebuff.in",
      "bluebuff.in",
      "*.bluebuff.in",
      "accounts.google.com",
      "*.google.com",
      "*.googleusercontent.com",
      "*.gstatic.com",
      "1gamestopup.com",
      "*.1gamestopup.com",
      "xtragateway.site",
      "*.xtragateway.site",
      "xyzpay.site",
      "*.xyzpay.site"
    ]
  },
  android: {
    allowMixedContent: true,
    overrideUserAgent: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Mobile Safari/537.36"
  }
};

export default config;
