import './polyfills';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initApp } from '@multiversx/sdk-dapp/out/methods/initApp/initApp';
import type { InitAppType } from '@multiversx/sdk-dapp/out/methods/initApp/initApp.types';
import { EnvironmentsEnum } from '@multiversx/sdk-dapp/out/types/enums.types';
import { ThemesEnum } from '@multiversx/sdk-dapp/out/types/theme.types';
import { WALLETCONNECT_V2_PROJECT_ID } from './config/multiversx';
import './index.css';
import App from './App.tsx';

const config: InitAppType = {
  dAppConfig: {
    environment: EnvironmentsEnum.mainnet,
    theme: ThemesEnum.dark,
    nativeAuth: {
      expirySeconds: 86400,
      tokenExpirationToastWarningSeconds: 300
    },
    providers: {
      walletConnect: {
        walletConnectV2ProjectId: WALLETCONNECT_V2_PROJECT_ID
      }
    }
  }
};

const rootElement = document.getElementById('root')!;
const root = createRoot(rootElement);

// Render immediately if initApp takes longer than 350ms, while initApp continues in background
let hasRendered = false;
const mountApp = () => {
  if (hasRendered) return;
  hasRendered = true;
  root.render(
    <StrictMode>
      <App />
    </StrictMode>
  );
};

const fallbackTimer = setTimeout(mountApp, 350);

initApp(config)
  .catch((err) => {
    console.warn('MultiversX sdk-dapp initApp warning:', err);
  })
  .finally(() => {
    clearTimeout(fallbackTimer);
    mountApp();
  });
