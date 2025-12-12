import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.financeflow.family',
    appName: 'FinanceFlow Family',
    webDir: 'dist',
    server: {
        androidScheme: 'https'
    }
};

export default config;
