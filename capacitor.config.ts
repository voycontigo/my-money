import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.voycontigo.mymoney',
  appName: 'My Money',
  webDir: 'dist',
  server: {
    // Origen http para poder llamar a tu Home Assistant por http en la red local.
    androidScheme: 'http',
    cleartext: true,
  },
  backgroundColor: '#111827',
};

export default config;
