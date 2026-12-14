import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.barudakdev.pakcoyiot',
  appName: 'Pakcoy Smart Irrigation',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
