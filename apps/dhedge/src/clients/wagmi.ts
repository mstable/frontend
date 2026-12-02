import '@rainbow-me/rainbowkit/styles.css';

import {
  getAlchemyRpcProvider,
  getPublicRpcProvider,
} from '@frontend/shared-utils';
import { SafeConnector } from '@gnosis.pm/safe-apps-wagmi';
import { connectorsForWallets } from '@rainbow-me/rainbowkit';
import {
  braveWallet,
  coinbaseWallet,
  injectedWallet,
  metaMaskWallet,
  rabbyWallet,
  rainbowWallet,
  walletConnectWallet,
} from '@rainbow-me/rainbowkit/wallets';
import { configureChains, createClient } from 'wagmi';
import { arbitrum, mainnet } from 'wagmi/chains';

import type { Wallet } from '@rainbow-me/rainbowkit';
import type { Chain, Connector } from 'wagmi';

const POLLING_INTERVAL = 20_000;

export const { chains, provider } = configureChains(
  [mainnet, arbitrum],
  [
    // The key is a free-plan one, which errors once its month is used up
    getAlchemyRpcProvider({
      apiKey: process.env['NX_ALCHEMY_MAIN_API_KEY'],
    }) as any,
    getPublicRpcProvider() as any,
  ],
  { pollingInterval: POLLING_INTERVAL },
);

const gnosisSafeWallet = ({ chains }: { chains: Chain[] }): Wallet => ({
  id: 'safe',
  name: 'Gnosis Safe',
  iconUrl:
    'https://raw.githubusercontent.com/safe-global/safe-react/dev/src/assets/logo.svg',
  iconBackground: '#ffffff',
  createConnector: () => ({
    connector: new SafeConnector({ chains }) as Connector<any, any, any>,
  }),
});

const projectId =
  process.env['NX_WALLET_CONNECT_PROJECT_ID'] ??
  '3f4efb414b934af2cd6a6a764443e06e';

const connectors = connectorsForWallets([
  {
    groupName: 'Recommended',
    wallets: [
      metaMaskWallet({ chains, shimDisconnect: true, projectId }),
      walletConnectWallet({ chains, projectId }),
      coinbaseWallet({ appName: 'mStable', chains }),
      rabbyWallet({ chains }),
    ],
  },
  {
    groupName: 'Others',
    wallets: [
      injectedWallet({ chains, shimDisconnect: true }),
      gnosisSafeWallet({ chains }),
      rainbowWallet({ chains, projectId }),
      braveWallet({ chains, shimDisconnect: true }),
    ],
  },
]);

export const wagmiClient = createClient({
  autoConnect: true,
  connectors,
  provider,
});
